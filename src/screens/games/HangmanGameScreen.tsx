import { ScrollView, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import BrandLogo from '../../components/common/BrandLogo';
import TapiMascot from '../../components/mascot/TapiMascot';
import { colors, fontFamily, frame } from '../../theme';
import type { RootScreenProps } from '../../navigation/types';

const LETTERS = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('');
const USED = new Set(['C', 'E', 'I', 'P', 'R', 'V']);

/** Partida de ahorcado del frame `Repaso · Ahorcado · Partida.png` (390x1016). */
export default function HangmanGameScreen({ navigation }: RootScreenProps<'HangmanGame'>) {
  const { width } = useWindowDimensions();
  const scale = Math.min(width, 490) / frame.referenceWidth;
  const px = (n: number) => n * scale;

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
      <View style={[styles.canvas, { width: px(390), height: px(1016) }]}>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Volver" onPress={() => navigation.goBack()} style={[styles.back, { left: px(18), top: px(54), width: px(38), height: px(38), borderRadius: px(19) }]}>
          <Svg width={px(20)} height={px(20)} viewBox="0 0 24 24" fill="none"><Path d="m14.5 5-7 7 7 7" stroke={colors.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
        </TouchableOpacity>
        <View style={[styles.logo, { left: px(76), top: px(61) }]}><BrandLogo scale={scale} /></View>

        <Text style={[styles.context, { left: px(20), top: px(105), fontSize: px(12) }]}>Repaso general</Text>
        <View style={[styles.chip, { left: px(20), top: px(126), paddingHorizontal: px(10), paddingVertical: px(5), borderRadius: px(8) }]}>
          <Text style={{ color: colors.greenDeep, fontFamily: fontFamily.semibold, fontSize: px(12) }}>Juego de repaso</Text>
        </View>
        <Text style={[styles.title, { left: px(20), top: px(170), fontSize: px(22) }]}>Palabra 1 de 5</Text>
        <Text style={[styles.body, { left: px(20), top: px(208), width: px(320), fontSize: px(14), lineHeight: px(20) }]}>Adivina el concepto relacionado con la ética en TI.</Text>

        <View style={[styles.card, { left: px(14), top: px(280), width: px(362), height: px(620), borderRadius: px(20) }]}>
          <View style={[styles.gallow, { left: px(16), top: px(18), width: px(185), height: px(110), borderRadius: px(16) }]}>
            <Svg width={px(140)} height={px(90)} viewBox="0 0 140 90" fill="none">
              <Path d="M20 82h100M40 82V12h70M40 12h60v14" stroke={colors.ink} strokeWidth={3} strokeLinecap="round" />
              <Path d="M100 26a9 9 0 1 0 18 0 9 9 0 0 0-18 0Z" stroke={colors.ink} strokeWidth={2.5} />
            </Svg>
          </View>
          <View style={[styles.attempts, { right: px(16), top: px(30), width: px(128), height: px(70), borderRadius: px(16) }]}>
            <Text style={{ color: colors.greenDeep, fontFamily: fontFamily.semibold, fontSize: px(13) }}>Intentos</Text>
            <Text style={{ color: colors.ink, fontFamily: fontFamily.extrabold, fontSize: px(18) }}>5 de 6</Text>
          </View>

          <View style={[styles.slots, { left: px(20), top: px(148), width: px(322) }]}>
            {'PR_VACIDAD'.split('').map((letter, i) => (
              <View key={i} style={[styles.slot, { width: px(28), height: px(40), borderRadius: px(8), borderColor: letter === '_' ? colors.green : colors.border }]}>
                {letter !== '_' && <Text style={{ fontFamily: fontFamily.semibold, fontSize: px(16), color: colors.ink }}>{letter}</Text>}
              </View>
            ))}
          </View>

          <View style={[styles.keyboard, { left: px(16), top: px(210), width: px(330) }]}>
            {[LETTERS.slice(0, 10), LETTERS.slice(10, 17), LETTERS.slice(17)].map((row, r) => (
              <View key={r} style={{ flexDirection: 'row', justifyContent: 'center', gap: px(5), marginBottom: px(6) }}>
                {row.map((letter) => (
                  <View key={letter} style={[styles.key, { width: px(27), height: px(32), borderRadius: px(8), backgroundColor: USED.has(letter) ? colors.green : colors.border }]}>
                    <Text style={{ fontFamily: fontFamily.semibold, fontSize: px(13), color: USED.has(letter) ? colors.surface : colors.ink }}>{letter}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>

          <View style={[styles.help, { left: px(24), top: px(370), width: px(215), height: px(100), borderRadius: px(50) }]}>
            <Text style={[styles.helpTitle, { fontSize: px(14) }]}>¡Tú puedes!</Text>
            <Text style={[styles.helpBody, { fontSize: px(12), lineHeight: px(17), marginTop: px(4) }]}>Piensa en el concepto que protege los datos personales.</Text>
          </View>
          <TapiMascot mood="feliz" size={px(190)} style={{ position: 'absolute', left: px(200), bottom: px(-8) }} label="Tapi en el ahorcado" />
        </View>

        <View style={[styles.dots, { top: px(920) }]}>
          {[1, 2, 3].map((n) => <View key={n} style={[styles.dot, { backgroundColor: n === 2 ? colors.green : colors.border }]} />)}
        </View>
        <TouchableOpacity accessibilityRole="button" onPress={() => navigation.goBack()} style={[styles.secondary, { left: px(20), top: px(952), width: px(170), height: px(51), borderRadius: px(26) }]}>
          <Text style={[styles.secondaryText, { fontSize: px(15) }]}>‹ Volver</Text>
        </TouchableOpacity>
        <TouchableOpacity accessibilityRole="button" onPress={() => navigation.navigate('AssessmentResult', { variant: 'ahorcado-passed' })} style={[styles.primary, { left: px(198), top: px(952), width: px(172), height: px(51), borderRadius: px(26) }]}>
          <Text style={[styles.primaryText, { fontSize: px(15) }]}>Continuar ›</Text>
        </TouchableOpacity>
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
  context: { position: 'absolute', color: colors.inkMuted, fontFamily: fontFamily.regular },
  chip: { position: 'absolute', backgroundColor: '#EBF8F2' },
  title: { position: 'absolute', color: colors.ink, fontFamily: fontFamily.extrabold },
  body: { position: 'absolute', color: colors.inkMuted, fontFamily: fontFamily.regular },
  card: { position: 'absolute', backgroundColor: colors.surface, overflow: 'hidden' },
  gallow: { position: 'absolute', backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' },
  attempts: { position: 'absolute', backgroundColor: '#EBF8F2', alignItems: 'center', justifyContent: 'center' },
  slots: { position: 'absolute', flexDirection: 'row', gap: 3 },
  slot: { borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  keyboard: { position: 'absolute' },
  key: { alignItems: 'center', justifyContent: 'center' },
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
