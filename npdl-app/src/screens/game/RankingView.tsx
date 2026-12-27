import React, { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { AvatarSvg } from '../../components/avatar/AvatarSvg';
import { ConfettiBurst } from '../../components/feedback/ConfettiBurst';
import { PartyButton } from '../../components/ui/PartyButton';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { getRanking } from '../../engine/scoring';
import type { GameState } from '../../engine/types';
import { playSfx } from '../../services/audio';
import { COLORS, FONTS } from '../../theme/tokens';

interface RankingViewProps {
  state: GameState;
  onContinue: () => void;
  onPlayAgain: () => void;
  onGoHome: () => void;
}

const PODIUM_COLORS = [
  COLORS.podiumFirst,
  COLORS.podiumSecond,
  COLORS.podiumThird,
];
const PODIUM_HEIGHTS = [92, 66, 48];

export function RankingView({
  state,
  onContinue,
  onPlayAgain,
  onGoHome,
}: RankingViewProps) {
  const isOver = state.phase === 'GAME_OVER';
  const isSolo = state.config.mode === 'solo';
  const ranked = getRanking(state.participants);

  useEffect(() => {
    if (isOver) {
      playSfx('victory');
    }
  }, [isOver]);

  const title = isOver
    ? 'Fim de jogo!'
    : state.isTiebreaker
      ? 'Empate! Turno extra'
      : state.lastRoundCompleted
        ? `Fim da rodada ${state.currentRound + 1}`
        : 'Ranking';

  const podiumSlots = [1, 0, 2].filter((idx) => ranked[idx] !== undefined);

  return (
    <View style={styles.root}>
      {isOver ? <ConfettiBurst /> : null}
      <ScreenHeader title={title} />

      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.podiumCard}>
          {podiumSlots.map((slotIdx) => {
            const entry = ranked[slotIdx];
            const color = PODIUM_COLORS[slotIdx];
            const height = PODIUM_HEIGHTS[slotIdx];
            const isFirst = slotIdx === 0;
            return (
              <View key={entry.participant.id} style={styles.podiumCol}>
                <Text style={styles.crown}>{isFirst ? '👑' : ' '}</Text>
                <AvatarSvg
                  config={entry.participant.avatar}
                  size={isFirst ? 80 : 62}
                  ringColor={color}
                />
                <Text style={styles.podName} numberOfLines={1}>
                  {entry.participant.name}
                </Text>
                <Text style={styles.podPts}>{entry.participant.stats.score} pts</Text>
                <View style={[styles.block, { height, backgroundColor: color }]}>
                  <Text style={styles.blockNum}>{slotIdx + 1}</Text>
                </View>
              </View>
            );
          })}
        </View>

        {ranked.map((entry, idx) => {
          const st = entry.participant.stats;
          const details = isSolo
            ? `${st.hits} acertos · ${st.correctClues} dicas certas · ${st.skipsOrNoHit} sem acerto · ${st.fouls} faltas`
            : `${st.hits} acertos · ${st.skipsOrNoHit} pulos · ${st.fouls} faltas`;

          return (
            <View key={entry.participant.id} style={styles.listCard}>
              <Text style={styles.posText}>{idx + 1}º</Text>
              <AvatarSvg config={entry.participant.avatar} size={50} />
              <View style={styles.listInfo}>
                <Text style={styles.listName}>{entry.participant.name}</Text>
                <Text style={styles.listDetails}>{details}</Text>
              </View>
              <Text style={styles.listScore}>{st.score}</Text>
            </View>
          );
        })}
      </ScrollView>

      <View style={styles.footer}>
        {isOver ? (
          <>
            <PartyButton
              label="Jogar de novo"
              variant="yellow"
              size="lg"
              onPress={onPlayAgain}
            />
            <PartyButton
              label="Início"
              variant="white"
              onPress={onGoHome}
            />
          </>
        ) : (
          <PartyButton
            label={state.isTiebreaker ? 'Ir para desempate (30s)' : 'Continuar'}
            variant="yellow"
            size="lg"
            onPress={onContinue}
          />
        )}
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
  podiumCard: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    paddingTop: 14,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  podiumCol: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  crown: {
    fontSize: 22,
  },
  podName: {
    color: COLORS.ink,
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 15,
    textAlign: 'center',
  },
  podPts: {
    color: COLORS.inkMuted,
    fontFamily: FONTS.medium,
    fontSize: 13,
  },
  block: {
    width: '100%',
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  blockNum: {
    color: COLORS.white,
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 28,
  },
  listCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  posText: {
    color: COLORS.ink,
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 18,
    width: 28,
  },
  listInfo: {
    flex: 1,
    gap: 2,
  },
  listName: {
    color: COLORS.ink,
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 17,
  },
  listDetails: {
    color: COLORS.inkMuted,
    fontFamily: FONTS.medium,
    fontSize: 13,
  },
  listScore: {
    color: COLORS.ink,
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 22,
  },
  footer: {
    padding: 16,
    gap: 10,
  },
});

