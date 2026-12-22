import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';

import { PeakyMascot } from '@/components/atoms/PeakyMascot';
import { APP_LANG } from '@/constants/appConstants';
import { useAppTheme } from '@/theme/themeContext';

import { styles } from './ErrorFallback.styles';
import type { ErrorFallbackProps } from './ErrorFallbackInterface';

export function ErrorFallback({ eventId, resetError }: ErrorFallbackProps) {
  const { tokens } = useAppTheme();
  const { i18n } = useTranslation();
  const isEs = i18n.language !== APP_LANG.EN;

  return (
    <View style={[styles.screen, { backgroundColor: tokens.bg }]}>
      <View
        style={[
          styles.card,
          { backgroundColor: tokens.surface, borderColor: tokens.border },
        ]}>
        <PeakyMascot size={68} mood="happy" />
        <Text style={[styles.title, { color: tokens.text }]}>
          {isEs ? 'Algo salió mal' : 'Something went wrong'}
        </Text>
        <Text style={[styles.body, { color: tokens.muted }]}>
          {isEs
            ? 'Ya enviamos el reporte técnico a Sentinel para revisarlo. Tus datos locales siguen seguros.'
            : 'We sent the technical report to Sentinel. Your local data is safe.'}
        </Text>
        {eventId ? (
          <Text style={[styles.eventId, { color: tokens.muted }]}>ID: {eventId}</Text>
        ) : null}
        <Pressable
          onPress={resetError}
          style={[styles.retryBtn, { backgroundColor: tokens.brandPrimary }]}>
          <Text style={[styles.retryText, { color: tokens.onBrandPrimary }]}>
            {isEs ? 'Reintentar' : 'Try again'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
