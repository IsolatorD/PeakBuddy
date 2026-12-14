import type { MuscleGroup } from '@/features/workouts/engine';

export interface SeedExercise {
  id: string;
  slug: string;
  nameEs: string;
  nameEn: string;
  primaryMuscle: MuscleGroup;
  secondaryMuscles: MuscleGroup[];
  equipment: string;
  exerciseType: 'weight_reps' | 'bodyweight_reps' | 'duration';
  instructionsEs: string;
  instructionsEn: string;
}

export const SEED_EXERCISES: SeedExercise[] = [
  {
    id: 'ex-bench-press',
    slug: 'barbell-bench-press',
    nameEs: 'Press de Banca (Barra)',
    nameEn: 'Barbell Bench Press',
    primaryMuscle: 'chest',
    secondaryMuscles: ['triceps', 'shoulders'],
    equipment: 'barbell',
    exerciseType: 'weight_reps',
    instructionsEs: 'Retrae escápulas, baja controlado al pecho medio y empuja firme manteniendo los pies apoyados.',
    instructionsEn: 'Retract shoulder blades, lower under control to mid-chest, and press firmly with planted feet.',
  },
  {
    id: 'ex-incline-db-press',
    slug: 'incline-dumbbell-press',
    nameEs: 'Press Inclinado Mancuernas',
    nameEn: 'Incline Dumbbell Press',
    primaryMuscle: 'chest',
    secondaryMuscles: ['shoulders', 'triceps'],
    equipment: 'dumbbells',
    exerciseType: 'weight_reps',
    instructionsEs: 'Banco a 30 grados. Baja los codos ligeramente hacia adentro y sube sin chocar las mancuernas.',
    instructionsEn: 'Set bench to 30 degrees. Lower elbows slightly tucked and press up without banging dumbbells.',
  },
  {
    id: 'ex-lateral-raise',
    slug: 'dumbbell-lateral-raise',
    nameEs: 'Elevaciones Laterales',
    nameEn: 'Dumbbell Lateral Raise',
    primaryMuscle: 'shoulders',
    secondaryMuscles: ['traps'],
    equipment: 'dumbbells',
    exerciseType: 'weight_reps',
    instructionsEs: 'Eleva en el plano escapular hasta la altura del hombro y baja en 2 segundos sin balanceo.',
    instructionsEn: 'Raise in the scapular plane to shoulder height and lower over 2 seconds without swinging.',
  },
  {
    id: 'ex-triceps-pushdown',
    slug: 'triceps-rope-pushdown',
    nameEs: 'Extensión de Tríceps en Polea',
    nameEn: 'Triceps Rope Pushdown',
    primaryMuscle: 'triceps',
    secondaryMuscles: [],
    equipment: 'cable',
    exerciseType: 'weight_reps',
    instructionsEs: 'Mantén los codos pegados al torso y extiende completamente separando la cuerda al final.',
    instructionsEn: 'Keep elbows pinned to your sides and fully extend while flaring the rope at the bottom.',
  },
  {
    id: 'ex-pull-ups',
    slug: 'pull-ups',
    nameEs: 'Dominadas Pronas',
    nameEn: 'Pull-Ups',
    primaryMuscle: 'lats',
    secondaryMuscles: ['upper_back', 'biceps'],
    equipment: 'bodyweight',
    exerciseType: 'bodyweight_reps',
    instructionsEs: 'Inicia deprimiendo escápulas y lleva el pecho hacia la barra; desciende con control.',
    instructionsEn: 'Initiate by depressing shoulder blades and pull chest toward the bar; lower under control.',
  },
  {
    id: 'ex-barbell-row',
    slug: 'barbell-row',
    nameEs: 'Remo con Barra',
    nameEn: 'Barbell Row',
    primaryMuscle: 'upper_back',
    secondaryMuscles: ['lats', 'biceps', 'lower_back'],
    equipment: 'barbell',
    exerciseType: 'weight_reps',
    instructionsEs: 'Torso inclinado 45°, abdomen firme y tira la barra hacia el ombligo juntando escápulas.',
    instructionsEn: 'Hinge torso 45°, brace core, and row the bar toward your navel squeezing shoulder blades.',
  },
  {
    id: 'ex-biceps-curl',
    slug: 'barbell-biceps-curl',
    nameEs: 'Curl de Bíceps con Barra',
    nameEn: 'Barbell Biceps Curl',
    primaryMuscle: 'biceps',
    secondaryMuscles: ['forearms'],
    equipment: 'barbell',
    exerciseType: 'weight_reps',
    instructionsEs: 'Codos estables junto al costado, sube controlando la contracción y baja despacio.',
    instructionsEn: 'Keep elbows steady at your sides, curl with controlled contraction, and lower slowly.',
  },
  {
    id: 'ex-back-squat',
    slug: 'barbell-back-squat',
    nameEs: 'Sentadilla Trasera (Barra)',
    nameEn: 'Barbell Back Squat',
    primaryMuscle: 'quads',
    secondaryMuscles: ['glutes', 'hamstrings', 'abs'],
    equipment: 'barbell',
    exerciseType: 'weight_reps',
    instructionsEs: 'Activa el core, baja flexionando cadera y rodillas hasta paralelo y empuja con todo el pie.',
    instructionsEn: 'Brace your core, squat to parallel flexing hips and knees, and drive through the whole foot.',
  },
  {
    id: 'ex-rdl',
    slug: 'romanian-deadlift',
    nameEs: 'Peso Muerto Rumano',
    nameEn: 'Romanian Deadlift',
    primaryMuscle: 'hamstrings',
    secondaryMuscles: ['glutes', 'lower_back'],
    equipment: 'barbell',
    exerciseType: 'weight_reps',
    instructionsEs: 'Empuja la cadera hacia atrás con rodillas semi-flexionadas manteniendo la barra pegada a las piernas.',
    instructionsEn: 'Hinge hips back with soft knees while keeping the bar close to your legs.',
  },
  {
    id: 'ex-plank',
    slug: 'front-plank',
    nameEs: 'Plancha Abdominal',
    nameEn: 'Front Plank',
    primaryMuscle: 'abs',
    secondaryMuscles: ['shoulders'],
    equipment: 'bodyweight',
    exerciseType: 'duration',
    instructionsEs: 'Alinea cabeza, espalda y cadera activando abdomen y glúteos sin hundir la zona lumbar.',
    instructionsEn: 'Align head, spine, and hips bracing abs and glutes without letting the lower back sag.',
  },
];

export const SEED_ROUTINES = [
  {
    id: 'rt-push-a',
    name: 'Push A — Pecho y Hombro',
    description: 'Hipertrofia tren superior (empuje)',
    discipline: 'gym',
    items: [
      { exerciseId: 'ex-bench-press', sets: 4, minR: 8, maxR: 10, rest: 120 },
      { exerciseId: 'ex-incline-db-press', sets: 3, minR: 10, maxR: 12, rest: 90 },
      { exerciseId: 'ex-lateral-raise', sets: 3, minR: 12, maxR: 15, rest: 60 },
      { exerciseId: 'ex-triceps-pushdown', sets: 3, minR: 10, maxR: 12, rest: 60 },
    ],
  },
  {
    id: 'rt-pull-a',
    name: 'Pull A — Espalda y Bíceps',
    description: 'Hipertrofia tren superior (tracción)',
    discipline: 'gym',
    items: [
      { exerciseId: 'ex-pull-ups', sets: 4, minR: 6, maxR: 10, rest: 120 },
      { exerciseId: 'ex-barbell-row', sets: 4, minR: 8, maxR: 10, rest: 90 },
      { exerciseId: 'ex-biceps-curl', sets: 3, minR: 10, maxR: 12, rest: 60 },
    ],
  },
  {
    id: 'rt-legs-a',
    name: 'Legs A — Pierna Completa',
    description: 'Fuerza e hipertrofia tren inferior',
    discipline: 'gym',
    items: [
      { exerciseId: 'ex-back-squat', sets: 4, minR: 6, maxR: 8, rest: 150 },
      { exerciseId: 'ex-rdl', sets: 3, minR: 8, maxR: 10, rest: 120 },
      { exerciseId: 'ex-plank', sets: 3, minR: 45, maxR: 60, rest: 60 },
    ],
  },
];
