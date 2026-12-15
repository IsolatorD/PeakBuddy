import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Camera, Plus, Ruler } from 'lucide-react-native';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Card } from '@/components/atoms/Card';
import { ScreenHeader } from '@/components/molecules/ScreenHeader';
import {
  getUserProfile,
  listBodyMeasurements,
  listProgressPhotos,
  saveProgressPhoto,
} from '@/db/database';
import { useDbSnapshot } from '@/db/useDbSnapshot';
import { BodyMeasurementSheet } from '@/features/body/components/BodyMeasurementSheet';
import { useAppStore } from '@/store/appStore';
import { useAppTheme } from '@/theme/themeContext';
import { FONT_WEIGHT, RADIUS, SPACING } from '@/theme/tokens';

export default function BodyProgressScreen() {
  const { tokens } = useAppTheme();
  const { i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const bumpRefresh = useAppStore((s) => s.bumpRefresh);
  const isEs = i18n.language !== 'en';

  const { profile, measurements, photos } = useDbSnapshot(() => ({
    profile: getUserProfile(),
    measurements: listBodyMeasurements(8),
    photos: listProgressPhotos(12),
  }));

  const [measureOpen, setMeasureOpen] = useState(false);

  const handleAddPhoto = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.75,
    });
    if (res.canceled || !res.assets[0]?.uri) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    saveProgressPhoto({
      uri: res.assets[0].uri,
      pose: 'front',
      weightKg: profile.body_weight_kg,
    });
    bumpRefresh();
  };

  const firstPhoto = photos.length >= 2 ? photos[photos.length - 1] : null;
  const latestPhoto = photos.length >= 1 ? photos[0] : null;

  return (
    <View style={[styles.screen, { backgroundColor: tokens.bg, paddingTop: insets.top }]}>
      <ScreenHeader title={isEs ? 'Medidas y Fotos' : 'Body & Photos'} />

      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + SPACING.xxl }]}>
        {/* Progress Photos & Before/After */}
        <Card>
          <View style={styles.rowBetween}>
            <View style={styles.inlineRow}>
              <Camera size={16} color={tokens.textBrand} />
              <Text style={[styles.cardTitle, { color: tokens.text }]}>
                {isEs ? 'Fotos de Progreso (Privadas)' : 'Progress Photos (Private)'}
              </Text>
            </View>
            <Pressable onPress={handleAddPhoto} style={[styles.smallBtn, { backgroundColor: tokens.softBrand }]}>
              <Text style={[styles.smallBtnText, { color: tokens.textBrand }]}>+ {isEs ? 'Agregar' : 'Add'}</Text>
            </Pressable>
          </View>

          {firstPhoto && latestPhoto ? (
            <View style={styles.compareRow}>
              <View style={styles.photoBox}>
                <Image source={{ uri: firstPhoto.uri }} style={styles.photoImg} contentFit="cover" />
                <Text style={[styles.photoCaption, { color: tokens.muted }]}>
                  {isEs ? 'Antes' : 'Before'} · {firstPhoto.date_iso}
                </Text>
              </View>
              <View style={styles.photoBox}>
                <Image source={{ uri: latestPhoto.uri }} style={styles.photoImg} contentFit="cover" />
                <Text style={[styles.photoCaption, { color: tokens.textBrand }]}>
                  {isEs ? 'Actual' : 'Latest'} · {latestPhoto.date_iso}
                </Text>
              </View>
            </View>
          ) : latestPhoto ? (
            <View style={styles.photoBox}>
              <Image source={{ uri: latestPhoto.uri }} style={styles.photoImgSingle} contentFit="cover" />
              <Text style={[styles.photoCaption, { color: tokens.muted }]}>
                {latestPhoto.date_iso} · {isEs ? 'Agrega una segunda foto para comparar Antes/Después' : 'Add a second photo to unlock Before/After'}
              </Text>
            </View>
          ) : (
            <Text style={[styles.mutedText, { color: tokens.muted }]}>
              {isEs
                ? 'Tus fotos se guardan solo en tu dispositivo. Agrega tu primera foto para activar el comparador Antes y Después.'
                : 'Photos stay private on your device. Add your first photo to start tracking visual progress.'}
            </Text>
          )}
        </Card>

        {/* Measurements Trigger Card */}
        <Card>
          <View style={styles.rowBetween}>
            <View style={styles.inlineRow}>
              <Ruler size={16} color={tokens.textAccent} />
              <View>
                <Text style={[styles.cardTitle, { color: tokens.text }]}>
                  {isEs ? 'Medidas corporales' : 'Body measurements'}
                </Text>
                <Text style={[styles.histVals, { color: tokens.muted }]}>
                  {isEs ? `Peso actual: ${profile.body_weight_kg} kg` : `Current weight: ${profile.body_weight_kg} kg`}
                </Text>
              </View>
            </View>
            <Pressable
              onPress={() => setMeasureOpen(true)}
              style={[styles.smallBtn, { backgroundColor: tokens.brandPrimary }]}>
              <View style={styles.inlineRow}>
                <Plus size={14} color={tokens.onBrandPrimary} />
                <Text style={[styles.smallBtnText, { color: tokens.onBrandPrimary }]}>
                  {isEs ? 'Registrar' : 'Log'}
                </Text>
              </View>
            </Pressable>
          </View>
        </Card>

        {/* Recent Measurements History */}
        {measurements.length > 0 ? (
          <Card>
            <Text style={[styles.sectionTitle, { color: tokens.muted }]}>
              {isEs ? 'Historial de medidas' : 'Measurement history'}
            </Text>
            {measurements.map((m) => (
              <View key={m.id} style={[styles.histRow, { borderBottomColor: tokens.border }]}>
                <Text style={[styles.histDate, { color: tokens.text }]}>{m.date_iso}</Text>
                <Text style={[styles.histVals, { color: tokens.muted }]}>
                  {m.weight_kg ? `${m.weight_kg} kg` : '—'}
                  {m.waist_cm ? ` · ${isEs ? 'Cint.' : 'W'} ${m.waist_cm}cm` : ''}
                  {m.chest_cm ? ` · ${isEs ? 'Pecho' : 'C'} ${m.chest_cm}cm` : ''}
                </Text>
              </View>
            ))}
          </Card>
        ) : null}
      </ScrollView>
      <BodyMeasurementSheet visible={measureOpen} onClose={() => setMeasureOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: SPACING.lg, gap: SPACING.lg },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  inlineRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardTitle: { fontSize: 15, fontWeight: FONT_WEIGHT.title },
  smallBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: RADIUS.md },
  smallBtnText: { fontSize: 12, fontWeight: FONT_WEIGHT.title },
  compareRow: { flexDirection: 'row', gap: SPACING.sm },
  photoBox: { flex: 1, gap: 6 },
  photoImg: { width: '100%', height: 170, borderRadius: RADIUS.lg },
  photoImgSingle: { width: '100%', height: 190, borderRadius: RADIUS.lg },
  photoCaption: { fontSize: 11, fontWeight: FONT_WEIGHT.title, textAlign: 'center', fontVariant: ['tabular-nums'] },
  mutedText: { fontSize: 13, lineHeight: 19 },
  sectionTitle: { fontSize: 12, fontWeight: FONT_WEIGHT.title, textTransform: 'uppercase' },
  histRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1 },
  histDate: { fontSize: 13, fontWeight: FONT_WEIGHT.title, fontVariant: ['tabular-nums'] },
  histVals: { fontSize: 12, fontVariant: ['tabular-nums'] },
});
