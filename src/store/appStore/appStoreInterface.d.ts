export interface AppStoreState {
  dbReady: boolean;
  refreshTick: number;
  setDbReady: (ready: boolean) => void;
  bumpRefresh: () => void;
}
