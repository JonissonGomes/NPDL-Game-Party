import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AvatarSvg } from '../../components/avatar/AvatarSvg';
import { PartyButton } from '../../components/ui/PartyButton';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { getCurrentClueGiverName } from '../../engine/machine';
import { ROUND_RULES, type GameState } from '../../engine/types';
import { COLORS, FONTS } from '../../theme/tokens';

interface PassViewProps {
  state: GameState;
  onStart: () => void;
  onQuit: () => void;
  onShowSoloScore?: () => void;
}

export function PassView({
  state,
  onStart,
  onQuit,
  onShowSoloScore,
}: PassViewProps) {
  const isSolo = state.config.mode === 'solo';
  const current = state.participants[state.currentParticipantIndex];
  const clueGiver = getCurrentClueGiverName(state);

  const headerTitle = isSolo
    ? `Dica ${state.soloTurnNumber} de ${state.soloTurnNumber + state.roundPile.length - 1}`
    : state.isTiebreaker
      ? 'Desempate (30s)'
      : `Rodada ${state.currentRound + 1} de ${state.totalRounds}`;

  return (
    <View style={styles.root}>
      <ScreenHeader title={headerTitle} onBack={onQuit} />

      <View style={styles.body}>
        {!isSolo ? (
          <Text style={styles.ruleText}>{ROUND_RULES[state.currentRound]}</Text>
        ) : null}

        <View style={styles.avatarWrap}>
          <AvatarSvg config={current.avatar} size={136} />
        </View>

        <View style={styles.slip}>
          <Text style={styles.slipBold}>
            {isSolo ? current.name : clueGiver}
          </Text>
          <Text style={styles.slipSub}>
            {isSolo
              ? 'dá a dica. Só essa pessoa olha a tela.'
              : `do ${current.name} dá as dicas`}
          </Text>
        </View>

        {!isSolo ? (
          <Text style={styles.deckCount}>
            Cartas no monte: {state.roundPile.length}
            {state.remainingTurnSeconds > 0
              ? `  •  Tempo restante: ${state.remainingTurnSeconds}s`
              : ''}
          </Text>
        ) : null}
      </View>

      <View style={styles.footer}>
        <PartyButton
          label={isSolo ? 'Ver a palavra' : 'Estou pronto!'}
          variant="yellow"
          size="lg"
          onPress={onStart}
        />
        {isSolo && onShowSoloScore ? (
          <PartyButton
            label="Ver placar"
            variant="white"
            onPress={onShowSoloScore}
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: {
    flex: 1,
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 18,
  },
  ruleText: {
    color: COLORS.white,
    fontFamily: FONTS.medium,
    fontSize: 18,
    textAlign: 'center',
  },
  avatarWrap: {
    alignItems: 'center',
  },
  slip: {
    width: '100%',
    backgroundColor: COLORS.white,
    borderRadius: 26,
    paddingVertical: 34,
    paddingHorizontal: 18,
    alignItems: 'center',
    transform: [{ rotate: '-2deg' }],
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 0,
    elevation: 6,
  },
  slipBold: {
    color: COLORS.red,
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 34,
    textAlign: 'center',
  },
  slipSub: {
    color: COLORS.ink,
    fontFamily: FONTS.medium,
    fontSize: 18,
    textAlign: 'center',
    marginTop: 6,
  },
  deckCount: {
    color: COLORS.white,
    fontFamily: FONTS.medium,
    fontSize: 16,
    textAlign: 'center',
  },
  footer: {
    padding: 16,
    gap: 10,
  },
});

