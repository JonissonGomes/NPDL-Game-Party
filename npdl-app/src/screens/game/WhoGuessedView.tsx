import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AvatarSvg } from '../../components/avatar/AvatarSvg';
import { PartyButton } from '../../components/ui/PartyButton';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import type { GameState } from '../../engine/types';
import { COLORS, FONTS } from '../../theme/tokens';

interface WhoGuessedViewProps {
  state: GameState;
  onSelectWinner: (winnerIndex: number) => void;
  onNoHit: () => void;
}

export function WhoGuessedView({
  state,
  onSelectWinner,
  onNoHit,
}: WhoGuessedViewProps) {
  return (
    <View style={styles.root}>
      <ScreenHeader title="Quem acertou?" />

      <ScrollView contentContainerStyle={styles.body}>
        {state.participants.map((p, idx) => {
          if (idx === state.currentParticipantIndex) return null;
          return (
            <Pressable
              key={p.id}
              onPress={() => onSelectWinner(idx)}
              accessibilityRole="button"
              accessibilityLabel={`Selecionar ${p.name}`}
              style={styles.playerBtn}>
              <AvatarSvg config={p.avatar} size={52} />
              <Text style={styles.playerName}>{p.name}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.footer}>
        <PartyButton
          label="Ninguém acertou"
          variant="white"
          size="lg"
          onPress={onNoHit}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: {
    padding: 16,
    gap: 12,
  },
  playerBtn: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 0,
    elevation: 5,
  },
  playerName: {
    color: COLORS.ink,
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 20,
  },
  footer: {
    padding: 16,
  },
});

