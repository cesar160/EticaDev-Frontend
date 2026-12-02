import type { RootScreenProps } from '../../navigation/types';
import { useState } from 'react';
import { Alert, Image, StyleSheet, Text, TextInput, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { requestAccountDeletion } from '../../api/account';
import { apiConfigured, errorMessage } from '../../api/httpClient';
import BrandLogo from '../../components/common/BrandLogo';
import TabScreenLayout from '../../components/layout/TabScreenLayout';
import { colors, fontFamily, frame } from '../../theme';
import UserAvatar from '../../components/common/UserAvatar';

/** Confirmar eliminación del frame `Perfil · Confirmar eliminación de cuenta.png` (390x950). */
export default function DeleteAccountScreen({ navigation }: RootScreenProps<'DeleteAccount'>) {
  const { width } = useWindowDimensions();
  const scale = Math.min(width, 490) / frame.referenceWidth;
  const px = (n: number) => n * scale;
  const [password, setPassword] = useState('');
  const [understood, setUnderstood] = useState(false);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!password || !understood || busy) return;
    if (!apiConfigured) {
      setMessage('Demo: configura EXPO_PUBLIC_API_URL para solicitar la eliminación.');
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      const receipt = await requestAccountDeletion(password, true);
      setPassword('');
      Alert.alert(
        'Solicitud recibida',
        `Folio: ${receipt.folio}\nEstado: ${receipt.status}\n\n${receipt.message ?? receipt.trackingInstructions ?? 'Tu solicitud quedó registrada.'}\n\nTu cuenta sigue activa; la eliminación no es inmediata.`
      );
    } catch (cause) {
      setMessage(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <TabScreenLayout active="Perfil">
      <View style={[styles.canvas, { width: px(390), height: px(902) }]}>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Volver" onPress={() => navigation.goBack()} style={[styles.back, { left: px(18), top: px(54), width: px(38), height: px(38), borderRadius: px(19) }]}>
          <Svg width={px(20)} height={px(20)} viewBox="0 0 24 24" fill="none"><Path d="m14.5 5-7 7 7 7" stroke={colors.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
        </TouchableOpacity>
        <View style={[styles.logo, { left: px(76), top: px(61) }]}><BrandLogo scale={scale} /></View>
        <UserAvatar style={{ position: 'absolute', right: px(18), top: px(55), width: px(38), height: px(40), borderRadius: px(19) }} />

        <Text style={[styles.title, { left: px(20), top: px(140), fontSize: px(24) }]}>Eliminar cuenta</Text>
        <Text style={[styles.caption, { left: px(20), top: px(178), fontSize: px(14) }]}>Revisa las consecuencias antes de confirmar.</Text>

        <View style={[styles.card, { left: px(14), top: px(210), width: px(362), height: px(220), borderRadius: px(20) }]}>
          <View style={[styles.dangerIcon, { left: px(16), top: px(22), width: px(36), height: px(36), borderRadius: px(18) }]}>
            <Svg width={px(18)} height={px(18)} viewBox="0 0 24 24" fill="none"><Path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14" stroke="#C0392B" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" /></Svg>
          </View>
          <Text style={[styles.label, { left: px(62), top: px(26), fontSize: px(15) }]}>¿Solicitar eliminación?</Text>
          <Text style={[styles.captionInline, { left: px(16), top: px(78), width: px(320), fontSize: px(13), lineHeight: px(18) }]}>Esta acción afectará tu información de ÉticaDev.</Text>
          {['Tu cuenta y datos personales', 'Progreso y lecciones completadas', 'Puntos XP e insignias obtenidas'].map((text, i) => (
            <View key={text} style={{ position: 'absolute', left: px(18), top: px(116 + i * 30), flexDirection: 'row', alignItems: 'center', gap: px(10) }}>
              <View style={{ width: px(14) }} />
              <Text style={[styles.captionInline, { fontSize: px(13) }]}>{text}</Text>
            </View>
          ))}
        </View>

        <View style={[styles.card, { left: px(14), top: px(445), width: px(362), height: px(100), borderRadius: px(20) }]}>
          <View style={{ position: 'absolute', left: px(16), top: px(20), flexDirection: 'row', alignItems: 'center', gap: px(8) }}>
            <Svg width={px(20)} height={px(20)} viewBox="0 0 24 24" fill="none"><Path d="M12 3 2 21h20L12 3Z" stroke="#C0392B" strokeWidth={1.7} strokeLinejoin="round" /><Path d="M12 9v5" stroke="#C0392B" strokeWidth={1.8} strokeLinecap="round" /></Svg>
            <Text style={[styles.label, { position: 'relative', fontSize: px(14) }]}>Importante</Text>
          </View>
          <Text style={[styles.captionInline, { left: px(16), top: px(52), width: px(330), fontSize: px(12), lineHeight: px(17) }]}>Una vez procesada, no podrás recuperar el progreso. El tratamiento de los datos seguirá el Aviso de Privacidad.</Text>
        </View>

        <View style={[styles.card, { left: px(14), top: px(560), width: px(362), height: px(185), borderRadius: px(20) }]}>
          <Text style={[styles.label, { left: px(16), top: px(18), fontSize: px(15) }]}>Confirma tu identidad</Text>
          <Text style={[styles.captionInline, { left: px(16), top: px(46), fontSize: px(12) }]}>Ingresa tu contraseña actual.</Text>
          <View style={[styles.input, { left: px(16), top: px(74), width: px(330), height: px(44), borderRadius: px(22) }]}>
            <Svg width={px(18)} height={px(18)} viewBox="0 0 24 24" fill="none"><Path d="M6.5 10V7.5a5.5 5.5 0 0 1 11 0V10" stroke={colors.inkMuted} strokeWidth={1.7} /><Path d="M4.5 10h15v11h-15V10Z" stroke={colors.inkMuted} strokeWidth={1.7} /></Svg>
            <TextInput value={password} onChangeText={setPassword} secureTextEntry accessibilityLabel="Contraseña actual" style={[styles.inputText, { fontSize: px(14), marginLeft: px(10) }]} />
          </View>
          <TouchableOpacity accessibilityRole="checkbox" accessibilityState={{ checked: understood }} onPress={() => setUnderstood((v) => !v)} style={{ position: 'absolute', left: px(16), top: px(132), flexDirection: 'row', alignItems: 'center', gap: px(8) }}>
            <View style={{ width: px(18), height: px(18), borderRadius: px(4), borderWidth: 1.5, borderColor: colors.border, backgroundColor: understood ? colors.greenDeep : colors.surface, alignItems: 'center' }}><Text style={{ color: colors.surface, fontSize: px(12) }}>{understood ? '✓' : ''}</Text></View>
            <Text style={[styles.captionInline, { fontSize: px(12) }]}>Entiendo que perderé mi progreso.</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity accessibilityRole="button" onPress={() => navigation.goBack()} style={[styles.button, { left: px(20), top: px(765), width: px(350), height: px(52), borderRadius: px(26) }]}>
          <Text style={[styles.buttonText, { fontSize: px(16) }]}>Cancelar</Text>
        </TouchableOpacity>
        <TouchableOpacity accessibilityRole="button" disabled={!password || !understood || busy} accessibilityState={{ disabled: !password || !understood || busy }} onPress={submit} style={[styles.dangerButton, { opacity: password && understood && !busy ? 1 : 0.45, left: px(20), top: px(827), width: px(350), height: px(52), borderRadius: px(26) }]}>
          <Text style={{ color: '#C0392B', fontFamily: fontFamily.semibold, fontSize: px(15) }}>{busy ? 'Enviando solicitud…' : 'Solicitar eliminación'}</Text>
        </TouchableOpacity>
        {!!message && <Text accessibilityRole="alert" style={{ position: 'absolute', top: px(884), left: px(20), right: px(20), textAlign: 'center', color: '#C0392B', fontFamily: fontFamily.regular, fontSize: px(11) }}>{message}</Text>}

      </View>
    </TabScreenLayout>
  );
}

const styles = StyleSheet.create({
  canvas: { backgroundColor: colors.background, overflow: 'hidden' },
  back: { position: 'absolute', backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  logo: { position: 'absolute' },
  title: { position: 'absolute', color: colors.ink, fontFamily: fontFamily.extrabold },
  caption: { position: 'absolute', color: colors.inkMuted, fontFamily: fontFamily.regular },
  captionInline: { color: colors.inkMuted, fontFamily: fontFamily.regular },
  card: { position: 'absolute', backgroundColor: colors.surface },
  dangerIcon: { position: 'absolute', backgroundColor: '#FDEDEC', alignItems: 'center', justifyContent: 'center' },
  label: { position: 'absolute', color: colors.ink, fontFamily: fontFamily.bold },
  input: { position: 'absolute', backgroundColor: colors.background, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, gap: 10 },
  inputText: { color: colors.ink, fontFamily: fontFamily.regular, flex: 1 },
  button: { position: 'absolute', backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: colors.surface, fontFamily: fontFamily.semibold },
  dangerButton: { position: 'absolute', backgroundColor: colors.surface, borderWidth: 1.5, borderColor: '#C0392B', alignItems: 'center', justifyContent: 'center' },
});
