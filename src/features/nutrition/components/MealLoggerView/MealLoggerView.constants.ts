import type { MealTypeOption } from './MealLoggerViewInterface';

export const MEAL_TYPE_ID = {
  BREAKFAST: 'breakfast',
  LUNCH: 'lunch',
  DINNER: 'dinner',
  SNACKS: 'snacks',
} as const;

export const MEAL_TYPE_OPTIONS: readonly MealTypeOption[] = [
  { id: MEAL_TYPE_ID.BREAKFAST, es: 'Desayuno', en: 'Breakfast' },
  { id: MEAL_TYPE_ID.LUNCH, es: 'Almuerzo', en: 'Lunch' },
  { id: MEAL_TYPE_ID.DINNER, es: 'Cena', en: 'Dinner' },
  { id: MEAL_TYPE_ID.SNACKS, es: 'Snacks', en: 'Snacks' },
] as const;
