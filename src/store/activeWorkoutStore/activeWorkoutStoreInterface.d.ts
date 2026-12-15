import type { ActiveExercise } from '@/features/workouts/hooks/useActiveWorkout/useActiveWorkoutInterface';

export interface ActiveWorkoutSession {
  routineId: string;
  routineName: string;
  unitWeight: 'kg' | 'lb';
  bodyWeightKg: number;
  startedAtMs: number;
  restEndsAtMs: number | null;
  exercises: ActiveExercise[];
}

export interface ActiveWorkoutStoreState {
  session: ActiveWorkoutSession | null;
  initSessionIfEmpty: (session: ActiveWorkoutSession) => void;
  toggleSetDone: (exIdx: number, setIdx: number) => void;
  updateSetField: (exIdx: number, setIdx: number, field: 'weight' | 'reps', value: string) => void;
  addSet: (exIdx: number) => void;
  adjustRest: (deltaSec: number) => void;
  skipRest: () => void;
  clearSession: () => void;
}
