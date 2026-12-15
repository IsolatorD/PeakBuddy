import { integer, real, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const dailyCheckins = sqliteTable('daily_checkins', {
  id: text('id').primaryKey().notNull(),
  dateIso: text('date_iso').notNull().unique(),
  energyLevel: integer('energy_level').notNull().default(3),
  sleepQuality: integer('sleep_quality').notNull().default(3),
  moodLevel: integer('mood_level').notNull().default(3),
  sleepHours: real('sleep_hours').notNull().default(7.5),
  notes: text('notes').notNull().default(''),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const bodyMeasurements = sqliteTable('body_measurements', {
  id: text('id').primaryKey().notNull(),
  dateIso: text('date_iso').notNull(),
  weightKg: real('weight_kg'),
  waistCm: real('waist_cm'),
  chestCm: real('chest_cm'),
  armCm: real('arm_cm'),
  thighCm: real('thigh_cm'),
  notes: text('notes').notNull().default(''),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
});

export const progressPhotos = sqliteTable('progress_photos', {
  id: text('id').primaryKey().notNull(),
  dateIso: text('date_iso').notNull(),
  uri: text('uri').notNull(),
  pose: text('pose').$type<'front' | 'side' | 'back'>().notNull().default('front'),
  weightKg: real('weight_kg'),
  notes: text('notes').notNull().default(''),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
});
