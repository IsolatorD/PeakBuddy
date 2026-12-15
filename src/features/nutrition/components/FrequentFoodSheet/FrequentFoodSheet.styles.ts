import { StyleSheet } from 'react-native';

import { FONT_WEIGHT, RADIUS, SPACING, TOUCH_MIN } from '@/theme/tokens';

export const styles = StyleSheet.create({
  fieldBlock: {
    gap: SPACING.xs,
  },
  label: {
    fontSize: 12,
    fontWeight: FONT_WEIGHT.title,
  },
  input: {
    height: TOUCH_MIN,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.md,
    borderCurve: 'continuous',
    borderWidth: 1,
    fontSize: 14,
  },
  row: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  flex1: {
    flex: 1,
  },
  previewBox: {
    borderRadius: RADIUS.md,
    borderCurve: 'continuous',
    padding: SPACING.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  previewLabel: {
    fontSize: 12,
  },
  previewValues: {
    fontSize: 12,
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
