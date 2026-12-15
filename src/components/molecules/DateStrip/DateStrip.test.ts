import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { buildDateStripDays, formatDateHeader } from './DateStrip.constants.ts';

describe('Molecule: DateStrip.tsx', () => {
  it('1.- Debe construir la ventana de días centrada en la fecha de referencia', () => {
    const ref = new Date('2026-12-14T12:00:00');
    const items = buildDateStripDays(ref, 4, 2, 'es', {
      '2026-12-12': 'done',
      '2026-12-13': 'partial',
    });

    assert.equal(items.length, 7);
    assert.equal(items[4].dateIso, '2026-12-14');
    assert.equal(items[4].isToday, true);
    assert.equal(items[4].weekdayLabel, 'L');
    assert.equal(items[2].status, 'done');
    assert.equal(items[3].status, 'partial');
  });

  it('2.- Debe formatear la cabecera de fecha en español e inglés', () => {
    assert.equal(formatDateHeader('2026-12-14', 'es'), '14 de diciembre');
    assert.equal(formatDateHeader('2026-12-14', 'en'), 'December 14');
  });
});
