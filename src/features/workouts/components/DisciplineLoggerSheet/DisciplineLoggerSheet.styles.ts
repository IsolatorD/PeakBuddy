import { StyleSheet } from 'react-native';

import { FONT_WEIGHT, RADIUS, SPACING, TOUCH_MIN } from '@/theme/tokens';

export const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  discCard: {
    width: '48%',
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    borderCurve: 'continuous',
    borderWidth: 1,
  },
  discName: {
    fontSize: 13,
    fontWeight: FONT_WEIGHT.title,
  },
  discMet: {
    fontSize: 11,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  controlsCard: {
    borderRadius: RADIUS.lg,
    borderCurve: 'continuous',
    borderWidth: 1,
    padding: SPACING.md,
    gap: SPACING.md,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: FONT_WEIGHT.title,
  },
  intensityBlock: {
    gap: SPACING.xs,
  },
  intensityRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  intensityBtn: {
    flex: 1,
    height: TOUCH_MIN,
    borderRadius: RADIUS.md,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
  },
  intensityText: {
    fontSize: 13,
    fontWeight: FONT_WEIGHT.title,
  },
  kcalBox: {
    borderRadius: RADIUS.lg,
    borderCurve: 'continuous',
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  kcalLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  kcalTitle: {
    fontSize: 13,
    fontWeight: FONT_WEIGHT.title,
  },
  kcalSub: {
    fontSize: 11,
  },
  kcalValue: {
    fontSize: 19,
    fontWeight: FONT_WEIGHT.hero,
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
