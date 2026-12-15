import * as Haptics from 'expo-haptics';
import { create } from 'zustand';

import {
  getLastCompletedSetsForExercise,
  getRoutineExercises,
  getUserProfile,
  listRoutines,
} from '@/db/database';
import {
  cancelRestTimerNotification,
  scheduleRestTimerNotification,
} from '@/features/notifications/localNotifications';
import { suggestProgressiveOverload } from '@/features/workouts/engine';
import type { ActiveExercise } from '@/features/workouts/hooks/useActiveWorkout/useActiveWorkoutInterface';

import type { ActiveWorkoutSession, ActiveWorkoutStoreState } from './activeWorkoutStoreInterface';

export function buildActiveWorkoutSession(
  routineId: string | undefined,
  language: string,
): ActiveWorkoutSession {
  const profile = getUserProfile();
  const matched = listRoutines().find((r) => r.id === routineId);
  const items = matched ? getRoutineExercises(matched.id) : getRoutineExercises('rt-push-a');
  const lang = language === 'en' ? 'en' : 'es';

  const exercises: ActiveExercise[] = items.map((item) => {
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
    routineId: matched?.id ?? routineId ?? 'free',
    routineName: matched?.name ?? (lang === 'en' ? 'Free Workout' : 'Entrenamiento Libre'),
    unitWeight: profile.unit_weight,
    bodyWeightKg: profile.body_weight_kg,
    startedAtMs: Date.now(),
    restEndsAtMs: null,
    exercises,
  };
}

export const useActiveWorkoutStore = create<ActiveWorkoutStoreState>((set, get) => ({
  session: null,

  initSessionIfEmpty: (nextSession) => {
    if (!get().session) {
      set({ session: nextSession });
    }
  },

  toggleSetDone: (exIdx, setIdx) => {
    const current = get().session;
    if (!current) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    let nextRestEndsAtMs = current.restEndsAtMs;
    const exercises = current.exercises.map((ex, eI) =>
      eI !== exIdx
        ? ex
        : {
            ...ex,
            sets: ex.sets.map((s, sI) => {
              if (sI !== setIdx) return s;
              const nextDone = !s.done;
              if (nextDone) {
                nextRestEndsAtMs = Date.now() + ex.restSeconds * 1000;
                void scheduleRestTimerNotification({
                  secondsFromNow: ex.restSeconds,
                  title: 'PeakBuddy',
                  body: `${ex.name} — ¡Descanso terminado!`,
                });
              }
              return { ...s, done: nextDone };
            }),
          },
    );

    set({ session: { ...current, exercises, restEndsAtMs: nextRestEndsAtMs } });
  },

  updateSetField: (exIdx, setIdx, field, value) => {
    const current = get().session;
    if (!current) return;
    const exercises = current.exercises.map((ex, eI) =>
      eI !== exIdx
        ? ex
        : { ...ex, sets: ex.sets.map((s, sI) => (sI !== setIdx ? s : { ...s, [field]: value })) },
    );
    set({ session: { ...current, exercises } });
  },

  addSet: (exIdx) => {
    const current = get().session;
    if (!current) return;
    const exercises = current.exercises.map((ex, eI) => {
      if (eI !== exIdx) return ex;
      const last = ex.sets[ex.sets.length - 1];
      return {
        ...ex,
        sets: [
          ...ex.sets,
          {
            type: 'N' as const,
            prevLabel: last?.prevLabel ?? '—',
            weight: last?.weight ?? '60',
            reps: last?.reps ?? '10',
            done: false,
          },
        ],
      };
    });
    set({ session: { ...current, exercises } });
  },

  adjustRest: (deltaSec) => {
    const current = get().session;
    if (!current || !current.restEndsAtMs) return;
    const nextEndsAt = Math.max(Date.now(), current.restEndsAtMs + deltaSec * 1000);
    set({ session: { ...current, restEndsAtMs: nextEndsAt > Date.now() ? nextEndsAt : null } });
  },

  skipRest: () => {
    const current = get().session;
    if (!current) return;
    void cancelRestTimerNotification();
    set({ session: { ...current, restEndsAtMs: null } });
  },

  clearSession: () => {
    void cancelRestTimerNotification();
    set({ session: null });
  },
}));
