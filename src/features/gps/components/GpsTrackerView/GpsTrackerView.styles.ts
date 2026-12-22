import { StyleSheet } from 'react-native';

import { FONT_WEIGHT, RADIUS, SPACING, TOUCH_MIN } from '@/theme/tokens';

export const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: SPACING.lg, gap: SPACING.lg },
  selectorRow: { flexDirection: 'row', gap: SPACING.sm },
  modeBtn: { flex: 1, height: TOUCH_MIN, borderRadius: RADIUS.md, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  modeText: { fontSize: 13, fontWeight: FONT_WEIGHT.title },
  mapCard: { gap: SPACING.sm },
  mapHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  inlineRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  mapStatus: { fontSize: 12, fontWeight: FONT_WEIGHT.title },
  svgBox: { borderRadius: RADIUS.lg, overflow: 'hidden' },
  errorText: { fontSize: 12 },
  timeBlock: { alignItems: 'center', gap: 2 },
  heroTime: { fontSize: 32, fontWeight: FONT_WEIGHT.hero, fontVariant: ['tabular-nums'] },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  metricBox: { width: '48%', borderRadius: RADIUS.md, padding: SPACING.md, alignItems: 'center', gap: 4 },
  metricLabel: { fontSize: 11 },
  metricVal: { fontSize: 15, fontWeight: FONT_WEIGHT.hero, fontVariant: ['tabular-nums'] },
  primaryBtn: { height: 48, borderRadius: RADIUS.lg, borderCurve: 'continuous', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  secondaryBtn: { flex: 1, height: 48, borderRadius: RADIUS.lg, borderCurve: 'continuous', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  primaryText: { fontSize: 14, fontWeight: FONT_WEIGHT.title },
  controlsRow: { flexDirection: 'row', gap: SPACING.sm },
  flex1: { flex: 1 },
});
