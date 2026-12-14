import { router } from 'expo-router';
import { BookOpen, Edit3, Play, Plus } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { listRoutines } from '@/db/database';
import { useAppStore } from '@/store/appStore';
import { useAppTheme } from '@/theme/themeContext';
import { FONT_WEIGHT, RADIUS, SPACING, TOUCH_MIN } from '@/theme/tokens';

const DISCIPLINES = ['Gym', 'CrossFit', 'Running', 'Natación', 'Ciclismo', 'Respiración', 'Estiramiento'];

export default function TrainScreen() {
  const { tokens } = useAppTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const refreshTick = useAppStore((s) => s.refreshTick);
  const [selectedDisc, setSelectedDisc] = useState('Gym');

  const routines = useMemo(() => {
    void refreshTick;
    return listRoutines();
  }, [refreshTick]);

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
        <Text style={{ fontSize: 22, fontWeight: FONT_WEIGHT.hero, color: tokens.text }}>{t('train.title')}</Text>
        <Pressable
          onPress={() => router.push('/workout/free')}
          style={{
            height: TOUCH_MIN,
            paddingHorizontal: SPACING.lg,
            borderRadius: RADIUS.lg,
            borderCurve: 'continuous',
            backgroundColor: tokens.brandPrimary,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
          }}>
          <Plus size={15} color={tokens.onBrandPrimary} />
          <Text style={{ fontSize: 13, fontWeight: FONT_WEIGHT.title, color: tokens.onBrandPrimary }}>
            {t('train.freeWorkout')}
          </Text>
        </Pressable>
      </View>

      {/* Disciplines Strip */}
      <View style={{ gap: SPACING.sm }}>
        <Text style={{ fontSize: 12, fontWeight: FONT_WEIGHT.title, color: tokens.muted, textTransform: 'uppercase' }}>
          {t('train.disciplines')}
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {DISCIPLINES.map((disc) => {
            const active = selectedDisc === disc;
            return (
              <Pressable
                key={disc}
                onPress={() => {
                  setSelectedDisc(disc);
                  if (disc === 'Respiración') router.push('/mindful?mode=breathing');
                  else if (disc === 'Estiramiento') router.push('/mindful?mode=stretching');
                  else if (disc !== 'Gym') {
                    const map: Record<string, string> = {
                      CrossFit: 'crossfit',
                      Running: 'running',
                      Natación: 'swimming',
                      Ciclismo: 'cycling',
                    };
                    router.push(`/discipline-logger?initial=${map[disc] ?? 'crossfit'}`);
                  }
                }}
                style={{
                  height: 38,
                  paddingHorizontal: 14,
                  borderRadius: RADIUS.md,
                  borderCurve: 'continuous',
                  backgroundColor: active ? tokens.softBrand : tokens.surface,
                  borderWidth: 1,
                  borderColor: active ? tokens.brandPrimary : tokens.border,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: FONT_WEIGHT.title,
                    color: active ? tokens.textBrand : tokens.muted,
                  }}>
                  {disc}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Quick Tools: Exercise Catalog + New Routine */}
      <View style={{ flexDirection: 'row', gap: SPACING.sm }}>
        <Pressable
          onPress={() => router.push('/catalog')}
          style={{
            flex: 1,
            height: TOUCH_MIN,
            borderRadius: RADIUS.lg,
            backgroundColor: tokens.surface,
            borderWidth: 1,
            borderColor: tokens.border,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
          }}>
          <BookOpen size={15} color={tokens.textAccent} />
          <Text style={{ fontSize: 12, fontWeight: FONT_WEIGHT.title, color: tokens.text }}>{t('train.catalog')}</Text>
        </Pressable>
        <Pressable
          onPress={() => router.push('/routine-editor')}
          style={{
            flex: 1,
            height: TOUCH_MIN,
            borderRadius: RADIUS.lg,
            backgroundColor: tokens.surface,
            borderWidth: 1,
            borderColor: tokens.border,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
          }}>
          <Plus size={15} color={tokens.textBrand} />
          <Text style={{ fontSize: 12, fontWeight: FONT_WEIGHT.title, color: tokens.text }}>{t('train.newRoutine')}</Text>
        </Pressable>
      </View>

      {/* Routines List */}
      <View style={{ gap: SPACING.md }}>
        <Text style={{ fontSize: 12, fontWeight: FONT_WEIGHT.title, color: tokens.muted, textTransform: 'uppercase' }}>
          {t('train.myRoutines')}
        </Text>
        {routines.map((routine, idx) => {
          const accent = idx === 0 ? tokens.brandPrimary : idx === 1 ? tokens.textAccent : '#8B5CF6';
          return (
            <View
              key={routine.id}
              style={{
                backgroundColor: tokens.surface,
                borderRadius: RADIUS.xl,
                borderCurve: 'continuous',
                borderWidth: 1,
                borderColor: tokens.border,
                padding: SPACING.lg,
                gap: SPACING.md,
              }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: SPACING.md }}>
                <View style={{ width: 5, height: 40, borderRadius: RADIUS.pill, backgroundColor: accent }} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 15, fontWeight: FONT_WEIGHT.title, color: tokens.text }}>{routine.name}</Text>
                  <Text style={{ fontSize: 12, color: tokens.muted, marginTop: 2 }}>
                    {routine.description} · {t('train.exercisesCount', { count: routine.exerciseCount })}
                  </Text>
                </View>
                <Pressable
                  onPress={() => router.push(`/routine-editor?id=${routine.id}`)}
                  style={{ width: 38, height: 38, borderRadius: RADIUS.sm, backgroundColor: tokens.elevated, alignItems: 'center', justifyContent: 'center' }}>
                  <Edit3 size={15} color={tokens.muted} />
                </Pressable>
              </View>
              <Pressable
                onPress={() => router.push(`/workout/${routine.id}`)}
                style={{
                  height: TOUCH_MIN,
                  borderRadius: RADIUS.lg,
                  borderCurve: 'continuous',
                  backgroundColor: tokens.elevated,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                }}>
                <Play size={14} color={tokens.textBrand} fill={tokens.textBrand} />
                <Text style={{ fontSize: 13, fontWeight: FONT_WEIGHT.title, color: tokens.textBrand }}>
                  {t('train.start')}
                </Text>
              </Pressable>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}
