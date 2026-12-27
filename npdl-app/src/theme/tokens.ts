import { Platform } from 'react-native';

export const COLORS = {
  bg: '#F4EFE6',
  bgDark: '#29213E',
  blue: '#3159C9',
  blueDark: '#06184a',
  red: '#C94330',
  yellow: '#FFD34E',
  green: '#08795E',
  ink: '#242032',
  inkMuted: '#625C69',
  white: '#ffffff',
  inputBg: '#EEE8F0',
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

