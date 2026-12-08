import * as THREE from 'three';
import {
  AbilityId,
  AbilityLoadout,
  OrigamiBlueprint,
  PAPER_TYPES,
  PART_LABELS,
  PartCategoryId,
  RecognitionReport,
  RecognizedPart,
  VehicleClassId,
  VehicleStats,
} from '../types';
import { buildSheetGeometry } from './meshEngine';

export interface RecognitionPayload {
  blueprintId: string;
  sheetCount: number;
  foldCount: number;
  totalArea: number;
  overlapScore: number;
  hingeCount: number;
  boundingBox: { w: number; h: number; d: number };
  sheetSummaries: Array<{
    sheetId: string;
    name: string;
    paperType: string;
    area: number;
    foldCount: number;
    hasHinge: boolean;
    center: [number, number, number];
    size: [number, number, number];
  }>;
}

/**
 * Pluggable AI adapter interface.
 * External vision/LLM APIs (e.g. Gemini) can implement this interface on a backend proxy
 * without exposing API keys to the browser. By default, LocalGeometricRecognizer is used
 * and honestly identifies itself as local geometric recognition.
 */
export interface OrigamiRecognitionAdapter {
  readonly engineName: string;
  analyze(blueprint: OrigamiBlueprint): RecognitionReport;
}

function classifySheetPart(
  sheetIdx: number,
  sheetCount: number,
  center: THREE.Vector3,
  size: THREE.Vector3,
  overallSize: THREE.Vector3,
  foldCount: number,
  hasHinge: boolean,
  paperType: string,
  overlapCount: number,
  sheetName: string
): { category: PartCategoryId; confidence: number; candidates: PartCategoryId[] } {
  const candidates: PartCategoryId[] = [];
  const lower = sheetName.toLowerCase();

  // Position-relative heuristics (shape + attachment position + relation to center)
  const isLateral = Math.abs(center.x) > Math.max(0.42, overallSize.x * 0.22);
  const isFront = center.z < -Math.max(0.24, overallSize.z * 0.14);
  const isRear = center.z > Math.max(0.35, overallSize.z * 0.2);
  const isTop = center.y > Math.max(0.26, overallSize.y * 0.22);
  const isBottom = center.y < -0.05 || center.y < Math.min(0.14, overallSize.y * 0.15);
  const isFlatWide = size.x > size.y * 1.45 && size.z > 0.35;
  const isTall = size.y > size.x * 1.2 && size.y > size.z * 0.9;
  const isLongForward = size.z > size.x * 1.2 && size.z > size.y * 0.9;

  // Center primary sheet is usually the hull/body
  if (sheetIdx === 0 && !isLateral && !isTop) {
    if (size.x > 2.4 && size.z > 1.6 && foldCount >= 2 && sheetCount === 1) {
      return {
        category: 'wing',
        confidence: 0.86,
        candidates: ['wing', 'body', 'float'],
      };
    }
    return {
      category: 'body',
      confidence: 0.93,
      candidates: ['body', 'armor', 'hydro'],
    };
  }

  if (isBottom && isLateral) {
    if (size.z > size.x * 1.25) {
      candidates.push('caterpillar', 'wheel', 'hydro');
      return { category: 'caterpillar', confidence: 0.88, candidates };
    }
    candidates.push('wheel', 'leg', 'caterpillar');
    return { category: 'wheel', confidence: 0.82, candidates };
  }

  if (hasHinge && foldCount >= 2 && isLateral && isFlatWide) {
    return {
      category: 'wing',
      confidence: 0.88,
      candidates: ['wing', 'hinge', 'shield'],
    };
  }

  if (isLateral && isFlatWide && !isBottom) {
    candidates.push('wing', 'armor', 'shield');
    return { category: 'wing', confidence: 0.87, candidates };
  }

  if (isTop && (isFront || isLongForward)) {
    candidates.push('turret', 'shooter', 'armor');
    return { category: 'turret', confidence: 0.85, candidates };
  }

  if (isFront && isLongForward) {
    candidates.push('shooter', 'turret', 'claw');
    return { category: 'shooter', confidence: 0.84, candidates };
  }

  if (isFront && overlapCount >= 2) {
    candidates.push('armor', 'shield', 'body');
    return { category: 'armor', confidence: 0.82, candidates };
  }

  if (isRear && isTall) {
    candidates.push('tailfin', 'tail', 'thruster');
    return { category: 'tailfin', confidence: 0.86, candidates };
  }

  if (isRear && isLongForward) {
    candidates.push('tail', 'thruster', 'tailfin');
    return { category: 'tail', confidence: 0.81, candidates };
  }

  if (isBottom && isLateral) {
    if (size.z > size.x * 1.3) {
      candidates.push('caterpillar', 'wheel', 'hydro');
      return { category: 'caterpillar', confidence: 0.84, candidates };
    }
    candidates.push('wheel', 'leg', 'caterpillar');
    return { category: 'wheel', confidence: 0.8, candidates };
  }

  if (isBottom && (paperType === 'foil' || paperType === 'waterproof')) {
    candidates.push('hydro', 'float', 'bombbay');
    return { category: 'hydro', confidence: 0.83, candidates };
  }

  if (isBottom && !isLateral && size.x * size.z > 0.45) {
    candidates.push('bombbay', 'hydro', 'armor');
    return { category: 'bombbay', confidence: 0.78, candidates };
  }

  if (isTall && isLateral) {
    candidates.push('arm', 'shield', 'leg');
    return { category: 'arm', confidence: 0.79, candidates };
  }

  if (isTall && isBottom) {
    candidates.push('leg', 'spring', 'wheel');
    return { category: 'leg', confidence: 0.8, candidates };
  }

  if (hasHinge) {
    candidates.push('hinge', 'shield', 'wing');
    return { category: 'hinge', confidence: 0.82, candidates };
  }

  if (lower.includes('翼') || lower.includes('wing')) {
    return { category: 'wing', confidence: 0.75, candidates: ['wing', 'tailfin', 'decor'] };
  }

  return {
    category: overlapCount >= 2 ? 'armor' : 'decor',
    confidence: 0.68,
    candidates: ['armor', 'shooter', 'shield', 'decor', 'unknown'],
  };
}

function classifyVehicle(
  parts: RecognizedPart[],
  overallSize: THREE.Vector3,
  hingeCount: number,
  waterRatio: number
): VehicleClassId {
  const counts = new Map<PartCategoryId, number>();
  for (const p of parts) {
    counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
  }
  const has = (c: PartCategoryId) => (counts.get(c) ?? 0) > 0;

  const hasFlight = has('wing') || has('propeller') || has('thruster') || has('float');
  const hasGround = has('wheel') || has('caterpillar') || has('leg');
  const hasWeapons = has('turret') || has('shooter');
  const hasBomb = has('bombbay');
  const hasBio = has('tail') || has('claw');
  const hasMecha = has('arm') && has('leg');
  const hasWater = has('hydro') || waterRatio > 0.6;

  if (hingeCount >= 2 && hasFlight && hasGround) return 'transform';
  if (hasFlight && hasGround && hasWeapons) return 'hybrid';
  if (hasWater && hasGround) return 'amphibious';
  if (hasWater && overallSize.z > 2.2) return 'battleship';
  if (hasFlight && hasBomb) return 'bomber';
  if (hasFlight && hasBio) return 'animal';
  if (hasFlight && (has('tailfin') || overallSize.x > 1.8)) return 'fighter';
  if (hasMecha || (has('arm') && overallSize.y > 1.4)) return 'robot';
  if ((has('caterpillar') || has('wheel')) && hasWeapons) return 'tank';
  if (has('armor') && (counts.get('armor') ?? 0) >= 2 && overallSize.x * overallSize.z > 4.2) {
    return 'fortress';
  }
  if (hasBio) return 'animal';
  if (hingeCount >= 1) return 'transform';
  if (hasFlight) return 'fighter';
  if (hasWeapons) return 'tank';
  return 'unknown';
}

export function suggestDefaultLoadout(
  vehicleClass: VehicleClassId,
  parts: RecognizedPart[]
): AbilityLoadout {
  const has = (c: PartCategoryId) => parts.some((p) => p.category === c);

  let normal: AbilityId = 'paper_shot';
  let special: AbilityId = 'armor_charge';
  let skillQ: AbilityId = 'turbo_boost';
  let skillE: AbilityId = 'scrap_repair';

  if (vehicleClass === 'tank' || has('turret')) {
    normal = 'cannon_shell';
    special = 'armor_charge';
    skillQ = 'shield_guard';
    skillE = 'armor_shed';
  } else if (vehicleClass === 'fighter') {
    normal = 'rapid_dart';
    special = 'wing_dive';
    skillQ = 'turbo_boost';
    skillE = 'scrap_repair';
  } else if (vehicleClass === 'bomber' || has('bombbay')) {
    normal = 'paper_shot';
    special = 'bomb_drop';
    skillQ = 'turbo_boost';
    skillE = 'shield_guard';
  } else if (vehicleClass === 'robot') {
    normal = 'melee_punch';
    special = 'armor_charge';
    skillQ = 'shield_guard';
    skillE = 'spring_leap';
  } else if (vehicleClass === 'animal' || has('claw')) {
    normal = 'claw_slash';
    special = 'dragon_breath';
    skillQ = 'turbo_boost';
    skillE = 'spring_leap';
  }

  return { normal, special, skillQ, skillE };
}

export class LocalGeometricRecognizer implements OrigamiRecognitionAdapter {
  public readonly engineName = 'ローカル形状認識エンジン (AI連携スロット対応)';

  public analyze(blueprint: OrigamiBlueprint): RecognitionReport {
    const warnings: string[] = [];
    const totalBox = new THREE.Box3();
    let totalArea = 0;
    let totalFolds = 0;
    let overlapScore = 0;
    let hingeCount = 0;

    let weightedHpMult = 0;
    let weightedWeightMult = 0;
    let weightedFlex = 0;
    let weightedWater = 0;
    let weightedCostMult = 0;

    const sheetMeta: Array<{
      sheet: OrigamiBlueprint['sheets'][number];
      center: THREE.Vector3;
      size: THREE.Vector3;
      area: number;
      overlap: number;
      hasHinge: boolean;
    }> = [];

    for (const sheet of blueprint.sheets) {
      const res = buildSheetGeometry(sheet, 0);
      if (res.selfIntersectWarning) warnings.push(res.selfIntersectWarning);

      const mat4 = new THREE.Matrix4().compose(
        new THREE.Vector3(...sheet.offset),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(...sheet.rotation)),
        new THREE.Vector3(1, 1, 1)
      );
      const wb = res.bounds.clone().applyMatrix4(mat4);
      if (!wb.isEmpty()) totalBox.union(wb);

      const center = new THREE.Vector3();
      const size = new THREE.Vector3();
      wb.getCenter(center);
      wb.getSize(size);

      const hasHinge = sheet.folds.some((f) => f.isHinge);
      if (hasHinge) hingeCount += sheet.folds.filter((f) => f.isHinge).length;

      const area = Math.max(0.15, res.area);
      const spec = PAPER_TYPES[sheet.paperType] ?? PAPER_TYPES.normal;

      totalArea += area;
      totalFolds += sheet.folds.length;
      overlapScore += res.overlapCount;

      weightedHpMult += spec.hpMult * area;
      weightedWeightMult += spec.weightMult * area;
      weightedFlex += spec.flexibility * area;
      weightedWater += spec.waterResist * area;
      weightedCostMult += spec.costMult * area;

      sheetMeta.push({
        sheet,
        center,
        size,
        area,
        overlap: res.overlapCount,
        hasHinge,
      });
    }

    const overallSize = new THREE.Vector3();
    const overallCenter = new THREE.Vector3();
    if (!totalBox.isEmpty()) {
      totalBox.getSize(overallSize);
      totalBox.getCenter(overallCenter);
    } else {
      overallSize.set(1, 0.5, 1);
    }

    const avgHpMult = totalArea > 0 ? weightedHpMult / totalArea : 1;
    const avgWeightMult = totalArea > 0 ? weightedWeightMult / totalArea : 1;
    const avgFlex = totalArea > 0 ? weightedFlex / totalArea : 1;
    const avgWater = totalArea > 0 ? weightedWater / totalArea : 0.4;
    const avgCostMult = totalArea > 0 ? weightedCostMult / totalArea : 1;

    const parts: RecognizedPart[] = sheetMeta.map((m, idx) => {
      const relCenter = m.center.clone().sub(overallCenter);
      const auto = classifySheetPart(
        idx,
        sheetMeta.length,
        relCenter,
        m.size,
        overallSize,
        m.sheet.folds.length,
        m.hasHinge,
        m.sheet.paperType,
        m.overlap,
        m.sheet.name
      );

      const override = blueprint.partOverrides?.[m.sheet.id];
      const category = override ?? auto.category;
      const spec = PAPER_TYPES[m.sheet.paperType] ?? PAPER_TYPES.normal;
      const partHp = Math.round(
        Math.min(180, Math.max(45, (48 + m.area * 18 + m.overlap * 8) * spec.hpMult))
      );

      return {
        id: `part_${m.sheet.id}`,
        sheetId: m.sheet.id,
        category,
        role: PART_LABELS[category],
        position: [
          Number(relCenter.x.toFixed(2)),
          Number(relCenter.y.toFixed(2)),
          Number(relCenter.z.toFixed(2)),
        ],
        direction: [0, 0, -1],
        confidence: override ? 1.0 : auto.confidence,
        maxHp: partHp,
        candidates: auto.candidates,
        userConfirmed: Boolean(override),
      };
    });

    // If hinges exist, also note a virtual hinge capability
    const vehicleClass = classifyVehicle(parts, overallSize, hingeCount, avgWater);

    // Count functional categories
    const countCat = (c: PartCategoryId) => parts.filter((p) => p.category === c).length;
    const wingCount = countCat('wing') + countCat('tailfin') * 0.5 + countCat('propeller') + countCat('thruster');
    const armorCount = countCat('armor') + countCat('shield');
    const weaponCount = countCat('turret') + countCat('shooter') + countCat('bombbay') + countCat('claw') + countCat('arm') * 0.5;
    const wheelCount = countCat('wheel') + countCat('caterpillar') + countCat('leg');
    const hydroCount = countCat('hydro') + countCat('float');

    // Design cost calculation (capped at 100)
    const rawCost = Math.round(
      (blueprint.sheets.length * 9 + totalArea * 3.2 + totalFolds * 1.4 + hingeCount * 4 + weaponCount * 5) *
        avgCostMult
    );
    const designCost = Math.max(10, rawCost);
    const overCost = designCost > 100;
    if (overCost) {
      warnings.push(`設計コスト上限(100)を超過しています（現在 ${designCost}）。戦闘時は上限100に自動調整されます。`);
    }
    if (blueprint.sheets.length > 10) {
      warnings.push('パーツ数が上限(10)を超えています。軽量化のため整理を推奨します。');
    }

    // Balance-capped stat calculation (game-side authority!)
    const budgetScale = overCost ? 100 / designCost : 1.0;

    const weight = Math.round(
      THREE.MathUtils.clamp((18 + totalArea * 6.5 + overlapScore * 2.2) * avgWeightMult, 12, 100)
    );
    const paperStrength = Math.round(
      THREE.MathUtils.clamp((38 + overlapScore * 6 + totalFolds * 2.5) * avgHpMult, 20, 100)
    );
    const maxHp = Math.round(
      THREE.MathUtils.clamp(
        (115 + totalArea * 11 + armorCount * 22 + overlapScore * 7) * avgHpMult * budgetScale,
        100,
        340
      )
    );
    const attack = Math.round(
      THREE.MathUtils.clamp((24 + Math.min(3, weaponCount) * 14 + totalFolds * 1.1) * budgetScale, 20, 78)
    );
    const defense = Math.round(
      THREE.MathUtils.clamp((16 + armorCount * 14 + overlapScore * 3.5) * avgHpMult * budgetScale, 10, 72)
    );
    const moveSpeed = Math.round(
      THREE.MathUtils.clamp(
        (58 + Math.min(3, wheelCount) * 7 + wingCount * 6 - weight * 0.32) * (0.85 + avgFlex * 0.15),
        32,
        88
      )
    );
    const acceleration = Math.round(
      THREE.MathUtils.clamp(78 - weight * 0.42 + avgFlex * 12, 25, 92)
    );
    const turnSpeed = Math.round(
      THREE.MathUtils.clamp(74 - overallSize.length() * 6 + avgFlex * 15, 28, 95)
    );
    const flightPower = Math.round(
      THREE.MathUtils.clamp(
        wingCount > 0 ? (32 + wingCount * 20 - weight * 0.28) * budgetScale : 0,
        0,
        92
      )
    );
    const buoyancy = Math.round(
      THREE.MathUtils.clamp(22 + avgWater * 48 + hydroCount * 18 - weight * 0.2, 10, 96)
    );
    const stability = Math.round(
      THREE.MathUtils.clamp(
        45 + Math.min(overallSize.x, overallSize.z) * 14 + wheelCount * 6 - overallSize.y * 8,
        25,
        95
      )
    );
    const energyCost = Math.round(
      THREE.MathUtils.clamp(14 + weaponCount * 5 + flightPower * 0.25 + hingeCount * 3, 12, 65)
    );

    const stats: VehicleStats = {
      designCost,
      overCost,
      maxHp,
      attack,
      defense,
      moveSpeed,
      acceleration,
      turnSpeed,
      flightPower,
      buoyancy,
      weight,
      stability,
      paperStrength,
      energyCost,
      canFly: flightPower >= 30,
      canTransform: hingeCount > 0,
    };

    const summary = `紙${blueprint.sheets.length}枚・折り目${totalFolds}本・面積${totalArea.toFixed(1)}から「${parts.map((p) => p.role).slice(0, 4).join(' / ')}」を検出しました。`;

    return {
      engineName: this.engineName,
      vehicleClass,
      parts,
      stats,
      warnings,
      summary,
      foldCount: totalFolds,
      totalArea: Number(totalArea.toFixed(2)),
      overlapScore,
    };
  }
}

export const defaultRecognizer: OrigamiRecognitionAdapter = new LocalGeometricRecognizer();
