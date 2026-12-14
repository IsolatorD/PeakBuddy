import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { useAppTheme } from '@/theme/themeContext';

import { SCREEN_HEADER_DEFAULTS } from './ScreenHeader.constants';
import { styles } from './ScreenHeader.styles';
import type { ScreenHeaderProps } from './ScreenHeaderInterface';

export function ScreenHeader({ title, onBack, rightSlot }: ScreenHeaderProps) {
  const { tokens } = useAppTheme();

  return (
    <View style={[styles.container, { borderBottomColor: tokens.border, backgroundColor: tokens.surface }]}>
      <View style={styles.leftRow}>
        <Pressable
          onPress={onBack ?? (() => router.back())}
          accessibilityLabel="Volver"
          style={[styles.backButton, { backgroundColor: tokens.elevated }]}>
          <ChevronLeft size={SCREEN_HEADER_DEFAULTS.backIconSize} color={tokens.text} />
        </Pressable>
        <Text numberOfLines={1} style={[styles.title, { color: tokens.text }]}>
          {title}
        </Text>
      </View>
      {rightSlot ?? null}
    </View>
  );
}
