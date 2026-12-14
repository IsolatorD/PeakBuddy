import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  calculateEstimated1RM,
  calculateMetCalories,
  calculateMuscleVolume,
  calculateSuggestedNutrition,
  getFastingPhase,
  suggestProgressiveOverload,
} from './engine.ts';

describe('PeakBuddy deterministic training engine', () => {
  it('calculates Epley estimated 1RM accurately', () => {
    assert.equal(calculateEstimated1RM(100, 1), 100);
    assert.equal(calculateEstimated1RM(60, 10), 80);
    assert.equal(calculateEstimated1RM(0, 10), 0);
  });

  it('suggests increasing weight when all working sets hit the rep ceiling', () => {
    const suggestion = suggestProgressiveOverload(
      [
        { setType: 'W', weightKg: 40, reps: 12, isCompleted: true },
        { setType: 'N', weightKg: 60, reps: 10, isCompleted: true },
        { setType: 'N', weightKg: 60, reps: 10, isCompleted: true },
        { setType: 'N', weightKg: 60, reps: 10, isCompleted: true },
      ],
      8,
      10,
      2.5
    );
    assert.equal(suggestion.action, 'increase_weight');
    assert.equal(suggestion.suggestedWeightKg, 62.5);
  });

  it('suggests adding reps when ceiling is not yet reached across all sets', () => {
    const suggestion = suggestProgressiveOverload(
      [
        { setType: 'N', weightKg: 60, reps: 10, isCompleted: true },
        { setType: 'N', weightKg: 60, reps: 8, isCompleted: true },
      ],
      8,
      10,
      2.5
    );
    assert.equal(suggestion.action, 'add_reps');
    assert.equal(suggestion.suggestedWeightKg, 60);
  });

  it('computes weekly effective muscle volume (1.0 primary, 0.5 secondary, 0 warmup)', () => {
    const meta = {
      bench: { primaryMuscle: 'chest' as const, secondaryMuscles: ['triceps' as const, 'shoulders' as const] },
    };
    const volume = calculateMuscleVolume(
      [
        { exerciseId: 'bench', setType: 'W', weightKg: 40, reps: 12, isCompleted: true },
        { exerciseId: 'bench', setType: 'N', weightKg: 60, reps: 10, isCompleted: true },
        { exerciseId: 'bench', setType: 'N', weightKg: 60, reps: 10, isCompleted: true },
        { exerciseId: 'bench', setType: 'N', weightKg: 60, reps: 10, isCompleted: false },
      ],
      meta
    );
    assert.equal(volume.chest.effectiveSets, 2);
    assert.equal(volume.chest.status, 'low');
    assert.equal(volume.triceps.effectiveSets, 1);
    assert.equal(volume.shoulders.effectiveSets, 1);
    assert.equal(volume.quads.effectiveSets, 0);
    assert.equal(volume.quads.status, 'none');
  });

  it('calculates MET calories for gym and other disciplines', () => {
    assert.equal(calculateMetCalories('gym', 60, 80, 'moderate'), 360);
    assert.equal(calculateMetCalories('crossfit', 45, 76, 'high'), 547);
    assert.equal(calculateMetCalories('breathing', 10, 76, 'moderate'), 16);
  });

  it('resolves fasting metabolic phases correctly', () => {
    assert.equal(getFastingPhase(2), 'digestion');
    assert.equal(getFastingPhase(8), 'glycogen');
    assert.equal(getFastingPhase(13.5), 'fat_burn');
    assert.equal(getFastingPhase(18), 'autophagy');
  });

  it('estimates daily nutrition targets via Mifflin-St Jeor', () => {
    const plan = calculateSuggestedNutrition({
      weightKg: 76,
      heightCm: 178,
      age: 28,
      sex: 'male',
      weeklyDays: 4,
      goal: 'hypertrophy',
    });
    assert.ok(plan.calories > 2400 && plan.calories < 3300);
    assert.equal(plan.proteinG, 144);
    assert.ok(plan.waterMl >= 2500);
  });
});
