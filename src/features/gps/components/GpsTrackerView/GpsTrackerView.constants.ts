import type { GpsActivityOption } from './GpsTrackerViewInterface';

export const GPS_ACTIVITY_OPTIONS: readonly GpsActivityOption[] = [
  { id: 'walking', es: 'Caminata', en: 'Walk' },
  { id: 'running', es: 'Correr', en: 'Run' },
  { id: 'cycling', es: 'Ciclismo', en: 'Cycle' },
] as const;

export const GPS_PERMISSION_STATE = {
  DENIED: 'denied',
} as const;
