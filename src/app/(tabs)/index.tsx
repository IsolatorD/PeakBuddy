import { router } from 'expo-router';
import { Check, Clock, Droplets, Flame, Pencil, Play, Plus, Settings, Smile } from 'lucide-react-native';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Card } from '@/components/atoms/Card';
import { ProgressBar } from '@/components/atoms/ProgressBar';
import { PeakyMascot } from '@/components/atoms/PeakyMascot';
import { CheckInSheet } from '@/features/today/components/CheckInSheet';
import { StepsEditSheet } from '@/features/today/components/StepsEditSheet';
import { useTodayDashboard } from '@/features/today/hooks/useTodayDashboard';
import { useAppTheme } from '@/theme/themeContext';
import { FONT_WEIGHT, RADIUS, SPACING, TOUCH_MIN } from '@/theme/tokens';

const FASTING_PHASE_KEYS = {
  digestion: 'nutrition.phaseDigestion',
  glycogen: 'nutrition.phaseGlycogen',
  fat_burn: 'nutrition.phaseFatBurn',
  autophagy: 'nutrition.phaseAutophagy',
} as const;

export default function TodayScreen() {
  const { tokens } = useAppTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const vm = useTodayDashboard();
  const [checkInOpen, setCheckInOpen] = useState(false);
  const [stepsEditOpen, setStepsEditOpen] = useState(false);

  return (
    <>
    <ScrollView
      style={[styles.screen, { backgroundColor: tokens.bg }]}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[
        styles.content,
        { paddingTop: process.env.EXPO_OS === 'android' ? insets.top + SPACING.md : SPACING.md },
      ]}>
      <View style={styles.rowBetween}>
        <View>
          <Text style={[styles.heroTitle, { color: tokens.text }]}>
            {t('today.greeting', { name: vm.profile.display_name })}
          </Text>
          <Text style={[styles.subtitle, { color: tokens.muted }]}>{t('today.subtitle')}</Text>
        </View>
        <View style={styles.inlineRow}>
          <Pressable
            onPress={() => setCheckInOpen(true)}
            accessibilityLabel="Check-in diario"
            style={[styles.iconButton, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
            <Smile size={19} color={tokens.textBrand} />
          </Pressable>
          <Pressable
            onPress={() => router.push('/settings')}
            accessibilityLabel={t('settings.title')}
            style={[styles.iconButton, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
            <Settings size={19} color={tokens.text} />
          </Pressable>
        </View>
      </View>

      <Pressable onPress={vm.onTapPeaky}>
        <Card>
          <View style={styles.peakyRow}>
            <PeakyMascot size={64} mood={vm.weeklyDone >= vm.profile.weekly_workout_target ? 'celebrate' : 'happy'} />
            <View style={[styles.bubble, { backgroundColor: tokens.elevated }]}>
              <View style={styles.rowBetween}>
                <Text style={[styles.smallBold, { color: tokens.textBrand }]}>Peaky</Text>
                <Text style={[styles.tinyText, { color: tokens.muted }]}>{t('today.tapPeaky')}</Text>
              </View>
              <Text style={[styles.bodyText, { color: tokens.text }]}>{vm.peakyMessage}</Text>
            </View>
          </View>

          <View style={styles.weekBlock}>
            <View style={styles.rowBetween}>
              <View style={styles.inlineRow}>
                <Flame size={15} color={tokens.textWarm} />
                <Text style={[styles.smallMuted, { color: tokens.muted }]}>{t('today.weeklyStreak')}</Text>
              </View>
              <Text style={[styles.tabularBold, { color: tokens.textBrand }]}>
                {vm.weeklyDone} / {vm.profile.weekly_workout_target}
              </Text>
            </View>
            <View style={styles.rowBetween}>
              {vm.weekLabels.map((label, idx) => {
                const done = vm.trainedWeekdays.includes(idx);
                const isToday = idx === vm.todayWeekdayIndex;
                return (
                  <View
                    key={idx}
                    style={[
                      styles.dayDot,
                      {
                        backgroundColor: done ? tokens.brandPrimary : tokens.elevated,
                        borderWidth: isToday && !done ? 1.5 : 0,
                        borderColor: isToday ? tokens.brandPrimary : 'transparent',
                      },
                    ]}>
                    {done ? (
                      <Check size={15} color={tokens.onBrandPrimary} strokeWidth={2.5} />
                    ) : (
                      <Text style={[styles.smallBold, { color: isToday ? tokens.textBrand : tokens.muted }]}>
                        {label}
                      </Text>
                    )}
                  </View>
                );
              })}
            </View>
          </View>
        </Card>
      </Pressable>

      <Card>
        <View>
          <Text style={[styles.smallBold, { color: tokens.textAccent }]}>{t('today.nextWorkout')}</Text>
          <Text style={[styles.cardTitle, { color: tokens.text }]}>
            {vm.firstRoutine?.name ?? 'Push A — Pecho y Hombro'}
          </Text>
          <Text style={[styles.smallMuted, { color: tokens.muted }]}>{vm.firstRoutine?.description ?? 'Hipertrofia'}</Text>
        </View>
        <View style={styles.ctaRow}>
          <Pressable
            onPress={() => router.push(`/workout/${vm.firstRoutine?.id ?? 'rt-push-a'}`)}
            style={[styles.primaryCta, { backgroundColor: tokens.brandPrimary }]}>
            <Play size={15} color={tokens.onBrandPrimary} fill={tokens.onBrandPrimary} />
            <Text style={[styles.ctaText, { color: tokens.onBrandPrimary }]}>{t('today.startWorkout')}</Text>
          </Pressable>
          <Pressable
            onPress={() => router.push('/workout/free')}
            style={[styles.secondaryCta, { backgroundColor: tokens.elevated }]}>
            <Plus size={15} color={tokens.text} />
            <Text style={[styles.ctaText, { color: tokens.text }]}>{t('today.freeWorkout')}</Text>
          </Pressable>
        </View>
      </Card>

      <View style={styles.splitRow}>
        <Pressable onPress={() => router.push('/(tabs)/nutrition')} style={styles.flex1}>
          <Card style={[styles.flex1, styles.compactCard]}>
            <View style={styles.inlineRow}>
              <Clock size={15} color={tokens.textWarm} />
              <Text style={[styles.smallBold, { color: tokens.textWarm }]}>
                {vm.fasting?.protocol ?? vm.profile.default_fasting_protocol}
              </Text>
            </View>
            <Text style={[styles.kpiValue, { color: tokens.text }]}>
              {vm.fasting ? `${vm.fastingHours.toFixed(1)}h` : '0.0h'}
            </Text>
            <Text style={[styles.smallMuted, { color: tokens.muted }]}>
              {vm.fasting ? t(FASTING_PHASE_KEYS[vm.fastingPhase]) : t('today.fastingOff')}
            </Text>
          </Card>
        </Pressable>

        <Card style={[styles.flex1, styles.compactCard]}>
          <View style={styles.rowBetween}>
            <View style={styles.inlineRow}>
              <Droplets size={15} color={tokens.textAccent} />
              <Text style={[styles.smallBold, { color: tokens.textAccent }]}>{t('today.water')}</Text>
            </View>
            <Text style={[styles.tabularBold, { color: tokens.textAccent }]}>{vm.waterPct}%</Text>
          </View>
          <Text style={[styles.kpiSmall, { color: tokens.text }]}>
            {vm.waterMl} <Text style={{ color: tokens.muted, fontWeight: FONT_WEIGHT.regular }}>/ {vm.profile.daily_water_ml_target}</Text>
          </Text>
          <Pressable onPress={vm.onAddWater} style={[styles.waterBtn, { backgroundColor: tokens.softAccent }]}>
            <Text style={[styles.smallBold, { color: tokens.textAccent }]}>+ 250 ml</Text>
          </Pressable>
        </Card>
      </View>

      <Pressable onPress={() => router.push('/(tabs)/nutrition')}>
        <Card>
          <View style={styles.rowBetween}>
            <Text style={[styles.smallBold, { color: tokens.text }]}>{t('today.calories')}</Text>
            <Text style={[styles.tabularBold, { color: tokens.text }]}>
              {vm.nutrition.calories} <Text style={{ color: tokens.muted, fontWeight: FONT_WEIGHT.regular }}>/ {vm.profile.daily_calorie_target} kcal</Text>
            </Text>
          </View>
          <ProgressBar percent={vm.calPct} />
          <View style={styles.rowBetween}>
            <Text style={[styles.smallMuted, { color: tokens.muted }]}>P <Text style={{ color: tokens.text, fontWeight: FONT_WEIGHT.title }}>{vm.nutrition.protein}g</Text></Text>
            <Text style={[styles.smallMuted, { color: tokens.muted }]}>C <Text style={{ color: tokens.text, fontWeight: FONT_WEIGHT.title }}>{vm.nutrition.carbs}g</Text></Text>
            <Text style={[styles.smallMuted, { color: tokens.muted }]}>G <Text style={{ color: tokens.text, fontWeight: FONT_WEIGHT.title }}>{vm.nutrition.fat}g</Text></Text>
          </View>
        </Card>
      </Pressable>

      <Pressable onPress={() => setStepsEditOpen(true)}>
        <Card>
          <View style={styles.rowBetween}>
            <Text style={[styles.smallBold, { color: tokens.text }]}>{t('today.stepsAndGoals')}</Text>
            <View style={styles.inlineRow}>
              <Text style={[styles.tabularBold, { color: tokens.textBrand }]}>
                {vm.activity.steps_count.toLocaleString()} / {vm.profile.daily_steps_target.toLocaleString()}
              </Text>
              <Pencil size={13} color={tokens.muted} />
            </View>
          </View>
          <View style={styles.splitRow}>
            <View style={[styles.statPill, { backgroundColor: tokens.elevated }]}>
              <Text style={[styles.tinyText, { color: tokens.muted }]}>{t('today.move')}</Text>
              <Text style={[styles.tabularBold, { color: tokens.text }]}>{vm.activity.active_minutes}/{vm.profile.daily_move_minutes_target}m</Text>
            </View>
            <View style={[styles.statPill, { backgroundColor: tokens.elevated }]}>
              <Text style={[styles.tinyText, { color: tokens.muted }]}>{t('today.stretch')}</Text>
              <Text style={[styles.tabularBold, { color: tokens.text }]}>{vm.activity.stretch_minutes + vm.activity.breathing_minutes}/{vm.profile.daily_stretch_minutes_target}m</Text>
            </View>
            <View style={[styles.statPill, { backgroundColor: tokens.softWarm }]}>
              <Text style={[styles.tinyText, { color: tokens.textWarm }]}>MET</Text>
              <Text style={[styles.tabularBold, { color: tokens.textWarm }]}>{vm.activity.active_calories_burned} kcal</Text>
            </View>
          </View>
        </Card>
      </Pressable>
    </ScrollView>
    <CheckInSheet visible={checkInOpen} onClose={() => setCheckInOpen(false)} />
    <StepsEditSheet
      visible={stepsEditOpen}
      currentSteps={vm.activity.steps_count}
      targetSteps={vm.profile.daily_steps_target}
      onClose={() => setStepsEditOpen(false)}
    />
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.xxl + 16, gap: SPACING.lg },
  flex1: { flex: 1 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  inlineRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  heroTitle: { fontSize: 22, fontWeight: FONT_WEIGHT.hero },
  subtitle: { fontSize: 13, marginTop: 2 },
  iconButton: { width: TOUCH_MIN, height: TOUCH_MIN, borderRadius: RADIUS.md, borderCurve: 'continuous', borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  peakyRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  bubble: { flex: 1, borderRadius: RADIUS.lg, borderCurve: 'continuous', padding: SPACING.md, gap: 4 },
  bodyText: { fontSize: 13, lineHeight: 18 },
  weekBlock: { gap: SPACING.sm },
  dayDot: { width: 34, height: 34, borderRadius: RADIUS.pill, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontSize: 17, fontWeight: FONT_WEIGHT.hero, marginTop: 4 },
  ctaRow: { flexDirection: 'row', gap: SPACING.sm },
  primaryCta: { flex: 1, height: 48, borderRadius: RADIUS.lg, borderCurve: 'continuous', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  secondaryCta: { height: 48, paddingHorizontal: SPACING.lg, borderRadius: RADIUS.lg, borderCurve: 'continuous', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  ctaText: { fontSize: 13, fontWeight: FONT_WEIGHT.title },
  splitRow: { flexDirection: 'row', gap: SPACING.sm },
  compactCard: { gap: 8 },
  kpiValue: { fontSize: 18, fontWeight: FONT_WEIGHT.hero, fontVariant: ['tabular-nums'] },
  kpiSmall: { fontSize: 15, fontWeight: FONT_WEIGHT.hero, fontVariant: ['tabular-nums'] },
  waterBtn: { height: 38, borderRadius: RADIUS.md, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center' },
  statPill: { flex: 1, borderRadius: RADIUS.md, padding: SPACING.sm, alignItems: 'center', gap: 2 },
  smallBold: { fontSize: 12, fontWeight: FONT_WEIGHT.title },
  smallMuted: { fontSize: 12 },
  tinyText: { fontSize: 11 },
  tabularBold: { fontSize: 13, fontWeight: FONT_WEIGHT.hero, fontVariant: ['tabular-nums'] },
});
