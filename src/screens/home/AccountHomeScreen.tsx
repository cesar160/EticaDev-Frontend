import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { readHome, readLevel, readLevels, type HomeSummary, type LessonSummary } from '../../api/content';
import { ApiError, clearSession, errorMessage } from '../../api/httpClient';
import BrandLogo from '../../components/common/BrandLogo';
import TabScreenLayout from '../../components/layout/TabScreenLayout';
import TapiMascot from '../../components/mascot/TapiMascot';
import UserAvatar from '../../components/common/UserAvatar';
import { colors, fontFamily, frame } from '../../theme';
import type { RootScreenProps } from '../../navigation/types';

const DEMO_LESSONS: LessonSummary[] = [1, 2, 3, 4].map(n => ({
  id: '', levelId: '', position: n,
  title: ['¿Qué es la ética en el desarrollo de software?', 'Privacidad y datos', 'Propiedad intelectual', 'Impacto social del software'][n - 1],
  status: n === 1 ? 'AVAILABLE' : 'LOCKED', estimatedMinutes: 5, activityType: 'QUIZ', firstPassXp: 100,
}));

/** Frame `Menu.png` con datos reales de /home, /levels y /levels/{id}. */
export default function AccountHomeScreen({ navigation }: RootScreenProps<'AccountHome'>) {
  const [home, setHome] = useState<HomeSummary>();
  const [lessons, setLessons] = useState<LessonSummary[]>(DEMO_LESSONS);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setError('');
    (async () => {
      const [summary, catalog] = await Promise.all([readHome(), readLevels()]);
      const levelId = summary.currentLevel?.id
        ?? catalog.items.find(item => item.status !== 'LOCKED')?.id
        ?? catalog.items[0]?.id;
      const detail = levelId ? await readLevel(levelId) : undefined;
      if (!active) return;
      setHome(summary);
      if (detail?.lessons.length) setLessons(detail.lessons);
    })().catch(cause => {
      if (!active) return;
      if (cause instanceof ApiError && cause.status === 401) {
        void clearSession();
        navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
      } else setError(errorMessage(cause));
    });
    return () => { active = false; };
  }, [attempt, navigation]);

  const { width } = useWindowDimensions();
  const scale = Math.min(width, 490) / frame.referenceWidth;
  const px = (n: number) => n * scale;

  const firstName = (home?.user.name ?? 'César').split(' ')[0];
  const level = home?.currentLevel;
  const xp = home?.xp.totalXp ?? 120;
  const badgeCount = home?.xp.earnedBadgeCount ?? 3;
  const progress = level?.completionPercent ?? home?.levelProgressPercent ?? 25;
  const completed = level?.completedLessons ?? 1;
  const total = level?.totalLessons ?? 4;
  const energyCurrent = home?.energy.current ?? 3;
  const energyMax = home?.energy.maximum ?? 4;
  const recharge = home?.energy.nextRechargeAt
    ? (() => {
        const minutes = Math.max(0, Math.ceil((new Date(home.energy.nextRechargeAt!).getTime() - Date.now()) / 60000));
        return minutes >= 60 ? `+1 en ${Math.floor(minutes / 60)} h ${minutes % 60} min` : `+1 en ${minutes} min`;
      })()
    : 'Sin recarga pendiente';

  return (
    <TabScreenLayout active="Inicio">
      <View style={[styles.canvas, { width: px(390), height: px(902) }]}>
        <View style={[styles.header, { top: px(14), left: px(22), right: px(18) }]}>
          <BrandLogo scale={scale} />
          <TouchableOpacity accessibilityRole="button" accessibilityLabel="Mi perfil" onPress={() => navigation.navigate('Profile')}>
            <UserAvatar style={{ width: px(38), height: px(40), borderRadius: px(19) }} />
          </TouchableOpacity>
        </View>

        <View style={[styles.hero, { top: px(66), left: px(14), width: px(362), height: px(148), borderRadius: px(20) }]}>
          <View style={{ paddingLeft: px(32), paddingTop: px(38), width: px(230) }}>
            <Text style={[styles.heroTitle, { fontSize: px(28), lineHeight: px(32) }]}>Hola, {firstName}</Text>
            <Text style={[styles.heroSubtitle, { fontSize: px(14), lineHeight: px(19) }]}>
              {'Aprende ética mientras\navanzas nivel por nivel.'}
            </Text>
          </View>
          <TapiMascot mood="saludando" size={px(160)} style={{ position: 'absolute', right: px(-8), top: px(4) }} label="Tapi en el inicio" />
        </View>

        <Text style={[styles.sectionTitle, { top: px(222), left: px(14), fontSize: px(17) }]}>Tu progreso</Text>
        <View style={[styles.card, { top: px(245), left: px(14), width: px(362), height: px(101), borderRadius: px(20) }]}>
          <TouchableOpacity accessibilityRole="button" onPress={() => navigation.navigate('Badges')} style={[styles.cardLink, { top: px(18), right: px(16) }]}>
            <Text style={{ fontSize: px(12), color: colors.inkMuted, fontFamily: fontFamily.regular }}>Ver detalles</Text>
            <Chevron size={px(12)} />
          </TouchableOpacity>
          <View style={[styles.stat, { top: px(33), left: px(11) }]}>
            <StatCircle kind="star" scale={scale} />
            <View style={{ marginLeft: px(12) }}>
              <Text style={[styles.statValue, { fontSize: px(20) }]}>{xp}</Text>
              <Text style={[styles.statCaption, { fontSize: px(12) }]}>Puntos</Text>
            </View>
          </View>
          <View style={[styles.stat, { top: px(33), left: px(106) }]}>
            <StatCircle kind="badge" scale={scale} />
            <View style={{ marginLeft: px(12) }}>
              <Text style={[styles.statValue, { fontSize: px(20) }]}>{badgeCount}</Text>
              <Text style={[styles.statCaption, { fontSize: px(12) }]}>Insignias</Text>
            </View>
          </View>
          <View style={[styles.stat, { top: px(30), left: px(231) }]}>
            <View style={[styles.ring, { width: px(46), height: px(46), borderRadius: px(23), borderWidth: px(4) }]}>
              <Text style={[styles.ringText, { fontSize: px(13) }]}>{progress}%</Text>
            </View>
            <Text style={[styles.statCaption, { fontSize: px(12), marginLeft: px(10), width: px(66) }]}>
              Avances del nivel {level?.order ?? 1}
            </Text>
          </View>
        </View>

        <TouchableOpacity accessibilityRole="button" onPress={() => navigation.navigate('Levels')} style={[styles.card, { top: px(355), left: px(14), width: px(362), height: px(68), borderRadius: px(20) }]}>
          <View style={[styles.levelIcon, { left: px(11), top: px(16), width: px(36), height: px(36), borderRadius: px(18) }]}>
            <BadgeIcon size={px(20)} />
          </View>
          <View style={{ position: 'absolute', left: px(58), top: px(10) }}>
            <Text style={[styles.levelTitle, { fontSize: px(17) }]}>Nivel {level?.order ?? 1}</Text>
            <Text style={[styles.statCaption, { fontSize: px(13) }]}>{level?.title ?? 'Fundamentos Éticos'}</Text>
          </View>
          <Text style={[styles.statCaption, { position: 'absolute', right: px(16), top: px(13), fontSize: px(12) }]}>
            {completed}/{total} lecciones
          </Text>
          <View style={[styles.progressTrack, { position: 'absolute', left: px(58), top: px(50), width: px(230), height: px(6), borderRadius: px(3) }]}>
            <View style={{ width: `${progress}%`, height: '100%', backgroundColor: colors.green, borderRadius: px(3) }} />
          </View>
          <Text style={[styles.statCaption, { position: 'absolute', right: px(16), top: px(44), fontSize: px(12) }]}>{progress}%</Text>
        </TouchableOpacity>

        <View style={[styles.card, { top: px(432), left: px(14), width: px(362), height: px(92), borderRadius: px(20) }]}>
          <View style={{ position: 'absolute', left: px(64), top: px(9), flexDirection: 'row', alignItems: 'center', gap: px(6) }}>
            <Text style={{ color: colors.ink, fontFamily: fontFamily.bold, fontSize: px(14) }}>Energía</Text>
            <Info size={px(16)} />
          </View>
          <View style={{ position: 'absolute', left: px(28), top: px(28) }}><Bolt size={px(26)} /></View>
          <View style={{ position: 'absolute', left: px(64), top: px(42), flexDirection: 'row', gap: px(8) }}>
            {Array.from({ length: energyMax }).map((_, i) => (
              <View key={i} style={{ width: px(20), height: px(12), borderRadius: px(6), backgroundColor: i < energyCurrent ? colors.green : colors.border, transform: [{ rotate: '-70deg' }] }} />
            ))}
          </View>
          <Text style={[styles.statCaption, { position: 'absolute', left: px(64), top: px(76), fontSize: px(11) }]}>{recharge}</Text>
          <TapiMascot mood="explicando" size={px(80)} style={{ position: 'absolute', left: px(214), top: px(16) }} label="Tapi muestra tu energía" />
          <View style={[styles.energyBubble, { left: px(290), top: px(28), width: px(66), height: px(40), borderRadius: px(12) }]}>
            <Text style={[styles.energyBubbleText, { fontSize: px(11) }]}>{`Te quedan\n${energyCurrent} energías`}</Text>
          </View>
        </View>

        <View style={[styles.sectionRow, { top: px(532), left: px(14), right: px(14) }]}>
          <Text style={[styles.sectionInlineTitle, { fontSize: px(17) }]}>Lección actual</Text>
          <TouchableOpacity accessibilityRole="button" onPress={() => navigation.navigate('Levels')}>
            <Text style={[styles.sectionLink, { fontSize: px(12) }]}>Ver nivel completo ›</Text>
          </TouchableOpacity>
        </View>

        {lessons.slice(0, 4).map((lesson, i) => (
          <View key={lesson.id || lesson.position} style={[styles.card, styles.lesson, { top: px(556 + i * 75), left: px(14), width: px(362), height: px(66), borderRadius: px(20) }]}>
            <View style={[styles.lessonNumber, { left: px(11), top: px(15), width: px(36), height: px(36), borderRadius: px(18), backgroundColor: i === 0 ? colors.mint : colors.border }]}>
              <Text style={[styles.lessonNumberText, { fontSize: px(16), color: i === 0 ? colors.ink : colors.inkMuted }]}>{lesson.position}</Text>
            </View>
            <View style={{ marginLeft: px(58), marginTop: px(9), width: px(210) }}>
              <Text style={[styles.lessonTitle, { fontSize: px(14), lineHeight: px(17) }]}>{lesson.title}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: px(2), gap: px(4) }}>
                <Clock size={px(12)} />
                <Text style={[styles.statCaption, { fontSize: px(12) }]}>{lesson.estimatedMinutes} min</Text>
              </View>
            </View>
            {lesson.status === 'LOCKED' ? (
              <View style={[styles.lock, { right: px(20), top: px(19), width: px(28), height: px(28), borderRadius: px(14) }]}><Lock size={px(14)} /></View>
            ) : (
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Comenzar lección"
                onPress={() => navigation.navigate('LessonIntro', { lessonId: lesson.id || undefined, levelTitle: `Nivel ${level?.order ?? 1} · ${level?.title ?? ''}`, totalLessons: total })}
                style={[styles.play, { right: px(14), top: px(15), width: px(86), height: px(36), borderRadius: px(18) }]}
              >
                <Play size={px(13)} />
                <Text style={[styles.playText, { fontSize: px(12) }]}>Comenzar</Text>
              </TouchableOpacity>
            )}
          </View>
        ))}

        {!home && !!error && (
          <TouchableOpacity accessibilityRole="button" onPress={() => setAttempt(n => n + 1)} style={{ position: 'absolute', top: px(866), left: px(14), right: px(14) }}>
            <Text style={{ textAlign: 'center', color: '#C0392B', fontFamily: fontFamily.regular, fontSize: px(11) }}>{error} · toca para reintentar</Text>
          </TouchableOpacity>
        )}
      </View>
    </TabScreenLayout>
  );
}

function Chevron({ size }: { size: number }) {
  return <Svg width={size} height={size} viewBox="0 0 12 12" fill="none"><Path d="m4 2 4 4-4 4" stroke={colors.inkMuted} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" /></Svg>;
}
function Bolt({ size }: { size: number }) {
  return <Svg width={size} height={size} viewBox="0 0 24 24" fill="none"><Path d="M13.5 2 4 14h6l-1.5 8L20 9h-6l-.5-7Z" fill={colors.green} /></Svg>;
}
function Info({ size }: { size: number }) {
  return <Svg width={size} height={size} viewBox="0 0 24 24" fill="none"><Path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z" stroke={colors.inkMuted} strokeWidth={1.7} /><Path d="M12 11v5" stroke={colors.inkMuted} strokeWidth={1.8} strokeLinecap="round" /><Path d="M12 7.6h.01" stroke={colors.inkMuted} strokeWidth={2.2} strokeLinecap="round" /></Svg>;
}
function BadgeIcon({ size }: { size: number }) {
  return <Svg width={size} height={size} viewBox="0 0 24 24" fill="none"><Path d="m12 2.5 2.6 1.9 3.2-.2 1 3 2.6 1.8-1.2 3 1.2 3-2.6 1.9-1 3-3.2-.2-2.6 1.9-2.6-1.9-3.2.2-1-3L2.6 16l1.2-3-1.2-3 2.6-1.8 1-3 3.2.2L12 2.5Z" fill={colors.ink} /><Path d="m8.5 12 2.3 2.3 4.7-4.8" stroke={colors.surface} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" /></Svg>;
}
function StatCircle({ kind, scale }: { kind: 'star' | 'badge'; scale: number }) {
  const size = 36 * scale;
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.border, alignItems: 'center', justifyContent: 'center' }}>
      {kind === 'star' ? (
        <Svg width={size * 0.55} height={size * 0.55} viewBox="0 0 24 24" fill="none"><Path d="m12 2.8 2.7 5.8 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 2.9 1.2-6.2L3 9.4l6.3-.8L12 2.8Z" stroke={colors.ink} strokeWidth={1.7} strokeLinejoin="round" /></Svg>
      ) : <BadgeIcon size={size * 0.55} />}
    </View>
  );
}
function Clock({ size }: { size: number }) {
  return <Svg width={size} height={size} viewBox="0 0 24 24" fill="none"><Path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z" stroke={colors.inkMuted} strokeWidth={1.7} /><Path d="M12 7v5l3.5 2" stroke={colors.inkMuted} strokeWidth={1.7} strokeLinecap="round" /></Svg>;
}
function Play({ size }: { size: number }) {
  return <Svg width={size} height={size} viewBox="0 0 14 14" fill="none"><Path d="M4 2.5 11 7l-7 4.5v-9Z" fill={colors.surface} /></Svg>;
}
function Lock({ size }: { size: number }) {
  return <Svg width={size} height={size} viewBox="0 0 24 24" fill="none"><Path d="M7 10V7.5a5 5 0 0 1 10 0V10" stroke={colors.inkMuted} strokeWidth={1.8} strokeLinecap="round" /><Path d="M5 10h14v11H5V10Z" stroke={colors.inkMuted} strokeWidth={1.8} /></Svg>;
}

const styles = StyleSheet.create({
  canvas: { backgroundColor: colors.background, overflow: 'hidden' },
  header: { position: 'absolute', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  hero: { position: 'absolute', backgroundColor: '#E0F5E8', overflow: 'hidden' },
  heroTitle: { color: colors.ink, fontFamily: fontFamily.extrabold, letterSpacing: -0.5 },
  heroSubtitle: { color: colors.inkMuted, fontFamily: fontFamily.regular },
  sectionTitle: { position: 'absolute', color: colors.heading, fontFamily: fontFamily.extrabold },
  sectionInlineTitle: { color: colors.heading, fontFamily: fontFamily.extrabold },
  sectionRow: { position: 'absolute', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionLink: { color: colors.ink, fontFamily: fontFamily.semibold },
  card: { position: 'absolute', backgroundColor: colors.surface },
  cardLink: { position: 'absolute', flexDirection: 'row', alignItems: 'center', gap: 3 },
  stat: { position: 'absolute', flexDirection: 'row', alignItems: 'center' },
  statValue: { color: colors.ink, fontFamily: fontFamily.extrabold },
  statCaption: { color: colors.inkMuted, fontFamily: fontFamily.regular },
  ring: { borderColor: colors.green, alignItems: 'center', justifyContent: 'center' },
  ringText: { color: colors.ink, fontFamily: fontFamily.bold },
  levelIcon: { position: 'absolute', backgroundColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  levelTitle: { color: colors.ink, fontFamily: fontFamily.bold },
  progressTrack: { backgroundColor: colors.border, overflow: 'hidden' },
  energyBubble: { position: 'absolute', backgroundColor: '#E0F5E8', alignItems: 'center', justifyContent: 'center' },
  energyBubbleText: { color: colors.greenDeep, fontFamily: fontFamily.semibold, textAlign: 'center' },
  lesson: { flexDirection: 'row', alignItems: 'center' },
  lessonNumber: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  lessonNumberText: { fontFamily: fontFamily.bold },
  lessonTitle: { color: colors.ink, fontFamily: fontFamily.semibold },
  play: { position: 'absolute', backgroundColor: colors.ink, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  playText: { color: colors.surface, fontFamily: fontFamily.semibold },
  lock: { position: 'absolute', backgroundColor: colors.border, alignItems: 'center', justifyContent: 'center' },
});
