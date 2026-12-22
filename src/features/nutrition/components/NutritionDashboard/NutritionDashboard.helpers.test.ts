import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  computeClampedPercent,
  computeRingStrokeOffset,
  formatWaterLiters,
} from './NutritionDashboard.helpers.ts';

describe('Organism helpers: NutritionDashboard.helpers.ts', () => {
  it('1.- Debe calcular porcentaje acotado entre 0 y 100', () => {
    assert.equal(computeClampedPercent(50, 100), 50);
    assert.equal(computeClampedPercent(150, 100), 100);
    assert.equal(computeClampedPercent(10, 0), 0);
  });

  it('2.- Debe calcular strokeDashoffset correctamente', () => {
    assert.equal(computeRingStrokeOffset(0, 100), 100);
    assert.equal(computeRingStrokeOffset(50, 100), 50);
    assert.equal(computeRingStrokeOffset(100, 100), 0);
  });

  it('3.- Debe formatear mililitros a litros con 1 decimal', () => {
    assert.equal(formatWaterLiters(2500), '2.5');
    assert.equal(formatWaterLiters(3000), '3.0');
  });
});
