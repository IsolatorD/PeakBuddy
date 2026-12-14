import { drizzle } from 'drizzle-orm/expo-sqlite';
import * as Crypto from 'expo-crypto';
import * as SQLite from 'expo-sqlite';

import * as schema from './schema';

export const expoDb = SQLite.openDatabaseSync('peakbuddy.db');
export const db = drizzle(expoDb, { schema });

export function newId(): string {
  return Crypto.randomUUID();
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}
