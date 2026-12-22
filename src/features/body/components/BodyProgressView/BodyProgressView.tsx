import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Camera, Plus, Ruler } from 'lucide-react-native';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Card } from '@/components/atoms/Card';
import { ScreenHeader } from '@/components/molecules/ScreenHeader';
import { APP_LANG } from '@/constants/appConstants';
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
import { SPACING } from '@/theme/tokens';

import { BODY_PHOTO_CONFIG } from './BodyProgressView.constants';
import { styles } from './BodyProgressView.styles';

export function BodyProgressView() {
  const { tokens } = useAppTheme();
  const { i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const bumpRefresh = useAppStore((s) => s.bumpRefresh);
  const isEs = i18n.language !== APP_LANG.EN;

  const { profile, measurements, photos } = useDbSnapshot(() => ({
    profile: getUserProfile(),
    measurements: listBodyMeasurements(BODY_PHOTO_CONFIG.MEASUREMENTS_LIMIT),
    photos: listProgressPhotos(BODY_PHOTO_CONFIG.PHOTOS_LIMIT),
  }));

  const [measureOpen, setMeasureOpen] = useState(false);

  const handleAddPhoto = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: BODY_PHOTO_CONFIG.QUALITY,
    });
    if (res.canceled || !res.assets[0]?.uri) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    saveProgressPhoto({
      uri: res.assets[0].uri,
      pose: BODY_PHOTO_CONFIG.POSE_FRONT,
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
                {latestPhoto.date_iso} ·{' '}
                {isEs
                  ? 'Agrega una segunda foto para comparar Antes/Después'
                  : 'Add a second photo to unlock Before/After'}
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
