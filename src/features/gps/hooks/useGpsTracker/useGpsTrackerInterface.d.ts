import type { GpsMetrics, GpsPoint } from '@/features/gps/gpsEngine';

export type OutdoorActivityType = 'walking' | 'running' | 'cycling';

export interface UseGpsTrackerReturn {
  activity: OutdoorActivityType;
  isTracking: boolean;
  isPaused: boolean;
  permissionStatus: 'unknown' | 'granted' | 'denied';
  elapsedSeconds: number;
  points: GpsPoint[];
  metrics: GpsMetrics;
  estimatedKcal: number;
  setActivity: (activity: OutdoorActivityType) => void;
  startTracking: () => Promise<void>;
  togglePause: () => void;
  finishAndSave: () => void;
}
