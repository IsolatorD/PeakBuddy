import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { calculateExerciseRank } from './rankEngine.ts';

describe('Engine: rankEngine.ts', () => {
  it('1.- Debe devolver unranked cuando 1RM o peso corporal es 0', () => {
    const res = calculateExerciseRank(0, 76, 'barbell-bench-press');
    assert.equal(res.tier.id, 'unranked');
    assert.equal(res.nextTier?.id, 'iron');
  });

  it('2.- Debe clasificar correctamente un press banca 1.0x peso corporal en Plata', () => {
    const res = calculateExerciseRank(76, 76, 'barbell-bench-press');
    assert.equal(res.tier.id, 'silver');
    assert.equal(res.nextTier?.id, 'gold');
    assert.ok(res.progressToNextPct > 0 && res.progressToNextPct < 100);
  });

  it('3.- Debe alcanzar rango Campeón en marcas élite y marcar 100% de progreso', () => {
    const res = calculateExerciseRank(160, 80, 'barbell-bench-press');
    assert.equal(res.tier.id, 'champion');
    assert.equal(res.nextTier, null);
    assert.equal(res.progressToNextPct, 100);
  });

  it('4.- Debe ajustar por factor de ejercicio en sentadilla vs press banca', () => {
    const bench = calculateExerciseRank(100, 80, 'barbell-bench-press');
    const squat = calculateExerciseRank(100, 80, 'barbell-back-squat');
    assert.ok(bench.strengthRatio > squat.strengthRatio);
  });
});
