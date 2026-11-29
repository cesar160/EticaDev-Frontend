import { StyleSheet, Text, View } from 'react-native';
import BrandLogo from '../../components/common/BrandLogo';
import { colors, fontFamily, typography } from '../../theme';

/** Placeholder temporal: se reemplaza por el frame de Figma en el siguiente PR. */
export default function RegisterScreen() {
  return (
    <View style={styles.screen}>
      <BrandLogo />
      <Text style={styles.title}>Crear cuenta</Text>
      <Text style={styles.caption}>Vista en construcción.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center', gap: 16 },
  title: { color: colors.ink, fontFamily: fontFamily.extrabold, fontSize: typography.size.heading },
  caption: { color: colors.inkMuted, fontFamily: fontFamily.regular, fontSize: typography.size.body },
});
