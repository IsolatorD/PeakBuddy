import { StyleSheet } from 'react-native';

import { FONT_WEIGHT, RADIUS, SPACING } from '@/theme/tokens';

import { DATE_STRIP_DEFAULTS } from './DateStrip.constants';

export const styles = StyleSheet.create({
  wrapper: {
    gap: SPACING.xs,
  },
  dateLabel: {
    fontSize: 13,
    fontWeight: FONT_WEIGHT.title,
    textAlign: 'center',
  },
  scrollContent: {
    gap: 6,
    paddingHorizontal: 2,
    paddingVertical: 2,
  },
  dayItem: {
    width: DATE_STRIP_DEFAULTS.ITEM_WIDTH,
    alignItems: 'center',
    paddingVertical: 6,
    borderRadius: RADIUS.lg,
    borderCurve: 'continuous',
    gap: 5,
  },
  weekdayRow: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  weekday: {
    fontSize: 11,
    fontWeight: FONT_WEIGHT.title,
  },
  doneBadge: {
    position: 'absolute',
    right: 4,
    top: -2,
    width: 14,
    height: 14,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCircle: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.md,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayNum: {
    fontSize: 13,
    fontWeight: FONT_WEIGHT.hero,
    fontVariant: ['tabular-nums'],
  },
  partialDot: {
    width: 5,
    height: 5,
    borderRadius: RADIUS.pill,
  },
  dotSpacer: {
    height: 5,
  },
});
