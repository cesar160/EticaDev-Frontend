import { Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import BrandLogo from '../../components/common/BrandLogo';
import TapiMascot from '../../components/mascot/TapiMascot';
import { colors, fontFamily, frame } from '../../theme';
import type { RootScreenProps } from '../../navigation/types';

const GRID = [
  'PRIVACIDAD', 'ALGORITMO', 'TRESPECTO', 'RESPETOKI', 'TECNOLOGIA', 'CONSENTIMI', 'SEGURIDADH', 'USUARIOSJK',
].map((row) => row.split(''));
const FOUND = ['Privacidad', 'Respeto', 'Consentimiento'];
const PENDING = ['Seguridad', 'Tecnología', 'Datos'];

/** Partida de sopa de letras del frame `Repaso · Sopa de letras · Partida.png` (390x1060). */
export default function WordSearchGameScreen({ navigation }: RootScreenProps<'WordSearchGame'>) {
  const { width } = useWindowDimensions();
  const scale = Math.min(width, 490) / frame.referenceWidth;
  const px = (n: number) => n * scale;
  const demo = (what: string) => Alert.alert('Demo', `${what} se conectará a la API.`);

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
      <View style={[styles.canvas, { width: px(390), height: px(1060) }]}>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Volver" onPress={() => demo('La navegación')} style={[styles.back, { left: px(18), top: px(54), width: px(38), height: px(38), borderRadius: px(19) }]}>
          <Svg width={px(20)} height={px(20)} viewBox="0 0 24 24" fill="none"><Path d="m14.5 5-7 7 7 7" stroke={colors.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
        </TouchableOpacity>
        <View style={[styles.logo, { left: px(76), top: px(61) }]}><BrandLogo scale={scale} /></View>
        <Image source={require('../../../assets/avatar.png')} style={{ position: 'absolute', right: px(18), top: px(55), width: px(38), height: px(40), borderRadius: px(19) }} />

        <Text style={[styles.context, { left: px(20), top: px(105), fontSize: px(12) }]}>Repaso general</Text>
        <View style={[styles.chip, { left: px(20), top: px(126), paddingHorizontal: px(10), paddingVertical: px(5), borderRadius: px(8) }]}>
          <Text style={{ color: colors.greenDeep, fontFamily: fontFamily.semibold, fontSize: px(12) }}>Juego de repaso</Text>
        </View>
        <Text style={[styles.count, { right: px(20), top: px(130), fontSize: px(12) }]}>3/6 palabras</Text>
        <View style={[styles.segments, { left: px(20), top: px(162), width: px(350) }]}>
          {[0, 1, 2, 3, 4, 5].map((i) => <View key={i} style={[styles.segment, { width: px(53), height: px(5), borderRadius: px(3), backgroundColor: i < 3 ? colors.green : colors.border }]} />)}
        </View>
        <Text style={[styles.title, { left: px(20), top: px(180), fontSize: px(22) }]}>Sopa de letras</Text>
        <Text style={[styles.body, { left: px(20), top: px(214), width: px(330), fontSize: px(14), lineHeight: px(20) }]}>Encuentra las seis palabras de tus lecciones completadas.</Text>

        <View style={[styles.card, { left: px(14), top: px(270), width: px(362), height: px(680), borderRadius: px(20) }]}>
          <View style={[styles.grid, { left: px(16), top: px(18) }]}>
            {GRID.map((row, r) => (
              <View key={r} style={{ flexDirection: 'row' }}>
                {row.map((letter, c) => (
                  <View key={c} style={[styles.cell, { width: px(36), height: px(36), borderRadius: px(9), backgroundColor: r === 3 && c >= 2 && c <= 7 ? '#CDEBD8' : colors.background, margin: px(1) }]}>
                    <Text style={{ fontFamily: fontFamily.semibold, fontSize: px(15), color: colors.ink }}>{letter}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
          <View style={[styles.wordRow, { left: px(18), top: px(362), width: px(330) }]}>
            {FOUND.map((w) => <FoundWord key={w} label={w} found />)}
          </View>
          <View style={[styles.wordRow, { left: px(18), top: px(402), width: px(330) }]}>
            {PENDING.map((w) => <FoundWord key={w} label={w} />)}
          </View>
          <View style={[styles.help, { left: px(24), top: px(468), width: px(215), height: px(100), borderRadius: px(50) }]}>
            <Text style={[styles.helpTitle, { fontSize: px(14) }]}>¡Tú puedes!</Text>
            <Text style={[styles.helpBody, { fontSize: px(12), lineHeight: px(17), marginTop: px(4) }]}>Busca seis palabras para superar este repaso.</Text>
          </View>
          <TapiMascot mood="feliz" size={px(190)} style={{ position: 'absolute', left: px(200), bottom: px(-8) }} label="Tapi en la sopa de letras" />
        </View>

        <View style={[styles.dots, { top: px(968) }]}>
          {[1, 2, 3].map((n) => <View key={n} style={[styles.dot, { backgroundColor: n === 2 ? colors.green : colors.border }]} />)}
        </View>
        <TouchableOpacity accessibilityRole="button" onPress={() => navigation.goBack()} style={[styles.secondary, { left: px(20), top: px(1000), width: px(170), height: px(51), borderRadius: px(26) }]}>
          <Text style={[styles.secondaryText, { fontSize: px(15) }]}>‹ Volver</Text>
        </TouchableOpacity>
        <TouchableOpacity accessibilityRole="button" onPress={() => navigation.navigate('AssessmentResult', { variant: 'sopa-passed' })} style={[styles.primary, { left: px(198), top: px(1000), width: px(172), height: px(51), borderRadius: px(26) }]}>
          <Text style={[styles.primaryText, { fontSize: px(15) }]}>Continuar ›</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

function FoundWord({ label, found }: { label: string; found?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 14, paddingHorizontal: 9, paddingVertical: 5, marginRight: 6, marginBottom: 6 }}>
      <View style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: found ? colors.green : colors.surface, borderWidth: found ? 0 : 1.5, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' }}>
        {found && <Svg width={10} height={10} viewBox="0 0 12 12" fill="none"><Path d="m2 6 2.5 2.5L10 3" stroke={colors.surface} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>}
      </View>
      <Text style={{ fontFamily: fontFamily.regular, fontSize: 12, color: colors.ink }}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.background },
  scrollContent: { alignItems: 'center' },
  canvas: { backgroundColor: colors.background, overflow: 'hidden' },
  back: { position: 'absolute', backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  logo: { position: 'absolute' },
  context: { position: 'absolute', color: colors.inkMuted, fontFamily: fontFamily.regular },
  chip: { position: 'absolute', backgroundColor: '#EBF8F2' },
  count: { position: 'absolute', color: colors.ink, fontFamily: fontFamily.semibold },
  segments: { position: 'absolute', flexDirection: 'row', justifyContent: 'space-between' },
  segment: {},
  title: { position: 'absolute', color: colors.ink, fontFamily: fontFamily.extrabold },
  body: { position: 'absolute', color: colors.inkMuted, fontFamily: fontFamily.regular },
  card: { position: 'absolute', backgroundColor: colors.surface, overflow: 'hidden' },
  grid: { position: 'absolute' },
  cell: { alignItems: 'center', justifyContent: 'center' },
  wordRow: { position: 'absolute', flexDirection: 'row', flexWrap: 'wrap' },
  help: { position: 'absolute', backgroundColor: '#EBF8F2', paddingHorizontal: 16, paddingVertical: 14 },
  helpTitle: { color: colors.ink, fontFamily: fontFamily.bold },
  helpBody: { color: colors.inkMuted, fontFamily: fontFamily.regular },
  dots: { position: 'absolute', left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  secondary: { position: 'absolute', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { color: colors.ink, fontFamily: fontFamily.semibold },
  primary: { position: 'absolute', backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  primaryText: { color: colors.surface, fontFamily: fontFamily.semibold },
});
