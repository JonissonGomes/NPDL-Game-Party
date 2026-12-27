import { open, type DB } from '@op-engineering/op-sqlite';
import { ALL_SEED_CARDS, SEED_VERSION } from '../data/themes';

let dbInstance: DB | null = null;
let initialization: Promise<DB> | null = null;

function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');
}

export function getDatabase(): Promise<DB> {
  if (!initialization) {
    initialization = (async () => {
      dbInstance = open({ name: 'npdl_party.db' });
      await initSchemaAndSeed(dbInstance);
      return dbInstance;
    })().catch((error: unknown) => {
      initialization = null;
      dbInstance = null;
      throw error;
    });
  }
  return initialization;
}

async function initSchemaAndSeed(db: DB): Promise<void> {
  await db.execute(`
    CREATE TABLE IF NOT EXISTS meta(
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
    `);

    await db.execute(`
    CREATE TABLE IF NOT EXISTS cards (
      id TEXT PRIMARY KEY,
      texto TEXT NOT NULL,
      texto_norm TEXT NOT NULL,
      tema TEXT NOT NULL,
      subcategoria TEXT NOT NULL,
      dificuldade TEXT NOT NULL,
      is_custom INTEGER NOT NULL DEFAULT 0,
      used_at INTEGER
    );
  `);

  await db.execute(`
    CREATE INDEX IF NOT EXISTS idx_cards_tema_used ON cards(tema, used_at);
    `);

    await db.execute(`
    CREATE TABLE IF NOT EXISTS custom_themes (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      icon TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS match_history(
      id TEXT PRIMARY KEY,
      mode TEXT NOT NULL,
      finished_at INTEGER NOT NULL,
      config_json TEXT NOT NULL,
      ranking_json TEXT NOT NULL
    );
    `);

    await db.execute(`
    CREATE TABLE IF NOT EXISTS active_match_snapshot (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      state_json TEXT NOT NULL,
      updated_at INTEGER NOT NULL
    );
  `);

  const metaRes = await db.execute(
      `SELECT value FROM meta WHERE key = 'seed_version';`,
    );
    const currentVersion =
    metaRes.rows.length > 0 ? Number(metaRes.rows[0].value) : 0;

    if (currentVersion < SEED_VERSION) {
        await db.transaction(async (tx) => {
          for (const card of ALL_SEED_CARDS) {
              await tx.execute(
                `INSERT OR IGNORE INTO cards (id, texto, texto_norm, tema, subcategoria, dificuldade, is_custom, used_at)
           VALUES (?, ?, ?, ?, ?, ?, 0, NULL);`,
                [
                  card.id,
                  card.texto,
                  normalizeText(card.texto),
                  card.tema,
                  card.subcategoria ?? 'Geral',
                  card.dificuldade ?? 'medio',
                ],
              );
          }
            await tx.execute(
              `INSERT OR REPLACE INTO meta (key, value) VALUES ('seed_version', ?);`,
              [String(SEED_VERSION)],
            );
        });
      }
}
