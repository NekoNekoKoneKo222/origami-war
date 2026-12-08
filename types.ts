export type GameMode =
  | 'cpu'
  | 'quick'
  | 'friend'
  | 'training'
  | 'infinite_creation'
  | 'team'
  | 'sandbox'
  | 'boss_raid';

export type SkillSlot =
  | 'normal'
  | 'heavy'
  | 'aerial'
  | 'dash'
  | 'neutralSpecial'
  | 'sideSpecial'
  | 'upSpecial'
  | 'downSpecial';

export type SkillAbilityType =
  | 'melee'
  | 'projectile'
  | 'teleport'
  | 'time_bomb'
  | 'counter'
  | 'absorb'
  | 'reflect'
  | 'summon'
  | 'clone'
  | 'transform'
  | 'gravity'
  | 'trap'
  | 'terrain'
  | 'weapon_switch'
  | 'float'
  | 'self_damage'
  | 'conditional_buff'
  | 'combo_burst';

export type SkillConditionType =
  | 'none'
  | 'aerial_hits'
  | 'damage_gte'
  | 'after_guard'
  | 'airborne'
  | 'low_stock'
  | 'combo_gte';

export interface SkillCondition {
  type: SkillConditionType;
  threshold?: number;
  labelJp: string;
}

export interface MotionPose { angle:number; scaleX:number; scaleY:number; offsetX:number; offsetY:number; }
export interface PixelArt { palette:string[]; rows:string[]; }
export interface SkillDef {
  motion?: MotionPose[];
  id: string;
  name: string;
  description: string;
  slot: SkillSlot;
  abilityType: SkillAbilityType;
  damage: number;
  knockback: number;
  knockbackAngle: number; // degrees: 0 = forward, -45 = up-forward, -90 = straight up
  range: number;
  startupFrames: number;
  activeFrames: number;
  recoveryFrames: number;
  cooldownSec: number;
  invincibilityFrames: number;
  condition: SkillCondition;
  effectColor: string;
  projectileSpeed?: number;
  multiHit?: number;
  selfDamage?: number;
  drawbackJp?: string;
  isCustom?: boolean;
  balanceReport?: BalanceReport;
}

export interface BalanceReport {
  score: number; // 0-100, 100 = ideal fairness
  grade: 'S' | 'A' | 'B' | 'C' | 'JOKE';
  approved: boolean;
  adjusted: boolean;
  reasons: string[];
  drawbacksAdded: string[];
  blockedViolations: string[];
}

export interface FighterStats {
  moveSpeed: number;     // px/s (260 - 440)
  weight: number;        // 0.70 (light) - 1.45 (heavy)
  jumpForce: number;     // px/s (520 - 680)
  attackRange: number;   // multiplier (0.8 - 1.35)
  knockbackPower: number;// multiplier (0.8 - 1.3)
}

export interface FighterMoveset {
  normal: SkillDef;
  heavy: SkillDef;
  aerial: SkillDef;
  dash: SkillDef;
  neutralSpecial: SkillDef;
  sideSpecial: SkillDef;
  upSpecial: SkillDef;
  downSpecial: SkillDef;
}

export interface FighterDef {
  art?: PixelArt;
  id: string;
  name: string;
  jpTitle: string;
  description: string;
  spriteKey: string;
  tintColor?: number;
  accentColor: string;
  spriteScale: number;
  passiveJp: string;
  weaknessJp: string;
  stats: FighterStats;
  moveset: FighterMoveset;
  isCustom?: boolean;
  isBoss?: boolean;
  promptSource?: string;
  balanceReport?: BalanceReport;
}

export interface PlatformDef {
  x: number;
  y: number;
  width: number;
  height: number;
  passThrough: boolean;
  moving?: {
    axis: 'x' | 'y';
    range: number;
    speed: number;
  };
  breakable?: boolean;
  conveyorSpeed?: number;
  bouncy?: boolean;
}

export type StageGimmickType =
  | 'trampoline'
  | 'gravity_zone'
  | 'wind'
  | 'water'
  | 'warp_gate'
  | 'conveyor'
  | 'breakable';

export interface StageGimmick {
  id: string;
  type: StageGimmickType;
  x: number;
  y: number;
  width: number;
  height: number;
  power: number;
  targetX?: number;
  targetY?: number;
  labelJp: string;
}

export interface StageDef {
  id: string;
  name: string;
  description: string;
  bgTint: number;
  gridColor: number;
  platforms: PlatformDef[];
  gimmicks: StageGimmick[];
  spawnPoints: Array<{ x: number; y: number }>;
  blastZones: { left: number; right: number; top: number; bottom: number };
  isCustom?: boolean;
  fairnessReport?: BalanceReport;
}

export interface FighterSlotConfig {
  slotIndex: number;
  fighterId: string;
  isCpu: boolean;
  cpuLevel: number; // 1-3
  team: number;     // 0 = FFA, 1 = Red, 2 = Blue
  label: string;
}

export interface MatchConfig {
  mode: GameMode;
  stocks: number;
  timeLimitSec: number;
  stageId: string;
  hazardsEnabled: boolean;
  roomCode?: string;
  slots: FighterSlotConfig[];
}

export interface GameSettings {
  bgmVolume: number;
  sfxVolume: number;
  quality: 'high' | 'low';
  showHitboxes: boolean;
  tutorialCompleted: boolean;
  aiEndpoint: string;
}

export interface SavedData {
  schemaVersion: number;
  customFighters: FighterDef[];
  customSkills: SkillDef[];
  customStages: StageDef[];
  settings: GameSettings;
  matchesPlayed: number;
  wins: number;
}

export interface FighterHudSnapshot {
  slotIndex: number;
  name: string;
  label: string;
  accentColor: string;
  damage: number;
  stocks: number;
  maxStocks: number;
  team: number;
  isPlayer: boolean;
  isBoss: boolean;
  eliminated: boolean;
  cooldowns: {
    neutral: number;
    side: number;
    up: number;
    down: number;
  };
  condReady: string | null;
  icTokens: number;
}

export interface MatchResult {
  mode: GameMode;
  winnerLabel: string;
  winnerFighterName: string;
  playerWon: boolean;
  koCount: number;
  durationSec: number;
  standings: Array<{
    label: string;
    fighterName: string;
    stocksLeft: number;
    kos: number;
    damageDealt: number;
  }>;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    mode: GameMode;
    score: number;
    lives: number;
    damage: number;
    timeRemaining: number;
    player: { x: number; y: number; vx: number; vy: number; action: string } | null;
    fightersCount: number;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startQuickBattle(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
        delete(key: string): Promise<void>;
        clear(): Promise<void>;
        keys(): Promise<string[]>;
        onAutoSave?(
          callback: (reason: string) => Record<string, unknown> | unknown | void,
          options?: { intervalMs?: number; key?: string }
        ): () => void;
      };
      gamepad?: {
        setControls(controls: Record<string, unknown> | null): void;
      };
      multiplayer?: unknown;
    };
  }
}
