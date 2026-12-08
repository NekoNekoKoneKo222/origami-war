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

export const touchKeys = new Set<string>();
const touchPresses = new Set<string>();
export function consumeTouchPress(key:string):boolean { return touchPresses.delete(key); }
let disposeTouch: (()=>void)|undefined;
export function setTouchGamepadActive(active: boolean): void {
  disposeTouch?.(); disposeTouch=undefined;
  document.getElementById('local-touch-controls')?.remove();
  touchKeys.clear(); touchPresses.clear();
  // The Pillowfort bridge can exist on standalone Render without a functioning overlay.
  // On every touch-capable device use our local controls, not the remote bridge.
  try { window.pillowfort?.gamepad?.setControls(null); } catch {}
  if (!active || !(navigator.maxTouchPoints > 0 || matchMedia('(any-pointer:coarse)').matches)) return;
  const root=document.createElement('div');
  root.id='local-touch-controls';
  root.innerHTML='<div class="touch-stick" role="group" aria-label="移動スティック"><span class="touch-knob"></span></div><div class="touch-right"><button type="button" data-key="SPACE">ジャンプ</button><button type="button" data-key="J">攻撃</button><button type="button" data-key="K">必殺</button><button type="button" data-key="L">防御</button><button type="button" data-key="SHIFT">ダッシュ</button></div>';
  document.body.append(root);
  const stick=root.querySelector<HTMLElement>('.touch-stick')!;
  const knob=root.querySelector<HTMLElement>('.touch-knob')!;
  const held=new Map<number,Set<string>>();
  const buttons=new Map<number,HTMLButtonElement>();
  let stickId:number|null=null;
  const sync=()=>{
    const next=new Set<string>();for(const keys of held.values())for(const key of keys)next.add(key);
    for(const key of next)if(!touchKeys.has(key)&&['SPACE','J','K','L'].includes(key))touchPresses.add(key);
    touchKeys.clear();for(const key of next)touchKeys.add(key);
  };
  const finish=(id:number)=>{
    held.delete(id);
    const btn=buttons.get(id);buttons.delete(id);
    if(btn&&!Array.from(buttons.values()).includes(btn))btn.classList.remove('is-held');
    if(stickId===id){stickId=null;knob.style.transform='translate(-50%,-50%)';}
    sync();
  };
  const clear=()=>{held.clear();buttons.clear();stickId=null;touchKeys.clear();touchPresses.clear();knob.style.transform='translate(-50%,-50%)';root.querySelectorAll('.is-held').forEach(b=>b.classList.remove('is-held'));};
  const move=(e:PointerEvent)=>{
    const rect=stick.getBoundingClientRect(), radius=rect.width*.31;
    let x=(e.clientX-rect.left-rect.width/2)/radius,y=(e.clientY-rect.top-rect.height/2)/radius;
    const mag=Math.hypot(x,y);if(mag>1){x/=mag;y/=mag;}
    knob.style.transform='translate(calc(-50% + '+(x*radius)+'px),calc(-50% + '+(y*radius)+'px))';
    const keys=new Set<string>();if(x<-.28)keys.add('A');if(x>.28)keys.add('D');if(y<-.28)keys.add('W');if(y>.28)keys.add('S');
    held.set(e.pointerId,keys);sync();
  };
  stick.onpointerdown=e=>{if(stickId!==null)return;e.preventDefault();(document.activeElement as HTMLElement|null)?.blur?.();stickId=e.pointerId;stick.setPointerCapture(e.pointerId);move(e);};
  stick.onpointermove=e=>{if(stickId===e.pointerId){e.preventDefault();move(e);}};
  for(const b of root.querySelectorAll<HTMLButtonElement>('button')){
    b.onpointerdown=e=>{e.preventDefault();(document.activeElement as HTMLElement|null)?.blur?.();b.setPointerCapture(e.pointerId);held.set(e.pointerId,new Set([b.dataset.key!]));buttons.set(e.pointerId,b);b.classList.add('is-held');sync();};
  }
  const release=(e:PointerEvent)=>finish(e.pointerId);
  root.addEventListener('pointerup',release);root.addEventListener('pointercancel',release);root.addEventListener('lostpointercapture',release);
  window.addEventListener('blur',clear);window.addEventListener('pagehide',clear);
  const visibility=()=>{if(document.hidden)clear();};document.addEventListener('visibilitychange',visibility);
  disposeTouch=()=>{window.removeEventListener('blur',clear);window.removeEventListener('pagehide',clear);document.removeEventListener('visibilitychange',visibility);clear();root.remove();};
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
