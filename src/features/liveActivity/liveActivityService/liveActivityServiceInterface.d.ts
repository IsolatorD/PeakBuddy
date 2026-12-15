export type LiveActivityKind = 'gps_workout' | 'rest_timer' | 'fasting';

export interface LiveActivityPayload {
  kind: LiveActivityKind;
  title: string;
  subtitle: string;
  progressPct?: number;
}

export interface LiveActivityHandle {
  id: string;
  kind: LiveActivityKind;
}
