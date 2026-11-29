import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useNavigation } from '@react-navigation/native';
import BrandLogo from '../../components/common/BrandLogo';
import BottomTabBar from '../../components/layout/BottomTabBar';
import TapiMascot from '../../components/mascot/TapiMascot';
import { colors, fontFamily, frame } from '../../theme';
import type { RootScreenProps } from '../../navigation/types';

/** Detalle de insignia del frame `Detalle de insignia · Primer paso.png` (390x950). */
export default function BadgeDetailScreen() {
  const navigation = useNavigation<RootScreenProps<'BadgeDetail'>['navigation']>();
  const { width } = useWindowDimensions();
  const scale = Math.min(width, 490) / frame.referenceWidth;
  const px = (n: number) => n * scale;

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
      <View style={[styles.canvas, { width: px(390), height: px(950) }]}>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Volver" style={[styles.back, { left: px(18), top: px(54), width: px(38), height: px(38), borderRadius: px(19) }]}>
          <Svg width={px(20)} height={px(20)} viewBox="0 0 24 24" fill="none"><Path d="m14.5 5-7 7 7 7" stroke={colors.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
        </TouchableOpacity>
        <View style={[styles.logo, { left: px(76), top: px(61) }]}><BrandLogo scale={scale} /></View>
        <Image source={require('../../../assets/avatar.png')} style={{ position: 'absolute', right: px(18), top: px(55), width: px(38), height: px(40), borderRadius: px(19) }} />

        <Text style={[styles.title, { left: px(20), top: px(130), fontSize: px(22) }]}>Detalle de insignia</Text>
        <Text style={[styles.caption, { left: px(20), top: px(160), fontSize: px(13) }]}>Un logro en tu camino de aprendizaje.</Text>

        <View style={[styles.card, { left: px(14), top: px(205), width: px(362), height: px(370), borderRadius: px(20) }]}>
          <View style={[styles.chip, { left: px(100), top: px(24), width: px(162), height: px(30), borderRadius: px(15) }]}>
            <Text style={{ color: colors.greenDeep, fontFamily: fontFamily.semibold, fontSize: px(12) }}>✓ Obtenida</Text>
          </View>
          <View style={[styles.bigCircle, { left: px(111), top: px(72), width: px(140), height: px(140), borderRadius: px(70) }]}>
            <Svg width={px(60)} height={px(60)} viewBox="0 0 24 24" fill="none">
              <Path d="m12 2.8 2.7 5.8 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 2.9 1.2-6.2L3 9.4l6.3-.8L12 2.8Z" stroke={colors.greenDeep} strokeWidth={1.7} strokeLinejoin="round" />
            </Svg>
          </View>
          <Text style={[styles.badgeTitle, { top: px(232), left: px(30), right: px(30), fontSize: px(24) }]}>Primer paso</Text>
          <Text style={[styles.caption, { top: px(276), left: px(30), right: px(30), fontSize: px(14), textAlign: 'center' }]}>Completaste tu primera lección.</Text>
          <Text style={[styles.caption, { top: px(332), left: px(30), right: px(30), fontSize: px(12), textAlign: 'center' }]}>BDG_01 · Primer logro</Text>
        </View>

        <View style={[styles.card, { left: px(14), top: px(590), width: px(362), height: px(120), borderRadius: px(20) }]}>
          <Text style={[styles.sectionTitle, { left: px(20), top: px(18), fontSize: px(17) }]}>¿Cómo se consigue?</Text>
          <View style={[styles.check, { left: px(20), top: px(64), width: px(28), height: px(28), borderRadius: px(14) }]}>
            <Svg width={px(16)} height={px(16)} viewBox="0 0 12 12" fill="none"><Path d="m2 6 2.5 2.5L10 3" stroke={colors.greenDeep} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
          </View>
          <Text style={[styles.sectionTitle, { left: px(58), top: px(62), fontSize: px(14) }]}>Completar por primera vez</Text>
          <Text style={[styles.caption, { left: px(58), top: px(84), fontSize: px(13) }]}>cualquier lección de ÉticaDev.</Text>
        </View>

        <View style={[styles.tip, { left: px(14), top: px(726), width: px(362), height: px(70), borderRadius: px(16) }]}>
          <Text style={[styles.tipTitle, { left: px(18), top: px(12), fontSize: px(13) }]}>¡Cada paso cuenta!</Text>
          <Text style={[styles.caption, { left: px(18), top: px(36), fontSize: px(12) }]}>Las insignias no otorgan XP extra.</Text>
          <TapiMascot mood="insignia" size={px(80)} style={{ position: 'absolute', right: px(6), top: px(-6) }} label="Tapi con la insignia" />
        </View>

        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Volver a insignias" onPress={() => navigation.navigate('Badges')} style={[styles.button, { left: px(20), top: px(812), width: px(350), height: px(52), borderRadius: px(26) }]}>
          <Text style={{ color: colors.surface, fontFamily: fontFamily.semibold, fontSize: px(16) }}>Volver a insignias</Text>
        </TouchableOpacity>

        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
          <BottomTabBar
            active="Perfil"
            onTab={(tab) => {
              if (tab === 'Inicio') navigation.navigate('Home');
              else if (tab === 'Lecciones') navigation.navigate('Levels');
              else if (tab === 'Juegos') navigation.navigate('Games');
              else if (tab === 'Perfil') navigation.navigate('Profile');
            }}
          />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.background },
  scrollContent: { alignItems: 'center' },
  canvas: { backgroundColor: colors.background, overflow: 'hidden' },
  back: { position: 'absolute', backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  logo: { position: 'absolute' },
  title: { position: 'absolute', color: colors.ink, fontFamily: fontFamily.extrabold },
  caption: { position: 'absolute', color: colors.inkMuted, fontFamily: fontFamily.regular },
  card: { position: 'absolute', backgroundColor: colors.surface },
  chip: { position: 'absolute', backgroundColor: '#EBF8F2', alignItems: 'center', justifyContent: 'center' },
  bigCircle: { position: 'absolute', backgroundColor: '#EBF8F2', alignItems: 'center', justifyContent: 'center' },
  badgeTitle: { position: 'absolute', color: colors.ink, fontFamily: fontFamily.extrabold, textAlign: 'center' },
  sectionTitle: { position: 'absolute', color: colors.ink, fontFamily: fontFamily.bold },
  check: { position: 'absolute', backgroundColor: '#EBF8F2', alignItems: 'center', justifyContent: 'center' },
  tip: { position: 'absolute', backgroundColor: '#EBF8F2' },
  tipTitle: { position: 'absolute', color: colors.greenDeep, fontFamily: fontFamily.bold },
  button: { position: 'absolute', backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
});
