export const SETTINGS_LANGUAGE_OPTIONS = ['es', 'en'] as const;

export const SETTINGS_THEME_OPTIONS = {
  DARK: 'dark',
  LIGHT: 'light',
} as const;

export const SETTINGS_THEME_LIST = [
  SETTINGS_THEME_OPTIONS.DARK,
  SETTINGS_THEME_OPTIONS.LIGHT,
] as const;

export const SETTINGS_UNIT_OPTIONS = ['kg', 'lb'] as const;

export const SETTINGS_GOAL_LIMITS = {
  STEPS_MIN: 3000,
  STEPS_MAX: 20000,
  STEPS_STEP: 1000,
  MOVE_MIN: 10,
  MOVE_MAX: 120,
  MOVE_STEP: 5,
  STRETCH_MIN: 3,
  STRETCH_MAX: 30,
  STRETCH_STEP: 1,
} as const;
