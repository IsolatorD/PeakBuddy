export const SHEET_DEFAULTS = {
  MAX_HEIGHT_RATIO: 0.88,
  DISMISS_DRAG_THRESHOLD: 90,
  DISMISS_VELOCITY_THRESHOLD: 750,
  BACKDROP_MAX_OPACITY: 0.56,
  DISMISS_DISTANCE: 520,
} as const;

export const SHEET_SPRING_CONFIG = {
  damping: 26,
  stiffness: 280,
  mass: 0.9,
} as const;

export function shouldDismissSheet(translationY: number, velocityY: number): boolean {
  return (
    translationY >= SHEET_DEFAULTS.DISMISS_DRAG_THRESHOLD ||
    (translationY > 24 && velocityY >= SHEET_DEFAULTS.DISMISS_VELOCITY_THRESHOLD)
  );
}

export function computeBackdropOpacity(translationY: number, sheetTravel = 360): number {
  const clamped = Math.max(0, Math.min(sheetTravel, translationY));
  const ratio = 1 - clamped / sheetTravel;
  return Number((SHEET_DEFAULTS.BACKDROP_MAX_OPACITY * ratio).toFixed(3));
}
