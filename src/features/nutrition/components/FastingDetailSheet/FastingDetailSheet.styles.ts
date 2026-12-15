import { StyleSheet } from 'react-native';

import { FONT_WEIGHT, RADIUS, SPACING, TOUCH_MIN } from '@/theme/tokens';

import { FASTING_ARC_SIZE } from './FastingDetailSheet.constants';

export const styles = StyleSheet.create({
  ringSection: {
    alignItems: 'center',
    gap: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  ringWrap: {
    width: FASTING_ARC_SIZE,
    height: FASTING_ARC_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringSvg: {
    transform: [{ rotate: '135deg' }],
  },
  ringCenter: {
    position: 'absolute',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: SPACING.lg,
  },
  ringTitle: {
    fontSize: 22,
    fontWeight: FONT_WEIGHT.hero,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  ringSub: {
    fontSize: 12,
    textAlign: 'center',
  },
  milestoneBadge: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderRadius: RADIUS.pill,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  protocolRow: {
    flexDirection: 'row',
    gap: 6,
  },
  protocolChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
  },
  protocolText: {
    fontSize: 12,
    fontWeight: FONT_WEIGHT.title,
    fontVariant: ['tabular-nums'],
  },
  timesRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  timeCard: {
    flex: 1,
    borderRadius: RADIUS.lg,
    borderCurve: 'continuous',
    borderWidth: 1,
    padding: SPACING.md,
    gap: 4,
    alignItems: 'center',
  },
  timeLabel: {
    fontSize: 11,
  },
  timeValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  timeValue: {
    fontSize: 15,
    fontWeight: FONT_WEIGHT.hero,
    fontVariant: ['tabular-nums'],
  },
  editorBox: {
    borderRadius: RADIUS.lg,
    borderCurve: 'continuous',
    borderWidth: 1,
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  editorTitle: {
    fontSize: 12,
    fontWeight: FONT_WEIGHT.title,
  },
  presetsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  presetBtn: {
    flex: 1,
    height: 36,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presetText: {
    fontSize: 12,
    fontWeight: FONT_WEIGHT.title,
    fontVariant: ['tabular-nums'],
  },
  dayNoteCard: {
    borderRadius: RADIUS.lg,
    borderCurve: 'continuous',
    padding: SPACING.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dayNoteText: {
    fontSize: 12,
    fontWeight: FONT_WEIGHT.title,
  },
  ctaBtn: {
    height: TOUCH_MIN + 4,
    borderRadius: RADIUS.lg,
    borderCurve: 'continuous',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  ctaText: {
    fontSize: 15,
    fontWeight: FONT_WEIGHT.title,
  },
});
