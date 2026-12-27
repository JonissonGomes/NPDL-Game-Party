import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { PartyBackground } from '../components/ui/PartyBackground';
import { PartyButton } from '../components/ui/PartyButton';
import { ScreenHeader } from '../components/ui/ScreenHeader';
import type { Card } from '../engine/types';
import type { RootStackParamList } from '../navigation/types';
import { useGameStore } from '../store/useGameStore';
import { COLORS, FONTS } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'CustomCards'>;

export function CustomCardsScreen({ navigation }: Props) {
  const { customPartyCards, setCustomPartyCards } = useGameStore();
  const [word, setWord] = useState('');
  const [playerNumber, setPlayerNumber] = useState(1);

  const handleAddSecretCard = () => {
    const clean = word.trim();
    if (!clean) return;
    const newCard: Card = {
      id: `turma-${Date.now()}-${customPartyCards.length + 1}`,
      texto: clean,
      tema: 'Cartas da turma',
      subcategoria: 'Segredo',
      dificuldade: 'medio',
      isCustom: true,
    };
    setCustomPartyCards([...customPartyCards, newCard]);
    setWord('');
  };

  const handleNextPerson = () => {
    if (word.trim()) {
      handleAddSecretCard();
    }
    setPlayerNumber((n) => n + 1);
  };

  return (
    <PartyBackground>
      <ScreenHeader
        title="Cartas da turma"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.card}>
          <Text style={styles.title}>
            Pessoa {playerNumber} — digite em segredo!
          </Text>
          <Text style={styles.desc}>
            Ninguém pode ver o que você escrever. As cartas entram direto no
            monte desta partida.
          </Text>

          <TextInput
            style={styles.input}
            value={word}
            onChangeText={setWord}
            placeholder="Digite uma palavra ou personagem..."
            placeholderTextColor={COLORS.inkMuted}
            autoCapitalize="sentences"
            returnKeyType="done"
            onSubmitEditing={handleAddSecretCard}
          />

          <PartyButton
            label="Adicionar carta secreta"
            variant="green"
            onPress={handleAddSecretCard}
          />
        </View>

        <View style={styles.counterCard}>
          <Text style={styles.counterText}>
            Cartas secretas no monte: {customPartyCards.length}
          </Text>
          {customPartyCards.length > 0 ? (
            <PartyButton
              label="Limpar cartas da turma"
              variant="red"
              onPress={() => setCustomPartyCards([])}
            />
          ) : null}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <PartyButton
          label="Passar para próxima pessoa"
          variant="white"
          onPress={handleNextPerson}
        />
        <PartyButton
          label="Pronto! Voltar aos temas"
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
    gap: 14,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 18,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 0,
    elevation: 5,
  },
  title: {
    color: COLORS.ink,
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 20,
    textAlign: 'center',
  },
  desc: {
    color: COLORS.inkMuted,
    fontFamily: FONTS.medium,
    fontSize: 15,
    textAlign: 'center',
  },
  input: {
    backgroundColor: COLORS.inputBg,
    color: COLORS.ink,
    borderRadius: 16,
    minHeight: 54,
    paddingHorizontal: 14,
    fontFamily: FONTS.medium,
    fontSize: 18,
  },
  counterCard: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: 20,
    padding: 16,
    gap: 10,
  },
  counterText: {
    color: COLORS.white,
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 18,
    textAlign: 'center',
  },
  footer: {
    padding: 16,
    gap: 10,
  },
});

