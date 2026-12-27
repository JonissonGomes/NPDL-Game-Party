import { ALL_SEED_CARDS } from '../data/themes';
import { shuffle } from '../engine/deck';

export const PARTY_MODES = [
  { id: 'mime', name: 'Mímica Maluca', description: 'Faça gestos sem falar.' },
  { id: 'speed', name: 'Contra o Tempo', description: 'Acerte o máximo em 30 segundos.' },
  { id: 'draw', name: 'Desenha Aí', description: 'Desenhe para a turma adivinhar.' },
  { id: 'bluff', name: 'Quem Está Blefando?', description: 'Descubra quem recebeu outra palavra.' },
  { id: 'streak', name: 'Sequência de Acertos', description: 'Ganhe bônus por acertos seguidos.' },
  { id: 'clues', name: 'Mestre das Dicas', description: 'Revele pistas aos poucos.' },
  { id: 'memory', name: 'Memória Relâmpago', description: 'Memorize e reconheça palavras.' },
  { id: 'roulette', name: 'Roleta da Festa', description: 'Sorteie uma forma de dar a dica.' },
  { id: 'championship', name: 'Campeonato', description: 'Três rodadas com pontos acumulados.' },
] as const;

export type PartyMode = typeof PARTY_MODES[number]['id'];
export type Word = { text: string; theme: string };
export type PartyState = {
  mode: PartyMode;
  names: string[];
  scores: number[];
  words: Word[];
  turn: number;
  totalTurns: number;
  cursor: number;
  streak: number;
  phase: 'pass' | 'play' | 'reveal' | 'vote' | 'results';
  bluffIndex: number;
  viewer: number;
  votes: number[];
  rouletteRule: 'mime' | 'draw' | 'clues';
};

export function createParty(mode: PartyMode, names: string[], rng = Math.random): PartyState {
  if (names.length < 2 || names.length > 10 || (mode === 'bluff' && names.length < 3)) {
    throw new Error('Quantidade de jogadores inválida.');
  }
  const seen = new Set<string>();
  const pool = ALL_SEED_CARDS.filter((c) => {
    const key = c.texto.trim().toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  const words = shuffle(pool, rng).slice(0, Math.max(100, names.length * 15))
    .map((c) => ({ text: c.texto, theme: c.tema }));
  return {
    mode, names: [...names], scores: names.map(() => 0), words,
    turn: 0, totalTurns: names.length * (mode === 'championship' ? 3 : 2),
    cursor: 0, streak: 0, phase: 'pass',
    bluffIndex: Math.floor(rng() * names.length), viewer: 0, votes: names.map(() => 0),
    rouletteRule: pickRule(rng),
  };
}

export function pickRule(rng = Math.random): PartyState['rouletteRule'] {
  return (['mime', 'draw', 'clues'] as const)[Math.floor(rng() * 3)];
}

export function scoreHit(state: PartyState): PartyState {
  const player = state.turn % state.names.length;
  const streak = state.streak + 1;
  const points = state.mode === 'streak' && streak % 3 === 0 ? 2 : 1;
  return { ...state, cursor: state.cursor + 1, streak,
    scores: state.scores.map((s, i) => i === player ? s + points : s) };
}

export function skipWord(state: PartyState): PartyState {
  return { ...state, cursor: state.cursor + 1, streak: 0 };
}

export function nextTurn(state: PartyState, rng = Math.random): PartyState {
  const turn = state.turn + 1;
  return { ...state, turn, cursor: Math.max(state.cursor, turn * 5), streak: 0,
    phase: turn >= state.totalTurns ? 'results' : 'pass',
    rouletteRule: pickRule(rng) };
}

export function recordVote(state: PartyState, suspect: number, rng = Math.random): PartyState {
  if (state.phase !== 'vote' || suspect === state.viewer || suspect < 0 || suspect >= state.names.length) return state;
  const votes = state.votes.map((v, i) => i === suspect ? v + 1 : v);
  if (state.viewer + 1 < state.names.length) return { ...state, votes, viewer: state.viewer + 1, phase: 'pass' };
  const max = Math.max(...votes);
  const caught = votes[state.bluffIndex] === max && votes.filter((v) => v === max).length === 1;
  const scores = state.scores.map((s, i) => s + (caught ? (i === state.bluffIndex ? 0 : 1) : (i === state.bluffIndex ? 2 : 0)));
  const next = nextTurn({ ...state, scores, viewer: 0, votes: state.names.map(() => 0),
    bluffIndex: Math.floor(rng() * state.names.length) }, rng);
  return next;
}
