import { useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import BrandLogo from '../../components/common/BrandLogo';
import LessonLoadState from '../../components/common/LessonLoadState';
import TapiMascot from '../../components/mascot/TapiMascot';
import type { TapiMood } from '../../components/mascot/tapiLogic';
import { apiConfigured, errorMessage } from '../../api/httpClient';
import { readLesson, type LessonDetail } from '../../api/content';
import { colors, fontFamily, frame } from '../../theme';
import type { RootScreenProps } from '../../navigation/types';
import UserAvatar from '../../components/common/UserAvatar';

type Step = 1 | 2 | 3;

const CONTENT: Record<Step, {
  height: number;
  cardHeight: number;
  dotsTop: number;
  buttonsTop: number;
  title: string;
  paragraphs: string[];
  example?: string;
  ideas?: string[];
  questionIntro?: string;
  questions?: string[];
  mood: TapiMood;
  bubble: boolean;
}> = {
  1: {
    height: 949, cardHeight: 605, dotsTop: 827, buttonsTop: 850,
    title: 'Que es la etica?',
    paragraphs: [
      'En esta lección aprenderás que significa actuar éticamente al desarrollar software y por que tus decisiones pueden impactar a otras personas',
      'En esta lección aprenderás que significa actuar éticamente al desarrollar software y por que tus decisiones pueden impactar a otras personas',
    ],
    example: 'En esta lección aprenderás que significa actuar éticamente al desarrollar software y por que tus decisiones pueden impactar.',
    mood: 'explicando', bubble: true,
  },
  2: {
    height: 1007, cardHeight: 657, dotsTop: 911, buttonsTop: 934,
    title: 'Lo mas importante',
    paragraphs: ['Antes de pasar a la actividad, repasa las ideas mas importantes de esta leccion'],
    ideas: [
      'La ética guía decisiones responsables en el desarrollo de software.',
      'El software puede afectar a personas, organizaciones y sociedad.',
      'La privacidad y la seguridad deben considerarse desde el diseño.',
      'Desarrollar con responsabilidad genera confianza y calidad.',
    ],
    mood: 'feliz', bubble: true,
  },
  3: {
    height: 1007, cardHeight: 608, dotsTop: 852, buttonsTop: 875,
    title: 'Ejemplos de la vida',
    paragraphs: ['Imagina que desarrollas una aplicación que recopila datos de los usuarios para ofrecer un mejor servicio.'],
    questionIntro: 'Esto nos invita a preguntarnos:',
    questions: [
      '¿Es necesario recopilar estos datos?',
      '¿Cómo se protegerá su privacidad?',
      '¿Se usará la información de manera responsable?',
    ],
    mood: 'pensando', bubble: false,
  },
};

/** Contenidos 1–3 de la lección, según los frames `Leccion 1/4/3.png`. */
export default function LessonContentScreen({ route, navigation }: RootScreenProps<'LessonContent'>) {
  const { lessonId, levelTitle, totalLessons } = route.params ?? {};
  const step = route.params?.step ?? 1;
  const [lesson, setLesson] = useState<LessonDetail>();
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const [titleHeight, setTitleHeight] = useState(0);
  const [paragraphsHeight, setParagraphsHeight] = useState(0);
  const [detailHeight, setDetailHeight] = useState(0);
  const [bubbleHeight, setBubbleHeight] = useState(0);

  function goToAssessmentIntro() {
    if (!lessonId) {
      setError('Selecciona una lección desde el menú para responder su evaluación.');
      return;
    }
    navigation.navigate('AssessmentIntro', {
      lessonId,
      levelTitle: levelTitle ?? 'Nivel 1',
      totalLessons,
    });
  }

  useEffect(() => {
    setLesson(undefined);
    setError('');
    if (!apiConfigured || !lessonId) return;
    let active = true;
    readLesson(lessonId)
      .then(detail => { if (active) setLesson(detail); })
      .catch(cause => { if (active) setError(errorMessage(cause)); });
    return () => { active = false; };
  }, [lessonId, retry]);

  const section = lesson?.sections[step - 1];
  const data = lesson && section ? {
    ...CONTENT[step],
    title: section.title,
    paragraphs: section.body ? [section.body] : [],
    example: undefined,
    ideas: step === 2 ? section.bullets : undefined,
    questionIntro: step === 3 && section.bullets?.length ? 'Ideas clave' : undefined,
    questions: step === 3 ? section.bullets : undefined,
  } : CONTENT[step];
  const progressPercent = Math.round(((lesson?.position ?? 1) / (totalLessons ?? 4)) * 100);
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scale = Math.min(width, 490) / frame.referenceWidth;
  const px = (n: number) => n * scale;
  const paragraphsTop = Math.max(110, 57 + titleHeight / scale + 18);
  const detailBaseTop = data.example ? 288 : data.ideas ? 172 : 190;
  const detailTop = Math.max(detailBaseTop, paragraphsTop + paragraphsHeight / scale + 18);
  const contentBottom = data.example || data.ideas || data.questionIntro
    ? detailTop + detailHeight / scale
    : paragraphsTop + paragraphsHeight / scale;
  const requiredCardHeight = contentBottom + Math.max(240, bubbleHeight / scale + 145);
  const extra = Math.max(0, height - insets.top - insets.bottom - 16 - data.height, requiredCardHeight - data.cardHeight);
  const canvasHeight = data.height + extra;
  const cardHeight = data.cardHeight + extra;
  const dotsTop = data.dotsTop + extra;
  const buttonsTop = data.buttonsTop + extra;

  if (!section) {
    return <LessonLoadState title="Contenido de la lección"
      message={error || (!apiConfigured ? 'No hay conexión con la API.' : !lessonId ? 'Selecciona una lección desde el menú.' : lesson ? 'Esta sección no está disponible.' : undefined)}
      onRetry={apiConfigured && lessonId && (error || lesson) ? () => setRetry(n => n + 1) : undefined}
      onBack={() => navigation.navigate('Levels')} />;
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
    <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
      <View style={[styles.canvas, { width: px(390), height: px(canvasHeight) }]}>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Volver" onPress={() => navigation.goBack()} style={[styles.back, { left: px(18), top: px(59), width: px(38), height: px(38), borderRadius: px(19) }]}>
          <Svg width={px(20)} height={px(20)} viewBox="0 0 24 24" fill="none">
            <Path d="m14.5 5-7 7 7 7" stroke={colors.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
        </TouchableOpacity>
        <View style={[styles.logo, { left: px(76), top: px(66) }]}><BrandLogo scale={scale} /></View>
        <UserAvatar style={{ position: 'absolute', right: px(18), top: px(60), width: px(38), height: px(40), borderRadius: px(19) }} />

        <Text style={[styles.levelTitle, { left: px(20), top: px(113), fontSize: px(14) }]}>{levelTitle ?? 'Nivel 1'}</Text>
        <Text style={[styles.caption, { left: px(20), top: px(133), fontSize: px(12) }]}>Contenido de la lección</Text>
        <Text style={[styles.caption, { right: px(20), top: px(118), fontSize: px(12) }]}>{lesson?.position ?? 1}/{totalLessons ?? 4} lecciones</Text>
         <View style={[styles.track, { left: px(20), top: px(160), width: px(300), height: px(6), borderRadius: px(3) }]}>
          <View style={{ width: `${progressPercent}%`, height: '100%', backgroundColor: colors.green, borderRadius: px(3) }} />
        </View>
        <Text style={[styles.caption, { right: px(20), top: px(156), fontSize: px(11) }]}>{progressPercent}%</Text>

        <View style={[styles.card, { left: px(14), top: px(177), width: px(362), height: px(cardHeight), borderRadius: px(20) }]}>
          <View style={[styles.chip, { left: px(18), top: px(16), paddingHorizontal: px(10), paddingVertical: px(5), borderRadius: px(8) }]}>
            <Text style={{ color: colors.greenDeep, fontFamily: fontFamily.semibold, fontSize: px(13) }}>Lección {lesson?.position ?? 1}</Text>
          </View>
          <Text onLayout={event => setTitleHeight(event.nativeEvent.layout.height)} style={[styles.title, { left: px(18), top: px(57), width: px(320), fontSize: px(24), lineHeight: px(30) }]}>{data.title}</Text>

          <View onLayout={event => setParagraphsHeight(event.nativeEvent.layout.height)} style={{ position: 'absolute', left: px(18), top: px(paragraphsTop), width: px(318) }}>
            {data.paragraphs.map((text, i) => (
              <Text key={i} style={[styles.body, { fontSize: Math.max(14, px(14)), lineHeight: Math.max(20, px(20)), marginBottom: px(10) }]}>{text}</Text>
            ))}
          </View>

          {data.example && (
            <View onLayout={event => setDetailHeight(event.nativeEvent.layout.height)} style={[styles.tintBox, { left: px(15), top: px(detailTop), width: px(332), minHeight: px(132), borderRadius: px(16), padding: px(16) }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: px(8) }}>
                <IdeaIcon size={px(20)} />
                <Text style={[styles.boxTitle, { fontSize: px(15) }]}>Ejemplo</Text>
              </View>
               <Text style={[styles.boxBody, { fontSize: Math.max(13, px(13)), lineHeight: Math.max(19, px(19)), marginTop: px(10) }]}>{data.example}</Text>
            </View>
          )}

          {data.ideas && (
            <View onLayout={event => setDetailHeight(event.nativeEvent.layout.height)} style={{ position: 'absolute', left: px(15), top: px(detailTop), width: px(332), gap: px(10) }}>
              {data.ideas.map((text) => (
                <View key={text} style={[styles.tintBoxInline, { minHeight: px(60), borderRadius: px(16), padding: px(12), flexDirection: 'row', alignItems: 'center', gap: px(12) }]}>
                  <CheckCircle size={px(24)} />
                   <Text style={[styles.boxBody, { fontSize: Math.max(13, px(13)), lineHeight: Math.max(18, px(18)), flex: 1 }]}>{text}</Text>
                </View>
              ))}
            </View>
          )}

          {data.questionIntro && (
            <View onLayout={event => setDetailHeight(event.nativeEvent.layout.height)} style={[styles.tintBox, { left: px(15), top: px(detailTop), width: px(332), minHeight: px(190), borderRadius: px(16), padding: px(16) }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: px(8) }}>
                <QuestionIcon size={px(20)} />
                <Text style={[styles.boxTitle, { fontSize: px(15) }]}>{data.questionIntro}</Text>
              </View>
              <View style={{ marginTop: px(12), gap: px(10) }}>
                {data.questions?.map((q) => (
                  <View key={q} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: px(8) }}>
                    <View style={{ width: px(5), height: px(5), borderRadius: px(3), backgroundColor: colors.greenDeep, marginTop: px(7) }} />
                     <Text style={[styles.boxBody, { fontSize: Math.max(13, px(13)), lineHeight: Math.max(18, px(18)), flex: 1 }]}>{q}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          <TapiMascot
            mood={data.mood}
            size={px(220)}
            style={{ position: 'absolute', left: step === 1 ? px(20) : px(150), bottom: px(-16) }}
            label="Tapi en la lección"
          />
          {data.bubble && (
             <View onLayout={event => setBubbleHeight(event.nativeEvent.layout.height)}
               style={[styles.bubble, { left: px(step === 1 ? 202 : 20), bottom: px(100), width: px(150), minHeight: px(84), borderRadius: px(14), paddingHorizontal: px(12), paddingVertical: px(10) }]}>
               <Text style={{ color: colors.greenDeep, fontFamily: fontFamily.semibold, fontSize: Math.max(13, px(13)), lineHeight: Math.max(18, px(18)), textAlign: 'center' }}>
                {step === 1 ? 'Vamos a comenzar con lo básico' : 'Recuerda las ideas clave antes de continuar'}
              </Text>
            </View>
          )}
        </View>

        <View style={[styles.dots, { top: px(dotsTop) }]}>
          {[1, 2, 3].map((n) => (
            <View key={n} style={[styles.dot, { backgroundColor: n === step ? colors.green : colors.border }]} />
          ))}
        </View>

         <TouchableOpacity accessibilityRole="button" onPress={() => navigation.goBack()} style={[styles.secondary, { left: px(20), top: px(buttonsTop), width: px(170), minHeight: 48, height: px(51), borderRadius: px(26) }]}>
          <Text style={[styles.secondaryText, { fontSize: px(15) }]}>‹ Volver</Text>
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          onPress={() => {
            if (step < 3) navigation.push('LessonContent', { step: (step + 1) as 1 | 2 | 3, lessonId, levelTitle, totalLessons });
            else goToAssessmentIntro();
          }}
           style={[styles.primary, { left: px(198), top: px(buttonsTop), width: px(172), minHeight: 48, height: px(51), borderRadius: px(26) }]}
        >
          <Text style={[styles.primaryText, { fontSize: px(15) }]}>Continuar ›</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
    </SafeAreaView>
  );
}

function IdeaIcon({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M9 18h6M10 21h4" stroke={colors.greenDeep} strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M12 2a6 6 0 0 0-3.5 10.9c.6.5.9 1.1 1 1.6h5c.1-.5.4-1.1 1-1.6A6 6 0 0 0 12 2Z" stroke={colors.greenDeep} strokeWidth={1.8} strokeLinejoin="round" />
    </Svg>
  );
}
function CheckCircle({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z" fill={colors.mint} />
      <Path d="m7.5 12 3 3 6-6" stroke={colors.greenDeep} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
function QuestionIcon({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z" stroke={colors.greenDeep} strokeWidth={1.7} />
      <Path d="M9.5 9.5a2.5 2.5 0 1 1 4.3 1.7c-.9.9-1.8 1.2-1.8 2.8" stroke={colors.greenDeep} strokeWidth={1.7} strokeLinecap="round" />
      <Path d="M12 17.6h.01" stroke={colors.greenDeep} strokeWidth={2.2} strokeLinecap="round" />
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
  levelTitle: { position: 'absolute', color: colors.ink, fontFamily: fontFamily.bold },
  caption: { position: 'absolute', color: colors.inkMuted, fontFamily: fontFamily.regular },
  track: { position: 'absolute', backgroundColor: colors.border, overflow: 'hidden' },
  card: { position: 'absolute', backgroundColor: colors.surface, overflow: 'hidden' },
  chip: { position: 'absolute', backgroundColor: '#EBF8F2' },
  title: { position: 'absolute', color: colors.ink, fontFamily: fontFamily.extrabold, letterSpacing: -0.5 },
  body: { color: colors.inkMuted, fontFamily: fontFamily.regular },
  tintBox: { position: 'absolute', backgroundColor: '#EBF8F2' },
  tintBoxInline: { backgroundColor: '#EBF8F2' },
  boxTitle: { color: colors.ink, fontFamily: fontFamily.bold },
  boxBody: { color: colors.ink, fontFamily: fontFamily.regular },
  bubble: { position: 'absolute', backgroundColor: '#EBF8F2', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10 },
  dots: { position: 'absolute', left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  secondary: { position: 'absolute', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { color: colors.ink, fontFamily: fontFamily.semibold },
  primary: { position: 'absolute', backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  primaryText: { color: colors.surface, fontFamily: fontFamily.semibold },
});
