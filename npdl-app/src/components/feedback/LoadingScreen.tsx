import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { COLORS, FONTS } from '../../theme/tokens';

const FACES = [
  require('../../../assets/loading/1-original.png'),
  require('../../../assets/loading/2-roxa.png'),
  require('../../../assets/loading/3-piscadinha.png'),
  require('../../../assets/loading/4-dentuca.png'),
  require('../../../assets/loading/5-oculos.png'),
  require('../../../assets/loading/6-festa.png'),
];

export const LOADING_CYCLE_MS = 2400;

type Props = {
  reducedMotion: boolean;
  failed?: boolean;
  onRetry?: () => void;
};

export function LoadingScreen({ reducedMotion, failed, onRetry }: Props) {
  const phase = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reducedMotion || failed) {
      phase.setValue(0);
      return;
    }
    const animation = Animated.loop(
      Animated.timing(phase, {
        toValue: FACES.length,
        duration: LOADING_CYCLE_MS,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    animation.start();
    return () => animation.stop();
  }, [phase, reducedMotion, failed]);

  return (
    <View style={styles.root}>
      <View style={styles.logoFrame} accessible={false}>
        {FACES.map((source, index) => {
          const opacity = index === 0
            ? phase.interpolate({
                inputRange: [0, 0.7, 1, 5.7, 6],
                outputRange: [1, 1, 0, 0, 1],
                extrapolate: 'clamp',
              })
            : phase.interpolate({
                inputRange: [index - 0.3, index, index + 0.7, index + 1],
                outputRange: [0, 1, 1, 0],
                extrapolate: 'clamp',
              });
          return (
            <Animated.Image key={index} source={source} resizeMode="cover"
              style={[styles.face, { opacity }]} />
          );
        })}
      </View>
      <Text style={styles.title}>Na Ponta da Língua!</Text>
      <Text style={styles.caption} accessibilityLiveRegion="polite">
        {failed ? 'Não foi possível iniciar o jogo.' : 'Preparando a festa…'}
      </Text>
      {failed ? (
        <Text style={styles.retry} accessibilityRole="button" onPress={onRetry}>
          Tentar novamente
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.bg,
    padding: 24,
    gap: 12,
  },
  logoFrame: {
    width: 164,
    height: 164,
    borderRadius: 38,
    overflow: 'hidden',
    backgroundColor: '#FFC52A',
    marginBottom: 12,
  },
  face: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  title: { color: COLORS.ink, fontFamily: FONTS.bold, fontWeight: '700', fontSize: 27, textAlign: 'center' },
  caption: { color: COLORS.inkMuted, fontFamily: FONTS.medium, fontSize: 16 },
  retry: { color: COLORS.blue, fontFamily: FONTS.bold, fontSize: 17, padding: 12 },
});
