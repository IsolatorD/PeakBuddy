import { type Href, router } from 'expo-router';
import {
  Beef,
  CheckCircle2,
  ChevronRight,
  Clock,
  Droplet,
  Droplets,
  Flame,
  Minus,
  Plus,
  Utensils,
  Wheat,
} from 'lucide-react-native';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

import { Card } from '@/components/atoms/Card';
import { DateStrip } from '@/components/molecules/DateStrip';
import { todayIso } from '@/db/database';
import { FastingDetailSheet } from '@/features/nutrition/components/FastingDetailSheet';
import { FastingEndSheet } from '@/features/nutrition/components/FastingEndSheet';
import { formatHoursMinutes } from '@/features/nutrition/fastingStats';
import { GLASS_SIZE_OPTIONS, useNutritionToday } from '@/features/nutrition/hooks/useNutritionToday';
import { useAppTheme } from '@/theme/themeContext';
import { FONT_WEIGHT, RADIUS, SPACING, TOUCH_MIN } from '@/theme/tokens';

const FASTING_PHASE_KEYS = {
  digestion: 'nutrition.phaseDigestion',
  glycogen: 'nutrition.phaseGlycogen',
  fat_burn: 'nutrition.phaseFatBurn',
  autophagy: 'nutrition.phaseAutophagy',
} as const;

const MINI_RING_CIRCUMFERENCE = 2 * Math.PI * 22;
const HERO_RING_CIRCUMFERENCE = 2 * Math.PI * 24;

export default function NutritionScreen() {
  const { tokens } = useAppTheme();
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const [selectedDateIso, setSelectedDateIso] = useState(todayIso());
  const vm = useNutritionToday(selectedDateIso);
  const [fastingDetailOpen, setFastingDetailOpen] = useState(false);
  const [endSheetOpen, setEndSheetOpen] = useState(false);
  const isEs = i18n.language !== 'en';

  const calPct = Math.min(100, Math.round((vm.totals.calories / vm.profile.daily_calorie_target) * 100));
  const calOffset = HERO_RING_CIRCUMFERENCE - (HERO_RING_CIRCUMFERENCE * calPct) / 100;

  const macroCards = [
    {
      key: 'protein',
      label: t('nutrition.protein'),
      val: vm.totals.protein,
      max: vm.profile.daily_protein_target,
      color: '#10B981',
      icon: <Beef size={13} color="#10B981" />,
    },
    {
      key: 'carbs',
      label: t('nutrition.carbs'),
      val: vm.totals.carbs,
      max: vm.profile.daily_carbs_target,
      color: '#F59E0B',
      icon: <Wheat size={13} color="#F59E0B" />,
    },
    {
      key: 'fat',
      label: t('nutrition.fat'),
      val: vm.totals.fat,
      max: vm.profile.daily_fat_target,
      color: '#0284C7',
      icon: <Droplet size={13} color="#0284C7" />,
    },
  ];

  const waterTargetLiters = (vm.profile.daily_water_ml_target / 1000).toFixed(1);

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
          <Text style={[styles.heroTitle, { color: tokens.text }]}>{t('nutrition.title')}</Text>
          <Pressable
            onPress={() => setFastingDetailOpen(true)}
            style={[styles.streakPill, { backgroundColor: tokens.softWarm }]}>
            <Flame size={13} color={tokens.textWarm} />
            <Text style={[styles.streakText, { color: tokens.textWarm }]}>
              {vm.fastingStats.currentStreak}{' '}
              {isEs ? (vm.fastingStats.currentStreak === 1 ? 'día' : 'días') : 'd'}
            </Text>
          </Pressable>
        </View>

        <DateStrip
          selectedDateIso={selectedDateIso}
          onSelectDate={setSelectedDateIso}
          statusByDate={vm.nutritionStatusByDate}
          language={isEs ? 'es' : 'en'}
        />

        {/* Calories Hero Card */}
        <Card>
          <View style={styles.rowBetween}>
            <View>
              <View style={styles.calRow}>
                <Text style={[styles.calBig, { color: tokens.text }]}>
                  {vm.totals.calories.toLocaleString()}
                </Text>
                <Text style={[styles.calTarget, { color: tokens.muted }]}>
                  / {vm.profile.daily_calorie_target.toLocaleString()} kcal
                </Text>
              </View>
              <Text style={[styles.smallMuted, { color: tokens.muted }]}>
                {calPct}% {isEs ? 'de tu meta diaria' : 'of daily target'}
              </Text>
            </View>

            <View style={styles.heroRingWrap}>
              <Svg width={58} height={58} viewBox="0 0 58 58" style={styles.ringSvg}>
                <Circle cx="29" cy="29" r="24" stroke={tokens.elevated} strokeWidth={5} fill="none" />
                <Circle
                  cx="29"
                  cy="29"
                  r="24"
                  stroke={tokens.brandPrimary}
                  strokeWidth={5}
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={`${HERO_RING_CIRCUMFERENCE}`}
                  strokeDashoffset={calOffset}
                />
              </Svg>
              <View style={styles.ringCenter}>
                <Flame size={17} color={tokens.textBrand} />
              </View>
            </View>
          </View>

          <View style={styles.btnRow}>
            <Pressable
              onPress={() => router.push(`/meal-logger?date=${selectedDateIso}` as Href)}
              style={[styles.flexBtn, { backgroundColor: tokens.elevated }]}>
              <Utensils size={14} color={tokens.text} />
              <Text style={[styles.smallBold, { color: tokens.text }]}>{t('nutrition.meals')}</Text>
            </Pressable>
            <Pressable onPress={vm.onQuickAdd} style={[styles.flexBtn, { backgroundColor: tokens.softBrand }]}>
              <Plus size={15} color={tokens.textBrand} />
              <Text style={[styles.smallBold, { color: tokens.textBrand }]}>+25g P · 280</Text>
            </Pressable>
          </View>
        </Card>

        {/* 3 Macro Ring Cards */}
        <View style={styles.macroGrid}>
          {macroCards.map((m) => {
            const pct = Math.min(100, Math.round((m.val / Math.max(1, m.max)) * 100));
            const offset = MINI_RING_CIRCUMFERENCE - (MINI_RING_CIRCUMFERENCE * pct) / 100;
            return (
              <Card key={m.key} style={styles.macroCard}>
                <Text style={[styles.macroVal, { color: tokens.text }]}>
                  {m.val}g
                  <Text style={[styles.macroMax, { color: tokens.muted }]}> / {m.max}g</Text>
                </Text>
                <Text style={[styles.smallMuted, { color: tokens.muted }]} numberOfLines={1}>
                  {m.label}
                </Text>
                <View style={styles.miniRingWrap}>
                  <Svg width={54} height={54} viewBox="0 0 54 54" style={styles.ringSvg}>
                    <Circle cx="27" cy="27" r="22" stroke={tokens.elevated} strokeWidth={4.5} fill="none" />
                    <Circle
                      cx="27"
                      cy="27"
                      r="22"
                      stroke={m.color}
                      strokeWidth={4.5}
                      strokeLinecap="round"
                      fill="none"
                      strokeDasharray={`${MINI_RING_CIRCUMFERENCE}`}
                      strokeDashoffset={offset}
                    />
                  </Svg>
                  <View style={styles.ringCenter}>
                    {m.icon}
                    <Text style={[styles.miniRingPct, { color: m.color }]}>{pct}%</Text>
                  </View>
                </View>
              </Card>
            );
          })}
        </View>

        {/* Water Card (Healthy Buddy style with + glass & size selector) */}
        <Card>
          <View style={styles.rowBetween}>
            <View style={styles.inlineRow}>
              <Droplets size={16} color={tokens.textAccent} />
              <Text style={[styles.cardTitle, { color: tokens.text }]}>{t('nutrition.water')}</Text>
            </View>
            <Text style={[styles.tabularSmall, { color: tokens.muted }]}>
              {vm.waterMl} ml {isEs ? 'de' : 'of'} {waterTargetLiters} L
            </Text>
          </View>

          <View style={styles.glassesWrap}>
            {Array.from({ length: vm.totalGlasses }).map((_, i) => (
              <Pressable
                key={i}
                onPress={() => vm.onLogWater(vm.glassSizeMl)}
                style={[
                  styles.glass,
                  {
                    backgroundColor: tokens.elevated,
                    borderColor: i < vm.glassesFilled ? '#0284C7' : tokens.border,
                  },
                ]}>
                <View style={[styles.glassFill, { height: i < vm.glassesFilled ? '85%' : '0%' }]} />
              </Pressable>
            ))}
            <Pressable
              onPress={() => vm.onLogWater(vm.glassSizeMl)}
              accessibilityLabel={`+${vm.glassSizeMl} ml`}
              style={[styles.addGlass, { borderColor: tokens.textAccent, backgroundColor: tokens.softAccent }]}>
              <Plus size={14} color={tokens.textAccent} />
            </Pressable>
          </View>

          <View style={styles.waterFooter}>
            <View style={styles.sizeRow}>
              {GLASS_SIZE_OPTIONS.map((sz) => {
                const active = vm.glassSizeMl === sz;
                return (
                  <Pressable
                    key={sz}
                    onPress={() => vm.onSelectGlassSize(sz)}
                    style={[
                      styles.sizeChip,
                      { backgroundColor: active ? tokens.softAccent : tokens.elevated },
                    ]}>
                    <Text
                      style={[
                        styles.sizeChipText,
                        { color: active ? tokens.textAccent : tokens.muted },
                      ]}>
                      {sz}ml
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Pressable
              onPress={() => vm.onLogWater(-vm.glassSizeMl)}
              accessibilityLabel={`-${vm.glassSizeMl} ml`}
              style={[styles.minusBtn, { backgroundColor: tokens.elevated }]}>
              <Minus size={14} color={tokens.muted} />
            </Pressable>
          </View>
        </Card>

        {/* Fasting Card (opens full FastingDetailSheet) */}
        <Pressable onPress={() => setFastingDetailOpen(true)}>
          <Card>
            <View style={styles.rowBetween}>
              <View style={styles.inlineRow}>
                <Clock size={16} color={tokens.textWarm} />
                <Text style={[styles.cardTitle, { color: tokens.text }]}>
                  {t('nutrition.fastingTitle')} ({vm.fasting?.protocol ?? vm.selectedProtocol.label})
                </Text>
              </View>
              <ChevronRight size={16} color={tokens.muted} />
            </View>

            <View style={styles.fastCompactRow}>
              <View style={styles.fastCompactLeft}>
                <Text style={[styles.liveTimer, { color: tokens.text }]}>
                  {vm.fasting ? vm.elapsedFormatted : '00:00:00'}
                </Text>
                <Text style={[styles.smallMuted, { color: tokens.muted }]}>
                  {vm.fasting
                    ? `${t(FASTING_PHASE_KEYS[vm.phase])} · ${
                        vm.remainingMinutes > 0
                          ? isEs
                            ? `Faltan ${formatHoursMinutes(vm.remainingMinutes)}`
                            : `${formatHoursMinutes(vm.remainingMinutes)} left`
                          : isEs
                            ? '¡Meta cumplida!'
                            : 'Goal met!'
                      }`
                    : isEs
                      ? 'Toca para configurar hora de inicio y empezar'
                      : 'Tap to set start time & begin'}
                </Text>
              </View>

              <Pressable
                onPress={(e) => {
                  e.stopPropagation();
                  if (vm.fasting) setEndSheetOpen(true);
                  else setFastingDetailOpen(true);
                }}
                style={[
                  styles.fastMiniBtn,
                  { backgroundColor: vm.fasting ? tokens.elevated : '#F59E0B' },
                ]}>
                <Text style={[styles.smallBold, { color: vm.fasting ? tokens.text : '#1F1400' }]}>
                  {vm.fasting ? (isEs ? 'Terminar' : 'End') : isEs ? 'Iniciar' : 'Start'}
                </Text>
              </Pressable>
            </View>

            {vm.fastingStats.recentHistory.length > 0 ? (
              <View style={[styles.historyBlock, { borderTopColor: tokens.border }]}>
                <View style={styles.rowBetween}>
                  <Text style={[styles.historyTitle, { color: tokens.muted }]}>
                    {isEs ? 'Registro diario de ayuno' : 'Daily fasting log'}
                  </Text>
                  <Text style={[styles.tabularSmall, { color: tokens.textBrand }]}>
                    {vm.fastingStats.completedDaysCount} {isEs ? 'cumplidos' : 'met'}
                  </Text>
                </View>
                {vm.fastingStats.recentHistory.slice(0, 4).map((rec) => (
                  <View key={rec.dateIso} style={[styles.historyRow, { borderBottomColor: tokens.border }]}>
                    <View>
                      <Text style={[styles.tabularSmall, { color: tokens.text }]}>
                        {rec.dateIso} · {rec.protocol}
                      </Text>
                      <Text style={[styles.smallMuted, { color: tokens.muted }]}>
                        {formatHoursMinutes(rec.completedMinutes)} / {rec.targetHours}h
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.statusPill,
                        { backgroundColor: rec.goalMet ? tokens.softBrand : tokens.softWarm },
                      ]}>
                      {rec.goalMet ? <CheckCircle2 size={12} color={tokens.textBrand} /> : null}
                      <Text
                        style={[
                          styles.statusText,
                          { color: rec.goalMet ? tokens.textBrand : tokens.textWarm },
                        ]}>
                        {rec.goalMet
                          ? isEs
                            ? 'Cumplido'
                            : 'Goal met'
                          : isEs
                            ? `Faltó ${formatHoursMinutes(rec.missingMinutes)}`
                            : `${formatHoursMinutes(rec.missingMinutes)} short`}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            ) : null}
          </Card>
        </Pressable>
      </ScrollView>

      <FastingDetailSheet
        visible={fastingDetailOpen}
        onClose={() => setFastingDetailOpen(false)}
        fasting={vm.fasting}
        fastingStats={vm.fastingStats}
        selectedProtocol={vm.selectedProtocol}
        elapsedSeconds={vm.elapsedSeconds}
        elapsedFormatted={vm.elapsedFormatted}
        remainingMinutes={vm.remainingMinutes}
        targetHours={vm.targetHours}
        fastPct={vm.fastPct}
        phase={vm.phase}
        onSelectProtocol={vm.onSelectProtocol}
        onStartFast={vm.onStartFast}
        onUpdateStartTime={vm.onUpdateFastingStartTime}
        onRequestEndFast={() => {
          setFastingDetailOpen(false);
          setTimeout(() => setEndSheetOpen(true), 220);
        }}
      />

      <FastingEndSheet
        visible={endSheetOpen && Boolean(vm.fasting)}
        protocol={vm.fasting?.protocol ?? vm.selectedProtocol.label}
        targetHours={vm.targetHours}
        elapsedSeconds={vm.elapsedSeconds}
        onContinue={() => setEndSheetOpen(false)}
        onConfirmEnd={() => {
          setEndSheetOpen(false);
          vm.onConfirmEndFast();
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.xxl + 24, gap: SPACING.md },
  heroTitle: { fontSize: 22, fontWeight: FONT_WEIGHT.hero },
  cardTitle: { fontSize: 15, fontWeight: FONT_WEIGHT.title },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  inlineRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  streakPill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: RADIUS.pill },
  streakText: { fontSize: 12, fontWeight: FONT_WEIGHT.title, fontVariant: ['tabular-nums'] },
  calRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  calBig: { fontSize: 28, fontWeight: FONT_WEIGHT.hero, fontVariant: ['tabular-nums'] },
  calTarget: { fontSize: 13, fontVariant: ['tabular-nums'] },
  heroRingWrap: { width: 58, height: 58, alignItems: 'center', justifyContent: 'center' },
  ringSvg: { transform: [{ rotate: '-90deg' }] },
  ringCenter: { position: 'absolute', alignItems: 'center', justifyContent: 'center', gap: 1 },
  btnRow: { flexDirection: 'row', gap: SPACING.sm },
  flexBtn: { flex: 1, height: TOUCH_MIN, borderRadius: RADIUS.lg, borderCurve: 'continuous', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  macroGrid: { flexDirection: 'row', gap: SPACING.sm },
  macroCard: { flex: 1, alignItems: 'center', paddingVertical: SPACING.md, paddingHorizontal: SPACING.xs, gap: 4 },
  macroVal: { fontSize: 14, fontWeight: FONT_WEIGHT.hero, fontVariant: ['tabular-nums'] },
  macroMax: { fontSize: 11, fontWeight: FONT_WEIGHT.regular },
  miniRingWrap: { width: 54, height: 54, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  miniRingPct: { fontSize: 10, fontWeight: FONT_WEIGHT.hero, fontVariant: ['tabular-nums'] },
  glassesWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  glass: { width: 26, height: 32, borderRadius: 7, borderWidth: 1, justifyContent: 'flex-end', overflow: 'hidden' },
  glassFill: { backgroundColor: '#38BDF8' },
  addGlass: { width: 26, height: 32, borderRadius: 7, borderWidth: 1.5, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
  waterFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: SPACING.sm },
  sizeRow: { flexDirection: 'row', gap: 6, flex: 1 },
  sizeChip: { paddingHorizontal: 9, paddingVertical: 6, borderRadius: RADIUS.md },
  sizeChipText: { fontSize: 11, fontWeight: FONT_WEIGHT.title, fontVariant: ['tabular-nums'] },
  minusBtn: { width: 34, height: 30, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center' },
  fastCompactRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: SPACING.md },
  fastCompactLeft: { flex: 1, gap: 2 },
  liveTimer: { fontSize: 22, fontWeight: FONT_WEIGHT.hero, fontVariant: ['tabular-nums'] },
  fastMiniBtn: { paddingHorizontal: 14, height: 38, borderRadius: RADIUS.md, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center' },
  historyBlock: { borderTopWidth: 1, paddingTop: SPACING.md, gap: SPACING.xs },
  historyTitle: { fontSize: 11, fontWeight: FONT_WEIGHT.title, textTransform: 'uppercase' },
  historyRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 7, borderBottomWidth: 1 },
  statusPill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 9, paddingVertical: 4, borderRadius: RADIUS.pill },
  statusText: { fontSize: 11, fontWeight: FONT_WEIGHT.title, fontVariant: ['tabular-nums'] },
  smallBold: { fontSize: 12, fontWeight: FONT_WEIGHT.title },
  smallMuted: { fontSize: 12 },
  tabularSmall: { fontSize: 12, fontWeight: FONT_WEIGHT.title, fontVariant: ['tabular-nums'] },
});
