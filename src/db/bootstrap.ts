import { count } from 'drizzle-orm';

import { db, expoDb, nowIso } from './client';
import { exercises, foodItems, routineExercises, routines, userProfile } from './schema';
import { SEED_EXERCISES, SEED_ROUTINES } from './seedData';

const SEED_FOODS = [
  { id: 'food-whey', name: 'Batido de proteína (1 scoop)', calories: 130, proteinG: 25, carbsG: 3, fatG: 2, servingLabel: '1 scoop' },
  { id: 'food-oats', name: 'Avena con plátano y whey', calories: 460, proteinG: 36, carbsG: 58, fatG: 9, servingLabel: '1 bowl' },
  { id: 'food-chicken', name: 'Pechuga de pollo + arroz', calories: 610, proteinG: 52, carbsG: 68, fatG: 12, servingLabel: '1 plato' },
  { id: 'food-eggs', name: 'Huevos revueltos (3) + pan', calories: 340, proteinG: 22, carbsG: 24, fatG: 17, servingLabel: '1 porción' },
];

export function initDatabase(): void {
  expoDb.execSync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS user_profile (
      id TEXT PRIMARY KEY NOT NULL, display_name TEXT NOT NULL DEFAULT 'Daniel', language TEXT NOT NULL DEFAULT 'es',
      unit_weight TEXT NOT NULL DEFAULT 'kg', unit_length TEXT NOT NULL DEFAULT 'cm', goal TEXT NOT NULL DEFAULT 'hypertrophy',
      level TEXT NOT NULL DEFAULT 'intermediate', primary_discipline TEXT NOT NULL DEFAULT 'gym',
      body_weight_kg REAL NOT NULL DEFAULT 76, weekly_workout_target INTEGER NOT NULL DEFAULT 4,
      daily_steps_target INTEGER NOT NULL DEFAULT 8000, daily_move_minutes_target INTEGER NOT NULL DEFAULT 30,
      daily_stretch_minutes_target INTEGER NOT NULL DEFAULT 5, daily_calorie_target INTEGER NOT NULL DEFAULT 2350,
      daily_protein_target INTEGER NOT NULL DEFAULT 160, daily_carbs_target INTEGER NOT NULL DEFAULT 260,
      daily_fat_target INTEGER NOT NULL DEFAULT 70, daily_water_ml_target INTEGER NOT NULL DEFAULT 2500,
      default_fasting_protocol TEXT NOT NULL DEFAULT '16:8', onboarding_completed INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL, updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS exercises (
      id TEXT PRIMARY KEY NOT NULL, slug TEXT NOT NULL UNIQUE, name_es TEXT NOT NULL, name_en TEXT NOT NULL,
      primary_muscle TEXT NOT NULL, secondary_muscles_json TEXT NOT NULL DEFAULT '[]', equipment TEXT NOT NULL,
      exercise_type TEXT NOT NULL DEFAULT 'weight_reps', is_custom INTEGER NOT NULL DEFAULT 0,
      instructions_es TEXT NOT NULL DEFAULT '', instructions_en TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL, updated_at TEXT NOT NULL, deleted_at TEXT
    );
    CREATE TABLE IF NOT EXISTS routines (
      id TEXT PRIMARY KEY NOT NULL, name TEXT NOT NULL, description TEXT NOT NULL DEFAULT '',
      discipline TEXT NOT NULL DEFAULT 'gym', scheduled_days_json TEXT NOT NULL DEFAULT '[]',
      is_template INTEGER NOT NULL DEFAULT 0, sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL, updated_at TEXT NOT NULL, deleted_at TEXT
    );
    CREATE TABLE IF NOT EXISTS routine_exercises (
      id TEXT PRIMARY KEY NOT NULL, routine_id TEXT NOT NULL REFERENCES routines(id),
      exercise_id TEXT NOT NULL REFERENCES exercises(id), sort_order INTEGER NOT NULL DEFAULT 0,
      target_sets INTEGER NOT NULL DEFAULT 3, rep_range_min INTEGER NOT NULL DEFAULT 8,
      rep_range_max INTEGER NOT NULL DEFAULT 12, rest_seconds INTEGER NOT NULL DEFAULT 90,
      superset_group TEXT, notes TEXT NOT NULL DEFAULT ''
    );
    CREATE TABLE IF NOT EXISTS workout_sessions (
      id TEXT PRIMARY KEY NOT NULL, routine_id TEXT REFERENCES routines(id), discipline TEXT NOT NULL DEFAULT 'gym',
      name TEXT NOT NULL, started_at TEXT NOT NULL, finished_at TEXT, duration_seconds INTEGER NOT NULL DEFAULT 0,
      total_volume_kg REAL NOT NULL DEFAULT 0, distance_meters REAL NOT NULL DEFAULT 0, steps_count INTEGER NOT NULL DEFAULT 0,
      avg_pace_sec_km INTEGER NOT NULL DEFAULT 0, calories_burned INTEGER NOT NULL DEFAULT 0,
      intensity TEXT NOT NULL DEFAULT 'moderate', source TEXT NOT NULL DEFAULT 'manual',
      status TEXT NOT NULL DEFAULT 'in_progress', notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL, updated_at TEXT NOT NULL, deleted_at TEXT
    );
    CREATE TABLE IF NOT EXISTS workout_sets (
      id TEXT PRIMARY KEY NOT NULL, session_id TEXT NOT NULL REFERENCES workout_sessions(id),
      exercise_id TEXT NOT NULL REFERENCES exercises(id), set_index INTEGER NOT NULL,
      set_type TEXT NOT NULL DEFAULT 'N', weight_kg REAL NOT NULL DEFAULT 0, reps INTEGER NOT NULL DEFAULT 0,
      rir INTEGER, duration_seconds INTEGER NOT NULL DEFAULT 0, is_completed INTEGER NOT NULL DEFAULT 0,
      is_pr INTEGER NOT NULL DEFAULT 0, completed_at TEXT
    );
    CREATE TABLE IF NOT EXISTS workout_route_points (
      id TEXT PRIMARY KEY NOT NULL, session_id TEXT NOT NULL REFERENCES workout_sessions(id),
      point_index INTEGER NOT NULL, latitude REAL NOT NULL, longitude REAL NOT NULL,
      altitude_m REAL, speed_mps REAL, recorded_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS fasting_sessions (
      id TEXT PRIMARY KEY NOT NULL, protocol TEXT NOT NULL DEFAULT '16:8', target_hours INTEGER NOT NULL DEFAULT 16,
      started_at TEXT NOT NULL, ended_at TEXT, status TEXT NOT NULL DEFAULT 'active',
      created_at TEXT NOT NULL, updated_at TEXT NOT NULL, deleted_at TEXT
    );
    CREATE TABLE IF NOT EXISTS food_items (
      id TEXT PRIMARY KEY NOT NULL, name TEXT NOT NULL, calories INTEGER NOT NULL,
      protein_g REAL NOT NULL DEFAULT 0, carbs_g REAL NOT NULL DEFAULT 0, fat_g REAL NOT NULL DEFAULT 0,
      serving_label TEXT NOT NULL DEFAULT '1 porción', is_favorite INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL, updated_at TEXT NOT NULL, deleted_at TEXT
    );
    CREATE TABLE IF NOT EXISTS nutrition_logs (
      id TEXT PRIMARY KEY NOT NULL, date_iso TEXT NOT NULL, meal_type TEXT NOT NULL DEFAULT 'snacks',
      food_item_id TEXT REFERENCES food_items(id), label TEXT NOT NULL, servings REAL NOT NULL DEFAULT 1,
      calories INTEGER NOT NULL, protein_g REAL NOT NULL DEFAULT 0, carbs_g REAL NOT NULL DEFAULT 0,
      fat_g REAL NOT NULL DEFAULT 0, created_at TEXT NOT NULL, updated_at TEXT NOT NULL, deleted_at TEXT
    );
    CREATE TABLE IF NOT EXISTS water_logs (
      id TEXT PRIMARY KEY NOT NULL, date_iso TEXT NOT NULL, amount_ml INTEGER NOT NULL,
      logged_at TEXT NOT NULL, deleted_at TEXT
    );
    CREATE TABLE IF NOT EXISTS daily_activity_logs (
      id TEXT PRIMARY KEY NOT NULL, date_iso TEXT NOT NULL UNIQUE, steps_count INTEGER NOT NULL DEFAULT 0,
      active_minutes INTEGER NOT NULL DEFAULT 0, stretch_minutes INTEGER NOT NULL DEFAULT 0,
      breathing_minutes INTEGER NOT NULL DEFAULT 0, active_calories_burned INTEGER NOT NULL DEFAULT 0,
      source TEXT NOT NULL DEFAULT 'local', updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS daily_checkins (
      id TEXT PRIMARY KEY NOT NULL, date_iso TEXT NOT NULL UNIQUE, energy_level INTEGER NOT NULL DEFAULT 3,
      sleep_quality INTEGER NOT NULL DEFAULT 3, mood_level INTEGER NOT NULL DEFAULT 3,
      sleep_hours REAL NOT NULL DEFAULT 7.5, notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL, updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS body_measurements (
      id TEXT PRIMARY KEY NOT NULL, date_iso TEXT NOT NULL, weight_kg REAL, waist_cm REAL,
      chest_cm REAL, arm_cm REAL, thigh_cm REAL, notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL, updated_at TEXT NOT NULL, deleted_at TEXT
    );
    CREATE TABLE IF NOT EXISTS progress_photos (
      id TEXT PRIMARY KEY NOT NULL, date_iso TEXT NOT NULL, uri TEXT NOT NULL,
      pose TEXT NOT NULL DEFAULT 'front', weight_kg REAL, notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL, updated_at TEXT NOT NULL, deleted_at TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_workout_sessions_finished ON workout_sessions(status, finished_at);
    CREATE INDEX IF NOT EXISTS idx_workout_sets_session ON workout_sets(session_id);
    CREATE INDEX IF NOT EXISTS idx_nutrition_logs_date ON nutrition_logs(date_iso);
    CREATE INDEX IF NOT EXISTS idx_water_logs_date ON water_logs(date_iso);
    CREATE INDEX IF NOT EXISTS idx_fasting_sessions_status ON fasting_sessions(status, started_at);
    CREATE INDEX IF NOT EXISTS idx_body_measurements_date ON body_measurements(date_iso);
    CREATE INDEX IF NOT EXISTS idx_progress_photos_date ON progress_photos(date_iso);
  `);

  // Safe migration for existing local databases created before scheduled_days_json
  try {
    expoDb.execSync(`ALTER TABLE routines ADD COLUMN scheduled_days_json TEXT NOT NULL DEFAULT '[]';`);
  } catch {
    // Column already exists
  }

  seedInitialData();
}

function seedInitialData(): void {
  const ts = nowIso();

  const [pCount] = db.select({ value: count() }).from(userProfile).all();
  if (!pCount || pCount.value === 0) {
    db.insert(userProfile).values({ id: 'local-user', displayName: 'Daniel', createdAt: ts, updatedAt: ts }).run();
  }

  const [eCount] = db.select({ value: count() }).from(exercises).all();
  if (!eCount || eCount.value === 0) {
    db.insert(exercises)
      .values(
        SEED_EXERCISES.map((ex) => ({
          id: ex.id,
          slug: ex.slug,
          nameEs: ex.nameEs,
          nameEn: ex.nameEn,
          primaryMuscle: ex.primaryMuscle,
          secondaryMusclesJson: JSON.stringify(ex.secondaryMuscles),
          equipment: ex.equipment,
          exerciseType: ex.exerciseType,
          isCustom: 0,
          instructionsEs: ex.instructionsEs,
          instructionsEn: ex.instructionsEn,
          createdAt: ts,
          updatedAt: ts,
        }))
      )
      .run();
  }

  const [rCount] = db.select({ value: count() }).from(routines).all();
  if (!rCount || rCount.value === 0) {
    const defaultDays = [[0, 3], [1, 4], [2, 5]];
    SEED_ROUTINES.forEach((rt, idx) => {
      db.insert(routines)
        .values({
          id: rt.id,
          name: rt.name,
          description: rt.description,
          discipline: rt.discipline,
          scheduledDaysJson: JSON.stringify(defaultDays[idx] ?? []),
          isTemplate: 0,
          sortOrder: idx,
          createdAt: ts,
          updatedAt: ts,
        })
        .run();

      db.insert(routineExercises)
        .values(
          rt.items.map((item, sIdx) => ({
            id: `${rt.id}-${sIdx}`,
            routineId: rt.id,
            exerciseId: item.exerciseId,
            sortOrder: sIdx,
            targetSets: item.sets,
            repRangeMin: item.minR,
            repRangeMax: item.maxR,
            restSeconds: item.rest,
          }))
        )
        .run();
    });
  }

  const [fCount] = db.select({ value: count() }).from(foodItems).all();
  if (!fCount || fCount.value === 0) {
    db.insert(foodItems)
      .values(SEED_FOODS.map((f) => ({ ...f, isFavorite: 1, createdAt: ts, updatedAt: ts })))
      .run();
  }
}
