import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import { abandonGame, readGameSession, startGame, submitGameAction, type GameSession } from '../../api/games';
import { errorMessage, newIdempotencyKey } from '../../api/httpClient';
import BrandLogo from '../../components/common/BrandLogo';
import Notice from '../../components/common/Notice';
import UserAvatar from '../../components/common/UserAvatar';
import HangmanBoard from '../../components/games/HangmanBoard';
import WordSearchBoard, { type GameCell } from '../../components/games/WordSearchBoard';
import TapiMascot from '../../components/mascot/TapiMascot';
import { colors, fontFamily } from '../../theme';
import type { RootScreenProps } from '../../navigation/types';

const names = { QUIZ: 'Quiz', WORD_SEARCH: 'Sopa de letras', HANGMAN: 'Ahorcado' };

/** Partidas y resultados de los frames Repaso, con estado oficial del servidor. */
export default function GamePlayScreen({ route, navigation }: RootScreenProps<'GamePlay'>) {
  const [session, setSession] = useState<GameSession>();
  const [error, setError] = useState('');
  const [noticeTone, setNoticeTone] = useState<'error' | 'info'>('error');
  const [busy, setBusy] = useState(false);
  const [choice, setChoice] = useState<string>();
  const [paths, setPaths] = useState<Record<string, GameCell[]>>({});
  const lock = useRef(false);
  const retry = useRef<{ payload: string; key: string } | undefined>(undefined);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);

  async function load() {
    setError('');
    try { setSession(await readGameSession(route.params.sessionId)); }
    catch (cause) { setNoticeTone('error'); setError(errorMessage(cause)); }
  }
  useEffect(() => { void load(); }, [route.params.sessionId]);

  async function act(action: Record<string, unknown>) {
    if (!session || lock.current || session.status !== 'ACTIVE') return false;
    lock.current = true;
    setBusy(true);
    setError('');
    const payload = JSON.stringify(action);
    if (retry.current?.payload !== payload) retry.current = { payload, key: newIdempotencyKey('action') };
    try {
      const updated = await submitGameAction(session.id, action, retry.current.key);
      setSession(updated);
      retry.current = undefined;
      return true;
    } catch (cause) {
      setNoticeTone('error');
      setError(errorMessage(cause));
      // Recupera el estado si la respuesta se perdió después de guardar la acción.
      try { setSession(await readGameSession(session.id)); } catch { /* El mensaje original permite reintentar. */ }
      return false;
    } finally { lock.current = false; setBusy(false); }
  }

  function leave() {
    if (session?.status !== 'ACTIVE') { navigation.goBack(); return; }
    Alert.alert('¿Salir del repaso?', 'La partida se abandonará. No gastarás energía.', [
      { text: 'Seguir jugando', style: 'cancel' },
      { text: 'Salir', onPress: async () => {
        if (lock.current) return;
        lock.current = true;
        setBusy(true);
        try { await abandonGame(session.id); navigation.navigate('Games'); }
        catch (cause) { setNoticeTone('error'); setError(errorMessage(cause)); }
        finally { lock.current = false; setBusy(false); }
      } },
    ]);
  }

  async function again() {
    if (!session || lock.current) return;
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      const next = await startGame(session.gameType, session.mode, session.levelId);
      navigation.replace('GamePlay', { sessionId: next.id });
    } catch (cause) { setNoticeTone('error'); setError(errorMessage(cause)); }
    finally { lock.current = false; setBusy(false); }
  }

  async function foundWord(wordId: string, from: GameCell, end: GameCell) {
    if (!session || busy) return;
    if (session.progress.foundWordIds?.includes(wordId)) return;
    setError('');
    const dr = end.row - from.row, dc = end.col - from.col;
    const path = Array.from({ length: Math.max(Math.abs(dr), Math.abs(dc)) + 1 },
      (_, i) => ({ row: from.row + Math.sign(dr) * i, col: from.col + Math.sign(dc) * i }));
    if (await act({ type: 'WORD_FOUND', wordId, start: from, end })) {
      setPaths(prev => ({ ...prev, [wordId]: path }));
    }
  }

  const p = session?.progress;
  const question = session?.activity.questions?.find(q => !p?.quizAnswers?.[q.id]);
  useEffect(() => { setChoice(undefined); }, [question?.id]);
  const puzzle = session?.activity.puzzles?.find(item => item.id === p?.currentItemId);
  const wordFinished = Boolean(p?.revealedMask && !p.revealedMask.includes('_')) || p?.mistakesRemaining === 0;
  const lastWord = (p?.completedItems ?? 0) + 1 >= (p?.totalItems ?? 1);
  useEffect(() => {
    if (wordFinished || session?.result) scroll.current?.scrollTo({ y: 0, animated: false });
  }, [wordFinished, session?.result]);
  const finished = Boolean(session?.result);
  const inactive = session && session.status !== 'ACTIVE' && !finished;
  const selections: Record<string, { start: GameCell; end: GameCell }> = {
    ...Object.fromEntries(Object.entries(paths).map(([id, path]) => [id, { start: path[0], end: path[path.length - 1] }])),
    ...(p?.foundSelections ?? {}),
  };

  async function next() {
    if (session?.gameType === 'QUIZ' && question && choice) {
      if (await act({ type: 'QUIZ_CHOICE', itemId: question.id, optionId: choice })) {
        setChoice(undefined);
        scroll.current?.scrollTo({ y: 0, animated: false });
      }
    } else if (session?.gameType === 'HANGMAN' && wordFinished) {
      if (await act({ type: 'NEXT_WORD', puzzleId: p?.currentItemId })) scroll.current?.scrollTo({ y: 0, animated: false });
    } else if (session?.gameType === 'WORD_SEARCH') {
      Alert.alert('¿Terminar el repaso?', `Encontraste ${p?.completedItems} de ${p?.totalItems} palabras.`, [
        { text: 'Seguir buscando', style: 'cancel' },
        { text: 'Ver resultado', onPress: () => { void act({ type: 'FINISH_WORD_SEARCH' }); } },
      ]);
    }
  }

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView ref={scroll} contentContainerStyle={s.scroll}>
        <View style={s.page}>
          <View style={s.header}>
            <TouchableOpacity accessibilityRole="button" accessibilityLabel="Volver" disabled={busy} onPress={leave} style={s.back}>
              <Svg width={22} height={22} viewBox="0 0 24 24"><Path d="m14 6-6 6 6 6" fill="none" stroke={colors.ink} strokeWidth={2} /></Svg>
            </TouchableOpacity>
            <BrandLogo scale={1} />
            <UserAvatar style={s.avatar} />
          </View>
          {!session && <View style={s.loading}><ActivityIndicator color={colors.greenDeep} /><Text style={s.body}>Cargando partida…</Text></View>}
          {inactive && <View style={s.card}><Text style={s.title}>{session.status === 'EXPIRED' ? 'La partida expiró' : 'Partida abandonada'}</Text><Text style={s.body}>Puedes comenzar un nuevo repaso.</Text><Button label="Jugar otra vez" onPress={again} disabled={busy} /></View>}
          {session && !inactive && !finished && <>
            <Text style={s.context}>{session.mode === 'LEVEL' ? 'Repaso por nivel' : 'Repaso general'}</Text>
            <View style={s.row}><Text style={s.chip}>Juego de repaso</Text><Text style={s.counter}>{p?.completedItems}/{p?.totalItems}{session.gameType === 'WORD_SEARCH' ? ' palabras' : ''}</Text></View>
            <Text style={s.title}>{session.gameType === 'HANGMAN' ? `Palabra ${(p?.completedItems ?? 0) + 1} de ${p?.totalItems}` : session.gameType === 'QUIZ' ? 'Quiz de repaso' : 'Sopa de letras'}</Text>
            <View style={s.progress}>{Array.from({ length: p?.totalItems ?? 0 }, (_, i) => <View key={i} style={[s.segment, i < (p?.completedItems ?? 0) && s.segmentDone]} />)}</View>
            {session.gameType !== 'QUIZ' && <Text style={s.body}>{session.gameType === 'WORD_SEARCH' ? 'Encuentra las seis palabras de tus lecciones completadas.' : 'Adivina el concepto relacionado con la ética en TI.'}</Text>}
            <View style={s.card}>
              {session.gameType === 'QUIZ' && question && <>
                <View style={s.row}><Text style={s.chip}>Quiz</Text><Text style={s.chip}>Mín. {session.activity.minCorrect}/{p?.totalItems}</Text></View>
                <Text style={s.question}>{question.prompt}</Text>
                <View style={s.options}>{question.options.map((option, i) => <TouchableOpacity key={option.id} accessibilityRole="button" accessibilityState={{ selected: choice === option.id, disabled: busy }} disabled={busy} onPress={() => setChoice(option.id)} style={[s.option, choice === option.id && s.selected]}>
                  <Text style={s.letter}>{String.fromCharCode(65 + i)}</Text><Text style={[s.body, s.flex]}>{option.text}</Text>
                </TouchableOpacity>)}</View>
              </>}
              {session.gameType === 'WORD_SEARCH' && session.activity.cells && session.activity.targetWords && <>
                <WordSearchBoard
                  cells={session.activity.cells}
                  targetWords={session.activity.targetWords}
                  foundIds={p?.foundWordIds ?? []}
                  selections={selections}
                  disabled={busy}
                  onSelect={(id, from, end) => { void foundWord(id, from, end); }}
                  onInvalid={message => { setNoticeTone('info'); setError(message); }}
                />
                {!!error && noticeTone === 'info' && <Notice message={error} tone="info" style={s.inlineNotice} />}
              </>}
              {session.gameType === 'HANGMAN' && session.activity.puzzles && <>
                <HangmanBoard
                  puzzles={session.activity.puzzles}
                  index={Math.max(0, session.activity.puzzles.findIndex(item => item.id === p?.currentItemId))}
                  mistakesRemaining={p?.mistakesRemaining ?? 6}
                  guessedLetters={p?.guessedLetters ?? []}
                  revealedMask={p?.revealedMask}
                  disabled={busy}
                  onGuess={(puzzleId, letter) => { void act({ type: 'LETTER_GUESS', puzzleId, letter }); }}
                />
                {wordFinished && <View style={s.wordOutcome}>
                  <Text accessibilityRole="status" style={s.wordOutcomeTitle}>{p?.mistakesRemaining === 0 ? 'Se agotaron los intentos' : '¡Palabra encontrada!'}</Text>
                  <Text style={s.body}>{p?.mistakesRemaining === 0
                    ? `Esta palabra no se completó. ${lastWord ? 'Ya puedes consultar el resultado del repaso.' : 'Puedes continuar con la siguiente palabra.'} No gastaste energía.`
                    : lastWord ? 'Completaste la última palabra. Consulta tu resultado.' : 'Continúa con la siguiente palabra del repaso.'}</Text>
                  <Button label={busy ? 'Enviando…' : lastWord ? 'Ver resultado' : 'Siguiente palabra'} onPress={next} disabled={busy} />
                </View>}
              </>}
              <View style={s.mascotArea}>
                <View style={s.bubble}><Text style={s.bubbleTitle}>{session.gameType === 'QUIZ' ? 'Ejemplo' : '¡Tú puedes!'}</Text><Text style={s.body}>{session.gameType === 'HANGMAN' ? puzzle?.hint : session.gameType === 'WORD_SEARCH' ? 'Busca seis palabras para superar este repaso.' : 'Recuerda que la ética influye en tus decisiones y en sus consecuencias.'}</Text></View>
                <TapiMascot mood={session.gameType === 'HANGMAN' && p?.mistakesRemaining === 0 ? 'animo' : 'feliz'} size={190} style={s.mascot} label="Tapi te acompaña en el repaso" />
              </View>
            </View>
          </>}
          {session?.result && <>
            <View style={s.card}>
              <Text style={[s.chip, { alignSelf: 'flex-start' }]}>Repaso</Text>
              <Text style={s.resultTitle}>{session.result.success ? '¡Repaso completado!' : '¡Buen intento!'}</Text>
              <Text style={s.body}>Acertaste {session.result.correctCount} de {session.result.totalItems} {session.gameType === 'QUIZ' ? 'preguntas' : 'palabras'}.{session.result.xpAwarded > 0 ? ` Primera victoria: +${session.result.xpAwarded} puntos de repaso.` : session.result.success ? ' Puedes volver a practicar cuando quieras.' : ` Necesitas ${session.activity.minCorrect ?? '—'} para aprobar. Puedes jugar sin gastar energía.`}</Text>
              <View style={s.wordList}><Text style={s.chip}>{names[session.gameType]}</Text><Text style={s.chip}>+{session.result.xpAwarded} XP</Text><Text style={s.chip}>{session.result.energySpent} gastadas</Text></View>
              <View style={s.resultIcon}><Svg width={64} height={64} viewBox="0 0 64 64"><Circle cx="32" cy="32" r="29" fill={colors.green} /><Path d={session.result.success ? 'm18 32 9 9 19-20' : 'M32 16v22m0 8v2'} fill="none" stroke="white" strokeWidth={4} strokeLinecap="round" /></Svg><Text style={s.feedback}>{session.result.success ? '¡Buen repaso! Sigue así' : 'Cada intento te ayuda a aprender'}</Text></View>
              <View style={s.resultMascot}><Text style={s.resultBubble}>{session.result.success ? '¡Excelente!\nSigue repasando.' : '¡Vamos\notra vez!'}</Text><TapiMascot mood={session.result.success ? 'feliz' : 'animo'} size={270} label="Tapi con el resultado del repaso" /></View>
            </View>
            <Button label={busy ? 'Preparando…' : session.result.success ? 'Jugar otra vez' : 'Volver a intentar'} onPress={again} disabled={busy} />
            <TouchableOpacity accessibilityRole="button" onPress={() => navigation.navigate('Games')} style={s.return}><Text style={s.counter}>Volver a Juegos</Text></TouchableOpacity>
          </>}
          {!!error && noticeTone === 'error' && <View style={s.errorBox}><Notice message={error} />{!session && <Button label="Reintentar" onPress={load} />}</View>}
          {session && !finished && !inactive && <>
            <View style={s.dots}><View style={s.dot} /><View style={[s.dot, s.segmentDone]} /><View style={s.dot} /></View>
            <View style={s.buttons}><Button label="Volver" onPress={leave} secondary disabled={busy} /><Button label={busy ? 'Enviando…' : 'Continuar'} onPress={next} disabled={busy || (session.gameType === 'QUIZ' ? !choice : session.gameType === 'HANGMAN' && !wordFinished)} /></View>
          </>}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Button({ label, onPress, disabled, secondary }: { label: string; onPress: () => void; disabled?: boolean; secondary?: boolean }) {
  return <TouchableOpacity accessibilityRole="button" accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={onPress} style={[s.button, secondary && s.secondary, disabled && { opacity: 0.45 }]}><Text style={[s.buttonText, secondary && { color: colors.ink }]}>{label}</Text></TouchableOpacity>;
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { alignItems: 'center', paddingBottom: 28 },
  page: { width: '100%', maxWidth: 490, paddingHorizontal: 16 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 18, paddingVertical: 22 },
  back: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  avatar: { width: 38, height: 40, borderRadius: 20, marginLeft: 'auto' },
  context: { color: colors.inkMuted, fontFamily: fontFamily.regular, fontSize: 13, marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 },
  chip: { backgroundColor: colors.mintWash, color: colors.greenDeep, fontFamily: fontFamily.semibold, fontSize: 12, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 5, overflow: 'hidden' },
  title: { color: colors.ink, fontFamily: fontFamily.extrabold, fontSize: 26, marginVertical: 10 },
  counter: { color: colors.ink, fontFamily: fontFamily.bold, fontSize: 14 },
  body: { color: colors.inkMuted, fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 21 },
  progress: { flexDirection: 'row', gap: 5, marginBottom: 14 },
  segment: { flex: 1, height: 6, backgroundColor: colors.border, borderRadius: 3 },
  segmentDone: { backgroundColor: colors.green },
  card: { backgroundColor: colors.surface, borderRadius: 28, padding: 16, marginVertical: 16, overflow: 'hidden' },
  question: { color: colors.ink, fontFamily: fontFamily.extrabold, fontSize: 25, lineHeight: 30, marginVertical: 24 },
  options: { gap: 12 },
  option: { borderWidth: 1, borderColor: colors.border, borderRadius: 16, padding: 12, minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 12 },
  selected: { borderWidth: 2, borderColor: colors.green },
  letter: { fontFamily: fontFamily.semibold, color: colors.ink, backgroundColor: colors.background, padding: 9, borderRadius: 10, overflow: 'hidden' },
  flex: { flex: 1 },
  mascotArea: { minHeight: 240, marginTop: 26, paddingBottom: 115 },
  bubble: { backgroundColor: colors.mintWash, borderRadius: 34, padding: 22, width: '72%' },
  bubbleTitle: { color: colors.greenDeep, fontSize: 16, fontFamily: fontFamily.bold, marginBottom: 6 },
  mascot: { position: 'absolute', right: -25, bottom: -30 },
  wordList: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 22 },
  feedback: { color: colors.greenDeep, fontFamily: fontFamily.semibold, fontSize: 14, textAlign: 'center', marginTop: 14 },
  wordOutcome: { gap: 14 },
  wordOutcomeTitle: { color: colors.ink, fontFamily: fontFamily.bold, fontSize: 21 },
  buttons: { flexDirection: 'row', gap: 12 },
  button: { flexGrow: 1, flexBasis: 0, minHeight: 52, borderRadius: 28, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  secondary: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  buttonText: { color: colors.surface, fontFamily: fontFamily.semibold, fontSize: 16 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 12, marginBottom: 14 },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.border },
  resultTitle: { fontFamily: fontFamily.extrabold, fontSize: 32, lineHeight: 39, color: colors.ink, marginVertical: 24 },
  resultIcon: { alignItems: 'center', marginVertical: 26 },
  resultMascot: { paddingTop: 25 },
  resultBubble: { alignSelf: 'flex-end', backgroundColor: colors.mintWash, borderRadius: 24, padding: 14, color: colors.greenDeep, fontFamily: fontFamily.semibold, fontSize: 12, textAlign: 'center', marginBottom: -50 },
  return: { padding: 18, alignItems: 'center' },
  errorBox: { marginVertical: 16, gap: 12 },
  inlineNotice: { marginTop: 12 },
  loading: { padding: 30, alignItems: 'center', gap: 12 },
});
