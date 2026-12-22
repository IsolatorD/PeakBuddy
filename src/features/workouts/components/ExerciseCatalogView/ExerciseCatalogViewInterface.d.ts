import type { MuscleGroup } from '@/features/workouts/engine';

export type CatalogFilterId = 'all' | MuscleGroup;

export interface CatalogFilterOption {
  readonly id: CatalogFilterId;
  readonly es: string;
  readonly en: string;
}

export interface ExerciseCatalogViewProps {}
