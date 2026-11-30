/** URL pública de la API. Sin valor por defecto inventado: sin configurar, falla de forma explícita. */
const configuredBaseUrl = process.env.EXPO_PUBLIC_API_URL?.trim();

export const apiConfigured = Boolean(configuredBaseUrl);

let accessToken: string | null = null;

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

export function getAccessToken(): string | null {
  return accessToken;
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
  constructor() {
    super('Falta configurar EXPO_PUBLIC_API_URL.');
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

export function apiUrl(path: string): string {
  if (!configuredBaseUrl) throw new ConfigurationError();
  if (!/^https:\/\//i.test(configuredBaseUrl)) throw new Error('Se requiere una URL HTTPS.');
  return `${configuredBaseUrl.replace(/\/$/, '')}${path.startsWith('/') ? path : `/${path}`}`;
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const url = apiUrl(path);
  let response: Response;
  try {
    const headers = new Headers(init.headers);
    headers.set('Accept', 'application/json');
    if (init.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
    if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);
    response = await fetch(url, { ...init, headers });
  } catch {
    throw new NetworkError();
  }

  if (response.status === 204) return undefined as T;

  const text = await response.text();
  let payload: unknown = undefined;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      if (!response.ok) throw new ApiError(response.status);
      throw new Error('La respuesta del servidor no es JSON válido.');
    }
  }

  if (!response.ok) throw new ApiError(response.status, payload as ApiErrorBody | undefined);
  return payload as T;
}
