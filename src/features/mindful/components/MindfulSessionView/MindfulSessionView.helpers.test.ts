import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  formatMindfulCountdown,
  getBreathingPhaseIndex,
} from './MindfulSessionView.helpers.ts';

describe('Organism helpers: MindfulSessionView.helpers.ts', () => {
  it('1.- Debe formatear cuenta regresiva MM:SS', () => {
    assert.equal(formatMindfulCountdown(300), '05:00');
    assert.equal(formatMindfulCountdown(9), '00:09');
  });

  it('2.- Debe ciclar índice de fase cada 4 segundos', () => {
    assert.equal(getBreathingPhaseIndex(0), 0);
    assert.equal(getBreathingPhaseIndex(4), 1);
    assert.equal(getBreathingPhaseIndex(8), 2);
    assert.equal(getBreathingPhaseIndex(12), 0);
  });
});
