import { StyleSheet } from 'react-native';

import { FONT_WEIGHT, RADIUS, SPACING } from '@/theme/tokens';

export const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: SPACING.lg, gap: SPACING.lg },
  flex1: { flex: 1 },
  rowCard: { flexDirection: 'row', alignItems: 'center' },
  name: { fontSize: 16, fontWeight: FONT_WEIGHT.hero },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  statusText: { fontSize: 12, fontWeight: FONT_WEIGHT.medium },
  prefRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  prefLabel: { fontSize: 14 },
  chipRow: { flexDirection: 'row', gap: 6 },
  chip: { height: 38, paddingHorizontal: 14, borderRadius: RADIUS.md, justifyContent: 'center' },
  chipText: { fontSize: 12, fontWeight: FONT_WEIGHT.title },
  sectionTitle: { fontSize: 12, fontWeight: FONT_WEIGHT.title, textTransform: 'uppercase' },
  heartBadge: { width: 42, height: 42, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center' },
  healthTitle: { fontSize: 14, fontWeight: FONT_WEIGHT.title },
  healthSub: { fontSize: 12, marginTop: 2 },
  wizardBtn: { height: 48, borderRadius: RADIUS.lg, alignItems: 'center', justifyContent: 'center' },
});
