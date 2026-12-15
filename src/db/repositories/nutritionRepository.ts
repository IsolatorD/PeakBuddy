import { and, desc, eq, isNull, sum } from 'drizzle-orm';

import { db, newId, nowIso, todayIso } from '../client';
import { foodItems, nutritionLogs, waterLogs } from '../schema';

export interface FoodItemRow {
  id: string;
  name: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  serving_label: string;
}

export interface NutritionLogRow {
  id: string;
  meal_type: string;
  label: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
}

export function getWaterMlForDate(dateIso: string = todayIso()): number {
  const [row] = db
    .select({ total: sum(waterLogs.amountMl) })
    .from(waterLogs)
    .where(and(eq(waterLogs.dateIso, dateIso), isNull(waterLogs.deletedAt)))
    .all();
  return Math.max(0, Number(row?.total ?? 0));
}

export function getTodayWaterMl(): number {
  return getWaterMlForDate(todayIso());
}

export function logWaterMl(amountMl: number, dateIso: string = todayIso()): number {
  db.insert(waterLogs)
    .values({ id: newId(), dateIso, amountMl, loggedAt: nowIso() })
    .run();
  return getWaterMlForDate(dateIso);
}

export function getNutritionTotalsForDate(dateIso: string = todayIso()): {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
} {
  const [row] = db
    .select({
      calories: sum(nutritionLogs.calories),
      protein: sum(nutritionLogs.proteinG),
      carbs: sum(nutritionLogs.carbsG),
      fat: sum(nutritionLogs.fatG),
    })
    .from(nutritionLogs)
    .where(and(eq(nutritionLogs.dateIso, dateIso), isNull(nutritionLogs.deletedAt)))
    .all();

  return {
    calories: Math.round(Number(row?.calories ?? 0)),
    protein: Math.round(Number(row?.protein ?? 0)),
    carbs: Math.round(Number(row?.carbs ?? 0)),
    fat: Math.round(Number(row?.fat ?? 0)),
  };
}

export function getTodayNutritionTotals(): { calories: number; protein: number; carbs: number; fat: number } {
  return getNutritionTotalsForDate(todayIso());
}

export function logQuickNutrition(params: {
  label: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  mealType?: string;
  dateIso?: string;
}): void {
  const ts = nowIso();
  db.insert(nutritionLogs)
    .values({
      id: newId(),
      dateIso: params.dateIso ?? todayIso(),
      mealType: params.mealType ?? 'snacks',
      label: params.label,
      servings: 1,
      calories: params.calories,
      proteinG: params.proteinG,
      carbsG: params.carbsG,
      fatG: params.fatG,
      createdAt: ts,
      updatedAt: ts,
    })
    .run();
}

export function listFoodItems(): FoodItemRow[] {
  return db
    .select()
    .from(foodItems)
    .where(isNull(foodItems.deletedAt))
    .orderBy(desc(foodItems.createdAt))
    .all()
    .map((f) => ({
      id: f.id,
      name: f.name,
      calories: f.calories,
      protein_g: f.proteinG,
      carbs_g: f.carbsG,
      fat_g: f.fatG,
      serving_label: f.servingLabel,
    }));
}

export function createFoodItem(params: {
  name: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  servingLabel?: string;
}): string {
  const id = newId();
  const ts = nowIso();
  db.insert(foodItems)
    .values({
      id,
      name: params.name,
      calories: params.calories,
      proteinG: params.proteinG,
      carbsG: params.carbsG,
      fatG: params.fatG,
      servingLabel: params.servingLabel ?? '1 porción',
      isFavorite: 1,
      createdAt: ts,
      updatedAt: ts,
    })
    .run();
  return id;
}

export function getNutritionLogsForDate(dateIso: string = todayIso()): NutritionLogRow[] {
  return db
    .select()
    .from(nutritionLogs)
    .where(and(eq(nutritionLogs.dateIso, dateIso), isNull(nutritionLogs.deletedAt)))
    .orderBy(desc(nutritionLogs.createdAt))
    .all()
    .map((l) => ({
      id: l.id,
      meal_type: l.mealType,
      label: l.label,
      calories: l.calories,
      protein_g: l.proteinG,
      carbs_g: l.carbsG,
      fat_g: l.fatG,
    }));
}

export function getTodayNutritionLogs(): NutritionLogRow[] {
  return getNutritionLogsForDate(todayIso());
}

export function getNutritionStatusByDate(calorieTarget: number): Record<string, 'done' | 'partial'> {
  const rows = db
    .select({
      dateIso: nutritionLogs.dateIso,
      calories: sum(nutritionLogs.calories),
    })
    .from(nutritionLogs)
    .where(isNull(nutritionLogs.deletedAt))
    .groupBy(nutritionLogs.dateIso)
    .all();

  const map: Record<string, 'done' | 'partial'> = {};
  for (const r of rows) {
    const cals = Number(r.calories ?? 0);
    if (cals <= 0) continue;
    map[r.dateIso] = cals >= calorieTarget * 0.75 ? 'done' : 'partial';
  }
  return map;
}

export function deleteNutritionLog(id: string): void {
  const ts = nowIso();
  db.update(nutritionLogs).set({ deletedAt: ts, updatedAt: ts }).where(eq(nutritionLogs.id, id)).run();
}
