import React from 'react';
import { View } from 'react-native';

import { useAppTheme } from '@/theme/themeContext';

import { clampPercent, PROGRESS_BAR_DEFAULTS } from './ProgressBar.constants';
import { styles } from './ProgressBar.styles';
import type { ProgressBarProps } from './ProgressBarInterface';

export function ProgressBar({ percent, color, height = PROGRESS_BAR_DEFAULTS.height }: ProgressBarProps) {
  const { tokens } = useAppTheme();
  const clamped = clampPercent(percent);

  return (
    <View style={[styles.track, { height, backgroundColor: tokens.elevated }]}>
      <View style={[styles.fill, { width: `${clamped}%`, backgroundColor: color ?? tokens.brandPrimary }]} />
    </View>
  );
}
