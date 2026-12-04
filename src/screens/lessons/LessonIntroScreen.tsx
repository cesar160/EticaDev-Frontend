import { useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import BrandLogo from '../../components/common/BrandLogo';
import LessonLoadState from '../../components/common/LessonLoadState';
import TapiMascot from '../../components/mascot/TapiMascot';
import { apiConfigured, errorMessage } from '../../api/httpClient';
import { readLesson, readRules, type LearningRules, type LessonDetail } from '../../api/content';
import { colors, fontFamily, frame } from '../../theme';
import type { RootScreenProps } from '../../navigation/types';
import UserAvatar from '../../components/common/UserAvatar';

/** Frame `Leccion.png` (390x~850). Textos literales de Figma con datos del servidor cuando están disponibles. */
export default function LessonIntroScreen({ route }: RootScreenProps<'LessonIntro'>) {
  const navigation = useNavigation<RootScreenProps<'LessonIntro'>['navigation']>();
  const { lessonId, levelTitle, totalLessons } = route.params ?? {};
  const [lesson, setLesson] = useState<LessonDetail>();
  const [rules, setRules] = useState<LearningRules>();
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const [titleHeight, setTitleHeight] = useState(0);
  const [bodyHeight, setBodyHeight] = useState(0);
  const [chipsHeight, setChipsHeight] = useState(0);
  const [bubbleHeight, setBubbleHeight] = useState(0);

  useEffect(() => {
    setLesson(undefined);
    setRules(undefined);
    setError('');
    if (!apiConfigured || !lessonId) return;
    let active = true;
    Promise.all([readLesson(lessonId), readRules()])
      .then(([detail, learningRules]) => {
        if (!active) return;
        setLesson(detail);
        setRules(learningRules);
      })
      .catch(cause => { if (active) setError(errorMessage(cause)); });
    return () => { active = false; };
  }, [lessonId, retry]);

  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scale = Math.min(width, 490) / frame.referenceWidth;
  const px = (n: number) => n * scale;
  const baseCanvasHeight = Math.max(650, height - insets.top - insets.bottom - 16);
  const baseCardHeight = baseCanvasHeight - 58 - 180;
  const tapiSize = Math.min(260, baseCardHeight * 0.48);
  const bodyTop = Math.max(162, 72 + titleHeight / scale + 18);
  const chipsTop = Math.max(258, bodyTop + bodyHeight / scale + 18);
  const cardHeight = Math.max(baseCardHeight, chipsTop + chipsHeight / scale + Math.max(tapiSize, bubbleHeight / scale + 28) + 44);
  const canvasHeight = Math.max(baseCanvasHeight, 58 + cardHeight + 180);
  const startTop = 58 + cardHeight + 28;
  const backTop = startTop + 62;
  const tapiTop = cardHeight - tapiSize + 10;
  const bubbleTop = tapiTop + 8;
  const position = lesson?.position ?? 1;
  const minutes = lesson?.estimatedMinutes ?? 5;
  const xp = rules?.rewards.lessonFirstPassXp ?? 100;
  const failureCost = rules?.energy.failureCost ?? 1;

  if (!lesson) {
    return <LessonLoadState title="Lección" message={error || (!apiConfigured ? 'No hay conexión con la API.' : !lessonId ? 'Selecciona una lección desde el menú.' : undefined)}
      onRetry={apiConfigured && lessonId && error ? () => setRetry(n => n + 1) : undefined}
      onBack={() => navigation.navigate('Levels')} />;
  }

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

          <Text style={[styles.context, { left: px(18), top: px(18), fontSize: px(12) }]}>
            {levelTitle ?? 'Nivel 1 Fundamentos éticos'}
          </Text>
          <View style={[styles.chipLabel, { left: px(18), top: px(40), paddingHorizontal: px(10), paddingVertical: px(5), borderRadius: px(8) }]}>
            <Text style={{ color: colors.greenDeep, fontFamily: fontFamily.semibold, fontSize: px(12) }}>
              Lección {position}{totalLessons ? ` de ${totalLessons}` : ''}
            </Text>
          </View>

          <Text
            onLayout={event => setTitleHeight(event.nativeEvent.layout.height)}
            style={[styles.title, { left: px(18), top: px(72), width: px(320), fontSize: px(25), lineHeight: px(31) }]}
          >
            {lesson?.title ?? 'Que es la etica en el desarrollo de software?'}
          </Text>
          <Text
            onLayout={event => setBodyHeight(event.nativeEvent.layout.height)}
            style={[styles.body, { left: px(18), top: px(bodyTop), width: px(320), fontSize: Math.max(14, px(14)), lineHeight: Math.max(20, px(20)) }]}
          >
            {lesson?.sections[0]?.body
              ?? 'En esta lección aprenderás que significa actuar éticamente al desarrollar software y por que tus decisiones pueden impactar a otras personas'}
          </Text>

          <View
            onLayout={event => setChipsHeight(event.nativeEvent.layout.height)}
            style={[styles.metaRow, { left: px(18), top: px(chipsTop), width: px(320), gap: px(6) }]}
          >
            <MetaChip icon="clock" label={`${minutes} min`} />
            <MetaChip icon="doc" label={lesson.activityType === 'WORD_SEARCH' ? 'Sopa de letras' : lesson.activityType === 'HANGMAN' ? 'Ahorcado' : 'Quiz'} />
            <MetaChip icon="star" label={`+${xp} pts`} />
            <MetaChip icon="energy" label={`${failureCost} energía`} />
          </View>

          <View onLayout={event => setBubbleHeight(event.nativeEvent.layout.height)}
            style={[styles.bubble, { left: px(192), top: px(bubbleTop), width: px(150), minHeight: px(84), borderRadius: px(14), paddingHorizontal: px(12), paddingVertical: px(10) }]}>
            <Text style={{ color: colors.greenDeep, fontFamily: fontFamily.semibold, fontSize: Math.max(13, px(13)), lineHeight: Math.max(18, px(18)), textAlign: 'center' }}>
              {'Vamos a comenzar\ncon lo básico'}
            </Text>
            <View style={[styles.tail, { left: px(16), bottom: px(-7) }]} />
          </View>

          <TapiMascot
            mood="saludando"
            size={px(tapiSize)}
            style={{ position: 'absolute', left: px(18), top: px(tapiTop) }}
            label="Tapi saluda al iniciar la lección"
          />
        </View>

        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Comenzar lección"
          onPress={() => navigation.navigate('LessonContent', { step: 1, lessonId, levelTitle, totalLessons })}
          style={[styles.start, { left: px(20), top: px(startTop), width: px(350), minHeight: 48, height: px(52), borderRadius: px(26) }]}
        >
          <Svg width={px(12)} height={px(12)} viewBox="0 0 14 14" fill="none"><Path d="M4 2.5 11 7l-7 4.5v-9Z" fill={colors.surface} /></Svg>
          <Text style={[styles.startText, { fontSize: px(16) }]}>Comenzar leccion</Text>
        </TouchableOpacity>
        <TouchableOpacity accessibilityRole="button" onPress={() => navigation.goBack()} style={[styles.backTextWrap, { top: px(backTop), left: px(20), right: px(20) }]}>
          <Text style={[styles.backText, { fontSize: px(14) }]}>Volver</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
    </SafeAreaView>
  );
}

function MetaChip({ icon, label }: { icon: 'clock' | 'doc' | 'star' | 'energy'; label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: colors.mintWash, borderRadius: 14, paddingHorizontal: 9, paddingVertical: 6, gap: 4 }}>
      <Svg width={12} height={12} viewBox="0 0 24 24" fill="none">
        {icon === 'clock' && <><Path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z" stroke={colors.greenDeep} strokeWidth={2} /><Path d="M12 7v5l3.5 2" stroke={colors.greenDeep} strokeWidth={2} strokeLinecap="round" /></>}
        {icon === 'doc' && <><Path d="M7 3h7l4 4v14H7V3Z" stroke={colors.greenDeep} strokeWidth={2} strokeLinejoin="round" /><Path d="M14 3v4h4" stroke={colors.greenDeep} strokeWidth={2} /></>}
        {icon === 'star' && <Path d="m12 3 2.6 5.6 6 .8-4.4 4.2 1.1 6L12 16.8 6.7 19.6l1.1-6L3.4 9.4l6-.8L12 3Z" stroke={colors.greenDeep} strokeWidth={2} strokeLinejoin="round" />}
        {icon === 'energy' && <Path d="M13 2 5 14h6l-1 8 8-12h-6l1-8Z" stroke={colors.greenDeep} strokeWidth={2} strokeLinejoin="round" />}
      </Svg>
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
  metaRow: { position: 'absolute', flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
  bubble: { position: 'absolute', backgroundColor: '#EBF8F2', alignItems: 'center', justifyContent: 'center' },
  tail: { position: 'absolute', width: 0, height: 0, borderLeftWidth: 7, borderRightWidth: 7, borderTopWidth: 7, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: '#EBF8F2' },
  start: { position: 'absolute', backgroundColor: colors.navy, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  startText: { color: colors.surface, fontFamily: fontFamily.semibold },
  backTextWrap: { position: 'absolute', alignItems: 'center' },
  backText: { color: colors.ink, fontFamily: fontFamily.semibold },
});
