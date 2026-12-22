import type { CatalogFilterId } from './ExerciseCatalogViewInterface';

const FILTER_ALL = 'all';

export function filterCatalogExercises<
  T extends { primary_muscle: string; name_es: string; name_en: string },
>(exercises: readonly T[], muscleFilter: CatalogFilterId, query: string): T[] {
  const q = query.trim().toLowerCase();
  return exercises.filter((ex) => {
    const matchMuscle = muscleFilter === FILTER_ALL || ex.primary_muscle === muscleFilter;
    const matchQuery = !q || ex.name_es.toLowerCase().includes(q) || ex.name_en.toLowerCase().includes(q);
    return matchMuscle && matchQuery;
  });
}
