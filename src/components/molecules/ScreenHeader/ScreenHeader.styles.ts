import { StyleSheet } from 'react-native';

import { FONT_WEIGHT } from '@/theme/tokens';

import { SCREEN_HEADER_DEFAULTS } from './ScreenHeader.constants';

export const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SCREEN_HEADER_DEFAULTS.paddingHorizontal,
    paddingVertical: SCREEN_HEADER_DEFAULTS.paddingVertical,
    borderBottomWidth: 1,
    gap: SCREEN_HEADER_DEFAULTS.gap,
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SCREEN_HEADER_DEFAULTS.gap,
    flex: 1,
  },
  backButton: {
    width: SCREEN_HEADER_DEFAULTS.backButtonSize,
    height: SCREEN_HEADER_DEFAULTS.backButtonSize,
    borderRadius: SCREEN_HEADER_DEFAULTS.radius,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: SCREEN_HEADER_DEFAULTS.titleSize,
    fontWeight: FONT_WEIGHT.hero,
    flex: 1,
  },
});
