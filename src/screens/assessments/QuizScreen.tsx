import { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import BrandLogo from '../../components/common/BrandLogo';
import TapiMascot from '../../components/mascot/TapiMascot';
import { colors, fontFamily, frame } from '../../theme';
import type { RootScreenProps } from '../../navigation/types';
import UserAvatar from '../../components/common/UserAvatar';

const OPTIONS = [
  'Tomar decisiones responsables considerando sus consecuencias.',
  'Escribir código más rápido.',
  'Utilizar todas las tecnologías nuevas.',
  'Eliminar la documentación.',
];

/** Pregunta del quiz del frame `Quizz-1.png` (390x984). Las respuestas correctas no se exponen al cliente. */
export default function QuizScreen({ route, navigation }: RootScreenProps<'Quiz'>) {
  const review = route.params?.variant === 'review';
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scale = Math.min(width, 490) / frame.referenceWidth;
  const px = (n: number) => n * scale;
  const [selected, setSelected] = useState<number | null>(null);
  const canvasHeight = Math.max(984, height - insets.top - insets.bottom - 16);
  const extra = canvasHeight - 984;
  const cardHeight = 627 + extra;
  const dotsTop = 860 + extra;
  const buttonsTop = 895 + extra;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
    <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
      <View style={[styles.canvas, { width: px(390), height: px(canvasHeight) }]}>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Volver" onPress={() => navigation.goBack()} style={[styles.back, { left: px(18), top: px(57), width: px(38), height: px(38), borderRadius: px(19) }]}>
          <Svg width={px(20)} height={px(20)} viewBox="0 0 24 24" fill="none">
            <Path d="m14.5 5-7 7 7 7" stroke={colors.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
        </TouchableOpacity>
        <View style={[styles.logo, { left: px(76), top: px(64) }]}><BrandLogo scale={scale} /></View>
        <UserAvatar style={{ position: 'absolute', right: px(18), top: px(58), width: px(38), height: px(40), borderRadius: px(19) }} />

        <Text style={[styles.context, { left: px(20), top: px(109), fontSize: px(16) }]}>{review ? 'Juego de repaso' : 'Actividad final'}</Text>
        <Text style={[styles.caption, { left: px(20), top: px(134), fontSize: px(12) }]}>{review ? 'Repaso general' : 'Lección 1 de 4'}</Text>
        <View style={[styles.segments, { left: px(20), top: px(160), width: px(350) }]}>
          {[0, 1, 2, 3, 4].map((i) => (
            <View key={i} style={[styles.segment, { width: px(65), height: px(6), borderRadius: px(3), backgroundColor: i === 0 ? colors.green : colors.border }]} />
          ))}
        </View>
        <Text style={[styles.caption, { right: px(20), top: px(156), fontSize: px(11) }]}>1/5</Text>

        <View style={[styles.card, { left: px(14), top: px(185), width: px(362), height: px(cardHeight), borderRadius: px(20) }]}>
          <View style={[styles.wave, { width: px(170), height: px(160), right: px(-40), bottom: px(-40), borderRadius: px(85) }]} />
          <View style={[styles.chip, { left: px(18), top: px(14), paddingHorizontal: px(10), paddingVertical: px(5), borderRadius: px(8) }]}>
            <Text style={{ color: colors.greenDeep, fontFamily: fontFamily.semibold, fontSize: px(13) }}>Quiz</Text>
          </View>
          <Text style={[styles.minLabel, { right: px(18), top: px(21), fontSize: px(12) }]}>Min. 4/5</Text>
          <Text style={[styles.question, { left: px(18), top: px(66), width: px(320), fontSize: px(24), lineHeight: px(30) }]}>
            ¿Cuál es el propósito de la ética en el desarrollo de software?
          </Text>

          {OPTIONS.map((option, i) => (
            <TouchableOpacity
              key={option}
              accessibilityRole="button"
              accessibilityState={{ selected: selected === i }}
              onPress={() => setSelected(i)}
              style={[styles.option, { left: px(15), top: px(168 + i * 68), width: px(332), minHeight: px(56), borderRadius: px(16), borderColor: selected === i ? colors.green : colors.border }]}
            >
              <View style={[styles.letter, { width: px(30), height: px(30), borderRadius: px(15) }]}>
                <Text style={[styles.letterText, { fontSize: px(13) }]}>{'ABCD'[i]}</Text>
              </View>
              <Text style={[styles.optionText, { fontSize: px(14), lineHeight: px(19) }]}>{option}</Text>
            </TouchableOpacity>
          ))}

          <View style={[styles.help, { left: px(24), top: px(453), width: px(215), height: px(100), borderRadius: px(50) }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: px(6) }}>
              <IdeaIcon size={px(18)} />
              <Text style={[styles.helpTitle, { fontSize: px(14) }]}>Ejemplo</Text>
            </View>
            <Text style={[styles.helpText, { fontSize: px(12), lineHeight: px(17), marginTop: px(6) }]}>
              Recuerda que la ética influye en tus decisiones y en sus consecuencias.
            </Text>
          </View>

          <TapiMascot
            mood="feliz"
            size={px(190)}
            style={{ position: 'absolute', left: px(200), bottom: px(-6) }}
            label="Tapi te acompaña en el quiz"
          />
        </View>

        <View style={[styles.dots, { top: px(dotsTop) }]}>
          {[1, 2, 3].map((n) => <View key={n} style={[styles.dot, { backgroundColor: n === 2 ? colors.green : colors.border }]} />)}
        </View>
        <TouchableOpacity accessibilityRole="button" onPress={() => navigation.goBack()} style={[styles.secondary, { left: px(20), top: px(buttonsTop), width: px(170), height: px(51), borderRadius: px(26) }]}>
          <Text style={[styles.secondaryText, { fontSize: px(15) }]}>‹ Volver</Text>
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          disabled={selected === null}
          accessibilityState={{ disabled: selected === null }}
          onPress={() =>
            navigation.navigate('AssessmentResult', {
              variant: review ? 'quiz-review' : 'lesson-passed',
            })
          }
          style={[styles.primary, { opacity: selected === null ? 0.45 : 1, left: px(198), top: px(buttonsTop), width: px(172), height: px(51), borderRadius: px(26) }]}
        >
          <Text style={[styles.primaryText, { fontSize: px(15) }]}>Continuar ›</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
    </SafeAreaView>
  );
}

function IdeaIcon({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M9 18h6M10 21h4" stroke={colors.greenDeep} strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M12 2a6 6 0 0 0-3.5 10.9c.6.5.9 1.1 1 1.6h5c.1-.5.4-1.1 1-1.6A6 6 0 0 0 12 2Z" stroke={colors.greenDeep} strokeWidth={1.8} strokeLinejoin="round" />
    </Svg>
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
  segment: {},
  card: { position: 'absolute', backgroundColor: colors.surface, overflow: 'hidden' },
  wave: { position: 'absolute', backgroundColor: '#EBF8F2' },
  chip: { position: 'absolute', backgroundColor: '#EBF8F2' },
  minLabel: { position: 'absolute', color: colors.greenDeep, fontFamily: fontFamily.semibold },
  question: { position: 'absolute', color: colors.ink, fontFamily: fontFamily.extrabold, letterSpacing: -0.5 },
  option: { position: 'absolute', backgroundColor: '#F9FBFD', borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 9 },
  letter: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  letterText: { color: colors.ink, fontFamily: fontFamily.semibold },
  optionText: { color: colors.ink, fontFamily: fontFamily.regular, flex: 1 },
  help: { position: 'absolute', backgroundColor: '#EBF8F2', paddingHorizontal: 16, paddingVertical: 14 },
  helpTitle: { color: colors.ink, fontFamily: fontFamily.bold },
  helpText: { color: colors.inkMuted, fontFamily: fontFamily.regular },
  dots: { position: 'absolute', left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  secondary: { position: 'absolute', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { color: colors.ink, fontFamily: fontFamily.semibold },
  primary: { position: 'absolute', backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  primaryText: { color: colors.surface, fontFamily: fontFamily.semibold },
});
