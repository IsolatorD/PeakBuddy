export type WeightUnit = 'kg' | 'lb';

export interface SettingsGoalUpdate {
  steps?: number;
  move?: number;
  stretch?: number;
  unit?: WeightUnit;
}

export interface SettingsViewProps {}
