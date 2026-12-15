export {
  captureAppError,
  ErrorBoundary,
  getSentinelRelease,
  initSentinel,
  instrumentNavigation,
  sendSentinelTestEvent,
  trackBreadcrumb,
} from './sentinel';
export type { SentinelErrorContext, SentinelInitResult } from './sentinelInterface';
