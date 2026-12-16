import * as THREE from 'three';
import type { ArenaMapId, MapId, PlatformBox } from './types';

export interface BuiltMap {
  id: ArenaMapId;
  group: THREE.Group;
  platforms: PlatformBox[];
  spawns: THREE.Vector3[];
  voidY: number;
  skyColor: number;
  fogColor: number;
  fogDensity: number;
  hiddenGoalPos: THREE.Vector3;
  gravityCycle: boolean;
}

export class MapBuilder {
  private readonly texLoader = new THREE.TextureLoader();
  private readonly textures: Record<string, THREE.Texture> = {};
  private pylonTemplate: THREE.Object3D | null = null;

  constructor() {
    this.textures.facility = this.loadTiled('assets/textures/facility_floor.png', 1);
    this.textures.void = this.loadTiled('assets/textures/void_stone.png', 1);
    this.textures.city = this.loadTiled('assets/textures/city_asphalt.png', 1);
  }

  public setPylonTemplate(obj: THREE.Object3D): void {
    this.pylonTemplate = obj;
  }

  public getFacilityTexture(): THREE.Texture {
    return this.textures.facility;
  }

  public getPylonTemplate(): THREE.Object3D | null {
    return this.pylonTemplate;
  }

  private loadTiled(path: string, repeat: number): THREE.Texture {
    const tex = typeof document === 'undefined' ? new THREE.Texture() : this.texLoader.load(path);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat, repeat);
    return tex;
  }

  private makeTexturedMat(baseTex: THREE.Texture, repeatX: number, repeatZ: number, tint = 0xffffff, roughness = 0.72, metalness = 0.18): THREE.MeshStandardMaterial {
    const tex = baseTex.clone();
    tex.needsUpdate = true;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(Math.max(1, repeatX), Math.max(1, repeatZ));
    return new THREE.MeshStandardMaterial({
      map: tex,
      color: tint,
      roughness,
      metalness,
    });
  }

  private addPlatform(
    group: THREE.Group,
    platforms: PlatformBox[],
    id: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
    opts?: { erasable?: boolean; isHiddenGoal?: boolean; edgeTrimColor?: number }
  ): PlatformBox {
    const geo = new THREE.BoxGeometry(w, h, d);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    mesh.castShadow = true;

    if (opts?.edgeTrimColor !== undefined) {
      const trimMat = new THREE.MeshStandardMaterial({
        color: opts.edgeTrimColor,
        emissive: opts.edgeTrimColor,
        emissiveIntensity: 0.55,
        roughness: 0.35,
      });
      const trimGeo = new THREE.BoxGeometry(w + 0.14, 0.14, d + 0.14);
      const trim = new THREE.Mesh(trimGeo, trimMat);
      trim.position.y = h * 0.5 - 0.08;
      mesh.add(trim);
    }

    group.add(mesh);
    const box: PlatformBox = {
      id,
      x,
      y,
      z,
      w,
      h,
      d,
      erasable: opts?.erasable ?? true,
      erasedTimer: 0,
      corruptedTimer: 0,
      isHiddenGoal: opts?.isHiddenGoal ?? false,
      mesh,
    };
    platforms.push(box);
    return box;
  }

  private addPylon(group: THREE.Group, x: number, y: number, z: number, scale = 1.0): void {
    if (this.pylonTemplate) {
      const clone = this.pylonTemplate.clone(true);
      clone.position.set(x, y, z);
      clone.scale.setScalar(scale);
      clone.traverse((c) => {
        if ((c as THREE.Mesh).isMesh) {
          c.castShadow = true;
          c.receiveShadow = true;
        }
      });
      group.add(clone);
    } else {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(0.8 * scale, 2.8 * scale, 0.8 * scale),
        new THREE.MeshStandardMaterial({ color: 0x262b33, roughness: 0.4, metalness: 0.6 })
      );
      m.position.set(x, y + 1.4 * scale, z);
      m.castShadow = true;
      group.add(m);
    }
  }

  private addHiddenSpaceBeacon(group: THREE.Group, platforms: PlatformBox[], pos: THREE.Vector3): void {
    const mat = new THREE.MeshStandardMaterial({
      color: 0x160a14,
      emissive: 0xff0055,
      emissiveIntensity: 0.9,
      roughness: 0.25,
    });
    this.addPlatform(group, platforms, 'hidden_error_node', pos.x, pos.y - 0.5, pos.z, 5.5, 1.0, 5.5, mat, {
      erasable: false,
      isHiddenGoal: true,
      edgeTrimColor: 0xff0055,
    });
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.1, 0.12, 10, 28),
      new THREE.MeshBasicMaterial({ color: 0xff0055 })
    );
    ring.position.set(pos.x, pos.y + 1.8, pos.z);
    ring.name = 'hiddenBeaconRing';
    group.add(ring);
  }

  public build(mapId: MapId): BuiltMap {
    const group = new THREE.Group();
    const platforms: PlatformBox[] = [];
    const spawns: THREE.Vector3[] = [];

    if (mapId === 'CONTAINMENT_FACILITY') {
      // Main Central Testing Chamber (non-erasable core)
      const mainMat = this.makeTexturedMat(this.textures.facility, 6, 6, 0xd8dee6, 0.65, 0.28);
      this.addPlatform(group, platforms, 'fac_core', 0, -1, 0, 28, 2, 28, mainMat, {
        erasable: false,
        edgeTrimColor: 0xe6242f,
      });

      // 4 Satellite Containment Wings (erasable / corruptible)
      const wingMat = this.makeTexturedMat(this.textures.facility, 3, 2, 0xc3ccd8, 0.62, 0.3);
      const wingCoords: Array<[number, number, number, number, number]> = [
        [0, -0.4, -22, 14, 12], // Observation Deck (North)
        [0, -1, 22, 14, 12],    // Lab Bay (South)
        [-22, -0.7, 0, 12, 14], // Containment Chamber W
        [22, -0.7, 0, 12, 14],  // Hazard Sector E
      ];
      wingCoords.forEach(([x, y, z, w, d], i) => {
        this.addPlatform(group, platforms, `fac_wing_${i}`, x, y, z, w, 1.8, d, wingMat, {
          erasable: true,
          edgeTrimColor: i === 3 ? 0xff4d4d : 0xd0d8e0,
        });
      });

      // Connecting Steel Bridges
      const bridgeMat = new THREE.MeshStandardMaterial({ color: 0x303742, roughness: 0.45, metalness: 0.65 });
      this.addPlatform(group, platforms, 'fac_br_n', 0, -0.7, -15, 5.5, 0.8, 4.5, bridgeMat, { erasable: true });
      this.addPlatform(group, platforms, 'fac_br_s', 0, -1, 15, 5.5, 0.8, 4.5, bridgeMat, { erasable: true });
      this.addPlatform(group, platforms, 'fac_br_w', -15, -0.85, 0, 4.5, 0.8, 5.5, bridgeMat, { erasable: true });
      this.addPlatform(group, platforms, 'fac_br_e', 15, -0.85, 0, 4.5, 0.8, 5.5, bridgeMat, { erasable: true });

      // Elevated Observation Catwalk
      const deckMat = new THREE.MeshStandardMaterial({ color: 0x252b34, roughness: 0.4, metalness: 0.7 });
      this.addPlatform(group, platforms, 'fac_upper_n', 0, 3.2, -24, 14, 0.9, 5, deckMat, {
        erasable: false,
        edgeTrimColor: 0xe6242f,
      });
      // Ramp steps up to observation deck
      this.addPlatform(group, platforms, 'fac_step_1', -6.5, 1.0, -19.5, 3.2, 0.6, 3.2, deckMat, { erasable: true });
      this.addPlatform(group, platforms, 'fac_step_2', -6.5, 2.1, -22, 3.2, 0.6, 3.2, deckMat, { erasable: true });

      // Containment Pylons & Visual Framing Pillars
      const pylonPts: Array<[number, number, number]> = [
        [-11, 0, -11], [11, 0, -11], [-11, 0, 11], [11, 0, 11],
        [-25, 0.2, -4], [25, 0.2, 4], [0, 3.65, -25.5],
      ];
      pylonPts.forEach(([x, y, z]) => this.addPylon(group, x, y, z, 1.15));

      // Background industrial wall monoliths (atmospheric, outside play area)
      const wallMat = new THREE.MeshStandardMaterial({ color: 0x141820, roughness: 0.8, metalness: 0.35 });
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(6, 38, 6), wallMat);
        pillar.position.set(Math.cos(ang) * 46, 4, Math.sin(ang) * 46);
        group.add(pillar);
      }

      const hiddenGoalPos = new THREE.Vector3(0, 11.5, -26);
      this.addHiddenSpaceBeacon(group, platforms, hiddenGoalPos);

      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2;
        const r = i % 2 === 0 ? 9.5 : 19.5;
        spawns.push(new THREE.Vector3(Math.cos(ang) * r, 2.2, Math.sin(ang) * r));
      }

      return {
        id: mapId,
        group,
        platforms,
        spawns,
        voidY: -14,
        skyColor: 0x12161d,
        fogColor: 0x12161d,
        fogDensity: 0.011,
        hiddenGoalPos,
        gravityCycle: false,
      };
    }

    if (mapId === 'VOID_ISLANDS') {
      const stoneMain = this.makeTexturedMat(this.textures.void, 4, 4, 0xd2d6de, 0.82, 0.12);
      const stoneSat = this.makeTexturedMat(this.textures.void, 2, 2, 0xc2c7d1, 0.84, 0.12);

      // Central main island
      this.addPlatform(group, platforms, 'void_center', 0, -1.5, 0, 20, 3.0, 20, stoneMain, {
        erasable: false,
        edgeTrimColor: 0xe6242f,
      });

      // 6 Floating Outer Islands at varied elevations
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + 0.3;
        const dist = 21.5;
        const ix = Math.cos(ang) * dist;
        const iz = Math.sin(ang) * dist;
        const iy = (i % 2 === 0 ? 0.5 : -0.6);
        this.addPlatform(group, platforms, `void_isl_${i}`, ix, iy - 1.2, iz, 11, 2.4, 11, stoneSat, {
          erasable: true,
          edgeTrimColor: i % 2 === 0 ? 0xffffff : 0xe6242f,
        });
        this.addPylon(group, ix, iy, iz, 1.0);

        // Energy stepping bridge halfway
        const bx = Math.cos(ang) * 13.5;
        const bz = Math.sin(ang) * 13.5;
        const brMat = new THREE.MeshStandardMaterial({
          color: 0x2a2f3a,
          emissive: 0xe6242f,
          emissiveIntensity: 0.3,
          roughness: 0.4,
        });
        this.addPlatform(group, platforms, `void_br_${i}`, bx, iy * 0.5 - 0.5, bz, 4.2, 0.7, 4.2, brMat, {
          erasable: true,
        });
      }

      // Distant floating monoliths in the void for depth
      const monoMat = new THREE.MeshStandardMaterial({ color: 0x191d26, roughness: 0.8 });
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2;
        const m = new THREE.Mesh(new THREE.BoxGeometry(4, 14 + (i % 3) * 6, 4), monoMat);
        m.position.set(Math.cos(ang) * 44, -6 + (i % 4) * 5, Math.sin(ang) * 44);
        m.rotation.set(0.1 * i, ang, 0.08 * i);
        group.add(m);
      }

      // Glowing Void Plane far below
      const voidGrid = new THREE.GridHelper(120, 30, 0xe6242f, 0x26141a);
      voidGrid.position.y = -13.5;
      group.add(voidGrid);

      const hiddenGoalPos = new THREE.Vector3(0, 12.0, 0);
      this.addHiddenSpaceBeacon(group, platforms, hiddenGoalPos);

      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2;
        const r = i < 8 ? 7.5 : 21.5;
        spawns.push(new THREE.Vector3(Math.cos(ang) * r, 2.5, Math.sin(ang) * r));
      }

      return {
        id: mapId,
        group,
        platforms,
        spawns,
        voidY: -14,
        skyColor: 0x0c0e14,
        fogColor: 0x10131c,
        fogDensity: 0.012,
        hiddenGoalPos,
        gravityCycle: false,
      };
    }

    // REVERSE_CITY
    const cityMain = this.makeTexturedMat(this.textures.city, 5, 5, 0xdbe2ec, 0.7, 0.22);
    const cityDeck = this.makeTexturedMat(this.textures.city, 3, 3, 0xbec7d4, 0.68, 0.25);

    // Central Urban Plaza
    this.addPlatform(group, platforms, 'city_plaza', 0, -1.2, 0, 26, 2.4, 26, cityMain, {
      erasable: false,
      edgeTrimColor: 0xffffff,
    });

    // 4 High-Rise Rooftops around Plaza
    const roofs: Array<[number, number, number, number, number]> = [
      [-19, 1.2, -14, 12, 12],
      [19, 1.2, -14, 12, 12],
      [-19, 0.4, 15, 12, 12],
      [19, 0.4, 15, 12, 12],
    ];
    roofs.forEach(([x, y, z, w, d], i) => {
      this.addPlatform(group, platforms, `city_roof_${i}`, x, y - 1, z, w, 2.0, d, cityDeck, {
        erasable: true,
        edgeTrimColor: 0xe6242f,
      });
      this.addPylon(group, x + (i % 2 === 0 ? -3.5 : 3.5), y, z, 1.1);
    });

    // Skyway Overpasses
    const skyMat = new THREE.MeshStandardMaterial({ color: 0x2c3340, roughness: 0.45, metalness: 0.55 });
    this.addPlatform(group, platforms, 'city_sky_n', 0, 1.6, -16, 24, 0.8, 5, skyMat, { erasable: true, edgeTrimColor: 0xe6242f });
    this.addPlatform(group, platforms, 'city_sky_s', 0, 0.8, 16, 24, 0.8, 5, skyMat, { erasable: true });
    this.addPlatform(group, platforms, 'city_step_w', -13, 0.4, -7, 4, 0.7, 4, skyMat, { erasable: true });
    this.addPlatform(group, platforms, 'city_step_e', 13, 0.4, -7, 4, 0.7, 4, skyMat, { erasable: true });

    // Inverted Skyline Skyscrapers hanging from above & rising from below
    const bldgMat = new THREE.MeshStandardMaterial({ color: 0x151a24, roughness: 0.75, metalness: 0.35 });
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      const dist = 42 + (i % 3) * 6;
      const h = 24 + (i % 4) * 8;
      const tower = new THREE.Mesh(new THREE.BoxGeometry(7, h, 7), bldgMat);
      tower.position.set(Math.cos(ang) * dist, i % 2 === 0 ? -4 : 26, Math.sin(ang) * dist);
      group.add(tower);
    }

    const hiddenGoalPos = new THREE.Vector3(0, 11.5, -16);
    this.addHiddenSpaceBeacon(group, platforms, hiddenGoalPos);

    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2;
      const r = i % 2 === 0 ? 8.5 : 18.0;
      spawns.push(new THREE.Vector3(Math.cos(ang) * r, 3.0, Math.sin(ang) * r));
    }

    return {
      id: mapId,
      group,
      platforms,
      spawns,
      voidY: -15,
      skyColor: 0x131924,
      fogColor: 0x161d2b,
      fogDensity: 0.01,
      hiddenGoalPos,
      gravityCycle: true,
    };
  }
}
