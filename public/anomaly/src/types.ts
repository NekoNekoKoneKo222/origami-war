export type RiskLevel = 'STABLE' | 'IRREGULAR' | 'UNSTABLE' | 'CRITICAL' | 'UNKNOWN';
export type GameMode = 'LOBBY' | 'FREE_BATTLE' | 'TRAINING' | 'BOSS_RIFT';
export type MapId = 'CONTAINMENT_FACILITY' | 'VOID_ISLANDS' | 'REVERSE_CITY';
export type ArenaMapId = MapId | 'LOBBY' | 'VOID_RIFT';
export type ScreenState = 'title' | 'playing' | 'gameover';

export type DisasterId =
  | 'GRAVITY_COLLAPSE'
  | 'CONTAINMENT_BREACH'
  | 'ABILITY_ERROR'
  | 'WORLD_CORRUPTION'
  | 'UNKNOWN_CONTACT'
  | 'ANOMALY_ECLIPSE'
  | 'ABSOLUTE_ZERO'
  | 'ABILITY_INFECTION';

export type MiniEventId =
  | 'ANOMALY_DROP'
  | 'CRYSTAL_RACE'
  | 'EMERGENCY_BOSS'
  | 'ANOMALY_SPACE'
  | 'RESEARCH_TARGET';

export type FusionId =
  | 'FUSION_DICE_WATER'
  | 'FUSION_MIRROR_MIRROR'
  | 'FUSION_KNIFE_GRAVITY'
  | 'FUSION_FRIDGE_WATER'
  | 'FUSION_EDIT_CLAY'
  | 'FUSION_UMBRELLA_WIND'
  | 'FUSION_DOOR_RADIO';

export type SupportId =
  | 'NONE'
  | 'SUP_PARACHUTE'
  | 'SUP_SAFETY'
  | 'SUP_BATTERY'
  | 'SUP_DETECTOR'
  | 'SUP_BOOTS'
  | 'SUP_LENS';

export type ResistanceCategory = 'slow' | 'freeze' | 'invert' | 'warp' | 'seal';

export type QuestKind =
  | 'cumulative_ko'
  | 'survival_ko'
  | 'ability_uses'
  | 'ringout_ko'
  | 'multi_ko_window'
  | 'interaction'
  | 'hidden_node'
  | 'reflect_hits'
  | 'clock_survive'
  | 'x_slash_ko'
  | 'star_triple_hit'
  | 'low_hp_survival_ko'
  | 'star_interact_ko'
  | 'void_warden_ko'
  | 'void_warden_deathless'
  // Destiny Dice (A-021) quests
  | 'dice_consec_six'
  | 'dice_one_revenge'
  | 'dice_max_slow_ko'
  | 'dice_all_faces_ko'
  | 'dice_deathless_bet'
  // 1D100 Bath (A-X07) quests
  | 'bath_boil_100'
  | 'bath_cold_slow'
  | 'bath_heal_others'
  | 'bath_explode_5ko'
  | 'bath_all_temps';

export interface AwakeningQuestDef {
  id: string;
  label: string;
  category: '累計' | '無敗' | '瞬間' | '相互作用' | '探索';
  kind: QuestKind;
  target: number;
}

export interface AwakeningDef {
  anomalyId: string;
  awakenedName: string;
  awakenedAbilityName: string;
  awakenedAbilityDesc: string;
  appearanceDesc: string;
  auraColor: number;
  auraHex: string;
  cooldown: number;
  quests: AwakeningQuestDef[];
}

export interface AnomalyDef {
  id: string;
  code: string;
  name: string;
  risk: RiskLevel;
  isHidden: boolean;
  appearance: string;
  description: string;
  normalAttackName: string;
  abilityName: string;
  abilityDesc: string;
  demerit: string;
  unlockDesc: string;
  damage: number;
  knockback: number;
  cooldown: number;
  attackCooldown: number;
  range: number;
  color: number;
  accentHex: string;
}

export interface DisasterDef {
  id: DisasterId;
  code: string;
  name: string;
  description: string;
  duration: number;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  rewardTitle: string;
}

export interface GameSettings {
  quality: number; // 1..5
  bgmVolume: number; // 0..1
  sfxVolume: number; // 0..1
  cpuFill: boolean;
  maxPlayers: number; // 2..16
  mouseSensitivity: number;
}

export interface RentalState {
  dateKey: string; // YYYY-MM-DD
  anomalyId: string | null;
  remainingSec: number; // 300s battlefield time
}

export interface SaveData {
  schemaVersion: number;
  totalKills: number;
  totalWins: number; // preserved for v1.0 migration compatibility
  totalMatches: number;
  unlockedAnomalies: string[];
  awakenedAnomalies: string[];
  awakenedFormEnabled: Record<string, boolean>;
  questProgress: Record<string, number>;
  anomalyUses: Record<string, number>;
  anomalyKills: Record<string, number>;
  anomalyXp: Record<string, number>;
  achievements: string[];
  discoveredFusions: FusionId[];
  equippedAnomaly: string;
  equippedSupport: SupportId;
  equippedTitle: string;
  clockSurvivals: number;
  maxReflectChain: number;
  // Detailed quest trackers
  diceFaceKills: Record<string, number>; // '1'..'6' -> count (max 10 each)
  bathTempHistory: number[]; // unique temps 1..100 experienced
  rental: RentalState;
  settings: GameSettings;
}

export interface PlatformBox {
  id: string;
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  d: number;
  erasable?: boolean;
  erasedTimer: number;
  isTemporary?: boolean;
  tempLife?: number;
  isHiddenGoal?: boolean;
  corruptedTimer: number;
  mesh?: any;
}

export interface RoomConfig {
  roomCode: string;
  mode: GameMode;
  mapId: MapId;
  maxPlayers: number;
  cpuFill: boolean;
}

export interface FighterSnapshot {
  id: string;
  name: string;
  isPlayer: boolean;
  isClone: boolean;
  isBoss: boolean;
  anomalyId: string;
  isAwakened: boolean;
  hp: number;
  maxHp: number;
  damageTaken: number;
  kills: number;
  deaths: number;
  streakKills: number;
  bountyRank: string | null;
  alive: boolean;
  x: number;
  y: number;
  z: number;
}

export interface DiceHudStatus {
  form: '1D6' | '1D100';
  lastRoll: number | null;
  lastRollLabel: string;
  buffs: Array<{ label: string; remaining: number; positive: boolean }>;
  qCd: number;
  eCd: number;
}

export interface BathChoiceState {
  active: boolean;
  tempA: number;
  tempB: number;
  remaining: number;
}

export interface GameHandle {
  state: {
    version: string;
    screen: ScreenState;
    inLobby: boolean;
    score: number;
    lives: number;
    mode: GameMode;
    mapId: ArenaMapId;
    selectedMapId: MapId;
    activeDisaster: DisasterId | null;
    activeMiniEvent: MiniEventId | null;
    fighterCount: number;
    player: {
      x: number;
      y: number;
      z: number;
      hp: number;
      maxHp: number;
      anomalyId: string;
      isAwakened: boolean;
      equippedSupport: SupportId;
      abilityCooldown: number;
      qCooldown: number;
      starShotTimer: number;
      kills: number;
      deaths: number;
      streakKills: number;
      bountyRank: string | null;
      airDashUsed: boolean;
      ledgeGrabbing: boolean;
      lastDiceRoll: number | null;
      activeBathTemp: number | null;
      alive: boolean;
    };
    boss: {
      active: boolean;
      name: string;
      hp: number;
      maxHp: number;
      phase: number;
    } | null;
    unlockedCount: number;
    awakenedCount: number;
    discoveredFusionCount: number;
    quality: number;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  enterLobby(): void;
  enterVoidRift(): void;
  movePlayerTo(x: number, z: number): void;
  startMatch(mode?: GameMode, mapId?: MapId): void;
  setAnomaly(id: string): void;
  setSupport(id: SupportId): void;
  toggleAwakenedForm(id: string, enabled?: boolean): boolean;
  completeAwakeningForTest(id: string): void;
  unlockAnomalyForTest(id: string): void;
  triggerQSkill(): void;
  triggerAbility(): void;
  triggerAttack(): void;
  triggerDisaster(id: DisasterId): void;
  triggerMiniEvent(id: MiniEventId): void;
  chooseBathTemp(index: 0 | 1): void;
  spawnWaterPuddleAhead(): void;
  openModal(tab: string | null): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
        delete(key: string): Promise<void>;
        onAutoSave?: (
          callback: (reason: string) => Record<string, unknown> | unknown | void,
          options?: { intervalMs?: number; key?: string }
        ) => () => void;
      };
      gamepad?: {
        setControls(controls: unknown | null): void;
      };
    };
  }
}
