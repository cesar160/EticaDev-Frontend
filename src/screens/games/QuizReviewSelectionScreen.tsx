import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { Image, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { readGameOptions, startGame, type GameOptions, type GameSession } from '../../api/games';
import { readLevels, type LevelSummary } from '../../api/content';
import { errorMessage } from '../../api/httpClient';
import BrandLogo from '../../components/common/BrandLogo';
import TabScreenLayout from '../../components/layout/TabScreenLayout';
import { colors, fontFamily, frame } from '../../theme';
import type { RootScreenProps } from '../../navigation/types';
import UserAvatar from '../../components/common/UserAvatar';

/** Selección de quiz de repaso del frame `Quiz selección · Minimal moderna.png` (390x857). */
export default function QuizReviewSelectionScreen({ navigation, route }: RootScreenProps<'QuizReviewSelection'>) {
  const kind = route.params?.kind ?? 'quiz';
  const copy = {
    quiz: { title: 'Quiz de repaso', subtitle: 'Responde preguntas de las lecciones que ya completaste.', general: 'Combina preguntas de todas tus lecciones completadas.' },
    sopa: { title: 'Sopa de letras', subtitle: 'Encuentra palabras clave de las lecciones que completaste.', general: 'Combina palabras de todas tus lecciones completadas.' },
    ahorcado: { title: 'Ahorcado', subtitle: 'Adivina palabras de las lecciones que ya completaste.', general: 'Mezcla pistas de todas tus lecciones completadas.' },
  }[kind];
  const [error, setError] = useState('');
  const [options, setOptions] = useState<GameOptions>();
  const [levels, setLevels] = useState<LevelSummary[]>([]);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  useFocusEffect(useCallback(() => {
    let active = true;
    setError('');
    Promise.all([readGameOptions(), readLevels()])
      .then(([available, catalog]) => { if (active) { setOptions(available); setLevels(catalog.items); } })
      .catch(cause => { if (active) setError(errorMessage(cause)); });
    return () => { active = false; };
  }, []));

  async function begin(levelId?: string) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    const gameType: GameSession['gameType'] = kind === 'sopa' ? 'WORD_SEARCH' : kind === 'ahorcado' ? 'HANGMAN' : 'QUIZ';
    setError('');
    try {
      const session = await startGame(gameType, levelId ? 'LEVEL' : 'GENERAL', levelId);
      navigation.navigate('GamePlay', { sessionId: session.id });
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  const { width } = useWindowDimensions();
  const scale = Math.min(width, 490) / frame.referenceWidth;
  const px = (n: number) => n * scale;

  return (
    <TabScreenLayout active="Juegos">
      <View style={[styles.canvas, { width: px(390), height: px(809) }]}>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Volver" onPress={() => navigation.goBack()} style={[styles.back, { left: px(18), top: px(59), width: px(38), height: px(38), borderRadius: px(19) }]}>
          <Svg width={px(20)} height={px(20)} viewBox="0 0 24 24" fill="none">
            <Path d="m14.5 5-7 7 7 7" stroke={colors.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
        </TouchableOpacity>
        <View style={[styles.logo, { left: px(76), top: px(66) }]}><BrandLogo scale={scale} /></View>
        <UserAvatar style={{ position: 'absolute', right: px(18), top: px(60), width: px(38), height: px(40), borderRadius: px(19) }} />

        <Text style={[styles.title, { left: px(20), top: px(110), fontSize: px(22) }]}>{copy.title}</Text>
        <Text style={[styles.subtitle, { left: px(20), top: px(138), fontSize: px(13) }]}>{copy.subtitle}</Text>

        <TouchableOpacity accessibilityRole="button" disabled={busy || !options?.generalAvailable} onPress={() => void begin()} style={[styles.general, { opacity: options?.generalAvailable ? 1 : 0.5, left: px(14), top: px(205), width: px(362), height: px(95), borderRadius: px(20) }]}>
          <View style={[styles.infinity, { left: px(20), top: px(22), width: px(50), height: px(50), borderRadius: px(25) }]}>
            <Svg width={px(28)} height={px(28)} viewBox="0 0 24 24" fill="none">
              <Path d="M8.5 12a3.5 3.5 0 1 1 3.5-3.5c0 3.5-5 7-5 3.5a3.5 3.5 0 1 0 3.5 3.5c0-3.5 5-7 5-3.5a3.5 3.5 0 1 1-3.5 3.5" stroke={colors.surface} strokeWidth={1.8} strokeLinejoin="round" />
            </Svg>
          </View>
          <View style={{ marginLeft: px(82), marginTop: px(20), width: px(228), paddingRight: px(8) }}>
            <Text style={[styles.generalTitle, { fontSize: px(17) }]}>Repaso general</Text>
            <Text style={[styles.generalBody, { fontSize: px(13), lineHeight: px(18), marginTop: px(4) }]}>{copy.general}</Text>
          </View>
          <Svg width={px(18)} height={px(18)} viewBox="0 0 24 24" fill="none" style={{ position: 'absolute', right: px(20), top: px(38) }}>
            <Path d="m9 5 7 7-7 7" stroke={colors.greenDeep} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
        </TouchableOpacity>

        <View style={[styles.sectionRow, { left: px(20), top: px(325), right: px(20) }]}>
          <Text style={[styles.sectionTitle, { fontSize: px(17) }]}>Por nivel</Text>
          <Text style={[styles.sectionMeta, { fontSize: px(13) }]}>{options ? `${options.availableLevelIds.length} listos` : 'Cargando…'}</Text>
        </View>

        {levels.map((item, index) => {
          const level = { number: item.order, title: item.title, available: options?.availableLevelIds.includes(item.id), top: 350 + index * 86 };
          return (
          <View key={level.number} style={[styles.level, { left: px(14), top: px(level.top), width: px(362), height: px(70), borderRadius: px(20), borderColor: level.available ? colors.green : colors.border, borderWidth: level.available ? 1.5 : 1 }]}>
            <View style={[styles.number, { left: px(11), top: px(17), width: px(36), height: px(36), borderRadius: px(18), backgroundColor: level.available ? colors.mint : colors.border }]}>
              <Text style={[styles.numberText, { fontSize: px(16), color: level.available ? colors.ink : colors.inkMuted }]}>{level.number}</Text>
            </View>
            <View style={{ marginLeft: px(58), marginTop: px(14) }}>
              <Text style={[styles.levelTitle, { fontSize: px(14), color: level.available ? colors.ink : colors.inkMuted }]}>{level.title}</Text>
              <Text style={[styles.levelBody, { fontSize: px(12), marginTop: px(3) }]}>{level.available ? `${item.completedLessons} lecciones listas` : 'Sin contenido'}</Text>
            </View>
            {level.available ? (
              <TouchableOpacity accessibilityRole="button" accessibilityLabel="Comenzar repaso" disabled={busy} onPress={() => void begin(item.id)} style={[styles.play, { right: px(14), top: px(17), width: px(86), height: px(36), borderRadius: px(18) }]}>
                <Svg width={px(13)} height={px(13)} viewBox="0 0 14 14" fill="none">
                  <Path d="M4 2.5 11 7l-7 4.5v-9Z" fill={colors.surface} />
                </Svg>
                <Text style={[styles.playText, { fontSize: px(12) }]}>Comenzar</Text>
              </TouchableOpacity>
            ) : (
              <View style={[styles.lock, { right: px(20), top: px(21), width: px(28), height: px(28), borderRadius: px(14) }]}>
                <Svg width={px(14)} height={px(14)} viewBox="0 0 24 24" fill="none">
                  <Path d="M7 10V7.5a5 5 0 0 1 10 0V10" stroke={colors.inkMuted} strokeWidth={1.8} strokeLinecap="round" />
                  <Path d="M5 10h14v11H5V10Z" stroke={colors.inkMuted} strokeWidth={1.8} />
                </Svg>
              </View>
            )}
          </View>
        ); })}

        {options && !options.generalAvailable && <Text style={{ position: 'absolute', top: px(715), left: px(20), right: px(20), color: colors.inkMuted, fontFamily: fontFamily.regular }}>Completa una lección para desbloquear el repaso.</Text>}

        {!!error && (
          <Text accessibilityRole="alert" style={{ position: 'absolute', top: px(755), left: px(20), right: px(20), textAlign: 'center', color: '#C0392B', fontFamily: fontFamily.regular, fontSize: px(11) }}>
            {error}
          </Text>
        )}
      </View>
    </TabScreenLayout>
  );
}

const styles = StyleSheet.create({
  canvas: { backgroundColor: colors.background, overflow: 'hidden' },
  back: { position: 'absolute', backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  logo: { position: 'absolute' },
  title: { position: 'absolute', color: colors.ink, fontFamily: fontFamily.bold },
  subtitle: { position: 'absolute', color: colors.inkMuted, fontFamily: fontFamily.regular },
  general: { position: 'absolute', backgroundColor: '#E0F5E8' },
  infinity: { position: 'absolute', backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center' },
  generalTitle: { color: colors.ink, fontFamily: fontFamily.bold },
  generalBody: { color: colors.inkMuted, fontFamily: fontFamily.regular },
  sectionRow: { position: 'absolute', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { color: colors.heading, fontFamily: fontFamily.extrabold },
  sectionMeta: { color: colors.inkMuted, fontFamily: fontFamily.regular },
  level: { position: 'absolute', backgroundColor: colors.surface },
  number: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  numberText: { fontFamily: fontFamily.bold },
  levelTitle: { fontFamily: fontFamily.bold },
  levelBody: { color: colors.inkMuted, fontFamily: fontFamily.regular },
  play: { position: 'absolute', backgroundColor: colors.ink, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  playText: { color: colors.surface, fontFamily: fontFamily.semibold },
  lock: { position: 'absolute', backgroundColor: colors.border, alignItems: 'center', justifyContent: 'center' },
});
