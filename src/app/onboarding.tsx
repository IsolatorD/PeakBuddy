import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { Check, Minus, Plus } from 'lucide-react-native';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PeakyMascot } from '@/components/atoms/PeakyMascot';
import { getUserProfile, updateUserProfile } from '@/db/database';
import { calculateSuggestedNutrition } from '@/features/workouts/engine';
import { useAppStore } from '@/store/appStore';
import { useAppTheme } from '@/theme/themeContext';
import { FONT_WEIGHT, RADIUS, SPACING, TOUCH_MIN } from '@/theme/tokens';

type GoalId = 'hypertrophy' | 'strength' | 'fatloss' | 'active';

export default function OnboardingScreen() {
  const { tokens } = useAppTheme();
  const { i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const bumpRefresh = useAppStore((s) => s.bumpRefresh);
  const isEs = i18n.language !== 'en';

  const existing = getUserProfile();
  const [step, setStep] = useState(1);
  const [unit, setUnit] = useState<'kg' | 'lb'>(existing.unit_weight);
  const [goal, setGoal] = useState<GoalId>('hypertrophy');
  const [days, setDays] = useState(existing.weekly_workout_target);
  const [equip, setEquip] = useState<'gym' | 'dumbbells' | 'bodyweight'>('gym');
  const [weightKg, setWeightKg] = useState(Math.round(existing.body_weight_kg));

  const suggested = calculateSuggestedNutrition({
    weightKg,
    heightCm: 176,
    age: 28,
    sex: 'male',
    weeklyDays: days,
    goal,
  });

  const suggestedSplit = days <= 3 ? 'Full Body 3d' : days === 4 ? 'Upper / Lower 4d' : 'Push / Pull / Legs';

  const handleFinish = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    updateUserProfile({
      unit_weight: unit,
      goal,
      body_weight_kg: weightKg,
      weekly_workout_target: days,
      daily_calorie_target: suggested.calories,
      daily_protein_target: suggested.proteinG,
      daily_carbs_target: suggested.carbsG,
      daily_fat_target: suggested.fatG,
      daily_water_ml_target: suggested.waterMl,
      onboarding_completed: 1,
    });
    bumpRefresh();
    router.replace('/(tabs)');
  };

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg, paddingTop: insets.top + SPACING.md }}>
      {/* Progress Bar */}
      <View style={{ paddingHorizontal: SPACING.lg, gap: SPACING.sm }}>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {[1, 2, 3, 4].map((n) => (
            <View
              key={n}
              style={{
                flex: 1,
                height: 6,
                borderRadius: RADIUS.pill,
                backgroundColor: n <= step ? tokens.brandPrimary : tokens.elevated,
              }}
            />
          ))}
        </View>
        <Text style={{ fontSize: 12, fontWeight: FONT_WEIGHT.title, color: tokens.textBrand }}>
          {isEs ? `Paso ${step} de 4` : `Step ${step} of 4`}
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={{
          padding: SPACING.lg,
          gap: SPACING.lg,
          paddingBottom: SPACING.xxl,
        }}>
        {step === 1 ? (
          <>
            <View style={{ alignItems: 'center', gap: SPACING.md, paddingTop: SPACING.md }}>
              <PeakyMascot size={88} />
              <Text style={{ fontSize: 22, fontWeight: FONT_WEIGHT.hero, color: tokens.text }}>
                {isEs ? 'Hola, soy Peaky' : 'Hi, I’m Peaky'}
              </Text>
              <Text style={{ fontSize: 13, color: tokens.muted, textAlign: 'center', lineHeight: 20 }}>
                {isEs
                  ? 'Te acompañaré en tus rutinas, progreso muscular, nutrición y ayuno. Empecemos con tus preferencias.'
                  : 'I’ll guide your workouts, muscle balance, nutrition and fasting. Let’s set your preferences.'}
              </Text>
            </View>

            <View
              style={{
                backgroundColor: tokens.surface,
                borderRadius: RADIUS.xl,
                borderCurve: 'continuous',
                borderWidth: 1,
                borderColor: tokens.border,
                padding: SPACING.lg,
                gap: SPACING.md,
              }}>
              <Text style={{ fontSize: 13, fontWeight: FONT_WEIGHT.title, color: tokens.text }}>
                {isEs ? 'Unidades de peso' : 'Weight units'}
              </Text>
              <View style={{ flexDirection: 'row', gap: SPACING.sm }}>
                {(['kg', 'lb'] as const).map((u) => (
                  <Pressable
                    key={u}
                    onPress={() => setUnit(u)}
                    style={{
                      flex: 1,
                      height: TOUCH_MIN,
                      borderRadius: RADIUS.md,
                      backgroundColor: unit === u ? tokens.softBrand : tokens.elevated,
                      borderWidth: 1,
                      borderColor: unit === u ? tokens.brandPrimary : tokens.border,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                    <Text
                      style={{
                        fontSize: 14,
                        fontWeight: FONT_WEIGHT.title,
                        color: unit === u ? tokens.textBrand : tokens.text,
                      }}>
                      {u.toUpperCase()}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </>
        ) : step === 2 ? (
          <>
            <Text style={{ fontSize: 22, fontWeight: FONT_WEIGHT.hero, color: tokens.text }}>
              {isEs ? '¿Cuál es tu objetivo principal?' : 'What is your main goal?'}
            </Text>
            <View style={{ gap: SPACING.sm }}>
              {(
                [
                  { id: 'hypertrophy', es: 'Ganar músculo (Hipertrofia)', en: 'Build muscle (Hypertrophy)', subEs: 'Sobrecarga progresiva y balance muscular', subEn: 'Progressive overload & muscle balance' },
                  { id: 'strength', es: 'Ganar fuerza', en: 'Build strength', subEs: 'Enfoque en cargas y 1RM estimado', subEn: 'Focus on heavy lifts & est. 1RM' },
                  { id: 'fatloss', es: 'Recomposición / Perder grasa', en: 'Recomposition / Fat loss', subEs: 'Entrenamiento + déficit suave y ayuno', subEn: 'Training + light deficit & fasting' },
                  { id: 'active', es: 'Mantener constancia', en: 'Stay consistent', subEs: 'Hábitos sostenibles sin presión', subEn: 'Sustainable habits without burnout' },
                ] as const
              ).map((item) => {
                const active = goal === item.id;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => setGoal(item.id)}
                    style={{
                      backgroundColor: active ? tokens.softBrand : tokens.surface,
                      borderRadius: RADIUS.lg,
                      borderCurve: 'continuous',
                      borderWidth: 1,
                      borderColor: active ? tokens.brandPrimary : tokens.border,
                      padding: SPACING.lg,
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: SPACING.md,
                    }}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 14, fontWeight: FONT_WEIGHT.title, color: tokens.text }}>
                        {isEs ? item.es : item.en}
                      </Text>
                      <Text style={{ fontSize: 12, color: tokens.muted, marginTop: 2 }}>
                        {isEs ? item.subEs : item.subEn}
                      </Text>
                    </View>
                    <View
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: RADIUS.pill,
                        backgroundColor: active ? tokens.brandPrimary : tokens.elevated,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}>
                      {active ? <Check size={14} color={tokens.onBrandPrimary} strokeWidth={2.5} /> : null}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </>
        ) : step === 3 ? (
          <>
            <Text style={{ fontSize: 22, fontWeight: FONT_WEIGHT.hero, color: tokens.text }}>
              {isEs ? 'Tu semana de entrenamiento' : 'Your training week'}
            </Text>
            <View
              style={{
                backgroundColor: tokens.surface,
                borderRadius: RADIUS.xl,
                borderWidth: 1,
                borderColor: tokens.border,
                padding: SPACING.lg,
                gap: SPACING.md,
              }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ fontSize: 13, fontWeight: FONT_WEIGHT.title, color: tokens.text }}>
                  {isEs ? 'Días por semana' : 'Days per week'}
                </Text>
                <Text style={{ fontSize: 13, fontWeight: FONT_WEIGHT.hero, color: tokens.textBrand, fontVariant: ['tabular-nums'] }}>
                  {days} {isEs ? 'días' : 'days'}
                </Text>
              </View>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {[2, 3, 4, 5, 6].map((d) => (
                  <Pressable
                    key={d}
                    onPress={() => setDays(d)}
                    style={{
                      flex: 1,
                      height: TOUCH_MIN,
                      borderRadius: RADIUS.md,
                      backgroundColor: days === d ? tokens.brandPrimary : tokens.elevated,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                    <Text
                      style={{
                        fontSize: 15,
                        fontWeight: FONT_WEIGHT.hero,
                        color: days === d ? tokens.onBrandPrimary : tokens.text,
                        fontVariant: ['tabular-nums'],
                      }}>
                      {d}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View
              style={{
                backgroundColor: tokens.surface,
                borderRadius: RADIUS.xl,
                borderWidth: 1,
                borderColor: tokens.border,
                padding: SPACING.lg,
                gap: SPACING.sm,
              }}>
              <Text style={{ fontSize: 13, fontWeight: FONT_WEIGHT.title, color: tokens.text }}>
                {isEs ? 'Equipamiento disponible' : 'Available equipment'}
              </Text>
              {(
                [
                  { id: 'gym', es: 'Gimnasio completo', en: 'Full gym' },
                  { id: 'dumbbells', es: 'Mancuernas en casa', en: 'Home dumbbells' },
                  { id: 'bodyweight', es: 'Solo peso corporal', en: 'Bodyweight only' },
                ] as const
              ).map((eq) => (
                <Pressable
                  key={eq.id}
                  onPress={() => setEquip(eq.id)}
                  style={{
                    height: TOUCH_MIN,
                    paddingHorizontal: SPACING.md,
                    borderRadius: RADIUS.md,
                    backgroundColor: equip === eq.id ? tokens.softBrand : tokens.elevated,
                    borderWidth: 1,
                    borderColor: equip === eq.id ? tokens.brandPrimary : tokens.border,
                    justifyContent: 'center',
                  }}>
                  <Text style={{ fontSize: 13, fontWeight: FONT_WEIGHT.title, color: equip === eq.id ? tokens.textBrand : tokens.text }}>
                    {isEs ? eq.es : eq.en}
                  </Text>
                </Pressable>
              ))}
            </View>
          </>
        ) : (
          <>
            <View style={{ alignItems: 'center', gap: SPACING.sm }}>
              <PeakyMascot size={74} mood="celebrate" />
              <Text style={{ fontSize: 22, fontWeight: FONT_WEIGHT.hero, color: tokens.text }}>
                {isEs ? 'Tu plan inicial está listo' : 'Your starter plan is ready'}
              </Text>
              <Text style={{ fontSize: 12, color: tokens.muted }}>
                {isEs ? 'Puedes editar cualquier meta después.' : 'You can adjust any goal later.'}
              </Text>
            </View>

            <View
              style={{
                backgroundColor: tokens.surface,
                borderRadius: RADIUS.xl,
                borderWidth: 1,
                borderColor: tokens.border,
                padding: SPACING.lg,
                gap: SPACING.md,
              }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: 13, color: tokens.muted }}>{isEs ? 'Peso actual' : 'Current weight'}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Pressable
                    onPress={() => setWeightKg((w) => Math.max(40, w - 1))}
                    style={{ width: 40, height: 40, borderRadius: RADIUS.md, backgroundColor: tokens.elevated, alignItems: 'center', justifyContent: 'center' }}>
                    <Minus size={16} color={tokens.text} />
                  </Pressable>
                  <Text style={{ fontSize: 16, fontWeight: FONT_WEIGHT.hero, color: tokens.text, minWidth: 64, textAlign: 'center', fontVariant: ['tabular-nums'] }}>
                    {weightKg} kg
                  </Text>
                  <Pressable
                    onPress={() => setWeightKg((w) => Math.min(180, w + 1))}
                    style={{ width: 40, height: 40, borderRadius: RADIUS.md, backgroundColor: tokens.elevated, alignItems: 'center', justifyContent: 'center' }}>
                    <Plus size={16} color={tokens.text} />
                  </Pressable>
                </View>
              </View>

              <View style={{ borderTopWidth: 1, borderTopColor: tokens.border, paddingTop: SPACING.md, gap: 8 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={{ fontSize: 13, color: tokens.muted }}>{isEs ? 'Rutina sugerida' : 'Suggested split'}</Text>
                  <Text style={{ fontSize: 13, fontWeight: FONT_WEIGHT.hero, color: tokens.textBrand }}>{suggestedSplit}</Text>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={{ fontSize: 13, color: tokens.muted }}>{isEs ? 'Calorías diarias' : 'Daily calories'}</Text>
                  <Text style={{ fontSize: 13, fontWeight: FONT_WEIGHT.hero, color: tokens.text, fontVariant: ['tabular-nums'] }}>{suggested.calories} kcal</Text>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={{ fontSize: 13, color: tokens.muted }}>{isEs ? 'Proteína sugerida' : 'Protein target'}</Text>
                  <Text style={{ fontSize: 13, fontWeight: FONT_WEIGHT.hero, color: tokens.text, fontVariant: ['tabular-nums'] }}>{suggested.proteinG} g</Text>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={{ fontSize: 13, color: tokens.muted }}>{isEs ? 'Hidratación' : 'Hydration'}</Text>
                  <Text style={{ fontSize: 13, fontWeight: FONT_WEIGHT.hero, color: tokens.text, fontVariant: ['tabular-nums'] }}>{suggested.waterMl} ml</Text>
                </View>
              </View>
            </View>
          </>
        )}
      </ScrollView>

      {/* Bottom Actions */}
      <View
        style={{
          flexDirection: 'row',
          gap: SPACING.sm,
          paddingHorizontal: SPACING.lg,
          paddingTop: SPACING.md,
          paddingBottom: insets.bottom + SPACING.md,
          borderTopWidth: 1,
          borderTopColor: tokens.border,
          backgroundColor: tokens.surface,
        }}>
        {step > 1 ? (
          <Pressable
            onPress={() => setStep((s) => s - 1)}
            style={{
              height: 48,
              paddingHorizontal: SPACING.lg,
              borderRadius: RADIUS.lg,
              backgroundColor: tokens.elevated,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <Text style={{ fontSize: 14, fontWeight: FONT_WEIGHT.title, color: tokens.text }}>
              {isEs ? 'Atrás' : 'Back'}
            </Text>
          </Pressable>
        ) : null}
        <Pressable
          onPress={() => (step < 4 ? setStep((s) => s + 1) : handleFinish())}
          style={{
            flex: 1,
            height: 48,
            borderRadius: RADIUS.lg,
            backgroundColor: tokens.brandPrimary,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <Text style={{ fontSize: 14, fontWeight: FONT_WEIGHT.title, color: tokens.onBrandPrimary }}>
            {step < 4 ? (isEs ? 'Continuar' : 'Continue') : isEs ? 'Empezar con PeakBuddy' : 'Start with PeakBuddy'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
