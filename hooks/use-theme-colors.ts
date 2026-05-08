import { useMemo } from 'react';
import { useThemeSelectorContext } from '@/lib/theme-selector-provider';
import { themeColors } from '@/theme.config';

export interface ThemeColorPalette {
  primary: string;
  background: string;
  surface: string;
  foreground: string;
  muted: string;
  border: string;
  success: string;
  warning: string;
  error: string;
  accent: string;
  graffiti1?: string;
  graffiti2?: string;
  graffiti3?: string;
  graffiti4?: string;
}

export function useThemeColors(): ThemeColorPalette {
  const { currentTheme } = useThemeSelectorContext();

  return useMemo(() => {
    const themeConfig = themeColors as any;
    const theme = themeConfig[currentTheme];
    
    if (!theme) {
      console.warn(`[useThemeColors] Tema ${currentTheme} não encontrado`);
      return themeConfig.normal;
    }

    // Return light theme colors
    return {
      primary: theme.primary?.light || '#001F3F',
      background: theme.background?.light || '#FFFFFF',
      surface: theme.surface?.light || '#F0F4F8',
      foreground: theme.foreground?.light || '#001F3F',
      muted: theme.muted?.light || '#4A6FA5',
      border: theme.border?.light || '#D1DFE8',
      success: theme.success?.light || '#10B981',
      warning: theme.warning?.light || '#F59E0B',
      error: theme.error?.light || '#EF4444',
      accent: theme.accent?.light || '#0066CC',
      graffiti1: theme.graffiti1?.light,
      graffiti2: theme.graffiti2?.light,
      graffiti3: theme.graffiti3?.light,
      graffiti4: theme.graffiti4?.light,
    };
  }, [currentTheme]);
}
