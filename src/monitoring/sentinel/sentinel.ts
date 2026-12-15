import * as Sentinel from '@argus-isolator/react-native';
import Constants from 'expo-constants';

import type { SentinelErrorContext, SentinelInitResult } from './sentinelInterface';

let initialized = false;

export function getSentinelRelease(): string {
  const version = Constants.expoConfig?.version ?? '1.0.0';
  return `peakbuddy@${version}`;
}

export function initSentinel(): SentinelInitResult {
  const release = getSentinelRelease();
  const environment = __DEV__ ? 'development' : 'production';
  const dsn = process.env.EXPO_PUBLIC_SENTINEL_DSN?.trim() ?? '';

  if (initialized) {
    return { enabled: Boolean(Sentinel.getClient()?.enabled), release, environment };
  }

  initialized = true;

  if (!dsn) {
    return { enabled: false, release, environment };
  }

  const client = Sentinel.init({
    dsn,
    release,
    environment,
    tracesSampleRate: __DEV__ ? 1.0 : 0.25,
    tracing: true,
    breadcrumbs: true,
    tags: {
      app: 'peakbuddy',
    },
  });

  return { enabled: client.enabled, release, environment };
}

export function trackBreadcrumb(
  category: string,
  message: string,
  data?: Record<string, unknown>,
): void {
  Sentinel.addBreadcrumb({
    category,
    message,
    level: 'info',
    data,
  });
}

export function captureAppError(error: unknown, context?: SentinelErrorContext): string | undefined {
  return Sentinel.captureException(error, {
    tags: context?.feature ? { feature: context.feature } : undefined,
    extra: context?.extra,
  });
}

export async function sendSentinelTestEvent(): Promise<string | undefined> {
  const eventId = Sentinel.captureMessage('PeakBuddy Sentinel integration check', {
    level: 'info',
    tags: { source: 'settings_test' },
  });
  await Sentinel.getClient()?.flush(3000);
  return eventId;
}

export { ErrorBoundary, instrumentNavigation } from '@argus-isolator/react-native';
