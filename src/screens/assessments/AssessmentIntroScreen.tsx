import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { readLesson, readRules, type LearningRules } from '../../api/content';
import { prepareLessonAssessment } from '../../api/assessments';
import { apiConfigured, errorMessage } from '../../api/httpClient';
import BrandLogo from '../../components/common/BrandLogo';
import LessonLoadState from '../../components/common/LessonLoadState';
import Notice from '../../components/common/Notice';
import TapiMascot from '../../components/mascot/TapiMascot';
import UserAvatar from '../../components/common/UserAvatar';
import { colors, fontFamily, frame } from '../../theme';
import type { RootScreenProps } from '../../navigation/types';

type Tipo = 'QUIZ' | 'WORD_SEARCH' | 'HANGMAN';

/** Puerta de entrada a la evaluación: muestra el tipo de actividad que publica el backend. */
export default function AssessmentIntroScreen({ route, navigation }: RootScreenProps<'AssessmentIntro'>) {
  const { lessonId, levelTitle = 'Nivel 1', totalLessons } = route.params ?? {};
  const [rules, setRules] = useState<LearningRules>();
  const [tipo, setTipo] = useState<Tipo>('QUIZ');
  const [leccionTitulo, setLeccionTitulo] = useState('');
  const [disponible, setDisponible] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [loadError, setLoadError] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [retry, setRetry] = useState(0);
  const [noticeHeight, setNoticeHeight] = useState(0);
  const [titleHeight, setTitleHeight] = useState(0);
  const [bodyHeight, setBodyHeight] = useState(0);
  const [metaHeight, setMetaHeight] = useState(0);
  const [infoHeight, setInfoHeight] = useState(0);
  const startingRef = useRef(false);

  useEffect(() => {
    setLoaded(false);
    setLoadError('');
    if (!apiConfigured || !lessonId) {
      setLoadError(!lessonId ? 'Selecciona una lección desde el menú.' : 'No hay conexión con la API.');
      return;
    }
    let active = true;
    setError('');
    Promise.all([readLesson(lessonId), readRules()])
      .then(([leccion, reglas]) => {
        if (!active) return;
        setTipo(leccion.activityType === 'WORD_SEARCH' || leccion.activityType === 'HANGMAN'
          ? leccion.activityType : 'QUIZ');
        setLeccionTitulo(leccion.title);
        setDisponible(leccion.assessmentAvailable);
        setRules(reglas);
        setLoaded(true);
      })
      .catch(cause => { if (active) setLoadError(errorMessage(cause)); });
    return () => { active = false; };
  }, [lessonId, retry]);

  async function start() {
    if (startingRef.current) return;
    if (!apiConfigured || !lessonId) {
      setError('Se necesita una lección del servidor para iniciar la actividad.');
      return;
    }
    startingRef.current = true;
    setBusy(true);
    setError('');
    try {
      const session = await prepareLessonAssessment(lessonId);
      navigation.navigate('Challenge', { session, levelTitle: leccionTitulo || levelTitle });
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
  const baseCanvasHeight = Math.max(760, height - insets.top - insets.bottom - 16);
  const chipTop = 52;
  const titleTop = 96;
  const bodyTop = titleTop + titleHeight / scale + 18;
  const metaTop = bodyTop + bodyHeight / scale + 18;
  const infoTop = metaTop + metaHeight / scale + 10;
  const contentBottom = infoTop + infoHeight / scale + 8;
  const mascotSize = 240;
  const cardHeight = Math.max(baseCanvasHeight - 120 - 180, contentBottom + mascotSize + 12);
  const noticeSpace = error ? Math.max(noticeHeight / scale, 52) + 20 : 0;
  const canvasHeight = Math.max(baseCanvasHeight, 120 + cardHeight + 180 + noticeSpace);
  const startTop = 120 + cardHeight + 28 + noticeSpace;
  const backTop = startTop + 62;
  const tapiTop = cardHeight - mascotSize + 10;
  const bubbleTop = tapiTop + 20;

  const actividad = {
    QUIZ: { nombre: 'Quiz', titulo: 'Responde un quiz', texto: 'Preguntas breves sobre lo que aprendiste en esta lección.' },
    WORD_SEARCH: { nombre: 'Sopa de letras', titulo: 'Encuentra las palabras', texto: 'Localiza los conceptos clave de la lección en la cuadrícula.' },
    HANGMAN: { nombre: 'Ahorcado', titulo: 'Adivina los conceptos', texto: 'Descubre cada palabra usando las pistas de la lección.' },
  }[tipo];
  const total = tipo === 'WORD_SEARCH' ? (rules?.reviewWordSearch.totalItems ?? 6)
    : tipo === 'HANGMAN' ? (rules?.reviewHangman.totalItems ?? 5)
      : (rules?.lessonAssessment.totalItems ?? 5);
  const minimum = rules?.lessonAssessment.minCorrect ?? 4;
  const xp = rules?.rewards.lessonFirstPassXp ?? 100;
  const failureCost = rules?.energy.failureCost ?? 1;
  const puedeComenzar = loaded && disponible;

  if (!loaded) {
    return <LessonLoadState title="Actividad de la lección" message={loadError || undefined}
      onRetry={apiConfigured && lessonId && loadError ? () => setRetry(n => n + 1) : undefined}
      onBack={() => navigation.navigate('Levels')} />;
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <View style={[styles.canvas, { width: px(390), height: px(canvasHeight) }]}>
          <TouchableOpacity accessibilityRole="button" accessibilityLabel="Volver" onPress={() => navigation.goBack()} style={[styles.back, { left: px(18), top: px(54), width: px(38), height: px(38), borderRadius: px(19) }]}>
            <Svg width={px(20)} height={px(20)} viewBox="0 0 24 24" fill="none"><Path d="m14.5 5-7 7 7 7" stroke={colors.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
          </TouchableOpacity>
          <View style={[styles.logo, { left: px(76), top: px(62) }]}><BrandLogo scale={scale} /></View>
          <UserAvatar style={{ position: 'absolute', right: px(18), top: px(55), width: px(38), height: px(40), borderRadius: px(19) }} />

          <View style={[styles.card, { left: px(14), top: px(120), width: px(362), height: px(cardHeight), borderRadius: px(20) }]}>
            <Text style={[styles.context, { left: px(18), top: px(24), fontSize: px(14) }]}>{levelTitle}</Text>
            <View style={[styles.chip, { left: px(18), top: px(chipTop), paddingHorizontal: px(10), paddingVertical: px(5), borderRadius: px(8) }]}>
              <Text style={{ color: colors.greenDeep, fontFamily: fontFamily.semibold, fontSize: px(13) }}>Actividad de la lección</Text>
            </View>
            <Text
              onLayout={event => setTitleHeight(event.nativeEvent.layout.height)}
              style={[styles.title, { left: px(18), top: px(titleTop), width: px(320), fontSize: px(30), lineHeight: px(36) }]}
            >
              {actividad.titulo}
            </Text>
            <Text
              onLayout={event => setBodyHeight(event.nativeEvent.layout.height)}
              style={[styles.body, { left: px(18), top: px(bodyTop), width: px(320), fontSize: px(15), lineHeight: px(21) }]}
            >
              {leccionTitulo ? `${leccionTitulo}. ` : ''}{actividad.texto} Necesitas al menos {minimum} de {total} aciertos.
            </Text>

            <View
              onLayout={event => setMetaHeight(event.nativeEvent.layout.height)}
              style={[styles.metaRow, { left: px(18), top: px(metaTop), gap: px(6) }]}
            >
              <View style={styles.metaChip}><Text style={styles.metaText}>{actividad.nombre}</Text></View>
              <View style={styles.metaChip}><Text style={styles.metaText}>1° +{xp} XP</Text></View>
              <View style={styles.metaChip}><Text style={styles.metaText}>−{failureCost} si fallas</Text></View>
            </View>
            {totalLessons ? (
              <Text
                onLayout={event => setInfoHeight(event.nativeEvent.layout.height)}
                style={[styles.context, { left: px(18), top: px(infoTop), fontSize: px(12) }]}
              >
                Lección de {totalLessons} del nivel
              </Text>
            ) : null}
            {!disponible && (
              <Text style={[styles.context, { left: px(18), right: px(18), top: px(contentBottom), fontSize: px(12) }]}>Esta actividad aún no está disponible.</Text>
            )}

            <View style={[styles.bubble, { left: px(238), top: px(bubbleTop), width: px(116), height: px(64), borderRadius: px(14) }]}>
              <Text style={{ color: colors.greenDeep, fontFamily: fontFamily.semibold, fontSize: px(10), textAlign: 'center' }}>
                {'¡Tú puedes!\nConfía en ti'}
              </Text>
              <View style={[styles.tail, { left: px(16), bottom: px(-7) }]} />
            </View>
            <TapiMascot mood="saludando" size={px(mascotSize)} style={{ position: 'absolute', left: px(18), top: px(tapiTop) }} label="Tapi anima a comenzar la actividad" />
          </View>

          {!!error && <Notice message={error} onLayout={event => setNoticeHeight(event.nativeEvent.layout.height)}
            style={{ position: 'absolute', left: px(20), right: px(20), top: px(120 + cardHeight + 12) }} />}
          <TouchableOpacity accessibilityRole="button" accessibilityState={{ disabled: busy || !puedeComenzar }}
            disabled={busy || !puedeComenzar} onPress={start} style={[styles.start, { opacity: puedeComenzar && !busy ? 1 : 0.45, left: px(20), top: px(startTop), width: px(350), height: px(54), borderRadius: px(27) }]}>
            <View style={[styles.play, { width: px(22), height: px(22), borderRadius: px(11) }]}>
              <Svg width={px(12)} height={px(12)} viewBox="0 0 14 14" fill="none"><Path d="M4 2.5 11 7l-7 4.5v-9Z" fill={colors.surface} /></Svg>
            </View>
            <Text style={[styles.startText, { fontSize: px(17) }]}>{busy ? 'Preparando actividad…' : error ? 'Volver a intentar' : 'Comenzar actividad'}</Text>
          </TouchableOpacity>
          <TouchableOpacity accessibilityRole="button" onPress={() => navigation.goBack()} style={[styles.backTextWrap, { top: px(backTop), left: px(20), right: px(20) }]}>
            <Text style={[styles.backText, { fontSize: px(14) }]}>Volver</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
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
  context: { position: 'absolute', color: colors.inkMuted, fontFamily: fontFamily.regular },
  chip: { position: 'absolute', backgroundColor: colors.mintWash },
  title: { position: 'absolute', color: colors.ink, fontFamily: fontFamily.extrabold, letterSpacing: -0.6 },
  body: { position: 'absolute', color: colors.inkMuted, fontFamily: fontFamily.regular },
  metaRow: { position: 'absolute', flexDirection: 'row', alignItems: 'center' },
  metaChip: { backgroundColor: colors.mintWash, borderRadius: 14, paddingHorizontal: 10, paddingVertical: 6 },
  metaText: { color: colors.greenDeep, fontFamily: fontFamily.semibold, fontSize: 12 },
  bubble: { position: 'absolute', backgroundColor: '#EBF8F2', alignItems: 'center', justifyContent: 'center' },
  tail: { position: 'absolute', width: 0, height: 0, borderLeftWidth: 8, borderRightWidth: 8, borderTopWidth: 8, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: '#EBF8F2' },
  start: { position: 'absolute', backgroundColor: colors.navy, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  play: { backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center' },
  startText: { color: colors.surface, fontFamily: fontFamily.semibold },
  backTextWrap: { position: 'absolute', alignItems: 'center' },
  backText: { color: colors.ink, fontFamily: fontFamily.semibold },
});
