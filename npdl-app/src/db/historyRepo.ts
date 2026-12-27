import type { GameMode, GameState, MatchConfig } from '../engine/types';
import { getDatabase } from './schema';

export interface HistoryRankingItem {
  id: string;
  name: string;
  members: string[];
  score: number;
  hits: number;
  correctClues: number;
  skipsOrNoHit: number;
  fouls: number;
  avatar: unknown;
}

export interface MatchHistoryRecord {
  id: string;
  mode: GameMode;
  finishedAt: number;
  config: MatchConfig;
  ranking: HistoryRankingItem[];
}

export async function saveMatchHistory(
  record: MatchHistoryRecord,
): Promise<void> {
  const db = await getDatabase();
    await db.execute(
      `INSERT INTO match_history (id, mode, finished_at, config_json, ranking_json)
     VALUES (?, ?, ?, ?, ?);`,
      [
        record.id,
        record.mode,
        record.finishedAt,
        JSON.stringify(record.config),
        JSON.stringify(record.ranking),
      ],
    );
}

export async function listMatchHistory(): Promise<MatchHistoryRecord[]> {
  const db = await getDatabase();
  const res = await db.execute(
    `SELECT * FROM match_history ORDER BY finished_at DESC LIMIT 50;`,
  );
  return res.rows.map((row) => ({
    id: String(row.id),
    mode: row.mode as GameMode,
    finishedAt: Number(row.finished_at),
    config: JSON.parse(String(row.config_json)) as MatchConfig,
    ranking: JSON.parse(String(row.ranking_json)) as HistoryRankingItem[],
  }));
}

export async function saveActiveSnapshot(state: GameState): Promise<void> {
  const db = await getDatabase();
    await db.execute(
      `INSERT OR REPLACE INTO active_match_snapshot (id, state_json, updated_at)
     VALUES (1, ?, ?);`,
      [JSON.stringify(state), Date.now()],
    );
}

export async function loadActiveSnapshot(): Promise<GameState | null> {
  const db = await getDatabase();
  const res = await db.execute(
    `SELECT state_json FROM active_match_snapshot WHERE id = 1;`,
  );
  if (res.rows.length === 0) return null;
  return JSON.parse(String(res.rows[0].state_json)) as GameState;
}

export async function clearActiveSnapshot(): Promise<void> {
  const db = await getDatabase();
  await db.execute(`DELETE FROM active_match_snapshot WHERE id = 1;`);
}
