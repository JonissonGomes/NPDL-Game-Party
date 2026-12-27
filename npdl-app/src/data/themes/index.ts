import type { Card } from '../../engine/types';

import animais from './animais.json';
import comidas from './comidas.json';
import esportes from './esportes.json';
import expressoes from './expressoes-brasileiras.json';
import filmes from './filmes-e-series.json';
import infantil from './infantil.json';
import lugares from './lugares.json';
import objetos from './objetos.json';
import pessoas from './pessoas-famosas.json';
import profissoes from './profissoes.json';

export const SEED_VERSION = 1;

export interface ThemeInfo {
  id: string;
  name: string;
  icon: string;
  isCustom?: boolean;
}

export const OFFICIAL_THEMES: readonly ThemeInfo[] = [
  { id: 'Pessoas famosas', name: 'Pessoas famosas', icon: '🌟' },
  { id: 'Animais', name: 'Animais', icon: '🦒' },
  { id: 'Objetos', name: 'Objetos', icon: '✂️' },
  { id: 'Lugares', name: 'Lugares', icon: '🗺️' },
  { id: 'Comidas', name: 'Comidas', icon: '🍿' },
  { id: 'Profissões', name: 'Profissões', icon: '👩‍⚕️' },
  { id: 'Filmes e séries', name: 'Filmes e séries', icon: '🎬' },
  { id: 'Esportes', name: 'Esportes', icon: '⚽' },
  { id: 'Expressões brasileiras', name: 'Expressões brasileiras', icon: '🇧🇷' },
  { id: 'Infantil', name: 'Infantil', icon: '🧸' },
];

export const ALL_SEED_CARDS: readonly Card[] = [
  ...(pessoas as Card[]),
  ...(animais as Card[]),
  ...(objetos as Card[]),
  ...(lugares as Card[]),
  ...(comidas as Card[]),
  ...(profissoes as Card[]),
  ...(filmes as Card[]),
  ...(esportes as Card[]),
  ...(expressoes as Card[]),
  ...(infantil as Card[]),
];

