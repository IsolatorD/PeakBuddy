import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { ChevronLeft, Plus, Search, X } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { createCustomExercise, listExercises, type ExerciseRow } from '@/db/database';
import type { MuscleGroup } from '@/features/workouts/engine';
import { useAppStore } from '@/store/appStore';
import { useAppTheme } from '@/theme/themeContext';
import { FONT_WEIGHT, RADIUS, SPACING, TOUCH_MIN } from '@/theme/tokens';

const FILTERS: Array<{ id: 'all' | MuscleGroup; es: string; en: string }> = [
  { id: 'all', es: 'Todos', en: 'All' },
  { id: 'chest', es: 'Pecho', en: 'Chest' },
  { id: 'lats', es: 'Dorsales', en: 'Lats' },
  { id: 'upper_back', es: 'Espalda', en: 'Back' },
  { id: 'shoulders', es: 'Hombros', en: 'Shoulders' },
  { id: 'quads', es: 'Pierna', en: 'Legs' },
  { id: 'biceps', es: 'Bíceps', en: 'Biceps' },
  { id: 'triceps', es: 'Tríceps', en: 'Triceps' },
];

export default function CatalogScreen() {
  const { tokens } = useAppTheme();
  const { i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const refreshTick = useAppStore((s) => s.refreshTick);
  const bumpRefresh = useAppStore((s) => s.bumpRefresh);
  const isEs = i18n.language !== 'en';

  const [query, setQuery] = useState('');
  const [muscleFilter, setMuscleFilter] = useState<'all' | MuscleGroup>('all');
  const [selected, setSelected] = useState<ExerciseRow | null>(null);
  const [creating, setCreating] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customMuscle, setCustomMuscle] = useState<MuscleGroup>('chest');

  const exercises = useMemo(() => {
    void refreshTick;
    return listExercises();
  }, [refreshTick]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return exercises.filter((ex) => {
      const matchM = muscleFilter === 'all' || ex.primary_muscle === muscleFilter;
      const matchQ = !q || ex.name_es.toLowerCase().includes(q) || ex.name_en.toLowerCase().includes(q);
      return matchM && matchQ;
    });
  }, [exercises, query, muscleFilter]);

  const handleCreateCustom = () => {
    if (!customName.trim()) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    createCustomExercise({
      nameEs: customName.trim(),
      nameEn: customName.trim(),
      primaryMuscle: customMuscle,
      equipment: 'custom',
    });
    setCustomName('');
    setCreating(false);
    bumpRefresh();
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
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: SPACING.md }}>
          <Pressable
            onPress={() => (selected ? setSelected(null) : router.back())}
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
          <Text style={{ fontSize: 18, fontWeight: FONT_WEIGHT.hero, color: tokens.text }}>
            {selected ? (isEs ? selected.name_es : selected.name_en) : isEs ? 'Catálogo Offline' : 'Exercise Library'}
          </Text>
        </View>
        {!selected ? (
          <Pressable
            onPress={() => setCreating((v) => !v)}
            style={{
              height: 40,
              paddingHorizontal: 12,
              borderRadius: RADIUS.md,
              backgroundColor: tokens.softBrand,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
            }}>
            {creating ? <X size={15} color={tokens.textBrand} /> : <Plus size={15} color={tokens.textBrand} />}
            <Text style={{ fontSize: 12, fontWeight: FONT_WEIGHT.title, color: tokens.textBrand }}>
              {creating ? (isEs ? 'Cerrar' : 'Close') : isEs ? 'Propio' : 'Custom'}
            </Text>
          </Pressable>
        ) : null}
      </View>

      {selected ? (
        <ScrollView contentContainerStyle={{ padding: SPACING.lg, gap: SPACING.lg }}>
          <View
            style={{
              backgroundColor: tokens.surface,
              borderRadius: RADIUS.xl,
              borderWidth: 1,
              borderColor: tokens.border,
              padding: SPACING.lg,
              gap: SPACING.md,
            }}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              <View style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: RADIUS.pill, backgroundColor: tokens.softBrand }}>
                <Text style={{ fontSize: 12, fontWeight: FONT_WEIGHT.title, color: tokens.textBrand }}>
                  {selected.primary_muscle} (1.0×)
                </Text>
              </View>
              <View style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: RADIUS.pill, backgroundColor: tokens.softAccent }}>
                <Text style={{ fontSize: 12, fontWeight: FONT_WEIGHT.title, color: tokens.textAccent }}>
                  {selected.equipment}
                </Text>
              </View>
            </View>

            <Text style={{ fontSize: 12, fontWeight: FONT_WEIGHT.title, color: tokens.muted, textTransform: 'uppercase' }}>
              {isEs ? 'Guía de técnica' : 'Form guide'}
            </Text>
            <Text style={{ fontSize: 14, color: tokens.text, lineHeight: 22 }}>
              {isEs ? selected.instructions_es : selected.instructions_en}
            </Text>
          </View>
        </ScrollView>
      ) : (
        <View style={{ flex: 1 }}>
          {creating ? (
            <View
              style={{
                margin: SPACING.lg,
                padding: SPACING.lg,
                borderRadius: RADIUS.xl,
                backgroundColor: tokens.surface,
                borderWidth: 1,
                borderColor: tokens.brandPrimary,
                gap: SPACING.md,
              }}>
              <Text style={{ fontSize: 14, fontWeight: FONT_WEIGHT.title, color: tokens.text }}>
                {isEs ? 'Crear ejercicio personalizado' : 'Create custom exercise'}
              </Text>
              <TextInput
                value={customName}
                onChangeText={setCustomName}
                placeholder={isEs ? 'Ej. Press en máquina convergente' : 'e.g. Converging Chest Press'}
                placeholderTextColor={tokens.muted}
                style={{
                  height: TOUCH_MIN,
                  paddingHorizontal: SPACING.md,
                  borderRadius: RADIUS.md,
                  backgroundColor: tokens.inputBg,
                  borderWidth: 1,
                  borderColor: tokens.inputBorder,
                  color: tokens.text,
                }}
              />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
                {FILTERS.filter((f) => f.id !== 'all').map((f) => (
                  <Pressable
                    key={f.id}
                    onPress={() => setCustomMuscle(f.id as MuscleGroup)}
                    style={{
                      paddingHorizontal: 12,
                      paddingVertical: 8,
                      borderRadius: RADIUS.md,
                      backgroundColor: customMuscle === f.id ? tokens.brandPrimary : tokens.elevated,
                    }}>
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: FONT_WEIGHT.title,
                        color: customMuscle === f.id ? tokens.onBrandPrimary : tokens.muted,
                      }}>
                      {isEs ? f.es : f.en}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
              <Pressable
                onPress={handleCreateCustom}
                style={{
                  height: TOUCH_MIN,
                  borderRadius: RADIUS.md,
                  backgroundColor: tokens.brandPrimary,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                <Text style={{ fontSize: 13, fontWeight: FONT_WEIGHT.title, color: tokens.onBrandPrimary }}>
                  {isEs ? 'Guardar ejercicio' : 'Save exercise'}
                </Text>
              </Pressable>
            </View>
          ) : null}

          {/* Search & Filters */}
          <View style={{ paddingHorizontal: SPACING.lg, paddingTop: SPACING.md, gap: SPACING.sm }}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                height: TOUCH_MIN,
                paddingHorizontal: SPACING.md,
                borderRadius: RADIUS.lg,
                backgroundColor: tokens.surface,
                borderWidth: 1,
                borderColor: tokens.inputBorder,
                gap: 8,
              }}>
              <Search size={16} color={tokens.muted} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder={isEs ? 'Buscar ejercicio...' : 'Search exercise...'}
                placeholderTextColor={tokens.muted}
                style={{ flex: 1, color: tokens.text, fontSize: 14 }}
              />
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingBottom: 4 }}>
              {FILTERS.map((f) => {
                const active = muscleFilter === f.id;
                return (
                  <Pressable
                    key={f.id}
                    onPress={() => setMuscleFilter(f.id)}
                    style={{
                      height: 36,
                      paddingHorizontal: 12,
                      borderRadius: RADIUS.md,
                      backgroundColor: active ? tokens.brandPrimary : tokens.surface,
                      borderWidth: 1,
                      borderColor: active ? tokens.brandPrimary : tokens.border,
                      justifyContent: 'center',
                    }}>
                    <Text style={{ fontSize: 12, fontWeight: FONT_WEIGHT.title, color: active ? tokens.onBrandPrimary : tokens.muted }}>
                      {isEs ? f.es : f.en}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          <FlatList
            data={filtered}
            keyExtractor={(item) => item.id}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ padding: SPACING.lg, gap: SPACING.sm, paddingBottom: insets.bottom + SPACING.xxl }}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => setSelected(item)}
                style={{
                  backgroundColor: tokens.surface,
                  borderRadius: RADIUS.lg,
                  borderWidth: 1,
                  borderColor: tokens.border,
                  padding: SPACING.lg,
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 14, fontWeight: FONT_WEIGHT.title, color: tokens.text }}>
                    {isEs ? item.name_es : item.name_en}
                  </Text>
                  <Text style={{ fontSize: 12, color: tokens.muted, marginTop: 2 }}>
                    {item.primary_muscle} · {item.equipment}
                  </Text>
                </View>
                {item.is_custom === 1 ? (
                  <View style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: RADIUS.pill, backgroundColor: tokens.softBrand }}>
                    <Text style={{ fontSize: 11, fontWeight: FONT_WEIGHT.title, color: tokens.textBrand }}>Custom</Text>
                  </View>
                ) : null}
              </Pressable>
            )}
          />
        </View>
      )}
    </View>
  );
}
