import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { router } from 'expo-router';
import { Pause, Play, Shield, X } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { APP_LANG } from '@/constants/appConstants';
import { addDailyActivity, getUserProfile, saveCompletedWorkout } from '@/db/database';
import { calculateMetCalories } from '@/features/workouts/engine';
import { useAppStore } from '@/store/appStore';
import { useAppTheme } from '@/theme/themeContext';
import { SPACING } from '@/theme/tokens';

import {
  MINDFUL_DEFAULT_SECONDS,
  MINDFUL_MODE,
  MINDFUL_MODES,
  MINDFUL_PHASE_INTERVAL_SECONDS,
  MINDFUL_PHASES_EN,
  MINDFUL_PHASES_ES,
} from './MindfulSessionView.constants';
import { formatMindfulCountdown, getBreathingPhaseIndex } from './MindfulSessionView.helpers';
import { styles } from './MindfulSessionView.styles';
import type { MindfulMode, MindfulSessionViewProps } from './MindfulSessionViewInterface';

export function MindfulSessionView({ initialMode }: MindfulSessionViewProps) {
  useKeepAwake();
  const { tokens } = useAppTheme();
  const { i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const bumpRefresh = useAppStore((s) => s.bumpRefresh);
  const isEs = i18n.language !== APP_LANG.EN;

  const [sessionMode, setSessionMode] = useState<MindfulMode>(initialMode ?? MINDFUL_MODE.BREATHING);
  const [totalSec] = useState(MINDFUL_DEFAULT_SECONDS);
  const [secLeft, setSecLeft] = useState(MINDFUL_DEFAULT_SECONDS);
  const [running, setRunning] = useState(true);
  const [focusMode, setFocusMode] = useState(true);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        const next = prev - 1;
        if (next % MINDFUL_PHASE_INTERVAL_SECONDS === 0) {
          Haptics.selectionAsync();
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const elapsedSec = totalSec - secLeft;
  const phaseIdx = getBreathingPhaseIndex(elapsedSec, MINDFUL_PHASE_INTERVAL_SECONDS);
  const isBreathing = sessionMode === MINDFUL_MODE.BREATHING;

  const handleComplete = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const profile = getUserProfile();
    const minutesDone = Math.max(1, Math.round(Math.max(60, elapsedSec) / 60));
    const kcal = calculateMetCalories(sessionMode, minutesDone, profile.body_weight_kg, 'moderate');
    saveCompletedWorkout({
      discipline: sessionMode,
      name: isBreathing
        ? isEs
          ? 'Sesión de Respiración'
          : 'Breathing Session'
        : isEs
          ? 'Estiramiento Guiado'
          : 'Guided Stretching',
      durationSeconds: minutesDone * 60,
      totalVolumeKg: 0,
      caloriesBurned: kcal,
      sets: [],
    });
    addDailyActivity({
      stretchMinutes: sessionMode === MINDFUL_MODE.STRETCHING ? minutesDone : 0,
      breathingMinutes: isBreathing ? minutesDone : 0,
      activeMinutes: minutesDone,
      caloriesBurned: kcal,
    });
    bumpRefresh();
    router.back();
  };

  return (
    <View
      style={[
        styles.screen,
        {
          backgroundColor: tokens.bg,
          paddingTop: insets.top + SPACING.md,
          paddingBottom: insets.bottom + SPACING.lg,
        },
      ]}>
      <View style={styles.topBar}>
        <Pressable
          onPress={() => router.back()}
          style={[styles.iconBtn, { backgroundColor: tokens.surface }]}>
          <X size={20} color={tokens.text} />
        </Pressable>

        <View style={[styles.modeToggle, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
          {MINDFUL_MODES.map((m) => (
            <Pressable
              key={m}
              onPress={() => setSessionMode(m)}
              style={[
                styles.modeBtn,
                { backgroundColor: sessionMode === m ? tokens.brandPrimary : 'transparent' },
              ]}>
              <Text style={[styles.modeText, { color: sessionMode === m ? tokens.onBrandPrimary : tokens.muted }]}>
                {m === MINDFUL_MODE.BREATHING
                  ? isEs
                    ? 'Respiración'
                    : 'Breathing'
                  : isEs
                    ? 'Estirar'
                    : 'Stretch'}
              </Text>
            </Pressable>
          ))}
        </View>

        <Pressable
          onPress={() => setFocusMode((v) => !v)}
          style={[styles.iconBtn, { backgroundColor: focusMode ? tokens.softBrand : tokens.surface }]}>
          <Shield size={18} color={focusMode ? tokens.textBrand : tokens.muted} />
        </Pressable>
      </View>

      <View style={styles.centerArea}>
        <Text style={[styles.eyebrow, { color: tokens.textAccent }]}>
          {isBreathing
            ? isEs
              ? 'Respiración Cuadrada 4-4-4'
              : 'Box Breathing 4-4-4'
            : isEs
              ? 'Movilidad y Estiramiento · 5 min'
              : 'Mobility & Stretching · 5 min'}
        </Text>

        <View style={[styles.outerRing, { backgroundColor: tokens.softAccent }]}>
          <View style={[styles.innerRing, { backgroundColor: tokens.surface, borderColor: tokens.textAccent }]}>
            <Text style={[styles.countdown, { color: tokens.text }]}>
              {formatMindfulCountdown(secLeft)}
            </Text>
            <Text style={[styles.phaseLabel, { color: tokens.textBrand }]}>
              {isBreathing
                ? isEs
                  ? MINDFUL_PHASES_ES[phaseIdx]
                  : MINDFUL_PHASES_EN[phaseIdx]
                : isEs
                  ? 'Pectoral y hombros'
                  : 'Chest & shoulders'}
            </Text>
          </View>
        </View>

        {focusMode ? (
          <View style={[styles.focusPill, { backgroundColor: tokens.surface }]}>
            <Shield size={15} color={tokens.textBrand} />
            <Text style={[styles.focusText, { color: tokens.muted }]}>
              {isEs ? 'Modo Enfoque activo · Pantalla siempre encendida' : 'Focus Mode active · Keep-awake enabled'}
            </Text>
          </View>
        ) : null}
      </View>

      <View style={styles.bottomRow}>
        <Pressable
          onPress={() => setRunning((r) => !r)}
          style={[styles.pauseBtn, { backgroundColor: tokens.surface }]}>
          {running ? <Pause size={16} color={tokens.text} /> : <Play size={16} color={tokens.text} />}
          <Text style={[styles.btnText, { color: tokens.text }]}>
            {running ? (isEs ? 'Pausar' : 'Pause') : isEs ? 'Reanudar' : 'Resume'}
          </Text>
        </Pressable>
        <Pressable
          onPress={handleComplete}
          style={[styles.completeBtn, { backgroundColor: tokens.brandPrimary }]}>
          <Text style={[styles.btnText, { color: tokens.onBrandPrimary }]}>
            {isEs ? 'Completar sesión' : 'Complete session'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
