import type {
  CompletedFastInput,
  FastingDailyRecord,
  FastingStreakSummary,
} from './fastingStatsInterface';

function toLocalIso(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatDurationHms(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(clamped / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  const secs = clamped % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatHoursMinutes(totalMinutes: number): string {
  const clamped = Math.max(0, Math.round(totalMinutes));
  const hrs = Math.floor(clamped / 60);
  const mins = clamped % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

export function computeFastingStreakAndHistory(
  sessions: CompletedFastInput[],
  referenceDate: Date = new Date(),
  limit = 7,
): FastingStreakSummary {
  const byDate = new Map<string, FastingDailyRecord>();

  for (const s of sessions) {
    const startMs = new Date(s.startedAt).getTime();
    const endMs = new Date(s.endedAt).getTime();
    if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs <= startMs) continue;

    const dateIso = toLocalIso(new Date(endMs));
    const completedMinutes = Math.max(1, Math.round((endMs - startMs) / 60000));
    const targetMinutes = s.targetHours * 60;
    const goalMet = completedMinutes >= targetMinutes;
    const missingMinutes = Math.max(0, targetMinutes - completedMinutes);

    const existing = byDate.get(dateIso);
    if (!existing || completedMinutes > existing.completedMinutes) {
      byDate.set(dateIso, {
        dateIso,
        protocol: s.protocol,
        targetHours: s.targetHours,
        completedMinutes,
        goalMet,
        missingMinutes,
      });
    }
  }

  const allRecords = Array.from(byDate.values()).sort((a, b) =>
    b.dateIso.localeCompare(a.dateIso),
  );
  const metDates = new Set(allRecords.filter((r) => r.goalMet).map((r) => r.dateIso));

  let currentStreak = 0;
  const cursor = new Date(referenceDate);
  cursor.setHours(12, 0, 0, 0);

  if (!metDates.has(toLocalIso(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }

  while (metDates.has(toLocalIso(cursor))) {
    currentStreak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return {
    currentStreak,
    completedDaysCount: metDates.size,
    recentHistory: allRecords.slice(0, limit),
  };
}
