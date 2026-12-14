import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { ChevronLeft, Plus, Trash2, X } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  createFoodItem,
  deleteNutritionLog,
  getTodayNutritionLogs,
  listFoodItems,
  logQuickNutrition,
} from '@/db/database';
import { useAppStore } from '@/store/appStore';
import { useAppTheme } from '@/theme/themeContext';
import { FONT_WEIGHT, RADIUS, SPACING, TOUCH_MIN } from '@/theme/tokens';

const MEAL_TYPES = [
  { id: 'breakfast', es: 'Desayuno', en: 'Breakfast' },
  { id: 'lunch', es: 'Almuerzo', en: 'Lunch' },
  { id: 'dinner', es: 'Cena', en: 'Dinner' },
  { id: 'snacks', es: 'Snacks', en: 'Snacks' },
] as const;

export default function MealLoggerScreen() {
  const { tokens } = useAppTheme();
  const { i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const refreshTick = useAppStore((s) => s.refreshTick);
  const bumpRefresh = useAppStore((s) => s.bumpRefresh);
  const isEs = i18n.language !== 'en';

  const [mealType, setMealType] = useState<'breakfast' | 'lunch' | 'dinner' | 'snacks'>('breakfast');
  const [creating, setCreating] = useState(false);
  const [foodName, setFoodName] = useState('');
  const [kcal, setKcal] = useState('');
  const [protein, setProtein] = useState('');

  const { foods, logs } = useMemo(() => {
    void refreshTick;
    return {
      foods: listFoodItems(),
      logs: getTodayNutritionLogs(),
    };
  }, [refreshTick]);

  const logsForMeal = logs.filter((l) => l.meal_type === mealType);

  const handleLogFood = (f: { name: string; calories: number; protein_g: number; carbs_g: number; fat_g: number }) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    logQuickNutrition({
      label: f.name,
      calories: f.calories,
      proteinG: f.protein_g,
      carbsG: f.carbs_g,
      fatG: f.fat_g,
      mealType,
    });
    bumpRefresh();
  };

  const handleCreateFood = () => {
    const cals = Number.parseInt(kcal, 10) || 0;
    const prot = Number.parseFloat(protein) || 0;
    if (!foodName.trim() || cals <= 0) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    createFoodItem({
      name: foodName.trim(),
      calories: cals,
      proteinG: prot,
      carbsG: Math.round(Math.max(0, cals - prot * 4) / 6),
      fatG: Math.round(Math.max(0, cals - prot * 4) / 27),
    });
    setFoodName('');
    setKcal('');
    setProtein('');
    setCreating(false);
    bumpRefresh();
  };

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg, paddingTop: insets.top }}>
      {/* Header */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: SPACING.lg,
          paddingVertical: SPACING.md,
          borderBottomWidth: 1,
          borderBottomColor: tokens.border,
          backgroundColor: tokens.surface,
        }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: SPACING.md }}>
          <Pressable
            onPress={() => router.back()}
            style={{
              width: TOUCH_MIN,
              height: TOUCH_MIN,
              borderRadius: RADIUS.md,
              backgroundColor: tokens.elevated,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <ChevronLeft size={20} color={tokens.text} />
          </Pressable>
          <Text style={{ fontSize: 18, fontWeight: FONT_WEIGHT.hero, color: tokens.text }}>
            {isEs ? 'Registrar Comida' : 'Log Meal'}
          </Text>
        </View>
        <Pressable
          onPress={() => setCreating((v) => !v)}
          style={{
            height: 40,
            paddingHorizontal: 12,
            borderRadius: RADIUS.md,
            backgroundColor: tokens.softBrand,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 4,
          }}>
          {creating ? <X size={15} color={tokens.textBrand} /> : <Plus size={15} color={tokens.textBrand} />}
          <Text style={{ fontSize: 12, fontWeight: FONT_WEIGHT.title, color: tokens.textBrand }}>
            {creating ? (isEs ? 'Cerrar' : 'Close') : isEs ? 'Nuevo' : 'New'}
          </Text>
        </Pressable>
      </View>

      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: SPACING.lg, gap: SPACING.lg, paddingBottom: insets.bottom + SPACING.xxl }}>
        {/* Meal Selector */}
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {MEAL_TYPES.map((m) => {
            const active = mealType === m.id;
            return (
              <Pressable
                key={m.id}
                onPress={() => setMealType(m.id)}
                style={{
                  flex: 1,
                  height: 40,
                  borderRadius: RADIUS.md,
                  backgroundColor: active ? tokens.brandPrimary : tokens.surface,
                  borderWidth: 1,
                  borderColor: active ? tokens.brandPrimary : tokens.border,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                <Text style={{ fontSize: 11, fontWeight: FONT_WEIGHT.title, color: active ? tokens.onBrandPrimary : tokens.muted }}>
                  {isEs ? m.es : m.en}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {creating ? (
          <View
            style={{
              backgroundColor: tokens.surface,
              borderRadius: RADIUS.xl,
              borderWidth: 1,
              borderColor: tokens.brandPrimary,
              padding: SPACING.lg,
              gap: SPACING.sm,
            }}>
            <Text style={{ fontSize: 14, fontWeight: FONT_WEIGHT.title, color: tokens.text }}>
              {isEs ? 'Crear alimento frecuente' : 'Create frequent food'}
            </Text>
            <TextInput
              value={foodName}
              onChangeText={setFoodName}
              placeholder={isEs ? 'Nombre (ej. Yogur griego + nueces)' : 'Name (e.g. Greek yogurt + nuts)'}
              placeholderTextColor={tokens.muted}
              style={{
                height: TOUCH_MIN,
                paddingHorizontal: SPACING.md,
                borderRadius: RADIUS.md,
                backgroundColor: tokens.inputBg,
                borderWidth: 1,
                borderColor: tokens.inputBorder,
                color: tokens.text,
              }}
            />
            <View style={{ flexDirection: 'row', gap: SPACING.sm }}>
              <TextInput
                value={kcal}
                onChangeText={setKcal}
                keyboardType="number-pad"
                placeholder="kcal"
                placeholderTextColor={tokens.muted}
                style={{
                  flex: 1,
                  height: TOUCH_MIN,
                  paddingHorizontal: SPACING.md,
                  borderRadius: RADIUS.md,
                  backgroundColor: tokens.inputBg,
                  borderWidth: 1,
                  borderColor: tokens.inputBorder,
                  color: tokens.text,
                }}
              />
              <TextInput
                value={protein}
                onChangeText={setProtein}
                keyboardType="decimal-pad"
                placeholder={isEs ? 'Proteína (g)' : 'Protein (g)'}
                placeholderTextColor={tokens.muted}
                style={{
                  flex: 1,
                  height: TOUCH_MIN,
                  paddingHorizontal: SPACING.md,
                  borderRadius: RADIUS.md,
                  backgroundColor: tokens.inputBg,
                  borderWidth: 1,
                  borderColor: tokens.inputBorder,
                  color: tokens.text,
                }}
              />
            </View>
            <Pressable
              onPress={handleCreateFood}
              style={{
                height: TOUCH_MIN,
                borderRadius: RADIUS.md,
                backgroundColor: tokens.brandPrimary,
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <Text style={{ fontSize: 13, fontWeight: FONT_WEIGHT.title, color: tokens.onBrandPrimary }}>
                {isEs ? 'Guardar en frecuentes' : 'Save to frequents'}
              </Text>
            </Pressable>
          </View>
        ) : null}

        {/* Logged Items */}
        <View
          style={{
            backgroundColor: tokens.surface,
            borderRadius: RADIUS.xl,
            borderWidth: 1,
            borderColor: tokens.border,
            padding: SPACING.lg,
            gap: SPACING.sm,
          }}>
          <Text style={{ fontSize: 12, fontWeight: FONT_WEIGHT.title, color: tokens.muted, textTransform: 'uppercase' }}>
            {isEs ? 'Registrado hoy en esta comida' : 'Logged today for this meal'}
          </Text>
          {logsForMeal.length === 0 ? (
            <Text style={{ fontSize: 13, color: tokens.muted }}>
              {isEs ? 'Aún vacío. Toca un alimento frecuente abajo para agregarlo.' : 'Empty yet. Tap a frequent food below to add it.'}
            </Text>
          ) : (
            logsForMeal.map((l) => (
              <View
                key={l.id}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingVertical: 8,
                  borderBottomWidth: 1,
                  borderBottomColor: tokens.border,
                }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 14, fontWeight: FONT_WEIGHT.title, color: tokens.text }}>{l.label}</Text>
                  <Text style={{ fontSize: 12, color: tokens.muted, fontVariant: ['tabular-nums'] }}>
                    {l.calories} kcal · P {Math.round(l.protein_g)}g · C {Math.round(l.carbs_g)}g · G {Math.round(l.fat_g)}g
                  </Text>
                </View>
                <Pressable
                  onPress={() => {
                    deleteNutritionLog(l.id);
                    bumpRefresh();
                  }}
                  style={{ width: 38, height: 38, borderRadius: RADIUS.sm, backgroundColor: tokens.softDanger, alignItems: 'center', justifyContent: 'center' }}>
                  <Trash2 size={15} color={tokens.textDanger} />
                </Pressable>
              </View>
            ))
          )}
        </View>

        {/* Frequent Foods 1-Tap */}
        <View style={{ gap: SPACING.sm }}>
          <Text style={{ fontSize: 12, fontWeight: FONT_WEIGHT.title, color: tokens.muted, textTransform: 'uppercase' }}>
            {isEs ? 'Mis frecuentes (1 toque)' : 'My frequents (1-tap)'}
          </Text>
          {foods.map((f) => (
            <Pressable
              key={f.id}
              onPress={() => handleLogFood(f)}
              style={{
                backgroundColor: tokens.surface,
                borderRadius: RADIUS.lg,
                borderWidth: 1,
                borderColor: tokens.border,
                padding: SPACING.md,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 14, fontWeight: FONT_WEIGHT.title, color: tokens.text }}>{f.name}</Text>
                <Text style={{ fontSize: 12, color: tokens.muted, marginTop: 2, fontVariant: ['tabular-nums'] }}>
                  {f.calories} kcal · {Math.round(f.protein_g)}g P
                </Text>
              </View>
              <View style={{ width: TOUCH_MIN, height: TOUCH_MIN, borderRadius: RADIUS.md, backgroundColor: tokens.softBrand, alignItems: 'center', justifyContent: 'center' }}>
                <Plus size={18} color={tokens.textBrand} />
              </View>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
