import { StyleSheet } from 'react-native';

import { FONT_WEIGHT, RADIUS, SPACING, TOUCH_MIN } from '@/theme/tokens';

export const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex1: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  backBtn: { width: TOUCH_MIN, height: TOUCH_MIN, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 18, fontWeight: FONT_WEIGHT.hero },
  newBtn: { height: 40, paddingHorizontal: 12, borderRadius: RADIUS.md, flexDirection: 'row', alignItems: 'center', gap: 4 },
  newBtnText: { fontSize: 12, fontWeight: FONT_WEIGHT.title },
  content: { padding: SPACING.lg, gap: SPACING.lg },
  mealRow: { flexDirection: 'row', gap: 6 },
  mealChip: { flex: 1, height: 40, borderRadius: RADIUS.md, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  mealChipText: { fontSize: 11, fontWeight: FONT_WEIGHT.title },
  sectionLabel: { fontSize: 12, fontWeight: FONT_WEIGHT.title, textTransform: 'uppercase' },
  emptyText: { fontSize: 13 },
  logRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1 },
  itemTitle: { fontSize: 14, fontWeight: FONT_WEIGHT.title },
  itemSub: { fontSize: 12, marginTop: 2, fontVariant: ['tabular-nums'] },
  deleteBtn: { width: 38, height: 38, borderRadius: RADIUS.sm, alignItems: 'center', justifyContent: 'center' },
  frequentsSection: { gap: SPACING.sm },
  foodRow: {
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  addIconBox: { width: TOUCH_MIN, height: TOUCH_MIN, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center' },
});
