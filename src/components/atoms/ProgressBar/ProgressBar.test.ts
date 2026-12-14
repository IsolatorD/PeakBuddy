import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { clampPercent } from './ProgressBar.constants.ts';

describe('Atom: ProgressBar.tsx', () => {
  describe('clampPercent', () => {
    it('1.- Debe mantener valores entre 0 y 100 sin cambios', () => {
      assert.equal(clampPercent(45), 45);
    });

    it('2.- Debe acotar valores negativos a 0', () => {
      assert.equal(clampPercent(-15), 0);
    });

    it('3.- Debe acotar valores mayores a 100 a 100', () => {
      assert.equal(clampPercent(140), 100);
    });
  });
});
