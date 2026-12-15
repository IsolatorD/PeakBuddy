import { router } from 'expo-router';
import React from 'react';
import { View } from 'react-native';

import { CheckInSheet } from '@/features/today/components/CheckInSheet';
import { useAppTheme } from '@/theme/themeContext';

export default function CheckInScreen() {
  const { tokens } = useAppTheme();
  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <CheckInSheet visible onClose={() => router.back()} />
    </View>
  );
}
