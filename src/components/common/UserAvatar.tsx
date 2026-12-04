import type { StyleProp, ViewStyle } from 'react-native';
import { StyleSheet, Text, View } from 'react-native';
import { getDisplayName } from '../../api/account';
import { colors, fontFamily } from '../../theme';

/** Iniciales del usuario: primera letra del nombre y del apellido paterno. */
export function initialsFromName(name?: string): string {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  const first = parts[0][0] ?? '';
  const second = parts.length >= 3 ? parts[2][0] ?? '' : parts.length >= 2 ? parts[1][0] ?? '' : '';
  return `${first}${second}`.toUpperCase();
}

export default function UserAvatar({
  name,
  style,
  fontSize = 14,
}: {
  name?: string;
  style?: StyleProp<ViewStyle>;
  fontSize?: number;
}) {
  const displayName = name ?? getDisplayName();
  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={`Avatar de ${displayName || 'usuario'}`}
      style={[styles.avatar, style]}
    >
      <Text style={[styles.text, { fontSize }]}>{initialsFromName(displayName)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: colors.surface,
    fontFamily: fontFamily.bold,
    textTransform: 'uppercase',
  },
});
