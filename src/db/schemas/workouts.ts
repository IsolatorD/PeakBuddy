import { integer, real, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const exercises = sqliteTable('exercises', {
  id: text('id').primaryKey().notNull(),
  slug: text('slug').notNull().unique(),
  nameEs: text('name_es').notNull(),
  nameEn: text('name_en').notNull(),
  primaryMuscle: text('primary_muscle').notNull(),
  secondaryMusclesJson: text('secondary_muscles_json').notNull().default('[]'),
  equipment: text('equipment').notNull(),
  exerciseType: text('exercise_type').notNull().default('weight_reps'),
  isCustom: integer('is_custom').notNull().default(0),
  instructionsEs: text('instructions_es').notNull().default(''),
  instructionsEn: text('instructions_en').notNull().default(''),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
});

export const routines = sqliteTable('routines', {
  id: text('id').primaryKey().notNull(),
  name: text('name').notNull(),
  description: text('description').notNull().default(''),
  discipline: text('discipline').notNull().default('gym'),
  scheduledDaysJson: text('scheduled_days_json').notNull().default('[]'),
  isTemplate: integer('is_template').notNull().default(0),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
});

export const routineExercises = sqliteTable('routine_exercises', {
  id: text('id').primaryKey().notNull(),
  routineId: text('routine_id')
    .notNull()
    .references(() => routines.id),
  exerciseId: text('exercise_id')
    .notNull()
    .references(() => exercises.id),
  sortOrder: integer('sort_order').notNull().default(0),
  targetSets: integer('target_sets').notNull().default(3),
  repRangeMin: integer('rep_range_min').notNull().default(8),
  repRangeMax: integer('rep_range_max').notNull().default(12),
  restSeconds: integer('rest_seconds').notNull().default(90),
  supersetGroup: text('superset_group'),
  notes: text('notes').notNull().default(''),
});

export const workoutSessions = sqliteTable('workout_sessions', {
  id: text('id').primaryKey().notNull(),
  routineId: text('routine_id').references(() => routines.id),
  discipline: text('discipline').notNull().default('gym'),
  name: text('name').notNull(),
  startedAt: text('started_at').notNull(),
  finishedAt: text('finished_at'),
  durationSeconds: integer('duration_seconds').notNull().default(0),
  totalVolumeKg: real('total_volume_kg').notNull().default(0),
  distanceMeters: real('distance_meters').notNull().default(0),
  stepsCount: integer('steps_count').notNull().default(0),
  avgPaceSecKm: integer('avg_pace_sec_km').notNull().default(0),
  caloriesBurned: integer('calories_burned').notNull().default(0),
  intensity: text('intensity').notNull().default('moderate'),
  source: text('source').notNull().default('manual'),
  status: text('status').notNull().default('in_progress'),
  notes: text('notes').notNull().default(''),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
});

export const workoutSets = sqliteTable('workout_sets', {
  id: text('id').primaryKey().notNull(),
  sessionId: text('session_id')
    .notNull()
    .references(() => workoutSessions.id),
  exerciseId: text('exercise_id')
    .notNull()
    .references(() => exercises.id),
  setIndex: integer('set_index').notNull(),
  setType: text('set_type').notNull().default('N'),
  weightKg: real('weight_kg').notNull().default(0),
  reps: integer('reps').notNull().default(0),
  rir: integer('rir'),
  durationSeconds: integer('duration_seconds').notNull().default(0),
  isCompleted: integer('is_completed').notNull().default(0),
  isPr: integer('is_pr').notNull().default(0),
  completedAt: text('completed_at'),
});

export const workoutRoutePoints = sqliteTable('workout_route_points', {
  id: text('id').primaryKey().notNull(),
  sessionId: text('session_id')
    .notNull()
    .references(() => workoutSessions.id),
  pointIndex: integer('point_index').notNull(),
  latitude: real('latitude').notNull(),
  longitude: real('longitude').notNull(),
  altitudeM: real('altitude_m'),
  speedMps: real('speed_mps'),
  recordedAt: text('recorded_at').notNull(),
});
