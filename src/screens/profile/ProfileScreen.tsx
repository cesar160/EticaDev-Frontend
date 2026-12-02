import { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { getProfile, logout, type UserProfile } from '../../api/account';
import { readHome, readProgress, type HomeSummary, type ProgressOverview } from '../../api/content';
import { readBadges } from '../../api/gamification';
import { apiConfigured, errorMessage } from '../../api/httpClient';
import BrandLogo from '../../components/common/BrandLogo';
import TabScreenLayout from '../../components/layout/TabScreenLayout';
import TapiMascot from '../../components/mascot/TapiMascot';
import { colors, fontFamily, frame } from '../../theme';
import type { RootScreenProps } from '../../navigation/types';
import UserAvatar from '../../components/common/UserAvatar';

const DEMO_BADGES = [
  { name: 'Primer paso', desc: 'Completa tu primera lección.' },
  { name: 'Raíces éticas', desc: 'Aprueba el desafío del nivel 1.' },
  { name: 'Respuesta impecable', desc: 'Logra 5/5 en el primer intento de una actividad.' },
];

/** Perfil del frame `Perfil.png` (390x950), alimentado por /users/me, /home, /progress y /badges. */
export default function ProfileScreen({ navigation }: RootScreenProps<'Profile'>) {
  const [profile, setProfile] = useState<UserProfile>();
  const [home, setHome] = useState<HomeSummary>();
  const [progress, setProgress] = useState<ProgressOverview>();
  const [earnedBadges, setEarnedBadges] = useState<Array<{ name: string; desc: string }>>();
  const [demo, setDemo] = useState(!apiConfigured);
  const [error, setError] = useState('');
  const [signingOut, setSigningOut] = useState(false);

  async function signOut() {
    setSigningOut(true);
    try {
      await logout();
    } catch {
      // logout() ya borra la sesión local aunque falle la red.
    }
    navigation.reset({ index: 0, routes: [{ name: 'Welcome' }] });
  }

  useEffect(() => {
    if (!apiConfigured) return;
    let active = true;
    Promise.all([getProfile(), readHome(), readProgress(), readBadges()])
      .then(([user, summary, overview, badges]) => {
        if (!active) return;
        setProfile(user);
        setHome(summary);
        setProgress(overview);
        setEarnedBadges(badges.items.filter(b => b.earned).slice(0, 3).map(b => ({ name: b.name, desc: b.description })));
        setDemo(false);
      })
      .catch(cause => { if (active) { setDemo(true); setError(errorMessage(cause)); } });
    return () => { active = false; };
  }, []);

  const energy = home?.energy;
  const minutesToRecharge = energy?.nextRechargeAt
    ? Math.max(0, Math.ceil((new Date(energy.nextRechargeAt).getTime() - Date.now()) / 60000))
    : null;
  const rechargeLabel = minutesToRecharge === null
    ? 'Sin recarga pendiente'
    : minutesToRecharge >= 60
      ? `+1 en ${Math.floor(minutesToRecharge / 60)} h ${minutesToRecharge % 60} min`
      : `+1 en ${minutesToRecharge} min`;
  const badgeLabels = earnedBadges ?? DEMO_BADGES;
  const { width } = useWindowDimensions();
  const scale = Math.min(width, 490) / frame.referenceWidth;
  const px = (n: number) => n * scale;

  return (
    <TabScreenLayout active="Perfil">
      <View style={[styles.canvas, { width: px(390), height: px(1086) }]}>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Volver" onPress={() => navigation.goBack()} style={[styles.back, { left: px(18), top: px(14), width: px(38), height: px(38), borderRadius: px(19) }]}>
          <Svg width={px(20)} height={px(20)} viewBox="0 0 24 24" fill="none"><Path d="m14.5 5-7 7 7 7" stroke={colors.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
        </TouchableOpacity>
        <View style={[styles.logo, { left: px(76), top: px(14) }]}><BrandLogo scale={scale} /></View>
        <UserAvatar style={{ position: 'absolute', right: px(18), top: px(14), width: px(38), height: px(40), borderRadius: px(19) }} />

        <Text style={[styles.title, { left: px(20), top: px(64), fontSize: px(22) }]}>Hola!</Text>
        {demo && (
          <Text style={[styles.caption, { position: 'absolute', left: px(20), right: px(20), top: px(40), fontSize: px(11), color: colors.greenDeep }]}>
            {apiConfigured ? `Datos de muestra${error ? ` · ${error}` : ''}` : 'Datos de muestra · sin API configurada'}
          </Text>
        )}

        <View style={[styles.card, { left: px(14), top: px(106), width: px(362), height: px(120), borderRadius: px(20) }]}>
          <UserAvatar fontSize={22} style={{ position: 'absolute', left: px(16), top: px(28), width: px(64), height: px(64), borderRadius: px(32) }} />
          <View style={{ marginLeft: px(94), marginTop: px(30) }}>
            <Text style={[styles.sectionTitle, { fontSize: px(17) }]}>Mi perfil</Text>
            <Text style={[styles.caption, { fontSize: px(14), marginTop: px(5) }]}>{profile?.name ?? 'Cesar Yair Toledo Villarreal'}</Text>
            <Text style={[styles.caption, { fontSize: px(13) }]}>{profile?.email ?? 'ctoledovillarreal@gmail.com'}</Text>
          </View>
        </View>

        <Text style={[styles.sectionTitle, { position: 'absolute', left: px(20), top: px(244), fontSize: px(17) }]}>Mi progreso</Text>
        <View style={[styles.card, { left: px(14), top: px(274), width: px(362), height: px(80), borderRadius: px(20) }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginLeft: px(16), marginTop: px(16) }}>
            <View style={[styles.iconCircle, { width: px(36), height: px(36), borderRadius: px(18) }]}><Star size={px(20)} /></View>
            <View style={{ marginLeft: px(8) }}>
              <Text style={[styles.big, { fontSize: px(20) }]}>{home?.xp.totalXp ?? 600}</Text>
              <Text style={[styles.caption, { fontSize: px(11) }]}>Puntos</Text>
            </View>
            <View style={[styles.iconCircle, { width: px(36), height: px(36), borderRadius: px(18), marginLeft: px(14) }]}><BadgeIcon size={px(20)} /></View>
            <View style={{ marginLeft: px(8) }}>
              <Text style={[styles.big, { fontSize: px(20) }]}>{home?.xp.earnedBadgeCount ?? 3}</Text>
              <Text style={[styles.caption, { fontSize: px(11) }]}>Insignias</Text>
            </View>
            <View style={[styles.ring, { width: px(46), height: px(46), borderRadius: px(23), borderWidth: px(4), marginLeft: px(14) }]}>
              <Text style={{ fontFamily: fontFamily.bold, fontSize: px(12), color: colors.ink }}>
                {progress?.completedLessons ?? 4}/{progress?.totalLessons ?? 16}
              </Text>
            </View>
            <View style={{ marginLeft: px(8) }}>
              <Text style={[styles.caption, { fontSize: px(11) }]}>Mi avance ›</Text>
              <Text style={[styles.caption, { fontSize: px(11) }]}>Lecciones</Text>
              <Text style={[styles.caption, { fontSize: px(11) }]}>completadas</Text>
            </View>
          </View>
        </View>

        <View style={[styles.card, { left: px(14), top: px(366), width: px(362), height: px(95), borderRadius: px(20) }]}>
          <Text style={[styles.sectionTitle, { position: 'absolute', left: px(64), top: px(12), fontSize: px(14) }]}>Energía</Text>
          <Svg width={px(16)} height={px(16)} viewBox="0 0 24 24" fill="none" style={{ position: 'absolute', left: px(120), top: px(12) }}>
            <Path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z" stroke={colors.inkMuted} strokeWidth={1.7} />
            <Path d="M12 11v5" stroke={colors.inkMuted} strokeWidth={1.8} strokeLinecap="round" />
            <Path d="M12 8h.01" stroke={colors.inkMuted} strokeWidth={2.2} strokeLinecap="round" />
          </Svg>
          <Svg width={px(26)} height={px(26)} viewBox="0 0 24 24" fill="none" style={{ position: 'absolute', left: px(28), top: px(30) }}>
            <Path d="M13 2 5 14h6l-1 8 8-12h-6l1-8Z" fill={colors.green} />
          </Svg>
          <View style={{ position: 'absolute', left: px(64), top: px(48), flexDirection: 'row', gap: px(8) }}>
            {Array.from({ length: energy?.maximum ?? 4 }).map((_, i) => (
              <View key={i} style={{ width: px(20), height: px(12), borderRadius: px(6), backgroundColor: i < (energy?.current ?? 3) ? colors.green : colors.border, transform: [{ rotate: '-70deg' }] }} />
            ))}
          </View>
          <Text style={[styles.caption, { position: 'absolute', left: px(64), top: px(72), fontSize: px(10) }]}>{rechargeLabel}</Text>
          <TapiMascot mood="saludando" size={px(80)} style={{ position: 'absolute', left: px(214), top: px(18) }} label="Tapi en el perfil" />
          <View style={[styles.bubble, { left: px(292), top: px(28), width: px(62), height: px(42), borderRadius: px(12) }]}>
            <Text style={{ color: colors.greenDeep, fontFamily: fontFamily.semibold, fontSize: px(11), textAlign: 'center' }}>{`Te quedan\n${energy?.current ?? 3} energías`}</Text>
          </View>
        </View>

        <View style={[styles.row, { left: px(20), top: px(474), right: px(20) }]}>
          <Text style={[styles.sectionTitle, { fontSize: px(17) }]}>Mis insignias</Text>
          <TouchableOpacity accessibilityRole="button" onPress={() => navigation.navigate('Badges')}>
            <Text style={[styles.link, { fontSize: px(13) }]}>Ver todas ›</Text>
          </TouchableOpacity>
        </View>
        <View style={[styles.card, { left: px(14), top: px(506), width: px(362), height: px(110), borderRadius: px(20), flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingHorizontal: px(14) }]}>
          {badgeLabels.map((badge) => (
            <View key={badge.name} style={{ width: px(100), alignItems: 'center' }}>
              <View style={[styles.badgeTile, { width: px(100), height: px(60), borderRadius: px(14) }]}><Star size={px(26)} /></View>
              <Text style={[styles.caption, { fontSize: px(11), marginTop: px(6), textAlign: 'center' }]}>{badge.name}</Text>
            </View>
          ))}
        </View>

        <Text style={[styles.sectionTitle, { position: 'absolute', left: px(20), top: px(638), fontSize: px(17) }]}>Mi cuenta</Text>
        <View style={[styles.card, { left: px(14), top: px(670), width: px(362), height: px(110), borderRadius: px(20) }]}>
          <TouchableOpacity accessibilityRole="button" onPress={() => navigation.navigate('EditName')} style={[styles.rowItem, { top: px(14), left: px(16), right: px(16) }]}>
            <View style={[styles.iconCircle, { width: px(36), height: px(36), borderRadius: px(18) }]}>
              <Svg width={px(18)} height={px(18)} viewBox="0 0 24 24" fill="none"><Path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 21a7.5 7.5 0 0 1 15 0" stroke={colors.inkMuted} strokeWidth={1.7} strokeLinecap="round" /></Svg>
            </View>
            <Text style={[styles.sectionTitle, { fontSize: px(14), marginLeft: px(12) }]}>Editar nombre</Text>
            <Text style={[styles.caption, { fontSize: px(16), marginLeft: 'auto' }]}>›</Text>
          </TouchableOpacity>
          <TouchableOpacity accessibilityRole="button" onPress={() => navigation.navigate('ChangePassword')} style={[styles.rowItem, { top: px(62), left: px(16), right: px(16) }]}>
            <View style={[styles.iconCircle, { width: px(36), height: px(36), borderRadius: px(18) }]}>
              <Svg width={px(18)} height={px(18)} viewBox="0 0 24 24" fill="none"><Path d="M7 10V7.5a5 5 0 0 1 10 0V10M5 10h14v11H5V10Z" stroke={colors.inkMuted} strokeWidth={1.7} strokeLinecap="round" /></Svg>
            </View>
            <Text style={[styles.sectionTitle, { fontSize: px(14), marginLeft: px(12) }]}>Cambiar contraseña</Text>
            <Text style={[styles.caption, { fontSize: px(16), marginLeft: 'auto' }]}>›</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.sectionTitle, { position: 'absolute', left: px(20), top: px(800), fontSize: px(17) }]}>Documentos</Text>
        <View style={[styles.card, { left: px(14), top: px(830), width: px(362), height: px(90), borderRadius: px(20) }]}>
          <TouchableOpacity accessibilityRole="button" onPress={() => navigation.navigate('Legal', { type: 'TERMS' })} style={[styles.rowItem, { top: px(14), left: px(16), right: px(16) }]}>
            <Svg width={px(22)} height={px(22)} viewBox="0 0 24 24" fill="none"><Path d="M7 3h7l5 5v13H7V3Zm7 0v5h5M10 13h6M10 17h6" stroke={colors.greenDeep} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" /></Svg>
            <Text style={[styles.sectionTitle, { fontSize: px(14), marginLeft: px(12) }]}>Términos y condiciones</Text>
            <Text style={[styles.caption, { fontSize: px(16), marginLeft: 'auto' }]}>›</Text>
          </TouchableOpacity>
          <TouchableOpacity accessibilityRole="button" onPress={() => navigation.navigate('Legal', { type: 'PRIVACY_NOTICE' })} style={[styles.rowItem, { top: px(52), left: px(16), right: px(16) }]}>
            <Svg width={px(22)} height={px(22)} viewBox="0 0 24 24" fill="none"><Path d="M12 2.5 4.5 6v6c0 4.5 3 7.5 7.5 9.5 4.5-2 7.5-5 7.5-9.5V6L12 2.5Z" stroke={colors.greenDeep} strokeWidth={1.7} strokeLinejoin="round" /><Path d="m8.5 12 2.3 2.3 4.7-4.8" stroke={colors.greenDeep} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" /></Svg>
            <Text style={[styles.sectionTitle, { fontSize: px(14), marginLeft: px(12) }]}>Aviso de Privacidad</Text>
            <Text style={[styles.caption, { fontSize: px(16), marginLeft: 'auto' }]}>›</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity accessibilityRole="button" disabled={signingOut} accessibilityState={{ disabled: signingOut }} onPress={signOut} style={[styles.logoutButton, { left: px(20), top: px(946), width: px(350), height: px(52), borderRadius: px(26) }]}>
          <Svg width={px(20)} height={px(20)} viewBox="0 0 24 24" fill="none">
            <Path d="M14 4h5a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-5" stroke={colors.surface} strokeWidth={1.8} strokeLinecap="round" />
            <Path d="M3 12h11m-4-4 4 4-4 4" stroke={colors.surface} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
          <Text style={[styles.logoutText, { fontSize: px(16) }]}>{signingOut ? 'Cerrando sesión…' : 'Cerrar sesión'}</Text>
        </TouchableOpacity>
        <TouchableOpacity accessibilityRole="link" onPress={() => navigation.navigate('DeleteAccount')} style={{ position: 'absolute', top: px(1012), left: px(20), right: px(20), alignItems: 'center' }}>
          <Text style={[styles.caption, { fontSize: px(14), color: '#C0392B' }]}>Eliminar cuenta</Text>
        </TouchableOpacity>

      </View>
    </TabScreenLayout>
  );
}

function Star({ size }: { size: number }) {
  return <Svg width={size} height={size} viewBox="0 0 24 24" fill="none"><Path d="m12 2.8 2.7 5.8 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 2.9 1.2-6.2L3 9.4l6.3-.8L12 2.8Z" stroke={colors.ink} strokeWidth={1.7} strokeLinejoin="round" /></Svg>;
}
function BadgeIcon({ size }: { size: number }) {
  return <Svg width={size} height={size} viewBox="0 0 24 24" fill="none"><Path d="m12 2.5 2.6 1.9 3.2-.2 1 3 2.6 1.8-1.2 3 1.2 3-2.6 1.9-1 3-3.2-.2-2.6 1.9-2.6-1.9-3.2.2-1-3L2.6 16l1.2-3-1.2-3 2.6-1.8 1-3 3.2.2L12 2.5Z" fill={colors.ink} /><Path d="m8.5 12 2.3 2.3 4.7-4.8" stroke={colors.surface} strokeWidth={1.7} strokeLinecap="round" /></Svg>;
}

const styles = StyleSheet.create({
  canvas: { backgroundColor: colors.background, overflow: 'hidden' },
  back: { position: 'absolute', backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  logo: { position: 'absolute' },
  title: { position: 'absolute', color: colors.ink, fontFamily: fontFamily.extrabold },
  card: { position: 'absolute', backgroundColor: colors.surface },
  sectionTitle: { color: colors.ink, fontFamily: fontFamily.bold },
  caption: { color: colors.inkMuted, fontFamily: fontFamily.regular },
  big: { color: colors.ink, fontFamily: fontFamily.extrabold },
  iconCircle: { backgroundColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  ring: { borderColor: colors.green, alignItems: 'center', justifyContent: 'center' },
  bubble: { position: 'absolute', backgroundColor: '#E0F5E8', alignItems: 'center', justifyContent: 'center' },
  row: { position: 'absolute', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  link: { color: colors.greenDeep, fontFamily: fontFamily.semibold },
  badgeTile: { backgroundColor: '#EBF8F2', alignItems: 'center', justifyContent: 'center' },
  rowItem: { position: 'absolute', flexDirection: 'row', alignItems: 'center' },
  logoutButton: { position: 'absolute', backgroundColor: colors.navy, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  logoutText: { color: colors.surface, fontFamily: fontFamily.semibold },
});
