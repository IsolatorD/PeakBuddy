import type { DailyActivityRow, FastingSessionRow, RoutineSummary, UserProfileRow } from '@/db/database';
import type { FastingPhaseKey } from '@/features/workouts/engine';

export interface UseTodayDashboardReturn {
  profile: UserProfileRow;
  waterMl: number;
  waterPct: number;
  nutrition: { calories: number; protein: number; carbs: number; fat: number };
  calPct: number;
  fasting: FastingSessionRow | null;
  fastingHours: number;
  fastingPhase: FastingPhaseKey;
  weeklyDone: number;
  trainedWeekdays: number[];
  todayWeekdayIndex: number;
  firstRoutine: RoutineSummary | undefined;
  activity: DailyActivityRow;
  peakyMessage: string;
  weekLabels: readonly string[];
  onTapPeaky: () => void;
  onAddWater: () => void;
}
