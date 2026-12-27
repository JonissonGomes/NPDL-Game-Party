import type { Participant } from './types';

export interface RankedParticipant {
  participant: Participant;
  originalIndex: number;
  position: number;
}

/**
 * Ranks participants by descending score, then hits, then fewer fouls.
 */
export function getRanking(participants: readonly Participant[]): RankedParticipant[] {
  const indexed = participants.map((participant, originalIndex) => ({
    participant,
    originalIndex,
  }));

  indexed.sort((a, b) => {
    if (b.participant.stats.score !== a.participant.stats.score) {
      return b.participant.stats.score - a.participant.stats.score;
    }
    if (b.participant.stats.hits !== a.participant.stats.hits) {
      return b.participant.stats.hits - a.participant.stats.hits;
    }
    return a.participant.stats.fouls - b.participant.stats.fouls;
  });

  return indexed.map((entry, idx) => ({
    ...entry,
    position: idx + 1,
  }));
}

/**
 * Returns original indices of participants tied for the highest score
 * among the considered subset (all participants by default).
 */
export function getTiedLeaderIndices(
  participants: readonly Participant[],
  subsetIndices?: readonly number[],
): number[] {
  const indices =
    subsetIndices && subsetIndices.length > 0
      ? [...subsetIndices]
      : participants.map((_, i) => i);

  if (indices.length === 0) {
    return [];
  }

  let bestScore = -Infinity;
  for (const idx of indices) {
    const score = participants[idx].stats.score;
    if (score > bestScore) {
      bestScore = score;
    }
  }

  return indices.filter((idx) => participants[idx].stats.score === bestScore);
}

