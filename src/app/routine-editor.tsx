import { useLocalSearchParams } from 'expo-router';
import React from 'react';

import { RoutineEditorView } from '@/features/workouts/components/RoutineEditorView';

export default function RoutineEditorScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return <RoutineEditorView routineId={id} />;
}
