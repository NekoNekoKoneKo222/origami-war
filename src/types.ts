export type WeaponId =
  | 'dragon'
  | 'phoenix'
  | 'ninetails'
  | 'kraken'
  | 'cerberus'
  | 'medusa'
  | 'thunderbird'
  | 'leviathan'
  // v1.1 NIGHT PARADE (12 weapons)
  | 'yamata'
  | 'yatagarasu'
  | 'tengu'
  | 'nue'
  | 'oni'
  | 'yukionna'
  | 'kamaitachi'
  | 'kappa'
  | 'baku'
  | 'tsuchigumo'
  | 'byakko'
  | 'genbu'
  // v1.2 BEYOND THE LEGENDS (10 weapons)
  | 'fenrir'
  | 'raiju'
  | 'mimic'
  | 'hydra'
  | 'suzaku'
  | 'nekomata'
  | 'behemoth'
  | 'tanuki'
  | 'zashiki'
  | 'jormungandr'
  // URBAN LEGENDS / ANOMALY & PROPHECY ARMS (7 weapons)
  | 'clock_1999'
  | 'white_eyes'
  | 'observer_zero'
  | 'no_exit'
  | 'dead_frequency'
  | 'red_room'
  | 'moai';

export type MapId =
  | 'ancient_arena'
  | 'volcanic_ruins'
  | 'lost_temple'
  | 'frozen_kingdom'
  | 'abyss_island';

export type ModeId =
  | 'crystal_hunt'
  | 'last_legend'
  | 'soul_break'
  | 'legend_ball'
  | 'knockout'
  | 'duel'
  | 'mythic_chaos'
  | 'training';

export const SIM_HZ = 30;
export const SIM_DT = 1 / SIM_HZ;

export type Difficulty = 'easy' | 'normal' | 'hard';
export type QualityPreset = 'low' | 'medium' | 'high';
export type ConcreteQuality = 'low' | 'medium' | 'high';
export type AimShape = 'line' | 'cone' | 'self_circle' | 'circle' | 'parabola' | 'parabola_point' | 'dash' | 'curve' | 'ring_surround';
export type SkinTier = 'default' | 'silver' | 'gold' | 'awakened';
export type WeaponCategory = 'melee' | 'ranged' | 'thrower' | 'tank' | 'support' | 'assassin' | 'controller';

export interface WeaponDef {
  id: WeaponId;
  code: string;
  nameJa: string;
  beastJa: string;
  roleJa: string;
  version: 'v1.0' | 'v1.1' | 'v1.2' | 'URBAN';
  categories: WeaponCategory[];
  color: string;
  accentHex: number;
  glowHex: number;
  modelFile?: string;
  unlockCost: number; // 0 for DRAGON
  unlockConditionJa?: string; // Optional achievement unlock condition (e.g. MOAI)
  maxHp: number;
  moveSpeed: number;
  maxAmmo: number;
  reloadTime: number; // seconds per slot
  normalDamage: number;
  normalHits: number;
  normalDamageLabel: string;
  normalRangeTiles: number;
  normalRange: number;
  normalWidth: number; // half-angle radians for cone, or meters for line
  normalAimShape: AimShape;
  normalProjSpeed: number;
  normalCooldown: number;
  superNameJa: string;
  superDescJa: string;
  superAimShape: AimShape;
  superRange: number;
  superRadius: number;
  superDamage: number;
  superBreaksWalls: boolean;
  specialNameJa: string;
  specialDescJa: string;
  specialCooldown: number;
  passiveNameJa: string;
  passiveDescJa: string;
  releaseDescJa: string;
  prosJa: string;
  consJa: string;
}

export type TileKind = 'wall' | 'destructible' | 'bush' | 'water' | 'damage' | 'speed';

export interface MapTile {
  id: string;
  kind: TileKind;
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  hp?: number;
  maxHp?: number;
  destroyed?: boolean;
  isTempWall?: boolean;
  tempLife?: number;
  tempWallKind?: 'rock' | 'black' | 'yellow' | 'moai';
  tempOwnerId?: string;
}

export interface MapDef {
  id: MapId;
  code: string;
  nameJa: string;
  subtitleJa: string;
  gimmickJa: string;
  floorTexture: string;
  halfWidth: number;
  halfDepth: number;
  skyColor: number;
  fogColor: number;
  ambientColor: number;
  sunColor: number;
  wallColor: number;
  bushColor: number;
  waterColor: number;
  tiles: Omit<MapTile, 'id' | 'destroyed'>[];
}

export interface ModeDef {
  id: ModeId;
  code: string;
  nameJa: string;
  subtitleJa: string;
  rulesJa: string;
  maxTimeSec: number;
  teamCount: number; // 2 for team modes, 0 for solo FFA
  playersPerTeam: number; // or total players when teamCount === 0
  respawnSec: number; // 0 = no respawn
  resonanceMult: number;
  superMult: number;
}

export interface FighterInput {
  moveX: number;
  moveZ: number;
  aimX: number; // world direction unit X
  aimZ: number; // world direction unit Z
  aimDist: number; // desired target distance (for circle/parabola)
  aimingNormal: boolean;
  aimingSuper: boolean;
  fireNormal: boolean;
  fireSuper: boolean;
  fireSpecial: boolean;
  triggerRelease: boolean;
}

export interface PendingMeleeHit {
  delay: number;
  angle: number;
  range: number;
  halfAngle: number;
  damage: number;
  superGain: number;
  knockback: number;
  vfxKind: VfxBurst['kind'];
  vfxColor: number;
}

export interface PendingDelayedShot {
  delay: number;
  kind: 'observer_shot' | 'no_exit_beam' | 'dead_freq_wave' | 'red_room_shot' | 'cannot_close_followup';
  dirX: number;
  dirZ: number;
  range: number;
  width: number;
  damage: number;
  superGain: number;
  color: number;
  fromRelease: boolean;
  angle?: number;
  halfAngle?: number;
  bothWays?: boolean;
  batchId?: number;
  targetId?: string;
}

export interface FighterState {
  id: string;
  name: string;
  isPlayer: boolean;
  isDummy?: 'static' | 'moving';
  dummyBaseX?: number;
  dummyBaseZ?: number;
  team: number; // 0 = blue (player team), 1 = red, or unique index in solo
  weaponId: WeaponId;
  skin: SkinTier;
  x: number;
  y: number;
  z: number;
  prevX: number;
  prevY: number;
  prevZ: number;
  prevFacing: number;
  vx: number;
  vz: number;
  facing: number; // radians, atan2(dx, dz)
  radius: number;
  hp: number;
  maxHp: number;
  shield: number;
  maxShield: number;
  ammo: number;
  maxAmmo: number;
  reloadTimer: number;
  attackCooldown: number;
  specialCooldown: number;
  superGauge: number; // 0..100
  resonanceGauge: number; // 0..100
  releaseTimer: number; // > 0 means 神獣解放 active (15s)
  noCombatTimer: number; // seconds since last attack or damage taken (for HP regen)
  alive: boolean;
  respawnTimer: number;
  invulnTimer: number;
  // Status effects & passives
  slowTimer: number;
  fearTimer: number; // 恐怖: short flee drift + action hesitation
  fearFromX: number;
  fearFromZ: number;
  specialSealTimer: number; // DEAD FREQUENCY: seals special skill for 0.5s
  noRegenTimer: number; // RED ROOM: blocks natural HP regen for 4s
  petrifyGauge: number; // 0..100
  petrifyTimer: number; // >0 = frozen in stone
  petrifyImmunity: number; // prevents stunlock
  speedBoostTimer: number;
  poisonTimer: number;
  poisonDps: number;
  poisonOwnerId: string | null;
  burnTimer: number;
  burnDps: number;
  burnOwnerId: string | null;
  damageReduceTimer: number;
  disguiseTimer: number; // MIMIC / TANUKI / OBSERVER ZERO stealth/translucency
  copiedWeaponId?: WeaponId | null; // TANUKI reference-only copied normal weapon (no deep clone, no recursion)
  copyTimer?: number;
  formState: number; // NUE form 0=ranged lightning, 1=melee tiger
  comboCounter: number; // YATAGARASU / SUZAKU / YAMATA stacks
  heatStacks: number; // Dragon passive 0..5
  chargeMeters: number; // Thunderbird passive 0..100
  rebirthUsed: boolean; // Phoenix passive once per match
  hydraRegenUsed: boolean; // Hydra passive once per life
  // URBAN LEGENDS passives & marks
  prophecyMonth: number; // 1999: 1..7
  prophecyHits: number; // 1999: 0..1 (every 2 hits -> month +1)
  fastProphecyReady: boolean; // 1999 special halves next normal delay
  prophecyMarkTimer: number; // target marked by 1999
  prophecyMarkOwnerId: string | null;
  watcherTimer: number; // WHITE EYES: 0..2.0s observing near enemy without attacking
  watcherReady: boolean; // WHITE EYES: next normal = 3200 dmg + short blink + 0.5s fear
  releasePulseTimer: number; // WHITE EYES (3s phantom) / NO EXIT (4s maze entity) / OBSERVER ZERO (2.5s shadow)
  recognitionMarks: number; // target marked by OBSERVER ZERO (0..3, or 0..5 in release)
  recognitionOwnerId: string | null;
  recognitionTimer: number;
  noExitHits: number; // NO EXIT: 0..4 hits for wall-pass
  wallPassReady: boolean; // NO EXIT: next move through wall <=3 tiles
  wallPassSpeedTimer: number; // NO EXIT: 1.5s +25% speed after wall pass
  mazeMarkTimer: number; // target marked by NO EXIT
  mazeMarkOwnerId: string | null;
  // URBAN WAVE-2 passives & marks (DEAD FREQUENCY, RED ROOM, MOAI)
  dangerSignalHits: number; // DEAD FREQUENCY: 0..6 (or 0..3 in release)
  dangerSignalReady: boolean; // DEAD FREQUENCY: next normal enhanced (2940 / 120deg / 2s slow)
  lastDangerBatchId: number; // ensures multi-hit normal counts at most once
  curseStage: number; // target cursed by RED ROOM (0..4)
  curseOwnerId: string | null;
  curseTimer: number; // 12s decay without update
  lastCurseBatchId: number; // ensures 1 normal multi-hit adds at most +1 curse
  cannotCloseReady: boolean; // RED ROOM special: next normal hit triggers 0.8s 900 dmg + curse
  stillTimer: number; // MOAI passive: 0..5s stationary -> 10%/s DR (max 50%), 5s = full statue (4200 + KB immune)
  totalStillSec: number; // Match cumulative stationary seconds (for 「動かざる者」 unlock)
  moaiStatueTimer: number; // MOAI special: 3s disguise as statue (hidden name/HP, no auto-aim, 60% DR, immobile)
  inBush: boolean;
  revealedTimer: number; // revealed briefly when attacking from bush
  // Animation cues
  animState: 'idle' | 'run' | 'attack' | 'super' | 'hit' | 'ko';
  animTimer: number;
  hitFlash: number;
  // Multi-hit melee & delayed shot queues
  pendingMeleeHits: PendingMeleeHit[];
  pendingShots: PendingDelayedShot[];
  // Dash / movement override
  dashTimer: number;
  dashVx: number;
  dashVz: number;
  dashDamage: number;
  dashHitIds: string[];
  dashIgnoresWater: boolean;
  dashBreaksWalls: boolean;
  // Mode-specific
  crystals: number;
  powerShards: number;
  carryingBall: boolean;
  kills: number;
  deaths: number;
  damageDealt: number;
  // Smooth knockback & anti-oneshot burst window
  kbVx: number;
  kbVz: number;
  burstWindowTimer: number;
  burstDmgAccum: number;
  // Hit feedback & KO cause telemetry
  damageFlashTimer: number;
  lastHitFromX: number;
  lastHitFromZ: number;
  lastHitDirTimer: number;
  lastHitAttackerName: string;
  lastHitSourceJa: string;
  lastHitDmg: number;
  koBannerTimer: number;
  // Live aim preview (for local player)
  aimingKind: 'none' | 'normal' | 'super';
  aimDirX: number;
  aimDirZ: number;
  aimDist: number;
}

export interface ProjectileState {
  id: string;
  ownerId: string;
  team: number;
  weaponId: WeaponId;
  kind: 'normal' | 'super' | 'special' | 'boomerang' | 'lob' | 'beam' | 'curve';
  x: number;
  y: number;
  z: number;
  prevX: number;
  prevY: number;
  prevZ: number;
  vx: number;
  vz: number;
  startX: number;
  startZ: number;
  targetX: number;
  targetZ: number;
  curveDx?: number;
  curveDz?: number;
  curvePerpX?: number;
  curvePerpZ?: number;
  curveAmp?: number;
  radius: number;
  damage: number;
  returnDamage?: number;
  life: number;
  maxLife: number;
  pierce: boolean;
  breaksWalls: boolean;
  returning?: boolean;
  hitIds: string[];
  returnHitIds?: string[];
  color: number;
  scale: number;
  petrifyAdd?: number;
  slowAdd?: number;
  fearAdd?: number;
  poisonDps?: number;
  poisonDur?: number;
  burnDps?: number;
  burnDur?: number;
  chainCount?: number;
  curveSide?: number; // +1 or -1 for curved shots
  healAllies?: number;
  lobRadius?: number;
  lobZoneKind?: GroundZoneState['kind'];
  pullStrength?: number;
  knockback?: number;
  superCharge: number;
  resonanceCharge: number;
  fromRelease?: boolean;
  prophecyMark?: boolean;
  recognitionMark?: boolean;
  mazeMark?: boolean;
  isMeteor?: boolean;
  isFake?: boolean; // DEAD FREQUENCY harmless decoy projectile
  curseAdd?: boolean; // RED ROOM curse projectile
  attackBatchId?: number;
  triggersCannotClose?: boolean;
}

export interface GroundZoneState {
  id: string;
  ownerId: string;
  team: number;
  kind:
    | 'stone_field'
    | 'deep_trap'
    | 'water_road'
    | 'thunder_storm'
    | 'lava_warning'
    | 'lava_erupt'
    | 'flame_rain'
    | 'blizzard'
    | 'dream_mist'
    | 'web_snare'
    | 'venom_pool'
    | 'fortune_shrine'
    | 'serpent_ring'
    | 'prophecy_warn'
    | 'terror_warn'
    | 'meteor_warn'
    | 'red_room_zone'
    | 'mini_red_room';
  x: number;
  z: number;
  radius: number;
  life: number;
  maxLife: number;
  tickTimer: number;
  damage: number;
  heal?: number;
  color: number;
  breaksWalls?: boolean;
  fearDur?: number;
  isSuperHit?: boolean;
  curseTickCount?: number;
}

export interface CloneState {
  id: string;
  ownerId: string;
  team: number;
  kind:
    | 'mirage'
    | 'spider'
    | 'hydra_head'
    | 'tanuki_decoy'
    | 'white_phantom'
    | 'maze_door'
    | 'maze_entity'
    | 'broadcast_tower'
    | 'false_speaker';
  x: number;
  z: number;
  prevX: number;
  prevZ: number;
  facing: number;
  hp: number;
  maxHp: number;
  life: number;
  fireTimer: number;
  color: number;
  splitCount: number; // Hydra split cap to prevent infinite splitting
  radius?: number;
  tracksEnemy?: boolean;
}

export interface PickupItem {
  id: string;
  kind: 'crystal' | 'power_shard';
  x: number;
  z: number;
  bobPhase: number;
}

export interface TeamCoreState {
  team: number;
  x: number;
  z: number;
  hp: number;
  maxHp: number;
  radius: number;
  hitFlash: number;
}

export interface LegendBallState {
  x: number;
  y: number;
  z: number;
  prevX: number;
  prevZ: number;
  vx: number;
  vz: number;
  carrierId: string | null;
  lastTouchTeam: number;
  superKicked: boolean;
}

export interface DamagePopup {
  id: number;
  x: number;
  y: number;
  z: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  big?: boolean;
}

export interface VfxBurst {
  id: number;
  x: number;
  y: number;
  z: number;
  color: number;
  radius: number;
  kind: 'ring' | 'slash' | 'explosion' | 'heal' | 'release' | 'wall_break' | 'lightning';
  angle?: number;
  life: number;
  maxLife: number;
}

export interface KillFeedItem {
  id: number;
  text: string;
  color: string;
  life: number;
}

export interface MatchConfig {
  modeId: ModeId;
  mapId: MapId;
  playerWeapon: WeaponId;
  difficulty: Difficulty;
  playerCount: number;
  cpuFill: boolean;
  roomId?: string;
  isPrivate?: boolean;
}

export interface MatchResult {
  victory: boolean;
  draw: boolean;
  reasonJa: string;
  modeId: ModeId;
  mapId: MapId;
  playerWeapon: WeaponId;
  kills: number;
  deaths: number;
  damageDealt: number;
  totalStillSec?: number;
  unlockedMoaiAchievement?: boolean;
  playerRank: number;
  shardEligible: boolean;
  shardsEarned: number;
  masteryXpEarned: number;
  newMasteryLevel: number;
  ranking: { name: string; team: number; weaponId: WeaponId; kills: number; damage: number; isPlayer: boolean }[];
}

export interface GameSettings {
  fps30Mode: boolean;
  quality: QualityPreset;
  bgmVolume: number;
  sfxVolume: number;
  muted: boolean;
  touchMode: 'auto' | 'on' | 'off';
  touchScale: number; // 0.8 .. 1.3
  touchOffsetY: number; // 0 .. 40
  difficulty: Difficulty;
  showPerfMonitor: boolean;
}

export interface PerfSnapshot {
  fps: number;
  avgFps: number;
  frameMs: number;
  simMs: number;
  aiMs: number;
  renderMs: number;
  drawCalls: number;
  triangles: number;
  projectiles: number;
  particles: number;
  summons: number;
  geometries: number;
  textures: number;
  memoryMb: number | null; // null -> display "N/A"
  quality: ConcreteQuality;
  qualityPreset: QualityPreset;
  simHz: number;
}

export interface StressTestReport {
  scenarioJa: string;
  durationSec: number;
  rematchesTested: number;
  avgFps: number;
  minFps: number;
  p95FrameMs: number;
  maxDrawCalls: number;
  geometriesStart: number;
  geometriesEnd: number;
  texturesStart: number;
  texturesEnd: number;
  memoryStartMb: number | null;
  memoryEndMb: number | null;
  peakProjectiles: number;
  peakSummons: number;
  passed: boolean;
}

export interface WeaponMastery {
  xp: number;
  level: number; // 1..100
  selectedSkin: SkinTier;
}

export interface SaveData {
  schemaVersion: number;
  shards: number; // 神獣の欠片
  unlockedWeapons: WeaponId[];
  selectedWeapon: WeaponId;
  selectedMode: ModeId;
  selectedMap: MapId;
  mastery: Record<WeaponId, WeaponMastery>;
  settings: GameSettings;
  records: {
    matches: number;
    wins: number;
    totalKOs: number;
    unmovingUnlocked?: boolean;
  };
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  modeId: ModeId;
  mapId: MapId;
  timeRemaining: number;
  score: number;
  lives: number;
  player: {
    x: number;
    z: number;
    hp: number;
    maxHp: number;
    shield: number;
    ammo: number;
    superGauge: number;
    resonanceGauge: number;
    releaseActive: boolean;
    weaponId: WeaponId;
    kills: number;
  } | null;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startQuickMatch(): void;
  setPlayerWeapon(id: WeaponId): void;
  chargeGauges(): void;
  getPerf?(): PerfSnapshot;
  runStressTest?(): Promise<StressTestReport>;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T>;
        set(key: string, value: unknown): Promise<void>;
        delete(key: string): Promise<void>;
        onAutoSave?(cb: () => Record<string, unknown>, opts?: { intervalMs?: number }): () => void;
      };
      gamepad?: {
        setControls?(config: unknown): void;
      };
    };
  }
}
