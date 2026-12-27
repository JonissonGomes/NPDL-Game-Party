import { Platform } from 'react-native';

export const COLORS = {
  bg: '#1558e6',
  bgDark: '#0b2a75',
  blue: '#0a3db0',
  blueDark: '#06184a',
  red: '#d92632',
  yellow: '#ffcf0a',
  green: '#08804a',
  ink: '#14235c',
  inkMuted: '#5b6490',
  white: '#ffffff',
  inputBg: '#eef2ff',
  shadow: 'rgba(0, 0, 0, 0.28)',
  podiumFirst: '#f2a900',
  podiumSecond: '#6b46e5',
  podiumThird: '#f26a0a',
} as const;

export const FONTS = {
  medium: Platform.select({
    ios: 'Fredoka-Medium',
    android: 'Fredoka-Medium',
    default: 'System',
  }),
  bold: Platform.select({
    ios: 'Fredoka-Bold',
    android: 'Fredoka-Bold',
    default: 'System',
  }),
} as const;

