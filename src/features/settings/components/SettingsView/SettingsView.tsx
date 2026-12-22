import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { Cloud, Heart } from 'lucide-react-native';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Card } from '@/components/atoms/Card';
import { PeakyMascot } from '@/components/atoms/PeakyMascot';
import { ScreenHeader } from '@/components/molecules/ScreenHeader';
import { StepperRow } from '@/components/molecules/StepperRow';
import { APP_LANG } from '@/constants/appConstants';
import { getUserProfile, updateUserProfile } from '@/db/database';
import { useDbSnapshot } from '@/db/useDbSnapshot';
import { setAppLanguage } from '@/i18n';
import { getSentinelRelease, sendSentinelTestEvent } from '@/monitoring/sentinel';
import { useAppStore } from '@/store/appStore';
import { useAppTheme } from '@/theme/themeContext';
import { SPACING } from '@/theme/tokens';

import {
  SETTINGS_GOAL_LIMITS,
  SETTINGS_LANGUAGE_OPTIONS,
  SETTINGS_THEME_LIST,
  SETTINGS_THEME_OPTIONS,
  SETTINGS_UNIT_OPTIONS,
} from './SettingsView.constants';
import { clampGoalValue } from './SettingsView.helpers';
import { styles } from './SettingsView.styles';
import type { SettingsGoalUpdate } from './SettingsViewInterface';

export function SettingsView() {
  const { mode, tokens, setMode } = useAppTheme();
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const bumpRefresh = useAppStore((s) => s.bumpRefresh);
  const isEs = i18n.language !== APP_LANG.EN;

  const profile = useDbSnapshot(() => getUserProfile());

  const [stepsTarget, setStepsTarget] = useState(profile.daily_steps_target);
  const [moveTarget, setMoveTarget] = useState(profile.daily_move_minutes_target);
  const [stretchTarget, setStretchTarget] = useState(profile.daily_stretch_minutes_target);
  const [sentinelTestStatus, setSentinelTestStatus] = useState<string | null>(null);

  const saveGoals = (next: SettingsGoalUpdate) => {
    Haptics.selectionAsync();
    updateUserProfile({
      daily_steps_target: next.steps ?? stepsTarget,
      daily_move_minutes_target: next.move ?? moveTarget,
      daily_stretch_minutes_target: next.stretch ?? stretchTarget,
      unit_weight: next.unit ?? profile.unit_weight,
    });
    bumpRefresh();
  };

  return (
    <View style={[styles.screen, { backgroundColor: tokens.bg, paddingTop: insets.top }]}>
      <ScreenHeader title={t('settings.title')} />

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + SPACING.xxl }]}>
        <Card style={styles.rowCard}>
          <PeakyMascot size={56} />
          <View style={styles.flex1}>
            <Text style={[styles.name, { color: tokens.text }]}>{profile.display_name}</Text>
            <View style={styles.statusRow}>
              <Cloud size={14} color={tokens.textBrand} />
              <Text style={[styles.statusText, { color: tokens.textBrand }]}>{t('settings.offlineStatus')}</Text>
            </View>
          </View>
        </Card>

        <Card>
          <View style={styles.prefRow}>
            <Text style={[styles.prefLabel, { color: tokens.text }]}>{t('settings.language')}</Text>
            <View style={styles.chipRow}>
              {SETTINGS_LANGUAGE_OPTIONS.map((lang) => (
                <Pressable
                  key={lang}
                  onPress={() => {
                    setAppLanguage(lang);
                    updateUserProfile({ language: lang });
                    bumpRefresh();
                  }}
                  style={[styles.chip, { backgroundColor: i18n.language === lang ? tokens.brandPrimary : tokens.elevated }]}>
                  <Text style={[styles.chipText, { color: i18n.language === lang ? tokens.onBrandPrimary : tokens.muted }]}>
                    {lang.toUpperCase()}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View style={styles.prefRow}>
            <Text style={[styles.prefLabel, { color: tokens.text }]}>{t('settings.theme')}</Text>
            <View style={styles.chipRow}>
              {SETTINGS_THEME_LIST.map((m) => (
                <Pressable
                  key={m}
                  onPress={() => setMode(m)}
                  style={[styles.chip, { backgroundColor: mode === m ? tokens.brandPrimary : tokens.elevated }]}>
                  <Text style={[styles.chipText, { color: mode === m ? tokens.onBrandPrimary : tokens.muted }]}>
                    {m === SETTINGS_THEME_OPTIONS.DARK ? 'Dark' : 'Light'}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View style={styles.prefRow}>
            <Text style={[styles.prefLabel, { color: tokens.text }]}>{t('settings.units')}</Text>
            <View style={styles.chipRow}>
              {SETTINGS_UNIT_OPTIONS.map((u) => (
                <Pressable
                  key={u}
                  onPress={() => saveGoals({ unit: u })}
                  style={[styles.chip, { backgroundColor: profile.unit_weight === u ? tokens.brandPrimary : tokens.elevated }]}>
                  <Text style={[styles.chipText, { color: profile.unit_weight === u ? tokens.onBrandPrimary : tokens.muted }]}>
                    {u.toUpperCase()}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </Card>

        <Card>
          <Text style={[styles.sectionTitle, { color: tokens.muted }]}>
            {isEs ? 'Metas diarias sugeridas' : 'Suggested daily goals'}
          </Text>
          <StepperRow
            label={isEs ? 'Pasos diarios' : 'Daily steps'}
            valueLabel={stepsTarget.toLocaleString()}
            onDecrement={() => {
              const v = clampGoalValue(stepsTarget, -SETTINGS_GOAL_LIMITS.STEPS_STEP, SETTINGS_GOAL_LIMITS.STEPS_MIN, SETTINGS_GOAL_LIMITS.STEPS_MAX);
              setStepsTarget(v);
              saveGoals({ steps: v });
            }}
            onIncrement={() => {
              const v = clampGoalValue(stepsTarget, SETTINGS_GOAL_LIMITS.STEPS_STEP, SETTINGS_GOAL_LIMITS.STEPS_MIN, SETTINGS_GOAL_LIMITS.STEPS_MAX);
              setStepsTarget(v);
              saveGoals({ steps: v });
            }}
          />
          <StepperRow
            label={isEs ? 'Minutos de movimiento' : 'Active move minutes'}
            valueLabel={`${moveTarget} m`}
            onDecrement={() => {
              const v = clampGoalValue(moveTarget, -SETTINGS_GOAL_LIMITS.MOVE_STEP, SETTINGS_GOAL_LIMITS.MOVE_MIN, SETTINGS_GOAL_LIMITS.MOVE_MAX);
              setMoveTarget(v);
              saveGoals({ move: v });
            }}
            onIncrement={() => {
              const v = clampGoalValue(moveTarget, SETTINGS_GOAL_LIMITS.MOVE_STEP, SETTINGS_GOAL_LIMITS.MOVE_MIN, SETTINGS_GOAL_LIMITS.MOVE_MAX);
              setMoveTarget(v);
              saveGoals({ move: v });
            }}
          />
          <StepperRow
            label={isEs ? 'Estiramiento / Respiración' : 'Stretch / Breathing'}
            valueLabel={`${stretchTarget} m`}
            onDecrement={() => {
              const v = clampGoalValue(stretchTarget, -SETTINGS_GOAL_LIMITS.STRETCH_STEP, SETTINGS_GOAL_LIMITS.STRETCH_MIN, SETTINGS_GOAL_LIMITS.STRETCH_MAX);
              setStretchTarget(v);
              saveGoals({ stretch: v });
            }}
            onIncrement={() => {
              const v = clampGoalValue(stretchTarget, SETTINGS_GOAL_LIMITS.STRETCH_STEP, SETTINGS_GOAL_LIMITS.STRETCH_MIN, SETTINGS_GOAL_LIMITS.STRETCH_MAX);
              setStretchTarget(v);
              saveGoals({ stretch: v });
            }}
          />
        </Card>

        <Card style={styles.rowCard}>
          <View style={[styles.heartBadge, { backgroundColor: tokens.softDanger }]}>
            <Heart size={18} color={tokens.textDanger} />
          </View>
          <View style={styles.flex1}>
            <Text style={[styles.healthTitle, { color: tokens.text }]}>Apple Health / Health Connect</Text>
            <Text style={[styles.healthSub, { color: tokens.muted }]}>
              {isEs ? 'Preparado para v1.2 (Development Build)' : 'Ready for v1.2 (Development Build)'}
            </Text>
          </View>
        </Card>

        {__DEV__ ? (
          <Card>
            <Text style={[styles.sectionTitle, { color: tokens.muted }]}>
              Sentinel Monitoring ({getSentinelRelease()})
            </Text>
            <Text style={[styles.healthSub, { color: tokens.muted }]}>
              {sentinelTestStatus ??
                (isEs
                  ? 'Conectado a sentinel.danrod.dev. Envía un evento de prueba para verificar.'
                  : 'Connected to sentinel.danrod.dev. Send a test event to verify.')}
            </Text>
            <Pressable
              onPress={async () => {
                Haptics.selectionAsync();
                setSentinelTestStatus(isEs ? 'Enviando evento...' : 'Sending event...');
                const id = await sendSentinelTestEvent();
                setSentinelTestStatus(
                  id
                    ? isEs
                      ? `Evento enviado a Sentinel (ID: ${id})`
                      : `Event sent to Sentinel (ID: ${id})`
                    : isEs
                      ? 'Sentinel inactivo (revisa EXPO_PUBLIC_SENTINEL_DSN)'
                      : 'Sentinel disabled (check EXPO_PUBLIC_SENTINEL_DSN)',
                );
              }}
              style={[styles.wizardBtn, { backgroundColor: tokens.softBrand }]}>
              <Text style={[styles.chipText, { color: tokens.textBrand }]}>
                {isEs ? 'Enviar evento de prueba a Sentinel' : 'Send test event to Sentinel'}
              </Text>
            </Pressable>
          </Card>
        ) : null}

        <Pressable onPress={() => router.push('/onboarding')} style={[styles.wizardBtn, { backgroundColor: tokens.elevated }]}>
          <Text style={[styles.chipText, { color: tokens.textBrand }]}>
            {isEs ? 'Abrir asistente de configuración (Onboarding)' : 'Run setup wizard (Onboarding)'}
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}
