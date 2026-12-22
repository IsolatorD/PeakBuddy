import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { formatDayAndTime, formatShortTime } from './FastingDetailSheet.helpers.ts';

describe('Organism helpers: FastingDetailSheet.helpers.ts', () => {
  it('1.- Debe formatear hora corta HH:MM y día + hora en ES y EN', () => {
    const sample = new Date(2026, 11, 15, 12, 5);
    assert.equal(formatShortTime(sample), '12:05');
    assert.equal(formatDayAndTime(sample, true), '15 dic 12:05');
    assert.equal(formatDayAndTime(sample, false), '15 Dec 12:05');
  });
});
