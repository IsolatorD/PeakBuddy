export const CALENDAR_WEEKDAYS = {
  es: ['L', 'M', 'X', 'J', 'V', 'S', 'D'],
  en: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
} as const;

export const CALENDAR_MONTH_NAMES = {
  es: [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
  ],
  en: [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ],
} as const;

/**
 * Returns an array of day numbers (1..daysInMonth) prefixed with null
 * for Monday-first calendar alignment.
 */
export function buildMonthCells(year: number, monthIndex0: number): Array<number | null> {
  const firstDayJs = new Date(year, monthIndex0, 1).getDay(); // 0=Sun..6=Sat
  const leadingEmpty = (firstDayJs + 6) % 7; // Monday=0..Sunday=6
  const daysInMonth = new Date(year, monthIndex0 + 1, 0).getDate();

  const cells: Array<number | null> = Array.from({ length: leadingEmpty }, () => null);
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(d);
  }
  return cells;
}
