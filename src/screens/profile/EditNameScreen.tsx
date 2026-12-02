import { useEffect, useState } from 'react';
import { Alert, Image, StyleSheet, Text, TextInput, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { getProfile, updateName } from '../../api/account';
import { apiConfigured, errorMessage } from '../../api/httpClient';
import BrandLogo from '../../components/common/BrandLogo';
import TabScreenLayout from '../../components/layout/TabScreenLayout';
import TapiMascot from '../../components/mascot/TapiMascot';
import { colors, fontFamily, frame } from '../../theme';
import type { RootScreenProps } from '../../navigation/types';
import UserAvatar from '../../components/common/UserAvatar';

/** Editar nombre del frame `Perfil · Editar nombre.png` (390x856). */
export default function EditNameScreen({ navigation }: RootScreenProps<'EditName'>) {
  const { width } = useWindowDimensions();
  const scale = Math.min(width, 490) / frame.referenceWidth;
  const px = (n: number) => n * scale;
  const [name, setName] = useState('Cesar');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!apiConfigured) return;
    let active = true;
    getProfile().then(user => { if (active) setName(user.name); })
      .catch(cause => { if (active) setMessage(errorMessage(cause)); });
    return () => { active = false; };
  }, []);

  async function save() {
    const next = name.trim();
    if (next.length < 2 || next.length > 120) {
      setMessage('Usa un nombre de 2 a 120 caracteres.');
      return;
    }
    if (!apiConfigured) {
      setMessage('Demo: configura EXPO_PUBLIC_API_URL para guardar el nombre.');
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      const user = await updateName(next);
      setName(user.name);
      Alert.alert('Nombre actualizado', 'Tu nombre ya aparece actualizado en el perfil.');
    } catch (cause) {
      setMessage(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <TabScreenLayout active="Perfil">
      <View style={[styles.canvas, { width: px(390), height: px(808) }]}>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Volver" onPress={() => navigation.goBack()} style={[styles.back, { left: px(18), top: px(54), width: px(38), height: px(38), borderRadius: px(19) }]}>
          <Svg width={px(20)} height={px(20)} viewBox="0 0 24 24" fill="none"><Path d="m14.5 5-7 7 7 7" stroke={colors.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
        </TouchableOpacity>
        <View style={[styles.logo, { left: px(76), top: px(61) }]}><BrandLogo scale={scale} /></View>
        <UserAvatar style={{ position: 'absolute', right: px(18), top: px(55), width: px(38), height: px(40), borderRadius: px(19) }} />

        <Text style={[styles.title, { left: px(20), top: px(140), fontSize: px(24) }]}>Editar nombre</Text>
        <Text style={[styles.caption, { left: px(20), top: px(178), fontSize: px(14) }]}>Actualiza cómo aparece tu nombre en ÉticaDev.</Text>

        <View style={[styles.card, { left: px(14), top: px(218), width: px(362), height: px(165), borderRadius: px(20) }]}>
          <Text style={[styles.label, { left: px(16), top: px(22), fontSize: px(14) }]}>Nombre completo</Text>
          <View style={[styles.input, { left: px(16), top: px(56), width: px(330), height: px(44), borderRadius: px(22) }]}>
            <Svg width={px(18)} height={px(18)} viewBox="0 0 24 24" fill="none">
              <Path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 21a7.5 7.5 0 0 1 15 0" stroke={colors.inkMuted} strokeWidth={1.7} strokeLinecap="round" />
            </Svg>
            <TextInput value={name} onChangeText={setName} accessibilityLabel="Nombre completo" style={[styles.inputText, { fontSize: px(14), marginLeft: px(10) }]} />
          </View>
          <Text style={[styles.caption, { left: px(16), top: px(118), fontSize: px(12) }]}>Este nombre se mostrará en tu perfil y en la app.</Text>
        </View>

        <View style={[styles.card, { left: px(14), top: px(400), width: px(362), height: px(110), borderRadius: px(20) }]}>
          <View style={{ position: 'absolute', left: px(16), top: px(24), width: px(28), height: px(28), borderRadius: px(14), backgroundColor: '#EBF8F2', alignItems: 'center', justifyContent: 'center' }}>
            <Svg width={px(16)} height={px(16)} viewBox="0 0 24 24" fill="none"><Path d="M12 2.5 4.5 6v6c0 4.5 3 7.5 7.5 9.5 4.5-2 7.5-5 7.5-9.5V6L12 2.5Z" stroke={colors.greenDeep} strokeWidth={1.7} strokeLinejoin="round" /></Svg>
          </View>
          <Text style={[styles.label, { left: px(54), top: px(22), fontSize: px(14) }]}>Tus datos de cuenta</Text>
          <Text style={[styles.caption, { left: px(54), top: px(48), width: px(290), fontSize: px(12), lineHeight: px(17) }]}>El correo electrónico y la edad no se pueden editar en esta versión.</Text>
        </View>

        <View style={[styles.tip, { left: px(14), top: px(530), width: px(362), height: px(90), borderRadius: px(16) }]}>
          <Text style={[styles.tipTitle, { left: px(18), top: px(16), fontSize: px(15) }]}>Tu nombre, tu espacio</Text>
          <Text style={[styles.caption, { left: px(18), top: px(44), width: px(200), fontSize: px(12), lineHeight: px(17) }]}>Personaliza cómo te mostramos en ÉticaDev.</Text>
          <TapiMascot mood="saludando" size={px(90)} style={{ position: 'absolute', right: px(6), top: px(0) }} label="Tapi en el perfil" />
        </View>

        <TouchableOpacity accessibilityRole="button" disabled={busy} accessibilityState={{ disabled: busy }} onPress={save} style={[styles.button, { left: px(20), top: px(675), width: px(350), height: px(52), borderRadius: px(26) }]}>
          <Text style={[styles.buttonText, { fontSize: px(16) }]}>{busy ? 'Guardando…' : 'Guardar cambios'}</Text>
        </TouchableOpacity>
        <TouchableOpacity accessibilityRole="button" onPress={() => navigation.goBack()} style={[styles.cancel, { top: px(745), left: px(20), right: px(20) }]}>
          <Text style={[styles.caption, { fontSize: px(14) }]}>Cancelar</Text>
        </TouchableOpacity>
        {!!message && <Text accessibilityRole="alert" style={{ position: 'absolute', top: px(785), left: px(20), right: px(20), textAlign: 'center', color: colors.greenDeep, fontFamily: fontFamily.regular, fontSize: px(11) }}>{message}</Text>}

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
  card: { position: 'absolute', backgroundColor: colors.surface },
  label: { position: 'absolute', color: colors.ink, fontFamily: fontFamily.bold },
  input: { position: 'absolute', backgroundColor: colors.background, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14 },
  inputText: { color: colors.ink, fontFamily: fontFamily.regular, flex: 1 },
  tip: { position: 'absolute', backgroundColor: '#EBF8F2', overflow: 'hidden' },
  tipTitle: { position: 'absolute', color: colors.greenDeep, fontFamily: fontFamily.bold },
  button: { position: 'absolute', backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: colors.surface, fontFamily: fontFamily.semibold },
  cancel: { position: 'absolute', alignItems: 'center' },
});
