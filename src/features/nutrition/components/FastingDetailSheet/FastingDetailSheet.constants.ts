export const FASTING_ARC_SIZE = 216;
export const FASTING_ARC_RADIUS = 88;
export const FASTING_ARC_CIRCUMFERENCE = 2 * Math.PI * FASTING_ARC_RADIUS;

export const FASTING_MILESTONE_ID = {
  DIGESTION: 'digestion',
  GLYCOGEN: 'glycogen',
  FAT_BURN: 'fat_burn',
  AUTOPHAGY: 'autophagy',
} as const;

export const FASTING_MILESTONES = [
  { id: FASTING_MILESTONE_ID.DIGESTION, hours: 4, angleDeg: 145 },
  { id: FASTING_MILESTONE_ID.GLYCOGEN, hours: 8, angleDeg: 205 },
  { id: FASTING_MILESTONE_ID.FAT_BURN, hours: 12, angleDeg: 280 },
  { id: FASTING_MILESTONE_ID.AUTOPHAGY, hours: 16, angleDeg: 345 },
] as const;

export const START_OFFSET_PRESETS = [
  { labelEs: '-2h', labelEn: '-2h', deltaMin: -120 },
  { labelEs: '-1h', labelEn: '-1h', deltaMin: -60 },
  { labelEs: '-30m', labelEn: '-30m', deltaMin: -30 },
  { labelEs: '+30m', labelEn: '+30m', deltaMin: 30 },
] as const;
