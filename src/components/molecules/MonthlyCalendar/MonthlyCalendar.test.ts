import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { buildMonthCells } from './MonthlyCalendar.constants.ts';

describe('Molecule: MonthlyCalendar.tsx', () => {
  describe('buildMonthCells', () => {
    it('1.- Debe generar 31 días para diciembre 2026 con alineación Lunes-primero', () => {
      const cells = buildMonthCells(2026, 11); // Dec 2026 starts on Tuesday -> 1 leading null
      assert.equal(cells[0], null);
      assert.equal(cells[1], 1);
      assert.equal(cells[cells.length - 1], 31);
      assert.equal(cells.length, 32);
    });

    it('2.- Debe manejar febrero de año no bisiesto (28 días)', () => {
      const cells = buildMonthCells(2026, 1);
      const numericDays = cells.filter((c): c is number => c !== null);
      assert.equal(numericDays.length, 28);
    });
  });
});
