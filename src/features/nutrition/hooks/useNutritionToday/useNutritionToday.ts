import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';

import {
  endActiveFasting,
  getActiveFasting,
  getNutritionStatusByDate,
  getNutritionTotalsForDate,
  getUserProfile,
  getWaterMlForDate,
  listCompletedFastingSessions,
  logQuickNutrition,
  logWaterMl,
  startFasting,
  todayIso,
  updateActiveFastingStartTime,
} from '@/db/database';
import { useDbSnapshot } from '@/db/useDbSnapshot';
import {
  cancelFastingNotification,
  scheduleFastingCompleteNotification,
} from '@/features/notifications/localNotifications';
import {
  computeFastingStreakAndHistory,
  formatDurationHms,
} from '@/features/nutrition/fastingStats';
import { getFastingPhase } from '@/features/workouts/engine';
import { trackBreadcrumb } from '@/monitoring/sentinel';
import { useAppStore } from '@/store/appStore';

import type { FastingProtocolOption, UseNutritionTodayReturn } from './useNutritionTodayInterface';

export const FASTING_PROTOCOLS: readonly FastingProtocolOption[] = [
  { label: '12:12', hours: 12 },
  { label: '16:8', hours: 16 },
  { label: '18:6', hours: 18 },
  { label: '20:4', hours: 20 },
] as const;

export const GLASS_SIZE_OPTIONS = [200, 250, 330, 500] as const;

export function useNutritionToday(selectedDateIso: string = todayIso()): UseNutritionTodayReturn {
  const bumpRefresh = useAppStore((s) => s.bumpRefresh);
  const [selectedProtocol, setSelectedProtocol] = useState<FastingProtocolOption>(FASTING_PROTOCOLS[1]);
  const [glassSizeMl, setGlassSizeMl] = useState<number>(250);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const baseData = useDbSnapshot(() => {
    const profile = getUserProfile();
    return {
      profile,
      nutritionStatusByDate: getNutritionStatusByDate(profile.daily_calorie_target),
      fasting: getActiveFasting(),
      fastingStats: computeFastingStreakAndHistory(listCompletedFastingSessions(60)),
    };
  });

  // Read selected date's water & nutrition totals synchronously (cheap indexed queries)
  const waterMl = getWaterMlForDate(selectedDateIso);
  const totals = getNutritionTotalsForDate(selectedDateIso);

  useEffect(() => {
    if (!baseData.fasting) return;
    setNowMs(Date.now());
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, [baseData.fasting]);

  const elapsedSeconds = baseData.fasting
    ? Math.max(0, Math.floor((nowMs - new Date(baseData.fasting.started_at).getTime()) / 1000))
    : 0;
  const elapsedHours = elapsedSeconds / 3600;
  const targetHours = baseData.fasting?.target_hours ?? selectedProtocol.hours;
  const remainingMinutes = Math.max(0, Math.ceil((targetHours * 3600 - elapsedSeconds) / 60));
  const fastPct = baseData.fasting ? Math.min(100, Math.round((elapsedHours / targetHours) * 100)) : 0;
  const dashOffset = 251.2 - (251.2 * fastPct) / 100;
  const phase = getFastingPhase(elapsedHours);
  const totalGlasses = Math.max(4, Math.min(14, Math.ceil(baseData.profile.daily_water_ml_target / glassSizeMl)));
  const glassesFilled = Math.min(totalGlasses, Math.floor(waterMl / glassSizeMl));

  return {
    selectedDateIso,
    ...baseData,
    waterMl,
    totals,
    selectedProtocol,
    elapsedSeconds,
    elapsedHours,
    elapsedFormatted: formatDurationHms(elapsedSeconds),
    remainingMinutes,
    targetHours,
    fastPct,
    dashOffset,
    phase,
    glassSizeMl,
    totalGlasses,
    glassesFilled,
    onSelectProtocol: setSelectedProtocol,
    onSelectGlassSize: setGlassSizeMl,
    onStartFast: (customStartedAtIso?: string) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      const started = startFasting(selectedProtocol.label, selectedProtocol.hours, customStartedAtIso);
      trackBreadcrumb('fasting', 'Started fasting session', {
        protocol: selectedProtocol.label,
        targetHours: selectedProtocol.hours,
      });
      const elapsed = Math.max(0, Math.floor((Date.now() - new Date(started.started_at).getTime()) / 1000));
      const remSec = Math.max(60, selectedProtocol.hours * 3600 - elapsed);
      void scheduleFastingCompleteNotification({
        secondsFromNow: remSec,
        title: 'PeakBuddy',
        body: `¡Completaste tu ayuno ${selectedProtocol.label} (${selectedProtocol.hours}h)!`,
      });
      bumpRefresh();
    },
    onUpdateFastingStartTime: (startedAtIso: string) => {
      updateActiveFastingStartTime(startedAtIso);
      bumpRefresh();
    },
    onConfirmEndFast: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      endActiveFasting();
      trackBreadcrumb('fasting', 'Ended fasting session', { elapsedSeconds });
      void cancelFastingNotification();
      bumpRefresh();
    },
    onQuickAdd: () => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      logQuickNutrition({
        label: 'Quick Add (+25g P)',
        calories: 280,
        proteinG: 25,
        carbsG: 22,
        fatG: 8,
        dateIso: selectedDateIso,
      });
      bumpRefresh();
    },
    onLogWater: (deltaMl: number) => {
      Haptics.selectionAsync();
      logWaterMl(deltaMl, selectedDateIso);
      bumpRefresh();
    },
  };
}
