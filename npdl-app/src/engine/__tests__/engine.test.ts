import { assignRandomTeams, buildBalancedDeck } from '../deck';
import {
  canSkipInTurn,
  createGameState,
  getCurrentClueGiverName,
  transitionGame,
} from '../machine';
import { getRanking } from '../scoring';
import type { AvatarConfig, Card, MatchConfig, Participant } from '../types';

const makeAvatar = (seed: number): AvatarConfig => ({
  seed,
  bg: '#b02a5b',
  skin: '#ffd9bd',
  hair: '#1f1233',
  clothes: '#2b1b4d',
  hairStyle: 0,
  hasMustache: false,
  hasGlasses: false,
});

const makeCards = (count: number, tema = 'Animais'): Card[] =>
  Array.from({ length: count }, (_, i) => ({
    id: `${tema}-${i + 1}`,
    texto: `${tema} ${i + 1}`,
    tema,
  }));

const makeParticipants = (count = 2): Participant[] =>
  Array.from({ length: count }, (_, i) => ({
    id: `p-${i + 1}`,
    name: `Time ${i + 1}`,
    members: [`Jogador ${i + 1}A`, `Jogador ${i + 1}B`],
    avatar: makeAvatar(i),
    turnIndex: 0,
    stats: {
      score: 0,
      hits: 0,
      correctClues: 0,
      skipsOrNoHit: 0,
      fouls: 0,
    },
  }));

const deterministicRng = () => 0.42;

describe('deck & team assignment', () => {
  test('buildBalancedDeck draws equally across themes and includes custom cards', () => {
    const byTheme = {
      Animais: makeCards(10, 'Animais'),
      Objetos: makeCards(10, 'Objetos'),
    };
    const custom: Card[] = [
      { id: 'c-1', texto: 'Segredo 1', tema: 'Turma', isCustom: true },
      { id: 'c-2', texto: 'Segredo 2', tema: 'Turma', isCustom: true },
    ];

    const deck = buildBalancedDeck(byTheme, 10, custom, deterministicRng);
    expect(deck).toHaveLength(10);

    const customCount = deck.filter((c) => c.isCustom).length;
    const animaisCount = deck.filter((c) => c.tema === 'Animais').length;
    const objetosCount = deck.filter((c) => c.tema === 'Objetos').length;

    expect(customCount).toBe(2);
    expect(animaisCount).toBe(4);
    expect(objetosCount).toBe(4);
  });

  test('assignRandomTeams distributes players evenly across 2..4 teams', () => {
    const avatars = [0, 1, 2].map(makeAvatar);
    const teams = assignRandomTeams(
      ['Ana', 'Bia', 'Carlos', 'Dado', 'Eva', 'Fabi', 'Gabi'],
      3,
      avatars,
      deterministicRng,
    );

    expect(teams).toHaveLength(3);
    const totalMembers = teams.reduce((acc, t) => acc + t.members.length, 0);
    expect(totalMembers).toBe(7);
    expect(teams[0].members.length).toBe(3);
    expect(teams[1].members.length).toBe(2);
    expect(teams[2].members.length).toBe(2);
  });
});

describe('team mode state machine', () => {
  const baseConfig: MatchConfig = {
    mode: 'team',
    turnSeconds: 45,
    deckSize: 20,
    maxSkipsPerTurn: 1,
    foulPenalty: -1,
    maxFoulsPerTurn: null,
    selectedThemes: ['Animais'],
  };

  test('enforces skip limit and returns skipped/fouled cards to pile', () => {
    let state = createGameState({
      config: baseConfig,
      participants: makeParticipants(2),
      deck: makeCards(4),
      rng: deterministicRng,
    });

    state = transitionGame(state, { type: 'START_COUNTDOWN' });
    state = transitionGame(state, { type: 'START_TURN' });
    expect(state.phase).toBe('TURN');
    expect(canSkipInTurn(state)).toBe(true);

    const firstCard = state.roundPile[0];
    state = transitionGame(state, { type: 'RECORD_CARD', outcome: 'skip' });
    expect(state.turnSkipsUsed).toBe(1);
    expect(canSkipInTurn(state)).toBe(false);
    expect(state.roundPile).toHaveLength(4);
    expect(state.roundPile[state.roundPile.length - 1].id).toBe(firstCard.id);

    // Attempting a second skip is ignored because maxSkipsPerTurn === 1
    const afterBlockedSkip = transitionGame(state, {
      type: 'RECORD_CARD',
      outcome: 'skip',
    });
    expect(afterBlockedSkip).toBe(state);

    // Foul returns card to pile
    state = transitionGame(state, { type: 'RECORD_CARD', outcome: 'foul' });
    expect(state.turnFoulsUsed).toBe(1);
    expect(state.roundPile).toHaveLength(4);

    // Hit removes card from pile
    state = transitionGame(state, { type: 'RECORD_CARD', outcome: 'hit' });
    expect(state.roundPile).toHaveLength(3);
  });

  test('review screen updates roundPile and scores accurately', () => {
    let state = createGameState({
      config: baseConfig,
      participants: makeParticipants(2),
      deck: makeCards(3),
      rng: deterministicRng,
    });

    state = transitionGame(state, { type: 'START_COUNTDOWN' });
    state = transitionGame(state, { type: 'START_TURN' });
    state = transitionGame(state, { type: 'RECORD_CARD', outcome: 'hit' });
    state = transitionGame(state, { type: 'RECORD_CARD', outcome: 'foul' });
    state = transitionGame(state, { type: 'END_TURN', remainingSeconds: 0 });

    expect(state.phase).toBe('REVIEW');
    expect(state.roundPile).toHaveLength(2);

    // Toggle entry 0 (hit -> skip) puts card back in pile
    state = transitionGame(state, { type: 'TOGGLE_REVIEW_ENTRY', index: 0 });
    expect(state.roundPile).toHaveLength(3);

    // Fix entry 1 (foul -> hit) removes card from pile
    state = transitionGame(state, {
      type: 'SET_REVIEW_OUTCOME',
      index: 1,
      outcome: 'hit',
    });
    expect(state.roundPile).toHaveLength(2);

    state = transitionGame(state, { type: 'CONFIRM_REVIEW' });
    expect(state.phase).toBe('ROUND_RANKING');
    expect(state.participants[0].stats).toEqual({
      score: 1,
      hits: 1,
      correctClues: 0,
      skipsOrNoHit: 1,
      fouls: 0,
    });

    state = transitionGame(state, { type: 'CONTINUE_FROM_RANKING' });
    expect(state.phase).toBe('PASS');
    expect(state.currentParticipantIndex).toBe(1);
    expect(getCurrentClueGiverName(state)).toBe('Jogador 2A');
  });

  test('carries remaining time to next round for the same player when deck empties early', () => {
    let state = createGameState({
      config: baseConfig,
      participants: makeParticipants(2),
      deck: makeCards(2),
      rng: deterministicRng,
    });

    state = transitionGame(state, { type: 'START_COUNTDOWN' });
    state = transitionGame(state, { type: 'START_TURN' });
    state = transitionGame(state, {
      type: 'RECORD_CARD',
      outcome: 'hit',
      remainingSeconds: 20,
    });
    state = transitionGame(state, {
      type: 'RECORD_CARD',
      outcome: 'hit',
      remainingSeconds: 17,
    });

    expect(state.phase).toBe('REVIEW');
    expect(state.remainingTurnSeconds).toBe(17);

    state = transitionGame(state, { type: 'CONFIRM_REVIEW' });
    expect(state.phase).toBe('ROUND_RANKING');
    expect(state.lastRoundCompleted).toBe(true);

    state = transitionGame(state, { type: 'CONTINUE_FROM_RANKING' });
    expect(state.phase).toBe('PASS');
    expect(state.currentRound).toBe(1);
    expect(state.currentParticipantIndex).toBe(0);
    expect(state.remainingTurnSeconds).toBe(17);
    expect(state.roundPile).toHaveLength(2);
  });

  test('triggers 30s tiebreaker only for tied leaders after final round', () => {
    const config: MatchConfig = { ...baseConfig, mode: 'quick', deckSize: 20 };
    let state = createGameState({
      config,
      participants: makeParticipants(3),
      deck: makeCards(2),
      rng: deterministicRng,
    });

    // Team 0 scores 1
    state = transitionGame(state, { type: 'START_COUNTDOWN' });
    state = transitionGame(state, { type: 'START_TURN' });
    state = transitionGame(state, { type: 'RECORD_CARD', outcome: 'hit' });
    state = transitionGame(state, { type: 'END_TURN', remainingSeconds: 0 });
    state = transitionGame(state, { type: 'CONFIRM_REVIEW' });
    state = transitionGame(state, { type: 'CONTINUE_FROM_RANKING' });

    // Team 1 scores 1 and empties deck -> tie between Team 0 and Team 1 (Team 2 has 0)
    expect(state.currentParticipantIndex).toBe(1);
    state = transitionGame(state, { type: 'START_COUNTDOWN' });
    state = transitionGame(state, { type: 'START_TURN' });
    state = transitionGame(state, {
      type: 'RECORD_CARD',
      outcome: 'hit',
      remainingSeconds: 10,
    });
    state = transitionGame(state, { type: 'CONFIRM_REVIEW' });

    expect(state.phase).toBe('ROUND_RANKING');
    expect(state.isTiebreaker).toBe(true);
    expect(state.tiebreakerIndices).toEqual([0, 1]);

    // Team 0 plays 30s tiebreaker and scores 1
    state = transitionGame(state, { type: 'CONTINUE_FROM_RANKING' });
    expect(state.currentParticipantIndex).toBe(0);
    expect(state.remainingTurnSeconds).toBe(30);
    state = transitionGame(state, { type: 'START_COUNTDOWN' });
    state = transitionGame(state, { type: 'START_TURN' });
    state = transitionGame(state, { type: 'RECORD_CARD', outcome: 'hit' });
    state = transitionGame(state, { type: 'END_TURN', remainingSeconds: 0 });
    state = transitionGame(state, { type: 'CONFIRM_REVIEW' });

    // Still needs Team 1's tiebreaker turn
    expect(state.phase).toBe('ROUND_RANKING');
    state = transitionGame(state, { type: 'CONTINUE_FROM_RANKING' });
    expect(state.currentParticipantIndex).toBe(1);
    state = transitionGame(state, { type: 'START_COUNTDOWN' });
    state = transitionGame(state, { type: 'START_TURN' });
    state = transitionGame(state, { type: 'END_TURN', remainingSeconds: 0 });
    state = transitionGame(state, { type: 'CONFIRM_REVIEW' });

    expect(state.phase).toBe('GAME_OVER');
    const ranking = getRanking(state.participants);
    expect(ranking[0].originalIndex).toBe(0);
    expect(ranking[0].participant.stats.score).toBe(2);
  });
});

describe('solo mode state machine', () => {
  const soloConfig: MatchConfig = {
    mode: 'solo',
    turnSeconds: 45,
    deckSize: 10,
    maxSkipsPerTurn: null,
    foulPenalty: -1,
    maxFoulsPerTurn: null,
    selectedThemes: ['Animais'],
  };

  test('awards points to clue giver and guesser, and passes clue to guesser', () => {
    let state = createGameState({
      config: soloConfig,
      participants: makeParticipants(3),
      deck: makeCards(3),
      rng: deterministicRng,
    });

    // Player 0 gives clue, Player 2 guesses
    state = transitionGame(state, { type: 'START_TURN' });
    state = transitionGame(state, { type: 'SOLO_GUESSED' });
    expect(state.phase).toBe('WHO_GUESSED');

    state = transitionGame(state, { type: 'SOLO_SELECT_WINNER', winnerIndex: 2 });
    expect(state.phase).toBe('PASS');
    expect(state.currentParticipantIndex).toBe(2);
    expect(state.participants[0].stats.score).toBe(1);
    expect(state.participants[0].stats.correctClues).toBe(1);
    expect(state.participants[2].stats.score).toBe(1);
    expect(state.participants[2].stats.hits).toBe(1);

    // Player 2 gets no hit -> advances to Player 0
    state = transitionGame(state, { type: 'START_TURN' });
    state = transitionGame(state, { type: 'SOLO_NO_HIT' });
    expect(state.currentParticipantIndex).toBe(0);
    expect(state.participants[2].stats.skipsOrNoHit).toBe(1);

    // Player 0 commits foul -> -1 and deck ends -> GAME_OVER
    state = transitionGame(state, { type: 'START_TURN' });
    state = transitionGame(state, { type: 'SOLO_FOUL' });
    expect(state.phase).toBe('GAME_OVER');
    expect(state.participants[0].stats.score).toBe(0);
    expect(state.participants[0].stats.fouls).toBe(1);
  });
});

describe('ranking tiebreakers', () => {
  test('orders by score, then hits, then fewer fouls', () => {
    const p = makeParticipants(3);
    p[0].stats = { score: 5, hits: 5, correctClues: 0, skipsOrNoHit: 0, fouls: 2 };
    p[1].stats = { score: 5, hits: 6, correctClues: 0, skipsOrNoHit: 0, fouls: 1 };
    p[2].stats = { score: 5, hits: 5, correctClues: 0, skipsOrNoHit: 0, fouls: 0 };

    const ranking = getRanking(p);
    expect(ranking.map((r) => r.originalIndex)).toEqual([1, 2, 0]);
  });
});

