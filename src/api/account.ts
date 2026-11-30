import { apiFetch } from './httpClient';

export type DocumentType = 'TERMS' | 'PRIVACY_NOTICE';
export type LegalDocument = {
  id: string;
  type: DocumentType;
  title: string;
  version: string;
  content: string;
};

export async function currentDocument(type: DocumentType) {
  const doc = await apiFetch<LegalDocument>('/legal/documents/current?type=' + type);
  if (!doc?.id || doc.type !== type || !doc.content || !doc.title || !doc.version) {
    throw new Error('Documento incompleto.');
  }
  return doc;
}

export function registerAccount(name: string, email: string, age: number, password: string,
  termsVersionId: string, privacyNoticeVersionId: string) {
  return apiFetch('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, age, password, legal: {
      termsVersionId, termsAccepted: true, privacyNoticeVersionId, privacyNoticeAcknowledged: true,
    } }),
  });
}

export async function login(email: string, password: string) {
  const session = await apiFetch<{ accessToken: string }>('/auth/login', {
    method: 'POST', body: JSON.stringify({ email, password }),
  });
  if (!session?.accessToken) throw new Error('Respuesta de sesión incompleta.');
  return session.accessToken;
}

export type HomeSummary = {
  user: { name: string };
  xp: { totalXp: number; lessonsCompleted: number };
  energy: { current: number; maximum: number };
  nextLesson: { title: string } | null;
  recentBadges: { id: string; name: string }[];
};

export const readHome = () => apiFetch<HomeSummary>('/home');
export const logout = () => apiFetch<void>('/auth/logout', { method: 'POST' });
