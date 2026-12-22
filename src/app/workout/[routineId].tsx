import { useLocalSearchParams } from 'expo-router';
import React from 'react';

import { ActiveWorkoutView } from '@/features/workouts/components/ActiveWorkoutView';

export default function ActiveWorkoutScreen() {
  const { routineId } = useLocalSearchParams<{ routineId: string }>();
  return <ActiveWorkoutView routineId={routineId} />;
}
