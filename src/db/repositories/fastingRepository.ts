import { and, desc, eq, isNull } from 'drizzle-orm';

import { db, newId, nowIso } from '../client';
import { fastingSessions } from '../schema';

export interface FastingSessionRow {
  id: string;
  protocol: string;
  target_hours: number;
  started_at: string;
  ended_at: string | null;
  status: 'active' | 'completed';
}

export function getActiveFasting(): FastingSessionRow | null {
  const [row] = db
    .select()
    .from(fastingSessions)
    .where(and(eq(fastingSessions.status, 'active'), isNull(fastingSessions.deletedAt)))
    .orderBy(desc(fastingSessions.startedAt))
    .limit(1)
    .all();

  if (!row) return null;
  return {
    id: row.id,
    protocol: row.protocol,
    target_hours: row.targetHours,
    started_at: row.startedAt,
    ended_at: row.endedAt,
    status: row.status,
  };
}

export function startFasting(protocol: string, targetHours: number): FastingSessionRow {
  const ts = nowIso();
  const id = newId();
  db.update(fastingSessions)
    .set({ status: 'completed', endedAt: ts, updatedAt: ts })
    .where(eq(fastingSessions.status, 'active'))
    .run();

  db.insert(fastingSessions)
    .values({
      id,
      protocol,
      targetHours,
      startedAt: ts,
      status: 'active',
      createdAt: ts,
      updatedAt: ts,
    })
    .run();

  return { id, protocol, target_hours: targetHours, started_at: ts, ended_at: null, status: 'active' };
}

export function endActiveFasting(): void {
  const ts = nowIso();
  db.update(fastingSessions)
    .set({ status: 'completed', endedAt: ts, updatedAt: ts })
    .where(eq(fastingSessions.status, 'active'))
    .run();
}
