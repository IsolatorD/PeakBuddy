import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { Check, Minus, Plus } from 'lucide-react-native';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Card } from '@/components/atoms/Card';
import { PeakyMascot } from '@/components/atoms/PeakyMascot';
import { APP_LANG } from '@/constants/appConstants';
import { getUserProfile, updateUserProfile } from '@/db/database';
import { calculateSuggestedNutrition } from '@/features/workouts/engine';
import { useAppStore } from '@/store/appStore';
import { useAppTheme } from '@/theme/themeContext';
import { SPACING } from '@/theme/tokens';

import {
  ONBOARDING_DAY_OPTIONS,
  ONBOARDING_EQUIP_ID,
  ONBOARDING_EQUIP_OPTIONS,
  ONBOARDING_GOAL_ID,
  ONBOARDING_GOAL_OPTIONS,
  ONBOARDING_STEPS,
  ONBOARDING_TOTAL_STEPS,
  ONBOARDING_UNITS,
  ONBOARDING_WEIGHT_LIMITS,
} from './OnboardingWizard.constants';
import { resolveSuggestedSplit } from './OnboardingWizard.helpers';
import { styles } from './OnboardingWizard.styles';
import type { OnboardingEquipId, OnboardingGoalId } from './OnboardingWizardInterface';

export function OnboardingWizard() {
  const { tokens } = useAppTheme();
  const { i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const bumpRefresh = useAppStore((s) => s.bumpRefresh);
  const isEs = i18n.language !== APP_LANG.EN;

  const existing = getUserProfile();
  const [step, setStep] = useState(1);
  const [unit, setUnit] = useState<'kg' | 'lb'>(existing.unit_weight);
  const [goal, setGoal] = useState<OnboardingGoalId>(ONBOARDING_GOAL_ID.HYPERTROPHY);
  const [days, setDays] = useState(existing.weekly_workout_target);
  const [equip, setEquip] = useState<OnboardingEquipId>(ONBOARDING_EQUIP_ID.GYM);
  const [weightKg, setWeightKg] = useState(Math.round(existing.body_weight_kg));

  const suggested = calculateSuggestedNutrition({
    weightKg,
    heightCm: 176,
    age: 28,
    sex: 'male',
    weeklyDays: days,
    goal,
  });

  const suggestedSplit = resolveSuggestedSplit(days);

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
    <View style={[styles.screen, { backgroundColor: tokens.bg, paddingTop: insets.top + SPACING.md }]}>
      <View style={styles.progressArea}>
        <View style={styles.progressRow}>
          {ONBOARDING_STEPS.map((n) => (
            <View
              key={n}
              style={[
                styles.progressBar,
                { backgroundColor: n <= step ? tokens.brandPrimary : tokens.elevated },
              ]}
            />
          ))}
        </View>
        <Text style={[styles.stepLabel, { color: tokens.textBrand }]}>
          {isEs
            ? `Paso ${step} de ${ONBOARDING_TOTAL_STEPS}`
            : `Step ${step} of ${ONBOARDING_TOTAL_STEPS}`}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {step === 1 ? (
          <>
            <View style={styles.welcomeBox}>
              <PeakyMascot size={88} />
              <Text style={[styles.heroTitle, { color: tokens.text }]}>
                {isEs ? 'Hola, soy Peaky' : 'Hi, I’m Peaky'}
              </Text>
              <Text style={[styles.welcomeSub, { color: tokens.muted }]}>
                {isEs
                  ? 'Te acompañaré en tus rutinas, progreso muscular, nutrición y ayuno. Empecemos con tus preferencias.'
                  : 'I’ll guide your workouts, muscle balance, nutrition and fasting. Let’s set your preferences.'}
              </Text>
            </View>

            <Card>
              <Text style={[styles.cardLabel, { color: tokens.text }]}>
                {isEs ? 'Unidades de peso' : 'Weight units'}
              </Text>
              <View style={styles.rowGap}>
                {ONBOARDING_UNITS.map((u) => (
                  <Pressable
                    key={u}
                    onPress={() => setUnit(u)}
                    style={[
                      styles.unitBtn,
                      {
                        backgroundColor: unit === u ? tokens.softBrand : tokens.elevated,
                        borderColor: unit === u ? tokens.brandPrimary : tokens.border,
                      },
                    ]}>
                    <Text style={[styles.unitText, { color: unit === u ? tokens.textBrand : tokens.text }]}>
                      {u.toUpperCase()}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </Card>
          </>
        ) : step === 2 ? (
          <>
            <Text style={[styles.heroTitle, { color: tokens.text }]}>
              {isEs ? '¿Cuál es tu objetivo principal?' : 'What is your main goal?'}
            </Text>
            <View style={styles.goalsList}>
              {ONBOARDING_GOAL_OPTIONS.map((item) => {
                const active = goal === item.id;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => setGoal(item.id)}
                    style={[
                      styles.goalCard,
                      {
                        backgroundColor: active ? tokens.softBrand : tokens.surface,
                        borderColor: active ? tokens.brandPrimary : tokens.border,
                      },
                    ]}>
                    <View style={styles.flex1}>
                      <Text style={[styles.goalTitle, { color: tokens.text }]}>
                        {isEs ? item.es : item.en}
                      </Text>
                      <Text style={[styles.goalSub, { color: tokens.muted }]}>
                        {isEs ? item.subEs : item.subEn}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.checkCircle,
                        { backgroundColor: active ? tokens.brandPrimary : tokens.elevated },
                      ]}>
                      {active ? <Check size={14} color={tokens.onBrandPrimary} strokeWidth={2.5} /> : null}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </>
        ) : step === 3 ? (
          <>
            <Text style={[styles.heroTitle, { color: tokens.text }]}>
              {isEs ? 'Tu semana de entrenamiento' : 'Your training week'}
            </Text>
            <Card>
              <View style={styles.rowBetween}>
                <Text style={[styles.cardLabel, { color: tokens.text }]}>
                  {isEs ? 'Días por semana' : 'Days per week'}
                </Text>
                <Text style={[styles.daysValue, { color: tokens.textBrand }]}>
                  {days} {isEs ? 'días' : 'days'}
                </Text>
              </View>
              <View style={styles.rowGapSm}>
                {ONBOARDING_DAY_OPTIONS.map((d) => (
                  <Pressable
                    key={d}
                    onPress={() => setDays(d)}
                    style={[
                      styles.dayBtn,
                      { backgroundColor: days === d ? tokens.brandPrimary : tokens.elevated },
                    ]}>
                    <Text style={[styles.dayText, { color: days === d ? tokens.onBrandPrimary : tokens.text }]}>
                      {d}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </Card>

            <Card>
              <Text style={[styles.cardLabel, { color: tokens.text }]}>
                {isEs ? 'Equipamiento disponible' : 'Available equipment'}
              </Text>
              {ONBOARDING_EQUIP_OPTIONS.map((eq) => (
                <Pressable
                  key={eq.id}
                  onPress={() => setEquip(eq.id)}
                  style={[
                    styles.equipBtn,
                    {
                      backgroundColor: equip === eq.id ? tokens.softBrand : tokens.elevated,
                      borderColor: equip === eq.id ? tokens.brandPrimary : tokens.border,
                    },
                  ]}>
                  <Text style={[styles.equipText, { color: equip === eq.id ? tokens.textBrand : tokens.text }]}>
                    {isEs ? eq.es : eq.en}
                  </Text>
                </Pressable>
              ))}
            </Card>
          </>
        ) : (
          <>
            <View style={styles.summaryHeader}>
              <PeakyMascot size={74} mood="celebrate" />
              <Text style={[styles.heroTitle, { color: tokens.text }]}>
                {isEs ? 'Tu plan inicial está listo' : 'Your starter plan is ready'}
              </Text>
              <Text style={[styles.mutedSmall, { color: tokens.muted }]}>
                {isEs ? 'Puedes editar cualquier meta después.' : 'You can adjust any goal later.'}
              </Text>
            </View>

            <Card>
              <View style={styles.rowBetween}>
                <Text style={[styles.summaryLabel, { color: tokens.muted }]}>
                  {isEs ? 'Peso actual' : 'Current weight'}
                </Text>
                <View style={styles.weightControls}>
                  <Pressable
                    onPress={() => setWeightKg((w) => Math.max(ONBOARDING_WEIGHT_LIMITS.MIN_KG, w - 1))}
                    style={[styles.stepBtn, { backgroundColor: tokens.elevated }]}>
                    <Minus size={16} color={tokens.text} />
                  </Pressable>
                  <Text style={[styles.weightVal, { color: tokens.text }]}>{weightKg} kg</Text>
                  <Pressable
                    onPress={() => setWeightKg((w) => Math.min(ONBOARDING_WEIGHT_LIMITS.MAX_KG, w + 1))}
                    style={[styles.stepBtn, { backgroundColor: tokens.elevated }]}>
                    <Plus size={16} color={tokens.text} />
                  </Pressable>
                </View>
              </View>

              <View style={[styles.summaryDivider, { borderTopColor: tokens.border }]}>
                <View style={styles.rowBetween}>
                  <Text style={[styles.summaryLabel, { color: tokens.muted }]}>
                    {isEs ? 'Rutina sugerida' : 'Suggested split'}
                  </Text>
                  <Text style={[styles.summaryVal, { color: tokens.textBrand }]}>{suggestedSplit}</Text>
                </View>
                <View style={styles.rowBetween}>
                  <Text style={[styles.summaryLabel, { color: tokens.muted }]}>
                    {isEs ? 'Calorías diarias' : 'Daily calories'}
                  </Text>
                  <Text style={[styles.summaryVal, { color: tokens.text }]}>{suggested.calories} kcal</Text>
                </View>
                <View style={styles.rowBetween}>
                  <Text style={[styles.summaryLabel, { color: tokens.muted }]}>
                    {isEs ? 'Proteína sugerida' : 'Protein target'}
                  </Text>
                  <Text style={[styles.summaryVal, { color: tokens.text }]}>{suggested.proteinG} g</Text>
                </View>
                <View style={styles.rowBetween}>
                  <Text style={[styles.summaryLabel, { color: tokens.muted }]}>
                    {isEs ? 'Hidratación' : 'Hydration'}
                  </Text>
                  <Text style={[styles.summaryVal, { color: tokens.text }]}>{suggested.waterMl} ml</Text>
                </View>
              </View>
            </Card>
          </>
        )}
      </ScrollView>

      <View
        style={[
          styles.footer,
          {
            paddingBottom: insets.bottom + SPACING.md,
            borderTopColor: tokens.border,
            backgroundColor: tokens.surface,
          },
        ]}>
        {step > 1 ? (
          <Pressable
            onPress={() => setStep((s) => s - 1)}
            style={[styles.backBtn, { backgroundColor: tokens.elevated }]}>
            <Text style={[styles.footerBtnText, { color: tokens.text }]}>
              {isEs ? 'Atrás' : 'Back'}
            </Text>
          </Pressable>
        ) : null}
        <Pressable
          onPress={() => (step < ONBOARDING_TOTAL_STEPS ? setStep((s) => s + 1) : handleFinish())}
          style={[styles.nextBtn, { backgroundColor: tokens.brandPrimary }]}>
          <Text style={[styles.footerBtnText, { color: tokens.onBrandPrimary }]}>
            {step < ONBOARDING_TOTAL_STEPS
              ? isEs
                ? 'Continuar'
                : 'Continue'
              : isEs
                ? 'Empezar con PeakBuddy'
                : 'Start with PeakBuddy'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
