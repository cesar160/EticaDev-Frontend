import { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useNavigation } from '@react-navigation/native';
import BrandLogo from '../../components/common/BrandLogo';
import TabScreenLayout from '../../components/layout/TabScreenLayout';
import TapiMascot from '../../components/mascot/TapiMascot';
import { apiConfigured, errorMessage } from '../../api/httpClient';
import {
  readHome, readLevel, readLevels,
  type ChallengeSummary, type LessonSummary, type LevelSummary,
} from '../../api/content';
import { colors, fontFamily, frame } from '../../theme';
import type { RootScreenProps } from '../../navigation/types';
import UserAvatar from '../../components/common/UserAvatar';

const DEMO_LEVEL: LevelSummary = {
  id: '', order: 1, title: 'Fundamentos Éticos', description: 'Explora las lecciones de este nivel y completa el desafío final',
  status: 'AVAILABLE', completedLessons: 1, totalLessons: 4, completionPercent: 25,
};
const DEMO_LESSONS: LessonSummary[] = [
  { id: '', levelId: '', position: 1, title: '¿Qué es la ética en el desarrollo de software?', status: 'AVAILABLE', estimatedMinutes: 5, activityType: 'QUIZ', firstPassXp: 100 },
  { id: '', levelId: '', position: 2, title: 'Privacidad y datos', status: 'LOCKED', estimatedMinutes: 5, activityType: 'QUIZ', firstPassXp: 100 },
  { id: '', levelId: '', position: 3, title: 'Propiedad intelectual', status: 'LOCKED', estimatedMinutes: 5, activityType: 'QUIZ', firstPassXp: 100 },
  { id: '', levelId: '', position: 4, title: 'Impacto social del software', status: 'LOCKED', estimatedMinutes: 5, activityType: 'QUIZ', firstPassXp: 100 },
];
const DEMO_CHALLENGE: ChallengeSummary = {
  available: false, completed: false, totalQuestions: 8, minCorrect: 6, firstPassXp: 200, rewardBadgeId: 'BDG_02',
};

/** Vista de nivel del frame `Nivel.png` (390x844), alimentada por /home, /levels y /levels/{id}. */
export default function LevelsScreen() {
  const navigation = useNavigation<RootScreenProps<'Levels'>['navigation']>();
  const { width } = useWindowDimensions();
  const scale = Math.min(width, 490) / frame.referenceWidth;
  const px = (n: number) => n * scale;

  const [level, setLevel] = useState<LevelSummary>(DEMO_LEVEL);
  const [lessons, setLessons] = useState<LessonSummary[]>(DEMO_LESSONS);
  const [challenge, setChallenge] = useState<ChallengeSummary>(DEMO_CHALLENGE);
  const [demo, setDemo] = useState(!apiConfigured);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!apiConfigured) {
      setDemo(true);
      return;
    }
    let active = true;
    setError('');
    (async () => {
      const [home, catalog] = await Promise.all([readHome(), readLevels()]);
      const preferred = home.currentLevel?.id
        ?? catalog.items.find(item => item.status !== 'LOCKED')?.id
        ?? catalog.items[0]?.id;
      if (!preferred) throw new Error('El backend no publica niveles.');
      const detail = await readLevel(preferred);
      if (!active) return;
      setLevel(detail.level);
      setLessons(detail.lessons);
      setChallenge(detail.challenge);
      setDemo(false);
    })().catch(cause => {
      if (!active) return;
      setDemo(true);
      setLevel(DEMO_LEVEL);
      setLessons(DEMO_LESSONS);
      setChallenge(DEMO_CHALLENGE);
      setError(errorMessage(cause));
    });
    return () => { active = false; };
  }, [attempt]);

  const levelLabel = `Nivel ${level.order} · ${level.title}`;

  return (
    <TabScreenLayout active="Lecciones">
      <View style={[styles.canvas, { width: px(390), height: px(796) }]}>
        <View style={[styles.header, { top: px(14), left: px(22), right: px(18) }]}>
          <BrandLogo scale={scale} />
          <TouchableOpacity accessibilityRole="button" accessibilityLabel="Mi perfil" onPress={() => navigation.navigate('Profile')}>
            <UserAvatar style={{ width: px(38), height: px(40), borderRadius: px(19) }} />
          </TouchableOpacity>
        </View>

        <View style={[styles.hero, { top: px(66), left: px(14), width: px(362), height: px(140), borderRadius: px(20) }]}>
          <View style={{ paddingLeft: px(31), paddingTop: px(28), width: px(225) }}>
            <Text style={[styles.heroTitle, { fontSize: px(24), lineHeight: px(28) }]}>Nivel {level.order}</Text>
            <Text style={[styles.heroSubtitle, { fontSize: px(17), lineHeight: px(22) }]}>{level.title}</Text>
            <Text style={[styles.heroBody, { fontSize: px(13), lineHeight: px(18) }]}>{level.description}</Text>
          </View>
          <TapiMascot
            mood="explicando"
            size={px(150)}
            style={{ position: 'absolute', right: px(-8), top: px(-4) }}
            label="Tapi presenta el nivel"
          />
        </View>

        <View style={[styles.card, { top: px(222), left: px(14), width: px(362), height: px(68), borderRadius: px(20) }]}>
          <View style={[styles.iconCircle, { left: px(11), top: px(16), width: px(36), height: px(36), borderRadius: px(18) }]}>
            <BadgeIcon size={px(20)} />
          </View>
          <View style={{ position: 'absolute', left: px(58), top: px(10) }}>
            <Text style={[styles.levelTitle, { fontSize: px(17) }]}>Nivel {level.order}</Text>
            <Text style={[styles.caption, { fontSize: px(13) }]}>{level.title}</Text>
          </View>
          <Text style={[styles.caption, { position: 'absolute', right: px(16), top: px(13), fontSize: px(12) }]}>
            {level.completedLessons}/{level.totalLessons} lecciones
          </Text>
          <View style={[styles.track, { position: 'absolute', left: px(58), top: px(50), width: px(230), height: px(6), borderRadius: px(3) }]}>
            <View style={{ width: `${level.completionPercent}%`, height: '100%', backgroundColor: colors.green, borderRadius: px(3) }} />
          </View>
          <Text style={[styles.caption, { position: 'absolute', right: px(16), top: px(44), fontSize: px(12) }]}>{level.completionPercent}%</Text>
        </View>

        <Text style={[styles.sectionTitle, { top: px(312), left: px(14), fontSize: px(17) }]}>Lecciones del nivel</Text>

        {lessons.slice(0, 4).map((lesson, i) => (
          <View key={lesson.id || lesson.position} style={[styles.card, styles.lesson, { top: px(347 + i * 82), left: px(14), width: px(362), height: px(66), borderRadius: px(20) }]}>
            <View style={[styles.numberCircle, { left: px(11), top: px(15), width: px(36), height: px(36), borderRadius: px(18), backgroundColor: lesson.status === 'LOCKED' ? colors.border : colors.mint }]}>
              {lesson.status === 'COMPLETED'
                ? <Text style={{ color: colors.greenDeep, fontFamily: fontFamily.bold, fontSize: px(16) }}>✓</Text>
                : <Text style={[styles.number, { fontSize: px(16), color: lesson.status === 'LOCKED' ? colors.inkMuted : colors.ink }]}>{lesson.position}</Text>}
            </View>
            <View style={{ marginLeft: px(58), marginTop: px(9), width: px(210) }}>
              <Text style={[styles.lessonTitle, { fontSize: px(14), lineHeight: px(17) }]}>{lesson.title}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: px(2), gap: px(4) }}>
                <Clock size={px(12)} />
                <Text style={[styles.caption, { fontSize: px(12) }]}>{lesson.estimatedMinutes ?? 5} min · +{lesson.firstPassXp} XP</Text>
              </View>
            </View>
            {lesson.status === 'LOCKED' ? (
              <View style={[styles.lockCircle, { right: px(20), top: px(19), width: px(28), height: px(28), borderRadius: px(14) }]}>
                <Lock size={px(14)} />
              </View>
            ) : (
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel={lesson.status === 'COMPLETED' ? 'Repasar lección' : 'Comenzar lección'}
                onPress={() => navigation.navigate('LessonIntro', {
                  lessonId: lesson.id || undefined,
                  levelTitle: levelLabel,
                  totalLessons: level.totalLessons,
                })}
                style={[styles.play, { right: px(14), top: px(15), width: px(86), height: px(36), borderRadius: px(18) }]}
              >
                <Play size={px(13)} />
                <Text style={[styles.playText, { fontSize: px(12) }]}>{lesson.status === 'COMPLETED' ? 'Repasar' : 'Comenzar'}</Text>
              </TouchableOpacity>
            )}
          </View>
        ))}

        <TouchableOpacity
          accessibilityRole="button"
          disabled={!challenge.available}
          accessibilityState={{ disabled: !challenge.available }}
          onPress={() => navigation.navigate('ChallengeIntro', { levelId: level.id, levelTitle: levelLabel })}
          style={[styles.card, styles.lesson, { top: px(675), left: px(14), width: px(362), height: px(66), borderRadius: px(20) }]}
        >
          <View style={[styles.numberCircle, { left: px(11), top: px(15), width: px(36), height: px(36), borderRadius: px(18), backgroundColor: colors.mint }]}>
            <Trophy size={px(20)} />
          </View>
          <View style={{ marginLeft: px(58), marginTop: px(13) }}>
            <Text style={[styles.lessonTitle, { fontSize: px(14) }]}>Desafío final</Text>
            <Text style={[styles.caption, { fontSize: px(12), marginTop: px(3) }]}>
              {challenge.completed ? 'Completado'
                : challenge.available ? `${challenge.totalQuestions} preguntas · +${challenge.firstPassXp} XP`
                  : 'Disponible al completar las lecciones'}
            </Text>
          </View>
          <View style={[styles.lockCircle, { right: px(20), top: px(19), width: px(28), height: px(28), borderRadius: px(14) }]}>
            {challenge.available ? <Play size={px(13)} /> : <Lock size={px(14)} />}
          </View>
        </TouchableOpacity>

        {demo && (
          <TouchableOpacity accessibilityRole="button" onPress={() => setAttempt(n => n + 1)} style={{ position: 'absolute', top: px(748), left: px(14), right: px(14) }}>
            <Text style={[styles.caption, { fontSize: px(11), textAlign: 'center', color: colors.greenDeep }]}>
              {apiConfigured ? `Datos de muestra${error ? ` · ${error}` : ''} · toca para reintentar` : 'Datos de muestra · sin API configurada'}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </TabScreenLayout>
  );
}

function BadgeIcon({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="m12 2.5 2.6 1.9 3.2-.2 1 3 2.6 1.8-1.2 3 1.2 3-2.6 1.9-1 3-3.2-.2-2.6 1.9-2.6-1.9-3.2.2-1-3L2.6 16l1.2-3-1.2-3 2.6-1.8 1-3 3.2.2L12 2.5Z" fill={colors.ink} />
      <Path d="m8.5 12 2.3 2.3 4.7-4.8" stroke={colors.surface} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
function Clock({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z" stroke={colors.inkMuted} strokeWidth={1.7} />
      <Path d="M12 7v5l3.5 2" stroke={colors.inkMuted} strokeWidth={1.7} strokeLinecap="round" />
    </Svg>
  );
}
function Play({ size }: { size: number }) {
  return <Svg width={size} height={size} viewBox="0 0 14 14" fill="none"><Path d="M4 2.5 11 7l-7 4.5v-9Z" fill={colors.surface} /></Svg>;
}
function Lock({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M7 10V7.5a5 5 0 0 1 10 0V10" stroke={colors.inkMuted} strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M5 10h14v11H5V10Z" stroke={colors.inkMuted} strokeWidth={1.8} />
    </Svg>
  );
}
function Trophy({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M7 3h10v5a5 5 0 0 1-10 0V3Z" stroke={colors.greenDeep} strokeWidth={1.8} strokeLinejoin="round" />
      <Path d="M7 5H4v2a3 3 0 0 0 3 3M17 5h3v2a3 3 0 0 1-3 3M12 13v4M8.5 21h7" stroke={colors.greenDeep} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  canvas: { backgroundColor: colors.background, overflow: 'hidden' },
  header: { position: 'absolute', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  hero: { position: 'absolute', backgroundColor: '#E0F5E8', overflow: 'hidden' },
  heroTitle: { color: colors.ink, fontFamily: fontFamily.extrabold, letterSpacing: -0.5 },
  heroSubtitle: { color: colors.slate, fontFamily: fontFamily.semibold },
  heroBody: { color: colors.inkMuted, fontFamily: fontFamily.regular },
  sectionTitle: { position: 'absolute', color: colors.heading, fontFamily: fontFamily.extrabold },
  card: { position: 'absolute', backgroundColor: colors.surface },
  iconCircle: { position: 'absolute', backgroundColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  caption: { color: colors.inkMuted, fontFamily: fontFamily.regular },
  levelTitle: { color: colors.ink, fontFamily: fontFamily.bold },
  track: { backgroundColor: colors.border, overflow: 'hidden' },
  lesson: { flexDirection: 'row', alignItems: 'center' },
  numberCircle: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  number: { fontFamily: fontFamily.bold },
  lessonTitle: { color: colors.ink, fontFamily: fontFamily.semibold },
  play: { position: 'absolute', backgroundColor: colors.ink, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  playText: { color: colors.surface, fontFamily: fontFamily.semibold },
  lockCircle: { position: 'absolute', backgroundColor: colors.border, alignItems: 'center', justifyContent: 'center' },
});
