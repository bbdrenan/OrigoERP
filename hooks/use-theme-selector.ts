import { useState, useCallback, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ThemeType = 'normal' | 'premium';

export interface UseThemeSelectorReturn {
  currentTheme: ThemeType;
  setTheme: (theme: ThemeType) => Promise<void>;
  isLoading: boolean;
}

const THEME_STORAGE_KEY = '@origo_theme';
const DEFAULT_THEME: ThemeType = 'normal';

export function useThemeSelector(): UseThemeSelectorReturn {
  const [currentTheme, setCurrentTheme] = useState<ThemeType>(DEFAULT_THEME);
  const [isLoading, setIsLoading] = useState(true);

  // Load theme from storage on mount
  useEffect(() => {
    loadTheme();
  }, []);

  const loadTheme = useCallback(async () => {
    try {
      setIsLoading(true);
      const savedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme === 'normal' || savedTheme === 'premium') {
        setCurrentTheme(savedTheme);
      } else {
        setCurrentTheme(DEFAULT_THEME);
      }
    } catch (error) {
      console.error('[ThemeSelector] Erro ao carregar tema:', error);
      setCurrentTheme(DEFAULT_THEME);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const setTheme = useCallback(async (theme: ThemeType) => {
    try {
      setCurrentTheme(theme);
      await AsyncStorage.setItem(THEME_STORAGE_KEY, theme);
      console.log(`[ThemeSelector] Tema alterado para: ${theme}`);
    } catch (error) {
      console.error('[ThemeSelector] Erro ao salvar tema:', error);
      // Revert on error
      const savedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme === 'normal' || savedTheme === 'premium') {
        setCurrentTheme(savedTheme);
      }
    }
  }, []);

  return {
    currentTheme,
    setTheme,
    isLoading,
  };
}
