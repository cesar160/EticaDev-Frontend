import QuizReviewSelectionScreen from './QuizReviewSelectionScreen';
import type { RootScreenProps } from '../../navigation/types';

/** Misma selección de repaso, especializada en sopa de letras. */
export default function WordSearchSelectionScreen(props: RootScreenProps<'WordSearchSelection'>) {
  return <QuizReviewSelectionScreen {...(props as unknown as RootScreenProps<'QuizReviewSelection'>)} />;
}
