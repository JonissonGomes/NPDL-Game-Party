import React, { useEffect } from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { getDatabase } from './src/db/schema';
import { AppNavigator } from './src/navigation/AppNavigator';
import { initAudio } from './src/services/audio';
import { useSettingsStore } from './src/store/useSettingsStore';

export default function App() {
  const syncSystemReducedMotion = useSettingsStore(
    (s) => s.syncSystemReducedMotion,
  );

  useEffect(() => {
    void getDatabase();
    initAudio();
    void syncSystemReducedMotion();
  }, [syncSystemReducedMotion]);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />
      <AppNavigator />
    </SafeAreaProvider>
  );
}
