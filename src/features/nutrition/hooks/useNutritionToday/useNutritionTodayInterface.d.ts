import type { DateStripStatus } from '@/components/molecules/DateStrip';
import type { FastingSessionRow, UserProfileRow } from '@/db/database';
import type { FastingStreakSummary } from '@/features/nutrition/fastingStats';
import type { FastingPhaseKey } from '@/features/workouts/engine';

export interface FastingProtocolOption {
  readonly label: string;
  readonly hours: number;
}

export interface UseNutritionTodayReturn {
  selectedDateIso: string;
  profile: UserProfileRow;
  waterMl: number;
  totals: { calories: number; protein: number; carbs: number; fat: number };
  nutritionStatusByDate: Record<string, DateStripStatus>;
  fasting: FastingSessionRow | null;
  fastingStats: FastingStreakSummary;
  selectedProtocol: FastingProtocolOption;
  elapsedSeconds: number;
  elapsedHours: number;
  elapsedFormatted: string;
  remainingMinutes: number;
  targetHours: number;
  fastPct: number;
  dashOffset: number;
  phase: FastingPhaseKey;
  glassSizeMl: number;
  totalGlasses: number;
  glassesFilled: number;
  onSelectProtocol: (protocol: FastingProtocolOption) => void;
  onSelectGlassSize: (sizeMl: number) => void;
  onStartFast: (customStartedAtIso?: string) => void;
  onUpdateFastingStartTime: (startedAtIso: string) => void;
  onConfirmEndFast: () => void;
  onQuickAdd: () => void;
  onLogWater: (deltaMl: number) => void;
}
