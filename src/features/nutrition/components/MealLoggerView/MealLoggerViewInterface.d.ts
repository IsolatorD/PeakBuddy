export type MealTypeId = 'breakfast' | 'lunch' | 'dinner' | 'snacks';

export interface MealTypeOption {
  readonly id: MealTypeId;
  readonly es: string;
  readonly en: string;
}

export interface MealLoggerViewProps {
  date?: string;
}
