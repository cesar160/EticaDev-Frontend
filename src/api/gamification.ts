import type { Badge, EnergyStatus } from './content';
import { apiFetch } from './httpClient';

export type BadgeList = { items: Badge[]; earnedCount: number; total: number };

export const readBadges = () => apiFetch<BadgeList>('/badges');

export const readBadge = (badgeId: string) => apiFetch<Badge>(`/badges/${badgeId}`);

export const readEnergy = () => apiFetch<EnergyStatus>('/users/me/energy');

export type XpEvent = { id: string; reason: string; amount: number; earnedAt: string };
export type XpEventList = { items: XpEvent[]; nextCursor?: string };

export const readXpEvents = (limit = 20) => apiFetch<XpEventList>(`/users/me/xp/events?limit=${limit}`);
