import { StyleSheet } from 'react-native';

import { FONT_WEIGHT, RADIUS, SPACING } from '@/theme/tokens';

export const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: SPACING.lg, gap: SPACING.md },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  flex1: { flex: 1 },
  name: { fontSize: 15, fontWeight: FONT_WEIGHT.title },
  sub: { fontSize: 12, marginTop: 2, fontVariant: ['tabular-nums'] },
  tierPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  tierText: { fontSize: 12, fontWeight: FONT_WEIGHT.title },
  nextText: { fontSize: 11, fontVariant: ['tabular-nums'] },
});
