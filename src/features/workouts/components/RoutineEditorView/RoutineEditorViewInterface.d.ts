export interface RoutineEditorItem {
  exerciseId: string;
  name: string;
  targetSets: number;
  repRangeMin: number;
  repRangeMax: number;
  restSeconds: number;
}

export interface RoutineEditorViewProps {
  routineId?: string;
}
