export interface MonthlyCalendarProps {
  year: number;
  monthIndex0: number;
  trainedDays: number[];
  selectedDay: number;
  language: 'es' | 'en';
  onSelectDay: (day: number) => void;
}
