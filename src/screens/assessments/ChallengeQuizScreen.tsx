import { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { submitAssessment, type AssessmentAnswer } from '../../api/assessments';
import { errorMessage } from '../../api/httpClient';
import BrandLogo from '../../components/common/BrandLogo';
import TapiMascot from '../../components/mascot/TapiMascot';
import UserAvatar from '../../components/common/UserAvatar';
import { colors, fontFamily, frame } from '../../theme';
import type { RootScreenProps } from '../../navigation/types';

/** Frame `Desafío de nivel · Quiz integrador (1 de 8)`: una pregunta por pantalla. */
export default function ChallengeQuizScreen({ route, navigation }: RootScreenProps<'Challenge'>) {
  const session = route.params.session;
  const questions = session.activity?.questions ?? [];
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const scale = Math.min(width, 490) / frame.referenceWidth;
  const px = (n: number) => n * scale;
  const canvasHeight = Math.max(820, height - insets.top - insets.bottom - 16);
  const cardHeight = canvasHeight - 185 - 140;
  const dotsTop = canvasHeight - 108;
  const buttonsTop = canvasHeight - 84;

  const question = questions[index];
  const selected = question ? answers[question.id] : undefined;

  function choose(optionId: string) {
    if (!question) return;
    setAnswers(prev => ({ ...prev, [question.id]: optionId }));
  }

  async function next() {
    if (!question || !selected) return;
    if (index < questions.length - 1) {
      setIndex(i => i + 1);
      return;
    }
    setBusy(true);
    setError('');
    try {
      const payload: AssessmentAnswer[] = questions.map(q => ({ itemId: q.id, optionId: answers[q.id] }));
      const result = await submitAssessment(session.assessmentToken, payload);
      navigation.replace('AssessmentResult', { variant: result.passed ? 'level-passed' : 'failed', result });
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  if (!questions.length) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
          <View style={styles.canvas}>
            <Text style={{ fontSize: px(24), fontFamily: fontFamily.extrabold, color: colors.ink }}>Desafío de nivel</Text>
            <Text style={{ fontSize: px(14), fontFamily: fontFamily.regular, color: colors.inkMuted, marginTop: px(12) }}>
              El backend no entregó preguntas para esta sesión. Vuelve a intentarlo cuando el generador esté disponible.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const segmentWidth = (350 - (questions.length - 1) * 6) / questions.length;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <View style={[styles.canvas, { width: px(390), height: px(canvasHeight) }]}>
          <TouchableOpacity accessibilityRole="button" accessibilityLabel="Volver" onPress={() => index > 0 ? setIndex(i => i - 1) : navigation.goBack()} style={[styles.back, { left: px(18), top: px(57), width: px(38), height: px(38), borderRadius: px(19) }]}>
            <Svg width={px(20)} height={px(20)} viewBox="0 0 24 24" fill="none"><Path d="m14.5 5-7 7 7 7" stroke={colors.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
          </TouchableOpacity>
          <View style={[styles.logo, { left: px(76), top: px(64) }]}><BrandLogo scale={scale} /></View>
          <Image source={require('../../../assets/avatar.png')} style={{ position: 'absolute', right: px(18), top: px(58), width: px(38), height: px(40), borderRadius: px(19) }} />

          <Text style={[styles.context, { left: px(20), top: px(109), fontSize: px(16) }]}>Actividad final</Text>
          <Text style={[styles.caption, { left: px(20), top: px(134), fontSize: px(12) }]}>{route.params.levelTitle ?? 'Desafío de nivel'}</Text>
          <View style={[styles.segments, { left: px(20), top: px(160), width: px(350) }]}>
            {questions.map((_, i) => (
              <View key={i} style={{ width: px(segmentWidth), height: px(6), borderRadius: px(3), backgroundColor: i <= index ? colors.green : colors.border }} />
            ))}
          </View>
          <Text style={[styles.caption, { right: px(20), top: px(156), fontSize: px(11) }]}>{index + 1}/{questions.length}</Text>

          <View style={[styles.card, { left: px(14), top: px(185), width: px(362), height: px(cardHeight), borderRadius: px(20) }]}>
            <View style={[styles.wave, { width: px(170), height: px(160), right: px(-40), bottom: px(-40), borderRadius: px(85) }]} />
            <View style={[styles.chip, { left: px(18), top: px(14), paddingHorizontal: px(10), paddingVertical: px(5), borderRadius: px(8) }]}>
              <Text style={{ color: colors.greenDeep, fontFamily: fontFamily.semibold, fontSize: px(13) }}>Quiz</Text>
            </View>
            <Text style={[styles.minLabel, { right: px(18), top: px(21), fontSize: px(12) }]}>Min. {session.minCorrect}/{questions.length}</Text>
            <Text style={[styles.question, { left: px(18), top: px(66), width: px(320), fontSize: px(24), lineHeight: px(30) }]}>{question?.prompt}</Text>

            {(question?.options ?? []).map((option, i) => (
              <TouchableOpacity
                key={option.id}
                accessibilityRole="button"
                accessibilityState={{ selected: selected === option.id }}
                onPress={() => choose(option.id)}
                style={[styles.option, { left: px(15), top: px(168 + i * 68), width: px(332), minHeight: px(56), borderRadius: px(16), borderColor: selected === option.id ? colors.green : colors.border }]}
              >
                <View style={[styles.letter, { width: px(30), height: px(30), borderRadius: px(15) }]}>
                  <Text style={[styles.letterText, { fontSize: px(13) }]}>{'ABCD'[i] ?? String(i + 1)}</Text>
                </View>
                <Text style={[styles.optionText, { fontSize: px(14), lineHeight: px(19) }]}>{option.text}</Text>
              </TouchableOpacity>
            ))}

            <View style={[styles.help, { left: px(24), bottom: px(40), width: px(215), height: px(100), borderRadius: px(20) }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: px(6) }}>
                <IdeaIcon size={px(18)} />
                <Text style={[styles.helpTitle, { fontSize: px(14) }]}>Ejemplo</Text>
              </View>
              <Text style={[styles.helpText, { fontSize: px(12), lineHeight: px(17), marginTop: px(6) }]}>
                Recuerda que la ética influye en tus decisiones y en sus consecuencias.
              </Text>
            </View>

            <TapiMascot mood="feliz" size={px(190)} style={{ position: 'absolute', right: px(-20), bottom: px(-6) }} label="Tapi te acompaña en el desafío" />
          </View>

          {!!error && <Text accessibilityRole="alert" style={[styles.error, { top: px(dotsTop - 22), left: px(20), right: px(20) }]}>{error}</Text>}

          <View style={[styles.dots, { top: px(dotsTop) }]}>
            {[0, 1, 2].map(n => <View key={n} style={[styles.dot, { backgroundColor: n === 1 ? colors.green : colors.border }]} />)}
          </View>

          <TouchableOpacity accessibilityRole="button" onPress={() => index > 0 ? setIndex(i => i - 1) : navigation.goBack()} style={[styles.secondary, { left: px(20), top: px(buttonsTop), width: px(170), height: px(51), borderRadius: px(26) }]}>
            <Text style={[styles.secondaryText, { fontSize: px(15) }]}>‹ Volver</Text>
          </TouchableOpacity>
          <TouchableOpacity
            accessibilityRole="button"
            disabled={!selected || busy}
            accessibilityState={{ disabled: !selected || busy }}
            onPress={next}
            style={[styles.primary, { opacity: selected ? 1 : 0.45, left: px(198), top: px(buttonsTop), width: px(172), height: px(51), borderRadius: px(26) }]}
          >
            <Text style={[styles.primaryText, { fontSize: px(15) }]}>{index < questions.length - 1 ? 'Continuar ›' : busy ? 'Enviando…' : 'Enviar'}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function IdeaIcon({ size }: { size: number }) {
  return <Svg width={size} height={size} viewBox="0 0 24 24" fill="none"><Path d="M9 18h6M10 21h4" stroke={colors.greenDeep} strokeWidth={1.8} strokeLinecap="round" /><Path d="M12 2a6 6 0 0 0-3.5 10.9c.6.5.9 1.1 1 1.6h5c.1-.5.4-1.1 1-1.6A6 6 0 0 0 12 2Z" stroke={colors.greenDeep} strokeWidth={1.8} strokeLinejoin="round" /></Svg>;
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
  wave: { position: 'absolute', backgroundColor: '#EBF8F2' },
  chip: { position: 'absolute', backgroundColor: colors.mintWash },
  minLabel: { position: 'absolute', color: colors.greenDeep, fontFamily: fontFamily.semibold },
  question: { position: 'absolute', color: colors.ink, fontFamily: fontFamily.extrabold, letterSpacing: -0.5 },
  option: { position: 'absolute', borderWidth: 1, backgroundColor: colors.surface, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12 },
  letter: { backgroundColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  letterText: { color: colors.inkMuted, fontFamily: fontFamily.semibold },
  optionText: { color: colors.inkMuted, fontFamily: fontFamily.regular, flex: 1 },
  help: { position: 'absolute', backgroundColor: '#EBF8F2', padding: 14 },
  helpTitle: { color: colors.greenDeep, fontFamily: fontFamily.bold },
  helpText: { color: colors.inkMuted, fontFamily: fontFamily.regular },
  error: { position: 'absolute', color: '#C0392B', fontFamily: fontFamily.regular, textAlign: 'center', fontSize: 11 },
  dots: { position: 'absolute', left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  secondary: { position: 'absolute', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { color: colors.ink, fontFamily: fontFamily.semibold },
  primary: { position: 'absolute', backgroundColor: colors.navy, alignItems: 'center', justifyContent: 'center' },
  primaryText: { color: colors.surface, fontFamily: fontFamily.semibold },
});
