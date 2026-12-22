import * as Haptics from 'expo-haptics';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, TextInput, View } from 'react-native';

import { FormBottomSheet } from '@/components/molecules/FormBottomSheet';
import { APP_LANG } from '@/constants/appConstants';
import { createFoodItem } from '@/db/database';
import { useAppStore } from '@/store/appStore';
import { useAppTheme } from '@/theme/themeContext';

import { FOOD_MACRO_ESTIMATE } from './FrequentFoodSheet.constants';
import { styles } from './FrequentFoodSheet.styles';
import type { FrequentFoodSheetProps } from './FrequentFoodSheetInterface';

export function FrequentFoodSheet({ visible, onClose }: FrequentFoodSheetProps) {
  const { tokens } = useAppTheme();
  const { i18n } = useTranslation();
  const bumpRefresh = useAppStore((s) => s.bumpRefresh);
  const isEs = i18n.language !== APP_LANG.EN;

  const [foodName, setFoodName] = useState('');
  const [kcal, setKcal] = useState('');
  const [protein, setProtein] = useState('');

  const cals = Number.parseInt(kcal, 10) || 0;
  const prot = Number.parseFloat(protein) || 0;
  const remaining = Math.max(0, cals - prot * FOOD_MACRO_ESTIMATE.PROTEIN_KCAL_PER_G);
  const estCarbs = Math.round(remaining / FOOD_MACRO_ESTIMATE.CARBS_DIVISOR);
  const estFat = Math.round(remaining / FOOD_MACRO_ESTIMATE.FAT_DIVISOR);
  const canSave = foodName.trim().length > 0 && cals > 0;

  const handleSave = () => {
    if (!canSave) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    createFoodItem({
      name: foodName.trim(),
      calories: cals,
      proteinG: prot,
      carbsG: estCarbs,
      fatG: estFat,
    });
    setFoodName('');
    setKcal('');
    setProtein('');
    bumpRefresh();
    onClose();
  };

  return (
    <FormBottomSheet
      visible={visible}
      onClose={onClose}
      title={isEs ? 'Nuevo alimento frecuente' : 'New frequent food'}
      subtitle={isEs ? 'Guárdalo para registrarlo en 1 toque' : 'Save it for 1-tap meal logging'}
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
            {isEs ? 'Guardar en frecuentes' : 'Save to frequents'}
          </Text>
        </Pressable>
      }>
      <View style={styles.fieldBlock}>
        <Text style={[styles.label, { color: tokens.muted }]}>
          {isEs ? 'Nombre del alimento' : 'Food name'}
        </Text>
        <TextInput
          value={foodName}
          onChangeText={setFoodName}
          placeholder={isEs ? 'Ej. Yogur griego + nueces' : 'e.g. Greek yogurt + nuts'}
          placeholderTextColor={tokens.muted}
          style={[
            styles.input,
            { backgroundColor: tokens.inputBg, borderColor: tokens.inputBorder, color: tokens.text },
          ]}
        />
      </View>

      <View style={styles.row}>
        <View style={[styles.fieldBlock, styles.flex1]}>
          <Text style={[styles.label, { color: tokens.muted }]}>
            {isEs ? 'Calorías (kcal)' : 'Calories (kcal)'}
          </Text>
          <TextInput
            value={kcal}
            onChangeText={setKcal}
            keyboardType="number-pad"
            placeholder="320"
            placeholderTextColor={tokens.muted}
            style={[
              styles.input,
              { backgroundColor: tokens.inputBg, borderColor: tokens.inputBorder, color: tokens.text },
            ]}
          />
        </View>

        <View style={[styles.fieldBlock, styles.flex1]}>
          <Text style={[styles.label, { color: tokens.muted }]}>
            {isEs ? 'Proteína (g)' : 'Protein (g)'}
          </Text>
          <TextInput
            value={protein}
            onChangeText={setProtein}
            keyboardType="decimal-pad"
            placeholder="24"
            placeholderTextColor={tokens.muted}
            style={[
              styles.input,
              { backgroundColor: tokens.inputBg, borderColor: tokens.inputBorder, color: tokens.text },
            ]}
          />
        </View>
      </View>

      {cals > 0 ? (
        <View style={[styles.previewBox, { backgroundColor: tokens.elevated }]}>
          <Text style={[styles.previewLabel, { color: tokens.muted }]}>
            {isEs ? 'Macros estimados' : 'Estimated macros'}
          </Text>
          <Text style={[styles.previewValues, { color: tokens.textBrand }]}>
            P {Math.round(prot)}g · C {estCarbs}g · G {estFat}g
          </Text>
        </View>
      ) : null}
    </FormBottomSheet>
  );
}
