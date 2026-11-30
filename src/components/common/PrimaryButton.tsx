import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colors, fontFamily } from '../../theme';

type Props = {
  label: string;
  onPress: () => void;
  width: number;
  height: number;
  fontSize?: number;
  disabled?: boolean;
  showChevron?: boolean;
};

/** Botón principal negro del sistema de Figma: píldora con texto y chevron opcional. */
export default function PrimaryButton({
  label,
  onPress,
  width,
  height,
  fontSize = 20,
  disabled = false,
  showChevron = true,
}: Props) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      disabled={disabled}
      accessibilityState={{ disabled }}
      activeOpacity={0.86}
      style={[styles.button, { opacity: disabled ? 0.55 : 1, width, height, borderRadius: height / 2 }]}
    >
      <View style={styles.content}>
        <Text style={[styles.label, { fontSize }]}>{label}</Text>
        {showChevron && (
          <Svg width={fontSize * 0.7} height={fontSize} viewBox="0 0 14 20" fill="none">
            <Path
              d="M4 3L11 10L4 17"
              stroke={colors.surface}
              strokeWidth={2.4}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  label: {
    color: colors.surface,
    fontFamily: fontFamily.semibold,
  },
});
