import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import BrandLogo from '../../components/common/BrandLogo';
import TextField from '../../components/common/TextField';
import { colors, frame } from '../../theme';

/** Placeholder temporal; se reemplaza por el frame de Figma en el siguiente PR. */
export default function ChangePasswordScreen() {
  const { width } = useWindowDimensions();
  const px = (n: number) => (n * Math.min(width, 490)) / frame.referenceWidth;
  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <BrandLogo />
      <Text style={styles.title}>Cambiar contraseña</Text>
      <TextField label="Contraseña actual" placeholder="Ingresa tu contraseña actual" icon="lock" secure value="" onChangeText={() => undefined} width={px(294)} height={px(52)} />
      <TextField label="Nueva contraseña" placeholder="Ingresa tu nueva contraseña" icon="lock" secure value="" onChangeText={() => undefined} width={px(294)} height={px(52)} />
      <TouchableOpacity accessibilityRole="button" onPress={() => Alert.alert('Demo', 'El cambio se conectará a la API.')} style={styles.button}>
        <Text style={styles.buttonText}>Guardar contraseña</Text>
      </TouchableOpacity>
      <View />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.background },
  content: { alignItems: 'center', gap: 20, paddingTop: 80 },
  title: { color: colors.ink, fontFamily: 'Inter_800ExtraBold', fontSize: 22 },
  button: { backgroundColor: colors.ink, borderRadius: 26, paddingHorizontal: 32, paddingVertical: 14 },
  buttonText: { color: colors.surface, fontFamily: 'Inter_600SemiBold' },
});
