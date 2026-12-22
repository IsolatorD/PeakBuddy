import * as Haptics from 'expo-haptics';
import { type Href, router } from 'expo-router';
import { BookOpen, Edit3, Play, Plus, RefreshCw } from 'lucide-react-native';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Card } from '@/components/atoms/Card';
import { PeakyMascot } from '@/components/atoms/PeakyMascot';
import { DateStrip } from '@/components/molecules/DateStrip';
import { APP_LANG, PLATFORM_OS } from '@/constants/appConstants';
import { getWorkoutStatusByDate, listRoutines, todayIso } from '@/db/database';
import { useDbSnapshot } from '@/db/useDbSnapshot';
import { DisciplineLoggerSheet } from '@/features/workouts/components/DisciplineLoggerSheet';
import type { Discipline } from '@/features/workouts/engine';
import { useAppTheme } from '@/theme/themeContext';
import { SPACING } from '@/theme/tokens';

import {
  DISCIPLINE_SHEET_MAP,
  TRAIN_DISCIPLINE_LABEL,
  TRAIN_DISCIPLINES,
  TRAIN_WEEKDAY_SHORT_EN,
  TRAIN_WEEKDAY_SHORT_ES,
} from './TrainDashboard.constants';
import { formatRoutineDayHint, resolveScheduledRoutine } from './TrainDashboard.helpers';
import { styles } from './TrainDashboard.styles';

export function TrainDashboard() {
  const { tokens } = useAppTheme();
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const isEs = i18n.language !== APP_LANG.EN;

  const [selectedDateIso, setSelectedDateIso] = useState(todayIso());
  const [selectedDisc, setSelectedDisc] = useState<string>(TRAIN_DISCIPLINE_LABEL.GYM);
  const [discSheetOpen, setDiscSheetOpen] = useState(false);
  const [discInitial, setDiscInitial] = useState<Discipline>('crossfit');
  const [routineOffset, setRoutineOffset] = useState(0);

  const { routines, workoutStatusByDate } = useDbSnapshot(() => ({
    routines: listRoutines(),
    workoutStatusByDate: getWorkoutStatusByDate(),
  }));

  const scheduledRoutine = resolveScheduledRoutine(routines, selectedDateIso, routineOffset);
  const shortDays = isEs ? TRAIN_WEEKDAY_SHORT_ES : TRAIN_WEEKDAY_SHORT_EN;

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
          <Text style={[styles.heroTitle, { color: tokens.text }]}>{t('train.title')}</Text>
          <Pressable
            onPress={() => router.push('/workout/free')}
            style={[styles.freeBtn, { backgroundColor: tokens.softBrand }]}>
            <Plus size={14} color={tokens.textBrand} />
            <Text style={[styles.freeBtnText, { color: tokens.textBrand }]}>{t('train.freeWorkout')}</Text>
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

        <Card>
          <View style={styles.rowBetween}>
            <Text style={[styles.sectionLabel, { color: tokens.muted }]}>{t('train.myRoutines')}</Text>
            <Pressable onPress={() => router.push('/routine-editor')} style={styles.inlineRow}>
              <Plus size={14} color={tokens.textBrand} />
              <Text style={[styles.newLink, { color: tokens.textBrand }]}>{isEs ? 'Nueva' : 'New'}</Text>
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.carouselContent}>
            {routines.map((routine, idx) => {
              const accent = idx === 0 ? tokens.brandPrimary : idx === 1 ? tokens.textAccent : '#8B5CF6';
              const dayHint = formatRoutineDayHint(routine.scheduledDays, shortDays);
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

        <View style={styles.sectionBlock}>
          <Text style={[styles.sectionLabel, { color: tokens.muted }]}>{t('train.disciplines')}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.discRow}>
            {TRAIN_DISCIPLINES.map((disc) => {
              const active = selectedDisc === disc;
              return (
                <Pressable
                  key={disc}
                  onPress={() => {
                    setSelectedDisc(disc);
                    if (disc === TRAIN_DISCIPLINE_LABEL.BREATHING) router.push('/mindful?mode=breathing');
                    else if (disc === TRAIN_DISCIPLINE_LABEL.STRETCHING) router.push('/mindful?mode=stretching');
                    else if (disc === TRAIN_DISCIPLINE_LABEL.RUNNING) router.push('/gps-tracker' as Href);
                    else if (disc !== TRAIN_DISCIPLINE_LABEL.GYM) {
                      setDiscInitial(DISCIPLINE_SHEET_MAP[disc] ?? 'crossfit');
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
                  <Text style={[styles.discText, { color: active ? tokens.textBrand : tokens.muted }]}>
                    {disc}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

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
