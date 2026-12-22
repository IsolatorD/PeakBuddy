import { Redirect, Tabs } from 'expo-router';
import { BarChart3, Dumbbell, Home, Leaf } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getUserProfile } from '@/db/database';
import { useDbSnapshot } from '@/db/useDbSnapshot';
import { ActiveWorkoutBanner } from '@/features/workouts/components/ActiveWorkoutBanner';
import { useAppTheme } from '@/theme/themeContext';

export default function TabsLayout() {
  const { tokens } = useAppTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const onboardingDone = useDbSnapshot(() => getUserProfile().onboarding_completed === 1);

  const tabBarHeight = 60 + insets.bottom;

  if (!onboardingDone) {
    return <Redirect href="/onboarding" />;
  }

  return (
    <View style={{ flex: 1 }}>
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: tokens.textBrand,
        tabBarInactiveTintColor: tokens.muted,
        tabBarStyle: {
          backgroundColor: tokens.tabBg,
          borderTopColor: tokens.border,
          height: tabBarHeight,
          paddingTop: 6,
          paddingBottom: Math.max(8, insets.bottom),
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: t('tabs.today'),
          tabBarIcon: ({ color, size }) => <Home color={color} size={size ?? 20} strokeWidth={2} />,
        }}
      />
      <Tabs.Screen
        name="train"
        options={{
          title: t('tabs.train'),
          tabBarIcon: ({ color, size }) => <Dumbbell color={color} size={size ?? 20} strokeWidth={2} />,
        }}
      />
      <Tabs.Screen
        name="nutrition"
        options={{
          title: t('tabs.nutrition'),
          tabBarIcon: ({ color, size }) => <Leaf color={color} size={size ?? 20} strokeWidth={2} />,
        }}
      />
      <Tabs.Screen
        name="progress"
        options={{
          title: t('tabs.progress'),
          tabBarIcon: ({ color, size }) => <BarChart3 color={color} size={size ?? 20} strokeWidth={2} />,
        }}
      />
    </Tabs>
    <ActiveWorkoutBanner bottomOffset={tabBarHeight + 8} />
    </View>
  );
}
