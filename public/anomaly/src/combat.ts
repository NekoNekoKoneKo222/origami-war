import * as THREE from 'three';
import { ANOMALIES, ANOMALY_MAP, DISASTERS } from './data/anomalies';
import { AWAKENING_MAP } from './data/awakenings';
import { getBountyTier, MINI_EVENTS } from './data/evolution';
import { buildBathtubMesh, buildDestinyDiceMesh, buildWaterPuddleMesh, getBathColorForTemp } from './diceModels';
import type { AudioEngine } from './audio';
import { LOBBY_CENTER_POS, LOBBY_HALL_RADIUS } from './lobby';
import type { BuiltMap } from './maps';
import type { VfxSystem } from './vfx';
import type {
  BathChoiceState,
  DiceHudStatus,
  DisasterId,
  FighterSnapshot,
  FusionId,
  GameMode,
  MiniEventId,
  PlatformBox,
  ResistanceCategory,
  SupportId,
} from './types';
import { buildRoaringKnifeMesh, VoidWardenBoss } from './voidWarden';

interface HistorySample {
  t: number;
  x: number;
  y: number;
  z: number;
  hp: number;
}

interface ResistanceTrack {
  stacks: number;
  resetTimer: number;
}

export interface Fighter {
  id: string;
  name: string;
  isPlayer: boolean;
  isClone: boolean;
  isBoss: boolean;
  ownerId?: string;
  cloneLife: number;
  anomalyId: string;
  originalAnomalyId: string;
  copiedAnomalyId: string | null;
  isAwakened: boolean;
  equippedSupport: SupportId;
  supportParachuteCd: number;
  supportSafetyCd: number;

  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  yaw: number;
  grounded: boolean;

  hp: number;
  maxHp: number;
  damageTaken: number;
  kills: number;
  deaths: number;
  streakKills: number;
  bountyStreak: number;
  lowHpKills: number;
  alive: boolean;
  respawnTimer: number;
  lastHitBy: string | null;
  lastHitTime: number;
  lastHitAnomaly: string | null;
  lastHitByButton: boolean;
  lastHitTag: 'normal' | 'x_slash' | 'star_interact' | 'bath_explode';
  recentVictimKills: Map<string, number>;

  attackCd: number;
  abilityCd: number;
  qCd: number;
  dashCd: number;
  dashTimer: number;
  airDashUsed: boolean;
  ledgeGrabTimer: number;
  ledgeGrabPos: THREE.Vector3 | null;
  consecutiveLedgeGrabs: number;
  ledgeCooldown: number;
  knockbackTimer: number;
  ukemiWindow: number;
  attackAnim: number;
  walkPhase: number;
  invulnTimer: number;

  // A-X06 Awakened Star Shot 2-stage state
  starShotTimer: number;

  // Destiny Dice (A-021) state & buffs
  diceSpinAnim: number;
  lastDiceRoll: number | null;
  lastDiceRollLabel: string;
  lastDiceRollTime: number;
  lastDiceWasAwakened: boolean;
  diceConsecSix: number;
  diceOneHurtTime: number;
  diceBetQUses: number;
  diceBetKills: number;
  slowStrength: number; // 0..0.85
  slowTimer: number;
  slowSourceId: string | null;
  slowFromDice30: boolean;
  atkBuffMult: number;
  atkBuffTimer: number;
  spdBuffMult: number;
  spdBuffTimer: number;
  atkSpdBuffMult: number;
  atkSpdBuffTimer: number;
  dmgReduceMult: number;
  dmgReduceTimer: number;
  sealTimer: number;
  infectedTimer: number;
  isResearchTarget: boolean;

  // Anomaly Resistance (100% -> 75% -> 50% -> 25%, resets after 10s)
  resistances: Record<ResistanceCategory, ResistanceTrack>;

  // Anomaly-specific status timers
  reflectTimer: number;
  reflectMulti: boolean;
  zeroGTimer: number;
  phaseOutTimer: number;
  phaseSafeTimer: number;
  umbrellaTimer: number;
  invertControlTimer: number;
  dollFreezeRatio: number;
  dollFlashTimer: number;
  magnetRepelNext: boolean;
  superKnockbackReady: boolean;
  bookmarkPos: THREE.Vector3 | null;
  bookmarkTimer: number;
  pullSources: Map<string, number>;
  history: HistorySample[];

  // AI state
  aiDecisionTimer: number;
  aiTargetId: string | null;
  aiStrafeDir: number;

  // 3D rig
  root: THREE.Group;
  head?: THREE.Object3D;
  leftArm?: THREE.Object3D;
  rightArm?: THREE.Object3D;
  leftLeg?: THREE.Object3D;
  rightLeg?: THREE.Object3D;
  propMesh: THREE.Mesh;
  knifeNormalMesh: THREE.Group;
  knifeAwkMesh: THREE.Group;
  diceNormalMesh: THREE.Group;
  diceAwkMesh: THREE.Group;
  diceSpinMesh: THREE.Group;
  shieldMesh: THREE.Mesh;
  umbrellaMesh: THREE.Mesh;
  awakenedHalo: THREE.Group;
}

interface Projectile {
  active: boolean;
  ownerId: string;
  anomalyId: string;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  damage: number;
  knockback: number;
  life: number;
  traveled: number;
  maxDist: number;
  batchId: number;
  wasInteracted: boolean;
  reflectCount: number;
  portalCooldown: number;
  diceSlowPct: number;
  fusionChecked: boolean;
  bathTemp: number;
  gravityBoosted: boolean;
  kind:
    | 'wave'
    | 'balloon'
    | 'remote'
    | 'mirror_bolt'
    | 'ruler'
    | 'cryo'
    | 'star'
    | 'star_awk'
    | 'crystal'
    | 'boss_void'
    | 'dice_normal'
    | 'dice_awk'
    | 'bath_wave';
  mesh: THREE.Mesh;
  diceModelNormal: THREE.Group;
  diceModelAwk: THREE.Group;
}

interface SlashVfx {
  mesh: THREE.Group;
  life: number;
  maxLife: number;
}

interface PortalPair {
  ownerId: string;
  a: THREE.Vector3;
  b: THREE.Vector3;
  life: number;
  meshA: THREE.Mesh;
  meshB: THREE.Mesh;
}

interface FieldZone {
  ownerId: string;
  kind: 'ice' | 'gravity' | 'singularity' | 'flash_freeze';
  x: number;
  y: number;
  z: number;
  radius: number;
  life: number;
  maxLife: number;
  gravityDir: THREE.Vector3;
  mesh: THREE.Mesh;
}

interface WaterPuddle {
  ownerId: string;
  x: number;
  y: number;
  z: number;
  radius: number;
  life: number;
  mesh: THREE.Mesh;
}

export interface ActiveBathtub {
  id: string;
  ownerId: string;
  x: number;
  y: number;
  z: number;
  temp: number;
  awakened: boolean;
  isFusionUnlock: boolean;
  radius: number;
  life: number;
  maxLife: number;
  tickAccum: number;
  slowedTargets: Set<string>;
  mesh: THREE.Group;
}

interface TelegraphFx {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
}

interface MiniEventObj {
  kind: 'drop' | 'crystal' | 'space';
  x: number;
  y: number;
  z: number;
  mesh: THREE.Mesh;
}

interface TetherLink {
  aId: string;
  bId: string;
  life: number;
  maxDist: number;
  line: THREE.Line;
}

export interface CombatEvents {
  onKill: (
    killerName: string,
    victimName: string,
    anomalyName: string,
    isPlayerKiller: boolean,
    anomalyId: string,
    viaButton: boolean,
    isRingOut: boolean,
    streakKills: number
  ) => void;
  onAbilityUse: (anomalyId: string) => void;
  onReflectHit: (anomalyId: string) => void;
  onHiddenNodeReached: (anomalyId: string) => void;
  onUnlockAnomaly: (anomalyId: string) => void;
  onInteraction: (label: string) => void;
  onFusionDiscovered: (id: FusionId) => void;
  onMasteryXp: (anomalyId: string, amount: number) => void;
  onDiceRoll: (
    roll: number,
    isAwakened: boolean,
    label: string,
    tier: 'crit' | 'fumble' | 'good' | 'bad' | 'neutral'
  ) => void;
  onDiceQuestProgress: (
    kind: 'consec_six' | 'one_revenge' | 'max_slow_ko' | 'face_ko' | 'bet_update' | 'bet_reset',
    val: number
  ) => void;
  onBathQuestProgress: (
    kind: 'boil_100' | 'cold_slow' | 'heal_others' | 'explode_5ko' | 'temp_seen',
    val: number
  ) => void;
  onToast: (msg: string) => void;
  onDisasterStart: (id: DisasterId) => void;
  onDisasterEnd: () => void;
  onMiniEventStart: (id: MiniEventId) => void;
  onMiniEventEnd: () => void;
  onClockSurvive: () => void;
  onReflectChain: (count: number) => void;
  onXSlashKill: () => void;
  onStarTripleHit: () => void;
  onLowHpSurvivalKills: (count: number) => void;
  onStarInteractKill: () => void;
  onEnterVoidRift: () => void;
  onVoidWardenDefeated: (withRoaringKnife: boolean, deathless: boolean) => void;
}

export interface PlayerInputState {
  moveX: number;
  moveZ: number;
  jumpPressed: boolean;
  dashPressed: boolean;
  ukemiPressed: boolean;
  attackPressed: boolean;
  abilityPressed: boolean;
  qPressed: boolean;
  cameraYaw: number;
  cameraPitch: number;
}

const BOT_NAMES = [
  'CPU-被験体02', 'CPU-研究員K', 'CPU-被験体04', 'CPU-観測員R', 'CPU-被験体07',
  'CPU-警備員M', 'CPU-被験体09', 'CPU-収容員S', 'CPU-被験体11', 'CPU-解析員T',
  'CPU-被験体13', 'CPU-保安員V', 'CPU-被験体15', 'CPU-主任Z', 'CPU-被験体16',
];

export class BattleSimulation {
  private readonly scene: THREE.Scene;
  private readonly vfx: VfxSystem;
  private readonly audio: AudioEngine;
  private readonly events: CombatEvents;

  private researcherTemplate: THREE.Object3D | null = null;
  private map: BuiltMap | null = null;
  private dynamicGroup = new THREE.Group();

  public fighters: Fighter[] = [];
  public voidWarden: VoidWardenBoss;
  private projectiles: Projectile[] = [];
  private slashEffects: SlashVfx[] = [];
  private portals: PortalPair[] = [];
  private zones: FieldZone[] = [];
  private waterPuddles: WaterPuddle[] = [];
  public bathtubs: ActiveBathtub[] = [];
  private telegraphs: TelegraphFx[] = [];
  private tethers: TetherLink[] = [];
  private chalkPlatforms: PlatformBox[] = [];
  private starBatchHits = new Map<number, number>();
  private nextStarBatchId = 1;
  private bossFightDeaths = 0;

  public pendingBathChoice: {
    active: boolean;
    ownerId: string;
    x: number;
    y: number;
    z: number;
    tempA: number;
    tempB: number;
    remaining: number;
  } | null = null;

  private relicMesh: THREE.Mesh | null = null;
  private relicActive = false;
  private corruptionRiftMesh: THREE.Group | null = null;
  private corruptionRiftPos: THREE.Vector3 | null = null;

  public mode: GameMode = 'FREE_BATTLE';
  public simTime = 0;

  public activeDisaster: DisasterId | null = null;
  public disasterTimer = 0;
  private nextDisasterCountdown = 26;
  private absoluteZeroPulseTimer = 0;

  public activeMiniEvent: MiniEventId | null = null;
  public miniEventTimer = 0;
  private nextMiniEventCountdown = 18;
  public miniEventObjects: MiniEventObj[] = [];

  public globalGravity = new THREE.Vector3(0, -24, 0);
  private gravityShiftTimer = 14;
  private gravityPhase = 0;

  private playerButtonKillTimes: number[] = [];

  constructor(scene: THREE.Scene, vfx: VfxSystem, audio: AudioEngine, events: CombatEvents) {
    this.scene = scene;
    this.vfx = vfx;
    this.audio = audio;
    this.events = events;
    this.scene.add(this.dynamicGroup);

    this.voidWarden = new VoidWardenBoss(this.scene, {
      onHitPlayer: (dmg, kb, dx, dy, dz) => {
        const p = this.getPlayer();
        if (p && p.alive) {
          this.applyHit(null, p, dmg, kb, dx, dy, dz, 'A-X06', false);
        }
      },
      onFireVolley: (ox, oy, oz, dx, dy, dz) => {
        this.spawnBossProjectile(ox, oy, oz, dx, dy, dz, 19, 14, 15);
      },
      onVanishPlatforms: () => {
        if (!this.map) return;
        const wings = this.map.platforms.filter((pl) => pl.erasable);
        for (let i = 0; i < Math.min(2, wings.length); i++) {
          const pick = wings[Math.floor(Math.random() * wings.length)];
          pick.corruptedTimer = 5.0;
        }
      },
      onBossDefeated: () => {
        const p = this.getPlayer();
        const withKnife = p?.anomalyId === 'A-X06';
        const deathless = this.bossFightDeaths === 0;
        this.events.onVoidWardenDefeated(withKnife, deathless);
      },
      onToast: (msg) => this.events.onToast(msg),
      onShockwaveVfx: (x, y, z, col, rad) => {
        this.vfx.spawnRing(x, y, z, col, 0.5, rad, 0.45);
        this.vfx.spawnBurst(x, y, z, col, 16, 10, 1.1, 0.4);
      },
      onShake: (intensity) => this.vfx.addShake(intensity),
    });

    // Pre-allocate 96 pooled projectiles (handles 5->25 Crystal Burst + Boss volleys + 3D Dice without GC)
    const pGeo = new THREE.OctahedronGeometry(0.42, 1);
    for (let i = 0; i < 96; i++) {
      const pMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0xe6242f,
        emissiveIntensity: 1.4,
        roughness: 0.2,
      });
      const mesh = new THREE.Mesh(pGeo, pMat);
      mesh.visible = false;
      this.dynamicGroup.add(mesh);

      const diceModelNormal = buildDestinyDiceMesh(false, 0.95);
      diceModelNormal.visible = false;
      this.dynamicGroup.add(diceModelNormal);

      const diceModelAwk = buildDestinyDiceMesh(true, 1.05);
      diceModelAwk.visible = false;
      this.dynamicGroup.add(diceModelAwk);

      this.projectiles.push({
        active: false,
        ownerId: '',
        anomalyId: 'A-001',
        x: 0, y: -999, z: 0,
        vx: 0, vy: 0, vz: 0,
        damage: 10,
        knockback: 12,
        life: 0,
        traveled: 0,
        maxDist: 999,
        batchId: 0,
        wasInteracted: false,
        reflectCount: 0,
        portalCooldown: 0,
        diceSlowPct: 0,
        fusionChecked: false,
        bathTemp: 30,
        gravityBoosted: false,
        kind: 'wave',
        mesh,
        diceModelNormal,
        diceModelAwk,
      });
    }
  }

  public setResearcherTemplate(obj: THREE.Object3D): void {
    this.researcherTemplate = obj;
  }

  public clearArena(): void {
    this.onlineTargets.clear();
    for(const m of this.onlineProps.values()){this.dynamicGroup.remove(m);m.geometry.dispose();(m.material as THREE.Material).dispose();}
    this.onlineProps.clear();
    for (const f of this.fighters) {
      this.dynamicGroup.remove(f.root);
    }
    this.fighters = [];

    for (const p of this.projectiles) {
      p.active = false;
      p.mesh.visible = false;
      p.diceModelNormal.visible = false;
      p.diceModelAwk.visible = false;
    }
    for (const sl of this.slashEffects) {
      this.dynamicGroup.remove(sl.mesh);
    }
    this.slashEffects = [];
    this.starBatchHits.clear();
    this.voidWarden.despawn();

    if (this.corruptionRiftMesh) {
      this.dynamicGroup.remove(this.corruptionRiftMesh);
      this.corruptionRiftMesh = null;
      this.corruptionRiftPos = null;
    }

    for (const pr of this.portals) {
      this.dynamicGroup.remove(pr.meshA);
      this.dynamicGroup.remove(pr.meshB);
    }
    this.portals = [];
    for (const z of this.zones) {
      this.dynamicGroup.remove(z.mesh);
    }
    this.zones = [];
    for (const wp of this.waterPuddles) {
      this.dynamicGroup.remove(wp.mesh);
    }
    this.waterPuddles = [];
    for (const bt of this.bathtubs) {
      this.dynamicGroup.remove(bt.mesh);
    }
    this.bathtubs = [];
    this.pendingBathChoice = null;
    for (const tf of this.telegraphs) {
      this.dynamicGroup.remove(tf.mesh);
    }
    this.telegraphs = [];
    for (const me of this.miniEventObjects) {
      this.dynamicGroup.remove(me.mesh);
    }
    this.miniEventObjects = [];
    this.activeMiniEvent = null;
    this.miniEventTimer = 0;

    for (const t of this.tethers) {
      this.dynamicGroup.remove(t.line);
    }
    this.tethers = [];
    for (const cp of this.chalkPlatforms) {
      if (cp.mesh) this.dynamicGroup.remove(cp.mesh);
    }
    this.chalkPlatforms = [];
    if (this.relicMesh) {
      this.dynamicGroup.remove(this.relicMesh);
      this.relicMesh = null;
      this.relicActive = false;
    }
    this.activeDisaster = null;
    this.disasterTimer = 0;
    this.globalGravity.set(0, -24, 0);
    this.gravityPhase = 0;
    this.gravityShiftTimer = 14;
  }

  public startMatch(
    map: BuiltMap,
    mode: GameMode,
    playerAnomalyId: string,
    playerAwakened: boolean,
    maxPlayers: number,
    cpuFill: boolean,
    playerSupport: SupportId = 'NONE'
  ): void {
    this.clearArena();
    this.map = map;
    this.mode = mode;
    this.simTime = 0;
    this.bossFightDeaths = 0;
    this.nextDisasterCountdown = mode === 'FREE_BATTLE' ? 22 : 99999;
    this.nextMiniEventCountdown = mode === 'FREE_BATTLE' ? 16 : 99999;
    this.playerButtonKillTimes = [];

    // Spawn player
    this.spawnFighter('player', 'YOU // 研究員01', true, playerAnomalyId, 0, {
      isAwakened: playerAwakened,
      support: playerSupport,
    });

    if (mode === 'BOSS_RIFT') {
      this.voidWarden.spawn();
      return;
    }

    // Spawn CPU bots (none in 3D Lobby or Boss Rift)
    const botCount =
      mode === 'LOBBY'
        ? 0
        : mode === 'TRAINING'
          ? (cpuFill ? 3 : 1)
          : cpuFill
            ? Math.max(0, Math.min(15, maxPlayers - 1))
            : 0;

    const standardPool = ANOMALIES.filter((a) => !a.isHidden).map((a) => a.id);
    for (let i = 0; i < botCount; i++) {
      let aid = standardPool[(i * 3 + 1) % standardPool.length];
      if (i === 0) aid = 'A-002';
      if (i === 1) aid = 'A-012'; // water puddle creator for fusion play!
      if (i === 2) aid = 'A-010';
      if (i === 3) aid = 'A-021'; // Destiny Dice bot
      this.spawnFighter(`bot_${i}`, BOT_NAMES[i % BOT_NAMES.length], false, aid, i + 1);
    }
  }

  private buildFighterMesh(anomalyId: string, isPlayer: boolean, isBoss: boolean, isAwakened: boolean): {
    root: THREE.Group;
    head?: THREE.Object3D;
    leftArm?: THREE.Object3D;
    rightArm?: THREE.Object3D;
    leftLeg?: THREE.Object3D;
    rightLeg?: THREE.Object3D;
    propMesh: THREE.Mesh;
    knifeNormalMesh: THREE.Group;
    knifeAwkMesh: THREE.Group;
    diceNormalMesh: THREE.Group;
    diceAwkMesh: THREE.Group;
    diceSpinMesh: THREE.Group;
    shieldMesh: THREE.Mesh;
    umbrellaMesh: THREE.Mesh;
    awakenedHalo: THREE.Group;
  } {
    const root = new THREE.Group();
    const def = ANOMALY_MAP[anomalyId] || ANOMALIES[0];
    const awk = AWAKENING_MAP[anomalyId];
    let head: THREE.Object3D | undefined;
    let leftArm: THREE.Object3D | undefined;
    let rightArm: THREE.Object3D | undefined;
    let leftLeg: THREE.Object3D | undefined;
    let rightLeg: THREE.Object3D | undefined;

    if (this.researcherTemplate) {
      const model = this.researcherTemplate.clone(true);
      if (isBoss) model.scale.setScalar(1.45);
      model.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.castShadow = true;
          m.receiveShadow = true;
          if (m.name === 'Visor' || m.name === 'ChestCore') {
            const mat = (m.material as THREE.MeshStandardMaterial).clone();
            const c = isBoss ? 0xff0033 : isPlayer ? (isAwakened && awk ? awk.auraColor : 0xe6242f) : def.color;
            mat.color.setHex(c);
            mat.emissive.setHex(c);
            mat.emissiveIntensity = isAwakened ? 2.8 : isPlayer ? 2.2 : 1.5;
            m.material = mat;
          } else if (m.name === 'Torso' && !isPlayer) {
            const mat = (m.material as THREE.MeshStandardMaterial).clone();
            mat.color.setHex(isBoss ? 0x1b0b10 : 0x6f7785);
            m.material = mat;
          }
        }
        if (obj.name === 'Head') head = obj;
        if (obj.name === 'LeftArm') leftArm = obj;
        if (obj.name === 'RightArm') rightArm = obj;
        if (obj.name === 'LeftLeg') leftLeg = obj;
        if (obj.name === 'RightLeg') rightLeg = obj;
      });
      root.add(model);
    } else {
      const fallback = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.35, 1.0, 4, 8),
        new THREE.MeshStandardMaterial({ color: isPlayer ? 0xe6242f : 0x7a8290 })
      );
      fallback.position.y = 0.9;
      root.add(fallback);
    }

    const propMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.28, 0.28),
      new THREE.MeshStandardMaterial({
        color: def.color,
        emissive: def.color,
        emissiveIntensity: 0.7,
        roughness: 0.25,
      })
    );
    const knifeNormalMesh = buildRoaringKnifeMesh(false);
    const knifeAwkMesh = buildRoaringKnifeMesh(true);
    knifeNormalMesh.rotation.x = Math.PI * 0.42;
    knifeAwkMesh.rotation.x = Math.PI * 0.42;

    const diceNormalMesh = buildDestinyDiceMesh(false, 0.72);
    const diceAwkMesh = buildDestinyDiceMesh(true, 0.78);
    const diceSpinMesh = new THREE.Group();
    const spinD6 = buildDestinyDiceMesh(false, 1.3);
    spinD6.name = 'SpinD6';
    const spinD100 = buildDestinyDiceMesh(true, 1.35);
    spinD100.name = 'SpinD100';
    diceSpinMesh.add(spinD6, spinD100);
    diceSpinMesh.position.set(0, 2.45, 0);
    diceSpinMesh.visible = false;
    root.add(diceSpinMesh);

    if (rightArm) {
      propMesh.position.set(0, -0.52, 0.14);
      rightArm.add(propMesh);
      knifeNormalMesh.position.set(0, -0.52, 0.18);
      knifeAwkMesh.position.set(0, -0.52, 0.2);
      rightArm.add(knifeNormalMesh);
      rightArm.add(knifeAwkMesh);
      diceNormalMesh.position.set(0, -0.54, 0.18);
      diceAwkMesh.position.set(0, -0.54, 0.18);
      rightArm.add(diceNormalMesh);
      rightArm.add(diceAwkMesh);
    } else {
      propMesh.position.set(0.42, 1.0, 0.35);
      root.add(propMesh);
      knifeNormalMesh.position.set(0.42, 1.0, 0.42);
      knifeAwkMesh.position.set(0.42, 1.0, 0.45);
      root.add(knifeNormalMesh);
      root.add(knifeAwkMesh);
      diceNormalMesh.position.set(0.42, 1.0, 0.42);
      diceAwkMesh.position.set(0.42, 1.0, 0.42);
      root.add(diceNormalMesh);
      root.add(diceAwkMesh);
    }
    const isKnife = anomalyId === 'A-X06';
    const isDice = anomalyId === 'A-021';
    propMesh.visible = !isKnife && !isDice;
    knifeNormalMesh.visible = isKnife && !isAwakened;
    knifeAwkMesh.visible = isKnife && isAwakened;
    diceNormalMesh.visible = isDice && !isAwakened;
    diceAwkMesh.visible = isDice && isAwakened;

    const shieldMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.15, 1.9, 16, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0x8ce0ff,
        transparent: true,
        opacity: 0.38,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    shieldMesh.position.y = 1.05;
    shieldMesh.visible = false;
    root.add(shieldMesh);

    const umbrellaMesh = new THREE.Mesh(
      new THREE.ConeGeometry(1.25, 0.45, 12, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xaad8ff,
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    umbrellaMesh.position.y = 2.25;
    umbrellaMesh.visible = false;
    root.add(umbrellaMesh);

    // Distinct Awakened Form 3D Aura & Orbiting Halo
    const awakenedHalo = new THREE.Group();
    const auraCol = awk?.auraColor ?? 0xff2a38;
    const haloMat = new THREE.MeshBasicMaterial({ color: auraCol, transparent: true, opacity: 0.88 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.06, 8, 28), haloMat);
    ring.position.set(0, 1.35, -0.35);
    awakenedHalo.add(ring);

    const groundRing = new THREE.Mesh(new THREE.RingGeometry(0.7, 0.92, 24), new THREE.MeshBasicMaterial({
      color: auraCol,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    }));
    groundRing.rotation.x = -Math.PI / 2;
    groundRing.position.y = 0.06;
    awakenedHalo.add(groundRing);

    const shardGeo = new THREE.OctahedronGeometry(0.16, 0);
    for (let k = 0; k < 3; k++) {
      const shard = new THREE.Mesh(shardGeo, haloMat);
      const a = (k / 3) * Math.PI * 2;
      shard.position.set(Math.cos(a) * 0.95, 1.35, Math.sin(a) * 0.95);
      awakenedHalo.add(shard);
    }
    awakenedHalo.visible = isAwakened;
    root.add(awakenedHalo);

    return {
      root, head, leftArm, rightArm, leftLeg, rightLeg,
      propMesh, knifeNormalMesh, knifeAwkMesh,
      diceNormalMesh, diceAwkMesh, diceSpinMesh,
      shieldMesh, umbrellaMesh, awakenedHalo,
    };
  }

  private updateAwakenedVisuals(f: Fighter): void {
    const def = ANOMALY_MAP[f.anomalyId] || ANOMALIES[0];
    const awk = AWAKENING_MAP[f.anomalyId];
    const col = f.isAwakened && awk ? awk.auraColor : def.color;
    const mat = f.propMesh.material as THREE.MeshStandardMaterial;
    mat.color.setHex(col);
    mat.emissive.setHex(col);
    mat.emissiveIntensity = f.isAwakened ? 1.8 : 0.7;
    f.propMesh.scale.setScalar(f.isAwakened ? 1.38 : 1.0);

    const isKnife = f.anomalyId === 'A-X06';
    const isDice = f.anomalyId === 'A-021';
    f.propMesh.visible = !isKnife && !isDice;
    f.knifeNormalMesh.visible = isKnife && !f.isAwakened;
    f.knifeAwkMesh.visible = isKnife && f.isAwakened;
    f.diceNormalMesh.visible = isDice && !f.isAwakened;
    f.diceAwkMesh.visible = isDice && f.isAwakened;

    f.awakenedHalo.visible = f.isAwakened;
    f.awakenedHalo.traverse((obj) => {
      const m = obj as THREE.Mesh;
      if (m.isMesh && m.material && 'color' in m.material) {
        (m.material as THREE.MeshBasicMaterial).color.setHex(col);
      }
    });
  }

  private spawnFighter(
    id: string,
    name: string,
    isPlayer: boolean,
    anomalyId: string,
    spawnIdx: number,
    opts?: {
      isClone?: boolean;
      isBoss?: boolean;
      isAwakened?: boolean;
      ownerId?: string;
      pos?: THREE.Vector3;
      support?: SupportId;
    }
  ): Fighter {
    const sp = opts?.pos
      ? opts.pos.clone()
      : this.map
        ? this.map.spawns[spawnIdx % this.map.spawns.length].clone()
        : new THREE.Vector3(0, 2, 0);

    const isAwk = opts?.isAwakened ?? false;
    const rig = this.buildFighterMesh(anomalyId, isPlayer, opts?.isBoss ?? false, isAwk);
    rig.root.position.copy(sp);
    this.dynamicGroup.add(rig.root);

    const fighter: Fighter = {
      id,
      name,
      isPlayer,
      isClone: opts?.isClone ?? false,
      isBoss: opts?.isBoss ?? false,
      ownerId: opts?.ownerId,
      cloneLife: opts?.isClone ? 12 : 0,
      anomalyId,
      originalAnomalyId: anomalyId,
      copiedAnomalyId: null,
      isAwakened: isAwk,
      equippedSupport: opts?.support ?? 'NONE',
      supportParachuteCd: 0,
      supportSafetyCd: 0,
      x: sp.x,
      y: sp.y,
      z: sp.z,
      vx: 0,
      vy: 0,
      vz: 0,
      yaw: isPlayer ? Math.PI : Math.random() * Math.PI * 2,
      grounded: false,
      hp: opts?.isBoss ? 220 : opts?.isClone ? 55 : 100,
      maxHp: opts?.isBoss ? 220 : opts?.isClone ? 55 : 100,
      damageTaken: 0,
      kills: 0,
      deaths: 0,
      streakKills: 0,
      bountyStreak: 0,
      lowHpKills: 0,
      alive: true,
      respawnTimer: 0,
      lastHitBy: null,
      lastHitTime: -99,
      lastHitAnomaly: null,
      lastHitByButton: false,
      lastHitTag: 'normal',
      recentVictimKills: new Map(),
      attackCd: 0,
      abilityCd: 0,
      qCd: 0,
      dashCd: 0,
      dashTimer: 0,
      airDashUsed: false,
      ledgeGrabTimer: 0,
      ledgeGrabPos: null,
      consecutiveLedgeGrabs: 0,
      ledgeCooldown: 0,
      knockbackTimer: 0,
      ukemiWindow: 0,
      attackAnim: 0,
      walkPhase: 0,
      invulnTimer: 1.0,
      starShotTimer: 0,
      diceSpinAnim: 0,
      lastDiceRoll: null,
      lastDiceRollLabel: '',
      lastDiceRollTime: -99,
      lastDiceWasAwakened: false,
      diceConsecSix: 0,
      diceOneHurtTime: -99,
      diceBetQUses: 0,
      diceBetKills: 0,
      slowStrength: 0,
      slowTimer: 0,
      slowSourceId: null,
      slowFromDice30: false,
      atkBuffMult: 1.0,
      atkBuffTimer: 0,
      spdBuffMult: 1.0,
      spdBuffTimer: 0,
      atkSpdBuffMult: 1.0,
      atkSpdBuffTimer: 0,
      dmgReduceMult: 1.0,
      dmgReduceTimer: 0,
      sealTimer: 0,
      infectedTimer: 0,
      isResearchTarget: false,
      resistances: {
        slow: { stacks: 0, resetTimer: 0 },
        freeze: { stacks: 0, resetTimer: 0 },
        invert: { stacks: 0, resetTimer: 0 },
        warp: { stacks: 0, resetTimer: 0 },
        seal: { stacks: 0, resetTimer: 0 },
      },
      reflectTimer: 0,
      reflectMulti: false,
      zeroGTimer: 0,
      phaseOutTimer: 0,
      phaseSafeTimer: 0,
      umbrellaTimer: 0,
      invertControlTimer: 0,
      dollFreezeRatio: 0,
      dollFlashTimer: 0,
      magnetRepelNext: false,
      superKnockbackReady: false,
      bookmarkPos: null,
      bookmarkTimer: 0,
      pullSources: new Map(),
      history: [],
      aiDecisionTimer: 0.4 + Math.random() * 0.6,
      aiTargetId: null,
      aiStrafeDir: Math.random() < 0.5 ? 1 : -1,
      ...rig,
    };
    this.fighters.push(fighter);
    return fighter;
  }

  public addOnlineFighter(id: string, name: string, anomalyId: string, awakened: boolean, slot: number, human = true, support: SupportId = 'NONE'): Fighter {
    const existing = this.fighters.find(f => f.id === id);
    return existing ?? this.spawnFighter(id, name, human, anomalyId, slot, {isAwakened: awakened, support});
  }
  public removeOnlineFighter(id: string): void {
    const f = this.fighters.find(f => f.id === id);
    if (!f) return;
    this.dynamicGroup.remove(f.root);
    this.fighters = this.fighters.filter(other => other.id !== id);
  }
  public onlineSnapshot() {
    return {
      fighters: this.fighters.map(f => ({
        id:f.id,name:f.name,anomalyId:f.anomalyId,isAwakened:f.isAwakened,isClone:f.isClone,isBoss:f.isBoss,
        x:f.x,y:f.y,z:f.z,yaw:f.yaw,vx:f.vx,vy:f.vy,vz:f.vz,grounded:f.grounded,
        hp:f.hp,maxHp:f.maxHp,damageTaken:f.damageTaken,kills:f.kills,deaths:f.deaths,streakKills:f.streakKills,bountyStreak:f.bountyStreak,
        alive:f.alive,abilityCd:f.abilityCd,qCd:f.qCd,dashCd:f.dashCd,starShotTimer:f.starShotTimer,attackAnim:f.attackAnim,walkPhase:f.walkPhase,
        reflectTimer:f.reflectTimer,umbrellaTimer:f.umbrellaTimer,phaseOutTimer:f.phaseOutTimer,slowTimer:f.slowTimer,slowStrength:f.slowStrength,
        lastDiceRoll:f.lastDiceRoll,lastDiceRollLabel:f.lastDiceRollLabel,lastDiceRollTime:f.lastDiceRollTime,lastDiceWasAwakened:f.lastDiceWasAwakened,
        atkBuffTimer:f.atkBuffTimer,atkBuffMult:f.atkBuffMult,spdBuffTimer:f.spdBuffTimer,spdBuffMult:f.spdBuffMult,atkSpdBuffTimer:f.atkSpdBuffTimer,atkSpdBuffMult:f.atkSpdBuffMult,dmgReduceTimer:f.dmgReduceTimer,dmgReduceMult:f.dmgReduceMult
      })),
      projectiles:this.projectiles.flatMap((p,i)=>p.active?[{i,x:p.x,y:p.y,z:p.z,kind:p.kind,color:(p.mesh.material as THREE.MeshStandardMaterial).color.getHex()}]:[]),
      platforms:this.map?.platforms.map(p=>({id:p.id,visible:p.erasedTimer<=0&&p.corruptedTimer<=0})) ?? [],
      props:[
        ...this.zones.map((p,i)=>({id:'zone'+i,x:p.x,y:p.y,z:p.z,r:p.radius,color:p.kind==='ice'?0x9bdcff:0x9b4dff})),
        ...this.waterPuddles.map((p,i)=>({id:'water'+i,x:p.x,y:p.y,z:p.z,r:p.radius,color:0x4bbcff})),
        ...this.bathtubs.map((p,i)=>({id:'bath'+i,x:p.x,y:p.y,z:p.z,r:p.radius,color:0xeff9ff})),
        ...this.chalkPlatforms.filter(p=>p.erasedTimer<=0).map((p,i)=>({id:'chalk'+i,x:p.x,y:p.y,z:p.z,r:p.w/2,color:0xffffff,box:[p.w,p.h,p.d]})),
        ...this.portals.flatMap((p,i)=>[{id:'portalA'+i,x:p.a.x,y:p.a.y,z:p.a.z,r:1.3,color:0x42bbff},{id:'portalB'+i,x:p.b.x,y:p.b.y,z:p.b.z,r:1.3,color:0xff8844}])
      ],
      activeDisaster:this.activeDisaster,disasterTimer:this.disasterTimer,activeMiniEvent:this.activeMiniEvent,simTime:this.simTime
    };
  }
  private onlineTargets = new Map<string,{x:number,y:number,z:number,yaw:number}>();
  private onlineProps = new Map<string,THREE.Mesh>();
  public applyOnlineSnapshot(s:any, localId:string): void {
    this.simTime=s.simTime;
    this.activeDisaster=s.activeDisaster;this.disasterTimer=s.disasterTimer;this.activeMiniEvent=s.activeMiniEvent;
    const ids=new Set<string>(s.fighters.map((f:any)=>f.id));
    for(const f of [...this.fighters]) if(!ids.has(f.id)) this.removeOnlineFighter(f.id);
    for(const row of s.fighters){
      let f=this.fighters.find(f=>f.id===row.id);
      const fresh=!f;
      if(!f) f=this.spawnFighter(row.id,row.name,row.id===localId,row.anomalyId,0,{isClone:row.isClone,isBoss:row.isBoss,isAwakened:row.isAwakened});
      const wasAlive=f.alive, changed=f.anomalyId!==row.anomalyId||f.isAwakened!==row.isAwakened;
      const old={x:f.x,y:f.y,z:f.z,yaw:f.yaw};
      Object.assign(f,row,{isPlayer:row.id===localId});
      if(changed)this.updateAwakenedVisuals(f);
      this.onlineTargets.set(f.id,{x:row.x,y:row.y,z:row.z,yaw:row.yaw});
      if(!fresh&&wasAlive&&row.alive&&Math.hypot(old.x-row.x,old.y-row.y,old.z-row.z)<8)Object.assign(f,old);
      f.root.visible=f.alive;
      f.shieldMesh.visible=f.reflectTimer>0;
      f.umbrellaMesh.visible=f.umbrellaTimer>0;
    }
    for(const id of this.onlineTargets.keys())if(!ids.has(id))this.onlineTargets.delete(id);
    for(const p of this.projectiles){p.active=false;p.mesh.visible=false;p.diceModelNormal.visible=false;p.diceModelAwk.visible=false;}
    for(const row of s.projectiles){const p=this.projectiles[row.i];if(!p)continue;p.active=true;p.x=row.x;p.y=row.y;p.z=row.z;p.kind=row.kind;
      const mesh=row.kind==='dice_normal'?p.diceModelNormal:row.kind==='dice_awk'?p.diceModelAwk:p.mesh;
      mesh.visible=true;mesh.position.set(row.x,row.y,row.z);(p.mesh.material as THREE.MeshStandardMaterial).color.setHex(row.color);
    }
    for(const row of s.platforms){const p=this.map?.platforms.find(p=>p.id===row.id);if(p?.mesh)p.mesh.visible=row.visible;}
    const propIds=new Set<string>();
    for(const row of s.props??[]){propIds.add(row.id);let m=this.onlineProps.get(row.id);
      if(!m){m=new THREE.Mesh(row.box?new THREE.BoxGeometry(...row.box):new THREE.RingGeometry(.7,1,32),new THREE.MeshBasicMaterial({color:row.color,side:THREE.DoubleSide,transparent:true,opacity:.65}));if(!row.box)m.rotation.x=-Math.PI/2;this.dynamicGroup.add(m);this.onlineProps.set(row.id,m);}
      m.position.set(row.x,row.y+(row.box?0:.1),row.z);m.scale.setScalar(row.box?1:row.r);}
    for(const [id,m] of this.onlineProps)if(!propIds.has(id)){this.dynamicGroup.remove(m);m.geometry.dispose();(m.material as THREE.Material).dispose();this.onlineProps.delete(id);}
  }
  public interpolateOnline(dt:number):void{
    const a=1-Math.exp(-dt*22);
    for(const f of this.fighters){const t=this.onlineTargets.get(f.id);if(!t)continue;
      f.x+=(t.x-f.x)*a;f.y+=(t.y-f.y)*a;f.z+=(t.z-f.z)*a;
      f.yaw+=Math.atan2(Math.sin(t.yaw-f.yaw),Math.cos(t.yaw-f.yaw))*a;
      f.root.position.set(f.x,f.y,f.z);f.root.rotation.y=f.yaw;
      const swing=Math.sin(f.walkPhase)*.55;
      if(f.leftLeg)f.leftLeg.rotation.x=swing;if(f.rightLeg)f.rightLeg.rotation.x=-swing;
      if(f.leftArm)f.leftArm.rotation.x=-swing*.7;if(f.rightArm)f.rightArm.rotation.x=f.attackAnim>0?-Math.sin(f.attackAnim/.22*Math.PI)*1.9:swing*.7;
    }
  }

  public getPlayer(): Fighter | undefined {
    return this.fighters.find((f) => f.isPlayer);
  }

  public teleportPlayer(x: number, y: number, z: number): void {
    const p = this.getPlayer();
    if (!p) return;
    p.x = x;
    p.y = y;
    p.z = z;
    p.vx = 0;
    p.vy = 0;
    p.vz = 0;
    p.root.position.set(x, y, z);
  }

  public setPlayerAnomaly(anomalyId: string, isAwakened: boolean): void {
    const p = this.getPlayer();
    if (!p || !ANOMALY_MAP[anomalyId]) return;
    p.anomalyId = anomalyId;
    p.originalAnomalyId = anomalyId;
    p.isAwakened = isAwakened;
    p.abilityCd = 0;
    p.qCd = 0;
    p.superKnockbackReady = false;
    p.bookmarkPos = null;
    this.updateAwakenedVisuals(p);
  }

  public setPlayerSupport(supportId: SupportId): void {
    const p = this.getPlayer();
    if (!p) return;
    p.equippedSupport = supportId;
  }

  public getDiceHudStatus(): DiceHudStatus | null {
    const p = this.getPlayer();
    if (!p || p.anomalyId !== 'A-021') return null;
    const buffs: DiceHudStatus['buffs'] = [];
    if (p.atkBuffTimer > 0.05) {
      buffs.push({
        label: `攻撃力 ${Math.round(p.atkBuffMult * 100)}%`,
        remaining: p.atkBuffTimer,
        positive: true,
      });
    }
    if (p.spdBuffTimer > 0.05) {
      buffs.push({
        label: `移動速度 +${Math.round((p.spdBuffMult - 1) * 100)}%`,
        remaining: p.spdBuffTimer,
        positive: true,
      });
    }
    if (p.atkSpdBuffTimer > 0.05) {
      buffs.push({
        label: `攻撃速度 +${Math.round((p.atkSpdBuffMult - 1) * 100)}%`,
        remaining: p.atkSpdBuffTimer,
        positive: true,
      });
    }
    if (p.dmgReduceTimer > 0.05) {
      buffs.push({
        label: `被ダメ -${Math.round((1 - p.dmgReduceMult) * 100)}%`,
        remaining: p.dmgReduceTimer,
        positive: true,
      });
    }
    if (p.slowTimer > 0.05) {
      buffs.push({
        label: `鈍足 -${Math.round(p.slowStrength * 100)}%`,
        remaining: p.slowTimer,
        positive: false,
      });
    }
    return {
      form: p.isAwakened ? '1D100' : '1D6',
      lastRoll: p.lastDiceRoll,
      lastRollLabel: p.lastDiceRollLabel,
      buffs,
      qCd: p.qCd,
      eCd: p.abilityCd,
    };
  }

  public getBathChoiceState(): BathChoiceState | null {
    if (!this.pendingBathChoice || !this.pendingBathChoice.active) return null;
    return {
      active: true,
      tempA: this.pendingBathChoice.tempA,
      tempB: this.pendingBathChoice.tempB,
      remaining: this.pendingBathChoice.remaining,
    };
  }

  public triggerAwakeningSequence(anomalyId: string): void {
    const p = this.getPlayer();
    if (!p) return;
    if (p.anomalyId === anomalyId) {
      p.isAwakened = true;
      p.abilityCd = 0;
      p.qCd = 0;
      p.starShotTimer = 0;
      p.invulnTimer = Math.max(p.invulnTimer, anomalyId === 'A-X06' ? 4.0 : 3.5);
      this.updateAwakenedVisuals(p);
    }
    const awk = AWAKENING_MAP[anomalyId];
    const col = awk?.auraColor ?? 0xff2a38;
    this.vfx.triggerSlowMo(anomalyId === 'A-X06' ? 2.1 : 1.8);
    this.vfx.addShake(anomalyId === 'A-X06' ? 1.1 : 0.9);

    if (anomalyId === 'A-X06') {
      // Dedicated A-X06 Cutscene: black energy implosion, spreading white cracks, white star lights
      this.vfx.spawnRing(p.x, p.y + 0.4, p.z, 0x0a0a10, 0.8, 15.0, 0.85);
      this.vfx.spawnRing(p.x, p.y + 1.1, p.z, 0xffffff, 0.4, 13.5, 0.72);
      this.vfx.spawnRing(p.x, p.y + 1.8, p.z, 0xd8b4fe, 0.3, 10.5, 0.62);
      this.vfx.spawnBurst(p.x, p.y + 1.3, p.z, 0xffffff, 48, 16, 1.5, 0.95);
      this.vfx.spawnBurst(p.x, p.y + 1.0, p.z, 0x111118, 24, 10, 1.3, 0.8);
      this.spawnSlashEffect(p.x, p.y + 1.3, p.z, p.yaw, 5.2, 4.2, true);
    } else {
      this.vfx.spawnBurst(p.x, p.y + 1.2, p.z, col, 40, 14, 1.4, 0.85);
      this.vfx.spawnRing(p.x, p.y + 0.5, p.z, col, 0.6, 13.0, 0.7);
      this.vfx.spawnRing(p.x, p.y + 1.4, p.z, 0xffffff, 0.4, 9.5, 0.55);
    }
  }

  public getScoreboard(): FighterSnapshot[] {
    return this.fighters
      .filter((f) => !f.isClone)
      .map((f) => ({
        id: f.id,
        name: f.name,
        isPlayer: f.isPlayer,
        isClone: f.isClone,
        isBoss: f.isBoss,
        anomalyId: f.anomalyId,
        isAwakened: f.isAwakened,
        hp: Math.max(0, Math.round(f.hp)),
        maxHp: f.maxHp,
        damageTaken: Math.round(f.damageTaken),
        kills: f.kills,
        deaths: f.deaths,
        streakKills: f.streakKills,
        bountyRank: getBountyTier(f.bountyStreak)?.rank ?? null,
        alive: f.alive,
        x: f.x,
        y: f.y,
        z: f.z,
      }))
      .sort((a, b) => b.kills - a.kills || a.deaths - b.deaths);
  }

  public triggerDisaster(id: DisasterId): void {
    if (this.activeDisaster) this.endDisaster();
    this.activeDisaster = id;
    const def = DISASTERS.find((d) => d.id === id) || DISASTERS[0];
    this.disasterTimer = def.duration;
    this.audio.playSiren();
    this.vfx.addShake(0.65);
    this.events.onDisasterStart(id);

    if (id === 'CONTAINMENT_BREACH') {
      this.spawnFighter('breach_boss', 'BREACH-ENTITY // 暴走体', false, 'A-013', 0, {
        isBoss: true,
        pos: new THREE.Vector3(0, 6, 0),
      });
    } else if (id === 'ABILITY_ERROR') {
      const pool = ANOMALIES.filter((a) => !a.isHidden).map((a) => a.id);
      for (const f of this.fighters) {
        if (!f.isClone) {
          f.originalAnomalyId = f.anomalyId;
          f.anomalyId = pool[Math.floor(Math.random() * pool.length)];
        }
      }
    } else if (id === 'WORLD_CORRUPTION' && this.map) {
      const erasable = this.map.platforms.filter((p) => p.erasable);
      let firstVanished: PlatformBox | null = null;
      for (let i = 0; i < Math.min(3, erasable.length); i++) {
        const pick = erasable[Math.floor(Math.random() * erasable.length)];
        pick.corruptedTimer = def.duration;
        if (!firstVanished) firstVanished = pick;
      }
      // Spawn special Void Rift portal at the vanished platform (enter with A-008 存在しない立方体!)
      if (firstVanished) {
        const riftGroup = new THREE.Group();
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(2.1, 0.16, 10, 32),
          new THREE.MeshBasicMaterial({ color: 0xa855f7 })
        );
        const core = new THREE.Mesh(
          new THREE.CircleGeometry(1.95, 24),
          new THREE.MeshBasicMaterial({
            color: 0x080312,
            transparent: true,
            opacity: 0.85,
            side: THREE.DoubleSide,
          })
        );
        riftGroup.add(ring);
        riftGroup.add(core);
        riftGroup.position.set(firstVanished.x, firstVanished.y + 2.2, firstVanished.z);
        this.dynamicGroup.add(riftGroup);
        this.corruptionRiftMesh = riftGroup;
        this.corruptionRiftPos = riftGroup.position.clone();
      }
    } else if (id === 'UNKNOWN_CONTACT') {
      if (!this.relicMesh) {
        this.relicMesh = new THREE.Mesh(
          new THREE.IcosahedronGeometry(0.9, 0),
          new THREE.MeshStandardMaterial({
            color: 0xff0055,
            emissive: 0xff0055,
            emissiveIntensity: 1.8,
            roughness: 0.15,
          })
        );
        this.dynamicGroup.add(this.relicMesh);
      }
      this.relicMesh.position.set(0, 2.2, 0);
      this.relicMesh.visible = true;
      this.relicActive = true;
    } else if (id === 'ANOMALY_ECLIPSE') {
      this.vfx.spawnRing(0, 12, 0, 0x7e22ce, 1.0, 26, 0.8);
    } else if (id === 'ABSOLUTE_ZERO') {
      this.absoluteZeroPulseTimer = 3.0;
      this.vfx.spawnRing(0, 0.5, 0, 0x67e8f9, 1.0, 24, 0.7);
    } else if (id === 'ABILITY_INFECTION') {
      const bots = this.fighters.filter((f) => !f.isPlayer && f.alive && !f.isClone);
      if (bots.length > 0) {
        const carrier = bots[Math.floor(Math.random() * bots.length)];
        carrier.infectedTimer = def.duration;
        this.vfx.spawnRing(carrier.x, carrier.y + 1, carrier.z, 0x22c55e, 0.4, 5, 0.4);
      }
    }
  }

  private endDisaster(): void {
    if (!this.activeDisaster) return;
    if (this.activeDisaster === 'ABILITY_ERROR') {
      for (const f of this.fighters) {
        if (!f.isClone && f.originalAnomalyId) {
          f.anomalyId = f.originalAnomalyId;
        }
      }
    } else if (this.activeDisaster === 'CONTAINMENT_BREACH') {
      const idx = this.fighters.findIndex((f) => f.isBoss && f.id === 'breach_boss');
      if (idx >= 0) {
        this.dynamicGroup.remove(this.fighters[idx].root);
        this.fighters.splice(idx, 1);
      }
    } else if (this.activeDisaster === 'WORLD_CORRUPTION' && this.corruptionRiftMesh) {
      this.dynamicGroup.remove(this.corruptionRiftMesh);
      this.corruptionRiftMesh = null;
      this.corruptionRiftPos = null;
    } else if (this.activeDisaster === 'UNKNOWN_CONTACT' && this.relicMesh) {
      this.relicMesh.visible = false;
      this.relicActive = false;
    } else if (this.activeDisaster === 'ABILITY_INFECTION') {
      for (const f of this.fighters) {
        f.infectedTimer = 0;
        f.sealTimer = 0;
      }
    }
    this.activeDisaster = null;
    this.disasterTimer = 0;
    this.events.onDisasterEnd();
  }

  public triggerMiniEvent(id: MiniEventId): void {
    if (this.activeMiniEvent) this.endMiniEvent();
    this.activeMiniEvent = id;
    const def = MINI_EVENTS.find((m) => m.id === id) || MINI_EVENTS[0];
    this.miniEventTimer = def.duration;
    this.events.onMiniEventStart(id);
    this.events.onToast(`ミニイベント発生 // ${def.name}: ${def.desc}`);

    if (id === 'ANOMALY_DROP') {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 1.1, 1.1),
        new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 1.3 })
      );
      const x = (Math.random() - 0.5) * 14;
      const z = (Math.random() - 0.5) * 14;
      mesh.position.set(x, 1.4, z);
      this.dynamicGroup.add(mesh);
      this.miniEventObjects.push({ kind: 'drop', x, y: 1.4, z, mesh });
    } else if (id === 'CRYSTAL_RACE') {
      for (let i = 0; i < 3; i++) {
        const ang = (i / 3) * Math.PI * 2 + Math.random();
        const x = Math.cos(ang) * 9.5;
        const z = Math.sin(ang) * 9.5;
        const mesh = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.65, 0),
          new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 1.6 })
        );
        mesh.position.set(x, 1.6, z);
        this.dynamicGroup.add(mesh);
        this.miniEventObjects.push({ kind: 'crystal', x, y: 1.6, z, mesh });
      }
    } else if (id === 'EMERGENCY_BOSS') {
      this.spawnFighter('mini_boss', 'ALPHA-BREACH // 緊急個体', false, 'A-020', 0, {
        isBoss: true,
        pos: new THREE.Vector3(0, 5, 0),
      });
    } else if (id === 'ANOMALY_SPACE') {
      const mesh = new THREE.Mesh(
        new THREE.TorusGeometry(1.6, 0.14, 10, 28),
        new THREE.MeshBasicMaterial({ color: 0xc084fc })
      );
      const x = (Math.random() - 0.5) * 12;
      const z = (Math.random() - 0.5) * 12;
      mesh.position.set(x, 2.2, z);
      this.dynamicGroup.add(mesh);
      this.miniEventObjects.push({ kind: 'space', x, y: 2.2, z, mesh });
    } else if (id === 'RESEARCH_TARGET') {
      const bots = this.fighters.filter((f) => !f.isPlayer && f.alive && !f.isClone);
      if (bots.length > 0) {
        const tgt = bots[Math.floor(Math.random() * bots.length)];
        tgt.isResearchTarget = true;
        this.vfx.spawnRing(tgt.x, tgt.y + 1, tgt.z, 0x34d399, 0.5, 5, 0.45);
      }
    }
  }

  private endMiniEvent(): void {
    for (const obj of this.miniEventObjects) {
      this.dynamicGroup.remove(obj.mesh);
    }
    this.miniEventObjects = [];
    for (const f of this.fighters) {
      f.isResearchTarget = false;
    }
    const bossIdx = this.fighters.findIndex((f) => f.id === 'mini_boss');
    if (bossIdx >= 0) {
      this.dynamicGroup.remove(this.fighters[bossIdx].root);
      this.fighters.splice(bossIdx, 1);
    }
    this.activeMiniEvent = null;
    this.miniEventTimer = 0;
    this.events.onMiniEventEnd();
  }

  private updateMiniEvent(dt: number): void {
    if (!this.activeMiniEvent) return;
    this.miniEventTimer -= dt;
    for (let i = this.miniEventObjects.length - 1; i >= 0; i--) {
      const obj = this.miniEventObjects[i];
      obj.mesh.rotation.y += dt * 2.5;
      obj.mesh.position.y = obj.y + Math.sin(this.simTime * 3.5 + i) * 0.25;
      for (const f of this.fighters) {
        if (!f.alive || f.isClone) continue;
        const d = Math.hypot(f.x - obj.x, f.y + 1 - obj.y, f.z - obj.z);
        if (d < 2.3) {
          if (obj.kind === 'drop') {
            f.hp = Math.min(f.maxHp, f.hp + 35);
            f.atkBuffMult = Math.max(f.atkBuffMult, 1.25);
            f.atkBuffTimer = Math.max(f.atkBuffTimer, 8.0);
            if (f.isPlayer) {
              this.events.onMasteryXp(f.anomalyId, 35);
              this.events.onToast('異常物品落下ポッドを回収！ HP回復＆攻撃強化');
            }
          } else if (obj.kind === 'crystal') {
            f.hp = Math.min(f.maxHp, f.hp + 20);
            if (f.isPlayer) {
              this.events.onMasteryXp(f.anomalyId, 45);
              this.events.onToast('異常結晶を確保！ マスタリーXP +45');
            }
          } else if (obj.kind === 'space') {
            if (f.isPlayer) {
              this.events.onMasteryXp(f.anomalyId, 60);
              this.events.onToast('異常空間を観測完了！ 研究ボーナス XP +60');
            }
          }
          this.audio.playUnlock();
          this.vfx.spawnRing(obj.x, obj.y, obj.z, 0x38bdf8, 0.4, 4.5, 0.35);
          this.dynamicGroup.remove(obj.mesh);
          this.miniEventObjects.splice(i, 1);
          break;
        }
      }
    }
    if (this.miniEventTimer <= 0 || (this.activeMiniEvent !== 'EMERGENCY_BOSS' && this.activeMiniEvent !== 'RESEARCH_TARGET' && this.miniEventObjects.length === 0)) {
      this.endMiniEvent();
      this.nextMiniEventCountdown = 22 + Math.random() * 14;
    }
  }

  public applyResistance(target: Fighter, category: ResistanceCategory): number {
    const tr = target.resistances[category];
    const mult = tr.stacks === 0 ? 1.0 : tr.stacks === 1 ? 0.75 : tr.stacks === 2 ? 0.5 : 0.25;
    tr.stacks = Math.min(3, tr.stacks + 1);
    tr.resetTimer = 10.0;
    return mult;
  }

  public applySlow(
    target: Fighter,
    rawStrength: number,
    duration: number,
    sourceId: string | null,
    fromDice30 = false
  ): number {
    if (rawStrength <= 0 || duration <= 0) return 0;
    const resMult = this.applyResistance(target, 'slow');
    const effStrength = Math.min(0.85, rawStrength * resMult);
    const effDuration = Math.max(0.8, duration * resMult);
    // Overlap rule: never additively stack, keep stronger slow!
    if (effStrength >= target.slowStrength || target.slowTimer <= 0) {
      target.slowStrength = effStrength;
      target.slowTimer = Math.max(target.slowTimer, effDuration);
      target.slowSourceId = sourceId;
      target.slowFromDice30 = fromDice30;
    } else {
      target.slowTimer = Math.max(target.slowTimer, effDuration * 0.7);
    }
    return effStrength;
  }

  private spawnTelegraph(x: number, y: number, z: number, radius: number, colorHex: number, duration = 0.28): void {
    const mesh = new THREE.Mesh(
      new THREE.RingGeometry(Math.max(0.2, radius * 0.75), radius, 24),
      new THREE.MeshBasicMaterial({
        color: colorHex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.75,
        depthWrite: false,
      })
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, y + 0.08, z);
    this.dynamicGroup.add(mesh);
    this.telegraphs.push({ mesh, life: duration, maxLife: duration });
  }

  private updateTelegraphs(dt: number): void {
    for (let i = this.telegraphs.length - 1; i >= 0; i--) {
      const tf = this.telegraphs[i];
      tf.life -= dt;
      if (tf.life <= 0) {
        this.dynamicGroup.remove(tf.mesh);
        this.telegraphs.splice(i, 1);
      } else {
        const ratio = tf.life / tf.maxLife;
        (tf.mesh.material as THREE.MeshBasicMaterial).opacity = ratio * 0.75;
      }
    }
  }

  public spawnWaterPuddle(ownerId: string, x: number, y: number, z: number, radius = 3.2, life = 14.0): void {
    if (this.waterPuddles.length >= 10) {
      const old = this.waterPuddles.shift();
      if (old) this.dynamicGroup.remove(old.mesh);
    }
    const mesh = buildWaterPuddleMesh(radius);
    mesh.position.set(x, y + 0.06, z);
    this.dynamicGroup.add(mesh);
    this.waterPuddles.push({ ownerId, x, y, z, radius, life, mesh });
  }

  public spawnWaterPuddleAhead(): void {
    const p = this.getPlayer();
    if (!p) return;
    const fx = Math.sin(p.yaw);
    const fz = Math.cos(p.yaw);
    this.spawnWaterPuddle('water_env', p.x + fx * 5.0, p.y, p.z + fz * 5.0, 3.4, 20.0);
    this.events.onToast('水たまりを生成しました（異常融合テスト用）');
  }

  private updateWaterPuddles(dt: number): void {
    for (let i = this.waterPuddles.length - 1; i >= 0; i--) {
      const wp = this.waterPuddles[i];
      wp.life -= dt;
      if (wp.life <= 0) {
        this.dynamicGroup.remove(wp.mesh);
        this.waterPuddles.splice(i, 1);
      }
    }
  }

  public summonBathtub(
    owner: Fighter,
    x: number,
    y: number,
    z: number,
    temp: number,
    awakened: boolean,
    isFusionUnlock = false
  ): void {
    // Replace existing normal bathtub owned by same fighter (unless fusion unlock tub)
    if (!isFusionUnlock) {
      for (let i = this.bathtubs.length - 1; i >= 0; i--) {
        if (this.bathtubs[i].ownerId === owner.id && !this.bathtubs[i].isFusionUnlock) {
          this.dynamicGroup.remove(this.bathtubs[i].mesh);
          this.bathtubs.splice(i, 1);
        }
      }
    }

    const mesh = buildBathtubMesh(temp, awakened, isFusionUnlock);
    mesh.position.set(x, y, z);
    this.dynamicGroup.add(mesh);

    const radius = isFusionUnlock ? 2.5 : (awakened ? 6.8 : 4.2);
    const life = isFusionUnlock ? 25.0 : (awakened ? 12.0 : 8.0);
    const tub: ActiveBathtub = {
      id: `tub_${Date.now()}_${Math.random()}`,
      ownerId: owner.id,
      x, y, z,
      temp,
      awakened,
      isFusionUnlock,
      radius,
      life,
      maxLife: life,
      tickAccum: 0,
      slowedTargets: new Set(),
      mesh,
    };
    this.bathtubs.push(tub);

    if (isFusionUnlock) {
      this.audio.playFusion();
      this.vfx.spawnRing(x, y + 0.5, z, 0xc084fc, 0.5, 7.5, 0.65);
      this.vfx.spawnBurst(x, y + 1.0, z, 0x38bdf8, 28, 10, 1.3, 0.7);
      this.events.onToast('異常融合発生！ 異常な浴槽が出現 — 触れて隠し異常物品を解放！');
      return;
    }

    if (owner.isPlayer) {
      this.events.onBathQuestProgress('temp_seen', temp);
      if (temp === 100) this.events.onBathQuestProgress('boil_100', 1);
      this.events.onMasteryXp('A-X07', 12);
    }

    const col = getBathColorForTemp(temp);
    this.vfx.spawnRing(x, y + 0.3, z, col, 0.5, radius, 0.45);
    this.vfx.spawnFloatingText(x, y + 2.4, z, `水温 ${temp}℃`, temp === 100 ? '#ff0044' : temp <= 20 ? '#60d5ff' : temp >= 36 && temp <= 42 ? '#34d399' : '#fbbf24');

    // 100℃ Instant Explosion!
    if (temp === 100) {
      this.audio.playHit(true);
      this.vfx.addShake(0.9);
      this.vfx.spawnRing(x, y + 0.8, z, 0xff0044, 0.6, radius + 3.5, 0.55);
      this.vfx.spawnBurst(x, y + 1.2, z, 0xff4500, 36, 15, 1.4, 0.65);
      let multiExplodeKills = 0;
      for (const t of this.fighters) {
        if (!t.alive || t.phaseOutTimer > 0 || t.phaseSafeTimer > 0) continue;
        const dx = t.x - x;
        const dz = t.z - z;
        const dist = Math.hypot(dx, dz);
        if (dist <= radius + 2.0) {
          const nx = dist > 0.1 ? dx / dist : 1;
          const nz = dist > 0.1 ? dz / dist : 0;
          const wasAlive = t.alive;
          this.applyHit(owner, t, 40, 24, nx, 0.72, nz, 'A-X07', false, 'bath_explode');
          if (wasAlive && !t.alive && t.id !== owner.id) multiExplodeKills++;
        }
      }
      if (owner.isPlayer && multiExplodeKills >= 5) {
        this.events.onBathQuestProgress('explode_5ko', 1);
      }
      // Destroy exploding bathtub after brief visual
      tub.life = 0.6;
    }
  }

  public chooseBathTemp(index: 0 | 1): void {
    if (!this.pendingBathChoice || !this.pendingBathChoice.active) return;
    const c = this.pendingBathChoice;
    this.pendingBathChoice = null;
    const owner = this.fighters.find((f) => f.id === c.ownerId);
    if (!owner || !owner.alive) return;
    const picked = index === 0 ? c.tempA : c.tempB;
    this.summonBathtub(owner, c.x, c.y, c.z, picked, true, false);
    if (owner.isPlayer) {
      this.events.onToast(`温泉ガチャ選択：${picked}℃ の浴槽を展開！`);
    }
  }

  private updateBathtubs(dt: number): void {
    if (this.pendingBathChoice && this.pendingBathChoice.active) {
      this.pendingBathChoice.remaining -= dt;
      if (this.pendingBathChoice.remaining <= 0) {
        this.chooseBathTemp(0);
      }
    }

    for (let i = this.bathtubs.length - 1; i >= 0; i--) {
      const tub = this.bathtubs[i];
      tub.life -= dt;

      if (tub.isFusionUnlock) {
        tub.mesh.rotation.y += dt * 0.9;
        const p = this.getPlayer();
        if (p && p.alive && Math.hypot(p.x - tub.x, p.z - tub.z) < 2.6) {
          this.events.onUnlockAnomaly('A-X07');
          this.events.onFusionDiscovered('FUSION_DICE_WATER');
          this.dynamicGroup.remove(tub.mesh);
          this.bathtubs.splice(i, 1);
          continue;
        }
      } else {
        // Temperature particle effects (ice / steam / boiling)
        if (Math.random() < dt * 7) {
          if (tub.temp <= 20) {
            this.vfx.spawnBurst(tub.x + (Math.random() - 0.5) * 2, tub.y + 0.9, tub.z + (Math.random() - 0.5) * 1.4, 0x67e8f9, 2, 2.2, 0.55, 0.5);
          } else if (tub.temp >= 36) {
            const pCol = tub.temp >= 71 ? 0xff4500 : tub.temp >= 43 ? 0xfbbf24 : 0xeef2f7;
            this.vfx.spawnBurst(tub.x + (Math.random() - 0.5) * 2, tub.y + 1.0, tub.z + (Math.random() - 0.5) * 1.4, pCol, 2, 2.8, 0.65, 0.65);
          }
        }

        // Apply temperature effects once per second (applies to BOTH self and others!)
        tub.tickAccum += dt;
        if (tub.tickAccum >= 1.0 && tub.temp < 100) {
          tub.tickAccum -= 1.0;
          const owner = this.fighters.find((f) => f.id === tub.ownerId) ?? null;
          for (const f of this.fighters) {
            if (!f.alive || f.phaseOutTimer > 0 || f.phaseSafeTimer > 0) continue;
            const d = Math.hypot(f.x - tub.x, f.z - tub.z);
            if (d <= tub.radius && Math.abs(f.y - tub.y) < 3.0) {
              if (tub.temp <= 10) {
                this.applySlow(f, 0.5, 1.5, tub.ownerId, false);
                if (owner?.isPlayer && f.id !== owner.id && !tub.slowedTargets.has(f.id)) {
                  tub.slowedTargets.add(f.id);
                  this.events.onBathQuestProgress('cold_slow', 1);
                }
              } else if (tub.temp <= 20) {
                this.applySlow(f, 0.3, 1.5, tub.ownerId, false);
              } else if (tub.temp >= 36 && tub.temp <= 42) {
                const before = f.hp;
                f.hp = Math.min(f.maxHp, f.hp + 5);
                const healed = Math.max(0, f.hp - before);
                if (healed > 0) {
                  this.vfx.spawnFloatingText(f.x, f.y + 2.1, f.z, `+${Math.round(healed)} HP`, '#34d399');
                  if (owner?.isPlayer && f.id !== owner.id) {
                    this.events.onBathQuestProgress('heal_others', Math.round(healed));
                  }
                }
              } else if (tub.temp >= 43 && tub.temp <= 50) {
                this.applyHit(owner, f, 2, 2, 0, 0.1, 0, 'A-X07', false);
              } else if (tub.temp >= 51 && tub.temp <= 70) {
                this.applyHit(owner, f, 5, 3, 0, 0.15, 0, 'A-X07', false);
              } else if (tub.temp >= 71 && tub.temp <= 99) {
                this.applyHit(owner, f, 10, 4, 0, 0.2, 0, 'A-X07', false);
              }
            }
          }
        }
      }

      if (tub.life <= 0) {
        this.dynamicGroup.remove(tub.mesh);
        this.bathtubs.splice(i, 1);
      }
    }
  }

  public step(dt: number, input: PlayerInputState, onlineInputs?: Map<string, PlayerInputState>): void {
    if (!this.map) return;

    if (this.vfx.hitstopTimer > 0) return;
    const scaledDt = this.vfx.slowMoTimer > 0 ? dt * 0.35 : dt;
    this.simTime += scaledDt;

    // Free Battle disaster events & mini-events
    if (this.mode === 'FREE_BATTLE') {
      if (this.activeDisaster) {
        this.disasterTimer -= scaledDt;
        if (this.activeDisaster === 'ABSOLUTE_ZERO') {
          this.absoluteZeroPulseTimer -= scaledDt;
          if (this.absoluteZeroPulseTimer <= 0) {
            this.absoluteZeroPulseTimer = 4.5;
            for (const f of this.fighters) {
              if (f.alive) this.applySlow(f, 0.3, 2.2, null, false);
            }
          }
        }
        if (this.disasterTimer <= 0) {
          this.endDisaster();
          this.nextDisasterCountdown = 28 + Math.random() * 14;
        }
      } else {
        this.nextDisasterCountdown -= scaledDt;
        if (this.nextDisasterCountdown <= 0) {
          const pick = DISASTERS[Math.floor(Math.random() * DISASTERS.length)];
          this.triggerDisaster(pick.id);
        }
      }

      if (this.activeMiniEvent) {
        this.updateMiniEvent(scaledDt);
      } else {
        this.nextMiniEventCountdown -= scaledDt;
        if (this.nextMiniEventCountdown <= 0) {
          const pick = MINI_EVENTS[Math.floor(Math.random() * MINI_EVENTS.length)];
          this.triggerMiniEvent(pick.id);
        }
      }
    } else {
      if (this.activeDisaster) {
        this.disasterTimer -= scaledDt;
        if (this.disasterTimer <= 0) this.endDisaster();
      }
      if (this.activeMiniEvent) {
        this.updateMiniEvent(scaledDt);
      }
    }

    // Reverse City gravity cycle
    if (this.map.gravityCycle) {
      this.gravityShiftTimer -= scaledDt;
      if (this.gravityShiftTimer <= 0) {
        this.gravityShiftTimer = 14;
        this.gravityPhase = (this.gravityPhase + 1) % 4;
        if (this.gravityPhase === 0) {
          this.globalGravity.set(0, -24, 0);
          this.events.onToast('REVERSE CITY: 標準重力へ復帰');
        } else if (this.gravityPhase === 1) {
          this.globalGravity.set(0, -10.5, 0);
          this.events.onToast('REVERSE CITY: 低重力位相へ移行');
        } else if (this.gravityPhase === 2) {
          this.globalGravity.set(7.5, -20, 0);
          this.events.onToast('REVERSE CITY: 東方向へ重力傾斜');
        } else {
          this.globalGravity.set(-7.5, -20, 0);
          this.events.onToast('REVERSE CITY: 西方向へ重力傾斜');
        }
      }
    } else if (this.activeDisaster === 'GRAVITY_COLLAPSE') {
      this.globalGravity.set(0, -8.5, 0);
    } else {
      this.globalGravity.set(0, -24, 0);
    }

    this.updatePlatforms(scaledDt);
    this.updateRelic(scaledDt);
    this.updatePortals(scaledDt);
    this.updateZones(scaledDt);
    this.updateWaterPuddles(scaledDt);
    this.updateBathtubs(scaledDt);
    this.updateTelegraphs(scaledDt);
    this.updateTethers(scaledDt);
    this.updateProjectiles(scaledDt);
    this.updateSlashEffects(scaledDt);

    // Check WORLD_CORRUPTION Void Rift entry (requires A-008 存在しない立方体)
    if (this.corruptionRiftMesh && this.corruptionRiftPos) {
      this.corruptionRiftMesh.rotation.z += scaledDt * 2.2;
      this.corruptionRiftMesh.rotation.y += scaledDt * 1.1;
      const p = this.getPlayer();
      if (p && p.alive && p.anomalyId === 'A-008') {
        const d = Math.hypot(p.x - this.corruptionRiftPos.x, p.y + 1 - this.corruptionRiftPos.y, p.z - this.corruptionRiftPos.z);
        if (d < 3.4) {
          this.events.onEnterVoidRift();
          return;
        }
      }
    }

    // Update Void Warden Boss if in BOSS_RIFT
    if (this.voidWarden.active) {
      const p = this.getPlayer();
      if (p) {
        this.voidWarden.update(scaledDt, p.x, p.y, p.z, p.alive);
      }
    }

    for (let i = this.fighters.length - 1; i >= 0; i--) {
      const f = this.fighters[i];
      if (f.isClone) {
        f.cloneLife -= scaledDt;
        if (f.cloneLife <= 0 || !f.alive) {
          this.vfx.spawnBurst(f.x, f.y + 1, f.z, 0xa3a9b3, 12, 6);
          this.dynamicGroup.remove(f.root);
          this.fighters.splice(i, 1);
          continue;
        }
      }
      this.updateFighter(f, scaledDt, f.isPlayer ? (onlineInputs ? onlineInputs.get(f.id) ?? input : input) : null);
    }
  }

  private updateSlashEffects(dt: number): void {
    for (let i = this.slashEffects.length - 1; i >= 0; i--) {
      const sl = this.slashEffects[i];
      sl.life -= dt;
      if (sl.life <= 0) {
        this.dynamicGroup.remove(sl.mesh);
        this.slashEffects.splice(i, 1);
        continue;
      }
      const alpha = Math.max(0, sl.life / sl.maxLife);
      sl.mesh.scale.setScalar(1 + (1 - alpha) * 0.14);
      sl.mesh.traverse((c) => {
        const m = c as THREE.Mesh;
        if (m.isMesh && m.material && 'opacity' in m.material) {
          (m.material as THREE.MeshBasicMaterial).opacity = alpha * 0.92;
        }
      });
    }
  }

  private spawnSlashEffect(x: number, y: number, z: number, yaw: number, width: number, length: number, isX: boolean): void {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;
    const mat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    if (isX) {
      const diag = Math.hypot(width, length);
      const ang = Math.atan2(width, length);
      const bladeA = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, diag), mat);
      bladeA.rotation.y = ang;
      const bladeB = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, diag), mat.clone());
      bladeB.rotation.y = -ang;
      const core = new THREE.Mesh(new THREE.BoxGeometry(width, 0.04, length), new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
      }));
      g.add(bladeA, bladeB, core);
    } else {
      const arc = new THREE.Mesh(new THREE.BoxGeometry(width, 0.12, 0.26), mat);
      arc.rotation.z = 0.25;
      g.add(arc);
    }
    this.dynamicGroup.add(g);
    this.slashEffects.push({ mesh: g, life: 0.28, maxLife: 0.28 });
  }

  private updatePlatforms(dt: number): void {
    if (!this.map) return;
    const beacon = this.map.group.getObjectByName('hiddenBeaconRing');
    if (beacon) beacon.rotation.y += dt * 1.6;

    for (const p of this.map.platforms) {
      if (p.erasedTimer > 0) p.erasedTimer = Math.max(0, p.erasedTimer - dt);
      if (p.corruptedTimer > 0) p.corruptedTimer = Math.max(0, p.corruptedTimer - dt);
      if (p.mesh) {
        p.mesh.visible = p.erasedTimer <= 0 && p.corruptedTimer <= 0;
      }
    }

    for (let i = this.chalkPlatforms.length - 1; i >= 0; i--) {
      const cp = this.chalkPlatforms[i];
      if (cp.erasedTimer > 0) cp.erasedTimer = Math.max(0, cp.erasedTimer - dt);
      cp.tempLife = (cp.tempLife ?? 0) - dt;
      if (cp.tempLife <= 0) {
        if (cp.mesh) this.dynamicGroup.remove(cp.mesh);
        this.chalkPlatforms.splice(i, 1);
      } else if (cp.mesh) {
        cp.mesh.visible = cp.erasedTimer <= 0;
      }
    }
  }

  private updateRelic(dt: number): void {
    if (!this.relicActive || !this.relicMesh) return;
    this.relicMesh.rotation.y += dt * 2.2;
    this.relicMesh.rotation.x += dt * 1.4;
    this.relicMesh.position.y = 2.2 + Math.sin(this.simTime * 3) * 0.35;

    for (const f of this.fighters) {
      if (!f.alive || f.isClone) continue;
      const dx = f.x - this.relicMesh.position.x;
      const dy = f.y + 1 - this.relicMesh.position.y;
      const dz = f.z - this.relicMesh.position.z;
      if (dx * dx + dy * dy + dz * dz < 4.2) {
        this.relicActive = false;
        this.relicMesh.visible = false;
        const hiddenIds = ['A-X01', 'A-X02', 'A-X03', 'A-X04', 'A-X05'];
        const granted = hiddenIds[Math.floor(Math.random() * hiddenIds.length)];
        f.anomalyId = granted;
        f.abilityCd = 0;
        this.vfx.spawnRing(f.x, f.y + 0.5, f.z, 0xff0055, 0.5, 7, 0.5);
        this.audio.playUnlock();
        this.events.onToast(`${f.name} が未確認異常 [${ANOMALY_MAP[granted].name}] を取得！`);
        break;
      }
    }
  }

  private updatePortals(dt: number): void {
    for (let i = this.portals.length - 1; i >= 0; i--) {
      const pr = this.portals[i];
      pr.life -= dt;
      pr.meshA.rotation.z += dt * 2.4;
      pr.meshB.rotation.z -= dt * 2.4;
      if (pr.life <= 0) {
        this.dynamicGroup.remove(pr.meshA);
        this.dynamicGroup.remove(pr.meshB);
        this.portals.splice(i, 1);
      }
    }
  }

  private updateZones(dt: number): void {
    for (let i = this.zones.length - 1; i >= 0; i--) {
      const z = this.zones[i];
      z.life -= dt;
      if (z.kind === 'singularity') {
        z.mesh.rotation.y += dt * 5;
        z.mesh.rotation.x += dt * 3;
      }
      if (z.life <= 0) {
        if (z.kind === 'singularity') {
          this.vfx.spawnRing(z.x, z.y, z.z, 0xff3864, 0.5, z.radius, 0.45);
          this.vfx.spawnBurst(z.x, z.y, z.z, 0xff3864, 24, 14, 1.3);
          this.audio.playHit(true);
          const owner = this.fighters.find((f) => f.id === z.ownerId);
          for (const target of this.fighters) {
            if (!target.alive || target.id === z.ownerId) continue;
            const dx = target.x - z.x;
            const dz = target.z - z.z;
            const dist = Math.hypot(dx, dz);
            if (dist < z.radius * 0.78) {
              const nx = dist > 0.1 ? dx / dist : 1;
              const nz = dist > 0.1 ? dz / dist : 0;
              const boost = z.radius > 14 ? 1.4 : 1.0;
              this.applyHit(owner ?? null, target, 18 * boost, 22 * boost, nx, 0.65, nz, 'A-X02', false);
            }
          }
        }
        this.dynamicGroup.remove(z.mesh);
        this.zones.splice(i, 1);
      }
    }
  }

  private updateTethers(dt: number): void {
    for (let i = this.tethers.length - 1; i >= 0; i--) {
      const t = this.tethers[i];
      t.life -= dt;
      const a = this.fighters.find((f) => f.id === t.aId && f.alive);
      const b = this.fighters.find((f) => f.id === t.bId && f.alive);
      if (t.life <= 0 || !a || !b) {
        this.dynamicGroup.remove(t.line);
        this.tethers.splice(i, 1);
        continue;
      }
      const posAttr = t.line.geometry.getAttribute('position') as THREE.BufferAttribute;
      posAttr.setXYZ(0, a.x, a.y + 1.1, a.z);
      posAttr.setXYZ(1, b.x, b.y + 1.1, b.z);
      posAttr.needsUpdate = true;

      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dz = b.z - a.z;
      const dist = Math.hypot(dx, dy, dz);
      if (dist > t.maxDist && dist > 0.01) {
        const pull = (dist - t.maxDist) * 18 * dt;
        const nx = dx / dist;
        const ny = dy / dist;
        const nz = dz / dist;
        a.vx += nx * pull;
        a.vy += ny * pull * 0.5;
        a.vz += nz * pull;
        b.vx -= nx * pull;
        b.vy -= ny * pull * 0.5;
        b.vz -= nz * pull;
      }
    }
  }

  private spawnBossProjectile(
    ox: number, oy: number, oz: number,
    dirX: number, dirY: number, dirZ: number,
    speed: number, damage: number, knockback: number
  ): void {
    for (const p of this.projectiles) {
      if (!p.active) {
        p.active = true;
        p.ownerId = 'void_warden_boss';
        p.anomalyId = 'A-X06';
        p.kind = 'boss_void';
        p.x = ox + dirX * 2.2;
        p.y = oy;
        p.z = oz + dirZ * 2.2;
        p.vx = dirX * speed;
        p.vy = dirY * speed;
        p.vz = dirZ * speed;
        p.damage = damage;
        p.knockback = knockback;
        p.life = 3.2;
        p.traveled = 0;
        p.maxDist = 48;
        p.batchId = 0;
        p.wasInteracted = false;
        p.reflectCount = 0;
        p.portalCooldown = 0;
        p.mesh.position.set(p.x, p.y, p.z);
        p.mesh.scale.setScalar(1.25);
        const mat = p.mesh.material as THREE.MeshStandardMaterial;
        mat.color.setHex(0xffffff);
        mat.emissive.setHex(0xd8b4fe);
        p.mesh.visible = true;
        return;
      }
    }
  }

  private deactivateProjectile(p: Projectile): void {
    p.active = false;
    p.mesh.visible = false;
    p.diceModelNormal.visible = false;
    p.diceModelAwk.visible = false;
  }

  private spawnProjectile(
    owner: Fighter,
    anomalyId: string,
    kind: Projectile['kind'],
    dirX: number,
    dirY: number,
    dirZ: number,
    speed: number,
    damage: number,
    knockback: number,
    colorHex: number,
    reflectCount = 0,
    opts?: {
      ox?: number;
      oy?: number;
      oz?: number;
      life?: number;
      maxDist?: number;
      batchId?: number;
      scale?: number;
      diceSlowPct?: number;
      bathTemp?: number;
    }
  ): void {
    for (const p of this.projectiles) {
      if (!p.active) {
        p.active = true;
        p.ownerId = owner.id;
        p.anomalyId = anomalyId;
        p.kind = kind;
        p.x = opts?.ox ?? (owner.x + dirX * 1.1);
        p.y = opts?.oy ?? (owner.y + 1.15);
        p.z = opts?.oz ?? (owner.z + dirZ * 1.1);
        p.vx = dirX * speed;
        p.vy = dirY * speed;
        p.vz = dirZ * speed;
        p.damage = damage;
        p.knockback = knockback;
        p.life = opts?.life ?? 2.6;
        p.traveled = 0;
        p.maxDist = opts?.maxDist ?? 999;
        p.batchId = opts?.batchId ?? 0;
        p.wasInteracted = reflectCount > 0;
        p.reflectCount = reflectCount;
        p.portalCooldown = 0;
        p.diceSlowPct = opts?.diceSlowPct ?? 0;
        p.fusionChecked = false;
        p.bathTemp = opts?.bathTemp ?? 30;
        p.gravityBoosted = false;

        const isDiceNormal = kind === 'dice_normal';
        const isDiceAwk = kind === 'dice_awk';
        p.mesh.position.set(p.x, p.y, p.z);
        p.mesh.scale.setScalar(opts?.scale ?? 1.0);
        const mat = p.mesh.material as THREE.MeshStandardMaterial;
        mat.color.setHex(colorHex);
        mat.emissive.setHex(colorHex);
        p.mesh.visible = !isDiceNormal && !isDiceAwk;

        p.diceModelNormal.position.set(p.x, p.y, p.z);
        p.diceModelNormal.visible = isDiceNormal;
        p.diceModelAwk.position.set(p.x, p.y, p.z);
        p.diceModelAwk.visible = isDiceAwk;
        return;
      }
    }
  }

  private updateProjectiles(dt: number): void {
    for (const p of this.projectiles) {
      if (!p.active) continue;
      p.life -= dt;
      if (p.portalCooldown > 0) p.portalCooldown -= dt;
      if (p.life <= 0) {
        this.deactivateProjectile(p);
        continue;
      }

      for (const z of this.zones) {
        if (z.kind === 'singularity') {
          const dx = z.x - p.x;
          const dy = z.y - p.y;
          const dz = z.z - p.z;
          const d = Math.hypot(dx, dy, dz);
          if (d < z.radius && d > 0.3) {
            p.vx += (dx / d) * 32 * dt;
            p.vy += (dy / d) * 32 * dt;
            p.vz += (dz / d) * 32 * dt;
          }
        } else if (
          z.kind === 'gravity' &&
          !p.gravityBoosted &&
          (p.kind === 'star' || p.kind === 'star_awk' || p.kind === 'crystal')
        ) {
          const d = Math.hypot(p.x - z.x, p.z - z.z);
          if (d < z.radius) {
            p.gravityBoosted = true;
            p.wasInteracted = true;
            p.damage *= 1.5;
            p.knockback *= 1.5;
            p.vx *= 1.3;
            p.vz *= 1.3;
            p.mesh.scale.multiplyScalar(1.35);
            const mat = p.mesh.material as THREE.MeshStandardMaterial;
            mat.emissive.setHex(0xc084fc);
            this.vfx.spawnRing(p.x, p.y, p.z, 0xc084fc, 0.3, 3.2, 0.3);
            this.events.onInteraction('咆哮のナイフ × 重力の石：重力星弾');
            this.events.onFusionDiscovered('FUSION_KNIFE_GRAVITY');
          }
        }
      }

      const stepX = p.vx * dt;
      const stepY = p.vy * dt;
      const stepZ = p.vz * dt;
      const stepDist = Math.hypot(stepX, stepY, stepZ);

      if (p.kind === 'star_awk' && p.traveled >= p.maxDist) {
        p.vx *= 0.85;
        p.vy *= 0.85;
        p.vz *= 0.85;
      } else {
        p.x += stepX;
        p.y += stepY;
        p.z += stepZ;
        p.traveled += stepDist;
        if (p.kind === 'crystal' && p.traveled >= p.maxDist) {
          this.deactivateProjectile(p);
          continue;
        }
      }

      if (p.kind === 'dice_normal') {
        p.diceModelNormal.position.set(p.x, p.y, p.z);
        p.diceModelNormal.rotation.x += dt * 11;
        p.diceModelNormal.rotation.y += dt * 14;
      } else if (p.kind === 'dice_awk') {
        p.diceModelAwk.position.set(p.x, p.y, p.z);
        p.diceModelAwk.rotation.x += dt * 13;
        p.diceModelAwk.rotation.y += dt * 16;
      } else {
        p.mesh.position.set(p.x, p.y, p.z);
        p.mesh.rotation.y += dt * 8;
        p.mesh.rotation.x += dt * 5;
      }

      // FUSION_DICE_WATER: Awakened Destiny Dice E contacts Water Puddle -> 1D100 Fusion Roll (once per thrown die!)
      if (p.kind === 'dice_awk' && !p.fusionChecked && this.waterPuddles.length > 0) {
        for (const wp of this.waterPuddles) {
          const dist2D = Math.hypot(p.x - wp.x, p.z - wp.z);
          if (dist2D <= wp.radius + 0.5 && Math.abs(p.y - wp.y) < 2.6) {
            p.fusionChecked = true;
            const fusionRoll = Math.floor(Math.random() * 100) + 1;
            this.vfx.spawnRing(wp.x, wp.y + 0.25, wp.z, 0xc084fc, 0.4, 4.0, 0.4);
            this.vfx.spawnFloatingText(
              wp.x, wp.y + 2.2, wp.z,
              `融合抽選 1D100: ${fusionRoll}`,
              fusionRoll === 100 ? '#facc15' : '#c084fc'
            );
            const owner = this.fighters.find((f) => f.id === p.ownerId);
            if (fusionRoll === 100 && owner) {
              this.audio.playDiceCrit100();
              this.summonBathtub(owner, wp.x, wp.y, wp.z, 100, false, true);
              this.events.onFusionDiscovered('FUSION_DICE_WATER');
            } else if (owner?.isPlayer) {
              this.events.onToast(`異常融合抽選 (覚醒ダイス×水たまり): 出目 ${fusionRoll} (100で異常な浴槽が出現)`);
            }
            break;
          }
        }
      }

      if (p.portalCooldown <= 0) {
        for (const pr of this.portals) {
          const dA = Math.hypot(p.x - pr.a.x, p.y - pr.a.y, p.z - pr.a.z);
          const dB = Math.hypot(p.x - pr.b.x, p.y - pr.b.y, p.z - pr.b.z);
          if (dA < 1.8) {
            p.x = pr.b.x; p.y = pr.b.y; p.z = pr.b.z;
            p.vx *= 1.25; p.vz *= 1.25; p.portalCooldown = 0.45;
            p.wasInteracted = true;
            this.vfx.spawnRing(pr.b.x, pr.b.y, pr.b.z, 0x3ec8ff, 0.4, 3.0, 0.3);
            this.events.onInteraction('扉 × 飛び道具：加速転送');
            break;
          } else if (dB < 1.8) {
            p.x = pr.a.x; p.y = pr.a.y; p.z = pr.a.z;
            p.vx *= 1.25; p.vz *= 1.25; p.portalCooldown = 0.45;
            p.wasInteracted = true;
            this.vfx.spawnRing(pr.a.x, pr.a.y, pr.a.z, 0x3ec8ff, 0.4, 3.0, 0.3);
            this.events.onInteraction('扉 × 飛び道具：加速転送');
            break;
          }
        }
      }

      // Check collision with Void Warden Boss
      if (this.voidWarden.active && p.ownerId !== 'void_warden_boss') {
        const bdx = this.voidWarden.x - p.x;
        const bdy = this.voidWarden.y + 2.4 - p.y;
        const bdz = this.voidWarden.z - p.z;
        const hitR = this.voidWarden.hitRadius + 0.65;
        if (bdx * bdx + bdy * bdy + bdz * bdz < hitR * hitR) {
          this.voidWarden.applyDamage(p.damage);
          this.vfx.spawnBurst(p.x, p.y, p.z, 0xffffff, 8, 7, 0.9, 0.25);
          this.vfx.spawnFloatingText(p.x, p.y + 0.8, p.z, `-${Math.round(p.damage)}`, '#ffffff');
          this.audio.playHit(false);
          if (p.batchId > 0 && p.kind === 'star') {
            const cnt = (this.starBatchHits.get(p.batchId) ?? 0) + 1;
            this.starBatchHits.set(p.batchId, cnt);
            if (cnt === 3) this.events.onStarTripleHit();
          }
          this.deactivateProjectile(p);
          continue;
        }
      }

      for (const f of this.fighters) {
        if (!f.alive || f.id === p.ownerId || f.phaseOutTimer > 0 || f.phaseSafeTimer > 0) continue;
        const dx = f.x - p.x;
        const dy = f.y + 1.0 - p.y;
        const dz = f.z - p.z;
        if (dx * dx + dy * dy + dz * dz < 1.55 * 1.55) {
          // FUSION_MIRROR_MIRROR: Max 30 reflections!
          if (f.reflectTimer > 0 && p.reflectCount < 30) {
            p.reflectCount++;
            p.wasInteracted = true;
            p.ownerId = f.id;
            p.vx = -p.vx * 1.12;
            p.vz = -p.vz * 1.12;
            p.damage = Math.min(60, p.damage * 1.12);
            p.knockback = Math.min(44, p.knockback * 1.1);
            p.life = 2.6;
            this.audio.playAbility('A-002');
            this.vfx.spawnRing(f.x, f.y + 1.1, f.z, 0x8ce0ff, 0.5, 4.2, 0.3);
            this.vfx.spawnFloatingText(f.x, f.y + 2.1, f.z, `REFLECT x${p.reflectCount}`, '#8ce0ff');
            if (p.reflectCount >= 2) {
              this.events.onInteraction(`鏡 × 鏡：連続反射 (${p.reflectCount}連鎖)`);
              this.events.onFusionDiscovered('FUSION_MIRROR_MIRROR');
            }
            if (f.isPlayer) {
              this.events.onReflectHit(f.anomalyId);
            }
            if (f.isPlayer || p.reflectCount >= 1) {
              this.events.onReflectChain(p.reflectCount);
            }
            if (p.reflectCount >= 10) {
              this.events.onUnlockAnomaly('A-X01');
            }
            if (p.reflectCount >= 30) {
              // Overheat explosion at 30 reflection limit
              this.vfx.spawnRing(f.x, f.y + 1, f.z, 0xff0055, 0.8, 12, 0.55);
              this.vfx.addShake(0.8);
              this.events.onToast('鏡面連鎖上限(30回)到達！ 臨界反射爆発！');
              this.deactivateProjectile(p);
              break;
            }
            if (f.reflectMulti && p.reflectCount <= 6) {
              const spd = Math.hypot(p.vx, p.vz);
              const baseAng = Math.atan2(p.vx, p.vz);
              for (const off of [-0.35, 0.35]) {
                this.spawnProjectile(
                  f, f.anomalyId, 'mirror_bolt',
                  Math.sin(baseAng + off), 0, Math.cos(baseAng + off),
                  spd, p.damage * 0.8, p.knockback * 0.85, 0x9ef0ff, p.reflectCount
                );
              }
            }
            break;
          }

          if (f.umbrellaTimer > 0 && p.vy < -1.5) {
            this.deactivateProjectile(p);
            this.vfx.spawnBurst(f.x, f.y + 2.1, f.z, 0xaad8ff, 8, 5);
            this.vfx.spawnFloatingText(f.x, f.y + 2.4, f.z, 'BLOCKED', '#aad8ff');
            break;
          }

          const attacker = this.fighters.find((a) => a.id === p.ownerId) ?? null;
          const spd = Math.hypot(p.vx, p.vz) || 1;
          const hitTag = (p.kind === 'star' || p.kind === 'star_awk' || p.kind === 'crystal') && p.wasInteracted
            ? 'star_interact'
            : 'normal';
          this.applyHit(attacker, f, p.damage, p.knockback, p.vx / spd, 0.45, p.vz / spd, p.anomalyId, false, hitTag);

          if (p.batchId > 0 && p.kind === 'star' && attacker?.isPlayer) {
            const cnt = (this.starBatchHits.get(p.batchId) ?? 0) + 1;
            this.starBatchHits.set(p.batchId, cnt);
            if (cnt === 3) this.events.onStarTripleHit();
          }

          if (p.kind === 'balloon') {
            if (f.umbrellaTimer > 0) {
              f.vy = Math.max(f.vy, 14.5);
              f.spdBuffMult = Math.max(f.spdBuffMult, 1.35);
              f.spdBuffTimer = Math.max(f.spdBuffTimer, 4.0);
              this.events.onFusionDiscovered('FUSION_UMBRELLA_WIND');
              this.events.onInteraction('透明な傘 × 上昇気流：成層圏グライド');
            } else {
              f.zeroGTimer = 4.2;
              f.vy = Math.max(f.vy, 6.5);
              this.vfx.spawnFloatingText(f.x, f.y + 2.2, f.z, '無重力化', '#dfe8f2');
            }
          } else if (p.kind === 'remote') {
            const res = this.applyResistance(f, 'invert');
            f.invertControlTimer = Math.max(0.9, 4.5 * res);
            if (attacker?.isAwakened) {
              f.vx = -f.vx * 1.3;
              f.vz = -f.vz * 1.3;
            }
            this.vfx.spawnFloatingText(f.x, f.y + 2.2, f.z, `操作反転 (${Math.round(res * 100)}%)`, '#ff4d6d');
          } else if (p.kind === 'dice_normal' || p.kind === 'dice_awk') {
            if (p.diceSlowPct > 0) {
              const isNormal30 = p.kind === 'dice_normal' && p.diceSlowPct === 30;
              const eff = this.applySlow(f, p.diceSlowPct / 100, 5.0, p.ownerId, isNormal30);
              this.vfx.spawnFloatingText(
                f.x, f.y + 2.3, f.z,
                `鈍足 -${Math.round(eff * 100)}% (抽選${p.diceSlowPct}%)`,
                '#c084fc'
              );
            } else {
              this.vfx.spawnFloatingText(f.x, f.y + 2.3, f.z, '鈍足 0% (効果なし)', '#9aa5b4');
            }
          } else if (p.kind === 'bath_wave') {
            const t = p.bathTemp;
            if (t <= 10) {
              this.applySlow(f, 0.5, 4.0, p.ownerId, false);
              this.vfx.spawnFloatingText(f.x, f.y + 2.3, f.z, `氷水 ${t}℃ 鈍足50%`, '#60d5ff');
            } else if (t <= 20) {
              this.applySlow(f, 0.3, 4.0, p.ownerId, false);
              this.vfx.spawnFloatingText(f.x, f.y + 2.3, f.z, `冷水 ${t}℃ 鈍足30%`, '#38bdf8');
            } else if (t >= 36 && t <= 42) {
              f.hp = Math.min(f.maxHp, f.hp + 12);
              this.vfx.spawnFloatingText(f.x, f.y + 2.3, f.z, `適温 ${t}℃ +12HP`, '#34d399');
            } else if (t >= 43) {
              const extraDmg = t >= 71 ? 16 : t >= 51 ? 10 : 5;
              this.applyHit(attacker, f, extraDmg, 10, p.vx / spd, 0.35, p.vz / spd, 'A-X07', false);
              this.vfx.spawnFloatingText(f.x, f.y + 2.5, f.z, `熱湯 ${t}℃ -${extraDmg}`, '#ef4444');
            }
          }

          this.deactivateProjectile(p);
          break;
        }
      }
    }
  }

  private updateFighter(f: Fighter, dt: number, input: PlayerInputState | null): void {
    if (!f.alive) {
      f.respawnTimer -= dt;
      f.root.visible = false;
      if (f.respawnTimer <= 0 && !f.isClone) {
        this.respawnFighter(f);
      }
      return;
    }
    f.root.visible = true;

    if (f.attackCd > 0) f.attackCd = Math.max(0, f.attackCd - dt);
    if (f.abilityCd > 0) f.abilityCd = Math.max(0, f.abilityCd - dt);
    if (f.qCd > 0) f.qCd = Math.max(0, f.qCd - dt);
    if (f.dashCd > 0) f.dashCd = Math.max(0, f.dashCd - dt);
    if (f.dashTimer > 0) f.dashTimer = Math.max(0, f.dashTimer - dt);
    if (f.ledgeCooldown > 0) f.ledgeCooldown = Math.max(0, f.ledgeCooldown - dt);
    if (f.knockbackTimer > 0) f.knockbackTimer = Math.max(0, f.knockbackTimer - dt);
    if (f.ukemiWindow > 0) f.ukemiWindow = Math.max(0, f.ukemiWindow - dt);
    if (f.attackAnim > 0) f.attackAnim = Math.max(0, f.attackAnim - dt);
    if (f.invulnTimer > 0) f.invulnTimer = Math.max(0, f.invulnTimer - dt);
    if (f.supportParachuteCd > 0) f.supportParachuteCd = Math.max(0, f.supportParachuteCd - dt);
    if (f.supportSafetyCd > 0) f.supportSafetyCd = Math.max(0, f.supportSafetyCd - dt);

    // Dice buffs/debuffs & seal/infection timers
    if (f.slowTimer > 0) {
      f.slowTimer = Math.max(0, f.slowTimer - dt);
      if (f.slowTimer <= 0) {
        f.slowStrength = 0;
        f.slowSourceId = null;
        f.slowFromDice30 = false;
      }
    }
    if (f.atkBuffTimer > 0) {
      f.atkBuffTimer = Math.max(0, f.atkBuffTimer - dt);
      if (f.atkBuffTimer <= 0) f.atkBuffMult = 1.0;
    }
    if (f.spdBuffTimer > 0) {
      f.spdBuffTimer = Math.max(0, f.spdBuffTimer - dt);
      if (f.spdBuffTimer <= 0) f.spdBuffMult = 1.0;
    }
    if (f.atkSpdBuffTimer > 0) {
      f.atkSpdBuffTimer = Math.max(0, f.atkSpdBuffTimer - dt);
      if (f.atkSpdBuffTimer <= 0) f.atkSpdBuffMult = 1.0;
    }
    if (f.dmgReduceTimer > 0) {
      f.dmgReduceTimer = Math.max(0, f.dmgReduceTimer - dt);
      if (f.dmgReduceTimer <= 0) f.dmgReduceMult = 1.0;
    }
    if (f.sealTimer > 0) f.sealTimer = Math.max(0, f.sealTimer - dt);
    if (f.infectedTimer > 0) {
      f.infectedTimer = Math.max(0, f.infectedTimer - dt);
      for (const other of this.fighters) {
        if (!other.alive || other.id === f.id || other.sealTimer > 0) continue;
        if (Math.hypot(other.x - f.x, other.z - f.z) < 2.1 && Math.abs(other.y - f.y) < 1.8) {
          const res = this.applyResistance(other, 'seal');
          other.sealTimer = Math.max(0.8, 3.0 * res);
          other.infectedTimer = Math.max(other.infectedTimer, 5.0);
          this.vfx.spawnFloatingText(other.x, other.y + 2.2, other.z, '能力感染・封印', '#22c55e');
        }
      }
    }

    // Anomaly Resistance 10-second reset decay
    for (const cat of ['slow', 'freeze', 'invert', 'warp', 'seal'] as ResistanceCategory[]) {
      const tr = f.resistances[cat];
      if (tr.resetTimer > 0) {
        tr.resetTimer -= dt;
        if (tr.resetTimer <= 0) {
          tr.resetTimer = 0;
          tr.stacks = 0;
        }
      }
    }

    // 3D Dice spinning animation above head when Q is rolled
    if (f.diceSpinAnim > 0) {
      f.diceSpinAnim = Math.max(0, f.diceSpinAnim - dt);
      f.diceSpinMesh.visible = true;
      const d6 = f.diceSpinMesh.getObjectByName('SpinD6');
      const d100 = f.diceSpinMesh.getObjectByName('SpinD100');
      if (d6) d6.visible = !f.isAwakened;
      if (d100) d100.visible = f.isAwakened;
      f.diceSpinMesh.rotation.x += dt * 16;
      f.diceSpinMesh.rotation.y += dt * 21;
      f.diceSpinMesh.position.y = 2.45 + Math.sin(f.diceSpinAnim * 9) * 0.25;
    } else {
      f.diceSpinMesh.visible = false;
    }

    if (f.starShotTimer > 0) {
      f.starShotTimer = Math.max(0, f.starShotTimer - dt);
      const remainingStars = this.projectiles.some((p) => p.active && p.ownerId === f.id && p.kind === 'star_awk');
      if (f.starShotTimer <= 0 || !remainingStars) {
        f.starShotTimer = 0;
        for (const p of this.projectiles) {
          if (p.active && p.ownerId === f.id && p.kind === 'star_awk') {
            this.deactivateProjectile(p);
          }
        }
        f.abilityCd = 14.0;
      }
    }
    if (f.reflectTimer > 0) f.reflectTimer = Math.max(0, f.reflectTimer - dt);
    if (f.zeroGTimer > 0) f.zeroGTimer = Math.max(0, f.zeroGTimer - dt);
    if (f.phaseOutTimer > 0) f.phaseOutTimer = Math.max(0, f.phaseOutTimer - dt);
    if (f.phaseSafeTimer > 0) f.phaseSafeTimer = Math.max(0, f.phaseSafeTimer - dt);
    if (f.umbrellaTimer > 0) f.umbrellaTimer = Math.max(0, f.umbrellaTimer - dt);
    if (f.invertControlTimer > 0) f.invertControlTimer = Math.max(0, f.invertControlTimer - dt);
    if (f.dollFlashTimer > 0) f.dollFlashTimer = Math.max(0, f.dollFlashTimer - dt);
    if (f.bookmarkTimer > 0) {
      f.bookmarkTimer = Math.max(0, f.bookmarkTimer - dt);
      if (f.bookmarkTimer <= 0) f.bookmarkPos = null;
    }

    for (const [srcId, ts] of f.pullSources.entries()) {
      if (this.simTime - ts > 6.0) f.pullSources.delete(srcId);
    }

    if (f.history.length === 0 || this.simTime - f.history[f.history.length - 1].t >= 0.12) {
      f.history.push({ t: this.simTime, x: f.x, y: f.y, z: f.z, hp: f.hp });
      while (f.history.length > 35) f.history.shift();
    }

    f.shieldMesh.visible = f.reflectTimer > 0;
    f.umbrellaMesh.visible = f.umbrellaTimer > 0;
    f.root.scale.setScalar(f.phaseOutTimer > 0 || f.phaseSafeTimer > 0 ? 0.82 : 1.0);
    if (f.isAwakened) {
      f.awakenedHalo.rotation.y += dt * 2.4;
    }

    // A-006 Shy Doll gaze detection (Awakened 観測不能 is immune!)
    f.dollFreezeRatio = 0;
    if (f.anomalyId === 'A-006' && !f.isAwakened && f.dollFlashTimer <= 0) {
      for (const other of this.fighters) {
        if (!other.alive || other.id === f.id) continue;
        const dx = f.x - other.x;
        const dz = f.z - other.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 18 && dist > 0.2) {
          const fx = Math.sin(other.yaw);
          const fz = Math.cos(other.yaw);
          const dot = (dx / dist) * fx + (dz / dist) * fz;
          if (dot > 0.65) {
            f.dollFreezeRatio = 0.82;
            break;
          }
        }
      }
    }

    let moveX = 0;
    let moveZ = 0;
    let wantJump = false;
    let wantDash = false;
    let wantUkemi = false;
    let wantAttack = false;
    let wantAbility = false;
    let wantQ = false;

    if (input) {
      const inv = f.invertControlTimer > 0 ? -1 : 1;
      const inX = input.moveX * inv;
      const inZ = input.moveZ * inv;
      const sin = Math.sin(input.cameraYaw);
      const cos = Math.cos(input.cameraYaw);
      moveX = -sin * inZ + cos * inX;
      moveZ = -cos * inZ - sin * inX;
      wantJump = input.jumpPressed;
      wantDash = input.dashPressed;
      wantUkemi = input.ukemiPressed;
      wantAttack = input.attackPressed;
      wantAbility = input.abilityPressed;
      wantQ = input.qPressed;
    } else {
      const ai = this.computeBotIntent(f, dt);
      moveX = ai.moveX;
      moveZ = ai.moveZ;
      wantJump = ai.jump;
      wantDash = ai.dash;
      wantAttack = ai.attack;
      wantAbility = ai.ability;
      wantQ = ai.qSkill;
    }

    // Ukemi (Tech Recovery) within 0.2s (or 0.3s with SUP_BOOTS) window during knockback
    if (f.ukemiWindow > 0 && (wantUkemi || wantJump || wantDash)) {
      f.ukemiWindow = 0;
      f.knockbackTimer = 0;
      f.vx *= 0.25;
      f.vz *= 0.25;
      f.vy = Math.max(f.vy, 6.2);
      f.invulnTimer = Math.max(f.invulnTimer, 0.35);
      if (f.isPlayer) this.audio.playUkemi();
      this.vfx.spawnRing(f.x, f.y + 0.6, f.z, 0xffffff, 0.4, 3.2, 0.28);
      this.vfx.spawnFloatingText(f.x, f.y + 2.2, f.z, '受け身！', '#ffffff');
    }

    // Ledge Grab state handling
    if (f.ledgeGrabTimer > 0 && f.ledgeGrabPos) {
      f.ledgeGrabTimer -= dt;
      f.vx = 0;
      f.vy = 0;
      f.vz = 0;
      f.x = f.ledgeGrabPos.x;
      f.y = f.ledgeGrabPos.y;
      f.z = f.ledgeGrabPos.z;
      if (wantJump) {
        // Climb/vault onto platform
        f.ledgeGrabTimer = 0;
        f.ledgeGrabPos = null;
        f.ledgeCooldown = 0.6;
        f.vy = 11.4;
        f.y += 0.6;
        f.airDashUsed = false;
        if (f.isPlayer) this.audio.playJump();
      } else if (wantAttack || wantAbility || f.ledgeGrabTimer <= 0) {
        // Release ledge
        f.ledgeGrabTimer = 0;
        f.ledgeGrabPos = null;
        f.ledgeCooldown = 0.8;
        if (wantAttack && f.attackCd <= 0) {
          this.performNormalAttack(f, input ? input.cameraYaw : f.yaw);
        }
      }
      f.root.position.set(f.x, f.y, f.z);
      f.root.rotation.y = f.yaw;
      return;
    }

    let moveSpeed = f.isBoss ? 8.2 : 9.4;
    if (f.reflectTimer > 0 && !f.isAwakened) moveSpeed *= 0.55;
    if (f.starShotTimer > 0) moveSpeed *= 0.6;
    if (f.anomalyId === 'A-006') {
      moveSpeed *= f.dollFreezeRatio > 0 ? (1 - f.dollFreezeRatio) : 1.45;
    }
    if (f.phaseSafeTimer > 0) moveSpeed *= 1.55;
    if (f.dashTimer > 0) moveSpeed *= 1.85;
    if (f.spdBuffTimer > 0) moveSpeed *= f.spdBuffMult;
    if (f.slowTimer > 0) moveSpeed *= Math.max(0.15, 1 - f.slowStrength);

    let onIce = this.activeDisaster === 'ABSOLUTE_ZERO';
    const extraAccel = new THREE.Vector3(0, 0, 0);
    for (const z of this.zones) {
      const dx = f.x - z.x;
      const dz = f.z - z.z;
      const dist2D = Math.hypot(dx, dz);
      if (dist2D < z.radius) {
        if ((z.kind === 'ice' || z.kind === 'flash_freeze') && Math.abs(f.y - z.y) < 2.2) {
          onIce = true;
          if (z.kind === 'flash_freeze' && f.id !== z.ownerId) {
            this.applySlow(f, 0.6, 1.0, z.ownerId, false);
          }
        } else if (z.kind === 'gravity') {
          extraAccel.add(z.gravityDir);
          if (f.zeroGTimer > 0) {
            extraAccel.multiplyScalar(2.4);
            this.events.onInteraction('風船 × 重力の石：極限重力加速');
          }
        } else if (z.kind === 'singularity' && f.id !== z.ownerId) {
          const dist3 = Math.max(0.8, Math.hypot(dx, f.y - z.y, dz));
          extraAccel.x -= (dx / dist3) * 28;
          extraAccel.y -= ((f.y - z.y) / dist3) * 14;
          extraAccel.z -= (dz / dist3) * 28;
          this.registerPullSource(f, z.ownerId);
        }
      }
    }

    const mLen = Math.hypot(moveX, moveZ);
    if (mLen > 0.05) {
      const nx = moveX / mLen;
      const nz = moveZ / mLen;
      if (f.knockbackTimer > 0) {
        // Knockback Directional Influence (DI): subtle trajectory steering during hitstun
        f.vx += nx * 16.5 * dt;
        f.vz += nz * 16.5 * dt;
      } else {
        const accel = onIce ? 12 : f.grounded ? 52 : 22;
        f.vx += nx * moveSpeed * Math.min(1, accel * dt * 0.25);
        f.vz += nz * moveSpeed * Math.min(1, accel * dt * 0.25);
        const targetYaw = Math.atan2(nx, nz);
        let diff = targetYaw - f.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        f.yaw += diff * Math.min(1, dt * 14);
      }
    }

    const damping = onIce ? 0.985 : f.grounded ? 0.84 : 0.965;
    const dampPow = Math.pow(damping, dt * 60);
    f.vx *= dampPow;
    f.vz *= dampPow;

    if (wantJump && f.grounded) {
      f.vy = 11.2;
      f.grounded = false;
      if (f.isPlayer) this.audio.playJump();
    }

    // Ground Dash OR 1x Air Dash per jump until landing
    const canAirDash = !f.grounded && !f.airDashUsed;
    if (wantDash && f.dashCd <= 0 && (f.grounded || canAirDash)) {
      const isAir = !f.grounded;
      if (isAir) f.airDashUsed = true;
      f.dashCd = 2.2;
      f.dashTimer = 0.24;
      const dx = mLen > 0.05 ? moveX / mLen : Math.sin(f.yaw);
      const dz = mLen > 0.05 ? moveZ / mLen : Math.cos(f.yaw);
      f.vx = dx * (isAir ? 18.5 : 20);
      f.vz = dz * (isAir ? 18.5 : 20);
      if (isAir) f.vy = Math.max(f.vy, 3.8);
      if (f.isPlayer) this.audio.playDash();
      this.vfx.spawnBurst(f.x, f.y + 0.6, f.z, isAir ? 0x38bdf8 : 0xffffff, 8, 4.5, 0.75, 0.25);
      if (isAir && f.isPlayer) {
        this.vfx.spawnFloatingText(f.x, f.y + 2.0, f.z, '空中ダッシュ', '#38bdf8');
      }
    }

    // Support Item: Emergency Parachute auto-deploy when falling offstage
    if (
      this.mode !== 'LOBBY' &&
      f.equippedSupport === 'SUP_PARACHUTE' &&
      f.supportParachuteCd <= 0 &&
      !f.grounded &&
      f.y < -2.5 &&
      f.vy < -2.0
    ) {
      f.supportParachuteCd = 25.0;
      f.vy = 12.8;
      f.umbrellaTimer = Math.max(f.umbrellaTimer, 3.0);
      this.vfx.spawnRing(f.x, f.y + 0.5, f.z, 0x38bdf8, 0.4, 3.6, 0.35);
      this.vfx.spawnFloatingText(f.x, f.y + 2.2, f.z, '非常用パラシュート展開！', '#38bdf8');
    }

    if (f.zeroGTimer > 0) {
      f.vy += (-1.2 + extraAccel.y) * dt;
      f.vy = Math.max(-2.5, Math.min(18, f.vy));
    } else {
      f.vx += (this.globalGravity.x + extraAccel.x) * dt;
      f.vy += (this.globalGravity.y + extraAccel.y) * dt;
      f.vz += (this.globalGravity.z + extraAccel.z) * dt;
      if (f.umbrellaTimer > 0 && f.vy < -3.5) {
        f.vy = -3.5;
      }
    }

    const prevY = f.y;
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    f.z += f.vz * dt;

    f.grounded = false;
    if (f.phaseOutTimer <= 0 && this.map) {
      const allPlats = [...this.map.platforms, ...this.chalkPlatforms];
      for (const p of allPlats) {
        if (p.erasedTimer > 0 || p.corruptedTimer > 0) continue;
        const halfW = p.w * 0.5 + 0.38;
        const halfD = p.d * 0.5 + 0.38;
        const topY = p.y + p.h * 0.5;
        const botY = p.y - p.h * 0.5;
        const absX = Math.abs(f.x - p.x);
        const absZ = Math.abs(f.z - p.z);
        if (absX <= halfW && absZ <= halfD) {
          if (f.vy <= 0 && prevY >= topY - 0.55 && f.y <= topY + 0.08) {
            f.y = topY;
            f.vy = 0;
            f.grounded = true;
            f.airDashUsed = false;
            f.consecutiveLedgeGrabs = 0;
            if (p.isHiddenGoal && f.isPlayer) {
              this.events.onUnlockAnomaly('A-X05');
              this.events.onHiddenNodeReached(f.anomalyId);
            }
            // FUSION_EDIT_CLAY: Clay clone on Chalk platform duplicates (max 3 clones per owner)
            if (p.isTemporary && f.isClone && f.ownerId) {
              const ownerClones = this.fighters.filter((c) => c.isClone && c.ownerId === f.ownerId);
              if (ownerClones.length < 3 && Math.random() < dt * 1.4) {
                this.spawnFighter(
                  `clone_dup_${f.ownerId}_${Math.floor(this.simTime * 100)}`,
                  `${f.name} [複製]`,
                  false,
                  'A-001',
                  0,
                  { isClone: true, ownerId: f.ownerId, pos: new THREE.Vector3(f.x + 1.0, f.y + 0.4, f.z) }
                );
                this.events.onFusionDiscovered('FUSION_EDIT_CLAY');
                this.events.onInteraction('チョーク × 粘土：幾何学クローン増殖');
              }
            }
          } else if (f.vy > 0 && prevY + 1.75 <= botY + 0.3 && f.y + 1.75 >= botY) {
            f.y = botY - 1.75;
            f.vy = 0;
          }
        } else if (
          this.mode !== 'LOBBY' &&
          !f.isClone &&
          f.ledgeCooldown <= 0 &&
          f.vy < -1.0 &&
          f.y < topY - 0.25 &&
          f.y > topY - 1.65 &&
          absX <= halfW + 0.75 &&
          absZ <= halfD + 0.75
        ) {
          // Ledge Grab! Consecutive ledge grabs shorten invulnerability
          f.ledgeGrabTimer = 1.8;
          f.ledgeGrabPos = new THREE.Vector3(f.x, topY - 0.85, f.z);
          const invuln = Math.max(0.12, 0.75 - f.consecutiveLedgeGrabs * 0.25);
          f.consecutiveLedgeGrabs++;
          f.invulnTimer = Math.max(f.invulnTimer, invuln);
          f.vx = 0;
          f.vy = 0;
          f.vz = 0;
          if (f.isPlayer) {
            this.vfx.spawnFloatingText(f.x, f.y + 2.0, f.z, '崖つかまり [SPACEで復帰]', '#eef2f7');
          }
          break;
        }
      }
    }

    // Circular Containment Hall wall & centerpiece cylinder collision in LOBBY mode
    if (this.mode === 'LOBBY' && f.isPlayer) {
      const distFromOrigin = Math.hypot(f.x, f.z);
      const maxR = LOBBY_HALL_RADIUS - 0.9;
      if (distFromOrigin > maxR && distFromOrigin > 0.001) {
        const s = maxR / distFromOrigin;
        f.x *= s;
        f.z *= s;
      }
      const cdx = f.x - LOBBY_CENTER_POS.x;
      const cdz = f.z - LOBBY_CENTER_POS.z;
      const cDist = Math.hypot(cdx, cdz);
      const minCenterR = LOBBY_CENTER_POS.radius + 0.55;
      if (cDist < minCenterR) {
        const nx = cDist > 0.001 ? cdx / cDist : 0;
        const nz = cDist > 0.001 ? cdz / cDist : 1;
        f.x = LOBBY_CENTER_POS.x + nx * minCenterR;
        f.z = LOBBY_CENTER_POS.z + nz * minCenterR;
      }
    }

    if (wantAttack && f.attackCd <= 0) {
      this.performNormalAttack(f, input ? input.cameraYaw : f.yaw);
    }
    const hasQSkill = f.anomalyId === 'A-X06' || f.anomalyId === 'A-021' || f.anomalyId === 'A-X07';
    if (wantQ && hasQSkill && f.qCd <= 0 && f.sealTimer <= 0) {
      this.performQSkill(f, input ? input.cameraYaw : f.yaw);
    }
    if (wantAbility && f.sealTimer <= 0) {
      if (f.anomalyId === 'A-X06' && f.isAwakened && f.starShotTimer > 0) {
        this.triggerCrystalBurst(f);
      } else if (f.abilityCd <= 0) {
        this.performAbility(f, input ? input.cameraYaw : f.yaw);
      }
    }

    if (this.map && f.y < this.map.voidY) {
      if (this.mode === 'LOBBY') {
        const sp = this.map.spawns[0] ?? new THREE.Vector3(0, 1.5, 15.5);
        f.x = sp.x;
        f.y = sp.y;
        f.z = sp.z;
        f.vx = 0;
        f.vy = 0;
        f.vz = 0;
      } else {
        this.eliminateFighter(f, true);
        return;
      }
    }

    f.root.position.set(f.x, f.y, f.z);
    f.root.rotation.y = f.yaw;
    const hSpeed = Math.hypot(f.vx, f.vz);
    if (f.grounded && hSpeed > 0.6) {
      f.walkPhase += dt * Math.min(14, hSpeed * 1.35);
    } else {
      f.walkPhase *= 0.9;
    }
    const swing = Math.sin(f.walkPhase) * 0.55;
    if (f.leftLeg) f.leftLeg.rotation.x = swing;
    if (f.rightLeg) f.rightLeg.rotation.x = -swing;
    if (f.leftArm) f.leftArm.rotation.x = -swing * 0.7;
    if (f.rightArm) {
      if (f.attackAnim > 0) {
        f.rightArm.rotation.x = -Math.sin((f.attackAnim / 0.22) * Math.PI) * 1.9;
      } else {
        f.rightArm.rotation.x = swing * 0.7;
      }
    }
  }

  private getCooldownScale(f: Fighter): number {
    let scale = 1.0;
    if (f.equippedSupport === 'SUP_BATTERY') scale *= 0.88;
    if (this.activeDisaster === 'ANOMALY_ECLIPSE') scale *= 0.78;
    return scale;
  }

  private performNormalAttack(f: Fighter, aimYaw: number): void {
    const def = ANOMALY_MAP[f.anomalyId] || ANOMALIES[0];
    const atkSpd = f.atkSpdBuffTimer > 0 ? f.atkSpdBuffMult : 1.0;
    f.attackCd = def.attackCooldown / Math.max(0.5, atkSpd);
    f.attackAnim = 0.22;
    const fx = f.isPlayer ? -Math.sin(aimYaw) : Math.sin(f.yaw);
    const fz = f.isPlayer ? -Math.cos(aimYaw) : Math.cos(f.yaw);
    if (f.isPlayer) f.yaw = Math.atan2(fx, fz);

    if (f.isPlayer) this.audio.playAttack();
    const fxCol = f.isAwakened ? (AWAKENING_MAP[f.anomalyId]?.auraColor ?? def.color) : def.color;
    this.vfx.spawnBurst(f.x + fx * 1.2, f.y + 1.1, f.z + fz * 1.2, fxCol, f.isAwakened ? 9 : 5, 4, 0.75, 0.2);
    if (f.anomalyId === 'A-X06') {
      this.spawnSlashEffect(f.x + fx * 1.6, f.y + 1.15, f.z + fz * 1.6, Math.atan2(fx, fz), f.isAwakened ? 2.6 : 1.8, 0.4, false);
    }

    let dmg = def.damage * (f.atkBuffTimer > 0 ? f.atkBuffMult : 1.0);
    let kb = def.knockback;
    if (this.activeDisaster === 'ANOMALY_ECLIPSE') {
      dmg *= 1.25;
      kb *= 1.15;
    }
    if (f.anomalyId === 'A-006' && f.dollFreezeRatio <= 0) {
      dmg *= 1.6;
      kb *= 1.35;
    }
    if (f.superKnockbackReady) {
      kb *= f.isAwakened ? 4.2 : 3.5;
      dmg *= 1.7;
      f.superKnockbackReady = false;
      this.spawnTelegraph(f.x + fx * 1.6, f.y, f.z + fz * 1.6, 3.2, 0xff0022, 0.28);
      this.vfx.spawnRing(f.x + fx * 1.4, f.y + 1.0, f.z + fz * 1.4, 0xff0022, 0.6, 9.5, 0.45);
      this.events.onToast(f.isAwakened ? '一万倍出力ヒット！' : '百倍出力ヒット！');
    }

    // Melee hit on Void Warden Boss
    if (this.voidWarden.active && f.isPlayer) {
      const bdx = this.voidWarden.x - f.x;
      const bdz = this.voidWarden.z - f.z;
      const bDist = Math.hypot(bdx, bdz);
      if (bDist <= def.range + this.voidWarden.hitRadius + 0.8) {
        this.voidWarden.applyDamage(dmg);
        this.vfx.spawnBurst(this.voidWarden.x, this.voidWarden.y + 2.0, this.voidWarden.z, 0xffffff, 10, 8);
        this.vfx.spawnFloatingText(this.voidWarden.x, this.voidWarden.y + 4.2, this.voidWarden.z, `-${Math.round(dmg)}`, '#ffffff');
        this.audio.playHit(false);
      }
    }

    for (const target of this.fighters) {
      if (!target.alive || target.id === f.id || target.phaseOutTimer > 0 || target.phaseSafeTimer > 0) continue;
      if (f.isClone && target.id === f.ownerId) continue;
      const dx = target.x - f.x;
      const dy = target.y - f.y;
      const dz = target.z - f.z;
      const dist = Math.hypot(dx, dz);
      if (dist <= def.range + 0.5 && Math.abs(dy) < 2.2) {
        const dot = dist > 0.05 ? (dx / dist) * fx + (dz / dist) * fz : 1;
        if (dot > 0.15) {
          if (target.reflectTimer > 0) {
            this.audio.playAbility('A-002');
            this.vfx.spawnRing(target.x, target.y + 1.1, target.z, 0x8ce0ff, 0.5, 4.0, 0.3);
            if (target.isPlayer) this.events.onReflectHit(target.anomalyId);
            this.applyHit(target, f, dmg * 1.2, kb * 1.25, -fx, 0.5, -fz, target.anomalyId, false);
            continue;
          }
          let finalDmg = dmg;
          let finalKb = kb;
          if (f.anomalyId === 'A-011') {
            const scale = Math.max(0.7, Math.min(2.2, dist / 2.2));
            finalDmg *= scale;
            finalKb *= scale;
          }
          this.applyHit(f, target, finalDmg, finalKb, fx, 0.48, fz, f.anomalyId, false);
          if (f.isPlayer) this.events.onMasteryXp(f.anomalyId, 4);
        }
      }
    }
  }

  public performQSkill(f: Fighter, aimYaw: number): void {
    const cdScale = this.getCooldownScale(f);

    // === A-021: 運命のサイコロ (DESTINY DICE) Q Skill ===
    if (f.anomalyId === 'A-021') {
      f.qCd = 15.0 * cdScale;
      f.diceSpinAnim = 0.85;
      f.lastDiceRollTime = this.simTime;
      f.lastDiceWasAwakened = f.isAwakened;
      if (f.isPlayer) {
        this.events.onAbilityUse('A-021');
        this.events.onMasteryXp('A-021', 8);
      }

      if (!f.isAwakened) {
        // Normal Q: 1D6 uniform integer 1..6
        const roll = Math.floor(Math.random() * 6) + 1;
        f.lastDiceRoll = roll;
        let label = '';
        let tier: 'crit' | 'fumble' | 'good' | 'bad' | 'neutral' = 'neutral';

        if (f.isPlayer) {
          // QUEST 1: 3 consecutive 6s
          if (roll === 6) {
            f.diceConsecSix++;
            this.events.onDiceQuestProgress('consec_six', f.diceConsecSix);
          } else {
            f.diceConsecSix = 0;
          }
          // QUEST 5: 30 normal Q uses without dying
          f.diceBetQUses++;
          this.events.onDiceQuestProgress('bet_update', Math.min(30, f.diceBetQUses) + Math.min(20, f.diceBetKills));
        }

        if (roll === 1) {
          label = '自分に10ダメージ';
          tier = 'fumble';
          if (this.mode !== 'LOBBY') {
            f.hp = Math.max(1, f.hp - 10);
            f.damageTaken += 10;
          }
          f.diceOneHurtTime = this.simTime;
          this.vfx.spawnBurst(f.x, f.y + 1.2, f.z, 0xe6242f, 16, 8);
          if (f.isPlayer) this.audio.playDiceFumble1();
        } else if (roll === 2) {
          label = '自分の移動速度 5秒間20%低下';
          tier = 'bad';
          f.slowStrength = Math.max(f.slowStrength, 0.2);
          f.slowTimer = Math.max(f.slowTimer, 5.0);
          f.slowSourceId = null;
          f.slowFromDice30 = false;
          this.vfx.spawnRing(f.x, f.y + 0.5, f.z, 0x64748b, 0.5, 4.0, 0.4);
          if (f.isPlayer) this.audio.playDiceRoll();
        } else if (roll === 3) {
          label = '通常攻撃力 10秒間20%上昇';
          tier = 'good';
          f.atkBuffMult = Math.max(f.atkBuffMult, 1.2);
          f.atkBuffTimer = 10.0;
          this.vfx.spawnRing(f.x, f.y + 0.8, f.z, 0xf97316, 0.4, 4.5, 0.4);
          if (f.isPlayer) this.audio.playDiceRoll();
        } else if (roll === 4) {
          label = '移動速度 10秒間30%上昇';
          tier = 'good';
          f.spdBuffMult = Math.max(f.spdBuffMult, 1.3);
          f.spdBuffTimer = 10.0;
          this.vfx.spawnRing(f.x, f.y + 0.8, f.z, 0x38bdf8, 0.4, 4.5, 0.4);
          if (f.isPlayer) this.audio.playDiceRoll();
        } else if (roll === 5) {
          label = 'HPを30回復';
          tier = 'good';
          f.hp = Math.min(f.maxHp, f.hp + 30);
          this.vfx.spawnRing(f.x, f.y + 0.8, f.z, 0x34d399, 0.4, 4.5, 0.4);
          if (f.isPlayer) this.audio.playDiceRoll();
        } else {
          label = '攻撃力＆移動速度 10秒間50%上昇';
          tier = 'good';
          f.atkBuffMult = Math.max(f.atkBuffMult, 1.5);
          f.atkBuffTimer = 10.0;
          f.spdBuffMult = Math.max(f.spdBuffMult, 1.5);
          f.spdBuffTimer = 10.0;
          this.vfx.spawnRing(f.x, f.y + 1.0, f.z, 0xc084fc, 0.5, 6.2, 0.5);
          this.vfx.spawnBurst(f.x, f.y + 1.2, f.z, 0xe9d5ff, 22, 9);
          if (f.isPlayer) this.audio.playUnlock();
        }
        f.lastDiceRollLabel = label;
        this.vfx.spawnFloatingText(f.x, f.y + 2.6, f.z, `1D6: [${roll}] ${label}`, tier === 'bad' || tier === 'fumble' ? '#ff4752' : '#c084fc');
        if (f.isPlayer) {
          this.events.onDiceRoll(roll, false, label, tier);
        }
      } else {
        // Awakened Q: 1D100 uniform integer 1..100
        const roll = Math.floor(Math.random() * 100) + 1;
        f.lastDiceRoll = roll;
        let label = '';
        let tier: 'crit' | 'fumble' | 'good' | 'bad' | 'neutral' = 'neutral';

        if (roll <= 5) {
          label = roll === 1 ? '大失敗！自分に20ダメージ' : '自分に20ダメージ';
          tier = roll === 1 ? 'fumble' : 'bad';
          if (this.mode !== 'LOBBY') {
            f.hp = Math.max(1, f.hp - 20);
            f.damageTaken += 20;
          }
          this.vfx.spawnBurst(f.x, f.y + 1.2, f.z, 0xe6242f, roll === 1 ? 30 : 16, 10);
          this.vfx.spawnRing(f.x, f.y + 0.6, f.z, 0x991b1b, 0.5, roll === 1 ? 8.0 : 4.5, 0.5);
          if (f.isPlayer) {
            if (roll === 1) {
              this.audio.playDiceFumble1();
              this.vfx.addShake(0.75);
            } else {
              this.audio.playDiceRoll();
            }
          }
        } else if (roll <= 15) {
          label = '5秒間 移動速度30%低下';
          tier = 'bad';
          f.slowStrength = Math.max(f.slowStrength, 0.3);
          f.slowTimer = Math.max(f.slowTimer, 5.0);
          f.slowSourceId = null;
          f.slowFromDice30 = false;
          if (f.isPlayer) this.audio.playDiceRoll();
        } else if (roll <= 25) {
          label = 'HPを10回復';
          tier = 'good';
          f.hp = Math.min(f.maxHp, f.hp + 10);
          this.vfx.spawnRing(f.x, f.y + 0.8, f.z, 0x34d399, 0.4, 4.2, 0.4);
          if (f.isPlayer) this.audio.playDiceRoll();
        } else if (roll <= 40) {
          label = '10秒間 攻撃力20%上昇';
          tier = 'good';
          f.atkBuffMult = Math.max(f.atkBuffMult, 1.2);
          f.atkBuffTimer = 10.0;
          if (f.isPlayer) this.audio.playDiceRoll();
        } else if (roll <= 55) {
          label = '10秒間 移動速度30%上昇';
          tier = 'good';
          f.spdBuffMult = Math.max(f.spdBuffMult, 1.3);
          f.spdBuffTimer = 10.0;
          if (f.isPlayer) this.audio.playDiceRoll();
        } else if (roll <= 70) {
          label = '10秒間 攻撃速度40%上昇';
          tier = 'good';
          f.atkSpdBuffMult = Math.max(f.atkSpdBuffMult, 1.4);
          f.atkSpdBuffTimer = 10.0;
          if (f.isPlayer) this.audio.playDiceRoll();
        } else if (roll <= 80) {
          label = '10秒間 受けるダメージ50%軽減';
          tier = 'good';
          f.dmgReduceMult = Math.min(f.dmgReduceMult, 0.5);
          f.dmgReduceTimer = 10.0;
          this.vfx.spawnRing(f.x, f.y + 1.0, f.z, 0x60a5fa, 0.5, 5.0, 0.45);
          if (f.isPlayer) this.audio.playDiceRoll();
        } else if (roll <= 90) {
          label = '10秒間 攻撃力＆移動速度50%上昇';
          tier = 'good';
          f.atkBuffMult = Math.max(f.atkBuffMult, 1.5);
          f.atkBuffTimer = 10.0;
          f.spdBuffMult = Math.max(f.spdBuffMult, 1.5);
          f.spdBuffTimer = 10.0;
          this.vfx.spawnRing(f.x, f.y + 1.0, f.z, 0xc084fc, 0.5, 6.0, 0.45);
          if (f.isPlayer) this.audio.playUnlock();
        } else if (roll <= 95) {
          label = 'HPを全回復';
          tier = 'good';
          f.hp = f.maxHp;
          this.vfx.spawnRing(f.x, f.y + 1.0, f.z, 0x34d399, 0.5, 6.5, 0.5);
          if (f.isPlayer) this.audio.playUnlock();
        } else if (roll <= 99) {
          label = '10秒間 攻撃力2倍';
          tier = 'good';
          f.atkBuffMult = Math.max(f.atkBuffMult, 2.0);
          f.atkBuffTimer = 10.0;
          this.vfx.spawnRing(f.x, f.y + 1.0, f.z, 0xf97316, 0.5, 7.0, 0.5);
          if (f.isPlayer) this.audio.playUnlock();
        } else {
          // 100: 大成功「運命の祝福」
          label = '大成功「運命の祝福」全強化発動！';
          tier = 'crit';
          f.hp = f.maxHp;
          f.atkBuffMult = 2.0;
          f.atkBuffTimer = 10.0;
          f.spdBuffMult = 1.5;
          f.spdBuffTimer = 10.0;
          f.atkSpdBuffMult = 1.5;
          f.atkSpdBuffTimer = 10.0;
          f.dmgReduceMult = 0.5;
          f.dmgReduceTimer = 10.0;
          this.vfx.spawnRing(f.x, f.y + 0.6, f.z, 0xfacc15, 0.8, 12.0, 0.75);
          this.vfx.spawnRing(f.x, f.y + 1.5, f.z, 0xffffff, 0.4, 9.0, 0.6);
          this.vfx.spawnBurst(f.x, f.y + 1.4, f.z, 0xfacc15, 42, 14, 1.4, 0.85);
          if (f.isPlayer) {
            this.audio.playDiceCrit100();
            this.vfx.addShake(0.85);
          }
        }
        f.lastDiceRollLabel = label;
        this.vfx.spawnFloatingText(
          f.x, f.y + 2.7, f.z,
          `1D100: [${roll}] ${label}`,
          tier === 'crit' ? '#facc15' : tier === 'fumble' || tier === 'bad' ? '#ff4752' : '#e9d5ff'
        );
        if (f.isPlayer) {
          this.events.onDiceRoll(roll, true, label, tier);
        }
      }
      return;
    }

    // === A-X07: お風呂の温度は1D100度 (1D100 BATH) Q Skill ===
    if (f.anomalyId === 'A-X07') {
      f.qCd = 20.0 * cdScale;
      const fx = f.isPlayer ? -Math.sin(aimYaw) : Math.sin(f.yaw);
      const fz = f.isPlayer ? -Math.cos(aimYaw) : Math.cos(f.yaw);
      const tx = f.x + fx * 3.8;
      const ty = f.y;
      const tz = f.z + fz * 3.8;
      if (f.isPlayer) {
        this.audio.playWaterSplash();
        this.events.onAbilityUse('A-X07');
      }

      if (f.isAwakened && f.isPlayer) {
        // Awakened 温泉ガチャ: Roll 1D100 twice and let player pick!
        const tempA = Math.floor(Math.random() * 100) + 1;
        const tempB = Math.floor(Math.random() * 100) + 1;
        this.pendingBathChoice = {
          active: true,
          ownerId: f.id,
          x: tx, y: ty, z: tz,
          tempA, tempB,
          remaining: 5.0,
        };
        this.events.onToast(`温泉ガチャ抽選：[1] ${tempA}℃ / [2] ${tempB}℃ を選択！`);
      } else {
        const temp = Math.floor(Math.random() * 100) + 1;
        this.summonBathtub(f, tx, ty, tz, temp, f.isAwakened, false);
      }
      return;
    }

    // === A-X06: 咆哮のナイフ Q Skill ===
    if (f.anomalyId !== 'A-X06') return;
    const isAwk = f.isAwakened;
    const width = isAwk ? 5.0 : 2.0;
    const length = 3.0;
    f.qCd = (isAwk ? 6.0 : 5.0) * cdScale;
    f.attackAnim = 0.24;

    const fx = f.isPlayer ? -Math.sin(aimYaw) : Math.sin(f.yaw);
    const fz = f.isPlayer ? -Math.cos(aimYaw) : Math.cos(f.yaw);
    const yaw = Math.atan2(fx, fz);
    if (f.isPlayer) {
      f.yaw = yaw;
      this.audio.playAbility('A-X06');
      this.events.onAbilityUse('A-X06');
      this.events.onMasteryXp('A-X06', 6);
    }

    this.spawnSlashEffect(f.x + fx * (length * 0.55), f.y + 1.15, f.z + fz * (length * 0.55), yaw, width, length, true);
    this.vfx.spawnBurst(f.x + fx * 1.8, f.y + 1.15, f.z + fz * 1.8, 0xffffff, isAwk ? 18 : 10, 7, 0.9, 0.28);

    const rx = fz;
    const rz = -fx;
    const hitIds = new Set<string>();

    for (const target of this.fighters) {
      if (!target.alive || target.id === f.id || target.phaseOutTimer > 0 || target.phaseSafeTimer > 0) continue;
      if (hitIds.has(target.id)) continue;
      const dx = target.x - f.x;
      const dy = target.y - f.y;
      const dz = target.z - f.z;
      const fwd = dx * fx + dz * fz;
      const lat = Math.abs(dx * rx + dz * rz);
      if (fwd >= -0.4 && fwd <= length + 0.55 && lat <= width * 0.5 + 0.45 && Math.abs(dy) <= 2.4) {
        hitIds.add(target.id);
        this.applyHit(f, target, 12, isAwk ? 17 : 14, fx, 0.48, fz, 'A-X06', false, 'x_slash');
      }
    }

    if (this.voidWarden.active && f.isPlayer) {
      const dx = this.voidWarden.x - f.x;
      const dz = this.voidWarden.z - f.z;
      const fwd = dx * fx + dz * fz;
      const lat = Math.abs(dx * rx + dz * rz);
      if (fwd >= -1.0 && fwd <= length + this.voidWarden.hitRadius + 0.5 && lat <= width * 0.5 + this.voidWarden.hitRadius) {
        this.voidWarden.applyDamage(12);
        this.vfx.spawnFloatingText(this.voidWarden.x, this.voidWarden.y + 4.4, this.voidWarden.z, '-12 [X-SLASH]', '#ffffff');
        this.audio.playHit(true);
      }
    }
  }

  public triggerCrystalBurst(f: Fighter): void {
    if (f.starShotTimer <= 0) return;
    const stars = this.projectiles.filter((p) => p.active && p.ownerId === f.id && p.kind === 'star_awk');
    f.starShotTimer = 0;
    f.abilityCd = 14.0;

    if (stars.length === 0) return;
    if (f.isPlayer) {
      this.audio.playAbility('A-X06');
      this.vfx.addShake(0.45);
      this.events.onToast('CRYSTAL BURST // 結晶分裂発動！');
    }

    // Split each remaining star into 5 small white crystal projectiles at 72° intervals (3 dmg each, ~5.4m range)
    for (const st of stars) {
      const sx = st.x, sy = st.y, sz = st.z;
      st.active = false;
      st.mesh.visible = false;
      this.vfx.spawnRing(sx, sy, sz, 0xffffff, 0.3, 3.2, 0.25);
      for (let k = 0; k < 5; k++) {
        const ang = (k / 5) * Math.PI * 2;
        this.spawnProjectile(
          f, 'A-X06', 'crystal',
          Math.sin(ang), 0, Math.cos(ang),
          20, 3, 6, 0xffffff, 0,
          { ox: sx, oy: sy, oz: sz, life: 0.65, maxDist: 5.4, scale: 0.62 }
        );
      }
    }
  }

  public performAbility(f: Fighter, aimYaw: number, overrideAnomalyId?: string): void {
    const aid = overrideAnomalyId ?? f.anomalyId;
    const def = ANOMALY_MAP[aid] || ANOMALIES[0];
    const awk = AWAKENING_MAP[aid];
    const useAwakened = !overrideAnomalyId && f.isAwakened && Boolean(awk);

    // For A-X06 Awakened Stage 1, cooldown starts when Stage 2 triggers or stars expire
    if (!overrideAnomalyId && !(aid === 'A-X06' && useAwakened)) {
      f.abilityCd = (useAwakened && awk ? awk.cooldown : def.cooldown) * this.getCooldownScale(f);
    }
    const fx = f.isPlayer ? -Math.sin(aimYaw) : Math.sin(f.yaw);
    const fz = f.isPlayer ? -Math.cos(aimYaw) : Math.cos(f.yaw);
    if (f.isPlayer) {
      f.yaw = Math.atan2(fx, fz);
      this.audio.playAbility(aid);
      if (!overrideAnomalyId) {
        this.events.onAbilityUse(aid);
        this.events.onMasteryXp(aid, 7);
      }
    }

    if (useAwakened && awk) {
      this.performAwakenedAbility(f, aimYaw, aid, fx, fz, awk.auraColor);
      return;
    }

    // Standard Anomaly Abilities
    switch (aid) {
      case 'A-001':
        this.spawnProjectile(f, aid, 'wave', fx, 0, fz, 22, 14, 17, def.color);
        this.vfx.spawnRing(f.x + fx * 1.2, f.y + 1.0, f.z + fz * 1.2, def.color, 0.4, 3.2, 0.3);
        break;
      case 'A-002':
        f.reflectTimer = 2.2;
        f.reflectMulti = false;
        this.vfx.spawnRing(f.x, f.y + 1.0, f.z, 0x8ce0ff, 0.5, 3.5, 0.35);
        break;
      case 'A-003': {
        const targetTime = this.simTime - 3.0;
        let sample = f.history[0];
        for (const h of f.history) {
          if (h.t <= targetTime) sample = h;
        }
        if (sample) {
          const wasFallingOut = f.y < -2.2 && sample.y >= -0.5;
          this.vfx.spawnBurst(f.x, f.y + 1, f.z, 0xffc857, 14, 7);
          f.x = sample.x; f.y = sample.y + 0.25; f.z = sample.z;
          f.vx = 0; f.vy = 0; f.vz = 0;
          f.hp = Math.min(f.maxHp, sample.hp);
          this.vfx.spawnRing(f.x, f.y + 0.6, f.z, 0xffc857, 0.5, 4.2, 0.4);
          if (wasFallingOut && f.isPlayer) {
            this.events.onClockSurvive();
            this.events.onToast('壊れた時計：場外落下から生還！');
          }
        }
        break;
      }
      case 'A-004':
        this.spawnProjectile(f, aid, 'balloon', fx, 0.05, fz, 19, 8, 10, 0xf4f7fa);
        break;
      case 'A-005': {
        const roll = Math.floor(Math.random() * 5);
        this.vfx.spawnRing(f.x, f.y + 0.8, f.z, 0xff2233, 0.6, 11, 0.5);
        this.vfx.addShake(0.75);
        if (roll === 0) {
          if (f.isPlayer) this.events.onToast('ボタン異常：全方位大吹飛バースト！');
          for (const t of this.fighters) {
            if (!t.alive || t.id === f.id) continue;
            const dx = t.x - f.x, dz = t.z - f.z, d = Math.hypot(dx, dz);
            if (d < 13) this.applyHit(f, t, 22, 27, dx / (d || 1), 0.72, dz / (d || 1), aid, true);
          }
        } else if (roll === 1) {
          if (f.isPlayer) this.events.onToast('ボタン異常：局所無重力フィールド！');
          for (const t of this.fighters) {
            if (t.alive && Math.hypot(t.x - f.x, t.z - f.z) < 12) { t.zeroGTimer = 4.0; t.vy = 9.5; }
          }
        } else if (roll === 2) {
          if (f.isPlayer) this.events.onToast('ボタン異常：暴走衝撃（自傷＋広域吹飛）');
          f.hp = Math.max(10, f.hp - 12);
          f.vy = 13;
          for (const t of this.fighters) {
            if (!t.alive || t.id === f.id) continue;
            const dx = t.x - f.x, dz = t.z - f.z, d = Math.hypot(dx, dz);
            if (d < 10) this.applyHit(f, t, 26, 25, dx / (d || 1), 0.7, dz / (d || 1), aid, true);
          }
        } else if (roll === 3) {
          if (f.isPlayer) this.events.onToast('ボタン異常：超広域氷結波！');
          this.spawnZone(f.id, 'ice', f.x, f.y, f.z, 10.5, 7.0, new THREE.Vector3(), 0x7be0ff);
        } else {
          if (f.isPlayer) this.events.onToast('ボタン異常：全方位ソニック連射！');
          for (let k = 0; k < 6; k++) {
            const ang = (k / 6) * Math.PI * 2;
            this.spawnProjectile(f, aid, 'wave', Math.sin(ang), 0, Math.cos(ang), 20, 18, 22, 0xff2233);
          }
        }
        break;
      }
      case 'A-006':
        f.dollFlashTimer = 3.2;
        f.vx += fx * 15;
        f.vz += fz * 15;
        this.vfx.spawnRing(f.x, f.y + 1.0, f.z, 0xd8c5b2, 0.5, 6.5, 0.35);
        break;
      case 'A-007': {
        for (let i = this.portals.length - 1; i >= 0; i--) {
          if (this.portals[i].ownerId === f.id) {
            this.dynamicGroup.remove(this.portals[i].meshA);
            this.dynamicGroup.remove(this.portals[i].meshB);
            this.portals.splice(i, 1);
          }
        }
        const posA = new THREE.Vector3(f.x + fx * 2.2, f.y + 1.3, f.z + fz * 2.2);
        const posB = new THREE.Vector3(f.x + fx * 13.5, f.y + 2.2, f.z + fz * 13.5);
        const pGeo = new THREE.TorusGeometry(1.1, 0.14, 10, 24);
        const mA = new THREE.Mesh(pGeo, new THREE.MeshBasicMaterial({ color: 0x3ec8ff }));
        const mB = new THREE.Mesh(pGeo, new THREE.MeshBasicMaterial({ color: 0xff4752 }));
        mA.position.copy(posA);
        mB.position.copy(posB);
        this.dynamicGroup.add(mA);
        this.dynamicGroup.add(mB);
        this.portals.push({ ownerId: f.id, a: posA, b: posB, life: 11, meshA: mA, meshB: mB });
        f.x = posB.x; f.y = posB.y; f.z = posB.z;
        this.vfx.spawnRing(posB.x, posB.y, posB.z, 0x3ec8ff, 0.4, 3.5, 0.35);
        break;
      }
      case 'A-008':
        f.phaseOutTimer = 1.6;
        this.vfx.spawnBurst(f.x, f.y + 1.0, f.z, 0x9aa8c2, 12, 5);
        break;
      case 'A-009': {
        const copied = f.copiedAnomalyId;
        if (copied && copied !== 'A-009') {
          if (copied === 'A-003') this.events.onInteraction('空白の図鑑 × 壊れた時計：時間巻き戻し転写');
          else this.events.onInteraction(`空白の図鑑：${ANOMALY_MAP[copied]?.name ?? copied} を転写発動`);
          this.performAbility(f, aimYaw, copied);
        } else {
          this.spawnProjectile(f, aid, 'wave', fx, 0, fz, 20, 12, 14, 0xffffff);
        }
        break;
      }
      case 'A-010': {
        // FUSION_FRIDGE_WATER: Ice ability near a water puddle triggers Flash Freeze!
        const nearPuddle = this.waterPuddles.find((wp) => Math.hypot(wp.x - f.x, wp.z - f.z) < 9.5);
        if (nearPuddle) {
          this.spawnZone(f.id, 'flash_freeze', nearPuddle.x, nearPuddle.y + 0.08, nearPuddle.z, 10.5, 9.0, new THREE.Vector3(), 0x38bdf8);
          this.vfx.spawnRing(nearPuddle.x, nearPuddle.y + 0.3, nearPuddle.z, 0x38bdf8, 0.6, 10.5, 0.5);
          this.events.onInteraction('歩く冷蔵庫 × 水たまり：極氷結フィールド');
          this.events.onFusionDiscovered('FUSION_FRIDGE_WATER');
        } else {
          this.spawnZone(f.id, 'ice', f.x, f.y + 0.08, f.z, 7.5, 8.0, new THREE.Vector3(), 0x7be0ff);
          this.vfx.spawnRing(f.x, f.y + 0.2, f.z, 0x7be0ff, 0.6, 7.5, 0.45);
        }
        break;
      }
      case 'A-011': {
        this.vfx.spawnBurst(f.x + fx * 6, f.y + 1.1, f.z + fz * 6, 0xd5dde8, 10, 6);
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id || t.phaseOutTimer > 0) continue;
          const dx = t.x - f.x, dz = t.z - f.z, dist = Math.hypot(dx, dz);
          if (dist < 18 && Math.abs(t.y - f.y) < 2.5) {
            const dot = (dx / (dist || 1)) * fx + (dz / (dist || 1)) * fz;
            if (dot > 0.88) {
              const mult = Math.max(0.7, Math.min(2.3, dist / 6.5));
              this.applyHit(f, t, 14 * mult, 15 * mult, fx, 0.45, fz, aid, false);
              this.vfx.spawnFloatingText(t.x, t.y + 2.3, t.z, `${dist.toFixed(1)}m x${mult.toFixed(1)}`, '#d5dde8');
            }
          }
        }
        break;
      }
      case 'A-012':
        f.umbrellaTimer = 4.5;
        f.vy = Math.max(f.vy, 9.8);
        f.grounded = false;
        this.vfx.spawnRing(f.x, f.y + 0.5, f.z, 0xaad8ff, 0.5, 4.0, 0.35);
        // Raindrop water puddle generated beneath umbrella user for Water-type Fusions!
        this.spawnWaterPuddle(f.id, f.x, f.y, f.z, 3.2, 16.0);
        break;
      case 'A-013': {
        this.spawnTelegraph(f.x, f.y, f.z, 8.5, 0xff6b35, 0.24);
        this.vfx.spawnRing(f.x, f.y + 0.9, f.z, 0xff6b35, 0.8, 8.5, 0.42);
        this.vfx.addShake(0.45);
        const blastAt = (bx: number, bz: number) => {
          for (const t of this.fighters) {
            if (!t.alive || t.id === f.id || t.phaseOutTimer > 0) continue;
            const dx = t.x - bx, dz = t.z - bz, dist = Math.hypot(dx, dz);
            if (dist < 8.5) {
              if (t.umbrellaTimer > 0) {
                t.vy = Math.max(t.vy, 14.5);
                t.spdBuffMult = Math.max(t.spdBuffMult, 1.35);
                t.spdBuffTimer = Math.max(t.spdBuffTimer, 4.0);
                this.events.onFusionDiscovered('FUSION_UMBRELLA_WIND');
                this.events.onInteraction('透明な傘 × 騒がしいラジオ：成層圏グライド');
              } else {
                this.applyHit(f, t, 15, 21, dx / (dist || 1), 0.55, dz / (dist || 1), aid, false);
              }
            }
          }
        };
        blastAt(f.x, f.z);
        // FUSION_DOOR_RADIO: Broadcast sonic blast through nearby portal exit!
        for (const pr of this.portals) {
          const dA = Math.hypot(f.x - pr.a.x, f.z - pr.a.z);
          const dB = Math.hypot(f.x - pr.b.x, f.z - pr.b.z);
          if (dA < 6.0 || dB < 6.0) {
            const out = dA < dB ? pr.b : pr.a;
            this.vfx.spawnRing(out.x, out.y, out.z, 0xff6b35, 0.8, 9.0, 0.45);
            blastAt(out.x, out.z);
            this.events.onFusionDiscovered('FUSION_DOOR_RADIO');
            this.events.onInteraction('行き先のない扉 × 騒がしいラジオ：共鳴空間砲');
            break;
          }
        }
        break;
      }
      case 'A-014': {
        const repel = f.magnetRepelNext;
        f.magnetRepelNext = !f.magnetRepelNext;
        const col = repel ? 0xff4752 : 0x4ea8de;
        this.vfx.spawnRing(f.x, f.y + 1.0, f.z, col, repel ? 0.8 : 9.0, repel ? 10.5 : 0.8, 0.4);
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id || t.phaseOutTimer > 0) continue;
          const dx = t.x - f.x, dz = t.z - f.z, dist = Math.hypot(dx, dz);
          if (dist < 11.5 && dist > 0.2) {
            const nx = dx / dist, nz = dz / dist;
            const onIce = this.zones.some((z) => (z.kind === 'ice' || z.kind === 'flash_freeze') && Math.hypot(t.x - z.x, t.z - z.z) < z.radius);
            const boost = onIce ? 2.1 : 1.0;
            if (onIce) this.events.onInteraction('冷蔵庫 × 磁石：氷結超高速滑走');
            if (repel) { t.vx += nx * 19 * boost; t.vy += 4.5; t.vz += nz * 19 * boost; }
            else { t.vx -= nx * 18 * boost; t.vy += 3.0; t.vz -= nz * 18 * boost; this.registerPullSource(t, f.id); }
          }
        }
        break;
      }
      case 'A-015': {
        const probeX = f.x + fx * 6.5, probeZ = f.z + fz * 6.5;
        const candidates = [...(this.map?.platforms ?? []), ...this.chalkPlatforms];
        let best: PlatformBox | null = null;
        let bestD = 9.5;
        for (const p of candidates) {
          if (!p.erasable || p.erasedTimer > 0) continue;
          const d = Math.hypot(p.x - probeX, p.z - probeZ);
          if (d < bestD) { bestD = d; best = p; }
        }
        if (best) {
          best.erasedTimer = 5.0;
          this.vfx.spawnBurst(best.x, best.y + 0.5, best.z, 0xf1f3f5, 16, 7);
          if (best.isTemporary) this.events.onInteraction('消しゴム × チョーク：空中足場抹消');
        }
        break;
      }
      case 'A-016':
        this.spawnChalkPlatform(f.x + fx * 3.4, f.y + (f.grounded ? 1.4 : -0.4), f.z + fz * 3.4, 9.5);
        break;
      case 'A-017':
        this.spawnProjectile(f, aid, 'remote', fx, 0, fz, 17, 10, 11, 0xff4d6d);
        break;
      case 'A-018': {
        let best: Fighter | null = null;
        let bestD = 14;
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          const d = Math.hypot(t.x - f.x, t.z - f.z);
          if (d < bestD) { bestD = d; best = t; }
        }
        if (best) this.createTether(f, best, 6.0, 6.8);
        break;
      }
      case 'A-019': {
        const existing = this.fighters.find((c) => c.isClone && c.ownerId === f.id);
        if (existing) existing.cloneLife = 0;
        f.hp = Math.max(10, f.hp - 10);
        this.spawnFighter(`clone_${f.id}_${Math.floor(this.simTime * 10)}`, `${f.name} [分身]`, false, 'A-001', 0, {
          isClone: true, ownerId: f.id, pos: new THREE.Vector3(f.x + fx * 1.8, f.y + 0.5, f.z + fz * 1.8),
        });
        this.vfx.spawnBurst(f.x + fx * 1.8, f.y + 1, f.z + fz * 1.8, 0xb8c0cc, 14, 6);
        break;
      }
      case 'A-020':
        this.spawnZone(f.id, 'gravity', f.x + fx * 6.5, f.y + 1.5, f.z + fz * 6.5, 6.5, 6.0, new THREE.Vector3(fx * 12, 34, fz * 12), 0x9b5de5);
        break;
      case 'A-021': {
        // Normal E: 投擲 (DICE THROW) — 8 dmg, uniform 0..30% slow for 5s, 3D 6-sided die flies!
        const slowPct = Math.floor(Math.random() * 31); // 0..30 uniform integer
        this.spawnProjectile(
          f, aid, 'dice_normal',
          fx, 0.02, fz,
          24, 8, 10, 0xa855f7, 0,
          { diceSlowPct: slowPct, life: 2.8 }
        );
        this.vfx.spawnRing(f.x + fx * 1.1, f.y + 1.1, f.z + fz * 1.1, 0xa855f7, 0.3, 2.5, 0.25);
        break;
      }
      case 'A-X01':
        f.reflectTimer = 2.8;
        f.reflectMulti = true;
        for (const off of [-0.35, 0, 0.35]) {
          const ang = Math.atan2(fx, fz) + off;
          this.spawnProjectile(f, aid, 'mirror_bolt', Math.sin(ang), 0, Math.cos(ang), 25, 16, 17, 0x9ef0ff);
        }
        this.vfx.spawnRing(f.x, f.y + 1.0, f.z, 0x9ef0ff, 0.5, 6.0, 0.4);
        break;
      case 'A-X02':
        this.spawnZone(f.id, 'singularity', f.x + fx * 7.5, f.y + 1.8, f.z + fz * 7.5, 12.0, 4.8, new THREE.Vector3(), 0xff3864);
        break;
      case 'A-X03':
        if (!f.bookmarkPos) {
          f.bookmarkPos = new THREE.Vector3(f.x, f.y, f.z);
          f.bookmarkTimer = 20;
          f.abilityCd = 1.0;
          this.vfx.spawnRing(f.x, f.y + 0.3, f.z, 0x00f5d4, 0.4, 3.0, 0.4);
          if (f.isPlayer) this.events.onToast('存在しない記録：現在座標を刻印');
        } else {
          this.vfx.spawnBurst(f.x, f.y + 1, f.z, 0x00f5d4, 14, 7);
          f.x = f.bookmarkPos.x; f.y = f.bookmarkPos.y + 0.3; f.z = f.bookmarkPos.z;
          f.vx = 0; f.vy = 0; f.vz = 0;
          f.bookmarkPos = null; f.bookmarkTimer = 0;
          this.vfx.spawnRing(f.x, f.y + 0.8, f.z, 0x00f5d4, 0.5, 7.0, 0.45);
          for (const t of this.fighters) {
            if (!t.alive || t.id === f.id) continue;
            const d = Math.hypot(t.x - f.x, t.z - f.z);
            if (d < 6.5) this.applyHit(f, t, 16, 19, (t.x - f.x) / (d || 1), 0.6, (t.z - f.z) / (d || 1), aid, false);
          }
        }
        break;
      case 'A-X04':
        f.superKnockbackReady = true;
        this.vfx.spawnRing(f.x, f.y + 1.0, f.z, 0xff0022, 0.5, 5.5, 0.45);
        if (f.isPlayer) this.events.onToast('百倍ボタン装填：次の通常攻撃が極限吹飛化！');
        break;
      case 'A-X05': {
        let best: Fighter | null = null;
        let bestD = 26;
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          const d = Math.hypot(t.x - f.x, t.z - f.z);
          if (d < bestD) { bestD = d; best = t; }
        }
        if (best) {
          const res = this.applyResistance(best, 'warp');
          const tx = best.x, ty = best.y, tz = best.z;
          const tvx = best.vx, tvy = best.vy, tvz = best.vz;
          best.x = f.x; best.y = f.y; best.z = f.z;
          best.vx = f.vx * res; best.vy = f.vy; best.vz = f.vz * res;
          f.x = tx; f.y = ty; f.z = tz;
          f.vx = tvx; f.vy = tvy; f.vz = tvz;
          this.vfx.spawnRing(f.x, f.y + 1, f.z, 0xff0055, 0.4, 5.0, 0.4);
          this.vfx.spawnRing(best.x, best.y + 1, best.z, 0xff0055, 0.4, 5.0, 0.4);
          if (f.isPlayer) this.events.onToast('ERROR // 座標・速度ベクトル置換完了');
        }
        break;
      }
      case 'A-X06': {
        const baseAng = Math.atan2(fx, fz);
        const batchId = this.nextStarBatchId++;
        for (const off of [-0.12, 0, 0.12]) {
          const a = baseAng + off;
          this.spawnProjectile(
            f, aid, 'star',
            Math.sin(a), 0, Math.cos(a),
            23, 8, 10, 0xffffff, 0,
            { batchId, scale: 0.9 }
          );
        }
        this.vfx.spawnRing(f.x + fx * 1.1, f.y + 1.1, f.z + fz * 1.1, 0xffffff, 0.35, 3.0, 0.25);
        break;
      }
      case 'A-X07': {
        // Normal E: お湯ぶちまけ — Flip active bathtub to launch water stream, then despawn bathtub!
        const tubIdx = this.bathtubs.findIndex((b) => b.ownerId === f.id && !b.isFusionUnlock);
        if (tubIdx < 0) {
          f.abilityCd = 0.5;
          if (f.isPlayer) this.events.onToast('召喚中の浴槽がありません（先に[Q]で浴槽を召喚）');
          break;
        }
        const tub = this.bathtubs[tubIdx];
        const col = getBathColorForTemp(tub.temp);
        this.spawnProjectile(
          f, aid, 'bath_wave',
          fx, 0, fz,
          22, 10, 18, col, 0,
          { ox: tub.x + fx * 1.2, oy: tub.y + 1.0, oz: tub.z + fz * 1.2, bathTemp: tub.temp, scale: 1.45, life: 2.2 }
        );
        this.spawnWaterPuddle(f.id, tub.x + fx * 3.5, tub.y, tub.z + fz * 3.5, 3.2, 14.0);
        this.vfx.spawnBurst(tub.x, tub.y + 1.0, tub.z, col, 20, 10);
        this.dynamicGroup.remove(tub.mesh);
        this.bathtubs.splice(tubIdx, 1);
        if (f.isPlayer) this.events.onToast(`お湯ぶちまけ！ (${tub.temp}℃)`);
        break;
      }
    }
  }

  private performAwakenedAbility(f: Fighter, aimYaw: number, aid: string, fx: number, fz: number, col: number): void {
    this.vfx.spawnRing(f.x, f.y + 0.9, f.z, col, 0.5, 6.5, 0.42);
    this.vfx.addShake(0.45);

    switch (aid) {
      case 'A-001': // 臨界収容掌: 3-way cascading shockwaves
        for (const off of [-0.24, 0, 0.24]) {
          const ang = Math.atan2(fx, fz) + off;
          this.spawnProjectile(f, aid, 'wave', Math.sin(ang), 0, Math.cos(ang), 26, 17, 23, col);
        }
        break;

      case 'A-002': // 反射の支配者: 360 mirror dome + targeted counter-beams at all nearby enemies
        f.reflectTimer = 3.2;
        f.reflectMulti = true;
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          const dx = t.x - f.x, dz = t.z - f.z, d = Math.hypot(dx, dz);
          if (d < 16 && d > 0.2) {
            this.spawnProjectile(f, aid, 'mirror_bolt', dx / d, 0, dz / d, 27, 15, 19, col);
          }
        }
        break;

      case 'A-003': { // 存在しなかった時間: Rewind self AND forcibly rewind nearby enemies
        const targetTime = this.simTime - 3.0;
        let sample = f.history[0];
        for (const h of f.history) if (h.t <= targetTime) sample = h;
        if (sample) {
          const wasFalling = f.y < -2.2 && sample.y >= -0.5;
          f.x = sample.x; f.y = sample.y + 0.3; f.z = sample.z;
          f.vx = 0; f.vy = 0; f.vz = 0;
          f.hp = Math.min(f.maxHp, sample.hp + 15);
          if (wasFalling && f.isPlayer) this.events.onClockSurvive();
        }
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          if (Math.hypot(t.x - f.x, t.z - f.z) < 13 && t.history.length > 0) {
            const ts = t.history[0];
            t.x = ts.x; t.y = ts.y + 0.5; t.z = ts.z;
            this.applyHit(f, t, 14, 18, (t.x - f.x) / 4, 0.6, (t.z - f.z) / 4, aid, false);
          }
        }
        break;
      }

      case 'A-004': // 重力からの解放: Ascending Zero-G Storm
        this.vfx.spawnRing(f.x, f.y + 0.6, f.z, col, 1.0, 12, 0.55);
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          const dx = t.x - f.x, dz = t.z - f.z, d = Math.hypot(dx, dz);
          if (d < 12) {
            t.zeroGTimer = 5.0;
            this.applyHit(f, t, 13, 21, dx / (d || 1), 1.15, dz / (d || 1), aid, false);
          }
        }
        break;

      case 'A-005': // 世界の再抽選: Zero self-damage dual chaos burst + sonic ring
        this.vfx.spawnRing(f.x, f.y + 0.8, f.z, col, 0.8, 14, 0.55);
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          const dx = t.x - f.x, dz = t.z - f.z, d = Math.hypot(dx, dz);
          if (d < 13) {
            t.zeroGTimer = 3.5;
            this.applyHit(f, t, 24, 28, dx / (d || 1), 0.78, dz / (d || 1), aid, true);
          }
        }
        for (let k = 0; k < 6; k++) {
          const ang = (k / 6) * Math.PI * 2;
          this.spawnProjectile(f, aid, 'wave', Math.sin(ang), 0, Math.cos(ang), 22, 16, 20, col);
        }
        break;

      case 'A-006': { // 観測不能: Blink behind nearest enemy + backstab shockwave
        let best: Fighter | null = null;
        let bestD = 22;
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          const d = Math.hypot(t.x - f.x, t.z - f.z);
          if (d < bestD) { bestD = d; best = t; }
        }
        if (best) {
          f.x = best.x - Math.sin(best.yaw) * 2.0;
          f.y = best.y + 0.2;
          f.z = best.z - Math.cos(best.yaw) * 2.0;
          f.invulnTimer = 0.8;
          this.applyHit(f, best, 24, 24, Math.sin(best.yaw), 0.6, Math.cos(best.yaw), aid, false);
          this.vfx.spawnBurst(best.x, best.y + 1.2, best.z, col, 20, 10);
        }
        break;
      }

      case 'A-007': { // 無限回廊: Pull nearby enemies and eject them from high-altitude exit portal
        const exitPos = new THREE.Vector3(f.x + fx * 15, f.y + 7.5, f.z + fz * 15);
        this.vfx.spawnRing(exitPos.x, exitPos.y, exitPos.z, col, 0.5, 6.0, 0.5);
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          if (Math.hypot(t.x - f.x, t.z - f.z) < 9.5) {
            t.x = exitPos.x; t.y = exitPos.y; t.z = exitPos.z;
            this.applyHit(f, t, 15, 22, fx, 0.4, fz, aid, false);
          }
        }
        break;
      }

      case 'A-008': // 存在の否定: Safe floor phase-glide + void detonation
        f.phaseSafeTimer = 2.4;
        f.invulnTimer = 2.4;
        f.vx += fx * 18;
        f.vz += fz * 18;
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          const dx = t.x - f.x, dz = t.z - f.z, d = Math.hypot(dx, dz);
          if (d < 8.5) this.applyHit(f, t, 16, 20, dx / (d || 1), 0.6, dz / (d || 1), aid, false);
        }
        break;

      case 'A-009': { // 完成しない図鑑: Dual anomaly copy + random high-risk burst
        const copied = f.copiedAnomalyId && f.copiedAnomalyId !== 'A-009' ? f.copiedAnomalyId : 'A-013';
        this.performAbility(f, aimYaw, copied);
        const bonusPool = ['A-010', 'A-014', 'A-020', 'A-004'];
        const bonus = bonusPool[Math.floor(Math.random() * bonusPool.length)];
        this.performAbility(f, aimYaw, bonus);
        break;
      }

      case 'A-010': // 絶対零度冷蔵庫: Huge ice field + 5-way cryo shards
        this.spawnZone(f.id, 'ice', f.x, f.y + 0.08, f.z, 11.5, 9.5, new THREE.Vector3(), col);
        for (const off of [-0.5, -0.25, 0, 0.25, 0.5]) {
          const ang = Math.atan2(fx, fz) + off;
          this.spawnProjectile(f, aid, 'cryo', Math.sin(ang), 0, Math.cos(ang), 24, 14, 19, col);
        }
        break;

      case 'A-011': // 次元測距儀: Wide 180-deg spatial ruler sweep up to 22m
        this.vfx.spawnRing(f.x, f.y + 1.0, f.z, col, 1.0, 18, 0.45);
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          const dx = t.x - f.x, dz = t.z - f.z, dist = Math.hypot(dx, dz);
          if (dist < 22 && (dx / (dist || 1)) * fx + (dz / (dist || 1)) * fz > 0.1) {
            const mult = Math.max(1.0, Math.min(2.6, dist / 5.5));
            this.applyHit(f, t, 15 * mult, 16 * mult, dx / (dist || 1), 0.5, dz / (dist || 1), aid, false);
          }
        }
        break;

      case 'A-012': // 天蓋の傘: High updraft + radial shockwave
        f.umbrellaTimer = 5.5;
        f.vy = 14.5;
        f.grounded = false;
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          const dx = t.x - f.x, dz = t.z - f.z, d = Math.hypot(dx, dz);
          if (d < 9) this.applyHit(f, t, 15, 20, dx / (d || 1), 0.85, dz / (d || 1), aid, false);
        }
        break;

      case 'A-013': // 破滅周波数ラジオ: Massive 12m sonic blast + 4 directional bolts
        this.vfx.spawnRing(f.x, f.y + 0.9, f.z, col, 1.0, 12.5, 0.5);
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          const dx = t.x - f.x, dz = t.z - f.z, d = Math.hypot(dx, dz);
          if (d < 12) this.applyHit(f, t, 19, 26, dx / (d || 1), 0.65, dz / (d || 1), aid, false);
        }
        for (let k = 0; k < 4; k++) {
          const ang = (k / 4) * Math.PI * 2;
          this.spawnProjectile(f, aid, 'wave', Math.sin(ang), 0, Math.cos(ang), 22, 13, 18, col);
        }
        break;

      case 'A-014': // 磁気嵐の核: Slingshot burst outward at extreme speed
        this.vfx.spawnRing(f.x, f.y + 1.0, f.z, col, 1.0, 14, 0.5);
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          const dx = t.x - f.x, dz = t.z - f.z, d = Math.hypot(dx, dz);
          if (d < 14 && d > 0.2) {
            this.applyHit(f, t, 16, 28, dx / d, 0.62, dz / d, aid, false);
          }
        }
        break;

      case 'A-015': { // 概念消しゴム: Erase up to 2 platforms + strip buffs
        const candidates = [...(this.map?.platforms ?? []), ...this.chalkPlatforms];
        let erased = 0;
        for (const p of candidates) {
          if (!p.erasable || p.erasedTimer > 0) continue;
          if (Math.hypot(p.x - (f.x + fx * 7), p.z - (f.z + fz * 7)) < 13 && erased < 2) {
            p.erasedTimer = 6.0;
            erased++;
            this.vfx.spawnBurst(p.x, p.y + 0.5, p.z, col, 16, 7);
          }
        }
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          if (Math.hypot(t.x - f.x, t.z - f.z) < 11) {
            t.reflectTimer = 0;
            t.umbrellaTimer = 0;
            this.applyHit(f, t, 14, 18, fx, 0.5, fz, aid, false);
          }
        }
        break;
      }

      case 'A-016': // 創世チョーク: Ascending 2-step sky bridge + jump boost
        this.spawnChalkPlatform(f.x + fx * 3.5, f.y + 1.2, f.z + fz * 3.5, 12);
        this.spawnChalkPlatform(f.x + fx * 7.8, f.y + 3.4, f.z + fz * 7.8, 12);
        f.vy = Math.max(f.vy, 11.5);
        break;

      case 'A-017': // 因果リモコン: 3-way inverted velocity + control bolts
        for (const off of [-0.32, 0, 0.32]) {
          const ang = Math.atan2(fx, fz) + off;
          this.spawnProjectile(f, aid, 'remote', Math.sin(ang), 0, Math.cos(ang), 21, 13, 16, col);
        }
        break;

      case 'A-018': { // 宿命の糸電話: Tether up to 3 enemies simultaneously
        let count = 0;
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id || count >= 3) continue;
          if (Math.hypot(t.x - f.x, t.z - f.z) < 16) {
            this.createTether(f, t, 7.0, 5.5);
            count++;
          }
        }
        break;
      }

      case 'A-019': // 群体粘土: Spawn 2 clones with ZERO HP cost
        for (const side of [-1.8, 1.8]) {
          this.spawnFighter(`clone_${f.id}_${Math.floor(this.simTime * 10)}_${side}`, `${f.name} [覚醒分身]`, false, 'A-001', 0, {
            isClone: true, isAwakened: true, ownerId: f.id,
            pos: new THREE.Vector3(f.x + fx * 1.8 - fz * side, f.y + 0.5, f.z + fz * 1.8 + fx * side),
          });
        }
        break;

      case 'A-020': // 星砕きの重石: Huge oblique launch gravity well
        this.spawnZone(f.id, 'gravity', f.x + fx * 7.5, f.y + 1.8, f.z + fz * 7.5, 9.0, 7.0, new THREE.Vector3(fx * 24, 42, fz * 24), col);
        break;

      case 'A-X01': // 永劫万華鏡: 6-way mirror barrage + full barrier
        f.reflectTimer = 3.5;
        f.reflectMulti = true;
        for (let k = 0; k < 6; k++) {
          const ang = Math.atan2(fx, fz) + (k - 2.5) * 0.28;
          this.spawnProjectile(f, aid, 'mirror_bolt', Math.sin(ang), 0, Math.cos(ang), 28, 17, 19, col);
        }
        break;

      case 'A-X02': // 事象の地平線: Giant 16m Singularity
        this.spawnZone(f.id, 'singularity', f.x + fx * 8.5, f.y + 2.0, f.z + fz * 8.5, 16.0, 5.2, new THREE.Vector3(), col);
        break;

      case 'A-X03': // 改竄された歴史: Full HP heal + dual-point time blast
        if (!f.bookmarkPos) {
          f.bookmarkPos = new THREE.Vector3(f.x, f.y, f.z);
          f.bookmarkTimer = 25;
          f.abilityCd = 0.8;
          if (f.isPlayer) this.events.onToast('改竄された歴史：座標刻印');
        } else {
          const oldX = f.x, oldY = f.y, oldZ = f.z;
          f.x = f.bookmarkPos.x; f.y = f.bookmarkPos.y + 0.3; f.z = f.bookmarkPos.z;
          f.vx = 0; f.vy = 0; f.vz = 0;
          f.hp = f.maxHp;
          f.bookmarkPos = null; f.bookmarkTimer = 0;
          this.vfx.spawnRing(oldX, oldY + 0.8, oldZ, col, 0.6, 8.0, 0.45);
          this.vfx.spawnRing(f.x, f.y + 0.8, f.z, col, 0.6, 8.5, 0.45);
          for (const t of this.fighters) {
            if (!t.alive || t.id === f.id) continue;
            const d1 = Math.hypot(t.x - f.x, t.z - f.z);
            const d2 = Math.hypot(t.x - oldX, t.z - oldZ);
            if (d1 < 8 || d2 < 8) this.applyHit(f, t, 20, 24, fx, 0.65, fz, aid, false);
          }
        }
        break;

      case 'A-X04': // 一万倍ボタン: Instant crimson shock-beam + extreme melee charge
        f.superKnockbackReady = true;
        this.spawnProjectile(f, aid, 'wave', fx, 0, fz, 28, 22, 32, col);
        if (f.isPlayer) this.events.onToast('一万倍ボタン解放！');
        break;

      case 'A-X05': { // SYSTEM_OVERRIDE: Swap + downward slam + invert
        let best: Fighter | null = null;
        let bestD = 30;
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          const d = Math.hypot(t.x - f.x, t.z - f.z);
          if (d < bestD) { bestD = d; best = t; }
        }
        if (best) {
          const tx = best.x, ty = best.y, tz = best.z;
          best.x = f.x; best.y = f.y; best.z = f.z;
          best.vy = -16;
          best.invertControlTimer = 5.0;
          f.x = tx; f.y = ty + 0.5; f.z = tz;
          f.vy = 6;
          this.vfx.spawnRing(f.x, f.y + 1, f.z, col, 0.5, 6.0, 0.45);
          this.vfx.spawnRing(best.x, best.y + 1, best.z, col, 0.5, 6.0, 0.45);
          if (f.isPlayer) this.events.onToast('SYSTEM_OVERRIDE // 強制座標改竄');
        }
        break;
      }

      case 'A-X06': {
        // Awakened E Stage 1: STAR SHOT (5 white stars at random -10°..+10°, 8 dmg each, ~7.2m range, 3s duration, 40% self-slow)
        const baseAng = Math.atan2(fx, fz);
        f.starShotTimer = 3.0;
        for (let k = 0; k < 5; k++) {
          const randDeg = (Math.random() * 20 - 10) * (Math.PI / 180);
          const a = baseAng + randDeg;
          this.spawnProjectile(
            f, aid, 'star_awk',
            Math.sin(a), 0, Math.cos(a),
            18, 8, 9, 0xffffff, 0,
            { life: 3.1, maxDist: 7.2, scale: 1.05 }
          );
        }
        if (f.isPlayer) this.events.onToast('STAR SHOT展開 — [E]再発動でCRYSTAL BURST！');
        break;
      }

      case 'A-021': {
        // Awakened E: 運命投擲 — 8 dmg, uniform 10..50% guaranteed slow for 5s, 3D 1D100 polyhedron flies!
        const slowPct = 10 + Math.floor(Math.random() * 41); // 10..50 uniform integer
        this.spawnProjectile(
          f, aid, 'dice_awk',
          fx, 0.02, fz,
          26, 8, 12, col, 0,
          { diceSlowPct: slowPct, life: 3.0 }
        );
        this.vfx.spawnRing(f.x + fx * 1.1, f.y + 1.1, f.z + fz * 1.1, 0xfacc15, 0.35, 3.2, 0.28);
        break;
      }

      case 'A-X07': {
        // Awakened E: Wide 3-way torrent from summoned bathtub!
        const tubIdx = this.bathtubs.findIndex((b) => b.ownerId === f.id && !b.isFusionUnlock);
        if (tubIdx < 0) {
          f.abilityCd = 0.5;
          if (f.isPlayer) this.events.onToast('召喚中の浴槽がありません（先に[Q]で浴槽を召喚）');
          break;
        }
        const tub = this.bathtubs[tubIdx];
        const wCol = getBathColorForTemp(tub.temp);
        const baseAng = Math.atan2(fx, fz);
        for (const off of [-0.34, 0, 0.34]) {
          const a = baseAng + off;
          this.spawnProjectile(
            f, aid, 'bath_wave',
            Math.sin(a), 0, Math.cos(a),
            24, 12, 22, wCol, 0,
            { ox: tub.x + Math.sin(a) * 1.2, oy: tub.y + 1.0, oz: tub.z + Math.cos(a) * 1.2, bathTemp: tub.temp, scale: 1.7, life: 2.5 }
          );
        }
        this.spawnWaterPuddle(f.id, tub.x + fx * 4.0, tub.y, tub.z + fz * 4.0, 4.0, 16.0);
        this.vfx.spawnBurst(tub.x, tub.y + 1.1, tub.z, wCol, 28, 12);
        this.dynamicGroup.remove(tub.mesh);
        this.bathtubs.splice(tubIdx, 1);
        if (f.isPlayer) this.events.onToast(`覚醒お湯ぶちまけ：広域水流発射！ (${tub.temp}℃)`);
        break;
      }
    }
  }

  private spawnChalkPlatform(cx: number, cy: number, cz: number, life: number): void {
    if (this.chalkPlatforms.length >= 8) {
      const old = this.chalkPlatforms.shift();
      if (old?.mesh) this.dynamicGroup.remove(old.mesh);
    }
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 0.5, 4.4),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0xd8f0ff,
        emissiveIntensity: 0.55,
        roughness: 0.4,
      })
    );
    mesh.position.set(cx, cy, cz);
    this.dynamicGroup.add(mesh);
    this.chalkPlatforms.push({
      id: `chalk_${Date.now()}_${Math.random()}`,
      x: cx, y: cy, z: cz, w: 4.4, h: 0.5, d: 4.4,
      erasable: true,
      erasedTimer: 0,
      corruptedTimer: 0,
      isTemporary: true,
      tempLife: life,
      mesh,
    });
    this.vfx.spawnBurst(cx, cy, cz, 0xffffff, 10, 4);
  }

  private createTether(a: Fighter, b: Fighter, life: number, maxDist: number): void {
    const geo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(a.x, a.y + 1, a.z),
      new THREE.Vector3(b.x, b.y + 1, b.z),
    ]);
    const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0xff8c42 }));
    this.dynamicGroup.add(line);
    this.tethers.push({ aId: a.id, bId: b.id, life, maxDist, line });
    this.vfx.spawnFloatingText(b.x, b.y + 2.2, b.z, '拘束接続', '#ff8c42');
  }

  private spawnZone(
    ownerId: string,
    kind: FieldZone['kind'],
    x: number,
    y: number,
    z: number,
    radius: number,
    life: number,
    gravityDir: THREE.Vector3,
    colorHex: number
  ): void {
    let mesh: THREE.Mesh;
    if (kind === 'ice' || kind === 'flash_freeze') {
      mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(radius, radius, 0.14, 24),
        new THREE.MeshStandardMaterial({
          color: colorHex,
          emissive: colorHex,
          emissiveIntensity: kind === 'flash_freeze' ? 0.85 : 0.45,
          transparent: true,
          opacity: kind === 'flash_freeze' ? 0.62 : 0.48,
          roughness: 0.1,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -1,
        })
      );
      y += 0.04 + (this.zones.length % 6) * 0.018;
    } else if (kind === 'singularity') {
      mesh = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.1, 1),
        new THREE.MeshBasicMaterial({ color: 0x050208 })
      );
      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(1.8, 0.12, 8, 24),
        new THREE.MeshBasicMaterial({ color: colorHex })
      );
      mesh.add(halo);
    } else {
      mesh = new THREE.Mesh(
        new THREE.SphereGeometry(radius, 18, 12),
        new THREE.MeshBasicMaterial({
          color: colorHex,
          transparent: true,
          opacity: 0.18,
          wireframe: true,
        })
      );
    }
    mesh.position.set(x, y, z);
    this.dynamicGroup.add(mesh);
    this.zones.push({ ownerId, kind, x, y, z, radius, life, maxLife: life, gravityDir, mesh });
  }

  private registerPullSource(target: Fighter, sourceId: string): void {
    if (!target.isPlayer) return;
    target.pullSources.set(sourceId, this.simTime);
    if (target.pullSources.size >= 3) {
      this.events.onUnlockAnomaly('A-X02');
    }
  }

  private applyHit(
    attacker: Fighter | null,
    target: Fighter,
    damage: number,
    baseKnockback: number,
    dirX: number,
    dirY: number,
    dirZ: number,
    anomalyId: string,
    viaButton: boolean,
    hitTag: Fighter['lastHitTag'] = 'normal'
  ): void {
    if (this.mode === 'LOBBY') return; // Lobby invincibility!
    if (!target.alive || target.invulnTimer > 0) return;

    const dmgReduce = target.dmgReduceTimer > 0 ? target.dmgReduceMult : 1.0;
    const finalDamage = damage * dmgReduce;

    // Support Item: Safety Device prevents one lethal HP hit per 30s
    if (
      target.hp - finalDamage <= 0 &&
      target.equippedSupport === 'SUP_SAFETY' &&
      target.supportSafetyCd <= 0
    ) {
      target.hp = 1;
      target.supportSafetyCd = 30.0;
      target.invulnTimer = Math.max(target.invulnTimer, 0.8);
      this.vfx.spawnRing(target.x, target.y + 1.0, target.z, 0x34d399, 0.4, 4.2, 0.35);
      this.vfx.spawnFloatingText(target.x, target.y + 2.3, target.z, '安全装置発動！ HP1耐え', '#34d399');
    } else {
      target.hp = Math.max(0, target.hp - finalDamage);
    }
    target.damageTaken += finalDamage;
    target.copiedAnomalyId = anomalyId;
    if (attacker) {
      target.lastHitBy = attacker.isClone && attacker.ownerId ? attacker.ownerId : attacker.id;
      target.lastHitTime = this.simTime;
      target.lastHitAnomaly = anomalyId;
      target.lastHitByButton = viaButton;
      target.lastHitTag = hitTag;
    }

    const damageMult = 1 + (target.damageTaken / 100) * 1.35;
    const disasterMult = this.activeDisaster === 'GRAVITY_COLLAPSE' ? 1.45 : 1.0;
    const bootsMult = target.equippedSupport === 'SUP_BOOTS' ? 0.88 : 1.0;
    const totalKb = baseKnockback * damageMult * disasterMult * bootsMult;
    target.vx += dirX * totalKb;
    target.vy = Math.max(target.vy, dirY * totalKb * 0.55 + 3.5);
    target.vz += dirZ * totalKb;
    target.grounded = false;
    target.knockbackTimer = Math.min(0.85, 0.25 + totalKb * 0.015);
    // Open Ukemi (Tech Recovery) 0.20s window (0.30s with SUP_BOOTS)
    target.ukemiWindow = target.equippedSupport === 'SUP_BOOTS' ? 0.3 : 0.2;

    const heavy = totalKb > 22;
    this.vfx.spawnBurst(target.x, target.y + 1.1, target.z, heavy ? 0xe6242f : 0xffffff, heavy ? 16 : 8, heavy ? 11 : 7);
    this.vfx.spawnRing(target.x, target.y + 1.0, target.z, heavy ? 0xe6242f : 0xffffff, 0.4, heavy ? 4.5 : 2.6, 0.3);
    this.vfx.spawnFloatingText(target.x, target.y + 2.1, target.z, `-${Math.round(finalDamage)}`, heavy ? '#ff4752' : '#ffffff');

    if (attacker?.isPlayer || target.isPlayer) {
      this.audio.playHit(heavy);
      this.vfx.addShake(heavy ? 0.55 : 0.22);
      if (heavy) this.vfx.triggerHitstop(0.045);
    }

    if (target.hp <= 0) {
      this.eliminateFighter(target, false);
    }
  }

  private eliminateFighter(victim: Fighter, isRingOut: boolean): void {
    if (!victim.alive) return;
    victim.alive = false;
    victim.deaths++;
    victim.streakKills = 0;
    victim.bountyStreak = 0;
    victim.lowHpKills = 0;
    if (victim.isPlayer) {
      // Reset deathless Destiny Dice QUEST 5 progress on death
      victim.diceConsecSix = 0;
      victim.diceBetQUses = 0;
      victim.diceBetKills = 0;
      this.events.onDiceQuestProgress('bet_reset', 0);
      if (this.mode === 'BOSS_RIFT') {
        this.bossFightDeaths++;
      }
    }
    victim.respawnTimer = victim.isPlayer ? 2.0 : 2.8;
    victim.root.visible = false;

    this.vfx.spawnBurst(victim.x, Math.max(victim.y + 1, -8), victim.z, 0xe6242f, 26, 14, 1.35, 0.65);
    this.vfx.spawnRing(victim.x, Math.max(victim.y + 1, -8), victim.z, 0xe6242f, 1.0, 9.5, 0.5);

    let killer: Fighter | undefined;
    if (victim.lastHitBy && this.simTime - victim.lastHitTime < 9.0) {
      killer = this.fighters.find((f) => f.id === victim.lastHitBy);
    }
    if (killer && killer.id !== victim.id) {
      killer.kills++;
      killer.streakKills++;

      // Bounty System with Anti-Collusion (ignore same-target repeat within 25s)
      const prevSameKill = killer.recentVictimKills.get(victim.id) ?? -999;
      const isCollusionRepeat = this.simTime - prevSameKill < 25.0;
      killer.recentVictimKills.set(victim.id, this.simTime);
      if (!isCollusionRepeat) {
        killer.bountyStreak++;
        const tier = getBountyTier(killer.bountyStreak);
        if (tier && [5, 10, 20, 30, 50].includes(killer.bountyStreak)) {
          this.events.onToast(`賞金首指定 // ${killer.name} [${tier.rank}] 報酬倍率 x${tier.multiplier.toFixed(1)}`);
        }
      }

      const aid = victim.lastHitAnomaly ?? killer.anomalyId;
      const aName = killer.isAwakened
        ? (AWAKENING_MAP[aid]?.awakenedName ?? ANOMALY_MAP[aid]?.name ?? aid)
        : (ANOMALY_MAP[aid]?.name ?? aid);

      if (killer.isPlayer) {
        const bountyMult = getBountyTier(victim.bountyStreak)?.multiplier ?? 1.0;
        let xpGain = Math.round(25 * bountyMult);
        if (victim.isResearchTarget) {
          victim.isResearchTarget = false;
          xpGain += 55;
          this.events.onToast(`研究対象 ${victim.name} を撃破！ 特別研究ボーナス XP +55`);
        }
        this.events.onMasteryXp(aid, xpGain);

        if (victim.lastHitByButton) {
          this.playerButtonKillTimes.push(this.simTime);
          this.playerButtonKillTimes = this.playerButtonKillTimes.filter((t) => this.simTime - t <= 3.5);
          if (this.playerButtonKillTimes.length >= 2) {
            this.events.onUnlockAnomaly('A-X04');
          }
        }
        if (aid === 'A-X06') {
          if (victim.lastHitTag === 'x_slash') this.events.onXSlashKill();
          if (victim.lastHitTag === 'star_interact') this.events.onStarInteractKill();
          if (killer.hp <= 10 && killer.alive) {
            killer.lowHpKills++;
            this.events.onLowHpSurvivalKills(killer.lowHpKills);
          }
        }
        // Destiny Dice (A-021) Awakening Quests
        if (killer.anomalyId === 'A-021' && !killer.isAwakened) {
          // QUEST 2: Kill within 10s of self-damage from roll 1
          if (this.simTime - killer.diceOneHurtTime <= 10.0) {
            this.events.onDiceQuestProgress('one_revenge', 1);
          }
          // QUEST 3: Kill enemy afflicted with Normal E 30% slow during slow duration
          if (victim.slowTimer > 0 && victim.slowFromDice30 && victim.slowSourceId === killer.id) {
            this.events.onDiceQuestProgress('max_slow_ko', 1);
          }
          // QUEST 4: Kill within 10s of any normal 1D6 face (1..6)
          if (
            !killer.lastDiceWasAwakened &&
            killer.lastDiceRoll !== null &&
            killer.lastDiceRoll >= 1 &&
            killer.lastDiceRoll <= 6 &&
            this.simTime - killer.lastDiceRollTime <= 10.0
          ) {
            this.events.onDiceQuestProgress('face_ko', killer.lastDiceRoll);
          }
          // QUEST 5: Deathless 30 Q uses + 20 kills
          killer.diceBetKills++;
          this.events.onDiceQuestProgress('bet_update', Math.min(30, killer.diceBetQUses) + Math.min(20, killer.diceBetKills));
        }
      }
      this.events.onKill(killer.name, victim.name, aName, killer.isPlayer, aid, victim.lastHitByButton, isRingOut, killer.streakKills);
    } else {
      this.events.onKill('VOID', victim.name, isRingOut ? '場外落下' : '異常崩壊', false, 'VOID', false, isRingOut, 0);
    }

    if (victim.isPlayer || killer?.isPlayer) {
      this.audio.playRingOut();
      this.vfx.addShake(0.6);
    }
  }

  private respawnFighter(f: Fighter): void {
    const sp = this.map
      ? this.map.spawns[Math.floor(Math.random() * this.map.spawns.length)]
      : new THREE.Vector3(0, 3, 0);
    f.x = sp.x;
    f.y = sp.y + 1.2;
    f.z = sp.z;
    f.vx = 0;
    f.vy = 0;
    f.vz = 0;
    f.hp = f.maxHp;
    f.damageTaken = 0;
    f.alive = true;
    f.invulnTimer = 1.6;
    f.zeroGTimer = 0;
    f.invertControlTimer = 0;
    f.reflectTimer = 0;
    f.slowTimer = 0;
    f.slowStrength = 0;
    f.sealTimer = 0;
    f.airDashUsed = false;
    f.ledgeGrabTimer = 0;
    f.ledgeGrabPos = null;
    f.consecutiveLedgeGrabs = 0;
    f.history = [];
    this.vfx.spawnRing(f.x, f.y + 0.3, f.z, 0xffffff, 0.4, 3.2, 0.35);
  }

  private computeBotIntent(f: Fighter, dt: number): {
    moveX: number;
    moveZ: number;
    jump: boolean;
    dash: boolean;
    attack: boolean;
    ability: boolean;
    qSkill: boolean;
  } {
    f.aiDecisionTimer -= dt;
    if (f.aiDecisionTimer <= 0) {
      f.aiDecisionTimer = 0.45 + Math.random() * 0.65;
      f.aiStrafeDir = Math.random() < 0.5 ? 1 : -1;
      let nearest: Fighter | null = null;
      let bestD = 999;
      for (const other of this.fighters) {
        if (!other.alive || other.id === f.id) continue;
        if (f.isClone && other.id === f.ownerId) continue;
        const d = Math.hypot(other.x - f.x, other.z - f.z);
        if (d < bestD) { bestD = d; nearest = other; }
      }
      f.aiTargetId = nearest?.id ?? null;
    }

    const distFromCenter = Math.hypot(f.x, f.z);
    if (distFromCenter > 26 || f.y < -1.5) {
      return {
        moveX: -f.x / (distFromCenter || 1),
        moveZ: -f.z / (distFromCenter || 1),
        jump: f.grounded && f.y < 0.2,
        dash: f.dashCd <= 0 && f.y < -1.0,
        attack: false,
        ability: f.anomalyId === 'A-003' && f.y < -2.0,
        qSkill: false,
      };
    }

    const target = this.fighters.find((t) => t.id === f.aiTargetId && t.alive);
    if (!target) {
      return { moveX: 0, moveZ: 0, jump: false, dash: false, attack: false, ability: false, qSkill: false };
    }

    const dx = target.x - f.x;
    const dz = target.z - f.z;
    const dist = Math.hypot(dx, dz) || 1;
    const nx = dx / dist;
    const nz = dz / dist;

    const passive = this.mode === 'TRAINING' && !f.isClone && f.damageTaken === 0;
    if (passive) {
      return { moveX: 0, moveZ: 0, jump: false, dash: false, attack: false, ability: false, qSkill: false };
    }

    const moveX = dist > 2.6 ? nx + -nz * 0.25 * f.aiStrafeDir : -nz * f.aiStrafeDir;
    const moveZ = dist > 2.6 ? nz + nx * 0.25 * f.aiStrafeDir : nx * f.aiStrafeDir;
    const attack = dist < 3.4 && f.attackCd <= 0;
    const ability = dist < 11.5 && f.abilityCd <= 0 && Math.random() < 0.04;
    const qSkill = (f.anomalyId === 'A-021' || f.anomalyId === 'A-X07' || f.anomalyId === 'A-X06') && f.qCd <= 0 && Math.random() < 0.025;
    const dash = dist > 9 && dist < 16 && f.dashCd <= 0 && Math.random() < 0.02;
    const jump = f.grounded && (target.y > f.y + 1.0 || Math.random() < 0.008);

    return { moveX, moveZ, jump, dash, attack, ability, qSkill };
  }
}
