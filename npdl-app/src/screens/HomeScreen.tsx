import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { PartyBackground } from '../components/ui/PartyBackground';
import { PartyButton } from '../components/ui/PartyButton';
import type { RootStackParamList } from '../navigation/types';
import { useGameStore } from '../store/useGameStore';
import { COLORS, FONTS } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export function HomeScreen({ navigation }: Props) {
  const { setMode, hasSavedMatch, checkSavedMatch, resumeSavedMatch } =
    useGameStore();

  useFocusEffect(
    useCallback(() => {
      void checkSavedMatch();
    }, [checkSavedMatch]),
  );

  const handleMode = (mode: 'team' | 'solo' | 'quick') => {
    setMode(mode);
    navigation.navigate('PlayersSetup');
  };

  const handleResume = async () => {
    const ok = await resumeSavedMatch();
    if (ok) {
      navigation.navigate('GameSession');
    }
  };

  return (
    <PartyBackground>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}>
        <View style={styles.titleWrap}>
          <Text style={styles.title} accessibilityRole="header">
            {'Na Ponta\nda Língua!'}
          </Text>
        </View>

        {hasSavedMatch ? (
          <PartyButton
            label="Retomar partida"
            subtitle="Continuar de onde parou"
            icon="▶️"
            variant="green"
            size="lg"
            onPress={() => void handleResume()}
          />
        ) : null}

        <PartyButton
          label="Em times"
          subtitle="2 a 4 times, 3 rodadas"
          icon="🤝"
          variant="red"
          size="lg"
          onPress={() => handleMode('team')}
        />

        <PartyButton
          label="Cada um por si"
          subtitle="2 a 10 jogadores, uma dica por vez"
          icon="🙋"
          variant="yellow"
          size="lg"
          onPress={() => handleMode('solo')}
        />

        <PartyButton
          label="Partida rápida"
          subtitle="Times, 1 rodada, 20 cartas"
          icon="⚡"
          variant="blue"
          size="lg"
          onPress={() => handleMode('quick')}
        />

        <PartyButton
          label="Como jogar"
          subtitle="Regras em 1 minuto"
          icon="❓"
          variant="white"
          size="lg"
          onPress={() => navigation.navigate('HowToPlay')}
        />

        <View style={styles.bottomRow}>
          <PartyButton
            label="Histórico"
            icon="🏆"
            variant="white"
            style={styles.halfBtn}
            onPress={() => navigation.navigate('History')}
          />
          <PartyButton
            label="Ajustes"
            icon="⚙️"
            variant="white"
            style={styles.halfBtn}
            onPress={() => navigation.navigate('Settings')}
          />
        </View>
      </ScrollView>
    </PartyBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 14,
    paddingBottom: 28,
  },
  titleWrap: {
    marginVertical: 14,
    alignItems: 'center',
    transform: [{ rotate: '-3deg' }],
  },
  title: {
    fontSize: 48,
    lineHeight: 46,
    textAlign: 'center',
    color: COLORS.yellow,
    fontFamily: FONTS.bold,
    fontWeight: '700',
    textShadowColor: COLORS.red,
    textShadowOffset: { width: 0, height: 5 },
    textShadowRadius: 1,
  },
  bottomRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
  },
  halfBtn: {
    flex: 1,
  },
});

