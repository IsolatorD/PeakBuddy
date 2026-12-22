export function computeClampedPercent(value: number, target: number): number {
  if (target <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((value / target) * 100)));
}

export function computeRingStrokeOffset(percent: number, circumference: number): number {
  const safePct = Math.min(100, Math.max(0, percent));
  return circumference - (circumference * safePct) / 100;
}

export function formatWaterLiters(ml: number): string {
  return (Math.max(0, ml) / 1000).toFixed(1);
}
