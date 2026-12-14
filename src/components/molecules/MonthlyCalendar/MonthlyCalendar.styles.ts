import { StyleSheet } from 'react-native';

import { FONT_WEIGHT, RADIUS, SPACING } from '@/theme/tokens';

export const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  monthTitle: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.title,
  },
  trainedCount: {
    fontSize: 12,
    fontWeight: FONT_WEIGHT.title,
    fontVariant: ['tabular-nums'],
  },
  weekdaysRow: {
    flexDirection: 'row',
  },
  weekdayCell: {
    width: '14.28%',
    alignItems: 'center',
    paddingVertical: 4,
  },
  weekdayText: {
    fontSize: 11,
    fontWeight: FONT_WEIGHT.title,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: SPACING.xs,
  },
  daySlot: {
    width: '14.28%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayButton: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayText: {
    fontSize: 12,
    fontWeight: FONT_WEIGHT.title,
    fontVariant: ['tabular-nums'],
  },
});
