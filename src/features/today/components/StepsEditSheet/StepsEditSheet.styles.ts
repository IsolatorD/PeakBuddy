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
    height: TOUCH_MIN + 4,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.md,
    borderCurve: 'continuous',
    borderWidth: 1,
    fontSize: 18,
    fontWeight: FONT_WEIGHT.hero,
    fontVariant: ['tabular-nums'],
  },
  quickRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  quickBtn: {
    flex: 1,
    height: 38,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickText: {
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
