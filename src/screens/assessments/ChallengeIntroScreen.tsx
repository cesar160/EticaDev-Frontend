import { useEffect, useRef, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { readRules, type LearningRules } from '../../api/content';
import { prepareLevelChallenge } from '../../api/assessments';
import { apiConfigured, errorMessage } from '../../api/httpClient';
import BrandLogo from '../../components/common/BrandLogo';
import TapiMascot from '../../components/mascot/TapiMascot';
import { colors, fontFamily, frame } from '../../theme';
import type { RootScreenProps } from '../../navigation/types';
import UserAvatar from '../../components/common/UserAvatar';

/** Frame `Desafío de nivel · Introducción.png` (390x~1010). Textos literales de Figma. */
export default function ChallengeIntroScreen({ route, navigation }: RootScreenProps<'ChallengeIntro'>) {
  const levelId = route.params?.levelId ?? '';
  const levelTitle = route.params?.levelTitle ?? 'Nivel 1 Fundamentos éticos';
  const [rules, setRules] = useState<LearningRules>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const startingRef = useRef(false);

  useEffect(() => {
    if (!apiConfigured) return;
    let active = true;
    readRules()
      .then(data => { if (active) setRules(data); })
      .catch(cause => { if (active) setError(errorMessage(cause)); });
    return () => { active = false; };
  }, []);

  async function start() {
    if (startingRef.current) return;
    if (!apiConfigured || !levelId) {
      setError('Se necesita un nivel del servidor para iniciar el desafío.');
      return;
    }
    startingRef.current = true;
    setBusy(true);
    setError('');
    try {
      const session = await prepareLevelChallenge(levelId);
      navigation.navigate('Challenge', { session, levelTitle });
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      startingRef.current = false;
      setBusy(false);
    }
  }

  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scale = Math.min(width, 490) / frame.referenceWidth;
  const px = (n: number) => n * scale;
  const canvasHeight = Math.max(700, height - insets.top - insets.bottom - 16);
  const cardHeight = canvasHeight - 120 - 180;
  const startTop = 120 + cardHeight + 28;
  const backTop = startTop + 62;
  const tapiSize = Math.min(280, cardHeight * 0.48);
  const tapiTop = cardHeight - tapiSize + 10;
  const bubbleTop = tapiTop + 20;
  const total = rules?.levelChallenge.totalItems ?? 8;
  const minimum = rules?.levelChallenge.minCorrect ?? 6;
  const xp = rules?.rewards.challengeFirstPassXp ?? 200;
  const failureCost = rules?.energy.failureCost ?? 1;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
    <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
      <View style={[styles.canvas, { width: px(390), height: px(canvasHeight) }]}>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Volver" onPress={() => navigation.goBack()} style={[styles.back, { left: px(18), top: px(54), width: px(38), height: px(38), borderRadius: px(19) }]}>
          <SvgArrow scale={scale} />
        </TouchableOpacity>
        <View style={[styles.logo, { left: px(76), top: px(62) }]}><BrandLogo scale={scale} /></View>
        <UserAvatar style={{ position: 'absolute', right: px(18), top: px(55), width: px(38), height: px(40), borderRadius: px(19) }} />

        <View style={[styles.card, { left: px(14), top: px(120), width: px(362), height: px(cardHeight), borderRadius: px(20) }]}>
          <View style={[styles.wave, { width: px(150), height: px(150), right: px(-40), bottom: px(-40), borderRadius: px(75) }]} />
          <Text style={[styles.context, { left: px(18), top: px(24), fontSize: px(14) }]}>{levelTitle}</Text>
          <View style={[styles.chip, { left: px(18), top: px(52), paddingHorizontal: px(10), paddingVertical: px(5), borderRadius: px(8) }]}>
            <Text style={{ color: colors.greenDeep, fontFamily: fontFamily.semibold, fontSize: px(13) }}>Desafío final</Text>
          </View>
          <Text style={[styles.title, { left: px(18), top: px(96), width: px(320), fontSize: px(32), lineHeight: px(38) }]}>
            Demuestra lo que aprendiste
          </Text>
          <Text style={[styles.body, { left: px(18), top: px(200), width: px(320), fontSize: px(15), lineHeight: px(21) }]}>
            {`Responde ${total} preguntas sobre las cuatro lecciones del nivel. Necesitas al menos ${minimum} aciertos para probar el desafío y avanzar.`}
          </Text>

          <View style={[styles.metaRow, { left: px(18), top: px(310), gap: px(6) }]}>
            <MetaChip label="Quiz" />
            <MetaChip label={`1° +${xp} XP`} />
            <MetaChip label={`−${failureCost} si fallas`} />
          </View>

          <View style={[styles.bubble, { left: px(238), top: px(bubbleTop), width: px(116), height: px(64), borderRadius: px(14) }]}>
            <Text style={{ color: colors.greenDeep, fontFamily: fontFamily.semibold, fontSize: px(10), textAlign: 'center' }}>
              {'¡Tú puedes!\nConfía en ti'}
            </Text>
            <View style={[styles.tail, { left: px(16), bottom: px(-7) }]} />
          </View>

          <TapiMascot
            mood="saludando"
            size={px(tapiSize)}
            style={{ position: 'absolute', left: px(18), top: px(tapiTop) }}
            label="Tapi anima a comenzar el desafío"
          />
        </View>

        {!!error && <Text accessibilityRole="alert" style={[styles.error, { top: px(startTop - 20), left: px(20), right: px(20) }]}>{error}</Text>}

        <TouchableOpacity accessibilityRole="button" disabled={busy} onPress={start} style={[styles.start, { left: px(20), top: px(startTop), width: px(350), height: px(54), borderRadius: px(27) }]}>
          <View style={[styles.play, { width: px(22), height: px(22), borderRadius: px(11) }]}>
            <Svg width={px(12)} height={px(12)} viewBox="0 0 14 14" fill="none"><Path d="M4 2.5 11 7l-7 4.5v-9Z" fill={colors.surface} /></Svg>
          </View>
          <Text style={[styles.startText, { fontSize: px(17) }]}>{busy ? 'Preparando desafío…' : 'Comenzar desafío'}</Text>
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
    <View style={{ backgroundColor: colors.mintWash, borderRadius: 14, paddingHorizontal: 10, paddingVertical: 6 }}>
      <Text style={{ color: colors.greenDeep, fontFamily: fontFamily.semibold, fontSize: 12 }}>{label}</Text>
    </View>
  );
}

function SvgArrow({ scale }: { scale: number }) {
  return (
    <Svg width={20 * scale} height={20 * scale} viewBox="0 0 24 24" fill="none">
      <Path d="m14.5 5-7 7 7 7" stroke={colors.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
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
  chip: { position: 'absolute', backgroundColor: colors.mintWash },
  title: { position: 'absolute', color: colors.ink, fontFamily: fontFamily.extrabold, letterSpacing: -0.6 },
  body: { position: 'absolute', color: colors.inkMuted, fontFamily: fontFamily.regular },
  metaRow: { position: 'absolute', flexDirection: 'row', alignItems: 'center' },
  bubble: { position: 'absolute', backgroundColor: '#EBF8F2', alignItems: 'center', justifyContent: 'center' },
  tail: { position: 'absolute', width: 0, height: 0, borderLeftWidth: 8, borderRightWidth: 8, borderTopWidth: 8, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: '#EBF8F2' },
  start: { position: 'absolute', backgroundColor: colors.navy, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  play: { backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center' },
  startText: { color: colors.surface, fontFamily: fontFamily.semibold },
  backTextWrap: { position: 'absolute', alignItems: 'center' },
  backText: { color: colors.ink, fontFamily: fontFamily.semibold },
  error: { position: 'absolute', color: '#C0392B', fontFamily: fontFamily.regular, textAlign: 'center', fontSize: 12 },
});
