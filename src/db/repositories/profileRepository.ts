import { eq } from 'drizzle-orm';

import { initDatabase } from '../bootstrap';
import { db, nowIso } from '../client';
import { userProfile } from '../schema';

export type UserProfileRow = {
  id: string;
  display_name: string;
  language: string;
  unit_weight: 'kg' | 'lb';
  body_weight_kg: number;
  weekly_workout_target: number;
  daily_steps_target: number;
  daily_move_minutes_target: number;
  daily_stretch_minutes_target: number;
  daily_calorie_target: number;
  daily_protein_target: number;
  daily_carbs_target: number;
  daily_fat_target: number;
  daily_water_ml_target: number;
  default_fasting_protocol: string;
  onboarding_completed: number;
};

export function getUserProfile(): UserProfileRow {
  let [row] = db.select().from(userProfile).limit(1).all();
  if (!row) {
    initDatabase();
    [row] = db.select().from(userProfile).limit(1).all();
  }
  return {
    id: row.id,
    display_name: row.displayName,
    language: row.language,
    unit_weight: row.unitWeight,
    body_weight_kg: row.bodyWeightKg,
    weekly_workout_target: row.weeklyWorkoutTarget,
    daily_steps_target: row.dailyStepsTarget,
    daily_move_minutes_target: row.dailyMoveMinutesTarget,
    daily_stretch_minutes_target: row.dailyStretchMinutesTarget,
    daily_calorie_target: row.dailyCalorieTarget,
    daily_protein_target: row.dailyProteinTarget,
    daily_carbs_target: row.dailyCarbsTarget,
    daily_fat_target: row.dailyFatTarget,
    daily_water_ml_target: row.dailyWaterMlTarget,
    default_fasting_protocol: row.defaultFastingProtocol,
    onboarding_completed: row.onboardingCompleted,
  };
}

export function updateUserProfile(
  updates: Partial<{
    display_name: string;
    language: string;
    unit_weight: 'kg' | 'lb';
    goal: string;
    level: string;
    body_weight_kg: number;
    weekly_workout_target: number;
    daily_steps_target: number;
    daily_move_minutes_target: number;
    daily_stretch_minutes_target: number;
    daily_calorie_target: number;
    daily_protein_target: number;
    daily_carbs_target: number;
    daily_fat_target: number;
    daily_water_ml_target: number;
    onboarding_completed: number;
  }>
): void {
  const payload: Partial<typeof userProfile.$inferInsert> = { updatedAt: nowIso() };
  if (updates.display_name !== undefined) payload.displayName = updates.display_name;
  if (updates.language !== undefined) payload.language = updates.language;
  if (updates.unit_weight !== undefined) payload.unitWeight = updates.unit_weight;
  if (updates.goal !== undefined) payload.goal = updates.goal;
  if (updates.level !== undefined) payload.level = updates.level;
  if (updates.body_weight_kg !== undefined) payload.bodyWeightKg = updates.body_weight_kg;
  if (updates.weekly_workout_target !== undefined) payload.weeklyWorkoutTarget = updates.weekly_workout_target;
  if (updates.daily_steps_target !== undefined) payload.dailyStepsTarget = updates.daily_steps_target;
  if (updates.daily_move_minutes_target !== undefined) payload.dailyMoveMinutesTarget = updates.daily_move_minutes_target;
  if (updates.daily_stretch_minutes_target !== undefined) payload.dailyStretchMinutesTarget = updates.daily_stretch_minutes_target;
  if (updates.daily_calorie_target !== undefined) payload.dailyCalorieTarget = updates.daily_calorie_target;
  if (updates.daily_protein_target !== undefined) payload.dailyProteinTarget = updates.daily_protein_target;
  if (updates.daily_carbs_target !== undefined) payload.dailyCarbsTarget = updates.daily_carbs_target;
  if (updates.daily_fat_target !== undefined) payload.dailyFatTarget = updates.daily_fat_target;
  if (updates.daily_water_ml_target !== undefined) payload.dailyWaterMlTarget = updates.daily_water_ml_target;
  if (updates.onboarding_completed !== undefined) payload.onboardingCompleted = updates.onboarding_completed;

  db.update(userProfile).set(payload).where(eq(userProfile.id, 'local-user')).run();
}
