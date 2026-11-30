import { apiConfigured, ApiError, errorMessage, setAccessToken } from '../../api/httpClient';
import { login } from '../../api/account';
import { useState } from 'react';
import {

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

  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!apiConfigured) {
      setMessage('La demo se abre desde Bienvenida, sin credenciales.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || !password) {
      setMessage('Ingresa un correo válido y tu contraseña.');
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      const token = await login(email.trim(), password);
      if (!navigation.isFocused()) return;
      setAccessToken(token);
      navigation.reset({ index: 0, routes: [{ name: 'AccountHome' }] });
    } catch (cause) {
      setMessage(cause instanceof ApiError && cause.status === 401 ? 'Revisa tu correo y contraseña.' : errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView keyboardShouldPersistTaps="handled" style={styles.scroll} contentContainerStyle={styles.scrollContent}>
      <View style={[styles.canvas, { width: canvasWidth, height: canvasHeight }]}>
        <View style={[styles.logoRow, { top: px(56) }]}>
          <BrandLogo scale={scale} />
        </View>

        <View style={StyleSheet.absoluteFill}>
          <View style={[styles.hill, { width: px(280), height: px(280), left: px(-147), top: px(110), borderRadius: px(140), backgroundColor: colors.mint }]} />
          <View style={[styles.hill, { width: px(220), height: px(280), left: px(283), top: px(110), borderRadius: px(110), backgroundColor: colors.mint }]} />
          <View style={[styles.hill, { width: px(380), height: px(380), left: px(-200), top: px(235), borderRadius: px(190), backgroundColor: colors.green }]} />
          <View style={[styles.hill, { width: px(380), height: px(380), left: px(213), top: px(235), borderRadius: px(190), backgroundColor: colors.green }]} />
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
            label={busy ? "Ingresando…" : "Iniciar sesión"}
            disabled={busy}
            width={px(268)}
            height={px(56)}
            fontSize={px(19)}
            onPress={submit}
          />
        </View>

        <Text accessibilityLiveRegion="polite" style={{ position: 'absolute', top: px(784), left: px(20), right: px(20), textAlign: 'center' }}>{message}</Text>
        <View style={[styles.centered, { top: px(846), left: px(40), right: px(40) }]}>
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
