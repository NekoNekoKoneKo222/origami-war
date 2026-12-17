import {SOULVERSE_ROSTER,SOULVERSE_MAPS} from './data/soulverseRoster';
import { sanitizeMasteryProfile } from './data/mastery';
import { sanitizeSoulLoadouts } from './data/soulCustomize';
import { MAP_DEFINITIONS } from './data/mapCityCrossing';
import { CharacterId, CraftedCardDef, GameSettings, MapId, SaveData, SavedDuelistDeck, WeaponId } from './types';
import { CHARACTER_LIST, WEAPON_TO_CHARACTER } from './data/characters';
import { createDefaultDuelistDeck, sanitizeDuelistDeck, validateAndNormalizeCard } from './data/cardAndDeckSystem';
import { createDefaultChalkNotebook, sanitizeChalkNotebook } from './sim/chalkShapes';
import { createDefaultLittleLightProgress, sanitizeLittleLightProgress } from './data/littleLightEvent';

const STORAGE_KEY = 'soulverse_battle_save_v1';
const VALID_CHARACTERS: Set<CharacterId> = new Set(SOULVERSE_ROSTER);

export const DEFAULT_SETTINGS: GameSettings = {
  qualityPreset: 'medium',
  fps30Mode: false,
  highQuality: false,
  difficulty: 'normal',
  bgmVolume: 0.45,
  sfxVolume: 0.65,
  muted: false,
  touchMode: 'auto',
  pcAutoAim: false,
};

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 2,
  selectedCharacter: 'aster',
  soulLoadouts: {},
  mastery:{},onlineMastery:{},onlineMasteryToken:'',
  selectedMap: 'training_grid',
  mode: 'soul_battle',
  settings: { ...DEFAULT_SETTINGS },
  records: {
    matchesPlayed: 0,
    wins: 0,
    totalKOs: 0,
    bestKOs: 0,
  },
  savedCards: [],
  duelistDecks: [createDefaultDuelistDeck()],
  activeDuelistDeckId: 'deck_default_balanced',
  chalkNotebook: createDefaultChalkNotebook(),
  littleLight: createDefaultLittleLightProgress(),
};

const memFallback = new Map<string, string>();

function sanitizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }
  const obj = raw as Partial<SaveData>;
  let selectedCharacter: CharacterId = 'aster';
  if (obj.selectedCharacter && VALID_CHARACTERS.has(obj.selectedCharacter)) {
    selectedCharacter = obj.selectedCharacter;
  } else if (Array.isArray(obj.loadout) && obj.loadout[0] && obj.loadout[0] in WEAPON_TO_CHARACTER) {
    const legacy=WEAPON_TO_CHARACTER[obj.loadout[0] as WeaponId];if(VALID_CHARACTERS.has(legacy))selectedCharacter=legacy;
  }
  const selectedMap: MapId =
    obj.selectedMap && SOULVERSE_MAPS.includes(obj.selectedMap) ? obj.selectedMap : 'training_grid';

  const rawSettings = (obj.settings && typeof obj.settings === 'object' ? obj.settings : {}) as Partial<GameSettings>;
  const inferredPreset: GameSettings['qualityPreset'] = ['low', 'medium', 'high'].includes(String(rawSettings.qualityPreset))
    ? (rawSettings.qualityPreset as GameSettings['qualityPreset'])
    : rawSettings.fps30Mode || rawSettings.highQuality === false
      ? 'low'
      : 'high';
  const settings: GameSettings = {
    qualityPreset: inferredPreset,
    fps30Mode: inferredPreset === 'low' ? true : Boolean(rawSettings.fps30Mode),
    highQuality: inferredPreset === 'high',
    difficulty: ['easy', 'normal', 'hard', 'expert'].includes(String(rawSettings.difficulty))
      ? (rawSettings.difficulty as GameSettings['difficulty'])
      : 'normal',
    bgmVolume: Number.isFinite(rawSettings.bgmVolume) ? Math.max(0, Math.min(1, Number(rawSettings.bgmVolume))) : DEFAULT_SETTINGS.bgmVolume,
    sfxVolume: Number.isFinite(rawSettings.sfxVolume) ? Math.max(0, Math.min(1, Number(rawSettings.sfxVolume))) : DEFAULT_SETTINGS.sfxVolume,
    muted: Boolean(rawSettings.muted),
    touchMode: ['auto', 'on', 'off'].includes(String(rawSettings.touchMode))
      ? (rawSettings.touchMode as GameSettings['touchMode'])
      : 'auto',
    pcAutoAim: Boolean(rawSettings.pcAutoAim),
  };
  const rawRec = (obj.records && typeof obj.records === 'object' ? obj.records : {}) as Partial<SaveData['records']>;

  const savedCards: CraftedCardDef[] = Array.isArray(obj.savedCards)
    ? obj.savedCards
        .filter((c) => c && typeof c === 'object')
        .slice(0, 20)
        .map((c) => validateAndNormalizeCard(c))
    : [];

  const duelistDecks: SavedDuelistDeck[] =
    Array.isArray(obj.duelistDecks) && obj.duelistDecks.length > 0
      ? obj.duelistDecks
          .filter((d) => d && typeof d === 'object')
          .slice(0, 5)
          .map((d) => sanitizeDuelistDeck(d))
      : [createDefaultDuelistDeck()];

  const activeDuelistDeckId =
    typeof obj.activeDuelistDeckId === 'string' && duelistDecks.some((d) => d.id === obj.activeDuelistDeckId)
      ? obj.activeDuelistDeckId
      : duelistDecks[0].id;

  const chalkNotebook = sanitizeChalkNotebook(obj.chalkNotebook);
  const littleLight = sanitizeLittleLightProgress(obj.littleLight);

  return {
    schemaVersion: 2,
    selectedCharacter,
    soulLoadouts: sanitizeSoulLoadouts(obj.soulLoadouts),
    mastery:sanitizeMasteryProfile(obj.mastery),onlineMastery:sanitizeMasteryProfile(obj.onlineMastery),onlineMasteryToken:typeof obj.onlineMasteryToken==='string'?obj.onlineMasteryToken.slice(0,12000):'',
    selectedMap,
    mode: ['soul_battle', 'team_battle', 'duel', 'sandbox'].includes(String(obj.mode)) ? (obj.mode as SaveData['mode']) : 'soul_battle',
    settings,
    records: {
      matchesPlayed: Number.isFinite(rawRec.matchesPlayed) ? Number(rawRec.matchesPlayed) : 0,
      wins: Number.isFinite(rawRec.wins) ? Number(rawRec.wins) : 0,
      totalKOs: Number.isFinite(rawRec.totalKOs) ? Number(rawRec.totalKOs) : 0,
      bestKOs: Number.isFinite(rawRec.bestKOs) ? Number(rawRec.bestKOs) : 0,
    },
    savedCards,
    duelistDecks,
    activeDuelistDeckId,
    chalkNotebook,
    littleLight,
  };
}

export async function loadSaveData(): Promise<SaveData> {
  try {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage) {
      const raw = await Promise.race([
        pfStorage.get<SaveData>(STORAGE_KEY, undefined),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      if (raw) return sanitizeSave(raw);
    } else {
      const text = tryLocalStorageGet(STORAGE_KEY) ?? memFallback.get(STORAGE_KEY);
      if (text) return sanitizeSave(JSON.parse(text));
    }
  } catch {
    // fallback to default
  }
  return structuredClone(DEFAULT_SAVE);
}

export async function persistSaveData(data: SaveData): Promise<void> {
  const clean = sanitizeSave(data);
  try {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage) {
      await pfStorage.set(STORAGE_KEY, clean);
      return;
    }
  } catch {
    // fallback below
  }
  const serialized = JSON.stringify(clean);
  memFallback.set(STORAGE_KEY, serialized);
  tryLocalStorageSet(STORAGE_KEY, serialized);
}

export function registerAutoSave(getSave: () => SaveData): () => void {
  const pfStorage = window.pillowfort?.storage;
  if (pfStorage?.onAutoSave) {
    return pfStorage.onAutoSave(() => ({ [STORAGE_KEY]: sanitizeSave(getSave()) }), {
      intervalMs: 15000,
    });
  }
  return () => {};
}

function tryLocalStorageGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function tryLocalStorageSet(key: string, val: string): void {
  try {
    window.localStorage.setItem(key, val);
  } catch {
    // ignore SecurityError in sandboxed iframe
  }
}
