import { Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import BrandLogo from '../../components/common/BrandLogo';
import BottomTabBar from '../../components/layout/BottomTabBar';
import TapiMascot from '../../components/mascot/TapiMascot';
import { colors, fontFamily, frame } from '../../theme';
import type { RootScreenProps } from '../../navigation/types';

/** Perfil del frame `Perfil.png` (390x950). */
export default function ProfileScreen({ navigation }: RootScreenProps<'Profile'>) {
  const { width } = useWindowDimensions();
  const scale = Math.min(width, 490) / frame.referenceWidth;
  const px = (n: number) => n * scale;
  const demo = (what: string) => Alert.alert('Demo', `${what} se conectará a la API.`);

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
      <View style={[styles.canvas, { width: px(390), height: px(1045) }]}>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Volver" onPress={() => demo('La navegación')} style={[styles.back, { left: px(18), top: px(54), width: px(38), height: px(38), borderRadius: px(19) }]}>
          <Svg width={px(20)} height={px(20)} viewBox="0 0 24 24" fill="none"><Path d="m14.5 5-7 7 7 7" stroke={colors.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
        </TouchableOpacity>
        <View style={[styles.logo, { left: px(76), top: px(61) }]}><BrandLogo scale={scale} /></View>
        <Image source={require('../../../assets/avatar.png')} style={{ position: 'absolute', right: px(18), top: px(55), width: px(38), height: px(40), borderRadius: px(19) }} />

        <Text style={[styles.title, { left: px(20), top: px(130), fontSize: px(22) }]}>Hola!</Text>

        <View style={[styles.card, { left: px(14), top: px(180), width: px(362), height: px(120), borderRadius: px(20) }]}>
          <Image source={require('../../../assets/avatar.png')} style={{ position: 'absolute', left: px(16), top: px(28), width: px(64), height: px(64), borderRadius: px(32) }} />
          <View style={{ marginLeft: px(94), marginTop: px(30) }}>
            <Text style={[styles.sectionTitle, { fontSize: px(17) }]}>Mi perfil</Text>
            <Text style={[styles.caption, { fontSize: px(14), marginTop: px(5) }]}>Cesar Yair Toledo Villarreal</Text>
            <Text style={[styles.caption, { fontSize: px(13) }]}>ctoledovillarreal@gmail.com</Text>
          </View>
        </View>

        <Text style={[styles.sectionTitle, { position: 'absolute', left: px(20), top: px(318), fontSize: px(17) }]}>Mi progreso</Text>
        <View style={[styles.card, { left: px(14), top: px(348), width: px(362), height: px(80), borderRadius: px(20) }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginLeft: px(16), marginTop: px(16) }}>
            <View style={[styles.iconCircle, { width: px(36), height: px(36), borderRadius: px(18) }]}><Star size={px(20)} /></View>
            <View style={{ marginLeft: px(8) }}>
              <Text style={[styles.big, { fontSize: px(20) }]}>600</Text>
              <Text style={[styles.caption, { fontSize: px(11) }]}>Puntos</Text>
            </View>
            <View style={[styles.iconCircle, { width: px(36), height: px(36), borderRadius: px(18), marginLeft: px(14) }]}><BadgeIcon size={px(20)} /></View>
            <View style={{ marginLeft: px(8) }}>
              <Text style={[styles.big, { fontSize: px(20) }]}>3</Text>
              <Text style={[styles.caption, { fontSize: px(11) }]}>Insignias</Text>
            </View>
            <View style={[styles.ring, { width: px(46), height: px(46), borderRadius: px(23), borderWidth: px(4), marginLeft: px(14) }]}>
              <Text style={{ fontFamily: fontFamily.bold, fontSize: px(12), color: colors.ink }}>4/16</Text>
            </View>
            <View style={{ marginLeft: px(8) }}>
              <Text style={[styles.caption, { fontSize: px(11) }]}>Mi avance ›</Text>
              <Text style={[styles.caption, { fontSize: px(11) }]}>Lecciones</Text>
              <Text style={[styles.caption, { fontSize: px(11) }]}>completadas</Text>
            </View>
          </View>
        </View>

        <View style={[styles.card, { left: px(14), top: px(440), width: px(362), height: px(85), borderRadius: px(20) }]}>
          <Text style={[styles.sectionTitle, { position: 'absolute', left: px(64), top: px(12), fontSize: px(14) }]}>Energía</Text>
          <Svg width={px(16)} height={px(16)} viewBox="0 0 24 24" fill="none" style={{ position: 'absolute', left: px(120), top: px(12) }}>
            <Path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z" stroke={colors.inkMuted} strokeWidth={1.7} />
          </Svg>
          <View style={{ position: 'absolute', left: px(28), top: px(42), flexDirection: 'row', gap: px(8) }}>
            {[0, 1, 2].map((i) => <View key={i} style={{ width: px(24), height: px(12), borderRadius: px(6), backgroundColor: colors.green }} />)}
            <View style={{ width: px(24), height: px(12), borderRadius: px(6), backgroundColor: colors.border }} />
          </View>
          <Text style={[styles.caption, { position: 'absolute', left: px(28), top: px(62), fontSize: px(10) }]}>+1 en 2 h 15 min</Text>
          <TapiMascot mood="saludando" size={px(80)} style={{ position: 'absolute', left: px(214), top: px(6) }} label="Tapi en el perfil" />
          <View style={[styles.bubble, { left: px(292), top: px(28), width: px(62), height: px(42), borderRadius: px(12) }]}>
            <Text style={{ color: colors.greenDeep, fontFamily: fontFamily.semibold, fontSize: px(11), textAlign: 'center' }}>{'Te quedan\n3 energías'}</Text>
          </View>
        </View>

        <View style={[styles.row, { left: px(20), top: px(548), right: px(20) }]}>
          <Text style={[styles.sectionTitle, { fontSize: px(17) }]}>Mis insignias</Text>
          <TouchableOpacity accessibilityRole="button" onPress={() => navigation.navigate('Badges')}>
            <Text style={[styles.link, { fontSize: px(13) }]}>Ver todas ›</Text>
          </TouchableOpacity>
        </View>
        <View style={[styles.card, { left: px(14), top: px(580), width: px(362), height: px(110), borderRadius: px(20), flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingHorizontal: px(14) }]}>
          {['Primer paso', 'Raíces éticas', 'Respuesta impecable'].map((label) => (
            <View key={label} style={{ width: px(100), alignItems: 'center' }}>
              <View style={[styles.badgeTile, { width: px(100), height: px(60), borderRadius: px(14) }]}><Star size={px(26)} /></View>
              <Text style={[styles.caption, { fontSize: px(11), marginTop: px(6), textAlign: 'center' }]}>{label}</Text>
            </View>
          ))}
        </View>

        <Text style={[styles.sectionTitle, { position: 'absolute', left: px(20), top: px(712), fontSize: px(17) }]}>Mi cuenta</Text>
        <View style={[styles.card, { left: px(14), top: px(744), width: px(362), height: px(110), borderRadius: px(20) }]}>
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

        <Text style={[styles.sectionTitle, { position: 'absolute', left: px(20), top: px(874), fontSize: px(17) }]}>Legal y cuenta</Text>
        <View style={[styles.card, { left: px(14), top: px(904), width: px(362), height: px(120), borderRadius: px(20) }]}>
          <TouchableOpacity accessibilityRole="button" onPress={() => navigation.navigate('Legal', { type: 'TERMS' })} style={[styles.rowItem, { top: px(10), left: px(16), right: px(16) }]}>
            <Text style={[styles.sectionTitle, { fontSize: px(14) }]}>Términos y condiciones</Text>
            <Text style={[styles.caption, { fontSize: px(16), marginLeft: 'auto' }]}>›</Text>
          </TouchableOpacity>
          <TouchableOpacity accessibilityRole="button" onPress={() => navigation.navigate('Legal', { type: 'PRIVACY_NOTICE' })} style={[styles.rowItem, { top: px(50), left: px(16), right: px(16) }]}>
            <Text style={[styles.sectionTitle, { fontSize: px(14) }]}>Aviso de privacidad</Text>
            <Text style={[styles.caption, { fontSize: px(16), marginLeft: 'auto' }]}>›</Text>
          </TouchableOpacity>
          <TouchableOpacity accessibilityRole="button" onPress={() => navigation.navigate('DeleteAccount')} style={[styles.rowItem, { top: px(90), left: px(16), right: px(16) }]}>
            <Text style={[styles.sectionTitle, { fontSize: px(14), color: '#C0392B' }]}>Eliminar cuenta</Text>
            <Text style={[styles.caption, { fontSize: px(16), marginLeft: 'auto' }]}>›</Text>
          </TouchableOpacity>
        </View>

        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
          <BottomTabBar
            active="Perfil"
            onTab={(tab) => {
              if (tab === 'Inicio') navigation.navigate('Home');
              else if (tab === 'Lecciones') navigation.navigate('Levels');
              else if (tab === 'Juegos') navigation.navigate('Games');
            }}
          />
        </View>
      </View>
    </ScrollView>
  );
}

function Star({ size }: { size: number }) {
  return <Svg width={size} height={size} viewBox="0 0 24 24" fill="none"><Path d="m12 2.8 2.7 5.8 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 2.9 1.2-6.2L3 9.4l6.3-.8L12 2.8Z" stroke={colors.ink} strokeWidth={1.7} strokeLinejoin="round" /></Svg>;
}
function BadgeIcon({ size }: { size: number }) {
  return <Svg width={size} height={size} viewBox="0 0 24 24" fill="none"><Path d="m12 2.5 2.6 1.9 3.2-.2 1 3 2.6 1.8-1.2 3 1.2 3-2.6 1.9-1 3-3.2-.2-2.6 1.9-2.6-1.9-3.2.2-1-3L2.6 16l1.2-3-1.2-3 2.6-1.8 1-3 3.2.2L12 2.5Z" fill={colors.ink} /><Path d="m8.5 12 2.3 2.3 4.7-4.8" stroke={colors.surface} strokeWidth={1.7} strokeLinecap="round" /></Svg>;
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.background },
  scrollContent: { alignItems: 'center' },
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
});
