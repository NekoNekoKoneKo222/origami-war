import * as THREE from 'three';
import { ANOMALIES, ANOMALY_MAP, MAP_INFO } from './data/anomalies';
import { AWAKENING_MAP } from './data/awakenings';
import type { BuiltMap } from './maps';
import { buildBathtubMesh, buildDestinyDiceMesh } from './diceModels';
import type { MapId, PlatformBox, RiskLevel, SaveData } from './types';
import { buildRoaringKnifeMesh } from './voidWarden';

export interface LobbyStand {
  anomalyId: string;
  x: number;
  y: number;
  z: number;
  artifactMesh: THREE.Object3D;
  ringMesh: THREE.Mesh;
  trimMesh: THREE.Mesh;
  baseY: number;
  phase: number;
}

export interface LobbyPortal {
  id: 'FREE_BATTLE' | 'TRAINING';
  x: number;
  y: number;
  z: number;
  radius: number;
  ringMesh: THREE.Mesh;
  swirlMesh: THREE.Mesh;
}

export interface LobbyMapPad {
  mapId: MapId;
  x: number;
  y: number;
  z: number;
  padMesh: THREE.Mesh;
  ringMesh: THREE.Mesh;
}

export type LobbyTerminalId =
  | 'EQUIPMENT'
  | 'RESEARCH'
  | 'RESEARCH_LOG'
  | 'SUPPORT'
  | 'RENTAL'
  | 'MASTERY';

export interface LobbyTerminal {
  id: LobbyTerminalId;
  title: string;
  subtitle: string;
  x: number;
  y: number;
  z: number;
  accentHex: string;
  holoMesh: THREE.Mesh;
}

export interface LobbyFrameResult {
  triggeredPortal: 'FREE_BATTLE' | 'TRAINING' | null;
  steppedStandId: string | null;
  steppedMapId: MapId | null;
  nearestStand: LobbyStand | null;
  nearestStandDist: number;
  nearestTerminal: LobbyTerminal | null;
}

export interface LobbyLabelDescriptor {
  x: number;
  y: number;
  z: number;
  title: string;
  subtitle?: string;
  accent: string;
  emphasis: 'portal' | 'terminal' | 'map' | 'stand_near' | 'stand_far' | 'centerpiece';
  active?: boolean;
}

export const LOBBY_HALL_RADIUS = 26.2;
export const LOBBY_CENTER_POS = { x: 0, z: 1.5, radius: 3.15 };

export class LobbyWorld {
  public readonly stands: LobbyStand[] = [];
  public readonly portals: LobbyPortal[] = [];
  public readonly mapPads: LobbyMapPad[] = [];
  public readonly terminals: LobbyTerminal[] = [];
  public builtMap!: BuiltMap;

  private centerCrystal: THREE.Object3D | null = null;
  private centerOrbitRingA: THREE.Mesh | null = null;
  private centerOrbitRingB: THREE.Mesh | null = null;

  private elapsed = 0;
  private lastStandEquipId: string | null = null;
  private standCooldown = 0;
  private lastMapPadId: MapId | null = null;
  private portalGraceTimer = 0.6;

  public build(facilityTex: THREE.Texture, pylonTemplate: THREE.Object3D | null): BuiltMap {
    this.stands.length = 0;
    this.portals.length = 0;
    this.mapPads.length = 0;
    this.terminals.length = 0;
    this.centerCrystal = null;
    this.centerOrbitRingA = null;
    this.centerOrbitRingB = null;
    this.lastStandEquipId = null;
    this.lastMapPadId = null;
    this.standCooldown = 0;
    this.portalGraceTimer = 0.6;

    const group = new THREE.Group();
    const platforms: PlatformBox[] = [];

    // 1. Circular Industrial Containment Floor
    const floorTex = facilityTex.clone();
    floorTex.needsUpdate = true;
    floorTex.wrapS = THREE.RepeatWrapping;
    floorTex.wrapT = THREE.RepeatWrapping;
    floorTex.repeat.set(11, 11);

    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      color: 0xbec7d4,
      roughness: 0.56,
      metalness: 0.36,
    });
    const floorMesh = new THREE.Mesh(new THREE.CylinderGeometry(27.2, 27.6, 2.0, 48), floorMat);
    floorMesh.position.set(0, -1, 0);
    floorMesh.receiveShadow = true;
    group.add(floorMesh);

    // Collision floor box covering the circular deck (radius clamped in lobby step)
    platforms.push({
      id: 'lobby_floor',
      x: 0,
      y: -1,
      z: 0,
      w: 56,
      h: 2,
      d: 56,
      erasable: false,
      erasedTimer: 0,
      corruptedTimer: 0,
      mesh: floorMesh,
    });

    // 2. White Circular Floor Markings & Red/Purple Accent Strips
    const whiteMarkMat = new THREE.MeshBasicMaterial({
      color: 0xe6edf7,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.55,
    });
    const redGlowMat = new THREE.MeshBasicMaterial({ color: 0xe6242f, side: THREE.DoubleSide });
    const purpleGlowMat = new THREE.MeshBasicMaterial({ color: 0x9b4dff, side: THREE.DoubleSide });

    for (const [inner, outer, mat] of [
      [4.2, 4.42, purpleGlowMat],
      [6.8, 6.96, whiteMarkMat],
      [13.4, 13.62, whiteMarkMat],
      [19.2, 19.36, whiteMarkMat],
      [25.6, 25.95, redGlowMat],
    ] as Array<[number, number, THREE.Material]>) {
      const ring = new THREE.Mesh(new THREE.RingGeometry(inner, outer, 64), mat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(0, 0.022, 0);
      group.add(ring);
    }

    // Radial corridor strips: North (Red -> Battle Gateway), West (Red -> Equipment), East (Purple -> Research)
    const northStrip = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 14.5), redGlowMat);
    northStrip.rotation.x = -Math.PI / 2;
    northStrip.position.set(0, 0.025, -11.5);
    group.add(northStrip);

    const southStrip = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 9.5), whiteMarkMat);
    southStrip.rotation.x = -Math.PI / 2;
    southStrip.position.set(0, 0.025, 11.2);
    group.add(southStrip);

    const westStrip = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 0.34), redGlowMat);
    westStrip.rotation.x = -Math.PI / 2;
    westStrip.position.set(-7.6, 0.025, 2.5);
    group.add(westStrip);

    const eastStrip = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 0.34), purpleGlowMat);
    eastStrip.rotation.x = -Math.PI / 2;
    eastStrip.position.set(7.6, 0.025, 2.5);
    group.add(eastStrip);

    // Spawn ring pad at (0, 0, 13.5)
    const spawnPad = new THREE.Mesh(
      new THREE.RingGeometry(1.65, 1.95, 32),
      new THREE.MeshBasicMaterial({ color: 0xe6242f, side: THREE.DoubleSide })
    );
    spawnPad.rotation.x = -Math.PI / 2;
    spawnPad.position.set(0, 0.028, 13.5);
    group.add(spawnPad);

    // 3. Circular Industrial Containment Hall Wall, Ribs & Overhead Ring Gantry
    const wallMat = new THREE.MeshStandardMaterial({
      color: 0x1a202a,
      roughness: 0.55,
      metalness: 0.62,
      side: THREE.BackSide,
    });
    const outerWall = new THREE.Mesh(new THREE.CylinderGeometry(27.2, 27.2, 13.5, 48, 1, true), wallMat);
    outerWall.position.set(0, 6.75, 0);
    group.add(outerWall);

    // Upper glowing accent bands around the circular hall wall (red & purple industrial trim)
    const upperRedBand = new THREE.Mesh(
      new THREE.TorusGeometry(26.95, 0.12, 8, 64),
      new THREE.MeshBasicMaterial({ color: 0xe6242f })
    );
    upperRedBand.rotation.x = Math.PI / 2;
    upperRedBand.position.y = 8.4;
    group.add(upperRedBand);

    const upperPurpleBand = new THREE.Mesh(
      new THREE.TorusGeometry(26.95, 0.1, 8, 64),
      new THREE.MeshBasicMaterial({ color: 0x9b4dff })
    );
    upperPurpleBand.rotation.x = Math.PI / 2;
    upperPurpleBand.position.y = 4.6;
    group.add(upperPurpleBand);

    // Structural vertical wall ribs & overhead ceiling ring
    const ribMat = new THREE.MeshStandardMaterial({
      color: 0x252c38,
      roughness: 0.42,
      metalness: 0.72,
    });
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      const rx = Math.sin(ang) * 26.4;
      const rz = Math.cos(ang) * 26.4;
      const col = new THREE.Mesh(new THREE.BoxGeometry(1.1, 13.5, 1.3), ribMat);
      col.position.set(rx, 6.75, rz);
      col.rotation.y = ang;
      group.add(col);

      // Overhead radial ceiling beam
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.75, 19.5), ribMat);
      beam.position.set(Math.sin(ang) * 16.5, 13.1, Math.cos(ang) * 16.5);
      beam.rotation.y = ang;
      group.add(beam);
    }

    const ceilingRing = new THREE.Mesh(
      new THREE.TorusGeometry(8.5, 0.45, 10, 48),
      ribMat
    );
    ceilingRing.rotation.x = Math.PI / 2;
    ceilingRing.position.set(0, 13.0, LOBBY_CENTER_POS.z);
    group.add(ceilingRing);

    const ceilingPurpleGlow = new THREE.Mesh(
      new THREE.TorusGeometry(8.1, 0.11, 8, 48),
      new THREE.MeshBasicMaterial({ color: 0xa855f7 })
    );
    ceilingPurpleGlow.rotation.x = Math.PI / 2;
    ceilingPurpleGlow.position.set(0, 12.6, LOBBY_CENTER_POS.z);
    group.add(ceilingPurpleGlow);

    // 4. Centerpiece: Central Glass Containment Cylinder with Floating Purple/Violet Crystal Anomaly
    this.buildCenterpiece(group, LOBBY_CENTER_POS.x, LOBBY_CENTER_POS.z);

    // 5. Left Station: EQUIPMENT SELECTION (Red Accents)
    this.addStationBooth(
      group,
      'EQUIPMENT',
      'EQUIPMENT SELECTION',
      '装備選択 / ANOMALY LOADOUT',
      -11.2,
      0,
      2.5,
      '#e6242f',
      0xe6242f,
      Math.PI * 0.44
    );

    // 6. Right Station: RESEARCH / AWAKENING (Purple Accents)
    this.addStationBooth(
      group,
      'RESEARCH',
      'RESEARCH / AWAKENING',
      '異常覚醒 / 図鑑 / 実績 / 設定',
      11.2,
      0,
      2.5,
      '#b366ff',
      0x9b4dff,
      -Math.PI * 0.44
    );

    // 6b. Gameplay Evolution Lobby Terminals (Research Log, Support, Rental, Mastery)
    this.addCompactTerminal(
      group,
      'RESEARCH_LOG',
      '異常研究ログ端末',
      'ANOMALY FUSION // 融合記録',
      -10.4,
      0,
      -5.4,
      '#c084fc',
      0xa855f7,
      Math.PI * 0.34
    );
    this.addCompactTerminal(
      group,
      'SUPPORT',
      '補助装備端末',
      'SUPPORT ANOMALY // 補助6種',
      10.4,
      0,
      -5.4,
      '#38bdf8',
      0x38bdf8,
      -Math.PI * 0.34
    );
    this.addCompactTerminal(
      group,
      'RENTAL',
      '異常物品レンタル端末',
      'DAILY RENTAL // 1日1種・5分間',
      -9.6,
      0,
      9.6,
      '#fbbf24',
      0xfbbf24,
      Math.PI * 0.65
    );
    this.addCompactTerminal(
      group,
      'MASTERY',
      'マスタリー解析端末',
      'MASTERY LV.100 // 報酬確認',
      9.6,
      0,
      9.6,
      '#34d399',
      0x34d399,
      -Math.PI * 0.65
    );

    // 6c. Overhead Bounty & Disaster Status Monitor above the North Gateway
    const monFrame = new THREE.Mesh(
      new THREE.BoxGeometry(8.2, 2.0, 0.32),
      new THREE.MeshStandardMaterial({ color: 0x161b24, roughness: 0.35, metalness: 0.72 })
    );
    monFrame.position.set(0, 9.2, -19.6);
    group.add(monFrame);
    const monScreen = new THREE.Mesh(
      new THREE.BoxGeometry(7.7, 1.5, 0.08),
      new THREE.MeshStandardMaterial({
        color: 0xe6242f,
        emissive: 0xe6242f,
        emissiveIntensity: 0.85,
        roughness: 0.2,
      })
    );
    monScreen.position.set(0, 9.2, -19.4);
    group.add(monScreen);

    // 7. Back Gateway: ANOMALY BATTLE (Free Battle) + TRAINING Portal
    this.addPortal(group, 'FREE_BATTLE', -4.2, 0, -19.2, 0xe6242f, 0.18, true);
    this.addPortal(group, 'TRAINING', 7.4, 0, -18.2, 0x3ec8ff, -0.32, false);

    // Framing containment pylons beside the gateways
    this.addPylon(group, pylonTemplate, -9.8, 0, -18.2, 1.2);
    this.addPylon(group, pylonTemplate, 2.0, 0, -19.4, 1.15);
    this.addPylon(group, pylonTemplate, 12.2, 0, -16.2, 1.1);

    // 8. 3 Map Selector Pads in front of the Battle Gateway
    const mapOrder: MapId[] = ['CONTAINMENT_FACILITY', 'VOID_ISLANDS', 'REVERSE_CITY'];
    mapOrder.forEach((mid, i) => {
      const mx = (i - 1) * 4.6;
      this.addMapPad(group, mid, mx, 0, -11.8);
    });

    // 9. Perimeter Containment Pods (All 26 Glass Display Cylinders around the circular wall!)
    // Split cleanly into West arc (-142..-22 deg) and East arc (+22..+142 deg) so both North gateways
    // and the South spawn camera sightline stay 100% unobstructed!
    const total = ANOMALIES.length;
    const halfCount = Math.ceil(total / 2);
    ANOMALIES.forEach((def, idx) => {
      const isWest = idx < halfCount;
      let deg: number;
      if (isWest) {
        const t = halfCount > 1 ? idx / (halfCount - 1) : 0.5;
        deg = -142 + (-22 - -142) * t;
      } else {
        const rightCount = total - halfCount;
        const rIdx = idx - halfCount;
        const t = rightCount > 1 ? rIdx / (rightCount - 1) : 0.5;
        deg = 22 + (142 - 22) * t;
      }
      const angRad = (deg * Math.PI) / 180;
      const podRadius = 21.8;
      const px = Math.sin(angRad) * podRadius;
      const pz = Math.cos(angRad) * podRadius;
      this.addPerimeterContainmentPod(group, def.id, def.risk, def.color, px, 0, pz, angRad + Math.PI, idx * 0.42);
    });

    this.builtMap = {
      id: 'LOBBY',
      group,
      platforms,
      spawns: [new THREE.Vector3(0, 1.5, 13.5)],
      voidY: -12,
      skyColor: 0x0d1018,
      fogColor: 0x0e121c,
      fogDensity: 0.006,
      hiddenGoalPos: new THREE.Vector3(0, -999, 0),
      gravityCycle: false,
    };

    return this.builtMap;
  }

  private buildCenterpiece(group: THREE.Group, cx: number, cz: number): void {
    const centerGroup = new THREE.Group();
    centerGroup.position.set(cx, 0, cz);

    const metalMat = new THREE.MeshStandardMaterial({
      color: 0x1e2430,
      roughness: 0.35,
      metalness: 0.78,
    });
    const purpleTrimMat = new THREE.MeshStandardMaterial({
      color: 0xa855f7,
      emissive: 0x9b4dff,
      emissiveIntensity: 1.5,
      roughness: 0.2,
    });

    // Heavy stepped circular base
    const base1 = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.55, 0.45, 32), metalMat);
    base1.position.y = 0.225;
    base1.receiveShadow = true;
    base1.castShadow = true;
    centerGroup.add(base1);

    const base2 = new THREE.Mesh(new THREE.CylinderGeometry(2.65, 2.85, 0.55, 32), metalMat);
    base2.position.y = 0.72;
    centerGroup.add(base2);

    const baseGlowRing = new THREE.Mesh(new THREE.TorusGeometry(2.75, 0.08, 8, 40), purpleTrimMat);
    baseGlowRing.rotation.x = Math.PI / 2;
    baseGlowRing.position.y = 1.02;
    centerGroup.add(baseGlowRing);

    // Top containment cap collar
    const topCap = new THREE.Mesh(new THREE.CylinderGeometry(2.9, 2.7, 0.75, 32), metalMat);
    topCap.position.y = 7.4;
    centerGroup.add(topCap);

    const topGlowRing = new THREE.Mesh(new THREE.TorusGeometry(2.75, 0.08, 8, 40), purpleTrimMat);
    topGlowRing.rotation.x = Math.PI / 2;
    topGlowRing.position.y = 7.0;
    centerGroup.add(topGlowRing);

    // 4 Vertical containment struts around the glass cylinder
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.24, 6.4, 0.24), metalMat);
      strut.position.set(Math.cos(a) * 2.65, 4.0, Math.sin(a) * 2.65);
      centerGroup.add(strut);
    }

    // Translucent Glass Containment Cylinder
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xd8b4fe,
      emissive: 0x3b1266,
      emissiveIntensity: 0.28,
      roughness: 0.08,
      metalness: 0.1,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const glassCyl = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.55, 6.0, 32, 1, true), glassMat);
    glassCyl.position.y = 4.0;
    centerGroup.add(glassCyl);

    // Floating Glowing Purple/Violet Crystal Anomaly inside the glass cylinder
    const crystalGroup = new THREE.Group();
    crystalGroup.position.y = 4.1;

    const crystalMat = new THREE.MeshStandardMaterial({
      color: 0xc084fc,
      emissive: 0x9333ea,
      emissiveIntensity: 1.9,
      roughness: 0.12,
      metalness: 0.3,
    });
    const mainCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(1.15, 0), crystalMat);
    mainCrystal.scale.set(0.82, 1.65, 0.82);
    crystalGroup.add(mainCrystal);

    // Secondary crystal shards
    const shardMat = new THREE.MeshStandardMaterial({
      color: 0xe9d5ff,
      emissive: 0xa855f7,
      emissiveIntensity: 1.5,
      roughness: 0.15,
    });
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2;
      const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), shardMat);
      shard.scale.set(0.65, 1.5, 0.65);
      shard.position.set(Math.cos(a) * 1.35, (k % 2 === 0 ? 0.5 : -0.5), Math.sin(a) * 1.35);
      shard.rotation.z = 0.35;
      crystalGroup.add(shard);
    }

    centerGroup.add(crystalGroup);
    this.centerCrystal = crystalGroup;

    // Orbiting energy rings inside the containment cylinder
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xd8b4fe, transparent: true, opacity: 0.78 });
    this.centerOrbitRingA = new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.045, 8, 36), ringMat);
    this.centerOrbitRingA.position.y = 4.1;
    this.centerOrbitRingA.rotation.x = 0.7;
    centerGroup.add(this.centerOrbitRingA);

    this.centerOrbitRingB = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.04, 8, 36), ringMat);
    this.centerOrbitRingB.position.y = 4.1;
    this.centerOrbitRingB.rotation.x = -0.8;
    this.centerOrbitRingB.rotation.y = 0.6;
    centerGroup.add(this.centerOrbitRingB);

    group.add(centerGroup);
  }

  private addStationBooth(
    group: THREE.Group,
    id: LobbyTerminalId,
    title: string,
    subtitle: string,
    x: number,
    y: number,
    z: number,
    accentHex: string,
    colorHex: number,
    rotY: number
  ): void {
    const booth = new THREE.Group();
    booth.position.set(x, y, z);
    booth.rotation.y = rotY;

    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x1b212c,
      roughness: 0.4,
      metalness: 0.72,
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 1.45,
      roughness: 0.22,
    });

    // Raised booth platform
    const deck = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.22, 3.0), frameMat);
    deck.position.y = 0.11;
    deck.receiveShadow = true;
    booth.add(deck);

    // Back canopy frame
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(4.8, 3.6, 0.35), frameMat);
    backWall.position.set(0, 1.9, -1.25);
    backWall.castShadow = true;
    booth.add(backWall);

    const canopyTop = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.32, 2.2), frameMat);
    canopyTop.position.set(0, 3.7, -0.35);
    booth.add(canopyTop);

    const canopyGlow = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.12, 0.18), accentMat);
    canopyGlow.position.set(0, 3.55, 0.7);
    booth.add(canopyGlow);

    // Terminal console desk
    const desk = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.15, 0.95), frameMat);
    desk.position.set(0, 0.72, -0.35);
    desk.castShadow = true;
    booth.add(desk);

    // Dual glowing terminal displays
    const screen = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.1, 0.12), accentMat);
    screen.position.set(0, 1.95, -0.95);
    booth.add(screen);

    // Floating holographic icon above desk
    const holoMesh = new THREE.Mesh(
      id === 'EQUIPMENT' ? new THREE.BoxGeometry(0.46, 0.46, 0.46) : new THREE.OctahedronGeometry(0.42, 0),
      new THREE.MeshBasicMaterial({ color: colorHex, wireframe: true })
    );
    holoMesh.position.set(0, 2.35, 0.1);
    booth.add(holoMesh);

    // Floor interaction ring in front of booth
    const floorRing = new THREE.Mesh(
      new THREE.RingGeometry(1.65, 1.9, 28),
      new THREE.MeshBasicMaterial({ color: colorHex, side: THREE.DoubleSide, transparent: true, opacity: 0.65 })
    );
    floorRing.rotation.x = -Math.PI / 2;
    floorRing.position.set(0, 0.04, 1.75);
    booth.add(floorRing);

    group.add(booth);

    // Interaction center slightly in front of the booth desk
    const interactX = x + Math.sin(rotY) * 1.6;
    const interactZ = z + Math.cos(rotY) * 1.6;

    this.terminals.push({
      id,
      title,
      subtitle,
      x: interactX,
      y,
      z: interactZ,
      accentHex,
      holoMesh,
    });
  }

  private addCompactTerminal(
    group: THREE.Group,
    id: LobbyTerminalId,
    title: string,
    subtitle: string,
    x: number,
    y: number,
    z: number,
    accentHex: string,
    colorHex: number,
    rotY: number
  ): void {
    const kiosk = new THREE.Group();
    kiosk.position.set(x, y, z);
    kiosk.rotation.y = rotY;

    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x1b212c,
      roughness: 0.4,
      metalness: 0.72,
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 1.35,
      roughness: 0.22,
    });

    const base = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.18, 1.8), frameMat);
    base.position.y = 0.09;
    kiosk.add(base);

    const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.25, 0.75), frameMat);
    pillar.position.set(0, 0.75, -0.2);
    pillar.castShadow = true;
    kiosk.add(pillar);

    const screen = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.75, 0.1), accentMat);
    screen.position.set(0, 1.65, -0.35);
    screen.rotation.x = -0.22;
    kiosk.add(screen);

    const holoMesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.32, 0),
      new THREE.MeshBasicMaterial({ color: colorHex, wireframe: true })
    );
    holoMesh.position.set(0, 2.35, 0.05);
    kiosk.add(holoMesh);

    const floorRing = new THREE.Mesh(
      new THREE.RingGeometry(1.25, 1.45, 24),
      new THREE.MeshBasicMaterial({ color: colorHex, side: THREE.DoubleSide, transparent: true, opacity: 0.58 })
    );
    floorRing.rotation.x = -Math.PI / 2;
    floorRing.position.set(0, 0.04, 1.05);
    kiosk.add(floorRing);

    group.add(kiosk);

    const interactX = x + Math.sin(rotY) * 1.1;
    const interactZ = z + Math.cos(rotY) * 1.1;
    this.terminals.push({
      id,
      title,
      subtitle,
      x: interactX,
      y,
      z: interactZ,
      accentHex,
      holoMesh,
    });
  }

  private addPylon(
    group: THREE.Group,
    template: THREE.Object3D | null,
    x: number,
    y: number,
    z: number,
    scale: number
  ): void {
    if (template) {
      const clone = template.clone(true);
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
        new THREE.BoxGeometry(0.9 * scale, 3.2 * scale, 0.9 * scale),
        new THREE.MeshStandardMaterial({ color: 0x262c36, roughness: 0.4, metalness: 0.65 })
      );
      m.position.set(x, y + 1.6 * scale, z);
      m.castShadow = true;
      group.add(m);
    }
  }

  private addPortal(
    group: THREE.Group,
    id: 'FREE_BATTLE' | 'TRAINING',
    x: number,
    y: number,
    z: number,
    colorHex: number,
    rotY: number,
    isGrand: boolean
  ): void {
    const portalGroup = new THREE.Group();
    portalGroup.position.set(x, y, z);
    portalGroup.rotation.y = rotY;

    const w = isGrand ? 5.6 : 4.2;
    const h = isGrand ? 6.2 : 5.2;

    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x1b202a,
      roughness: 0.36,
      metalness: 0.76,
    });
    const whiteTrimMat = new THREE.MeshStandardMaterial({
      color: 0xf0f4f8,
      emissive: 0xffffff,
      emissiveIntensity: 0.25,
      roughness: 0.3,
    });
    const glowMat = new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 1.65,
      roughness: 0.2,
    });

    const leftPost = new THREE.Mesh(new THREE.BoxGeometry(0.85, h, 1.25), frameMat);
    leftPost.position.set(-w * 0.5, h * 0.5, 0);
    leftPost.castShadow = true;
    portalGroup.add(leftPost);

    const rightPost = new THREE.Mesh(new THREE.BoxGeometry(0.85, h, 1.25), frameMat);
    rightPost.position.set(w * 0.5, h * 0.5, 0);
    rightPost.castShadow = true;
    portalGroup.add(rightPost);

    const topLintel = new THREE.Mesh(new THREE.BoxGeometry(w + 1.4, 0.95, 1.4), frameMat);
    topLintel.position.set(0, h + 0.1, 0);
    topLintel.castShadow = true;
    portalGroup.add(topLintel);

    const whiteHeader = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.22, 1.46), whiteTrimMat);
    whiteHeader.position.set(0, h + 0.45, 0);
    portalGroup.add(whiteHeader);

    const topAccent = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 0.18, 1.46), glowMat);
    topAccent.position.set(0, h - 0.35, 0);
    portalGroup.add(topAccent);

    const swirlMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w - 0.85, h - 0.55),
      new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.36,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    swirlMesh.position.set(0, h * 0.47, 0);
    portalGroup.add(swirlMesh);

    const ringMesh = new THREE.Mesh(
      new THREE.TorusGeometry(isGrand ? 1.85 : 1.4, 0.09, 10, 32),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    ringMesh.position.set(0, h * 0.48, 0.08);
    portalGroup.add(ringMesh);

    const padMesh = new THREE.Mesh(
      new THREE.CircleGeometry(isGrand ? 2.65 : 2.15, 28),
      new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.36,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    padMesh.rotation.x = -Math.PI / 2;
    padMesh.position.set(0, 0.03, 0.7);
    portalGroup.add(padMesh);

    group.add(portalGroup);

    this.portals.push({
      id,
      x,
      y,
      z,
      radius: isGrand ? 2.65 : 2.2,
      ringMesh,
      swirlMesh,
    });
  }

  private addMapPad(group: THREE.Group, mapId: MapId, x: number, y: number, z: number): void {
    const padMat = new THREE.MeshStandardMaterial({
      color: 0x202733,
      emissive: 0x18202c,
      emissiveIntensity: 0.5,
      roughness: 0.4,
      metalness: 0.55,
    });
    const padMesh = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.16, 2.2), padMat);
    padMesh.position.set(x, y + 0.08, z);
    padMesh.receiveShadow = true;
    group.add(padMesh);

    const ringMesh = new THREE.Mesh(
      new THREE.RingGeometry(1.05, 1.24, 24),
      new THREE.MeshBasicMaterial({
        color: 0x8a95a5,
        side: THREE.DoubleSide,
      })
    );
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.set(x, y + 0.18, z);
    group.add(ringMesh);

    this.mapPads.push({ mapId, x, y, z, padMesh, ringMesh });
  }

  private createIconicArtifact(anomalyId: string, risk: RiskLevel, colorHex: number): THREE.Object3D {
    const mat = new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 0.95,
      roughness: 0.22,
      metalness: 0.38,
    });

    // Iconic visual silhouettes matching the anomaly codex
    if (anomalyId === 'A-002') {
      // Reverse Mirror: octagonal reflective disc
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.08, 8), mat);
      m.rotation.x = Math.PI / 2;
      return m;
    }
    if (anomalyId === 'A-003') {
      // Broken Clock: brass torus + clock hand
      const g = new THREE.Group();
      g.add(new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.06, 8, 20), mat));
      const hand = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.36, 0.06), mat);
      hand.position.y = 0.12;
      g.add(hand);
      return g;
    }
    if (anomalyId === 'A-004') {
      // Weightless Balloon: floating sphere + string
      const g = new THREE.Group();
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 12), mat);
      bulb.scale.set(0.92, 1.15, 0.92);
      bulb.position.y = 0.16;
      g.add(bulb);
      const str = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.48, 6), mat);
      str.position.y = -0.32;
      g.add(str);
      return g;
    }
    if (anomalyId === 'A-005') {
      // Forbidden Button: red dome on dark housing
      const g = new THREE.Group();
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(0.56, 0.24, 0.56),
        new THREE.MeshStandardMaterial({ color: 0x262b34, roughness: 0.5 })
      );
      g.add(box);
      const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.2, 16), mat);
      btn.position.y = 0.18;
      g.add(btn);
      return g;
    }
    if (anomalyId === 'A-008') {
      // Nonexistent Cube: wireframe cube
      return new THREE.Mesh(
        new THREE.BoxGeometry(0.56, 0.56, 0.56),
        new THREE.MeshBasicMaterial({ color: colorHex, wireframe: true })
      );
    }
    if (anomalyId === 'A-X06') {
      // Roaring Knife: black obsidian blade with glowing white cracks
      const k = buildRoaringKnifeMesh(false);
      k.rotation.z = 0.25;
      return k;
    }
    if (anomalyId === 'A-021') {
      // Destiny Dice: black 6-sided cube with glowing white numbers and purple aura
      return buildDestinyDiceMesh(false, 1.15);
    }
    if (anomalyId === 'A-X07') {
      // 1D100 Bath: miniature anomalous bathtub
      const tub = buildBathtubMesh(40, false, false);
      tub.scale.setScalar(0.28);
      return tub;
    }

    let geo: THREE.BufferGeometry;
    if (risk === 'STABLE') geo = new THREE.BoxGeometry(0.5, 0.5, 0.5);
    else if (risk === 'IRREGULAR') geo = new THREE.OctahedronGeometry(0.4, 0);
    else if (risk === 'UNSTABLE') geo = new THREE.DodecahedronGeometry(0.38, 0);
    else if (risk === 'CRITICAL') geo = new THREE.TorusKnotGeometry(0.26, 0.08, 28, 6);
    else geo = new THREE.IcosahedronGeometry(0.42, 0);

    return new THREE.Mesh(geo, mat);
  }

  private addPerimeterContainmentPod(
    group: THREE.Group,
    anomalyId: string,
    risk: RiskLevel,
    colorHex: number,
    x: number,
    y: number,
    z: number,
    facingYaw: number,
    phase: number
  ): void {
    const podGroup = new THREE.Group();
    podGroup.position.set(x, y, z);
    podGroup.rotation.y = facingYaw;

    const pedMat = new THREE.MeshStandardMaterial({
      color: 0x1e242f,
      roughness: 0.42,
      metalness: 0.68,
    });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.12, 0.9, 20), pedMat);
    base.position.y = 0.45;
    base.castShadow = true;
    base.receiveShadow = true;
    podGroup.add(base);

    const topCap = new THREE.Mesh(new THREE.CylinderGeometry(1.04, 0.96, 0.3, 20), pedMat);
    topCap.position.y = 3.55;
    podGroup.add(topCap);

    const trimMat = new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 0.9,
      roughness: 0.28,
    });
    const trimMesh = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.06, 8, 24), trimMat);
    trimMesh.rotation.x = Math.PI / 2;
    trimMesh.position.y = 0.92;
    podGroup.add(trimMesh);

    // Translucent Glass Containment Cylinder
    const glassCyl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.88, 0.88, 2.5, 16, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xdbeafe,
        transparent: true,
        opacity: 0.16,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    glassCyl.position.y = 2.18;
    podGroup.add(glassCyl);

    // Floating Anomaly Artifact inside the glass cylinder
    const artifactMesh = this.createIconicArtifact(anomalyId, risk, colorHex);
    artifactMesh.position.set(0, 2.1, 0);
    podGroup.add(artifactMesh);

    // Floor selection ring
    const ringMesh = new THREE.Mesh(
      new THREE.RingGeometry(1.18, 1.38, 24),
      new THREE.MeshBasicMaterial({
        color: colorHex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.34,
      })
    );
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.y = 0.03;
    podGroup.add(ringMesh);

    group.add(podGroup);

    this.stands.push({
      anomalyId,
      x,
      y,
      z,
      artifactMesh,
      ringMesh,
      trimMesh,
      baseY: 2.1,
      phase,
    });
  }

  public update(
    dt: number,
    playerX: number,
    playerZ: number,
    save: SaveData,
    selectedMapId: MapId
  ): LobbyFrameResult {
    this.elapsed += dt;
    if (this.standCooldown > 0) this.standCooldown = Math.max(0, this.standCooldown - dt);
    if (this.portalGraceTimer > 0) this.portalGraceTimer = Math.max(0, this.portalGraceTimer - dt);

    // Animate Centerpiece Crystal Anomaly
    if (this.centerCrystal) {
      this.centerCrystal.rotation.y += dt * 0.85;
      this.centerCrystal.position.y = 4.1 + Math.sin(this.elapsed * 1.9) * 0.25;
    }
    if (this.centerOrbitRingA) {
      this.centerOrbitRingA.rotation.z += dt * 1.1;
      this.centerOrbitRingA.rotation.y += dt * 0.5;
    }
    if (this.centerOrbitRingB) {
      this.centerOrbitRingB.rotation.z -= dt * 1.35;
      this.centerOrbitRingB.rotation.x += dt * 0.4;
    }

    // Animate & check Portals
    let triggeredPortal: 'FREE_BATTLE' | 'TRAINING' | null = null;
    for (const p of this.portals) {
      p.ringMesh.rotation.z += dt * (p.id === 'FREE_BATTLE' ? 1.6 : -1.4);
      const swirlMat = p.swirlMesh.material as THREE.MeshBasicMaterial;
      swirlMat.opacity = 0.28 + Math.sin(this.elapsed * 3.2) * 0.08;

      if (this.portalGraceTimer <= 0) {
        const dist = Math.hypot(playerX - p.x, playerZ - p.z);
        if (dist < p.radius) {
          triggeredPortal = p.id;
        }
      }
    }

    // Animate & check Map Selector Pads
    let steppedMapId: MapId | null = null;
    let touchingAnyMapPad = false;
    for (const mp of this.mapPads) {
      const isSelected = mp.mapId === selectedMapId;
      const padMat = mp.padMesh.material as THREE.MeshStandardMaterial;
      const ringMat = mp.ringMesh.material as THREE.MeshBasicMaterial;
      padMat.emissive.setHex(isSelected ? 0xe6242f : 0x18202c);
      padMat.emissiveIntensity = isSelected ? 0.95 : 0.35;
      ringMat.color.setHex(isSelected ? 0xffffff : 0x67758a);

      const dist = Math.hypot(playerX - mp.x, playerZ - mp.z);
      if (dist < 1.35) {
        touchingAnyMapPad = true;
        if (this.lastMapPadId !== mp.mapId && mp.mapId !== selectedMapId) {
          steppedMapId = mp.mapId;
          this.lastMapPadId = mp.mapId;
        }
      }
    }
    if (!touchingAnyMapPad) this.lastMapPadId = null;

    // Animate & check Station Booths (EQUIPMENT SELECTION / RESEARCH & AWAKENING)
    let nearestTerminal: LobbyTerminal | null = null;
    let nearestTermDist = 3.8;
    for (const tm of this.terminals) {
      tm.holoMesh.rotation.y += dt * 1.7;
      tm.holoMesh.rotation.x += dt * 0.8;
      tm.holoMesh.position.y = 2.35 + Math.sin(this.elapsed * 2.4) * 0.14;
      const dist = Math.hypot(playerX - tm.x, playerZ - tm.z);
      if (dist < nearestTermDist) {
        nearestTermDist = dist;
        nearestTerminal = tm;
      }
    }

    // Animate & check 25 Perimeter Containment Pods
    let nearestStand: LobbyStand | null = null;
    let nearestStandDist = Infinity;
    let steppedStandId: string | null = null;
    let touchingAnyStand = false;

    for (const st of this.stands) {
      const def = ANOMALY_MAP[st.anomalyId];
      const unlocked = save.unlockedAnomalies.includes(st.anomalyId);
      const awakened = save.awakenedAnomalies.includes(st.anomalyId);
      const awkActive = awakened && Boolean(save.awakenedFormEnabled[st.anomalyId]);
      const equipped = save.equippedAnomaly === st.anomalyId;
      const awk = AWAKENING_MAP[st.anomalyId];

      const col = !unlocked ? 0x5c3c7a : awkActive && awk ? awk.auraColor : (def?.color ?? 0xffffff);

      st.artifactMesh.rotation.y += dt * (equipped ? 2.4 : 1.0);
      st.artifactMesh.position.y = st.baseY + Math.sin(this.elapsed * 2.2 + st.phase) * 0.12;
      st.artifactMesh.scale.setScalar(equipped ? 1.22 : unlocked ? 1.0 : 0.72);

      const trimMat = st.trimMesh.material as THREE.MeshStandardMaterial;
      trimMat.color.setHex(equipped ? 0xffffff : col);
      trimMat.emissive.setHex(col);
      trimMat.emissiveIntensity = equipped ? 1.6 : unlocked ? 0.75 : 0.3;

      const ringMat = st.ringMesh.material as THREE.MeshBasicMaterial;
      ringMat.color.setHex(equipped ? 0xffffff : col);
      ringMat.opacity = equipped ? 0.9 : unlocked ? 0.35 : 0.18;

      const dist = Math.hypot(playerX - st.x, playerZ - st.z);
      if (dist < nearestStandDist) {
        nearestStandDist = dist;
        nearestStand = st;
      }

      if (dist < 2.15) {
        touchingAnyStand = true;
        if (this.standCooldown <= 0 && this.lastStandEquipId !== st.anomalyId) {
          steppedStandId = st.anomalyId;
          this.lastStandEquipId = st.anomalyId;
          this.standCooldown = 0.65;
        }
      }
    }
    if (!touchingAnyStand) this.lastStandEquipId = null;

    return {
      triggeredPortal,
      steppedStandId,
      steppedMapId,
      nearestStand,
      nearestStandDist,
      nearestTerminal,
    };
  }

  public getLabels(
    playerX: number,
    playerZ: number,
    save: SaveData,
    selectedMapId: MapId
  ): LobbyLabelDescriptor[] {
    const labels: LobbyLabelDescriptor[] = [];

    // Portals (always shown)
    for (const p of this.portals) {
      if (p.id === 'FREE_BATTLE') {
        labels.push({
          x: p.x,
          y: 7.0,
          z: p.z,
          title: 'ANOMALY BATTLE // 出撃ゲート',
          subtitle: `FREE BATTLE — ${MAP_INFO[selectedMapId].code}`,
          accent: '#e6242f',
          emphasis: 'portal',
        });
      } else {
        labels.push({
          x: p.x,
          y: 6.0,
          z: p.z,
          title: 'TRAINING // 検証ゲート',
          subtitle: '異常物品・災害テストモード',
          accent: '#3ec8ff',
          emphasis: 'portal',
        });
      }
    }

    // Map Selector Pads (shown when player approaches the portal zone so spawn sightline stays clean)
    for (const mp of this.mapPads) {
      if (Math.hypot(playerX - mp.x, playerZ - mp.z) > 17.5) continue;
      const info = MAP_INFO[mp.mapId];
      const active = mp.mapId === selectedMapId;
      labels.push({
        x: mp.x,
        y: 1.5,
        z: mp.z,
        title: info.code.split('//')[1]?.trim() ?? info.name,
        subtitle: active ? '選択中 [SELECTED]' : '踏んでマップ切替',
        accent: active ? '#e6242f' : '#9aa5b4',
        emphasis: 'map',
        active,
      });
    }

    // Overhead Bounty & Disaster Status Monitor
    labels.push({
      x: 0,
      y: 9.2,
      z: -19.2,
      title: '賞金首・異常災害モニター',
      subtitle: `融合発見: ${save.discoveredFusions.length}/7 // 補助: ${save.equippedSupport}`,
      accent: '#e6242f',
      emphasis: 'portal',
    });

    // Station Booths
    for (const tm of this.terminals) {
      if (tm.id !== 'EQUIPMENT' && tm.id !== 'RESEARCH' && Math.hypot(playerX - tm.x, playerZ - tm.z) > 16.5) {
        continue;
      }
      labels.push({
        x: tm.x,
        y: tm.id === 'EQUIPMENT' || tm.id === 'RESEARCH' ? 4.15 : 3.25,
        z: tm.z,
        title: tm.title,
        subtitle: tm.subtitle,
        accent: tm.accentHex,
        emphasis: 'terminal',
      });
    }

    // Nearby Perimeter Containment Pods (within 15m so screen stays crisp and uncluttered)
    for (const st of this.stands) {
      const dist = Math.hypot(playerX - st.x, playerZ - st.z);
      if (dist > 15.0) continue;
      const def = ANOMALY_MAP[st.anomalyId];
      if (!def) continue;
      const unlocked = save.unlockedAnomalies.includes(def.id);
      const awakened = save.awakenedAnomalies.includes(def.id);
      const awkActive = awakened && Boolean(save.awakenedFormEnabled[def.id]);
      const equipped = save.equippedAnomaly === def.id;
      const awk = AWAKENING_MAP[def.id];

      const isNear = dist < 5.0;
      const title = unlocked
        ? `${def.code} ${awkActive && awk ? `[覚醒] ${awk.awakenedName}` : def.name}`
        : `${def.code} UNKNOWN`;
      const subtitle = !unlocked
        ? '未解放 (近づいて条件確認)'
        : equipped
          ? '装備中 [EQUIPPED]'
          : isNear
            ? `近づいて装備 // ${def.abilityName}`
            : undefined;

      labels.push({
        x: st.x,
        y: 3.9,
        z: st.z,
        title,
        subtitle,
        accent: !unlocked ? '#b366ff' : equipped ? '#ffffff' : def.accentHex,
        emphasis: isNear ? 'stand_near' : 'stand_far',
        active: equipped,
      });
    }

    return labels;
  }
}
