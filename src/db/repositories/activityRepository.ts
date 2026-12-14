import { eq } from 'drizzle-orm';

import { db, newId, nowIso, todayIso } from '../client';
import { dailyActivityLogs } from '../schema';

export interface DailyActivityRow {
  steps_count: number;
  active_minutes: number;
  stretch_minutes: number;
  breathing_minutes: number;
  active_calories_burned: number;
}

export function getTodayActivityLog(): DailyActivityRow {
  const [row] = db.select().from(dailyActivityLogs).where(eq(dailyActivityLogs.dateIso, todayIso())).limit(1).all();
  if (!row) {
    return { steps_count: 0, active_minutes: 0, stretch_minutes: 0, breathing_minutes: 0, active_calories_burned: 0 };
  }
  return {
    steps_count: row.stepsCount,
    active_minutes: row.activeMinutes,
    stretch_minutes: row.stretchMinutes,
    breathing_minutes: row.breathingMinutes,
    active_calories_burned: row.activeCaloriesBurned,
  };
}

export function addDailyActivity(delta: {
  activeMinutes?: number;
  stretchMinutes?: number;
  breathingMinutes?: number;
  caloriesBurned?: number;
}): void {
  const date = todayIso();
  const ts = nowIso();
  const [existing] = db.select().from(dailyActivityLogs).where(eq(dailyActivityLogs.dateIso, date)).limit(1).all();

  if (existing) {
    db.update(dailyActivityLogs)
      .set({
        activeMinutes: existing.activeMinutes + (delta.activeMinutes ?? 0),
        stretchMinutes: existing.stretchMinutes + (delta.stretchMinutes ?? 0),
        breathingMinutes: existing.breathingMinutes + (delta.breathingMinutes ?? 0),
        activeCaloriesBurned: existing.activeCaloriesBurned + (delta.caloriesBurned ?? 0),
        updatedAt: ts,
      })
      .where(eq(dailyActivityLogs.id, existing.id))
      .run();
    return;
  }

  db.insert(dailyActivityLogs)
    .values({
      id: newId(),
      dateIso: date,
      stepsCount: 0,
      activeMinutes: delta.activeMinutes ?? 0,
      stretchMinutes: delta.stretchMinutes ?? 0,
      breathingMinutes: delta.breathingMinutes ?? 0,
      activeCaloriesBurned: delta.caloriesBurned ?? 0,
      source: 'local',
      updatedAt: ts,
    })
    .run();
}

export function setTodayStepsCount(stepsCount: number): void {
  const date = todayIso();
  const ts = nowIso();
  const safeSteps = Math.max(0, Math.round(stepsCount));
  const [existing] = db.select().from(dailyActivityLogs).where(eq(dailyActivityLogs.dateIso, date)).limit(1).all();

  if (existing) {
    db.update(dailyActivityLogs)
      .set({ stepsCount: safeSteps, updatedAt: ts })
      .where(eq(dailyActivityLogs.id, existing.id))
      .run();
    return;
  }

  db.insert(dailyActivityLogs)
    .values({
      id: newId(),
      dateIso: date,
      stepsCount: safeSteps,
      activeMinutes: 0,
      stretchMinutes: 0,
      breathingMinutes: 0,
      activeCaloriesBurned: 0,
      source: 'pedometer',
      updatedAt: ts,
    })
    .run();
}
