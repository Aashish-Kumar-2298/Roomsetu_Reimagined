export const themeColors = {
  light: {
    canvas: '#F6F8FC',
    surface: '#FFFFFF',
    subtle: '#EEF2F7',
    border: '#DCE3EE',
    borderStrong: '#C2CDDE',
    textPrimary: '#0F172A',
    textSecondary: '#475569',
    textMuted: '#64748B',
    brand: '#84CC16',
    brandPressed: '#65A30D',
    brandText: '#4D7C0F',
    brandOnPrimary: '#0F172A',
    brandSoft: '#ECFCCB',
    accent: '#1D4ED8',
    accentSoft: '#EFF6FF',
    overlay: 'rgba(15, 23, 42, 0.45)',
  },
  dark: {
    canvas: '#0A101D',
    surface: '#111A2E',
    subtle: '#1A2640',
    border: '#243352',
    borderStrong: '#33476E',
    textPrimary: '#F1F5F9',
    textSecondary: '#94A3B8',
    textMuted: '#64748B',
    brand: '#84CC16',
    brandPressed: '#A3E635',
    brandText: '#A3E635',
    brandOnPrimary: '#0A101D',
    brandSoft: '#1C2F1A',
    accent: '#38BDF8',
    accentSoft: '#112B3F',
    overlay: 'rgba(2, 6, 23, 0.68)',
  },
  status: {
    success: '#16A34A',
    successSoft: '#F0FDF4',
    warning: '#D97706',
    warningSoft: '#FFFBEB',
    error: '#DC2626',
    errorSoft: '#FEF2F2',
    info: '#2563EB',
    infoSoft: '#EFF6FF',
  },
} as const

export const radii = {
  control: 12,
  card: 16,
  sheet: 24,
  pill: 9999,
} as const

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const

export type ThemeMode = 'light' | 'dark'
export type ThemePalette = (typeof themeColors)['light'] | (typeof themeColors)['dark']
