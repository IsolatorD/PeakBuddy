import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import type { MuscleGroup } from '@/features/workouts/engine';
import { useAppTheme } from '@/theme/themeContext';

import { HEATMAP_DIMENSIONS, MUSCLE_HEATMAP_SIDE } from './MuscleHeatmap.constants';
import { styles } from './MuscleHeatmap.styles';
import type { MuscleHeatmapProps } from './MuscleHeatmapInterface';

export function MuscleHeatmap({ side, volume, selectedMuscle, onSelectMuscle }: MuscleHeatmapProps) {
  const { tokens } = useAppTheme();

  const fillFor = (m: MuscleGroup) => {
    const sets = volume[m]?.effectiveSets ?? 0;
    if (sets === 0) return tokens.heatmap.none;
    if (sets <= 5) return tokens.heatmap.low;
    if (sets <= 10) return tokens.heatmap.medium;
    if (sets <= 18) return tokens.heatmap.optimal;
    return tokens.heatmap.high;
  };

  const strokeFor = (m: MuscleGroup) => (selectedMuscle === m ? HEATMAP_DIMENSIONS.selectedStrokeColor : 'transparent');
  const strokeWidthFor = (m: MuscleGroup) => (selectedMuscle === m ? HEATMAP_DIMENSIONS.selectedStrokeWidth : 0);

  return (
    <View style={styles.wrapper}>
      <Svg width={HEATMAP_DIMENSIONS.width} height={HEATMAP_DIMENSIONS.height} viewBox="0 0 220 265">
        <Circle cx="110" cy="24" r="15" fill={tokens.muscleIdle} />
        <Rect x="103" y="38" width="14" height="10" rx="5" fill={tokens.muscleIdle} />

        {side === MUSCLE_HEATMAP_SIDE.FRONT ? (
          <>
            <Path onPress={() => onSelectMuscle('shoulders')} d="M74 52 C60 52 54 62 56 76 C62 78 72 74 76 66 Z" fill={fillFor('shoulders')} stroke={strokeFor('shoulders')} strokeWidth={strokeWidthFor('shoulders')} />
            <Path onPress={() => onSelectMuscle('shoulders')} d="M146 52 C160 52 166 62 164 76 C158 78 148 74 144 66 Z" fill={fillFor('shoulders')} stroke={strokeFor('shoulders')} strokeWidth={strokeWidthFor('shoulders')} />
            <Path onPress={() => onSelectMuscle('chest')} d="M78 54 C90 50 106 54 108 66 C108 78 96 84 82 82 C76 80 75 64 78 54 Z" fill={fillFor('chest')} stroke={strokeFor('chest')} strokeWidth={strokeWidthFor('chest')} />
            <Path onPress={() => onSelectMuscle('chest')} d="M142 54 C130 50 114 54 112 66 C112 78 124 84 138 82 C144 80 145 64 142 54 Z" fill={fillFor('chest')} stroke={strokeFor('chest')} strokeWidth={strokeWidthFor('chest')} />
            <Path onPress={() => onSelectMuscle('biceps')} d="M55 80 C48 92 48 108 55 118 C62 118 67 104 66 84 Z" fill={fillFor('biceps')} stroke={strokeFor('biceps')} strokeWidth={strokeWidthFor('biceps')} />
            <Path onPress={() => onSelectMuscle('biceps')} d="M165 80 C172 92 172 108 165 118 C158 118 153 104 154 84 Z" fill={fillFor('biceps')} stroke={strokeFor('biceps')} strokeWidth={strokeWidthFor('biceps')} />
            <Rect onPress={() => onSelectMuscle('abs')} x="88" y="88" width="44" height="46" rx="14" fill={fillFor('abs')} stroke={strokeFor('abs')} strokeWidth={strokeWidthFor('abs')} />
            <Path onPress={() => onSelectMuscle('quads')} d="M84 142 C76 158 76 184 84 202 C94 204 104 194 106 170 L106 144 Z" fill={fillFor('quads')} stroke={strokeFor('quads')} strokeWidth={strokeWidthFor('quads')} />
            <Path onPress={() => onSelectMuscle('quads')} d="M136 142 C144 158 144 184 136 202 C126 204 116 194 114 170 L114 144 Z" fill={fillFor('quads')} stroke={strokeFor('quads')} strokeWidth={strokeWidthFor('quads')} />
            <Rect x="85" y="208" width="16" height="44" rx="8" fill={tokens.muscleIdle} />
            <Rect x="119" y="208" width="16" height="44" rx="8" fill={tokens.muscleIdle} />
          </>
        ) : (
          <>
            <Path onPress={() => onSelectMuscle('upper_back')} d="M76 52 L144 52 C148 64 142 78 134 82 L86 82 C78 78 72 64 76 52 Z" fill={fillFor('upper_back')} stroke={strokeFor('upper_back')} strokeWidth={strokeWidthFor('upper_back')} />
            <Path onPress={() => onSelectMuscle('lats')} d="M82 86 L138 86 L130 122 L90 122 Z" fill={fillFor('lats')} stroke={strokeFor('lats')} strokeWidth={strokeWidthFor('lats')} />
            <Path onPress={() => onSelectMuscle('triceps')} d="M55 76 C48 90 48 108 56 118 C64 116 68 100 66 78 Z" fill={fillFor('triceps')} stroke={strokeFor('triceps')} strokeWidth={strokeWidthFor('triceps')} />
            <Path onPress={() => onSelectMuscle('triceps')} d="M165 76 C172 90 172 108 164 118 C156 116 152 100 154 78 Z" fill={fillFor('triceps')} stroke={strokeFor('triceps')} strokeWidth={strokeWidthFor('triceps')} />
            <Rect onPress={() => onSelectMuscle('glutes')} x="80" y="127" width="60" height="28" rx="14" fill={fillFor('glutes')} stroke={strokeFor('glutes')} strokeWidth={strokeWidthFor('glutes')} />
            <Rect onPress={() => onSelectMuscle('hamstrings')} x="81" y="160" width="24" height="44" rx="12" fill={fillFor('hamstrings')} stroke={strokeFor('hamstrings')} strokeWidth={strokeWidthFor('hamstrings')} />
            <Rect onPress={() => onSelectMuscle('hamstrings')} x="115" y="160" width="24" height="44" rx="12" fill={fillFor('hamstrings')} stroke={strokeFor('hamstrings')} strokeWidth={strokeWidthFor('hamstrings')} />
            <Rect onPress={() => onSelectMuscle('calves')} x="84" y="210" width="18" height="42" rx="9" fill={fillFor('calves')} stroke={strokeFor('calves')} strokeWidth={strokeWidthFor('calves')} />
            <Rect onPress={() => onSelectMuscle('calves')} x="118" y="210" width="18" height="42" rx="9" fill={fillFor('calves')} stroke={strokeFor('calves')} strokeWidth={strokeWidthFor('calves')} />
          </>
        )}
      </Svg>
    </View>
  );
}
