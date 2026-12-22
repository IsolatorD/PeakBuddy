import * as Haptics from 'expo-haptics';
import { BatteryCharging, Moon, Smile } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';

import { PeakyMascot } from '@/components/atoms/PeakyMascot';
import { FormBottomSheet } from '@/components/molecules/FormBottomSheet';
import { StepperRow } from '@/components/molecules/StepperRow';
import { APP_LANG } from '@/constants/appConstants';
import { getTodayCheckin, saveTodayCheckin } from '@/db/database';
import { useAppStore } from '@/store/appStore';
import { useAppTheme } from '@/theme/themeContext';

import { CHECKIN_SCALE, CHECKIN_SLEEP_LIMITS } from './CheckInSheet.constants';
import { styles } from './CheckInSheet.styles';
import type { CheckInSheetProps } from './CheckInSheetInterface';

export function CheckInSheet({ visible, onClose }: CheckInSheetProps) {
  const { tokens } = useAppTheme();
  const { i18n } = useTranslation();
  const bumpRefresh = useAppStore((s) => s.bumpRefresh);
  const isEs = i18n.language !== APP_LANG.EN;

  const [energy, setEnergy] = useState(4);
  const [sleepQuality, setSleepQuality] = useState(4);
  const [mood, setMood] = useState(4);
  const [sleepHours, setSleepHours] = useState<number>(CHECKIN_SLEEP_LIMITS.DEFAULT);

  useEffect(() => {
    if (!visible) return;
    const existing = getTodayCheckin();
    setEnergy(existing?.energy_level ?? 4);
    setSleepQuality(existing?.sleep_quality ?? 4);
    setMood(existing?.mood_level ?? 4);
    setSleepHours(existing?.sleep_hours ?? CHECKIN_SLEEP_LIMITS.DEFAULT);
  }, [visible]);

  const avgScore = (energy + sleepQuality + mood) / 3;
  const peakyAdvice =
    avgScore >= 4
      ? isEs
        ? 'Tu recuperación se ve excelente hoy. Buen día para buscar sobrecarga progresiva.'
        : 'Recovery looks great today. Great day to push for progressive overload.'
      : avgScore >= 2.8
        ? isEs
          ? 'Energía estable. Enfócate en buena técnica y descansos completos.'
          : 'Steady energy. Focus on clean technique and full rests.'
        : isEs
          ? 'Hoy conviene bajar el volumen o priorizar movilidad y descanso.'
          : 'Consider lighter volume or mobility today. Recovery counts too.';

  const handleSave = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    saveTodayCheckin({ energyLevel: energy, sleepQuality, moodLevel: mood, sleepHours });
    bumpRefresh();
    onClose();
  };

  const metrics = [
    {
      label: isEs ? 'Nivel de energía' : 'Energy level',
      icon: <BatteryCharging size={15} color={tokens.textBrand} />,
      value: energy,
      onChange: setEnergy,
    },
    {
      label: isEs ? 'Calidad de sueño' : 'Sleep quality',
      icon: <Moon size={15} color={tokens.textAccent} />,
      value: sleepQuality,
      onChange: setSleepQuality,
    },
    {
      label: isEs ? 'Estado de ánimo' : 'Mood',
      icon: <Smile size={15} color={tokens.textWarm} />,
      value: mood,
      onChange: setMood,
    },
  ];

  return (
    <FormBottomSheet
      visible={visible}
      onClose={onClose}
      title={isEs ? 'Check-in Diario' : 'Daily Check-in'}
      subtitle={isEs ? '¿Cómo te sientes antes de entrenar?' : 'How are you feeling today?'}
      footer={
        <Pressable onPress={handleSave} style={[styles.saveBtn, { backgroundColor: tokens.brandPrimary }]}>
          <Text style={[styles.saveText, { color: tokens.onBrandPrimary }]}>
            {isEs ? 'Guardar check-in de hoy' : 'Save today’s check-in'}
          </Text>
        </Pressable>
      }>
      <View style={[styles.peakyCard, { backgroundColor: tokens.elevated }]}>
        <PeakyMascot size={54} mood={avgScore >= 4 ? 'celebrate' : 'happy'} />
        <Text style={[styles.advice, { color: tokens.text }]}>{peakyAdvice}</Text>
      </View>

      {metrics.map((metric) => (
        <View key={metric.label} style={styles.metricBlock}>
          <View style={styles.metricHeader}>
            {metric.icon}
            <Text style={[styles.metricTitle, { color: tokens.text }]}>{metric.label}</Text>
          </View>
          <View style={styles.scaleRow}>
            {CHECKIN_SCALE.map((n) => {
              const active = metric.value === n;
              return (
                <Pressable
                  key={n}
                  onPress={() => {
                    Haptics.selectionAsync();
                    metric.onChange(n);
                  }}
                  style={[
                    styles.scaleBtn,
                    { backgroundColor: active ? tokens.brandPrimary : tokens.elevated },
                  ]}>
                  <Text
                    style={[
                      styles.scaleText,
                      { color: active ? tokens.onBrandPrimary : tokens.muted },
                    ]}>
                    {n}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}

      <View style={[styles.stepperCard, { backgroundColor: tokens.elevated, borderColor: tokens.border }]}>
        <StepperRow
          label={isEs ? 'Horas dormidas' : 'Hours slept'}
          valueLabel={`${sleepHours.toFixed(1)} h`}
          onDecrement={() =>
            setSleepHours((h) =>
              Math.max(CHECKIN_SLEEP_LIMITS.MIN, Math.round((h - CHECKIN_SLEEP_LIMITS.STEP) * 10) / 10),
            )
          }
          onIncrement={() =>
            setSleepHours((h) =>
              Math.min(CHECKIN_SLEEP_LIMITS.MAX, Math.round((h + CHECKIN_SLEEP_LIMITS.STEP) * 10) / 10),
            )
          }
        />
      </View>
    </FormBottomSheet>
  );
}
