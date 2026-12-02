import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import BrandLogo from '../../components/common/BrandLogo';
import TapiMascot from '../../components/mascot/TapiMascot';
import { colors, fontFamily, frame } from '../../theme';
import type { RootScreenProps } from '../../navigation/types';
import UserAvatar from '../../components/common/UserAvatar';

/** Frame `Quizz.png`: intro de la actividad final de la lección. */
export default function AssessmentIntroScreen() {
  const navigation = useNavigation<RootScreenProps<'AssessmentIntro'>['navigation']>();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scale = Math.min(width, 490) / frame.referenceWidth;
  const px = (n: number) => n * scale;
  const canvasHeight = Math.max(650, height - insets.top - insets.bottom - 16);
  const cardHeight = canvasHeight - 58 - 180;
  const startTop = 58 + cardHeight + 28;
  const backTop = startTop + 62;
  const tapiSize = Math.min(250, cardHeight * 0.48);
  const tapiTop = cardHeight - tapiSize + 10;
  const bubbleTop = tapiTop + 20;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
    <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
      <View style={[styles.canvas, { width: px(390), height: px(canvasHeight) }]}>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Volver" onPress={() => navigation.goBack()} style={[styles.back, { left: px(18), top: px(18), width: px(36), height: px(36), borderRadius: px(18) }]}>
          <Svg width={px(20)} height={px(20)} viewBox="0 0 24 24" fill="none"><Path d="m14.5 5-7 7 7 7" stroke={colors.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
        </TouchableOpacity>
        <View style={[styles.logo, { left: px(76), top: px(22) }]}><BrandLogo scale={scale} /></View>
        <UserAvatar style={{ position: 'absolute', right: px(18), top: px(18), width: px(36), height: px(38), borderRadius: px(18) }} />

        <View style={[styles.card, { left: px(14), top: px(58), width: px(362), height: px(cardHeight), borderRadius: px(20) }]}>
          <View style={[styles.wave, { width: px(150), height: px(150), right: px(-40), bottom: px(-40), borderRadius: px(75) }]} />
          <Text style={[styles.context, { left: px(18), top: px(18), fontSize: px(12) }]}>Nivel 1 Fundamentos éticos</Text>
          <View style={[styles.chipLabel, { left: px(18), top: px(40), paddingHorizontal: px(10), paddingVertical: px(5), borderRadius: px(8) }]}>
            <Text style={{ color: colors.greenDeep, fontFamily: fontFamily.semibold, fontSize: px(12) }}>Actividad final</Text>
          </View>
          <Text style={[styles.title, { left: px(18), top: px(72), width: px(320), fontSize: px(25), lineHeight: px(31) }]}>
            Pon a prueba lo que aprendiste
          </Text>
          <Text style={[styles.body, { left: px(18), top: px(162), width: px(320), fontSize: px(14), lineHeight: px(20) }]}>
            Responde este quiz para completar la lección y demostrar lo que aprendiste de los conceptos básicos de ética en el desarrollo de software.
          </Text>

          <View style={[styles.metaRow, { left: px(18), top: px(258), gap: px(6) }]}>
            <MetaChip label="5 min" />
            <MetaChip label="Quiz" />
            <MetaChip label="+100 pts" />
            <MetaChip label="1 energía" />
          </View>

          <View style={[styles.bubble, { left: px(238), top: px(bubbleTop), width: px(116), height: px(64), borderRadius: px(14) }]}>
            <Text style={{ color: colors.greenDeep, fontFamily: fontFamily.semibold, fontSize: px(10), textAlign: 'center' }}>
              {'Confía en lo que\naprendiste'}
            </Text>
            <View style={[styles.tail, { left: px(16), bottom: px(-7) }]} />
          </View>

          <TapiMascot mood="saludando" size={px(tapiSize)} style={{ position: 'absolute', left: px(18), top: px(tapiTop) }} label="Tapi te anima en la actividad" />
        </View>

        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Comenzar evaluación" onPress={() => navigation.navigate('Quiz', { variant: 'assessment' })} style={[styles.start, { left: px(20), top: px(startTop), width: px(350), height: px(52), borderRadius: px(26) }]}>
          <Svg width={px(12)} height={px(12)} viewBox="0 0 14 14" fill="none"><Path d="M4 2.5 11 7l-7 4.5v-9Z" fill={colors.surface} /></Svg>
          <Text style={[styles.startText, { fontSize: px(16) }]}>Comenzar evaluación</Text>
        </TouchableOpacity>
        <TouchableOpacity accessibilityRole="button" onPress={() => navigation.goBack()} style={[styles.backTextWrap, { top: px(backTop), left: px(20), right: px(20) }]}>
          <Text style={[styles.backText, { fontSize: px(14) }]}>Volver</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
    </SafeAreaView>
  );
}

function MetaChip({ label }: { label: string }) {
  return (
    <View style={{ backgroundColor: colors.mintWash, borderRadius: 14, paddingHorizontal: 9, paddingVertical: 6 }}>
      <Text style={{ color: colors.greenDeep, fontFamily: fontFamily.semibold, fontSize: 11 }}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1, backgroundColor: colors.background },
  scrollContent: { alignItems: 'center' },
  canvas: { backgroundColor: colors.background, overflow: 'hidden' },
  back: { position: 'absolute', backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  logo: { position: 'absolute' },
  card: { position: 'absolute', backgroundColor: colors.surface, overflow: 'hidden' },
  wave: { position: 'absolute', backgroundColor: '#EBF8F2' },
  context: { position: 'absolute', color: colors.inkMuted, fontFamily: fontFamily.regular },
  chipLabel: { position: 'absolute', backgroundColor: colors.mintWash },
  title: { position: 'absolute', color: colors.ink, fontFamily: fontFamily.extrabold, letterSpacing: -0.6 },
  body: { position: 'absolute', color: colors.inkMuted, fontFamily: fontFamily.regular },
  metaRow: { position: 'absolute', flexDirection: 'row', alignItems: 'center' },
  bubble: { position: 'absolute', backgroundColor: '#EBF8F2', alignItems: 'center', justifyContent: 'center' },
  tail: { position: 'absolute', width: 0, height: 0, borderLeftWidth: 7, borderRightWidth: 7, borderTopWidth: 7, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: '#EBF8F2' },
  start: { position: 'absolute', backgroundColor: colors.navy, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  startText: { color: colors.surface, fontFamily: fontFamily.semibold },
  backTextWrap: { position: 'absolute', alignItems: 'center' },
  backText: { color: colors.ink, fontFamily: fontFamily.semibold },
});
