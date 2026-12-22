import * as Haptics from 'expo-haptics';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, TextInput, View } from 'react-native';

import { FormBottomSheet } from '@/components/molecules/FormBottomSheet';
import { APP_LANG } from '@/constants/appConstants';
import { createCustomExercise } from '@/db/database';
import type { MuscleGroup } from '@/features/workouts/engine';
import { useAppStore } from '@/store/appStore';
import { useAppTheme } from '@/theme/themeContext';

import { CUSTOM_EQUIPMENT_CHOICES, CUSTOM_MUSCLE_CHOICES } from './CustomExerciseSheet.constants';
import { styles } from './CustomExerciseSheet.styles';
import type { CustomExerciseSheetProps } from './CustomExerciseSheetInterface';

export function CustomExerciseSheet({ visible, onClose }: CustomExerciseSheetProps) {
  const { tokens } = useAppTheme();
  const { i18n } = useTranslation();
  const bumpRefresh = useAppStore((s) => s.bumpRefresh);
  const isEs = i18n.language !== APP_LANG.EN;

  const [name, setName] = useState('');
  const [muscle, setMuscle] = useState<MuscleGroup>('chest');
  const [equipment, setEquipment] = useState<string>('machine');

  const canSave = name.trim().length > 0;

  const handleSave = () => {
    if (!canSave) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    createCustomExercise({
      nameEs: name.trim(),
      nameEn: name.trim(),
      primaryMuscle: muscle,
      equipment,
    });
    setName('');
    bumpRefresh();
    onClose();
  };

  return (
    <FormBottomSheet
      visible={visible}
      onClose={onClose}
      title={isEs ? 'Ejercicio personalizado' : 'Custom exercise'}
      subtitle={isEs ? 'Se añadirá a tu catálogo offline' : 'Added to your offline library'}
      footer={
        <Pressable
          onPress={handleSave}
          disabled={!canSave}
          style={[
            styles.saveBtn,
            { backgroundColor: canSave ? tokens.brandPrimary : tokens.elevated },
          ]}>
          <Text
            style={[
              styles.saveText,
              { color: canSave ? tokens.onBrandPrimary : tokens.muted },
            ]}>
            {isEs ? 'Guardar ejercicio' : 'Save exercise'}
          </Text>
        </Pressable>
      }>
      <View style={styles.fieldBlock}>
        <Text style={[styles.label, { color: tokens.muted }]}>
          {isEs ? 'Nombre' : 'Name'}
        </Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder={isEs ? 'Ej. Press en máquina convergente' : 'e.g. Converging Chest Press'}
          placeholderTextColor={tokens.muted}
          style={[
            styles.input,
            { backgroundColor: tokens.inputBg, borderColor: tokens.inputBorder, color: tokens.text },
          ]}
        />
      </View>

      <View style={styles.fieldBlock}>
        <Text style={[styles.label, { color: tokens.muted }]}>
          {isEs ? 'Músculo principal' : 'Primary muscle'}
        </Text>
        <View style={styles.chipsWrap}>
          {CUSTOM_MUSCLE_CHOICES.map((m) => {
            const active = muscle === m.id;
            return (
              <Pressable
                key={m.id}
                onPress={() => {
                  Haptics.selectionAsync();
                  setMuscle(m.id);
                }}
                style={[
                  styles.chip,
                  { backgroundColor: active ? tokens.brandPrimary : tokens.elevated },
                ]}>
                <Text
                  style={[
                    styles.chipText,
                    { color: active ? tokens.onBrandPrimary : tokens.muted },
                  ]}>
                  {isEs ? m.es : m.en}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.fieldBlock}>
        <Text style={[styles.label, { color: tokens.muted }]}>
          {isEs ? 'Equipo' : 'Equipment'}
        </Text>
        <View style={styles.chipsWrap}>
          {CUSTOM_EQUIPMENT_CHOICES.map((eq) => {
            const active = equipment === eq.id;
            return (
              <Pressable
                key={eq.id}
                onPress={() => {
                  Haptics.selectionAsync();
                  setEquipment(eq.id);
                }}
                style={[
                  styles.chip,
                  { backgroundColor: active ? tokens.softAccent : tokens.elevated },
                ]}>
                <Text
                  style={[
                    styles.chipText,
                    { color: active ? tokens.textAccent : tokens.muted },
                  ]}>
                  {isEs ? eq.es : eq.en}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </FormBottomSheet>
  );
}
