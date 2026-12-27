import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const THEMES_DIR = path.resolve(__dirname, '../src/data/themes');
const MIN_CARDS_PER_THEME = 501;

function normalizeText(text) {
  return String(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');
}

const files = fs
  .readdirSync(THEMES_DIR)
  .filter((f) => f.endsWith('.json'))
  .sort();

if (files.length === 0) {
  console.error('Nenhum arquivo JSON encontrado em', THEMES_DIR);
  process.exit(1);
}

let hasError = false;
let totalCards = 0;
const globalSeen = new Map();

for (const file of files) {
  const fullPath = path.join(THEMES_DIR, file);
  const raw = fs.readFileSync(fullPath, 'utf8');
  const cards = JSON.parse(raw);

  if (!Array.isArray(cards)) {
    console.error(`[ERRO] ${file}: JSON raiz deve ser um array.`);
    hasError = true;
    continue;
  }

  const localSeen = new Map();
  const duplicates = [];

  for (const card of cards) {
    if (!card.id || !card.texto || !card.tema || !card.subcategoria || !card.dificuldade) {
      console.error(`[ERRO] ${file}: carta com campos ausentes ->`, card);
      hasError = true;
    }

    const norm = normalizeText(card.texto);
    if (localSeen.has(norm)) {
      duplicates.push({ texto: card.texto, anterior: localSeen.get(norm) });
    } else {
      localSeen.set(norm, card.texto);
    }

    if (globalSeen.has(norm)) {
      const prev = globalSeen.get(norm);
      if (prev.file === file) {
        // already reported in localSeen
      }
    } else {
      globalSeen.set(norm, { file, texto: card.texto });
    }
  }

  totalCards += cards.length;
  const countOk = cards.length >= MIN_CARDS_PER_THEME;
  const status = countOk && duplicates.length === 0 ? 'OK' : 'FALHOU';

  console.log(
    `[${status}] ${file}: ${cards.length} cartas (mínimo ${MIN_CARDS_PER_THEME}) | duplicadas no tema: ${duplicates.length}`,
  );

  if (!countOk) {
    hasError = true;
  }
  if (duplicates.length > 0) {
    hasError = true;
    console.error('  Duplicadas:', duplicates.slice(0, 10));
  }
}

console.log(`\nTotal geral: ${totalCards} cartas em ${files.length} temas.`);

if (hasError) {
  process.exit(1);
}

