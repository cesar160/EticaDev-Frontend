import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { screenStyles as s } from '../../components/common/ScreenStyles';
import type { RootScreenProps } from '../../navigation/types';

/** Menú solo de desarrollo para revisar las vistas sin backend. No se muestra en producción. */
const DEMO_LEVEL = '00000000-0000-4000-8000-000000000001';

const ITEMS = [
  { label: 'Desafío · introducción', target: 'ChallengeIntro' as const, params: { levelId: DEMO_LEVEL, levelTitle: 'Nivel 1 Fundamentos éticos' } },
  { label: 'Consentimientos', target: 'Consents' as const, params: undefined },
  { label: 'Derechos ARCO', target: 'Arco' as const, params: undefined },
];

export default function DevMenuScreen({ navigation }: RootScreenProps<'DevMenu'>) {
  return (
    <ScrollView style={s.scroll} contentContainerStyle={s.content}>
      <View style={s.canvas}>
        <Text style={s.title}>Vistas (dev)</Text>
        <Text style={s.subtitle}>
          Atajos de desarrollo. Sin backend muchas mostrarán estados de error o carga: eso es esperado.
        </Text>
        {ITEMS.map(item => (
          <TouchableOpacity
            key={item.label}
            accessibilityRole="button"
            onPress={() => navigation.navigate(item.target, item.params as never)}
            style={s.card}
          >
            <Text style={s.sectionTitle}>{item.label}</Text>
          </TouchableOpacity>
        ))}
        <TouchableOpacity accessibilityRole="button" onPress={() => navigation.goBack()} style={s.primary}>
          <Text style={s.primaryText}>Volver</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
