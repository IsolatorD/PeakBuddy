import React, { createContext, use, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';

import { type AppThemeMode, PALETTE } from '../tokens';
import type { AppThemeContextValue, AppThemeProviderProps } from './themeContextInterface';

const AppThemeContext = createContext<AppThemeContextValue | null>(null);

export function AppThemeProvider({ children }: AppThemeProviderProps) {
  const systemScheme = useColorScheme();
  const [overrideMode, setOverrideMode] = useState<AppThemeMode | null>(null);

  const mode: AppThemeMode = overrideMode ?? (systemScheme === 'light' ? 'light' : 'dark');

  const value = useMemo<AppThemeContextValue>(
    () => ({
      mode,
      tokens: PALETTE[mode],
      setMode: (next) => setOverrideMode(next),
      toggleMode: () => setOverrideMode((prev) => ((prev ?? mode) === 'dark' ? 'light' : 'dark')),
    }),
    [mode]
  );

  return <AppThemeContext value={value}>{children}</AppThemeContext>;
}

export function useAppTheme(): AppThemeContextValue {
  const ctx = use(AppThemeContext);
  if (!ctx) {
    throw new Error('useAppTheme must be used inside AppThemeProvider');
  }
  return ctx;
}
