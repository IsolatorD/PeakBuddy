import { router, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { View } from 'react-native';

import { DisciplineLoggerSheet } from '@/features/workouts/components/DisciplineLoggerSheet';
import type { Discipline } from '@/features/workouts/engine';
import { useAppTheme } from '@/theme/themeContext';

export default function DisciplineLoggerScreen() {
  const { initial } = useLocalSearchParams<{ initial?: Discipline }>();
  const { tokens } = useAppTheme();

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <DisciplineLoggerSheet
        visible
        initialDiscipline={initial ?? 'crossfit'}
        onClose={() => router.back()}
      />
    </View>
  );
}
