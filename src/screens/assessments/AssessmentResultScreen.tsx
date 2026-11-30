import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import BrandLogo from '../../components/common/BrandLogo';
import TapiMascot from '../../components/mascot/TapiMascot';
import { colors, fontFamily, frame } from '../../theme';
import type { RootScreenProps } from '../../navigation/types';

type Variant = 'quiz-review' | 'lesson-passed' | 'level-passed' | 'failed' | 'sopa-passed' | 'sopa-retry' | 'ahorcado-passed' | 'ahorcado-retry';

const DATA: Record<Variant, {
  canvasHeight: number; cardTop: number; cardHeight: number; buttonTop: number; backTop: number;
  chip: string; title: string; body: string; chips: string[];
  check?: string; bubble: string; mood: 'saludando' | 'animo'; buttonLabel: string; backLabel?: string;
}> = {
  'quiz-review': {
    canvasHeight: 878, cardTop: 111, cardHeight: 549, buttonTop: 686, backTop: 56,
    chip: 'Repaso', title: 'Fin del quiz de muestra', body: 'Has recorrido el ejemplo de una pregunta de repaso.',
    chips: ['Quiz', 'Demo'], bubble: '¡Sigue practicando!', mood: 'saludando', buttonLabel: 'Jugar otra vez', backLabel: 'Volver a Juegos',
  },
  'lesson-passed': {
    canvasHeight: 878, cardTop: 111, cardHeight: 549, buttonTop: 686, backTop: 56,
    chip: 'Quiz', title: '¡Actividad completada!',
    body: 'Has completado el quiz con éxito. Ahora puedes continuar con la siguiente lección.',
    chips: ['Quiz', '+100 XP', '0 gasto'], check: 'Siguiente lección desbloqueada',
    bubble: '¡Muy bien! Sigamos aprendiendo.', mood: 'saludando', buttonLabel: 'Comenzar lección',
  },
  'level-passed': {
    canvasHeight: 878, cardTop: 111, cardHeight: 549, buttonTop: 686, backTop: 56,
    chip: 'Nivel 1', title: '¡Desafío superado!',
    body: 'Acertaste 6 de 8 preguntas. En la primera aprobación ganas 200 XP y la insignia del nivel.',
    chips: ['8 preg.', 'Quiz', '+200 XP', 'Sin gasto'], check: 'Nivel completado',
    bubble: '¡Gran trabajo! Sigue así.', mood: 'saludando', buttonLabel: 'Ver mis niveles',
  },
  failed: {
    canvasHeight: 834, cardTop: 106, cardHeight: 520, buttonTop: 657, backTop: 56,
    chip: 'Lección 1', title: '¡Casi lo logras!',
    body: 'Encontraste 3 de 5 palabras clave. Necesitas 4 de 5 para aprobar esta actividad y poder continuar',
    chips: ['3 aciertos', 'Sopa de letras', '-1 Energía'],
    bubble: 'Te faltan 2 palabras', mood: 'animo', buttonLabel: 'Volver a intentar',
  },
  'sopa-passed': {
    canvasHeight: 878, cardTop: 111, cardHeight: 549, buttonTop: 686, backTop: 56,
    chip: 'Repaso', title: '¡Repaso completado!',
    body: 'Encontraste las 6 palabras. Primera victoria: +20 XP de repaso.',
    chips: ['Sopa de letras', '+20 XP', '0 gastadas'], check: '¡Buen repaso! Sigue así',
    bubble: '¡Excelente! Sigue repasando.', mood: 'saludando', buttonLabel: 'Jugar otra vez', backLabel: 'Volver a Juegos',
  },
  'sopa-retry': {
    canvasHeight: 878, cardTop: 111, cardHeight: 549, buttonTop: 686, backTop: 56,
    chip: 'Repaso', title: '¡Buen intento!',
    body: 'Encontraste 2 de 6 palabras. Puedes jugar otra vez sin gastar energía.',
    chips: ['2 palabras', 'Sopa de letras', '0 pts'],
    bubble: '¡Vamos otra vez!', mood: 'animo', buttonLabel: 'Volver a intentar', backLabel: 'Volver a Juegos',
  },
  'ahorcado-passed': {
    canvasHeight: 878, cardTop: 111, cardHeight: 549, buttonTop: 686, backTop: 56,
    chip: 'Repaso', title: '¡Repaso completado!',
    body: 'Adivinaste 4 de 5 palabras. Primera victoria: +20 puntos de repaso.',
    chips: ['Ahorcado', '+20 XP', '0 gastadas'], check: '¡Buen repaso! Sigue así',
    bubble: '¡Excelente! Sigue repasando.', mood: 'saludando', buttonLabel: 'Jugar otra vez', backLabel: 'Volver a Juegos',
  },
  'ahorcado-retry': {
    canvasHeight: 878, cardTop: 111, cardHeight: 549, buttonTop: 686, backTop: 56,
    chip: 'Repaso', title: '¡Buen intento!',
    body: 'Adivinaste 2 de 5 palabras. Necesitas 3 para aprobar. Puedes jugar sin gastar energía.',
    chips: ['2 palabras', 'Ahorcado', '0 pts'],
    bubble: '¡Vamos otra vez!', mood: 'animo', buttonLabel: 'Volver a intentar', backLabel: 'Volver a Juegos',
  },
};

/** Resultados de evaluación según `Quiz terminado.png`, `Desafío · Aprobado.png` y `Actividad incorrecta.png`. */
export default function AssessmentResultScreen({ route, navigation }: RootScreenProps<'AssessmentResult'>) {
  const variant = route.params?.variant ?? 'lesson-passed';
  const data = DATA[variant];
  const { width } = useWindowDimensions();
  const scale = Math.min(width, 490) / frame.referenceWidth;
  const px = (n: number) => n * scale;

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
      <View style={[styles.canvas, { width: px(390), height: px(data.canvasHeight) }]}>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Volver" onPress={() => navigation.goBack()} style={[styles.back, { left: px(18), top: px(data.backTop), width: px(38), height: px(38), borderRadius: px(19) }]}>
          <Svg width={px(20)} height={px(20)} viewBox="0 0 24 24" fill="none">
            <Path d="m14.5 5-7 7 7 7" stroke={colors.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
        </TouchableOpacity>
        <View style={[styles.logo, { left: px(76), top: px(data.backTop + 8) }]}><BrandLogo scale={scale} /></View>
        <Image source={require('../../../assets/avatar.png')} style={{ position: 'absolute', right: px(18), top: px(data.backTop + 1), width: px(38), height: px(40), borderRadius: px(19) }} />

        <View style={[styles.card, { left: px(20), top: px(data.cardTop), width: px(350), height: px(data.cardHeight), borderRadius: px(20) }]}>
          <View style={[styles.wave, { width: px(170), height: px(160), right: px(-40), bottom: px(-40), borderRadius: px(85) }]} />
          <View style={[styles.chip, { left: px(18), top: px(16), paddingHorizontal: px(10), paddingVertical: px(5), borderRadius: px(8) }]}>
            <Text style={{ color: colors.greenDeep, fontFamily: fontFamily.semibold, fontSize: px(13) }}>{data.chip}</Text>
          </View>
          <Text style={[styles.title, { left: px(18), top: px(60), width: px(314), fontSize: px(30), lineHeight: px(34) }]}>{data.title}</Text>
          <Text style={[styles.body, { left: px(18), top: px(140), width: px(310), fontSize: px(14), lineHeight: px(20) }]}>{data.body}</Text>
          <View style={[styles.metaRow, { left: px(18), top: px(210), gap: px(6) }]}>
            {data.chips.map((label) => (
              <View key={label} style={{ backgroundColor: '#EBF8F2', borderRadius: 14, paddingHorizontal: 10, paddingVertical: 6 }}>
                <Text style={{ color: colors.greenDeep, fontFamily: fontFamily.semibold, fontSize: 12 }}>{label}</Text>
              </View>
            ))}
          </View>

          {data.check && (
            <View style={{ position: 'absolute', left: 0, right: 0, top: px(240), alignItems: 'center' }}>
              <SuccessMark size={px(52)} />
              <Text style={[styles.checkText, { fontSize: px(13), marginTop: px(8), textAlign: 'center' }]}>{data.check}</Text>
            </View>
          )}

          <TapiMascot
            mood={data.mood}
            size={px(250)}
            style={{ position: 'absolute', left: px(30), bottom: px(-14) }}
            label="Tapi muestra el resultado"
          />
          <View style={[styles.bubble, { left: px(190), top: px(variant === 'failed' ? 300 : 355), width: px(150), height: px(62), borderRadius: px(16) }]}>
            <Text style={{ color: colors.greenDeep, fontFamily: fontFamily.semibold, fontSize: px(13), textAlign: 'center' }}>{data.bubble}</Text>
            <Svg width={px(16)} height={px(12)} viewBox="0 0 16 12" fill="none" style={{ position: 'absolute', left: px(14), bottom: px(-8) }}>
              <Path d="M2 0h12L2 11Z" fill="#EBF8F2" />
            </Svg>
          </View>
        </View>

        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={data.buttonLabel}
          onPress={() => {
            if (variant === 'quiz-review') navigation.replace('Quiz', { variant: 'review' });
            else if (variant === 'lesson-passed') navigation.navigate('LessonIntro');
            else if (variant === 'level-passed') navigation.navigate('Levels');
            else if (variant === 'failed') navigation.navigate('Quiz', { variant: 'assessment' });
            else if (variant === 'sopa-passed' || variant === 'sopa-retry') navigation.navigate('WordSearchGame');
            else navigation.navigate('HangmanGame');
          }}
          style={[styles.start, { left: px(20), top: px(data.buttonTop), width: px(350), height: px(52), borderRadius: px(26) }]}
        >
          <Svg width={px(14)} height={px(14)} viewBox="0 0 14 14" fill="none">
            <Path d="M4 2.5 11 7l-7 4.5v-9Z" fill={colors.surface} />
          </Svg>
          <Text style={[styles.startText, { fontSize: px(18) }]}>{data.buttonLabel}</Text>
        </TouchableOpacity>
        <TouchableOpacity accessibilityRole="button" onPress={() => navigation.navigate(variant === 'quiz-review' || variant.startsWith('sopa') || variant.startsWith('ahorcado') ? 'Games' : 'Levels')} style={[styles.backTextWrap, { top: px(data.buttonTop + 72), left: px(20), right: px(20) }]}>
          <Text style={[styles.backText, { fontSize: px(14) }]}>{data.backLabel ?? 'Volver'}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

function SuccessMark({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 52 52" fill="none">
      <Path d="M26 2v6M26 44v6M2 26h6M44 26h6M9 9l4 4M39 39l4 4M43 9l-4 4M13 39l-4 4" stroke={colors.green} strokeWidth={2.4} strokeLinecap="round" />
      <Path d="M26 43a17 17 0 1 0 0-34 17 17 0 0 0 0 34Z" fill={colors.green} />
      <Path d="m18 26 5.5 5.5L34 21" stroke={colors.surface} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.background },
  scrollContent: { alignItems: 'center' },
  canvas: { backgroundColor: colors.background, overflow: 'hidden' },
  back: { position: 'absolute', backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  logo: { position: 'absolute' },
  card: { position: 'absolute', backgroundColor: colors.surface, overflow: 'hidden' },
  wave: { position: 'absolute', backgroundColor: '#EBF8F2' },
  chip: { position: 'absolute', backgroundColor: '#EBF8F2' },
  title: { position: 'absolute', color: colors.ink, fontFamily: fontFamily.extrabold, letterSpacing: -0.6 },
  body: { position: 'absolute', color: colors.inkMuted, fontFamily: fontFamily.regular },
  metaRow: { position: 'absolute', flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  checkText: { color: colors.greenDeep, fontFamily: fontFamily.semibold },
  bubble: { position: 'absolute', backgroundColor: '#EBF8F2', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10 },
  start: { position: 'absolute', backgroundColor: colors.ink, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  startText: { color: colors.surface, fontFamily: fontFamily.semibold },
  backTextWrap: { position: 'absolute', alignItems: 'center' },
  backText: { color: colors.ink, fontFamily: fontFamily.semibold },
});
