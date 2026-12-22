import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { resolvePeakyMood } from './TodayDashboard.helpers.ts';

describe('Organism helpers: TodayDashboard.helpers.ts', () => {
  it('1.- Debe devolver celebrate cuando se cumple o supera la meta semanal', () => {
    assert.equal(resolvePeakyMood(4, 4), 'celebrate');
    assert.equal(resolvePeakyMood(5, 4), 'celebrate');
  });

  it('2.- Debe devolver happy cuando aún falta para la meta semanal', () => {
    assert.equal(resolvePeakyMood(2, 4), 'happy');
  });
});
