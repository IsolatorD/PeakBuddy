import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { ChevronDown, ChevronLeft, ChevronUp, Minus, Plus, Trash2 } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  getRoutineExercises,
  listExercises,
  listRoutines,
  saveRoutineWithExercises,
} from '@/db/database';
import { useAppStore } from '@/store/appStore';
import { useAppTheme } from '@/theme/themeContext';
import { FONT_WEIGHT, RADIUS, SPACING, TOUCH_MIN } from '@/theme/tokens';

interface EditorItem {
  exerciseId: string;
  name: string;
  targetSets: number;
  repRangeMin: number;
  repRangeMax: number;
  restSeconds: number;
}

export default function RoutineEditorScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { tokens } = useAppTheme();
  const { i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const bumpRefresh = useAppStore((s) => s.bumpRefresh);
  const isEs = i18n.language !== 'en';

  const initial = useMemo(() => {
    const allEx = listExercises();
    if (id) {
      const rt = listRoutines().find((r) => r.id === id);
      const items = getRoutineExercises(id).map((it) => ({
        exerciseId: it.exerciseId,
        name: isEs ? it.nameEs : it.nameEn,
        targetSets: it.targetSets,
        repRangeMin: it.repRangeMin,
        repRangeMax: it.repRangeMax,
        restSeconds: it.restSeconds,
      }));
      return { name: rt?.name ?? '', items, allEx };
    }
    return { name: isEs ? 'Nueva Rutina' : 'New Routine', items: [] as EditorItem[], allEx };
  }, [id, isEs]);

  const [name, setName] = useState(initial.name);
  const [items, setItems] = useState<EditorItem[]>(initial.items);
  const [showPicker, setShowPicker] = useState(false);

  const moveItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const tmp = copy[idx];
    copy[idx] = copy[target];
    copy[target] = tmp;
    setItems(copy);
  };

  const handleSave = () => {
    if (!name.trim() || items.length === 0) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    saveRoutineWithExercises({
      id: id || undefined,
      name: name.trim(),
      description: isEs ? 'Rutina personalizada' : 'Custom routine',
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
    <View style={{ flex: 1, backgroundColor: tokens.bg, paddingTop: insets.top }}>
      {/* Header */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: SPACING.lg,
          paddingVertical: SPACING.md,
          borderBottomWidth: 1,
          borderBottomColor: tokens.border,
          backgroundColor: tokens.surface,
        }}>
        <Pressable
          onPress={() => router.back()}
          style={{
            width: TOUCH_MIN,
            height: TOUCH_MIN,
            borderRadius: RADIUS.md,
            backgroundColor: tokens.elevated,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <ChevronLeft size={20} color={tokens.text} />
        </Pressable>
        <Text style={{ fontSize: 16, fontWeight: FONT_WEIGHT.hero, color: tokens.text }}>
          {id ? (isEs ? 'Editar Rutina' : 'Edit Routine') : isEs ? 'Nueva Rutina' : 'New Routine'}
        </Text>
        <Pressable
          onPress={handleSave}
          style={{
            height: 40,
            paddingHorizontal: 14,
            borderRadius: RADIUS.md,
            backgroundColor: items.length > 0 ? tokens.brandPrimary : tokens.elevated,
            justifyContent: 'center',
          }}>
          <Text
            style={{
              fontSize: 13,
              fontWeight: FONT_WEIGHT.title,
              color: items.length > 0 ? tokens.onBrandPrimary : tokens.muted,
            }}>
            {isEs ? 'Guardar' : 'Save'}
          </Text>
        </Pressable>
      </View>

      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: SPACING.lg, gap: SPACING.lg, paddingBottom: insets.bottom + SPACING.xxl }}>
        <View style={{ gap: 6 }}>
          <Text style={{ fontSize: 12, fontWeight: FONT_WEIGHT.medium, color: tokens.muted }}>
            {isEs ? 'Nombre de la rutina' : 'Routine name'}
          </Text>
          <TextInput
            value={name}
            onChangeText={setName}
            style={{
              height: TOUCH_MIN,
              paddingHorizontal: SPACING.md,
              borderRadius: RADIUS.lg,
              backgroundColor: tokens.surface,
              borderWidth: 1,
              borderColor: tokens.inputBorder,
              color: tokens.text,
              fontSize: 15,
              fontWeight: FONT_WEIGHT.title,
            }}
          />
        </View>

        {items.map((item, idx) => (
          <View
            key={`${item.exerciseId}-${idx}`}
            style={{
              backgroundColor: tokens.surface,
              borderRadius: RADIUS.xl,
              borderWidth: 1,
              borderColor: tokens.border,
              padding: SPACING.lg,
              gap: SPACING.md,
            }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <Text style={{ fontSize: 14, fontWeight: FONT_WEIGHT.title, color: tokens.text, flex: 1 }}>
                {item.name}
              </Text>
              <View style={{ flexDirection: 'row', gap: 4 }}>
                <Pressable
                  onPress={() => moveItem(idx, -1)}
                  style={{ width: 36, height: 36, borderRadius: RADIUS.sm, backgroundColor: tokens.elevated, alignItems: 'center', justifyContent: 'center' }}>
                  <ChevronUp size={15} color={tokens.muted} />
                </Pressable>
                <Pressable
                  onPress={() => moveItem(idx, 1)}
                  style={{ width: 36, height: 36, borderRadius: RADIUS.sm, backgroundColor: tokens.elevated, alignItems: 'center', justifyContent: 'center' }}>
                  <ChevronDown size={15} color={tokens.muted} />
                </Pressable>
                <Pressable
                  onPress={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                  style={{ width: 36, height: 36, borderRadius: RADIUS.sm, backgroundColor: tokens.softDanger, alignItems: 'center', justifyContent: 'center' }}>
                  <Trash2 size={14} color={tokens.textDanger} />
                </Pressable>
              </View>
            </View>

            <View style={{ flexDirection: 'row', gap: SPACING.sm }}>
              <View style={{ flex: 1, backgroundColor: tokens.elevated, borderRadius: RADIUS.md, padding: SPACING.sm, alignItems: 'center', gap: 6 }}>
                <Text style={{ fontSize: 11, color: tokens.muted }}>{isEs ? 'Series' : 'Sets'}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Pressable
                    onPress={() =>
                      setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, targetSets: Math.max(1, it.targetSets - 1) } : it)))
                    }
                    style={{ width: 28, height: 28, borderRadius: 8, backgroundColor: tokens.surface, alignItems: 'center', justifyContent: 'center' }}>
                    <Minus size={12} color={tokens.text} />
                  </Pressable>
                  <Text style={{ fontSize: 14, fontWeight: FONT_WEIGHT.hero, color: tokens.text, fontVariant: ['tabular-nums'] }}>
                    {item.targetSets}
                  </Text>
                  <Pressable
                    onPress={() =>
                      setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, targetSets: it.targetSets + 1 } : it)))
                    }
                    style={{ width: 28, height: 28, borderRadius: 8, backgroundColor: tokens.surface, alignItems: 'center', justifyContent: 'center' }}>
                    <Plus size={12} color={tokens.text} />
                  </Pressable>
                </View>
              </View>

              <View style={{ flex: 1, backgroundColor: tokens.elevated, borderRadius: RADIUS.md, padding: SPACING.sm, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontSize: 11, color: tokens.muted }}>{isEs ? 'Rango' : 'Range'}</Text>
                <Text style={{ fontSize: 14, fontWeight: FONT_WEIGHT.hero, color: tokens.textBrand, marginTop: 4, fontVariant: ['tabular-nums'] }}>
                  {item.repRangeMin}–{item.repRangeMax}
                </Text>
              </View>

              <View style={{ flex: 1, backgroundColor: tokens.elevated, borderRadius: RADIUS.md, padding: SPACING.sm, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontSize: 11, color: tokens.muted }}>{isEs ? 'Descanso' : 'Rest'}</Text>
                <Text style={{ fontSize: 14, fontWeight: FONT_WEIGHT.hero, color: tokens.textAccent, marginTop: 4, fontVariant: ['tabular-nums'] }}>
                  {item.restSeconds}s
                </Text>
              </View>
            </View>
          </View>
        ))}

        <Pressable
          onPress={() => setShowPicker((v) => !v)}
          style={{
            height: TOUCH_MIN,
            borderRadius: RADIUS.lg,
            backgroundColor: tokens.softBrand,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
          }}>
          <Plus size={16} color={tokens.textBrand} />
          <Text style={{ fontSize: 13, fontWeight: FONT_WEIGHT.title, color: tokens.textBrand }}>
            {isEs ? 'Agregar ejercicio del catálogo' : 'Add exercise from library'}
          </Text>
        </Pressable>

        {showPicker ? (
          <View
            style={{
              backgroundColor: tokens.surface,
              borderRadius: RADIUS.xl,
              borderWidth: 1,
              borderColor: tokens.border,
              padding: SPACING.md,
              gap: 6,
            }}>
            {initial.allEx.map((ex) => (
              <Pressable
                key={ex.id}
                onPress={() => {
                  setItems((prev) => [
                    ...prev,
                    {
                      exerciseId: ex.id,
                      name: isEs ? ex.name_es : ex.name_en,
                      targetSets: 3,
                      repRangeMin: 8,
                      repRangeMax: 12,
                      restSeconds: 90,
                    },
                  ]);
                  setShowPicker(false);
                }}
                style={{
                  padding: SPACING.md,
                  borderRadius: RADIUS.md,
                  backgroundColor: tokens.elevated,
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                }}>
                <Text style={{ fontSize: 13, fontWeight: FONT_WEIGHT.title, color: tokens.text }}>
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
