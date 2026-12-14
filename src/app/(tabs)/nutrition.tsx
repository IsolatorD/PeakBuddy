import { router } from 'expo-router';
import { Clock, Droplets, Leaf, Plus, Utensils } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

import { Card } from '@/components/atoms/Card';
import { ProgressBar } from '@/components/atoms/ProgressBar';
import { FASTING_PROTOCOLS, useNutritionToday } from '@/features/nutrition/hooks/useNutritionToday';
import { useAppTheme } from '@/theme/themeContext';
import { FONT_WEIGHT, RADIUS, SPACING, TOUCH_MIN } from '@/theme/tokens';

const FASTING_PHASE_KEYS = {
  digestion: 'nutrition.phaseDigestion',
  glycogen: 'nutrition.phaseGlycogen',
  fat_burn: 'nutrition.phaseFatBurn',
  autophagy: 'nutrition.phaseAutophagy',
} as const;

export default function NutritionScreen() {
  const { tokens } = useAppTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const vm = useNutritionToday();

  const macroRows = [
    { label: t('nutrition.protein'), val: vm.totals.protein, max: vm.profile.daily_protein_target, color: '#10B981' },
    { label: t('nutrition.carbs'), val: vm.totals.carbs, max: vm.profile.daily_carbs_target, color: '#0284C7' },
    { label: t('nutrition.fat'), val: vm.totals.fat, max: vm.profile.daily_fat_target, color: '#F59E0B' },
  ];

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: tokens.bg }]}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[
        styles.content,
        { paddingTop: process.env.EXPO_OS === 'android' ? insets.top + SPACING.md : SPACING.md },
      ]}>
      <Text style={[styles.heroTitle, { color: tokens.text }]}>{t('nutrition.title')}</Text>

      <Card>
        <View style={styles.rowWrap}>
          <View style={styles.inlineRow}>
            <Clock size={16} color={tokens.textWarm} />
            <Text style={[styles.cardTitle, { color: tokens.text }]}>{t('nutrition.fastingTitle')}</Text>
          </View>
          <View style={styles.chipRow}>
            {FASTING_PROTOCOLS.map((p) => {
              const active = (vm.fasting?.protocol ?? vm.selectedProtocol.label) === p.label;
              return (
                <Pressable
                  key={p.label}
                  onPress={() => vm.onSelectProtocol(p)}
                  style={[styles.protoChip, { backgroundColor: active ? '#F59E0B' : tokens.elevated }]}>
                  <Text style={[styles.protoText, { color: active ? '#1F1400' : tokens.muted }]}>{p.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.fastBody}>
          <View style={styles.ringWrap}>
            <Svg width={96} height={96} viewBox="0 0 96 96" style={styles.ringSvg}>
              <Circle cx="48" cy="48" r="40" stroke={tokens.elevated} strokeWidth={8} fill="none" />
              <Circle
                cx="48"
                cy="48"
                r="40"
                stroke="#F59E0B"
                strokeWidth={8}
                strokeLinecap="round"
                fill="none"
                strokeDasharray="251.2"
                strokeDashoffset={vm.dashOffset}
              />
            </Svg>
            <View style={styles.ringCenter}>
              <Text style={[styles.ringPct, { color: tokens.text }]}>{vm.fastPct}%</Text>
              <Text style={[styles.ringSub, { color: tokens.muted }]}>{vm.elapsedHours.toFixed(1)}h</Text>
            </View>
          </View>

          <View style={styles.fastInfo}>
            <View style={[styles.phasePill, { backgroundColor: tokens.softWarm }]}>
              <Text style={[styles.smallBold, { color: tokens.textWarm }]}>
                {vm.fasting ? t(FASTING_PHASE_KEYS[vm.phase]) : t('today.fastingOff')}
              </Text>
            </View>
            <Text style={[styles.smallMuted, { color: tokens.muted }]}>
              {t('nutrition.goalLabel', { hours: vm.targetHours, protocol: vm.fasting?.protocol ?? vm.selectedProtocol.label })}
            </Text>
            <Pressable
              onPress={vm.onToggleFast}
              style={[styles.actionBtn, { backgroundColor: vm.fasting ? tokens.elevated : '#F59E0B' }]}>
              <Text style={[styles.btnText, { color: vm.fasting ? tokens.text : '#1F1400' }]}>
                {vm.fasting ? t('nutrition.endFast') : t('nutrition.startFast')}
              </Text>
            </Pressable>
          </View>
        </View>
      </Card>

      <Card>
        <View style={styles.rowBetween}>
          <View style={styles.inlineRow}>
            <Leaf size={16} color={tokens.textBrand} />
            <Text style={[styles.cardTitle, { color: tokens.text }]}>{t('nutrition.calories')}</Text>
          </View>
          <Text style={[styles.tabularBold, { color: tokens.text }]}>
            {vm.totals.calories}{' '}
            <Text style={{ color: tokens.muted, fontWeight: FONT_WEIGHT.regular }}>/ {vm.profile.daily_calorie_target} kcal</Text>
          </Text>
        </View>

        {macroRows.map((m) => (
          <View key={m.label} style={styles.macroBlock}>
            <View style={styles.rowBetween}>
              <Text style={[styles.smallMuted, { color: tokens.muted }]}>{m.label}</Text>
              <Text style={[styles.tabularSmall, { color: tokens.text }]}>
                {m.val}g / {m.max}g
              </Text>
            </View>
            <ProgressBar percent={Math.round((m.val / m.max) * 100)} color={m.color} />
          </View>
        ))}

        <View style={styles.btnRow}>
          <Pressable onPress={() => router.push('/meal-logger')} style={[styles.flexBtn, { backgroundColor: tokens.elevated }]}>
            <Utensils size={14} color={tokens.text} />
            <Text style={[styles.smallBold, { color: tokens.text }]}>{t('nutrition.meals')}</Text>
          </Pressable>
          <Pressable onPress={vm.onQuickAdd} style={[styles.flexBtn, { backgroundColor: tokens.softBrand }]}>
            <Plus size={15} color={tokens.textBrand} />
            <Text style={[styles.smallBold, { color: tokens.textBrand }]}>+25g P · 280</Text>
          </Pressable>
        </View>
      </Card>

      <Card>
        <View style={styles.rowBetween}>
          <View style={styles.inlineRow}>
            <Droplets size={16} color={tokens.textAccent} />
            <Text style={[styles.cardTitle, { color: tokens.textAccent }]}>{t('nutrition.water')}</Text>
          </View>
          <Text style={[styles.tabularSmall, { color: tokens.text }]}>
            {vm.waterMl} ml · {vm.glassesFilled}/{vm.totalGlasses} {t('nutrition.glasses')}
          </Text>
        </View>

        <View style={styles.glassesRow}>
          {Array.from({ length: vm.totalGlasses }).map((_, i) => (
            <Pressable
              key={i}
              onPress={() => vm.onLogWater(250)}
              style={[
                styles.glass,
                { backgroundColor: tokens.elevated, borderColor: i < vm.glassesFilled ? '#0284C7' : tokens.border },
              ]}>
              <View style={[styles.glassFill, { height: i < vm.glassesFilled ? '85%' : '0%' }]} />
            </Pressable>
          ))}
        </View>

        <View style={styles.btnRow}>
          <Pressable onPress={() => vm.onLogWater(-250)} style={[styles.waterAction, { backgroundColor: tokens.elevated }]}>
            <Text style={[styles.btnText, { color: tokens.muted }]}>-250 ml</Text>
          </Pressable>
          <Pressable onPress={() => vm.onLogWater(250)} style={[styles.waterAction, { backgroundColor: tokens.softAccent }]}>
            <Text style={[styles.btnText, { color: tokens.textAccent }]}>+250 ml</Text>
          </Pressable>
          <Pressable onPress={() => vm.onLogWater(500)} style={[styles.waterAction, { backgroundColor: tokens.softAccent }]}>
            <Text style={[styles.btnText, { color: tokens.textAccent }]}>+500 ml</Text>
          </Pressable>
        </View>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.xxl + 16, gap: SPACING.lg },
  heroTitle: { fontSize: 22, fontWeight: FONT_WEIGHT.hero },
  cardTitle: { fontSize: 15, fontWeight: FONT_WEIGHT.title },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowWrap: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  inlineRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  chipRow: { flexDirection: 'row', gap: 6 },
  protoChip: { paddingHorizontal: 9, paddingVertical: 5, borderRadius: RADIUS.sm },
  protoText: { fontSize: 11, fontWeight: FONT_WEIGHT.title, fontVariant: ['tabular-nums'] },
  fastBody: { flexDirection: 'row', alignItems: 'center', gap: SPACING.lg },
  ringWrap: { width: 96, height: 96, alignItems: 'center', justifyContent: 'center' },
  ringSvg: { transform: [{ rotate: '-90deg' }] },
  ringCenter: { position: 'absolute', alignItems: 'center' },
  ringPct: { fontSize: 15, fontWeight: FONT_WEIGHT.hero, fontVariant: ['tabular-nums'] },
  ringSub: { fontSize: 11, fontVariant: ['tabular-nums'] },
  fastInfo: { flex: 1, gap: 8 },
  phasePill: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.pill },
  actionBtn: { height: TOUCH_MIN, borderRadius: RADIUS.lg, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center' },
  macroBlock: { gap: 4 },
  btnRow: { flexDirection: 'row', gap: SPACING.sm },
  flexBtn: { flex: 1, height: TOUCH_MIN, borderRadius: RADIUS.lg, borderCurve: 'continuous', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  glassesRow: { flexDirection: 'row', gap: 4 },
  glass: { flex: 1, height: 28, borderRadius: 8, borderWidth: 1, justifyContent: 'flex-end', overflow: 'hidden' },
  glassFill: { backgroundColor: '#38BDF8' },
  waterAction: { flex: 1, height: TOUCH_MIN, borderRadius: RADIUS.md, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center' },
  smallBold: { fontSize: 12, fontWeight: FONT_WEIGHT.title },
  smallMuted: { fontSize: 12 },
  btnText: { fontSize: 13, fontWeight: FONT_WEIGHT.title },
  tabularBold: { fontSize: 13, fontWeight: FONT_WEIGHT.hero, fontVariant: ['tabular-nums'] },
  tabularSmall: { fontSize: 12, fontWeight: FONT_WEIGHT.title, fontVariant: ['tabular-nums'] },
});
