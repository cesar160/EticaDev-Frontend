import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import BrandLogo from '../../components/common/BrandLogo';
import TapiMascot from '../../components/mascot/TapiMascot';
import { colors, fontFamily, frame } from '../../theme';
import type { RootScreenProps } from '../../navigation/types';
import UserAvatar from '../../components/common/UserAvatar';

type Variant = 'error' | 'preparing' | 'no-energy' | 'no-lessons';

const DATA: Record<Variant, {
  kicker: string; title: string; body: string; cardTitle: string; cardBody: string;
  icon: 'error' | 'loading' | 'energy' | 'book'; chip?: string;
  button: string; link: string; dots?: boolean; linkRoute: 'Levels' | 'Games' | 'LessonIntro';
}> = {
  error: {
    kicker: 'CONEXIÓN', title: 'No pudimos cargar la actividad',
    body: 'Ocurrió un problema al preparar el ejercicio. Puedes volver a intentarlo.',
    cardTitle: 'La actividad no está disponible', cardBody: 'Revisa tu conexión o inténtalo de nuevo.',
    icon: 'error', chip: 'No se descontó energía', button: 'Reintentar', link: 'Volver a lecciones', linkRoute: 'Levels',
  },
  preparing: {
    kicker: 'ACTIVIDAD EN PREPARACIÓN', title: 'Preparando tu actividad...',
    body: 'Estamos organizando las preguntas con el contenido de la lección.',
    cardTitle: 'Creando tu ejercicio', cardBody: 'La actividad aparecerá cuando esté lista.',
    icon: 'loading', button: 'Volver', link: 'Preparando contenido educativo', linkRoute: 'LessonIntro', dots: true,
  },
  'no-energy': {
    kicker: 'TU ENERGÍA', title: 'Sin energía por ahora',
    body: 'Necesitas recuperar energía para volver a intentar la actividad.',
    cardTitle: '0 de 4 energías', cardBody: 'Cada energía se recupera en 6 horas.',
    icon: 'energy', button: 'Ir a juegos de repaso', link: 'Volver a niveles', linkRoute: 'Levels',
  },
  'no-lessons': {
    kicker: 'JUEGOS DE REPASO', title: 'Primero, una lección',
    body: 'Los juegos utilizan el contenido de las lecciones que ya completaste.',
    cardTitle: 'Tu repaso comienza pronto', cardBody: 'Completa una lección para habilitar los juegos.',
    icon: 'book', chip: '0 lecciones disponibles', button: 'Ir a mis lecciones', link: 'Volver a Juegos', linkRoute: 'Games',
  },
};

/** Estados del sistema según los frames `Estado · *.png` de Figma. */
export default function StateScreen({ navigation, route }: RootScreenProps<'AppState'>) {
  const variant = route.params?.variant ?? 'error';
  const data = DATA[variant];
  const { width } = useWindowDimensions();
  const scale = Math.min(width, 490) / frame.referenceWidth;
  const px = (n: number) => n * scale;

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
      <View style={[styles.canvas, { width: px(390), height: px(variant === 'error' ? 979 : 950) }]}>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Volver" onPress={() => navigation.goBack()} style={[styles.back, { left: px(18), top: px(54), width: px(38), height: px(38), borderRadius: px(19) }]}>
          <Svg width={px(20)} height={px(20)} viewBox="0 0 24 24" fill="none"><Path d="m14.5 5-7 7 7 7" stroke={colors.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
        </TouchableOpacity>
        <View style={[styles.logo, { left: px(76), top: px(61) }]}><BrandLogo scale={scale} /></View>
        <UserAvatar style={{ position: 'absolute', right: px(18), top: px(55), width: px(38), height: px(40), borderRadius: px(19) }} />

        <Text style={[styles.kicker, { left: px(20), top: px(120), fontSize: px(11) }]}>{data.kicker}</Text>
        <Text style={[styles.title, { left: px(20), top: px(146), width: px(350), fontSize: px(24), lineHeight: px(30) }]}>{data.title}</Text>
        <Text style={[styles.body, { left: px(20), top: px(226), width: px(340), fontSize: px(14), lineHeight: px(20) }]}>{data.body}</Text>

        <View style={[styles.card, { left: px(14), top: px(310), width: px(362), height: px(450), borderRadius: px(20) }]}>
          <View style={[styles.icon, { left: px(161), top: px(26), width: px(48), height: px(48), borderRadius: px(24) }]}>
            <StateIcon kind={data.icon} size={px(24)} />
          </View>
          <Text style={[styles.cardTitle, { top: px(92), left: px(24), right: px(24), fontSize: px(16) }]}>{data.cardTitle}</Text>
          <Text style={[styles.bodyCenter, { top: px(128), left: px(24), right: px(24), fontSize: px(13), lineHeight: px(19) }]}>{data.cardBody}</Text>
          <View style={[styles.bigCircle, { left: px(46), top: px(170), width: px(270), height: px(270), borderRadius: px(135) }]} />
          <View style={[styles.innerCircle, { left: px(96), top: px(220), width: px(170), height: px(170), borderRadius: px(85) }]} />
          <TapiMascot mood="saludando" size={px(190)} style={{ position: 'absolute', left: px(86), top: px(212) }} label="Tapi en el estado" />
          {variant === 'no-energy' && (
            <View style={[styles.bars, { top: px(168), left: 0, right: 0 }]}>
              {[0, 1, 2, 3].map((i) => <View key={i} style={{ width: px(38), height: px(7), borderRadius: px(4), backgroundColor: colors.border }} />)}
            </View>
          )}
        </View>

        {data.chip && (
          <View style={[styles.chip, { left: px(32), top: px(775), width: px(variant === 'no-lessons' ? 245 : 220), height: px(32), borderRadius: px(16) }]}>
            <Text style={{ color: colors.greenDeep, fontFamily: fontFamily.semibold, fontSize: px(12) }}>{data.chip}</Text>
          </View>
        )}
        {variant === 'no-energy' && (
          <View style={{ position: 'absolute', left: px(32), top: px(778), flexDirection: 'row', alignItems: 'center', gap: px(6) }}>
            <Svg width={px(16)} height={px(16)} viewBox="0 0 24 24" fill="none"><Path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z" stroke={colors.greenDeep} strokeWidth={1.7} /><Path d="M12 7v5l3.5 2" stroke={colors.greenDeep} strokeWidth={1.7} strokeLinecap="round" /></Svg>
            <Text style={{ color: colors.greenDeep, fontFamily: fontFamily.semibold, fontSize: px(12) }}>Próxima energía: 02 h 15 min</Text>
          </View>
        )}
        {data.dots && (
          <View style={{ position: 'absolute', left: 0, right: 0, top: px(770), flexDirection: 'row', justifyContent: 'center', gap: px(6) }}>
            {[1, 2, 3].map((n) => <View key={n} style={{ width: px(8), height: px(8), borderRadius: px(4), backgroundColor: n === 2 ? colors.green : colors.border }} />)}
          </View>
        )}

        <TouchableOpacity accessibilityRole="button" onPress={() => navigation.navigate(data.linkRoute)} style={[styles.button, { left: px(20), top: px(variant === 'error' ? 835 : 820), width: px(350), height: px(52), borderRadius: px(26) }]}>
          <Text style={[styles.buttonText, { fontSize: px(16) }]}>{data.button}</Text>
        </TouchableOpacity>
        <TouchableOpacity accessibilityRole="button" onPress={() => navigation.navigate(data.linkRoute)} style={[styles.link, { top: px(variant === 'error' ? 905 : 890), left: px(20), right: px(20) }]}>
          <Text style={[styles.body, { position: 'relative', fontSize: px(14), textAlign: 'center' }]}>{data.link}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

function StateIcon({ kind, size }: { kind: string; size: number }) {
  const color = colors.greenDeep;
  if (kind === 'loading') {
    return <Svg width={size} height={size} viewBox="0 0 24 24" fill="none"><Path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" stroke={color} strokeWidth={2} strokeLinecap="round" /></Svg>;
  }
  if (kind === 'energy') {
    return <Svg width={size} height={size} viewBox="0 0 24 24" fill="none"><Path d="M13.5 2 4 14h6l-1.5 8L20 9h-6l-.5-7Z" stroke={color} strokeWidth={1.8} strokeLinejoin="round" /></Svg>;
  }
  if (kind === 'book') {
    return <Svg width={size} height={size} viewBox="0 0 24 24" fill="none"><Path d="M12 6C9 3.8 6 3.8 3 5v14c3-1.2 6-1.2 9 1 3-2.2 6-2.2 9-1V5c-3-1.2-6-1.2-9 1Z" stroke={color} strokeWidth={1.7} strokeLinejoin="round" /></Svg>;
  }
  return <Svg width={size} height={size} viewBox="0 0 24 24" fill="none"><Path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z" stroke={color} strokeWidth={1.7} /><Path d="M8 8l8 8M16 8l-8 8" stroke={color} strokeWidth={1.7} strokeLinecap="round" /></Svg>;
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.background },
  scrollContent: { alignItems: 'center' },
  canvas: { backgroundColor: colors.background, overflow: 'hidden' },
  back: { position: 'absolute', backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  logo: { position: 'absolute' },
  kicker: { position: 'absolute', color: colors.greenDeep, fontFamily: fontFamily.bold },
  title: { position: 'absolute', color: colors.ink, fontFamily: fontFamily.extrabold },
  body: { color: colors.inkMuted, fontFamily: fontFamily.regular, position: 'absolute' },
  card: { position: 'absolute', backgroundColor: colors.surface, overflow: 'hidden' },
  icon: { position: 'absolute', backgroundColor: '#EBF8F2', alignItems: 'center', justifyContent: 'center' },
  cardTitle: { position: 'absolute', color: colors.ink, fontFamily: fontFamily.extrabold, textAlign: 'center' },
  bodyCenter: { position: 'absolute', color: colors.inkMuted, fontFamily: fontFamily.regular, textAlign: 'center' },
  bigCircle: { position: 'absolute', backgroundColor: '#F3FAF6' },
  innerCircle: { position: 'absolute', backgroundColor: '#F0F8F3' },
  bars: { position: 'absolute', flexDirection: 'row', justifyContent: 'center', gap: 8 },
  chip: { position: 'absolute', backgroundColor: '#EBF8F2', alignItems: 'center', justifyContent: 'center' },
  button: { position: 'absolute', backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: colors.surface, fontFamily: fontFamily.semibold },
  link: { position: 'absolute', alignItems: 'center' },
});
