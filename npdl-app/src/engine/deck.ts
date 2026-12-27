import type { AvatarConfig, Card, Participant } from './types';

/**
 * Fisher-Yates shuffle returning a new array without mutating the input.
 */
export function shuffle<T>(
  items: readonly T[],
  rng: () => number = Math.random,
): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

/**
 * Builds a deck drawing cards in equal round-robin parts across themes,
 * optionally including custom party cards ("Cartas da turma").
 */
export function buildBalancedDeck(
  cardsByTheme: Record<string, readonly Card[]>,
  deckSize: number,
  customCards: readonly Card[] = [],
  rng: () => number = Math.random,
): Card[] {
  const themeNames = Object.keys(cardsByTheme);
  const shuffledPiles = themeNames.map((theme) =>
    shuffle(cardsByTheme[theme], rng),
  );

  const selectedCustom = shuffle(customCards, rng).slice(0, deckSize);
  const result: Card[] = [...selectedCustom];

  let cursor = 0;
  while (result.length < deckSize) {
    let addedInPass = false;
    for (const pile of shuffledPiles) {
      if (cursor < pile.length && result.length < deckSize) {
        result.push(pile[cursor]);
        addedInPass = true;
      }
    }
    if (!addedInPass) {
      break;
    }
    cursor++;
  }

  return shuffle(result, rng);
}

/**
 * Randomly distributes player names across `teamCount` (2..4) teams.
 */
export function assignRandomTeams(
  playerNames: readonly string[],
  teamCount: number,
  avatars: readonly AvatarConfig[],
  rng: () => number = Math.random,
): Participant[] {
  const clampedCount = Math.max(2, Math.min(4, teamCount));
  const cleaned = playerNames
    .map((n) => n.trim())
    .filter((n) => n.length > 0);
  const shuffledPlayers = shuffle(cleaned, rng);

  const buckets: string[][] = Array.from({ length: clampedCount }, () => []);
  shuffledPlayers.forEach((player, idx) => {
    buckets[idx % clampedCount].push(player);
  });

  const defaultNames = ['Time Sol', 'Time Lua', 'Time Raio', 'Time Fogo'];

  return buckets.map((members, i) => ({
    id: `team-${i + 1}`,
    name: defaultNames[i] ?? `Time ${i + 1}`,
    members,
    avatar: avatars[i],
    turnIndex: 0,
    stats: {
      score: 0,
      hits: 0,
      correctClues: 0,
      skipsOrNoHit: 0,
      fouls: 0,
    },
  }));
}

