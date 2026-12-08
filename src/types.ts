export type GameMode =
  | 'CLASSIC'
  | 'RULE_MASTER'
  | 'CHAOS'
  | 'SURVIVAL'
  | 'COOP'
  | 'AI_CHALLENGE';

export type FloorColor =
  | 'red'
  | 'blue'
  | 'yellow'
  | 'green'
  | 'purple'
  | 'white'
  | 'black'
  | 'neutral';

export type ScreenState =
  | 'title'
  | 'lobby'
  | 'rule_editor'
  | 'playing'
  | 'gameover';

export type RuleConditionType =
  | 'forbidden_color'
  | 'max_consecutive_jumps'
  | 'no_air_direction_change'
  | 'no_overtake'
  | 'max_idle_seconds'
  | 'no_dash_on_color'
  | 'forbidden_coin_parity'
  | 'no_pass_above_player'
  | 'forbidden_color_transition'
  | 'no_dash_after_jump'
  | 'no_crouch_on_color'
  | 'no_wall_kick'
  | 'no_trampoline'
  | 'no_warp'
  | 'no_ladder'
  | 'no_dash_in_air'
  | 'no_ice_dash'
  | 'no_consecutive_same_color';

export interface StructuredRule {
  id: number; // 1..3
  authorName: string;
  originalText: string; // Secret during match!
  type: RuleConditionType;
  params: {
    color?: FloorColor;
    fromColor?: FloorColor;
    toColor?: FloorColor;
    count?: number;
    seconds?: number;
    parity?: 'even' | 'odd';
  };
}

export interface RuleValidationResult {
  valid: boolean;
  rule?: Omit<StructuredRule, 'id' | 'authorName'>;
  reason?: string;
  normalizedSummary?: string;
}

export interface PlayerInputState {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  jump: boolean;
  jumpJustPressed: boolean;
  dash: boolean;
  dashJustPressed: boolean;
  crouch: boolean;
}

export interface PlayerSimState {
  id: string;
  name: string;
  isBot: boolean;
  isSpectator: boolean;
  colorHex: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  facing: 1 | -1;
  onGround: boolean;
  onWall: -1 | 0 | 1;
  onLadder: boolean;
  onIce: boolean;
  crouching: boolean;
  dashing: boolean;
  dashTimer: number;
  dashCooldown: number;
  coyoteTimer: number;
  jumpBufferTimer: number;
  wallKickLockTimer: number;
  graceTimer: number; // Invulnerable to rule violations right after respawn
  respawnFlashTimer: number;
  checkpointId: number;
  checkpointX: number;
  checkpointY: number;
  coins: number;
  collectedCoinIds: number[];
  violations: number;
  eliminated: boolean;
  finished: boolean;
  finishTime: number | null;
  // Rule tracking fields
  currentFloorColor: FloorColor;
  lastNonNeutralColor: FloorColor;
  consecutiveJumps: number;
  airInitialDir: -1 | 0 | 1;
  idleTime: number;
  timeSinceJump: number;
  warpCooldown: number;
  // Bot AI state
  botRoute: number;
  botJumpTimer: number;
  botPauseTimer: number;
}

export interface ViolationEvent {
  id: number;
  playerId: string;
  playerName: string;
  ruleNumbers: number[]; // Only numbers! Never reveal rule text!
  x: number;
  y: number;
  timestamp: number;
}

export interface StagePlatform {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  color: FloorColor;
  kind:
    | 'static'
    | 'moving'
    | 'disappearing'
    | 'rotating'
    | 'conveyor'
    | 'falling'
    | 'ice'
    | 'one_way_wall'
    | 'door';
  // Optional motion / gimmick properties
  moveAxis?: 'x' | 'y';
  moveRange?: number;
  moveSpeed?: number;
  phase?: number;
  conveyorSpeed?: number;
  oneWayDir?: 1 | -1; // 1 = pass left-to-right only, -1 = right-to-left
  doorId?: string;
  // Runtime dynamic state
  currX: number;
  currY: number;
  prevX: number;
  prevY: number;
  angle: number;
  active: boolean;
  fallState?: 'idle' | 'shaking' | 'fallen';
  fallTimer?: number;
}

export interface StageTrampoline {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  power: number;
  bounceAnim: number;
}

export interface StageSpike {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface StageLaser {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  period: number;
  onDuration: number;
  phase: number;
  active: boolean;
  warning: boolean;
}

export interface StageLadder {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface StageCoin {
  id: number;
  x: number;
  y: number;
  r: number;
}

export interface StageWarp {
  id: string;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  colorHex: number;
}

export interface StageSwitch {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  doorId: string;
  pressed: boolean;
}

export interface StageCrate {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  spawnX: number;
  spawnY: number;
}

export interface StageCheckpoint {
  id: number;
  x: number;
  y: number;
  label: string;
}

export interface StageSaw {
  id: string;
  x: number;
  y: number;
  r: number;
  moveAxis?: 'x' | 'y';
  moveRange?: number;
  moveSpeed?: number;
  phase?: number;
  currX: number;
  currY: number;
  angle: number;
  isPartyPart?: boolean;
}

export type PartyPartType =
  | 'saw'
  | 'trampoline'
  | 'conveyor'
  | 'ice_bridge'
  | 'disappearing'
  | 'crate'
  | 'laser'
  | 'warp';

export interface PartyPartSlot {
  id: string;
  label: string;
  x: number;
  y: number;
  route: 'upper' | 'mid' | 'lower';
}

export interface PartyPartPlacement {
  slotId: string;
  partType: PartyPartType;
  placedBy?: string;
}

export type StageId = 'sky_athletic' | 'gear_castle' | 'panic_circuit';

export interface StageGoal {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface WorldSnapshot {
  tick: number;
  timeRemaining: number;
  matchDuration: number;
  mode: GameMode;
  phase: 'lobby' | 'rule_editor' | 'playing' | 'gameover';
  stageId: StageId;
  roomCode: string;
  isOnline: boolean;
  isPublic: boolean;
  cpuEnabled: boolean;
  hostId: string;
  ruleMakerId: string;
  roundNumber: number;
  scores: Record<string, number>;
  roundWinnerId: string | null;
  seriesFinished: boolean;
  draftRemaining: number;
  ruleCount: number;
  ruleProgressCount: number;
  readyPlayerIds: string[];
  partyPlacements: PartyPartPlacement[];
  players: PlayerSimState[];
  platforms: Array<{
    id: string;
    currX: number;
    currY: number;
    angle: number;
    active: boolean;
    fallState?: 'idle' | 'shaking' | 'fallen';
  }>;
  saws: Array<{
    id: string;
    currX: number;
    currY: number;
    angle: number;
  }>;
  lasers: Array<{ id: string; active: boolean; warning: boolean }>;
  switches: Array<{ id: string; pressed: boolean }>;
  crates: Array<{ id: string; x: number; y: number }>;
  trampolines: Array<{ id: string; bounceAnim: number }>;
  recentViolations: ViolationEvent[];
  ruleViolationCounts: Record<number, number>;
  // Only populated for rule author OR when phase === 'gameover'
  revealedRules: StructuredRule[] | null;
}

export interface DeductionNote {
  ruleId: number;
  text: string;
  confidence: 'guess' | 'likely' | 'sure';
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    mode: GameMode;
    stageId: StageId;
    roomCode: string;
    isOnline: boolean;
    timeRemaining: number;
    violations: number;
    player: { x: number; y: number; coins: number; finished: boolean } | null;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startQuickMatch?(mode?: GameMode): void;
  enterLobby?(): void;
  openNotebook?(): void;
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
          callback: (reason: string) => unknown,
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
