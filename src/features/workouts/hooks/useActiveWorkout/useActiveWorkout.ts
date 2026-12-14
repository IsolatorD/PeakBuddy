import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  addDailyActivity,
  getLastCompletedSetsForExercise,
  getRoutineExercises,
  getUserProfile,
  listRoutines,
  saveCompletedWorkout,
} from '@/db/database';
import {
  cancelRestTimerNotification,
  scheduleRestTimerNotification,
} from '@/features/notifications/localNotifications';
import { calculateMetCalories, suggestProgressiveOverload } from '@/features/workouts/engine';
import { useAppStore } from '@/store/appStore';

import type { ActiveExercise, UseActiveWorkoutReturn } from './useActiveWorkoutInterface';

export function useActiveWorkout(routineId?: string): UseActiveWorkoutReturn {
  const { i18n } = useTranslation();
  const bumpRefresh = useAppStore((s) => s.bumpRefresh);

  const initialData = useMemo(() => {
    const profile = getUserProfile();
    const matched = listRoutines().find((r) => r.id === routineId);
    const items = matched ? getRoutineExercises(matched.id) : getRoutineExercises('rt-push-a');
    const lang = i18n.language === 'en' ? 'en' : 'es';

    const activeExercises: ActiveExercise[] = items.map((item) => {
      const prevSets = getLastCompletedSetsForExercise(item.exerciseId);
      const overload = suggestProgressiveOverload(prevSets, item.repRangeMin, item.repRangeMax, 2.5);
      const suggestedWeight = overload.suggestedWeightKg > 0 ? String(overload.suggestedWeightKg) : '60';

      return {
        exerciseId: item.exerciseId,
        name: lang === 'en' ? item.nameEn : item.nameEs,
        repRangeMin: item.repRangeMin,
        repRangeMax: item.repRangeMax,
        restSeconds: item.restSeconds,
        overload,
        sets: Array.from({ length: item.targetSets }).map((_, idx) => {
          const prevMatch = prevSets[idx];
          const prevLabel = prevMatch ? `${prevMatch.weightKg}×${prevMatch.reps}` : '—';
          return {
            type: idx === 0 ? 'W' : 'N',
            prevLabel,
            weight: idx === 0 ? '40' : prevMatch ? String(prevMatch.weightKg) : suggestedWeight,
            reps: prevMatch ? String(prevMatch.reps) : String(item.repRangeMin),
            done: false,
          };
        }),
      };
    });

    return {
      profile,
      routineName: matched?.name ?? 'Entrenamiento Libre',
      activeExercises,
    };
  }, [routineId, i18n.language]);

  const [exercises, setExercises] = useState<ActiveExercise[]>(initialData.activeExercises);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [restSec, setRestSec] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedSec((prev) => prev + 1);
      setRestSec((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return {
    routineName: initialData.routineName,
    unitWeight: initialData.profile.unit_weight,
    exercises,
    elapsedSec,
    restSec,
    toggleSetDone: (exIdx, setIdx) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setExercises((prev) =>
        prev.map((ex, eI) =>
          eI !== exIdx
            ? ex
            : {
                ...ex,
                sets: ex.sets.map((s, sI) => {
                  if (sI !== setIdx) return s;
                  const nextDone = !s.done;
                  if (nextDone) {
                    setRestSec(ex.restSeconds);
                    void scheduleRestTimerNotification({
                      secondsFromNow: ex.restSeconds,
                      title: 'PeakBuddy',
                      body: `${ex.name} — ¡Descanso terminado!`,
                    });
                  }
                  return { ...s, done: nextDone };
                }),
              }
        )
      );
    },
    updateSetField: (exIdx, setIdx, field, value) => {
      setExercises((prev) =>
        prev.map((ex, eI) =>
          eI !== exIdx
            ? ex
            : { ...ex, sets: ex.sets.map((s, sI) => (sI !== setIdx ? s : { ...s, [field]: value })) }
        )
      );
    },
    addSet: (exIdx) => {
      setExercises((prev) =>
        prev.map((ex, eI) => {
          if (eI !== exIdx) return ex;
          const last = ex.sets[ex.sets.length - 1];
          return {
            ...ex,
            sets: [
              ...ex.sets,
              { type: 'N', prevLabel: last?.prevLabel ?? '—', weight: last?.weight ?? '60', reps: last?.reps ?? '10', done: false },
            ],
          };
        })
      );
    },
    adjustRest: (deltaSec) => setRestSec((s) => Math.max(0, s + deltaSec)),
    skipRest: () => {
      setRestSec(0);
      void cancelRestTimerNotification();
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

      exercises.forEach((ex) => {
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
      const caloriesBurned = calculateMetCalories('gym', durationMinutes, initialData.profile.body_weight_kg, 'moderate');

      saveCompletedWorkout({
        routineId: routineId && routineId !== 'free' ? routineId : undefined,
        discipline: 'gym',
        name: initialData.routineName,
        durationSeconds: Math.max(60, elapsedSec),
        totalVolumeKg,
        caloriesBurned,
        sets: flatSets,
      });
      addDailyActivity({ activeMinutes: durationMinutes, caloriesBurned });
      bumpRefresh();
      router.back();
    },
  };
}
