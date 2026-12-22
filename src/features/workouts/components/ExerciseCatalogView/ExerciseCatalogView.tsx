import { router } from 'expo-router';
import { ChevronLeft, Plus, Search } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Card } from '@/components/atoms/Card';
import { APP_LANG } from '@/constants/appConstants';
import { type ExerciseRow, listExercises } from '@/db/database';
import { useDbSnapshot } from '@/db/useDbSnapshot';
import { CustomExerciseSheet } from '@/features/workouts/components/CustomExerciseSheet';
import { useAppTheme } from '@/theme/themeContext';
import { SPACING } from '@/theme/tokens';

import { CATALOG_FILTER_ALL, CATALOG_FILTERS } from './ExerciseCatalogView.constants';
import { filterCatalogExercises } from './ExerciseCatalogView.helpers';
import { styles } from './ExerciseCatalogView.styles';
import type { CatalogFilterId } from './ExerciseCatalogViewInterface';

export function ExerciseCatalogView() {
  const { tokens } = useAppTheme();
  const { i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const isEs = i18n.language !== APP_LANG.EN;

  const [query, setQuery] = useState('');
  const [muscleFilter, setMuscleFilter] = useState<CatalogFilterId>(CATALOG_FILTER_ALL);
  const [selected, setSelected] = useState<ExerciseRow | null>(null);
  const [creating, setCreating] = useState(false);

  const exercises = useDbSnapshot(() => listExercises());

  const filtered = useMemo(
    () => filterCatalogExercises(exercises, muscleFilter, query),
    [exercises, query, muscleFilter],
  );

  return (
    <View style={[styles.screen, { backgroundColor: tokens.bg, paddingTop: insets.top }]}>
      <View style={[styles.header, { borderBottomColor: tokens.border, backgroundColor: tokens.surface }]}>
        <View style={styles.headerLeft}>
          <Pressable
            onPress={() => (selected ? setSelected(null) : router.back())}
            style={[styles.backBtn, { backgroundColor: tokens.elevated }]}>
            <ChevronLeft size={20} color={tokens.text} />
          </Pressable>
          <Text numberOfLines={1} style={[styles.headerTitle, { color: tokens.text }]}>
            {selected
              ? isEs
                ? selected.name_es
                : selected.name_en
              : isEs
                ? 'Catálogo Offline'
                : 'Exercise Library'}
          </Text>
        </View>
        {!selected ? (
          <Pressable
            onPress={() => setCreating(true)}
            style={[styles.customBtn, { backgroundColor: tokens.softBrand }]}>
            <Plus size={15} color={tokens.textBrand} />
            <Text style={[styles.customBtnText, { color: tokens.textBrand }]}>
              {isEs ? 'Propio' : 'Custom'}
            </Text>
          </Pressable>
        ) : null}
      </View>

      {selected ? (
        <ScrollView contentContainerStyle={styles.detailContent}>
          <Card>
            <View style={styles.badgeRow}>
              <View style={[styles.badge, { backgroundColor: tokens.softBrand }]}>
                <Text style={[styles.badgeText, { color: tokens.textBrand }]}>
                  {selected.primary_muscle} (1.0×)
                </Text>
              </View>
              <View style={[styles.badge, { backgroundColor: tokens.softAccent }]}>
                <Text style={[styles.badgeText, { color: tokens.textAccent }]}>
                  {selected.equipment}
                </Text>
              </View>
            </View>

            <Text style={[styles.sectionLabel, { color: tokens.muted }]}>
              {isEs ? 'Guía de técnica' : 'Form guide'}
            </Text>
            <Text style={[styles.instructions, { color: tokens.text }]}>
              {isEs ? selected.instructions_es : selected.instructions_en}
            </Text>
          </Card>
        </ScrollView>
      ) : (
        <View style={styles.flex1}>
          <View style={styles.searchArea}>
            <View style={[styles.searchBox, { backgroundColor: tokens.surface, borderColor: tokens.inputBorder }]}>
              <Search size={16} color={tokens.muted} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder={isEs ? 'Buscar ejercicio...' : 'Search exercise...'}
                placeholderTextColor={tokens.muted}
                style={[styles.searchInput, { color: tokens.text }]}
              />
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filtersContent}>
              {CATALOG_FILTERS.map((f) => {
                const active = muscleFilter === f.id;
                return (
                  <Pressable
                    key={f.id}
                    onPress={() => setMuscleFilter(f.id)}
                    style={[
                      styles.filterChip,
                      {
                        backgroundColor: active ? tokens.brandPrimary : tokens.surface,
                        borderColor: active ? tokens.brandPrimary : tokens.border,
                      },
                    ]}>
                    <Text style={[styles.filterText, { color: active ? tokens.onBrandPrimary : tokens.muted }]}>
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
            contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + SPACING.xxl }]}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => setSelected(item)}
                style={[styles.exRow, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
                <View style={styles.flex1}>
                  <Text style={[styles.exName, { color: tokens.text }]}>
                    {isEs ? item.name_es : item.name_en}
                  </Text>
                  <Text style={[styles.exSub, { color: tokens.muted }]}>
                    {item.primary_muscle} · {item.equipment}
                  </Text>
                </View>
                {item.is_custom === 1 ? (
                  <View style={[styles.customTag, { backgroundColor: tokens.softBrand }]}>
                    <Text style={[styles.customTagText, { color: tokens.textBrand }]}>Custom</Text>
                  </View>
                ) : null}
              </Pressable>
            )}
          />
        </View>
      )}
      <CustomExerciseSheet visible={creating} onClose={() => setCreating(false)} />
    </View>
  );
}
