import type { CatalogFilterOption } from './ExerciseCatalogViewInterface';

export const CATALOG_FILTER_ALL = 'all' as const;

export const CATALOG_FILTERS: readonly CatalogFilterOption[] = [
  { id: CATALOG_FILTER_ALL, es: 'Todos', en: 'All' },
  { id: 'chest', es: 'Pecho', en: 'Chest' },
  { id: 'lats', es: 'Dorsales', en: 'Lats' },
  { id: 'upper_back', es: 'Espalda', en: 'Back' },
  { id: 'shoulders', es: 'Hombros', en: 'Shoulders' },
  { id: 'quads', es: 'Pierna', en: 'Legs' },
  { id: 'biceps', es: 'Bíceps', en: 'Biceps' },
  { id: 'triceps', es: 'Tríceps', en: 'Triceps' },
] as const;
