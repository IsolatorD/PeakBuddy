import { and, count, desc, eq, gte, isNull, like } from 'drizzle-orm';

import { db, newId, nowIso } from '../client';
import { exercises, workoutSessions, workoutSets } from '../schema';
import type { CompletedSetInput, Discipline, ExerciseMuscleMeta, MuscleGroup, SetType } from '@/features/workouts/engine';

export interface RecentSessionRow {
  id: string;
  name: string;
  discipline: string;
  finished_at: string;
  duration_seconds: number;
  total_volume_kg: number;
  calories_burned: number;
}

export function saveCompletedWorkout(params: {
  routineId?: string;
  discipline: Discipline;
  name: string;
  durationSeconds: number;
  totalVolumeKg: number;
  caloriesBurned: number;
  sets: Array<{ exerciseId: string; setIndex: number; setType: string; weightKg: number; reps: number; isCompleted: boolean }>;
}): string {
  const id = newId();
  const ts = nowIso();

  db.insert(workoutSessions)
    .values({
      id,
      routineId: params.routineId ?? null,
      discipline: params.discipline,
      name: params.name,
      startedAt: ts,
      finishedAt: ts,
      durationSeconds: params.durationSeconds,
      totalVolumeKg: params.totalVolumeKg,
      caloriesBurned: params.caloriesBurned,
      status: 'completed',
      createdAt: ts,
      updatedAt: ts,
    })
    .run();

  if (params.sets.length > 0) {
    db.insert(workoutSets)
      .values(
        params.sets.map((s) => ({
          id: newId(),
          sessionId: id,
          exerciseId: s.exerciseId,
          setIndex: s.setIndex,
          setType: s.setType,
          weightKg: s.weightKg,
          reps: s.reps,
          isCompleted: s.isCompleted ? 1 : 0,
          completedAt: s.isCompleted ? ts : null,
        }))
      )
      .run();
  }

  return id;
}

export function getWeeklyCompletedSessionsCount(): number {
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const [row] = db
    .select({ value: count() })
    .from(workoutSessions)
    .where(and(eq(workoutSessions.status, 'completed'), isNull(workoutSessions.deletedAt), gte(workoutSessions.finishedAt, weekAgo)))
    .all();
  return row?.value ?? 0;
}

export function getWeeklyCompletedSetsAndMeta(): {
  sets: CompletedSetInput[];
  metaMap: Record<string, ExerciseMuscleMeta>;
} {
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const rows = db
    .select({
      exerciseId: workoutSets.exerciseId,
      setType: workoutSets.setType,
      weightKg: workoutSets.weightKg,
      reps: workoutSets.reps,
      isCompleted: workoutSets.isCompleted,
    })
    .from(workoutSets)
    .innerJoin(workoutSessions, eq(workoutSessions.id, workoutSets.sessionId))
    .where(and(eq(workoutSessions.status, 'completed'), isNull(workoutSessions.deletedAt), gte(workoutSessions.finishedAt, weekAgo)))
    .all();

  const exRows = db
    .select({
      id: exercises.id,
      primaryMuscle: exercises.primaryMuscle,
      secondaryMusclesJson: exercises.secondaryMusclesJson,
    })
    .from(exercises)
    .where(isNull(exercises.deletedAt))
    .all();

  const metaMap: Record<string, ExerciseMuscleMeta> = {};
  for (const ex of exRows) {
    let sec: MuscleGroup[] = [];
    try {
      sec = JSON.parse(ex.secondaryMusclesJson) as MuscleGroup[];
    } catch {
      sec = [];
    }
    metaMap[ex.id] = { primaryMuscle: ex.primaryMuscle as MuscleGroup, secondaryMuscles: sec };
  }

  return {
    sets: rows.map((r) => ({
      exerciseId: r.exerciseId,
      setType: r.setType as 'W' | 'N' | 'D' | 'F',
      weightKg: r.weightKg,
      reps: r.reps,
      isCompleted: r.isCompleted === 1,
    })),
    metaMap,
  };
}

export function getRecentSessions(limit = 5): RecentSessionRow[] {
  return db
    .select({
      id: workoutSessions.id,
      name: workoutSessions.name,
      discipline: workoutSessions.discipline,
      finishedAt: workoutSessions.finishedAt,
      durationSeconds: workoutSessions.durationSeconds,
      totalVolumeKg: workoutSessions.totalVolumeKg,
      caloriesBurned: workoutSessions.caloriesBurned,
    })
    .from(workoutSessions)
    .where(and(eq(workoutSessions.status, 'completed'), isNull(workoutSessions.deletedAt)))
    .orderBy(desc(workoutSessions.finishedAt))
    .limit(limit)
    .all()
    .map((r) => ({
      id: r.id,
      name: r.name,
      discipline: r.discipline,
      finished_at: r.finishedAt ?? '',
      duration_seconds: r.durationSeconds,
      total_volume_kg: r.totalVolumeKg,
      calories_burned: r.caloriesBurned,
    }));
}

export interface PreviousExerciseSet {
  setType: SetType;
  weightKg: number;
  reps: number;
  isCompleted: boolean;
}

export function getLastCompletedSetsForExercise(exerciseId: string): PreviousExerciseSet[] {
  const [lastSession] = db
    .select({ sessionId: workoutSets.sessionId })
    .from(workoutSets)
    .innerJoin(workoutSessions, eq(workoutSessions.id, workoutSets.sessionId))
    .where(
      and(
        eq(workoutSets.exerciseId, exerciseId),
        eq(workoutSessions.status, 'completed'),
        isNull(workoutSessions.deletedAt)
      )
    )
    .orderBy(desc(workoutSessions.finishedAt))
    .limit(1)
    .all();

  if (!lastSession) return [];

  return db
    .select({
      setType: workoutSets.setType,
      weightKg: workoutSets.weightKg,
      reps: workoutSets.reps,
      isCompleted: workoutSets.isCompleted,
    })
    .from(workoutSets)
    .where(and(eq(workoutSets.sessionId, lastSession.sessionId), eq(workoutSets.exerciseId, exerciseId)))
    .all()
    .map((s) => ({
      setType: s.setType as SetType,
      weightKg: s.weightKg,
      reps: s.reps,
      isCompleted: s.isCompleted === 1,
    }));
}

export function getTrainedDaysInMonth(year: number, monthIndex0: number): number[] {
  const monthPrefix = `${year}-${String(monthIndex0 + 1).padStart(2, '0')}-%`;
  const rows = db
    .select({ finishedAt: workoutSessions.finishedAt })
    .from(workoutSessions)
    .where(
      and(
        eq(workoutSessions.status, 'completed'),
        isNull(workoutSessions.deletedAt),
        like(workoutSessions.finishedAt, monthPrefix)
      )
    )
    .all();

  const days = new Set<number>();
  for (const r of rows) {
    if (!r.finishedAt) continue;
    const day = Number.parseInt(r.finishedAt.slice(8, 10), 10);
    if (!Number.isNaN(day)) days.add(day);
  }
  return Array.from(days).sort((a, b) => a - b);
}
