import { ChalkCompositeKind, ChalkNotebookEntry, ChalkShapeKind } from '../types';

export interface Point2D {
  x: number;
  z: number;
}

export interface ChalkShapeMeta {
  kind: ChalkShapeKind;
  name: string;
  jpName: string;
  icon: string;
  cost: number;
  color: string;
  colorHex: number;
  shortDesc: string;
}

export const CHALK_SHAPES: Record<ChalkShapeKind, ChalkShapeMeta> = {
  circle: {
    kind: 'circle',
    name: 'CIRCLE',
    jpName: '円',
    icon: '⭕',
    cost: 20,
    color: '#e2e8f0',
    colorHex: 0xf8fafc,
    shortDesc: '敵の閉じ込め（2秒・半径最大3m・破壊可）',
  },
  triangle: {
    kind: 'triangle',
    name: 'TRIANGLE',
    jpName: '三角形',
    icon: '△',
    cost: 20,
    color: '#fef08a',
    colorHex: 0xfef08a,
    shortDesc: '0.25秒後トゲ出現（28ダメ）',
  },
  square: {
    kind: 'square',
    name: 'SQUARE',
    jpName: '四角形',
    icon: '□',
    cost: 25,
    color: '#86efac',
    colorHex: 0x86efac,
    shortDesc: '防御壁を生成（HP45・10秒）',
  },
  arrow: {
    kind: 'arrow',
    name: 'ARROW',
    jpName: '矢印',
    icon: '➡',
    cost: 15,
    color: '#7dd3fc',
    colorHex: 0x7dd3fc,
    shortDesc: '触れたキャラを約5m移動・敵に10ダメ（各1回）',
  },
  star: {
    kind: 'star',
    name: 'STAR',
    jpName: '星',
    icon: '★',
    cost: 30,
    color: '#fde047',
    colorHex: 0xfde047,
    shortDesc: '0.4秒後大爆発（34ダメ・半径3.5m）',
  },
  cross: {
    kind: 'cross',
    name: 'CROSS',
    jpName: 'バツ',
    icon: '✕',
    cost: 15,
    color: '#fca5a5',
    colorHex: 0xfca5a5,
    shortDesc: '設置物に40ダメ／敵に20ダメ',
  },
};

export const CHALK_SHAPE_LIST: ChalkShapeKind[] = ['circle', 'triangle', 'square', 'arrow', 'star', 'cross'];

export interface ChalkCompositeMeta {
  kind: ChalkCompositeKind;
  jpName: string;
  icon: string;
  pair: [ChalkShapeKind, ChalkShapeKind];
  cost: number;
  color: string;
  colorHex: number;
  shortDesc: string;
}

export const CHALK_COMPOSITES: Record<ChalkCompositeKind, ChalkCompositeMeta> = {
  spike_prison: {
    kind: 'spike_prison',
    jpName: 'トゲの牢獄',
    icon: '⭕△',
    pair: ['circle', 'triangle'],
    cost: 32,
    color: '#fde047',
    colorHex: 0xfde047,
    shortDesc: '円の内部に2連トゲを生成して閉じ込め攻撃',
  },
  blast_guide: {
    kind: 'blast_guide',
    jpName: '爆発誘導',
    icon: '➡★',
    pair: ['arrow', 'star'],
    cost: 36,
    color: '#38bdf8',
    colorHex: 0x38bdf8,
    shortDesc: '矢印で敵を先の爆発地点へ飛ばして大爆発',
  },
  destroy_wall: {
    kind: 'destroy_wall',
    jpName: '破壊防壁',
    icon: '□✕',
    pair: ['square', 'cross'],
    cost: 32,
    color: '#f87171',
    colorHex: 0xf87171,
    shortDesc: '周囲の敵設置物を破壊する衝撃波付きの強化防壁',
  },
  siege_blast: {
    kind: 'siege_blast',
    jpName: '包囲爆発',
    icon: '⭕★',
    pair: ['circle', 'star'],
    cost: 40,
    color: '#fb923c',
    colorHex: 0xfb923c,
    shortDesc: '円の内側で3連の時間差爆発を発生させる',
  },
};

export function resolveChalkComposite(a: ChalkShapeKind, b: ChalkShapeKind): ChalkCompositeKind | null {
  if (a === b) return null;
  const pair = new Set<ChalkShapeKind>([a, b]);
  if (pair.has('circle') && pair.has('triangle')) return 'spike_prison';
  if (pair.has('arrow') && pair.has('star')) return 'blast_guide';
  if (pair.has('square') && pair.has('cross')) return 'destroy_wall';
  if (pair.has('circle') && pair.has('star')) return 'siege_blast';
  return null;
}

export function createDefaultChalkNotebook(): ChalkNotebookEntry[] {
  return [
    { id: 'nb_1', shape: 'circle', radius: 2.5, angle: 0 },
    { id: 'nb_2', shape: 'triangle', radius: 2.3, angle: 0 },
    { id: 'nb_3', shape: 'square', radius: 2.1, angle: 0 },
    { id: 'nb_4', shape: 'arrow', radius: 1.8, angle: -Math.PI * 0.5 },
    { id: 'nb_5', shape: 'star', radius: 3.3, angle: 0 },
    { id: 'nb_6', shape: 'cross', radius: 2.5, angle: 0 },
  ];
}

export function sanitizeChalkNotebook(raw: unknown): ChalkNotebookEntry[] {
  const defaults = createDefaultChalkNotebook();
  if (!Array.isArray(raw) || raw.length === 0) return defaults;
  const validShapes = new Set<ChalkShapeKind>(CHALK_SHAPE_LIST);
  const out: ChalkNotebookEntry[] = [];
  for (let i = 0; i < Math.min(6, raw.length); i++) {
    const item = raw[i] as Partial<ChalkNotebookEntry> | null;
    if (!item || typeof item !== 'object') continue;
    const shape: ChalkShapeKind = validShapes.has(item.shape as ChalkShapeKind)
      ? (item.shape as ChalkShapeKind)
      : defaults[out.length % defaults.length].shape;
    const radius = Number.isFinite(item.radius)
      ? Math.max(1.2, Math.min(3.5, Number(item.radius)))
      : defaults[out.length % defaults.length].radius;
    const angle = Number.isFinite(item.angle) ? Number(item.angle) : 0;
    const label = typeof item.label === 'string' && item.label.trim().length > 0 ? item.label.trim().slice(0, 12) : undefined;
    out.push({
      id: typeof item.id === 'string' && item.id ? item.id : `nb_${out.length + 1}`,
      shape,
      radius: Math.round(radius * 10) / 10,
      angle,
      label,
    });
  }
  while (out.length < 6) {
    out.push({ ...defaults[out.length] });
  }
  return out;
}

export interface RecognizedShapeResult {
  shape: ChalkShapeKind | null;
  confidence: number;
  centerX: number;
  centerZ: number;
  radius: number;
  dirX: number;
  dirZ: number;
  points: Point2D[];
}

export function pathLength(pts: Point2D[]): number {
  let len = 0;
  for (let i = 1; i < pts.length; i++) {
    len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z);
  }
  return len;
}

/** Uniformly resample a polyline to N points */
export function resamplePath(pts: Point2D[], n: number): Point2D[] {
  if (pts.length === 0) return [];
  if (pts.length === 1) return Array.from({ length: n }, () => ({ ...pts[0] }));
  const total = pathLength(pts);
  if (total < 1e-4) return Array.from({ length: n }, () => ({ ...pts[0] }));
  const step = total / Math.max(1, n - 1);
  const out: Point2D[] = [{ ...pts[0] }];
  let accum = 0;
  let prev = { ...pts[0] };
  for (let i = 1; i < pts.length; i++) {
    let cur = pts[i];
    let d = Math.hypot(cur.x - prev.x, cur.z - prev.z);
    while (accum + d >= step && out.length < n) {
      const t = (step - accum) / Math.max(1e-6, d);
      const nx = prev.x + (cur.x - prev.x) * t;
      const nz = prev.z + (cur.z - prev.z) * t;
      const np = { x: nx, z: nz };
      out.push(np);
      prev = np;
      d = Math.hypot(cur.x - prev.x, cur.z - prev.z);
      accum = 0;
    }
    accum += d;
    prev = cur;
  }
  while (out.length < n) out.push({ ...pts[pts.length - 1] });
  return out;
}

/** Moving-average smoothing preserving endpoints */
export function smoothPath(pts: Point2D[], passes = 2): Point2D[] {
  if (pts.length <= 2) return pts.map((p) => ({ ...p }));
  let cur = pts.map((p) => ({ ...p }));
  for (let p = 0; p < passes; p++) {
    const next: Point2D[] = [{ ...cur[0] }];
    for (let i = 1; i < cur.length - 1; i++) {
      next.push({
        x: cur[i - 1].x * 0.25 + cur[i].x * 0.5 + cur[i + 1].x * 0.25,
        z: cur[i - 1].z * 0.25 + cur[i].z * 0.5 + cur[i + 1].z * 0.25,
      });
    }
    next.push({ ...cur[cur.length - 1] });
    cur = next;
  }
  return cur;
}

/** Simplify and smooth a freehand chalk line for Skill 1 (clamped to maxLen meters) */
export function simplifyChalkLine(raw: Point2D[], maxLen = 12.0): Point2D[] {
  if (raw.length < 2) return raw.map((p) => ({ ...p }));
  // Decimate points closer than 0.35m and clamp cumulative length to maxLen
  const filtered: Point2D[] = [{ ...raw[0] }];
  let total = 0;
  for (let i = 1; i < raw.length; i++) {
    const last = filtered[filtered.length - 1];
    const dx = raw[i].x - last.x;
    const dz = raw[i].z - last.z;
    const d = Math.hypot(dx, dz);
    if (d < 0.35 && i < raw.length - 1) continue;
    if (total + d > maxLen) {
      const rem = maxLen - total;
      if (rem > 0.15) {
        filtered.push({ x: last.x + (dx / d) * rem, z: last.z + (dz / d) * rem });
      }
      break;
    }
    filtered.push({ ...raw[i] });
    total += d;
  }
  if (filtered.length < 2) return filtered;
  const smoothed = smoothPath(filtered, 2);
  const segCount = Math.max(2, Math.min(20, Math.ceil(pathLength(smoothed) / 0.75) + 1));
  return resamplePath(smoothed, segCount);
}

/** Check if two 2D segments intersect */
function segmentsIntersect(a1: Point2D, a2: Point2D, b1: Point2D, b2: Point2D): Point2D | null {
  const dx1 = a2.x - a1.x;
  const dz1 = a2.z - a1.z;
  const dx2 = b2.x - b1.x;
  const dz2 = b2.z - b1.z;
  const denom = dx1 * dz2 - dz1 * dx2;
  if (Math.abs(denom) < 1e-6) return null;
  const t = ((b1.x - a1.x) * dz2 - (b1.z - a1.z) * dx2) / denom;
  const u = ((b1.x - a1.x) * dz1 - (b1.z - a1.z) * dx1) / denom;
  if (t >= -0.08 && t <= 1.08 && u >= -0.08 && u <= 1.08) {
    return { x: a1.x + t * dx1, z: a1.z + t * dz1 };
  }
  return null;
}

/** Count significant sharp corners in a resampled polyline */
function countSharpCorners(pts: Point2D[], angleThreshRad: number, closed: boolean): number {
  const n = pts.length;
  if (n < 5) return 0;
  const step = Math.max(2, Math.floor(n / 16));
  const cornerIndices: number[] = [];
  const startI = closed ? 0 : step;
  const endI = closed ? n : n - step;
  for (let i = startI; i < endI; i++) {
    const prev = pts[(i - step + n) % n];
    const cur = pts[i];
    const next = pts[(i + step) % n];
    const v1x = cur.x - prev.x;
    const v1z = cur.z - prev.z;
    const v2x = next.x - cur.x;
    const v2z = next.z - cur.z;
    const l1 = Math.hypot(v1x, v1z);
    const l2 = Math.hypot(v2x, v2z);
    if (l1 < 1e-4 || l2 < 1e-4) continue;
    const dot = Math.max(-1, Math.min(1, (v1x * v2x + v1z * v2z) / (l1 * l2)));
    const turn = Math.acos(dot);
    if (turn >= angleThreshRad) {
      if (cornerIndices.length === 0 || i - cornerIndices[cornerIndices.length - 1] > step * 1.4) {
        cornerIndices.push(i);
      }
    }
  }
  // Avoid double-counting wrap-around corner near 0 and n-1
  if (closed && cornerIndices.length >= 2) {
    const first = cornerIndices[0];
    const last = cornerIndices[cornerIndices.length - 1];
    if (n - last + first <= step * 1.5) {
      cornerIndices.pop();
    }
  }
  return cornerIndices.length;
}

/** Count self-intersections along a single stroke */
function countSelfIntersections(pts: Point2D[]): number {
  let count = 0;
  for (let i = 0; i < pts.length - 3; i++) {
    for (let j = i + 2; j < pts.length - 1; j++) {
      if (i === 0 && j === pts.length - 2) continue;
      if (segmentsIntersect(pts[i], pts[i + 1], pts[j], pts[j + 1])) {
        count++;
      }
    }
  }
  return count;
}

/**
 * Recognize one of CHALK's 6 shapes from 1 or more drawn strokes in world XZ coordinates.
 * Works reliably for messy mouse & touch drawings at any scale or rotation.
 */
export function recognizeChalkShape(strokes: Point2D[][]): RecognizedShapeResult {
  const validStrokes = strokes.filter((s) => s.length >= 2 && pathLength(s) >= 0.35);
  const empty: RecognizedShapeResult = {
    shape: null,
    confidence: 0,
    centerX: 0,
    centerZ: 0,
    radius: 1.5,
    dirX: 0,
    dirZ: -1,
    points: [],
  };
  if (validStrokes.length === 0) return empty;

  const allPts = validStrokes.flat();
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const p of allPts) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.z < minZ) minZ = p.z;
    if (p.z > maxZ) maxZ = p.z;
  }
  const bboxW = Math.max(0.05, maxX - minX);
  const bboxH = Math.max(0.05, maxZ - minZ);
  const diag = Math.hypot(bboxW, bboxH);
  if (diag < 0.55) return empty;

  const centerX = (minX + maxX) * 0.5;
  const centerZ = (minZ + maxZ) * 0.5;
  const radius = Math.max(1.0, Math.min(3.0, Math.max(bboxW, bboxH) * 0.5));

  // --- MULTI-STROKE RECOGNITION (2+ strokes: CROSS or ARROW or STAR) ---
  if (validStrokes.length >= 2) {
    const s1 = validStrokes[0];
    const s2 = validStrokes[1];
    const a1 = s1[0];
    const a2 = s1[s1.length - 1];
    const b1 = s2[0];
    const b2 = s2[s2.length - 1];

    const len1 = pathLength(s1);
    const len2 = pathLength(s2);
    const chord1 = Math.hypot(a2.x - a1.x, a2.z - a1.z);
    const chord2 = Math.hypot(b2.x - b1.x, b2.z - b1.z);
    const straight1 = chord1 / Math.max(1e-4, len1);
    const straight2 = chord2 / Math.max(1e-4, len2);

    // Check if stroke 2 is a V-shaped arrowhead near one end of stroke 1 (2-stroke ARROW!)
    const s2Mid = s2[Math.floor(s2.length * 0.5)];
    const distMidToA2 = Math.hypot(s2Mid.x - a2.x, s2Mid.z - a2.z);
    const distMidToA1 = Math.hypot(s2Mid.x - a1.x, s2Mid.z - a1.z);
    const isArrowHeadV = straight1 > 0.72 && straight2 < 0.78 && (distMidToA2 < diag * 0.42 || distMidToA1 < diag * 0.42);
    if (isArrowHeadV) {
      const tip = distMidToA2 <= distMidToA1 ? a2 : a1;
      const tail = distMidToA2 <= distMidToA1 ? a1 : a2;
      const dx = tip.x - tail.x;
      const dz = tip.z - tail.z;
      const dl = Math.hypot(dx, dz) || 1;
      return {
        shape: 'arrow',
        confidence: 0.9,
        centerX,
        centerZ,
        radius,
        dirX: dx / dl,
        dirZ: dz / dl,
        points: allPts,
      };
    }

    // Check 2-stroke CROSS (two roughly straight strokes intersecting near their middles)
    if (validStrokes.length === 2 && straight1 > 0.68 && straight2 > 0.68) {
      const inter = segmentsIntersect(a1, a2, b1, b2);
      if (inter) {
        const v1x = (a2.x - a1.x) / Math.max(1e-4, chord1);
        const v1z = (a2.z - a1.z) / Math.max(1e-4, chord1);
        const v2x = (b2.x - b1.x) / Math.max(1e-4, chord2);
        const v2z = (b2.z - b1.z) / Math.max(1e-4, chord2);
        const absDot = Math.abs(v1x * v2x + v1z * v2z);
        if (absDot < 0.78) {
          return {
            shape: 'cross',
            confidence: 0.92,
            centerX: inter.x,
            centerZ: inter.z,
            radius: Math.max(1.2, Math.min(2.6, diag * 0.45)),
            dirX: v1x,
            dirZ: v1z,
            points: allPts,
          };
        }
      }
    }

    // 3+ strokes or intersecting multi-strokes -> STAR or CROSS
    if (validStrokes.length >= 3) {
      return {
        shape: validStrokes.length >= 4 ? 'star' : 'cross',
        confidence: 0.75,
        centerX,
        centerZ,
        radius,
        dirX: 0,
        dirZ: -1,
        points: allPts,
      };
    }
  }

  // --- SINGLE-STROKE RECOGNITION ---
  const raw = validStrokes[0];
  const smoothed = smoothPath(raw, 2);
  const pts = resamplePath(smoothed, 48);
  const totalLen = pathLength(pts);
  const startPt = pts[0];
  const endPt = pts[pts.length - 1];
  const endDist = Math.hypot(endPt.x - startPt.x, endPt.z - startPt.z);
  const closedRatio = endDist / Math.max(1e-4, diag);
  const isClosed = closedRatio < 0.48;

  // Radial statistics from center
  let sumR = 0;
  const radii: number[] = [];
  for (const p of pts) {
    const r = Math.hypot(p.x - centerX, p.z - centerZ);
    radii.push(r);
    sumR += r;
  }
  const meanR = sumR / pts.length;
  let varR = 0;
  for (const r of radii) {
    varR += (r - meanR) * (r - meanR);
  }
  const stdR = Math.sqrt(varR / pts.length);
  const radialCV = stdR / Math.max(1e-4, meanR); // low for circle (~0.05-0.16), higher for triangle/square/star

  // Self intersections (very high for 5-point star drawn in one stroke!)
  const selfIntersections = countSelfIntersections(resamplePath(smoothed, 28));

  // Count sharp corners
  const corners = countSharpCorners(pts, Math.PI * 0.27, isClosed);

  // 1. STAR: high self-intersections (>= 2) OR closed with >= 5 sharp corners & high path/diag ratio
  const pathToDiag = totalLen / Math.max(1e-4, diag);
  if (selfIntersections >= 2 || (isClosed && corners >= 5 && pathToDiag > 2.95) || (corners >= 7 && pathToDiag > 3.2)) {
    return {
      shape: 'star',
      confidence: 0.88,
      centerX,
      centerZ,
      radius: Math.max(1.5, Math.min(3.5, radius)),
      dirX: 0,
      dirZ: -1,
      points: pts,
    };
  }

  // 2. OPEN STROKE -> ARROW (e.g. straight shaft with barb, or chevron '>', or directional stroke)
  if (!isClosed) {
    // Check if stroke is a single-stroke arrow or chevron
    // Find the point farthest from startPt (often the tip of a single-stroke arrow)
    let farthestIdx = pts.length - 1;
    let maxDist = 0;
    for (let i = 1; i < pts.length; i++) {
      const d = Math.hypot(pts[i].x - startPt.x, pts[i].z - startPt.z);
      if (d > maxDist) {
        maxDist = d;
        farthestIdx = i;
      }
    }
    const tipPt = pts[farthestIdx];
    // Direction from start to farthest point (or start to end if monotonic)
    const dirTarget = farthestIdx >= pts.length * 0.45 ? tipPt : endPt;
    const dx = dirTarget.x - startPt.x;
    const dz = dirTarget.z - startPt.z;
    const dl = Math.hypot(dx, dz);
    if (dl > 0.45) {
      return {
        shape: 'arrow',
        confidence: 0.82,
        centerX,
        centerZ,
        radius,
        dirX: dx / dl,
        dirZ: dz / dl,
        points: pts,
      };
    }
    return empty;
  }

  // 3. CLOSED STROKE -> CIRCLE vs TRIANGLE vs SQUARE
  // Compute signed area & perimeter-to-area compactness (isoperimetric quotient = 4*pi*A / P^2)
  // Circle ~ 1.0, Square ~ 0.785, Equilateral Triangle ~ 0.604
  let area2 = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    area2 += a.x * b.z - b.x * a.z;
  }
  const polyArea = Math.abs(area2) * 0.5;
  const closedPerim = totalLen + endDist;
  const compactness = (4 * Math.PI * polyArea) / Math.max(1e-4, closedPerim * closedPerim);

  // Circle: low radial variation, high compactness, few sharp corners (0..2)
  if (radialCV < 0.175 && compactness > 0.74 && corners <= 2) {
    return {
      shape: 'circle',
      confidence: 0.9,
      centerX,
      centerZ,
      radius: Math.max(1.2, Math.min(3.0, meanR)),
      dirX: 0,
      dirZ: -1,
      points: pts,
    };
  }

  // Triangle: 3 corners (or 2..3 with lower compactness ~0.48..0.72)
  if (corners === 3 || (corners <= 3 && compactness < 0.71)) {
    return {
      shape: 'triangle',
      confidence: 0.85,
      centerX,
      centerZ,
      radius: Math.max(1.3, Math.min(2.8, radius)),
      dirX: 0,
      dirZ: -1,
      points: pts,
    };
  }

  // Square: 4 corners (or 4..5 with rectangular compactness)
  if (corners === 4 || (corners >= 4 && compactness >= 0.62 && compactness <= 0.86)) {
    return {
      shape: 'square',
      confidence: 0.85,
      centerX,
      centerZ,
      radius: Math.max(1.4, Math.min(2.8, radius)),
      dirX: 0,
      dirZ: -1,
      points: pts,
    };
  }

  // Fallback closed-shape disambiguation by compactness + radialCV
  if (radialCV < 0.21 && compactness > 0.72) {
    return {
      shape: 'circle',
      confidence: 0.72,
      centerX,
      centerZ,
      radius: Math.max(1.2, Math.min(3.0, meanR)),
      dirX: 0,
      dirZ: -1,
      points: pts,
    };
  }
  if (compactness < 0.68) {
    return {
      shape: 'triangle',
      confidence: 0.7,
      centerX,
      centerZ,
      radius: Math.max(1.3, Math.min(2.8, radius)),
      dirX: 0,
      dirZ: -1,
      points: pts,
    };
  }
  return {
    shape: 'square',
    confidence: 0.7,
    centerX,
    centerZ,
    radius: Math.max(1.4, Math.min(2.8, radius)),
    dirX: 0,
    dirZ: -1,
    points: pts,
  };
}
