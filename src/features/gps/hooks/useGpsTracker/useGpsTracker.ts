import * as Haptics from 'expo-haptics';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';

import { addDailyActivity, getUserProfile, saveGpsWorkoutSession } from '@/db/database';
import { calculateGpsMetrics, calculateRouteDistanceMeters, type GpsPoint } from '@/features/gps/gpsEngine';
import { calculateMetCalories } from '@/features/workouts/engine';
import { useAppStore } from '@/store/appStore';

import type { OutdoorActivityType, UseGpsTrackerReturn } from './useGpsTrackerInterface';

export function useGpsTracker(): UseGpsTrackerReturn {
  const bumpRefresh = useAppStore((s) => s.bumpRefresh);
  const [activity, setActivity] = useState<OutdoorActivityType>('running');
  const [isTracking, setIsTracking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [permissionStatus, setPermissionStatus] = useState<'unknown' | 'granted' | 'denied'>('unknown');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [points, setPoints] = useState<GpsPoint[]>([]);

  const watchRef = useRef<Location.LocationSubscription | null>(null);
  const isPausedRef = useRef(false);
  isPausedRef.current = isPaused;

  useEffect(() => {
    if (!isTracking || isPaused) return;
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [isTracking, isPaused]);

  useEffect(() => {
    return () => {
      watchRef.current?.remove();
    };
  }, []);

  const distanceMeters = useMemo(() => calculateRouteDistanceMeters(points), [points]);
  const metrics = useMemo(() => calculateGpsMetrics(distanceMeters, elapsedSeconds), [distanceMeters, elapsedSeconds]);
  const profile = useMemo(() => getUserProfile(), []);
  const estimatedKcal = calculateMetCalories(activity, Math.max(1, elapsedSeconds / 60), profile.body_weight_kg, 'moderate');

  const startTracking = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setPermissionStatus('denied');
        return;
      }
      setPermissionStatus('granted');
      setIsTracking(true);
      setIsPaused(false);

      watchRef.current?.remove();
      watchRef.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Balanced,
          timeInterval: 3000,
          distanceInterval: 5,
        },
        (loc) => {
          if (isPausedRef.current) return;
          setPoints((prev) => [
            ...prev,
            {
              latitude: loc.coords.latitude,
              longitude: loc.coords.longitude,
              altitudeM: loc.coords.altitude,
              speedMps: loc.coords.speed,
              recordedAt: new Date(loc.timestamp).toISOString(),
            },
          ]);
        }
      );
    } catch {
      setPermissionStatus('denied');
    }
  };

  const finishAndSave = () => {
    watchRef.current?.remove();
    watchRef.current = null;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const mins = Math.max(1, Math.round(elapsedSeconds / 60));
    const names: Record<OutdoorActivityType, string> = {
      walking: 'Caminata GPS',
      running: 'Carrera GPS',
      cycling: 'Ciclismo GPS',
    };

    saveGpsWorkoutSession({
      discipline: activity,
      name: names[activity],
      durationSeconds: Math.max(60, elapsedSeconds),
      distanceMeters: metrics.distanceMeters,
      avgPaceSecKm: metrics.avgPaceSecPerKm,
      caloriesBurned: estimatedKcal,
      points,
    });
    addDailyActivity({ activeMinutes: mins, caloriesBurned: estimatedKcal });
    bumpRefresh();
    router.back();
  };

  return {
    activity,
    isTracking,
    isPaused,
    permissionStatus,
    elapsedSeconds,
    points,
    metrics,
    estimatedKcal,
    setActivity,
    startTracking,
    togglePause: () => setIsPaused((p) => !p),
    finishAndSave,
  };
}
