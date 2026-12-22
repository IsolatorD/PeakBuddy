import { asc, count, eq, isNull } from 'drizzle-orm';

import { db, newId, nowIso } from '../client';
import { exercises, routineExercises, routines } from '../schema';
import type { Discipline } from '@/features/workouts/engine';

export interface RoutineSummary {
  id: string;
  name: string;
  description: string;
  discipline: Discipline;
  scheduledDays: number[];
  exerciseCount: number;
}

function parseScheduledDays(raw: string | null | undefined): number[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((n): n is number => typeof n === 'number' && n >= 0 && n <= 6)
      .sort((a, b) => a - b);
  } catch {
    return [];
  }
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
      scheduledDaysJson: routines.scheduledDaysJson,
      exerciseCount: count(routineExercises.id),
    })
    .from(routines)
    .leftJoin(routineExercises, eq(routineExercises.routineId, routines.id))
    .where(isNull(routines.deletedAt))
    .groupBy(routines.id)
    .orderBy(asc(routines.sortOrder))
    .all()
    .map((r) => ({
      id: r.id,
      name: r.name,
      description: r.description,
      discipline: r.discipline as Discipline,
      scheduledDays: parseScheduledDays(r.scheduledDaysJson),
      exerciseCount: r.exerciseCount,
    }));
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
  scheduledDays?: number[];
  items: Array<{ exerciseId: string; targetSets: number; repRangeMin: number; repRangeMax: number; restSeconds: number }>;
}): string {
  const ts = nowIso();
  const routineId = params.id ?? newId();
  const scheduledDaysJson = JSON.stringify(
    Array.from(new Set((params.scheduledDays ?? []).filter((d) => d >= 0 && d <= 6))).sort((a, b) => a - b),
  );

  if (params.id) {
    db.update(routines)
      .set({ name: params.name, description: params.description ?? '', scheduledDaysJson, updatedAt: ts })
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
        scheduledDaysJson,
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
