import { StyleSheet } from 'react-native';

import { FONT_WEIGHT, RADIUS, SPACING, TOUCH_MIN } from '@/theme/tokens';

export const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    borderRadius: RADIUS.xl,
    borderCurve: 'continuous',
    borderWidth: 1,
    padding: SPACING.xl,
    alignItems: 'center',
    gap: SPACING.md,
  },
  title: {
    fontSize: 18,
    fontWeight: FONT_WEIGHT.hero,
    textAlign: 'center',
  },
  body: {
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
  },
  eventId: {
    fontSize: 11,
    fontVariant: ['tabular-nums'],
  },
  retryBtn: {
    width: '100%',
    height: TOUCH_MIN + 4,
    borderRadius: RADIUS.lg,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.xs,
  },
  retryText: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.title,
  },
});
