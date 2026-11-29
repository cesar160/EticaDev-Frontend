import { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import BrandLogo from '../../components/common/BrandLogo';
import PrimaryButton from '../../components/common/PrimaryButton';
import TextField from '../../components/common/TextField';
import TapiMascot from '../../components/mascot/TapiMascot';
import { colors, fontFamily, frame, typography } from '../../theme';
import type { RootScreenProps } from '../../navigation/types';

/** Frame de inicio de sesión de Figma (393x918). */
export default function LoginScreen() {
  const { width } = useWindowDimensions();
  const navigation = useNavigation<RootScreenProps<'Login'>['navigation']>();
  const scale = Math.min(width, 490) / frame.referenceWidth;
  const px = (n: number) => n * scale;
  const canvasWidth = px(frame.referenceWidth);
  const canvasHeight = px(918);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
      <View style={[styles.canvas, { width: canvasWidth, height: canvasHeight }]}>
        <View style={[styles.logoRow, { top: px(56) }]}>
          <BrandLogo scale={scale} />
        </View>

        <View style={StyleSheet.absoluteFill}>
          <View style={[styles.hill, { width: px(280), height: px(280), left: px(-147), top: px(110), borderRadius: px(140), backgroundColor: colors.mint }]} />
          <View style={[styles.hill, { width: px(220), height: px(280), left: px(283), top: px(110), borderRadius: px(110), backgroundColor: colors.mint }]} />
          <View style={[styles.hill, { left: 0, right: 0, top: px(175), height: px(110), backgroundColor: colors.mint }]} />
          <View style={[styles.hill, { width: px(260), height: px(260), left: px(-130), top: px(235), borderRadius: px(130), backgroundColor: colors.green }]} />
          <View style={[styles.hill, { width: px(260), height: px(260), left: px(263), top: px(235), borderRadius: px(130), backgroundColor: colors.green }]} />
          <View style={[styles.hill, { left: 0, right: 0, top: px(285), height: px(50), backgroundColor: colors.green }]} />
          <TapiMascot
            mood="saludando"
            size={px(200)}
            style={{ position: 'absolute', left: px(104), top: px(145) }}
            label="Tapi en el inicio de sesión"
          />
        </View>

        <View
          style={[
            styles.card,
            {
              top: px(329),
              borderTopLeftRadius: px(32),
              borderTopRightRadius: px(32),
            },
          ]}
        />

        <View style={[styles.centered, { top: px(368), left: px(24), right: px(24) }]}>
          <Text style={[styles.title, { fontSize: px(28), lineHeight: px(34) }]}>
            Bienvenido de nuevo
          </Text>
        </View>
        <View style={[styles.centered, { top: px(412), left: px(40), right: px(40) }]}>
          <Text style={[styles.subtitle, { fontSize: px(typography.size.body), lineHeight: px(21) }]}>
            {'Inicia sesión para continuar con\ntus aprendizajes'}
          </Text>
        </View>

        <View style={{ position: 'absolute', top: px(498), left: px(50) }}>
          <TextField
            label="Correo electrónico"
            placeholder="Ingresa tu correo"
            icon="mail"
            value={email}
            onChangeText={setEmail}
            width={px(294)}
            height={px(52)}
          />
        </View>
        <View style={{ position: 'absolute', top: px(606), left: px(50) }}>
          <TextField
            label="Contraseña"
            placeholder="Ingresa tu contraseña"
            icon="lock"
            secure
            value={password}
            onChangeText={setPassword}
            width={px(294)}
            height={px(52)}
          />
        </View>

        <View style={{ position: 'absolute', top: px(722), left: px(62.5) }}>
          <PrimaryButton
            label="Iniciar sesión"
            width={px(268)}
            height={px(56)}
            fontSize={px(19)}
            onPress={() =>
              Alert.alert(
                'Demo',
                'El inicio de sesión se conectará a Spring Boot; aún no hay sesión real.',
              )
            }
          />
        </View>

        <View style={[styles.centered, { top: px(814), left: px(40), right: px(40) }]}>
          <TouchableOpacity
            accessibilityRole="link"
            onPress={() => navigation.navigate('Register')}
            style={styles.footerRow}
          >
            <Text style={[styles.footerText, { fontSize: px(14) }]}>
              ¿No tienes cuenta?{' '}
            </Text>
            <Text style={[styles.footerLink, { fontSize: px(14) }]}>Crear cuenta</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.background },
  scrollContent: { alignItems: 'center' },
  canvas: { backgroundColor: colors.background, overflow: 'hidden' },
  logoRow: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  hill: { position: 'absolute' },
  card: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.background,
  },
  centered: { position: 'absolute', alignItems: 'center' },
  title: { color: colors.navy, fontFamily: fontFamily.extrabold, textAlign: 'center', letterSpacing: -0.6 },
  subtitle: { color: colors.slate, fontFamily: fontFamily.regular, textAlign: 'center' },
  footerRow: { flexDirection: 'row', alignItems: 'center', minHeight: 32 },
  footerText: { color: colors.slate, fontFamily: fontFamily.regular },
  footerLink: { color: colors.green, fontFamily: fontFamily.semibold },
});
