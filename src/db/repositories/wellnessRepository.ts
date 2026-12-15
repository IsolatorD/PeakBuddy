import { desc, eq, isNull } from 'drizzle-orm';

import { db, newId, nowIso, todayIso } from '../client';
import { bodyMeasurements, dailyCheckins, progressPhotos } from '../schema';

export interface DailyCheckinRow {
  id: string;
  date_iso: string;
  energy_level: number;
  sleep_quality: number;
  mood_level: number;
  sleep_hours: number;
  notes: string;
}

export interface BodyMeasurementRow {
  id: string;
  date_iso: string;
  weight_kg: number | null;
  waist_cm: number | null;
  chest_cm: number | null;
  arm_cm: number | null;
  thigh_cm: number | null;
  notes: string;
}

export interface ProgressPhotoRow {
  id: string;
  date_iso: string;
  uri: string;
  pose: 'front' | 'side' | 'back';
  weight_kg: number | null;
  notes: string;
}

export function getTodayCheckin(): DailyCheckinRow | null {
  const [row] = db.select().from(dailyCheckins).where(eq(dailyCheckins.dateIso, todayIso())).limit(1).all();
  if (!row) return null;
  return {
    id: row.id,
    date_iso: row.dateIso,
    energy_level: row.energyLevel,
    sleep_quality: row.sleepQuality,
    mood_level: row.moodLevel,
    sleep_hours: row.sleepHours,
    notes: row.notes,
  };
}

export function saveTodayCheckin(params: {
  energyLevel: number;
  sleepQuality: number;
  moodLevel: number;
  sleepHours: number;
  notes?: string;
}): void {
  const date = todayIso();
  const ts = nowIso();
  const [existing] = db.select().from(dailyCheckins).where(eq(dailyCheckins.dateIso, date)).limit(1).all();

  if (existing) {
    db.update(dailyCheckins)
      .set({
        energyLevel: params.energyLevel,
        sleepQuality: params.sleepQuality,
        moodLevel: params.moodLevel,
        sleepHours: params.sleepHours,
        notes: params.notes ?? '',
        updatedAt: ts,
      })
      .where(eq(dailyCheckins.id, existing.id))
      .run();
    return;
  }

  db.insert(dailyCheckins)
    .values({
      id: newId(),
      dateIso: date,
      energyLevel: params.energyLevel,
      sleepQuality: params.sleepQuality,
      moodLevel: params.moodLevel,
      sleepHours: params.sleepHours,
      notes: params.notes ?? '',
      createdAt: ts,
      updatedAt: ts,
    })
    .run();
}

export function listBodyMeasurements(limit = 10): BodyMeasurementRow[] {
  return db
    .select()
    .from(bodyMeasurements)
    .where(isNull(bodyMeasurements.deletedAt))
    .orderBy(desc(bodyMeasurements.dateIso), desc(bodyMeasurements.createdAt))
    .limit(limit)
    .all()
    .map((m) => ({
      id: m.id,
      date_iso: m.dateIso,
      weight_kg: m.weightKg,
      waist_cm: m.waistCm,
      chest_cm: m.chestCm,
      arm_cm: m.armCm,
      thigh_cm: m.thighCm,
      notes: m.notes,
    }));
}

export function saveBodyMeasurement(params: {
  weightKg?: number | null;
  waistCm?: number | null;
  chestCm?: number | null;
  armCm?: number | null;
  thighCm?: number | null;
  notes?: string;
}): string {
  const id = newId();
  const ts = nowIso();
  db.insert(bodyMeasurements)
    .values({
      id,
      dateIso: todayIso(),
      weightKg: params.weightKg ?? null,
      waistCm: params.waistCm ?? null,
      chestCm: params.chestCm ?? null,
      armCm: params.armCm ?? null,
      thighCm: params.thighCm ?? null,
      notes: params.notes ?? '',
      createdAt: ts,
      updatedAt: ts,
    })
    .run();
  return id;
}

export function listProgressPhotos(limit = 20): ProgressPhotoRow[] {
  return db
    .select()
    .from(progressPhotos)
    .where(isNull(progressPhotos.deletedAt))
    .orderBy(desc(progressPhotos.dateIso), desc(progressPhotos.createdAt))
    .limit(limit)
    .all()
    .map((p) => ({
      id: p.id,
      date_iso: p.dateIso,
      uri: p.uri,
      pose: p.pose,
      weight_kg: p.weightKg,
      notes: p.notes,
    }));
}

export function saveProgressPhoto(params: {
  uri: string;
  pose?: 'front' | 'side' | 'back';
  weightKg?: number | null;
  notes?: string;
}): string {
  const id = newId();
  const ts = nowIso();
  db.insert(progressPhotos)
    .values({
      id,
      dateIso: todayIso(),
      uri: params.uri,
      pose: params.pose ?? 'front',
      weightKg: params.weightKg ?? null,
      notes: params.notes ?? '',
      createdAt: ts,
      updatedAt: ts,
    })
    .run();
  return id;
}
