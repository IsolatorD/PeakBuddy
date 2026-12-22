export function clampGoalValue(current: number, delta: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, current + delta));
}
