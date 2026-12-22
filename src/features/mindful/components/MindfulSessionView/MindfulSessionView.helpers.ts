export function formatMindfulCountdown(secLeft: number): string {
  const safe = Math.max(0, Math.floor(secLeft));
  const mins = String(Math.floor(safe / 60)).padStart(2, '0');
  const secs = String(safe % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

export function getBreathingPhaseIndex(elapsedSec: number, intervalSec = 4, totalPhases = 3): number {
  return Math.floor(Math.max(0, elapsedSec) / intervalSec) % totalPhases;
}
