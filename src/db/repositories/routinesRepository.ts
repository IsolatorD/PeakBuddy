import { asc, count, eq, isNull } from 'drizzle-orm';

import { db, newId, nowIso } from '../client';
import { exercises, routineExercises, routines } from '../schema';
import type { Discipline } from '@/features/workouts/engine';

export interface RoutineSummary {
  id: string;
  name: string;
  description: string;
  discipline: Discipline;
  exerciseCount: number;
}

export interface RoutineExerciseDetail {
  exerciseId: string;
  nameEs: string;
  nameEn: string;
  targetSets: number;
  repRangeMin: number;
  repRangeMax: number;
  restSeconds: number;
}

export function listRoutines(): RoutineSummary[] {
  return db
    .select({
      id: routines.id,
      name: routines.name,
      description: routines.description,
      discipline: routines.discipline,
      exerciseCount: count(routineExercises.id),
    })
    .from(routines)
    .leftJoin(routineExercises, eq(routineExercises.routineId, routines.id))
    .where(isNull(routines.deletedAt))
    .groupBy(routines.id)
    .orderBy(asc(routines.sortOrder))
    .all()
    .map((r) => ({ ...r, discipline: r.discipline as Discipline }));
}

export function getRoutineExercises(routineId: string): RoutineExerciseDetail[] {
  return db
    .select({
      exerciseId: routineExercises.exerciseId,
      nameEs: exercises.nameEs,
      nameEn: exercises.nameEn,
      targetSets: routineExercises.targetSets,
      repRangeMin: routineExercises.repRangeMin,
      repRangeMax: routineExercises.repRangeMax,
      restSeconds: routineExercises.restSeconds,
    })
    .from(routineExercises)
    .innerJoin(exercises, eq(exercises.id, routineExercises.exerciseId))
    .where(eq(routineExercises.routineId, routineId))
    .orderBy(asc(routineExercises.sortOrder))
    .all();
}

export function saveRoutineWithExercises(params: {
  id?: string;
  name: string;
  description?: string;
  items: Array<{ exerciseId: string; targetSets: number; repRangeMin: number; repRangeMax: number; restSeconds: number }>;
}): string {
  const ts = nowIso();
  const routineId = params.id ?? newId();

  if (params.id) {
    db.update(routines)
      .set({ name: params.name, description: params.description ?? '', updatedAt: ts })
      .where(eq(routines.id, routineId))
      .run();
    db.delete(routineExercises).where(eq(routineExercises.routineId, routineId)).run();
  } else {
    db.insert(routines)
      .values({
        id: routineId,
        name: params.name,
        description: params.description ?? '',
        discipline: 'gym',
        isTemplate: 0,
        sortOrder: 99,
        createdAt: ts,
        updatedAt: ts,
      })
      .run();
  }

  if (params.items.length > 0) {
    db.insert(routineExercises)
      .values(
        params.items.map((item, idx) => ({
          id: newId(),
          routineId,
          exerciseId: item.exerciseId,
          sortOrder: idx,
          targetSets: item.targetSets,
          repRangeMin: item.repRangeMin,
          repRangeMax: item.repRangeMax,
          restSeconds: item.restSeconds,
        }))
      )
      .run();
  }

  return routineId;
}
