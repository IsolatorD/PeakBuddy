import '@/i18n';

import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { initDatabase } from '@/db/database';
import { useAppStore } from '@/store/appStore';
import { AppThemeProvider, useAppTheme } from '@/theme/themeContext';

SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const { mode, tokens } = useAppTheme();
  const dbReady = useAppStore((s) => s.dbReady);
  const setDbReady = useAppStore((s) => s.setDbReady);

  useEffect(() => {
    try {
      initDatabase();
      setDbReady(true);
    } finally {
      SplashScreen.hideAsync();
    }
  }, [setDbReady]);

  if (!dbReady) {
    return <View style={{ flex: 1, backgroundColor: tokens.bg }} />;
  }

  return (
    <>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: tokens.bg },
        }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="workout/[routineId]"
          options={{
            presentation: 'fullScreenModal',
            animation: 'slide_from_bottom',
          }}
        />
        <Stack.Screen name="onboarding" options={{ presentation: 'fullScreenModal' }} />
        <Stack.Screen name="settings" />
        <Stack.Screen name="catalog" />
        <Stack.Screen name="routine-editor" />
        <Stack.Screen name="meal-logger" />
        <Stack.Screen name="discipline-logger" />
        <Stack.Screen name="mindful" options={{ presentation: 'fullScreenModal' }} />
        <Stack.Screen name="check-in" />
        <Stack.Screen name="body-progress" />
        <Stack.Screen name="ranks" />
        <Stack.Screen name="gps-tracker" options={{ presentation: 'fullScreenModal' }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AppThemeProvider>
        <RootNavigator />
      </AppThemeProvider>
    </GestureHandlerRootView>
  );
}
