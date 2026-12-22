import * as Haptics from 'expo-haptics';
import { Flame } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';

import { FormBottomSheet } from '@/components/molecules/FormBottomSheet';
import { StepperRow } from '@/components/molecules/StepperRow';
import { APP_LANG } from '@/constants/appConstants';
import { addDailyActivity, getUserProfile, saveCompletedWorkout } from '@/db/database';
import { calculateMetCalories, type Discipline, type IntensityLevel } from '@/features/workouts/engine';
import { useAppStore } from '@/store/appStore';
import { useAppTheme } from '@/theme/themeContext';

import { DISCIPLINE_OPTIONS, INTENSITY_OPTIONS } from './DisciplineLoggerSheet.constants';
import { styles } from './DisciplineLoggerSheet.styles';
import type { DisciplineLoggerSheetProps } from './DisciplineLoggerSheetInterface';

export function DisciplineLoggerSheet({
  visible,
  initialDiscipline = 'crossfit',
  onClose,
}: DisciplineLoggerSheetProps) {
  const { tokens } = useAppTheme();
  const { i18n } = useTranslation();
  const bumpRefresh = useAppStore((s) => s.bumpRefresh);
  const isEs = i18n.language !== APP_LANG.EN;

  const profile = getUserProfile();
  const [discipline, setDiscipline] = useState<Discipline>(initialDiscipline);
  const [minutes, setMinutes] = useState(40);
  const [intensity, setIntensity] = useState<IntensityLevel>('moderate');

  useEffect(() => {
    if (visible) {
      setDiscipline(initialDiscipline);
    }
  }, [visible, initialDiscipline]);

  const estimatedKcal = calculateMetCalories(discipline, minutes, profile.body_weight_kg, intensity);
  const currentMeta = DISCIPLINE_OPTIONS.find((d) => d.id === discipline) ?? DISCIPLINE_OPTIONS[0];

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
    onClose();
  };

  return (
    <FormBottomSheet
      visible={visible}
      onClose={onClose}
      title={isEs ? 'Registrar Disciplina (MET)' : 'Log Discipline (MET)'}
      subtitle={isEs ? 'Suma tiempo activo, kcal y racha semanal' : 'Adds active time, kcal & weekly streak'}
      footer={
        <Pressable onPress={handleSave} style={[styles.saveBtn, { backgroundColor: tokens.brandPrimary }]}>
          <Text style={[styles.saveText, { color: tokens.onBrandPrimary }]}>
            {isEs ? 'Guardar en historial y racha' : 'Save to history & streak'}
          </Text>
        </Pressable>
      }>
      <View style={styles.grid}>
        {DISCIPLINE_OPTIONS.map((d) => {
          const active = discipline === d.id;
          return (
            <Pressable
              key={d.id}
              onPress={() => {
                Haptics.selectionAsync();
                setDiscipline(d.id);
              }}
              style={[
                styles.discCard,
                {
                  backgroundColor: active ? tokens.softBrand : tokens.elevated,
                  borderColor: active ? tokens.brandPrimary : tokens.border,
                },
              ]}>
              <Text style={[styles.discName, { color: active ? tokens.textBrand : tokens.text }]}>
                {isEs ? d.es : d.en}
              </Text>
              <Text style={[styles.discMet, { color: tokens.muted }]}>MET ~{d.met}</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={[styles.controlsCard, { backgroundColor: tokens.elevated, borderColor: tokens.border }]}>
        <StepperRow
          label={isEs ? 'Duración' : 'Duration'}
          valueLabel={`${minutes} min`}
          onDecrement={() => setMinutes((m) => Math.max(5, m - 5))}
          onIncrement={() => setMinutes((m) => Math.min(240, m + 5))}
        />

        <View style={styles.intensityBlock}>
          <Text style={[styles.sectionLabel, { color: tokens.text }]}>
            {isEs ? 'Intensidad' : 'Intensity'}
          </Text>
          <View style={styles.intensityRow}>
            {INTENSITY_OPTIONS.map((lv) => {
              const active = intensity === lv.id;
              return (
                <Pressable
                  key={lv.id}
                  onPress={() => {
                    Haptics.selectionAsync();
                    setIntensity(lv.id);
                  }}
                  style={[
                    styles.intensityBtn,
                    { backgroundColor: active ? tokens.brandPrimary : tokens.surface },
                  ]}>
                  <Text
                    style={[
                      styles.intensityText,
                      { color: active ? tokens.onBrandPrimary : tokens.muted },
                    ]}>
                    {isEs ? lv.es : lv.en}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>

      <View style={[styles.kcalBox, { backgroundColor: tokens.softWarm }]}>
        <View style={styles.kcalLeft}>
          <Flame size={18} color={tokens.textWarm} />
          <View>
            <Text style={[styles.kcalTitle, { color: tokens.textWarm }]}>
              {isEs ? 'Calorías estimadas (MET)' : 'Estimated burn (MET)'}
            </Text>
            <Text style={[styles.kcalSub, { color: tokens.muted }]}>
              {isEs ? `Basado en ${profile.body_weight_kg} kg` : `Based on ${profile.body_weight_kg} kg`}
            </Text>
          </View>
        </View>
        <Text style={[styles.kcalValue, { color: tokens.textWarm }]}>~{estimatedKcal} kcal</Text>
      </View>
    </FormBottomSheet>
  );
}
