import { DrinkKind } from '../types';

export const DRINK_ORDER: DrinkKind[] = ['cola', 'soda', 'orange', 'milk', 'grape', 'melon'];

export interface BaseDrinkDef {
  id: DrinkKind;
  name: string;
  jpName: string;
  icon: string;
  color: string;
  colorHex: number;
  secondaryHex: number;
  attackDesc: string;
  drinkDesc: string;
  /** Projectile visual shape hint */
  shape: 'sphere' | 'jet' | 'droplet' | 'cream' | 'orb' | 'bouncy';
  /** Attack modifiers */
  explosionRadius: number;
  explosionBonusDmg: number;
  knockbackMult: number;
  healOnHit: number;
  enemyAtkDownPct: number;
  enemyAtkDownDur: number;
  enemySlowPct: number;
  enemySlowDur: number;
  bounces: number;
  /** Drink buff modifiers */
  atkBuffPct: number;
  speedBuffPct: number;
  instantHeal: number;
  damageReducePct: number;
  skillCdRatePct: number;
  jumpBoost: number;
  buffDuration: number; // 0 for instant-only (Orange)
}

export const BASE_DRINKS: Record<DrinkKind, BaseDrinkDef> = {
  cola: {
    id: 'cola',
    name: 'COLA',
    jpName: 'コーラ',
    icon: '🥤',
    color: '#dc2626',
    colorHex: 0xdc2626,
    secondaryHex: 0x1c0b0e,
    attackDesc: '命中地点で小規模な炭酸爆発',
    drinkDesc: '攻撃力 +20% (8秒)',
    shape: 'sphere',
    explosionRadius: 2.2,
    explosionBonusDmg: 5,
    knockbackMult: 1.0,
    healOnHit: 0,
    enemyAtkDownPct: 0,
    enemyAtkDownDur: 0,
    enemySlowPct: 0,
    enemySlowDur: 0,
    bounces: 0,
    atkBuffPct: 0.20,
    speedBuffPct: 0,
    instantHeal: 0,
    damageReducePct: 0,
    skillCdRatePct: 0,
    jumpBoost: 0,
    buffDuration: 8.0,
  },
  soda: {
    id: 'soda',
    name: 'SODA',
    jpName: 'ソーダ',
    icon: '🫧',
    color: '#38bdf8',
    colorHex: 0x38bdf8,
    secondaryHex: 0xe0f2fe,
    attackDesc: '敵を強く吹き飛ばす',
    drinkDesc: '移動速度 +30% (8秒)',
    shape: 'jet',
    explosionRadius: 0,
    explosionBonusDmg: 0,
    knockbackMult: 1.85,
    healOnHit: 0,
    enemyAtkDownPct: 0,
    enemyAtkDownDur: 0,
    enemySlowPct: 0,
    enemySlowDur: 0,
    bounces: 0,
    atkBuffPct: 0,
    speedBuffPct: 0.30,
    instantHeal: 0,
    damageReducePct: 0,
    skillCdRatePct: 0,
    jumpBoost: 0,
    buffDuration: 8.0,
  },
  orange: {
    id: 'orange',
    name: 'ORANGE',
    jpName: 'オレンジ',
    icon: '🍊',
    color: '#f97316',
    colorHex: 0xf97316,
    secondaryHex: 0xfef08a,
    attackDesc: '命中時に自分のHPを1回復',
    drinkDesc: 'HPを25即時回復（強化上書きなし）',
    shape: 'droplet',
    explosionRadius: 0,
    explosionBonusDmg: 0,
    knockbackMult: 1.0,
    healOnHit: 1,
    enemyAtkDownPct: 0,
    enemyAtkDownDur: 0,
    enemySlowPct: 0,
    enemySlowDur: 0,
    bounces: 0,
    atkBuffPct: 0,
    speedBuffPct: 0,
    instantHeal: 25,
    damageReducePct: 0,
    skillCdRatePct: 0,
    jumpBoost: 0,
    buffDuration: 0,
  },
  milk: {
    id: 'milk',
    name: 'MILK',
    jpName: 'ミルク',
    icon: '🥛',
    color: '#f8fafc',
    colorHex: 0xf8fafc,
    secondaryHex: 0xcbd5e1,
    attackDesc: '敵の攻撃力 -10% (2秒)',
    drinkDesc: '被ダメージ -25% (8秒)',
    shape: 'cream',
    explosionRadius: 0,
    explosionBonusDmg: 0,
    knockbackMult: 1.0,
    healOnHit: 0,
    enemyAtkDownPct: 0.10,
    enemyAtkDownDur: 2.0,
    enemySlowPct: 0,
    enemySlowDur: 0,
    bounces: 0,
    atkBuffPct: 0,
    speedBuffPct: 0,
    instantHeal: 0,
    damageReducePct: 0.25,
    skillCdRatePct: 0,
    jumpBoost: 0,
    buffDuration: 8.0,
  },
  grape: {
    id: 'grape',
    name: 'GRAPE',
    jpName: 'グレープ',
    icon: '🍇',
    color: '#a855f7',
    colorHex: 0xa855f7,
    secondaryHex: 0x581c87,
    attackDesc: '敵の移動速度 -15% (2秒)',
    drinkDesc: 'スキル1・2のCT回復速度 +25% (8秒)',
    shape: 'orb',
    explosionRadius: 0,
    explosionBonusDmg: 0,
    knockbackMult: 1.0,
    healOnHit: 0,
    enemyAtkDownPct: 0,
    enemyAtkDownDur: 0,
    enemySlowPct: 0.15,
    enemySlowDur: 2.0,
    bounces: 0,
    atkBuffPct: 0,
    speedBuffPct: 0,
    instantHeal: 0,
    damageReducePct: 0,
    skillCdRatePct: 0.25,
    jumpBoost: 0,
    buffDuration: 8.0,
  },
  melon: {
    id: 'melon',
    name: 'MELON SODA',
    jpName: 'メロンソーダ',
    icon: '🍈',
    color: '#22c55e',
    colorHex: 0x22c55e,
    secondaryHex: 0xbbf7d0,
    attackDesc: '壁や地面で最大2回跳ね返る',
    drinkDesc: 'ジャンプ力＆空中機動上昇 (8秒)',
    shape: 'bouncy',
    explosionRadius: 0,
    explosionBonusDmg: 0,
    knockbackMult: 1.0,
    healOnHit: 0,
    enemyAtkDownPct: 0,
    enemyAtkDownDur: 0,
    enemySlowPct: 0,
    enemySlowDur: 0,
    bounces: 2,
    atkBuffPct: 0,
    speedBuffPct: 0,
    instantHeal: 0,
    damageReducePct: 0,
    skillCdRatePct: 0,
    jumpBoost: 1.0,
    buffDuration: 8.0,
  },
};

export interface ResolvedDrinkProfile {
  isMix: boolean;
  key: string;
  drinkA: DrinkKind;
  drinkB: DrinkKind | null;
  name: string;
  jpName: string;
  icon: string;
  color: string;
  colorHex: number;
  secondaryHex: number;
  attackDesc: string;
  drinkDesc: string;
  stockCost: number;
  explosionRadius: number;
  explosionBonusDmg: number;
  knockbackMult: number;
  healOnHit: number;
  enemyAtkDownPct: number;
  enemyAtkDownDur: number;
  enemySlowPct: number;
  enemySlowDur: number;
  bounces: number;
  atkBuffPct: number;
  speedBuffPct: number;
  instantHeal: number;
  damageReducePct: number;
  skillCdRatePct: number;
  jumpBoost: number;
  buffDuration: number;
}

/** Order-independent canonical key for any 2 distinct drinks */
export function getMixKey(a: DrinkKind, b: DrinkKind): string {
  const ia = DRINK_ORDER.indexOf(a);
  const ib = DRINK_ORDER.indexOf(b);
  return ia <= ib ? `${a}+${b}` : `${b}+${a}`;
}

function blendHexColors(hexA: number, hexB: number): number {
  const r = Math.round((((hexA >> 16) & 0xff) + ((hexB >> 16) & 0xff)) * 0.5);
  const g = Math.round((((hexA >> 8) & 0xff) + ((hexB >> 8) & 0xff)) * 0.5);
  const b = Math.round(((hexA & 0xff) + (hexB & 0xff)) * 0.5);
  return (r << 16) | (g << 8) | b;
}

function hexToCss(hex: number): string {
  return `#${hex.toString(16).padStart(6, '0')}`;
}

/**
 * Resolves either a single base drink or any of the 15 order-independent Mix Drinks.
 * 4 special signature mixes have custom names and tuned stats; the other 11 combine both
 * base drinks at ~75% potency.
 */
export function resolveDrinkProfile(drinkA: DrinkKind, drinkB: DrinkKind | null): ResolvedDrinkProfile {
  if (!drinkB || drinkA === drinkB) {
    const d = BASE_DRINKS[drinkA];
    return {
      isMix: false,
      key: d.id,
      drinkA: d.id,
      drinkB: null,
      name: d.name,
      jpName: d.jpName,
      icon: d.icon,
      color: d.color,
      colorHex: d.colorHex,
      secondaryHex: d.secondaryHex,
      attackDesc: d.attackDesc,
      drinkDesc: d.drinkDesc,
      stockCost: 1,
      explosionRadius: d.explosionRadius,
      explosionBonusDmg: d.explosionBonusDmg,
      knockbackMult: d.knockbackMult,
      healOnHit: d.healOnHit,
      enemyAtkDownPct: d.enemyAtkDownPct,
      enemyAtkDownDur: d.enemyAtkDownDur,
      enemySlowPct: d.enemySlowPct,
      enemySlowDur: d.enemySlowDur,
      bounces: d.bounces,
      atkBuffPct: d.atkBuffPct,
      speedBuffPct: d.speedBuffPct,
      instantHeal: d.instantHeal,
      damageReducePct: d.damageReducePct,
      skillCdRatePct: d.skillCdRatePct,
      jumpBoost: d.jumpBoost,
      buffDuration: d.buffDuration,
    };
  }

  const key = getMixKey(drinkA, drinkB);
  const [first, second] = key.split('+') as [DrinkKind, DrinkKind];
  const da = BASE_DRINKS[first];
  const db = BASE_DRINKS[second];
  const blendedHex = blendHexColors(da.colorHex, db.colorHex);

  // 4 Special Named Mixes
  if (key === 'cola+soda') {
    return {
      isMix: true,
      key,
      drinkA: first,
      drinkB: second,
      name: 'OVER SODA',
      jpName: 'オーバーソーダ',
      icon: '💥🫧',
      color: '#ef4444',
      colorHex: 0xef4444,
      secondaryHex: 0x38bdf8,
      attackDesc: '炭酸爆発＋強い吹き飛ばし',
      drinkDesc: '攻撃+15%＆移動速度+20% (8秒)',
      stockCost: 2,
      explosionRadius: 2.3,
      explosionBonusDmg: 5,
      knockbackMult: 1.75,
      healOnHit: 0,
      enemyAtkDownPct: 0,
      enemyAtkDownDur: 0,
      enemySlowPct: 0,
      enemySlowDur: 0,
      bounces: 0,
      atkBuffPct: 0.15,
      speedBuffPct: 0.20,
      instantHeal: 0,
      damageReducePct: 0,
      skillCdRatePct: 0,
      jumpBoost: 0,
      buffDuration: 8.0,
    };
  }

  if (key === 'orange+milk') {
    return {
      isMix: true,
      key,
      drinkA: first,
      drinkB: second,
      name: 'FRUIT MILK',
      jpName: 'フルーツミルク',
      icon: '🍊🥛',
      color: '#fdba74',
      colorHex: 0xfdba74,
      secondaryHex: 0xf8fafc,
      attackDesc: '少量自己回復＋敵の攻撃力低下',
      drinkDesc: 'HP18回復＆被ダメージ-20% (8秒)',
      stockCost: 2,
      explosionRadius: 0,
      explosionBonusDmg: 0,
      knockbackMult: 1.0,
      healOnHit: 1,
      enemyAtkDownPct: 0.08,
      enemyAtkDownDur: 2.0,
      enemySlowPct: 0,
      enemySlowDur: 0,
      bounces: 0,
      atkBuffPct: 0,
      speedBuffPct: 0,
      instantHeal: 18,
      damageReducePct: 0.20,
      skillCdRatePct: 0,
      jumpBoost: 0,
      buffDuration: 8.0,
    };
  }

  if (key === 'soda+grape') {
    return {
      isMix: true,
      key,
      drinkA: first,
      drinkB: second,
      name: 'SPEED SQUASH',
      jpName: 'スピードスカッシュ',
      icon: '🫧🍇',
      color: '#818cf8',
      colorHex: 0x818cf8,
      secondaryHex: 0x38bdf8,
      attackDesc: '吹き飛ばし＋敵の移動速度低下',
      drinkDesc: '移動+20%＆スキルCT回復+20% (8秒)',
      stockCost: 2,
      explosionRadius: 0,
      explosionBonusDmg: 0,
      knockbackMult: 1.65,
      healOnHit: 0,
      enemyAtkDownPct: 0,
      enemyAtkDownDur: 0,
      enemySlowPct: 0.12,
      enemySlowDur: 2.0,
      bounces: 0,
      atkBuffPct: 0,
      speedBuffPct: 0.20,
      instantHeal: 0,
      damageReducePct: 0,
      skillCdRatePct: 0.20,
      jumpBoost: 0,
      buffDuration: 8.0,
    };
  }

  if (key === 'cola+melon') {
    return {
      isMix: true,
      key,
      drinkA: first,
      drinkB: second,
      name: 'JUMP COLA',
      jpName: 'ジャンプコーラ',
      icon: '🍈🥤',
      color: '#84cc16',
      colorHex: 0x84cc16,
      secondaryHex: 0xdc2626,
      attackDesc: '跳ね返る炭酸爆発弾',
      drinkDesc: '攻撃+15%＆ジャンプ力上昇 (8秒)',
      stockCost: 2,
      explosionRadius: 2.1,
      explosionBonusDmg: 4,
      knockbackMult: 1.0,
      healOnHit: 0,
      enemyAtkDownPct: 0,
      enemyAtkDownDur: 0,
      enemySlowPct: 0,
      enemySlowDur: 0,
      bounces: 2,
      atkBuffPct: 0.15,
      speedBuffPct: 0,
      instantHeal: 0,
      damageReducePct: 0,
      skillCdRatePct: 0,
      jumpBoost: 0.85,
      buffDuration: 8.0,
    };
  }

  // Generic 75% potency blend for the remaining 11 combinations
  const scale = 0.75;
  const explosionRadius = Math.max(da.explosionRadius, db.explosionRadius) > 0
    ? Math.max(da.explosionRadius, db.explosionRadius) * 0.85
    : 0;
  const explosionBonusDmg = Math.round((da.explosionBonusDmg + db.explosionBonusDmg) * scale);
  const knockbackMult =
    1.0 + ((da.knockbackMult - 1.0) + (db.knockbackMult - 1.0)) * scale;
  const healOnHit = Math.max(da.healOnHit, db.healOnHit) > 0 ? 1 : 0;
  const enemyAtkDownPct = (da.enemyAtkDownPct + db.enemyAtkDownPct) * scale;
  const enemyAtkDownDur = Math.max(da.enemyAtkDownDur, db.enemyAtkDownDur);
  const enemySlowPct = (da.enemySlowPct + db.enemySlowPct) * scale;
  const enemySlowDur = Math.max(da.enemySlowDur, db.enemySlowDur);
  const bounces = Math.max(da.bounces, db.bounces) > 0 ? 2 : 0;

  const atkBuffPct = (da.atkBuffPct + db.atkBuffPct) * scale;
  const speedBuffPct = (da.speedBuffPct + db.speedBuffPct) * scale;
  const instantHeal = Math.round((da.instantHeal + db.instantHeal) * scale);
  const damageReducePct = (da.damageReducePct + db.damageReducePct) * scale;
  const skillCdRatePct = (da.skillCdRatePct + db.skillCdRatePct) * scale;
  const jumpBoost = (da.jumpBoost + db.jumpBoost) * scale;
  const buffDuration = Math.max(da.buffDuration, db.buffDuration);

  return {
    isMix: true,
    key,
    drinkA: first,
    drinkB: second,
    name: `${da.name}×${db.name}`,
    jpName: `${da.jpName}×${db.jpName}`,
    icon: `${da.icon}${db.icon}`,
    color: hexToCss(blendedHex),
    colorHex: blendedHex,
    secondaryHex: db.colorHex,
    attackDesc: `${da.jpName}＋${db.jpName}複合弾 (75%)`,
    drinkDesc: `${da.jpName}＋${db.jpName}複合強化 (75%)`,
    stockCost: 2,
    explosionRadius,
    explosionBonusDmg,
    knockbackMult,
    healOnHit,
    enemyAtkDownPct,
    enemyAtkDownDur,
    enemySlowPct,
    enemySlowDur,
    bounces,
    atkBuffPct,
    speedBuffPct,
    instantHeal,
    damageReducePct,
    skillCdRatePct,
    jumpBoost,
    buffDuration,
  };
}

export function getNextDrink(current: DrinkKind): DrinkKind {
  const idx = DRINK_ORDER.indexOf(current);
  return DRINK_ORDER[(idx + 1) % DRINK_ORDER.length];
}
