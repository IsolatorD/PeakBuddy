export type RankTierId =
  | 'unranked'
  | 'iron'
  | 'bronze'
  | 'silver'
  | 'gold'
  | 'platinum'
  | 'diamond'
  | 'champion';

export interface RankTierDefinition {
  readonly id: RankTierId;
  readonly labelEs: string;
  readonly labelEn: string;
  readonly minRatio: number;
  readonly color: string;
}

export interface ExerciseRankResult {
  tier: RankTierDefinition;
  nextTier: RankTierDefinition | null;
  strengthRatio: number;
  progressToNextPct: number;
}
