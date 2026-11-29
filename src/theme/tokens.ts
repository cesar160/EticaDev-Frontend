/**
 * Tokens medidos directamente de los frames de Figma en `Figma eticadev/`.
 * No inventar valores nuevos aquí: cualquier color nuevo debe venir de un frame.
 */
export const colors = {
  background: '#F5F6F7',
  surface: '#FFFFFF',
  ink: '#17191B',
  heading: '#1A1A1A',
  inkMuted: '#6B7280',
  green: '#35C575',
  greenDeep: '#238A58',
  mint: '#CCF1D9',
  mintSurface: '#E0F5E8',
  mintTint: '#ECF7F0',
  mintWash: '#EBF8F2',
  border: '#ECEEF0',
  borderStrong: '#CDCFD3',
  navy: '#060A1D',
  navySoft: '#111527',
  slate: '#45516F',
  slateText: '#596675',
  linkGreen: '#2BA161',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 20,
  xl: 28,
  pill: 999,
} as const;

/**
 * expo-font usa como `fontFamily` la clave con la que se cargó cada archivo,
 * no el nombre genérico "Inter". Ver `App.tsx`.
 */
export const fontFamily = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  extrabold: 'Inter_800ExtraBold',
} as const;

export const typography = {
  size: {
    caption: 12,
    label: 13,
    body: 15,
    bodyLarge: 16,
    subtitle: 17,
    title: 22,
    heading: 28,
    display: 36,
  },
} as const;

export const frame = {
  /** Ancho de los frames móviles de Figma; la UI se escala desde esta referencia. */
  referenceWidth: 393,
  minTouchTarget: 48,
} as const;
