import { currentDocument, registerAccount, type LegalDocument } from '../../api/account';
import { apiConfigured, errorMessage } from '../../api/httpClient';
import { useEffect, useState } from 'react';
import {

  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Svg, { Path } from 'react-native-svg';
import BrandLogo from '../../components/common/BrandLogo';
import PrimaryButton from '../../components/common/PrimaryButton';
import TextField from '../../components/common/TextField';
import KeyboardFormScrollView from '../../components/common/KeyboardFormScrollView';
import TapiMascot from '../../components/mascot/TapiMascot';
import { colors, fontFamily, frame, typography } from '../../theme';
import type { RootScreenProps } from '../../navigation/types';

/** Frame de creación de cuenta de Figma (393x1240). */
export default function RegisterScreen() {
  const { width } = useWindowDimensions();
  const navigation = useNavigation<RootScreenProps<'Register'>['navigation']>();
  const scale = Math.min(width, 490) / frame.referenceWidth;
  const px = (n: number) => n * scale;
  const canvasWidth = px(frame.referenceWidth);
  const [accepted, setAccepted] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [age, setAge] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [demoAccessCode, setDemoAccessCode] = useState('');

  const [documents, setDocuments] = useState<LegalDocument[]>();
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [revision, setRevision] = useState(0);
  const [legalFailed, setLegalFailed] = useState(false);
  const remoteDemo = Boolean(documents?.some(doc => doc.estado === 'DEMO')
    && process.env.EXPO_PUBLIC_API_URL?.startsWith('https://'));
  const extra = remoteDemo ? 96 : 0;
  const canvasHeight = px(1240 + extra);

  useEffect(() => {
    if (!apiConfigured) return;
    let active = true;
    setLegalFailed(false);
    setAccepted(false);
    Promise.all([currentDocument('TERMS'), currentDocument('PRIVACY_NOTICE')])
      .then(docs => { if (active) setDocuments(docs); })
      .catch(() => { if (active) setLegalFailed(true); });
    return () => { active = false; };
  }, [revision]);

  async function submit() {
    let issue = '';
    if (name.trim().length < 2 || name.trim().length > 120) issue = 'Usa un nombre de 2 a 120 caracteres.';
    else if (email.trim().length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) issue = 'Revisa tu correo electrónico.';
    else if (!/^\d+$/.test(age) || Number(age) < 18 || Number(age) > 120) issue = 'La edad de registro es de 18 a 120 años.';
    else if (password.length < 12 || password.length > 128) issue = 'Usa una contraseña de 12 a 128 caracteres.';
    else if (password !== confirm) issue = 'Las contraseñas deben coincidir.';
    else if (remoteDemo && !demoAccessCode.trim()) issue = 'Introduce el código de acceso de la demostración.';
    else if (!accepted) issue = 'Acepta los términos y confirma que leíste el aviso.';
    if (issue || !apiConfigured || !documents) {
      setMessage(issue || (apiConfigured ? 'Espera a que carguen los documentos.' : 'Configura EXPO_PUBLIC_API_URL para crear una cuenta.'));
      return;
    }
    setMessage('');
    setBusy(true);
    try {
      await registerAccount(name.trim(), email.trim(), Number(age), password,
        documents[0].id, documents[1].id, remoteDemo ? demoAccessCode.trim() : undefined);
      if (navigation.isFocused()) navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
    } catch (cause) {
      setMessage(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  const fields: Array<{
    label: string;
    placeholder: string;
    icon: 'person' | 'mail' | 'lock';
    value: string;
    onChange: (v: string) => void;
    secure?: boolean;
    top: number;
  }> = [
    { label: 'Nombre', placeholder: 'Ingresa tu nombre completo', icon: 'person', value: name, onChange: setName, top: 504 },
    { label: 'Correo electrónico', placeholder: 'Ingresa tu correo', icon: 'mail', value: email, onChange: setEmail, top: 600 },
    { label: 'Edad (años)', placeholder: 'Ingresa tu edad (18+)', icon: 'person', value: age, onChange: setAge, top: 696 },
    { label: 'Contraseña', placeholder: 'Ingresa tu contraseña', icon: 'lock', value: password, onChange: setPassword, secure: true, top: 792 },
    { label: 'Confirmar contraseña', placeholder: 'Confirma tu contraseña', icon: 'lock', value: confirm, onChange: setConfirm, secure: true, top: 888 },
  ];

  return (
    <KeyboardFormScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
      <View style={[styles.canvas, { width: canvasWidth, height: canvasHeight }]}>
        <View style={[styles.logoRow, { top: px(56) }]}>
          <BrandLogo scale={scale} />
        </View>

        <View style={StyleSheet.absoluteFill}>
          <View style={[styles.hill, { width: px(280), height: px(280), left: px(-147), top: px(84), borderRadius: px(140), backgroundColor: colors.mint }]} />
          <View style={[styles.hill, { width: px(220), height: px(280), left: px(283), top: px(84), borderRadius: px(110), backgroundColor: colors.mint }]} />
          <View style={[styles.hill, { width: px(380), height: px(380), left: px(-200), top: px(235), borderRadius: px(190), backgroundColor: colors.green }]} />
          <View style={[styles.hill, { width: px(380), height: px(380), left: px(213), top: px(235), borderRadius: px(190), backgroundColor: colors.green }]} />
          <TapiMascot
            mood="feliz"
            size={px(280)}
            style={{ position: 'absolute', left: px(56.5), top: px(70) }}
            label="Tapi celebra tu registro"
          />
        </View>

        <View style={[styles.card, { top: px(329), borderTopLeftRadius: px(32), borderTopRightRadius: px(32) }]} />

        <View style={[styles.centered, { top: px(382), left: px(24), right: px(24) }]}>
          <Text style={[styles.title, { fontSize: px(28), lineHeight: px(34) }]}>Crear cuenta</Text>
        </View>
        <View style={[styles.centered, { top: px(425), left: px(40), right: px(40) }]}>
          <Text style={[styles.subtitle, { fontSize: px(typography.size.body), lineHeight: px(21) }]}>
            {'Regístrate para comenzar tu\nrecorrido en ÉticaDev'}
          </Text>
        </View>

        {fields.map((field) => (
          <View key={field.label} style={{ position: 'absolute', top: px(field.top), left: px(50) }}>
            <TextField
              label={field.label}
              placeholder={field.placeholder}
              icon={field.icon}
              secure={field.secure}
              keyboardType={field.label === 'Edad (años)' ? 'number-pad' : undefined}
              value={field.value}
              onChangeText={field.onChange}
              width={px(294)}
              height={px(52)}
              labelFontSize={px(14)}
              inputFontSize={px(15)}
            />
          </View>
        ))}

        {remoteDemo && (
          <View style={{ position: 'absolute', top: px(984), left: px(50) }}>
            <TextField label="Código de acceso a la demo" placeholder="Código facilitado por el profesor"
              icon="lock" secure value={demoAccessCode} onChangeText={setDemoAccessCode}
              width={px(294)} height={px(52)} labelFontSize={px(14)} inputFontSize={px(15)} />
          </View>
        )}

        <View style={[styles.legalRow, { top: px(985 + extra), left: px(50), width: px(300) }]}>
          <TouchableOpacity
            accessibilityRole="checkbox"
            accessibilityState={{ checked: accepted, disabled: apiConfigured && !documents }}
            accessibilityLabel="He leído y acepto los Términos y Condiciones y el Aviso de Privacidad"
            accessibilityHint={apiConfigured && !documents ? 'Se habilita cuando el backend entrega los documentos legales.' : undefined}
            disabled={apiConfigured && !documents}
            hitSlop={8}
            onPress={() => setAccepted((v) => !v)}
            style={[
              styles.checkbox,
              {
                width: px(18),
                height: px(18),
                borderRadius: px(4),
                borderWidth: px(1.5),
                borderColor: accepted ? colors.green : '#E2E4E7',
              },
            ]}
          >
            {accepted && (
              <Svg width={px(14)} height={px(14)} viewBox="0 0 14 14" fill="none">
                <Path
                  d="M2.5 7.2 5.6 10.3 11.5 3.8"
                  stroke={colors.green}
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </Svg>
            )}
          </TouchableOpacity>
          <View style={{ marginLeft: px(11), flex: 1 }}>
            <Text style={[styles.legalText, { fontSize: px(12.5), lineHeight: px(16) }]}>
              He leído y acepto los Términos y Condiciones y el Aviso de Privacidad.
            </Text>
            <TouchableOpacity
              accessibilityRole="link"
              disabled={apiConfigured && !documents && !legalFailed}
              onPress={() => legalFailed ? setRevision(n => n + 1) : navigation.navigate('Legal', { type: 'TERMS', documents })}
            >
              <Text style={[styles.legalLink, { fontSize: px(12.5), lineHeight: px(18) }]}>
                {legalFailed ? "Reintentar carga de documentos" : apiConfigured && !documents ? "Cargando documentos…" : "Consultar ambos documentos"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {legalFailed && (
          <View style={{ position: 'absolute', top: px(1040 + extra), left: px(24), right: px(24), flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: px(6) }}>
            <Text style={{ fontSize: px(11), color: colors.inkMuted, fontFamily: fontFamily.regular }}>
              Sin los documentos no se puede crear la cuenta.
            </Text>
          </View>
        )}

        <View style={{ position: 'absolute', top: px(1070 + extra), left: px(62.5) }}>
          <PrimaryButton
            label={busy ? "Creando cuenta…" : "Crear cuenta"}
            disabled={busy}
            width={px(268)}
            height={px(56)}
            fontSize={px(19)}
            onPress={submit}
          />
        </View>

        <Text accessibilityLiveRegion="polite" style={{ position: 'absolute', top: px(1134 + extra), left: px(20), right: px(20), textAlign: 'center' }}>{message}</Text>
        <View style={[styles.footerRow, { position: 'absolute', top: px(1192 + extra), left: 0, right: 0 }]}>
          <TouchableOpacity accessibilityRole="link" onPress={() => navigation.navigate('Login')} style={styles.footerRow}>
            <Text style={[styles.footerText, { fontSize: px(14) }]}>¿Ya tienes una cuenta? </Text>
            <Text style={[styles.footerLink, { fontSize: px(14) }]}>Iniciar sesión</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardFormScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.background },
  scrollContent: { alignItems: 'center' },
  canvas: { backgroundColor: colors.background, overflow: 'hidden' },
  logoRow: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  hill: { position: 'absolute' },
  card: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: colors.background },
  centered: { position: 'absolute', alignItems: 'center' },
  title: { color: colors.ink, fontFamily: fontFamily.extrabold, textAlign: 'center', letterSpacing: -0.6 },
  subtitle: { color: colors.inkMuted, fontFamily: fontFamily.regular, textAlign: 'center' },
  legalRow: { position: 'absolute', flexDirection: 'row', alignItems: 'flex-start' },
  checkbox: {
    borderColor: colors.border,
    marginTop: 3,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  legalText: { color: colors.slateText, fontFamily: fontFamily.regular },
  legalLink: { color: colors.linkGreen, fontFamily: fontFamily.semibold, marginTop: 2 },
  footerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  footerText: { color: colors.inkMuted, fontFamily: fontFamily.regular },
  footerLink: { color: colors.green, fontFamily: fontFamily.semibold },
});
