import { GameSettings, MapId, ModeId, SaveData, SkinTier, WeaponId, WeaponMastery } from './types';
import { WEAPON_LIST } from './data/weapons';
import { MAP_LIST } from './data/maps';
import { MODE_LIST } from './data/modes';

const STORAGE_KEY = 'mythic_arms_save_v1';

export const DEFAULT_SETTINGS: GameSettings = {
  fps30Mode: false,
  quality: 'medium',
  bgmVolume: 0.4,
  sfxVolume: 0.7,
  muted: false,
  touchMode: 'auto',
  touchScale: 1.0,
  touchOffsetY: 0,
  difficulty: 'normal',
  showPerfMonitor: false,
};

function createDefaultMastery(): Record<WeaponId, WeaponMastery> {
  const rec = {} as Record<WeaponId, WeaponMastery>;
  for (const w of WEAPON_LIST) {
    rec[w] = { xp: 0, level: 1, selectedSkin: 'default' };
  }
  return rec;
}

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  shards: 120, // Enough to try unlocking a second weapon quickly or earn more in matches
  unlockedWeapons: ['dragon'],
  selectedWeapon: 'dragon',
  selectedMode: 'crystal_hunt',
  selectedMap: 'ancient_arena',
  mastery: createDefaultMastery(),
  settings: { ...DEFAULT_SETTINGS },
  records: {
    matches: 0,
    wins: 0,
    totalKOs: 0,
  },
};

const memFallback = new Map<string, string>();
const VALID_WEAPONS = new Set<WeaponId>(WEAPON_LIST);
const VALID_MAPS = new Set<MapId>(MAP_LIST);
const VALID_MODES = new Set<ModeId>(MODE_LIST);

export function xpForLevel(level: number): number {
  return Math.floor(80 + (level - 1) * 35);
}

export function addMasteryXp(entry: WeaponMastery, gain: number): WeaponMastery {
  let xp = entry.xp + Math.max(0, Math.floor(gain));
  let level = entry.level;
  while (level < 100 && xp >= xpForLevel(level)) {
    xp -= xpForLevel(level);
    level += 1;
  }
  if (level >= 100) {
    level = 100;
    xp = 0;
  }
  return { ...entry, xp, level };
}

function sanitizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') return structuredClone(DEFAULT_SAVE);
  const obj = raw as Partial<SaveData>;

  const unlockedSet = new Set<WeaponId>(['dragon']);
  if (Array.isArray(obj.unlockedWeapons)) {
    for (const w of obj.unlockedWeapons) {
      if (VALID_WEAPONS.has(w)) unlockedSet.add(w);
    }
  }
  const unlockedWeapons = Array.from(unlockedSet);

  const selectedWeapon: WeaponId =
    obj.selectedWeapon && VALID_WEAPONS.has(obj.selectedWeapon) ? obj.selectedWeapon : 'dragon';
  const selectedMode: ModeId =
    obj.selectedMode && VALID_MODES.has(obj.selectedMode) ? obj.selectedMode : 'crystal_hunt';
  const selectedMap: MapId =
    obj.selectedMap && VALID_MAPS.has(obj.selectedMap) ? obj.selectedMap : 'ancient_arena';

  const mastery = createDefaultMastery();
  if (obj.mastery && typeof obj.mastery === 'object') {
    for (const w of WEAPON_LIST) {
      const m = (obj.mastery as Record<string, Partial<WeaponMastery>>)[w];
      if (m && typeof m === 'object') {
        const lvl = Number.isFinite(m.level) ? Math.max(1, Math.min(100, Math.floor(m.level!))) : 1;
        const xp = Number.isFinite(m.xp) ? Math.max(0, Math.floor(m.xp!)) : 0;
        const skin: SkinTier = ['default', 'silver', 'gold', 'awakened'].includes(String(m.selectedSkin))
          ? (m.selectedSkin as SkinTier)
          : 'default';
        mastery[w] = { level: lvl, xp, selectedSkin: skin };
      }
    }
  }

  const rs = (obj.settings && typeof obj.settings === 'object' ? obj.settings : {}) as Partial<GameSettings>;
  const settings: GameSettings = {
    fps30Mode: Boolean(rs.fps30Mode),
    quality: ['low', 'medium', 'high'].includes(String(rs.quality))
      ? (rs.quality as GameSettings['quality'])
      : 'medium',
    bgmVolume: Number.isFinite(rs.bgmVolume) ? Math.max(0, Math.min(1, Number(rs.bgmVolume))) : DEFAULT_SETTINGS.bgmVolume,
    sfxVolume: Number.isFinite(rs.sfxVolume) ? Math.max(0, Math.min(1, Number(rs.sfxVolume))) : DEFAULT_SETTINGS.sfxVolume,
    muted: Boolean(rs.muted),
    touchMode: ['auto', 'on', 'off'].includes(String(rs.touchMode)) ? (rs.touchMode as GameSettings['touchMode']) : 'auto',
    touchScale: Number.isFinite(rs.touchScale) ? Math.max(0.75, Math.min(1.35, Number(rs.touchScale))) : 1.0,
    touchOffsetY: Number.isFinite(rs.touchOffsetY) ? Math.max(0, Math.min(48, Number(rs.touchOffsetY))) : 0,
    difficulty: ['easy', 'normal', 'hard'].includes(String(rs.difficulty)) ? (rs.difficulty as GameSettings['difficulty']) : 'normal',
    showPerfMonitor: Boolean(rs.showPerfMonitor),
  };

  const rr = (obj.records && typeof obj.records === 'object' ? obj.records : {}) as Partial<SaveData['records']>;

  return {
    schemaVersion: 1,
    shards: Number.isFinite(obj.shards) ? Math.max(0, Math.floor(Number(obj.shards))) : DEFAULT_SAVE.shards,
    unlockedWeapons,
    selectedWeapon,
    selectedMode,
    selectedMap,
    mastery,
    settings,
    records: {
      matches: Number.isFinite(rr.matches) ? Math.max(0, Math.floor(Number(rr.matches))) : 0,
      wins: Number.isFinite(rr.wins) ? Math.max(0, Math.floor(Number(rr.wins))) : 0,
      totalKOs: Number.isFinite(rr.totalKOs) ? Math.max(0, Math.floor(Number(rr.totalKOs))) : 0,
      unmovingUnlocked: Boolean(rr.unmovingUnlocked),
    },
  };
}

export async function loadSaveData(): Promise<SaveData> {
  try {
    const pf = window.pillowfort?.storage;
    if (pf) {
      const raw = await Promise.race([
        pf.get<SaveData>(STORAGE_KEY, undefined),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 500)),
      ]);
      if (raw) return sanitizeSave(raw);
    } else {
      const text = tryLocalGet(STORAGE_KEY) ?? memFallback.get(STORAGE_KEY);
      if (text) return sanitizeSave(JSON.parse(text));
    }
  } catch {
    // ignore
  }
  return structuredClone(DEFAULT_SAVE);
}

export async function persistSaveData(data: SaveData): Promise<void> {
  const clean = sanitizeSave(data);
  try {
    const pf = window.pillowfort?.storage;
    if (pf) {
      await pf.set(STORAGE_KEY, clean);
      return;
    }
  } catch {
    // fallback
  }
  const str = JSON.stringify(clean);
  memFallback.set(STORAGE_KEY, str);
  tryLocalSet(STORAGE_KEY, str);
}

export function registerAutoSave(getSave: () => SaveData): () => void {
  const pf = window.pillowfort?.storage;
  if (pf?.onAutoSave) {
    return pf.onAutoSave(() => ({ [STORAGE_KEY]: sanitizeSave(getSave()) }), { intervalMs: 15000 });
  }
  return () => {};
}

function tryLocalGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function tryLocalSet(key: string, val: string): void {
  try {
    window.localStorage.setItem(key, val);
  } catch {
    // ignore SecurityError in sandboxed iframe
  }
}
