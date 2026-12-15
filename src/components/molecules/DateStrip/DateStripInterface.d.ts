export type DateStripStatus = 'none' | 'partial' | 'done';

export interface DateStripDayItem {
  dateIso: string;
  dayNumber: number;
  weekdayLabel: string;
  isToday: boolean;
  status: DateStripStatus;
}

export interface DateStripProps {
  selectedDateIso: string;
  onSelectDate: (dateIso: string) => void;
  statusByDate?: Record<string, DateStripStatus>;
  language?: 'es' | 'en';
  daysBefore?: number;
  daysAfter?: number;
  showDateLabel?: boolean;
}
