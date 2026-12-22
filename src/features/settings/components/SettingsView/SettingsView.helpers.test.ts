import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { clampGoalValue } from './SettingsView.helpers.ts';

describe('Organism helpers: SettingsView.helpers.ts', () => {
  it('1.- Debe acotar los valores de meta entre mínimo y máximo', () => {
    assert.equal(clampGoalValue(8000, 1000, 3000, 20000), 9000);
    assert.equal(clampGoalValue(3000, -1000, 3000, 20000), 3000);
    assert.equal(clampGoalValue(20000, 1000, 3000, 20000), 20000);
  });
});
