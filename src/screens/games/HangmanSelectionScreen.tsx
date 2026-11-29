import QuizReviewSelectionScreen from './QuizReviewSelectionScreen';
import type { RootScreenProps } from '../../navigation/types';

/** Misma selección de repaso, especializada en ahorcado. */
export default function HangmanSelectionScreen(props: RootScreenProps<'HangmanSelection'>) {
  return <QuizReviewSelectionScreen {...(props as unknown as RootScreenProps<'QuizReviewSelection'>)} />;
}
