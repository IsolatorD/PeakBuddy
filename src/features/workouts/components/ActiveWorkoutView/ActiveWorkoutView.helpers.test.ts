import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { formatWorkoutSeconds } from './ActiveWorkoutView.helpers.ts';

describe('Organism helpers: ActiveWorkoutView.helpers.ts', () => {
  it('1.- Debe formatear segundos en MM:SS con padding y clamp en 0', () => {
    assert.equal(formatWorkoutSeconds(-5), '00:00');
    assert.equal(formatWorkoutSeconds(65), '01:05');
    assert.equal(formatWorkoutSeconds(3600), '60:00');
  });
});
