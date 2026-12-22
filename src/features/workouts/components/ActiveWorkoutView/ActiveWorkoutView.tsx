import { useKeepAwake } from 'expo-keep-awake';
import { router } from 'expo-router';
import { Check, ChevronDown, Clock, Plus, Trash2, Zap } from 'lucide-react-native';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Card } from '@/components/atoms/Card';
import { FormBottomSheet } from '@/components/molecules/FormBottomSheet';
import { APP_LANG } from '@/constants/appConstants';
import { useActiveWorkout } from '@/features/workouts/hooks/useActiveWorkout';
import { useAppTheme } from '@/theme/themeContext';
import { SPACING } from '@/theme/tokens';

import {
  OVERLOAD_ACTION,
  WORKOUT_DISCARD_SHEET_MAX_RATIO,
  WORKOUT_REST_STEP_SECONDS,
  WORKOUT_SET_TYPE,
} from './ActiveWorkoutView.constants';
import { formatWorkoutSeconds } from './ActiveWorkoutView.helpers';
import { styles } from './ActiveWorkoutView.styles';
import type { ActiveWorkoutViewProps } from './ActiveWorkoutViewInterface';

export function ActiveWorkoutView({ routineId }: ActiveWorkoutViewProps) {
  useKeepAwake();
  const { tokens } = useAppTheme();
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const vm = useActiveWorkout(routineId);
  const [discardOpen, setDiscardOpen] = useState(false);
  const isEs = i18n.language !== APP_LANG.EN;

  return (
    <View style={[styles.screen, { backgroundColor: tokens.bg, paddingTop: insets.top }]}>
      <View style={[styles.header, { backgroundColor: tokens.surface, borderBottomColor: tokens.border }]}>
        <Pressable
          onPress={() => router.back()}
          accessibilityLabel={t('workout.minimize')}
          style={[styles.minBtn, { backgroundColor: tokens.elevated }]}>
          <ChevronDown size={20} color={tokens.text} />
        </Pressable>

        <View style={styles.headerCenter}>
          <Text numberOfLines={1} style={[styles.headerTitle, { color: tokens.text }]}>
            {vm.routineName}
          </Text>
          <Text style={[styles.elapsed, { color: tokens.textBrand }]}>{formatWorkoutSeconds(vm.elapsedSec)}</Text>
        </View>

        <View style={styles.headerRight}>
          <Pressable
            onPress={() => setDiscardOpen(true)}
            accessibilityLabel={isEs ? 'Descartar entrenamiento' : 'Discard workout'}
            style={[styles.discardBtn, { backgroundColor: tokens.softDanger }]}>
            <Trash2 size={16} color={tokens.textDanger} />
          </Pressable>
          <Pressable onPress={vm.finishWorkout} style={[styles.finishBtn, { backgroundColor: tokens.brandPrimary }]}>
            <Text style={[styles.finishText, { color: tokens.onBrandPrimary }]}>{t('workout.finish')}</Text>
          </Pressable>
        </View>
      </View>

      {vm.restSec > 0 ? (
        <View style={[styles.restBanner, { backgroundColor: tokens.softAccent, borderBottomColor: tokens.border }]}>
          <View style={styles.restLeft}>
            <Clock size={16} color={tokens.textAccent} />
            <View>
              <Text style={[styles.restLabel, { color: tokens.textAccent }]}>{t('workout.restTimer')}</Text>
              <Text style={[styles.restValue, { color: tokens.text }]}>{formatWorkoutSeconds(vm.restSec)}</Text>
            </View>
          </View>
          <View style={styles.restControls}>
            <Pressable
              onPress={() => vm.adjustRest(-WORKOUT_REST_STEP_SECONDS)}
              style={[styles.restChip, { backgroundColor: tokens.surface }]}>
              <Text style={[styles.restChipText, { color: tokens.text }]}>-{WORKOUT_REST_STEP_SECONDS}s</Text>
            </Pressable>
            <Pressable
              onPress={() => vm.adjustRest(WORKOUT_REST_STEP_SECONDS)}
              style={[styles.restChip, { backgroundColor: tokens.surface }]}>
              <Text style={[styles.restChipText, { color: tokens.text }]}>+{WORKOUT_REST_STEP_SECONDS}s</Text>
            </Pressable>
            <Pressable onPress={vm.skipRest} style={styles.skipChip}>
              <Text style={styles.skipText}>{t('workout.skip')}</Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + SPACING.xxl }]}>
        {vm.exercises.map((ex, exIdx) => {
          let workingNum = 0;
          return (
            <Card key={ex.exerciseId}>
              <View style={styles.exHeader}>
                <Text style={[styles.exName, { color: tokens.text }]}>{ex.name}</Text>
                <View style={[styles.rangePill, { backgroundColor: tokens.softAccent }]}>
                  <Text style={[styles.rangeText, { color: tokens.textAccent }]}>
                    {ex.repRangeMin}–{ex.repRangeMax} reps
                  </Text>
                </View>
              </View>

              {ex.overload.action !== OVERLOAD_ACTION.BASELINE ? (
                <View style={[styles.tipBanner, { backgroundColor: tokens.softBrand }]}>
                  <Zap size={14} color={tokens.textBrand} />
                  <Text style={[styles.tipText, { color: tokens.textBrand }]}>
                    {ex.overload.action === OVERLOAD_ACTION.INCREASE_WEIGHT
                      ? t('workout.overloadIncreaseWeight', {
                          weight: ex.overload.suggestedWeightKg,
                          unit: vm.unitWeight,
                          min: ex.repRangeMin,
                          max: ex.repRangeMax,
                        })
                      : t('workout.overloadAddReps', {
                          weight: ex.overload.suggestedWeightKg,
                          unit: vm.unitWeight,
                        })}
                  </Text>
                </View>
              ) : null}

              <View style={styles.colHeader}>
                <Text style={[styles.colIdx, { color: tokens.muted }]}>#</Text>
                <Text style={[styles.colFlex, { color: tokens.muted }]}>
                  {t('workout.weight')} ({vm.unitWeight})
                </Text>
                <Text style={[styles.colFlex, { color: tokens.muted }]}>{t('workout.reps')}</Text>
                <Text style={[styles.colOk, { color: tokens.muted }]}>OK</Text>
              </View>

              <View style={styles.setsList}>
                {ex.sets.map((s, sIdx) => {
                  const isWarmup = s.type === WORKOUT_SET_TYPE.WARMUP;
                  const label = isWarmup ? WORKOUT_SET_TYPE.WARMUP : String(++workingNum);
                  return (
                    <View
                      key={sIdx}
                      style={[styles.setRow, { backgroundColor: s.done ? tokens.softBrand : tokens.elevated }]}>
                      <View style={[styles.setBadge, { backgroundColor: isWarmup ? tokens.softWarm : tokens.inputBg }]}>
                        <Text style={[styles.setBadgeText, { color: isWarmup ? tokens.textWarm : tokens.text }]}>
                          {label}
                        </Text>
                      </View>
                      <TextInput
                        value={s.weight}
                        onChangeText={(val) => vm.updateSetField(exIdx, sIdx, 'weight', val)}
                        keyboardType="decimal-pad"
                        style={[styles.input, { backgroundColor: tokens.inputBg, borderColor: tokens.inputBorder, color: tokens.text }]}
                      />
                      <TextInput
                        value={s.reps}
                        onChangeText={(val) => vm.updateSetField(exIdx, sIdx, 'reps', val)}
                        keyboardType="number-pad"
                        style={[styles.input, { backgroundColor: tokens.inputBg, borderColor: tokens.inputBorder, color: tokens.text }]}
                      />
                      <Pressable
                        onPress={() => vm.toggleSetDone(exIdx, sIdx)}
                        accessibilityLabel={`Completar serie ${label}`}
                        style={[
                          styles.checkBtn,
                          {
                            backgroundColor: s.done ? tokens.brandPrimary : tokens.inputBg,
                            borderWidth: s.done ? 0 : 1,
                            borderColor: tokens.inputBorder,
                          },
                        ]}>
                        <Check size={18} color={s.done ? tokens.onBrandPrimary : tokens.muted} strokeWidth={2.5} />
                      </Pressable>
                    </View>
                  );
                })}
              </View>

              <Pressable onPress={() => vm.addSet(exIdx)} style={[styles.addBtn, { backgroundColor: tokens.elevated }]}>
                <Plus size={14} color={tokens.muted} />
                <Text style={[styles.addText, { color: tokens.muted }]}>{t('workout.addSet')}</Text>
              </Pressable>
            </Card>
          );
        })}
      </ScrollView>

      <FormBottomSheet
        visible={discardOpen}
        onClose={() => setDiscardOpen(false)}
        title={isEs ? '¿Descartar entrenamiento?' : 'Discard workout?'}
        subtitle={
          isEs
            ? 'No se guardará en tu historial ni sumará a tu racha.'
            : 'It will not be saved to your history or streak.'
        }
        maxHeightRatio={WORKOUT_DISCARD_SHEET_MAX_RATIO}
        footer={
          <View style={styles.sheetActions}>
            <Pressable
              onPress={() => setDiscardOpen(false)}
              style={[styles.sheetBtn, { backgroundColor: tokens.brandPrimary }]}>
              <Text style={[styles.sheetBtnText, { color: tokens.onBrandPrimary }]}>
                {isEs ? 'Seguir entrenando' : 'Keep training'}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setDiscardOpen(false);
                vm.discardWorkout();
              }}
              style={[styles.sheetBtn, { backgroundColor: tokens.softDanger }]}>
              <Text style={[styles.sheetBtnText, { color: tokens.textDanger }]}>
                {isEs ? 'Descartar sesión' : 'Discard session'}
              </Text>
            </Pressable>
          </View>
        }>
        <Text style={[styles.sheetBody, { color: tokens.muted }]}>
          {isEs
            ? 'Si solo quieres salir un momento sin perder tus series, usa la flecha de arriba a la izquierda para minimizar.'
            : 'If you just want to leave temporarily without losing your sets, tap the top-left arrow to minimize.'}
        </Text>
      </FormBottomSheet>
    </View>
  );
}
