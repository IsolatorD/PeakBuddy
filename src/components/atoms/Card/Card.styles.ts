import { StyleSheet } from 'react-native';

import { CARD_DEFAULTS } from './Card.constants';

export const styles = StyleSheet.create({
  container: {
    borderRadius: CARD_DEFAULTS.borderRadius,
    borderCurve: 'continuous',
    borderWidth: CARD_DEFAULTS.borderWidth,
    padding: CARD_DEFAULTS.padding,
    gap: CARD_DEFAULTS.gap,
  },
});
