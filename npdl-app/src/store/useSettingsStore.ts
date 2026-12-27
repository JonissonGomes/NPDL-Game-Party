import { AccessibilityInfo } from 'react-native';
import { create } from 'zustand';

interface SettingsState {
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  systemReducedMotion: boolean;
  userReducedMotion: boolean | null;
  setSoundEnabled: (enabled: boolean) => void;
  setHapticsEnabled: (enabled: boolean) => void;
  setUserReducedMotion: (enabled: boolean | null) => void;
  syncSystemReducedMotion: () => Promise<void>;
  isReducedMotion: () => boolean;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  soundEnabled: true,
  hapticsEnabled: true,
  systemReducedMotion: false,
  userReducedMotion: null,
  setSoundEnabled: (soundEnabled) => set({ soundEnabled }),
  setHapticsEnabled: (hapticsEnabled) => set({ hapticsEnabled }),
  setUserReducedMotion: (userReducedMotion) => set({ userReducedMotion }),
  syncSystemReducedMotion: async () => {
    try {
      const enabled = await AccessibilityInfo.isReduceMotionEnabled();
      set({ systemReducedMotion: enabled });
    } catch {
      // ignore on unsupported environments
    }
  },
  isReducedMotion: () => {
    const s = get();
    return s.userReducedMotion ?? s.systemReducedMotion;
  },
}));

