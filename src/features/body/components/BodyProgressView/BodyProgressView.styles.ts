import { StyleSheet } from 'react-native';

import { FONT_WEIGHT, RADIUS, SPACING } from '@/theme/tokens';

export const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: SPACING.lg, gap: SPACING.lg },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  inlineRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardTitle: { fontSize: 15, fontWeight: FONT_WEIGHT.title },
  smallBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: RADIUS.md },
  smallBtnText: { fontSize: 12, fontWeight: FONT_WEIGHT.title },
  compareRow: { flexDirection: 'row', gap: SPACING.sm },
  photoBox: { flex: 1, gap: 6 },
  photoImg: { width: '100%', height: 170, borderRadius: RADIUS.lg },
  photoImgSingle: { width: '100%', height: 190, borderRadius: RADIUS.lg },
  photoCaption: { fontSize: 11, fontWeight: FONT_WEIGHT.title, textAlign: 'center', fontVariant: ['tabular-nums'] },
  mutedText: { fontSize: 13, lineHeight: 19 },
  sectionTitle: { fontSize: 12, fontWeight: FONT_WEIGHT.title, textTransform: 'uppercase' },
  histRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1 },
  histDate: { fontSize: 13, fontWeight: FONT_WEIGHT.title, fontVariant: ['tabular-nums'] },
  histVals: { fontSize: 12, fontVariant: ['tabular-nums'] },
});
