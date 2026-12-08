import { GameSettings, OrigamiBlueprint } from './types';

const memoryStore = new Map<string, string>();

const KEYS = {
  BLUEPRINTS: 'origami_war_blueprints_v1',
  SELECTED_ID: 'origami_war_selected_v1',
  SETTINGS: 'origami_war_settings_v1',
};

export const DEFAULT_SETTINGS: GameSettings = {
  playerName: 'オリガミ職人',
  bgmVolume: 0.42,
  sfxVolume: 0.65,
  muted: false,
  quality: 'auto',
};

function safeLocalGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memoryStore.get(key) ?? null;
  }
}

function safeLocalSet(key: string, value: string): void {
  memoryStore.set(key, value);
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Sandboxed iframe fallback uses memoryStore
  }
}

export async function storageGet<T>(key: string, fallback: T): Promise<T> {
  try {
    const pf = window.pillowfort?.storage;
    if (pf) {
      const val = await Promise.race([
        pf.get<T>(key, fallback),
        new Promise<T>((resolve) => setTimeout(() => resolve(fallback), 600)),
      ]);
      if (val !== null && val !== undefined) return val;
    }
  } catch {
    // fall through
  }
  const raw = safeLocalGet(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function storageSet<T>(key: string, value: T): Promise<void> {
  safeLocalSet(key, JSON.stringify(value));
  try {
    const pf = window.pillowfort?.storage;
    if (pf) {
      await Promise.race([pf.set(key, value), new Promise<void>(resolve => setTimeout(resolve, 600))]);
    }
  } catch {
    // ignore storage quota/sandbox errors
  }
}

export async function loadCustomBlueprints(): Promise<OrigamiBlueprint[]> {
  const data = await storageGet<OrigamiBlueprint[]>(KEYS.BLUEPRINTS, []);
  return Array.isArray(data) ? data : [];
}

export async function saveCustomBlueprints(blueprints: OrigamiBlueprint[]): Promise<void> {
  const customOnly = blueprints.filter((b) => !b.isStarter);
  await storageSet(KEYS.BLUEPRINTS, customOnly);
}

export async function loadSelectedBlueprintId(): Promise<string | null> {
  return storageGet<string | null>(KEYS.SELECTED_ID, null);
}

export async function saveSelectedBlueprintId(id: string): Promise<void> {
  await storageSet(KEYS.SELECTED_ID, id);
}

export async function loadSettings(): Promise<GameSettings> {
  const raw = await storageGet<Partial<GameSettings>>(KEYS.SETTINGS, {});
  return {
    ...DEFAULT_SETTINGS,
    ...raw,
    bgmVolume: Number.isFinite(raw.bgmVolume) ? Number(raw.bgmVolume) : DEFAULT_SETTINGS.bgmVolume,
    sfxVolume: Number.isFinite(raw.sfxVolume) ? Number(raw.sfxVolume) : DEFAULT_SETTINGS.sfxVolume,
    muted: Boolean(raw.muted),
  };
}

export async function saveSettings(settings: GameSettings): Promise<void> {
  await storageSet(KEYS.SETTINGS, settings);
}

export function registerAutoSave(getSnapshot: () => {
  blueprints: OrigamiBlueprint[];
  selectedId: string;
  settings: GameSettings;
}): () => void {
  const pf = window.pillowfort?.storage;
  if (!pf?.onAutoSave) return () => {};
  return pf.onAutoSave(
    () => {
      const snap = getSnapshot();
      return {
        [KEYS.BLUEPRINTS]: snap.blueprints.filter((b) => !b.isStarter),
        [KEYS.SELECTED_ID]: snap.selectedId,
        [KEYS.SETTINGS]: snap.settings,
      };
    },
    { intervalMs: 12000 }
  );
}

export function setTouchGamepadCombat(enabled: boolean): void {
  if (!enabled) {
    window.pillowfort?.gamepad?.setControls(null);
    return;
  }
  window.pillowfort?.gamepad?.setControls({
    dpad: 'wasd',
    a: { label: '攻撃', key: 'J' },
    b: { label: '回避', key: 'Space' },
    x: { label: '特殊', key: 'Q' },
    y: { label: '変形', key: 'R' },
  });
}

export function encodeBlueprintCode(bp: OrigamiBlueprint): string {
  const clean: OrigamiBlueprint = {
    ...bp,
    isStarter: false,
  };
  const json = JSON.stringify(clean);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return 'ORI1:' + btoa(bin);
}

export function decodeBlueprintCode(code: string, importerName: string): OrigamiBlueprint | null {
  const trimmed = code.trim();
  if (!trimmed.startsWith('ORI1:')) return null;
  try {
    const bin = atob(trimmed.slice(5));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as OrigamiBlueprint;
    if (!parsed || !Array.isArray(parsed.sheets) || parsed.sheets.length === 0) return null;
    const origAuthor = parsed.originalAuthor || parsed.author || '不明な職人';
    const history = Array.isArray(parsed.history) ? [...parsed.history] : [];
    history.push(`${importerName} がインポート`);
    return {
      ...parsed,
      id: `bp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      author: importerName,
      originalAuthor: origAuthor,
      history: history.slice(-10),
      isStarter: false,
      updatedAt: Date.now(),
    };
  } catch {
    return null;
  }
}
