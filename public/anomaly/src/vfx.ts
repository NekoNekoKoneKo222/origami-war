import * as THREE from 'three';

interface ParticleSlot {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  scale: number;
  r: number;
  g: number;
  b: number;
}

interface RingSlot {
  mesh: THREE.Mesh;
  active: boolean;
  life: number;
  maxLife: number;
  startScale: number;
  endScale: number;
}

export interface FloatingText {
  x: number;
  y: number;
  z: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export class VfxSystem {
  private readonly maxParticles = 320;
  private readonly particles: ParticleSlot[] = [];
  private readonly instanced: THREE.InstancedMesh;
  private readonly dummy = new THREE.Object3D();
  private readonly tmpColor = new THREE.Color();

  private readonly rings: RingSlot[] = [];
  public readonly floatingTexts: FloatingText[] = [];

  public shakeIntensity = 0;
  public hitstopTimer = 0;
  public slowMoTimer = 0;
  private quality = 3;

  constructor(scene: THREE.Scene) {
    const geo = new THREE.BoxGeometry(0.22, 0.22, 0.22);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    this.instanced = new THREE.InstancedMesh(geo, mat, this.maxParticles);
    this.instanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.instanced.frustumCulled = false;

    for (let i = 0; i < this.maxParticles; i++) {
      this.particles.push({
        active: false,
        x: 0, y: -999, z: 0,
        vx: 0, vy: 0, vz: 0,
        life: 0, maxLife: 0.5, scale: 0,
        r: 1, g: 1, b: 1,
      });
      this.dummy.position.set(0, -999, 0);
      this.dummy.scale.set(0, 0, 0);
      this.dummy.updateMatrix();
      this.instanced.setMatrixAt(i, this.dummy.matrix);
      this.instanced.setColorAt(i, this.tmpColor.setRGB(1, 1, 1));
    }
    this.instanced.instanceMatrix.needsUpdate = true;
    if (this.instanced.instanceColor) this.instanced.instanceColor.needsUpdate = true;
    scene.add(this.instanced);

    // Pre-allocate 18 shockwave rings (object pooling)
    const ringGeo = new THREE.RingGeometry(0.75, 1.0, 24);
    ringGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 18; i++) {
      const rMat = new THREE.MeshBasicMaterial({
        color: 0xe6242f,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(ringGeo, rMat);
      mesh.visible = false;
      scene.add(mesh);
      this.rings.push({
        mesh,
        active: false,
        life: 0,
        maxLife: 0.4,
        startScale: 0.5,
        endScale: 5.0,
      });
    }
  }

  public setQuality(q: number): void {
    this.quality = Math.max(1, Math.min(5, q));
  }

  public addShake(amount: number): void {
    this.shakeIntensity = Math.min(1.8, Math.max(this.shakeIntensity, amount));
  }

  public triggerHitstop(sec: number): void {
    this.hitstopTimer = Math.max(this.hitstopTimer, sec);
  }

  public triggerSlowMo(sec: number): void {
    this.slowMoTimer = Math.max(this.slowMoTimer, sec);
  }

  public spawnBurst(
    x: number,
    y: number,
    z: number,
    colorHex: number,
    count: number,
    speed = 7,
    scale = 1.0,
    life = 0.45
  ): void {
    const scaledCount = Math.max(2, Math.round(count * (0.4 + this.quality * 0.18)));
    this.tmpColor.setHex(colorHex);
    let spawned = 0;
    for (let i = 0; i < this.maxParticles && spawned < scaledCount; i++) {
      const p = this.particles[i];
      if (!p.active) {
        p.active = true;
        p.x = x;
        p.y = y;
        p.z = z;
        const theta = Math.random() * Math.PI * 2;
        const phi = (Math.random() - 0.25) * Math.PI;
        const spd = speed * (0.4 + Math.random() * 0.8);
        p.vx = Math.cos(theta) * Math.cos(phi) * spd;
        p.vy = Math.sin(phi) * spd + speed * 0.35;
        p.vz = Math.sin(theta) * Math.cos(phi) * spd;
        p.life = life * (0.7 + Math.random() * 0.5);
        p.maxLife = p.life;
        p.scale = scale * (0.65 + Math.random() * 0.65);
        p.r = this.tmpColor.r;
        p.g = this.tmpColor.g;
        p.b = this.tmpColor.b;
        spawned++;
      }
    }
  }

  public spawnRing(
    x: number,
    y: number,
    z: number,
    colorHex: number,
    startScale = 0.6,
    endScale = 5.5,
    duration = 0.38
  ): void {
    for (const r of this.rings) {
      if (!r.active) {
        r.active = true;
        r.life = duration;
        r.maxLife = duration;
        r.startScale = startScale;
        r.endScale = endScale;
        r.mesh.position.set(x, y, z);
        r.mesh.scale.setScalar(startScale);
        const mat = r.mesh.material as THREE.MeshBasicMaterial;
        mat.color.setHex(colorHex);
        mat.opacity = 0.92;
        r.mesh.visible = true;
        return;
      }
    }
  }

  public spawnFloatingText(x: number, y: number, z: number, text: string, color = '#ffffff'): void {
    if (this.floatingTexts.length > 24) this.floatingTexts.shift();
    this.floatingTexts.push({ x, y, z, text, color, life: 0.9, maxLife: 0.9 });
  }

  public update(dt: number): void {
    this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 3.8);
    if (this.hitstopTimer > 0) this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
    if (this.slowMoTimer > 0) this.slowMoTimer = Math.max(0, this.slowMoTimer - dt);

    let dirty = false;
    for (let i = 0; i < this.maxParticles; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      dirty = true;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        this.dummy.position.set(0, -999, 0);
        this.dummy.scale.set(0, 0, 0);
        this.dummy.updateMatrix();
        this.instanced.setMatrixAt(i, this.dummy.matrix);
        continue;
      }
      p.vy -= 14 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      const t = Math.max(0, p.life / p.maxLife);
      const s = p.scale * t;
      this.dummy.position.set(p.x, p.y, p.z);
      this.dummy.rotation.set(p.life * 6, p.life * 4, 0);
      this.dummy.scale.set(s, s, s);
      this.dummy.updateMatrix();
      this.instanced.setMatrixAt(i, this.dummy.matrix);
      this.instanced.setColorAt(i, this.tmpColor.setRGB(p.r, p.g, p.b));
    }
    if (dirty) {
      this.instanced.instanceMatrix.needsUpdate = true;
      if (this.instanced.instanceColor) this.instanced.instanceColor.needsUpdate = true;
    }

    for (const r of this.rings) {
      if (!r.active) continue;
      r.life -= dt;
      if (r.life <= 0) {
        r.active = false;
        r.mesh.visible = false;
        continue;
      }
      const p = 1 - r.life / r.maxLife;
      const sc = r.startScale + (r.endScale - r.startScale) * p;
      r.mesh.scale.setScalar(sc);
      (r.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.88;
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= dt;
      ft.y += dt * 1.4;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }
  }
}
