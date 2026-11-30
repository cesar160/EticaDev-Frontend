import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import MobileHeader from '../../components/layout/MobileHeader';
import { form } from './ProfileForm';
import TabScreenLayout from '../../components/layout/TabScreenLayout';
import TapiMascot from '../../components/mascot/TapiMascot';
import { colors, fontFamily } from '../../theme';
import type { RootScreenProps } from '../../navigation/types';

/** Perfil del frame `Perfil.png` (390x950). */
export default function ProfileScreen({ navigation }: RootScreenProps<'Profile'>) {
  const accountRows = [
    { label: 'Editar nombre', open: () => navigation.navigate('EditName') },
    { label: 'Cambiar contraseña', open: () => navigation.navigate('ChangePassword') },
  ];
  const legalRows = [
    { label: 'Términos y condiciones', open: () => navigation.navigate('Legal', { type: 'TERMS' }) },
    { label: 'Aviso de privacidad', open: () => navigation.navigate('Legal', { type: 'PRIVACY_NOTICE' }) },
    { label: 'Eliminar cuenta', open: () => navigation.navigate('DeleteAccount'), destructive: true },
  ];

  return <TabScreenLayout active="Perfil"><View style={form.page}>
    <MobileHeader onBack={() => navigation.goBack()} />
    <Text accessibilityRole="header" style={form.title}>Mi perfil</Text>
    <View style={[form.card, form.row]}>
      <Image source={require('../../../assets/avatar.png')} style={{ width: 54, height: 54, borderRadius: 27 }} />
      <View style={{ flex: 1, gap: 4 }}><Text style={form.label}>Cesar Yair Toledo Villarreal</Text><Text style={form.text}>ctoledovillarreal@gmail.com</Text></View>
    </View>
    <Text style={styles.section}>Mi progreso</Text>
    <View style={[form.card, styles.stats]}>
      {[['600', 'Puntos'], ['3', 'Insignias'], ['4/16', 'Lecciones completadas']].map(([value, label]) =>
        <View key={label} style={styles.stat}><Text style={styles.value}>{value}</Text><Text style={styles.small}>{label}</Text></View>)}
    </View>
    <View style={[form.card, form.row]}>
      <View style={{ flex: 1, gap: 8 }}><Text style={form.label}>Energía · 3 de 4</Text>
        <View style={styles.bars}>{[0, 1, 2, 3].map(i => <View key={i} style={[styles.bar, i === 3 && { backgroundColor: colors.border }]} />)}</View>
        <Text style={form.text}>+1 en 2 h 15 min</Text>
      </View>
      <TapiMascot mood="saludando" size={76} label="Tapi en el perfil" />
    </View>
    <View style={[form.row, { justifyContent: 'space-between' }]}>
      <Text style={styles.section}>Mis insignias</Text>
      <TouchableOpacity accessibilityRole="button" onPress={() => navigation.navigate('Badges')} style={styles.link}><Text style={form.label}>Ver todas ›</Text></TouchableOpacity>
    </View>
    <View style={[form.card, styles.stats]}>
      {['Primer paso', 'Raíces éticas', 'Respuesta impecable'].map(label =>
        <View style={styles.stat} key={label}><View style={styles.tile}><Star size={22} /></View><Text style={styles.small}>{label}</Text></View>)}
    </View>
    <Menu title="Mi cuenta" rows={accountRows} />
    <Menu title="Legal y cuenta" rows={legalRows} />
  </View></TabScreenLayout>;
}

function Menu({ title, rows }: { title: string; rows: { label: string; open: () => void; destructive?: boolean }[] }) {
  return <View style={{ gap: 10 }}>
    <Text style={styles.section}>{title}</Text>
    <View style={styles.menu}>
      {rows.map((row, i) => <TouchableOpacity key={row.label} accessibilityRole="button" onPress={row.open}
        style={[styles.menuRow, i > 0 && styles.divider]}>
        <Text style={[form.label, { flex: 1 }, row.destructive && { color: '#A32E23' }]}>{row.label}</Text>
        <Text style={form.text}>›</Text>
      </TouchableOpacity>)}
    </View>
  </View>;
}

function Star({ size }: { size: number }) {
  return <Svg width={size} height={size} viewBox="0 0 24 24" fill="none"><Path d="m12 2.8 2.7 5.8 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 2.9 1.2-6.2L3 9.4l6.3-.8L12 2.8Z" stroke={colors.ink} strokeWidth={1.7} strokeLinejoin="round" /></Svg>;
}
const styles = StyleSheet.create({
  section: { fontSize: 18, color: colors.ink, fontFamily: fontFamily.bold },
  value: { fontSize: 22, color: colors.ink, fontFamily: fontFamily.extrabold },
  stats: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  stat: { flex: 1, alignItems: 'center', gap: 5 },
  small: { textAlign: 'center', fontSize: 13, color: colors.inkMuted, fontFamily: fontFamily.regular },
  bars: { flexDirection: 'row', gap: 6 },
  bar: { flex: 1, maxWidth: 34, height: 8, borderRadius: 4, backgroundColor: colors.green },
  tile: { width: '100%', height: 48, borderRadius: 12, backgroundColor: '#EBF8F2', justifyContent: 'center', alignItems: 'center' },
  link: { minHeight: 44, justifyContent: 'center' },
  menu: { backgroundColor: colors.surface, paddingHorizontal: 16, borderRadius: 20 },
  menuRow: { minHeight: 52, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 10 },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
});
