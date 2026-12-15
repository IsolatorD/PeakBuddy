import type { ExerciseRankResult, RankTierDefinition } from './rankEngineInterface';

export const RANK_TIERS: readonly RankTierDefinition[] = [
  { id: 'unranked', labelEs: 'Sin rango', labelEn: 'Unranked', minRatio: 0, color: '#64748B' },
  { id: 'iron', labelEs: 'Hierro', labelEn: 'Iron', minRatio: 0.4, color: '#94A3B8' },
  { id: 'bronze', labelEs: 'Bronce', labelEn: 'Bronze', minRatio: 0.65, color: '#CD7F32' },
  { id: 'silver', labelEs: 'Plata', labelEn: 'Silver', minRatio: 0.9, color: '#CBD5E1' },
  { id: 'gold', labelEs: 'Oro', labelEn: 'Gold', minRatio: 1.15, color: '#F59E0B' },
  { id: 'platinum', labelEs: 'Platino', labelEn: 'Platinum', minRatio: 1.4, color: '#38BDF8' },
  { id: 'diamond', labelEs: 'Diamante', labelEn: 'Diamond', minRatio: 1.65, color: '#A78BFA' },
  { id: 'champion', labelEs: 'Campeón', labelEn: 'Champion', minRatio: 1.9, color: '#10B981' },
] as const;

export const EXERCISE_NORM_FACTOR: Record<string, number> = {
  'barbell-bench-press': 1.0,
  'incline-dumbbell-press': 0.75,
  'barbell-back-squat': 1.35,
  'romanian-deadlift': 1.3,
  'barbell-row': 0.9,
  'barbell-biceps-curl': 0.5,
  'dumbbell-lateral-raise': 0.25,
  'triceps-rope-pushdown': 0.55,
};

/**
 * Computes a gamified Symmetry-style rank tier based on estimated 1RM
 * adjusted for body weight and exercise norm factor.
 */
export function calculateExerciseRank(
  estimated1RmKg: number,
  bodyWeightKg: number,
  exerciseSlug?: string
): ExerciseRankResult {
  if (estimated1RmKg <= 0 || bodyWeightKg <= 0) {
    return {
      tier: RANK_TIERS[0],
      nextTier: RANK_TIERS[1],
      strengthRatio: 0,
      progressToNextPct: 0,
    };
  }

  const normFactor = exerciseSlug ? (EXERCISE_NORM_FACTOR[exerciseSlug] ?? 1.0) : 1.0;
  const adjustedRatio = Math.round(((estimated1RmKg / bodyWeightKg) / normFactor) * 100) / 100;

  let tierIdx = 0;
  for (let i = RANK_TIERS.length - 1; i >= 0; i--) {
    if (adjustedRatio >= RANK_TIERS[i].minRatio) {
      tierIdx = i;
      break;
    }
  }

  const tier = RANK_TIERS[tierIdx];
  const nextTier = tierIdx < RANK_TIERS.length - 1 ? RANK_TIERS[tierIdx + 1] : null;

  let progressToNextPct = 100;
  if (nextTier) {
    const span = nextTier.minRatio - tier.minRatio;
    const gained = Math.max(0, adjustedRatio - tier.minRatio);
    progressToNextPct = span > 0 ? Math.min(99, Math.round((gained / span) * 100)) : 0;
  }

  return {
    tier,
    nextTier,
    strengthRatio: adjustedRatio,
    progressToNextPct,
  };
}
