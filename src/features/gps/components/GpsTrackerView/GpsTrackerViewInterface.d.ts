import type { OutdoorActivityType } from '@/features/gps/hooks/useGpsTracker';

export interface GpsActivityOption {
  id: OutdoorActivityType;
  es: string;
  en: string;
}

export interface GpsCoordinatePoint {
  latitude: number;
  longitude: number;
}

export interface GpsTrackerViewProps {}
