import type { VolumeStatusColorMap, VolumeStatusType } from './ProgressDashboardInterface';

const STATUS_I18N_MAP: Record<VolumeStatusType, string> = {
  none: 'progress.statusNone',
  low: 'progress.statusLow',
  optimal: 'progress.statusOptimal',
  high: 'progress.statusHigh',
};

export function getVolumeStatusI18nKey(status: VolumeStatusType): string {
  return STATUS_I18N_MAP[status];
}

export function getVolumeStatusColor(status: VolumeStatusType, colors: VolumeStatusColorMap): string {
  return colors[status];
}

export function formatSessionMinutes(durationSeconds: number): number {
  return Math.max(1, Math.round(durationSeconds / 60));
}
