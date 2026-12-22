import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { ChevronLeft, Plus, Trash2 } from 'lucide-react-native';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Card } from '@/components/atoms/Card';
import { APP_LANG } from '@/constants/appConstants';
import {
  deleteNutritionLog,
  type FoodItemRow,
  getNutritionLogsForDate,
  listFoodItems,
  logQuickNutrition,
  todayIso,
} from '@/db/database';
import { useDbSnapshot } from '@/db/useDbSnapshot';
import { FrequentFoodSheet } from '@/features/nutrition/components/FrequentFoodSheet';
import { useAppStore } from '@/store/appStore';
import { useAppTheme } from '@/theme/themeContext';
import { SPACING } from '@/theme/tokens';

import { MEAL_TYPE_ID, MEAL_TYPE_OPTIONS } from './MealLoggerView.constants';
import { filterLogsByMealType } from './MealLoggerView.helpers';
import { styles } from './MealLoggerView.styles';
import type { MealLoggerViewProps, MealTypeId } from './MealLoggerViewInterface';

export function MealLoggerView({ date }: MealLoggerViewProps) {
  const targetDateIso = date ?? todayIso();
  const { tokens } = useAppTheme();
  const { i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const bumpRefresh = useAppStore((s) => s.bumpRefresh);
  const isEs = i18n.language !== APP_LANG.EN;

  const [mealType, setMealType] = useState<MealTypeId>(MEAL_TYPE_ID.BREAKFAST);
  const [creating, setCreating] = useState(false);

  const { foods, logs } = useDbSnapshot(() => ({
    foods: listFoodItems(),
    logs: getNutritionLogsForDate(targetDateIso),
  }));

  const logsForMeal = filterLogsByMealType(logs, mealType);

  const handleLogFood = (f: FoodItemRow) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    logQuickNutrition({
      label: f.name,
      calories: f.calories,
      proteinG: f.protein_g,
      carbsG: f.carbs_g,
      fatG: f.fat_g,
      mealType,
      dateIso: targetDateIso,
    });
    bumpRefresh();
  };

  return (
    <View style={[styles.screen, { backgroundColor: tokens.bg, paddingTop: insets.top }]}>
      <View style={[styles.header, { borderBottomColor: tokens.border, backgroundColor: tokens.surface }]}>
        <View style={styles.headerLeft}>
          <Pressable
            onPress={() => router.back()}
            style={[styles.backBtn, { backgroundColor: tokens.elevated }]}>
            <ChevronLeft size={20} color={tokens.text} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: tokens.text }]}>
            {isEs ? 'Registrar Comida' : 'Log Meal'}
          </Text>
        </View>
        <Pressable
          onPress={() => setCreating(true)}
          style={[styles.newBtn, { backgroundColor: tokens.softBrand }]}>
          <Plus size={15} color={tokens.textBrand} />
          <Text style={[styles.newBtnText, { color: tokens.textBrand }]}>
            {isEs ? 'Nuevo' : 'New'}
          </Text>
        </Pressable>
      </View>

      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + SPACING.xxl }]}>
        <View style={styles.mealRow}>
          {MEAL_TYPE_OPTIONS.map((m) => {
            const active = mealType === m.id;
            return (
              <Pressable
                key={m.id}
                onPress={() => setMealType(m.id)}
                style={[
                  styles.mealChip,
                  {
                    backgroundColor: active ? tokens.brandPrimary : tokens.surface,
                    borderColor: active ? tokens.brandPrimary : tokens.border,
                  },
                ]}>
                <Text style={[styles.mealChipText, { color: active ? tokens.onBrandPrimary : tokens.muted }]}>
                  {isEs ? m.es : m.en}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Card>
          <Text style={[styles.sectionLabel, { color: tokens.muted }]}>
            {isEs ? 'Registrado hoy en esta comida' : 'Logged today for this meal'}
          </Text>
          {logsForMeal.length === 0 ? (
            <Text style={[styles.emptyText, { color: tokens.muted }]}>
              {isEs
                ? 'Aún vacío. Toca un alimento frecuente abajo para agregarlo.'
                : 'Empty yet. Tap a frequent food below to add it.'}
            </Text>
          ) : (
            logsForMeal.map((l) => (
              <View key={l.id} style={[styles.logRow, { borderBottomColor: tokens.border }]}>
                <View style={styles.flex1}>
                  <Text style={[styles.itemTitle, { color: tokens.text }]}>{l.label}</Text>
                  <Text style={[styles.itemSub, { color: tokens.muted }]}>
                    {l.calories} kcal · P {Math.round(l.protein_g)}g · C {Math.round(l.carbs_g)}g · G{' '}
                    {Math.round(l.fat_g)}g
                  </Text>
                </View>
                <Pressable
                  onPress={() => {
                    deleteNutritionLog(l.id);
                    bumpRefresh();
                  }}
                  style={[styles.deleteBtn, { backgroundColor: tokens.softDanger }]}>
                  <Trash2 size={15} color={tokens.textDanger} />
                </Pressable>
              </View>
            ))
          )}
        </Card>

        <View style={styles.frequentsSection}>
          <Text style={[styles.sectionLabel, { color: tokens.muted }]}>
            {isEs ? 'Mis frecuentes (1 toque)' : 'My frequents (1-tap)'}
          </Text>
          {foods.map((f) => (
            <Pressable
              key={f.id}
              onPress={() => handleLogFood(f)}
              style={[styles.foodRow, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
              <View style={styles.flex1}>
                <Text style={[styles.itemTitle, { color: tokens.text }]}>{f.name}</Text>
                <Text style={[styles.itemSub, { color: tokens.muted }]}>
                  {f.calories} kcal · {Math.round(f.protein_g)}g P
                </Text>
              </View>
              <View style={[styles.addIconBox, { backgroundColor: tokens.softBrand }]}>
                <Plus size={18} color={tokens.textBrand} />
              </View>
            </Pressable>
          ))}
        </View>
      </ScrollView>
      <FrequentFoodSheet visible={creating} onClose={() => setCreating(false)} />
    </View>
  );
}
