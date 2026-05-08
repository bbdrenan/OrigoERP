import React, { createContext, useContext } from 'react';
import { useThemeSelector, type ThemeType } from '@/hooks/use-theme-selector';

interface ThemeSelectorContextType {
  currentTheme: ThemeType;
  setTheme: (theme: ThemeType) => Promise<void>;
  isLoading: boolean;
}

const ThemeSelectorContext = createContext<ThemeSelectorContextType | undefined>(undefined);

export function ThemeSelectorProvider({ children }: { children: React.ReactNode }) {
  const themeSelector = useThemeSelector();

  return (
    <ThemeSelectorContext.Provider value={themeSelector}>
      {children}
    </ThemeSelectorContext.Provider>
  );
}

export function useThemeSelectorContext() {
  const context = useContext(ThemeSelectorContext);
  if (!context) {
    throw new Error('useThemeSelectorContext deve ser usado dentro de ThemeSelectorProvider');
  }
  return context;
}
