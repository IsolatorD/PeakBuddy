export interface GpsPoint {
  latitude: number;
  longitude: number;
  altitudeM?: number | null;
  speedMps?: number | null;
  recordedAt: string;
}

export interface GpsMetrics {
  distanceMeters: number;
  distanceKm: number;
  avgPaceSecPerKm: number;
  paceFormatted: string;
  avgSpeedKmh: number;
}
