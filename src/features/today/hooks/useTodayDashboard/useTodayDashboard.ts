import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  getActiveFasting,
  getTodayActivityLog,
  getTodayNutritionTotals,
  getTodayWaterMl,
  getUserProfile,
  getWeeklyTrainedWeekdays,
  listRoutines,
  logWaterMl,
} from '@/db/database';
import { useDbSnapshot } from '@/db/useDbSnapshot';
import { useStepCounter } from '@/features/health/hooks/useStepCounter';
import { getFastingPhase } from '@/features/workouts/engine';
import { useAppStore } from '@/store/appStore';

import type { UseTodayDashboardReturn } from './useTodayDashboardInterface';

const WEEK_LABELS_ES = ['L', 'M', 'X', 'J', 'V', 'S', 'D'] as const;
const WEEK_LABELS_EN = ['M', 'T', 'W', 'T', 'F', 'S', 'S'] as const;

export function useTodayDashboard(): UseTodayDashboardReturn {
  const { t, i18n } = useTranslation();
  const bumpRefresh = useAppStore((s) => s.bumpRefresh);
  const [peakyMsgIdx, setPeakyMsgIdx] = useState(0);
  const [nowMs, setNowMs] = useState(() => Date.now());
  useStepCounter();

  const data = useDbSnapshot(() => {
    const trainedWeekdays = getWeeklyTrainedWeekdays();
    return {
      profile: getUserProfile(),
      waterMl: getTodayWaterMl(),
      nutrition: getTodayNutritionTotals(),
      fasting: getActiveFasting(),
      trainedWeekdays,
      weeklyDone: trainedWeekdays.length,
      firstRoutine: listRoutines()[0],
      activity: getTodayActivityLog(),
    };
  });

  useEffect(() => {
    if (!data.fasting) return;
    setNowMs(Date.now());
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, [data.fasting]);

  const waterPct = Math.min(100, Math.round((data.waterMl / data.profile.daily_water_ml_target) * 100));
  const calPct = Math.min(100, Math.round((data.nutrition.calories / data.profile.daily_calorie_target) * 100));
  const fastingHours = data.fasting
    ? Math.max(0, (nowMs - new Date(data.fasting.started_at).getTime()) / 3600000)
    : 0;
  const fastingPhase = getFastingPhase(fastingHours);
  const peakyMessages = [t('today.peakyDefault'), t('today.peakyHydration'), t('today.peakyRest')];
  const todayWeekdayIndex = (new Date().getDay() + 6) % 7;

  return {
    ...data,
    todayWeekdayIndex,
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
