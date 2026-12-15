import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { Cloud, Heart } from 'lucide-react-native';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Card } from '@/components/atoms/Card';
import { PeakyMascot } from '@/components/atoms/PeakyMascot';
import { ScreenHeader } from '@/components/molecules/ScreenHeader';
import { StepperRow } from '@/components/molecules/StepperRow';
import { getUserProfile, updateUserProfile } from '@/db/database';
import { setAppLanguage } from '@/i18n';
import { useDbSnapshot } from '@/db/useDbSnapshot';
import { getSentinelRelease, sendSentinelTestEvent } from '@/monitoring/sentinel';
import { useAppStore } from '@/store/appStore';
import { useAppTheme } from '@/theme/themeContext';
import { FONT_WEIGHT, RADIUS, SPACING } from '@/theme/tokens';

export default function SettingsScreen() {
  const { mode, tokens, setMode } = useAppTheme();
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const bumpRefresh = useAppStore((s) => s.bumpRefresh);
  const isEs = i18n.language !== 'en';

  const profile = useDbSnapshot(() => getUserProfile());

  const [stepsTarget, setStepsTarget] = useState(profile.daily_steps_target);
  const [moveTarget, setMoveTarget] = useState(profile.daily_move_minutes_target);
  const [stretchTarget, setStretchTarget] = useState(profile.daily_stretch_minutes_target);
  const [sentinelTestStatus, setSentinelTestStatus] = useState<string | null>(null);

  const saveGoals = (next: { steps?: number; move?: number; stretch?: number; unit?: 'kg' | 'lb' }) => {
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
              {(['es', 'en'] as const).map((lang) => (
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
              {(['dark', 'light'] as const).map((m) => (
                <Pressable
                  key={m}
                  onPress={() => setMode(m)}
                  style={[styles.chip, { backgroundColor: mode === m ? tokens.brandPrimary : tokens.elevated }]}>
                  <Text style={[styles.chipText, { color: mode === m ? tokens.onBrandPrimary : tokens.muted }]}>
                    {m === 'dark' ? 'Dark' : 'Light'}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View style={styles.prefRow}>
            <Text style={[styles.prefLabel, { color: tokens.text }]}>{t('settings.units')}</Text>
            <View style={styles.chipRow}>
              {(['kg', 'lb'] as const).map((u) => (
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
              const v = Math.max(3000, stepsTarget - 1000);
              setStepsTarget(v);
              saveGoals({ steps: v });
            }}
            onIncrement={() => {
              const v = Math.min(20000, stepsTarget + 1000);
              setStepsTarget(v);
              saveGoals({ steps: v });
            }}
          />
          <StepperRow
            label={isEs ? 'Minutos de movimiento' : 'Active move minutes'}
            valueLabel={`${moveTarget} m`}
            onDecrement={() => {
              const v = Math.max(10, moveTarget - 5);
              setMoveTarget(v);
              saveGoals({ move: v });
            }}
            onIncrement={() => {
              const v = Math.min(120, moveTarget + 5);
              setMoveTarget(v);
              saveGoals({ move: v });
            }}
          />
          <StepperRow
            label={isEs ? 'Estiramiento / Respiración' : 'Stretch / Breathing'}
            valueLabel={`${stretchTarget} m`}
            onDecrement={() => {
              const v = Math.max(3, stretchTarget - 1);
              setStretchTarget(v);
              saveGoals({ stretch: v });
            }}
            onIncrement={() => {
              const v = Math.min(30, stretchTarget + 1);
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
              {isEs ? 'Preparado para v1.1 (Development Build)' : 'Ready for v1.1 (Development Build)'}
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

const styles = StyleSheet.create({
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
