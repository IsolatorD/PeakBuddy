import React from 'react';
import { View } from 'react-native';

import { useAppTheme } from '@/theme/themeContext';

import { styles } from './Card.styles';
import type { CardProps } from './CardInterface';

export function Card({ children, style }: CardProps) {
  const { tokens } = useAppTheme();

  return (
    <View style={[styles.container, { backgroundColor: tokens.surface, borderColor: tokens.border }, style]}>
      {children}
    </View>
  );
}
