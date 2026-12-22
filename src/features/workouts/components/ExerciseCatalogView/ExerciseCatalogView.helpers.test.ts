import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { filterCatalogExercises } from './ExerciseCatalogView.helpers.ts';

describe('Organism helpers: ExerciseCatalogView.helpers.ts', () => {
  const items = [
    { id: '1', primary_muscle: 'chest', name_es: 'Press Banca', name_en: 'Bench Press' },
    { id: '2', primary_muscle: 'quads', name_es: 'Sentadilla', name_en: 'Back Squat' },
  ];

  it('1.- Debe filtrar por músculo y por búsqueda en ES/EN', () => {
    assert.equal(filterCatalogExercises(items, 'all', '').length, 2);
    assert.equal(filterCatalogExercises(items, 'chest', '').length, 1);
    assert.equal(filterCatalogExercises(items, 'all', 'squat').length, 1);
    assert.equal(filterCatalogExercises(items, 'chest', 'squat').length, 0);
  });
});
