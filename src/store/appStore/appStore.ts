import { create } from 'zustand';

import type { AppStoreState } from './appStoreInterface';

export const useAppStore = create<AppStoreState>((set) => ({
  dbReady: false,
  refreshTick: 0,
  setDbReady: (dbReady) => set({ dbReady }),
  bumpRefresh: () => set((s) => ({ refreshTick: s.refreshTick + 1 })),
}));
