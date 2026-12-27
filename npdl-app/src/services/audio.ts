import Sound from 'react-native-sound';
import { useSettingsStore } from '../store/useSettingsStore';

export type SoundEffect = 'hit' | 'skip' | 'foul' | 'tick' | 'alarm' | 'victory';

const SOUND_FILES: Record<SoundEffect, string> = {
  hit: 'sfx_hit.wav',
  skip: 'sfx_skip.wav',
  foul: 'sfx_foul.wav',
  tick: 'sfx_tick.wav',
  alarm: 'sfx_alarm.wav',
  victory: 'sfx_victory.wav',
};

const cache: Partial<Record<SoundEffect, Sound>> = {};

export function initAudio() {
  try {
    Sound.setCategory('Playback', true);
    (Object.keys(SOUND_FILES) as SoundEffect[]).forEach((key) => {
      const sfx = new Sound(SOUND_FILES[key], Sound.MAIN_BUNDLE, () => {
        // Loaded or missing in dev; fail gracefully
      });
      cache[key] = sfx;
    });
  } catch {
    // Ignore in test environments
  }
}

export function playSfx(effect: SoundEffect) {
  if (!useSettingsStore.getState().soundEnabled) return;
  try {
    const sfx = cache[effect];
    if (sfx) {
      sfx.stop(() => {
        sfx.play();
      });
    }
  } catch {
    // Ignore playback errors
  }
}

