import { asc, isNull } from 'drizzle-orm';

import { db, newId, nowIso } from '../client';
import { exercises } from '../schema';
import type { MuscleGroup } from '@/features/workouts/engine';

export interface ExerciseRow {
  id: string;
  slug: string;
  name_es: string;
  name_en: string;
  primary_muscle: MuscleGroup;
  secondary_muscles_json: string;
  equipment: string;
  exercise_type: string;
  is_custom: number;
  instructions_es: string;
  instructions_en: string;
}

export function listExercises(): ExerciseRow[] {
  return db
    .select()
    .from(exercises)
    .where(isNull(exercises.deletedAt))
    .orderBy(asc(exercises.nameEs))
    .all()
    .map((e) => ({
      id: e.id,
      slug: e.slug,
      name_es: e.nameEs,
      name_en: e.nameEn,
      primary_muscle: e.primaryMuscle as MuscleGroup,
      secondary_muscles_json: e.secondaryMusclesJson,
      equipment: e.equipment,
      exercise_type: e.exerciseType,
      is_custom: e.isCustom,
      instructions_es: e.instructionsEs,
      instructions_en: e.instructionsEn,
    }));
}

export function createCustomExercise(params: {
  nameEs: string;
  nameEn: string;
  primaryMuscle: MuscleGroup;
  equipment: string;
  instructionsEs?: string;
}): string {
  const id = newId();
  const ts = nowIso();
  db.insert(exercises)
    .values({
      id,
      slug: `custom-${id.slice(0, 8)}`,
      nameEs: params.nameEs,
      nameEn: params.nameEn || params.nameEs,
      primaryMuscle: params.primaryMuscle,
      secondaryMusclesJson: '[]',
      equipment: params.equipment,
      exerciseType: 'weight_reps',
      isCustom: 1,
      instructionsEs: params.instructionsEs ?? '',
      instructionsEn: params.instructionsEs ?? '',
      createdAt: ts,
      updatedAt: ts,
    })
    .run();
  return id;
}
