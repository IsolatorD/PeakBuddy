export interface SentinelInitResult {
  enabled: boolean;
  release: string;
  environment: string;
}

export interface SentinelErrorContext {
  feature?: string;
  extra?: Record<string, unknown>;
}
