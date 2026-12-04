import { apiFetch } from './httpClient';
import { setDisplayName } from './account';

export type Badge = {
  id: string;
  name: string;
  description: string;
  iconKey?: string;
  position: number;
  earned: boolean;
  earnedAt?: string;
  unlockCondition: string;
};

export type EnergyStatus = {
  current: number;
  maximum: number;
  nextRechargeAt?: string;
  regenerateOneEverySeconds: number;
  serverTime: string;
};

export type LevelStatus = 'AVAILABLE' | 'COMPLETED' | 'LOCKED';

export type LevelSummary = {
  id: string;
  order: number;
  title: string;
  description: string;
  status: LevelStatus;
  completedLessons: number;
  totalLessons: number;
  completionPercent: number;
};

export type LessonSummary = {
  id: string;
  levelId: string;
  position: number;
  title: string;
  status: LevelStatus;
  estimatedMinutes: number;
  activityType: string;
  firstPassXp: number;
};

export type HomeSummary = {
  user: { name: string };
  xp: { totalXp: number; earnedBadgeCount: number; lessonsCompleted: number };
  energy: EnergyStatus;
  currentLevel: LevelSummary | null;
  nextLesson: LessonSummary | null;
  recentBadges: Badge[];
  levelProgressPercent: number;
  serverTime: string;
};

/** /home: la API es la única fuente de XP, energía, progreso e insignias. */
export async function readHome() {
  const home = await apiFetch<HomeSummary>('/home');
  if (home?.user?.name) setDisplayName(home.user.name);
  return home;
}

export const readRules = () => apiFetch<LearningRules>('/app/rules');

export type LearningRules = {
  levels: number;
  lessonsPerLevel: number;
  lessonAssessment: { totalItems: number; minCorrect: number };
  levelChallenge: { totalItems: number; minCorrect: number };
  reviewQuiz: { totalItems: number; minCorrect: number };
  reviewWordSearch: { totalItems: number; minCorrect: number };
  reviewHangman: { totalItems: number; minCorrect: number };
  energy: {
    max: number;
    regenerateOneEverySeconds: number;
    failureCost: number;
    successCost: number;
    reviewCost: number;
    requiresPositiveEnergyToStartAssessment: boolean;
  };
  rewards: {
    lessonFirstPassXp: number;
    challengeFirstPassXp: number;
    reviewFirstWinXp: number;
    reviewUniquenessScope: string;
  };
  ruleVersion: string;
};

export const readLevels = () => apiFetch<{ items: LevelSummary[] }>('/levels');

export type ChallengeSummary = {
  available: boolean;
  completed: boolean;
  totalQuestions: number;
  minCorrect: number;
  firstPassXp: number;
  rewardBadgeId: string | null;
};

export type LevelDetail = {
  level: LevelSummary;
  lessons: LessonSummary[];
  challenge: ChallengeSummary;
};

export const readLevel = (levelId: string) => apiFetch<LevelDetail>(`/levels/${levelId}`);

export type LessonSection = {
  position: number;
  type: string;
  title: string;
  body: string;
  bullets?: string[];
};

export type LessonDetail = {
  id: string;
  levelId: string;
  title: string;
  position: number;
  status: LevelStatus;
  estimatedMinutes?: number;
  version?: { id: string; number: number; publishedAt: string };
  sections: LessonSection[];
  assessmentAvailable: boolean;
  activityType: string;
};

export const readLesson = (lessonId: string) => apiFetch<LessonDetail>(`/lessons/${lessonId}`);

export type ProgressOverview = {
  completedLessons: number;
  totalLessons: number;
  completedLevels: number;
  totalLevels: number;
  levels: LevelSummary[];
  lastCompletedLessonAt?: string;
};

export const readProgress = () => apiFetch<ProgressOverview>('/users/me/progress');
