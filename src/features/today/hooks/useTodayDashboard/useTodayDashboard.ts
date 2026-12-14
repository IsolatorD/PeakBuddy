import * as Haptics from 'expo-haptics';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  getActiveFasting,
  getTodayActivityLog,
  getTodayNutritionTotals,
  getTodayWaterMl,
  getUserProfile,
  getWeeklyCompletedSessionsCount,
  listRoutines,
  logWaterMl,
} from '@/db/database';
import { useStepCounter } from '@/features/health/hooks/useStepCounter';
import { getFastingPhase } from '@/features/workouts/engine';
import { useAppStore } from '@/store/appStore';

import type { UseTodayDashboardReturn } from './useTodayDashboardInterface';

const WEEK_LABELS_ES = ['L', 'M', 'X', 'J', 'V', 'S', 'D'] as const;
const WEEK_LABELS_EN = ['M', 'T', 'W', 'T', 'F', 'S', 'S'] as const;

export function useTodayDashboard(): UseTodayDashboardReturn {
  const { t, i18n } = useTranslation();
  const refreshTick = useAppStore((s) => s.refreshTick);
  const bumpRefresh = useAppStore((s) => s.bumpRefresh);
  const [peakyMsgIdx, setPeakyMsgIdx] = useState(0);
  useStepCounter();

  const data = useMemo(() => {
    void refreshTick;
    return {
      profile: getUserProfile(),
      waterMl: getTodayWaterMl(),
      nutrition: getTodayNutritionTotals(),
      fasting: getActiveFasting(),
      weeklyDone: getWeeklyCompletedSessionsCount(),
      firstRoutine: listRoutines()[0],
      activity: getTodayActivityLog(),
    };
  }, [refreshTick]);

  const waterPct = Math.min(100, Math.round((data.waterMl / data.profile.daily_water_ml_target) * 100));
  const calPct = Math.min(100, Math.round((data.nutrition.calories / data.profile.daily_calorie_target) * 100));
  const fastingHours = data.fasting
    ? Math.max(0, (Date.now() - new Date(data.fasting.started_at).getTime()) / 3600000)
    : 0;
  const fastingPhase = getFastingPhase(fastingHours);
  const peakyMessages = [t('today.peakyDefault'), t('today.peakyHydration'), t('today.peakyRest')];

  return {
    ...data,
    waterPct,
    calPct,
    fastingHours,
    fastingPhase,
    peakyMessage: peakyMessages[peakyMsgIdx],
    weekLabels: i18n.language === 'en' ? WEEK_LABELS_EN : WEEK_LABELS_ES,
    onTapPeaky: () => {
      Haptics.selectionAsync();
      setPeakyMsgIdx((prev) => (prev + 1) % peakyMessages.length);
    },
    onAddWater: () => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      logWaterMl(250);
      bumpRefresh();
    },
  };
}
