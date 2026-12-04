import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/**
 * URL pública de la API. Sin valor por defecto inventado: sin configurar, falla de forma explícita.
 * El backend publica todas sus rutas bajo /api/v1; si la variable ya lo incluye no se duplica.
 * En el emulador Android se usa http://10.0.2.2:8080/api/v1; en navegador se traduce a localhost.
 */
const rawBaseUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
const emulatedBaseUrl = Platform.OS === 'web' && rawBaseUrl
  ? rawBaseUrl.replace(/10\.0\.(2|3)\.2/g, 'localhost')
  : rawBaseUrl;

export const apiConfigured = Boolean(emulatedBaseUrl);

/** Equipos locales y redes privadas: se les permite http solo para desarrollo. */
function isLocalHost(hostname: string): boolean {
  return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1'
    || hostname.startsWith('10.')
    || /^192\.168\./.test(hostname)
    || /^172\.(1[6-9]|2\d|3[01])\./.test(hostname);
}

/** El refresh token se guarda en almacenamiento seguro; el access token solo vive en memoria. */
const REFRESH_TOKEN_KEY = 'eticadev.refreshToken';

let accessToken: string | null = null;
let refreshToken: string | null = null;
let refreshInFlight: Promise<boolean> | null = null;

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

export function getAccessToken(): string | null {
  return accessToken;
}

async function readStoredRefreshToken(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
  } catch {
    return null;
  }
}

async function storeRefreshToken(token: string | null): Promise<void> {
  refreshToken = token;
  try {
    if (token) await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, token);
    else await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
  } catch {
    // En web SecureStore puede no estar disponible: el token queda solo en memoria.
  }
}

const sessionLostListeners = new Set<() => void>();

/** Avisa a la navegación cuando una sesión queda invalidada por 401. */
export function onSessionLost(listener: () => void): () => void {
  sessionLostListeners.add(listener);
  return () => { sessionLostListeners.delete(listener); };
}

function notifySessionLost(): void {
  sessionLostListeners.forEach(listener => listener());
}

/** Guarda la sesión devuelta por /auth/login o /auth/refresh. */
export async function saveSession(session: { accessToken: string; refreshToken?: string }): Promise<void> {
  setAccessToken(session.accessToken);
  if (session.refreshToken) await storeRefreshToken(session.refreshToken);
}

/** Borra toda constancia de sesión, incluido el refresh token persistido. */
export async function clearSession(): Promise<void> {
  setAccessToken(null);
  await storeRefreshToken(null);
}

export interface ApiErrorBody {
  code: string;
  message: string;
  requestId: string;
  details?: Array<{ field: string; reason: string }>;
}

export class ApiError extends Error {
  readonly status: number;
  readonly body?: ApiErrorBody;

  constructor(status: number, body?: ApiErrorBody) {
    super(body?.message ?? `Error HTTP ${status}`);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
  }
}

export class NetworkError extends Error {
  constructor() {
    super('No se pudo conectar con el servidor.');
    this.name = 'NetworkError';
  }
}

export class ConfigurationError extends Error {
  constructor(message = 'Falta configurar EXPO_PUBLIC_API_URL.') {
    super(message);
    this.name = 'ConfigurationError';
  }
}

/** Errores que la UI debe distinguir sin atribuirlos todos a "sin conexión". */
export type ApiFailureKind =
  | 'network'
  | 'unauthorized'
  | 'forbidden'
  | 'not-found'
  | 'conflict'
  | 'validation'
  | 'rate-limited'
  | 'server'
  | 'unknown';

export function failureKind(error: unknown): ApiFailureKind {
  if (error instanceof NetworkError) return 'network';
  if (!(error instanceof ApiError)) return 'unknown';
  switch (error.status) {
    case 401: return 'unauthorized';
    case 403: return 'forbidden';
    case 404: return 'not-found';
    case 409: return 'conflict';
    case 422: return 'validation';
    case 429: return 'rate-limited';
    default: return error.status >= 500 ? 'server' : 'unknown';
  }
}

/** Devuelve el error en español para mostrarlo en pantalla; el código técnico se conserva en ApiError. */
export function errorMessage(error: unknown): string {
  if (error instanceof ConfigurationError) return error.message;
  if (error instanceof NetworkError) return error.message;
  if (error instanceof ApiError) {
    if (error.body?.message) return error.body.message;
    switch (error.status) {
      case 401: return 'Tu sesión venció. Vuelve a iniciar sesión.';
      case 403: return 'No tienes acceso a este contenido.';
      case 404: return 'No encontramos lo que buscas.';
      case 409: return 'La solicitud entró en conflicto. Intenta de nuevo.';
      case 422: return 'Revisa los datos e intenta de nuevo.';
      case 429: return 'Demasiados intentos. Espera un momento.';
      default: return 'Ocurrió un problema. Intenta de nuevo más tarde.';
    }
  }
  return 'Ocurrió un problema inesperado.';
}

function normalizedBaseUrl(): string {
  if (!emulatedBaseUrl) throw new ConfigurationError();
  let parsed: URL;
  try {
    parsed = new URL(emulatedBaseUrl);
  } catch {
    throw new ConfigurationError('EXPO_PUBLIC_API_URL no es una URL válida.');
  }
  const local = isLocalHost(parsed.hostname);
  if (parsed.protocol !== 'https:' && !(parsed.protocol === 'http:' && local)) {
    throw new ConfigurationError('Se requiere una URL HTTPS (salvo localhost o el emulador).');
  }
  const path = parsed.pathname.replace(/\/+$/, '');
  const versioned = path.endsWith('/api/v1') ? path : `${path}/api/v1`;
  return `${parsed.protocol}//${parsed.host}${versioned}`;
}

/** Clave única para operaciones idempotentes del backend. */
export function newIdempotencyKey(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2)}`;
}

export function apiUrl(path: string): string {
  const base = normalizedBaseUrl();
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
}

function authHeaders(init: RequestInit): Headers {
  const headers = new Headers(init.headers);
  headers.set('Accept', 'application/json');
  if (init.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  headers.set('X-Client-Platform', 'android');
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);
  return headers;
}

async function parseResponse(response: Response): Promise<unknown> {
  if (response.status === 204) return undefined;
  const text = await response.text();
  if (!text) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    if (!response.ok) throw new ApiError(response.status);
    throw new Error('La respuesta del servidor no es JSON válido.');
  }
}

/** Renueva el access token con el refresh token opaco; una sola renovación en paralelo. */
async function refreshAccess(): Promise<boolean> {
  if (refreshInFlight) return refreshInFlight;
  refreshInFlight = (async () => {
    const token = refreshToken ?? await readStoredRefreshToken();
    if (!token) return false;
    try {
      const response = await fetch(apiUrl('/auth/refresh'), {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          'X-Client-Platform': 'android',
        },
        body: JSON.stringify({ refreshToken: token }),
      });
      const payload = await parseResponse(response) as { accessToken?: string; refreshToken?: string } | undefined;
      const access = payload?.accessToken;
      const refresh = payload?.refreshToken;
      if (!response.ok || !access || !refresh) {
        await clearSession();
        notifySessionLost();
        return false;
      }
      await saveSession({ accessToken: access, refreshToken: refresh });
      return true;
    } catch {
      return false;
    } finally {
      refreshInFlight = null;
    }
  })();
  return refreshInFlight;
}

/** Renueva la sesión guardada al abrir la app; access token vive solo en memoria. */
export async function restoreSession(): Promise<boolean> {
  if (accessToken) return true;
  const stored = refreshToken ?? await readStoredRefreshToken();
  if (!stored) return false;
  return refreshAccess();
}

const PUBLIC_AUTH_PATHS = ['/auth/login', '/auth/register', '/auth/refresh'];

async function performFetch<T>(path: string, init: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(apiUrl(path), { ...init, headers: authHeaders(init) });
  } catch {
    throw new NetworkError();
  }
  const payload = await parseResponse(response);
  if (!response.ok) throw new ApiError(response.status, payload as ApiErrorBody | undefined);
  return payload as T;
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  try {
    return await performFetch<T>(path, init);
  } catch (error) {
    const renewable = error instanceof ApiError && error.status === 401
      && !PUBLIC_AUTH_PATHS.includes(path);
    if (!renewable) throw error;
    if (!refreshToken && !(await readStoredRefreshToken())) {
      await clearSession();
      notifySessionLost();
      throw error;
    }
    if (!(await refreshAccess())) throw error;
    return performFetch<T>(path, init);
  }
}
