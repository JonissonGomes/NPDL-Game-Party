import { Vibration } from 'react-native';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import { useSettingsStore } from '../store/useSettingsStore';

const OPTIONS = {
  enableVibrateFallback: true,
  ignoreAndroidSystemSettings: false,
};

export function triggerHaptic(type: 'hit' | 'skip' | 'foul' | 'alarm' | 'tap') {
  if (!useSettingsStore.getState().hapticsEnabled) return;

  try {
    if (type === 'alarm') {
      Vibration.vibrate(500);
      return;
    }
    if (type === 'hit') {
      ReactNativeHapticFeedback.trigger('notificationSuccess', OPTIONS);
    } else if (type === 'foul') {
      ReactNativeHapticFeedback.trigger('notificationError', OPTIONS);
    } else if (type === 'skip') {
      ReactNativeHapticFeedback.trigger('impactLight', OPTIONS);
    } else {
      ReactNativeHapticFeedback.trigger('selection', OPTIONS);
    }
  } catch {
    // Fallback silently in tests or unsupported devices
  }
}

