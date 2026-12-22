import type { MealTypeId } from './MealLoggerViewInterface';

export function filterLogsByMealType<T extends { meal_type: string }>(
  logs: readonly T[],
  mealType: MealTypeId,
): T[] {
  return logs.filter((l) => l.meal_type === mealType);
}
