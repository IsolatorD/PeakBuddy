import { RADIUS, SPACING, TOUCH_MIN } from '@/theme/tokens';

export const SCREEN_HEADER_DEFAULTS = {
  backButtonSize: TOUCH_MIN,
  backIconSize: 20,
  titleSize: 18,
  radius: RADIUS.md,
  paddingHorizontal: SPACING.lg,
  paddingVertical: SPACING.md,
  gap: SPACING.md,
} as const;
