import { hasSoul } from '../data/soulCustomize';
import * as THREE from 'three';
import { BattleSimulation } from '../sim/simulation';
import { AimActionKind, AimPreviewState, FighterState, WallEntity, WeaponId } from '../types';
import { WEAPONS } from '../data/weapons';
import { ARENA_HALF_SIZE, CITY_CROSSING_OBSTACLES } from '../data/mapCityCrossing';

interface LaneSlot {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  cap: THREE.Mesh;
  capMat: THREE.MeshBasicMaterial;
}

const WARNING_RED = 0xef4444;
const MAX_LANES = 5;
const ARC_SEGMENTS = 32;

/**
 * Ground-projected 3D predictive aiming reticle for PHANTOM VESSEL.
 * Renders linear projectile lanes (with obstacle/wall clipping + impact cap),
 * multi-ray fans, melee cones/arcs, circular AoE zones, and rectangular placement footprints.
 */
export class PredictiveAimReticle {
  public readonly root = new THREE.Group();

  private laneTex: THREE.CanvasTexture;
  private impactTex: THREE.CanvasTexture;
  private circleTex: THREE.CanvasTexture;
  private crossTex: THREE.CanvasTexture;
  private rectTex: THREE.CanvasTexture;
  private arcTex: THREE.CanvasTexture;

  private lanes: LaneSlot[] = [];

  private arcGroup = new THREE.Group();
  private arcMesh: THREE.Mesh;
  private arcGeo: THREE.BufferGeometry;
  private arcMat: THREE.MeshBasicMaterial;
  private arcEdgeL: THREE.Mesh;
  private arcEdgeR: THREE.Mesh;
  private arcEdgeMat: THREE.MeshBasicMaterial;
  private lastArcRad = -1;

  private circleGroup = new THREE.Group();
  private circleMesh: THREE.Mesh;
  private circleMat: THREE.MeshBasicMaterial;
  private crossMesh: THREE.Mesh;
  private crossMat: THREE.MeshBasicMaterial;

  private rectMesh: THREE.Mesh;
  private rectMat: THREE.MeshBasicMaterial;

  private lockRingMesh: THREE.Mesh;
  private lockRingMat: THREE.MeshBasicMaterial;
  private lbPathGroup = new THREE.Group();
  private lbPathSegs: Array<{ mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial }> = [];
  private currentPreview: AimPreviewState | undefined = undefined;

  private scrollOffset = 0;

  constructor() {
    this.root.position.y = 0.09;
    this.root.visible = false;

    this.laneTex = this.createLaneTexture();
    this.impactTex = this.createImpactTexture();
    this.circleTex = this.createCircleTexture();
    this.crossTex = this.createCrossTexture();
    this.rectTex = this.createRectTexture();
    this.arcTex = this.createArcTexture();

    // 1. Pooled linear lanes (up to 5 for multi-ray charged attacks)
    // Plane spans z in [0, 1] by translating geometry +0.5 on Z after rotating to XZ
    const laneGeo = new THREE.PlaneGeometry(1, 1);
    laneGeo.rotateX(-Math.PI / 2);
    laneGeo.translate(0, 0, 0.5);

    const capGeo = new THREE.PlaneGeometry(1, 1);
    capGeo.rotateX(-Math.PI / 2);

    for (let i = 0; i < MAX_LANES; i++) {
      // Clone texture so each lane can scroll smoothly without fighting if needed
      const tex = this.laneTex.clone();
      tex.needsUpdate = true;
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.RepeatWrapping;

      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      });
      const mesh = new THREE.Mesh(laneGeo, mat);
      mesh.renderOrder = 10;
      mesh.visible = false;

      const capMat = new THREE.MeshBasicMaterial({
        map: this.impactTex,
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        polygonOffset: true,
        polygonOffsetFactor: -3,
      });
      const cap = new THREE.Mesh(capGeo, capMat);
      cap.position.y = 0.01;
      cap.renderOrder = 11;
      cap.visible = false;

      this.root.add(mesh, cap);
      this.lanes.push({ mesh, mat, cap, capMat });
    }

    // 2. Melee cone / sector arc mesh
    this.arcGeo = new THREE.BufferGeometry();
    this.buildArcGeometry(Math.PI * 0.7);
    this.arcMat = new THREE.MeshBasicMaterial({
      map: this.arcTex,
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.82,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    this.arcMesh = new THREE.Mesh(this.arcGeo, this.arcMat);
    this.arcMesh.renderOrder = 10;

    const edgeGeo = new THREE.PlaneGeometry(0.08, 1);
    edgeGeo.rotateX(-Math.PI / 2);
    edgeGeo.translate(0, 0.01, 0.5);
    this.arcEdgeMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.arcEdgeL = new THREE.Mesh(edgeGeo, this.arcEdgeMat);
    this.arcEdgeR = new THREE.Mesh(edgeGeo, this.arcEdgeMat);
    this.arcEdgeL.renderOrder = 11;
    this.arcEdgeR.renderOrder = 11;

    this.arcGroup.add(this.arcMesh, this.arcEdgeL, this.arcEdgeR);
    this.arcGroup.visible = false;
    this.root.add(this.arcGroup);

    // 3. Circular AoE target zone + optional intersection cross
    const circleGeo = new THREE.PlaneGeometry(2, 2);
    circleGeo.rotateX(-Math.PI / 2);
    this.circleMat = new THREE.MeshBasicMaterial({
      map: this.circleTex,
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    this.circleMesh = new THREE.Mesh(circleGeo, this.circleMat);
    this.circleMesh.renderOrder = 10;

    this.crossMat = new THREE.MeshBasicMaterial({
      map: this.crossTex,
      color: 0xf43f5e,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      polygonOffset: true,
      polygonOffsetFactor: -3,
    });
    this.crossMesh = new THREE.Mesh(circleGeo, this.crossMat);
    this.crossMesh.position.y = 0.015;
    this.crossMesh.renderOrder = 11;
    this.crossMesh.visible = false;

    this.circleGroup.add(this.circleMesh, this.crossMesh);
    this.circleGroup.visible = false;
    this.root.add(this.circleGroup);

    // 4. Rectangular footprint (Paint Wall / Railway Track)
    const rectGeo = new THREE.PlaneGeometry(1, 1);
    rectGeo.rotateX(-Math.PI / 2);
    this.rectMat = new THREE.MeshBasicMaterial({
      map: this.rectTex,
      color: 0xc084fc,
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    this.rectMesh = new THREE.Mesh(rectGeo, this.rectMat);
    this.rectMesh.renderOrder = 10;
    this.rectMesh.visible = false;
    this.root.add(this.rectMesh);

    // 5. Auto-Aim target lock-on ring (ground-projected around locked target)
    this.lockRingMat = new THREE.MeshBasicMaterial({
      map: this.impactTex,
      color: 0xfacc15,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      polygonOffset: true,
      polygonOffsetFactor: -4,
    });
    this.lockRingMesh = new THREE.Mesh(capGeo, this.lockRingMat);
    this.lockRingMesh.position.y = 0.03;
    this.lockRingMesh.renderOrder = 12;
    this.lockRingMesh.visible = false;
    this.root.add(this.lockRingMesh);

    // 6. Pooled polyline ribbon segments for LIGHTBEARER 「世界の案内人 — GUIDING LIGHT」
    const pathSegGeo = new THREE.PlaneGeometry(1, 1);
    pathSegGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 48; i++) {
      const segMat = new THREE.MeshBasicMaterial({
        color: 0xffd84d,
        transparent: true,
        opacity: 0.78,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        polygonOffset: true,
        polygonOffsetFactor: -3,
      });
      const segMesh = new THREE.Mesh(pathSegGeo, segMat);
      segMesh.position.y = 0.02;
      segMesh.renderOrder = 11;
      segMesh.visible = false;
      this.lbPathGroup.add(segMesh);
      this.lbPathSegs.push({ mesh: segMesh, mat: segMat });
    }
    this.lbPathGroup.visible = false;
    this.root.add(this.lbPathGroup);
  }

  public update(
    sim: BattleSimulation,
    preview: AimPreviewState | undefined,
    dt: number,
    isTitleMode: boolean
  ): void {
    const player = sim.getPlayer();
    if (isTitleMode || !player || !player.alive || !preview || !preview.active) {
      this.root.visible = false;
      return;
    }

    this.root.visible = true;
    this.scrollOffset = (this.scrollOffset + dt * 2.2) % 1;

    // Hide all sub-parts before configuring active shape
    for (const lane of this.lanes) {
      lane.mesh.visible = false;
      lane.cap.visible = false;
    }
    this.arcGroup.visible = false;
    this.circleGroup.visible = false;
    this.crossMesh.visible = false;
    this.rectMesh.visible = false;
    this.lockRingMesh.visible = false;
    this.lbPathGroup.visible = false;
    for (const seg of this.lbPathSegs) {
      seg.mesh.visible = false;
    }

    this.currentPreview = preview;
    const wDef = WEAPONS[player.weaponId];
    const ready = this.isActionReady(sim, player, preview.action);
    const pulse = 0.88 + Math.sin(sim.elapsed * (ready ? 7.5 : 14.0)) * 0.12;
    const baseOpacity = (preview.strong ? 0.88 : 0.42) * pulse;

    let colorHex = ready ? wDef.colorHex : WARNING_RED;
    if (ready && preview.action === 'charge' && preview.chargeRatio >= 1) {
      // Bright empowered tint when fully charged
      colorHex = new THREE.Color(wDef.colorHex).lerp(new THREE.Color(0xffffff), 0.38).getHex();
    }

    const dirLen = Math.hypot(preview.dirX, preview.dirZ);
    const dirX = dirLen > 0.01 ? preview.dirX / dirLen : player.facingX;
    const dirZ = dirLen > 0.01 ? preview.dirZ / dirLen : player.facingZ;
    const aimYaw = Math.atan2(dirX, dirZ);

    this.renderShapeForWeapon(
      sim,
      player,
      player.weaponId,
      preview.action,
      dirX,
      dirZ,
      aimYaw,
      colorHex,
      baseOpacity,
      sim.elapsed
    );

    if (preview.autoAimLocked && preview.targetX !== undefined && preview.targetZ !== undefined) {
      this.lockRingMesh.visible = true;
      this.lockRingMesh.position.set(preview.targetX, 0.03, preview.targetZ);
      this.lockRingMesh.rotation.y = sim.elapsed * 3.6;
      const lockScale = 2.05 + Math.sin(sim.elapsed * 10.0) * 0.18;
      this.lockRingMesh.scale.set(lockScale, 1, lockScale);
      this.lockRingMat.color.setHex(ready ? 0xfacc15 : WARNING_RED);
      this.lockRingMat.opacity = Math.min(1, (preview.strong ? 0.95 : 0.72) * pulse);
    }
  }

  private isActionReady(sim: BattleSimulation, p: FighterState, action: AimActionKind): boolean {
    const c = WEAPONS[p.weaponId].combat;
    const unknownPos = p.characterId === 'unknown' && p.unknownPossessedTimer > 0;
    const isConstTitan = p.characterId === 'construction' && p.constTitanTimer > 0;
    if (p.characterId === 'volt' && action === 'charge' && p.voltEnergy < 20) return false;
    if (p.characterId === 'volt' && action === 'skill1' && p.voltHold < 0.28 && p.voltEnergy < 15) return false;
    switch (action) {
      case 'normal':
        return p.imagination >= (isConstTitan ? c.chargeImagination : unknownPos ? 3 : c.normalImagination);
      case 'charge':
        return p.imagination >= (unknownPos ? 12 : c.chargeImagination);
      case 'skill1':
        return sim.canUseSkill1(p);
      case 'skill2':
        return sim.canUseSkill2(p);
      case 'ult':
        return sim.canUseUlt(p);
    }
  }

  private renderShapeForWeapon(
    sim: BattleSimulation,
    p: FighterState,
    wid: WeaponId,
    action: AimActionKind,
    dirX: number,
    dirZ: number,
    aimYaw: number,
    colorHex: number,
    opacity: number,
    elapsed: number
  ): void {
    const rel = p.imaginationReleased;
    switch (wid) {
      case 'phone': {
        if (action === 'normal') {
          if (rel) {
            const base = Math.atan2(dirZ, dirX);
            [-0.18, 0, 0.18].forEach((off, idx) => {
              const a = base + off;
              this.showLane(idx, sim, p, Math.cos(a), Math.sin(a), 21.2, 0.86, 0.36, false, false, colorHex, opacity, elapsed);
            });
          } else {
            this.showLane(0, sim, p, dirX, dirZ, 20.4, 0.92, 0.36, false, false, colorHex, opacity, elapsed);
          }
        } else if (action === 'charge') {
          const base = Math.atan2(dirZ, dirX);
          const offs = rel ? [-0.32, -0.16, 0, 0.16, 0.32] : [-0.22, 0, 0.22];
          offs.forEach((off, idx) => {
            const a = base + off;
            this.showLane(idx, sim, p, Math.cos(a), Math.sin(a), 23.4, 0.9, 0.44, false, true, colorHex, opacity, elapsed);
          });
        } else if (action === 'skill1') {
          this.showArc(p.x, p.z, aimYaw, rel ? 6.4 : 5.4, rel ? 2.9 : 2.3, colorHex, opacity);
          if (rel) {
            this.showLane(0, sim, p, dirX, dirZ, 22.0, 1.5, 0.85, false, true, colorHex, opacity * 0.85, elapsed);
          }
        } else if (action === 'skill2') {
          const tx = this.clampArena(p.x + dirX * 3.5);
          const tz = this.clampArena(p.z + dirZ * 3.5);
          this.showCircle(tx, tz, rel ? 2.1 : 1.35, colorHex, opacity, elapsed, false);
        } else {
          this.showCircle(p.x, p.z, 13.0, colorHex, opacity * 0.85, elapsed, false);
        }
        break;
      }

      case 'umbrella': {
        if (action === 'normal') {
          this.showArc(p.x, p.z, aimYaw, 3.4, 1.35, colorHex, opacity);
          if (rel) {
            this.showLane(0, sim, p, dirX, dirZ, 11.5, 1.7, 0.95, false, true, colorHex, opacity * 0.9, elapsed);
          }
        } else if (action === 'charge') {
          this.showCircle(p.x, p.z, rel ? 5.2 : 4.4, colorHex, opacity, elapsed, false);
        } else if (action === 'skill1') {
          this.showCircle(p.x, p.z, rel ? 4.6 : 1.85, colorHex, opacity, elapsed, false);
        } else if (action === 'skill2') {
          this.showLane(0, sim, p, dirX, dirZ, 7.8, 2.0, 0.6, false, false, colorHex, opacity, elapsed);
        } else {
          const tx = this.clampArena(p.x + dirX * 4.0);
          const tz = this.clampArena(p.z + dirZ * 4.0);
          this.showCircle(tx, tz, 11.5, colorHex, opacity * 0.85, elapsed, false);
        }
        break;
      }

      case 'stopsign': {
        if (action === 'normal') {
          this.showArc(p.x, p.z, aimYaw, rel ? 5.1 : 4.1, rel ? 2.35 : 1.9, colorHex, opacity);
        } else if (action === 'charge') {
          this.showCircle(p.x, p.z, rel ? 6.0 : 5.2, colorHex, opacity, elapsed, false);
        } else if (action === 'skill1') {
          const tx = this.clampArena(p.x + dirX * 4.5);
          const tz = this.clampArena(p.z + dirZ * 4.5);
          this.showCircle(tx, tz, (rel ? 5.4 : 4.4)+(hasSoul(p,'sigstop')?.8:0), colorHex, opacity, elapsed, false);
        } else if (action === 'skill2') {
          this.showLane(0, sim, p, dirX, dirZ, 26.0, hasSoul(p,'sigcar')?3.1:2.6, hasSoul(p,'sigcar')?1.55:1.25, true, true, colorHex, opacity, elapsed);
        } else {
          this.showCircle(p.x, p.z, 13.0, colorHex, opacity * 0.85, elapsed, true);
        }
        break;
      }

      case 'paintbrush': {
        if (action === 'normal') {
          this.showLane(0, sim, p, dirX, dirZ, 18.9, 1.0, 0.44, false, false, colorHex, opacity, elapsed);
        } else if (action === 'charge') {
          const base = Math.atan2(dirZ, dirX);
          for (let i = 0; i < 5; i++) {
            const a = base + (i - 2) * 0.16;
            this.showLane(i, sim, p, Math.cos(a), Math.sin(a), 16.0, 0.78, 0.42, false, false, colorHex, opacity * 0.92, elapsed);
          }
        } else if (action === 'skill1') {
          const wx = this.clampArena(p.x + dirX * 6.5);
          const wz = this.clampArena(p.z + dirZ * 6.5);
          this.showCircle(wx, wz, rel ? 4.4 : 3.5, colorHex, opacity, elapsed, false);
        } else if (action === 'skill2') {
          const sx = this.clampArena(p.x + dirX * 2.5);
          const sz = this.clampArena(p.z + dirZ * 2.5);
          this.showCircle(sx, sz, rel ? 2.0 : 1.35, colorHex, opacity, elapsed, false);
        } else {
          this.showCircle(p.x, p.z, 12.5, colorHex, opacity * 0.85, elapsed, false);
        }
        break;
      }

      case 'railway': {
        if (action === 'normal') {
          this.showLane(0, sim, p, dirX, dirZ, 23.0, rel ? 1.45 : 1.15, 0.55, false, false, colorHex, opacity, elapsed);
        } else if (action === 'charge') {
          this.showLane(0, sim, p, dirX, dirZ, 30.0, 1.85, 0.85, false, true, colorHex, opacity, elapsed);
        } else if (action === 'skill1') {
          const len = (rel ? 16 : 11)+(hasSoul(p,'raillen')?3:0);
          const tx = this.clampArena(p.x + dirX * (len * 0.45));
          const tz = this.clampArena(p.z + dirZ * (len * 0.45));
          this.showRect(tx, tz, aimYaw, rel ? 2.6 : 2.3, len, colorHex, opacity);
        } else if (action === 'skill2') {
          this.showLane(0, sim, p, dirX, dirZ, rel ? 18.0 : 14.3, 2.2, 0.72, false, true, colorHex, opacity, elapsed);
        } else {
          this.showLane(0, sim, p, dirX, dirZ, 32.0, 5.4, 2.8, true, true, colorHex, opacity, elapsed);
        }
        break;
      }

      case 'enigma': {
        // UNKNOWN: melee fan for normal, wide piercing beam for S1, soul eject/rush for S2, 4m aura for Ult/Release
        const pos = p.unknownPossessedTimer > 0;
        const col = pos ? 0xdc2626 : colorHex;
        if (action === 'normal' || action === 'charge') {
          this.showArc(p.x, p.z, aimYaw, pos ? 4.8 : 3.5, pos ? 2.0 : 1.55, col, opacity);
        } else if (action === 'skill1') {
          this.showLane(0, sim, p, dirX, dirZ, 23.0, pos ? 2.5 : 1.9, pos ? 1.1 : 0.85, false, true, 0xdc2626, opacity, elapsed);
        } else if (action === 'skill2') {
          if (pos) {
            this.showLane(0, sim, p, dirX, dirZ, 10.7, 2.1, 0.8, false, true, 0xdc2626, opacity, elapsed);
          } else {
            const sx = this.clampArena(p.x + dirX * 2.4);
            const sz = this.clampArena(p.z + dirZ * 2.4);
            this.showCircle(sx, sz, 2.2, 0xdc2626, opacity, elapsed, false);
          }
        } else {
          this.showCircle(p.x, p.z, 4.5, 0xdc2626, opacity * 0.9, elapsed, false);
        }
        break;
      }

      case 'eraser': {
        // NULL: BLADE (fan), SHOT (range scaled by fatigue), FIST (short fan), SHIELD (front), WING (flight path scaled by fatigue)
        if (action === 'normal' || action === 'charge') {
          if (p.nullForm === 'blade') {
            this.showArc(p.x, p.z, aimYaw, action === 'charge' ? 4.8 : 3.8, action === 'charge' ? 2.6 : 1.75, colorHex, opacity);
          } else if (p.nullForm === 'shot') {
            const mult = [1.0, 0.85, 0.65, 0.4, 0.2][Math.min(4, Math.floor(p.nullFatigue.shot))];
            const range = 20.4 * (0.35 + 0.65 * mult);
            this.showLane(0, sim, p, dirX, dirZ, range, action === 'charge' ? 1.3 : 0.92, 0.44, false, false, colorHex, opacity, elapsed);
          } else {
            this.showArc(p.x, p.z, aimYaw, action === 'charge' ? 3.5 : 2.9, 1.35, colorHex, opacity);
          }
        } else if (action === 'skill1') {
          this.showArc(p.x, p.z, aimYaw, 2.6, 1.7, 0xf8fafc, opacity);
        } else if (action === 'skill2') {
          const mult = [1.0, 0.85, 0.65, 0.4, 0.2][Math.min(4, Math.floor(p.nullFatigue.wing))];
          const dist = Math.max(2.2, 10.5 * mult);
          this.showLane(0, sim, p, dirX, dirZ, dist, 1.6, 0.6, true, true, 0xf8fafc, opacity, elapsed);
        } else {
          this.showArc(p.x, p.z, aimYaw, 5.2, 2.5, 0xffffff, opacity);
        }
        break;
      }

      case 'handmirror': {
        // MIRROR: straight beam (normal/charge), clone placement circle (S1), swap marker on clone (S2), 3-clone ring (Ult)
        if (action === 'normal' || action === 'charge') {
          this.showLane(0, sim, p, dirX, dirZ, 23.8, action === 'charge' ? 1.15 : 0.82, 0.36, false, false, colorHex, opacity, elapsed);
        } else if (action === 'skill1') {
          const sx = this.clampArena(p.x + dirX * 5.8);
          const sz = this.clampArena(p.z + dirZ * 5.8);
          this.showCircle(sx, sz, 1.35, 0x38bdf8, opacity, elapsed, false);
        } else if (action === 'skill2') {
          const clone = sim.findBestMirrorClone(p);
          if (clone) {
            this.showCircle(clone.x, clone.z, 1.65, 0x38bdf8, opacity, elapsed, false);
            const dx = clone.x - p.x;
            const dz = clone.z - p.z;
            const d = Math.hypot(dx, dz) || 1;
            this.showLane(0, sim, p, dx / d, dz / d, d, 0.7, 0.2, true, true, 0xe2e8f0, opacity * 0.75, elapsed);
          } else {
            this.showCircle(p.x, p.z, 1.4, WARNING_RED, opacity * 0.7, elapsed, false);
          }
        } else {
          this.showCircle(p.x, p.z, 4.6, 0x38bdf8, opacity * 0.9, elapsed, false);
        }
        break;
      }

      case 'mouse': {
        // CLICK: 8.5m LEFT CLICK circle (normal), 6x6 SELECT AREA rect (charge), RIGHT CLICK context preview (S1), Ctrl+V PASTE preview (S2), TASK MANAGER AoE (Ult)
        if (action === 'normal') {
          const tx = this.clampArena(p.x + dirX * 8.5);
          const tz = this.clampArena(p.z + dirZ * 8.5);
          this.showCircle(tx, tz, 1.65, colorHex, opacity, elapsed, false);
        } else if (action === 'charge') {
          const cx = this.clampArena(p.x + dirX * 5.2);
          const cz = this.clampArena(p.z + dirZ * 5.2);
          this.showRect(cx, cz, aimYaw, 6.0, 6.0, 0x22d3ee, opacity);
        } else if (action === 'skill1') {
          const target = sim.findDragTarget(p, dirX, dirZ);
          if (target) {
            this.showCircle(target.x, target.z, 1.55, 0x22d3ee, opacity, elapsed, false);
          } else {
            const tx = this.clampArena(p.x + dirX * 5.5);
            const tz = this.clampArena(p.z + dirZ * 5.5);
            this.showCircle(tx, tz, 2.2, 0xa3e635, opacity * 0.85, elapsed, false);
          }
        } else if (action === 'skill2') {
          const activeItem = p.clickClipboard[p.clickActiveSlot];
          if (activeItem && (activeItem.kind === 'obstacle' || activeItem.kind === 'window')) {
            const wx = this.clampArena(p.x + dirX * 4.8);
            const wz = this.clampArena(p.z + dirZ * 4.8);
            this.showRect(wx, wz, aimYaw, activeItem.width ?? 3.6, activeItem.depth ?? 0.9, activeItem.color, opacity);
          } else {
            this.showLane(0, sim, p, dirX, dirZ, 16.0, 1.35, 0.5, false, false, activeItem ? activeItem.color : 0x22d3ee, opacity, elapsed);
          }
        } else {
          const cx = this.clampArena(p.x + dirX * 5.5);
          const cz = this.clampArena(p.z + dirZ * 5.5);
          this.showCircle(cx, cz, 6.5, 0x22d3ee, opacity * 0.9, elapsed, false);
        }
        break;
      }

      case 'laptop': {
        // NORMAL PROGRAMMER: straight code lane (normal/charge), 4m bug circle (S1), self/ally optimize aura (S2), 12.5m game world boundary (Ult)
        if (action === 'normal') {
          const range = p.progChaos <= 20 ? 22.5 : 19.5;
          this.showLane(0, sim, p, dirX, dirZ, range, 0.92, 0.36, false, false, colorHex, opacity, elapsed);
        } else if (action === 'charge') {
          const base = Math.atan2(dirZ, dirX);
          const spread = p.progChaos <= 20 ? 0.14 : 0.2;
          [-spread, 0, spread].forEach((off, idx) => {
            const a = base + off;
            this.showLane(idx, sim, p, Math.cos(a), Math.sin(a), 21.5, 0.92, 0.42, false, true, colorHex, opacity, elapsed);
          });
        } else if (action === 'skill1') {
          const tx = this.clampArena(p.x + dirX * 6.0);
          const tz = this.clampArena(p.z + dirZ * 6.0);
          this.showCircle(tx, tz, 4.0, 0xa3e635, opacity, elapsed, false);
        } else if (action === 'skill2') {
          this.showCircle(p.x, p.z, rel ? 8.0 : 2.3, 0x38bdf8, opacity * 0.9, elapsed, false);
        } else {
          const gx = this.clampArena(p.x + dirX * 3.5);
          const gz = this.clampArena(p.z + dirZ * 3.5);
          this.showCircle(gx, gz, 12.5, 0xa3e635, opacity * 0.85, elapsed, false);
        }
        break;
      }

      case 'glasses': {
        // EDITOR: melee fan (normal/charge), rectangular CUT box (S1), 12m 1024x path (S2), 14m UPLOAD target range (Ult)
        const noGlasses = p.editorGlassesLostTimer > 0;
        if (action === 'normal' || action === 'charge') {
          const range = noGlasses ? 2.3 : action === 'charge' ? 4.6 : 3.7;
          const arc = action === 'charge' ? 2.35 : 1.75;
          this.showArc(p.x, p.z, aimYaw, range, arc, colorHex, opacity);
        } else if (action === 'skill1') {
          const cx = this.clampArena(p.x + dirX * 4.2);
          const cz = this.clampArena(p.z + dirZ * 4.2);
          this.showRect(cx, cz, aimYaw, 3.4, 5.0, noGlasses ? WARNING_RED : 0xa855f7, opacity);
        } else if (action === 'skill2') {
          this.showLane(0, sim, p, dirX, dirZ, 12.0, 2.4, 0.75, false, false, noGlasses ? WARNING_RED : 0xc084fc, opacity, elapsed);
        } else {
          this.showCircle(p.x, p.z, 14.0, noGlasses ? WARNING_RED : 0xef4444, opacity * 0.85, elapsed, false);
        }
        break;
      }

      case 'catheadband': {
        // CATTIA: close-range fan (normal/charge), 12m straight line or phantom leap marker (S1 TAIL FEINT), 3.5m circle (S2 PURR TIME), summon zone + dash lane (Ult NINE LIVES)
        if (action === 'normal' || action === 'charge') {
          const bonus = p.cattiaInSecondCat ? 0.5 : 0;
          const bondBonus = action === 'normal' && p.cattiaComboStep % 3 === 2 && p.cattiaBondGauge >= 100 ? 0.8 : 0;
          const range = (action === 'charge' ? 4.3 : 3.4) + bonus + bondBonus;
          const arc = action === 'charge' ? 2.2 : bondBonus > 0 ? 2.25 : 1.75;
          this.showArc(p.x, p.z, aimYaw, range, arc, bondBonus > 0 ? 0xfef08a : colorHex, opacity);
          if (action === 'charge') {
            this.showLane(0, sim, p, dirX, dirZ, 9.5, 1.35, 0.55, false, false, 0x93c5fd, opacity * 0.85, elapsed);
          }
        } else if (action === 'skill1') {
          const feintProj = sim.getCattiaFeintProjectile(p);
          if (feintProj) {
            this.showCircle(feintProj.x, feintProj.z, 1.55, 0xfef3c7, opacity, elapsed, false);
            const dx = feintProj.x - p.x;
            const dz = feintProj.z - p.z;
            const d = Math.hypot(dx, dz);
            if (d > 0.35) {
              this.showLane(0, sim, p, dx / d, dz / d, d, 0.9, 0.25, true, true, 0x93c5fd, opacity * 0.82, elapsed);
            }
          } else {
            this.showLane(0, sim, p, dirX, dirZ, 12.0, 1.4, 0.65, false, false, 0x93c5fd, opacity, elapsed);
          }
        } else if (action === 'skill2') {
          this.showCircle(p.x, p.z, 3.5, 0xfef3c7, opacity, elapsed, false);
        } else {
          const sx = this.clampArena(p.x + dirX * 2.4);
          const sz = this.clampArena(p.z + dirZ * 2.4);
          this.showCircle(sx, sz, 7.5, 0x93c5fd, opacity * 0.72, elapsed, false);
          this.showLane(0, sim, p, dirX, dirZ, 8.5, 1.8, 0.9, false, false, 0xfef3c7, opacity * 0.9, elapsed);
        }
        break;
      }

      case 'flipbook': {
        // ANIMATION: comic melee fan (normal/charge, +20% range in Overdrive), 7m blink lane (S1), afterimage spot (S2), Overdrive self aura (Ult)
        const odMult = p.animOverdriveTimer > 0 ? 1.2 : 1.0;
        if (action === 'normal' || action === 'charge') {
          const range = (action === 'charge' ? 4.4 : 3.6) * odMult;
          const arc = action === 'charge' ? 2.25 : 1.75;
          this.showArc(p.x, p.z, aimYaw, range, arc, colorHex, opacity);
        } else if (action === 'skill1') {
          this.showLane(0, sim, p, dirX, dirZ, 7.0, 1.5, 0.65, false, false, 0xfacc15, opacity, elapsed);
        } else if (action === 'skill2') {
          this.showCircle(p.x, p.z, 2.2, 0xfacc15, opacity, elapsed, false);
          this.showArc(p.x, p.z, aimYaw, 3.6 * odMult, 1.7, 0xfef08a, opacity * 0.7);
        } else {
          this.showCircle(p.x, p.z, 4.5, 0xfacc15, opacity * 0.9, elapsed, false);
        }
        break;
      }

      case 'headphones': {
        // MUSICIAN: straight note lane (normal), 3-note chord fan (charge), 7.2m bass cone (S1), BPM aura (S2), 6.2m CLIMAX aura (Ult)
        if(action==='normal')this.showLane(0,sim,p,dirX,dirZ,13,1.05,.44,false,false,colorHex,opacity,elapsed);
        else if(action==='charge')this.showLane(0,sim,p,dirX,dirZ,18,2.6,1.3,true,false,0x22d3ee,opacity,elapsed);
        else if(action==='skill1'){if(p.fourHold1>=.4)this.showCircle(p.x,p.z,5,0x22d3ee,opacity,elapsed,false);else this.showArc(p.x,p.z,aimYaw,10,1.75,0x22d3ee,opacity);}
        else if(action==='skill2'){if(p.musicGenre===0)this.showArc(p.x,p.z,aimYaw,10,1.9,0xef4444,opacity);else if(p.musicGenre===1){const d=p.autoAimTargetDist??7;this.showCircle(this.clampArena(p.x+dirX*d),this.clampArena(p.z+dirZ*d),2.8,0xa855f7,opacity,elapsed,false);}else if(p.musicGenre===2)this.showLane(0,sim,p,dirX,dirZ,19,2.5,.5,false,false,0xfacc15,opacity,elapsed);else this.showCircle(p.x,p.z,4.5,0x14b8a6,opacity,elapsed,false);}
        else this.showCircle(p.x,p.z,12,0x22d3ee,opacity*.9,elapsed,false);
        break;
      }

      case 'blocks': {
        // CONSTRUCTION: hammer fan (normal/charge, charge-only giant fist in TITAN), 3-block placement footprint (S1, or 6.2m slam in TITAN), build preview circle (S2), TITAN ring (Ult)
        const inTitan = p.constTitanTimer > 0;
        if (action === 'normal' || action === 'charge') {
          if (inTitan) {
            const cPct = p.isCharging ? Math.min(1, p.chargeTimer / Math.max(0.1, WEAPONS.blocks.combat.chargeTime)) : 0;
            const range = p.isCharging ? 3.2 + cPct * 2.6 : 5.8;
            const arc = 2.35;
            const titanCol = p.isCharging ? (cPct >= 1 ? 0xffffff : 0xfacc15) : colorHex;
            const titanOp = p.isCharging ? Math.min(1, opacity * (0.75 + cPct * 0.45)) : opacity * 0.55;
            this.showArc(p.x, p.z, aimYaw, range, arc, titanCol, titanOp);
          } else {
            const range = action === 'charge' ? 4.8 : 4.2;
            const arc = action === 'charge' ? 2.3 : 1.9;
            this.showArc(p.x, p.z, aimYaw, range, arc, colorHex, opacity);
          }
        } else if (action === 'skill1') {
          if (inTitan) {
            this.showCircle(p.x, p.z, 6.2, 0xf97316, opacity, elapsed, false);
          } else {
            const bx = this.clampArena(p.x + dirX * 4.2);
            const bz = this.clampArena(p.z + dirZ * 4.2);
            this.showRect(bx, bz, aimYaw, 4.4, 1.4, 0xfacc15, opacity);
          }
        } else if (action === 'skill2') {
          if (inTitan) {
            this.showArc(p.x, p.z, aimYaw, 3.2, 2.0, 0xfacc15, opacity);
          } else {
            const bx = this.clampArena(p.x + dirX * 4.0);
            const bz = this.clampArena(p.z + dirZ * 4.0);
            this.showCircle(bx, bz, 3.6, 0xf97316, opacity * 0.85, elapsed, false);
          }
        } else {
          this.showCircle(p.x, p.z, 3.4, 0xf97316, opacity * 0.9, elapsed, false);
        }
        break;
      }

      case 'bowling': {
        // BOWLER: straight lane (or melee arc at point-blank), curved 5-segment trajectory (S1), 10-pin triangle area (S2), bowling lane (Ult)
        const inLane = p.bowlerInMyLane;
        if (action === 'normal' || action === 'charge') {
          const pointBlank = sim.fighters.some(
            (ft) => ft.alive && ft.id !== p.id && ft.team !== p.team && Math.hypot(ft.x - p.x, ft.z - p.z) <= 2.65
          );
          if (pointBlank && action === 'normal' && p.bowlerNextBonus !== 'turkey') {
            this.showArc(p.x, p.z, aimYaw, 3.2, 1.85, colorHex, opacity);
          } else {
            const range = (inLane ? 22.0 : 18.0);
            const width = p.bowlerNextBonus === 'turkey' ? 2.1 : 1.25;
            this.showLane(0, sim, p, dirX, dirZ, range, width, 0.62, false, false, colorHex, opacity, elapsed);
            if (inLane) {
              this.showCircle(p.x, p.z, 6.0, 0xf97316, opacity * 0.45, elapsed, false);
            }
          }
        } else if (action === 'skill1') {
          // CURVE SHOT: render actual curved trajectory matching curveAccel = spin * 1.35 using pooled lane segments!
          const spin = Math.abs(p.bowlerCurveSpin) < 0.08 ? 0.5 : p.bowlerCurveSpin;
          const speed = 15.0 * (inLane ? 1.3 : 1.0);
          const curveAccel = spin * 1.35;
          let ang = Math.atan2(dirZ, dirX) - spin * 0.42;
          let cx = p.x + Math.cos(ang) * (p.radius + 0.3);
          let cz = p.z + Math.sin(ang) * (p.radius + 0.3);
          const segDt = 0.28;
          for (let s = 0; s < MAX_LANES; s++) {
            const dx = Math.cos(ang);
            const dz = Math.sin(ang);
            const segLen = speed * segDt;
            const slot = this.lanes[s];
            if (slot) {
              slot.mesh.visible = true;
              slot.mesh.position.set(cx, 0, cz);
              slot.mesh.rotation.y = Math.atan2(dx, dz);
              slot.mesh.scale.set(1.18, 1, segLen);
              slot.mat.color.setHex(0xf97316);
              slot.mat.opacity = opacity * (1 - s * 0.1);
              const tex = slot.mat.map as THREE.CanvasTexture;
              tex.repeat.set(1, Math.max(1, segLen / 2.2));
              tex.offset.set(0, this.scrollOffset * 2.0);
              if (s === MAX_LANES - 1) {
                slot.cap.visible = true;
                slot.cap.position.set(cx + dx * segLen, 0.015, cz + dz * segLen);
                slot.cap.rotation.y = elapsed * 3.2;
                slot.cap.scale.set(1.5, 1, 1.5);
                slot.capMat.color.setHex(0xfacc15);
                slot.capMat.opacity = opacity;
              }
            }
            cx += dx * segLen;
            cz += dz * segLen;
            ang += curveAccel * segDt;
          }
        } else if (action === 'skill2') {
          // PIN SETTING: 10-pin triangle footprint at target location
          const px = this.clampArena(p.x + dirX * 6.4);
          const pz = this.clampArena(p.z + dirZ * 6.4);
          this.showCircle(px, pz, 2.25, 0xf97316, opacity, elapsed, false);
          this.showRect(px, pz, aimYaw, 3.0, 3.0, 0xef4444, opacity * 0.65);
        } else {
          // PERFECT GAME 300: giant bowling alley lanes
          this.showLane(0, sim, p, dirX, dirZ, 22.0, 5.2, 1.25, true, true, 0xfacc15, opacity, elapsed);
        }
        break;
      }

      case 'pocketwatch': {
        // CHRONOS: Hour (short thick arc), Minute (wide arc), Second (long straight thrust), S1 3.5m Time Stop, S2 3s Rewind marker, Ult 6m Clock Break
        if (action === 'normal' || action === 'charge') {
          const step = p.chronosHandStep;
          if (step === 0) {
            this.showArc(p.x, p.z, aimYaw, action === 'charge' ? 4.0 : 3.3, action === 'charge' ? 1.9 : 1.5, 0xeab308, opacity);
          } else if (step === 1) {
            this.showArc(p.x, p.z, aimYaw, action === 'charge' ? 4.8 : 4.2, action === 'charge' ? 2.6 : 2.35, 0xfacc15, opacity);
          } else {
            this.showLane(0, sim, p, dirX, dirZ, action === 'charge' ? 5.6 : 5.2, 0.95, 0.35, true, true, 0x22c55e, opacity, elapsed);
          }
        } else if (action === 'skill1') {
          const tx = this.clampArena(p.x + dirX * 5.2);
          const tz = this.clampArena(p.z + dirZ * 5.2);
          this.showCircle(tx, tz, 3.5, 0xeab308, opacity, elapsed, false);
        } else if (action === 'skill2') {
          const sample = sim.getChronosRewindSample(p,p.fourHold2>=.4&&p.chronosClockHours>=8?6:4);
          if (sample) {
            this.showCircle(sample.x, sample.z, 1.45, 0xfacc15, opacity, elapsed, false);
            const dx = sample.x - p.x;
            const dz = sample.z - p.z;
            const d = Math.hypot(dx, dz);
            if (d > 0.4) {
              this.showLane(0, sim, p, dx / d, dz / d, d, 0.75, 0.25, true, true, 0xeab308, opacity * 0.8, elapsed);
            }
          } else {
            this.showCircle(p.x, p.z, 1.45, 0xeab308, opacity * 0.7, elapsed, false);
          }
        } else {
          const cx = this.clampArena(p.x + dirX * 4.5);
          const cz = this.clampArena(p.z + dirZ * 4.5);
          this.showCircle(cx, cz, 6.0, 0xeab308, opacity * 0.9, elapsed, true);
        }
        break;
      }

      case 'fishbowl': {
        // AQUARIUM: Aqua Shot lane (normal), Aqua Burst AoE sphere (charge), Fish School / Creature (S1), 12x3 Water Stream (S2), 25x5 Ocean Giant Whale (Ult)
        if (action === 'normal') {
          this.showLane(0, sim, p, dirX, dirZ, 11.0, 0.95, 0.4, false, false, colorHex, opacity, elapsed);
        } else if (action === 'charge') {
          this.showLane(0, sim, p, dirX, dirZ, 10.5, 1.25, 0.58, false, false, 0x7dd3fc, opacity * 0.85, elapsed);
          const bx = this.clampArena(p.x + dirX * 8.5);
          const bz = this.clampArena(p.z + dirZ * 8.5);
          this.showCircle(bx, bz, 2.2, 0x38bdf8, opacity, elapsed, false);
        } else if (action === 'skill1') {
          if (p.imaginationReleased && (p.aquariumCreature === 'jellyfish' || p.aquariumCreature === 'octopus')) {
            const tx = this.clampArena(p.x + dirX * 6.5);
            const tz = this.clampArena(p.z + dirZ * 6.5);
            this.showCircle(tx, tz, p.aquariumCreature === 'octopus' ? 4.5 : 3.5, 0xfb923c, opacity, elapsed, false);
          } else {
            this.showLane(0, sim, p, dirX, dirZ, 16.0, 2.2, 0.65, false, false, 0xfb923c, opacity, elapsed);
          }
        } else if (action === 'skill2') {
          const d=p.fourHold2>=.4?10:15;const sx = this.clampArena(p.x + dirX * d/2);
          const sz = this.clampArena(p.z + dirZ * d/2);
          this.showRect(sx, sz, aimYaw, 5.0, d, 0x38bdf8, opacity);
        } else {
          this.showLane(0, sim, p, dirX, dirZ, 25.0, 5.0, 2.5, true, true, 0x38bdf8, opacity, elapsed);
        }
        break;
      }

      case 'toolbox': {
        // CRUSHER: Giant Wrench fan (normal), Armor-Piercing Drill line (charge), Disassemble circle (S1), Emergency Stop plug line (S2), Giant Dismantle Arm corridor (Ult)
        if (action === 'normal') {
          this.showArc(p.x, p.z, aimYaw, 4.3, 1.95, colorHex, opacity);
        } else if (action === 'charge') {
          this.showLane(0, sim, p, dirX, dirZ, 7.2, 1.75, 0.85, false, true, 0xef4444, opacity, elapsed);
        } else if (action === 'skill1') {
          const castDist = p.autoAimTargetDist !== null ? Math.max(2.0, Math.min(8.5, p.autoAimTargetDist)) : 5.6;
          const tx = this.clampArena(p.x + dirX * castDist);
          const tz = this.clampArena(p.z + dirZ * castDist);
          this.showCircle(tx, tz, 2.8, 0xfacc15, opacity, elapsed, true);
        } else if (action === 'skill2') {
          this.showLane(0, sim, p, dirX, dirZ, 15.0, 1.15, 0.52, false, false, 0xef4444, opacity, elapsed);
        } else {
          this.showLane(0, sim, p, dirX, dirZ, 13.5, 4.4, 2.2, true, true, 0xef4444, opacity, elapsed);
        }
        break;
      }

      case 'chemkit': {
        // CHEMIST: Reagent flask lane (normal), Heavy flask + 2.6m splash circle (charge), Mix aura (S1), Reaction AoE circle colored by formula (S2), Chain Reaction ring (Ult)
        if (action === 'normal') {
          this.showLane(0, sim, p, dirX, dirZ, 13.0, 0.95, 0.42, false, false, colorHex, opacity, elapsed);
        } else if (action === 'charge') {
          this.showLane(0, sim, p, dirX, dirZ, 12.0, 1.2, 0.56, false, false, 0x22d3ee, opacity * 0.85, elapsed);
          const bx = this.clampArena(p.x + dirX * 9.5);
          const bz = this.clampArena(p.z + dirZ * 9.5);
          this.showCircle(bx, bz, 2.6, 0xec4899, opacity, elapsed, false);
        } else if (action === 'skill1') {
          this.showCircle(p.x, p.z, 2.2, 0x84cc16, opacity, elapsed, false);
        } else if (action === 'skill2') {
          const castDist = p.autoAimTargetDist !== null ? Math.max(1.5, Math.min(9.5, p.autoAimTargetDist)) : 6.2;
          const tx = this.clampArena(p.x + dirX * castDist);
          const tz = this.clampArena(p.z + dirZ * castDist);
          const isTriple = p.chemFormula.length >= 3;
          const col = p.chemFormula.includes('red') && p.chemFormula.includes('blue')
            ? 0xec4899
            : p.chemFormula.includes('red')
              ? 0xef4444
              : p.chemFormula.includes('blue')
                ? 0x22d3ee
                : 0x84cc16;
          this.showCircle(tx, tz, isTriple ? 5.0 : 4.1, col, opacity, elapsed, true);
        } else {
          // CHAIN REACTION detonation preview: highlight highest-priority trace nearest an enemy (or cast zone ahead)
          const ownTraces = sim.zones.filter((z) => z.ownerId === p.id && z.kind === 'chem_trace');
          if (ownTraces.length > 0) {
            const enemies = sim.fighters.filter((ft) => ft.alive && ft.id !== p.id && ft.team !== p.team);
            const sorted = [...ownTraces].sort((a, b) => {
              const da = enemies.length > 0 ? Math.min(...enemies.map((e) => Math.hypot(e.x - a.x, e.z - a.z))) : 99;
              const db = enemies.length > 0 ? Math.min(...enemies.map((e) => Math.hypot(e.x - b.x, e.z - b.z))) : 99;
              return da - db;
            });
            const top = sorted[0];
            const lv = top.chemLevel ?? 1;
            this.showCircle(top.x, top.z, 4.0 + (lv - 1) * 0.65, 0xec4899, opacity, elapsed, true);
          } else {
            const bx = this.clampArena(p.x + dirX * 5.2);
            const bz = this.clampArena(p.z + dirZ * 5.2);
            this.showCircle(bx, bz, 4.4, 0xec4899, opacity * 0.9, elapsed, true);
          }
        }
        break;
      }

      case 'toymousetrap': {
        // MOUSETRAP: Mini mousetrap lane (normal), Heavy snap + 2.2m AoE (charge), Snare trap placement (S1), Decoy placement (S2), Chain Trap link ring (Ult)
        if (action === 'normal') {
          this.showLane(0, sim, p, dirX, dirZ, 12.2, 0.9, 0.4, false, false, 0xf59e0b, opacity, elapsed);
        } else if (action === 'charge') {
          this.showLane(0, sim, p, dirX, dirZ, 11.5, 1.15, 0.52, false, false, 0xf97316, opacity * 0.85, elapsed);
          const bx = this.clampArena(p.x + dirX * 9.0);
          const bz = this.clampArena(p.z + dirZ * 9.0);
          this.showCircle(bx, bz, 2.2, 0xa855f7, opacity, elapsed, false);
        } else if (action === 'skill1') {
          const castDist = p.autoAimTargetDist !== null ? Math.max(1.5, Math.min(10, p.autoAimTargetDist)) : 5.0;
          const tx = this.clampArena(p.x + dirX * castDist);
          const tz = this.clampArena(p.z + dirZ * castDist);
          this.showCircle(tx, tz, 1.7, 0xf59e0b, opacity, elapsed, true);
        } else if (action === 'skill2') {
          const tx = this.clampArena(p.x + dirX * 3.0);
          const tz = this.clampArena(p.z + dirZ * 3.0);
          this.showCircle(tx, tz, 3.6, 0xa855f7, opacity, elapsed, true);
        } else {
          this.showCircle(p.x, p.z, 13.5, 0xf97316, opacity * 0.85, elapsed, false);
        }
        break;
      }

      case 'redbutton': {
        // SWITCH: Switch bolt lane (normal), Overload piercing pulse (charge), Device placement circle (S1), Circuit link ring (S2), Giant Red Button placement (Ult)
        if (action === 'normal') {
          this.showLane(0, sim, p, dirX, dirZ, 12.5, 0.9, 0.4, false, false, 0xef4444, opacity, elapsed);
        } else if (action === 'charge') {
          this.showLane(0, sim, p, dirX, dirZ, 13.5, 1.25, 0.52, false, false, 0x22d3ee, opacity, elapsed);
        } else if (action === 'skill1') {
          const castDist = p.autoAimTargetDist !== null ? Math.max(1.5, Math.min(7.5, p.autoAimTargetDist)) : 5.2;
          const tx = this.clampArena(p.x + dirX * castDist);
          const tz = this.clampArena(p.z + dirZ * castDist);
          const devCol =
            p.switchSelectedDevice === 'bomb'
              ? 0xef4444
              : p.switchSelectedDevice === 'spring'
                ? 0xf59e0b
                : p.switchSelectedDevice === 'laser'
                  ? 0x22d3ee
                  : 0xa855f7;
          this.showCircle(tx, tz, p.switchSelectedDevice === 'bomb' ? 3.4 : 2.8, devCol, opacity, elapsed, true);
          if (p.switchSelectedDevice === 'laser') {
            this.showLane(0, sim, p, dirX, dirZ, 12.0, 1.0, 0.45, false, false, 0x22d3ee, opacity * 0.75, elapsed);
          }
        } else if (action === 'skill2') {
          this.showCircle(p.x, p.z, 12.0, 0x22d3ee, opacity * 0.8, elapsed, false);
        } else {
          const castDist = p.autoAimTargetDist !== null ? Math.max(1.5, Math.min(6.5, p.autoAimTargetDist)) : 4.5;
          const tx = this.clampArena(p.x + dirX * castDist);
          const tz = this.clampArena(p.z + dirZ * castDist);
          this.showCircle(tx, tz, 4.8, 0xef4444, opacity, elapsed, true);
        }
        break;
      }

      case 'slimejar': {
        // SLIME: Slime slap cone (normal), Slime Hammer AoE (charge), Sticky Catch 12m/15.5m grab lane (S1), Sticky Trap circle (S2), Predation giant dome (Ult)
        if (action === 'normal') {
          this.showArc(p.x, p.z, Math.atan2(dirX, dirZ), 4.8, 1.65, 0x34d399, opacity);
        } else if (action === 'charge') {
          const bx = this.clampArena(p.x + dirX * 2.8);
          const bz = this.clampArena(p.z + dirZ * 2.8);
          this.showCircle(bx, bz, 3.2, 0xf472b6, opacity, elapsed, true);
        } else if (action === 'skill1') {
          const grabRange = p.slimeInPool ? 15.5 : 12.0;
          this.showLane(0, sim, p, dirX, dirZ, grabRange, 1.2, 0.56, false, false, 0x34d399, opacity, elapsed);
        } else if (action === 'skill2') {
          const castDist = p.autoAimTargetDist !== null ? Math.max(1.5, Math.min(7.0, p.autoAimTargetDist)) : 4.8;
          const tx = this.clampArena(p.x + dirX * castDist);
          const tz = this.clampArena(p.z + dirZ * castDist);
          this.showCircle(tx, tz, 1.8, 0x67e8f9, opacity, elapsed, true);
        } else {
          const castDist = p.autoAimTargetDist !== null ? Math.max(1.5, Math.min(6.5, p.autoAimTargetDist)) : 4.5;
          const tx = this.clampArena(p.x + dirX * castDist);
          const tz = this.clampArena(p.z + dirZ * castDist);
          this.showCircle(tx, tz, 6.2, 0x34d399, opacity, elapsed, true);
        }
        break;
      }

      case 'blankcards': {
        if (action === 'normal') {
          this.showLane(0, sim, p, dirX, dirZ, 12.5, 0.9, 0.4, false, false, 0x6366f1, opacity, elapsed);
        } else if (action === 'charge') {
          this.showLane(0, sim, p, dirX, dirZ, 12.0, 1.2, 0.54, false, false, 0xf59e0b, opacity, elapsed);
        } else if (action === 'skill1') {
          this.showCircle(p.x, p.z, 2.3, 0x6366f1, opacity, elapsed, false);
        } else if (action === 'skill2') {
          const activeCard = p.cardDeck[p.cardActiveIdx] ?? null;
          const method = activeCard?.method ?? p.cardDraftMethod;
          if (method === 'aoe' || method === 'trap') {
            const castDist = p.autoAimTargetDist !== null ? Math.max(1.5, Math.min(8.5, p.autoAimTargetDist)) : 5.5;
            const tx = this.clampArena(p.x + dirX * castDist);
            const tz = this.clampArena(p.z + dirZ * castDist);
            this.showCircle(tx, tz, method === 'aoe' ? 3.6 : 2.1, 0x22d3ee, opacity, elapsed, true);
          } else {
            this.showLane(0, sim, p, dirX, dirZ, 13.5, 1.1, 0.48, false, false, 0x6366f1, opacity, elapsed);
          }
        } else {
          this.showLane(0, sim, p, dirX, dirZ, 13.5, 1.5, 0.6, false, false, 0xf59e0b, opacity, elapsed);
        }
        break;
      }

      case 'deckcase': {
        if (action === 'normal') {
          this.showLane(0, sim, p, dirX, dirZ, 12.5, 0.9, 0.4, false, false, 0xeab308, opacity, elapsed);
        } else if (action === 'charge') {
          this.showLane(0, sim, p, dirX, dirZ, 14.0, 1.4, 0.62, false, false, 0xdc2626, opacity, elapsed);
        } else if (action === 'skill1') {
          this.showCircle(p.x, p.z, 2.2, 0x38bdf8, opacity, elapsed, false);
        } else if (action === 'skill2') {
          const castDist = p.autoAimTargetDist !== null ? Math.max(1.5, Math.min(6.5, p.autoAimTargetDist)) : 4.2;
          const tx = this.clampArena(p.x + dirX * castDist);
          const tz = this.clampArena(p.z + dirZ * castDist);
          this.showCircle(tx, tz, 2.2, 0xeab308, opacity, elapsed, true);
        } else {
          const castDist = p.autoAimTargetDist !== null ? Math.max(1.5, Math.min(6.5, p.autoAimTargetDist)) : 4.5;
          const tx = this.clampArena(p.x + dirX * castDist);
          const tz = this.clampArena(p.z + dirZ * castDist);
          this.showCircle(tx, tz, 3.8, 0xdc2626, opacity, elapsed, true);
        }
        break;
      }

      case 'kineticsneaker': {
        if (action === 'normal') {
          this.showArc(p.x, p.z, Math.atan2(dirX, dirZ), 3.45, 1.55, 0x06b6d4, opacity);
        } else if (action === 'charge') {
          this.showLane(0, sim, p, dirX, dirZ, 5.2, 1.6, 0.7, false, false, 0xf97316, opacity, elapsed);
        } else if (action === 'skill1') {
          const boostLen = p.striderInOverdriveRoad ? 12.5 : 9.0;
          this.showLane(0, sim, p, dirX, dirZ, boostLen, 1.5, 0.65, false, false, 0x06b6d4, opacity, elapsed);
        } else if (action === 'skill2') {
          const col = p.striderWallKickReady ? 0xf97316 : 0x64748b;
          this.showLane(0, sim, p, dirX, dirZ, 10.0, 1.4, 0.6, false, false, col, opacity, elapsed);
        } else {
          this.showLane(0, sim, p, dirX, dirZ, 14.0, 2.2, 0.9, false, false, 0x06b6d4, opacity, elapsed);
        }
        break;
      }

      case 'drinkbottle': {
        const dCol = p.drinkerActiveColorHex || 0x38bdf8;
        if (action === 'normal') {
          this.showLane(0, sim, p, dirX, dirZ, 12.0, 0.95, 0.42, false, false, dCol, opacity, elapsed);
        } else if (action === 'charge') {
          const chRatio = Math.max(0, Math.min(1, p.chargeTimer / 1.5));
          const chRange = 12.0 + 5.0 * chRatio;
          const chWidth = 1.2 + 0.9 * chRatio;
          this.showLane(0, sim, p, dirX, dirZ, chRange, chWidth, 0.72, false, false, dCol, opacity, elapsed);
        } else if (action === 'skill1' || action === 'skill2') {
          this.showCircle(p.x, p.z, 2.0, dCol, opacity, elapsed, false);
        } else {
          this.showLane(0, sim, p, dirX, dirZ, 15.0, 2.2, 0.95, false, false, 0x38bdf8, opacity, elapsed);
        }
        break;
      }

      case 'chalk': {
        if (action === 'normal') {
          this.showLane(0, sim, p, dirX, dirZ, 9.0, 1.1, 0.52, false, false, 0xffffff, opacity, elapsed);
        } else if (action === 'charge') {
          const chR = Math.max(0.25, Math.min(1, p.chargeTimer / 1.2));
          const yaw = Math.atan2(dirX, dirZ);
          this.showArc(p.x, p.z, yaw, 3.2 + 0.9 * chR, 2.35, 0xfef08a, opacity);
        } else if(action==='skill1'){this.showLane(0,sim,p,dirX,dirZ,10,6.4,.65,false,false,0xffffff,opacity,elapsed);
        } else if(action==='ult'){this.showCircle(p.x,p.z,15,0xffffff,opacity,elapsed,false);
        } else {const d=p.autoAimTargetDist??4.8;const entry=p.chalkNotebook[p.chalkActiveSlot];this.showCircle(p.x+dirX*d,p.z+dirZ*d,entry?.radius??2.4,0xffffff,opacity,elapsed,false);
        }
        break;
      }

      case 'flipphone': {
        const col = p.renInConnectedWorld ? 0x84cc16 : 0xe11d48;
        if (action === 'normal') {
          this.showLane(0, sim, p, dirX, dirZ, 12.0, 0.9, 0.42, false, false, col, opacity, elapsed);
        } else if (action === 'charge') {
          this.showCircle(p.x, p.z, 4.0, 0x84cc16, opacity, elapsed, false);
        } else if (action === 'skill1') {
          this.showLane(0, sim, p, dirX, dirZ, 15.0, 1.4, 0.72, false, false, 0x84cc16, opacity, elapsed);
        } else {
          this.showCircle(p.x, p.z, p.renInConnectedWorld ? 10.0 : 8.0, 0xe11d48, opacity * 0.6, elapsed, false);
        }
        break;
      }

      case 'usbdrive': {
        if(action==='normal'||action==='charge')this.showLane(0,sim,p,dirX,dirZ,action==='charge'?16:14,action==='charge'?1.3:.72,action==='charge'?.65:.36,false,false,colorHex,opacity,elapsed);
        else if(action==='skill2')this.showLane(0,sim,p,dirX,dirZ,12,1.4,.5,false,false,colorHex,opacity,elapsed);else this.showCircle(p.x,p.z,hasSoul(p,'patchcd')?10:8,colorHex,opacity,elapsed,false);break;
      }
      case 'starchart': {
        if(action==='skill1'){
          const orb=sim.projectiles.find(q=>q.id===p.asterOrbId&&q.ownerId===p.id&&q.kind==='aster_orb'&&q.life>0);
          if(orb){this.showCircle(orb.x,orb.z,1.2,colorHex,opacity,elapsed,true);const a=Math.atan2(orb.vz,orb.vx);for(const side of [-1,1])this.showLane(side===-1?0:1,sim,{id:p.id,x:orb.x,z:orb.z,radius:0},Math.cos(a+side*Math.PI/2),Math.sin(a+side*Math.PI/2),12,1.9,.34,false,false,colorHex,opacity,elapsed,0);}
          else if((p.masteryMask&1)&&p.fourHold1>=.45){for(let i=0;i<3;i++){const a=Math.atan2(dirZ,dirX)+(i-1)*.27;this.showLane(i,sim,p,Math.cos(a),Math.sin(a),14,1.4,.27,false,false,colorHex,opacity,elapsed);} }
          else this.showLane(0,sim,p,dirX,dirZ,15.75+(hasSoul(p,'asterlife')?3.15:0)+(p.imaginationReleased?4.5:0),1.28,.64,false,false,colorHex,opacity,elapsed);
        }else if(action==='skill2'){
          if((p.masteryMask&4)&&p.fourHold2>=.45)this.showArc(p.x,p.z,aimYaw,5.5,2.35,colorHex,opacity);
          else this.showLane(0,sim,p,dirX,dirZ,9+(p.asterWish>=15?2.2:1.85),2*(1.85+(p.asterWish>=15?.35:0)+(hasSoul(p,'asterwidth')?.25:0)+(p.imaginationReleased?.25:0)),.1,false,false,colorHex,opacity,elapsed,0);
        }else if(action==='ult'){
          const d=p.autoAimTargetDist!==null?Math.max(2,Math.min(12,p.autoAimTargetDist)):8;this.showCircle(this.clampArena(p.x+dirX*d),this.clampArena(p.z+dirZ*d),5,colorHex,opacity,elapsed,false);
        }else this.showLane(0,sim,p,dirX,dirZ,action==='charge'?16:14,action==='charge'?1.1:.7,action==='charge'?.55:.34,false,false,colorHex,opacity,elapsed);
        break;
      }
      case 'capcase': {
        if(action==='skill2'){this.showCircle(p.x+dirX*3.2,p.z+dirZ*3.2,1.8,colorHex,opacity,elapsed,false);}
        else if(action==='ult'){this.showArc(p.x,p.z,aimYaw,18,hasSoul(p,'collectult')?1.36:1.02,colorHex,opacity);}
        else {const r=action==='charge'?.54+Math.min(2,p.collectorCaps)*.06:action==='skill1'?.42:.33;this.showLane(0,sim,p,dirX,dirZ,action==='normal'?14:action==='skill1'&&p.imaginationReleased?18:16,r*2,r,false,false,colorHex,opacity,elapsed);}
        break;
      }
      case 'broomstick': {
        if(action==='normal')this.showArc(p.x,p.z,aimYaw,4.2,2.2,colorHex,opacity);else if(action==='charge'||action==='skill2')this.showLane(0,sim,p,dirX,dirZ,action==='charge'?13:7,action==='charge'?1.6:1.6,.5,action==='skill2',false,colorHex,opacity,elapsed);else this.showCircle(p.x,p.z,action==='ult'?(hasSoul(p,'broomtornado')?7:6):(p.imaginationReleased?7:5)+(hasSoul(p,'broomclean')?1:0),colorHex,opacity,elapsed,false);break;
      }
      case 'glitchcart': {
        if(action==='skill1'){const end=sim.bugClipPreview(p,dirX,dirZ);this.showLane(0,sim,p,dirX,dirZ,Math.hypot(end.x-p.x,end.z-p.z),1.6,.36,true,true,colorHex,opacity,elapsed,0);this.showCircle(end.x,end.z,.8,colorHex,opacity,elapsed,false);}
        else if(action==='ult')this.showCircle(p.x,p.z,12,colorHex,opacity,elapsed,false);
        else if(action==='skill2')this.showCircle(p.x,p.z,1.4,colorHex,opacity,elapsed,false);
        else {const r=action==='charge'?.36*(1+Math.max(.2,Math.min(1,p.chargeTimer/1.4))*(p.imaginationReleased?2:1.5)):.36*(p.bugGauge>=50?1.2:1);this.showLane(0,sim,p,dirX,dirZ,action==='charge'?16:14,r*2,r,false,false,colorHex,opacity,elapsed);}
        break;
      }
      case 'powerbank': {
        if (action === 'normal') {
          const finisher = (p.voltCombo + 1) % 3 === 0;
          this.showArc(p.x, p.z, aimYaw, finisher ? 3.7 : 3.1, finisher ? Math.PI : 1.5, colorHex, opacity);
        } else if (action === 'charge') {
          this.showLane(0, sim, p, dirX, dirZ, 18 + p.radius + 0.7, 1.1, 0.55, false, false, colorHex, opacity, elapsed);
        } else if (action === 'skill1') {
          if (p.voltHold >= 0.28) {
            // Long press is a recharge, not a dash.
            this.showCircle(p.x, p.z, 1.5, colorHex, opacity, elapsed, false);
          } else {
            const path = sim.clipLightbearerPathPreview(p.x, p.z, [{x:p.x + dirX*6,z:p.z + dirZ*6}],6,p.id);
            const end = path.points[path.points.length - 1];
            if (path.totalLen > 0.04) this.showLane(0, sim, p, dirX, dirZ, path.totalLen, 2.8, 0.36, true, true, colorHex, opacity, elapsed, 0);
            this.showCircle(end.x, end.z, 1.4, colorHex, opacity, elapsed, false);
          }
        } else if (action === 'skill2') {
          const tx = this.currentPreview?.targetX;
          const tz = this.currentPreview?.targetZ;
          const distance = tx !== undefined && tz !== undefined ? Math.min(12, Math.hypot(tx-p.x,tz-p.z)) : 12;
          this.showLane(0, sim, p, dirX, dirZ, distance, 0.85, 0.36, false, false, colorHex, opacity, elapsed, 0);
        } else {
          this.showCircle(p.x, p.z, 5, colorHex, opacity, elapsed, false);
        }
        break;
      }

      case 'stellarlantern': {
        const col = 0xffd84d;
        if (action === 'normal') {
          if (sim.lightbearerCanSweep(p, dirX, dirZ)) this.showArc(p.x, p.z, aimYaw, 3, Math.PI * 2 / 3, col, opacity);
          else this.showLane(0, sim, p, dirX, dirZ, 13.0, 0.85, 0.38, false, false, col, opacity, elapsed);
        } else if (action === 'charge') {
          const r = 2.2 + 2.3 * Math.min(1, p.chargeTimer / 1.5);
          this.showCircle(p.x, p.z, r, col, opacity, elapsed, false);
        } else if (action === 'skill1') {
          if (p.lbLanternDeployed) {
            this.showCircle(p.lbLanternX, p.lbLanternZ, 2.2, 0xfef08a, opacity, elapsed, false);
          } else {
            const dist = 5.5;
            const tx = this.clampArena(p.x + dirX * dist);
            const tz = this.clampArena(p.z + dirZ * dist);
            const rad = p.lbInLastSun ? 7.5 : 5.0;
            this.showCircle(tx, tz, rad, col, opacity, elapsed, false);
          }
        } else if (action === 'skill2') {
          const enhanced = p.lbInLastSun || p.imaginationReleased;
          const maxRange = enhanced ? 22.0 : 15.0;
          const pathWidth = enhanced ? 1.7 * 1.5 : 1.7;
          const pts = this.currentPreview?.lbPathPoints;
          if (pts && pts.length >= 2) {
            this.lbPathGroup.visible = true;
            const pathCol = this.currentPreview?.lbLanternCombo ? 0xfff8c5 : enhanced ? 0xfff3a1 : 0xffd84d;
            let segIdx = 0;
            for (let i = 1; i < pts.length && segIdx < this.lbPathSegs.length; i++) {
              const a = pts[i - 1];
              const b = pts[i];
              const dx = b.x - a.x;
              const dz = b.z - a.z;
              const segLen = Math.hypot(dx, dz);
              if (segLen < 0.04) continue;
              const slot = this.lbPathSegs[segIdx++];
              slot.mesh.visible = true;
              slot.mesh.position.set((a.x + b.x) * 0.5, 0.02, (a.z + b.z) * 0.5);
              slot.mesh.rotation.set(0, Math.atan2(dx, dz), 0);
              slot.mesh.scale.set(pathWidth, 1, segLen + 0.14);
              slot.mat.color.setHex(pathCol);
              slot.mat.opacity = Math.min(0.88, opacity * 0.85);
            }
            const endPt = pts[pts.length - 1];
            this.showCircle(endPt.x, endPt.z, 2.5, pathCol, opacity * 0.95, elapsed, false);
          } else {
            this.showLane(0, sim, p, dirX, dirZ, maxRange, pathWidth, 0.36, false, false, 0xfef08a, opacity, elapsed);
            const clipped = sim.clipLightbearerPathPreview(
              p.x,
              p.z,
              [{ x: p.x + dirX * maxRange, z: p.z + dirZ * maxRange }],
              maxRange,
              p.id
            );
            const endPt = clipped.points[clipped.points.length - 1];
            if (endPt) {
              this.showCircle(endPt.x, endPt.z, 2.5, 0xfef08a, opacity * 0.85, elapsed, false);
            }
          }
        } else {
          this.showCircle(p.x, p.z, 8.0, col, opacity * 0.65, elapsed, false);
        }
        break;
      }
    }
  }

  private showLane(
    slotIndex: number,
    sim: BattleSimulation,
    p: Pick<FighterState,'id'|'x'|'z'|'radius'>,
    dirX: number,
    dirZ: number,
    maxRange: number,
    width: number,
    projRadius: number,
    ignoreStatic: boolean,
    ignoreWalls: boolean,
    colorHex: number,
    opacity: number,
    elapsed: number,
    originOffset?: number
  ): void {
    const slot = this.lanes[slotIndex];
    if (!slot) return;

    const startOffset = originOffset ?? (p.radius + 0.25);
    const ox = p.x + dirX * startOffset;
    const oz = p.z + dirZ * startOffset;
    const { dist, hitObstacle } = this.raycastLane(
      ox,
      oz,
      dirX,
      dirZ,
      Math.max(originOffset === undefined ? 1.2 : 0.04, maxRange - startOffset),
      projRadius,
      ignoreStatic,
      ignoreWalls,
      p.id,
      sim.walls,
      sim.getStaticObstacles()
    );

    const yaw = Math.atan2(dirX, dirZ);
    slot.mesh.visible = true;
    slot.mesh.position.set(ox, 0, oz);
    slot.mesh.rotation.y = yaw;
    slot.mesh.scale.set(width, 1, dist);
    slot.mat.color.setHex(colorHex);
    slot.mat.opacity = opacity;

    const tex = slot.mat.map as THREE.CanvasTexture;
    const repeatY = Math.max(1, dist / Math.max(2.2, width * 1.9));
    tex.repeat.set(1, repeatY);
    tex.offset.set(0, this.scrollOffset * 2.0);

    // Impact / end-cap reticle
    slot.cap.visible = true;
    slot.cap.position.set(ox + dirX * dist, 0.015, oz + dirZ * dist);
    slot.cap.rotation.y = elapsed * (hitObstacle ? 4.5 : 1.8);
    const capSize = Math.max(1.15, width * (hitObstacle ? 1.45 : 1.18));
    slot.cap.scale.set(capSize, 1, capSize);
    slot.capMat.color.setHex(colorHex);
    slot.capMat.opacity = Math.min(1, opacity * (hitObstacle ? 1.25 : 1.0));
  }

  private showArc(
    x: number,
    z: number,
    yaw: number,
    range: number,
    arcRad: number,
    colorHex: number,
    opacity: number
  ): void {
    if (Math.abs(arcRad - this.lastArcRad) > 0.01) {
      this.buildArcGeometry(arcRad);
    }
    this.arcGroup.visible = true;
    this.arcGroup.position.set(x, 0, z);
    this.arcGroup.rotation.y = yaw;
    this.arcMesh.scale.setScalar(range);
    this.arcMat.color.setHex(colorHex);
    this.arcMat.opacity = opacity;

    this.arcEdgeL.rotation.y = -arcRad * 0.5;
    this.arcEdgeL.scale.set(1, 1, range);
    this.arcEdgeR.rotation.y = arcRad * 0.5;
    this.arcEdgeR.scale.set(1, 1, range);
    this.arcEdgeMat.color.setHex(colorHex);
    this.arcEdgeMat.opacity = Math.min(1, opacity * 1.15);
  }

  private showCircle(
    x: number,
    z: number,
    radius: number,
    colorHex: number,
    opacity: number,
    elapsed: number,
    showCross: boolean
  ): void {
    this.circleGroup.visible = true;
    this.circleGroup.position.set(x, 0, z);
    this.circleMesh.scale.set(radius, 1, radius);
    this.circleMesh.rotation.y = elapsed * 0.6;
    this.circleMat.color.setHex(colorHex);
    this.circleMat.opacity = opacity;

    this.crossMesh.visible = showCross;
    if (showCross) {
      this.crossMesh.scale.set(radius, 1, radius);
      this.crossMat.color.setHex(colorHex);
      this.crossMat.opacity = opacity * 0.9;
    }
  }

  private showRect(
    x: number,
    z: number,
    yaw: number,
    width: number,
    depth: number,
    colorHex: number,
    opacity: number
  ): void {
    this.rectMesh.visible = true;
    this.rectMesh.position.set(x, 0, z);
    this.rectMesh.rotation.y = yaw;
    this.rectMesh.scale.set(width, 1, depth);
    this.rectMat.color.setHex(colorHex);
    this.rectMat.opacity = opacity;
  }

  private buildArcGeometry(arcRad: number): void {
    this.lastArcRad = arcRad;
    const half = arcRad * 0.5;
    const innerR = 0.22;
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];

    for (let i = 0; i <= ARC_SEGMENTS; i++) {
      const t = i / ARC_SEGMENTS;
      const a = -half + t * arcRad;
      const sx = Math.sin(a);
      const cz = Math.cos(a);

      // Inner vertex
      positions.push(sx * innerR, 0, cz * innerR);
      uvs.push(t, 0);
      // Outer vertex
      positions.push(sx, 0, cz);
      uvs.push(t, 1);

      if (i < ARC_SEGMENTS) {
        const base = i * 2;
        indices.push(base, base + 1, base + 3);
        indices.push(base, base + 3, base + 2);
      }
    }

    this.arcGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    this.arcGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    this.arcGeo.setIndex(indices);
    this.arcGeo.computeBoundingSphere();
  }

  private raycastLane(
    ox: number,
    oz: number,
    dx: number,
    dz: number,
    maxDist: number,
    projRadius: number,
    ignoreStatic: boolean,
    ignoreWalls: boolean,
    ownerId: string,
    walls: WallEntity[],
    obstacles = CITY_CROSSING_OBSTACLES
  ): { dist: number; hitObstacle: boolean } {
    let best = maxDist;
    let hitObstacle = false;

    // 1. Arena bounds
    const limit = ARENA_HALF_SIZE + 0.5;
    if (Math.abs(dx) > 1e-4) {
      const tx = ((dx > 0 ? limit : -limit) - ox) / dx;
      if (tx > 0 && tx < best) {
        best = tx;
        hitObstacle = true;
      }
    }
    if (Math.abs(dz) > 1e-4) {
      const tz = ((dz > 0 ? limit : -limit) - oz) / dz;
      if (tz > 0 && tz < best) {
        best = tz;
        hitObstacle = true;
      }
    }

    // 2. Static map obstacles (AABB slab test)
    if (!ignoreStatic) {
      const pad = projRadius * 0.6;
      for (const ob of obstacles) {
        const t = this.rayIntersectAABB(
          ox,
          oz,
          dx,
          dz,
          ob.x - ob.w * 0.5 - pad,
          ob.x + ob.w * 0.5 + pad,
          ob.z - ob.d * 0.5 - pad,
          ob.z + ob.d * 0.5 + pad
        );
        if (t !== null && t < best) {
          best = t;
          hitObstacle = true;
        }
      }
    }

    // 3. Enemy painted walls (OBB slab test)
    if (!ignoreWalls) {
      for (const w of walls) {
        if (w.ownerId === ownerId) continue;
        const cos = Math.cos(-w.angle);
        const sin = Math.sin(-w.angle);
        const rx = ox - w.x;
        const rz = oz - w.z;
        const lox = rx * cos - rz * sin;
        const loz = rx * sin + rz * cos;
        const ldx = dx * cos - dz * sin;
        const ldz = dx * sin + dz * cos;
        const t = this.rayIntersectAABB(
          lox,
          loz,
          ldx,
          ldz,
          -w.width * 0.5 - projRadius,
          w.width * 0.5 + projRadius,
          -w.depth * 0.5 - projRadius,
          w.depth * 0.5 + projRadius
        );
        if (t !== null && t < best) {
          best = t;
          hitObstacle = true;
        }
      }
    }

    return { dist: Math.max(0.6, best), hitObstacle };
  }

  private rayIntersectAABB(
    ox: number,
    oz: number,
    dx: number,
    dz: number,
    minX: number,
    maxX: number,
    minZ: number,
    maxZ: number
  ): number | null {
    let tmin = 0;
    let tmax = 1e9;

    if (Math.abs(dx) < 1e-6) {
      if (ox < minX || ox > maxX) return null;
    } else {
      const inv = 1 / dx;
      let t1 = (minX - ox) * inv;
      let t2 = (maxX - ox) * inv;
      if (t1 > t2) [t1, t2] = [t2, t1];
      tmin = Math.max(tmin, t1);
      tmax = Math.min(tmax, t2);
      if (tmin > tmax) return null;
    }

    if (Math.abs(dz) < 1e-6) {
      if (oz < minZ || oz > maxZ) return null;
    } else {
      const inv = 1 / dz;
      let t1 = (minZ - oz) * inv;
      let t2 = (maxZ - oz) * inv;
      if (t1 > t2) [t1, t2] = [t2, t1];
      tmin = Math.max(tmin, t1);
      tmax = Math.min(tmax, t2);
      if (tmin > tmax) return null;
    }

    return tmin >= 0 ? tmin : null;
  }

  private clampArena(v: number): number {
    return Math.max(-ARENA_HALF_SIZE + 1.5, Math.min(ARENA_HALF_SIZE - 1.5, v));
  }

  // ---- Procedural Canvas Textures (white-tinted so material.color controls weapon/warning color) ----

  private createLaneTexture(): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    ctx.clearRect(0, 0, c.width, c.height);

    // Translucent glowing corridor interior
    const fill = ctx.createLinearGradient(0, 0, c.width, 0);
    fill.addColorStop(0, 'rgba(255,255,255,0)');
    fill.addColorStop(0.1, 'rgba(255,255,255,0.22)');
    fill.addColorStop(0.5, 'rgba(255,255,255,0.34)');
    fill.addColorStop(0.9, 'rgba(255,255,255,0.22)');
    fill.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, c.width, c.height);

    // Crisp luminous side rails
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.fillRect(8, 0, 6, c.height);
    ctx.fillRect(c.width - 14, 0, 6, c.height);

    // Repeating forward chevrons (pointing toward +Z / bottom of texture UV)
    ctx.strokeStyle = 'rgba(255,255,255,0.88)';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let y = 32; y < c.height; y += 64) {
      ctx.beginPath();
      ctx.moveTo(26, y - 14);
      ctx.lineTo(c.width / 2, y + 14);
      ctx.lineTo(c.width - 26, y - 14);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  private createImpactTexture(): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    const cx = 64;
    const cy = 64;

    // Soft radial glow
    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 56);
    grad.addColorStop(0, 'rgba(255,255,255,0.85)');
    grad.addColorStop(0.45, 'rgba(255,255,255,0.32)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);

    // Outer target ring
    ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, 44, 0, Math.PI * 2);
    ctx.stroke();

    // 4 directional ticks
    ctx.lineWidth = 5;
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 26, cy + Math.sin(a) * 26);
      ctx.lineTo(cx + Math.cos(a) * 56, cy + Math.sin(a) * 56);
      ctx.stroke();
    }

    // Center dot
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fill();

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private createCircleTexture(): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    const cx = 128;
    const cy = 128;

    // Soft radial interior fill
    const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, 118);
    grad.addColorStop(0, 'rgba(255,255,255,0.12)');
    grad.addColorStop(0.75, 'rgba(255,255,255,0.28)');
    grad.addColorStop(0.95, 'rgba(255,255,255,0.65)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, 120, 0, Math.PI * 2);
    ctx.fill();

    // Solid outer ring
    ctx.strokeStyle = 'rgba(255,255,255,0.96)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(cx, cy, 114, 0, Math.PI * 2);
    ctx.stroke();

    // Dashed inner tactical ring
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 4;
    ctx.setLineDash([14, 10]);
    ctx.beginPath();
    ctx.arc(cx, cy, 94, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Center crosshair
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - 18, cy);
    ctx.lineTo(cx + 18, cy);
    ctx.moveTo(cx, cy - 18);
    ctx.lineTo(cx, cy + 18);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private createCrossTexture(): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = 'rgba(255,255,255,0.32)';
    ctx.fillRect(102, 12, 52, 232);
    ctx.fillRect(12, 102, 232, 52);
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 4;
    ctx.strokeRect(102, 12, 52, 232);
    ctx.strokeRect(12, 102, 232, 52);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private createRectTexture(): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d')!;

    ctx.fillStyle = 'rgba(255,255,255,0.26)';
    ctx.fillRect(10, 10, 236, 236);

    // Subtle diagonal stripe pattern
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 6;
    for (let i = -256; i < 512; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i, 10);
      ctx.lineTo(i + 236, 246);
      ctx.stroke();
    }

    // Crisp outer border
    ctx.strokeStyle = 'rgba(255,255,255,0.96)';
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, 236, 236);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private createArcTexture(): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d')!;

    // V=0 is inner edge (bottom), V=1 is outer arc rim (top)
    const grad = ctx.createLinearGradient(0, 128, 0, 0);
    grad.addColorStop(0, 'rgba(255,255,255,0.12)');
    grad.addColorStop(0.65, 'rgba(255,255,255,0.34)');
    grad.addColorStop(0.9, 'rgba(255,255,255,0.68)');
    grad.addColorStop(1, 'rgba(255,255,255,0.98)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);

    // Bright outer rim bar
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 128, 10);

    // Subtle sweep ribs
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(0, 38, 128, 4);
    ctx.fillRect(0, 76, 128, 3);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }
}
