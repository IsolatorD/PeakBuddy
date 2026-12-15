import type { MuscleChoice } from './CustomExerciseSheetInterface';

export const CUSTOM_MUSCLE_CHOICES: readonly MuscleChoice[] = [
  { id: 'chest', es: 'Pecho', en: 'Chest' },
  { id: 'lats', es: 'Dorsales', en: 'Lats' },
  { id: 'upper_back', es: 'Espalda', en: 'Back' },
  { id: 'shoulders', es: 'Hombros', en: 'Shoulders' },
  { id: 'quads', es: 'Pierna', en: 'Legs' },
  { id: 'biceps', es: 'Bíceps', en: 'Biceps' },
  { id: 'triceps', es: 'Tríceps', en: 'Triceps' },
  { id: 'abs', es: 'Core', en: 'Core' },
] as const;

export const CUSTOM_EQUIPMENT_CHOICES = [
  { id: 'barbell', es: 'Barra', en: 'Barbell' },
  { id: 'dumbbell', es: 'Mancuernas', en: 'Dumbbells' },
  { id: 'machine', es: 'Máquina', en: 'Machine' },
  { id: 'cable', es: 'Polea', en: 'Cable' },
  { id: 'bodyweight', es: 'Peso corporal', en: 'Bodyweight' },
] as const;
