import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { addDailyActivity, saveCompletedWorkout } from '@/db/database';
import { cancelRestTimerNotification } from '@/features/notifications/localNotifications';
import { calculateMetCalories } from '@/features/workouts/engine';
import { trackBreadcrumb } from '@/monitoring/sentinel';
import { buildActiveWorkoutSession, useActiveWorkoutStore } from '@/store/activeWorkoutStore';
import { useAppStore } from '@/store/appStore';

import type { UseActiveWorkoutReturn } from './useActiveWorkoutInterface';

export function useActiveWorkout(routineId?: string): UseActiveWorkoutReturn {
  const { i18n } = useTranslation();
  const bumpRefresh = useAppStore((s) => s.bumpRefresh);

  const session = useActiveWorkoutStore((s) => s.session);
  const initSessionIfEmpty = useActiveWorkoutStore((s) => s.initSessionIfEmpty);
  const toggleSetDone = useActiveWorkoutStore((s) => s.toggleSetDone);
  const updateSetField = useActiveWorkoutStore((s) => s.updateSetField);
  const addSet = useActiveWorkoutStore((s) => s.addSet);
  const adjustRest = useActiveWorkoutStore((s) => s.adjustRest);
  const skipRest = useActiveWorkoutStore((s) => s.skipRest);
  const clearSession = useActiveWorkoutStore((s) => s.clearSession);

  const [initialDraft] = useState(() => buildActiveWorkoutSession(routineId, i18n.language));

  useEffect(() => {
    initSessionIfEmpty(initialDraft);
  }, [initSessionIfEmpty, initialDraft]);

  const activeSession = session ?? initialDraft;
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const elapsedSec = Math.max(0, Math.floor((nowMs - activeSession.startedAtMs) / 1000));
  const restSec = activeSession.restEndsAtMs
    ? Math.max(0, Math.ceil((activeSession.restEndsAtMs - nowMs) / 1000))
    : 0;

  return {
    routineName: activeSession.routineName,
    unitWeight: activeSession.unitWeight,
    exercises: activeSession.exercises,
    elapsedSec,
    restSec,
    toggleSetDone,
    updateSetField,
    addSet,
    adjustRest,
    skipRest,
    discardWorkout: () => {
      Haptics.selectionAsync();
      trackBreadcrumb('workout', 'Discarded active workout', {
        routineId: activeSession.routineId,
      });
      clearSession();
      router.back();
    },
    finishWorkout: () => {
      void cancelRestTimerNotification();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      let totalVolumeKg = 0;
      const flatSets: Array<{
        exerciseId: string;
        setIndex: number;
        setType: string;
        weightKg: number;
        reps: number;
        isCompleted: boolean;
      }> = [];

      activeSession.exercises.forEach((ex) => {
        ex.sets.forEach((s, idx) => {
          const w = Number.parseFloat(s.weight) || 0;
          const r = Number.parseInt(s.reps, 10) || 0;
          if (s.done) totalVolumeKg += w * r;
          flatSets.push({
            exerciseId: ex.exerciseId,
            setIndex: idx,
            setType: s.type,
            weightKg: w,
            reps: r,
            isCompleted: s.done,
          });
        });
      });

      const durationMinutes = Math.max(1, Math.round(elapsedSec / 60));
      const caloriesBurned = calculateMetCalories(
        'gym',
        durationMinutes,
        activeSession.bodyWeightKg,
        'moderate',
      );

      saveCompletedWorkout({
        routineId:
          activeSession.routineId && activeSession.routineId !== 'free'
            ? activeSession.routineId
            : undefined,
        discipline: 'gym',
        name: activeSession.routineName,
        durationSeconds: Math.max(60, elapsedSec),
        totalVolumeKg,
        caloriesBurned,
        sets: flatSets,
      });
      addDailyActivity({ activeMinutes: durationMinutes, caloriesBurned });
      trackBreadcrumb('workout', 'Completed workout session', {
        routineId: activeSession.routineId,
        durationMinutes,
        totalVolumeKg,
      });
      clearSession();
      bumpRefresh();
      router.back();
    },
  };
}
