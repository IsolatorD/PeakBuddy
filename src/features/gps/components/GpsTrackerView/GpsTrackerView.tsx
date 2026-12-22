import { useKeepAwake } from 'expo-keep-awake';
import { MapPin, Pause, Play } from 'lucide-react-native';
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Polyline } from 'react-native-svg';

import { Card } from '@/components/atoms/Card';
import { ScreenHeader } from '@/components/molecules/ScreenHeader';
import { APP_LANG } from '@/constants/appConstants';
import { useGpsTracker } from '@/features/gps/hooks/useGpsTracker';
import { useAppTheme } from '@/theme/themeContext';
import { SPACING } from '@/theme/tokens';

import { GPS_ACTIVITY_OPTIONS, GPS_PERMISSION_STATE } from './GpsTrackerView.constants';
import { buildRoutePolylineCoords, formatGpsElapsedTime } from './GpsTrackerView.helpers';
import { styles } from './GpsTrackerView.styles';

export function GpsTrackerView() {
  useKeepAwake();
  const { tokens } = useAppTheme();
  const { i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const vm = useGpsTracker();
  const isEs = i18n.language !== APP_LANG.EN;

  const polylineCoords = useMemo(() => buildRoutePolylineCoords(vm.points), [vm.points]);

  return (
    <View style={[styles.screen, { backgroundColor: tokens.bg, paddingTop: insets.top }]}>
      <ScreenHeader title={isEs ? 'Tracking GPS en Vivo' : 'Live GPS Tracker'} />

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + SPACING.xxl }]}>
        <View style={styles.selectorRow}>
          {GPS_ACTIVITY_OPTIONS.map((a) => {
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
          {vm.permissionStatus === GPS_PERMISSION_STATE.DENIED ? (
            <Text style={[styles.errorText, { color: tokens.textDanger }]}>
              {isEs
                ? 'Activa los permisos de ubicación en ajustes para trazar tu ruta GPS.'
                : 'Enable location permissions in settings to trace your GPS route.'}
            </Text>
          ) : null}
        </Card>

        <Card>
          <View style={styles.timeBlock}>
            <Text style={[styles.metricLabel, { color: tokens.muted }]}>{isEs ? 'Tiempo' : 'Time'}</Text>
            <Text style={[styles.heroTime, { color: tokens.text }]}>
              {formatGpsElapsedTime(vm.elapsedSeconds)}
            </Text>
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
