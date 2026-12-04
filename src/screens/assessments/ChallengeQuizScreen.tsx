import { useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { revealHangman, submitAssessment, type AssessmentAnswer, type HangmanReveal } from '../../api/assessments';
import { errorMessage, newIdempotencyKey } from '../../api/httpClient';
import BrandLogo from '../../components/common/BrandLogo';
import Notice from '../../components/common/Notice';
import UserAvatar from '../../components/common/UserAvatar';
import HangmanBoard from '../../components/games/HangmanBoard';
import WordSearchBoard, { type GameCell } from '../../components/games/WordSearchBoard';
import TapiMascot from '../../components/mascot/TapiMascot';
import { colors, fontFamily, frame } from '../../theme';
import type { RootScreenProps } from '../../navigation/types';

type Selection = { start: GameCell; end: GameCell };

/** Evaluaciones de lección y desafío: quiz, sopa o ahorcado según el tipo publicado. */
export default function ChallengeQuizScreen({ route, navigation }: RootScreenProps<'Challenge'>) {
  const session = route.params.session;
  const tipo = session.activity?.type ?? 'QUIZ';
  const questions = session.activity?.questions ?? [];
  const targetWords = session.activity?.targetWords ?? [];
  const puzzles = session.activity?.puzzles ?? [];
  const cells = session.activity?.cells ?? [];
  const total = tipo === 'WORD_SEARCH' ? targetWords.length
    : tipo === 'HANGMAN' ? puzzles.length : questions.length;

  const [index, setIndex] = useState(0);
  const [wordIndex, setWordIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [found, setFound] = useState<Record<string, Selection>>({});
  const [letters, setLetters] = useState<Record<string, string[]>>({});
  const [reveals, setReveals] = useState<Record<string, HangmanReveal>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [noticeTone, setNoticeTone] = useState<'error' | 'info'>('error');
  const [questionHeight, setQuestionHeight] = useState(0);
  const [optionsHeight, setOptionsHeight] = useState(0);
  const [activityHeight, setActivityHeight] = useState(0);
  const [helpHeight, setHelpHeight] = useState(0);
  const [noticeHeight, setNoticeHeight] = useState(0);
  const submit = useRef({ token: session.assessmentToken, key: newIdempotencyKey('submit') });
  const lock = useRef(false);
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const scale = Math.min(width, 490) / frame.referenceWidth;
  const px = (n: number) => n * scale;
  const baseCanvasHeight = Math.max(820, height - insets.top - insets.bottom - 16);
  const baseCardHeight = baseCanvasHeight - 185 - 140;
  const optionsTop = Math.max(168, 66 + questionHeight / scale + 18);
  const cardHeight = tipo === 'QUIZ'
    ? Math.max(baseCardHeight, optionsTop + optionsHeight / scale + Math.max(180, helpHeight / scale + 36))
    : Math.max(baseCardHeight, 66 + activityHeight / scale + Math.max(210, helpHeight / scale + 36));
  const serverError = Boolean(error) && noticeTone === 'error';
  const noticeSpace = serverError ? Math.max(noticeHeight / scale, 52) + 32 : 0;
  const canvasHeight = Math.max(baseCanvasHeight, 185 + cardHeight + 140 + noticeSpace);
  const dotsTop = canvasHeight - 108;
  const buttonsTop = canvasHeight - 84;
  const question = questions[index];
  const selected = question ? answers[question.id] : undefined;
  const puzzle = puzzles[wordIndex];
  const reveal = puzzle ? reveals[puzzle.id] : undefined;
  const currentLetters = puzzle ? letters[puzzle.id] ?? [] : [];
  const activeIndex = tipo === 'HANGMAN' ? wordIndex : index;
  const caption = tipo === 'WORD_SEARCH'
    ? `${Object.keys(found).length}/${total} palabras`
    : `${activeIndex + 1}/${total}`;
  const titulo = tipo === 'WORD_SEARCH' ? 'Sopa de letras'
    : tipo === 'HANGMAN' ? 'Ahorcado'
      : session.scope?.kind === 'LESSON' ? 'Evaluación de lección' : 'Desafío de nivel';

  function choose(optionId: string) {
    if (!question) return;
    setAnswers(prev => ({ ...prev, [question.id]: optionId }));
  }

  function foundWord(id: string, start: GameCell, end: GameCell) {
    setError('');
    setFound(prev => ({ ...prev, [id]: { start, end } }));
  }

  function invalidSelection(message: string) {
    setNoticeTone('info');
    setError(message);
  }

  async function guess(puzzleId: string, letter: string) {
    if (busy || letters[puzzleId]?.includes(letter)) return;
    const next = [...(letters[puzzleId] ?? []), letter];
    setLetters(prev => ({ ...prev, [puzzleId]: next }));
    setBusy(true);
    setError('');
    try {
      const actualizado = await revealHangman(session.assessmentToken, puzzleId, next);
      setReveals(prev => ({ ...prev, [puzzleId]: actualizado }));
    } catch (cause) {
      setNoticeTone('error');
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  function buildAnswers(): AssessmentAnswer[] {
    if (tipo === 'WORD_SEARCH') {
      return targetWords.map(word => {
        const sel = found[word.id];
        return sel
          ? { type: 'WORD_SEARCH' as const, itemId: word.id, startRow: sel.start.row, startCol: sel.start.col,
              endRow: sel.end.row, endCol: sel.end.col }
          : { type: 'WORD_SEARCH' as const, itemId: word.id, startRow: 0, startCol: 0, endRow: 0, endCol: 0 };
      });
    }
    if (tipo === 'HANGMAN') {
      return puzzles.map(item => ({ type: 'HANGMAN' as const, itemId: item.id, guessedLetters: letters[item.id] ?? [] }));
    }
    return questions.map(q => ({ type: 'QUIZ' as const, itemId: q.id, optionId: answers[q.id] }));
  }

  async function next(skipWord = false) {
    if (lock.current) return;
    if (tipo === 'QUIZ') {
      if (!question || !selected) return;
      if (index < questions.length - 1) { setIndex(i => i + 1); return; }
    } else if (tipo === 'HANGMAN') {
      if (!skipWord && !reveal?.finished) return;
      if (wordIndex < puzzles.length - 1) { setWordIndex(i => i + 1); return; }
    } else if (Object.keys(found).length === 0) {
      return;
    }
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      if (submit.current.token !== session.assessmentToken) {
        submit.current = { token: session.assessmentToken, key: newIdempotencyKey('submit') };
      }
      const result = await submitAssessment(session.assessmentToken, buildAnswers(), submit.current.key);
      const esLeccion = session.scope?.kind === 'LESSON';
      navigation.replace('AssessmentResult', {
        variant: result.passed ? (esLeccion ? 'lesson-passed' : 'level-passed') : 'failed',
        result,
      });
    } catch (cause) {
      setNoticeTone('error');
      setError(errorMessage(cause));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  function back() {
    if (tipo === 'QUIZ' && index > 0) setIndex(i => i - 1);
    else if (tipo === 'HANGMAN' && wordIndex > 0) setWordIndex(i => i - 1);
    else navigation.goBack();
  }

  if (!total) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
          <View style={styles.canvas}>
            <Text style={{ fontSize: px(24), fontFamily: fontFamily.extrabold, color: colors.ink }}>
              {tipo === 'WORD_SEARCH' ? 'Sopa de letras' : tipo === 'HANGMAN' ? 'Ahorcado' : 'Desafío de nivel'}
            </Text>
            <Text style={{ fontSize: px(14), fontFamily: fontFamily.regular, color: colors.inkMuted, marginTop: px(12) }}>
              El backend no entregó ítems para esta sesión. Vuelve a intentarlo cuando el generador esté disponible.
            </Text>
            <TouchableOpacity accessibilityRole="button" onPress={() => navigation.navigate('Levels')} style={{ marginTop: px(24), backgroundColor: colors.navy, borderRadius: px(26), paddingVertical: px(14), paddingHorizontal: px(28) }}>
              <Text style={{ color: colors.surface, fontFamily: fontFamily.semibold, fontSize: px(15) }}>Volver a lecciones</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const segmentWidth = (350 - (total - 1) * 6) / total;
  const buttonLabel = tipo === 'HANGMAN' && wordIndex < puzzles.length - 1
    ? 'Siguiente palabra' : tipo === 'QUIZ' && index < questions.length - 1 ? 'Continuar ›' : busy ? 'Enviando…' : 'Enviar';
  const hangmanDone = Boolean(reveal?.finished);
  const canContinue = tipo === 'QUIZ' ? Boolean(selected)
    : tipo === 'HANGMAN' ? hangmanDone : Object.keys(found).length > 0;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <View style={[styles.canvas, { width: px(390), height: px(canvasHeight) }]}>
          <TouchableOpacity accessibilityRole="button" accessibilityLabel="Volver" onPress={back} style={[styles.back, { left: px(18), top: px(57), width: px(38), height: px(38), minWidth: 44, minHeight: 44, borderRadius: px(19) }]}>
            <Svg width={px(20)} height={px(20)} viewBox="0 0 24 24" fill="none"><Path d="m14.5 5-7 7 7 7" stroke={colors.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
          </TouchableOpacity>
          <View style={[styles.logo, { left: px(76), top: px(64) }]}><BrandLogo scale={scale} /></View>
          <UserAvatar style={{ position: 'absolute', right: px(18), top: px(58), width: px(38), height: px(40), borderRadius: px(19) }} />

          <Text style={[styles.context, { left: px(20), top: px(118), fontSize: px(18) }]}>{titulo}</Text>
          <Text style={[styles.caption, { right: px(20), top: px(124), fontSize: px(12) }]}>{caption}</Text>
          <View style={[styles.segments, { left: px(20), right: px(20), top: px(155) }]}>
            {Array.from({ length: total }, (_, i) => (
              <View key={i} style={{ width: px(segmentWidth), height: px(6), borderRadius: px(3), backgroundColor: i <= activeIndex ? colors.green : colors.border }} />
            ))}
          </View>

          <View style={[styles.card, { left: px(14), top: px(185), width: px(362), height: px(cardHeight), borderRadius: px(20) }]}>
            <View style={[styles.chip, { left: px(18), top: px(18), paddingHorizontal: px(10), paddingVertical: px(5), borderRadius: px(8) }]}>
              <Text style={{ color: colors.greenDeep, fontFamily: fontFamily.semibold, fontSize: px(12) }}>
                {tipo === 'QUIZ' ? 'Quiz' : tipo === 'WORD_SEARCH' ? 'Palabras' : `Palabra ${wordIndex + 1}`}
              </Text>
            </View>
            <Text style={[styles.minLabel, { right: px(18), top: px(22), fontSize: px(11) }]}>Mín. {session.minCorrect}/{total}</Text>

            {tipo === 'QUIZ' && question && <>
              <Text onLayout={event => setQuestionHeight(event.nativeEvent.layout.height)} style={[styles.question, { left: px(18), top: px(66), width: px(320), fontSize: Math.max(20, px(22)), lineHeight: Math.max(27, px(28)) }]}>{question.prompt}</Text>
              <View onLayout={event => setOptionsHeight(event.nativeEvent.layout.height)} style={{ position: 'absolute', left: px(18), top: px(optionsTop), width: px(320), gap: px(10) }}>
                {question.options.map((option, i) => (
                  <TouchableOpacity key={option.id} accessibilityRole="button" accessibilityState={{ selected: selected === option.id }} onPress={() => choose(option.id)} style={[styles.option, selected === option.id && { borderColor: colors.green, borderWidth: 2 }, { borderRadius: px(14), paddingVertical: px(12), minHeight: 56 }]}>
                    <View style={[styles.letter, { marginLeft: px(10), width: px(30), height: px(30), borderRadius: px(8) }]}><Text style={[styles.letterText, { fontSize: px(14) }]}>{String.fromCharCode(65 + i)}</Text></View>
                    <Text style={[styles.optionText, { fontSize: Math.max(14, px(14)), lineHeight: Math.max(20, px(20)), marginRight: px(10) }]}>{option.text}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>}

            {tipo === 'WORD_SEARCH' && cells.length > 0 && (
              <View
                onLayout={event => setActivityHeight(event.nativeEvent.layout.height)}
                style={{ position: 'absolute', left: px(18), right: px(18), top: px(66) }}
              >
                <WordSearchBoard cells={cells} targetWords={targetWords} foundIds={Object.keys(found)} selections={found}
                  disabled={busy} onSelect={foundWord} onInvalid={invalidSelection} />
                {!!error && noticeTone === 'info' && <Notice message={error} tone="info" style={{ marginTop: px(12) }} />}
              </View>
            )}

            {tipo === 'HANGMAN' && puzzles.length > 0 && (
              <View
                onLayout={event => setActivityHeight(event.nativeEvent.layout.height)}
                style={{ position: 'absolute', left: px(18), right: px(18), top: px(66) }}
              >
                <HangmanBoard puzzles={puzzles} index={wordIndex}
                  mistakesRemaining={reveal?.mistakesRemaining ?? puzzle?.maxMistakes ?? 6}
                  guessedLetters={currentLetters} revealedMask={reveal?.revealedMask}
                  disabled={busy} onGuess={guess} />
                <Text style={{ color: colors.greenDeep, fontFamily: fontFamily.semibold, fontSize: px(12), textAlign: 'center', marginTop: px(10) }}>{puzzle?.hint}</Text>
                {reveal?.finished && (
                  <Text accessibilityRole="status" style={{ color: colors.ink, fontFamily: fontFamily.bold, fontSize: px(13), textAlign: 'center', marginTop: px(6) }}>
                    {reveal.won ? '¡Palabra encontrada!' : 'Se agotaron los intentos'}
                  </Text>
                )}
                {!hangmanDone && (
                  <TouchableOpacity accessibilityRole="button" disabled={busy} onPress={() => next(true)}
                    style={{ alignSelf: 'center', marginTop: px(8), paddingVertical: px(6), paddingHorizontal: px(14) }}>
                    <Text style={{ color: colors.inkMuted, fontFamily: fontFamily.semibold, fontSize: px(12), textDecorationLine: 'underline' }}>Omitir palabra</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}

            <View onLayout={event => setHelpHeight(event.nativeEvent.layout.height)}
              style={[styles.help, { right: px(12), bottom: px(16), width: px(150), borderRadius: px(14) }]}>
              <Text style={[styles.helpTitle, { fontSize: 14 }]}>{tipo === 'QUIZ' ? 'Recuerda' : '¡Tú puedes!'}</Text>
              <Text style={[styles.helpText, { fontSize: 13, lineHeight: 18, marginTop: px(4) }]}>
                {tipo === 'HANGMAN' ? puzzle?.hint : tipo === 'WORD_SEARCH' ? 'Encuentra las palabras de tus lecciones.' : 'Recuerda por qué cada respuesta importa.'}
              </Text>
            </View>
            <TapiMascot mood="feliz" size={px(160)} style={{ position: 'absolute', left: px(14), bottom: px(-20) }} label="Tapi acompaña la evaluación" />
          </View>

          {serverError && <Notice message={error} onLayout={event => setNoticeHeight(event.nativeEvent.layout.height)}
            style={{ position: 'absolute', left: px(14), right: px(14), top: px(185 + cardHeight + 32) }} />}

          <View style={[styles.dots, { top: px(dotsTop) }]}>
            {Array.from({ length: total }, (_, i) => <View key={i} style={[styles.dot, { backgroundColor: i === activeIndex ? colors.green : colors.border }]} />)}
          </View>
          <TouchableOpacity accessibilityRole="button" disabled={busy} onPress={back} style={[styles.secondary, { left: px(20), top: px(buttonsTop), width: px(170), minHeight: 48, height: px(51), borderRadius: px(26) }]}>
            <Text style={[styles.secondaryText, { fontSize: px(15) }]}>‹ Volver</Text>
          </TouchableOpacity>
          <TouchableOpacity accessibilityRole="button" accessibilityState={{ disabled: !canContinue || busy }} disabled={!canContinue || busy} onPress={() => next()} style={[styles.primary, { opacity: canContinue && !busy ? 1 : 0.45, left: px(198), top: px(buttonsTop), width: px(172), minHeight: 48, height: px(51), borderRadius: px(26) }]}>
            <Text style={[styles.primaryText, { fontSize: px(15) }]}>{buttonLabel}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1, backgroundColor: colors.background },
  scrollContent: { alignItems: 'center' },
  canvas: { backgroundColor: colors.background, overflow: 'hidden' },
  back: { position: 'absolute', backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  logo: { position: 'absolute' },
  context: { position: 'absolute', color: colors.ink, fontFamily: fontFamily.bold },
  caption: { position: 'absolute', color: colors.inkMuted, fontFamily: fontFamily.regular },
  segments: { position: 'absolute', flexDirection: 'row', justifyContent: 'space-between' },
  card: { position: 'absolute', backgroundColor: colors.surface, overflow: 'hidden' },
  chip: { position: 'absolute', backgroundColor: colors.mintWash },
  minLabel: { position: 'absolute', color: colors.greenDeep, fontFamily: fontFamily.semibold },
  question: { position: 'absolute', color: colors.ink, fontFamily: fontFamily.extrabold, letterSpacing: -0.5 },
  option: { borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12 },
  letter: { backgroundColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  letterText: { color: colors.inkMuted, fontFamily: fontFamily.semibold },
  optionText: { color: colors.inkMuted, fontFamily: fontFamily.regular, flex: 1 },
  help: { position: 'absolute', backgroundColor: '#EBF8F2', padding: 10 },
  helpTitle: { color: colors.greenDeep, fontFamily: fontFamily.bold },
  helpText: { color: colors.inkMuted, fontFamily: fontFamily.regular },
  dots: { position: 'absolute', left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  secondary: { position: 'absolute', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { color: colors.ink, fontFamily: fontFamily.semibold },
  primary: { position: 'absolute', backgroundColor: colors.navy, alignItems: 'center', justifyContent: 'center' },
  primaryText: { color: colors.surface, fontFamily: fontFamily.semibold },
});
