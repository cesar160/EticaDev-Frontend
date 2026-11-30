import { ScrollView, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import MobileHeader from '../../components/layout/MobileHeader';
import { SafeAreaView } from 'react-native-safe-area-context';
import TapiMascot from '../../components/mascot/TapiMascot';
import { colors, fontFamily, frame } from '../../theme';
import type { RootScreenProps } from '../../navigation/types';

type Variant = 'quiz-review' | 'lesson-passed' | 'level-passed' | 'failed' | 'sopa-passed' | 'sopa-retry' | 'ahorcado-passed' | 'ahorcado-retry';

const DATA: Record<Variant, {
  chip: string; title: string; body: string; chips: string[];
  check?: string; bubble: string; mood: 'saludando' | 'animo'; buttonLabel: string; backLabel?: string;
}> = {
  'quiz-review': {
    chip: 'Repaso', title: 'Fin del quiz de muestra', body: 'Has recorrido el ejemplo de una pregunta de repaso.',
    chips: ['Quiz', 'Demo'], bubble: '¡Sigue practicando!', mood: 'saludando', buttonLabel: 'Jugar otra vez', backLabel: 'Volver a Juegos',
  },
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
    chip: 'Lección 1', title: '¡Casi lo logras!',
    body: 'Encontraste 3 de 5 palabras clave. Necesitas 4 de 5 para aprobar esta actividad y poder continuar',
    chips: ['3 aciertos', 'Sopa de letras', '-1 Energía'],
    bubble: 'Te faltan 2 palabras', mood: 'animo', buttonLabel: 'Volver a intentar',
  },
  'sopa-passed': {
    chip: 'Repaso', title: '¡Repaso completado!',
    body: 'Encontraste las 6 palabras. Primera victoria: +20 XP de repaso.',
    chips: ['Sopa de letras', '+20 XP', '0 gastadas'], check: '¡Buen repaso! Sigue así',
    bubble: '¡Excelente! Sigue repasando.', mood: 'saludando', buttonLabel: 'Jugar otra vez', backLabel: 'Volver a Juegos',
  },
  'sopa-retry': {
    chip: 'Repaso', title: '¡Buen intento!',
    body: 'Encontraste 2 de 6 palabras. Puedes jugar otra vez sin gastar energía.',
    chips: ['2 palabras', 'Sopa de letras', '0 pts'],
    bubble: '¡Vamos otra vez!', mood: 'animo', buttonLabel: 'Volver a intentar', backLabel: 'Volver a Juegos',
  },
  'ahorcado-passed': {
    chip: 'Repaso', title: '¡Repaso completado!',
    body: 'Adivinaste 4 de 5 palabras. Primera victoria: +20 puntos de repaso.',
    chips: ['Ahorcado', '+20 XP', '0 gastadas'], check: '¡Buen repaso! Sigue así',
    bubble: '¡Excelente! Sigue repasando.', mood: 'saludando', buttonLabel: 'Jugar otra vez', backLabel: 'Volver a Juegos',
  },
  'ahorcado-retry': {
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
    <SafeAreaView style={styles.scroll}>
    <ScrollView contentContainerStyle={styles.scrollContent}>
      <View style={styles.canvas}>
        <MobileHeader onBack={() => navigation.goBack()} />
        <View style={styles.card}>
          <View style={styles.chip}>
            <Text style={{ color: colors.greenDeep, fontFamily: fontFamily.semibold, fontSize: px(13) }}>{data.chip}</Text>
          </View>
          <Text style={[styles.title, { fontSize: px(30), lineHeight: px(34) }]}>{data.title}</Text>
          <Text style={[styles.body, { fontSize: px(14), lineHeight: px(20) }]}>{data.body}</Text>
          <View style={[styles.metaRow, { gap: px(6) }]}>
            {data.chips.map((label) => (
              <View key={label} style={{ backgroundColor: '#EBF8F2', borderRadius: 14, paddingHorizontal: 10, paddingVertical: 6 }}>
                <Text style={{ color: colors.greenDeep, fontFamily: fontFamily.semibold, fontSize: 12 }}>{label}</Text>
              </View>
            ))}
          </View>

          {data.check && (
            <View style={{  alignItems: 'center' }}>
              <SuccessMark size={px(52)} />
              <Text style={[styles.checkText, { fontSize: px(13), marginTop: px(8), textAlign: 'center' }]}>{data.check}</Text>
            </View>
          )}

          <View style={styles.celebration}>
            <TapiMascot mood={data.mood} size={px(112)} label="Tapi muestra el resultado" />
            <View style={styles.bubble}><Text style={styles.checkText}>{data.bubble}</Text></View>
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
          style={[styles.start, { minHeight: 50, borderRadius: px(26) }]}
        >
          <Svg width={px(14)} height={px(14)} viewBox="0 0 14 14" fill="none">
            <Path d="M4 2.5 11 7l-7 4.5v-9Z" fill={colors.surface} />
          </Svg>
          <Text style={[styles.startText, { fontSize: px(18) }]}>{data.buttonLabel}</Text>
        </TouchableOpacity>
        <TouchableOpacity accessibilityRole="button" onPress={() => navigation.navigate(variant === 'quiz-review' || variant.startsWith('sopa') || variant.startsWith('ahorcado') ? 'Games' : 'Levels')} style={[styles.backTextWrap, { minHeight: 44 }]}>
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
      <Path d="M26 2v6M26 44v6M2 26h6M44 26h6M9 9l4 4M39 39l4 4M43 9l-4 4M13 39l-4 4" stroke={colors.green} strokeWidth={2.4} strokeLinecap="round" />
      <Path d="M26 43a17 17 0 1 0 0-34 17 17 0 0 0 0 34Z" fill={colors.green} />
      <Path d="m18 26 5.5 5.5L34 21" stroke={colors.surface} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.background },
  scrollContent: { alignItems: 'center' },
  canvas: { width: '100%', maxWidth: 490, padding: 16, gap: 16 },
  card: { padding: 18, gap: 16, borderRadius: 20, backgroundColor: colors.surface },
  chip: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, backgroundColor: '#EBF8F2' },
  title: { color: colors.ink, fontFamily: fontFamily.extrabold, letterSpacing: -0.6 },
  body: { color: colors.inkMuted, fontFamily: fontFamily.regular },
  metaRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  checkText: { color: colors.greenDeep, fontFamily: fontFamily.semibold },
  celebration: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 },
  bubble: { flexShrink: 1, borderRadius: 16, padding: 12, backgroundColor: '#EBF8F2' },
  start: { backgroundColor: colors.ink, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  startText: { color: colors.surface, fontFamily: fontFamily.semibold },
  backTextWrap: { alignItems: 'center', justifyContent: 'center' },
  backText: { color: colors.ink, fontFamily: fontFamily.semibold },
});
