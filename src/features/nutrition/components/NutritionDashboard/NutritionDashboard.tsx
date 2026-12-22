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
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

import { Card } from '@/components/atoms/Card';
import { DateStrip } from '@/components/molecules/DateStrip';
import { APP_LANG, PLATFORM_OS } from '@/constants/appConstants';
import { todayIso } from '@/db/database';
import { FastingDetailSheet } from '@/features/nutrition/components/FastingDetailSheet';
import { FastingEndSheet } from '@/features/nutrition/components/FastingEndSheet';
import { formatHoursMinutes } from '@/features/nutrition/fastingStats';
import { GLASS_SIZE_OPTIONS, useNutritionToday } from '@/features/nutrition/hooks/useNutritionToday';
import { useAppTheme } from '@/theme/themeContext';
import { SPACING } from '@/theme/tokens';

import {
  HERO_RING_CIRCUMFERENCE,
  MACRO_COLORS,
  MINI_RING_CIRCUMFERENCE,
  NUTRITION_FASTING_PHASE_KEYS,
} from './NutritionDashboard.constants';
import {
  computeClampedPercent,
  computeRingStrokeOffset,
  formatWaterLiters,
} from './NutritionDashboard.helpers';
import { styles } from './NutritionDashboard.styles';

export function NutritionDashboard() {
  const { tokens } = useAppTheme();
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const [selectedDateIso, setSelectedDateIso] = useState(todayIso());
  const vm = useNutritionToday(selectedDateIso);
  const [fastingDetailOpen, setFastingDetailOpen] = useState(false);
  const [endSheetOpen, setEndSheetOpen] = useState(false);
  const isEs = i18n.language !== APP_LANG.EN;

  const calPct = computeClampedPercent(vm.totals.calories, vm.profile.daily_calorie_target);
  const calOffset = computeRingStrokeOffset(calPct, HERO_RING_CIRCUMFERENCE);

  const macroCards = [
    {
      key: 'protein',
      label: t('nutrition.protein'),
      val: vm.totals.protein,
      max: vm.profile.daily_protein_target,
      color: MACRO_COLORS.PROTEIN,
      icon: <Beef size={13} color={MACRO_COLORS.PROTEIN} />,
    },
    {
      key: 'carbs',
      label: t('nutrition.carbs'),
      val: vm.totals.carbs,
      max: vm.profile.daily_carbs_target,
      color: MACRO_COLORS.CARBS,
      icon: <Wheat size={13} color={MACRO_COLORS.CARBS} />,
    },
    {
      key: 'fat',
      label: t('nutrition.fat'),
      val: vm.totals.fat,
      max: vm.profile.daily_fat_target,
      color: MACRO_COLORS.FAT,
      icon: <Droplet size={13} color={MACRO_COLORS.FAT} />,
    },
  ];

  const waterTargetLiters = formatWaterLiters(vm.profile.daily_water_ml_target);

  return (
    <>
      <ScrollView
        style={[styles.screen, { backgroundColor: tokens.bg }]}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[
          styles.content,
          { paddingTop: process.env.EXPO_OS === PLATFORM_OS.ANDROID ? insets.top + SPACING.md : SPACING.md },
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

        <View style={styles.macroGrid}>
          {macroCards.map((m) => {
            const pct = computeClampedPercent(m.val, m.max);
            const offset = computeRingStrokeOffset(pct, MINI_RING_CIRCUMFERENCE);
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
                    ? `${t(NUTRITION_FASTING_PHASE_KEYS[vm.phase])} · ${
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
