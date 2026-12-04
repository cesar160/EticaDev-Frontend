import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import { readHome, type LessonSummary } from '../../api/content';
import MobileHeader from '../../components/layout/MobileHeader';
import TapiMascot from '../../components/mascot/TapiMascot';
import { colors, fontFamily } from '../../theme';
import type { RootScreenProps } from '../../navigation/types';

/** Resultado decidido por el servidor; el contenido crece con los textos reales. */
export default function AssessmentResultScreen({ route, navigation }: RootScreenProps<'AssessmentResult'>) {
  const result = route.params?.result;
  const scope = result?.scope;
  const isLesson = scope?.kind === 'LESSON';
  const passed = result?.passed === true;
  const [nextLesson, setNextLesson] = useState<LessonSummary | null>(null);
  const { width } = useWindowDimensions();
  const mascotSize = Math.min(210, Math.max(150, width * 0.49));

  useEffect(() => {
    if (!passed || !isLesson) return;
    let active = true;
    readHome().then(home => {
      if (active && home.nextLesson?.status === 'AVAILABLE' && home.nextLesson.id !== scope?.resourceId) {
        setNextLesson(home.nextLesson);
      }
    }).catch(() => { /* El catálogo sigue disponible si no se puede consultar la siguiente lección. */ });
    return () => { active = false; };
  }, [passed, isLesson, scope?.resourceId]);

  const title = !result ? 'Resultado no disponible'
    : passed ? (isLesson ? '¡Actividad completada!' : '¡Desafío superado!') : '¡Casi lo logras!';
  const body = result
    ? `Obtuviste ${result.correctCount} de ${result.totalItems} respuestas correctas. Mínimo requerido: ${result.minimumRequired}.`
    : 'No hay resultados disponibles para esta actividad.';
  const buttonLabel = !result ? 'Ver mis lecciones'
    : passed ? (nextLesson ? 'Comenzar siguiente lección' : isLesson ? 'Ver mis lecciones' : 'Ver mis niveles')
      : 'Volver a intentar';

  function onAction() {
    if (passed && nextLesson) {
      navigation.navigate('LessonIntro', { lessonId: nextLesson.id });
    } else if (result && !passed && scope?.kind === 'LESSON') {
      navigation.navigate('LessonIntro', { lessonId: scope.resourceId });
    } else if (result && !passed && scope?.kind === 'LEVEL_CHALLENGE') {
      navigation.navigate('ChallengeIntro', { levelId: scope.resourceId });
    } else {
      navigation.navigate('Levels');
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.canvas}>
          <MobileHeader onBack={() => navigation.navigate('Levels')} />
          <View style={styles.card}>
            <View style={styles.chip}><Text style={styles.chipText}>{isLesson ? 'Lección' : 'Nivel'}</Text></View>
            <Text accessibilityRole="header" style={styles.title}>{title}</Text>
            <Text style={styles.body}>{body}</Text>
            {result && (
              <View style={styles.metaRow}>
                {[`${result.correctCount}/${result.totalItems}`, `+${result.xpAwarded} XP`, `${result.energySpent} energía`].map(label =>
                  <View key={label} style={styles.metaChip}><Text style={styles.chipText}>{label}</Text></View>)}
              </View>
            )}
            {passed && result && (
              <View style={styles.success}>
                <Svg width={52} height={52} viewBox="0 0 52 52" fill="none">
                  <Circle cx={26} cy={26} r={20} fill="#D9F6E5" />
                  <Circle cx={26} cy={26} r={15} fill={colors.green} />
                  <Path d="m19 26 5 5 10-11" stroke={colors.surface} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                </Svg>
                <Text style={styles.chipText}>
                  {isLesson
                    ? result.nextLessonUnlocked ? 'Siguiente lección desbloqueada' : 'Lección aprobada'
                    : result.nextLevelUnlocked ? 'Siguiente nivel desbloqueado' : 'Desafío aprobado'}
                </Text>
              </View>
            )}
            {result && (
              <View style={styles.celebration}>
                <TapiMascot mood={passed ? 'saludando' : 'animo'} size={mascotSize} label="Tapi muestra el resultado" />
                <View style={styles.bubble}>
                  <Text style={styles.chipText}>{passed ? '¡Muy bien! Sigamos aprendiendo.' : '¡Vamos otra vez!'}</Text>
                </View>
              </View>
            )}
          </View>
          <TouchableOpacity accessibilityRole="button" accessibilityLabel={buttonLabel} onPress={onAction} style={styles.start}>
            <Text style={styles.startText}>{buttonLabel}</Text>
          </TouchableOpacity>
          {(nextLesson || (result && !passed)) && (
            <TouchableOpacity accessibilityRole="button" onPress={() => navigation.navigate('Levels')} style={styles.back}>
              <Text style={styles.backText}>Volver a lecciones</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scrollContent: { alignItems: 'center', flexGrow: 1 },
  canvas: { width: '100%', maxWidth: 490, padding: 16, gap: 16 },
  card: { padding: 18, gap: 16, borderRadius: 20, backgroundColor: colors.surface },
  chip: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, backgroundColor: colors.mintWash },
  chipText: { color: colors.greenDeep, fontFamily: fontFamily.semibold, fontSize: 13 },
  title: { color: colors.ink, fontFamily: fontFamily.extrabold, fontSize: 28, lineHeight: 34 },
  body: { color: colors.inkMuted, fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 21 },
  metaRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
  metaChip: { backgroundColor: colors.mintWash, borderRadius: 14, paddingHorizontal: 10, paddingVertical: 6 },
  success: { alignItems: 'center', gap: 8 },
  celebration: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 },
  bubble: { flex: 1, maxWidth: 170, borderRadius: 16, padding: 12, backgroundColor: colors.mintWash },
  start: { backgroundColor: colors.navy, minHeight: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  startText: { color: colors.surface, fontFamily: fontFamily.semibold, fontSize: 16 },
  back: { minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  backText: { color: colors.ink, fontFamily: fontFamily.semibold, fontSize: 14 },
});
