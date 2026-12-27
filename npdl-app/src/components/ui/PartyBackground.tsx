import React from 'react';
import { StyleSheet, View, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, Pattern, Rect } from 'react-native-svg';
import { COLORS } from '../../theme/tokens';

interface PartyBackgroundProps {
  children: React.ReactNode;
}

export function PartyBackground({ children }: PartyBackgroundProps) {
  const isDark = useColorScheme() === 'dark';
  const bg = isDark ? COLORS.bgDark : COLORS.bg;

  return (
    <View style={[styles.root, { backgroundColor: bg }]}>
      <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
        <Defs>
          <Pattern
            id="dots"
            width="34"
            height="34"
            patternUnits="userSpaceOnUse">
            <Circle cx="17" cy="17" r="3" fill="#ffffff" fillOpacity={0.14} />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#dots)" />
      </Svg>
      <SafeAreaView style={styles.safe}>{children}</SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  safe: {
    flex: 1,
  },
});

