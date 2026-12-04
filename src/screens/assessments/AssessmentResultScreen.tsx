import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import BrandLogo from '../../components/common/BrandLogo';
import TapiMascot from '../../components/mascot/TapiMascot';
import { colors, fontFamily, frame } from '../../theme';
import type { RootScreenProps } from '../../navigation/types';
import UserAvatar from '../../components/common/UserAvatar';

type Variant = 'lesson-passed' | 'level-passed' | 'failed';

const DATA: Record<Variant, {
  chip: string; title: string; body: string; chips: string[];
  check?: string; bubble: string; mood: 'saludando' | 'animo'; buttonLabel: string; backLabel?: string;
}> = {
  'lesson-passed': {
    chip: 'Quiz', title: '¡Actividad completada!',
    body: 'Has completado el quiz con éxito. Ahora puedes continuar con la siguiente lección.',
    chips: ['Quiz', '+100 XP', '0 gasto'], check: 'Siguiente lección desbloqueada',
    bubble: '¡Muy bien! Sigamos aprendiendo.', mood: 'saludando', buttonLabel: 'Comenzar lección',
  },
  'level-passed': {
    chip: 'Nivel 1', title: '¡Desafío superado!',
    body: 'Acertaste 6 de 8 preguntas. En la primera aprobación ganas 200 XP y la insignia del nivel.',
    chips: ['8 preg.', 'Quiz', '+200 XP', 'Sin gasto'], check: 'Nivel completado',
    bubble: '¡Gran trabajo! Sigue así.', mood: 'saludando', buttonLabel: 'Ver mis niveles',
  },
  failed: {
    chip: 'Evaluación', title: '¡Casi lo logras!',
    body: 'No alcanzaste el mínimo para aprobar. Puedes intentarlo de nuevo.',
    chips: ['Evaluación'],
    bubble: '¡Vamos otra vez!', mood: 'animo', buttonLabel: 'Volver a intentar',
  },
};

/** Resultados de evaluación: frame `Quiz terminado.png` / `Desafío · Aprobado.png`. */
export default function AssessmentResultScreen({ route, navigation }: RootScreenProps<'AssessmentResult'>) {
  const variant = route.params?.variant ?? 'lesson-passed';
  const data = DATA[variant];
  const result = route.params?.result;
  const scopeKind = result?.scope?.kind;
  const chip = result
    ? (scopeKind === 'LESSON' ? 'Lección' : scopeKind === 'LEVEL_CHALLENGE' ? 'Nivel' : 'Repaso')
    : data.chip;
  const title = result
    ? (result.passed ? (scopeKind === 'LESSON' ? '¡Actividad completada!' : '¡Desafío superado!') : '¡Casi lo logras!')
    : data.title;
  const check = result
    ? (result.passed ? (scopeKind === 'LESSON' ? 'Siguiente lección desbloqueada' : 'Nivel completado') : undefined)
    : data.check;
  const bubble = result
    ? (result.passed ? '¡Muy bien! Sigamos aprendiendo.' : '¡Vamos otra vez!')
    : data.bubble;
  const body = result
    ? `Obtuviste ${result.correctCount} de ${result.totalItems} respuestas correctas. Mínimo requerido: ${result.minimumRequired}.`
    : data.body;
  const chips = result
    ? [`${result.correctCount}/${result.totalItems}`, `+${result.xpAwarded} XP`, `${result.energySpent} energía`]
    : data.chips;
  const buttonLabel = result?.passed && scopeKind === 'LESSON' ? 'Ver mis lecciones' : data.buttonLabel;

  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scale = Math.min(width, 490) / frame.referenceWidth;
  const px = (n: number) => n * scale;
  const canvasHeight = Math.max(650, height - insets.top - insets.bottom - 16);
  const cardHeight = canvasHeight - 58 - 180;
  const startTop = 58 + cardHeight + 28;
  const backTop = startTop + 62;
  const tapiSize = Math.min(240, cardHeight * 0.46);
  const tapiTop = cardHeight - tapiSize + 10;
  const bubbleTop = tapiTop + 20;

  function onAction() {
    if (result && !result.passed && result.scope?.kind === 'LESSON') {
      navigation.navigate('LessonIntro', { lessonId: result.scope.resourceId });
      return;
    }
    if (result && !result.passed && result.scope?.kind === 'LEVEL_CHALLENGE') {
      navigation.navigate('ChallengeIntro', { levelId: result.scope.resourceId });
      return;
    }
    navigation.navigate('Levels');
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
    <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
      <View style={[styles.canvas, { width: px(390), height: px(canvasHeight) }]}>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Volver" onPress={() => navigation.goBack()} style={[styles.back, { left: px(18), top: px(18), width: px(36), height: px(36), borderRadius: px(18) }]}>
          <Svg width={px(20)} height={px(20)} viewBox="0 0 24 24" fill="none"><Path d="m14.5 5-7 7 7 7" stroke={colors.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
        </TouchableOpacity>
        <View style={[styles.logo, { left: px(76), top: px(22) }]}><BrandLogo scale={scale} /></View>
        <UserAvatar style={{ position: 'absolute', right: px(18), top: px(18), width: px(36), height: px(38), borderRadius: px(18) }} />

        <View style={[styles.card, { left: px(14), top: px(58), width: px(362), height: px(cardHeight), borderRadius: px(20) }]}>
          <View style={[styles.wave, { width: px(150), height: px(150), right: px(-40), bottom: px(-40), borderRadius: px(75) }]} />
          <View style={[styles.chipLabel, { left: px(18), top: px(16), paddingHorizontal: px(10), paddingVertical: px(5), borderRadius: px(8) }]}>
            <Text style={{ color: colors.greenDeep, fontFamily: fontFamily.semibold, fontSize: px(12) }}>{chip}</Text>
          </View>
          <Text style={[styles.title, { left: px(18), top: px(44), width: px(320), fontSize: px(26), lineHeight: px(32) }]}>{title}</Text>
          <Text style={[styles.body, { left: px(18), top: px(140), width: px(320), fontSize: px(14), lineHeight: px(20) }]}>{body}</Text>

          <View style={[styles.metaRow, { left: px(18), top: px(220), gap: px(6) }]}>
            {chips.map(label => (
              <View key={label} style={{ backgroundColor: colors.mintWash, borderRadius: 14, paddingHorizontal: 9, paddingVertical: 6 }}>
                <Text style={{ color: colors.greenDeep, fontFamily: fontFamily.semibold, fontSize: 11 }}>{label}</Text>
              </View>
            ))}
          </View>

          {check && (
            <View style={{ position: 'absolute', left: 0, right: 0, top: px(268), alignItems: 'center' }}>
              <SuccessMark size={px(44)} />
              <Text style={[styles.checkText, { fontSize: px(13), marginTop: px(8), textAlign: 'center' }]}>{check}</Text>
            </View>
          )}

          <View style={[styles.bubble, { left: px(238), top: px(bubbleTop), width: px(116), height: px(64), borderRadius: px(14) }]}>
            <Text style={{ color: colors.greenDeep, fontFamily: fontFamily.semibold, fontSize: px(10), textAlign: 'center' }}>{bubble}</Text>
            <View style={[styles.tail, { left: px(16), bottom: px(-7) }]} />
          </View>

          <TapiMascot mood={data.mood} size={px(tapiSize)} style={{ position: 'absolute', left: px(18), top: px(tapiTop) }} label="Tapi muestra el resultado" />
        </View>

        <TouchableOpacity accessibilityRole="button" accessibilityLabel={buttonLabel} onPress={onAction} style={[styles.start, { left: px(20), top: px(startTop), width: px(350), height: px(52), borderRadius: px(26) }]}>
          <Svg width={px(12)} height={px(12)} viewBox="0 0 14 14" fill="none"><Path d="M4 2.5 11 7l-7 4.5v-9Z" fill={colors.surface} /></Svg>
          <Text style={[styles.startText, { fontSize: px(16) }]}>{buttonLabel}</Text>
        </TouchableOpacity>
        <TouchableOpacity accessibilityRole="button" onPress={() => navigation.goBack()} style={[styles.backTextWrap, { top: px(backTop), left: px(20), right: px(20) }]}>
          <Text style={[styles.backText, { fontSize: px(14) }]}>{data.backLabel ?? 'Volver'}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
    </SafeAreaView>
  );
}

function SuccessMark({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 52 52" fill="none">
      <Circle cx={26} cy={26} r={20} fill="#D9F6E5" />
      <Circle cx={26} cy={26} r={15} fill={colors.green} />
      <Path d="m19 26 5 5 10-11" stroke={colors.surface} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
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
  card: { position: 'absolute', backgroundColor: colors.surface, overflow: 'hidden' },
  wave: { position: 'absolute', backgroundColor: '#EBF8F2' },
  chipLabel: { position: 'absolute', backgroundColor: colors.mintWash },
  title: { position: 'absolute', color: colors.ink, fontFamily: fontFamily.extrabold, letterSpacing: -0.6 },
  body: { position: 'absolute', color: colors.inkMuted, fontFamily: fontFamily.regular },
  metaRow: { position: 'absolute', flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  checkText: { color: colors.greenDeep, fontFamily: fontFamily.semibold },
  bubble: { position: 'absolute', backgroundColor: '#EBF8F2', alignItems: 'center', justifyContent: 'center' },
  tail: { position: 'absolute', width: 0, height: 0, borderLeftWidth: 7, borderRightWidth: 7, borderTopWidth: 7, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: '#EBF8F2' },
  start: { position: 'absolute', backgroundColor: colors.navy, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  startText: { color: colors.surface, fontFamily: fontFamily.semibold },
  backTextWrap: { position: 'absolute', alignItems: 'center' },
  backText: { color: colors.ink, fontFamily: fontFamily.semibold },
});
