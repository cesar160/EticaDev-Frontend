import { apiFetch, newIdempotencyKey } from './httpClient';
import type { EnergyStatus, LessonSummary } from './content';

export type ActivityScope = { kind: string; resourceId: string };
export type AssessmentQuestion = { id: string; prompt: string; options: Array<{ id: string; text: string }> };
export type AssessmentActivity = {
  type?: string;
  questions?: AssessmentQuestion[];
  cells?: string[][];
  targetWords?: Array<{ id: string; word: string }>;
  puzzles?: Array<{ id: string; hint?: string; wordLength: number; maxMistakes: number }>;
};

export type AssessmentSession = {
  assessmentToken: string;
  variantId: string;
  scope: ActivityScope;
  activity: AssessmentActivity;
  totalItems: number;
  minCorrect: number;
  firstPassXp: number;
  energyRequired: number;
  expiresAt: string;
};

export type AssessmentAnswer =
  | { type: 'QUIZ'; itemId: string; optionId: string }
  | { type: 'WORD_SEARCH'; itemId: string; startRow: number; startCol: number; endRow: number; endCol: number }
  | { type: 'HANGMAN'; itemId: string; guessedLetters: string[] };

export type HangmanReveal = {
  itemId: string;
  revealedMask: string;
  mistakesRemaining: number;
  finished: boolean;
  won: boolean;
};

export type AssessmentResult = {
  attemptId: string;
  scope: ActivityScope;
  passed: boolean;
  correctCount: number;
  totalItems: number;
  minimumRequired: number;
  energySpent: number;
  xpAwarded: number;
  newBadges: Array<{ id: string; name: string }>;
  nextLessonUnlocked: boolean;
  nextLevelUnlocked: boolean;
  energy: EnergyStatus;
  evaluatedAt: string;
};

export type AttemptSummary = {
  id: string;
  scope: ActivityScope;
  passed: boolean;
  correctCount: number;
  totalItems: number;
  createdAt: string;
  energySpent: number;
  xpAwarded: number;
};

function idempotencyHeader(prefix: string): HeadersInit {
  return { 'Idempotency-Key': newIdempotencyKey(prefix) };
}

export function prepareLessonAssessment(lessonId: string) {
  return apiFetch<AssessmentSession>(`/lessons/${lessonId}/assessment-session`, {
    method: 'POST', headers: idempotencyHeader('lesson'),
  });
}

export function prepareLevelChallenge(levelId: string) {
  return apiFetch<AssessmentSession>(`/levels/${levelId}/challenge-session`, {
    method: 'POST', headers: idempotencyHeader('challenge'),
  });
}

/** Revelado en vivo del ahorcado durante la evaluación; no consume la sesión. */
export function revealHangman(assessmentToken: string, itemId: string, guessedLetters: string[]) {
  return apiFetch<HangmanReveal>('/evaluations/reveal', {
    method: 'POST',
    body: JSON.stringify({ assessmentToken, itemId, guessedLetters }),
  });
}

export function submitAssessment(assessmentToken: string, answers: AssessmentAnswer[], key = newIdempotencyKey('submit')) {
  return apiFetch<AssessmentResult>('/evaluations/submit', {
    method: 'POST',
    headers: { 'Idempotency-Key': key },
    body: JSON.stringify({ assessmentToken, answers }),
  });
}

export function listAttempts(limit = 20) {
  return apiFetch<{ items: AttemptSummary[]; nextCursor?: string }>(`/evaluations/attempts?limit=${limit}`);
}

export function getAttempt(attemptId: string) {
  return apiFetch<AttemptSummary>(`/evaluations/attempts/${attemptId}`);
}

export type ChallengeContext = { levelId: string; levelTitle?: string; level?: import('./content').LevelSummary; lesson?: LessonSummary };
