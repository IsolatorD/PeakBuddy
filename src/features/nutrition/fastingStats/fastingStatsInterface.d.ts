export interface CompletedFastInput {
  id: string;
  protocol: string;
  targetHours: number;
  startedAt: string;
  endedAt: string;
}

export interface FastingDailyRecord {
  dateIso: string;
  protocol: string;
  targetHours: number;
  completedMinutes: number;
  goalMet: boolean;
  missingMinutes: number;
}

export interface FastingStreakSummary {
  currentStreak: number;
  completedDaysCount: number;
  recentHistory: FastingDailyRecord[];
}
