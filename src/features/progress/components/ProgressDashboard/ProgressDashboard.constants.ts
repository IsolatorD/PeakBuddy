import type { MuscleGroup } from '@/features/workouts/engine';

export const HEATMAP_SIDE = {
  FRONT: 'front',
  BACK: 'back',
} as const;

export const VOLUME_STATUS = {
  NONE: 'none',
  LOW: 'low',
  OPTIMAL: 'optimal',
  HIGH: 'high',
} as const;

export const VOLUME_STATUS_I18N_KEYS = {
  [VOLUME_STATUS.NONE]: 'progress.statusNone',
  [VOLUME_STATUS.LOW]: 'progress.statusLow',
  [VOLUME_STATUS.OPTIMAL]: 'progress.statusOptimal',
  [VOLUME_STATUS.HIGH]: 'progress.statusHigh',
} as const;

export const DEFAULT_MUSCLE_BY_SIDE: Record<
  (typeof HEATMAP_SIDE)[keyof typeof HEATMAP_SIDE],
  MuscleGroup
> = {
  [HEATMAP_SIDE.FRONT]: 'chest',
  [HEATMAP_SIDE.BACK]: 'upper_back',
};

export const MUSCLE_LABELS: Record<MuscleGroup, { es: string; en: string }> = {
  chest: { es: 'Pecho', en: 'Chest' },
  upper_back: { es: 'Espalda Alta', en: 'Upper Back' },
  lats: { es: 'Dorsales', en: 'Lats' },
  shoulders: { es: 'Hombros', en: 'Shoulders' },
  biceps: { es: 'Bíceps', en: 'Biceps' },
  triceps: { es: 'Tríceps', en: 'Triceps' },
  forearms: { es: 'Antebrazos', en: 'Forearms' },
  abs: { es: 'Core / Abdomen', en: 'Core / Abs' },
  quads: { es: 'Cuádriceps', en: 'Quads' },
  hamstrings: { es: 'Isquiotibiales', en: 'Hamstrings' },
  glutes: { es: 'Glúteos', en: 'Glutes' },
  calves: { es: 'Pantorrillas', en: 'Calves' },
  traps: { es: 'Trapecio', en: 'Traps' },
  lower_back: { es: 'Lumbar', en: 'Lower Back' },
};

export const FRONT_MUSCLE_CHIPS: readonly MuscleGroup[] = ['chest', 'shoulders', 'biceps', 'abs', 'quads'];
export const BACK_MUSCLE_CHIPS: readonly MuscleGroup[] = [
  'upper_back',
  'lats',
  'triceps',
  'glutes',
  'hamstrings',
  'calves',
];
