import { StyleSheet } from 'react-native';

import { FONT_WEIGHT, RADIUS, SPACING, TOUCH_MIN } from '@/theme/tokens';

export const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: SPACING.lg, justifyContent: 'space-between' },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconBtn: { width: TOUCH_MIN, height: TOUCH_MIN, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center' },
  modeToggle: { flexDirection: 'row', borderRadius: RADIUS.md, borderWidth: 1, padding: 3 },
  modeBtn: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: RADIUS.sm },
  modeText: { fontSize: 12, fontWeight: FONT_WEIGHT.title },
  centerArea: { alignItems: 'center', gap: SPACING.xl },
  eyebrow: { fontSize: 13, fontWeight: FONT_WEIGHT.title, textTransform: 'uppercase' },
  outerRing: { width: 210, height: 210, borderRadius: RADIUS.pill, alignItems: 'center', justifyContent: 'center' },
  innerRing: { width: 164, height: 164, borderRadius: RADIUS.pill, borderWidth: 4, alignItems: 'center', justifyContent: 'center', gap: 6 },
  countdown: { fontSize: 34, fontWeight: FONT_WEIGHT.hero, fontVariant: ['tabular-nums'] },
  phaseLabel: { fontSize: 14, fontWeight: FONT_WEIGHT.title },
  focusPill: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingVertical: 10, borderRadius: RADIUS.lg },
  focusText: { fontSize: 12 },
  bottomRow: { flexDirection: 'row', gap: SPACING.sm },
  pauseBtn: { flex: 1, height: 48, borderRadius: RADIUS.lg, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  completeBtn: { flex: 1, height: 48, borderRadius: RADIUS.lg, alignItems: 'center', justifyContent: 'center' },
  btnText: { fontSize: 14, fontWeight: FONT_WEIGHT.title },
});
