import { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { readBadges } from '../../api/gamification';
import type { Badge } from '../../api/content';
import { apiConfigured, errorMessage } from '../../api/httpClient';
import BrandLogo from '../../components/common/BrandLogo';
import TabDataState from '../../components/common/TabDataState';
import TabScreenLayout from '../../components/layout/TabScreenLayout';
import TapiMascot from '../../components/mascot/TapiMascot';
import { colors, fontFamily, frame } from '../../theme';
import type { RootScreenProps } from '../../navigation/types';
import UserAvatar from '../../components/common/UserAvatar';

/** Mis insignias, del frame `Mis insignias · ÉticaDev · Minimal moderno.png` (390x950). */
export default function BadgesScreen({ navigation }: RootScreenProps<'Badges'>) {
  const [badges, setBadges] = useState<Badge[]>();
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [listHeight, setListHeight] = useState(0);

  useEffect(() => {
    if (!apiConfigured) {
      setError('No hay conexión con la API.');
      return;
    }
    let active = true;
    setError('');
    setBadges(undefined);
    readBadges()
      .then(list => { if (active) setBadges(list.items); })
      .catch(cause => { if (active) setError(errorMessage(cause)); });
    return () => { active = false; };
  }, [attempt]);

  const items: Array<{ id: string; name: string; desc: string; earned: boolean }> =
    badges?.map(b => ({ id: b.id, name: b.name, desc: b.description || b.unlockCondition, earned: b.earned })) ?? [];
  const earned = items.filter(b => b.earned);
  const locked = items.filter(b => !b.earned);
  const { width } = useWindowDimensions();
  const scale = Math.min(width, 490) / frame.referenceWidth;
  const px = (n: number) => n * scale;
  const canvasHeight = Math.max(902, 340 + listHeight / scale + 24);

  if (!badges) {
    return <TabDataState active="Perfil" title="Mis insignias" error={error}
      onRetry={() => setAttempt(n => n + 1)} />;
  }

  return (
    <TabScreenLayout active="Perfil">
      <View style={[styles.canvas, { width: px(390), height: px(canvasHeight) }]}>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Volver" onPress={() => navigation.goBack()} style={[styles.back, { left: px(18), top: px(54), width: px(38), height: px(38), borderRadius: px(19) }]}>
          <Svg width={px(20)} height={px(20)} viewBox="0 0 24 24" fill="none"><Path d="m14.5 5-7 7 7 7" stroke={colors.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
        </TouchableOpacity>
        <View style={[styles.logo, { left: px(76), top: px(61) }]}><BrandLogo scale={scale} /></View>
        <UserAvatar style={{ position: 'absolute', right: px(18), top: px(55), width: px(38), height: px(40), borderRadius: px(19) }} />

        <Text style={[styles.title, { left: px(20), top: px(128), fontSize: px(22) }]}>Mis insignias</Text>
        <Text style={[styles.caption, { left: px(20), top: px(158), fontSize: px(13) }]}>Cada logro cuenta en tu aprendizaje.</Text>

        <View style={[styles.hero, { left: px(14), top: px(205), width: px(362), height: px(115), borderRadius: px(20) }]}>
          <Text style={[styles.heroTitle, { left: px(20), top: px(16), fontSize: px(14) }]}>Tu colección</Text>
          <Text style={[styles.heroCount, { left: px(20), top: px(40), fontSize: px(24) }]}>{earned.length} de {items.length}</Text>
          <Text style={[styles.caption, { left: px(20), top: px(76), fontSize: px(12) }]}>Insignias desbloqueadas</Text>
          <View style={[styles.track, { left: px(20), top: px(100), width: px(230), height: px(6), borderRadius: px(3) }]}>
            <View style={{ width: `${items.length ? (earned.length / items.length) * 100 : 0}%`, height: '100%', backgroundColor: colors.green, borderRadius: px(3) }} />
          </View>
          <TapiMascot mood="feliz" size={px(110)} style={{ position: 'absolute', right: px(10), top: px(2) }} label="Tapi con tus insignias" />
        </View>

        <View onLayout={event => setListHeight(event.nativeEvent.layout.height)}
          style={{ position: 'absolute', left: px(14), top: px(340), width: px(362) }}>
          <View style={styles.sectionRow}>
            <Text style={[styles.sectionTitle, { fontSize: px(17) }]}>Obtenidas</Text>
            <Text style={[styles.caption, { fontSize: px(13) }]}>{earned.length} conseguidas</Text>
          </View>
          <View style={styles.badgeList}>
            {earned.length === 0 && <Text style={[styles.caption, { fontSize: px(13), marginLeft: px(6) }]}>Aún no tienes insignias obtenidas.</Text>}
            {earned.map(b => (
              <TouchableOpacity key={b.id} accessibilityRole="button"
                onPress={() => navigation.navigate('BadgeDetail', { name: b.name, description: b.desc })}
                style={[styles.badgeItem, { borderRadius: px(20), padding: px(12) }]}>
                <View style={[styles.badgeIcon, { width: px(36), height: px(36), borderRadius: px(18) }]}><Star size={px(20)} /></View>
                <View style={styles.badgeCopy}>
                  <Text style={[styles.sectionTitle, { fontSize: px(14) }]}>{b.name}</Text>
                  <Text style={[styles.caption, { fontSize: px(12), marginTop: px(3) }]}>{b.desc}</Text>
                </View>
                <View style={[styles.badgeIcon, { width: px(28), height: px(28), borderRadius: px(14), borderWidth: px(1.5), borderColor: colors.green }]}>
                  <Svg width={px(16)} height={px(16)} viewBox="0 0 12 12" fill="none"><Path d="m2 6 2.5 2.5L10 3" stroke={colors.green} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
                </View>
              </TouchableOpacity>
            ))}
          </View>

          <View style={[styles.sectionRow, { marginTop: px(26) }]}>
            <Text style={[styles.sectionTitle, { fontSize: px(17) }]}>Por conseguir</Text>
            <Text style={[styles.caption, { fontSize: px(13) }]}>{locked.length} pendientes</Text>
          </View>
          <View style={styles.badgeList}>
            {locked.map(b => (
              <View key={b.id} style={[styles.badgeItem, { borderRadius: px(20), padding: px(12) }]}>
                <View style={[styles.badgeIcon, { width: px(36), height: px(36), borderRadius: px(18), backgroundColor: colors.border }]}><Star size={px(20)} muted /></View>
                <View style={styles.badgeCopy}>
                  <Text style={[styles.caption, { fontSize: px(14) }]}>{b.name}</Text>
                  <Text style={[styles.caption, { fontSize: px(12), marginTop: px(3) }]}>{b.desc}</Text>
                </View>
                <View style={[styles.badgeIcon, { width: px(28), height: px(28), borderRadius: px(14), backgroundColor: colors.border }]}><Lock size={px(14)} /></View>
              </View>
            ))}
          </View>
        </View>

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
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginHorizontal: 6, marginBottom: 12 },
  sectionTitle: { color: colors.ink, fontFamily: fontFamily.bold },
  badgeList: { gap: 10 },
  badgeItem: { backgroundColor: colors.surface, minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: 10 },
  badgeIcon: { backgroundColor: colors.mintWash, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  badgeCopy: { flex: 1 },
});
