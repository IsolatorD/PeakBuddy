import { AlertTriangle, CheckCircle2 } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';

import { FormBottomSheet } from '@/components/molecules/FormBottomSheet';
import { APP_LANG } from '@/constants/appConstants';
import { formatDurationHms, formatHoursMinutes } from '@/features/nutrition/fastingStats';
import { useAppTheme } from '@/theme/themeContext';

import { FASTING_END_SHEET_MAX_RATIO } from './FastingEndSheet.constants';
import { styles } from './FastingEndSheet.styles';
import type { FastingEndSheetProps } from './FastingEndSheetInterface';

export function FastingEndSheet({
  visible,
  protocol,
  targetHours,
  elapsedSeconds,
  onContinue,
  onConfirmEnd,
}: FastingEndSheetProps) {
  const { tokens } = useAppTheme();
  const { i18n } = useTranslation();
  const isEs = i18n.language !== APP_LANG.EN;

  const targetSeconds = targetHours * 3600;
  const remainingSeconds = Math.max(0, targetSeconds - elapsedSeconds);
  const remainingMinutes = Math.ceil(remainingSeconds / 60);
  const goalMet = remainingSeconds === 0;
  const pct = Math.min(100, Math.round((elapsedSeconds / targetSeconds) * 100));

  return (
    <FormBottomSheet
      visible={visible}
      onClose={onContinue}
      title={isEs ? '¿Terminar ayuno?' : 'End fasting?'}
      subtitle={isEs ? `Protocolo ${protocol} · Meta ${targetHours}h` : `Protocol ${protocol} · Goal ${targetHours}h`}
      maxHeightRatio={FASTING_END_SHEET_MAX_RATIO}
      footer={
        <View style={styles.actions}>
          <Pressable
            onPress={onContinue}
            style={[styles.primaryBtn, { backgroundColor: tokens.brandPrimary }]}>
            <Text style={[styles.primaryText, { color: tokens.onBrandPrimary }]}>
              {isEs ? 'Seguir ayunando' : 'Keep fasting'}
            </Text>
          </Pressable>
          <Pressable
            onPress={onConfirmEnd}
            style={[
              styles.secondaryBtn,
              { backgroundColor: goalMet ? tokens.softBrand : tokens.softDanger },
            ]}>
            <Text
              style={[
                styles.secondaryText,
                { color: goalMet ? tokens.textBrand : tokens.textDanger },
              ]}>
              {isEs ? 'Terminar ayuno ahora' : 'End fast now'}
            </Text>
          </Pressable>
        </View>
      }>
      <View style={[styles.timerCard, { backgroundColor: tokens.elevated }]}>
        <Text style={[styles.timerLabel, { color: tokens.muted }]}>
          {isEs ? 'Tiempo transcurrido' : 'Elapsed time'}
        </Text>
        <Text style={[styles.timerValue, { color: tokens.text }]}>
          {formatDurationHms(elapsedSeconds)}
        </Text>
        <Text style={[styles.timerSub, { color: tokens.textWarm }]}>
          {pct}% {isEs ? `de tu meta de ${targetHours}h` : `of your ${targetHours}h goal`}
        </Text>
      </View>

      <View
        style={[
          styles.alertBox,
          { backgroundColor: goalMet ? tokens.softBrand : tokens.softWarm },
        ]}>
        {goalMet ? (
          <CheckCircle2 size={18} color={tokens.textBrand} />
        ) : (
          <AlertTriangle size={18} color={tokens.textWarm} />
        )}
        <Text
          style={[
            styles.alertText,
            { color: goalMet ? tokens.textBrand : tokens.textWarm },
          ]}>
          {goalMet
            ? isEs
              ? `¡Meta cumplida! Ya alcanzaste tus ${targetHours}h y sumarás a tu racha de ayuno.`
              : `Goal reached! You completed ${targetHours}h and will extend your fasting streak.`
            : isEs
              ? `Aún te faltan ${formatHoursMinutes(remainingMinutes)} para cumplir tu meta diaria de ${targetHours}h. Si terminas ahora, quedará registrado como incompleto.`
              : `You still have ${formatHoursMinutes(remainingMinutes)} left to reach your ${targetHours}h daily goal. Ending now will log it as incomplete.`}
        </Text>
      </View>
    </FormBottomSheet>
  );
}
