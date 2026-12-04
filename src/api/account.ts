import { apiFetch, clearSession, saveSession } from './httpClient';

/** Nombre en memoria para pintar el avatar con iniciales en todas las vistas. */
let displayName = 'Persona';
export const getDisplayName = () => displayName;
export function setDisplayName(name: string): void {
  displayName = name;
}

export type DocumentType = 'TERMS' | 'PRIVACY_NOTICE';

export type LegalDocument = {
  id: string;
  type: DocumentType;
  title: string;
  version: string;
  content: string;
  sha256?: string;
  publishedAt?: string;
  /** Extensiones del backend: documentos DEMO/BORRADOR no son textos definitivos. */
  estado?: 'BORRADOR' | 'DEMO' | 'PUBLICADO';
  avisoAcademico?: string;
};

export async function currentDocument(type: DocumentType): Promise<LegalDocument> {
  const doc = await apiFetch<LegalDocument>('/legal/documents/current?type=' + type);
  if (!doc?.id || doc.type !== type || !doc.content || !doc.title || !doc.version) {
    throw new Error('Documento incompleto.');
  }
  return doc;
}

export function registerAccount(name: string, email: string, age: number, password: string,
  termsVersionId: string, privacyNoticeVersionId: string, demoAccessCode?: string) {
  return apiFetch('/auth/register', {
    method: 'POST',
    headers: demoAccessCode ? { 'X-Demo-Access-Code': demoAccessCode } : undefined,
    body: JSON.stringify({ name, email, age, password, legal: {
      termsVersionId, termsAccepted: true, privacyNoticeVersionId, privacyNoticeAcknowledged: true,
    } }),
  });
}

export type AuthSession = {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresInSeconds: number;
  user: UserProfile;
};

export type UserProfile = {
  id: string;
  name: string;
  email: string;
  age: number;
  accountStatus: 'ACTIVE' | 'RESTRICTED' | 'BLOCKED';
  createdAt: string;
  updatedAt: string;
};

/** Guarda access token en memoria y refresh token en almacenamiento seguro. */
export async function login(email: string, password: string): Promise<AuthSession> {
  const session = await apiFetch<AuthSession>('/auth/login', {
    method: 'POST', body: JSON.stringify({ email, password }),
  });
  if (!session?.accessToken || !session.refreshToken) throw new Error('Respuesta de sesión incompleta.');
  setDisplayName(session.user.name);
  await saveSession(session);
  return session;
}

/** El backend revoca solo la sesión actual; se borra la constancia local aunque falle la red. */
export async function logout(): Promise<void> {
  try {
    await apiFetch<void>('/auth/logout', { method: 'POST' });
  } finally {
    await clearSession();
  }
}

export async function getProfile() {
  const user = await apiFetch<UserProfile>('/users/me');
  setDisplayName(user.name);
  return user;
}

export async function updateName(name: string) {
  const user = await apiFetch<UserProfile>('/users/me', {
    method: 'PATCH', body: JSON.stringify({ name }),
  });
  setDisplayName(user.name);
  return user;
}

export function changePassword(currentPassword: string, newPassword: string) {
  return apiFetch<void>('/users/me/password', {
    method: 'PUT', body: JSON.stringify({ currentPassword, newPassword }),
  });
}

export type DeletionReceipt = {
  requestId: string;
  folio: string;
  status: string;
  receivedAt: string;
  message?: string;
  trackingInstructions?: string;
};

export function requestAccountDeletion(currentPassword: string, acknowledgedConsequences: boolean) {
  return apiFetch<DeletionReceipt>('/users/me/deletion-request', {
    method: 'POST',
    headers: { 'Idempotency-Key': `del_${Date.now()}_${Math.random().toString(36).slice(2)}` },
    body: JSON.stringify({ currentPassword, acknowledgedConsequences }),
  });
}
