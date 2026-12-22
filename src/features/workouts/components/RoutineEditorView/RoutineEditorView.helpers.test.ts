import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { reorderListItems, toggleScheduledDay } from './RoutineEditorView.helpers.ts';

describe('Organism helpers: RoutineEditorView.helpers.ts', () => {
  it('1.- Debe reordenar ítems dentro de los límites sin mutar el original', () => {
    const src = ['a', 'b', 'c'];
    assert.deepEqual(reorderListItems(src, 1, -1), ['b', 'a', 'c']);
    assert.deepEqual(reorderListItems(src, 0, -1), ['a', 'b', 'c']);
    assert.deepEqual(src, ['a', 'b', 'c']);
  });

  it('2.- Debe alternar y ordenar los días programados', () => {
    assert.deepEqual(toggleScheduledDay([0, 3], 1), [0, 1, 3]);
    assert.deepEqual(toggleScheduledDay([0, 3], 3), [0]);
  });
});
