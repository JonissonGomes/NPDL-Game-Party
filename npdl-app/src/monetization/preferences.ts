import { getDatabase } from '../db/schema';

export async function readPreference(key: string): Promise<string | null> {
  const db = await getDatabase();
  await db.execute('CREATE TABLE IF NOT EXISTS preferences (key TEXT PRIMARY KEY, value TEXT NOT NULL)');
  const result = await db.execute('SELECT value FROM preferences WHERE key = ?', [key]);
  return result.rows.length ? String(result.rows[0].value) : null;
}

export async function writePreference(key: string, value: string): Promise<void> {
  const db = await getDatabase();
  await db.execute('CREATE TABLE IF NOT EXISTS preferences (key TEXT PRIMARY KEY, value TEXT NOT NULL)');
  await db.execute('INSERT OR REPLACE INTO preferences (key, value) VALUES (?, ?)', [key, value]);
}
