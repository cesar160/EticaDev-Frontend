import { StyleSheet, Text, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { colors, fontFamily } from '../../theme';

type Props = {
  message: string;
  tone?: 'error' | 'info' | 'success';
  style?: StyleProp<ViewStyle>;
  onLayout?: (event: LayoutChangeEvent) => void;
};

/** Aviso legible con fondo propio: se coloca fuera de las cards para no competir con Tapi. */
export default function Notice({ message, tone = 'error', style, onLayout }: Props) {
  const palette = tone === 'error'
    ? { bg: '#FDECEA', border: '#F3C1BB', ink: '#9A271E', icon: '#C0392B' }
    : tone === 'success'
      ? { bg: colors.mintWash, border: colors.mint, ink: colors.greenDeep, icon: colors.green }
      : { bg: '#EEF4FB', border: '#C6D8EE', ink: '#22466B', icon: '#3D6FA5' };
  return (
    <View onLayout={onLayout} style={[s.wrap, { backgroundColor: palette.bg, borderColor: palette.border }, style]}>
      <Svg width={18} height={18} viewBox="0 0 20 20" style={s.icon}>
        <Circle cx="10" cy="10" r="9" fill={palette.icon} />
        <Path d={tone === 'success' ? 'm6 10 3 3 5-6' : 'M10 5.5v5.5m0 3h.01'} fill="none" stroke="white" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
      <Text accessibilityRole={tone === 'error' ? 'alert' : 'status'} style={[s.text, { color: palette.ink }]}>{message}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10 },
  icon: { flexShrink: 0 },
  text: { flex: 1, fontFamily: fontFamily.medium, fontSize: 13, lineHeight: 19 },
});
