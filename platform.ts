import type { GameSettings, SavedData } from './types';

const STORAGE_KEY = 'ipb_save_v1';
const memFallback = new Map<string, string>();

export const DEFAULT_SETTINGS: GameSettings = {
  bgmVolume: 0.45,
  sfxVolume: 0.75,
  quality: 'high',
  showHitboxes: false,
  tutorialCompleted: false,
  aiEndpoint: '/api/ai',
};

export function createDefaultSave(): SavedData {
  return {
    schemaVersion: 1,
    customFighters: [],
    customSkills: [],
    customStages: [],
    settings: { ...DEFAULT_SETTINGS },
    matchesPlayed: 0,
    wins: 0,
  };
}

function hydrateSave(raw: unknown): SavedData {
  const base = createDefaultSave();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Partial<SavedData>;
  const rawSettings = (obj.settings && typeof obj.settings === 'object' ? obj.settings : {}) as Partial<GameSettings>;
  return {
    schemaVersion: 1,
    customFighters: Array.isArray(obj.customFighters) ? obj.customFighters : [],
    customSkills: Array.isArray(obj.customSkills) ? obj.customSkills : [],
    customStages: Array.isArray(obj.customStages) ? obj.customStages : [],
    settings: {
      bgmVolume: Number.isFinite(rawSettings.bgmVolume) ? Number(rawSettings.bgmVolume) : DEFAULT_SETTINGS.bgmVolume,
      sfxVolume: Number.isFinite(rawSettings.sfxVolume) ? Number(rawSettings.sfxVolume) : DEFAULT_SETTINGS.sfxVolume,
      quality: rawSettings.quality === 'low' ? 'low' : 'high',
      showHitboxes: Boolean(rawSettings.showHitboxes),
      tutorialCompleted: Boolean(rawSettings.tutorialCompleted),
      aiEndpoint: '/api/ai',
    },
    matchesPlayed: Number.isFinite(obj.matchesPlayed) ? Number(obj.matchesPlayed) : 0,
    wins: Number.isFinite(obj.wins) ? Number(obj.wins) : 0,
  };
}

export async function loadSavedData(): Promise<SavedData> {
  const pfStorage = window.pillowfort?.storage;
  if (pfStorage) {
    try {
      const raw = await Promise.race([
        pfStorage.get<SavedData>(STORAGE_KEY, undefined),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      return hydrateSave(raw);
    } catch {
      return createDefaultSave();
    }
  }
  try {
    const str = window.localStorage.getItem(STORAGE_KEY);
    if (str) return hydrateSave(JSON.parse(str));
  } catch {
    const mem = memFallback.get(STORAGE_KEY);
    if (mem) {
      try {
        return hydrateSave(JSON.parse(mem));
      } catch {
        // ignore
      }
    }
  }
  return createDefaultSave();
}

export async function persistSavedData(data: SavedData): Promise<void> {
  const pfStorage = window.pillowfort?.storage;
  if (pfStorage) {
    try {
      await pfStorage.set(STORAGE_KEY, data);
      return;
    } catch {
      // fall through
    }
  }
  const serialized = JSON.stringify(data);
  memFallback.set(STORAGE_KEY, serialized);
  try {
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // sandboxed iframe without pillowfort bridge
  }
}

export const touchKeys=new Set<string>();
export function setTouchGamepadActive(active: boolean): void {
  document.getElementById('local-touch-controls')?.remove();touchKeys.clear();
  if(!window.pillowfort?.gamepad && active && matchMedia('(pointer:coarse)').matches){
    const root=document.createElement('div');root.id='local-touch-controls';root.innerHTML='<div class="touch-left"><button data-key="A">◀</button><button data-key="W">▲</button><button data-key="D">▶</button><button data-key="S">▼</button></div><div class="touch-right"><button data-key="J">攻撃</button><button data-key="K">必殺</button><button data-key="L">防御</button><button data-key="SHIFT">ダッシュ</button></div>';document.body.append(root);
    for(const b of root.querySelectorAll<HTMLButtonElement>('button')){const k=b.dataset.key!;b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);touchKeys.add(k);};const end=()=>touchKeys.delete(k);b.onpointerup=end;b.onpointercancel=end;b.onlostpointercapture=end;}
  }
  if (!active) {
    window.pillowfort?.gamepad?.setControls(null);
    return;
  }
  window.pillowfort?.gamepad?.setControls({
    dpad: 'wasd',
    a: { label: '攻撃', key: 'J' },
    b: { label: '必殺', key: 'K' },
    x: { label: '防御', key: 'L' },
    y: { label: 'ダッシュ', key: 'Shift' },
  });
}

export function registerAutoSave(getSnapshot: () => SavedData): () => void {
  const pfStorage = window.pillowfort?.storage;
  if (pfStorage?.onAutoSave) {
    return pfStorage.onAutoSave(
      () => ({ [STORAGE_KEY]: getSnapshot() }),
      { intervalMs: 12000 }
    );
  }
  return () => {};
}
