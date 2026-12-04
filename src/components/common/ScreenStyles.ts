import { StyleSheet } from 'react-native';
import { colors, fontFamily } from '../../theme';

/** Estilos base para las vistas nuevas: ancho de frame Figma y scroll natural. */
export const screenStyles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1, backgroundColor: colors.background },
  content: { alignItems: 'center', paddingHorizontal: 16, paddingVertical: 24, flexGrow: 1 },
  canvas: { width: '100%', maxWidth: 393 },
  title: { color: colors.ink, fontFamily: fontFamily.extrabold, fontSize: 24, marginBottom: 6 },
  subtitle: { color: colors.inkMuted, fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20, marginBottom: 20 },
  card: { backgroundColor: colors.surface, borderRadius: 20, padding: 18, marginBottom: 14 },
  sectionTitle: { color: colors.ink, fontFamily: fontFamily.bold, fontSize: 17, marginBottom: 10 },
  body: { color: colors.inkMuted, fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  primary: { backgroundColor: colors.navy, borderRadius: 26, height: 52, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  primaryText: { color: colors.surface, fontFamily: fontFamily.semibold, fontSize: 16 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10, gap: 12 },
  chip: { backgroundColor: colors.mintWash, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 6, marginRight: 6 },
  chipText: { color: colors.greenDeep, fontFamily: fontFamily.semibold, fontSize: 12 },
  error: { color: '#C0392B', fontFamily: fontFamily.regular, fontSize: 13, marginBottom: 10 },
  demo: { color: colors.greenDeep, fontFamily: fontFamily.semibold, fontSize: 11, marginBottom: 14 },
  option: { borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 14, marginBottom: 10, backgroundColor: colors.surface },
  optionSelected: { borderColor: colors.green, backgroundColor: colors.mintWash },
});
