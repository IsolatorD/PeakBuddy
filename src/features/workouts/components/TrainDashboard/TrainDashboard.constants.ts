import type { Discipline } from '@/features/workouts/engine';

export const TRAIN_DISCIPLINE_LABEL = {
  GYM: 'Gym',
  CROSSFIT: 'CrossFit',
  RUNNING: 'Running',
  SWIMMING: 'Natación',
  CYCLING: 'Ciclismo',
  BREATHING: 'Respiración',
  STRETCHING: 'Estiramiento',
} as const;

export const TRAIN_DISCIPLINES = [
  TRAIN_DISCIPLINE_LABEL.GYM,
  TRAIN_DISCIPLINE_LABEL.CROSSFIT,
  TRAIN_DISCIPLINE_LABEL.RUNNING,
  TRAIN_DISCIPLINE_LABEL.SWIMMING,
  TRAIN_DISCIPLINE_LABEL.CYCLING,
  TRAIN_DISCIPLINE_LABEL.BREATHING,
  TRAIN_DISCIPLINE_LABEL.STRETCHING,
] as const;

export const TRAIN_WEEKDAY_SHORT_ES = ['L', 'M', 'X', 'J', 'V', 'S', 'D'] as const;
export const TRAIN_WEEKDAY_SHORT_EN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

export const DISCIPLINE_SHEET_MAP: Record<string, Discipline> = {
  [TRAIN_DISCIPLINE_LABEL.CROSSFIT]: 'crossfit',
  [TRAIN_DISCIPLINE_LABEL.SWIMMING]: 'swimming',
  [TRAIN_DISCIPLINE_LABEL.CYCLING]: 'cycling',
};
