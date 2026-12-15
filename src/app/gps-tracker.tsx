import { useKeepAwake } from 'expo-keep-awake';
import { MapPin, Pause, Play } from 'lucide-react-native';
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Polyline } from 'react-native-svg';

import { Card } from '@/components/atoms/Card';
import { ScreenHeader } from '@/components/molecules/ScreenHeader';
import { type OutdoorActivityType, useGpsTracker } from '@/features/gps/hooks/useGpsTracker';
import { useAppTheme } from '@/theme/themeContext';
import { FONT_WEIGHT, RADIUS, SPACING, TOUCH_MIN } from '@/theme/tokens';

function formatTime(sec: number): string {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export default function GpsTrackerScreen() {
  useKeepAwake();
  const { tokens } = useAppTheme();
  const { i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const vm = useGpsTracker();
  const isEs = i18n.language !== 'en';

  const polylineCoords = useMemo(() => {
    if (vm.points.length < 2) return '';
    const lats = vm.points.map((p) => p.latitude);
    const lngs = vm.points.map((p) => p.longitude);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);
    const latSpan = Math.max(0.0005, maxLat - minLat);
    const lngSpan = Math.max(0.0005, maxLng - minLng);

    return vm.points
      .map((p) => {
        const x = 24 + ((p.longitude - minLng) / lngSpan) * 252;
        const y = 156 - ((p.latitude - minLat) / latSpan) * 132;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [vm.points]);

  return (
    <View style={[styles.screen, { backgroundColor: tokens.bg, paddingTop: insets.top }]}>
      <ScreenHeader title={isEs ? 'Tracking GPS en Vivo' : 'Live GPS Tracker'} />

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + SPACING.xxl }]}>
        {/* Activity Selector */}
        <View style={styles.selectorRow}>
          {(
            [
              { id: 'walking', es: 'Caminata', en: 'Walk' },
              { id: 'running', es: 'Correr', en: 'Run' },
              { id: 'cycling', es: 'Ciclismo', en: 'Cycle' },
            ] as Array<{ id: OutdoorActivityType; es: string; en: string }>
          ).map((a) => {
            const active = vm.activity === a.id;
            return (
              <Pressable
                key={a.id}
                disabled={vm.isTracking}
                onPress={() => vm.setActivity(a.id)}
                style={[
                  styles.modeBtn,
                  {
                    backgroundColor: active ? tokens.brandPrimary : tokens.surface,
                    borderColor: active ? tokens.brandPrimary : tokens.border,
                  },
                ]}>
                <Text style={[styles.modeText, { color: active ? tokens.onBrandPrimary : tokens.muted }]}>
                  {isEs ? a.es : a.en}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Live Route Canvas */}
        <Card style={styles.mapCard}>
          <View style={styles.mapHeader}>
            <View style={styles.inlineRow}>
              <MapPin size={15} color={tokens.textBrand} />
              <Text style={[styles.mapStatus, { color: tokens.textBrand }]}>
                {vm.isTracking
                  ? isEs
                    ? `GPS activo · ${vm.points.length} puntos`
                    : `GPS active · ${vm.points.length} pts`
                  : isEs
                    ? 'Listo para iniciar ruta'
                    : 'Ready to track route'}
              </Text>
            </View>
          </View>
          <View style={[styles.svgBox, { backgroundColor: tokens.elevated }]}>
            <Svg width="100%" height={180} viewBox="0 0 300 180">
              {polylineCoords ? (
                <Polyline
                  points={polylineCoords}
                  fill="none"
                  stroke={tokens.brandPrimary}
                  strokeWidth={4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ) : (
                <Circle cx="150" cy="90" r="8" fill={tokens.brandPrimary} />
              )}
            </Svg>
          </View>
          {vm.permissionStatus === 'denied' ? (
            <Text style={[styles.errorText, { color: tokens.textDanger }]}>
              {isEs
                ? 'Activa los permisos de ubicación en ajustes para trazar tu ruta GPS.'
                : 'Enable location permissions in settings to trace your GPS route.'}
            </Text>
          ) : null}
        </Card>

        {/* Live Metrics */}
        <Card>
          <View style={styles.timeBlock}>
            <Text style={[styles.metricLabel, { color: tokens.muted }]}>{isEs ? 'Tiempo' : 'Time'}</Text>
            <Text style={[styles.heroTime, { color: tokens.text }]}>{formatTime(vm.elapsedSeconds)}</Text>
          </View>

          <View style={styles.grid}>
            <View style={[styles.metricBox, { backgroundColor: tokens.elevated }]}>
              <Text style={[styles.metricLabel, { color: tokens.muted }]}>{isEs ? 'Distancia' : 'Distance'}</Text>
              <Text style={[styles.metricVal, { color: tokens.text }]}>{vm.metrics.distanceKm.toFixed(2)} km</Text>
            </View>
            <View style={[styles.metricBox, { backgroundColor: tokens.elevated }]}>
              <Text style={[styles.metricLabel, { color: tokens.muted }]}>{isEs ? 'Ritmo' : 'Pace'}</Text>
              <Text style={[styles.metricVal, { color: tokens.text }]}>{vm.metrics.paceFormatted} /km</Text>
            </View>
            <View style={[styles.metricBox, { backgroundColor: tokens.elevated }]}>
              <Text style={[styles.metricLabel, { color: tokens.muted }]}>{isEs ? 'Velocidad' : 'Speed'}</Text>
              <Text style={[styles.metricVal, { color: tokens.text }]}>{vm.metrics.avgSpeedKmh.toFixed(1)} km/h</Text>
            </View>
            <View style={[styles.metricBox, { backgroundColor: tokens.softWarm }]}>
              <Text style={[styles.metricLabel, { color: tokens.textWarm }]}>MET</Text>
              <Text style={[styles.metricVal, { color: tokens.textWarm }]}>~{vm.estimatedKcal} kcal</Text>
            </View>
          </View>

          {!vm.isTracking ? (
            <Pressable onPress={vm.startTracking} style={[styles.primaryBtn, { backgroundColor: tokens.brandPrimary }]}>
              <Play size={16} color={tokens.onBrandPrimary} fill={tokens.onBrandPrimary} />
              <Text style={[styles.primaryText, { color: tokens.onBrandPrimary }]}>
                {isEs ? 'Iniciar recorrido GPS' : 'Start GPS route'}
              </Text>
            </Pressable>
          ) : (
            <View style={styles.controlsRow}>
              <Pressable onPress={vm.togglePause} style={[styles.secondaryBtn, { backgroundColor: tokens.elevated }]}>
                {vm.isPaused ? <Play size={16} color={tokens.text} /> : <Pause size={16} color={tokens.text} />}
                <Text style={[styles.primaryText, { color: tokens.text }]}>
                  {vm.isPaused ? (isEs ? 'Reanudar' : 'Resume') : isEs ? 'Pausar' : 'Pause'}
                </Text>
              </Pressable>
              <Pressable onPress={vm.finishAndSave} style={[styles.primaryBtn, styles.flex1, { backgroundColor: tokens.brandPrimary }]}>
                <Text style={[styles.primaryText, { color: tokens.onBrandPrimary }]}>
                  {isEs ? 'Finalizar y guardar' : 'Finish & save'}
                </Text>
              </Pressable>
            </View>
          )}
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: SPACING.lg, gap: SPACING.lg },
  selectorRow: { flexDirection: 'row', gap: SPACING.sm },
  modeBtn: { flex: 1, height: TOUCH_MIN, borderRadius: RADIUS.md, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  modeText: { fontSize: 13, fontWeight: FONT_WEIGHT.title },
  mapCard: { gap: SPACING.sm },
  mapHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  inlineRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  mapStatus: { fontSize: 12, fontWeight: FONT_WEIGHT.title },
  svgBox: { borderRadius: RADIUS.lg, overflow: 'hidden' },
  errorText: { fontSize: 12 },
  timeBlock: { alignItems: 'center', gap: 2 },
  heroTime: { fontSize: 32, fontWeight: FONT_WEIGHT.hero, fontVariant: ['tabular-nums'] },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  metricBox: { width: '48%', borderRadius: RADIUS.md, padding: SPACING.md, alignItems: 'center', gap: 4 },
  metricLabel: { fontSize: 11 },
  metricVal: { fontSize: 15, fontWeight: FONT_WEIGHT.hero, fontVariant: ['tabular-nums'] },
  primaryBtn: { height: 48, borderRadius: RADIUS.lg, borderCurve: 'continuous', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  secondaryBtn: { flex: 1, height: 48, borderRadius: RADIUS.lg, borderCurve: 'continuous', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  primaryText: { fontSize: 14, fontWeight: FONT_WEIGHT.title },
  controlsRow: { flexDirection: 'row', gap: SPACING.sm },
  flex1: { flex: 1 },
});
