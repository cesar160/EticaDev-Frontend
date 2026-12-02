import { apiFetch, newIdempotencyKey } from './httpClient';

export type ConsentStatus = {
  purposeKey: string;
  description: string;
  mandatory: boolean;
  granted: boolean;
  updatedAt?: string;
};

export type ArcoRight = 'ACCESS' | 'RECTIFICATION' | 'CANCELLATION' | 'OBJECTION';

export type ArcoReceipt = {
  requestId: string;
  folio: string;
  right: ArcoRight;
  status: string;
  receivedAt: string;
  responseDueAt?: string;
  executionDueAt?: string;
  completedAt?: string;
  resolutionCode?: string;
};

export const readConsents = () => apiFetch<{ items: ConsentStatus[] }>('/users/me/consents');

export function updateConsent(purposeKey: string, granted: boolean) {
  return apiFetch<ConsentStatus>(`/users/me/consents/${encodeURIComponent(purposeKey)}`, {
    method: 'PUT', body: JSON.stringify({ granted }),
  });
}

export const listArcoRequests = () => apiFetch<{ items: ArcoReceipt[]; nextCursor?: string }>('/arco/requests');

export function createArcoRequest(right: ArcoRight, reasonCode = 'EJERCICIO_ARCO') {
  return apiFetch<ArcoReceipt>('/arco/requests', {
    method: 'POST',
    headers: { 'Idempotency-Key': newIdempotencyKey('arco') },
    body: JSON.stringify({ right, reasonCode }),
  });
}

export const readPrivacyRecords = () => apiFetch<{ items: Array<{
  id: string; documentVersionId: string; type: string; purposeKey?: string; occurredAt: string;
}>; nextCursor?: string }>('/users/me/privacy/records');
