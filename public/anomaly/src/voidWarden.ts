import * as THREE from 'three';
import type { BuiltMap } from './maps';
import type { PlatformBox } from './types';

export function buildRoaringKnifeMesh(isAwakened: boolean): THREE.Group {
  const g = new THREE.Group();
  const s = isAwakened ? 1.55 : 1.0;

  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0x0b0c10,
    emissive: 0x1a1e28,
    emissiveIntensity: 0.4,
    roughness: 0.2,
    metalness: 0.85,
  });
  const crackMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const hiltMat = new THREE.MeshStandardMaterial({
    color: 0x1c1f26,
    roughness: 0.55,
    metalness: 0.5,
  });

  // Handle & crossguard
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.34, 8), hiltMat);
  handle.position.y = -0.14;
  g.add(handle);

  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.08), hiltMat);
  guard.position.y = 0.04;
  g.add(guard);

  // Main obsidian angular blade
  const blade = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.95, 4), bladeMat);
  blade.scale.set(0.42, 1.0, 1.15);
  blade.position.y = 0.54;
  g.add(blade);

  // Glowing white cracks along the blade
  const mainCrack = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.72, 0.06), crackMat);
  mainCrack.position.set(0, 0.48, 0.02);
  mainCrack.rotation.z = 0.06;
  g.add(mainCrack);

  const branchA = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.02, 0.065), crackMat);
  branchA.position.set(0.03, 0.36, 0.02);
  branchA.rotation.z = 0.45;
  g.add(branchA);

  const branchB = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.02, 0.065), crackMat);
  branchB.position.set(-0.03, 0.62, 0.02);
  branchB.rotation.z = -0.5;
  g.add(branchB);

  if (isAwakened) {
    const branchC = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.024, 0.075), crackMat);
    branchC.position.set(0.02, 0.76, 0.02);
    branchC.rotation.z = 0.35;
    g.add(branchC);

    const edgeGlow = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.86, 0.02), crackMat);
    edgeGlow.position.set(0, 0.52, 0.085);
    g.add(edgeGlow);
  }

  g.scale.setScalar(s);
  return g;
}

export function buildVoidRiftArena(facilityTex: THREE.Texture): BuiltMap {
  const group = new THREE.Group();
  const platforms: PlatformBox[] = [];

  const floorTex = facilityTex.clone();
  floorTex.needsUpdate = true;
  floorTex.wrapS = THREE.RepeatWrapping;
  floorTex.wrapT = THREE.RepeatWrapping;
  floorTex.repeat.set(8, 8);

  const coreMat = new THREE.MeshStandardMaterial({
    map: floorTex,
    color: 0x3b3548,
    roughness: 0.55,
    metalness: 0.45,
  });

  // Circular visual industrial arena deck
  const deckMesh = new THREE.Mesh(new THREE.CylinderGeometry(20, 21.5, 2.2, 40), coreMat);
  deckMesh.position.set(0, -1.1, 0);
  deckMesh.receiveShadow = true;
  group.add(deckMesh);

  // Glowing purple perimeter ring
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(20.1, 0.18, 8, 48),
    new THREE.MeshBasicMaterial({ color: 0xa855f7 })
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.02;
  group.add(rim);

  // Core non-erasable platform box
  platforms.push({
    id: 'rift_core',
    x: 0,
    y: -1.1,
    z: 0,
    w: 24,
    h: 2.2,
    d: 24,
    erasable: false,
    erasedTimer: 0,
    corruptedTimer: 0,
    mesh: deckMesh,
  });

  // 4 Outer erasable obsidian pads (can vanish during Phase 2)
  const wingMat = new THREE.MeshStandardMaterial({
    color: 0x221b2e,
    emissive: 0x4c1d95,
    emissiveIntensity: 0.35,
    roughness: 0.45,
    metalness: 0.5,
  });
  const wingPositions: Array<[number, number]> = [
    [0, -16],
    [0, 16],
    [-16, 0],
    [16, 0],
  ];
  wingPositions.forEach(([wx, wz], idx) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(10, 1.4, 10), wingMat);
    m.position.set(wx, -0.7, wz);
    m.receiveShadow = true;
    group.add(m);
    platforms.push({
      id: `rift_wing_${idx}`,
      x: wx,
      y: -0.7,
      z: wz,
      w: 10,
      h: 1.4,
      d: 10,
      erasable: true,
      erasedTimer: 0,
      corruptedTimer: 0,
      mesh: m,
    });
  });

  // Surrounding floating obsidian fragments & purple void lightning pillars
  const shardMat = new THREE.MeshStandardMaterial({
    color: 0x100c18,
    emissive: 0x581c87,
    emissiveIntensity: 0.45,
    roughness: 0.35,
    metalness: 0.7,
  });
  const boltMat = new THREE.MeshBasicMaterial({ color: 0xc084fc });
  for (let i = 0; i < 16; i++) {
    const ang = (i / 16) * Math.PI * 2;
    const dist = 28 + (i % 3) * 5;
    const shard = new THREE.Mesh(new THREE.OctahedronGeometry(2.2 + (i % 3) * 1.1, 0), shardMat);
    shard.scale.set(0.8, 2.2, 0.8);
    shard.position.set(Math.cos(ang) * dist, -2 + (i % 4) * 4.5, Math.sin(ang) * dist);
    shard.rotation.set(0.2 * i, ang, 0.15 * i);
    group.add(shard);

    if (i % 2 === 0) {
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 28, 6), boltMat);
      bolt.position.set(Math.cos(ang) * (dist - 3), 8, Math.sin(ang) * (dist - 3));
      bolt.rotation.z = (i % 4 === 0 ? 1 : -1) * 0.14;
      group.add(bolt);
    }
  }

  const voidGrid = new THREE.GridHelper(120, 28, 0x9333ea, 0x24123a);
  voidGrid.position.y = -11.5;
  group.add(voidGrid);

  return {
    id: 'VOID_RIFT',
    group,
    platforms,
    spawns: [new THREE.Vector3(0, 1.5, 13.5)],
    voidY: -13,
    skyColor: 0x090512,
    fogColor: 0x120822,
    fogDensity: 0.011,
    hiddenGoalPos: new THREE.Vector3(0, -999, 0),
    gravityCycle: false,
  };
}

interface BossTelegraph {
  kind: 'circle' | 'lane';
  x: number;
  z: number;
  yaw: number;
  radius: number;
  width: number;
  length: number;
  timer: number;
  maxTimer: number;
  damage: number;
  knockback: number;
  mesh: THREE.Mesh;
}

export interface BossCallbacks {
  onHitPlayer: (damage: number, kb: number, dirX: number, dirY: number, dirZ: number) => void;
  onFireVolley: (ox: number, oy: number, oz: number, dirX: number, dirY: number, dirZ: number) => void;
  onVanishPlatforms: () => void;
  onBossDefeated: () => void;
  onToast: (msg: string) => void;
  onShockwaveVfx: (x: number, y: number, z: number, color: number, radius: number) => void;
  onShake: (intensity: number) => void;
}

export class VoidWardenBoss {
  public readonly root = new THREE.Group();
  public readonly name = '虚無の守護者 // THE VOID WARDEN';
  public active = false;
  public hp = 600;
  public maxHp = 600;
  public phase = 1;
  public x = 0;
  public y = 3.2;
  public z = -8.5;
  public hitRadius = 3.2;

  private readonly scene: THREE.Scene;
  private readonly cb: BossCallbacks;
  private coreMesh!: THREE.Mesh;
  private ringA!: THREE.Mesh;
  private ringB!: THREE.Mesh;
  private leftArm!: THREE.Group;
  private rightArm!: THREE.Group;
  private telegraphs: BossTelegraph[] = [];

  private elapsed = 0;
  private attackTimer = 2.2;
  private attackIndex = 0;
  private armSlamAnim = 0;
  private armSweepAnim = 0;
  private hitFlashTimer = 0;

  constructor(scene: THREE.Scene, cb: BossCallbacks) {
    this.scene = scene;
    this.cb = cb;
    this.buildModel();
    this.root.visible = false;
    this.scene.add(this.root);
  }

  private buildModel(): void {
    const obsidianMat = new THREE.MeshStandardMaterial({
      color: 0x0c0b12,
      emissive: 0x200a36,
      emissiveIntensity: 0.45,
      roughness: 0.25,
      metalness: 0.78,
    });
    const crackMat = new THREE.MeshBasicMaterial({ color: 0xb366ff });
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xa855f7,
      emissiveIntensity: 2.2,
      roughness: 0.1,
    });

    // Colossal angular black crystal upper torso
    const torso = new THREE.Mesh(new THREE.OctahedronGeometry(2.3, 0), obsidianMat);
    torso.scale.set(1.15, 1.45, 0.85);
    torso.position.y = 2.6;
    torso.castShadow = true;
    this.root.add(torso);

    // Glowing purple energy cracks across torso
    for (let i = 0; i < 4; i++) {
      const crack = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.8, 1.95), crackMat);
      crack.position.set((i - 1.5) * 0.7, 2.6, 0);
      crack.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.25;
      this.root.add(crack);
    }

    // Spiked obsidian crown / head
    const head = new THREE.Mesh(new THREE.OctahedronGeometry(1.15, 0), obsidianMat);
    head.scale.set(0.95, 1.35, 0.95);
    head.position.set(0, 5.5, 0.15);
    this.root.add(head);

    const eyeBand = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.22, 0.9), new THREE.MeshBasicMaterial({ color: 0xe9d5ff }));
    eyeBand.position.set(0, 5.5, 0.55);
    this.root.add(eyeBand);

    // Bright glowing purple/white Void Core + Orbital Rings
    this.coreMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(1.05, 1), coreMat);
    this.coreMesh.position.set(0, 2.7, 1.1);
    this.root.add(this.coreMesh);

    const ringMat = new THREE.MeshBasicMaterial({ color: 0xd8b4fe });
    this.ringA = new THREE.Mesh(new THREE.TorusGeometry(2.9, 0.09, 8, 36), ringMat);
    this.ringA.position.set(0, 2.7, 0.2);
    this.ringA.rotation.x = 0.6;
    this.root.add(this.ringA);

    this.ringB = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.08, 8, 36), new THREE.MeshBasicMaterial({ color: 0x9333ea }));
    this.ringB.position.set(0, 2.7, 0.2);
    this.ringB.rotation.y = 0.8;
    this.root.add(this.ringB);

    // Two massive floating segmented obsidian arms/hands
    const makeArm = (side: -1 | 1): THREE.Group => {
      const arm = new THREE.Group();
      arm.position.set(side * 4.5, 2.4, 0.8);

      const upper = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.6, 1.3), obsidianMat);
      upper.rotation.z = side * 0.22;
      arm.add(upper);

      const forearm = new THREE.Mesh(new THREE.OctahedronGeometry(1.25, 0), obsidianMat);
      forearm.scale.set(1.1, 1.5, 1.1);
      forearm.position.set(side * 0.45, -2.1, 0.7);
      arm.add(forearm);

      const vein = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.4, 1.38), crackMat);
      vein.position.set(side * 0.2, -0.5, 0.25);
      arm.add(vein);

      return arm;
    };

    this.leftArm = makeArm(-1);
    this.rightArm = makeArm(1);
    this.root.add(this.leftArm);
    this.root.add(this.rightArm);
  }

  public spawn(): void {
    this.clearTelegraphs();
    this.active = true;
    this.hp = this.maxHp;
    this.phase = 1;
    this.x = 0;
    this.y = 1.2;
    this.z = -9.5;
    this.elapsed = 0;
    this.attackTimer = 2.0;
    this.attackIndex = 0;
    this.armSlamAnim = 0;
    this.armSweepAnim = 0;
    this.hitFlashTimer = 0;
    this.root.position.set(this.x, this.y, this.z);
    this.root.visible = true;
  }

  public despawn(): void {
    this.active = false;
    this.root.visible = false;
    this.clearTelegraphs();
  }

  private clearTelegraphs(): void {
    for (const tg of this.telegraphs) {
      this.scene.remove(tg.mesh);
    }
    this.telegraphs = [];
  }

  public applyDamage(amount: number): boolean {
    if (!this.active) return false;
    this.hp = Math.max(0, this.hp - amount);
    this.hitFlashTimer = 0.14;
    if (this.phase === 1 && this.hp <= this.maxHp * 0.5 && this.hp > 0) {
      this.phase = 2;
      this.cb.onShake(0.9);
      this.cb.onShockwaveVfx(this.x, this.y + 2, this.z, 0xa855f7, 14);
      this.cb.onToast('虚無の守護者 // PHASE 2：虚無臨界解放！');
      this.cb.onVanishPlatforms();
    }
    if (this.hp <= 0) {
      this.active = false;
      this.root.visible = false;
      this.clearTelegraphs();
      this.cb.onShake(1.2);
      this.cb.onShockwaveVfx(this.x, this.y + 2.5, this.z, 0xffffff, 18);
      this.cb.onShockwaveVfx(this.x, this.y + 2.5, this.z, 0xa855f7, 14);
      this.cb.onBossDefeated();
      return true;
    }
    return false;
  }

  private spawnCircleTelegraph(x: number, z: number, radius: number, delay: number, damage: number): void {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xff1e2d,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(new THREE.CircleGeometry(radius, 32), mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, 0.08, z);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(radius - 0.18, radius, 32),
      new THREE.MeshBasicMaterial({ color: 0xff5a66, side: THREE.DoubleSide })
    );
    mesh.add(ring);
    this.scene.add(mesh);

    this.telegraphs.push({
      kind: 'circle',
      x,
      z,
      yaw: 0,
      radius,
      width: 0,
      length: 0,
      timer: delay,
      maxTimer: delay,
      damage,
      knockback: 18,
      mesh,
    });
  }

  private spawnLaneTelegraph(x: number, z: number, yaw: number, width: number, length: number, delay: number, damage: number): void {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xff1e2d,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, length), mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.rotation.z = -yaw;
    mesh.position.set(x, 0.08, z);
    this.scene.add(mesh);

    this.telegraphs.push({
      kind: 'lane',
      x,
      z,
      yaw,
      radius: 0,
      width,
      length,
      timer: delay,
      maxTimer: delay,
      damage,
      knockback: 22,
      mesh,
    });
  }

  public update(dt: number, playerX: number, playerY: number, playerZ: number, playerAlive: boolean): void {
    if (!this.active) return;
    this.elapsed += dt;

    // Hover and face player
    const targetYaw = Math.atan2(playerX - this.x, playerZ - this.z);
    this.root.rotation.y += (targetYaw - this.root.rotation.y) * Math.min(1, dt * 3.5);
    this.y = 1.2 + Math.sin(this.elapsed * 2.0) * 0.45;
    this.root.position.set(this.x, this.y, this.z);

    this.ringA.rotation.z += dt * (this.phase === 2 ? 2.4 : 1.3);
    this.ringB.rotation.x -= dt * (this.phase === 2 ? 2.1 : 1.1);

    if (this.hitFlashTimer > 0) {
      this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dt);
      (this.coreMesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 4.2;
    } else {
      (this.coreMesh.material as THREE.MeshStandardMaterial).emissiveIntensity = this.phase === 2 ? 3.0 : 2.0;
    }

    // Arm animation
    if (this.armSlamAnim > 0) {
      this.armSlamAnim = Math.max(0, this.armSlamAnim - dt);
      const lift = Math.sin((this.armSlamAnim / 0.6) * Math.PI);
      this.leftArm.position.y = 2.4 + lift * 2.6;
      this.rightArm.position.y = 2.4 + lift * 2.6;
    } else if (this.armSweepAnim > 0) {
      this.armSweepAnim = Math.max(0, this.armSweepAnim - dt);
      const sw = Math.sin((this.armSweepAnim / 0.7) * Math.PI * 2) * 2.8;
      this.leftArm.position.z = 0.8 + sw;
      this.rightArm.position.z = 0.8 - sw;
    } else {
      this.leftArm.position.y = 2.4 + Math.sin(this.elapsed * 2.6) * 0.35;
      this.rightArm.position.y = 2.4 + Math.cos(this.elapsed * 2.6) * 0.35;
      this.leftArm.position.z = 0.8;
      this.rightArm.position.z = 0.8;
    }

    // Update red floor telegraphs
    for (let i = this.telegraphs.length - 1; i >= 0; i--) {
      const tg = this.telegraphs[i];
      tg.timer -= dt;
      const progress = 1 - Math.max(0, tg.timer / tg.maxTimer);
      (tg.mesh.material as THREE.MeshBasicMaterial).opacity = 0.28 + progress * 0.48;
      if (tg.timer <= 0) {
        this.scene.remove(tg.mesh);
        this.telegraphs.splice(i, 1);
        this.cb.onShake(0.55);
        this.cb.onShockwaveVfx(tg.x, 0.4, tg.z, 0xff2233, tg.kind === 'circle' ? tg.radius : tg.width * 1.1);

        if (playerAlive && playerY < 3.4) {
          let hit = false;
          if (tg.kind === 'circle') {
            hit = Math.hypot(playerX - tg.x, playerZ - tg.z) <= tg.radius + 0.5;
          } else {
            const dx = playerX - tg.x;
            const dz = playerZ - tg.z;
            const cos = Math.cos(tg.yaw);
            const sin = Math.sin(tg.yaw);
            const localX = dx * cos - dz * sin;
            const localZ = dx * sin + dz * cos;
            hit = Math.abs(localX) <= tg.width * 0.5 + 0.45 && Math.abs(localZ) <= tg.length * 0.5 + 0.45;
          }
          if (hit) {
            const dx = playerX - this.x;
            const dz = playerZ - this.z;
            const d = Math.hypot(dx, dz) || 1;
            this.cb.onHitPlayer(tg.damage, tg.knockback, dx / d, 0.55, dz / d);
          }
        }
      }
    }

    // Boss attack scheduler
    this.attackTimer -= dt;
    if (this.attackTimer <= 0 && playerAlive) {
      this.attackTimer = this.phase === 2 ? 2.6 : 3.5;
      const pattern = this.attackIndex % (this.phase === 2 ? 4 : 3);
      this.attackIndex++;

      if (pattern === 0) {
        // Wide Arm Sweep (red lane telegraph)
        this.armSweepAnim = 0.7;
        const ang = Math.atan2(playerX - this.x, playerZ - this.z);
        const midX = this.x + Math.sin(ang) * 11;
        const midZ = this.z + Math.cos(ang) * 11;
        this.spawnLaneTelegraph(midX, midZ, ang, 5.5, 22, this.phase === 2 ? 0.9 : 1.15, 22);
      } else if (pattern === 1) {
        // Telegraphed Floor Shockwave Slams (red circle telegraphs)
        this.armSlamAnim = 0.6;
        this.spawnCircleTelegraph(playerX, playerZ, 4.4, this.phase === 2 ? 0.85 : 1.05, 24);
        const count = this.phase === 2 ? 2 : 1;
        for (let k = 0; k < count; k++) {
          const ang = Math.random() * Math.PI * 2;
          this.spawnCircleTelegraph(
            Math.max(-14, Math.min(14, playerX + Math.cos(ang) * 7.5)),
            Math.max(-14, Math.min(14, playerZ + Math.sin(ang) * 7.5)),
            4.2,
            1.15,
            22
          );
        }
      } else if (pattern === 2) {
        // White Projectile Volley
        const baseAng = Math.atan2(playerX - this.x, playerZ - this.z);
        const num = this.phase === 2 ? 7 : 5;
        const half = (num - 1) / 2;
        for (let k = 0; k < num; k++) {
          const a = baseAng + (k - half) * 0.16;
          this.cb.onFireVolley(this.x, this.y + 2.4, this.z, Math.sin(a), -0.04, Math.cos(a));
        }
      } else {
        // Phase 2 Platform Vanishing
        this.cb.onVanishPlatforms();
        this.cb.onToast('虚無の守護者：外周足場が虚無へ消失！');
      }
    }
  }
}
