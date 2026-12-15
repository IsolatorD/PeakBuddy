export const FASTING_ARC_SIZE = 216;
export const FASTING_ARC_RADIUS = 88;
export const FASTING_ARC_CIRCUMFERENCE = 2 * Math.PI * FASTING_ARC_RADIUS;

export const FASTING_MILESTONES = [
  { id: 'digestion', hours: 4, angleDeg: 145 },
  { id: 'glycogen', hours: 8, angleDeg: 205 },
  { id: 'fat_burn', hours: 12, angleDeg: 280 },
  { id: 'autophagy', hours: 16, angleDeg: 345 },
] as const;

export const START_OFFSET_PRESETS = [
  { labelEs: '-2h', labelEn: '-2h', deltaMin: -120 },
  { labelEs: '-1h', labelEn: '-1h', deltaMin: -60 },
  { labelEs: '-30m', labelEn: '-30m', deltaMin: -30 },
  { labelEs: '+30m', labelEn: '+30m', deltaMin: 30 },
] as const;
