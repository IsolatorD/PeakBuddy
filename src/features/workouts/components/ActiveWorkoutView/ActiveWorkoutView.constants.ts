export const WORKOUT_DISCARD_SHEET_MAX_RATIO = 0.45;
export const WORKOUT_REST_STEP_SECONDS = 15;

export const OVERLOAD_ACTION = {
  BASELINE: 'baseline',
  INCREASE_WEIGHT: 'increase_weight',
  ADD_REPS: 'add_reps',
} as const;

export const WORKOUT_SET_TYPE = {
  WARMUP: 'W',
  NORMAL: 'N',
} as const;
