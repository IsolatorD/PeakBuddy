import type {
  OnboardingEquipOption,
  OnboardingGoalOption,
} from './OnboardingWizardInterface';

export const ONBOARDING_STEPS = [1, 2, 3, 4] as const;
export const ONBOARDING_TOTAL_STEPS = 4;

export const ONBOARDING_UNITS = ['kg', 'lb'] as const;
export const ONBOARDING_DAY_OPTIONS = [2, 3, 4, 5, 6] as const;

export const ONBOARDING_WEIGHT_LIMITS = {
  MIN_KG: 40,
  MAX_KG: 180,
} as const;

export const ONBOARDING_GOAL_ID = {
  HYPERTROPHY: 'hypertrophy',
  STRENGTH: 'strength',
  FATLOSS: 'fatloss',
  ACTIVE: 'active',
} as const;

export const ONBOARDING_EQUIP_ID = {
  GYM: 'gym',
  DUMBBELLS: 'dumbbells',
  BODYWEIGHT: 'bodyweight',
} as const;

export const ONBOARDING_GOAL_OPTIONS: readonly OnboardingGoalOption[] = [
  {
    id: ONBOARDING_GOAL_ID.HYPERTROPHY,
    es: 'Ganar músculo (Hipertrofia)',
    en: 'Build muscle (Hypertrophy)',
    subEs: 'Sobrecarga progresiva y balance muscular',
    subEn: 'Progressive overload & muscle balance',
  },
  {
    id: ONBOARDING_GOAL_ID.STRENGTH,
    es: 'Ganar fuerza',
    en: 'Build strength',
    subEs: 'Enfoque en cargas y 1RM estimado',
    subEn: 'Focus on heavy lifts & est. 1RM',
  },
  {
    id: ONBOARDING_GOAL_ID.FATLOSS,
    es: 'Recomposición / Perder grasa',
    en: 'Recomposition / Fat loss',
    subEs: 'Entrenamiento + déficit suave y ayuno',
    subEn: 'Training + light deficit & fasting',
  },
  {
    id: ONBOARDING_GOAL_ID.ACTIVE,
    es: 'Mantener constancia',
    en: 'Stay consistent',
    subEs: 'Hábitos sostenibles sin presión',
    subEn: 'Sustainable habits without burnout',
  },
] as const;

export const ONBOARDING_EQUIP_OPTIONS: readonly OnboardingEquipOption[] = [
  { id: ONBOARDING_EQUIP_ID.GYM, es: 'Gimnasio completo', en: 'Full gym' },
  { id: ONBOARDING_EQUIP_ID.DUMBBELLS, es: 'Mancuernas en casa', en: 'Home dumbbells' },
  { id: ONBOARDING_EQUIP_ID.BODYWEIGHT, es: 'Solo peso corporal', en: 'Bodyweight only' },
] as const;
