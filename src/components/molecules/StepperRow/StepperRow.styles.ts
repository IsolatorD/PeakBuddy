import { StyleSheet } from 'react-native';

import { FONT_WEIGHT } from '@/theme/tokens';

import { STEPPER_ROW_DEFAULTS } from './StepperRow.constants';

export const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 13,
    flex: 1,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: STEPPER_ROW_DEFAULTS.gap,
  },
  button: {
    width: STEPPER_ROW_DEFAULTS.buttonSize,
    height: STEPPER_ROW_DEFAULTS.buttonSize,
    borderRadius: STEPPER_ROW_DEFAULTS.radius,
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: {
    fontSize: 13,
    fontWeight: FONT_WEIGHT.hero,
    minWidth: STEPPER_ROW_DEFAULTS.valueMinWidth,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
});
