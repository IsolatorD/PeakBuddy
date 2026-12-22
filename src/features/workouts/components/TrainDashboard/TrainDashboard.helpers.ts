export function getWeekdayIndexFromIso(dateIso: string): number {
  return (new Date(`${dateIso}T12:00:00`).getDay() + 6) % 7;
}

export function resolveScheduledRoutine<T extends { scheduledDays: number[] }>(
  routines: readonly T[],
  selectedDateIso: string,
  routineOffset: number,
): T | undefined {
  if (routines.length === 0) return undefined;
  const selectedWeekday = getWeekdayIndexFromIso(selectedDateIso);
  const matchingIndex = routines.findIndex((r) => r.scheduledDays.includes(selectedWeekday));
  const baseIndex = matchingIndex >= 0 ? matchingIndex : 0;
  return routines[(baseIndex + routineOffset) % routines.length];
}

export function formatRoutineDayHint(
  scheduledDays: readonly number[],
  shortDays: readonly string[],
  fallbackLabel = 'Flexible',
): string {
  if (scheduledDays.length === 0) return fallbackLabel;
  return scheduledDays.map((d) => shortDays[d]).filter(Boolean).join(', ');
}
