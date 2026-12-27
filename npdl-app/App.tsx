import React, { useEffect, useState } from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LoadingScreen, LOADING_CYCLE_MS } from './src/components/feedback/LoadingScreen';
import { getDatabase } from './src/db/schema';
import { AppNavigator } from './src/navigation/AppNavigator';
import { CommerceProvider } from './src/monetization/CommerceProvider';
import { initAudio } from './src/services/audio';
import { useSettingsStore } from './src/store/useSettingsStore';

export default function App() {
  const syncSystemReducedMotion = useSettingsStore((s) => s.syncSystemReducedMotion);
  const reducedMotion = useSettingsStore((s) => s.userReducedMotion ?? s.systemReducedMotion);
  const [startup, setStartup] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const startedAt = Date.now();
    initAudio();
    void Promise.all([getDatabase(), syncSystemReducedMotion()])
      .then(() => {
        if (!active) return;
        const remaining = useSettingsStore.getState().isReducedMotion()
          ? 0
          : Math.max(0, LOADING_CYCLE_MS - (Date.now() - startedAt));
        timer = setTimeout(() => {
          if (active) setStartup('ready');
        }, remaining);
      })
      .catch(() => {
        if (active) setStartup('failed');
      });
    return () => {
      active = false;
      if (timer) clearTimeout(timer);
    };
  }, [attempt, syncSystemReducedMotion]);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      {startup === 'ready' ? (
        <CommerceProvider><AppNavigator /></CommerceProvider>
      ) : (
        <LoadingScreen reducedMotion={reducedMotion} failed={startup === 'failed'}
          onRetry={() => {
            setStartup('loading');
            setAttempt((value) => value + 1);
          }} />
      )}
    </SafeAreaProvider>
  );
}
