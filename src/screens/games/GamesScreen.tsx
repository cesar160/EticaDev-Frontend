import { Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { useNavigation } from '@react-navigation/native';
import BrandLogo from '../../components/common/BrandLogo';
import BottomTabBar from '../../components/layout/BottomTabBar';
import TapiMascot from '../../components/mascot/TapiMascot';
import { colors, fontFamily, frame } from '../../theme';
import type { RootScreenProps } from '../../navigation/types';

/** Selector de juegos del frame `Juegos.png` (390x857). */
export default function GamesScreen() {
  const navigation = useNavigation<RootScreenProps<'Games'>['navigation']>();
  const { width } = useWindowDimensions();
  const scale = Math.min(width, 490) / frame.referenceWidth;
  const px = (n: number) => n * scale;
  const demo = (what: string) => Alert.alert('Demo', `${what} se conectará a la API.`);

  const games = [
    { title: 'Quiz', description: 'Preguntas rápidas para repasar tus conocimientos', icon: 'quiz' as const, top: 334 },
    { title: 'Sopa de letras', description: 'Encuentra palabras clave de tus lecciones', icon: 'sopa' as const, top: 462 },
    { title: 'Ahorcados', description: 'Adivina conceptos aprendidos antes de que acabe el tiempo', icon: 'ahorcado' as const, top: 590 },
  ];

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
      <View style={[styles.canvas, { width: px(390), height: px(857) }]}>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Volver" onPress={() => navigation.goBack()} style={[styles.back, { left: px(18), top: px(59), width: px(38), height: px(38), borderRadius: px(19) }]}>
          <Svg width={px(20)} height={px(20)} viewBox="0 0 24 24" fill="none">
            <Path d="m14.5 5-7 7 7 7" stroke={colors.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
        </TouchableOpacity>
        <View style={[styles.logo, { left: px(76), top: px(66) }]}><BrandLogo scale={scale} /></View>
        <Image source={require('../../../assets/avatar.png')} style={{ position: 'absolute', right: px(18), top: px(60), width: px(38), height: px(40), borderRadius: px(19) }} />

        <Text style={[styles.title, { left: px(20), top: px(109), fontSize: px(22) }]}>Juegos</Text>
        <Text style={[styles.subtitle, { left: px(20), top: px(137), fontSize: px(13) }]}>Practica lo que ya aprendiste</Text>

        <View style={[styles.hero, { left: px(14), top: px(157), width: px(362), height: px(135), borderRadius: px(20) }]}>
          <View style={{ paddingLeft: px(20), paddingTop: px(18), width: px(235) }}>
            <Text style={[styles.heroTitle, { fontSize: px(18), lineHeight: px(23) }]}>{'Repasa tus lecciones\nde forma divertida'}</Text>
            <Text style={[styles.heroBody, { fontSize: px(12), lineHeight: px(17), marginTop: px(6) }]}>
              Repasa conceptos y sigue aprendiendo mientras juegas
            </Text>
          </View>
          <TapiMascot mood="feliz" size={px(150)} style={{ position: 'absolute', right: px(-8), top: px(-10) }} label="Tapi invita a jugar" />
        </View>

        <Text style={[styles.sectionTitle, { left: px(20), top: px(306), fontSize: px(17) }]}>Elige un tipo de juego</Text>

        {games.map((game) => (
          <TouchableOpacity
            key={game.title}
            accessibilityRole="button"
            onPress={() => {
              if (game.title === 'Quiz') navigation.navigate('QuizReviewSelection', { kind: 'quiz' });
              else if (game.title === 'Sopa de letras') navigation.navigate('WordSearchSelection', {});
              else navigation.navigate('HangmanSelection', {});
            }}
            style={[styles.gameCard, { left: px(14), top: px(game.top), width: px(362), height: px(100), borderRadius: px(20) }]}
          >
            <View style={[styles.iconBox, { left: px(16), top: px(22), width: px(56), height: px(56), borderRadius: px(16) }]}>
              <GameIcon kind={game.icon} size={px(28)} />
            </View>
            <View style={{ marginLeft: px(86), marginTop: px(23), width: px(215) }}>
              <Text style={[styles.gameTitle, { fontSize: px(17) }]}>{game.title}</Text>
              <Text style={[styles.gameDesc, { fontSize: px(13), lineHeight: px(18), marginTop: px(5) }]}>{game.description}</Text>
            </View>
            <View style={[styles.chevron, { right: px(16), top: px(34), width: px(32), height: px(32), borderRadius: px(16) }]}>
              <Svg width={px(16)} height={px(16)} viewBox="0 0 24 24" fill="none">
                <Path d="m9 5 7 7-7 7" stroke={colors.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
              </Svg>
            </View>
          </TouchableOpacity>
        ))}

        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
          <BottomTabBar
            active="Juegos"
            onTab={(tab) => {
              if (tab === 'Inicio') navigation.navigate('Home');
              else if (tab === 'Lecciones') navigation.navigate('Levels');
              else if (tab === 'Perfil') navigation.navigate('Profile');
            }}
          />
        </View>
      </View>
    </ScrollView>
  );
}

function GameIcon({ kind, size }: { kind: 'quiz' | 'sopa' | 'ahorcado'; size: number }) {
  if (kind === 'quiz') {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Rect x="4" y="2.5" width="16" height="19" rx="4" stroke={colors.greenDeep} strokeWidth={1.8} />
        <Path d="M9.5 9.5a2.5 2.5 0 1 1 4.3 1.7c-.9.9-1.8 1.2-1.8 2.8" stroke={colors.greenDeep} strokeWidth={1.7} strokeLinecap="round" />
        <Path d="M12 17.6h.01" stroke={colors.greenDeep} strokeWidth={2.2} strokeLinecap="round" />
      </Svg>
    );
  }
  if (kind === 'sopa') {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Rect x="3" y="3" width="18" height="18" rx="3" stroke={colors.greenDeep} strokeWidth={1.8} />
        <Path d="M9 3v18M15 3v18M3 9h18M3 15h18" stroke={colors.greenDeep} strokeWidth={1.4} />
        <Path d="m5 7 4 4M17 17l-3-3" stroke={colors.greenDeep} strokeWidth={2} strokeLinecap="round" />
      </Svg>
    );
  }
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4 21h16M8 21V8h6M11 8a3 3 0 1 0-3-3" stroke={colors.greenDeep} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M11 12.5 7 16M11 12.5l4 3.5" stroke={colors.greenDeep} strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M6 4h12" stroke={colors.greenDeep} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.background },
  scrollContent: { alignItems: 'center' },
  canvas: { backgroundColor: colors.background, overflow: 'hidden' },
  back: { position: 'absolute', backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  logo: { position: 'absolute' },
  title: { position: 'absolute', color: colors.ink, fontFamily: fontFamily.bold },
  subtitle: { position: 'absolute', color: colors.inkMuted, fontFamily: fontFamily.regular },
  hero: { position: 'absolute', backgroundColor: '#E0F5E8', overflow: 'hidden' },
  heroTitle: { color: colors.ink, fontFamily: fontFamily.extrabold },
  heroBody: { color: colors.inkMuted, fontFamily: fontFamily.regular },
  sectionTitle: { position: 'absolute', color: colors.heading, fontFamily: fontFamily.extrabold },
  gameCard: { position: 'absolute', backgroundColor: colors.surface },
  iconBox: { position: 'absolute', backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  gameTitle: { color: colors.ink, fontFamily: fontFamily.bold },
  gameDesc: { color: colors.inkMuted, fontFamily: fontFamily.regular },
  chevron: { position: 'absolute', backgroundColor: colors.border, alignItems: 'center', justifyContent: 'center' },
});
