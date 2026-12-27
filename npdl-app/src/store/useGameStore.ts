import { create } from 'zustand';
import { generateAvatarConfig } from '../components/avatar/avatarGenerator';
import { drawUnusedCardsByThemes, markCardsUsed } from '../db/cardsRepo';
import {
  clearActiveSnapshot,
  loadActiveSnapshot,
  saveActiveSnapshot,
  saveMatchHistory,
  type MatchHistoryRecord,
} from '../db/historyRepo';
import { assignRandomTeams, buildBalancedDeck } from '../engine/deck';
import { createGameState, transitionGame } from '../engine/machine';
import { getRanking } from '../engine/scoring';
import { ownsPack, PACKS, packCards, SEASONAL, seasonalCards } from '../monetization/catalog';
import { readPreference } from '../monetization/preferences';
import type {
  AvatarConfig,
  Card,
  GameEvent,
  GameMode,
  GameState,
  MatchConfig,
  Participant,
} from '../engine/types';

export interface TeamDraft {
  id: string;
  name: string;
  membersText: string;
  avatar: AvatarConfig;
}

export interface SoloDraft {
  id: string;
  name: string;
  avatar: AvatarConfig;
}

interface GameStore {
  // Draft setup
  mode: GameMode;
  teamSetupMode: 'manual' | 'random';
  teams: TeamDraft[];
  soloPlayers: SoloDraft[];
  randomPlayerNamesText: string;
  randomTeamCount: 2 | 3 | 4;
  selectedThemes: string[];
  customPartyCards: Card[];
  config: Omit<MatchConfig, 'mode' | 'selectedThemes'>;

  // Active game
  gameState: GameState | null;
  hasSavedMatch: boolean;

  // Setup actions
  setMode: (mode: GameMode) => void;
  setTeamSetupMode: (m: 'manual' | 'random') => void;
  setRandomPlayerNamesText: (text: string) => void;
  setRandomTeamCount: (count: 2 | 3 | 4) => void;
  updateTeam: (index: number, patch: Partial<TeamDraft>) => void;
  addTeam: () => void;
  removeTeam: () => void;
  updateSoloPlayer: (index: number, patch: Partial<SoloDraft>) => void;
  addSoloPlayer: () => void;
  removeSoloPlayer: () => void;
  toggleTheme: (themeId: string) => void;
  setCustomPartyCards: (cards: Card[]) => void;
  updateConfig: (patch: Partial<Omit<MatchConfig, 'mode' | 'selectedThemes'>>) => void;

  // Match lifecycle
  startNewMatch: () => Promise<void>;
  dispatchGame: (event: GameEvent) => void;
  checkSavedMatch: () => Promise<boolean>;
  resumeSavedMatch: () => Promise<boolean>;
  abandonMatch: () => Promise<void>;
  rematchFromHistory: (record: MatchHistoryRecord) => void;
}

const createInitialTeams = (): TeamDraft[] => [
  { id: 'team-1', name: 'Time Sol', membersText: '', avatar: generateAvatarConfig() },
  { id: 'team-2', name: 'Time Lua', membersText: '', avatar: generateAvatarConfig() },
];

const createInitialSolo = (): SoloDraft[] => [
  { id: 'solo-1', name: '', avatar: generateAvatarConfig() },
  { id: 'solo-2', name: '', avatar: generateAvatarConfig() },
];

export const useGameStore = create<GameStore>((set, get) => ({
  mode: 'team',
  teamSetupMode: 'manual',
  teams: createInitialTeams(),
  soloPlayers: createInitialSolo(),
  randomPlayerNamesText: '',
  randomTeamCount: 2,
  selectedThemes: ['Animais', 'Objetos'],
  customPartyCards: [],
  config: {
    turnSeconds: 45,
    deckSize: 40,
    maxSkipsPerTurn: null,
    foulPenalty: -1,
    maxFoulsPerTurn: null,
  },

  gameState: null,
  hasSavedMatch: false,

  setMode: (mode) =>
    set((state) => ({
      mode,
      config: {
        ...state.config,
        deckSize: mode === 'team' ? 40 : 20,
      },
    })),

  setTeamSetupMode: (teamSetupMode) => set({ teamSetupMode }),
  setRandomPlayerNamesText: (randomPlayerNamesText) =>
    set({ randomPlayerNamesText }),
  setRandomTeamCount: (randomTeamCount) => set({ randomTeamCount }),

  updateTeam: (index, patch) =>
    set((state) => ({
      teams: state.teams.map((t, i) => (i === index ? { ...t, ...patch } : t)),
    })),

  addTeam: () =>
    set((state) => {
      if (state.teams.length >= 4) return state;
      const n = state.teams.length + 1;
      return {
        teams: [
          ...state.teams,
          {
            id: `team-${n}`,
            name: `Time ${n}`,
            membersText: '',
            avatar: generateAvatarConfig(),
          },
        ],
      };
    }),

  removeTeam: () =>
    set((state) => {
      if (state.teams.length <= 2) return state;
      return { teams: state.teams.slice(0, -1) };
    }),

  updateSoloPlayer: (index, patch) =>
    set((state) => ({
      soloPlayers: state.soloPlayers.map((p, i) =>
        i === index ? { ...p, ...patch } : p,
      ),
    })),

  addSoloPlayer: () =>
    set((state) => {
      if (state.soloPlayers.length >= 10) return state;
      return {
        soloPlayers: [
          ...state.soloPlayers,
          {
            id: `solo-${state.soloPlayers.length + 1}`,
            name: '',
            avatar: generateAvatarConfig(),
          },
        ],
      };
    }),

  removeSoloPlayer: () =>
    set((state) => {
      if (state.soloPlayers.length <= 2) return state;
      return { soloPlayers: state.soloPlayers.slice(0, -1) };
    }),

  toggleTheme: (themeId) =>
    set((state) => {
      const exists = state.selectedThemes.includes(themeId);
      const selectedThemes = exists
        ? state.selectedThemes.filter((t) => t !== themeId)
        : [...state.selectedThemes, themeId];
      return { selectedThemes };
    }),

  setCustomPartyCards: (customPartyCards) => set({ customPartyCards }),

  updateConfig: (patch) =>
    set((state) => ({
      config: { ...state.config, ...patch },
    })),

  startNewMatch: async () => {
    const s = get();
    let owned: string[] = [];
    try {
      const saved: unknown = JSON.parse(await readPreference('owned_products') ?? '[]');
      if (Array.isArray(saved)) owned = saved.filter((id): id is string => typeof id === 'string');
    } catch { /* Free themes remain available. */ }
    const matchConfig: MatchConfig = {
      ...s.config,
      mode: s.mode,
      deckSize: s.mode === 'quick' ? 20 : s.config.deckSize,
      selectedThemes: s.selectedThemes.filter((id) =>
        !PACKS.some((p) => p.id === id) || ownsPack(owned, id)),
    };

    let participants: Participant[];
    if (s.mode === 'solo') {
      participants = s.soloPlayers.map((p, i) => ({
        id: p.id,
        name: p.name.trim() || `Jogador ${i + 1}`,
        members: [],
        avatar: p.avatar,
        turnIndex: 0,
        stats: { score: 0, hits: 0, correctClues: 0, skipsOrNoHit: 0, fouls: 0 },
      }));
    } else if (s.teamSetupMode === 'random') {
      const names = s.randomPlayerNamesText
        .split(/[\n,]/)
        .map((n) => n.trim())
        .filter(Boolean);
      const avatars = Array.from({ length: s.randomTeamCount }, (_, i) =>
        s.teams[i]?.avatar ?? generateAvatarConfig(),
      );
      participants = assignRandomTeams(names, s.randomTeamCount, avatars);
    } else {
      participants = s.teams.map((t, i) => ({
        id: t.id,
        name: t.name.trim() || `Time ${i + 1}`,
        members: t.membersText
          .split(',')
          .map((m) => m.trim())
          .filter(Boolean),
        avatar: t.avatar,
        turnIndex: 0,
        stats: { score: 0, hits: 0, correctClues: 0, skipsOrNoHit: 0, fouls: 0 },
      }));
    }

    const neededPerTheme = Math.max(
      1,
      Math.ceil(matchConfig.deckSize / Math.max(1, matchConfig.selectedThemes.length)),
    );
    const packIds = matchConfig.selectedThemes.filter((id) => PACKS.some((p) => p.id === id));
    const seasonalIds = matchConfig.selectedThemes.filter((id) => SEASONAL.some((t) => t.id === id));
    const regularThemes = matchConfig.selectedThemes.filter((id) => !packIds.includes(id) && !seasonalIds.includes(id));
    const cardsByTheme = await drawUnusedCardsByThemes(regularThemes, neededPerTheme);
    for (const id of packIds) cardsByTheme[id] = packCards(id);
    for (const id of seasonalIds) cardsByTheme[id] = seasonalCards(id);
    const deck = buildBalancedDeck(
      cardsByTheme,
      matchConfig.deckSize,
      s.customPartyCards,
    );

    const officialIds = deck.filter((c) => !c.isCustom).map((c) => c.id);
    await markCardsUsed(officialIds);

    const gameState = createGameState({
      config: matchConfig,
      participants,
      deck,
    });

    await saveActiveSnapshot(gameState);
    set({ gameState, hasSavedMatch: true });
  },

  dispatchGame: (event) => {
    const current = get().gameState;
    if (!current) return;
    const next = transitionGame(current, event);
    set({ gameState: next });

    if (next.phase === 'GAME_OVER') {
      const ranked = getRanking(next.participants);
      void saveMatchHistory({
        id: `match-${Date.now()}`,
        mode: next.config.mode,
        finishedAt: Date.now(),
        config: next.config,
        ranking: ranked.map((r) => ({
          id: r.participant.id,
          name: r.participant.name,
          members: r.participant.members,
          score: r.participant.stats.score,
          hits: r.participant.stats.hits,
          correctClues: r.participant.stats.correctClues,
          skipsOrNoHit: r.participant.stats.skipsOrNoHit,
          fouls: r.participant.stats.fouls,
          avatar: r.participant.avatar,
        })),
      });
      void clearActiveSnapshot();
      set({ hasSavedMatch: false });
    } else {
      void saveActiveSnapshot(next);
    }
  },

  checkSavedMatch: async () => {
    const snap = await loadActiveSnapshot();
    const exists = snap !== null && snap.phase !== 'GAME_OVER';
    set({ hasSavedMatch: exists });
    return exists;
  },

  resumeSavedMatch: async () => {
    const snap = await loadActiveSnapshot();
    if (!snap || snap.phase === 'GAME_OVER') {
      set({ hasSavedMatch: false });
      return false;
    }
    set({ gameState: snap, mode: snap.config.mode });
    return true;
  },

  abandonMatch: async () => {
    await clearActiveSnapshot();
    set({ gameState: null, hasSavedMatch: false });
  },

  rematchFromHistory: (record) => {
    if (record.mode === 'solo') {
      set({
        mode: 'solo',
        soloPlayers: record.ranking.map((r, i) => ({
          id: r.id || `solo-${i + 1}`,
          name: r.name,
          avatar: (r.avatar as AvatarConfig) || generateAvatarConfig(),
        })),
        selectedThemes: record.config.selectedThemes,
        config: {
          turnSeconds: record.config.turnSeconds,
          deckSize: record.config.deckSize,
          maxSkipsPerTurn: record.config.maxSkipsPerTurn,
          foulPenalty: record.config.foulPenalty,
          maxFoulsPerTurn: record.config.maxFoulsPerTurn,
        },
      });
    } else {
      set({
        mode: record.mode,
        teamSetupMode: 'manual',
        teams: record.ranking.map((r, i) => ({
          id: r.id || `team-${i + 1}`,
          name: r.name,
          membersText: r.members.join(', '),
          avatar: (r.avatar as AvatarConfig) || generateAvatarConfig(),
        })),
        selectedThemes: record.config.selectedThemes,
        config: {
          turnSeconds: record.config.turnSeconds,
          deckSize: record.config.deckSize,
          maxSkipsPerTurn: record.config.maxSkipsPerTurn,
          foulPenalty: record.config.foulPenalty,
          maxFoulsPerTurn: record.config.maxFoulsPerTurn,
        },
      });
    }
  },
}));

