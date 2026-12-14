import { Minus, Plus } from 'lucide-react-native';
import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { useAppTheme } from '@/theme/themeContext';

import { STEPPER_ROW_DEFAULTS } from './StepperRow.constants';
import { styles } from './StepperRow.styles';
import type { StepperRowProps } from './StepperRowInterface';

export function StepperRow({ label, valueLabel, onDecrement, onIncrement }: StepperRowProps) {
  const { tokens } = useAppTheme();

  return (
    <View style={styles.row}>
      <Text style={[styles.label, { color: tokens.text }]}>{label}</Text>
      <View style={styles.controls}>
        <Pressable
          onPress={onDecrement}
          accessibilityLabel={`Disminuir ${label}`}
          style={[styles.button, { backgroundColor: tokens.elevated }]}>
          <Minus size={STEPPER_ROW_DEFAULTS.iconSize} color={tokens.text} />
        </Pressable>
        <Text style={[styles.value, { color: tokens.text }]}>{valueLabel}</Text>
        <Pressable
          onPress={onIncrement}
          accessibilityLabel={`Aumentar ${label}`}
          style={[styles.button, { backgroundColor: tokens.elevated }]}>
          <Plus size={STEPPER_ROW_DEFAULTS.iconSize} color={tokens.text} />
        </Pressable>
      </View>
    </View>
  );
}
