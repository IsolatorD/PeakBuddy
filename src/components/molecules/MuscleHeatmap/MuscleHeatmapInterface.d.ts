import type { MuscleGroup, MuscleVolumeSummary } from '@/features/workouts/engine';

export type HeatmapSide = 'front' | 'back';

export interface MuscleHeatmapProps {
  side: HeatmapSide;
  volume: Record<MuscleGroup, MuscleVolumeSummary>;
  selectedMuscle: MuscleGroup;
  onSelectMuscle: (muscle: MuscleGroup) => void;
}
