export type Discipline =
  | 'gym'
  | 'calisthenics'
  | 'crossfit'
  | 'swimming'
  | 'walking'
  | 'running'
  | 'cycling'
  | 'yoga'
  | 'stretching'
  | 'breathing';

export type IntensityLevel = 'low' | 'moderate' | 'high';

export type MuscleGroup =
  | 'chest'
  | 'upper_back'
  | 'lats'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'abs'
  | 'quads'
  | 'hamstrings'
  | 'glutes'
  | 'calves'
  | 'traps'
  | 'lower_back';

export type SetType = 'W' | 'N' | 'D' | 'F';

export interface CompletedSetInput {
  exerciseId: string;
  setType: SetType;
  weightKg: number;
  reps: number;
  isCompleted: boolean;
}

export interface ExerciseMuscleMeta {
  primaryMuscle: MuscleGroup;
  secondaryMuscles: MuscleGroup[];
}

export interface OverloadSuggestion {
  action: 'increase_weight' | 'add_reps' | 'baseline';
  suggestedWeightKg: number;
  targetRepMin: number;
  targetRepMax: number;
}

export type MuscleVolumeStatus = 'none' | 'low' | 'optimal' | 'high';

export interface MuscleVolumeSummary {
  effectiveSets: number;
  status: MuscleVolumeStatus;
}

export type FastingPhaseKey = 'digestion' | 'glycogen' | 'fat_burn' | 'autophagy';

const BASE_MET: Record<Discipline, number> = {
  gym: 4.5,
  calisthenics: 5.0,
  crossfit: 8.0,
  swimming: 7.0,
  walking: 3.5,
  running: 8.5,
  cycling: 6.8,
  yoga: 2.5,
  stretching: 2.3,
  breathing: 1.3,
};

const INTENSITY_MULTIPLIER: Record<IntensityLevel, number> = {
  low: 0.8,
  moderate: 1.0,
  high: 1.2,
};

/**
 * Epley formula for estimated 1RM.
 * Only meaningful for working sets between 1 and 12 reps.
 */
export function calculateEstimated1RM(weightKg: number, reps: number): number {
  if (weightKg <= 0 || reps <= 0) return 0;
  if (reps === 1) return Math.round(weightKg * 10) / 10;
  const clampedReps = Math.min(reps, 12);
  const raw = weightKg * (1 + clampedReps / 30);
  return Math.round(raw * 10) / 10;
}

/**
 * Double progression deterministic engine:
 * - If all completed working sets hit >= targetRepMax at the top working weight,
 *   suggest increasing weight by `incrementKg` and resetting to targetRepMin.
 * - Otherwise suggest keeping weight and pushing +1 rep.
 */
export function suggestProgressiveOverload(
  previousSets: Array<{ setType: SetType; weightKg: number; reps: number; isCompleted: boolean }>,
  targetRepMin: number,
  targetRepMax: number,
  incrementKg = 2.5
): OverloadSuggestion {
  const workingSets = previousSets.filter((s) => s.isCompleted && s.setType !== 'W' && s.reps > 0);
  if (workingSets.length === 0) {
    return {
      action: 'baseline',
      suggestedWeightKg: 0,
      targetRepMin,
      targetRepMax,
    };
  }

  const maxWeight = Math.max(...workingSets.map((s) => s.weightKg));
  const topWeightSets = workingSets.filter((s) => s.weightKg === maxWeight);
  const allHitCeiling = topWeightSets.every((s) => s.reps >= targetRepMax);

  if (allHitCeiling) {
    return {
      action: 'increase_weight',
      suggestedWeightKg: Math.round((maxWeight + incrementKg) * 10) / 10,
      targetRepMin,
      targetRepMax,
    };
  }

  return {
    action: 'add_reps',
    suggestedWeightKg: maxWeight,
    targetRepMin,
    targetRepMax,
  };
}

/**
 * Weekly effective sets per muscle group:
 * - Warmup sets (W) count as 0.
 * - Primary muscle gets +1.0 effective set.
 * - Secondary muscles get +0.5 effective set each.
 */
export function calculateMuscleVolume(
  sets: CompletedSetInput[],
  exerciseMetaMap: Record<string, ExerciseMuscleMeta>
): Record<MuscleGroup, MuscleVolumeSummary> {
  const totals: Record<MuscleGroup, number> = {
    chest: 0,
    upper_back: 0,
    lats: 0,
    shoulders: 0,
    biceps: 0,
    triceps: 0,
    forearms: 0,
    abs: 0,
    quads: 0,
    hamstrings: 0,
    glutes: 0,
    calves: 0,
    traps: 0,
    lower_back: 0,
  };

  for (const s of sets) {
    if (!s.isCompleted || s.setType === 'W') continue;
    const meta = exerciseMetaMap[s.exerciseId];
    if (!meta) continue;
    totals[meta.primaryMuscle] += 1.0;
    for (const sec of meta.secondaryMuscles) {
      totals[sec] += 0.5;
    }
  }

  const result = {} as Record<MuscleGroup, MuscleVolumeSummary>;
  (Object.keys(totals) as MuscleGroup[]).forEach((muscle) => {
    const rounded = Math.round(totals[muscle] * 10) / 10;
    let status: MuscleVolumeStatus = 'none';
    if (rounded > 0 && rounded <= 5) status = 'low';
    else if (rounded > 5 && rounded <= 18) status = 'optimal';
    else if (rounded > 18) status = 'high';
    result[muscle] = { effectiveSets: rounded, status };
  });

  return result;
}

/**
 * Deterministic MET calorie burn estimate:
 * kcal = MET * intensityMultiplier * weightKg * (durationMinutes / 60)
 */
export function calculateMetCalories(
  discipline: Discipline,
  durationMinutes: number,
  bodyWeightKg: number,
  intensity: IntensityLevel = 'moderate'
): number {
  if (durationMinutes <= 0 || bodyWeightKg <= 0) return 0;
  const met = BASE_MET[discipline] * INTENSITY_MULTIPLIER[intensity];
  return Math.round(met * bodyWeightKg * (durationMinutes / 60));
}

export function getFastingPhase(elapsedHours: number): FastingPhaseKey {
  if (elapsedHours < 4) return 'digestion';
  if (elapsedHours < 12) return 'glycogen';
  if (elapsedHours < 16) return 'fat_burn';
  return 'autophagy';
}

export function calculateSuggestedNutrition(params: {
  weightKg: number;
  heightCm: number;
  age: number;
  sex: 'male' | 'female';
  weeklyDays: number;
  goal: 'hypertrophy' | 'strength' | 'fatloss' | 'active';
}): { calories: number; proteinG: number; carbsG: number; fatG: number; waterMl: number } {
  const { weightKg, heightCm, age, sex, weeklyDays, goal } = params;
  const bmr =
    sex === 'male'
      ? 10 * weightKg + 6.25 * heightCm - 5 * age + 5
      : 10 * weightKg + 6.25 * heightCm - 5 * age - 161;

  const activityFactor = weeklyDays <= 2 ? 1.375 : weeklyDays <= 4 ? 1.55 : 1.725;
  let tdee = bmr * activityFactor;
  if (goal === 'hypertrophy') tdee += 250;
  else if (goal === 'fatloss') tdee -= 350;
  else if (goal === 'strength') tdee += 150;

  const calories = Math.max(1400, Math.round(tdee / 10) * 10);
  const proteinG = Math.round(weightKg * 1.9);
  const fatG = Math.round((calories * 0.25) / 9);
  const carbsG = Math.max(80, Math.round((calories - proteinG * 4 - fatG * 9) / 4));
  const waterMl = Math.max(2000, Math.round((weightKg * 35) / 250) * 250);

  return { calories, proteinG, carbsG, fatG, waterMl };
}
