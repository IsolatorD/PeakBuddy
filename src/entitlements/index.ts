export type FeatureEntitlement =
  | 'unlimited_routines'
  | 'unlimited_custom_exercises'
  | 'advanced_overload'
  | 'monthly_heatmap'
  | 'advanced_fasting_protocols'
  | 'cloud_sync'
  | 'progress_photos';

/**
 * Free-first, Pro-ready entitlement gate.
 * In MVP v1.0 all features are unlocked for free; in v1.2+ connect RevenueCat here.
 */
export function hasEntitlement(_feature: FeatureEntitlement): boolean {
  return true;
}
