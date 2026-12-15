import { router } from 'expo-router';
import { ChevronUp } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';

import { useActiveWorkoutStore } from '@/store/activeWorkoutStore';
import { useAppTheme } from '@/theme/themeContext';

import { WORKOUT_BANNER_TICK_MS } from './ActiveWorkoutBanner.constants';
import { styles } from './ActiveWorkoutBanner.styles';
import type { ActiveWorkoutBannerProps } from './ActiveWorkoutBannerInterface';

function formatElapsed(sec: number): string {
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function ActiveWorkoutBanner({ bottomOffset }: ActiveWorkoutBannerProps) {
  const { tokens } = useAppTheme();
  const { i18n } = useTranslation();
  const session = useActiveWorkoutStore((s) => s.session);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!session) return;
    setNowMs(Date.now());
    const id = setInterval(() => setNowMs(Date.now()), WORKOUT_BANNER_TICK_MS);
    return () => clearInterval(id);
  }, [session]);

  if (!session) return null;

  const isEs = i18n.language !== 'en';
  const elapsedSec = Math.max(0, Math.floor((nowMs - session.startedAtMs) / 1000));
  const completedSets = session.exercises.reduce(
    (acc, ex) => acc + ex.sets.filter((s) => s.done).length,
    0,
  );

  return (
    <View style={[styles.wrapper, { bottom: bottomOffset }]} pointerEvents="box-none">
      <Pressable
        onPress={() => router.push(`/workout/${session.routineId}`)}
        style={[
          styles.bar,
          {
            backgroundColor: tokens.surface,
            borderColor: tokens.brandPrimary,
          },
        ]}>
        <View style={styles.left}>
          <View style={[styles.dot, { backgroundColor: tokens.brandPrimary }]} />
          <View style={styles.textWrap}>
            <Text style={[styles.title, { color: tokens.text }]} numberOfLines={1}>
              {session.routineName}
            </Text>
            <Text style={[styles.subtitle, { color: tokens.textBrand }]}>
              {formatElapsed(elapsedSec)} · {completedSets}{' '}
              {isEs ? 'series hechas' : 'sets done'}
            </Text>
          </View>
        </View>

        <View style={[styles.resumePill, { backgroundColor: tokens.softBrand }]}>
          <Text style={[styles.resumeText, { color: tokens.textBrand }]}>
            {isEs ? 'Reanudar' : 'Resume'}
          </Text>
          <ChevronUp size={14} color={tokens.textBrand} />
        </View>
      </Pressable>
    </View>
  );
}
