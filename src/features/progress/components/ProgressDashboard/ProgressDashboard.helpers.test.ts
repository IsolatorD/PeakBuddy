import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  formatSessionMinutes,
  getVolumeStatusColor,
  getVolumeStatusI18nKey,
} from './ProgressDashboard.helpers.ts';

describe('Organism helpers: ProgressDashboard.helpers.ts', () => {
  it('1.- Debe mapear cada estado de volumen a su clave i18n', () => {
    assert.equal(getVolumeStatusI18nKey('none'), 'progress.statusNone');
    assert.equal(getVolumeStatusI18nKey('low'), 'progress.statusLow');
    assert.equal(getVolumeStatusI18nKey('optimal'), 'progress.statusOptimal');
    assert.equal(getVolumeStatusI18nKey('high'), 'progress.statusHigh');
  });

  it('2.- Debe devolver el color correspondiente del mapa de tokens', () => {
    const map = { none: '#111', low: '#222', optimal: '#333', high: '#444' };
    assert.equal(getVolumeStatusColor('optimal', map), '#333');
    assert.equal(getVolumeStatusColor('high', map), '#444');
  });

  it('3.- Debe redondear duración a mínimo 1 minuto', () => {
    assert.equal(formatSessionMinutes(10), 1);
    assert.equal(formatSessionMinutes(1800), 30);
  });
});
