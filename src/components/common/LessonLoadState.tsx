import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Notice from './Notice';
import BrandLogo from './BrandLogo';
import { colors, fontFamily } from '../../theme';

type Props = {
  title: string;
  message?: string;
  onRetry?: () => void;
  onBack: () => void;
};

/** No presenta contenido educativo de muestra cuando la lección oficial no está disponible. */
export default function LessonLoadState({ title, message, onRetry, onBack }: Props) {
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.content}>
          <BrandLogo scale={1} />
          <Text style={styles.title}>{title}</Text>
          {message ? <Notice message={message} /> : (
            <View accessibilityRole="status" style={styles.loading}>
              <ActivityIndicator color={colors.greenDeep} />
              <Text style={styles.body}>Cargando contenido de la lección…</Text>
            </View>
          )}
          {message && onRetry && (
            <TouchableOpacity accessibilityRole="button" onPress={onRetry} style={styles.primary}>
              <Text style={styles.primaryText}>Reintentar carga</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity accessibilityRole="button" onPress={onBack} style={styles.secondary}>
            <Text style={styles.secondaryText}>Volver a lecciones</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1, alignItems: 'center', paddingHorizontal: 20, paddingVertical: 40 },
  content: { width: '100%', maxWidth: 390, gap: 20 },
  title: { color: colors.ink, fontFamily: fontFamily.extrabold, fontSize: 24, marginTop: 30 },
  loading: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 16 },
  body: { color: colors.inkMuted, fontFamily: fontFamily.regular, fontSize: 15 },
  primary: { backgroundColor: colors.navy, borderRadius: 26, minHeight: 52, alignItems: 'center', justifyContent: 'center' },
  primaryText: { color: colors.surface, fontFamily: fontFamily.semibold, fontSize: 16 },
  secondary: { minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { color: colors.ink, fontFamily: fontFamily.semibold, fontSize: 15 },
});
