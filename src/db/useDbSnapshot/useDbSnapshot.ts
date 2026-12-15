import { useState } from 'react';

import { useAppStore } from '@/store/appStore';

import type { DbSnapshotQuery } from './useDbSnapshotInterface';

export function useDbSnapshot<T>(query: DbSnapshotQuery<T>): T {
  const refreshTick = useAppStore((s) => s.refreshTick);
  const [snapshot, setSnapshot] = useState<T>(() => query());
  const [loadedTick, setLoadedTick] = useState(refreshTick);

  if (loadedTick !== refreshTick) {
    setLoadedTick(refreshTick);
    setSnapshot(query());
  }

  return snapshot;
}
