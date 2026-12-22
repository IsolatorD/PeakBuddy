export const PEAKY_COLORS = {
  glowHappy: '#10B981',
  glowCelebrate: '#F59E0B',
  bodyTop: '#34D399',
  bodyBottom: '#059669',
  snow: '#F8FAFC',
  headband: '#F59E0B',
  eyes: '#0B1320',
  cheeks: '#FB7185',
} as const;

export const PEAKY_MOOD = {
  HAPPY: 'happy',
  CELEBRATE: 'celebrate',
} as const;

export const PEAKY_DEFAULTS = {
  size: 64,
  mood: PEAKY_MOOD.HAPPY,
} as const;
