import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { ChevronLeft, Flame, Minus, Plus } from 'lucide-react-native';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { addDailyActivity, getUserProfile, saveCompletedWorkout } from '@/db/database';
import { calculateMetCalories, type Discipline, type IntensityLevel } from '@/features/workouts/engine';
import { useAppStore } from '@/store/appStore';
import { useAppTheme } from '@/theme/themeContext';
import { FONT_WEIGHT, RADIUS, SPACING, TOUCH_MIN } from '@/theme/tokens';

const DISCIPLINES: Array<{ id: Discipline; es: string; en: string; met: number }> = [
  { id: 'crossfit', es: 'CrossFit / HIIT', en: 'CrossFit / HIIT', met: 8.0 },
  { id: 'swimming', es: 'Natación', en: 'Swimming', met: 7.0 },
  { id: 'running', es: 'Correr / Trote', en: 'Running / Jog', met: 8.5 },
  { id: 'walking', es: 'Caminata', en: 'Walking', met: 3.5 },
  { id: 'cycling', es: 'Ciclismo', en: 'Cycling', met: 6.8 },
  { id: 'calisthenics', es: 'Calistenia', en: 'Calisthenics', met: 5.0 },
  { id: 'yoga', es: 'Yoga / Movilidad', en: 'Yoga / Mobility', met: 2.5 },
];

export default function DisciplineLoggerScreen() {
  const { initial } = useLocalSearchParams<{ initial?: Discipline }>();
  const { tokens } = useAppTheme();
  const { i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const bumpRefresh = useAppStore((s) => s.bumpRefresh);
  const isEs = i18n.language !== 'en';

  const profile = getUserProfile();
  const [discipline, setDiscipline] = useState<Discipline>(initial ?? 'crossfit');
  const [minutes, setMinutes] = useState(40);
  const [intensity, setIntensity] = useState<IntensityLevel>('moderate');

  const estimatedKcal = calculateMetCalories(discipline, minutes, profile.body_weight_kg, intensity);
  const currentMeta = DISCIPLINES.find((d) => d.id === discipline) ?? DISCIPLINES[0];

  const handleSave = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    saveCompletedWorkout({
      discipline,
      name: isEs ? currentMeta.es : currentMeta.en,
      durationSeconds: minutes * 60,
      totalVolumeKg: 0,
      caloriesBurned: estimatedKcal,
      sets: [],
    });
    addDailyActivity({
      activeMinutes: minutes,
      caloriesBurned: estimatedKcal,
    });
    bumpRefresh();
    router.back();
  };

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg, paddingTop: insets.top }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: SPACING.md,
          paddingHorizontal: SPACING.lg,
          paddingVertical: SPACING.md,
          borderBottomWidth: 1,
          borderBottomColor: tokens.border,
          backgroundColor: tokens.surface,
        }}>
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
          {isEs ? 'Registrar Disciplina (MET)' : 'Log Discipline (MET)'}
        </Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: SPACING.lg, gap: SPACING.lg, paddingBottom: insets.bottom + SPACING.xxl }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm }}>
          {DISCIPLINES.map((d) => {
            const active = discipline === d.id;
            return (
              <Pressable
                key={d.id}
                onPress={() => setDiscipline(d.id)}
                style={{
                  width: '48%',
                  padding: SPACING.md,
                  borderRadius: RADIUS.lg,
                  backgroundColor: active ? tokens.softBrand : tokens.surface,
                  borderWidth: 1,
                  borderColor: active ? tokens.brandPrimary : tokens.border,
                }}>
                <Text style={{ fontSize: 13, fontWeight: FONT_WEIGHT.title, color: active ? tokens.textBrand : tokens.text }}>
                  {isEs ? d.es : d.en}
                </Text>
                <Text style={{ fontSize: 11, color: tokens.muted, marginTop: 2, fontVariant: ['tabular-nums'] }}>
                  MET ~{d.met}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View
          style={{
            backgroundColor: tokens.surface,
            borderRadius: RADIUS.xl,
            borderWidth: 1,
            borderColor: tokens.border,
            padding: SPACING.lg,
            gap: SPACING.lg,
          }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ fontSize: 14, fontWeight: FONT_WEIGHT.title, color: tokens.text }}>
              {isEs ? 'Duración' : 'Duration'}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Pressable
                onPress={() => setMinutes((m) => Math.max(5, m - 5))}
                style={{ width: TOUCH_MIN, height: TOUCH_MIN, borderRadius: RADIUS.md, backgroundColor: tokens.elevated, alignItems: 'center', justifyContent: 'center' }}>
                <Minus size={16} color={tokens.text} />
              </Pressable>
              <Text style={{ fontSize: 16, fontWeight: FONT_WEIGHT.hero, color: tokens.text, minWidth: 66, textAlign: 'center', fontVariant: ['tabular-nums'] }}>
                {minutes} min
              </Text>
              <Pressable
                onPress={() => setMinutes((m) => Math.min(240, m + 5))}
                style={{ width: TOUCH_MIN, height: TOUCH_MIN, borderRadius: RADIUS.md, backgroundColor: tokens.elevated, alignItems: 'center', justifyContent: 'center' }}>
                <Plus size={16} color={tokens.text} />
              </Pressable>
            </View>
          </View>

          <View style={{ gap: 8 }}>
            <Text style={{ fontSize: 14, fontWeight: FONT_WEIGHT.title, color: tokens.text }}>
              {isEs ? 'Intensidad' : 'Intensity'}
            </Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {(
                [
                  { id: 'low', es: 'Suave', en: 'Light' },
                  { id: 'moderate', es: 'Moderada', en: 'Moderate' },
                  { id: 'high', es: 'Alta', en: 'High' },
                ] as const
              ).map((lv) => (
                <Pressable
                  key={lv.id}
                  onPress={() => setIntensity(lv.id)}
                  style={{
                    flex: 1,
                    height: TOUCH_MIN,
                    borderRadius: RADIUS.md,
                    backgroundColor: intensity === lv.id ? tokens.brandPrimary : tokens.elevated,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: FONT_WEIGHT.title,
                      color: intensity === lv.id ? tokens.onBrandPrimary : tokens.muted,
                    }}>
                    {isEs ? lv.es : lv.en}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View
            style={{
              borderRadius: RADIUS.lg,
              backgroundColor: tokens.softWarm,
              padding: SPACING.md,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Flame size={18} color={tokens.textWarm} />
              <View>
                <Text style={{ fontSize: 13, fontWeight: FONT_WEIGHT.title, color: tokens.textWarm }}>
                  {isEs ? 'Calorías estimadas (MET)' : 'Estimated burn (MET)'}
                </Text>
                <Text style={{ fontSize: 11, color: tokens.muted }}>
                  {isEs ? `Basado en ${profile.body_weight_kg} kg` : `Based on ${profile.body_weight_kg} kg`}
                </Text>
              </View>
            </View>
            <Text style={{ fontSize: 20, fontWeight: FONT_WEIGHT.hero, color: tokens.textWarm, fontVariant: ['tabular-nums'] }}>
              ~{estimatedKcal} kcal
            </Text>
          </View>
        </View>

        <Pressable
          onPress={handleSave}
          style={{
            height: 48,
            borderRadius: RADIUS.lg,
            backgroundColor: tokens.brandPrimary,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <Text style={{ fontSize: 14, fontWeight: FONT_WEIGHT.title, color: tokens.onBrandPrimary }}>
            {isEs ? 'Guardar en historial y racha' : 'Save to history & streak'}
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}
