import { Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useNavigation } from '@react-navigation/native';
import BrandLogo from '../../components/common/BrandLogo';
import TapiMascot from '../../components/mascot/TapiMascot';
import { colors, fontFamily, frame } from '../../theme';
import type { RootScreenProps } from '../../navigation/types';

/** Introducción de lección del frame `Leccion.png` (390x949). */
export default function LessonIntroScreen() {
  const navigation = useNavigation<RootScreenProps<'LessonIntro'>['navigation']>();
  const { width } = useWindowDimensions();
  const scale = Math.min(width, 490) / frame.referenceWidth;
  const px = (n: number) => n * scale;
  const demo = (what: string) => Alert.alert('Demo', `${what} se conectará a la API.`);

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
      <View style={[styles.canvas, { width: px(390), height: px(949) }]}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Volver"
          onPress={() => navigation.goBack()}
          style={[styles.back, { left: px(18), top: px(54), width: px(38), height: px(38), borderRadius: px(19) }]}
        >
          <PathArrow />
        </TouchableOpacity>
        <View style={[styles.logo, { left: px(76), top: px(62) }]}>
          <BrandLogo scale={scale} />
        </View>
        <Image
          source={require('../../../assets/avatar.png')}
          style={{ position: 'absolute', right: px(18), top: px(55), width: px(38), height: px(40), borderRadius: px(19) }}
        />

        <View style={[styles.card, { left: px(20), top: px(111), width: px(350), height: px(653), borderRadius: px(20) }]}>
          <View style={[styles.wave, { width: px(150), height: px(130), right: px(-28), bottom: px(-42), borderRadius: px(75) }]} />
          <Text style={[styles.context, { left: px(18), top: px(36), fontSize: px(14) }]}>Nivel 1 Fundamentos éticos</Text>
          <View style={[styles.chip, { left: px(18), top: px(62), paddingHorizontal: px(10), paddingVertical: px(5), borderRadius: px(8) }]}>
            <Text style={{ color: colors.greenDeep, fontFamily: fontFamily.semibold, fontSize: px(13) }}>Leccion 1</Text>
          </View>
          <Text style={[styles.title, { left: px(18), top: px(111), width: px(314), fontSize: px(30), lineHeight: px(36) }]}>
            Que es la etica en el desarrollo de software?
          </Text>
          <Text style={[styles.body, { left: px(18), top: px(238), width: px(280), fontSize: px(15), lineHeight: px(21) }]}>
            En esta lección aprenderás que significa actuar éticamente al desarrollar software y por que tus decisiones pueden impactar a otras personas
          </Text>

          <View style={[styles.metaRow, { left: px(18), top: px(359), gap: px(6) }]}>
            <MetaChip label="5 min" />
            <MetaChip label="Quiz" />
            <MetaChip label="+100 pts" />
            <MetaChip label="1 energía" />
          </View>

          <TapiMascot
            mood="saludando"
            size={px(297)}
            style={{ position: 'absolute', left: px(37), top: px(408) }}
            label="Tapi saluda al iniciar la lección"
          />
          <View style={[styles.bubble, { left: px(187), top: px(424), width: px(153), height: px(62), borderRadius: px(16) }]}>
            <Text style={{ color: colors.greenDeep, fontFamily: fontFamily.semibold, fontSize: px(13), textAlign: 'center' }}>
              Vamos a comenzar con lo básico
            </Text>
            <Svg width={px(16)} height={px(12)} viewBox="0 0 16 12" fill="none" style={{ position: 'absolute', left: px(14), bottom: px(-8) }}>
              <Path d="M2 0h12L2 11Z" fill="#EBF8F2" />
            </Svg>
          </View>
        </View>

        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Comenzar leccion"
          onPress={() => navigation.navigate('LessonContent', { step: 1 })}
          style={[styles.start, { left: px(20), top: px(815), width: px(350), height: px(53), borderRadius: px(26) }]}
        >
          <Svg width={px(14)} height={px(14)} viewBox="0 0 14 14" fill="none">
            <Path d="M4 2.5 11 7l-7 4.5v-9Z" fill={colors.surface} />
          </Svg>
          <Text style={[styles.startText, { fontSize: px(18) }]}>Comenzar leccion</Text>
        </TouchableOpacity>
        <TouchableOpacity accessibilityRole="button" onPress={() => navigation.goBack()} style={[styles.backTextWrap, { top: px(885), left: px(20), right: px(20) }]}>
          <Text style={[styles.backText, { fontSize: px(14) }]}>Volver</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

function MetaChip({ label }: { label: string }) {
  return (
    <View style={{ backgroundColor: '#EBF8F2', borderRadius: 14, paddingHorizontal: 10, paddingVertical: 6, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
      <Text style={{ color: colors.greenDeep, fontFamily: fontFamily.semibold, fontSize: 12 }}>{label}</Text>
    </View>
  );
}
function PathArrow() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path d="m14.5 5-7 7 7 7" stroke={colors.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.background },
  scrollContent: { alignItems: 'center' },
  canvas: { backgroundColor: colors.background, overflow: 'hidden' },
  back: { position: 'absolute', backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  logo: { position: 'absolute' },
  card: { position: 'absolute', backgroundColor: colors.surface, overflow: 'hidden' },
  wave: { position: 'absolute', backgroundColor: '#EBF8F2' },
  context: { position: 'absolute', color: colors.inkMuted, fontFamily: fontFamily.regular },
  chip: { position: 'absolute', backgroundColor: '#EBF8F2' },
  title: { position: 'absolute', color: colors.ink, fontFamily: fontFamily.extrabold, letterSpacing: -0.6 },
  body: { position: 'absolute', color: colors.inkMuted, fontFamily: fontFamily.regular },
  metaRow: { position: 'absolute', flexDirection: 'row', alignItems: 'center' },
  bubble: { position: 'absolute', backgroundColor: '#EBF8F2', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10 },
  start: { position: 'absolute', backgroundColor: colors.ink, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  startText: { color: colors.surface, fontFamily: fontFamily.semibold },
  backTextWrap: { position: 'absolute', alignItems: 'center' },
  backText: { color: colors.ink, fontFamily: fontFamily.semibold },
});
