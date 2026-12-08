import * as THREE from 'three';
import { FoldOperation, OrigamiBlueprint, OrigamiSheet, PAPER_TYPES } from '../types';
import { getTextures } from '../assets';

export interface PolyVertex {
  pos: THREE.Vector3;
  uv: THREE.Vector2; // Sheet-local normalized [-0.5, 0.5]
}

export interface OrigamiPolygon {
  verts: PolyVertex[];
}

export interface SheetGeometryResult {
  sheetId: string;
  geometry: THREE.BufferGeometry;
  creaseGeometry: THREE.BufferGeometry;
  bounds: THREE.Box3;
  area: number;
  faceCount: number;
  overlapCount: number;
  selfIntersectWarning: string | null;
  centroid: THREE.Vector3;
}

export interface BuiltOrigamiModel {
  group: THREE.Group;
  sheetMeshes: Map<string, THREE.Mesh>;
  sheetCreases: Map<string, THREE.LineSegments>;
  sheetResults: SheetGeometryResult[];
  totalBounds: THREE.Box3;
  totalArea: number;
  totalFolds: number;
  overlapScore: number;
  warnings: string[];
}

const EPS = 1e-4;

function signedDist2D(
  p: THREE.Vector2,
  a: THREE.Vector2,
  b: THREE.Vector2
): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy);
  if (len < EPS) return 0;
  return ((p.x - a.x) * dy - (p.y - a.y) * dx) / len;
}

function splitPolygonByLine2D(
  poly: OrigamiPolygon,
  a: THREE.Vector2,
  b: THREE.Vector2
): { posPoly: OrigamiPolygon | null; negPoly: OrigamiPolygon | null; creaseSeg: [THREE.Vector3, THREE.Vector3] | null } {
  const verts = poly.verts;
  const n = verts.length;
  if (n < 3) return { posPoly: null, negPoly: null, creaseSeg: null };

  const dists = verts.map((v) => signedDist2D(v.uv, a, b));
  let hasPos = false;
  let hasNeg = false;
  for (const d of dists) {
    if (d > EPS) hasPos = true;
    if (d < -EPS) hasNeg = true;
  }

  if (!hasPos && !hasNeg) {
    return { posPoly: poly, negPoly: null, creaseSeg: null };
  }
  if (hasPos && !hasNeg) {
    return { posPoly: poly, negPoly: null, creaseSeg: null };
  }
  if (!hasPos && hasNeg) {
    return { posPoly: null, negPoly: poly, creaseSeg: null };
  }

  const posVerts: PolyVertex[] = [];
  const negVerts: PolyVertex[] = [];
  const cutPoints3D: THREE.Vector3[] = [];

  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const vi = verts[i];
    const vj = verts[j];
    const di = dists[i];
    const dj = dists[j];

    if (di >= -EPS) posVerts.push({ pos: vi.pos.clone(), uv: vi.uv.clone() });
    if (di <= EPS) negVerts.push({ pos: vi.pos.clone(), uv: vi.uv.clone() });

    if ((di > EPS && dj < -EPS) || (di < -EPS && dj > EPS)) {
      const t = di / (di - dj);
      const interPos = vi.pos.clone().lerp(vj.pos, t);
      const interUv = vi.uv.clone().lerp(vj.uv, t);
      posVerts.push({ pos: interPos.clone(), uv: interUv.clone() });
      negVerts.push({ pos: interPos.clone(), uv: interUv.clone() });
      cutPoints3D.push(interPos.clone());
    } else if (Math.abs(di) <= EPS) {
      cutPoints3D.push(vi.pos.clone());
    }
  }

  const cleanVerts = (arr: PolyVertex[]): PolyVertex[] => {
    const out: PolyVertex[] = [];
    for (const v of arr) {
      const prev = out[out.length - 1];
      if (!prev || prev.pos.distanceToSquared(v.pos) > 1e-8) {
        out.push(v);
      }
    }
    if (out.length > 1 && out[0].pos.distanceToSquared(out[out.length - 1].pos) <= 1e-8) {
      out.pop();
    }
    return out;
  };

  const pv = cleanVerts(posVerts);
  const nv = cleanVerts(negVerts);

  let creaseSeg: [THREE.Vector3, THREE.Vector3] | null = null;
  if (cutPoints3D.length >= 2) {
    // Pick the two farthest points on the cut line
    let maxD = -1;
    let bestA = cutPoints3D[0];
    let bestB = cutPoints3D[1];
    for (let i = 0; i < cutPoints3D.length; i++) {
      for (let j = i + 1; j < cutPoints3D.length; j++) {
        const d = cutPoints3D[i].distanceToSquared(cutPoints3D[j]);
        if (d > maxD) {
          maxD = d;
          bestA = cutPoints3D[i];
          bestB = cutPoints3D[j];
        }
      }
    }
    if (maxD > 1e-7) {
      creaseSeg = [bestA, bestB];
    }
  }

  return {
    posPoly: pv.length >= 3 ? { verts: pv } : null,
    negPoly: nv.length >= 3 ? { verts: nv } : null,
    creaseSeg,
  };
}

function rotatePointAroundAxis(
  point: THREE.Vector3,
  origin: THREE.Vector3,
  axisUnit: THREE.Vector3,
  angleRad: number
): void {
  point.sub(origin);
  point.applyAxisAngle(axisUnit, angleRad);
  point.add(origin);
}

interface SingleFoldStep {
  a: THREE.Vector2;
  b: THREE.Vector2;
  angleDeg: number;
  side: 1 | -1;
  isCut?: boolean;
}

function expandFoldOperation(op: FoldOperation, transformT: number): SingleFoldStep[] {
  const effectiveAngle = op.isHinge
    ? op.angle + (op.altAngle - op.angle) * transformT
    : op.angle;

  const makeStepsForLine = (
    p1: [number, number],
    p2: [number, number],
    side: 1 | -1
  ): SingleFoldStep[] => {
    const a = new THREE.Vector2(p1[0], p1[1]);
    const b = new THREE.Vector2(p2[0], p2[1]);
    const dir = b.clone().sub(a);
    const len = dir.length();
    if (len < EPS) return [];
    const perp = new THREE.Vector2(-dir.y / len, dir.x / len);

    switch (op.foldType) {
      case 'mountain':
        return [{ a, b, angleDeg: -effectiveAngle, side }];
      case 'valley':
        return [{ a, b, angleDeg: effectiveAngle, side }];
      case 'pleat': {
        // Two parallel creases: valley then mountain (accordion)
        const offset = perp.clone().multiplyScalar(0.08 * side);
        const a2 = a.clone().add(offset);
        const b2 = b.clone().add(offset);
        return [
          { a, b, angleDeg: effectiveAngle, side },
          { a: a2, b: b2, angleDeg: -effectiveAngle * 0.92, side },
        ];
      }
      case 'inside_reverse': {
        // Main crease + tucked inner flap
        const mid = a.clone().add(b).multiplyScalar(0.5);
        const gussetEnd = mid.clone().add(perp.clone().multiplyScalar(0.18 * side));
        return [
          { a, b, angleDeg: effectiveAngle * 0.85, side },
          { a, b: gussetEnd, angleDeg: -effectiveAngle * 0.7, side },
        ];
      }
      case 'outside_reverse': {
        const mid = a.clone().add(b).multiplyScalar(0.5);
        const gussetEnd = mid.clone().add(perp.clone().multiplyScalar(0.18 * side));
        return [
          { a, b, angleDeg: -effectiveAngle * 0.85, side },
          { a, b: gussetEnd, angleDeg: effectiveAngle * 0.7, side },
        ];
      }
      case 'cut':
        return [{ a, b, angleDeg: 0, side, isCut: true }];
    }
  };

  const steps = makeStepsForLine(op.p1, op.p2, op.side);

  if (op.symmetric) {
    // Mirror X coordinate across X = 0
    const mp1: [number, number] = [-op.p1[0], op.p1[1]];
    const mp2: [number, number] = [-op.p2[0], op.p2[1]];
    // Avoid duplicating a fold that lies directly on the X=0 centerline
    if (Math.abs(op.p1[0]) > 0.02 || Math.abs(op.p2[0]) > 0.02) {
      // Swapping p1/p2 preserves handedness when mirrored across X
      const mirrored = makeStepsForLine(mp2, mp1, op.side);
      steps.push(...mirrored);
    }
  }

  return steps;
}

export function buildSheetGeometry(
  sheet: OrigamiSheet,
  transformT = 0
): SheetGeometryResult {
  const hw = Math.max(0.2, Math.min(4.0, sheet.width)) * 0.5;
  const hh = Math.max(0.2, Math.min(4.0, sheet.height)) * 0.5;

  // Initial flat quad in XZ plane
  let polys: OrigamiPolygon[] = [
    {
      verts: [
        { pos: new THREE.Vector3(-hw, 0, -hh), uv: new THREE.Vector2(-0.5, -0.5) },
        { pos: new THREE.Vector3(hw, 0, -hh), uv: new THREE.Vector2(0.5, -0.5) },
        { pos: new THREE.Vector3(hw, 0, hh), uv: new THREE.Vector2(0.5, 0.5) },
        { pos: new THREE.Vector3(-hw, 0, hh), uv: new THREE.Vector2(-0.5, 0.5) },
      ],
    },
  ];

  const creaseSegments: [THREE.Vector3, THREE.Vector3][] = [];

  for (const op of sheet.folds) {
    const steps = expandFoldOperation(op, transformT);
    for (const step of steps) {
      const nextPolys: OrigamiPolygon[] = [];
      const foldCutPts: THREE.Vector3[] = [];

      for (const poly of polys) {
        const res = splitPolygonByLine2D(poly, step.a, step.b);
        if (res.creaseSeg) {
          foldCutPts.push(res.creaseSeg[0], res.creaseSeg[1]);
          creaseSegments.push(res.creaseSeg);
        }
        if (step.isCut) {
          // Remove the selected side
          if (step.side === 1 && res.negPoly) nextPolys.push(res.negPoly);
          else if (step.side === -1 && res.posPoly) nextPolys.push(res.posPoly);
        } else {
          if (res.posPoly) nextPolys.push(res.posPoly);
          if (res.negPoly) nextPolys.push(res.negPoly);
        }
      }

      polys = nextPolys;
      if (step.isCut || Math.abs(step.angleDeg) < 0.01 || polys.length === 0) {
        continue;
      }

      // Compute 3D fold axis from the cut points (or fallback to 2D projected points)
      let origin = new THREE.Vector3(step.a.x * sheet.width, 0, step.a.y * sheet.height);
      let axisEnd = new THREE.Vector3(step.b.x * sheet.width, 0, step.b.y * sheet.height);

      if (foldCutPts.length >= 2) {
        let bestDist = -1;
        for (let i = 0; i < foldCutPts.length; i++) {
          for (let j = i + 1; j < foldCutPts.length; j++) {
            const d = foldCutPts[i].distanceToSquared(foldCutPts[j]);
            if (d > bestDist) {
              bestDist = d;
              origin = foldCutPts[i].clone();
              axisEnd = foldCutPts[j].clone();
            }
          }
        }
      }

      const axis = axisEnd.clone().sub(origin);
      if (axis.lengthSq() < 1e-8) continue;
      axis.normalize();

      // Ensure axis direction aligns with step.a -> step.b in 2D
      const dir2d = step.b.clone().sub(step.a);
      const axis2dDot = axis.x * dir2d.x + axis.z * dir2d.y;
      if (axis2dDot < 0) {
        axis.negate();
      }

      const angleRad = THREE.MathUtils.degToRad(step.angleDeg) * step.side;

      // Rotate all vertices belonging to polygons on the selected side
      for (const poly of polys) {
        let cx = 0;
        let cy = 0;
        for (const v of poly.verts) {
          cx += v.uv.x;
          cy += v.uv.y;
        }
        const centroidUv = new THREE.Vector2(cx / poly.verts.length, cy / poly.verts.length);
        const sideVal = signedDist2D(centroidUv, step.a, step.b);
        if ((step.side === 1 && sideVal > EPS) || (step.side === -1 && sideVal < -EPS)) {
          for (const v of poly.verts) {
            rotatePointAroundAxis(v.pos, origin, axis, angleRad);
          }
        }
      }

      // Also rotate previously recorded crease segments that lie on the rotated side
      // (approximated cleanly by checking distance to fold plane)
      const planeNormal = new THREE.Vector3(-axis.z, 0, axis.x).normalize();
      for (const seg of creaseSegments) {
        const mid = seg[0].clone().add(seg[1]).multiplyScalar(0.5);
        const sideDot = mid.clone().sub(origin).dot(planeNormal);
        if ((step.side === 1 && sideDot > 0.01) || (step.side === -1 && sideDot < -0.01)) {
          rotatePointAroundAxis(seg[0], origin, axis, angleRad);
          rotatePointAroundAxis(seg[1], origin, axis, angleRad);
        }
      }
    }
  }

  // Triangulate polygons and compute area / overlap / bounding box
  const positions: number[] = [];
  const uvs: number[] = [];
  const bounds = new THREE.Box3();
  const faceCenters: THREE.Vector3[] = [];
  let totalArea = 0;
  const centroidSum = new THREE.Vector3();

  for (const poly of polys) {
    if (poly.verts.length < 3) continue;
    const v0 = poly.verts[0];
    const fc = new THREE.Vector3();
    for (const v of poly.verts) {
      bounds.expandByPoint(v.pos);
      fc.add(v.pos);
    }
    fc.divideScalar(poly.verts.length);
    faceCenters.push(fc);

    for (let i = 1; i < poly.verts.length - 1; i++) {
      const v1 = poly.verts[i];
      const v2 = poly.verts[i + 1];

      positions.push(
        v0.pos.x, v0.pos.y, v0.pos.z,
        v1.pos.x, v1.pos.y, v1.pos.z,
        v2.pos.x, v2.pos.y, v2.pos.z
      );
      uvs.push(
        v0.uv.x + 0.5, v0.uv.y + 0.5,
        v1.uv.x + 0.5, v1.uv.y + 0.5,
        v2.uv.x + 0.5, v2.uv.y + 0.5
      );

      const e1 = v1.pos.clone().sub(v0.pos);
      const e2 = v2.pos.clone().sub(v0.pos);
      const triArea = e1.cross(e2).length() * 0.5;
      totalArea += triArea;
      centroidSum.add(
        v0.pos.clone().add(v1.pos).add(v2.pos).multiplyScalar(triArea / 3)
      );
    }
  }

  // Detect paper overlap (stacked layers increase durability!) & severe self-intersection
  let overlapCount = 0;
  let severeClip = false;
  for (let i = 0; i < faceCenters.length; i++) {
    for (let j = i + 1; j < faceCenters.length; j++) {
      const d = faceCenters[i].distanceTo(faceCenters[j]);
      if (d < 0.04) {
        severeClip = true;
        overlapCount++;
      } else if (d < 0.28) {
        overlapCount++;
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.computeVertexNormals();

  // Build crease line geometry (fold lines + outer polygon edges for crisp origami look)
  const edgePositions: number[] = [];
  for (const poly of polys) {
    const n = poly.verts.length;
    for (let i = 0; i < n; i++) {
      const a = poly.verts[i].pos;
      const b = poly.verts[(i + 1) % n].pos;
      edgePositions.push(a.x, a.y + 0.002, a.z, b.x, b.y + 0.002, b.z);
    }
  }
  const creaseGeometry = new THREE.BufferGeometry();
  creaseGeometry.setAttribute('position', new THREE.Float32BufferAttribute(edgePositions, 3));

  const centroid = totalArea > EPS ? centroidSum.divideScalar(totalArea) : new THREE.Vector3();

  return {
    sheetId: sheet.id,
    geometry,
    creaseGeometry,
    bounds,
    area: totalArea,
    faceCount: polys.length,
    overlapCount,
    selfIntersectWarning: severeClip
      ? `「${sheet.name}」で紙の強い重なり/貫通を検出（折り角度を調整推奨）`
      : null,
    centroid,
  };
}

export function createPaperMaterial(
  colorHex: string,
  paperTypeId: OrigamiSheet['paperType']
): THREE.MeshStandardMaterial {
  const spec = PAPER_TYPES[paperTypeId] ?? PAPER_TYPES.normal;
  const textures = getTextures();
  const map = spec.textureKey === 'cardboard' ? textures.cardboard : textures.paper_washi;
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(colorHex),
    map,
    roughness: spec.roughness,
    metalness: spec.metalness,
    transparent: spec.opacity < 0.99,
    opacity: spec.opacity,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
}

export function buildOrigamiModel(
  blueprint: OrigamiBlueprint,
  transformT = 0,
  brokenSheetIds?: Set<string>
): BuiltOrigamiModel {
  const group = new THREE.Group();
  const sheetMeshes = new Map<string, THREE.Mesh>();
  const sheetCreases = new Map<string, THREE.LineSegments>();
  const sheetResults: SheetGeometryResult[] = [];
  const totalBounds = new THREE.Box3();
  const warnings: string[] = [];

  let totalArea = 0;
  let totalFolds = 0;
  let overlapScore = 0;

  const creaseMat = new THREE.LineBasicMaterial({
    color: 0x3a3026,
    transparent: true,
    opacity: 0.42,
  });

  for (const sheet of blueprint.sheets) {
    const res = buildSheetGeometry(sheet, transformT);
    sheetResults.push(res);
    totalArea += res.area;
    totalFolds += sheet.folds.length;
    overlapScore += res.overlapCount;
    if (res.selfIntersectWarning) warnings.push(res.selfIntersectWarning);

    const sheetGroup = new THREE.Group();
    sheetGroup.name = `sheet_${sheet.id}`;
    sheetGroup.position.set(sheet.offset[0], sheet.offset[1], sheet.offset[2]);
    sheetGroup.rotation.set(sheet.rotation[0], sheet.rotation[1], sheet.rotation[2]);

    const mat = createPaperMaterial(sheet.color, sheet.paperType);
    const mesh = new THREE.Mesh(res.geometry, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.sheetId = sheet.id;

    const lines = new THREE.LineSegments(res.creaseGeometry, creaseMat);
    lines.userData.sheetId = sheet.id;

    if (brokenSheetIds?.has(sheet.id)) {
      mesh.visible = false;
      lines.visible = false;
    }

    sheetGroup.add(mesh);
    sheetGroup.add(lines);
    group.add(sheetGroup);

    sheetMeshes.set(sheet.id, mesh);
    sheetCreases.set(sheet.id, lines);

    sheetGroup.updateMatrixWorld(true);
    const worldBox = res.bounds.clone().applyMatrix4(sheetGroup.matrixWorld);
    if (!worldBox.isEmpty()) {
      totalBounds.union(worldBox);
    }
  }

  // Ground the model so its lowest point sits at y = 0.05
  if (!totalBounds.isEmpty()) {
    const minY = totalBounds.min.y;
    group.position.y = -minY + 0.05;
  }

  return {
    group,
    sheetMeshes,
    sheetCreases,
    sheetResults,
    totalBounds,
    totalArea,
    totalFolds,
    overlapScore,
    warnings,
  };
}

/**
 * Fast in-place update of an existing BuiltOrigamiModel when transformT animates.
 * Disposes old geometries cleanly to prevent memory leaks.
 */
export function updateOrigamiModelTransform(
  model: BuiltOrigamiModel,
  blueprint: OrigamiBlueprint,
  transformT: number
): void {
  for (const sheet of blueprint.sheets) {
    const hasHinge = sheet.folds.some((f) => f.isHinge);
    if (!hasHinge) continue;
    const mesh = model.sheetMeshes.get(sheet.id);
    const lines = model.sheetCreases.get(sheet.id);
    if (!mesh || !lines) continue;
    const res = buildSheetGeometry(sheet, transformT);
    mesh.geometry.dispose();
    mesh.geometry = res.geometry;
    lines.geometry.dispose();
    lines.geometry = res.creaseGeometry;
  }
}

export function disposeOrigamiModel(model: BuiltOrigamiModel): void {
  model.group.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
      else obj.material.dispose();
    } else if (obj instanceof THREE.LineSegments) {
      obj.geometry.dispose();
    }
  });
}
