import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { resolveSuggestedSplit } from './OnboardingWizard.helpers.ts';

describe('Organism helpers: OnboardingWizard.helpers.ts', () => {
  it('1.- Debe sugerir split acorde a los días semanales', () => {
    assert.equal(resolveSuggestedSplit(2), 'Full Body 3d');
    assert.equal(resolveSuggestedSplit(3), 'Full Body 3d');
    assert.equal(resolveSuggestedSplit(4), 'Upper / Lower 4d');
    assert.equal(resolveSuggestedSplit(5), 'Push / Pull / Legs');
  });
});
