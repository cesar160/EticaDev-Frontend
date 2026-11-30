import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MobileHeader from '../../components/layout/MobileHeader';
import TapiMascot from '../../components/mascot/TapiMascot';
import { colors, fontFamily } from '../../theme';
import type { RootScreenProps } from '../../navigation/types';

const OPTIONS = [
  'Tomar decisiones responsables considerando sus consecuencias.',
  'Escribir código más rápido.',
  'Utilizar todas las tecnologías nuevas.',
  'Eliminar la documentación.',
];

export default function QuizScreen({ route, navigation }: RootScreenProps<'Quiz'>) {
  const review = route.params?.variant === 'review';
  const [selected, setSelected] = useState<number | null>(null);

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.page}>
          <MobileHeader onBack={() => navigation.goBack()} />
          <View style={styles.progress}>
            <View style={styles.row}>
              <Text style={styles.heading}>{review ? 'Juego de repaso' : 'Actividad final'}</Text>
              <Text style={styles.caption}>Pregunta 1 de 5</Text>
            </View>
            <View style={styles.track}>
              {[0, 1, 2, 3, 4].map(n => <View key={n} style={[styles.segment, n === 0 && styles.filled]} />)}
            </View>
            <Text style={styles.caption}>{review ? 'Repaso general' : 'Lección 1 de 4'}</Text>
          </View>
          <View style={styles.card}>
            <View style={styles.row}><Text style={styles.chip}>Quiz</Text>
              {!review && <Text style={styles.caption}>Mínimo 4 de 5</Text>}
            </View>
            <Text accessibilityRole="header" style={styles.question}>¿Cuál es el propósito de la ética en el desarrollo de software?</Text>
            <View accessibilityRole="radiogroup" style={styles.options}>
              {OPTIONS.map((option, i) => (
                <TouchableOpacity key={option} accessibilityRole="radio" accessibilityLabel={option}
                  accessibilityState={{ checked: selected === i }} onPress={() => setSelected(i)}
                  style={[styles.option, selected === i && styles.selected]}>
                  <View style={[styles.letter, selected === i && styles.filled]}>
                    <Text style={[styles.letterText, selected === i && styles.onDark]}>{selected === i ? '✓' : 'ABCD'[i]}</Text>
                  </View>
                  <Text style={styles.answer}>{option}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.tip}>
              <View style={styles.tipCopy}><Text style={styles.heading}>Ejemplo</Text>
                <Text style={styles.caption}>Recuerda que la ética influye en tus decisiones y en sus consecuencias.</Text>
              </View>
              <TapiMascot mood="feliz" size={76} label="Tapi te acompaña en el quiz" />
            </View>
          </View>
        </View>
      </ScrollView>
      <View style={styles.footer}>
        <TouchableOpacity accessibilityRole="button" onPress={() => navigation.goBack()} style={[styles.action, styles.back]}><Text style={styles.letterText}>Volver</Text></TouchableOpacity>
        <TouchableOpacity accessibilityRole="button" disabled={selected === null} accessibilityState={{ disabled: selected === null }}
          onPress={() => navigation.navigate('AssessmentResult', { variant: review ? 'quiz-review' : 'lesson-passed' })}
          style={[styles.action, styles.next, selected === null && { opacity: 0.5 }]}>
          <Text style={[styles.letterText, styles.onDark]}>Continuar ›</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { alignItems: 'center' },
  page: { width: '100%', maxWidth: 490, padding: 16, gap: 18 },
  progress: { gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' },
  heading: { fontFamily: fontFamily.bold, color: colors.ink, fontSize: 16 },
  caption: { fontFamily: fontFamily.regular, color: colors.inkMuted, fontSize: 13, lineHeight: 19 },
  track: { flexDirection: 'row', gap: 5 },
  segment: { flex: 1, height: 5, borderRadius: 4, backgroundColor: colors.border },
  filled: { backgroundColor: colors.greenDeep },
  card: { backgroundColor: colors.surface, borderRadius: 20, padding: 16, gap: 16 },
  chip: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, backgroundColor: '#EBF8F2', color: colors.greenDeep, fontFamily: fontFamily.semibold },
  question: { color: colors.ink, fontFamily: fontFamily.extrabold, fontSize: 23, lineHeight: 29 },
  options: { gap: 8 },
  option: { flexDirection: 'row', gap: 12, padding: 12, alignItems: 'center', minHeight: 52, borderWidth: 1, borderColor: colors.border, borderRadius: 14, backgroundColor: '#F9FBFD' },
  selected: { borderColor: colors.greenDeep, backgroundColor: '#EBF8F2' },
  letter: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  letterText: { color: colors.ink, fontFamily: fontFamily.semibold, fontSize: 15 },
  answer: { color: colors.ink, flex: 1, fontSize: 15, lineHeight: 21, fontFamily: fontFamily.regular },
  tip: { padding: 12, borderRadius: 16, backgroundColor: '#EBF8F2', flexDirection: 'row', alignItems: 'center', gap: 8 },
  tipCopy: { flex: 1, gap: 4 },
  footer: { width: '100%', maxWidth: 490, alignSelf: 'center', backgroundColor: colors.background, flexDirection: 'row', gap: 10, paddingHorizontal: 16, paddingVertical: 10 },
  action: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 24 },
  back: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  next: { backgroundColor: colors.ink },
  onDark: { color: colors.surface },
});
