import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { router, useLocalSearchParams } from 'expo-router';
import { Pause, Play, Shield, X } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { addDailyActivity, getUserProfile, saveCompletedWorkout } from '@/db/database';
import { calculateMetCalories } from '@/features/workouts/engine';
import { useAppStore } from '@/store/appStore';
import { useAppTheme } from '@/theme/themeContext';
import { FONT_WEIGHT, RADIUS, SPACING, TOUCH_MIN } from '@/theme/tokens';

const PHASES_ES = ['Inhala · 4s', 'Sostén · 4s', 'Exhala · 4s'];
const PHASES_EN = ['Inhale · 4s', 'Hold · 4s', 'Exhale · 4s'];

export default function MindfulScreen() {
  useKeepAwake();
  const { mode: initialMode } = useLocalSearchParams<{ mode?: 'breathing' | 'stretching' }>();
  const { tokens } = useAppTheme();
  const { i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const bumpRefresh = useAppStore((s) => s.bumpRefresh);
  const isEs = i18n.language !== 'en';

  const [sessionMode, setSessionMode] = useState<'breathing' | 'stretching'>(initialMode ?? 'breathing');
  const [totalSec] = useState(300); // 5 min default
  const [secLeft, setSecLeft] = useState(300);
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
        if (next % 4 === 0) {
          Haptics.selectionAsync();
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const elapsedSec = totalSec - secLeft;
  const phaseIdx = Math.floor(elapsedSec / 4) % 3;
  const mins = String(Math.floor(secLeft / 60)).padStart(2, '0');
  const secs = String(secLeft % 60).padStart(2, '0');

  const handleComplete = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const profile = getUserProfile();
    const minutesDone = Math.max(1, Math.round(Math.max(60, elapsedSec) / 60));
    const kcal = calculateMetCalories(sessionMode, minutesDone, profile.body_weight_kg, 'moderate');
    saveCompletedWorkout({
      discipline: sessionMode,
      name:
        sessionMode === 'breathing'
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
      stretchMinutes: sessionMode === 'stretching' ? minutesDone : 0,
      breathingMinutes: sessionMode === 'breathing' ? minutesDone : 0,
      activeMinutes: minutesDone,
      caloriesBurned: kcal,
    });
    bumpRefresh();
    router.back();
  };

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: tokens.bg,
        paddingTop: insets.top + SPACING.md,
        paddingBottom: insets.bottom + SPACING.lg,
        paddingHorizontal: SPACING.lg,
        justifyContent: 'space-between',
      }}>
      {/* Top Bar */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Pressable
          onPress={() => router.back()}
          style={{
            width: TOUCH_MIN,
            height: TOUCH_MIN,
            borderRadius: RADIUS.md,
            backgroundColor: tokens.surface,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <X size={20} color={tokens.text} />
        </Pressable>

        <View
          style={{
            flexDirection: 'row',
            backgroundColor: tokens.surface,
            borderRadius: RADIUS.md,
            borderWidth: 1,
            borderColor: tokens.border,
            padding: 3,
          }}>
          {(['breathing', 'stretching'] as const).map((m) => (
            <Pressable
              key={m}
              onPress={() => setSessionMode(m)}
              style={{
                paddingHorizontal: 12,
                paddingVertical: 7,
                borderRadius: RADIUS.sm,
                backgroundColor: sessionMode === m ? tokens.brandPrimary : 'transparent',
              }}>
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: FONT_WEIGHT.title,
                  color: sessionMode === m ? tokens.onBrandPrimary : tokens.muted,
                }}>
                {m === 'breathing' ? (isEs ? 'Respiración' : 'Breathing') : isEs ? 'Estirar' : 'Stretch'}
              </Text>
            </Pressable>
          ))}
        </View>

        <Pressable
          onPress={() => setFocusMode((v) => !v)}
          style={{
            width: TOUCH_MIN,
            height: TOUCH_MIN,
            borderRadius: RADIUS.md,
            backgroundColor: focusMode ? tokens.softBrand : tokens.surface,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <Shield size={18} color={focusMode ? tokens.textBrand : tokens.muted} />
        </Pressable>
      </View>

      {/* Center Immersive Countdown */}
      <View style={{ alignItems: 'center', gap: SPACING.xl }}>
        <Text style={{ fontSize: 13, fontWeight: FONT_WEIGHT.title, color: tokens.textAccent, textTransform: 'uppercase' }}>
          {sessionMode === 'breathing'
            ? isEs
              ? 'Respiración Cuadrada 4-4-4'
              : 'Box Breathing 4-4-4'
            : isEs
              ? 'Movilidad y Estiramiento · 5 min'
              : 'Mobility & Stretching · 5 min'}
        </Text>

        <View
          style={{
            width: 210,
            height: 210,
            borderRadius: RADIUS.pill,
            backgroundColor: tokens.softAccent,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <View
            style={{
              width: 164,
              height: 164,
              borderRadius: RADIUS.pill,
              backgroundColor: tokens.surface,
              borderWidth: 4,
              borderColor: tokens.textAccent,
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}>
            <Text style={{ fontSize: 34, fontWeight: FONT_WEIGHT.hero, color: tokens.text, fontVariant: ['tabular-nums'] }}>
              {mins}:{secs}
            </Text>
            <Text style={{ fontSize: 14, fontWeight: FONT_WEIGHT.title, color: tokens.textBrand }}>
              {sessionMode === 'breathing'
                ? isEs
                  ? PHASES_ES[phaseIdx]
                  : PHASES_EN[phaseIdx]
                : isEs
                  ? 'Pectoral y hombros'
                  : 'Chest & shoulders'}
            </Text>
          </View>
        </View>

        {focusMode ? (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              paddingHorizontal: 14,
              paddingVertical: 10,
              borderRadius: RADIUS.lg,
              backgroundColor: tokens.surface,
            }}>
            <Shield size={15} color={tokens.textBrand} />
            <Text style={{ fontSize: 12, color: tokens.muted }}>
              {isEs ? 'Modo Enfoque activo · Pantalla siempre encendida' : 'Focus Mode active · Keep-awake enabled'}
            </Text>
          </View>
        ) : null}
      </View>

      {/* Bottom Controls */}
      <View style={{ flexDirection: 'row', gap: SPACING.sm }}>
        <Pressable
          onPress={() => setRunning((r) => !r)}
          style={{
            flex: 1,
            height: 48,
            borderRadius: RADIUS.lg,
            backgroundColor: tokens.surface,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
          }}>
          {running ? <Pause size={16} color={tokens.text} /> : <Play size={16} color={tokens.text} />}
          <Text style={{ fontSize: 14, fontWeight: FONT_WEIGHT.title, color: tokens.text }}>
            {running ? (isEs ? 'Pausar' : 'Pause') : isEs ? 'Reanudar' : 'Resume'}
          </Text>
        </Pressable>
        <Pressable
          onPress={handleComplete}
          style={{
            flex: 1,
            height: 48,
            borderRadius: RADIUS.lg,
            backgroundColor: tokens.brandPrimary,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <Text style={{ fontSize: 14, fontWeight: FONT_WEIGHT.title, color: tokens.onBrandPrimary }}>
            {isEs ? 'Completar sesión' : 'Complete session'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
