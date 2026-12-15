import type { MuscleGroup } from '@/features/workouts/engine';

export interface CustomExerciseSheetProps {
  visible: boolean;
  onClose: () => void;
}

export interface MuscleChoice {
  id: MuscleGroup;
  es: string;
  en: string;
}
