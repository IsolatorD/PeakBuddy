import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  formatRoutineDayHint,
  getWeekdayIndexFromIso,
  resolveScheduledRoutine,
} from './TrainDashboard.helpers.ts';

describe('Organism helpers: TrainDashboard.helpers.ts', () => {
  it('1.- Debe obtener el índice Lunes=0..Domingo=6 desde una fecha ISO', () => {
    assert.equal(getWeekdayIndexFromIso('2026-12-14'), 0); // Lunes
    assert.equal(getWeekdayIndexFromIso('2026-12-16'), 2); // Miércoles
  });

  it('2.- Debe elegir la rutina asignada al día y permitir rotar con offset', () => {
    const routines = [
      { id: 'push', scheduledDays: [0, 3] },
      { id: 'pull', scheduledDays: [1, 4] },
      { id: 'legs', scheduledDays: [2, 5] },
    ];
    assert.equal(resolveScheduledRoutine(routines, '2026-12-15', 0)?.id, 'pull');
    assert.equal(resolveScheduledRoutine(routines, '2026-12-15', 1)?.id, 'legs');
    assert.equal(resolveScheduledRoutine([], '2026-12-15', 0), undefined);
  });

  it('3.- Debe formatear días programados o devolver Flexible', () => {
    const labels = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
    assert.equal(formatRoutineDayHint([0, 3], labels), 'L, J');
    assert.equal(formatRoutineDayHint([], labels), 'Flexible');
  });
});
