export type GameMode = 'team' | 'quick' | 'solo';

export type Difficulty = 'facil' | 'medio' | 'dificil';

export interface Card {
  id: string;
  texto: string;
  tema: string;
  subcategoria?: string;
  dificuldade?: Difficulty;
  isCustom?: boolean;
}

export interface AvatarConfig {
  seed: number;
  bg: string;
  skin: string;
  hair: string;
  clothes: string;
  hairStyle: 0 | 1 | 2 | 3;
  hasMustache: boolean;
  hasGlasses: boolean;
}

export interface ParticipantStats {
  score: number;
  hits: number;
  correctClues: number;
  skipsOrNoHit: number;
  fouls: number;
}

export interface Participant {
  id: string;
  name: string;
  members: string[];
  avatar: AvatarConfig;
  turnIndex: number;
  stats: ParticipantStats;
}

export interface MatchConfig {
  mode: GameMode;
  turnSeconds: 30 | 45 | 60 | 90;
  deckSize: 10 | 20 | 40 | 60;
  maxSkipsPerTurn: number | null;
  foulPenalty: 0 | -1 | -2;
  maxFoulsPerTurn: number | null;
  selectedThemes: string[];
}

export type TurnOutcome = 'hit' | 'skip' | 'foul';

export interface TurnLogEntry {
  card: Card;
  outcome: TurnOutcome;
}

export type GamePhase =
  | 'PASS'
  | 'COUNTDOWN'
  | 'TURN'
  | 'REVIEW'
  | 'WHO_GUESSED'
  | 'ROUND_RANKING'
  | 'GAME_OVER';

export interface GameState {
  phase: GamePhase;
  config: MatchConfig;
  participants: Participant[];
  totalRounds: 1 | 3;
  currentRound: number;
  currentParticipantIndex: number;
  masterDeck: Card[];
  roundPile: Card[];
  turnLog: TurnLogEntry[];
  turnSkipsUsed: number;
  turnFoulsUsed: number;
  remainingTurnSeconds: number;
  soloTurnNumber: number;
  isTiebreaker: boolean;
  tiebreakerIndices: number[];
  tiebreakerTurnPos: number;
  lastRoundCompleted: boolean;
}

export type GameEvent =
  | { type: 'START_COUNTDOWN' }
  | { type: 'START_TURN' }
  | { type: 'RECORD_CARD'; outcome: TurnOutcome; remainingSeconds?: number }
  | { type: 'END_TURN'; remainingSeconds: number }
  | { type: 'TOGGLE_REVIEW_ENTRY'; index: number }
  | { type: 'SET_REVIEW_OUTCOME'; index: number; outcome: TurnOutcome }
  | { type: 'CONFIRM_REVIEW' }
  | { type: 'SOLO_GUESSED' }
  | { type: 'SOLO_NO_HIT' }
  | { type: 'SOLO_FOUL' }
  | { type: 'SOLO_SELECT_WINNER'; winnerIndex: number }
  | { type: 'CONTINUE_FROM_RANKING' };

export const ROUND_RULES: readonly string[] = [
  'Fale à vontade, sem dizer a palavra ou parte dela',
  'Só uma palavra por carta',
  'Só mímica, sem sons',
];

