import type { DateStripDayItem, DateStripStatus } from './DateStripInterface';

export const DATE_STRIP_STATUS = {
  NONE: 'none',
  PARTIAL: 'partial',
  DONE: 'done',
} as const;

export const WEEKDAY_SHORT_ES = ['D', 'L', 'M', 'X', 'J', 'V', 'S'] as const;
export const WEEKDAY_SHORT_EN = ['S', 'M', 'T', 'W', 'T', 'F', 'S'] as const;

export const MONTH_NAMES_ES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
] as const;

export const MONTH_NAMES_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export const DATE_STRIP_DEFAULTS = {
  DAYS_BEFORE: 10,
  DAYS_AFTER: 3,
  ITEM_WIDTH: 48,
} as const;

function toLocalDateIso(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function buildDateStripDays(
  referenceDate: Date = new Date(),
  daysBefore: number = DATE_STRIP_DEFAULTS.DAYS_BEFORE,
  daysAfter: number = DATE_STRIP_DEFAULTS.DAYS_AFTER,
  language: 'es' | 'en' = 'es',
  statusByDate: Record<string, DateStripStatus> = {},
): DateStripDayItem[] {
  const todayIso = toLocalDateIso(referenceDate);
  const labels = language === 'en' ? WEEKDAY_SHORT_EN : WEEKDAY_SHORT_ES;
  const items: DateStripDayItem[] = [];

  for (let offset = -daysBefore; offset <= daysAfter; offset++) {
    const d = new Date(referenceDate);
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + offset);
    const dateIso = toLocalDateIso(d);
    items.push({
      dateIso,
      dayNumber: d.getDate(),
      weekdayLabel: labels[d.getDay()],
      isToday: dateIso === todayIso,
      status: statusByDate[dateIso] ?? 'none',
    });
  }

  return items;
}

export function formatDateHeader(dateIso: string, language: 'es' | 'en' = 'es'): string {
  const [yStr, mStr, dStr] = dateIso.split('-');
  const monthIdx = (Number.parseInt(mStr ?? '1', 10) || 1) - 1;
  const day = Number.parseInt(dStr ?? '1', 10) || 1;
  if (!yStr || monthIdx < 0 || monthIdx > 11) return dateIso;
  if (language === 'en') {
    return `${MONTH_NAMES_EN[monthIdx]} ${day}`;
  }
  return `${day} de ${MONTH_NAMES_ES[monthIdx]}`;
}
