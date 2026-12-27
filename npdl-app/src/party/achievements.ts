import { readPreference, writePreference } from '../monetization/preferences';

export type PartyStats = { matches: number; modes: string[] };
const EMPTY: PartyStats = { matches: 0, modes: [] };

export async function readPartyStats(): Promise<PartyStats> {
  try {
    const raw = await readPreference('party_stats');
    if (!raw) return EMPTY;
    const value = JSON.parse(raw) as PartyStats;
    return typeof value.matches === 'number' && Array.isArray(value.modes) ? value : EMPTY;
  } catch { return EMPTY; }
}

export async function recordPartyMatch(mode: string): Promise<void> {
  const stats = await readPartyStats();
  await writePreference('party_stats', JSON.stringify({
    matches: stats.matches + 1, modes: [...new Set([...stats.modes, mode])],
  }));
}

export function getBadges(stats: PartyStats): string[] {
  return [
    ...(stats.matches >= 1 ? ['Primeira festa'] : []),
    ...(stats.matches >= 5 ? ['Veterano da turma'] : []),
    ...(stats.modes.length >= 3 ? ['Explorador de modos'] : []),
  ];
}
