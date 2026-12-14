export const PROGRESS_BAR_DEFAULTS = {
  minPercent: 0,
  maxPercent: 100,
  height: 8,
} as const;

export function clampPercent(value: number): number {
  return Math.max(PROGRESS_BAR_DEFAULTS.minPercent, Math.min(PROGRESS_BAR_DEFAULTS.maxPercent, value));
}
