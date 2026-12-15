import { and, desc, eq, gte, isNull } from 'drizzle-orm';

import { db, newId, nowIso, toLocalDateIso } from '../client';
import { exercises, workoutRoutePoints, workoutSessions, workoutSets } from '../schema';
import { calculateEstimated1RM, type CompletedSetInput, type Discipline, type ExerciseMuscleMeta, type MuscleGroup, type SetType } from '@/features/workouts/engine';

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

export function getWeeklyTrainedWeekdays(referenceDate: Date = new Date()): number[] {
  const startOfWeek = new Date(referenceDate);
  const mondayOffset = (startOfWeek.getDay() + 6) % 7;
  startOfWeek.setDate(startOfWeek.getDate() - mondayOffset);
  startOfWeek.setHours(0, 0, 0, 0);

  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(endOfWeek.getDate() + 7);

  const queryFromIso = new Date(startOfWeek.getTime() - 24 * 60 * 60 * 1000).toISOString();
  const rows = db
    .select({ finishedAt: workoutSessions.finishedAt })
    .from(workoutSessions)
    .where(
      and(
        eq(workoutSessions.status, 'completed'),
        isNull(workoutSessions.deletedAt),
        gte(workoutSessions.finishedAt, queryFromIso),
      ),
    )
    .all();

  const weekdays = new Set<number>();
  for (const r of rows) {
    if (!r.finishedAt) continue;
    const d = new Date(r.finishedAt);
    if (d >= startOfWeek && d < endOfWeek) {
      weekdays.add((d.getDay() + 6) % 7);
    }
  }
  return Array.from(weekdays).sort((a, b) => a - b);
}

export function getWeeklyCompletedSessionsCount(): number {
  return getWeeklyTrainedWeekdays().length;
}

export function getWorkoutStatusByDate(): Record<string, 'done'> {
  const since = new Date(Date.now() - 21 * 24 * 60 * 60 * 1000).toISOString();
  const rows = db
    .select({ finishedAt: workoutSessions.finishedAt })
    .from(workoutSessions)
    .where(
      and(
        eq(workoutSessions.status, 'completed'),
        isNull(workoutSessions.deletedAt),
        gte(workoutSessions.finishedAt, since),
      ),
    )
    .all();

  const map: Record<string, 'done'> = {};
  for (const r of rows) {
    if (!r.finishedAt) continue;
    map[toLocalDateIso(new Date(r.finishedAt))] = 'done';
  }
  return map;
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
  const monthStart = new Date(year, monthIndex0, 1, 0, 0, 0, 0);
  const monthEnd = new Date(year, monthIndex0 + 1, 1, 0, 0, 0, 0);
  const queryFromIso = new Date(monthStart.getTime() - 24 * 60 * 60 * 1000).toISOString();

  const rows = db
    .select({ finishedAt: workoutSessions.finishedAt })
    .from(workoutSessions)
    .where(
      and(
        eq(workoutSessions.status, 'completed'),
        isNull(workoutSessions.deletedAt),
        gte(workoutSessions.finishedAt, queryFromIso),
      ),
    )
    .all();

  const days = new Set<number>();
  for (const r of rows) {
    if (!r.finishedAt) continue;
    const d = new Date(r.finishedAt);
    if (d >= monthStart && d < monthEnd) {
      days.add(d.getDate());
    }
  }
  return Array.from(days).sort((a, b) => a - b);
}

export function getBestEstimated1RmByExercise(): Record<string, number> {
  const rows = db
    .select({
      exerciseId: workoutSets.exerciseId,
      weightKg: workoutSets.weightKg,
      reps: workoutSets.reps,
      setType: workoutSets.setType,
      isCompleted: workoutSets.isCompleted,
    })
    .from(workoutSets)
    .innerJoin(workoutSessions, eq(workoutSessions.id, workoutSets.sessionId))
    .where(and(eq(workoutSessions.status, 'completed'), isNull(workoutSessions.deletedAt)))
    .all();

  const bestMap: Record<string, number> = {};
  for (const r of rows) {
    if (r.isCompleted !== 1 || r.setType === 'W') continue;
    const est = calculateEstimated1RM(r.weightKg, r.reps);
    if (est > (bestMap[r.exerciseId] ?? 0)) {
      bestMap[r.exerciseId] = est;
    }
  }
  return bestMap;
}

export function saveGpsWorkoutSession(params: {
  discipline: Discipline;
  name: string;
  durationSeconds: number;
  distanceMeters: number;
  avgPaceSecKm: number;
  caloriesBurned: number;
  points: Array<{ latitude: number; longitude: number; altitudeM?: number | null; speedMps?: number | null; recordedAt: string }>;
}): string {
  const id = newId();
  const ts = nowIso();
  db.insert(workoutSessions)
    .values({
      id,
      discipline: params.discipline,
      name: params.name,
      startedAt: ts,
      finishedAt: ts,
      durationSeconds: params.durationSeconds,
      distanceMeters: params.distanceMeters,
      avgPaceSecKm: params.avgPaceSecKm,
      caloriesBurned: params.caloriesBurned,
      source: 'gps',
      status: 'completed',
      createdAt: ts,
      updatedAt: ts,
    })
    .run();

  if (params.points.length > 0) {
    db.insert(workoutRoutePoints)
      .values(
        params.points.map((pt, idx) => ({
          id: newId(),
          sessionId: id,
          pointIndex: idx,
          latitude: pt.latitude,
          longitude: pt.longitude,
          altitudeM: pt.altitudeM ?? null,
          speedMps: pt.speedMps ?? null,
          recordedAt: pt.recordedAt,
        }))
      )
      .run();
  }
  return id;
}
