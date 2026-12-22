import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { filterLogsByMealType } from './MealLoggerView.helpers.ts';

describe('Organism helpers: MealLoggerView.helpers.ts', () => {
  it('1.- Debe filtrar registros por tipo de comida', () => {
    const logs = [
      { id: '1', meal_type: 'breakfast' },
      { id: '2', meal_type: 'lunch' },
      { id: '3', meal_type: 'breakfast' },
    ];
    assert.equal(filterLogsByMealType(logs, 'breakfast').length, 2);
    assert.equal(filterLogsByMealType(logs, 'dinner').length, 0);
  });
});
