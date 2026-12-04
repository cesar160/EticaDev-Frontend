import type { ReactNode } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import TabScreenLayout from '../../components/layout/TabScreenLayout';
import MobileHeader from '../../components/layout/MobileHeader';
import { colors, fontFamily } from '../../theme';

type Props = { title: string; description: string; onBack: () => void; children: ReactNode };

export function ProfileForm({ title, description, onBack, children }: Props) {
  return <TabScreenLayout active="Perfil"><View style={form.page}>
    <MobileHeader onBack={onBack} />
    <View style={form.group}>
      <Text accessibilityRole="header" style={form.title}>{title}</Text>
      <Text style={form.text}>{description}</Text>
    </View>
    {children}
  </View></TabScreenLayout>;
}

export function FormAction({ label, onPress, kind = 'primary', disabled = false }: {
  label: string; onPress: () => void; kind?: 'primary' | 'secondary' | 'danger'; disabled?: boolean;
}) {
  return <TouchableOpacity accessibilityRole="button" disabled={disabled} accessibilityState={{ disabled }} onPress={onPress}
    style={[form.action, kind === 'primary' && form.primary, kind === 'danger' && form.danger, disabled && { opacity: 0.55 }]}>
    <Text style={[form.label, kind === 'primary' && { color: colors.surface }, kind === 'danger' && { color: '#A32E23' }]}>{label}</Text>
  </TouchableOpacity>;
}

export const form = StyleSheet.create({
  page: { width: '100%', maxWidth: 490, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 24, gap: 18 },
  title: { fontFamily: fontFamily.extrabold, fontSize: 25, color: colors.ink },
  label: { fontFamily: fontFamily.semibold, fontSize: 15, color: colors.ink },
  text: { fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 21, color: colors.inkMuted },
  group: { gap: 5 },
  card: { gap: 12, borderRadius: 20, padding: 18, backgroundColor: colors.surface },
  tip: { backgroundColor: '#EBF8F2' },
  action: { minHeight: 48, alignItems: 'center', justifyContent: 'center', padding: 10, borderRadius: 26 },
  primary: { backgroundColor: colors.ink },
  danger: { borderWidth: 1, borderColor: '#E6B3AC' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
