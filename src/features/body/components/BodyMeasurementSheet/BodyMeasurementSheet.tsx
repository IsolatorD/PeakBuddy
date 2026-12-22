import * as Haptics from 'expo-haptics';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, TextInput, View } from 'react-native';

import { FormBottomSheet } from '@/components/molecules/FormBottomSheet';
import { APP_LANG } from '@/constants/appConstants';
import { getUserProfile, saveBodyMeasurement, updateUserProfile } from '@/db/database';
import { useAppStore } from '@/store/appStore';
import { useAppTheme } from '@/theme/themeContext';

import { BODY_MEASUREMENT_MIN_WEIGHT_KG } from './BodyMeasurementSheet.constants';
import { styles } from './BodyMeasurementSheet.styles';
import type { BodyMeasurementSheetProps } from './BodyMeasurementSheetInterface';

export function BodyMeasurementSheet({ visible, onClose }: BodyMeasurementSheetProps) {
  const { tokens } = useAppTheme();
  const { i18n } = useTranslation();
  const bumpRefresh = useAppStore((s) => s.bumpRefresh);
  const isEs = i18n.language !== APP_LANG.EN;

  const [weight, setWeight] = useState('');
  const [waist, setWaist] = useState('');
  const [chest, setChest] = useState('');
  const [arm, setArm] = useState('');

  useEffect(() => {
    if (!visible) return;
    const profile = getUserProfile();
    setWeight(String(profile.body_weight_kg));
    setWaist('');
    setChest('');
    setArm('');
  }, [visible]);

  const handleSave = () => {
    const w = Number.parseFloat(weight) || null;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    saveBodyMeasurement({
      weightKg: w,
      waistCm: Number.parseFloat(waist) || null,
      chestCm: Number.parseFloat(chest) || null,
      armCm: Number.parseFloat(arm) || null,
    });
    if (w && w > BODY_MEASUREMENT_MIN_WEIGHT_KG) {
      updateUserProfile({ body_weight_kg: w });
    }
    bumpRefresh();
    onClose();
  };

  const fields = [
    { label: isEs ? 'Peso (kg)' : 'Weight (kg)', val: weight, set: setWeight },
    { label: isEs ? 'Cintura (cm)' : 'Waist (cm)', val: waist, set: setWaist },
    { label: isEs ? 'Pecho (cm)' : 'Chest (cm)', val: chest, set: setChest },
    { label: isEs ? 'Brazo (cm)' : 'Arm (cm)', val: arm, set: setArm },
  ];

  return (
    <FormBottomSheet
      visible={visible}
      onClose={onClose}
      title={isEs ? 'Registrar medidas' : 'Log measurements'}
      subtitle={isEs ? 'Actualiza tu peso y perímetros' : 'Update your weight & measurements'}
      footer={
        <Pressable onPress={handleSave} style={[styles.saveBtn, { backgroundColor: tokens.brandPrimary }]}>
          <Text style={[styles.saveText, { color: tokens.onBrandPrimary }]}>
            {isEs ? 'Guardar registro' : 'Save measurement'}
          </Text>
        </Pressable>
      }>
      <View style={styles.inputsGrid}>
        {fields.map((field) => (
          <View key={field.label} style={styles.inputCell}>
            <Text style={[styles.inputLabel, { color: tokens.muted }]}>{field.label}</Text>
            <TextInput
              value={field.val}
              onChangeText={field.set}
              keyboardType="decimal-pad"
              placeholder="—"
              placeholderTextColor={tokens.muted}
              style={[
                styles.input,
                { backgroundColor: tokens.inputBg, borderColor: tokens.inputBorder, color: tokens.text },
              ]}
            />
          </View>
        ))}
      </View>
    </FormBottomSheet>
  );
}
