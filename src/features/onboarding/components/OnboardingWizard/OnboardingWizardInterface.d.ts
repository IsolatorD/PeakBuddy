export type OnboardingGoalId = 'hypertrophy' | 'strength' | 'fatloss' | 'active';
export type OnboardingEquipId = 'gym' | 'dumbbells' | 'bodyweight';

export interface OnboardingGoalOption {
  readonly id: OnboardingGoalId;
  readonly es: string;
  readonly en: string;
  readonly subEs: string;
  readonly subEn: string;
}

export interface OnboardingEquipOption {
  readonly id: OnboardingEquipId;
  readonly es: string;
  readonly en: string;
}

export interface OnboardingWizardProps {}
