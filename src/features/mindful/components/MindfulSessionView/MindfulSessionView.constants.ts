export const MINDFUL_MODE = {
  BREATHING: 'breathing',
  STRETCHING: 'stretching',
} as const;

export const MINDFUL_MODES = [
  MINDFUL_MODE.BREATHING,
  MINDFUL_MODE.STRETCHING,
] as const;

export const MINDFUL_DEFAULT_SECONDS = 300;
export const MINDFUL_PHASE_INTERVAL_SECONDS = 4;

export const MINDFUL_PHASES_ES = ['Inhala · 4s', 'Sostén · 4s', 'Exhala · 4s'] as const;
export const MINDFUL_PHASES_EN = ['Inhale · 4s', 'Hold · 4s', 'Exhale · 4s'] as const;
