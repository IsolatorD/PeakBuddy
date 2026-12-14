import { StyleSheet } from 'react-native';

import { RADIUS } from '@/theme/tokens';

export const styles = StyleSheet.create({
  track: {
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: RADIUS.pill,
  },
});
