import type { ThemeInfo } from '../data/themes';
import type { Card, Difficulty } from '../engine/types';
import { getDatabase } from './schema';

function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');
}

function mapRowToCard(row: Record<string, unknown>): Card {
  return {
    id: String(row.id),
    texto: String(row.texto),
    tema: String(row.tema),
    subcategoria: String(row.subcategoria ?? 'Geral'),
    dificuldade: (row.dificuldade as Difficulty) ?? 'medio',
    isCustom: Number(row.is_custom) === 1,
  };
}

/**
 * Fetches unused cards for each selected theme.
 * If a theme has fewer unused cards than `neededPerTheme`, resets `used_at` for that theme first.
 */
export async function drawUnusedCardsByThemes(
  themes: readonly string[],
  neededPerTheme: number,
): Promise<Record<string, Card[]>> {
  const db = await getDatabase();
  const result: Record<string, Card[]> = {};

  for (const theme of themes) {
    const unusedRes = await db.execute(
      `SELECT * FROM cards WHERE tema = ? AND used_at IS NULL ORDER BY RANDOM() LIMIT ?;`,
      [theme, neededPerTheme],
    );

    if (unusedRes.rows.length < neededPerTheme) {
        await db.execute(`UPDATE cards SET used_at = NULL WHERE tema = ?;`, [
          theme,
        ]);
      const refilledRes = await db.execute(
        `SELECT * FROM cards WHERE tema = ? ORDER BY RANDOM() LIMIT ?;`,
        [theme, neededPerTheme],
      );
      result[theme] = refilledRes.rows.map((r) =>
        mapRowToCard(r as Record<string, unknown>),
      );
    } else {
      result[theme] = unusedRes.rows.map((r) =>
        mapRowToCard(r as Record<string, unknown>),
      );
    }
  }

  return result;
}

export async function markCardsUsed(cardIds: readonly string[]): Promise<void> {
  if (cardIds.length === 0) return;
  const db = await getDatabase();
  const now = Date.now();
    await db.transaction(async (tx) => {
      for (const id of cardIds) {
        await tx.execute(`UPDATE cards SET used_at = ? WHERE id = ?;`, [now, id]);
      }
    });
  }

export async function getCustomThemes(): Promise<ThemeInfo[]> {
    const db = await getDatabase();
  const res = await db.execute(
      `SELECT id, name, icon FROM custom_themes ORDER BY created_at DESC;`,
    );
    return res.rows.map((row) => ({
      id: String(row.name),
      name: String(row.name),
      icon: String(row.icon),
      isCustom: true,
    }));
  }

  export async function createCustomTheme(
    name: string,
    icon = '✨',
    words: readonly string[] = [],
  ): Promise<void> {
    const trimmed = name.trim();
    if (!trimmed) return;
    const db = await getDatabase();
    const id = `custom-${Date.now()}`;
    const now = Date.now();

        await db.transaction(async (tx) => {
          await tx.execute(
            `INSERT OR IGNORE INTO custom_themes (id, name, icon, created_at) VALUES (?, ?, ?, ?);`,
            [id, trimmed, icon, now],
          );
    for (let idx = 0; idx < words.length; idx++) {
              const clean = words[idx].trim();
              if (!clean) continue;
              await tx.execute(
                `INSERT OR IGNORE INTO cards (id, texto, texto_norm, tema, subcategoria, dificuldade, is_custom, used_at)
         VALUES (?, ?, ?, ?, 'Personalizado', 'medio', 1, NULL);`,
                [`${id}-${idx + 1}`, clean, normalizeText(clean), trimmed],
              );
        }
  });
  }

  export async function deleteCustomTheme(name: string): Promise<void> {
    const db = await getDatabase();
      await db.transaction(async (tx) => {
        await tx.execute(`DELETE FROM custom_themes WHERE name = ?;`, [name]);
        await tx.execute(`DELETE FROM cards WHERE tema = ? AND is_custom = 1;`, [
          name,
        ]);
      });
    }

export async function getCardCountByTheme(): Promise<Record<string, number>> {
      const db = await getDatabase();
  const res = await db.execute(
        `SELECT tema, COUNT(*) as total FROM cards GROUP BY tema;`,
      );
      const counts: Record<string, number> = {};
        for (const row of res.rows) {
          counts[String(row.tema)] = Number(row.total);
        }
        return counts;
      }
