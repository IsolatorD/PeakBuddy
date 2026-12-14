import * as Notifications from 'expo-notifications';

import type { ScheduleAlertParams } from './localNotificationsInterface';

let restNotificationId: string | null = null;
let fastingNotificationId: string | null = null;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function ensureNotificationPermission(): Promise<boolean> {
  try {
    const current = await Notifications.getPermissionsAsync();
    if (current.granted) return true;
    const req = await Notifications.requestPermissionsAsync();
    return req.granted;
  } catch {
    return false;
  }
}

export async function cancelRestTimerNotification(): Promise<void> {
  if (!restNotificationId) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(restNotificationId);
  } catch {
    // Ignore cancellation errors if already delivered
  } finally {
    restNotificationId = null;
  }
}

export async function scheduleRestTimerNotification(params: ScheduleAlertParams): Promise<void> {
  if (params.secondsFromNow <= 0) return;
  await cancelRestTimerNotification();
  const granted = await ensureNotificationPermission();
  if (!granted) return;

  try {
    restNotificationId = await Notifications.scheduleNotificationAsync({
      content: { title: params.title, body: params.body, sound: true },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: Math.max(1, Math.round(params.secondsFromNow)),
      },
    });
  } catch {
    restNotificationId = null;
  }
}

export async function cancelFastingNotification(): Promise<void> {
  if (!fastingNotificationId) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(fastingNotificationId);
  } catch {
    // Ignore cancellation errors
  } finally {
    fastingNotificationId = null;
  }
}

export async function scheduleFastingCompleteNotification(params: ScheduleAlertParams): Promise<void> {
  if (params.secondsFromNow <= 0) return;
  await cancelFastingNotification();
  const granted = await ensureNotificationPermission();
  if (!granted) return;

  try {
    fastingNotificationId = await Notifications.scheduleNotificationAsync({
      content: { title: params.title, body: params.body, sound: true },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: Math.max(1, Math.round(params.secondsFromNow)),
      },
    });
  } catch {
    fastingNotificationId = null;
  }
}
