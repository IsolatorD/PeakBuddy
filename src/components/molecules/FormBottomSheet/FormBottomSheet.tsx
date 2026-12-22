import * as Haptics from 'expo-haptics';
import { X } from 'lucide-react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { PLATFORM_OS } from '@/constants/appConstants';
import { useAppTheme } from '@/theme/themeContext';
import { SPACING } from '@/theme/tokens';

import { SHEET_DEFAULTS, SHEET_SPRING_CONFIG } from './FormBottomSheet.constants';
import { styles } from './FormBottomSheet.styles';
import type { FormBottomSheetProps } from './FormBottomSheetInterface';

export function FormBottomSheet({
  visible,
  onClose,
  title,
  subtitle,
  headerRight,
  footer,
  maxHeightRatio = SHEET_DEFAULTS.MAX_HEIGHT_RATIO,
  children,
}: FormBottomSheetProps) {
  const { tokens } = useAppTheme();
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const [rendered, setRendered] = useState(visible);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const translateY = useSharedValue<number>(SHEET_DEFAULTS.DISMISS_DISTANCE);
  const backdropOpacity = useSharedValue<number>(0);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const animateDismiss = useCallback(() => {
    Haptics.selectionAsync();
    clearCloseTimer();
    backdropOpacity.value = withTiming(0, { duration: 160 });
    translateY.value = withTiming(SHEET_DEFAULTS.DISMISS_DISTANCE, { duration: 180 });
    closeTimerRef.current = setTimeout(() => {
      closeTimerRef.current = null;
      setRendered(false);
      onClose();
    }, 190);
  }, [backdropOpacity, clearCloseTimer, onClose, translateY]);

  useEffect(() => {
    clearCloseTimer();
    if (visible) {
      setRendered(true);
      translateY.value = SHEET_DEFAULTS.DISMISS_DISTANCE;
      backdropOpacity.value = withTiming(SHEET_DEFAULTS.BACKDROP_MAX_OPACITY, { duration: 180 });
      translateY.value = withSpring(0, SHEET_SPRING_CONFIG);
    } else if (rendered) {
      backdropOpacity.value = withTiming(0, { duration: 150 });
      translateY.value = withTiming(SHEET_DEFAULTS.DISMISS_DISTANCE, { duration: 170 });
      closeTimerRef.current = setTimeout(() => {
        closeTimerRef.current = null;
        setRendered(false);
      }, 180);
    }
    return clearCloseTimer;
  }, [visible, rendered, backdropOpacity, clearCloseTimer, translateY]);

  const panGesture = Gesture.Pan()
    .onUpdate((e) => {
      const nextY = e.translationY > 0 ? e.translationY : e.translationY * 0.15;
      translateY.value = nextY;
      backdropOpacity.value = interpolate(
        Math.max(0, nextY),
        [0, 360],
        [SHEET_DEFAULTS.BACKDROP_MAX_OPACITY, 0],
        'clamp',
      );
    })
    .onEnd((e) => {
      const dismiss =
        e.translationY >= SHEET_DEFAULTS.DISMISS_DRAG_THRESHOLD ||
        (e.translationY > 24 && e.velocityY >= SHEET_DEFAULTS.DISMISS_VELOCITY_THRESHOLD);
      if (dismiss) {
        scheduleOnRN(animateDismiss);
      } else {
        translateY.value = withSpring(0, SHEET_SPRING_CONFIG);
        backdropOpacity.value = withTiming(SHEET_DEFAULTS.BACKDROP_MAX_OPACITY, { duration: 160 });
      }
    });

  const sheetAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const backdropAnimatedStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  if (!rendered) return null;

  const maxSheetHeight = Math.round(windowHeight * maxHeightRatio);
  const bottomPadding = Math.max(insets.bottom, SPACING.lg);

  return (
    <Modal
      visible={rendered}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={animateDismiss}>
      <GestureHandlerRootView style={styles.root}>
        <KeyboardAvoidingView
          behavior={Platform.OS === PLATFORM_OS.IOS ? 'padding' : 'height'}
          style={styles.overlay}>
          <Animated.View style={[styles.backdrop, backdropAnimatedStyle]}>
            <Pressable
              style={styles.root}
              onPress={animateDismiss}
              accessibilityLabel="Close sheet"
            />
          </Animated.View>

          <Animated.View
            style={[
              styles.sheet,
              sheetAnimatedStyle,
              {
                maxHeight: maxSheetHeight,
                backgroundColor: tokens.surface,
                borderColor: tokens.border,
              },
            ]}>
            <GestureDetector gesture={panGesture}>
              <View style={styles.dragZone}>
                <View style={styles.handleRow}>
                  <View style={[styles.handleBar, { backgroundColor: tokens.border }]} />
                </View>

                <View style={styles.headerRow}>
                  <View style={styles.titleWrap}>
                    <Text style={[styles.title, { color: tokens.text }]} numberOfLines={1}>
                      {title}
                    </Text>
                    {subtitle ? (
                      <Text style={[styles.subtitle, { color: tokens.muted }]} numberOfLines={1}>
                        {subtitle}
                      </Text>
                    ) : null}
                  </View>

                  <View style={styles.headerActions}>
                    {headerRight}
                    <Pressable
                      onPress={animateDismiss}
                      accessibilityRole="button"
                      accessibilityLabel="Close"
                      style={[styles.closeBtn, { backgroundColor: tokens.elevated }]}>
                      <X size={18} color={tokens.text} />
                    </Pressable>
                  </View>
                </View>
              </View>
            </GestureDetector>

            <View style={[styles.divider, { backgroundColor: tokens.border }]} />

            <ScrollView
              bounces={false}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={[
                styles.scrollContent,
                !footer ? { paddingBottom: bottomPadding } : null,
              ]}>
              {children}
            </ScrollView>

            {footer ? (
              <View
                style={[
                  styles.footer,
                  {
                    borderTopColor: tokens.border,
                    backgroundColor: tokens.surface,
                    paddingBottom: bottomPadding,
                  },
                ]}>
                {footer}
              </View>
            ) : null}
          </Animated.View>
        </KeyboardAvoidingView>
      </GestureHandlerRootView>
    </Modal>
  );
}
