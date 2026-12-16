import { getTodayDateKey } from './data/evolution';
import type { FusionId, SaveData, SupportId } from './types';

// Keep v1.0 SAVE_KEY stable so returning players seamlessly migrate without wiping progress
const SAVE_KEY = 'anomaly_battle_save_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 3,
  totalKills: 0,
  totalWins: 0,
  totalMatches: 0,
  unlockedAnomalies: [
    'A-001', 'A-002', 'A-003', 'A-004', 'A-005',
    'A-006', 'A-007', 'A-008', 'A-009', 'A-010',
    'A-011', 'A-012', 'A-013', 'A-014', 'A-015',
    'A-016', 'A-017', 'A-018', 'A-019', 'A-020',
    'A-021',
  ],
  awakenedAnomalies: [],
  awakenedFormEnabled: {},
  questProgress: {},
  anomalyUses: {},
  anomalyKills: {},
  anomalyXp: {},
  achievements: [],
  discoveredFusions: [],
  equippedAnomaly: 'A-001',
  equippedSupport: 'NONE',
  equippedTitle: '被験体候補',
  clockSurvivals: 0,
  maxReflectChain: 0,
  diceFaceKills: {},
  bathTempHistory: [],
  rental: {
    dateKey: '',
    anomalyId: null,
    remainingSec: 0,
  },
  settings: {
    quality: 3,
    bgmVolume: 0.45,
    sfxVolume: 0.7,
    cpuFill: true,
    maxPlayers: 10,
    mouseSensitivity: 1.0,
  },
};

const memFallback = new Map<string, string>();

function readLocalFallback(): unknown {
  try {
    const raw = window.localStorage?.getItem(SAVE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    const mem = memFallback.get(SAVE_KEY);
    if (mem) return JSON.parse(mem);
  }
  return null;
}

function writeLocalFallback(data: SaveData): void {
  const str = JSON.stringify(data);
  memFallback.set(SAVE_KEY, str);
  try {
    window.localStorage?.setItem(SAVE_KEY, str);
  } catch {
    // Sandboxed iframe — in-memory fallback already saved
  }
}

export function hydrateSave(raw: unknown): SaveData {
  const base: SaveData = JSON.parse(JSON.stringify(DEFAULT_SAVE));
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Partial<SaveData>;
  const settings = r.settings && typeof r.settings === 'object' ? r.settings : ({} as Partial<SaveData['settings']>);
  const unlocked = Array.isArray(r.unlockedAnomalies)
    ? Array.from(new Set([...base.unlockedAnomalies, ...r.unlockedAnomalies.filter((x) => typeof x === 'string')]))
    : [...base.unlockedAnomalies];
  const awakened = Array.isArray(r.awakenedAnomalies)
    ? Array.from(new Set(r.awakenedAnomalies.filter((x) => typeof x === 'string')))
    : [];

  const questProgress: Record<string, number> = {};
  if (r.questProgress && typeof r.questProgress === 'object') {
    for (const [k, v] of Object.entries(r.questProgress)) {
      if (Number.isFinite(v)) questProgress[k] = Math.max(0, Number(v));
    }
  }

  const awakenedFormEnabled: Record<string, boolean> = {};
  if (r.awakenedFormEnabled && typeof r.awakenedFormEnabled === 'object') {
    for (const [k, v] of Object.entries(r.awakenedFormEnabled)) {
      awakenedFormEnabled[k] = Boolean(v);
    }
  }

  const anomalyXp: Record<string, number> = {};
  if (r.anomalyXp && typeof r.anomalyXp === 'object') {
    for (const [k, v] of Object.entries(r.anomalyXp)) {
      if (Number.isFinite(v)) anomalyXp[k] = Math.max(0, Number(v));
    }
  }

  const diceFaceKills: Record<string, number> = {};
  if (r.diceFaceKills && typeof r.diceFaceKills === 'object') {
    for (const [k, v] of Object.entries(r.diceFaceKills)) {
      if (Number.isFinite(v)) diceFaceKills[k] = Math.max(0, Number(v));
    }
  }

  const bathTempHistory = Array.isArray(r.bathTempHistory)
    ? Array.from(new Set(r.bathTempHistory.filter((n) => Number.isFinite(n) && n >= 1 && n <= 100).map((n) => Math.round(n))))
    : [];

  const discoveredFusions = Array.isArray(r.discoveredFusions)
    ? (Array.from(new Set(r.discoveredFusions.filter((x) => typeof x === 'string'))) as FusionId[])
    : [];

  const rentalRaw = r.rental && typeof r.rental === 'object' ? r.rental : base.rental;
  const today = getTodayDateKey();
  const rental =
    rentalRaw.dateKey === today
      ? {
          dateKey: today,
          anomalyId: typeof rentalRaw.anomalyId === 'string' ? rentalRaw.anomalyId : null,
          remainingSec: Number.isFinite(rentalRaw.remainingSec) ? Math.max(0, Number(rentalRaw.remainingSec)) : 0,
        }
      : { dateKey: '', anomalyId: null, remainingSec: 0 };

  const validSupports: SupportId[] = [
    'NONE', 'SUP_PARACHUTE', 'SUP_SAFETY', 'SUP_BATTERY', 'SUP_DETECTOR', 'SUP_BOOTS', 'SUP_LENS',
  ];
  const equippedSupport: SupportId =
    typeof r.equippedSupport === 'string' && validSupports.includes(r.equippedSupport as SupportId)
      ? (r.equippedSupport as SupportId)
      : 'NONE';

  return {
    schemaVersion: 3,
    totalKills: Number.isFinite(r.totalKills) ? Math.max(0, r.totalKills!) : 0,
    totalWins: Number.isFinite(r.totalWins) ? Math.max(0, r.totalWins!) : 0,
    totalMatches: Number.isFinite(r.totalMatches) ? Math.max(0, r.totalMatches!) : 0,
    unlockedAnomalies: unlocked,
    awakenedAnomalies: awakened,
    awakenedFormEnabled,
    questProgress,
    anomalyUses: r.anomalyUses && typeof r.anomalyUses === 'object' ? { ...r.anomalyUses } : {},
    anomalyKills: r.anomalyKills && typeof r.anomalyKills === 'object' ? { ...r.anomalyKills } : {},
    anomalyXp,
    achievements: Array.isArray(r.achievements) ? [...r.achievements] : [],
    discoveredFusions,
    equippedAnomaly: typeof r.equippedAnomaly === 'string' && unlocked.includes(r.equippedAnomaly) ? r.equippedAnomaly : 'A-001',
    equippedSupport,
    equippedTitle: typeof r.equippedTitle === 'string' ? r.equippedTitle : base.equippedTitle,
    clockSurvivals: Number.isFinite(r.clockSurvivals) ? Math.max(0, r.clockSurvivals!) : 0,
    maxReflectChain: Number.isFinite(r.maxReflectChain) ? Math.max(0, r.maxReflectChain!) : 0,
    diceFaceKills,
    bathTempHistory,
    rental,
    settings: {
      quality: Number.isFinite(settings.quality) ? Math.min(5, Math.max(1, Math.round(settings.quality!))) : base.settings.quality,
      bgmVolume: Number.isFinite(settings.bgmVolume) ? Math.min(1, Math.max(0, settings.bgmVolume!)) : base.settings.bgmVolume,
      sfxVolume: Number.isFinite(settings.sfxVolume) ? Math.min(1, Math.max(0, settings.sfxVolume!)) : base.settings.sfxVolume,
      cpuFill: typeof settings.cpuFill === 'boolean' ? settings.cpuFill : base.settings.cpuFill,
      maxPlayers: Number.isFinite(settings.maxPlayers) ? Math.min(16, Math.max(2, Math.round(settings.maxPlayers!))) : base.settings.maxPlayers,
      mouseSensitivity: Number.isFinite(settings.mouseSensitivity) ? Math.min(2.5, Math.max(0.3, settings.mouseSensitivity!)) : base.settings.mouseSensitivity,
    },
  };
}

export async function loadSaveData(): Promise<SaveData> {
  try {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage) {
      const loaded = await Promise.race([
        pfStorage.get<SaveData>(SAVE_KEY, null as unknown as SaveData),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      if (loaded) return hydrateSave(loaded);
    }
  } catch {
    // Fallback below
  }
  return hydrateSave(readLocalFallback());
}

export function persistSaveData(data: SaveData): void {
  writeLocalFallback(data);
  try {
    window.pillowfort?.storage?.set(SAVE_KEY, data).catch(() => {});
  } catch {
    // ignore
  }
}

export function registerAutoSave(getSnapshot: () => SaveData): () => void {
  try {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage?.onAutoSave) {
      return pfStorage.onAutoSave(
        () => ({ [SAVE_KEY]: getSnapshot() }),
        { intervalMs: 12000 }
      );
    }
  } catch {
    // ignore
  }
  return () => {};
}

export function isTouchDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const coarse = Boolean(
    window.matchMedia &&
      (window.matchMedia('(pointer: coarse)').matches || window.matchMedia('(any-pointer: coarse)').matches)
  );
  const ipadDesktopMode =
    typeof navigator !== 'undefined' &&
    navigator.platform === 'MacIntel' &&
    navigator.maxTouchPoints > 1;
  return coarse || ipadDesktopMode || ('ontouchstart' in window && navigator.maxTouchPoints > 0);
}
