import { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { readBadges } from '../../api/gamification';
import type { Badge } from '../../api/content';
import { apiConfigured, errorMessage } from '../../api/httpClient';
import BrandLogo from '../../components/common/BrandLogo';
import TabScreenLayout from '../../components/layout/TabScreenLayout';
import TapiMascot from '../../components/mascot/TapiMascot';
import { colors, fontFamily, frame } from '../../theme';
import type { RootScreenProps } from '../../navigation/types';
import UserAvatar from '../../components/common/UserAvatar';

const EARNED = [
  { name: 'Primer paso', desc: 'Completa tu primera lección.' },
  { name: 'Raíces éticas', desc: 'Aprueba el desafío del nivel 1.' },
  { name: 'Respuesta impecable', desc: 'Logra 5/5 en el primer intento de una actividad.' },
];
const LOCKED = [
  { name: 'Buen criterio', desc: 'Aprueba el desafío del nivel 2.' },
  { name: 'Mente responsable', desc: 'Aprueba el desafío del nivel 3.' },
];

/** Mis insignias, del frame `Mis insignias · ÉticaDev · Minimal moderno.png` (390x950). */
export default function BadgesScreen({ navigation }: RootScreenProps<'Badges'>) {
  const [badges, setBadges] = useState<Badge[]>();
  const [demo, setDemo] = useState(!apiConfigured);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!apiConfigured) return;
    let active = true;
    readBadges()
      .then(list => { if (active) { setBadges(list.items); setDemo(false); } })
      .catch(cause => { if (active) { setDemo(true); setError(errorMessage(cause)); } });
    return () => { active = false; };
  }, []);

  const items: Array<{ id: string; name: string; desc: string; earned: boolean }> = badges
    ? badges.map(b => ({ id: b.id, name: b.name, desc: b.description || b.unlockCondition, earned: b.earned }))
    : [
      ...EARNED.map(b => ({ id: b.name, name: b.name, desc: b.desc, earned: true })),
      ...LOCKED.map(b => ({ id: b.name, name: b.name, desc: b.desc, earned: false })),
    ];
  const earned = items.filter(b => b.earned);
  const locked = items.filter(b => !b.earned);
  const { width } = useWindowDimensions();
  const scale = Math.min(width, 490) / frame.referenceWidth;
  const px = (n: number) => n * scale;

  return (
    <TabScreenLayout active="Perfil">
      <View style={[styles.canvas, { width: px(390), height: px(902) }]}>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Volver" onPress={() => navigation.goBack()} style={[styles.back, { left: px(18), top: px(54), width: px(38), height: px(38), borderRadius: px(19) }]}>
          <Svg width={px(20)} height={px(20)} viewBox="0 0 24 24" fill="none"><Path d="m14.5 5-7 7 7 7" stroke={colors.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
        </TouchableOpacity>
        <View style={[styles.logo, { left: px(76), top: px(61) }]}><BrandLogo scale={scale} /></View>
        <UserAvatar style={{ position: 'absolute', right: px(18), top: px(55), width: px(38), height: px(40), borderRadius: px(19) }} />

        <Text style={[styles.title, { left: px(20), top: px(128), fontSize: px(22) }]}>Mis insignias</Text>
        <Text style={[styles.caption, { left: px(20), top: px(158), fontSize: px(13) }]}>Cada logro cuenta en tu aprendizaje.</Text>
        {demo && (
          <Text style={[styles.caption, { position: 'absolute', left: px(20), right: px(20), top: px(182), fontSize: px(11), color: colors.greenDeep }]}>
            {apiConfigured ? `Datos de muestra${error ? ` · ${error}` : ''}` : 'Datos de muestra · sin API configurada'}
          </Text>
        )}

        <View style={[styles.hero, { left: px(14), top: px(205), width: px(362), height: px(115), borderRadius: px(20) }]}>
          <Text style={[styles.heroTitle, { left: px(20), top: px(16), fontSize: px(14) }]}>Tu colección</Text>
          <Text style={[styles.heroCount, { left: px(20), top: px(40), fontSize: px(24) }]}>{earned.length} de {items.length || 10}</Text>
          <Text style={[styles.caption, { left: px(20), top: px(76), fontSize: px(12) }]}>Insignias desbloqueadas</Text>
          <View style={[styles.track, { left: px(20), top: px(100), width: px(230), height: px(6), borderRadius: px(3) }]}>
            <View style={{ width: `${items.length ? (earned.length / items.length) * 100 : 30}%`, height: '100%', backgroundColor: colors.green, borderRadius: px(3) }} />
          </View>
          <TapiMascot mood="feliz" size={px(110)} style={{ position: 'absolute', right: px(10), top: px(2) }} label="Tapi con tus insignias" />
        </View>

        <View style={[styles.row, { left: px(20), top: px(340), right: px(20) }]}>
          <Text style={[styles.sectionTitle, { fontSize: px(17) }]}>Obtenidas</Text>
          <Text style={[styles.caption, { fontSize: px(13) }]}>{earned.length} conseguidas</Text>
        </View>
        {earned.slice(0, 3).map((b, i) => (
          <TouchableOpacity key={b.id} accessibilityRole="button" onPress={() => navigation.navigate('BadgeDetail', { name: b.name, description: b.desc })} style={[styles.badgeRow, { left: px(14), top: px(372 + i * 82), width: px(362), height: px(72), borderRadius: px(20) }]}>
            <View style={[styles.icon, { left: px(12), top: px(18), width: px(36), height: px(36), borderRadius: px(18) }]}><Star size={px(20)} /></View>
            <View style={{ marginLeft: px(58), marginTop: px(16) }}>
              <Text style={[styles.sectionTitle, { fontSize: px(14) }]}>{b.name}</Text>
              <Text style={[styles.caption, { fontSize: px(12), marginTop: px(3) }]}>{b.desc}</Text>
            </View>
            <View style={{ position: 'absolute', right: px(18), top: px(22), width: px(28), height: px(28), borderRadius: px(14), borderWidth: px(1.5), borderColor: colors.green, alignItems: 'center', justifyContent: 'center' }}>
              <Svg width={px(16)} height={px(16)} viewBox="0 0 12 12" fill="none"><Path d="m2 6 2.5 2.5L10 3" stroke={colors.green} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
            </View>
          </TouchableOpacity>
        ))}

        <View style={[styles.row, { left: px(20), top: px(630), right: px(20) }]}>
          <Text style={[styles.sectionTitle, { fontSize: px(17) }]}>Por conseguir</Text>
          <Text style={[styles.caption, { fontSize: px(13) }]}>{locked.length} pendientes</Text>
        </View>
        {locked.slice(0, 3).map((b, i) => (
          <View key={b.id} style={[styles.badgeRow, { left: px(14), top: px(662 + i * 82), width: px(362), height: px(72), borderRadius: px(20) }]}>
            <View style={[styles.icon, { left: px(12), top: px(18), width: px(36), height: px(36), borderRadius: px(18), backgroundColor: colors.border }]}><Star size={px(20)} muted /></View>
            <View style={{ marginLeft: px(58), marginTop: px(16) }}>
              <Text style={[styles.caption, { fontSize: px(14), color: colors.inkMuted }]}>{b.name}</Text>
              <Text style={[styles.caption, { fontSize: px(12), marginTop: px(3) }]}>{b.desc}</Text>
            </View>
            <View style={{ position: 'absolute', right: px(18), top: px(22), width: px(28), height: px(28), borderRadius: px(14), backgroundColor: colors.border, alignItems: 'center', justifyContent: 'center' }}><Lock size={px(14)} /></View>
          </View>
        ))}

      </View>
    </TabScreenLayout>
  );
}

function Star({ size, muted }: { size: number; muted?: boolean }) {
  return <Svg width={size} height={size} viewBox="0 0 24 24" fill="none"><Path d="m12 2.8 2.7 5.8 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 2.9 1.2-6.2L3 9.4l6.3-.8L12 2.8Z" stroke={muted ? colors.inkMuted : colors.greenDeep} strokeWidth={1.7} strokeLinejoin="round" /></Svg>;
}
function Lock({ size }: { size: number }) {
  return <Svg width={size} height={size} viewBox="0 0 24 24" fill="none"><Path d="M7 10V7.5a5 5 0 0 1 10 0V10M5 10h14v11H5V10Z" stroke={colors.inkMuted} strokeWidth={1.8} strokeLinecap="round" /></Svg>;
}

const styles = StyleSheet.create({
  canvas: { backgroundColor: colors.background, overflow: 'hidden' },
  back: { position: 'absolute', backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  logo: { position: 'absolute' },
  title: { position: 'absolute', color: colors.ink, fontFamily: fontFamily.extrabold },
  caption: { color: colors.inkMuted, fontFamily: fontFamily.regular },
  hero: { position: 'absolute', backgroundColor: '#E0F5E8' },
  heroTitle: { position: 'absolute', color: colors.greenDeep, fontFamily: fontFamily.semibold },
  heroCount: { position: 'absolute', color: colors.ink, fontFamily: fontFamily.extrabold },
  track: { position: 'absolute', backgroundColor: colors.border, overflow: 'hidden' },
  row: { position: 'absolute', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { color: colors.ink, fontFamily: fontFamily.bold },
  badgeRow: { position: 'absolute', backgroundColor: colors.surface },
  icon: { position: 'absolute', backgroundColor: '#EBF8F2', alignItems: 'center', justifyContent: 'center' },
});
