import type { PeakyMood } from '@/components/atoms/PeakyMascot';

export function resolvePeakyMood(weeklyDone: number, weeklyTarget: number): PeakyMood {
  return weeklyDone >= weeklyTarget ? 'celebrate' : 'happy';
}
