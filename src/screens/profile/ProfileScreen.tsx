import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { getProfile, logout, type UserProfile } from '../../api/account';
import { readHome, readProgress, type HomeSummary, type ProgressOverview } from '../../api/content';
import { readBadges } from '../../api/gamification';
import { apiConfigured, errorMessage } from '../../api/httpClient';
import TabDataState from '../../components/common/TabDataState';
import BrandLogo from '../../components/common/BrandLogo';
import TabScreenLayout from '../../components/layout/TabScreenLayout';
import TapiMascot from '../../components/mascot/TapiMascot';
import UserAvatar from '../../components/common/UserAvatar';
import { colors, fontFamily } from '../../theme';
import type { RootScreenProps } from '../../navigation/types';
import { form, FormAction } from './ProfileForm';

export default function ProfileScreen({ navigation }: RootScreenProps<'Profile'>) {
  const { width, fontScale } = useWindowDimensions();
  const compact = width < 370 || fontScale > 1.15;
  const [profile, setProfile] = useState<UserProfile>();
  const [home, setHome] = useState<HomeSummary>();
  const [progress, setProgress] = useState<ProgressOverview>();
  const [badges, setBadges] = useState<Array<{ id: string; name: string }>>();
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [signingOut, setSigningOut] = useState(false);

  useFocusEffect(useCallback(() => {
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
  }, [attempt]));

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
      <View style={styles.page}>
        <View style={styles.header}>
          <TouchableOpacity accessibilityRole="button" accessibilityLabel="Volver" onPress={() => navigation.goBack()} style={styles.back}>
            <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
              <Path d="m14.5 5-7 7 7 7" stroke={colors.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
            </Svg>
          </TouchableOpacity>
          <BrandLogo scale={0.9} />
          <UserAvatar name={profile.name} style={styles.headerAvatar} />
        </View>
        <Text accessibilityRole="header" style={styles.greeting}>Hola!</Text>
        <View style={styles.profileCard}>
          <UserAvatar name={profile.name} style={styles.avatar} fontSize={22} />
          <View style={styles.identity}>
            <Text style={styles.identityTitle}>Mi perfil</Text>
            <Text style={styles.identityText}>{profile.name}</Text>
            <Text style={styles.identityText}>{profile.email}</Text>
          </View>
        </View>

        <Text style={styles.section}>Mi progreso</Text>
        <View style={[styles.progressCard, compact && styles.progressCardCompact]}>
          <View style={styles.metric}>
            <View style={styles.metricIcon}><Star size={22} /></View>
            <View style={styles.metricCopy}><Text style={styles.metricValue}>{home.xp.totalXp}</Text><Text style={styles.metricLabel}>Puntos</Text></View>
          </View>
          <View style={styles.metric}>
            <View style={styles.metricIcon}><BadgeIcon /></View>
            <View style={styles.metricCopy}><Text style={styles.metricValue}>{home.xp.earnedBadgeCount}</Text><Text style={styles.metricLabel}>Insignias</Text></View>
          </View>
          <View style={[styles.advance, compact && styles.advanceCompact]}>
            <Text style={styles.advanceLabel}>Mi avance ›</Text>
            <View style={styles.advanceRow}>
              <View style={styles.ring}><Text style={styles.ringText}>{progress.completedLessons}/{progress.totalLessons}</Text></View>
              <Text style={styles.advanceText}>Lecciones{'\n'}completadas</Text>
            </View>
          </View>
        </View>
        <View style={[styles.energyCard, compact && styles.energyCardCompact]}>
          <View style={styles.energyInfo}>
            <Text style={styles.cardTitle}>Energía</Text>
            <View style={styles.energyRow}>
              <Svg width={27} height={30} viewBox="0 0 24 24" fill="none">
                <Path d="M13 2 5 14h6l-1 8 8-12h-6l1-8Z" fill={colors.green} />
              </Svg>
              {Array.from({ length: energy.maximum }, (_, i) =>
                <View key={i} style={[styles.energyBar, i >= energy.current && styles.energyEmpty]} />)}
            </View>
            <Text style={styles.recharge}>{recharge}</Text>
          </View>
          <View style={[styles.energyMascot, compact && styles.energyMascotCompact]}>
            <TapiMascot mood="saludando" size={78} label="Tapi en el perfil" style={styles.tapiInEnergy} />
            <View style={styles.energyBubble}><Text style={styles.energyBubbleText}>Te quedan{'\n'}{energy.current} energías</Text></View>
          </View>
        </View>

        <View style={styles.badgesCard}>
          <View style={styles.badgesHeader}>
            <Text style={styles.cardTitle}>Mis insignias</Text>
            <TouchableOpacity accessibilityRole="button" onPress={() => navigation.navigate('Badges')} style={styles.link}>
              <Text style={styles.linkText}>Ver todas  ›</Text>
            </TouchableOpacity>
          </View>
          {badges.length ? <View style={styles.badgeList}>
            {badges.map(badge => <View style={styles.badgeTile} key={badge.id}>
              <View style={styles.badgeSymbol}><Star size={22} /></View>
              <Text style={styles.badgeName}>{badge.name}</Text>
            </View>)}
          </View> : <Text style={styles.emptyText}>Aún no tienes insignias.</Text>}
        </View>

        <Menu title="Mi cuenta" rows={accountRows} icon />
        <Menu title="Legal y cuenta" rows={legalRows} />
        <FormAction label={signingOut ? 'Cerrando sesión…' : 'Cerrar sesión'} disabled={signingOut} onPress={signOut} />
      </View>
    </TabScreenLayout>
  );
}

function Menu({ title, rows, icon = false }: { title: string; rows: { label: string; open: () => void; destructive?: boolean }[]; icon?: boolean }) {
  return <View style={styles.menuGroup}>
    <View style={styles.menu}>
      <Text style={styles.cardTitle}>{title}</Text>
      {rows.map((row, i) => <TouchableOpacity key={row.label} accessibilityRole="button" onPress={row.open}
        style={[styles.menuRow, i > 0 && styles.divider]}>
        {icon && <View style={styles.menuIcon}><Svg width={19} height={19} viewBox="0 0 24 24" fill="none">
          {i === 0
            ? <Path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 21a7.5 7.5 0 0 1 15 0" stroke={colors.greenDeep} strokeWidth={1.7} />
            : <Path d="M7 10V7.5a5 5 0 0 1 10 0V10M5 10h14v11H5V10Z" stroke={colors.greenDeep} strokeWidth={1.7} />}
        </Svg></View>}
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

function BadgeIcon() {
  return <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
    <Path d="M12 2.5 19 5v7c0 4-3 7-7 9-4-2-7-5-7-9V5l7-2.5Z" stroke={colors.ink} strokeWidth={1.7} />
    <Path d="m9 11 2 2 4-4" stroke={colors.ink} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>;
}

const styles = StyleSheet.create({
  page: { width: '100%', maxWidth: 490, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 28, gap: 12 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 14 },
  back: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  headerAvatar: { width: 38, height: 38, borderRadius: 19, marginLeft: 'auto' },
  greeting: { color: colors.ink, fontFamily: fontFamily.extrabold, fontSize: 23, marginBottom: 8 },
  profileCard: { backgroundColor: colors.surface, borderRadius: 20, padding: 17, flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 108 },
  avatar: { width: 64, height: 64, borderRadius: 32 },
  identity: { flex: 1, gap: 3 },
  identityTitle: { color: colors.ink, fontFamily: fontFamily.bold, fontSize: 17 },
  identityText: { color: colors.inkMuted, fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20, flexWrap: 'wrap' },
  section: { color: colors.ink, fontFamily: fontFamily.bold, fontSize: 17, marginTop: 2 },
  cardTitle: { color: colors.ink, fontFamily: fontFamily.bold, fontSize: 16 },
  progressCard: { backgroundColor: colors.surface, borderRadius: 20, padding: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  progressCardCompact: { flexWrap: 'wrap', justifyContent: 'flex-start', columnGap: 22, rowGap: 16 },
  metric: { flexDirection: 'row', alignItems: 'center', flexShrink: 1, gap: 5 },
  metricIcon: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' },
  metricCopy: { minWidth: 38 },
  metricValue: { color: colors.ink, fontFamily: fontFamily.extrabold, fontSize: 17 },
  metricLabel: { color: colors.inkMuted, fontFamily: fontFamily.regular, fontSize: 12 },
  advance: { alignItems: 'center', flexShrink: 1, gap: 6 },
  advanceCompact: { width: '100%', alignItems: 'flex-start' },
  advanceLabel: { color: colors.inkMuted, fontFamily: fontFamily.regular, fontSize: 12 },
  advanceRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  ring: { width: 43, height: 43, borderRadius: 22, borderWidth: 4, borderColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  ringText: { color: colors.ink, fontFamily: fontFamily.bold, fontSize: 12 },
  advanceText: { color: colors.inkMuted, fontFamily: fontFamily.regular, fontSize: 12, lineHeight: 17 },
  energyCard: { backgroundColor: colors.surface, borderRadius: 20, padding: 15, flexDirection: 'row', alignItems: 'center', minHeight: 98 },
  energyCardCompact: { flexWrap: 'wrap' },
  energyInfo: { flex: 1, gap: 8 },
  energyRow: { flexDirection: 'row', alignItems: 'center', gap: 9, flexWrap: 'wrap' },
  energyBar: { width: 16, height: 20, borderRadius: 8, backgroundColor: colors.green, transform: [{ rotate: '28deg' }] },
  energyEmpty: { backgroundColor: colors.border },
  recharge: { color: colors.inkMuted, fontFamily: fontFamily.regular, fontSize: 12 },
  energyMascot: { flexDirection: 'row', alignItems: 'center', marginLeft: 2 },
  energyMascotCompact: { width: '100%', justifyContent: 'center' },
  tapiInEnergy: { transform: [{ translateY: 8 }] },
  energyBubble: { backgroundColor: colors.mintWash, borderRadius: 12, padding: 8, maxWidth: 112 },
  energyBubbleText: { color: colors.greenDeep, fontFamily: fontFamily.semibold, fontSize: 12, lineHeight: 16 },
  badgesCard: { backgroundColor: colors.surface, borderRadius: 20, padding: 16, gap: 12 },
  badgesHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  link: { minHeight: 48, justifyContent: 'center' },
  linkText: { color: colors.greenDeep, fontFamily: fontFamily.semibold, fontSize: 12 },
  badgeList: { flexDirection: 'row', gap: 8 },
  badgeTile: { flex: 1, minWidth: 0, minHeight: 102, backgroundColor: colors.background, borderRadius: 14, alignItems: 'center', justifyContent: 'center', padding: 6, gap: 8 },
  badgeSymbol: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.mintWash, alignItems: 'center', justifyContent: 'center' },
  badgeName: { color: colors.ink, fontFamily: fontFamily.regular, fontSize: 12, textAlign: 'center' },
  emptyText: { color: colors.inkMuted, fontFamily: fontFamily.regular, fontSize: 13, paddingVertical: 14 },
  menuGroup: { marginTop: 2 },
  menu: { backgroundColor: colors.surface, padding: 16, borderRadius: 20 },
  menuRow: { minHeight: 52, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 10 },
  menuIcon: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.mintWash, justifyContent: 'center', alignItems: 'center' },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
});
