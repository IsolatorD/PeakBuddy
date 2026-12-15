import * as Haptics from 'expo-haptics';
import { Droplet, Flame, Heart, Pencil, Play, Square, Zap } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { DateStrip, type DateStripStatus } from '@/components/molecules/DateStrip';
import { FormBottomSheet } from '@/components/molecules/FormBottomSheet';
import { todayIso } from '@/db/database';
import { formatHoursMinutes } from '@/features/nutrition/fastingStats';
import { FASTING_PROTOCOLS } from '@/features/nutrition/hooks/useNutritionToday';
import { useAppTheme } from '@/theme/themeContext';

import {
  FASTING_ARC_CIRCUMFERENCE,
  FASTING_ARC_RADIUS,
  FASTING_ARC_SIZE,
  FASTING_MILESTONES,
  START_OFFSET_PRESETS,
} from './FastingDetailSheet.constants';
import { styles } from './FastingDetailSheet.styles';
import type { FastingDetailSheetProps } from './FastingDetailSheetInterface';

function formatShortTime(d: Date): string {
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function formatDayAndTime(d: Date, isEs: boolean): string {
  const monthsEs = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const monthsEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const m = isEs ? monthsEs[d.getMonth()] : monthsEn[d.getMonth()];
  return `${d.getDate()} ${m} ${formatShortTime(d)}`;
}

export function FastingDetailSheet({
  visible,
  onClose,
  fasting,
  fastingStats,
  selectedProtocol,
  elapsedSeconds,
  elapsedFormatted,
  remainingMinutes,
  targetHours,
  fastPct,
  onSelectProtocol,
  onStartFast,
  onUpdateStartTime,
  onRequestEndFast,
}: FastingDetailSheetProps) {
  const { tokens } = useAppTheme();
  const { i18n } = useTranslation();
  const isEs = i18n.language !== 'en';

  const [selectedDay, setSelectedDay] = useState(todayIso());
  const [editingStart, setEditingStart] = useState(false);
  const [draftStartMs, setDraftStartMs] = useState(() => Date.now());

  const effectiveStartDate = useMemo(() => {
    if (fasting) return new Date(fasting.started_at);
    return new Date(draftStartMs);
  }, [fasting, draftStartMs]);

  const effectiveEndDate = useMemo(
    () => new Date(effectiveStartDate.getTime() + targetHours * 3600 * 1000),
    [effectiveStartDate, targetHours],
  );

  const statusByDate = useMemo(() => {
    const map: Record<string, DateStripStatus> = {};
    for (const rec of fastingStats.recentHistory) {
      map[rec.dateIso] = rec.goalMet ? 'done' : 'partial';
    }
    return map;
  }, [fastingStats.recentHistory]);

  const selectedDayRecord = fastingStats.recentHistory.find((r) => r.dateIso === selectedDay);

  // 270-degree open arc (0.75 of full circle)
  const arcLength = FASTING_ARC_CIRCUMFERENCE * 0.75;
  const filledArc = (arcLength * Math.min(100, fastPct)) / 100;
  const elapsedHours = elapsedSeconds / 3600;
  const center = FASTING_ARC_SIZE / 2;

  const handleAdjustStart = (deltaMin: number) => {
    Haptics.selectionAsync();
    const baseMs = fasting ? new Date(fasting.started_at).getTime() : draftStartMs;
    const nextMs = Math.min(Date.now(), baseMs + deltaMin * 60 * 1000);
    if (fasting) {
      onUpdateStartTime(new Date(nextMs).toISOString());
    } else {
      setDraftStartMs(nextMs);
    }
  };

  const renderMilestoneIcon = (id: string, color: string) => {
    if (id === 'digestion') return <Droplet size={14} color={color} />;
    if (id === 'glycogen') return <Zap size={14} color={color} />;
    if (id === 'fat_burn') return <Flame size={14} color={color} />;
    return <Heart size={14} color={color} />;
  };

  return (
    <FormBottomSheet
      visible={visible}
      onClose={onClose}
      title={isEs ? 'Ayuno Intermitente' : 'Intermittent Fasting'}
      subtitle={
        isEs
          ? `Racha actual: ${fastingStats.currentStreak} días`
          : `Current streak: ${fastingStats.currentStreak} days`
      }
      footer={
        <Pressable
          onPress={() => {
            if (fasting) {
              onRequestEndFast();
            } else {
              onStartFast(new Date(draftStartMs).toISOString());
              setEditingStart(false);
            }
          }}
          style={[
            styles.ctaBtn,
            { backgroundColor: fasting ? tokens.elevated : tokens.brandPrimary },
          ]}>
          {fasting ? (
            <Square size={15} color={tokens.text} fill={tokens.text} />
          ) : (
            <Play size={15} color={tokens.onBrandPrimary} fill={tokens.onBrandPrimary} />
          )}
          <Text
            style={[
              styles.ctaText,
              { color: fasting ? tokens.text : tokens.onBrandPrimary },
            ]}>
            {fasting
              ? isEs
                ? 'Terminar ayuno'
                : 'End fast'
              : isEs
                ? 'Iniciar ayuno'
                : 'Start fasting'}
          </Text>
        </Pressable>
      }>
      <DateStrip
        selectedDateIso={selectedDay}
        onSelectDate={setSelectedDay}
        statusByDate={statusByDate}
        language={isEs ? 'es' : 'en'}
        daysBefore={10}
        daysAfter={2}
      />

      {selectedDayRecord && selectedDay !== todayIso() ? (
        <View
          style={[
            styles.dayNoteCard,
            { backgroundColor: selectedDayRecord.goalMet ? tokens.softBrand : tokens.softWarm },
          ]}>
          <Text
            style={[
              styles.dayNoteText,
              { color: selectedDayRecord.goalMet ? tokens.textBrand : tokens.textWarm },
            ]}>
            {selectedDayRecord.protocol} · {formatHoursMinutes(selectedDayRecord.completedMinutes)} /{' '}
            {selectedDayRecord.targetHours}h
          </Text>
          <Text
            style={[
              styles.dayNoteText,
              { color: selectedDayRecord.goalMet ? tokens.textBrand : tokens.textWarm },
            ]}>
            {selectedDayRecord.goalMet
              ? isEs
                ? 'Cumplido'
                : 'Goal met'
              : isEs
                ? `Faltó ${formatHoursMinutes(selectedDayRecord.missingMinutes)}`
                : `${formatHoursMinutes(selectedDayRecord.missingMinutes)} short`}
          </Text>
        </View>
      ) : null}

      <View style={styles.ringSection}>
        <View style={styles.ringWrap}>
          <Svg width={FASTING_ARC_SIZE} height={FASTING_ARC_SIZE} style={styles.ringSvg}>
            <Circle
              cx={center}
              cy={center}
              r={FASTING_ARC_RADIUS}
              stroke={tokens.elevated}
              strokeWidth={12}
              strokeLinecap="round"
              strokeDasharray={`${arcLength} ${FASTING_ARC_CIRCUMFERENCE}`}
              fill="none"
            />
            <Circle
              cx={center}
              cy={center}
              r={FASTING_ARC_RADIUS}
              stroke="#F59E0B"
              strokeWidth={12}
              strokeLinecap="round"
              strokeDasharray={`${filledArc} ${FASTING_ARC_CIRCUMFERENCE}`}
              fill="none"
            />
          </Svg>

          {FASTING_MILESTONES.map((m) => {
            const rad = (m.angleDeg * Math.PI) / 180;
            const x = center + FASTING_ARC_RADIUS * Math.cos(rad) - 15;
            const y = center + FASTING_ARC_RADIUS * Math.sin(rad) - 15;
            const reached = Boolean(fasting) && elapsedHours >= m.hours;
            return (
              <View
                key={m.id}
                style={[
                  styles.milestoneBadge,
                  {
                    left: x,
                    top: y,
                    backgroundColor: reached ? '#F59E0B' : tokens.surface,
                    borderColor: reached ? '#F59E0B' : tokens.border,
                  },
                ]}>
                {renderMilestoneIcon(m.id, reached ? '#1F1400' : tokens.muted)}
              </View>
            );
          })}

          <View style={styles.ringCenter}>
            <Text style={[styles.ringTitle, { color: tokens.text }]}>
              {fasting ? elapsedFormatted : isEs ? '¿Empezamos\na ayunar?' : 'Ready to\nfast?'}
            </Text>
            <Text style={[styles.ringSub, { color: tokens.muted }]}>
              {fasting
                ? remainingMinutes > 0
                  ? isEs
                    ? `Faltan ${formatHoursMinutes(remainingMinutes)}`
                    : `${formatHoursMinutes(remainingMinutes)} left`
                  : isEs
                    ? '¡Meta cumplida!'
                    : 'Goal reached!'
                : `${selectedProtocol.label} · ${targetHours}h`}
            </Text>
          </View>
        </View>

        <View style={styles.protocolRow}>
          {FASTING_PROTOCOLS.map((p) => {
            const active = (fasting?.protocol ?? selectedProtocol.label) === p.label;
            return (
              <Pressable
                key={p.label}
                disabled={Boolean(fasting)}
                onPress={() => {
                  Haptics.selectionAsync();
                  onSelectProtocol(p);
                }}
                style={[
                  styles.protocolChip,
                  {
                    backgroundColor: active ? tokens.softAccent : tokens.elevated,
                    opacity: fasting && !active ? 0.45 : 1,
                  },
                ]}>
                <Text
                  style={[
                    styles.protocolText,
                    { color: active ? tokens.textAccent : tokens.muted },
                  ]}>
                  {p.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.timesRow}>
        <Pressable
          onPress={() => {
            Haptics.selectionAsync();
            setEditingStart((v) => !v);
          }}
          style={[
            styles.timeCard,
            {
              backgroundColor: tokens.elevated,
              borderColor: editingStart ? tokens.brandPrimary : tokens.border,
            },
          ]}>
          <Text style={[styles.timeLabel, { color: tokens.muted }]}>
            {isEs ? 'El ayuno empieza' : 'Fast starts'}
          </Text>
          <View style={styles.timeValueRow}>
            <Text style={[styles.timeValue, { color: tokens.text }]}>
              {formatShortTime(effectiveStartDate)}
            </Text>
            <Pencil size={13} color={tokens.textBrand} />
          </View>
        </Pressable>

        <View
          style={[
            styles.timeCard,
            { backgroundColor: tokens.elevated, borderColor: tokens.border },
          ]}>
          <Text style={[styles.timeLabel, { color: tokens.muted }]}>
            {isEs ? 'El ayuno termina' : 'Fast ends'}
          </Text>
          <Text style={[styles.timeValue, { color: tokens.text }]}>
            {formatDayAndTime(effectiveEndDate, isEs)}
          </Text>
        </View>
      </View>

      {editingStart ? (
        <View
          style={[
            styles.editorBox,
            { backgroundColor: tokens.elevated, borderColor: tokens.brandPrimary },
          ]}>
          <Text style={[styles.editorTitle, { color: tokens.text }]}>
            {isEs ? 'Ajustar hora de inicio' : 'Adjust start time'}
          </Text>
          <View style={styles.presetsRow}>
            {START_OFFSET_PRESETS.map((p) => (
              <Pressable
                key={p.deltaMin}
                onPress={() => handleAdjustStart(p.deltaMin)}
                style={[styles.presetBtn, { backgroundColor: tokens.surface }]}>
                <Text style={[styles.presetText, { color: tokens.text }]}>
                  {isEs ? p.labelEs : p.labelEn}
                </Text>
              </Pressable>
            ))}
            <Pressable
              onPress={() => {
                Haptics.selectionAsync();
                const now = new Date();
                if (fasting) onUpdateStartTime(now.toISOString());
                else setDraftStartMs(now.getTime());
              }}
              style={[styles.presetBtn, { backgroundColor: tokens.softBrand }]}>
              <Text style={[styles.presetText, { color: tokens.textBrand }]}>
                {isEs ? 'Ahora' : 'Now'}
              </Text>
            </Pressable>
          </View>
        </View>
      ) : null}
    </FormBottomSheet>
  );
}
