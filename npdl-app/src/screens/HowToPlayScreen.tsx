import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { PartyBackground } from '../components/ui/PartyBackground';
import { PartyButton } from '../components/ui/PartyButton';
import { ScreenHeader } from '../components/ui/ScreenHeader';
import { ROUND_RULES } from '../engine/types';
import type { RootStackParamList } from '../navigation/types';
import { COLORS, FONTS } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'HowToPlay'>;

export function HowToPlayScreen({ navigation }: Props) {
  return (
    <PartyBackground>
      <ScreenHeader title="Como jogar" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.body}>
        {ROUND_RULES.map((rule, idx) => (
          <View key={idx} style={styles.card}>
            <Text style={styles.cardTitle}>Rodada {idx + 1}</Text>
            <Text style={styles.cardText}>{rule}</Text>
          </View>
        ))}

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Cada um por si</Text>
          <Text style={styles.cardText}>
            Uma palavra por vez. Quem acerta dá a próxima dica; os dois ganham 1
            ponto.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Pontuação</Text>
          <Text style={styles.cardText}>
            Acerto vale 1 ponto. Pular não perde ponto e a carta volta ao monte.
            Falta desconta pontos e a carta volta ao monte. Em caso de empate no
            1º lugar, os empatados jogam um turno extra de 30 s.
          </Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <PartyButton
          label="Entendi"
          variant="yellow"
          size="lg"
          onPress={() => navigation.goBack()}
        />
      </View>
    </PartyBackground>
  );
}

const styles = StyleSheet.create({
  body: {
    padding: 16,
    gap: 12,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 16,
    gap: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 0,
    elevation: 5,
  },
  cardTitle: {
    color: COLORS.ink,
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 19,
  },
  cardText: {
    color: COLORS.ink,
    fontFamily: FONTS.medium,
    fontSize: 16,
    lineHeight: 22,
  },
  footer: {
    padding: 16,
  },
});

