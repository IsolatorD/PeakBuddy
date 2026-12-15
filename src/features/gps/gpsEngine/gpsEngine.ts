import type { GpsMetrics, GpsPoint } from './gpsEngineInterface';

const EARTH_RADIUS_M = 6371000;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/**
 * Haversine distance between two WGS84 coordinates in meters.
 */
export function haversineDistanceMeters(a: Pick<GpsPoint, 'latitude' | 'longitude'>, b: Pick<GpsPoint, 'latitude' | 'longitude'>): number {
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLon = Math.sin(dLon / 2);
  const h = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLon * sinDLon;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  return EARTH_RADIUS_M * c;
}

export function calculateRouteDistanceMeters(points: GpsPoint[]): number {
  if (points.length < 2) return 0;
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    const seg = haversineDistanceMeters(points[i - 1], points[i]);
    // Filter out extreme GPS jumps (>150m in a single tick)
    if (seg < 150) total += seg;
  }
  return Math.round(total * 10) / 10;
}

export function formatPace(secPerKm: number): string {
  if (!Number.isFinite(secPerKm) || secPerKm <= 0 || secPerKm > 3600) return '--:--';
  const mins = Math.floor(secPerKm / 60);
  const secs = Math.round(secPerKm % 60);
  if (secs === 60) return `${mins + 1}:00`;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function calculateGpsMetrics(distanceMeters: number, elapsedSeconds: number): GpsMetrics {
  const distanceKm = Math.round((distanceMeters / 1000) * 100) / 100;
  if (distanceMeters < 10 || elapsedSeconds <= 0) {
    return {
      distanceMeters,
      distanceKm,
      avgPaceSecPerKm: 0,
      paceFormatted: '--:--',
      avgSpeedKmh: 0,
    };
  }

  const avgPaceSecPerKm = Math.round(elapsedSeconds / (distanceMeters / 1000));
  const avgSpeedKmh = Math.round(((distanceMeters / 1000) / (elapsedSeconds / 3600)) * 10) / 10;

  return {
    distanceMeters,
    distanceKm,
    avgPaceSecPerKm,
    paceFormatted: formatPace(avgPaceSecPerKm),
    avgSpeedKmh,
  };
}
