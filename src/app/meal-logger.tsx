import { useLocalSearchParams } from 'expo-router';
import React from 'react';

import { MealLoggerView } from '@/features/nutrition/components/MealLoggerView';

export default function MealLoggerScreen() {
  const { date } = useLocalSearchParams<{ date?: string }>();
  return <MealLoggerView date={date} />;
}
