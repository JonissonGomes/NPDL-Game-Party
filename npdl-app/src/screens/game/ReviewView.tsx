import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { PartyButton } from '../../components/ui/PartyButton';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import type { GameState } from '../../engine/types';
import { COLORS, FONTS } from '../../theme/tokens';

interface ReviewViewProps {
  state: GameState;
  onToggleEntry: (index: number) => void;
  onConfirm: () => void;
}

const OUTCOME_LABEL = {
  hit: 'acerto',
  skip: 'pulou',
  foul: 'falta',
} as const;

export function ReviewView({
  state,
  onToggleEntry,
  onConfirm,
}: ReviewViewProps) {
  return (
    <View style={styles.root}>
      <ScreenHeader title="Revisão" />

      <ScrollView contentContainerStyle={styles.body}>
        <Text style={styles.hint}>Toque numa carta para corrigir.</Text>

        {state.turnLog.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              Nenhuma carta foi jogada neste turno.
            </Text>
          </View>
        ) : (
          state.turnLog.map((entry, i) => {
            const variant =
              entry.outcome === 'hit'
                ? 'green'
                : entry.outcome === 'foul'
                  ? 'red'
                  : 'white';
            return (
              <PartyButton
                key={`${entry.card.id}-${i}`}
                label={`${entry.card.texto}: ${OUTCOME_LABEL[entry.outcome]}`}
                variant={variant}
                onPress={() => onToggleEntry(i)}
              />
            );
          })
        )}
      </ScrollView>

      <View style={styles.footer}>
        <PartyButton
          label="Confirmar"
          variant="yellow"
          size="lg"
          onPress={onConfirm}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: {
    padding: 16,
    gap: 10,
  },
  hint: {
    color: COLORS.inkMuted,
    fontFamily: FONTS.medium,
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 4,
  },
  emptyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
  },
  emptyText: {
    color: COLORS.ink,
    fontFamily: FONTS.medium,
    fontSize: 17,
  },
  footer: {
    padding: 16,
  },
});

