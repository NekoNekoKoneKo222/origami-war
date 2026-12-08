import * as THREE from 'three';
import {
  ABILITY_SPECS,
  AbilityId,
  MatchConfig,
  OrigamiBlueprint,
  PAPER_TYPES,
  PART_LABELS,
  PartCategoryId,
  RecognitionReport,
} from '../types';
import {
  BuiltOrigamiModel,
  buildOrigamiModel,
  disposeOrigamiModel,
  updateOrigamiModelTransform,
} from '../origami/meshEngine';
import { defaultRecognizer } from '../origami/recognizer';
import { BuiltArena, buildArena } from '../maps';
import { audio } from '../audio';
import type { NetInput, NetRoster, NetSnapshot } from '../network';

export interface PartRuntimeState {
  sheetId: string;
  category: PartCategoryId;
  label: string;
  hp: number;
  maxHp: number;
  broken: boolean;
}

export interface CombatUnit {
  id: string;
  name: string;
  isPlayer: boolean;
  team: number; // 0 = player/blue, 1 = enemy/red, or unique in royale
  blueprint: OrigamiBlueprint;
  report: RecognitionReport;
  model: BuiltOrigamiModel;
  root: THREE.Group;
  hpBarGroup: THREE.Group;
  hpBarFill: THREE.Mesh;
  ringIndicator: THREE.Mesh;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  yaw: number;
  hp: number;
  maxHp: number;
  energy: number;
  maxEnergy: number;
  alive: boolean;
  respawnTimer: number;
  flying: boolean;
  transformed: boolean;
  transformT: number;
  transformTarget: number;
  transformLockTimer: number;
  transformCooldown: number;
  dodgeCooldown: number;
  dodgeTimer: number;
  normalCd: number;
  specialCd: number;
  skillQCd: number;
  skillECd: number;
  shieldTimer: number;
  boostTimer: number;
  wetTimer: number;
  kills: number;
  parts: PartRuntimeState[];
  brokenSheets: Set<string>;
  aiTimer: number;
  aiStrafeDir: number;
}

interface Projectile {
  netId: number;
  mesh: THREE.Mesh;
  ownerId: string;
  team: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  damage: number;
  radius: number;
  splashRadius: number;
  life: number;
  gravity: number;
  color: number;
}

interface ScrapParticle {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  rz: number;
  life: number;
}

interface ScrapPickup {
  mesh: THREE.Mesh;
  x: number;
  z: number;
  active: boolean;
  respawnTimer: number;
}

export interface HudPopup {
  id: number;
  text: string;
  kind: 'dmg' | 'crit' | 'rip';
  sx: number; // 0..100 viewport %
  sy: number; // 0..100 viewport %
  alpha: number;
  scale: number;
}

interface WorldPopup {
  id: number;
  text: string;
  kind: 'dmg' | 'crit' | 'rip';
  x: number;
  y: number;
  z: number;
  life: number;
  maxLife: number;
}

export interface CombatHudSnapshot {
  mode: MatchConfig['mode'];
  map: MatchConfig['map'];
  timeLeft: number;
  scoreBlue: number;
  scoreRed: number;
  aliveCount: number;
  playerHp: number;
  playerMaxHp: number;
  playerEnergy: number;
  playerMaxEnergy: number;
  playerFlying: boolean;
  playerCanFly: boolean;
  playerTransformed: boolean;
  playerCanTransform: boolean;
  playerWet: boolean;
  playerKills: number;
  parts: Array<{ label: string; hpRatio: number; broken: boolean }>;
  teamRoster: Array<{ name: string; hpRatio: number; alive: boolean; isPlayer: boolean }>;
  minimapUnits: Array<{ nx: number; nz: number; team: number; isPlayer: boolean; alive: boolean }>;
  popups: HudPopup[];
  cooldowns: {
    normal: number;
    special: number;
    dodge: number;
    skillQ: number;
    skillE: number;
    transform: number;
  };
  loadoutLabels: {
    normal: string;
    special: string;
    skillQ: string;
    skillE: string;
  };
  killFeed: string[];
  finished: boolean;
  victory: boolean;
  resultText: string;
}

export class CombatEngine {
  public readonly scene: THREE.Scene;
  public readonly camera: THREE.PerspectiveCamera;
  private sunLight: THREE.DirectionalLight;

  private arena: BuiltArena | null = null;
  private units: CombatUnit[] = [];
  private projectiles: Projectile[] = [];
  private scraps: ScrapParticle[] = [];
  private pickups: ScrapPickup[] = [];
  private popups: WorldPopup[] = [];
  private nextPopupId = 1;
  private networkRole: 'local' | 'server' | 'client' = 'local';
  private remoteInputs = new Map<string, NetInput>();
  private pendingActions = new Set<string>();
  private nextProjectileId = 1;
  private snapshotTargets = new Map<string, { x:number; y:number; z:number; yaw:number }>();
  private networkShots = new Map<number, THREE.Mesh>();
  private virtualMoveX = 0;
  private virtualMoveZ = 0;
  private royaleRingMesh: THREE.Mesh | null = null;
  private royaleRadius = 28;

  private config: MatchConfig = {
    mode: 'cpu',
    map: 'school_desk',
    difficulty: 'normal',
    durationSec: 180,
  };

  public timeLeft = 180;
  public scoreBlue = 0;
  public scoreRed = 0;
  public finished = false;
  public victory = false;
  public resultText = '';
  public killFeed: string[] = [];

  private keys = new Set<string>();
  private mouseNdc = new THREE.Vector2(0, 0);
  private mouseDownLeft = false;
  private mouseDownRight = false;
  private aimWorld = new THREE.Vector3(0, 0, -5);
  private raycaster = new THREE.Raycaster();
  private groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  private shakeTime = 0;
  private shakeIntensity = 0;

  // Shared low-poly projectile & confetti geometries (lightweight for iPad!)
  private dartGeo = new THREE.ConeGeometry(0.22, 0.85, 4);
  private shellGeo = new THREE.OctahedronGeometry(0.32, 0);
  private scrapGeo = new THREE.PlaneGeometry(0.32, 0.32);

  constructor(aspect: number) {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xf6ebd8);
    this.scene.fog = new THREE.Fog(0xf6ebd8, 36, 78);

    this.camera = new THREE.PerspectiveCamera(44, aspect, 0.2, 120);
    this.camera.position.set(0, 18, 15);

    const hemi = new THREE.HemisphereLight(0xfff9f0, 0xcabca6, 1.55);
    this.scene.add(hemi);

    this.sunLight = new THREE.DirectionalLight(0xfff6e5, 2.3);
    this.sunLight.position.set(14, 26, 12);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 65;
    this.sunLight.shadow.camera.left = -24;
    this.sunLight.shadow.camera.right = 24;
    this.sunLight.shadow.camera.top = 24;
    this.sunLight.shadow.camera.bottom = -24;
    this.sunLight.shadow.bias = -0.0008;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);
  }

  public startMatch(
    config: MatchConfig,
    playerBlueprint: OrigamiBlueprint,
    playerName: string,
    botBlueprints: OrigamiBlueprint[], network?: { roster: NetRoster[]; selfId: string; role: 'server' | 'client' }
  ): void {
    this.cleanup();
    this.networkRole = network?.role ?? 'local';
    this.config = { ...config };
    this.timeLeft = config.mode === 'sandbox' ? 300 : Math.min(300, config.durationSec);
    this.scoreBlue = 0;
    this.scoreRed = 0;
    this.finished = false;
    this.victory = false;
    this.resultText = '';
    this.killFeed = [];
    this.royaleRadius = 28;

    // Build Arena
    const arena = buildArena(config.map, config.mode === 'control');
    this.arena = arena;
    this.scene.background = new THREE.Color(arena.skyColor);
    this.scene.fog = new THREE.Fog(arena.fogColor, 36, 78);
    this.scene.add(arena.group);

    // Royale shrinking ring
    if (config.mode === 'royale') {
      const ringGeo = new THREE.RingGeometry(27.5, 28.4, 48);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xe54d42,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.72,
      });
      this.royaleRingMesh = new THREE.Mesh(ringGeo, ringMat);
      this.royaleRingMesh.rotation.x = -Math.PI / 2;
      this.royaleRingMesh.position.y = 0.14;
      this.scene.add(this.royaleRingMesh);
    }

    // Spawn pickups
    for (const sp of arena.scrapSpawns) {
      const mesh = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.45, 0),
        new THREE.MeshStandardMaterial({
          color: 0x5fd17c,
          emissive: 0x1d6b38,
          emissiveIntensity: 0.35,
          roughness: 0.4,
        })
      );
      mesh.position.set(sp.x, 0.7, sp.z);
      mesh.castShadow = true;
      this.scene.add(mesh);
      this.pickups.push({ mesh, x: sp.x, z: sp.z, active: true, respawnTimer: 0 });
    }

    if (network) {
      const teamCounts = [0, 0];
      network.roster.forEach((member, i) => {
        const angle = i / network.roster.length * Math.PI * 2;
        const sp = config.mode === 'royale' ? {x: Math.sin(angle)*19, z: Math.cos(angle)*19} : this.getSpawnPosition(member.team, teamCounts[member.team]++, config.mode);
        this.units.push(this.createUnit(member.id, member.name, member.id === network.selfId, member.team, member.blueprint, sp.x, sp.z));
      });
      const p = this.getPlayer();
      if (p) { this.camera.position.set(p.x, 17, p.z+14); this.camera.lookAt(p.x, .8, p.z); }
      return;
    }
    // Spawn Player
    const playerSpawn = this.getSpawnPosition(0, 0, config.mode);
    const playerUnit = this.createUnit(
      'player',
      playerName,
      true,
      0,
      playerBlueprint,
      playerSpawn.x,
      playerSpawn.z
    );
    this.units.push(playerUnit);

    // Spawn Bots according to mode
    const pickBotBp = (idx: number) => botBlueprints[idx % botBlueprints.length];

    if (config.mode === 'sandbox') {
      // Spawn 3 practice target origami bots
      for (let i = 0; i < 3; i++) {
        const sp = { x: -8 + i * 8, z: -12 };
        this.units.push(
          this.createUnit(`dummy_${i}`, `練習ターゲット ${i + 1}`, false, 1, pickBotBp(i), sp.x, sp.z)
        );
      }
    } else if (config.mode === 'duel') {
      const sp = this.getSpawnPosition(1, 0, config.mode);
      this.units.push(this.createUnit('cpu_0', 'ライバル折紙', false, 1, pickBotBp(1), sp.x, sp.z));
    } else if (config.mode === 'royale') {
      for (let i = 1; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        const r = 19;
        this.units.push(
          this.createUnit(
            `cpu_${i}`,
            `紙ファイター ${i}`,
            false,
            i + 1, // Each combatant is their own team!
            pickBotBp(i),
            Math.cos(angle) * r,
            Math.sin(angle) * r
          )
        );
      }
    } else {
      // team, control, cpu (4v4 or 3v3)
      const perTeam = config.mode === 'cpu' ? 3 : 4;
      for (let i = 1; i < perTeam; i++) {
        const sp = this.getSpawnPosition(0, i, config.mode);
        this.units.push(
          this.createUnit(`ally_${i}`, `味方折紙 ${i}`, false, 0, pickBotBp(i), sp.x, sp.z)
        );
      }
      for (let i = 0; i < perTeam; i++) {
        const sp = this.getSpawnPosition(1, i, config.mode);
        this.units.push(
          this.createUnit(`enemy_${i}`, `敵折紙 ${i + 1}`, false, 1, pickBotBp(i + 2), sp.x, sp.z)
        );
      }
    }

    // Immediate camera snap
    this.camera.position.set(playerUnit.x, 17, playerUnit.z + 14);
    this.camera.lookAt(playerUnit.x, 0.8, playerUnit.z);
  }

  private getSpawnPosition(team: number, slotIndex: number, mode: MatchConfig['mode']): { x: number; z: number } {
    if (mode === 'sandbox') return { x: 0, z: 10 };
    if (mode === 'royale') return { x: 0, z: 19 };
    const spread = (slotIndex - 1.5) * 5.2;
    return team === 0 ? { x: spread, z: 18 } : { x: spread, z: -18 };
  }

  private createUnit(
    id: string,
    name: string,
    isPlayer: boolean,
    team: number,
    blueprint: OrigamiBlueprint,
    x: number,
    z: number
  ): CombatUnit {
    const report = defaultRecognizer.analyze(blueprint);
    const model = buildOrigamiModel(blueprint, 0);
    const root = new THREE.Group();
    root.position.set(x, 0, z);
    root.add(model.group);

    // Team ring under the origami
    const ringColor = isPlayer ? 0x2fa65a : team === 0 ? 0x2f80ed : 0xe54d42;
    const ringIndicator = new THREE.Mesh(
      new THREE.RingGeometry(1.15, 1.42, 24),
      new THREE.MeshBasicMaterial({
        color: ringColor,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.78,
      })
    );
    ringIndicator.rotation.x = -Math.PI / 2;
    ringIndicator.position.y = 0.06;
    root.add(ringIndicator);

    // Floating 3D HP bar above unit
    const hpBarGroup = new THREE.Group();
    hpBarGroup.position.set(0, 2.45, 0);

    const barBg = new THREE.Mesh(
      new THREE.PlaneGeometry(1.8, 0.22),
      new THREE.MeshBasicMaterial({ color: 0x2a241e, side: THREE.DoubleSide })
    );
    hpBarGroup.add(barBg);

    const hpBarFill = new THREE.Mesh(
      new THREE.PlaneGeometry(1.72, 0.15),
      new THREE.MeshBasicMaterial({ color: ringColor, side: THREE.DoubleSide })
    );
    hpBarFill.position.set(0, 0, 0.01);
    hpBarGroup.add(hpBarFill);
    root.add(hpBarGroup);

    this.scene.add(root);

    const parts: PartRuntimeState[] = report.parts.map((p) => ({
      sheetId: p.sheetId,
      category: p.category,
      label: PART_LABELS[p.category],
      hp: p.maxHp,
      maxHp: p.maxHp,
      broken: false,
    }));

    return {
      id,
      name,
      isPlayer,
      team,
      blueprint,
      report,
      model,
      root,
      hpBarGroup,
      hpBarFill,
      ringIndicator,
      x,
      y: 0,
      z,
      vx: 0,
      vy: 0,
      vz: 0,
      yaw: team === 0 ? 0 : Math.PI,
      hp: report.stats.maxHp,
      maxHp: report.stats.maxHp,
      energy: 100,
      maxEnergy: 100,
      alive: true,
      respawnTimer: 0,
      flying: false,
      transformed: false,
      transformT: 0,
      transformTarget: 0,
      transformLockTimer: 0,
      transformCooldown: 0,
      dodgeCooldown: 0,
      dodgeTimer: 0,
      normalCd: 0,
      specialCd: 0,
      skillQCd: 0,
      skillECd: 0,
      shieldTimer: 0,
      boostTimer: 0,
      wetTimer: 0,
      kills: 0,
      parts,
      brokenSheets: new Set(),
      aiTimer: 0.4 + Math.random() * 0.6,
      aiStrafeDir: Math.random() < 0.5 ? -1 : 1,
    };
  }

  public getPlayer(): CombatUnit | undefined {
    return this.units.find((u) => u.isPlayer);
  }

  // Input Handlers
  public onKeyDown(code: string): void {
    const first = !this.keys.has(code);
    this.keys.add(code);
    if (this.networkRole === 'client') {
      const actions: Record<string,string> = {Space:'dodge',KeyQ:'q',KeyE:'e',KeyR:'transform',KeyF:'flight',KeyJ:'normal',KeyK:'special'};
      if (first && actions[code]) this.pendingActions.add(actions[code]);
      return;
    }
    const p = this.getPlayer();
    if (!p || !p.alive || this.finished) return;

    if (code === 'Space') this.triggerDodge(p);
    else if (code === 'KeyQ') this.triggerAbility(p, p.blueprint.loadout.skillQ, 'q');
    else if (code === 'KeyE') this.triggerAbility(p, p.blueprint.loadout.skillE, 'e');
    else if (code === 'KeyR') this.triggerTransform(p);
    else if (code === 'KeyF') this.triggerFlightToggle(p);
    else if (code === 'KeyJ') this.triggerAbility(p, p.blueprint.loadout.normal, 'normal');
    else if (code === 'KeyK') this.triggerAbility(p, p.blueprint.loadout.special, 'special');
  }

  public onKeyUp(code: string): void {
    this.keys.delete(code);
  }

  public onPointerMove(ndcX: number, ndcY: number): void {
    this.mouseNdc.set(ndcX, ndcY);
  }

  public onPointerDown(button: number, ndcX: number, ndcY: number): void {
    this.mouseNdc.set(ndcX, ndcY);
    if (button === 0) this.mouseDownLeft = true;
    if (button === 2) this.mouseDownRight = true;
  }

  public onPointerUp(button: number): void {
    if (button === 0) this.mouseDownLeft = false;
    if (button === 2) this.mouseDownRight = false;
  }

  public triggerPlayerAction(action: 'normal' | 'special' | 'dodge' | 'q' | 'e' | 'transform' | 'flight'): void {
    if (this.networkRole === 'client') { this.pendingActions.add(action); return; }
    const p = this.getPlayer();
    if (!p || !p.alive || this.finished) return;
    if (action === 'normal') this.triggerAbility(p, p.blueprint.loadout.normal, 'normal');
    else if (action === 'special') this.triggerAbility(p, p.blueprint.loadout.special, 'special');
    else if (action === 'dodge') this.triggerDodge(p);
    else if (action === 'q') this.triggerAbility(p, p.blueprint.loadout.skillQ, 'q');
    else if (action === 'e') this.triggerAbility(p, p.blueprint.loadout.skillE, 'e');
    else if (action === 'transform') this.triggerTransform(p);
    else if (action === 'flight') this.triggerFlightToggle(p);
  }

  private getEffectivePartFactor(u: CombatUnit, cats: PartCategoryId[]): number {
    const matching = u.parts.filter((p) => cats.includes(p.category));
    if (matching.length === 0) return 1.0;
    const intact = matching.filter((p) => !p.broken).length;
    return 0.35 + 0.65 * (intact / matching.length);
  }

  private triggerTransform(u: CombatUnit): void {
    if (!u.report.stats.canTransform) return;
    if (u.transformCooldown > 0) return;
    // Check if hinge parts are broken
    const hingeBroken = u.parts.some((p) => p.category === 'hinge' && p.broken);
    if (hingeBroken) {
      if (u.isPlayer) this.pushKillFeed('ヒンジ破損のため変形できません！');
      return;
    }
    u.transformed = !u.transformed;
    u.transformTarget = u.transformed ? 1 : 0;
    u.transformLockTimer = 0.45;
    u.transformCooldown = 3.2;
    if (u.isPlayer) {
      audio.playTransform();
      this.pushKillFeed(u.transformed ? '変形モード展開！' : '通常形態へ復帰！');
    }
  }

  private triggerFlightToggle(u: CombatUnit): void {
    const wingFactor = this.getEffectivePartFactor(u, ['wing', 'tailfin', 'propeller', 'thruster']);
    const canFlyNow = (u.report.stats.canFly || u.transformed) && wingFactor > 0.45;
    if (!canFlyNow) {
      if (u.isPlayer) this.pushKillFeed('翼パーツ不足/破損のため飛行できません');
      u.flying = false;
      return;
    }
    if (!u.flying && u.energy < 15) {
      if (u.isPlayer) this.pushKillFeed('飛行エネルギーが足りません');
      return;
    }
    u.flying = !u.flying;
    if (u.isPlayer) audio.playFold();
  }

  private triggerDodge(u: CombatUnit): void {
    if (u.dodgeCooldown > 0) return;
    u.dodgeCooldown = 2.1;
    u.dodgeTimer = 0.22;
    const dirX = -Math.sin(u.yaw);
    const dirZ = -Math.cos(u.yaw);
    u.vx += dirX * 16;
    u.vz += dirZ * 16;
    u.vy = Math.max(u.vy, 4.2);
    if (u.isPlayer) audio.playFold();
  }

  private triggerAbility(
    u: CombatUnit,
    abilityId: AbilityId,
    slot: 'normal' | 'special' | 'q' | 'e'
  ): void {
    if (u.transformLockTimer > 0) return;
    const spec = ABILITY_SPECS[abilityId];
    if (!spec) return;

    if (slot === 'normal' && u.normalCd > 0) return;
    if (slot === 'special' && u.specialCd > 0) return;
    if (slot === 'q' && u.skillQCd > 0) return;
    if (slot === 'e' && u.skillECd > 0) return;
    if (u.energy < spec.energy) return;

    // Weapon part destruction check
    const weaponFactor = this.getEffectivePartFactor(u, ['turret', 'shooter', 'bombbay', 'claw', 'arm']);
    if ((slot === 'normal' || slot === 'special') && weaponFactor <= 0.36) {
      if (u.isPlayer) this.pushKillFeed('攻撃パーツが破損しています！紙片を拾って修理しよう');
      return;
    }

    u.energy = Math.max(0, u.energy - spec.energy);
    if (slot === 'normal') u.normalCd = spec.cooldown;
    if (slot === 'special') u.specialCd = spec.cooldown;
    if (slot === 'q') u.skillQCd = spec.cooldown;
    if (slot === 'e') u.skillECd = spec.cooldown;

    const fwdX = -Math.sin(u.yaw);
    const fwdZ = -Math.cos(u.yaw);
    const baseAtk = u.report.stats.attack * weaponFactor * (u.transformed ? 1.1 : 1.0);

    switch (abilityId) {
      case 'paper_shot':
      case 'rapid_dart': {
        this.spawnProjectile(u, fwdX, fwdZ, abilityId === 'rapid_dart' ? 27 : 22, baseAtk * (abilityId === 'rapid_dart' ? 0.55 : 0.72), 0.35, 0, 1.4, 0, 0x2f80ed);
        if (u.isPlayer) audio.playShoot('light');
        break;
      }
      case 'cannon_shell': {
        this.spawnProjectile(u, fwdX, fwdZ, 19, baseAtk * 1.15, 0.45, 2.2, 1.8, 0, 0xe54d42);
        if (u.isPlayer) {
          audio.playShoot('heavy');
          this.addShake(0.12, 0.25);
        }
        break;
      }
      case 'bomb_drop': {
        this.spawnProjectile(u, fwdX, fwdZ, 13, baseAtk * 1.3, 0.55, 4.2, 1.5, 16, 0xf2a93b);
        if (u.isPlayer) audio.playShoot('bomb');
        break;
      }
      case 'melee_punch':
      case 'claw_slash': {
        this.spawnProjectile(u, fwdX, fwdZ, 16, baseAtk * 0.95, 1.25, 1.8, 0.28, 0, 0xf25749);
        if (u.isPlayer) audio.playShoot('melee');
        break;
      }
      case 'dragon_breath': {
        for (let i = -2; i <= 2; i++) {
          const ang = u.yaw + i * 0.16;
          this.spawnProjectile(u, -Math.sin(ang), -Math.cos(ang), 18, baseAtk * 0.42, 0.5, 0.8, 0.75, 0, 0xf27d3b);
        }
        if (u.isPlayer) audio.playShoot('bomb');
        break;
      }
      case 'armor_charge':
      case 'wing_dive': {
        u.vx += fwdX * 22;
        u.vz += fwdZ * 22;
        u.dodgeTimer = 0.3;
        this.spawnProjectile(u, fwdX, fwdZ, 22, baseAtk * 1.05, 1.35, 2.0, 0.35, 0, 0xf2a93b);
        if (u.isPlayer) audio.playShoot('heavy');
        break;
      }
      case 'shield_guard': {
        u.shieldTimer = 3.2;
        if (u.isPlayer) {
          audio.playFold();
          this.pushKillFeed('折紙シールド展開！');
        }
        break;
      }
      case 'turbo_boost': {
        u.boostTimer = 2.6;
        if (u.isPlayer) {
          audio.playTransform();
          this.pushKillFeed('急旋回ブースト！');
        }
        break;
      }
      case 'scrap_repair': {
        u.hp = Math.min(u.maxHp, u.hp + u.maxHp * 0.22);
        this.repairOnePart(u);
        if (u.isPlayer) {
          audio.playPickup();
          this.pushKillFeed('紙片応急修理完了！');
        }
        break;
      }
      case 'armor_shed': {
        u.boostTimer = 3.5;
        this.spawnConfettiBurst(u.x, u.y + 0.8, u.z, 0xf2a93b, 14);
        // Knock back nearby enemies
        for (const other of this.units) {
          if (other.id === u.id || !other.alive || other.team === u.team) continue;
          const dx = other.x - u.x;
          const dz = other.z - u.z;
          const d = Math.hypot(dx, dz);
          if (d < 5.5 && d > 0.01) {
            other.vx += (dx / d) * 16;
            other.vz += (dz / d) * 16;
            this.damageUnit(other, baseAtk * 0.65, u);
          }
        }
        if (u.isPlayer) audio.playPartBreak();
        break;
      }
      case 'spring_leap': {
        u.vy = 11.5;
        u.vx += fwdX * 11;
        u.vz += fwdZ * 11;
        if (u.isPlayer) audio.playFold();
        break;
      }
    }
  }

  private spawnProjectile(
    owner: CombatUnit,
    dirX: number,
    dirZ: number,
    speed: number,
    damage: number,
    radius: number,
    splashRadius: number,
    life: number,
    gravity: number,
    color: number
  ): void {
    const mat = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.25,
      roughness: 0.45,
    });
    const mesh = new THREE.Mesh(splashRadius > 1.5 ? this.shellGeo : this.dartGeo, mat);
    const sx = owner.x + dirX * 1.25;
    const sy = owner.y + 0.9;
    const sz = owner.z + dirZ * 1.25;
    mesh.position.set(sx, sy, sz);
    mesh.rotation.x = Math.PI / 2;
    mesh.rotation.z = -Math.atan2(dirX, -dirZ);
    mesh.castShadow = true;
    this.scene.add(mesh);

    this.projectiles.push({
      netId: this.nextProjectileId++,
      mesh,
      ownerId: owner.id,
      team: owner.team,
      x: sx,
      y: sy,
      z: sz,
      vx: dirX * speed,
      vy: gravity > 0 ? 5.5 : 0,
      vz: dirZ * speed,
      damage,
      radius,
      splashRadius,
      life,
      gravity,
      color,
    });
  }

  private spawnConfettiBurst(x: number, y: number, z: number, colorHex: number, count: number): void {
    if (this.networkRole === 'server') return;
    const palette = [colorHex, 0xf2a93b, 0x2f80ed, 0xe54d42, 0xfffdf7];
    const maxScraps = 70;
    for (let i = 0; i < count; i++) {
      if (this.scraps.length >= maxScraps) break;
      const mat = new THREE.MeshStandardMaterial({
        color: palette[i % palette.length],
        side: THREE.DoubleSide,
        roughness: 0.75,
      });
      const mesh = new THREE.Mesh(this.scrapGeo, mat);
      mesh.position.set(x, y, z);
      this.scene.add(mesh);
      const ang = Math.random() * Math.PI * 2;
      const spd = 2.5 + Math.random() * 5.5;
      this.scraps.push({
        mesh,
        vx: Math.cos(ang) * spd,
        vy: 3.5 + Math.random() * 5.0,
        vz: Math.sin(ang) * spd,
        rx: (Math.random() - 0.5) * 12,
        ry: (Math.random() - 0.5) * 12,
        rz: (Math.random() - 0.5) * 12,
        life: 1.1 + Math.random() * 0.65,
      });
    }
  }

  private repairOnePart(u: CombatUnit): void {
    const broken = u.parts.find((p) => p.broken);
    if (!broken) return;
    broken.broken = false;
    broken.hp = Math.round(broken.maxHp * 0.65);
    u.brokenSheets.delete(broken.sheetId);
    const mesh = u.model.sheetMeshes.get(broken.sheetId);
    const lines = u.model.sheetCreases.get(broken.sheetId);
    if (mesh) mesh.visible = true;
    if (lines) lines.visible = true;
  }

  private damageUnit(target: CombatUnit, rawDamage: number, attacker?: CombatUnit): void {
    if (!target.alive || target.dodgeTimer > 0) return;

    const armorFactor = this.getEffectivePartFactor(target, ['armor', 'shield']);
    const effectiveDef = target.report.stats.defense * armorFactor * (target.shieldTimer > 0 ? 1.85 : 1.0);
    const wetPenalty = target.wetTimer > 0 ? 1.25 : 1.0;
    const dmg = Math.max(4, rawDamage * (100 / (100 + effectiveDef * 1.1)) * wetPenalty);

    target.hp = Math.max(0, target.hp - dmg);
    this.spawnConfettiBurst(target.x, target.y + 0.7, target.z, 0xfffdf7, 4);

    if (target.isPlayer || attacker?.isPlayer) {
      audio.playHit(dmg > 24);
      if (target.isPlayer) this.addShake(0.14, 0.35);
    }

    // Part destruction damage
    const intactParts = target.parts.filter((p) => !p.broken && p.category !== 'body');
    if (intactParts.length > 0) {
      const hitPart = intactParts[Math.floor(Math.random() * intactParts.length)];
      hitPart.hp -= dmg * 0.85;
      if (hitPart.hp <= 0) {
        hitPart.hp = 0;
        hitPart.broken = true;
        target.brokenSheets.add(hitPart.sheetId);
        const mesh = target.model.sheetMeshes.get(hitPart.sheetId);
        const lines = target.model.sheetCreases.get(hitPart.sheetId);
        if (mesh) mesh.visible = false;
        if (lines) lines.visible = false;
        this.spawnConfettiBurst(target.x, target.y + 0.8, target.z, 0xe54d42, 12);
        if (target.isPlayer || attacker?.isPlayer) {
          audio.playPartBreak();
          this.pushKillFeed(`${target.name} の「${hitPart.label}」が破損！`);
        }
      }
    }

    if (target.hp <= 0) {
      target.alive = false;
      target.root.visible = false;
      target.respawnTimer = this.config.mode === 'royale' || this.config.mode === 'duel' ? 999 : 4.0;
      this.spawnConfettiBurst(target.x, target.y + 0.8, target.z, 0xe54d42, 26);
      this.spawnWorldPopup(target.x, target.y + 2.3, target.z, 'RIP!', 'rip');
      if (attacker) {
        attacker.kills++;
        if (attacker.team === 0) this.scoreBlue += 10;
        else this.scoreRed += 10;
        this.pushKillFeed(`${attacker.name} が ${target.name} を撃破！`);
      } else {
        this.pushKillFeed(`${target.name} が脱落！`);
      }
      this.checkWinCondition();
    }
  }

  private spawnWorldPopup(
    x: number,
    y: number,
    z: number,
    text: string,
    kind: 'dmg' | 'crit' | 'rip'
  ): void {
    const maxLife = kind === 'rip' ? 1.15 : 0.85;
    this.popups.push({
      id: this.nextPopupId++,
      text,
      kind,
      x,
      y,
      z,
      life: maxLife,
      maxLife,
    });
    if (this.popups.length > 24) this.popups.shift();
  }

  public setVirtualMove(x: number, z: number): void {
    this.virtualMoveX = THREE.MathUtils.clamp(x, -1, 1);
    this.virtualMoveZ = THREE.MathUtils.clamp(z, -1, 1);
  }

  private checkWinCondition(): void {
    if (this.finished || this.config.mode === 'sandbox') return;
    if (this.networkRole === 'server') {
      const alive = this.units.filter(u=>u.alive);
      if ((this.config.mode === 'duel' || this.config.mode === 'royale') && alive.length <= 1) this.finishMatch(false, '対戦終了');
      else if (this.config.mode !== 'duel' && this.config.mode !== 'royale' && (this.scoreBlue >= 100 || this.scoreRed >= 100)) this.finishMatch(false, '対戦終了');
      return;
    }

    if (this.config.mode === 'duel') {
      const player = this.getPlayer();
      const enemy = this.units.find((u) => !u.isPlayer);
      if (enemy && !enemy.alive) {
        this.finishMatch(true, 'デュエル勝利！');
      } else if (player && !player.alive) {
        this.finishMatch(false, 'デュエル敗北…');
      }
    } else if (this.config.mode === 'royale') {
      const alive = this.units.filter((u) => u.alive);
      const player = this.getPlayer();
      if (player && !player.alive) {
        this.finishMatch(false, `脱落… (残り ${alive.length + 1} 機)`);
      } else if (alive.length <= 1 && player?.alive) {
        this.finishMatch(true, 'ペーパーロイヤル優勝！');
      }
    } else if (this.scoreBlue >= 100) {
      this.finishMatch(true, '目標ポイント達成で勝利！');
    } else if (this.scoreRed >= 100) {
      this.finishMatch(false, '相手チームが目標ポイントを達成…');
    }
  }

  private finishMatch(victory: boolean, text: string): void {
    this.finished = true;
    this.victory = victory;
    this.resultText = text;
    if (victory) audio.playCapture();
  }

  private pushKillFeed(msg: string): void {
    this.killFeed.unshift(msg);
    if (this.killFeed.length > 4) this.killFeed.pop();
  }

  private addShake(duration: number, intensity: number): void {
    this.shakeTime = Math.max(this.shakeTime, duration);
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
  }

  public update(dt: number): void {
    if (!this.arena) return;
    if (this.networkRole === 'client') { this.updateNetworkView(dt); return; }
    if (this.finished) {
      this.updateScraps(dt);
      return;
    }

    // Match timer
    if (this.config.mode !== 'sandbox') {
      this.timeLeft = Math.max(0, this.timeLeft - dt);
      if (this.timeLeft <= 0) {
        if (this.config.mode === 'royale') {
          const p = this.getPlayer();
          this.finishMatch(Boolean(p?.alive), p?.alive ? 'タイムアップ生存勝利！' : 'タイムアップ');
        } else {
          this.finishMatch(
            this.scoreBlue >= this.scoreRed,
            this.scoreBlue >= this.scoreRed ? 'タイムアップ勝利！' : 'タイムアップ敗北…'
          );
        }
        return;
      }
    }

    // Paper Royale shrinking ring
    if (this.config.mode === 'royale' && this.royaleRingMesh) {
      this.royaleRadius = Math.max(6, this.royaleRadius - dt * 0.16);
      const scale = this.royaleRadius / 28;
      this.royaleRingMesh.scale.set(scale, scale, 1);
      for (const u of this.units) {
        if (!u.alive) continue;
        if (Math.hypot(u.x, u.z) > this.royaleRadius) {
          this.damageUnit(u, 10 * dt);
        }
      }
    }

    if (this.networkRole === 'local') this.pollHardwareGamepad();

    // Update all units
    for (const u of this.units) {
      this.updateUnit(u, dt);
    }

    this.updateProjectiles(dt);
    this.updatePickups(dt);
    this.updateControlZones(dt);
    this.updateScraps(dt);
    this.updateCamera(dt);
  }

  private pollHardwareGamepad(): void {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads[0];
    if (!pad) return;
    const p = this.getPlayer();
    if (!p || !p.alive) return;
    if (pad.buttons[0]?.pressed) this.triggerAbility(p, p.blueprint.loadout.normal, 'normal');
    if (pad.buttons[1]?.pressed) this.triggerDodge(p);
    if (pad.buttons[2]?.pressed) this.triggerAbility(p, p.blueprint.loadout.special, 'special');
    if (pad.buttons[3]?.pressed) this.triggerTransform(p);
  }

  private updateUnit(u: CombatUnit, dt: number): void {
    if (!u.alive) {
      if (u.respawnTimer < 500) {
        u.respawnTimer -= dt;
        if (u.respawnTimer <= 0) {
          this.respawnUnit(u);
        }
      }
      return;
    }

    // Cooldowns & timers
    u.normalCd = Math.max(0, u.normalCd - dt);
    u.specialCd = Math.max(0, u.specialCd - dt);
    u.skillQCd = Math.max(0, u.skillQCd - dt);
    u.skillECd = Math.max(0, u.skillECd - dt);
    u.dodgeCooldown = Math.max(0, u.dodgeCooldown - dt);
    u.dodgeTimer = Math.max(0, u.dodgeTimer - dt);
    u.transformCooldown = Math.max(0, u.transformCooldown - dt);
    u.transformLockTimer = Math.max(0, u.transformLockTimer - dt);
    u.shieldTimer = Math.max(0, u.shieldTimer - dt);
    u.boostTimer = Math.max(0, u.boostTimer - dt);
    u.wetTimer = Math.max(0, u.wetTimer - dt);

    // Energy regen / flight drain
    if (u.flying) {
      u.energy = Math.max(0, u.energy - dt * 11.5);
      if (u.energy <= 1) {
        u.flying = false;
      }
    } else {
      u.energy = Math.min(u.maxEnergy, u.energy + dt * 15);
    }

    // Live hinge transformation animation!
    if (Math.abs(u.transformT - u.transformTarget) > 0.005) {
      const step = dt * 2.4;
      u.transformT =
        u.transformT < u.transformTarget
          ? Math.min(u.transformTarget, u.transformT + step)
          : Math.max(u.transformTarget, u.transformT - step);
      updateOrigamiModelTransform(u.model, u.blueprint, u.transformT);
    }

    // Movement input
    let moveX = 0;
    let moveZ = 0;

    if (this.networkRole === 'server' && this.remoteInputs.has(u.id)) {
      const input = this.remoteInputs.get(u.id)!;
      moveX = input.x; moveZ = input.z; u.yaw = input.yaw;
      const actions = input.actions.splice(0);
      if (input.normal) actions.push('normal');
      if (input.special) actions.push('special');
      for (const action of new Set(actions)) {
        if (action === 'normal') this.triggerAbility(u,u.blueprint.loadout.normal,'normal');
        else if (action === 'special') this.triggerAbility(u,u.blueprint.loadout.special,'special');
        else if (action === 'q') this.triggerAbility(u,u.blueprint.loadout.skillQ,'q');
        else if (action === 'e') this.triggerAbility(u,u.blueprint.loadout.skillE,'e');
        else if (action === 'dodge') this.triggerDodge(u);
        else if (action === 'flight') this.triggerFlightToggle(u);
        else if (action === 'transform') this.triggerTransform(u);
      }
    } else if (u.isPlayer && this.networkRole === 'local') {
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) moveZ -= 1;
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) moveZ += 1;
      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) moveX -= 1;
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) moveX += 1;

      if (Math.abs(this.virtualMoveX) > 0.08 || Math.abs(this.virtualMoveZ) > 0.08) {
        moveX += this.virtualMoveX;
        moveZ += this.virtualMoveZ;
        // On touch devices without mouse hover, face movement direction smoothly
        u.yaw = Math.atan2(-this.virtualMoveX, -this.virtualMoveZ);
      } else {
        // Aim towards mouse ground point
        this.raycaster.setFromCamera(this.mouseNdc, this.camera);
        if (this.raycaster.ray.intersectPlane(this.groundPlane, this.aimWorld)) {
          const dx = this.aimWorld.x - u.x;
          const dz = this.aimWorld.z - u.z;
          if (dx * dx + dz * dz > 0.04) {
            u.yaw = Math.atan2(-dx, -dz);
          }
        }
      }

      // Hardware gamepad left stick
      const pad = navigator.getGamepads ? navigator.getGamepads()[0] : null;
      if (pad && pad.axes.length >= 2) {
        if (Math.abs(pad.axes[0]) > 0.2) moveX += pad.axes[0];
        if (Math.abs(pad.axes[1]) > 0.2) moveZ += pad.axes[1];
      }

      if (this.mouseDownLeft) this.triggerAbility(u, u.blueprint.loadout.normal, 'normal');
      if (this.mouseDownRight) this.triggerAbility(u, u.blueprint.loadout.special, 'special');
    } else {
      const aiMove = this.computeBotSteering(u, dt);
      moveX = aiMove.x;
      moveZ = aiMove.z;
    }

    const len = Math.hypot(moveX, moveZ);
    if (len > 1) {
      moveX /= len;
      moveZ /= len;
    }

    // Speed calculation with part damage, boost, wetness, transform
    const wheelFactor = this.getEffectivePartFactor(u, ['wheel', 'caterpillar', 'leg']);
    const baseSpeed = (4.5 + u.report.stats.moveSpeed * 0.082) * wheelFactor;
    const speedMult =
      (u.boostTimer > 0 ? 1.42 : 1.0) *
      (u.flying ? 1.24 : 1.0) *
      (u.transformed ? 1.12 : 1.0) *
      (u.wetTimer > 0 ? 0.72 : 1.0);
    const maxSpeed = baseSpeed * speedMult;

    const accel = 14 + u.report.stats.acceleration * 0.16;
    u.vx += (moveX * maxSpeed - u.vx) * Math.min(1, accel * dt);
    u.vz += (moveZ * maxSpeed - u.vz) * Math.min(1, accel * dt);

    u.x += u.vx * dt;
    u.z += u.vz * dt;

    // Altitude physics
    const targetY = u.flying ? 3.1 : 0;
    if (u.flying) {
      u.y += (targetY - u.y) * Math.min(1, dt * 6);
      u.vy = 0;
    } else {
      u.vy -= 26 * dt;
      u.y += u.vy * dt;
      if (u.y <= 0) {
        u.y = 0;
        u.vy = 0;
      }
    }

    // Arena bounds & obstacle collisions
    const limit = (this.arena?.arenaRadius ?? 28) - 1.3;
    u.x = THREE.MathUtils.clamp(u.x, -limit, limit);
    u.z = THREE.MathUtils.clamp(u.z, -limit, limit);

    if (this.arena) {
      for (const obs of this.arena.obstacles) {
        if (u.y > obs.height + 0.15) continue; // Flying over low obstacles!
        const rad = 1.05;
        const dx = u.x - obs.x;
        const dz = u.z - obs.z;
        const overlapX = obs.halfW + rad - Math.abs(dx);
        const overlapZ = obs.halfD + rad - Math.abs(dz);
        if (overlapX > 0 && overlapZ > 0) {
          if (overlapX < overlapZ) {
            u.x += dx >= 0 ? overlapX : -overlapX;
            u.vx *= 0.2;
          } else {
            u.z += dz >= 0 ? overlapZ : -overlapZ;
            u.vz *= 0.2;
          }
        }
      }

      // Water wetness check
      if (u.y < 0.35) {
        for (const wz of this.arena.waterZones) {
          if (Math.hypot(u.x - wz.x, u.z - wz.z) < wz.radius) {
            // Check paper water resistance
            const avgResist =
              u.blueprint.sheets.reduce(
                (acc, s) => acc + (PAPER_TYPES[s.paperType]?.waterResist ?? 0.4),
                0
              ) / Math.max(1, u.blueprint.sheets.length);
            if (avgResist < 0.75) {
              u.wetTimer = 1.2;
            }
          }
        }
      }
    }

    // Update 3D transform & floating HP bar
    u.root.position.set(u.x, u.y, u.z);
    u.model.group.rotation.y = u.yaw;
    // Gentle paper tilt when banking/moving
    u.model.group.rotation.z = THREE.MathUtils.clamp(-u.vx * 0.018, -0.22, 0.22);

    const hpRatio = Math.max(0.001, u.hp / u.maxHp);
    u.hpBarFill.scale.x = hpRatio;
    u.hpBarFill.position.x = -(1 - hpRatio) * 0.86;
    u.hpBarGroup.quaternion.copy(this.camera.quaternion);
  }

  private computeBotSteering(u: CombatUnit, dt: number): { x: number; z: number } {
    u.aiTimer -= dt;
    if (u.aiTimer <= 0) {
      u.aiTimer = 0.7 + Math.random() * 1.1;
      u.aiStrafeDir = Math.random() < 0.5 ? -1 : 1;
      if (u.report.stats.canTransform && Math.random() < 0.16) {
        this.triggerTransform(u);
      }
      if (u.report.stats.canFly && Math.random() < 0.22) {
        this.triggerFlightToggle(u);
      }
    }

    // Sandbox practice bots just gently patrol
    if (this.config.mode === 'sandbox') {
      const targetX = Math.sin(performance.now() * 0.0007 + u.z) * 10;
      const dx = targetX - u.x;
      u.yaw = Math.atan2(-dx, 1);
      return { x: THREE.MathUtils.clamp(dx * 0.4, -0.5, 0.5), z: 0 };
    }

    // Find nearest enemy
    let nearest: CombatUnit | null = null;
    let bestD = 999;
    for (const other of this.units) {
      if (!other.alive || other.team === u.team) continue;
      const d = Math.hypot(other.x - u.x, other.z - u.z);
      if (d < bestD) {
        bestD = d;
        nearest = other;
      }
    }

    if (!nearest) return { x: 0, z: 0 };

    const dx = nearest.x - u.x;
    const dz = nearest.z - u.z;
    const d = Math.max(0.01, Math.hypot(dx, dz));
    const nx = dx / d;
    const nz = dz / d;

    u.yaw = Math.atan2(-dx, -dz);

    const diffFireChance =
      this.config.difficulty === 'hard' ? 0.95 : this.config.difficulty === 'normal' ? 0.65 : 0.35;

    if (d < 16 && Math.random() < diffFireChance) {
      this.triggerAbility(u, u.blueprint.loadout.normal, 'normal');
    }
    if (d < 12 && u.specialCd <= 0 && Math.random() < diffFireChance * 0.4) {
      this.triggerAbility(u, u.blueprint.loadout.special, 'special');
    }

    // Move toward target if far, strafe at mid range
    if (d > 10.5) {
      return { x: nx, z: nz };
    } else if (d < 5.2) {
      return { x: -nx * 0.7 + -nz * u.aiStrafeDir * 0.6, z: -nz * 0.7 + nx * u.aiStrafeDir * 0.6 };
    }
    return { x: -nz * u.aiStrafeDir * 0.85, z: nx * u.aiStrafeDir * 0.85 };
  }

  private respawnUnit(u: CombatUnit): void {
    const sp = this.getSpawnPosition(u.team, Math.floor(Math.random() * 4), this.config.mode);
    u.x = sp.x;
    u.y = 0;
    u.z = sp.z;
    u.vx = 0;
    u.vy = 0;
    u.vz = 0;
    u.hp = u.maxHp;
    u.energy = u.maxEnergy;
    u.alive = true;
    u.flying = false;
    u.root.visible = true;
    u.brokenSheets.clear();
    for (const part of u.parts) {
      part.broken = false;
      part.hp = part.maxHp;
      const mesh = u.model.sheetMeshes.get(part.sheetId);
      const lines = u.model.sheetCreases.get(part.sheetId);
      if (mesh) mesh.visible = true;
      if (lines) lines.visible = true;
    }
  }

  private updateProjectiles(dt: number): void {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.life -= dt;
      p.vy -= p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.mesh.position.set(p.x, p.y, p.z);

      let hit = p.life <= 0 || p.y <= 0.1;

      // Obstacle hit
      if (!hit && this.arena) {
        for (const obs of this.arena.obstacles) {
          if (
            p.y < obs.height &&
            Math.abs(p.x - obs.x) < obs.halfW + p.radius * 0.5 &&
            Math.abs(p.z - obs.z) < obs.halfD + p.radius * 0.5
          ) {
            hit = true;
            break;
          }
        }
      }

      // Unit hit
      const owner = this.units.find((u) => u.id === p.ownerId);
      if (!hit) {
        for (const u of this.units) {
          if (!u.alive || u.team === p.team) continue;
          const dist = Math.hypot(u.x - p.x, u.z - p.z);
          if (dist < 1.15 + p.radius && Math.abs(u.y + 0.7 - p.y) < 1.8) {
            this.damageUnit(u, p.damage, owner);
            hit = true;
            break;
          }
        }
      }

      if (hit) {
        if (p.splashRadius > 0.5) {
          this.spawnConfettiBurst(p.x, Math.max(0.4, p.y), p.z, p.color, 10);
          for (const u of this.units) {
            if (!u.alive || u.team === p.team) continue;
            if (Math.hypot(u.x - p.x, u.z - p.z) < p.splashRadius) {
              this.damageUnit(u, p.damage * 0.65, owner);
            }
          }
        }
        this.scene.remove(p.mesh);
        (p.mesh.material as THREE.Material).dispose();
        this.projectiles.splice(i, 1);
      }
    }
  }

  private updatePickups(dt: number): void {
    const t = performance.now() * 0.003;
    for (const pk of this.pickups) {
      if (!pk.active) {
        pk.respawnTimer -= dt;
        if (pk.respawnTimer <= 0) {
          pk.active = true;
          pk.mesh.visible = true;
        }
        continue;
      }
      pk.mesh.rotation.y = t;
      pk.mesh.position.y = 0.65 + Math.sin(t + pk.x) * 0.16;

      for (const u of this.units) {
        if (!u.alive) continue;
        if (Math.hypot(u.x - pk.x, u.z - pk.z) < 1.7) {
          pk.active = false;
          pk.mesh.visible = false;
          pk.respawnTimer = 14;
          u.hp = Math.min(u.maxHp, u.hp + u.maxHp * 0.25);
          u.energy = Math.min(u.maxEnergy, u.energy + 35);
          this.repairOnePart(u);
          if (u.isPlayer) {
            audio.playPickup();
            this.pushKillFeed('紙片を回収！耐久とパーツを修復');
          }
          break;
        }
      }
    }
  }

  private updateControlZones(dt: number): void {
    if (!this.arena) return;
    for (const cz of this.arena.controlZones) {
      let blueInside = 0;
      let redInside = 0;
      for (const u of this.units) {
        if (!u.alive) continue;
        if (Math.hypot(u.x - cz.x, u.z - cz.z) < cz.radius) {
          if (u.team === 0) blueInside++;
          else redInside++;
        }
      }
      if (blueInside > redInside) {
        cz.progress = Math.min(100, cz.progress + dt * 28);
      } else if (redInside > blueInside) {
        cz.progress = Math.max(-100, cz.progress - dt * 28);
      }

      const prevOwner = cz.ownerTeam;
      if (cz.progress >= 100) cz.ownerTeam = 0;
      else if (cz.progress <= -100) cz.ownerTeam = 1;

      const mat = cz.ringMesh.material as THREE.MeshBasicMaterial;
      if (cz.ownerTeam === 0) {
        mat.color.setHex(0x2fa65a);
        if (this.config.mode === 'control') this.scoreBlue += dt * 3.5;
      } else if (cz.ownerTeam === 1) {
        mat.color.setHex(0xe54d42);
        if (this.config.mode === 'control') this.scoreRed += dt * 3.5;
      } else {
        mat.color.setHex(0xf2a93b);
      }

      if (prevOwner !== cz.ownerTeam && cz.ownerTeam === 0) {
        audio.playCapture();
        this.pushKillFeed('補給ポイントを占領しました！');
      }
    }
    this.checkWinCondition();
  }

  private updateScraps(dt: number): void {
    for (let i = this.scraps.length - 1; i >= 0; i--) {
      const s = this.scraps[i];
      s.life -= dt;
      s.vy -= 12 * dt;
      s.mesh.position.x += s.vx * dt;
      s.mesh.position.y = Math.max(0.05, s.mesh.position.y + s.vy * dt);
      s.mesh.position.z += s.vz * dt;
      s.mesh.rotation.x += s.rx * dt;
      s.mesh.rotation.y += s.ry * dt;
      s.mesh.rotation.z += s.rz * dt;
      if (s.life <= 0) {
        this.scene.remove(s.mesh);
        (s.mesh.material as THREE.Material).dispose();
        this.scraps.splice(i, 1);
      }
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pop = this.popups[i];
      pop.life -= dt;
      pop.y += (pop.kind === 'rip' ? 1.8 : 2.4) * dt;
      if (pop.life <= 0) {
        this.popups.splice(i, 1);
      }
    }
  }

  private updateCamera(dt: number): void {
    const p = this.getPlayer();
    if (!p) return;

    const targetX = p.x;
    const targetZ = p.z;
    const desiredPos = new THREE.Vector3(targetX, 17.5 + p.y * 0.45, targetZ + 14.5);

    if (this.shakeTime > 0) {
      this.shakeTime -= dt;
      desiredPos.x += (Math.random() - 0.5) * this.shakeIntensity;
      desiredPos.z += (Math.random() - 0.5) * this.shakeIntensity;
    }

    this.camera.position.lerp(desiredPos, Math.min(1, dt * 7.5));
    this.camera.lookAt(targetX, 0.7 + p.y * 0.3, targetZ - 0.6);

    // Follow player with tight directional shadow frustum
    this.sunLight.position.set(targetX + 14, 26, targetZ + 12);
    this.sunLight.target.position.set(targetX, 0, targetZ);
  }

  public getHudSnapshot(): CombatHudSnapshot {
    const p = this.getPlayer();
    const fallbackLoadout = {
      normal: '紙弾ショット',
      special: '装甲突進',
      skillQ: '急旋回ブースト',
      skillE: '紙片応急修理',
    };
    if (!p) {
      return {
        mode: this.config.mode,
        map: this.config.map,
        timeLeft: this.timeLeft,
        scoreBlue: Math.floor(this.scoreBlue),
        scoreRed: Math.floor(this.scoreRed),
        aliveCount: 0,
        playerHp: 0,
        playerMaxHp: 100,
        playerEnergy: 0,
        playerMaxEnergy: 100,
        playerFlying: false,
        playerCanFly: false,
        playerTransformed: false,
        playerCanTransform: false,
        playerWet: false,
        playerKills: 0,
        parts: [],
        teamRoster: [],
        minimapUnits: [],
        popups: [],
        cooldowns: { normal: 0, special: 0, dodge: 0, skillQ: 0, skillE: 0, transform: 0 },
        loadoutLabels: fallbackLoadout,
        killFeed: this.killFeed,
        finished: this.finished,
        victory: this.victory,
        resultText: this.resultText,
      };
    }

    const arenaR = Math.max(10, this.arena?.arenaRadius ?? 28);
    const teamRoster = this.units
      .filter((u) => u.team === p.team || u.isPlayer)
      .slice(0, 4)
      .map((u) => ({
        name: u.name,
        hpRatio: Math.max(0, Math.min(1, u.hp / Math.max(1, u.maxHp))),
        alive: u.alive,
        isPlayer: u.isPlayer,
      }));

    const minimapUnits = this.units.map((u) => ({
      nx: THREE.MathUtils.clamp(u.x / arenaR, -0.95, 0.95),
      nz: THREE.MathUtils.clamp(u.z / arenaR, -0.95, 0.95),
      team: u.team === p.team ? 0 : 1,
      isPlayer: u.isPlayer,
      alive: u.alive,
    }));

    const projectedPopups: HudPopup[] = [];
    const v = new THREE.Vector3();
    for (const pop of this.popups) {
      v.set(pop.x, pop.y, pop.z).project(this.camera);
      if (v.z > 1) continue;
      const sx = (v.x * 0.5 + 0.5) * 100;
      const sy = (-v.y * 0.5 + 0.5) * 100;
      if (sx < -5 || sx > 105 || sy < -5 || sy > 105) continue;
      const t = Math.max(0, Math.min(1, pop.life / pop.maxLife));
      projectedPopups.push({
        id: pop.id,
        text: pop.text,
        kind: pop.kind,
        sx: Number(sx.toFixed(1)),
        sy: Number(sy.toFixed(1)),
        alpha: Number(Math.min(1, t * 1.5).toFixed(2)),
        scale: pop.kind === 'rip' ? Number((1 + (1 - t) * 0.35).toFixed(2)) : 1,
      });
    }

    return {
      mode: this.config.mode,
      map: this.config.map,
      timeLeft: this.timeLeft,
      scoreBlue: Math.floor(this.scoreBlue),
      scoreRed: Math.floor(this.scoreRed),
      aliveCount: this.units.filter((u) => u.alive).length,
      playerHp: Math.ceil(p.hp),
      playerMaxHp: p.maxHp,
      playerEnergy: Math.floor(p.energy),
      playerMaxEnergy: p.maxEnergy,
      playerFlying: p.flying,
      playerCanFly: p.report.stats.canFly,
      playerTransformed: p.transformed,
      playerCanTransform: p.report.stats.canTransform,
      playerWet: p.wetTimer > 0,
      playerKills: p.kills,
      parts: p.parts.map((pt) => ({
        label: pt.label,
        hpRatio: pt.hp / Math.max(1, pt.maxHp),
        broken: pt.broken,
      })),
      teamRoster,
      minimapUnits,
      popups: projectedPopups,
      cooldowns: {
        normal: p.normalCd,
        special: p.specialCd,
        dodge: p.dodgeCooldown,
        skillQ: p.skillQCd,
        skillE: p.skillECd,
        transform: p.transformCooldown,
      },
      loadoutLabels: {
        normal: ABILITY_SPECS[p.blueprint.loadout.normal]?.label ?? '通常攻撃',
        special: ABILITY_SPECS[p.blueprint.loadout.special]?.label ?? '特殊攻撃',
        skillQ: ABILITY_SPECS[p.blueprint.loadout.skillQ]?.label ?? '特殊能力1',
        skillE: ABILITY_SPECS[p.blueprint.loadout.skillE]?.label ?? '特殊能力2',
      },
      killFeed: [...this.killFeed],
      finished: this.finished,
      victory: this.victory,
      resultText: this.resultText,
    };
  }

  public clearInput(): void { this.keys.clear(); this.pendingActions.clear(); this.mouseDownLeft=false; this.mouseDownRight=false; this.virtualMoveX=0; this.virtualMoveZ=0; }

  public setRemoteInput(id:string, input:NetInput | null): void {
    if (input) this.remoteInputs.set(id,input); else this.remoteInputs.delete(id);
  }

  public collectNetworkInput(): NetInput {
    const p=this.getPlayer(); let x=this.virtualMoveX, z=this.virtualMoveZ;
    if(this.keys.has('KeyW')||this.keys.has('ArrowUp')) z--;
    if(this.keys.has('KeyS')||this.keys.has('ArrowDown')) z++;
    if(this.keys.has('KeyA')||this.keys.has('ArrowLeft')) x--;
    if(this.keys.has('KeyD')||this.keys.has('ArrowRight')) x++;
    let yaw=p?.yaw??0;
    if(Math.hypot(this.virtualMoveX,this.virtualMoveZ)>.08) yaw=Math.atan2(-this.virtualMoveX,-this.virtualMoveZ);
    else if(p) { this.camera.updateMatrixWorld(); this.raycaster.setFromCamera(this.mouseNdc,this.camera); if(this.raycaster.ray.intersectPlane(this.groundPlane,this.aimWorld)) {const dx=this.aimWorld.x-p.x,dz=this.aimWorld.z-p.z;if(Math.hypot(dx,dz)>.2) yaw=Math.atan2(-dx,-dz);}}
    const pad=typeof navigator!=='undefined'&&navigator.getGamepads?.()[0];
    if(pad){x+=Math.abs(pad.axes[0]??0)>.2?pad.axes[0]:0;z+=Math.abs(pad.axes[1]??0)>.2?pad.axes[1]:0;}
    const len=Math.max(1,Math.hypot(x,z)); const actions=[...this.pendingActions]; this.pendingActions.clear();
    return {x:x/len,z:z/len,yaw,normal:this.mouseDownLeft||this.keys.has('KeyJ')||Boolean(pad&&pad.buttons[0]?.pressed),special:this.mouseDownRight||this.keys.has('KeyK')||Boolean(pad&&pad.buttons[2]?.pressed),actions};
  }

  public networkSnapshot(): NetSnapshot {
    return {timeLeft:this.timeLeft,blue:this.scoreBlue,red:this.scoreRed,finished:this.finished,killFeed:this.killFeed,
      units:this.units.map(u=>({id:u.id,x:u.x,y:u.y,z:u.z,yaw:u.yaw,vx:u.vx,vz:u.vz,hp:u.hp,energy:u.energy,alive:u.alive,flying:u.flying,transformed:u.transformed,transformT:u.transformT,wetTimer:u.wetTimer,kills:u.kills,normalCd:u.normalCd,specialCd:u.specialCd,skillQCd:u.skillQCd,skillECd:u.skillECd,dodgeCooldown:u.dodgeCooldown,transformCooldown:u.transformCooldown,parts:u.parts.map(p=>[p.hp,p.broken] as [number,boolean])})),
      shots:this.projectiles.map(p=>({id:p.netId,x:p.x,y:p.y,z:p.z,vx:p.vx,vy:p.vy,vz:p.vz,color:p.color,large:p.splashRadius>1.5})),
      pickups:this.pickups.map(p=>p.active),zones:this.arena?.controlZones.map(z=>z.ownerTeam)??[],radius:this.royaleRadius};
  }

  public applyNetworkSnapshot(s:NetSnapshot):void {
    if(this.networkRole!=='client')return;
    this.timeLeft=s.timeLeft;this.scoreBlue=s.blue;this.scoreRed=s.red;this.killFeed=s.killFeed;
    for(const state of s.units){const u=this.units.find(v=>v.id===state.id);if(!u)continue;
      if(u.hp>state.hp){this.spawnConfettiBurst(state.x,state.y+.7,state.z,0xfffdf7,4);if(u.isPlayer)audio.playHit(false);}
      if(u.alive!==state.alive || Math.hypot(u.x-state.x,u.z-state.z)>5){u.x=state.x;u.y=state.y;u.z=state.z;u.yaw=state.yaw;}
      this.snapshotTargets.set(u.id,{x:state.x,y:state.y,z:state.z,yaw:state.yaw});
      const {id,x,y,z,yaw,parts,transformT,...rest}=state; Object.assign(u,rest);
      u.root.visible=u.alive;
      if(Math.abs(u.transformT-transformT)>.025 || transformT===0 || transformT===1){if(u.transformT!==transformT){u.transformT=transformT;updateOrigamiModelTransform(u.model,u.blueprint,transformT);}}
      parts.forEach(([hp,broken],i)=>{const p=u.parts[i];if(!p)return;if(broken&&!p.broken){this.spawnConfettiBurst(u.x,u.y+.8,u.z,0xe54d42,10);if(u.isPlayer)audio.playPartBreak();}p.hp=hp;p.broken=broken;const mesh=u.model.sheetMeshes.get(p.sheetId),lines=u.model.sheetCreases.get(p.sheetId);if(mesh)mesh.visible=!broken;if(lines)lines.visible=!broken;});
    }
    const seen=new Set<number>(); for(const p of s.shots){seen.add(p.id);let m=this.networkShots.get(p.id);if(!m){m=new THREE.Mesh(p.large?this.shellGeo:this.dartGeo,new THREE.MeshStandardMaterial({color:p.color,emissive:p.color,emissiveIntensity:.25}));this.scene.add(m);this.networkShots.set(p.id,m);}m.position.set(p.x,p.y,p.z);m.rotation.x=Math.PI/2;m.rotation.z=-Math.atan2(p.vx,-p.vz);m.userData.velocity=[p.vx,p.vy,p.vz];m.userData.age=0;}
    for(const [id,m] of this.networkShots){if(!seen.has(id)){this.scene.remove(m);(m.material as THREE.Material).dispose();this.networkShots.delete(id);}}
    s.pickups.forEach((active,i)=>{if(this.pickups[i])this.pickups[i].mesh.visible=active;});
    s.zones.forEach((team,i)=>{const zone=this.arena?.controlZones[i];if(zone)(zone.ringMesh.material as THREE.MeshBasicMaterial).color.setHex(team===0?0x2fa65a:team===1?0xe54d42:0xf2a93b);});
    if(this.royaleRingMesh){this.royaleRadius=s.radius;this.royaleRingMesh.scale.set(s.radius/28,s.radius/28,1);}
    if(s.finished){const p=this.getPlayer();const alive=s.units.filter(v=>v.alive);const myScore=p?.team===0?s.blue:s.red;const theirScore=p?.team===0?s.red:s.blue;this.finished=true;this.victory=this.config.mode==='royale'||this.config.mode==='duel'?Boolean(p?.alive&&alive.length===1):myScore>theirScore;this.resultText=(this.config.mode==='royale'||this.config.mode==='duel')?(alive.length>1?'タイムアップ':this.victory?'勝利！':'対戦終了'):(myScore===theirScore?'引き分け':this.victory?'勝利！':'敗北…');}
  }

  private updateNetworkView(dt:number):void {
    for(const u of this.units){const target=this.snapshotTargets.get(u.id);if(target){const t=Math.min(1,dt*(u.isPlayer?22:15));u.x+=(target.x-u.x)*t;u.y+=(target.y-u.y)*t;u.z+=(target.z-u.z)*t;u.yaw+=Math.atan2(Math.sin(target.yaw-u.yaw),Math.cos(target.yaw-u.yaw))*t;}
      u.root.position.set(u.x,u.y,u.z);u.model.group.rotation.y=u.yaw;const hp=Math.max(.001,u.hp/u.maxHp);u.hpBarFill.scale.x=hp;u.hpBarFill.position.x=-(1-hp)*.86;u.hpBarGroup.quaternion.copy(this.camera.quaternion);}
    for(const m of this.networkShots.values()){const v=m.userData.velocity;const d=Math.max(0,Math.min(dt,.12-m.userData.age));if(v){m.position.x+=v[0]*d;m.position.y+=v[1]*d;m.position.z+=v[2]*d;m.userData.age+=d;}}
    this.updateScraps(dt);this.updateCamera(dt);
  }

  public resize(aspect: number): void {
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
  }

  public cleanup(): void {
    for (const u of this.units) {
      this.scene.remove(u.root);
      disposeOrigamiModel(u.model);
      for (const mesh of [u.ringIndicator, u.hpBarFill, u.hpBarGroup.children[0] as THREE.Mesh]) { mesh.geometry.dispose(); (mesh.material as THREE.Material).dispose(); }
    }
    this.units = [];
    this.remoteInputs.clear(); this.pendingActions.clear(); this.snapshotTargets.clear();
    for (const mesh of this.networkShots.values()) { this.scene.remove(mesh); (mesh.material as THREE.Material).dispose(); }
    this.networkShots.clear(); this.networkRole = 'local';

    for (const p of this.projectiles) {
      this.scene.remove(p.mesh);
      (p.mesh.material as THREE.Material).dispose();
    }
    this.projectiles = [];

    for (const s of this.scraps) {
      this.scene.remove(s.mesh);
      (s.mesh.material as THREE.Material).dispose();
    }
    this.scraps = [];

    for (const pk of this.pickups) {
      this.scene.remove(pk.mesh);
      (pk.mesh.material as THREE.Material).dispose();
    }
    this.pickups = [];

    this.popups = [];
    this.virtualMoveX = 0;
    this.virtualMoveZ = 0;

    if (this.royaleRingMesh) {
      this.scene.remove(this.royaleRingMesh);
      this.royaleRingMesh.geometry.dispose();
      (this.royaleRingMesh.material as THREE.Material).dispose();
      this.royaleRingMesh = null;
    }

    if (this.arena) {
      this.scene.remove(this.arena.group);
      const geos = new Set<THREE.BufferGeometry>(); const mats = new Set<THREE.Material>();
      this.arena.group.traverse(obj=>{ if (obj instanceof THREE.Mesh) {geos.add(obj.geometry); for (const m of Array.isArray(obj.material)?obj.material:[obj.material]) mats.add(m);}});
      geos.forEach(g=>g.dispose()); mats.forEach(m=>m.dispose());
      this.arena = null;
    }

    this.keys.clear();
    this.mouseDownLeft = false;
    this.mouseDownRight = false;
  }
}
