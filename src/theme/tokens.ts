export type AppThemeMode = 'dark' | 'light';

export interface ThemeTokens {
  bg: string;
  surface: string;
  elevated: string;
  border: string;
  inputBorder: string;
  text: string;
  muted: string;
  brandPrimary: string;
  brandPrimaryDark: string;
  onBrandPrimary: string;
  textBrand: string;
  textAccent: string;
  textWarm: string;
  textDanger: string;
  softBrand: string;
  softAccent: string;
  softWarm: string;
  softDanger: string;
  tabBg: string;
  inputBg: string;
  muscleIdle: string;
  heatmap: {
    none: string;
    low: string;
    medium: string;
    optimal: string;
    high: string;
  };
}

export const PALETTE: Record<AppThemeMode, ThemeTokens> = {
  dark: {
    bg: '#0F121C',
    surface: '#181C2B',
    elevated: '#22283C',
    border: 'rgba(255, 255, 255, 0.08)',
    inputBorder: 'rgba(255, 255, 255, 0.14)',
    text: '#F8FAFC',
    muted: '#9AA5BC',
    brandPrimary: '#10B981',
    brandPrimaryDark: '#059669',
    onBrandPrimary: '#062118',
    textBrand: '#34D399',
    textAccent: '#38BDF8',
    textWarm: '#FBBF24',
    textDanger: '#FB7185',
    softBrand: 'rgba(52, 211, 153, 0.14)',
    softAccent: 'rgba(56, 189, 248, 0.14)',
    softWarm: 'rgba(251, 191, 36, 0.14)',
    softDanger: 'rgba(251, 113, 133, 0.14)',
    tabBg: '#131724',
    inputBg: '#0F121C',
    muscleIdle: '#262E44',
    heatmap: {
      none: '#262E44',
      low: '#0284C7',
      medium: '#10B981',
      optimal: '#22C55E',
      high: '#F59E0B',
    },
  },
  light: {
    bg: '#F4F7FB',
    surface: '#FFFFFF',
    elevated: '#EEF2F9',
    border: 'rgba(15, 23, 42, 0.08)',
    inputBorder: 'rgba(15, 23, 42, 0.14)',
    text: '#0F172A',
    muted: '#475569',
    brandPrimary: '#10B981',
    brandPrimaryDark: '#059669',
    onBrandPrimary: '#062118',
    // WCAG AA >= 5.0:1 on #FFFFFF
    textBrand: '#047857',
    textAccent: '#0369A1',
    textWarm: '#B45309',
    textDanger: '#BE123C',
    softBrand: 'rgba(4, 120, 87, 0.10)',
    softAccent: 'rgba(3, 105, 161, 0.10)',
    softWarm: 'rgba(180, 83, 9, 0.10)',
    softDanger: 'rgba(190, 18, 60, 0.10)',
    tabBg: '#FFFFFF',
    inputBg: '#FFFFFF',
    muscleIdle: '#CBD5E1',
    heatmap: {
      none: '#CBD5E1',
      low: '#0284C7',
      medium: '#10B981',
      optimal: '#16A34A',
      high: '#D97706',
    },
  },
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
} as const;

export const RADIUS = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  pill: 999,
} as const;

export const TOUCH_MIN = 44;

export const FONT_WEIGHT = {
  regular: '400' as const,
  medium: '500' as const,
  title: '600' as const,
  hero: '700' as const,
};
