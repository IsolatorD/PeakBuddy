import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const dailyActivityLogs = sqliteTable('daily_activity_logs', {
  id: text('id').primaryKey().notNull(),
  dateIso: text('date_iso').notNull().unique(),
  stepsCount: integer('steps_count').notNull().default(0),
  activeMinutes: integer('active_minutes').notNull().default(0),
  stretchMinutes: integer('stretch_minutes').notNull().default(0),
  breathingMinutes: integer('breathing_minutes').notNull().default(0),
  activeCaloriesBurned: integer('active_calories_burned').notNull().default(0),
  source: text('source').notNull().default('local'),
  updatedAt: text('updated_at').notNull(),
});
