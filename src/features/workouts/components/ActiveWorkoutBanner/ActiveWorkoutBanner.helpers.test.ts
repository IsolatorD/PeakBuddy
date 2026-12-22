import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { formatBannerElapsed } from './ActiveWorkoutBanner.helpers.ts';

describe('Organism helpers: ActiveWorkoutBanner.helpers.ts', () => {
  it('1.- Debe formatear segundos transcurridos en MM:SS', () => {
    assert.equal(formatBannerElapsed(0), '00:00');
    assert.equal(formatBannerElapsed(75), '01:15');
  });
});
