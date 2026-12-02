import { useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { submitAssessment, type AssessmentAnswer } from '../../api/assessments';
import { errorMessage } from '../../api/httpClient';
import { screenStyles as s } from '../../components/common/ScreenStyles';
import type { RootScreenProps } from '../../navigation/types';

/** Quiz integrador de 8 preguntas del desafío de nivel. */
export default function ChallengeQuizScreen({ route, navigation }: RootScreenProps<'Challenge'>) {
  const session = route.params.session;
  const questions = session.activity?.questions ?? [];
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  function choose(itemId: string, optionId: string) {
    setAnswers(prev => ({ ...prev, [itemId]: optionId }));
  }

  async function finish() {
    if (Object.keys(answers).length !== questions.length) {
      setError('Responde todas las preguntas antes de enviar.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const payload: AssessmentAnswer[] = questions.map(q => ({ itemId: q.id, optionId: answers[q.id] }));
      const result = await submitAssessment(session.assessmentToken, payload);
      navigation.replace('AssessmentResult', {
        variant: result.passed ? 'level-passed' : 'failed',
        result,
      });
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  if (!questions.length) {
    return (
      <SafeAreaView style={s.safe} edges={['top', 'bottom']}>
        <ScrollView style={s.scroll} contentContainerStyle={s.content}>
          <View style={s.canvas}>
            <Text style={s.title}>Desafío de nivel</Text>
            <Text style={s.body}>
              El backend no entregó preguntas para esta sesión. Vuelve a intentarlo cuando el generador esté disponible.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe} edges={['top', 'bottom']}>
    <ScrollView style={s.scroll} contentContainerStyle={s.content}>
      <View style={s.canvas}>
        <Text style={s.title}>Desafío · {route.params.levelTitle ?? 'nivel'}</Text>
        <Text style={s.subtitle}>{Object.keys(answers).length} de {questions.length} respuestas · mínimo {session.minCorrect} correctas</Text>

        {questions.map((question, index) => (
          <View key={question.id} style={s.card}>
            <Text style={s.sectionTitle}>{index + 1}. {question.prompt}</Text>
            {(question.options ?? []).map(option => (
              <TouchableOpacity
                key={option.id}
                accessibilityRole="button"
                accessibilityState={{ selected: answers[question.id] === option.id }}
                onPress={() => choose(question.id, option.id)}
                style={[s.option, answers[question.id] === option.id && s.optionSelected]}
              >
                <Text style={s.body}>{option.text}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ))}

        {!!error && <Text accessibilityRole="alert" style={s.error}>{error}</Text>}
        <TouchableOpacity accessibilityRole="button" disabled={busy} onPress={finish} style={s.primary}>
          <Text style={s.primaryText}>{busy ? 'Enviando respuestas…' : 'Enviar desafío'}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
    </SafeAreaView>
  );
}
