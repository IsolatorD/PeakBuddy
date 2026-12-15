export type HealthPlatformName = 'apple_healthkit' | 'google_health_connect' | 'local_pedometer';

export interface HealthSyncStatus {
  platform: HealthPlatformName;
  nativeModuleAvailable: boolean;
  connected: boolean;
}

export interface HealthProvider {
  getStatus: () => Promise<HealthSyncStatus>;
  requestPermissions: () => Promise<boolean>;
  readTodaySteps: () => Promise<number>;
}
