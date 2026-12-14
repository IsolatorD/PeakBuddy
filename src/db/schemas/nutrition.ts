import { integer, real, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const fastingSessions = sqliteTable('fasting_sessions', {
  id: text('id').primaryKey().notNull(),
  protocol: text('protocol').notNull().default('16:8'),
  targetHours: integer('target_hours').notNull().default(16),
  startedAt: text('started_at').notNull(),
  endedAt: text('ended_at'),
  status: text('status').$type<'active' | 'completed'>().notNull().default('active'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
});

export const foodItems = sqliteTable('food_items', {
  id: text('id').primaryKey().notNull(),
  name: text('name').notNull(),
  calories: integer('calories').notNull(),
  proteinG: real('protein_g').notNull().default(0),
  carbsG: real('carbs_g').notNull().default(0),
  fatG: real('fat_g').notNull().default(0),
  servingLabel: text('serving_label').notNull().default('1 porción'),
  isFavorite: integer('is_favorite').notNull().default(1),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
});

export const nutritionLogs = sqliteTable('nutrition_logs', {
  id: text('id').primaryKey().notNull(),
  dateIso: text('date_iso').notNull(),
  mealType: text('meal_type').notNull().default('snacks'),
  foodItemId: text('food_item_id').references(() => foodItems.id),
  label: text('label').notNull(),
  servings: real('servings').notNull().default(1),
  calories: integer('calories').notNull(),
  proteinG: real('protein_g').notNull().default(0),
  carbsG: real('carbs_g').notNull().default(0),
  fatG: real('fat_g').notNull().default(0),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
});

export const waterLogs = sqliteTable('water_logs', {
  id: text('id').primaryKey().notNull(),
  dateIso: text('date_iso').notNull(),
  amountMl: integer('amount_ml').notNull(),
  loggedAt: text('logged_at').notNull(),
  deletedAt: text('deleted_at'),
});
