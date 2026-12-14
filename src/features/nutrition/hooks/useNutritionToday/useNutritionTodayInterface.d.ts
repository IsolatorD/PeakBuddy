import type { FastingSessionRow, UserProfileRow } from '@/db/database';
import type { FastingPhaseKey } from '@/features/workouts/engine';

export interface FastingProtocolOption {
  readonly label: string;
  readonly hours: number;
}

export interface UseNutritionTodayReturn {
  profile: UserProfileRow;
  waterMl: number;
  totals: { calories: number; protein: number; carbs: number; fat: number };
  fasting: FastingSessionRow | null;
  selectedProtocol: FastingProtocolOption;
  elapsedHours: number;
  targetHours: number;
  fastPct: number;
  dashOffset: number;
  phase: FastingPhaseKey;
  totalGlasses: number;
  glassesFilled: number;
  onSelectProtocol: (protocol: FastingProtocolOption) => void;
  onToggleFast: () => void;
  onQuickAdd: () => void;
  onLogWater: (deltaMl: number) => void;
}
