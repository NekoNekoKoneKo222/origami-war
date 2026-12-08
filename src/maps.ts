import * as THREE from 'three';
import { MapId } from './types';
import { cloneTiledTexture, getTextures } from './assets';

export interface MapObstacle {
  id: string;
  x: number;
  z: number;
  halfW: number;
  halfD: number;
  height: number;
  kind: 'solid' | 'low_cover';
}

export interface WaterZone {
  x: number;
  z: number;
  radius: number;
}

export interface ControlZone {
  id: string;
  x: number;
  z: number;
  radius: number;
  ringMesh: THREE.Mesh;
  ownerTeam: number; // -1 neutral, 0 blue/player, 1 red/enemy
  progress: number; // -100..100
}

export interface BuiltArena {
  group: THREE.Group;
  arenaRadius: number;
  obstacles: MapObstacle[];
  waterZones: WaterZone[];
  controlZones: ControlZone[];
  scrapSpawns: Array<{ x: number; z: number }>;
  skyColor: number;
  fogColor: number;
}

function addBoxProp(
  group: THREE.Group,
  obstacles: MapObstacle[],
  x: number,
  z: number,
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  rotY = 0,
  kind: 'solid' | 'low_cover' = 'solid'
): THREE.Mesh {
  const geo = new THREE.BoxGeometry(w, h, d);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, h * 0.5, z);
  mesh.rotation.y = rotY;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);

  // Axis-aligned collision bounds (expanded gently for rotated boxes)
  const cos = Math.abs(Math.cos(rotY));
  const sin = Math.abs(Math.sin(rotY));
  const halfW = (w * cos + d * sin) * 0.5;
  const halfD = (w * sin + d * cos) * 0.5;

  obstacles.push({
    id: `obs_${obstacles.length}`,
    x,
    z,
    halfW,
    halfD,
    height: h,
    kind,
  });
  return mesh;
}

function addEraser(group: THREE.Group, obstacles: MapObstacle[], x: number, z: number, rotY = 0): void {
  const eraserGroup = new THREE.Group();
  eraserGroup.position.set(x, 0, z);
  eraserGroup.rotation.y = rotY;

  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xfbf8f1, roughness: 0.85 });
  const sleeveMat = new THREE.MeshStandardMaterial({ color: 0x2f80ed, roughness: 0.65 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0x1c2536, roughness: 0.7 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.4, 2.0), whiteMat);
  body.position.y = 0.7;
  body.castShadow = true;
  body.receiveShadow = true;
  eraserGroup.add(body);

  const sleeve = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.46, 2.08), sleeveMat);
  sleeve.position.set(0.35, 0.72, 0);
  sleeve.castShadow = true;
  eraserGroup.add(sleeve);

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.48, 2.1), stripeMat);
  stripe.position.set(0.85, 0.73, 0);
  eraserGroup.add(stripe);

  group.add(eraserGroup);

  const cos = Math.abs(Math.cos(rotY));
  const sin = Math.abs(Math.sin(rotY));
  obstacles.push({
    id: `eraser_${obstacles.length}`,
    x,
    z,
    halfW: (3.8 * cos + 2.0 * sin) * 0.5,
    halfD: (3.8 * sin + 2.0 * cos) * 0.5,
    height: 1.45,
    kind: 'low_cover',
  });
}

function addPencil(group: THREE.Group, obstacles: MapObstacle[], x: number, z: number, rotY = 0): void {
  const pencilGroup = new THREE.Group();
  pencilGroup.position.set(x, 0.55, z);
  pencilGroup.rotation.y = rotY;

  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xf4b63f, roughness: 0.55 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xe6c39a, roughness: 0.8 });
  const leadMat = new THREE.MeshStandardMaterial({ color: 0x2a241e, roughness: 0.4 });
  const pinkMat = new THREE.MeshStandardMaterial({ color: 0xf28b9c, roughness: 0.8 });

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 7.6, 6), bodyMat);
  shaft.rotation.z = Math.PI / 2;
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  pencilGroup.add(shaft);

  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.48, 1.5, 6), woodMat);
  cone.rotation.z = -Math.PI / 2;
  cone.position.x = 4.55;
  cone.castShadow = true;
  pencilGroup.add(cone);

  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.55, 6), leadMat);
  tip.rotation.z = -Math.PI / 2;
  tip.position.x = 5.15;
  pencilGroup.add(tip);

  const endCap = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.8, 8), pinkMat);
  endCap.rotation.z = Math.PI / 2;
  endCap.position.x = -4.1;
  pencilGroup.add(endCap);

  group.add(pencilGroup);

  const cos = Math.abs(Math.cos(rotY));
  const sin = Math.abs(Math.sin(rotY));
  obstacles.push({
    id: `pencil_${obstacles.length}`,
    x,
    z,
    halfW: (8.8 * cos + 1.0 * sin) * 0.5,
    halfD: (8.8 * sin + 1.0 * cos) * 0.5,
    height: 1.05,
    kind: 'low_cover',
  });
}

function addTapeRoll(group: THREE.Group, obstacles: MapObstacle[], x: number, z: number): void {
  const mat = new THREE.MeshStandardMaterial({ color: 0xf7e7a1, roughness: 0.55 });
  const coreMat = new THREE.MeshStandardMaterial({ color: 0xd9b382, roughness: 0.85 });
  const outer = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 1.4, 16), mat);
  outer.position.set(x, 0.7, z);
  outer.castShadow = true;
  outer.receiveShadow = true;
  group.add(outer);

  const inner = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 1.44, 16), coreMat);
  inner.position.set(x, 0.71, z);
  group.add(inner);

  obstacles.push({
    id: `tape_${obstacles.length}`,
    x,
    z,
    halfW: 2.0,
    halfD: 2.0,
    height: 1.4,
    kind: 'low_cover',
  });
}

export function buildArena(mapId: MapId, includeControlPoints: boolean): BuiltArena {
  const group = new THREE.Group();
  const obstacles: MapObstacle[] = [];
  const waterZones: WaterZone[] = [];
  const controlZones: ControlZone[] = [];
  const tex = getTextures();
  const arenaRadius = 28;

  let skyColor = 0xf4e8d4;
  let fogColor = 0xf4e8d4;

  // Base floor
  let floorMat: THREE.MeshStandardMaterial;
  if (mapId === 'school_desk') {
    skyColor = 0xf6ebd8;
    fogColor = 0xf6ebd8;
    floorMat = new THREE.MeshStandardMaterial({
      map: cloneTiledTexture(tex.wood_desk, 5, 5),
      roughness: 0.72,
    });
  } else if (mapId === 'craft_room') {
    skyColor = 0xe8f1ed;
    fogColor = 0xe8f1ed;
    floorMat = new THREE.MeshStandardMaterial({
      map: cloneTiledTexture(tex.cutting_mat, 6, 6),
      roughness: 0.8,
    });
  } else if (mapId === 'water_arena') {
    skyColor = 0xdff2fc;
    fogColor = 0xdff2fc;
    floorMat = new THREE.MeshStandardMaterial({
      map: cloneTiledTexture(tex.paper_water, 8, 8),
      roughness: 0.45,
      metalness: 0.08,
    });
  } else if (mapId === 'cardboard_factory') {
    skyColor = 0xf0e1cc;
    fogColor = 0xf0e1cc;
    floorMat = new THREE.MeshStandardMaterial({
      map: cloneTiledTexture(tex.cardboard, 7, 7),
      color: 0xe6cfa8,
      roughness: 0.88,
    });
  } else if (mapId === 'paper_airport') {
    skyColor = 0xe6f0fa;
    fogColor = 0xe6f0fa;
    floorMat = new THREE.MeshStandardMaterial({
      map: cloneTiledTexture(tex.paper_washi, 8, 8),
      color: 0xd9dfe6,
      roughness: 0.82,
    });
  } else {
    // paper_city
    skyColor = 0xf5efe6;
    fogColor = 0xf5efe6;
    floorMat = new THREE.MeshStandardMaterial({
      map: cloneTiledTexture(tex.paper_washi, 7, 7),
      color: 0xece4d5,
      roughness: 0.86,
    });
  }

  const floor = new THREE.Mesh(new THREE.BoxGeometry(arenaRadius * 2.1, 1.0, arenaRadius * 2.1), floorMat);
  floor.position.y = -0.5;
  floor.receiveShadow = true;
  group.add(floor);

  // Subtle decorative paper border walls around the arena
  const borderMat = new THREE.MeshStandardMaterial({
    map: cloneTiledTexture(tex.cardboard, 8, 1),
    color: 0xd8b98a,
    roughness: 0.88,
  });
  const wallH = 1.6;
  const wallT = 1.2;
  const span = arenaRadius * 2 + wallT;
  const walls: Array<[number, number, number, number]> = [
    [0, -arenaRadius - wallT * 0.5, span, wallT],
    [0, arenaRadius + wallT * 0.5, span, wallT],
    [-arenaRadius - wallT * 0.5, 0, wallT, span],
    [arenaRadius + wallT * 0.5, 0, wallT, span],
  ];
  for (const [wx, wz, ww, wd] of walls) {
    const wMesh = new THREE.Mesh(new THREE.BoxGeometry(ww, wallH, wd), borderMat);
    wMesh.position.set(wx, wallH * 0.5, wz);
    wMesh.castShadow = true;
    wMesh.receiveShadow = true;
    group.add(wMesh);
  }

  const cardboardMat = new THREE.MeshStandardMaterial({
    map: cloneTiledTexture(tex.cardboard, 1, 1),
    roughness: 0.88,
  });
  const paperBlueMat = new THREE.MeshStandardMaterial({
    map: tex.paper_washi,
    color: 0x7cb8f7,
    roughness: 0.82,
  });
  const paperRedMat = new THREE.MeshStandardMaterial({
    map: tex.paper_washi,
    color: 0xf27d72,
    roughness: 0.82,
  });
  const paperYellowMat = new THREE.MeshStandardMaterial({
    map: tex.paper_washi,
    color: 0xf7d06b,
    roughness: 0.82,
  });
  const paperGreenMat = new THREE.MeshStandardMaterial({
    map: tex.paper_washi,
    color: 0x77c98d,
    roughness: 0.82,
  });

  // Map-specific stationery & origami obstacles
  if (mapId === 'school_desk') {
    addEraser(group, obstacles, -10, -7, 0.25);
    addEraser(group, obstacles, 10, 7, -0.3);
    addPencil(group, obstacles, 8, -11, 0.35);
    addPencil(group, obstacles, -9, 11, -0.2);
    // Spiral notebook stack
    addBoxProp(group, obstacles, -15, 2, 5.5, 1.3, 7.2, paperBlueMat, 0.08, 'low_cover');
    addBoxProp(group, obstacles, 15, -2, 5.5, 1.3, 7.2, paperYellowMat, -0.1, 'low_cover');
    // Wooden ruler bridge/cover
    addBoxProp(group, obstacles, 0, -16, 11.0, 0.55, 2.0, cardboardMat, 0, 'low_cover');
    addBoxProp(group, obstacles, 0, 16, 11.0, 0.55, 2.0, cardboardMat, 0, 'low_cover');
  } else if (mapId === 'paper_city') {
    // Low-poly folded paper buildings
    addBoxProp(group, obstacles, -11, -10, 4.5, 5.2, 4.5, paperBlueMat, 0, 'solid');
    addBoxProp(group, obstacles, 11, -10, 4.5, 6.0, 4.5, paperRedMat, 0, 'solid');
    addBoxProp(group, obstacles, -11, 10, 4.5, 5.8, 4.5, paperYellowMat, 0, 'solid');
    addBoxProp(group, obstacles, 11, 10, 4.5, 4.8, 4.5, paperGreenMat, 0, 'solid');
    addBoxProp(group, obstacles, 0, -15, 6.0, 2.2, 3.0, cardboardMat, 0, 'low_cover');
    addBoxProp(group, obstacles, 0, 15, 6.0, 2.2, 3.0, cardboardMat, 0, 'low_cover');
  } else if (mapId === 'craft_room') {
    addTapeRoll(group, obstacles, -9, -9);
    addTapeRoll(group, obstacles, 9, 9);
    addBoxProp(group, obstacles, 11, -8, 4.8, 2.6, 3.4, cardboardMat, 0.15, 'solid');
    addBoxProp(group, obstacles, -11, 8, 4.8, 2.6, 3.4, cardboardMat, -0.15, 'solid');
    addPencil(group, obstacles, 0, -14, 0);
    addEraser(group, obstacles, 0, 14, 0);
  } else if (mapId === 'water_arena') {
    // Entire floor is water except cardboard islands!
    waterZones.push({ x: 0, z: 0, radius: arenaRadius });
    // Floating cardboard islands (visual platforms, low enough to ride onto)
    const islands: Array<[number, number, number]> = [
      [0, 0, 6.5],
      [-13, -10, 5.2],
      [13, 10, 5.2],
      [-13, 10, 4.6],
      [13, -10, 4.6],
    ];
    for (const [ix, iz, ir] of islands) {
      const plat = new THREE.Mesh(
        new THREE.CylinderGeometry(ir, ir * 1.06, 0.35, 8),
        cardboardMat
      );
      plat.position.set(ix, 0.14, iz);
      plat.receiveShadow = true;
      group.add(plat);
    }
    addBoxProp(group, obstacles, -13, -10, 2.8, 2.2, 2.8, paperYellowMat, 0.3, 'solid');
    addBoxProp(group, obstacles, 13, 10, 2.8, 2.2, 2.8, paperRedMat, -0.3, 'solid');
  } else if (mapId === 'cardboard_factory') {
    addBoxProp(group, obstacles, -8, 0, 3.8, 3.4, 8.2, cardboardMat, 0, 'solid');
    addBoxProp(group, obstacles, 8, 0, 3.8, 3.4, 8.2, cardboardMat, 0, 'solid');
    addBoxProp(group, obstacles, 0, -13, 7.5, 2.4, 3.4, cardboardMat, 0, 'low_cover');
    addBoxProp(group, obstacles, 0, 13, 7.5, 2.4, 3.4, cardboardMat, 0, 'low_cover');
    addBoxProp(group, obstacles, -16, -13, 4.2, 4.0, 4.2, cardboardMat, 0.2, 'solid');
    addBoxProp(group, obstacles, 16, 13, 4.2, 4.0, 4.2, cardboardMat, -0.2, 'solid');
  } else if (mapId === 'paper_airport') {
    // Crisp runway stripes
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 });
    for (let z = -22; z <= 22; z += 5.5) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.04, 2.8), stripeMat);
      s.position.set(0, 0.02, z);
      s.receiveShadow = true;
      group.add(s);
    }
    // Paper hangars on the flanks
    addBoxProp(group, obstacles, -16, -8, 6.2, 3.6, 8.0, paperBlueMat, 0, 'solid');
    addBoxProp(group, obstacles, 16, 8, 6.2, 3.6, 8.0, paperGreenMat, 0, 'solid');
    addBoxProp(group, obstacles, -14, 12, 3.6, 5.8, 3.6, paperRedMat, 0, 'solid'); // Control tower
    addEraser(group, obstacles, 13, -12, 0.2);
  }

  // Add a small decorative water puddle in craft_room & school_desk for paper wetness testing
  if (mapId === 'craft_room' || mapId === 'school_desk') {
    const puddle = new THREE.Mesh(
      new THREE.CylinderGeometry(3.4, 3.4, 0.05, 14),
      new THREE.MeshStandardMaterial({
        map: tex.paper_water,
        transparent: true,
        opacity: 0.85,
        roughness: 0.25,
      })
    );
    puddle.position.set(14, 0.03, 14);
    group.add(puddle);
    waterZones.push({ x: 14, z: 14, radius: 3.4 });
  }

  // Control / Supply Points
  const cpLocations: Array<[number, number]> = includeControlPoints
    ? [
        [0, 0],
        [-14, 0],
        [14, 0],
      ]
    : [[0, 0]];

  for (let i = 0; i < cpLocations.length; i++) {
    const [cx, cz] = cpLocations[i];
    const radius = i === 0 ? 4.4 : 3.6;
    const ringGeo = new THREE.RingGeometry(radius - 0.35, radius, 28);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xf2a93b,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.78,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.set(cx, 0.06, cz);
    group.add(ringMesh);

    controlZones.push({
      id: `cp_${i}`,
      x: cx,
      z: cz,
      radius,
      ringMesh,
      ownerTeam: -1,
      progress: 0,
    });
  }

  const scrapSpawns = [
    { x: -7, z: -7 },
    { x: 7, z: 7 },
    { x: -7, z: 7 },
    { x: 7, z: -7 },
    { x: 0, z: -9 },
    { x: 0, z: 9 },
  ];

  return {
    group,
    arenaRadius,
    obstacles,
    waterZones,
    controlZones,
    scrapSpawns,
    skyColor,
    fogColor,
  };
}
