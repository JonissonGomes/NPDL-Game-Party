import type { AvatarConfig } from '../../engine/types';

const BG_COLORS = ['#b02a5b', '#4673a6', '#2e6e52', '#c45c06', '#f5464b', '#7254b8'];
const SKIN_COLORS = ['#ffd9bd', '#f6c394', '#d99a6c', '#a86b45', '#70452f'];
const HAIR_COLORS = ['#1f1233', '#4b4350', '#f2efe6', '#8a3b12', '#d99a1e'];
const CLOTHES_COLORS = ['#2b1b4d', '#232050', '#231d20', '#7c1f30', '#14523f'];

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

export function generateAvatarConfig(
  rng: () => number = Math.random,
): AvatarConfig {
  return {
    seed: Math.floor(rng() * 1_000_000),
    bg: pick(BG_COLORS, rng),
    skin: pick(SKIN_COLORS, rng),
    hair: pick(HAIR_COLORS, rng),
    clothes: pick(CLOTHES_COLORS, rng),
    hairStyle: pick([0, 1, 2, 3] as const, rng),
    hasMustache: rng() > 0.5,
    hasGlasses: rng() > 0.66,
  };
}

export function generateAvatarBatch(
  current: AvatarConfig,
  total = 30,
): AvatarConfig[] {
  const list: AvatarConfig[] = [current];
  while (list.length < total) {
    list.push(generateAvatarConfig());
  }
  return list;
}

