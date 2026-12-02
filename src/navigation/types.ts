import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';

/** Rutas del stack raíz. Solo se añade una ruta cuando su vista existe. */
export type RootStackParamList = {
  AccountHome: undefined;
  Welcome: undefined;
  Login: undefined;
  Register: undefined;
  Home: undefined;
  Levels: undefined;
  LessonIntro?: { lessonId?: string; levelTitle?: string; totalLessons?: number };
  LessonContent: { step?: 1 | 2 | 3; lessonId?: string; levelTitle?: string; totalLessons?: number };
  AssessmentIntro: undefined;
  Quiz: { variant?: 'assessment' | 'review' };
  QuizReviewSelection: { kind?: 'quiz' | 'sopa' | 'ahorcado' };
  WordSearchGame: undefined;
  HangmanGame: undefined;
  WordSearchSelection: { kind?: 'sopa' };
  HangmanSelection: { kind?: 'ahorcado' };
  AssessmentResult: {
    variant?: 'quiz-review' | 'lesson-passed' | 'level-passed' | 'failed' | 'sopa-passed' | 'sopa-retry' | 'ahorcado-passed' | 'ahorcado-retry';
    result?: import('../api/assessments').AssessmentResult;
  };
  Games: undefined;
  GamePlay: { sessionId: string };
  Challenge: { session: import('../api/assessments').AssessmentSession; levelTitle?: string };
  ChallengeIntro?: { levelId: string; levelTitle?: string };
  Badges: undefined;
  BadgeDetail: { name: string; description: string };
  Profile: undefined;
  EditName: undefined;
  ChangePassword: undefined;
  DeleteAccount: undefined;
  Legal: { type: 'TERMS' | 'PRIVACY_NOTICE'; documents?: import('../api/account').LegalDocument[] };
  Consents: undefined;
  Arco: undefined;
  DevMenu: undefined;
  AppState: { variant?: 'error' | 'preparing' | 'no-energy' | 'no-lessons' };
};

/** Destinos de las tabs principales según el mapa de navegación del kit. */
export type MainTabParamList = {
  Home: undefined;
  Levels: undefined;
  Games: undefined;
  Progress: undefined;
  Profile: undefined;
};

export type RootScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;

export type TabScreenProps<T extends keyof MainTabParamList> =
  CompositeScreenProps<
    BottomTabScreenProps<MainTabParamList, T>,
    NativeStackScreenProps<RootStackParamList>
  >;
