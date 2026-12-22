import * as Haptics from 'expo-haptics';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, TextInput, View } from 'react-native';

import { FormBottomSheet } from '@/components/molecules/FormBottomSheet';
import { APP_LANG } from '@/constants/appConstants';
import { setTodayStepsCount } from '@/db/database';
import { useAppStore } from '@/store/appStore';
import { useAppTheme } from '@/theme/themeContext';

import { STEPS_QUICK_DELTAS } from './StepsEditSheet.constants';
import { styles } from './StepsEditSheet.styles';
import type { StepsEditSheetProps } from './StepsEditSheetInterface';

export function StepsEditSheet({
  visible,
  currentSteps,
  targetSteps,
  onClose,
}: StepsEditSheetProps) {
  const { tokens } = useAppTheme();
  const { i18n } = useTranslation();
  const bumpRefresh = useAppStore((s) => s.bumpRefresh);
  const isEs = i18n.language !== APP_LANG.EN;

  const [stepsText, setStepsText] = useState(String(currentSteps));

  useEffect(() => {
    if (visible) {
      setStepsText(String(currentSteps));
    }
  }, [visible, currentSteps]);

  const parsed = Math.max(0, Number.parseInt(stepsText, 10) || 0);

  const handleSave = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setTodayStepsCount(parsed);
    bumpRefresh();
    onClose();
  };

  return (
    <FormBottomSheet
      visible={visible}
      onClose={onClose}
      title={isEs ? 'Pasos de hoy' : 'Today’s steps'}
      subtitle={
        isEs
          ? `Meta diaria: ${targetSteps.toLocaleString()} pasos`
          : `Daily goal: ${targetSteps.toLocaleString()} steps`
      }
      footer={
        <Pressable onPress={handleSave} style={[styles.saveBtn, { backgroundColor: tokens.brandPrimary }]}>
          <Text style={[styles.saveText, { color: tokens.onBrandPrimary }]}>
            {isEs ? 'Guardar pasos' : 'Save steps'}
          </Text>
        </Pressable>
      }>
      <View style={styles.fieldBlock}>
        <Text style={[styles.label, { color: tokens.muted }]}>
          {isEs ? 'Total de pasos' : 'Total steps'}
        </Text>
        <TextInput
          value={stepsText}
          onChangeText={setStepsText}
          keyboardType="number-pad"
          placeholder="0"
          placeholderTextColor={tokens.muted}
          style={[
            styles.input,
            { backgroundColor: tokens.inputBg, borderColor: tokens.inputBorder, color: tokens.text },
          ]}
        />
      </View>

      <View style={styles.quickRow}>
        {STEPS_QUICK_DELTAS.map((delta) => (
          <Pressable
            key={delta}
            onPress={() => {
              Haptics.selectionAsync();
              setStepsText(String(parsed + delta));
            }}
            style={[styles.quickBtn, { backgroundColor: tokens.softBrand }]}>
            <Text style={[styles.quickText, { color: tokens.textBrand }]}>
              +{delta.toLocaleString()}
            </Text>
          </Pressable>
        ))}
      </View>
    </FormBottomSheet>
  );
}
