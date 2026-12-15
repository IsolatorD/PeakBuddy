import * as Haptics from 'expo-haptics';
import { type Href, router } from 'expo-router';
import { BookOpen, Edit3, Play, Plus, RefreshCw } from 'lucide-react-native';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Card } from '@/components/atoms/Card';
import { PeakyMascot } from '@/components/atoms/PeakyMascot';
import { DateStrip } from '@/components/molecules/DateStrip';
import { getWorkoutStatusByDate, listRoutines, todayIso } from '@/db/database';
import { useDbSnapshot } from '@/db/useDbSnapshot';
import { DisciplineLoggerSheet } from '@/features/workouts/components/DisciplineLoggerSheet';
import type { Discipline } from '@/features/workouts/engine';
import { useAppTheme } from '@/theme/themeContext';
import { FONT_WEIGHT, RADIUS, SPACING, TOUCH_MIN } from '@/theme/tokens';

const DISCIPLINES = ['Gym', 'CrossFit', 'Running', 'Natación', 'Ciclismo', 'Respiración', 'Estiramiento'];
const ROUTINE_DAYS_ES = ['lunes', 'miércoles', 'viernes', 'sábado'];
const ROUTINE_DAYS_EN = ['Monday', 'Wednesday', 'Friday', 'Saturday'];

export default function TrainScreen() {
  const { tokens } = useAppTheme();
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const isEs = i18n.language !== 'en';

  const [selectedDateIso, setSelectedDateIso] = useState(todayIso());
  const [selectedDisc, setSelectedDisc] = useState('Gym');
  const [discSheetOpen, setDiscSheetOpen] = useState(false);
  const [discInitial, setDiscInitial] = useState<Discipline>('crossfit');
  const [routineOffset, setRoutineOffset] = useState(0);

  const { routines, workoutStatusByDate } = useDbSnapshot(() => ({
    routines: listRoutines(),
    workoutStatusByDate: getWorkoutStatusByDate(),
  }));

  const selectedDayNum = Number.parseInt(selectedDateIso.slice(8, 10), 10) || 0;
  const scheduledRoutine =
    routines.length > 0
      ? routines[(selectedDayNum + routineOffset) % routines.length]
      : undefined;

  const dayLabels = isEs ? ROUTINE_DAYS_ES : ROUTINE_DAYS_EN;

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
          <Text style={[styles.heroTitle, { color: tokens.text }]}>{t('train.title')}</Text>
          <Pressable
            onPress={() => router.push('/workout/free')}
            style={[styles.freeBtn, { backgroundColor: tokens.softBrand }]}>
            <Plus size={14} color={tokens.textBrand} />
            <Text style={[styles.freeBtnText, { color: tokens.textBrand }]}>
              {t('train.freeWorkout')}
            </Text>
          </Pressable>
        </View>

        <DateStrip
          selectedDateIso={selectedDateIso}
          onSelectDate={(d) => {
            setSelectedDateIso(d);
            setRoutineOffset(0);
          }}
          statusByDate={workoutStatusByDate}
          language={isEs ? 'es' : 'en'}
        />

        {/* Scheduled Workout Hero Card */}
        {scheduledRoutine ? (
          <View style={styles.heroWrap}>
            <Card>
              <View style={styles.scheduledRow}>
                <View style={[styles.mascotBox, { backgroundColor: tokens.elevated }]}>
                  <PeakyMascot size={54} mood="happy" />
                </View>
                <View style={styles.flex1}>
                  <View style={styles.scheduledTitleRow}>
                    <Text style={[styles.scheduledName, { color: tokens.text }]} numberOfLines={1}>
                      {scheduledRoutine.name}
                    </Text>
                    {routines.length > 1 ? (
                      <Pressable
                        onPress={() => {
                          Haptics.selectionAsync();
                          setRoutineOffset((o) => o + 1);
                        }}
                        style={styles.swapBtn}>
                        <RefreshCw size={12} color={tokens.textBrand} />
                        <Text style={[styles.swapText, { color: tokens.textBrand }]}>
                          {isEs ? 'Cambiar' : 'Swap'}
                        </Text>
                      </Pressable>
                    ) : null}
                  </View>
                  <Text style={[styles.scheduledTag, { color: tokens.muted }]}>
                    {isEs ? 'PROGRAMADO' : 'SCHEDULED'} ·{' '}
                    {t('train.exercisesCount', { count: scheduledRoutine.exerciseCount })}
                  </Text>
                </View>
              </View>

              <Pressable
                onPress={() => router.push(`/workout/${scheduledRoutine.id}`)}
                style={[styles.primaryCta, { backgroundColor: tokens.brandPrimary }]}>
                <Play size={16} color={tokens.onBrandPrimary} fill={tokens.onBrandPrimary} />
                <Text style={[styles.primaryCtaText, { color: tokens.onBrandPrimary }]}>
                  {isEs ? 'Iniciar Entrenamiento' : 'Start Workout'}
                </Text>
              </Pressable>
            </Card>

            <Pressable
              onPress={() => {
                setDiscInitial('crossfit');
                setDiscSheetOpen(true);
              }}
              style={styles.otherActivityBtn}>
              <Text style={[styles.otherActivityText, { color: tokens.muted }]}>
                {isEs
                  ? '¿Hiciste otra cosa? Registra una actividad'
                  : 'Did something else? Log an activity'}
              </Text>
            </Pressable>
          </View>
        ) : null}

        {/* Horizontal Routines Carousel */}
        <Card>
          <View style={styles.rowBetween}>
            <Text style={[styles.sectionLabel, { color: tokens.muted }]}>
              {t('train.myRoutines')}
            </Text>
            <Pressable onPress={() => router.push('/routine-editor')} style={styles.inlineRow}>
              <Plus size={14} color={tokens.textBrand} />
              <Text style={[styles.newLink, { color: tokens.textBrand }]}>
                {isEs ? 'Nueva' : 'New'}
              </Text>
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.carouselContent}>
            {routines.map((routine, idx) => {
              const accent = idx === 0 ? tokens.brandPrimary : idx === 1 ? tokens.textAccent : '#8B5CF6';
              const dayHint = dayLabels[idx % dayLabels.length];
              return (
                <View
                  key={routine.id}
                  style={[
                    styles.routineTile,
                    { backgroundColor: tokens.elevated, borderColor: tokens.border },
                  ]}>
                  <View style={styles.rowBetween}>
                    <View style={[styles.accentBar, { backgroundColor: accent }]} />
                    <Pressable
                      onPress={() => router.push(`/routine-editor?id=${routine.id}`)}
                      style={[styles.editMiniBtn, { backgroundColor: tokens.surface }]}>
                      <Edit3 size={13} color={tokens.muted} />
                    </Pressable>
                  </View>

                  <View style={styles.tileInfo}>
                    <Text style={[styles.tileName, { color: tokens.text }]} numberOfLines={2}>
                      {routine.name}
                    </Text>
                    <Text style={[styles.tileMeta, { color: tokens.muted }]} numberOfLines={1}>
                      {t('train.exercisesCount', { count: routine.exerciseCount })} · {dayHint}
                    </Text>
                  </View>

                  <Pressable
                    onPress={() => router.push(`/workout/${routine.id}`)}
                    style={[styles.tileCta, { backgroundColor: tokens.brandPrimary }]}>
                    <Play size={12} color={tokens.onBrandPrimary} fill={tokens.onBrandPrimary} />
                    <Text style={[styles.tileCtaText, { color: tokens.onBrandPrimary }]}>
                      {isEs ? 'Empezar' : 'Start'}
                    </Text>
                  </Pressable>
                </View>
              );
            })}
          </ScrollView>
        </Card>

        {/* Disciplines Strip */}
        <View style={styles.sectionBlock}>
          <Text style={[styles.sectionLabel, { color: tokens.muted }]}>
            {t('train.disciplines')}
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.discRow}>
            {DISCIPLINES.map((disc) => {
              const active = selectedDisc === disc;
              return (
                <Pressable
                  key={disc}
                  onPress={() => {
                    setSelectedDisc(disc);
                    if (disc === 'Respiración') router.push('/mindful?mode=breathing');
                    else if (disc === 'Estiramiento') router.push('/mindful?mode=stretching');
                    else if (disc === 'Running') router.push('/gps-tracker' as Href);
                    else if (disc !== 'Gym') {
                      const map: Record<string, Discipline> = {
                        CrossFit: 'crossfit',
                        Natación: 'swimming',
                        Ciclismo: 'cycling',
                      };
                      setDiscInitial(map[disc] ?? 'crossfit');
                      setDiscSheetOpen(true);
                    }
                  }}
                  style={[
                    styles.discChip,
                    {
                      backgroundColor: active ? tokens.softBrand : tokens.surface,
                      borderColor: active ? tokens.brandPrimary : tokens.border,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.discText,
                      { color: active ? tokens.textBrand : tokens.muted },
                    ]}>
                    {disc}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Exercise Catalog Shortcut */}
        <Pressable
          onPress={() => router.push('/catalog')}
          style={[styles.catalogBtn, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
          <BookOpen size={16} color={tokens.textAccent} />
          <Text style={[styles.catalogText, { color: tokens.text }]}>{t('train.catalog')}</Text>
        </Pressable>
      </ScrollView>

      <DisciplineLoggerSheet
        visible={discSheetOpen}
        initialDiscipline={discInitial}
        onClose={() => setDiscSheetOpen(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.xxl + 24, gap: SPACING.md },
  flex1: { flex: 1 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  inlineRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  heroTitle: { fontSize: 22, fontWeight: FONT_WEIGHT.hero },
  freeBtn: { height: 38, paddingHorizontal: 12, borderRadius: RADIUS.md, borderCurve: 'continuous', flexDirection: 'row', alignItems: 'center', gap: 4 },
  freeBtnText: { fontSize: 12, fontWeight: FONT_WEIGHT.title },
  heroWrap: { gap: SPACING.xs },
  scheduledRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  mascotBox: { width: 64, height: 64, borderRadius: RADIUS.lg, alignItems: 'center', justifyContent: 'center' },
  scheduledTitleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  scheduledName: { fontSize: 16, fontWeight: FONT_WEIGHT.hero, flex: 1 },
  swapBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 4 },
  swapText: { fontSize: 12, fontWeight: FONT_WEIGHT.title },
  scheduledTag: { fontSize: 11, fontWeight: FONT_WEIGHT.title, marginTop: 3 },
  primaryCta: { height: 48, borderRadius: RADIUS.lg, borderCurve: 'continuous', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  primaryCtaText: { fontSize: 15, fontWeight: FONT_WEIGHT.title },
  otherActivityBtn: { alignItems: 'center', paddingVertical: 6 },
  otherActivityText: { fontSize: 12, fontWeight: FONT_WEIGHT.medium },
  sectionBlock: { gap: SPACING.sm },
  sectionLabel: { fontSize: 12, fontWeight: FONT_WEIGHT.title, textTransform: 'uppercase' },
  newLink: { fontSize: 13, fontWeight: FONT_WEIGHT.title },
  carouselContent: { gap: SPACING.sm },
  routineTile: { width: 172, borderRadius: RADIUS.lg, borderCurve: 'continuous', borderWidth: 1, padding: SPACING.md, gap: SPACING.sm },
  accentBar: { width: 28, height: 4, borderRadius: RADIUS.pill },
  editMiniBtn: { width: 30, height: 30, borderRadius: RADIUS.sm, alignItems: 'center', justifyContent: 'center' },
  tileInfo: { gap: 4, minHeight: 54 },
  tileName: { fontSize: 14, fontWeight: FONT_WEIGHT.title },
  tileMeta: { fontSize: 11 },
  tileCta: { height: 36, borderRadius: RADIUS.pill, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 },
  tileCtaText: { fontSize: 12, fontWeight: FONT_WEIGHT.title },
  discRow: { gap: 8 },
  discChip: { height: 38, paddingHorizontal: 14, borderRadius: RADIUS.md, borderCurve: 'continuous', borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  discText: { fontSize: 13, fontWeight: FONT_WEIGHT.title },
  catalogBtn: { height: TOUCH_MIN, borderRadius: RADIUS.lg, borderCurve: 'continuous', borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  catalogText: { fontSize: 13, fontWeight: FONT_WEIGHT.title },
});
