import { shuffle } from './deck';
import { getTiedLeaderIndices } from './scoring';
import type {
  Card,
  GameEvent,
  GameState,
  MatchConfig,
  Participant,
  TurnOutcome,
} from './types';

export interface CreateGameInput {
  config: MatchConfig;
  participants: readonly Participant[];
  deck: readonly Card[];
  rng?: () => number;
}

/**
 * Creates a fresh GameState for team, quick, or solo mode.
 */
export function createGameState({
  config,
  participants,
  deck,
  rng = Math.random,
}: CreateGameInput): GameState {
  if (participants.length < 2) {
    throw new Error('São necessários pelo menos 2 participantes.');
  }
  if (deck.length === 0) {
    throw new Error('O monte de cartas não pode estar vazio.');
  }

  const normalizedParticipants: Participant[] = participants.map((p) => ({
    ...p,
    members: [...p.members],
    turnIndex: 0,
    stats: {
      score: 0,
      hits: 0,
      correctClues: 0,
      skipsOrNoHit: 0,
      fouls: 0,
    },
  }));

  const masterDeck = [...deck];
  const roundPile = shuffle(masterDeck, rng);
  const totalRounds: 1 | 3 = config.mode === 'team' ? 3 : 1;

  return {
    phase: 'PASS',
    config: { ...config, selectedThemes: [...config.selectedThemes] },
    participants: normalizedParticipants,
    totalRounds,
    currentRound: 0,
    currentParticipantIndex: 0,
    masterDeck,
    roundPile,
    turnLog: [],
    turnSkipsUsed: 0,
    turnFoulsUsed: 0,
    remainingTurnSeconds: 0,
    soloTurnNumber: 1,
    isTiebreaker: false,
    tiebreakerIndices: [],
    tiebreakerTurnPos: 0,
    lastRoundCompleted: false,
  };
}

/**
 * Returns the name of the current clue-giver for the active participant.
 */
export function getCurrentClueGiverName(state: GameState): string {
  const current = state.participants[state.currentParticipantIndex];
  if (state.config.mode === 'solo' || current.members.length === 0) {
    return current.name;
  }
  return current.members[current.turnIndex % current.members.length];
}

/**
 * Checks whether skipping is currently allowed in the active turn.
 */
export function canSkipInTurn(state: GameState): boolean {
  const limit = state.config.maxSkipsPerTurn;
  return limit === null || state.turnSkipsUsed < limit;
}

/**
 * Checks whether recording a foul is currently allowed in the active turn.
 */
export function canFoulInTurn(state: GameState): boolean {
  const limit = state.config.maxFoulsPerTurn;
  return limit === null || state.turnFoulsUsed < limit;
}

/**
 * Pure state machine transition function for all three game modes.
 */
export function transitionGame(
  state: GameState,
  event: GameEvent,
  rng: () => number = Math.random,
): GameState {
  switch (event.type) {
    case 'START_COUNTDOWN': {
      if (state.phase !== 'PASS' || state.config.mode === 'solo') {
        return state;
      }
      return { ...state, phase: 'COUNTDOWN' };
    }

    case 'START_TURN': {
      if (state.config.mode === 'solo') {
        if (state.phase !== 'PASS') return state;
        return { ...state, phase: 'TURN' };
      }
      if (state.phase !== 'COUNTDOWN') return state;
      return {
        ...state,
        phase: 'TURN',
        turnLog: [],
        turnSkipsUsed: 0,
        turnFoulsUsed: 0,
      };
    }

    case 'RECORD_CARD': {
      if (
        state.phase !== 'TURN' ||
        state.config.mode === 'solo' ||
        state.roundPile.length === 0
      ) {
        return state;
      }
      if (event.outcome === 'skip' && !canSkipInTurn(state)) {
        return state;
      }
      if (event.outcome === 'foul' && !canFoulInTurn(state)) {
        return state;
      }

      const [topCard, ...restPile] = state.roundPile;
      const nextPile =
        event.outcome === 'hit' ? restPile : [...restPile, topCard];
      const nextLog = [...state.turnLog, { card: topCard, outcome: event.outcome }];
      const turnSkipsUsed =
        state.turnSkipsUsed + (event.outcome === 'skip' ? 1 : 0);
      const turnFoulsUsed =
        state.turnFoulsUsed + (event.outcome === 'foul' ? 1 : 0);

      if (nextPile.length === 0) {
        return {
          ...state,
          phase: 'REVIEW',
          roundPile: nextPile,
          turnLog: nextLog,
          turnSkipsUsed,
          turnFoulsUsed,
          remainingTurnSeconds: Math.max(0, event.remainingSeconds ?? 0),
        };
      }

      return {
        ...state,
        roundPile: nextPile,
        turnLog: nextLog,
        turnSkipsUsed,
        turnFoulsUsed,
      };
    }

    case 'END_TURN': {
      if (state.phase !== 'TURN' || state.config.mode === 'solo') {
        return state;
      }
      return {
        ...state,
        phase: 'REVIEW',
        remainingTurnSeconds: Math.max(0, event.remainingSeconds),
      };
    }

    case 'TOGGLE_REVIEW_ENTRY': {
      if (state.phase !== 'REVIEW') return state;
      const entry = state.turnLog[event.index];
      if (!entry) return state;

      const nextOutcome: TurnOutcome = entry.outcome === 'hit' ? 'skip' : 'hit';
      return applyReviewOutcome(state, event.index, nextOutcome);
    }

    case 'SET_REVIEW_OUTCOME': {
      if (state.phase !== 'REVIEW') return state;
      if (!state.turnLog[event.index]) return state;
      return applyReviewOutcome(state, event.index, event.outcome);
    }

    case 'CONFIRM_REVIEW': {
      if (state.phase !== 'REVIEW') return state;

      const participants = state.participants.map((p, idx) => {
        if (idx !== state.currentParticipantIndex) return p;
        const stats = { ...p.stats };
        for (const entry of state.turnLog) {
          if (entry.outcome === 'hit') {
            stats.score += 1;
            stats.hits += 1;
          } else if (entry.outcome === 'skip') {
            stats.skipsOrNoHit += 1;
          } else {
            stats.score += state.config.foulPenalty;
            stats.fouls += 1;
          }
        }
        return { ...p, stats };
      });

      const roundFinished = state.roundPile.length === 0;

      if (state.isTiebreaker) {
        const nextTiePos = state.tiebreakerTurnPos + 1;
        if (nextTiePos < state.tiebreakerIndices.length) {
          return {
            ...state,
            participants,
            phase: 'ROUND_RANKING',
            tiebreakerTurnPos: nextTiePos,
            remainingTurnSeconds: 0,
            lastRoundCompleted: false,
          };
        }

        const stillTied = getTiedLeaderIndices(
          participants,
          state.tiebreakerIndices,
        );
        if (stillTied.length > 1) {
          return {
            ...state,
            participants,
            phase: 'ROUND_RANKING',
            tiebreakerIndices: stillTied,
            tiebreakerTurnPos: 0,
            remainingTurnSeconds: 0,
            lastRoundCompleted: true,
          };
        }

        return {
          ...state,
          participants,
          phase: 'GAME_OVER',
          remainingTurnSeconds: 0,
          lastRoundCompleted: true,
        };
      }

      if (roundFinished) {
        if (state.currentRound < state.totalRounds - 1) {
          return {
            ...state,
            participants,
            phase: 'ROUND_RANKING',
            lastRoundCompleted: true,
          };
        }

        const tiedLeaders = getTiedLeaderIndices(participants);
        if (tiedLeaders.length > 1) {
          return {
            ...state,
            participants,
            phase: 'ROUND_RANKING',
            isTiebreaker: true,
            tiebreakerIndices: tiedLeaders,
            tiebreakerTurnPos: 0,
            remainingTurnSeconds: 0,
            lastRoundCompleted: true,
          };
        }

        return {
          ...state,
          participants,
          phase: 'GAME_OVER',
          remainingTurnSeconds: 0,
          lastRoundCompleted: true,
        };
      }

      return {
        ...state,
        participants,
        phase: 'ROUND_RANKING',
        remainingTurnSeconds: 0,
        lastRoundCompleted: false,
      };
    }

    case 'CONTINUE_FROM_RANKING': {
      if (state.phase !== 'ROUND_RANKING') return state;

      if (state.isTiebreaker) {
        const nextIdx = state.tiebreakerIndices[state.tiebreakerTurnPos];
        const nextPile =
          state.roundPile.length > 0
            ? state.roundPile
            : shuffle(state.masterDeck, rng);
        return {
          ...state,
          phase: 'PASS',
          currentParticipantIndex: nextIdx,
          roundPile: nextPile,
          turnLog: [],
          remainingTurnSeconds: 30,
          lastRoundCompleted: false,
        };
      }

      if (state.lastRoundCompleted) {
        const nextRound = state.currentRound + 1;
        const nextPile = shuffle(state.masterDeck, rng);
        const keepSamePlayer = state.remainingTurnSeconds > 0;

        let nextParticipantIndex = state.currentParticipantIndex;
        let participants = state.participants;

        if (!keepSamePlayer) {
          participants = state.participants.map((p, idx) =>
            idx === state.currentParticipantIndex
              ? { ...p, turnIndex: p.turnIndex + 1 }
              : p,
          );
          nextParticipantIndex =
            (state.currentParticipantIndex + 1) % state.participants.length;
        }

        return {
          ...state,
          phase: 'PASS',
          participants,
          currentRound: nextRound,
          currentParticipantIndex: nextParticipantIndex,
          roundPile: nextPile,
          turnLog: [],
          lastRoundCompleted: false,
        };
      }

      const participants = state.participants.map((p, idx) =>
        idx === state.currentParticipantIndex
          ? { ...p, turnIndex: p.turnIndex + 1 }
          : p,
      );
      const nextParticipantIndex =
        (state.currentParticipantIndex + 1) % state.participants.length;

      return {
        ...state,
        phase: 'PASS',
        participants,
        currentParticipantIndex: nextParticipantIndex,
        turnLog: [],
        remainingTurnSeconds: 0,
      };
    }

    case 'SOLO_GUESSED': {
      if (state.phase !== 'TURN' || state.config.mode !== 'solo') {
        return state;
      }
      return { ...state, phase: 'WHO_GUESSED' };
    }

    case 'SOLO_NO_HIT': {
      if (
        state.phase !== 'TURN' ||
        state.config.mode !== 'solo' ||
        state.roundPile.length === 0
      ) {
        return state;
      }
      const [, ...restPile] = state.roundPile;
      const participants = state.participants.map((p, idx) =>
        idx === state.currentParticipantIndex
          ? {
              ...p,
              stats: {
                ...p.stats,
                skipsOrNoHit: p.stats.skipsOrNoHit + 1,
              },
            }
          : p,
      );

      return {
        ...state,
        participants,
        roundPile: restPile,
        soloTurnNumber: state.soloTurnNumber + 1,
        currentParticipantIndex:
          (state.currentParticipantIndex + 1) % state.participants.length,
        phase: restPile.length === 0 ? 'GAME_OVER' : 'PASS',
      };
    }

    case 'SOLO_FOUL': {
      if (
        state.phase !== 'TURN' ||
        state.config.mode !== 'solo' ||
        state.roundPile.length === 0
      ) {
        return state;
      }
      const [, ...restPile] = state.roundPile;
      const participants = state.participants.map((p, idx) =>
        idx === state.currentParticipantIndex
          ? {
              ...p,
              stats: {
                ...p.stats,
                score: p.stats.score + state.config.foulPenalty,
                fouls: p.stats.fouls + 1,
              },
            }
          : p,
      );

      return {
        ...state,
        participants,
        roundPile: restPile,
        soloTurnNumber: state.soloTurnNumber + 1,
        currentParticipantIndex:
          (state.currentParticipantIndex + 1) % state.participants.length,
        phase: restPile.length === 0 ? 'GAME_OVER' : 'PASS',
      };
    }

    case 'SOLO_SELECT_WINNER': {
      if (
        state.phase !== 'WHO_GUESSED' ||
        state.config.mode !== 'solo' ||
        state.roundPile.length === 0
      ) {
        return state;
      }
      if (
        event.winnerIndex < 0 ||
        event.winnerIndex >= state.participants.length ||
        event.winnerIndex === state.currentParticipantIndex
      ) {
        return state;
      }

      const [, ...restPile] = state.roundPile;
      const participants = state.participants.map((p, idx) => {
        if (idx === state.currentParticipantIndex) {
          return {
            ...p,
            stats: {
              ...p.stats,
              score: p.stats.score + 1,
              correctClues: p.stats.correctClues + 1,
            },
          };
        }
        if (idx === event.winnerIndex) {
          return {
            ...p,
            stats: {
              ...p.stats,
              score: p.stats.score + 1,
              hits: p.stats.hits + 1,
            },
          };
        }
        return p;
      });

      return {
        ...state,
        participants,
        roundPile: restPile,
        soloTurnNumber: state.soloTurnNumber + 1,
        currentParticipantIndex: event.winnerIndex,
        phase: restPile.length === 0 ? 'GAME_OVER' : 'PASS',
      };
    }

    default:
      return state;
  }
}

function applyReviewOutcome(
  state: GameState,
  index: number,
  nextOutcome: TurnOutcome,
): GameState {
  const entry = state.turnLog[index];
  if (entry.outcome === nextOutcome) {
    return state;
  }

  const wasHit = entry.outcome === 'hit';
  const willBeHit = nextOutcome === 'hit';

  let nextPile = [...state.roundPile];
  if (wasHit && !willBeHit) {
    nextPile.push(entry.card);
  } else if (!wasHit && willBeHit) {
    const removeIdx = nextPile.findIndex((c) => c.id === entry.card.id);
    if (removeIdx !== -1) {
      nextPile.splice(removeIdx, 1);
    }
  }

  const nextLog = state.turnLog.map((item, idx) =>
    idx === index ? { ...item, outcome: nextOutcome } : item,
  );

  return {
    ...state,
    roundPile: nextPile,
    turnLog: nextLog,
  };
}

