import * as Haptics from 'expo-haptics';
import { useMemo, useState } from 'react';

import {
  endActiveFasting,
  getActiveFasting,
  getTodayNutritionTotals,
  getTodayWaterMl,
  getUserProfile,
  logQuickNutrition,
  logWaterMl,
  startFasting,
} from '@/db/database';
import {
  cancelFastingNotification,
  scheduleFastingCompleteNotification,
} from '@/features/notifications/localNotifications';
import { getFastingPhase } from '@/features/workouts/engine';
import { useAppStore } from '@/store/appStore';

import type { FastingProtocolOption, UseNutritionTodayReturn } from './useNutritionTodayInterface';

export const FASTING_PROTOCOLS: readonly FastingProtocolOption[] = [
  { label: '12:12', hours: 12 },
  { label: '16:8', hours: 16 },
  { label: '18:6', hours: 18 },
  { label: '20:4', hours: 20 },
] as const;

export function useNutritionToday(): UseNutritionTodayReturn {
  const refreshTick = useAppStore((s) => s.refreshTick);
  const bumpRefresh = useAppStore((s) => s.bumpRefresh);
  const [selectedProtocol, setSelectedProtocol] = useState<FastingProtocolOption>(FASTING_PROTOCOLS[1]);

  const data = useMemo(() => {
    void refreshTick;
    return {
      profile: getUserProfile(),
      waterMl: getTodayWaterMl(),
      totals: getTodayNutritionTotals(),
      fasting: getActiveFasting(),
    };
  }, [refreshTick]);

  const elapsedHours = data.fasting
    ? Math.max(0, (Date.now() - new Date(data.fasting.started_at).getTime()) / 3600000)
    : 0;
  const targetHours = data.fasting?.target_hours ?? selectedProtocol.hours;
  const fastPct = data.fasting ? Math.min(100, Math.round((elapsedHours / targetHours) * 100)) : 0;
  const dashOffset = 251.2 - (251.2 * fastPct) / 100;
  const phase = getFastingPhase(elapsedHours);
  const totalGlasses = Math.ceil(data.profile.daily_water_ml_target / 250);
  const glassesFilled = Math.min(totalGlasses, Math.floor(data.waterMl / 250));

  return {
    ...data,
    selectedProtocol,
    elapsedHours,
    targetHours,
    fastPct,
    dashOffset,
    phase,
    totalGlasses,
    glassesFilled,
    onSelectProtocol: setSelectedProtocol,
    onToggleFast: () => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      if (data.fasting) {
        endActiveFasting();
        void cancelFastingNotification();
      } else {
        startFasting(selectedProtocol.label, selectedProtocol.hours);
        void scheduleFastingCompleteNotification({
          secondsFromNow: selectedProtocol.hours * 3600,
          title: 'PeakBuddy',
          body: `¡Completaste tu ayuno ${selectedProtocol.label} (${selectedProtocol.hours}h)!`,
        });
      }
      bumpRefresh();
    },
    onQuickAdd: () => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      logQuickNutrition({ label: 'Quick Add (+25g P)', calories: 280, proteinG: 25, carbsG: 22, fatG: 8 });
      bumpRefresh();
    },
    onLogWater: (deltaMl: number) => {
      Haptics.selectionAsync();
      logWaterMl(deltaMl);
      bumpRefresh();
    },
  };
}
