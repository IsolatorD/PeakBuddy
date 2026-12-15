import type { Discipline } from '@/features/workouts/engine';

export interface DisciplineLoggerSheetProps {
  visible: boolean;
  initialDiscipline?: Discipline;
  onClose: () => void;
}

export interface DisciplineOption {
  id: Discipline;
  es: string;
  en: string;
  met: number;
}
