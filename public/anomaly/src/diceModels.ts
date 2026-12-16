import * as THREE from 'three';

function makeDiceFaceTexture(pipNumber: number): THREE.CanvasTexture {
  if (typeof document === 'undefined') return new THREE.CanvasTexture({ width: 1, height: 1 } as HTMLCanvasElement);
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  // Matte obsidian black die face with subtle purple anomaly border
  ctx.fillStyle = '#0d0e14';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = '#9b4dff';
  ctx.lineWidth = 6;
  ctx.strokeRect(5, 5, 118, 118);

  // Glowing white numeral
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = '#e9d5ff';
  ctx.shadowBlur = 14;
  ctx.font = '700 72px ChakraPetch, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(pipNumber), 64, 68);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

let cachedD6Materials: THREE.MeshStandardMaterial[] | null = null;

function getD6Materials(): THREE.MeshStandardMaterial[] {
  if (!cachedD6Materials) {
    cachedD6Materials = [1, 6, 2, 5, 3, 4].map((num) => {
      const tex = makeDiceFaceTexture(num);
      return new THREE.MeshStandardMaterial({
        map: tex,
        emissiveMap: tex,
        emissive: 0xffffff,
        emissiveIntensity: 0.75,
        roughness: 0.28,
        metalness: 0.35,
      });
    });
  }
  return cachedD6Materials;
}

export function buildDestinyDiceMesh(awakened: boolean, scale = 1.0): THREE.Group {
  const g = new THREE.Group();
  if (!awakened) {
    const cube = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), getD6Materials());
    g.add(cube);

    // Purple anomaly energy halo around the die
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.36, 0.025, 8, 24),
      new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.85 })
    );
    ring.rotation.x = Math.PI * 0.35;
    g.add(ring);
  } else {
    // Awakened 1D100 near-spherical polyhedron (subdivided icosahedron)
    const polyMat = new THREE.MeshStandardMaterial({
      color: 0x161224,
      emissive: 0x7e22ce,
      emissiveIntensity: 0.85,
      roughness: 0.18,
      metalness: 0.55,
      flatShading: true,
    });
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32, 1), polyMat);
    g.add(core);

    const wire = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.332, 1),
      new THREE.MeshBasicMaterial({ color: 0xfef08a, wireframe: true, transparent: true, opacity: 0.72 })
    );
    g.add(wire);

    const auraRingA = new THREE.Mesh(
      new THREE.TorusGeometry(0.44, 0.024, 8, 28),
      new THREE.MeshBasicMaterial({ color: 0xc084fc, transparent: true, opacity: 0.88 })
    );
    auraRingA.rotation.x = Math.PI * 0.3;
    g.add(auraRingA);

    const auraRingB = new THREE.Mesh(
      new THREE.TorusGeometry(0.48, 0.02, 8, 28),
      new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.78 })
    );
    auraRingB.rotation.y = Math.PI * 0.45;
    g.add(auraRingB);
  }

  g.scale.setScalar(scale);
  return g;
}

export function getBathColorForTemp(temp: number): number {
  if (temp <= 10) return 0x60d5ff; // freezing ice blue
  if (temp <= 20) return 0x38bdf8; // cold blue
  if (temp <= 35) return 0x22d3ee; // cool cyan
  if (temp <= 42) return 0x34d399; // warm healing emerald-aqua
  if (temp <= 50) return 0xfbbf24; // hot amber
  if (temp <= 70) return 0xf97316; // scalding orange
  if (temp <= 99) return 0xef4444; // boiling crimson
  return 0xff0044; // 100C explosive red
}

export function buildBathtubMesh(temp: number, awakened: boolean, isFusionUnlock = false): THREE.Group {
  const g = new THREE.Group();
  const scale = awakened ? 1.42 : 1.0;

  const tubMat = new THREE.MeshStandardMaterial({
    color: isFusionUnlock ? 0x2b1d3d : 0xeef2f7,
    emissive: isFusionUnlock ? 0x9333ea : 0x1a202c,
    emissiveIntensity: isFusionUnlock ? 0.55 : 0.12,
    roughness: 0.25,
    metalness: 0.22,
  });

  // Outer tub walls
  const floor = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.2, 1.7), tubMat);
  floor.position.y = 0.1;
  g.add(floor);

  const wallFront = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.95, 0.18), tubMat);
  wallFront.position.set(0, 0.55, 0.8);
  const wallBack = wallFront.clone();
  wallBack.position.z = -0.8;
  const wallLeft = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.95, 1.7), tubMat);
  wallLeft.position.set(-1.24, 0.55, 0);
  const wallRight = wallLeft.clone();
  wallRight.position.x = 1.24;
  g.add(wallFront, wallBack, wallLeft, wallRight);

  // Water surface colored by temperature
  const waterColor = isFusionUnlock ? 0xc084fc : getBathColorForTemp(temp);
  const waterMat = new THREE.MeshStandardMaterial({
    color: waterColor,
    emissive: waterColor,
    emissiveIntensity: temp >= 71 || isFusionUnlock ? 1.15 : 0.55,
    transparent: true,
    opacity: 0.85,
    roughness: 0.12,
  });
  const water = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.16, 1.45), waterMat);
  water.name = 'BathWater';
  water.position.y = 0.78;
  g.add(water);

  // Effect radius ring on the ground
  const effectRadius = isFusionUnlock ? 2.4 : (awakened ? 6.8 : 4.2);
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(effectRadius - 0.18, effectRadius, 32),
    new THREE.MeshBasicMaterial({
      color: waterColor,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.05;
  g.add(ring);

  // Ice crystals if cold (<=20C)
  if (!isFusionUnlock && temp <= 20) {
    const iceMat = new THREE.MeshStandardMaterial({
      color: 0xcffafe,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.7,
      roughness: 0.1,
    });
    for (let i = 0; i < 4; i++) {
      const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), iceMat);
      crystal.position.set((i - 1.5) * 0.55, 0.95, (i % 2 === 0 ? 0.3 : -0.3));
      g.add(crystal);
    }
  }

  g.scale.setScalar(scale);
  return g;
}

export function buildWaterPuddleMesh(radius: number): THREE.Mesh {
  const mat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.65,
    transparent: true,
    opacity: 0.62,
    roughness: 0.08,
    metalness: 0.2,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 0.08, 24), mat);
  return mesh;
}
