import { StyleSheet } from 'react-native';

import { FONT_WEIGHT, RADIUS, SPACING } from '@/theme/tokens';

export const styles = StyleSheet.create({
  timerCard: {
    borderRadius: RADIUS.xl,
    borderCurve: 'continuous',
    padding: SPACING.lg,
    alignItems: 'center',
    gap: 6,
  },
  timerLabel: {
    fontSize: 12,
    fontWeight: FONT_WEIGHT.title,
    textTransform: 'uppercase',
  },
  timerValue: {
    fontSize: 34,
    fontWeight: FONT_WEIGHT.hero,
    fontVariant: ['tabular-nums'],
  },
  timerSub: {
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  alertBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    borderRadius: RADIUS.lg,
    borderCurve: 'continuous',
    padding: SPACING.md,
  },
  alertText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: FONT_WEIGHT.medium,
  },
  actions: {
    gap: SPACING.sm,
  },
  primaryBtn: {
    height: 48,
    borderRadius: RADIUS.lg,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryText: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.title,
  },
  secondaryBtn: {
    height: 48,
    borderRadius: RADIUS.lg,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryText: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.title,
  },
});
