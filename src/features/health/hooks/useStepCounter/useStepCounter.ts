import { Pedometer } from 'expo-sensors';
import { useEffect, useState } from 'react';

import { getTodayActivityLog, setTodayStepsCount } from '@/db/database';
import { useAppStore } from '@/store/appStore';

import type { UseStepCounterReturn } from './useStepCounterInterface';

export function useStepCounter(): UseStepCounterReturn {
  const bumpRefresh = useAppStore((s) => s.bumpRefresh);
  const [isAvailable, setIsAvailable] = useState(false);
  const [stepsToday, setStepsToday] = useState(() => getTodayActivityLog().steps_count);

  useEffect(() => {
    let active = true;
    let subscription: { remove: () => void } | null = null;
    let baseSteps = getTodayActivityLog().steps_count;

    async function setupPedometer() {
      try {
        const available = await Pedometer.isAvailableAsync();
        if (!active || !available) return;
        setIsAvailable(true);

        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);
        const past = await Pedometer.getStepCountAsync(startOfDay, new Date());
        if (!active) return;

        baseSteps = past.steps;
        setStepsToday(baseSteps);
        setTodayStepsCount(baseSteps);
        bumpRefresh();

        subscription = Pedometer.watchStepCount((result) => {
          if (!active) return;
          const total = baseSteps + result.steps;
          setStepsToday(total);
          setTodayStepsCount(total);
          bumpRefresh();
        });
      } catch {
        // Pedometer not available or permission denied on simulator/device
      }
    }

    setupPedometer();

    return () => {
      active = false;
      subscription?.remove();
    };
  }, [bumpRefresh]);

  return { isAvailable, stepsToday };
}
