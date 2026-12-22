import type { GpsCoordinatePoint } from './GpsTrackerViewInterface';

export function formatGpsElapsedTime(sec: number): string {
  const clamped = Math.max(0, Math.floor(sec));
  const m = String(Math.floor(clamped / 60)).padStart(2, '0');
  const s = String(clamped % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export function buildRoutePolylineCoords(points: readonly GpsCoordinatePoint[]): string {
  if (points.length < 2) return '';
  const lats = points.map((p) => p.latitude);
  const lngs = points.map((p) => p.longitude);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);
  const latSpan = Math.max(0.0005, maxLat - minLat);
  const lngSpan = Math.max(0.0005, maxLng - minLng);

  return points
    .map((p) => {
      const x = 24 + ((p.longitude - minLng) / lngSpan) * 252;
      const y = 156 - ((p.latitude - minLat) / latSpan) * 132;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}
