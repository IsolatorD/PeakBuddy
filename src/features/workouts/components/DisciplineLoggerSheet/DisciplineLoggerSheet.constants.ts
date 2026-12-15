import type { DisciplineOption } from './DisciplineLoggerSheetInterface';

export const DISCIPLINE_OPTIONS: readonly DisciplineOption[] = [
  { id: 'crossfit', es: 'CrossFit / HIIT', en: 'CrossFit / HIIT', met: 8.0 },
  { id: 'swimming', es: 'Natación', en: 'Swimming', met: 7.0 },
  { id: 'running', es: 'Correr / Trote', en: 'Running / Jog', met: 8.5 },
  { id: 'walking', es: 'Caminata', en: 'Walking', met: 3.5 },
  { id: 'cycling', es: 'Ciclismo', en: 'Cycling', met: 6.8 },
  { id: 'calisthenics', es: 'Calistenia', en: 'Calisthenics', met: 5.0 },
  { id: 'yoga', es: 'Yoga / Movilidad', en: 'Yoga / Mobility', met: 2.5 },
] as const;

export const INTENSITY_OPTIONS = [
  { id: 'low', es: 'Suave', en: 'Light' },
  { id: 'moderate', es: 'Moderada', en: 'Moderate' },
  { id: 'high', es: 'Alta', en: 'High' },
] as const;
