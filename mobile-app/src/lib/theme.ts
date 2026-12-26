import { useColorScheme } from 'react-native'
import { radii, spacing, themeColors, type ThemePalette } from '../../../shared/theme/tokens'

export const colors = themeColors
export { radii, spacing }

export function useTheme(): { mode: 'light' | 'dark'; palette: ThemePalette; isDark: boolean } {
  const scheme = useColorScheme()
  const isDark = scheme === 'dark'
  return {
    mode: isDark ? 'dark' : 'light',
    palette: isDark ? themeColors.dark : themeColors.light,
    isDark,
  }
}

// Non-hook default export for modules that only need static token access.
export const lightPalette = themeColors.light
