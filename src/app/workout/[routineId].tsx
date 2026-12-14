import { useKeepAwake } from 'expo-keep-awake';
import { router, useLocalSearchParams } from 'expo-router';
import { Check, ChevronDown, Clock, Plus, Zap } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Card } from '@/components/atoms/Card';
import { useActiveWorkout } from '@/features/workouts/hooks/useActiveWorkout';
import { useAppTheme } from '@/theme/themeContext';
import { FONT_WEIGHT, RADIUS, SPACING, TOUCH_MIN } from '@/theme/tokens';

function formatSec(sec: number): string {
  return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
}

export default function ActiveWorkoutScreen() {
  useKeepAwake();
  const { routineId } = useLocalSearchParams<{ routineId: string }>();
  const { tokens } = useAppTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const vm = useActiveWorkout(routineId);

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
          <Text style={[styles.elapsed, { color: tokens.textBrand }]}>{formatSec(vm.elapsedSec)}</Text>
        </View>

        <Pressable onPress={vm.finishWorkout} style={[styles.finishBtn, { backgroundColor: tokens.brandPrimary }]}>
          <Text style={[styles.finishText, { color: tokens.onBrandPrimary }]}>{t('workout.finish')}</Text>
        </Pressable>
      </View>

      {vm.restSec > 0 ? (
        <View style={[styles.restBanner, { backgroundColor: tokens.softAccent, borderBottomColor: tokens.border }]}>
          <View style={styles.restLeft}>
            <Clock size={16} color={tokens.textAccent} />
            <View>
              <Text style={[styles.restLabel, { color: tokens.textAccent }]}>{t('workout.restTimer')}</Text>
              <Text style={[styles.restValue, { color: tokens.text }]}>{formatSec(vm.restSec)}</Text>
            </View>
          </View>
          <View style={styles.restControls}>
            <Pressable onPress={() => vm.adjustRest(-15)} style={[styles.restChip, { backgroundColor: tokens.surface }]}>
              <Text style={[styles.restChipText, { color: tokens.text }]}>-15s</Text>
            </Pressable>
            <Pressable onPress={() => vm.adjustRest(15)} style={[styles.restChip, { backgroundColor: tokens.surface }]}>
              <Text style={[styles.restChipText, { color: tokens.text }]}>+15s</Text>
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

              {ex.overload.action !== 'baseline' ? (
                <View style={[styles.tipBanner, { backgroundColor: tokens.softBrand }]}>
                  <Zap size={14} color={tokens.textBrand} />
                  <Text style={[styles.tipText, { color: tokens.textBrand }]}>
                    {ex.overload.action === 'increase_weight'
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
                  const label = s.type === 'W' ? 'W' : String(++workingNum);
                  return (
                    <View
                      key={sIdx}
                      style={[styles.setRow, { backgroundColor: s.done ? tokens.softBrand : tokens.elevated }]}>
                      <View style={[styles.setBadge, { backgroundColor: s.type === 'W' ? tokens.softWarm : tokens.inputBg }]}>
                        <Text style={[styles.setBadgeText, { color: s.type === 'W' ? tokens.textWarm : tokens.text }]}>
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
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, borderBottomWidth: 1, gap: SPACING.sm },
  minBtn: { width: TOUCH_MIN, height: TOUCH_MIN, borderRadius: RADIUS.md, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center' },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerTitle: { fontSize: 14, fontWeight: FONT_WEIGHT.title },
  elapsed: { fontSize: 13, fontWeight: FONT_WEIGHT.hero, fontVariant: ['tabular-nums'] },
  finishBtn: { height: TOUCH_MIN, paddingHorizontal: SPACING.lg, borderRadius: RADIUS.md, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center' },
  finishText: { fontSize: 13, fontWeight: FONT_WEIGHT.title },
  restBanner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm, borderBottomWidth: 1 },
  restLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  restLabel: { fontSize: 11, fontWeight: FONT_WEIGHT.medium },
  restValue: { fontSize: 15, fontWeight: FONT_WEIGHT.hero, fontVariant: ['tabular-nums'] },
  restControls: { flexDirection: 'row', gap: 6 },
  restChip: { height: 36, paddingHorizontal: 10, borderRadius: RADIUS.sm, justifyContent: 'center' },
  restChipText: { fontSize: 12, fontWeight: FONT_WEIGHT.title, fontVariant: ['tabular-nums'] },
  skipChip: { height: 36, paddingHorizontal: 12, borderRadius: RADIUS.sm, backgroundColor: '#0284C7', justifyContent: 'center' },
  skipText: { fontSize: 12, fontWeight: FONT_WEIGHT.title, color: '#FFFFFF' },
  body: { padding: SPACING.lg, gap: SPACING.lg },
  exHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  exName: { fontSize: 15, fontWeight: FONT_WEIGHT.title, flex: 1 },
  rangePill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.pill },
  rangeText: { fontSize: 11, fontWeight: FONT_WEIGHT.title, fontVariant: ['tabular-nums'] },
  tipBanner: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 8, borderRadius: RADIUS.md },
  tipText: { fontSize: 12, fontWeight: FONT_WEIGHT.medium, flex: 1 },
  colHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 4 },
  colIdx: { width: 42, fontSize: 11, fontWeight: FONT_WEIGHT.medium },
  colFlex: { flex: 1, fontSize: 11, fontWeight: FONT_WEIGHT.medium, textAlign: 'center' },
  colOk: { width: TOUCH_MIN, fontSize: 11, fontWeight: FONT_WEIGHT.medium, textAlign: 'center' },
  setsList: { gap: SPACING.sm },
  setRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, padding: 6, borderRadius: RADIUS.md },
  setBadge: { width: 36, height: TOUCH_MIN, borderRadius: RADIUS.sm, alignItems: 'center', justifyContent: 'center' },
  setBadgeText: { fontSize: 12, fontWeight: FONT_WEIGHT.title },
  input: { flex: 1, height: TOUCH_MIN, borderRadius: RADIUS.sm, borderWidth: 1, textAlign: 'center', fontSize: 14, fontWeight: FONT_WEIGHT.title, fontVariant: ['tabular-nums'] },
  checkBtn: { width: TOUCH_MIN, height: TOUCH_MIN, borderRadius: RADIUS.sm, alignItems: 'center', justifyContent: 'center' },
  addBtn: { height: TOUCH_MIN, borderRadius: RADIUS.md, borderCurve: 'continuous', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  addText: { fontSize: 13, fontWeight: FONT_WEIGHT.title },
});
