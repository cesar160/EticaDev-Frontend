import { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { getProfile, logout, type UserProfile } from '../../api/account';
import { readHome, readProgress, type HomeSummary, type ProgressOverview } from '../../api/content';
import { readBadges } from '../../api/gamification';
import { apiConfigured, errorMessage } from '../../api/httpClient';
import TabDataState from '../../components/common/TabDataState';
import MobileHeader from '../../components/layout/MobileHeader';
import TabScreenLayout from '../../components/layout/TabScreenLayout';
import TapiMascot from '../../components/mascot/TapiMascot';
import UserAvatar from '../../components/common/UserAvatar';
import { colors, fontFamily } from '../../theme';
import type { RootScreenProps } from '../../navigation/types';
import { form, FormAction } from './ProfileForm';

export default function ProfileScreen({ navigation }: RootScreenProps<'Profile'>) {
  const [profile, setProfile] = useState<UserProfile>();
  const [home, setHome] = useState<HomeSummary>();
  const [progress, setProgress] = useState<ProgressOverview>();
  const [badges, setBadges] = useState<Array<{ id: string; name: string }>>();
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    if (!apiConfigured) { setError('No hay conexión con la API.'); return; }
    let active = true;
    setError('');
    setProfile(undefined);
    setHome(undefined);
    setProgress(undefined);
    setBadges(undefined);
    Promise.all([getProfile(), readHome(), readProgress(), readBadges()])
      .then(([user, summary, overview, list]) => {
        if (!active) return;
        setProfile(user);
        setHome(summary);
        setProgress(overview);
        setBadges(list.items.filter(b => b.earned).slice(0, 3).map(b => ({ id: b.id, name: b.name })));
      })
      .catch(cause => { if (active) setError(errorMessage(cause)); });
    return () => { active = false; };
  }, [attempt]);

  async function signOut() {
    setSigningOut(true);
    try { await logout(); } catch { /* La sesión local ya se borró. */ }
    navigation.reset({ index: 0, routes: [{ name: 'Welcome' }] });
  }

  if (!profile || !home || !progress || !badges) {
    return <TabDataState active="Perfil" title="Mi perfil" error={error} onRetry={() => setAttempt(n => n + 1)} />;
  }

  const energy = home.energy;
  const minutes = energy.nextRechargeAt
    ? Math.max(0, Math.ceil((new Date(energy.nextRechargeAt).getTime() - Date.now()) / 60000)) : null;
  const recharge = minutes === null ? 'Sin recarga pendiente'
    : minutes >= 60 ? `+1 en ${Math.floor(minutes / 60)} h ${minutes % 60} min` : `+1 en ${minutes} min`;
  const accountRows = [
    { label: 'Editar nombre', open: () => navigation.navigate('EditName') },
    { label: 'Cambiar contraseña', open: () => navigation.navigate('ChangePassword') },
  ];
  const legalRows = [
    { label: 'Términos y condiciones', open: () => navigation.navigate('Legal', { type: 'TERMS' }) },
    { label: 'Aviso de privacidad', open: () => navigation.navigate('Legal', { type: 'PRIVACY_NOTICE' }) },
    { label: 'Eliminar cuenta', open: () => navigation.navigate('DeleteAccount'), destructive: true },
  ];

  return (
    <TabScreenLayout active="Perfil">
      <View style={form.page}>
        <MobileHeader onBack={() => navigation.goBack()} />
        <Text accessibilityRole="header" style={form.title}>Mi perfil</Text>
        <View style={[form.card, form.row]}>
          <UserAvatar style={styles.avatar} />
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={form.label}>{profile.name}</Text>
            <Text style={form.text}>{profile.email}</Text>
          </View>
        </View>
        <Text style={styles.section}>Mi progreso</Text>
        <View style={[form.card, styles.stats]}>
          {[[String(home.xp.totalXp), 'Puntos'], [String(home.xp.earnedBadgeCount), 'Insignias'],
            [`${progress.completedLessons}/${progress.totalLessons}`, 'Lecciones completadas']].map(([value, label]) =>
            <View key={label} style={styles.stat}><Text style={styles.value}>{value}</Text><Text style={styles.small}>{label}</Text></View>)}
        </View>
        <View style={[form.card, form.row]}>
          <View style={{ flex: 1, gap: 8 }}>
            <Text style={form.label}>Energía · {energy.current} de {energy.maximum}</Text>
            <View style={styles.bars}>
              {Array.from({ length: energy.maximum }, (_, i) =>
                <View key={i} style={[styles.bar, i >= energy.current && { backgroundColor: colors.border }]} />)}
            </View>
            <Text style={form.text}>{recharge}</Text>
          </View>
          <TapiMascot mood="saludando" size={76} label="Tapi en el perfil" />
        </View>
        <View style={[form.row, { justifyContent: 'space-between' }]}>
          <Text style={styles.section}>Mis insignias</Text>
          <TouchableOpacity accessibilityRole="button" onPress={() => navigation.navigate('Badges')} style={styles.link}>
            <Text style={form.label}>Ver todas ›</Text>
          </TouchableOpacity>
        </View>
        <View style={[form.card, styles.stats]}>
          {badges.length ? badges.map(badge =>
            <View style={styles.stat} key={badge.id}><View style={styles.tile}><Star size={22} /></View>
              <Text style={styles.small}>{badge.name}</Text></View>)
            : <Text style={form.text}>Aún no tienes insignias.</Text>}
        </View>
        <Menu title="Mi cuenta" rows={accountRows} />
        <Menu title="Legal y cuenta" rows={legalRows} />
        <FormAction label={signingOut ? 'Cerrando sesión…' : 'Cerrar sesión'} disabled={signingOut} onPress={signOut} />
      </View>
    </TabScreenLayout>
  );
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
  return <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="m12 2.8 2.7 5.8 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 2.9 1.2-6.2L3 9.4l6.3-.8L12 2.8Z"
      stroke={colors.ink} strokeWidth={1.7} strokeLinejoin="round" />
  </Svg>;
}

const styles = StyleSheet.create({
  avatar: { width: 54, height: 54, borderRadius: 27 },
  section: { fontSize: 18, color: colors.ink, fontFamily: fontFamily.bold },
  value: { fontSize: 22, color: colors.ink, fontFamily: fontFamily.extrabold },
  stats: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  stat: { flex: 1, alignItems: 'center', gap: 5 },
  small: { textAlign: 'center', fontSize: 13, color: colors.inkMuted, fontFamily: fontFamily.regular },
  bars: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  bar: { width: 25, height: 8, borderRadius: 4, backgroundColor: colors.green },
  tile: { width: '100%', height: 48, borderRadius: 12, backgroundColor: colors.mintWash, justifyContent: 'center', alignItems: 'center' },
  link: { minHeight: 48, justifyContent: 'center' },
  menu: { backgroundColor: colors.surface, paddingHorizontal: 16, borderRadius: 20 },
  menuRow: { minHeight: 52, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 10 },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
});
