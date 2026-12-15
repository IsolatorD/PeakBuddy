import { StyleSheet } from 'react-native';

import { FONT_WEIGHT, RADIUS, SPACING, TOUCH_MIN } from '@/theme/tokens';

export const styles = StyleSheet.create({
  inputsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  inputCell: {
    width: '48%',
    gap: SPACING.xs,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: FONT_WEIGHT.title,
  },
  input: {
    height: TOUCH_MIN,
    borderRadius: RADIUS.md,
    borderCurve: 'continuous',
    borderWidth: 1,
    paddingHorizontal: SPACING.md,
    fontSize: 14,
    fontWeight: FONT_WEIGHT.title,
    fontVariant: ['tabular-nums'],
  },
  saveBtn: {
    height: 48,
    borderRadius: RADIUS.lg,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveText: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.title,
  },
});
