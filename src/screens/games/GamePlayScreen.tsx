import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { abandonGame, readGameSession, submitGameAction, type GameSession } from '../../api/games';
import { errorMessage } from '../../api/httpClient';
import { screenStyles as s } from '../../components/common/ScreenStyles';
import BrandLogo from '../../components/common/BrandLogo';
import UserAvatar from '../../components/common/UserAvatar';
import TapiMascot from '../../components/mascot/TapiMascot';
import { colors, fontFamily, frame } from '../../theme';
import type { RootScreenProps } from '../../navigation/types';

const NOMBRES: Record<string, string> = {
  QUIZ: 'Quiz de repaso', WORD_SEARCH: 'Sopa de letras', HANGMAN: 'Ahorcado',
};
const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

/** Partida real de repaso: lee /games/sessions/{id} y envía acciones a /actions. */
export default function GamePlayScreen({ route, navigation }: RootScreenProps<'GamePlay'>) {
  const [session, setSession] = useState<GameSession>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const scale = Math.min(width, 490) / frame.referenceWidth;
  const px = (n: number) => n * scale;
  const canvasHeight = Math.max(760, height - insets.top - insets.bottom - 16);

  useEffect(() => {
    let active = true;
    readGameSession(route.params.sessionId)
      .then(data => { if (active) setSession(data); })
      .catch(cause => { if (active) setError(errorMessage(cause)); });
    return () => { active = false; };
  }, [route.params.sessionId]);

  async function act(action: Record<string, unknown>) {
    if (!session || busy) return;
    setBusy(true);
    setError('');
    try {
      const updated = await submitGameAction(session.id, action);
      setSession(updated);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  async function abandon() {
    if (!session) return;
    try {
      await abandonGame(session.id);
      navigation.navigate('Games');
    } catch (cause) {
      setError(errorMessage(cause));
    }
  }

  const progress = session?.progress;
  const activity = session?.activity;
  const finished = Boolean(session?.result);
  const segmentCount = progress?.totalItems ?? 1;
  const segmentWidth = (330 - (segmentCount - 1) * 5) / segmentCount;

  return (
    <SafeAreaView style={s.safe} edges={['top', 'bottom']}>
      <ScrollView style={s.scroll} contentContainerStyle={s.content}>
        <View style={[styles.canvas, { width: px(390), height: px(canvasHeight) }]}>
          <View style={[styles.header, { top: px(14), left: px(22), right: px(18) }]}>
            <BrandLogo scale={scale} />
            <UserAvatar style={{ width: px(38), height: px(40), borderRadius: px(19) }} />
          </View>

          <Text style={[styles.context, { top: px(76), left: px(20), fontSize: px(12) }]}>Repaso general</Text>
          <Text style={[styles.title, { top: px(98), left: px(20), fontSize: px(22) }]}>
            {NOMBRES[session?.gameType ?? ''] ?? 'Juego de repaso'}
          </Text>
          <Text style={[styles.count, { top: px(104), right: px(20), fontSize: px(12) }]}>
            {progress?.completedItems ?? 0}/{progress?.totalItems ?? 0}
          </Text>
          <View style={[styles.segments, { top: px(134), left: px(20), width: px(330) }]}>
            {Array.from({ length: segmentCount }).map((_, i) => (
              <View key={i} style={{ width: px(segmentWidth), height: px(6), borderRadius: px(3), backgroundColor: i < (progress?.completedItems ?? 0) ? colors.green : colors.border }} />
            ))}
          </View>

          <View style={[styles.card, { top: px(155), left: px(14), width: px(362), height: px(canvasHeight - 250), borderRadius: px(20) }]}>
            {!session && <Text style={s.body}>Cargando partida…</Text>}

            {session?.gameType === 'QUIZ' && (activity?.questions ?? []).map((question, i) => {
              const answered = progress?.quizAnswers?.[question.id];
              return (
                <View key={question.id} style={{ marginBottom: px(16) }}>
                  <Text style={[styles.question, { fontSize: px(15) }]}>{i + 1}. {question.prompt}</Text>
                  {(question.options ?? []).map(option => (
                    <TouchableOpacity
                      key={option.id}
                      accessibilityRole="button"
                      disabled={Boolean(answered) || busy}
                      onPress={() => act({ type: 'QUIZ_CHOICE', itemId: question.id, optionId: option.id })}
                      style={[s.option, answered === option.id && s.optionSelected, { opacity: answered ? 0.6 : 1 }]}
                    >
                      <Text style={s.body}>{option.text}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              );
            })}

            {session?.gameType === 'WORD_SEARCH' && (activity?.targetWords ?? []).map(word => {
              const found = progress?.foundWordIds?.includes(word.id);
              return (
                <TouchableOpacity
                  key={word.id}
                  accessibilityRole="button"
                  disabled={found || busy}
                  onPress={() => act({ type: 'WORD_FOUND', wordId: word.id })}
                  style={[s.option, found && s.optionSelected, { opacity: found ? 0.6 : 1 }]}
                >
                  <Text style={s.body}>{word.word}</Text>
                </TouchableOpacity>
              );
            })}

            {session?.gameType === 'HANGMAN' && (
              <View>
                <Text style={[styles.mask, { fontSize: px(24) }]}>{progress?.revealedMask ?? 'BEGIN'}</Text>
                <Text style={[styles.hint, { fontSize: px(12) }]}>Intentos: {progress?.mistakesRemaining ?? 5}</Text>
                <View style={styles.keyboard}>
                  {LETRAS.map(letter => {
                    const used = progress?.guessedLetters?.includes(letter);
                    return (
                      <TouchableOpacity
                        key={letter}
                        accessibilityRole="button"
                        disabled={used || busy}
                        onPress={() => act({ type: 'LETTER_GUESS', letter })}
                        style={[styles.key, { opacity: used ? 0.4 : 1 }]}
                      >
                        <Text style={{ fontFamily: fontFamily.semibold, fontSize: px(12), color: colors.ink }}>{letter}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            )}

            {finished && session?.result && (
              <View style={{ marginTop: px(16) }}>
                <Text style={[styles.resultTitle, { fontSize: px(20) }]}>
                  {session.result.success ? '¡Repaso completado!' : 'Buen intento'}
                </Text>
                <Text style={s.body}>
                  {session.result.correctCount}/{session.result.totalItems} aciertos · +{session.result.xpAwarded} XP
                </Text>
                <TapiMascot mood={session.result.success ? 'feliz' : 'animo'} size={px(160)} label="Tapi con el resultado del repaso" />
              </View>
            )}

            {!!error && <Text accessibilityRole="alert" style={s.error}>{error}</Text>}
          </View>

          <TouchableOpacity accessibilityRole="button" onPress={() => navigation.navigate('Games')} style={[styles.secondary, { top: px(canvasHeight - 74), left: px(20), width: px(160), height: px(50), borderRadius: px(25) }]}>
            <Text style={[styles.secondaryText, { fontSize: px(15) }]}>Volver a Juegos</Text>
          </TouchableOpacity>
          {!finished && (
            <TouchableOpacity accessibilityRole="button" disabled={busy} onPress={abandon} style={[s.primary, { top: px(canvasHeight - 74), left: px(196), width: px(174), height: px(50), borderRadius: px(25) }]}>
              <Text style={s.primaryText}>Abandonar</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  canvas: { backgroundColor: colors.background, overflow: 'hidden' },
  header: { position: 'absolute', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  context: { position: 'absolute', color: colors.inkMuted, fontFamily: fontFamily.regular },
  title: { position: 'absolute', color: colors.ink, fontFamily: fontFamily.extrabold },
  count: { position: 'absolute', color: colors.ink, fontFamily: fontFamily.semibold },
  segments: { position: 'absolute', flexDirection: 'row', justifyContent: 'space-between' },
  card: { position: 'absolute', backgroundColor: colors.surface, padding: 16 },
  question: { color: colors.ink, fontFamily: fontFamily.semibold, marginBottom: 8 },
  mask: { color: colors.ink, fontFamily: fontFamily.extrabold, letterSpacing: 2, textAlign: 'center', marginTop: 16 },
  hint: { color: colors.inkMuted, fontFamily: fontFamily.regular, textAlign: 'center', marginTop: 8 },
  keyboard: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 5, marginTop: 16 },
  key: { width: 30, height: 34, borderRadius: 8, backgroundColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  resultTitle: { color: colors.greenDeep, fontFamily: fontFamily.extrabold, marginBottom: 8 },
  secondary: { position: 'absolute', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { color: colors.ink, fontFamily: fontFamily.semibold },
});
