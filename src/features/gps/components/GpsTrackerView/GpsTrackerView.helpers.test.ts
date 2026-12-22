import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  buildRoutePolylineCoords,
  formatGpsElapsedTime,
} from './GpsTrackerView.helpers.ts';

describe('Organism helpers: GpsTrackerView.helpers.ts', () => {
  it('1.- Debe formatear segundos en MM:SS', () => {
    assert.equal(formatGpsElapsedTime(0), '00:00');
    assert.equal(formatGpsElapsedTime(125), '02:05');
  });

  it('2.- Debe generar coordenadas SVG válidas o vacío con menos de 2 puntos', () => {
    assert.equal(buildRoutePolylineCoords([]), '');
    assert.equal(buildRoutePolylineCoords([{ latitude: 10, longitude: -66 }]), '');
    const coords = buildRoutePolylineCoords([
      { latitude: 10.0, longitude: -66.0 },
      { latitude: 10.001, longitude: -65.999 },
    ]);
    assert.equal(coords.split(' ').length, 2);
  });
});
