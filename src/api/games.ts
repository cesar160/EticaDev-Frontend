import { apiFetch, newIdempotencyKey } from './httpClient';

export type GameOptions = {
  supportedTypes: string[];
  generalAvailable: boolean;
  availableLevelIds: string[];
  energyCost: number;
  firstWinXp: number;
};

export type GameProgress = {
  completedItems: number;
  totalItems: number;
  mistakesRemaining?: number;
  currentItemId?: string;
  guessedLetters?: string[];
  revealedMask?: string;
  foundWordIds?: string[];
  foundSelections?: Record<string, { start: { row: number; col: number }; end: { row: number; col: number } }>;
  quizAnswers?: Record<string, string>;
};

export type GameResult = {
  success: boolean;
  correctCount: number;
  totalItems: number;
  xpAwarded: number;
  energySpent: number;
  finishedAt: string;
};

export type GameSession = {
  id: string;
  gameType: 'QUIZ' | 'WORD_SEARCH' | 'HANGMAN';
  mode: 'GENERAL' | 'LEVEL';
  levelId?: string;
  status: string;
  activity: {
    type?: string;
    minCorrect?: number;
    cells?: string[][];
    questions?: Array<{ id: string; prompt: string; options: Array<{ id: string; text: string }> }>;
    targetWords?: Array<{ id: string; word: string; label?: string; hint?: string }>;
    puzzles?: Array<{ id: string; hint?: string; wordLength: number; maxMistakes: number }>;
  };
  progress: GameProgress;
  result?: GameResult;
  startedAt: string;
  expiresAt: string | null;
};

export const readGameOptions = () => apiFetch<GameOptions>('/games/options');

export function startGame(gameType: GameSession['gameType'], mode: GameSession['mode'] = 'GENERAL', levelId?: string) {
  return apiFetch<GameSession>('/games/sessions', {
    method: 'POST',
    headers: { 'Idempotency-Key': newIdempotencyKey('game') },
    body: JSON.stringify({ gameType, mode, levelId }),
  });
}

export const readGameSession = (sessionId: string) => apiFetch<GameSession>(`/games/sessions/${sessionId}`);

/** El backend espera GameActionRequest: { action: { type, ... } }. */
export function submitGameAction(sessionId: string, action: Record<string, unknown>, key = newIdempotencyKey('action')) {
  return apiFetch<GameSession>(`/games/sessions/${sessionId}/actions`, {
    method: 'POST',
    headers: { 'Idempotency-Key': key },
    body: JSON.stringify({ action }),
  });
}

export function abandonGame(sessionId: string) {
  return apiFetch<void>(`/games/sessions/${sessionId}/abandon`, { method: 'POST' });
}
