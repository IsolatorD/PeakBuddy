import { Trophy } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Card } from '@/components/atoms/Card';
import { ProgressBar } from '@/components/atoms/ProgressBar';
import { ScreenHeader } from '@/components/molecules/ScreenHeader';
import { getBestEstimated1RmByExercise, getUserProfile, listExercises } from '@/db/database';
import { useDbSnapshot } from '@/db/useDbSnapshot';
import { calculateExerciseRank } from '@/features/ranks/rankEngine';
import { useAppTheme } from '@/theme/themeContext';
import { FONT_WEIGHT, RADIUS, SPACING } from '@/theme/tokens';

export default function RanksScreen() {
  const { tokens } = useAppTheme();
  const { i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const isEs = i18n.language !== 'en';

  const rankedExercises = useDbSnapshot(() => {
    const profile = getUserProfile();
    const bestMap = getBestEstimated1RmByExercise();
    return listExercises()
      .filter((ex) => ex.exercise_type === 'weight_reps')
      .map((ex) => {
        const best1Rm = bestMap[ex.id] ?? 0;
        const rank = calculateExerciseRank(best1Rm, profile.body_weight_kg, ex.slug);
        return { ex, best1Rm, rank };
      })
      .sort((a, b) => b.rank.strengthRatio - a.rank.strengthRatio);
  });

  return (
    <View style={[styles.screen, { backgroundColor: tokens.bg, paddingTop: insets.top }]}>
      <ScreenHeader title={isEs ? 'Rangos de Fuerza' : 'Strength Ranks'} />

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + SPACING.xxl }]}>
        {rankedExercises.map(({ ex, best1Rm, rank }) => (
          <Card key={ex.id}>
            <View style={styles.rowBetween}>
              <View style={styles.flex1}>
                <Text style={[styles.name, { color: tokens.text }]}>{isEs ? ex.name_es : ex.name_en}</Text>
                <Text style={[styles.sub, { color: tokens.muted }]}>
                  {best1Rm > 0
                    ? `1RM Est. ${best1Rm} kg · ${rank.strengthRatio.toFixed(2)}× BW`
                    : isEs
                      ? 'Completa una serie para clasificar'
                      : 'Complete a set to rank'}
                </Text>
              </View>
              <View style={[styles.tierPill, { backgroundColor: tokens.elevated, borderColor: rank.tier.color }]}>
                <Trophy size={13} color={rank.tier.color} />
                <Text style={[styles.tierText, { color: rank.tier.color }]}>
                  {isEs ? rank.tier.labelEs : rank.tier.labelEn}
                </Text>
              </View>
            </View>

            <ProgressBar percent={rank.progressToNextPct} color={rank.tier.color} />

            {rank.nextTier ? (
              <Text style={[styles.nextText, { color: tokens.muted }]}>
                {isEs
                  ? `${rank.progressToNextPct}% hacia ${rank.nextTier.labelEs}`
                  : `${rank.progressToNextPct}% to ${rank.nextTier.labelEn}`}
              </Text>
            ) : (
              <Text style={[styles.nextText, { color: tokens.textBrand }]}>
                {isEs ? 'Rango máximo alcanzado' : 'Max rank reached'}
              </Text>
            )}
          </Card>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: SPACING.lg, gap: SPACING.md },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  flex1: { flex: 1 },
  name: { fontSize: 15, fontWeight: FONT_WEIGHT.title },
  sub: { fontSize: 12, marginTop: 2, fontVariant: ['tabular-nums'] },
  tierPill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: RADIUS.pill, borderWidth: 1 },
  tierText: { fontSize: 12, fontWeight: FONT_WEIGHT.title },
  nextText: { fontSize: 11, fontVariant: ['tabular-nums'] },
});
