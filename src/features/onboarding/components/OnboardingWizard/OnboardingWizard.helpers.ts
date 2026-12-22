export function resolveSuggestedSplit(daysPerWeek: number): string {
  if (daysPerWeek <= 3) return 'Full Body 3d';
  if (daysPerWeek === 4) return 'Upper / Lower 4d';
  return 'Push / Pull / Legs';
}
