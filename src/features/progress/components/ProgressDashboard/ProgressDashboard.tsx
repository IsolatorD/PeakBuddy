import { type Href, router } from 'expo-router';
import { Camera, Trophy } from 'lucide-react-native';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Card } from '@/components/atoms/Card';
import { MonthlyCalendar } from '@/components/molecules/MonthlyCalendar';
import { MuscleHeatmap } from '@/components/molecules/MuscleHeatmap';
import { APP_LANG, PLATFORM_OS } from '@/constants/appConstants';
import { getRecentSessions, getTrainedDaysInMonth, getWeeklyCompletedSetsAndMeta } from '@/db/database';
import { useDbSnapshot } from '@/db/useDbSnapshot';
import { calculateMuscleVolume, type MuscleGroup } from '@/features/workouts/engine';
import { useAppTheme } from '@/theme/themeContext';
import { SPACING } from '@/theme/tokens';

import {
  BACK_MUSCLE_CHIPS,
  DEFAULT_MUSCLE_BY_SIDE,
  FRONT_MUSCLE_CHIPS,
  HEATMAP_SIDE,
  MUSCLE_LABELS,
} from './ProgressDashboard.constants';
import {
  formatSessionMinutes,
  getVolumeStatusColor,
  getVolumeStatusI18nKey,
} from './ProgressDashboard.helpers';
import { styles } from './ProgressDashboard.styles';

export function ProgressDashboard() {
  const { tokens } = useAppTheme();
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();

  const now = new Date();
  const [side, setSide] = useState<'front' | 'back'>(HEATMAP_SIDE.FRONT);
  const [selectedMuscle, setSelectedMuscle] = useState<MuscleGroup>(
    DEFAULT_MUSCLE_BY_SIDE[HEATMAP_SIDE.FRONT],
  );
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
  const statusColor = getVolumeStatusColor(currentSummary.status, {
    none: tokens.muted,
    low: tokens.textAccent,
    optimal: tokens.textBrand,
    high: tokens.textWarm,
  });
  const statusText = t(getVolumeStatusI18nKey(currentSummary.status));

  const chips = side === HEATMAP_SIDE.FRONT ? FRONT_MUSCLE_CHIPS : BACK_MUSCLE_CHIPS;
  const lang = i18n.language === APP_LANG.EN ? APP_LANG.EN : APP_LANG.ES;
  const isEn = lang === APP_LANG.EN;

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: tokens.bg }]}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[
        styles.content,
        { paddingTop: process.env.EXPO_OS === PLATFORM_OS.ANDROID ? insets.top + SPACING.md : SPACING.md },
      ]}>
      <View style={styles.headerRow}>
        <Text style={[styles.heroTitle, { color: tokens.text }]}>{t('progress.title')}</Text>
        <View style={[styles.sideToggle, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
          {([HEATMAP_SIDE.FRONT, HEATMAP_SIDE.BACK] as const).map((s) => (
            <Pressable
              key={s}
              onPress={() => {
                setSide(s);
                setSelectedMuscle(DEFAULT_MUSCLE_BY_SIDE[s]);
              }}
              style={[
                styles.sideBtn,
                { backgroundColor: side === s ? tokens.brandPrimary : 'transparent' },
              ]}>
              <Text style={[styles.sideText, { color: side === s ? tokens.onBrandPrimary : tokens.muted }]}>
                {s === HEATMAP_SIDE.FRONT ? t('progress.front') : t('progress.back')}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.toolsRow}>
        <Pressable
          onPress={() => router.push('/ranks' as Href)}
          style={[styles.toolBtn, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
          <Trophy size={15} color={tokens.textWarm} />
          <Text style={[styles.toolText, { color: tokens.text }]}>
            {isEn ? 'Strength Ranks' : 'Rangos'}
          </Text>
        </Pressable>
        <Pressable
          onPress={() => router.push('/body-progress' as Href)}
          style={[styles.toolBtn, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
          <Camera size={15} color={tokens.textBrand} />
          <Text style={[styles.toolText, { color: tokens.text }]}>
            {isEn ? 'Body & Photos' : 'Medidas y Fotos'}
          </Text>
        </Pressable>
      </View>

      <Card>
        <Text style={[styles.heatmapTitle, { color: tokens.text }]}>{t('progress.heatmapTitle')}</Text>

        <MuscleHeatmap
          side={side}
          volume={volume}
          selectedMuscle={selectedMuscle}
          onSelectMuscle={setSelectedMuscle}
        />

        <View style={styles.legendRow}>
          {[
            { color: tokens.heatmap.none, label: t('progress.legendNone') },
            { color: tokens.heatmap.low, label: t('progress.legendLow') },
            { color: tokens.heatmap.optimal, label: t('progress.legendOptimal') },
            { color: tokens.heatmap.high, label: t('progress.legendHigh') },
          ].map((item) => (
            <View key={item.label} style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: item.color }]} />
              <Text style={[styles.legendLabel, { color: tokens.muted }]}>{item.label}</Text>
            </View>
          ))}
        </View>

        <View style={styles.chipsWrap}>
          {chips.map((m) => {
            const active = selectedMuscle === m;
            return (
              <Pressable
                key={m}
                onPress={() => setSelectedMuscle(m)}
                style={[
                  styles.chip,
                  { backgroundColor: active ? tokens.softBrand : tokens.elevated },
                ]}>
                <Text style={[styles.chipText, { color: active ? tokens.textBrand : tokens.muted }]}>
                  {MUSCLE_LABELS[m][lang]}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={[styles.inspector, { backgroundColor: tokens.elevated }]}>
          <View>
            <Text style={[styles.inspectorTitle, { color: tokens.text }]}>
              {MUSCLE_LABELS[selectedMuscle][lang]}
            </Text>
            <Text style={[styles.inspectorStatus, { color: statusColor }]}>{statusText}</Text>
          </View>
          <View style={styles.inspectorRight}>
            <Text style={[styles.inspectorSets, { color: tokens.text }]}>{currentSummary.effectiveSets}</Text>
            <Text style={[styles.inspectorLabel, { color: tokens.muted }]}>{t('progress.effectiveSets')}</Text>
          </View>
        </View>
      </Card>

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

      <View style={styles.historySection}>
        <Text style={[styles.sectionLabel, { color: tokens.muted }]}>{t('progress.recentHistory')}</Text>
        {recentSessions.length === 0 ? (
          <Card>
            <Text style={[styles.emptyText, { color: tokens.muted }]}>{t('progress.emptyHistory')}</Text>
          </Card>
        ) : (
          recentSessions.map((s) => (
            <Card key={s.id} style={styles.sessionCard}>
              <View style={styles.flex1}>
                <Text style={[styles.sessionName, { color: tokens.text }]}>{s.name}</Text>
                <Text style={[styles.sessionMeta, { color: tokens.muted }]}>
                  {formatSessionMinutes(s.duration_seconds)} min · {Math.round(s.total_volume_kg)} kg
                </Text>
              </View>
              <View style={[styles.kcalPill, { backgroundColor: tokens.softWarm }]}>
                <Text style={[styles.kcalText, { color: tokens.textWarm }]}>~{s.calories_burned} kcal</Text>
              </View>
            </Card>
          ))
        )}
      </View>
    </ScrollView>
  );
}
