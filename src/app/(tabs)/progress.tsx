import { type Href, router } from 'expo-router';
import { Camera, Trophy } from 'lucide-react-native';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Card } from '@/components/atoms/Card';
import { MonthlyCalendar } from '@/components/molecules/MonthlyCalendar';
import { MuscleHeatmap } from '@/components/molecules/MuscleHeatmap';
import { getRecentSessions, getTrainedDaysInMonth, getWeeklyCompletedSetsAndMeta } from '@/db/database';
import { useDbSnapshot } from '@/db/useDbSnapshot';
import { calculateMuscleVolume, type MuscleGroup } from '@/features/workouts/engine';
import { useAppTheme } from '@/theme/themeContext';
import { FONT_WEIGHT, RADIUS, SPACING } from '@/theme/tokens';

const MUSCLE_LABELS: Record<MuscleGroup, { es: string; en: string }> = {
  chest: { es: 'Pecho', en: 'Chest' },
  upper_back: { es: 'Espalda Alta', en: 'Upper Back' },
  lats: { es: 'Dorsales', en: 'Lats' },
  shoulders: { es: 'Hombros', en: 'Shoulders' },
  biceps: { es: 'Bíceps', en: 'Biceps' },
  triceps: { es: 'Tríceps', en: 'Triceps' },
  forearms: { es: 'Antebrazos', en: 'Forearms' },
  abs: { es: 'Core / Abdomen', en: 'Core / Abs' },
  quads: { es: 'Cuádriceps', en: 'Quads' },
  hamstrings: { es: 'Isquiotibiales', en: 'Hamstrings' },
  glutes: { es: 'Glúteos', en: 'Glutes' },
  calves: { es: 'Pantorrillas', en: 'Calves' },
  traps: { es: 'Trapecio', en: 'Traps' },
  lower_back: { es: 'Lumbar', en: 'Lower Back' },
};

const FRONT_CHIPS: MuscleGroup[] = ['chest', 'shoulders', 'biceps', 'abs', 'quads'];
const BACK_CHIPS: MuscleGroup[] = ['upper_back', 'lats', 'triceps', 'glutes', 'hamstrings', 'calves'];

export default function ProgressScreen() {
  const { tokens } = useAppTheme();
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();

  const now = new Date();
  const [side, setSide] = useState<'front' | 'back'>('front');
  const [selectedMuscle, setSelectedMuscle] = useState<MuscleGroup>('chest');
  const [selectedDay, setSelectedDay] = useState<number>(now.getDate());

  const { volume, recentSessions, trainedDays } = useDbSnapshot(() => {
    const { sets, metaMap } = getWeeklyCompletedSetsAndMeta();
    return {
      volume: calculateMuscleVolume(sets, metaMap),
      recentSessions: getRecentSessions(5),
      trainedDays: getTrainedDaysInMonth(now.getFullYear(), now.getMonth()),
    };
  });

  const currentSummary = volume[selectedMuscle];
  const statusColor =
    currentSummary.status === 'none'
      ? tokens.muted
      : currentSummary.status === 'low'
        ? tokens.textAccent
        : currentSummary.status === 'optimal'
          ? tokens.textBrand
          : tokens.textWarm;

  const statusText =
    currentSummary.status === 'none'
      ? t('progress.statusNone')
      : currentSummary.status === 'low'
        ? t('progress.statusLow')
        : currentSummary.status === 'optimal'
          ? t('progress.statusOptimal')
          : t('progress.statusHigh');

  const chips = side === 'front' ? FRONT_CHIPS : BACK_CHIPS;
  const lang = i18n.language === 'en' ? 'en' : 'es';

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: tokens.bg }}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{
        paddingTop: process.env.EXPO_OS === 'android' ? insets.top + SPACING.md : SPACING.md,
        paddingHorizontal: SPACING.lg,
        paddingBottom: SPACING.xxl + 16,
        gap: SPACING.lg,
      }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ fontSize: 22, fontWeight: FONT_WEIGHT.hero, color: tokens.text }}>{t('progress.title')}</Text>
        <View
          style={{
            flexDirection: 'row',
            backgroundColor: tokens.surface,
            borderRadius: RADIUS.md,
            borderWidth: 1,
            borderColor: tokens.border,
            padding: 3,
          }}>
          {(['front', 'back'] as const).map((s) => (
            <Pressable
              key={s}
              onPress={() => {
                setSide(s);
                setSelectedMuscle(s === 'front' ? 'chest' : 'upper_back');
              }}
              style={{
                paddingHorizontal: 12,
                paddingVertical: 6,
                borderRadius: RADIUS.sm,
                backgroundColor: side === s ? tokens.brandPrimary : 'transparent',
              }}>
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: FONT_WEIGHT.title,
                  color: side === s ? tokens.onBrandPrimary : tokens.muted,
                }}>
                {s === 'front' ? t('progress.front') : t('progress.back')}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* v1.1 Quick Tools: Strength Ranks + Body & Photos */}
      <View style={{ flexDirection: 'row', gap: SPACING.sm }}>
        <Pressable
          onPress={() => router.push('/ranks' as Href)}
          style={{
            flex: 1,
            height: 44,
            borderRadius: RADIUS.lg,
            backgroundColor: tokens.surface,
            borderWidth: 1,
            borderColor: tokens.border,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
          }}>
          <Trophy size={15} color={tokens.textWarm} />
          <Text style={{ fontSize: 12, fontWeight: FONT_WEIGHT.title, color: tokens.text }}>
            {lang === 'en' ? 'Strength Ranks' : 'Rangos'}
          </Text>
        </Pressable>
        <Pressable
          onPress={() => router.push('/body-progress' as Href)}
          style={{
            flex: 1,
            height: 44,
            borderRadius: RADIUS.lg,
            backgroundColor: tokens.surface,
            borderWidth: 1,
            borderColor: tokens.border,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
          }}>
          <Camera size={15} color={tokens.textBrand} />
          <Text style={{ fontSize: 12, fontWeight: FONT_WEIGHT.title, color: tokens.text }}>
            {lang === 'en' ? 'Body & Photos' : 'Medidas y Fotos'}
          </Text>
        </Pressable>
      </View>

      {/* Heatmap Card */}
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
        <Text style={{ fontSize: 14, fontWeight: FONT_WEIGHT.title, color: tokens.text }}>
          {t('progress.heatmapTitle')}
        </Text>

        <MuscleHeatmap side={side} volume={volume} selectedMuscle={selectedMuscle} onSelectMuscle={setSelectedMuscle} />

        {/* Accessible Legend */}
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 14 }}>
          {[
            { color: tokens.heatmap.none, label: t('progress.legendNone') },
            { color: tokens.heatmap.low, label: t('progress.legendLow') },
            { color: tokens.heatmap.optimal, label: t('progress.legendOptimal') },
            { color: tokens.heatmap.high, label: t('progress.legendHigh') },
          ].map((item) => (
            <View key={item.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              <View style={{ width: 9, height: 9, borderRadius: RADIUS.pill, backgroundColor: item.color }} />
              <Text style={{ fontSize: 11, color: tokens.muted }}>{item.label}</Text>
            </View>
          ))}
        </View>

        {/* Muscle Chips */}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 }}>
          {chips.map((m) => {
            const active = selectedMuscle === m;
            return (
              <Pressable
                key={m}
                onPress={() => setSelectedMuscle(m)}
                style={{
                  paddingHorizontal: 10,
                  paddingVertical: 6,
                  borderRadius: RADIUS.pill,
                  backgroundColor: active ? tokens.softBrand : tokens.elevated,
                }}>
                <Text style={{ fontSize: 12, fontWeight: FONT_WEIGHT.title, color: active ? tokens.textBrand : tokens.muted }}>
                  {MUSCLE_LABELS[m][lang]}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Inspector */}
        <View
          style={{
            backgroundColor: tokens.elevated,
            borderRadius: RADIUS.lg,
            padding: SPACING.md,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
          <View>
            <Text style={{ fontSize: 15, fontWeight: FONT_WEIGHT.hero, color: tokens.text }}>
              {MUSCLE_LABELS[selectedMuscle][lang]}
            </Text>
            <Text style={{ fontSize: 12, fontWeight: FONT_WEIGHT.title, color: statusColor, marginTop: 2 }}>
              {statusText}
            </Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={{ fontSize: 20, fontWeight: FONT_WEIGHT.hero, color: tokens.text, fontVariant: ['tabular-nums'] }}>
              {currentSummary.effectiveSets}
            </Text>
            <Text style={{ fontSize: 11, color: tokens.muted }}>{t('progress.effectiveSets')}</Text>
          </View>
        </View>
      </View>

      {/* Monthly Calendar */}
      <Card>
        <MonthlyCalendar
          year={now.getFullYear()}
          monthIndex0={now.getMonth()}
          trainedDays={trainedDays}
          selectedDay={selectedDay}
          language={lang}
          onSelectDay={setSelectedDay}
        />
      </Card>

      {/* Recent Sessions */}
      <View style={{ gap: SPACING.sm }}>
        <Text style={{ fontSize: 13, fontWeight: FONT_WEIGHT.title, color: tokens.muted, textTransform: 'uppercase' }}>
          {t('progress.recentHistory')}
        </Text>
        {recentSessions.length === 0 ? (
          <View
            style={{
              backgroundColor: tokens.surface,
              borderRadius: RADIUS.xl,
              borderWidth: 1,
              borderColor: tokens.border,
              padding: SPACING.lg,
            }}>
            <Text style={{ fontSize: 13, color: tokens.muted, lineHeight: 19 }}>{t('progress.emptyHistory')}</Text>
          </View>
        ) : (
          recentSessions.map((s) => (
            <View
              key={s.id}
              style={{
                backgroundColor: tokens.surface,
                borderRadius: RADIUS.xl,
                borderWidth: 1,
                borderColor: tokens.border,
                padding: SPACING.lg,
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 14, fontWeight: FONT_WEIGHT.title, color: tokens.text }}>{s.name}</Text>
                <Text style={{ fontSize: 12, color: tokens.muted, marginTop: 2, fontVariant: ['tabular-nums'] }}>
                  {Math.max(1, Math.round(s.duration_seconds / 60))} min · {Math.round(s.total_volume_kg)} kg
                </Text>
              </View>
              <View style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: RADIUS.pill, backgroundColor: tokens.softWarm }}>
                <Text style={{ fontSize: 12, fontWeight: FONT_WEIGHT.title, color: tokens.textWarm, fontVariant: ['tabular-nums'] }}>
                  ~{s.calories_burned} kcal
                </Text>
              </View>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}
