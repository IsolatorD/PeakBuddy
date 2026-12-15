import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  calculateGpsMetrics,
  calculateRouteDistanceMeters,
  formatPace,
  haversineDistanceMeters,
} from './gpsEngine.ts';

describe('Engine: gpsEngine.ts', () => {
  it('1.- Debe calcular distancia Haversine entre dos puntos cercanos (~111m por 0.001° lat)', () => {
    const d = haversineDistanceMeters(
      { latitude: -34.6037, longitude: -58.3816 },
      { latitude: -34.6047, longitude: -58.3816 }
    );
    assert.ok(d > 105 && d < 116);
  });

  it('2.- Debe acumular distancia de una ruta y filtrar saltos extremos GPS', () => {
    const dist = calculateRouteDistanceMeters([
      { latitude: 0, longitude: 0, recordedAt: '2026-12-14T10:00:00Z' },
      { latitude: 0.0005, longitude: 0, recordedAt: '2026-12-14T10:00:10Z' },
      { latitude: 0.001, longitude: 0, recordedAt: '2026-12-14T10:00:20Z' },
      { latitude: 1.0, longitude: 1.0, recordedAt: '2026-12-14T10:00:25Z' }, // jump filtered
    ]);
    assert.ok(dist > 105 && dist < 116);
  });

  it('3.- Debe calcular ritmo (min/km) y velocidad (km/h) correctamente', () => {
    const metrics = calculateGpsMetrics(5000, 1500); // 5 km in 25 min -> 5:00 /km, 12 km/h
    assert.equal(metrics.distanceKm, 5);
    assert.equal(metrics.avgPaceSecPerKm, 300);
    assert.equal(metrics.paceFormatted, '5:00');
    assert.equal(metrics.avgSpeedKmh, 12);
  });

  it('4.- Debe devolver --:-- cuando no hay distancia suficiente', () => {
    assert.equal(formatPace(0), '--:--');
    assert.equal(calculateGpsMetrics(5, 60).paceFormatted, '--:--');
  });
});
