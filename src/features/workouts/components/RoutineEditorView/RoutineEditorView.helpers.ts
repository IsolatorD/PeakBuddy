export function reorderListItems<T>(items: readonly T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  if (target < 0 || target >= items.length) return [...items];
  const copy = [...items];
  const tmp = copy[index];
  copy[index] = copy[target];
  copy[target] = tmp;
  return copy;
}

export function toggleScheduledDay(days: readonly number[], dayIdx: number): number[] {
  if (days.includes(dayIdx)) {
    return days.filter((d) => d !== dayIdx);
  }
  return [...days, dayIdx].sort((a, b) => a - b);
}
