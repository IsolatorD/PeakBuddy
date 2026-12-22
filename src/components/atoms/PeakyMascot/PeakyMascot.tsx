import React from 'react';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, Stop } from 'react-native-svg';

import { PEAKY_COLORS, PEAKY_DEFAULTS, PEAKY_MOOD } from './PeakyMascot.constants';
import type { PeakyMascotProps } from './PeakyMascotInterface';

export function PeakyMascot({ size = PEAKY_DEFAULTS.size, mood = PEAKY_DEFAULTS.mood }: PeakyMascotProps) {
  const isCelebrate = mood === PEAKY_MOOD.CELEBRATE;
  const glow = isCelebrate ? PEAKY_COLORS.glowCelebrate : PEAKY_COLORS.glowHappy;

  return (
    <Svg width={size} height={size} viewBox="0 0 80 80" fill="none">
      <Defs>
        <LinearGradient id="peakyBody" x1="40" y1="12" x2="40" y2="68" gradientUnits="userSpaceOnUse">
          <Stop offset="0%" stopColor={PEAKY_COLORS.bodyTop} />
          <Stop offset="100%" stopColor={PEAKY_COLORS.bodyBottom} />
        </LinearGradient>
      </Defs>
      <Circle cx="40" cy="42" r="34" fill={glow} fillOpacity={0.14} />
      <Path
        d="M14 58 C16 40 28 16 40 16 C52 16 64 40 66 58 C67 64 62 67 56 67 L24 67 C18 67 13 64 14 58 Z"
        fill="url(#peakyBody)"
      />
      <Path
        d="M29 30 C33 21 36.5 16 40 16 C43.5 16 47 21 51 30 C48 33 45 29 42 32 C40 34 38 30 35 32 C32 34 30 32 29 30 Z"
        fill={PEAKY_COLORS.snow}
      />
      <Path d="M24 34 Q40 38 56 34" stroke={PEAKY_COLORS.headband} strokeWidth={4} strokeLinecap="round" />
      <Circle cx="32" cy="46" r="3.5" fill={PEAKY_COLORS.eyes} />
      <Circle cx="48" cy="46" r="3.5" fill={PEAKY_COLORS.eyes} />
      <Circle cx="33.2" cy="44.8" r="1.2" fill="#FFFFFF" />
      <Circle cx="49.2" cy="44.8" r="1.2" fill="#FFFFFF" />
      <Ellipse cx="25" cy="51" rx="3.8" ry="2.2" fill={PEAKY_COLORS.cheeks} fillOpacity={0.6} />
      <Ellipse cx="55" cy="51" rx="3.8" ry="2.2" fill={PEAKY_COLORS.cheeks} fillOpacity={0.6} />
      {isCelebrate ? (
        <>
          <Path d="M34 52 Q40 59 46 52 Z" fill={PEAKY_COLORS.eyes} />
          <Path d="M36.5 55 Q40 57 43.5 55" stroke={PEAKY_COLORS.cheeks} strokeWidth={1.8} strokeLinecap="round" />
        </>
      ) : (
        <Path d="M35 52.5 Q40 57 45 52.5" stroke={PEAKY_COLORS.eyes} strokeWidth={2.4} strokeLinecap="round" fill="none" />
      )}
    </Svg>
  );
}
