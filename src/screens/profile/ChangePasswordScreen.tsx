import { useState } from 'react';
import { Alert, Image, StyleSheet, Text, TextInput, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { changePassword } from '../../api/account';
import { apiConfigured, clearSession, errorMessage } from '../../api/httpClient';
import BrandLogo from '../../components/common/BrandLogo';
import TabScreenLayout from '../../components/layout/TabScreenLayout';
import { colors, fontFamily, frame } from '../../theme';
import type { RootScreenProps } from '../../navigation/types';
import UserAvatar from '../../components/common/UserAvatar';

/** Cambiar contraseña del frame `Perfil · Cambiar contraseña.png` (390x950). */
export default function ChangePasswordScreen({ navigation }: RootScreenProps<'ChangePassword'>) {
  const { width } = useWindowDimensions();
  const scale = Math.min(width, 490) / frame.referenceWidth;
  const px = (n: number) => n * scale;
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [hidden, setHidden] = useState(true);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function save() {
    if (next.length < 12 || next.length > 128) {
      setMessage('La nueva contraseña debe tener de 12 a 128 caracteres.');
      return;
    }
    if (next !== confirm) {
      setMessage('Las contraseñas nuevas deben coincidir.');
      return;
    }
    if (!current) {
      setMessage('Ingresa tu contraseña actual.');
      return;
    }
    if (!apiConfigured) {
      setMessage('Demo: configura EXPO_PUBLIC_API_URL para cambiar la contraseña.');
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      await changePassword(current, next);
      setCurrent('');
      setNext('');
      setConfirm('');
      await clearSession();
      navigation.reset({ index: 0, routes: [{ name: 'Welcome' }] });
      Alert.alert('Contraseña actualizada', 'Inicia sesión con tu nueva contraseña.');
    } catch (cause) {
      setMessage(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  const field = (label: string, value: string, onChange: (v: string) => void, top: number) => (
    <View>
      <Text style={[styles.label, { left: px(16), top: px(top), fontSize: px(14) }]}>{label}</Text>
      <View style={[styles.input, { left: px(16), top: px(top + 28), width: px(330), height: px(46), borderRadius: px(23) }]}>
        <Svg width={px(18)} height={px(18)} viewBox="0 0 24 24" fill="none">
          <Path d="M6.5 10V7.5a5.5 5.5 0 0 1 11 0V10" stroke={colors.inkMuted} strokeWidth={1.7} strokeLinecap="round" />
          <Path d="M4.5 10h15a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19.5 21h-15A1.5 1.5 0 0 1 3 19.5v-8A1.5 1.5 0 0 1 4.5 10Z" stroke={colors.inkMuted} strokeWidth={1.7} />
        </Svg>
        <TextInput value={value} onChangeText={onChange} secureTextEntry={hidden} accessibilityLabel={label} style={[styles.inputText, { fontSize: px(14), marginLeft: px(10) }]} />
        <TouchableOpacity accessibilityRole="button" accessibilityLabel={hidden ? 'Mostrar contraseña' : 'Ocultar contraseña'} onPress={() => setHidden((h) => !h)}>
          <Svg width={px(18)} height={px(18)} viewBox="0 0 24 24" fill="none">
            <Path d="M2 12s3.8-6 10-6 10 6 10 6-3.8 6-10 6S2 12 2 12Z" stroke={colors.inkMuted} strokeWidth={1.7} />
            <Path d="M14.5 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z" stroke={colors.inkMuted} strokeWidth={1.7} />
          </Svg>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <TabScreenLayout active="Perfil">
      <View style={[styles.canvas, { width: px(390), height: px(902) }]}>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Volver" onPress={() => navigation.goBack()} style={[styles.back, { left: px(18), top: px(54), width: px(38), height: px(38), borderRadius: px(19) }]}>
          <Svg width={px(20)} height={px(20)} viewBox="0 0 24 24" fill="none"><Path d="m14.5 5-7 7 7 7" stroke={colors.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
        </TouchableOpacity>
        <View style={[styles.logo, { left: px(76), top: px(61) }]}><BrandLogo scale={scale} /></View>
        <UserAvatar style={{ position: 'absolute', right: px(18), top: px(55), width: px(38), height: px(40), borderRadius: px(19) }} />

        <Text style={[styles.title, { left: px(20), top: px(140), fontSize: px(24) }]}>Cambiar contraseña</Text>
        <Text style={[styles.caption, { left: px(20), top: px(178), fontSize: px(14) }]}>Protege tu cuenta actualizando tu contraseña.</Text>

        <View style={[styles.card, { left: px(14), top: px(210), width: px(362), height: px(435), borderRadius: px(20) }]}>
          {field('Contraseña actual', current, setCurrent, 22)}
          {field('Nueva contraseña', next, setNext, 124)}
          {field('Confirmar nueva contraseña', confirm, setConfirm, 226)}
          <View style={{ position: 'absolute', left: px(16), top: px(360), flexDirection: 'row', alignItems: 'flex-start', gap: px(8) }}>
            <Svg width={px(18)} height={px(18)} viewBox="0 0 24 24" fill="none">
              <Path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z" stroke={colors.inkMuted} strokeWidth={1.7} />
              <Path d="M12 11v5" stroke={colors.inkMuted} strokeWidth={1.8} strokeLinecap="round" />
            </Svg>
            <Text style={[styles.caption, { position: 'relative', width: px(290), fontSize: px(12), lineHeight: px(17) }]}>La contraseña actual es necesaria para verificar el cambio.</Text>
          </View>
        </View>

        <View style={[styles.tip, { left: px(14), top: px(665), width: px(362), height: px(75), borderRadius: px(16), flexDirection: 'row', alignItems: 'center', gap: px(12), paddingHorizontal: px(16) }]}>
          <Svg width={px(24)} height={px(24)} viewBox="0 0 24 24" fill="none"><Path d="M12 2.5 4.5 6v6c0 4.5 3 7.5 7.5 9.5 4.5-2 7.5-5 7.5-9.5V6L12 2.5Z" stroke={colors.greenDeep} strokeWidth={1.7} strokeLinejoin="round" /><Path d="m8.5 12 2.3 2.3 4.7-4.8" stroke={colors.greenDeep} strokeWidth={1.7} strokeLinecap="round" /></Svg>
          <View>
            <Text style={[styles.tipTitle, { fontSize: px(14) }]}>Mantén tu cuenta segura</Text>
            <Text style={[styles.captionInline, { fontSize: px(12), marginTop: px(3) }]}>Usa una contraseña nueva que no compartas con otras personas.</Text>
          </View>
        </View>

        <TouchableOpacity accessibilityRole="button" disabled={busy} accessibilityState={{ disabled: busy }} onPress={save} style={[styles.button, { left: px(20), top: px(760), width: px(350), height: px(52), borderRadius: px(26) }]}>
          <Text style={[styles.buttonText, { fontSize: px(16) }]}>{busy ? 'Actualizando…' : 'Actualizar contraseña'}</Text>
        </TouchableOpacity>
        <TouchableOpacity accessibilityRole="button" onPress={() => navigation.goBack()} style={[styles.cancel, { top: px(830), left: px(20), right: px(20) }]}>
          <Text style={[styles.caption, { fontSize: px(14) }]}>Cancelar</Text>
        </TouchableOpacity>
        {!!message && <Text accessibilityRole="alert" style={{ position: 'absolute', top: px(870), left: px(20), right: px(20), textAlign: 'center', color: colors.greenDeep, fontFamily: fontFamily.regular, fontSize: px(11) }}>{message}</Text>}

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
  label: { position: 'absolute', color: colors.ink, fontFamily: fontFamily.bold },
  input: { position: 'absolute', backgroundColor: colors.background, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, gap: 10 },
  inputText: { color: colors.ink, fontFamily: fontFamily.regular, flex: 1 },
  tip: { position: 'absolute', backgroundColor: '#EBF8F2' },
  tipTitle: { color: colors.greenDeep, fontFamily: fontFamily.bold },
  button: { position: 'absolute', backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: colors.surface, fontFamily: fontFamily.semibold },
  cancel: { position: 'absolute', alignItems: 'center' },
});
