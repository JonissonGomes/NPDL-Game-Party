import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { playSfx } from '../../services/audio';
import { triggerHaptic } from '../../services/haptics';
import { COLORS, FONTS } from '../../theme/tokens';

interface CountdownViewProps {
  onComplete: () => void;
}

export function CountdownView({ onComplete }: CountdownViewProps) {
  const [count, setCount] = useState(3);

  useEffect(() => {
    playSfx('tick');
    triggerHaptic('tap');

    const id = setInterval(() => {
      setCount((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          onComplete();
          return 0;
        }
        playSfx('tick');
        triggerHaptic('tap');
        return prev - 1;
      });
    }, 750);

    return () => clearInterval(id);
  }, [onComplete]);

  return (
    <View style={styles.root}>
      <Text
        style={styles.number}
        accessibilityLiveRegion="assertive"
        accessibilityLabel={`Contagem: ${count}`}>
        {count > 0 ? count : ''}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  number: {
    fontSize: 150,
    fontFamily: FONTS.bold,
    fontWeight: '700',
    color: COLORS.yellow,
  },
});

