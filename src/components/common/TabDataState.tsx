import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import BrandLogo from './BrandLogo';
import Notice from './Notice';
import TabScreenLayout from '../layout/TabScreenLayout';
import type { TabKey } from '../layout/BottomTabBar';
import { colors, fontFamily } from '../../theme';

type Props = {
  active: TabKey;
  title: string;
  error?: string;
  onRetry: () => void;
};

/** Estado de carga o error: no sustituye el progreso real por cifras de muestra. */
export default function TabDataState({ active, title, error, onRetry }: Props) {
  return (
    <TabScreenLayout active={active}>
      <View style={styles.content}>
        <BrandLogo scale={1} />
        <Text style={styles.title}>{title}</Text>
        {error ? (
          <>
            <Notice message={error} />
            <TouchableOpacity accessibilityRole="button" onPress={onRetry} style={styles.button}>
              <Text style={styles.buttonText}>Reintentar carga</Text>
            </TouchableOpacity>
          </>
        ) : (
          <View accessibilityRole="status" style={styles.loading}>
            <ActivityIndicator color={colors.greenDeep} />
            <Text style={styles.body}>Cargando tus datos…</Text>
          </View>
        )}
      </View>
    </TabScreenLayout>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: 390, paddingHorizontal: 20, paddingTop: 38, gap: 20 },
  title: { color: colors.ink, fontFamily: fontFamily.extrabold, fontSize: 24, marginTop: 30 },
  loading: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 16 },
  body: { color: colors.inkMuted, fontFamily: fontFamily.regular, fontSize: 15 },
  button: { backgroundColor: colors.navy, borderRadius: 26, minHeight: 52, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: colors.surface, fontFamily: fontFamily.semibold, fontSize: 16 },
});
