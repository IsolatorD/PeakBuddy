import type { LiveActivityHandle, LiveActivityPayload } from './liveActivityServiceInterface';

let activeHandle: LiveActivityHandle | null = null;

/**
 * Bridge for iOS Live Activities (ActivityKit) & Android persistent ongoing notifications.
 * Safe no-op in Expo Go; ready to bind native SwiftUI Widget Extension in EAS Development Builds.
 */
export const liveActivityService = {
  isSupported(): boolean {
    return process.env.EXPO_OS === 'ios' || process.env.EXPO_OS === 'android';
  },

  async start(payload: LiveActivityPayload): Promise<LiveActivityHandle> {
    activeHandle = { id: `${payload.kind}-${Date.now()}`, kind: payload.kind };
    return activeHandle;
  },

  async update(_payload: Partial<LiveActivityPayload>): Promise<void> {
    if (!activeHandle) return;
  },

  async end(): Promise<void> {
    activeHandle = null;
  },

  getActive(): LiveActivityHandle | null {
    return activeHandle;
  },
};
