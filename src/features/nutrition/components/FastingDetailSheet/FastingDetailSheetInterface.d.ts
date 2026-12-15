import type { FastingSessionRow } from '@/db/database';
import type { FastingStreakSummary } from '@/features/nutrition/fastingStats';
import type { FastingProtocolOption } from '@/features/nutrition/hooks/useNutritionToday';
import type { FastingPhaseKey } from '@/features/workouts/engine';

export interface FastingDetailSheetProps {
  visible: boolean;
  onClose: () => void;
  fasting: FastingSessionRow | null;
  fastingStats: FastingStreakSummary;
  selectedProtocol: FastingProtocolOption;
  elapsedSeconds: number;
  elapsedFormatted: string;
  remainingMinutes: number;
  targetHours: number;
  fastPct: number;
  phase: FastingPhaseKey;
  onSelectProtocol: (protocol: FastingProtocolOption) => void;
  onStartFast: (customStartedAtIso?: string) => void;
  onUpdateStartTime: (startedAtIso: string) => void;
  onRequestEndFast: () => void;
}
