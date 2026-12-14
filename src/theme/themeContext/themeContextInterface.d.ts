import type React from 'react';

import type { AppThemeMode, ThemeTokens } from '../tokens';

export interface AppThemeContextValue {
  mode: AppThemeMode;
  tokens: ThemeTokens;
  setMode: (mode: AppThemeMode) => void;
  toggleMode: () => void;
}

export interface AppThemeProviderProps {
  children: React.ReactNode;
}
