import { Pedometer } from 'expo-sensors';

import type { HealthPlatformName, HealthProvider, HealthSyncStatus } from './healthSyncInterface';

function detectTargetPlatform(): HealthPlatformName {
  if (process.env.EXPO_OS === 'ios') return 'apple_healthkit';
  if (process.env.EXPO_OS === 'android') return 'google_health_connect';
  return 'local_pedometer';
}

/**
 * Unified Health OS adapter.
 * Uses local Pedometer in Expo Go; ready to swap in @kingstinct/react-native-healthkit (iOS)
 * and react-native-health-connect (Android) when compiling a Development Build.
 */
export const healthSyncService: HealthProvider = {
  async getStatus(): Promise<HealthSyncStatus> {
    const available = await Pedometer.isAvailableAsync().catch(() => false);
    return {
      platform: detectTargetPlatform(),
      nativeModuleAvailable: false,
      connected: available,
    };
  },

  async requestPermissions(): Promise<boolean> {
    try {
      const res = await Pedometer.requestPermissionsAsync();
      return res.granted;
    } catch {
      return false;
    }
  },

  async readTodaySteps(): Promise<number> {
    try {
      const available = await Pedometer.isAvailableAsync();
      if (!available) return 0;
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      const res = await Pedometer.getStepCountAsync(start, new Date());
      return res.steps;
    } catch {
      return 0;
    }
  },
};
