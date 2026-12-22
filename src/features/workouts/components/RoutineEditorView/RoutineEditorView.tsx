import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { ChevronDown, ChevronLeft, ChevronUp, Minus, Plus, Trash2 } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Card } from '@/components/atoms/Card';
import { APP_LANG } from '@/constants/appConstants';
import {
  getRoutineExercises,
  listExercises,
  listRoutines,
  saveRoutineWithExercises,
} from '@/db/database';
import { useAppStore } from '@/store/appStore';
import { useAppTheme } from '@/theme/themeContext';
import { SPACING } from '@/theme/tokens';

import {
  EDITOR_WEEKDAY_CHIPS_EN,
  EDITOR_WEEKDAY_CHIPS_ES,
  ROUTINE_EXERCISE_DEFAULTS,
} from './RoutineEditorView.constants';
import { reorderListItems, toggleScheduledDay } from './RoutineEditorView.helpers';
import { styles } from './RoutineEditorView.styles';
import type { RoutineEditorItem, RoutineEditorViewProps } from './RoutineEditorViewInterface';

export function RoutineEditorView({ routineId }: RoutineEditorViewProps) {
  const { tokens } = useAppTheme();
  const { i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const bumpRefresh = useAppStore((s) => s.bumpRefresh);
  const isEs = i18n.language !== APP_LANG.EN;

  const initial = useMemo(() => {
    const allEx = listExercises();
    if (routineId) {
      const rt = listRoutines().find((r) => r.id === routineId);
      const items: RoutineEditorItem[] = getRoutineExercises(routineId).map((it) => ({
        exerciseId: it.exerciseId,
        name: isEs ? it.nameEs : it.nameEn,
        targetSets: it.targetSets,
        repRangeMin: it.repRangeMin,
        repRangeMax: it.repRangeMax,
        restSeconds: it.restSeconds,
      }));
      return { name: rt?.name ?? '', scheduledDays: rt?.scheduledDays ?? [], items, allEx };
    }
    return {
      name: isEs ? 'Nueva Rutina' : 'New Routine',
      scheduledDays: [] as number[],
      items: [] as RoutineEditorItem[],
      allEx,
    };
  }, [routineId, isEs]);

  const [name, setName] = useState(initial.name);
  const [scheduledDays, setScheduledDays] = useState<number[]>(initial.scheduledDays);
  const [items, setItems] = useState<RoutineEditorItem[]>(initial.items);
  const [showPicker, setShowPicker] = useState(false);

  const handleToggleDay = (dayIdx: number) => {
    Haptics.selectionAsync();
    setScheduledDays((prev) => toggleScheduledDay(prev, dayIdx));
  };

  const handleSave = () => {
    if (!name.trim() || items.length === 0) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    saveRoutineWithExercises({
      id: routineId || undefined,
      name: name.trim(),
      description: isEs ? 'Rutina personalizada' : 'Custom routine',
      scheduledDays,
      items: items.map((it) => ({
        exerciseId: it.exerciseId,
        targetSets: it.targetSets,
        repRangeMin: it.repRangeMin,
        repRangeMax: it.repRangeMax,
        restSeconds: it.restSeconds,
      })),
    });
    bumpRefresh();
    router.back();
  };

  return (
    <View style={[styles.screen, { backgroundColor: tokens.bg, paddingTop: insets.top }]}>
      <View style={[styles.header, { borderBottomColor: tokens.border, backgroundColor: tokens.surface }]}>
        <Pressable
          onPress={() => router.back()}
          style={[styles.backBtn, { backgroundColor: tokens.elevated }]}>
          <ChevronLeft size={20} color={tokens.text} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: tokens.text }]}>
          {routineId ? (isEs ? 'Editar Rutina' : 'Edit Routine') : isEs ? 'Nueva Rutina' : 'New Routine'}
        </Text>
        <Pressable
          onPress={handleSave}
          style={[styles.saveBtn, { backgroundColor: items.length > 0 ? tokens.brandPrimary : tokens.elevated }]}>
          <Text style={[styles.saveBtnText, { color: items.length > 0 ? tokens.onBrandPrimary : tokens.muted }]}>
            {isEs ? 'Guardar' : 'Save'}
          </Text>
        </Pressable>
      </View>

      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + SPACING.xxl }]}>
        <View style={styles.fieldBlock}>
          <Text style={[styles.fieldLabel, { color: tokens.muted }]}>
            {isEs ? 'Nombre de la rutina' : 'Routine name'}
          </Text>
          <TextInput
            value={name}
            onChangeText={setName}
            style={[
              styles.nameInput,
              { backgroundColor: tokens.surface, borderColor: tokens.inputBorder, color: tokens.text },
            ]}
          />
        </View>

        <View style={styles.daysBlock}>
          <Text style={[styles.fieldLabel, { color: tokens.muted }]}>
            {isEs ? 'Días programados' : 'Scheduled days'}
          </Text>
          <View style={styles.daysRow}>
            {(isEs ? EDITOR_WEEKDAY_CHIPS_ES : EDITOR_WEEKDAY_CHIPS_EN).map((lbl, idx) => {
              const active = scheduledDays.includes(idx);
              return (
                <Pressable
                  key={idx}
                  onPress={() => handleToggleDay(idx)}
                  style={[
                    styles.dayChip,
                    {
                      backgroundColor: active ? tokens.brandPrimary : tokens.surface,
                      borderColor: active ? tokens.brandPrimary : tokens.border,
                    },
                  ]}>
                  <Text style={[styles.dayText, { color: active ? tokens.onBrandPrimary : tokens.muted }]}>
                    {lbl}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {items.map((item, idx) => (
          <Card key={`${item.exerciseId}-${idx}`}>
            <View style={styles.exHeader}>
              <Text style={[styles.exName, { color: tokens.text }]}>{item.name}</Text>
              <View style={styles.orderControls}>
                <Pressable
                  onPress={() => setItems((prev) => reorderListItems(prev, idx, -1))}
                  style={[styles.miniIconBtn, { backgroundColor: tokens.elevated }]}>
                  <ChevronUp size={15} color={tokens.muted} />
                </Pressable>
                <Pressable
                  onPress={() => setItems((prev) => reorderListItems(prev, idx, 1))}
                  style={[styles.miniIconBtn, { backgroundColor: tokens.elevated }]}>
                  <ChevronDown size={15} color={tokens.muted} />
                </Pressable>
                <Pressable
                  onPress={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                  style={[styles.miniIconBtn, { backgroundColor: tokens.softDanger }]}>
                  <Trash2 size={14} color={tokens.textDanger} />
                </Pressable>
              </View>
            </View>

            <View style={styles.metricsRow}>
              <View style={[styles.metricBox, { backgroundColor: tokens.elevated }]}>
                <Text style={[styles.metricLabel, { color: tokens.muted }]}>{isEs ? 'Series' : 'Sets'}</Text>
                <View style={styles.setsControl}>
                  <Pressable
                    onPress={() =>
                      setItems((prev) =>
                        prev.map((it, i) => (i === idx ? { ...it, targetSets: Math.max(1, it.targetSets - 1) } : it)),
                      )
                    }
                    style={[styles.stepBtn, { backgroundColor: tokens.surface }]}>
                    <Minus size={12} color={tokens.text} />
                  </Pressable>
                  <Text style={[styles.metricVal, { color: tokens.text }]}>{item.targetSets}</Text>
                  <Pressable
                    onPress={() =>
                      setItems((prev) =>
                        prev.map((it, i) => (i === idx ? { ...it, targetSets: it.targetSets + 1 } : it)),
                      )
                    }
                    style={[styles.stepBtn, { backgroundColor: tokens.surface }]}>
                    <Plus size={12} color={tokens.text} />
                  </Pressable>
                </View>
              </View>

              <View style={[styles.metricBox, { backgroundColor: tokens.elevated }]}>
                <Text style={[styles.metricLabel, { color: tokens.muted }]}>{isEs ? 'Rango' : 'Range'}</Text>
                <Text style={[styles.metricVal, { color: tokens.textBrand }]}>
                  {item.repRangeMin}–{item.repRangeMax}
                </Text>
              </View>

              <View style={[styles.metricBox, { backgroundColor: tokens.elevated }]}>
                <Text style={[styles.metricLabel, { color: tokens.muted }]}>{isEs ? 'Descanso' : 'Rest'}</Text>
                <Text style={[styles.metricVal, { color: tokens.textAccent }]}>{item.restSeconds}s</Text>
              </View>
            </View>
          </Card>
        ))}

        <Pressable
          onPress={() => setShowPicker((v) => !v)}
          style={[styles.addExBtn, { backgroundColor: tokens.softBrand }]}>
          <Plus size={16} color={tokens.textBrand} />
          <Text style={[styles.addExText, { color: tokens.textBrand }]}>
            {isEs ? 'Agregar ejercicio del catálogo' : 'Add exercise from library'}
          </Text>
        </Pressable>

        {showPicker ? (
          <View style={[styles.pickerBox, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
            {initial.allEx.map((ex) => (
              <Pressable
                key={ex.id}
                onPress={() => {
                  setItems((prev) => [
                    ...prev,
                    {
                      exerciseId: ex.id,
                      name: isEs ? ex.name_es : ex.name_en,
                      targetSets: ROUTINE_EXERCISE_DEFAULTS.TARGET_SETS,
                      repRangeMin: ROUTINE_EXERCISE_DEFAULTS.REP_RANGE_MIN,
                      repRangeMax: ROUTINE_EXERCISE_DEFAULTS.REP_RANGE_MAX,
                      restSeconds: ROUTINE_EXERCISE_DEFAULTS.REST_SECONDS,
                    },
                  ]);
                  setShowPicker(false);
                }}
                style={[styles.pickerRow, { backgroundColor: tokens.elevated }]}>
                <Text style={[styles.pickerName, { color: tokens.text }]}>
                  {isEs ? ex.name_es : ex.name_en}
                </Text>
                <Plus size={15} color={tokens.textBrand} />
              </Pressable>
            ))}
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}
