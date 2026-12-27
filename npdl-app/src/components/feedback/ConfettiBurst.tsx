import React, { useEffect, useRef } from 'react';
import { Animated, Dimensions, StyleSheet, View } from 'react-native';
import { useSettingsStore } from '../../store/useSettingsStore';
import { COLORS } from '../../theme/tokens';

const { width, height } = Dimensions.get('window');
const CONFETTI_COLORS = [
  COLORS.yellow,
  COLORS.red,
  COLORS.green,
  COLORS.white,
  '#a855f7',
];

export function ConfettiBurst() {
  const reducedMotion = useSettingsStore((s) => s.isReducedMotion());
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reducedMotion) return;
    Animated.timing(progress, {
      toValue: 1,
      duration: 2400,
      useNativeDriver: true,
    }).start();
  }, [progress, reducedMotion]);

  if (reducedMotion) {
    return null;
  }

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {Array.from({ length: 24 }).map((_, i) => {
        const startX = ((i * 47) % 100) * (width / 100);
        const drift = ((i % 5) - 2) * 35;
        const translateY = progress.interpolate({
          inputRange: [0, 1],
          outputRange: [-30, height * 0.75 + (i % 4) * 40],
        });
        const translateX = progress.interpolate({
          inputRange: [0, 1],
          outputRange: [startX, startX + drift],
        });
        const opacity = progress.interpolate({
          inputRange: [0, 0.85, 1],
          outputRange: [1, 1, 0],
        });
        const rotate = progress.interpolate({
          inputRange: [0, 1],
          outputRange: ['0deg', `${(i % 2 === 0 ? 1 : -1) * 360}deg`],
        });

        return (
          <Animated.View
            key={i}
            style={[
              styles.piece,
              {
                backgroundColor: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
                opacity,
                transform: [{ translateX }, { translateY }, { rotate }],
              },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  piece: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 3,
  },
});

