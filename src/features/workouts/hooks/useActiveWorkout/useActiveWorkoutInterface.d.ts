import type { OverloadSuggestion, SetType } from '@/features/workouts/engine';

export interface EditableSet {
  type: SetType;
  prevLabel: string;
  weight: string;
  reps: string;
  done: boolean;
}

export interface ActiveExercise {
  exerciseId: string;
  name: string;
  repRangeMin: number;
  repRangeMax: number;
  restSeconds: number;
  overload: OverloadSuggestion;
  sets: EditableSet[];
}

export interface UseActiveWorkoutReturn {
  routineName: string;
  unitWeight: 'kg' | 'lb';
  exercises: ActiveExercise[];
  elapsedSec: number;
  restSec: number;
  toggleSetDone: (exIdx: number, setIdx: number) => void;
  updateSetField: (exIdx: number, setIdx: number, field: 'weight' | 'reps', value: string) => void;
  addSet: (exIdx: number) => void;
  adjustRest: (deltaSec: number) => void;
  skipRest: () => void;
  discardWorkout: () => void;
  finishWorkout: () => void;
}
