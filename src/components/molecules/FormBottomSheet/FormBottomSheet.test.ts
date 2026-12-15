import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  computeBackdropOpacity,
  SHEET_DEFAULTS,
  shouldDismissSheet,
} from './FormBottomSheet.constants.ts';

describe('FormBottomSheet helpers', () => {
  describe('shouldDismissSheet', () => {
    it('dismisses when drag distance reaches threshold', () => {
      assert.equal(shouldDismissSheet(SHEET_DEFAULTS.DISMISS_DRAG_THRESHOLD, 0), true);
      assert.equal(shouldDismissSheet(140, 100), true);
    });

    it('dismisses on fast downward flick past minimal drag', () => {
      assert.equal(shouldDismissSheet(35, SHEET_DEFAULTS.DISMISS_VELOCITY_THRESHOLD), true);
    });

    it('keeps sheet open for small slow drags or upward drags', () => {
      assert.equal(shouldDismissSheet(40, 100), false);
      assert.equal(shouldDismissSheet(-20, 900), false);
      assert.equal(shouldDismissSheet(10, 900), false);
    });
  });

  describe('computeBackdropOpacity', () => {
    it('returns max opacity at rest and 0 at full travel', () => {
      assert.equal(computeBackdropOpacity(0), SHEET_DEFAULTS.BACKDROP_MAX_OPACITY);
      assert.equal(computeBackdropOpacity(360), 0);
      assert.equal(computeBackdropOpacity(500), 0);
    });

    it('scales linearly midway through drag', () => {
      assert.equal(computeBackdropOpacity(180, 360), Number((SHEET_DEFAULTS.BACKDROP_MAX_OPACITY / 2).toFixed(3)));
    });
  });
});
