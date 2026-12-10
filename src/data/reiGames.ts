import { ReiGameApp, ReiInventoryItemKind, ReiPuzzleColor, ReiRhythmRating } from '../types';

export const REI_BATTERY_MAX = 100;
export const REI_BATTERY_COST_NORMAL = 0;
export const REI_BATTERY_COST_CHARGE = 5;
export const REI_BATTERY_COST_APP_SWITCH = 15;
export const REI_BATTERY_COST_SKILL1 = 10;
export const REI_BATTERY_COST_ITEM = 5;
export const REI_BATTERY_COST_ULT = 25;
export const REI_BATTERY_DRAIN_DEBUG_PER_SEC = 4;
export const REI_BATTERY_RECHARGE_PER_SEC = 5;

export interface ReiGameAppDef {
  id: ReiGameApp;
  name: string;
  jpName: string;
  shortName: string;
  icon: string;
  color: string;
  colorHex: number;
  accentHex: number;
  role: string;
  weakness: string;
  preferredRange: number;
  attackInterval: number;
  chargeTime: number;
  normalDmg: number;
  chargeMaxDmg: number;
  specialName: string;
  specialDesc: string;
  specialCd: number;
  ultName: string;
  ultDesc: string;
  weaponLabel: string;
}

export interface ReiInventoryItemDef {
  id: ReiInventoryItemKind;
  name: string;
  jpName: string;
  icon: string;
  color: string;
  colorHex: number;
  desc: string;
}

export const REI_GAME_APPS: ReiGameApp[] = [
  'action',
  'shooting',
  'rpg',
  'puzzle',
  'platformer',
  'rhythm',
];

export const REI_GAME_APP_DEFS: Record<ReiGameApp, ReiGameAppDef> = {
  action: {
    id: 'action',
    name: 'ACTION',
    jpName: 'アクション',
    shortName: 'ACT',
    icon: '⚔',
    color: '#38bdf8',
    colorHex: 0x38bdf8,
    accentHex: 0x0284c7,
    role: '近接・連続攻撃',
    weakness: '遠距離不可（近接射程のみ）',
    preferredRange: 3.2,
    attackInterval: 0.45,
    chargeTime: 1.2,
    normalDmg: 8,
    chargeMaxDmg: 34,
    specialName: 'ACTION COMBO',
    specialDesc: '敵へ素早く接近し光剣3連撃（合計36ダメージ・CD8秒）',
    specialCd: 8.0,
    ultName: 'ACTION WORLD',
    ultDesc: '巨大なデジタルソードが出現し、攻撃に連動して光剣追撃（8ダメ・0.8秒間隔）＋近接範囲上昇',
    weaponLabel: 'デジタルソード',
  },
  shooting: {
    id: 'shooting',
    name: 'SHOOTING',
    jpName: 'シューティング',
    shortName: 'SHT',
    icon: '🔫',
    color: '#22d3ee',
    colorHex: 0x22d3ee,
    accentHex: 0x06b6d4,
    role: '遠距離・弾幕',
    weakness: 'ノックバック耐性低（被KB+35%）',
    preferredRange: 13.0,
    attackInterval: 0.35,
    chargeTime: 1.5,
    normalDmg: 4,
    chargeMaxDmg: 30,
    specialName: 'BULLET STORM',
    specialDesc: '前方扇状に9発のデジタル弾（1発7ダメ・同一対象上限28・CD9秒）',
    specialCd: 9.0,
    ultName: 'SHOOTING WORLD',
    ultDesc: '空中に破壊可能なデジタル砲台を最大3台展開し弾幕支援（弾ダメ6）',
    weaponLabel: 'デジタルブラスター',
  },
  rpg: {
    id: 'rpg',
    name: 'RPG',
    jpName: 'ロールプレイング',
    shortName: 'RPG',
    icon: '🪄',
    color: '#a78bfa',
    colorHex: 0xa78bfa,
    accentHex: 0x7c3aed,
    role: '魔法・防御・支援',
    weakness: '攻撃速度が遅い（間隔0.78s）',
    preferredRange: 10.5,
    attackInterval: 0.78,
    chargeTime: 1.35,
    normalDmg: 7,
    chargeMaxDmg: 32,
    specialName: 'PROTECT MAGIC',
    specialDesc: '耐久力35の魔法シールドを5秒間付与（重複不可・CD12秒）',
    specialCd: 12.0,
    ultName: 'RPG WORLD',
    ultDesc: '巨大魔法陣を展開。魔法火力+15%・範囲拡大・味方も使える回復ポイント（最大25HP）',
    weaponLabel: '魔法杖＆魔法陣',
  },
  puzzle: {
    id: 'puzzle',
    name: 'PUZZLE',
    jpName: 'パズル',
    shortName: 'PZL',
    icon: '🧩',
    color: '#fbbf24',
    colorHex: 0xfbbf24,
    accentHex: 0xf59e0b,
    role: 'ブロック・連鎖爆発',
    weakness: '発動・設置に準備時間が必要',
    preferredRange: 9.5,
    attackInterval: 0.5,
    chargeTime: 1.35,
    normalDmg: 5,
    chargeMaxDmg: 28,
    specialName: 'PUZZLE CHAIN',
    specialDesc: 'ミニパズルUIで色を揃えて戦場の同色ブロックを連鎖爆発（最大5連鎖・上限45ダメ・CD10秒）',
    specialCd: 10.0,
    ultName: 'PUZZLE WORLD',
    ultDesc: '戦場に巨大カラーブロックが降り注ぎ、同色3個で予兆付き連鎖爆発（最大20個）',
    weaponLabel: 'デジタルブロック',
  },
  platformer: {
    id: 'platformer',
    name: 'PLATFORMER',
    jpName: 'アスレチック',
    shortName: 'PLT',
    icon: '🏃',
    color: '#34d399',
    colorHex: 0x34d399,
    accentHex: 0x10b981,
    role: '高速移動・空中攻撃',
    weakness: '攻撃力が低め',
    preferredRange: 8.5,
    attackInterval: 0.4,
    chargeTime: 0.9,
    normalDmg: 3,
    chargeMaxDmg: 22,
    specialName: 'JUMP PLATFORM',
    specialDesc: '自分と味方が使えるジャンプ台を設置（最大2個・10秒・CD7秒）',
    specialCd: 7.0,
    ultName: 'PLATFORMER WORLD',
    ultDesc: 'ジャンプ台・加速床を展開。移動+20%・空中踏みつけ攻撃を強化',
    weaponLabel: 'ジャンプ台＆足場',
  },
  rhythm: {
    id: 'rhythm',
    name: 'RHYTHM',
    jpName: 'リズム',
    shortName: 'RHY',
    icon: '🎵',
    color: '#f472b6',
    colorHex: 0xf472b6,
    accentHex: 0xec4899,
    role: 'タイミング入力・連続攻撃',
    weakness: 'MISS時に低威力＆隙発生',
    preferredRange: 10.0,
    attackInterval: 0.5,
    chargeTime: 0.9,
    normalDmg: 6,
    chargeMaxDmg: 36,
    specialName: 'PERFECT BEAT',
    specialDesc: 'リズム判定に応じた強力衝撃波（MISS6 / GOOD24 / PERFECT36・CD8秒）',
    specialCd: 8.0,
    ultName: 'RHYTHM WORLD',
    ultDesc: '巨大リズムステージを展開。拍ごとに衝撃波(8)＋PERFECT成功で追加衝撃波(10)',
    weaponLabel: '音符＆スピーカー',
  },
};

export const REI_INVENTORY_ITEMS: ReiInventoryItemKind[] = [
  'heal_potion',
  'speed_boots',
  'bomb',
  'shield',
  'power_up',
  'ct_recovery',
];

export const REI_INVENTORY_ITEM_DEFS: Record<ReiInventoryItemKind, ReiInventoryItemDef> = {
  heal_potion: {
    id: 'heal_potion',
    name: 'HEAL POTION',
    jpName: '回復ポーション',
    icon: '🧪',
    color: '#34d399',
    colorHex: 0x34d399,
    desc: 'HPを25回復',
  },
  speed_boots: {
    id: 'speed_boots',
    name: 'SPEED BOOTS',
    jpName: 'スピードブーツ',
    icon: '👟',
    color: '#38bdf8',
    colorHex: 0x38bdf8,
    desc: '6秒間 移動速度+25%',
  },
  bomb: {
    id: 'bomb',
    name: 'BOMB',
    jpName: 'デジタルボム',
    icon: '💣',
    color: '#f97316',
    colorHex: 0xf97316,
    desc: '指定地点へ爆弾投擲(28ダメ・3m)',
  },
  shield: {
    id: 'shield',
    name: 'SHIELD',
    jpName: 'デジタルシールド',
    icon: '🛡',
    color: '#a78bfa',
    colorHex: 0xa78bfa,
    desc: '耐久30シールドを5秒間付与',
  },
  power_up: {
    id: 'power_up',
    name: 'POWER UP',
    jpName: 'パワーアップ',
    icon: '⚡',
    color: '#facc15',
    colorHex: 0xfacc15,
    desc: '6秒間 攻撃力+20%',
  },
  ct_recovery: {
    id: 'ct_recovery',
    name: 'CT RECOVERY',
    jpName: 'CTリカバリー',
    icon: '⏱',
    color: '#22d3ee',
    colorHex: 0x22d3ee,
    desc: 'スキル1残りCDを4秒短縮',
  },
};

export const REI_PUZZLE_COLORS: ReiPuzzleColor[] = ['red', 'blue', 'yellow', 'green'];

export const REI_PUZZLE_COLOR_HEX: Record<ReiPuzzleColor, number> = {
  red: 0xf43f5e,
  blue: 0x38bdf8,
  yellow: 0xfacc15,
  green: 0x34d399,
};

export const REI_PUZZLE_COLOR_CSS: Record<ReiPuzzleColor, string> = {
  red: '#f43f5e',
  blue: '#38bdf8',
  yellow: '#facc15',
  green: '#34d399',
};

export const REI_RHYTHM_BEAT_PERIOD = 0.6; // 100 BPM, framerate-independent via sim.elapsed

/**
 * Returns normalized beat phase in [0, 1) where 0.0 (and 1.0) is the exact beat center.
 */
export function getReiRhythmPhase(elapsed: number): number {
  const mod = elapsed % REI_RHYTHM_BEAT_PERIOD;
  return mod < 0 ? mod + REI_RHYTHM_BEAT_PERIOD : mod;
}

/**
 * Framerate-independent rhythm judgment.
 * Distance from beat center (in seconds):
 *   <= 0.095s -> PERFECT
 *   <= 0.190s -> GOOD
 *   else      -> MISS
 */
export function evaluateReiRhythmTiming(elapsed: number): ReiRhythmRating {
  const phase = getReiRhythmPhase(elapsed);
  const dist = Math.min(phase, REI_RHYTHM_BEAT_PERIOD - phase);
  if (dist <= 0.095) return 'PERFECT';
  if (dist <= 0.19) return 'GOOD';
  return 'MISS';
}

export function getReiComboPairKey(a: ReiGameApp, b: ReiGameApp): string {
  return a < b ? `${a}+${b}` : `${b}+${a}`;
}

export const REI_DEBUG_COMBO_DESCS: Record<string, { title: string; desc: string }> = {
  'action+shooting': { title: 'BLADE BARRAGE', desc: '光剣斬撃と同時にデジタル弾を発射' },
  'action+rpg': { title: 'MAGIC BLADE', desc: '魔法エネルギーを纏った光剣で追加魔法ダメージ' },
  'action+puzzle': { title: 'BLOCK SLASH', desc: '斬撃の命中地点にパズルブロックを生成' },
  'action+platformer': { title: 'AERIAL SLASH', desc: '空中からの高速斬撃＆跳躍強化' },
  'action+rhythm': { title: 'BEAT SLASH', desc: 'タイミング良く斬撃すると追加衝撃波' },
  'rpg+shooting': { title: 'ARCANE SHOT', desc: 'デジタル弾の命中地点に小魔法陣を発生' },
  'puzzle+shooting': { title: 'BLOCK SHOT', desc: 'デジタル弾の命中地点にパズルブロックを生成' },
  'platformer+shooting': { title: 'AIR GUNNER', desc: '空中射撃の弾速・移動性能が上昇' },
  'rhythm+shooting': { title: 'BEAT GUNNER', desc: 'PERFECT判定で追加のデジタル弾を発射' },
  'puzzle+rpg': { title: 'RUNE BLOCK', desc: '魔法効果付きのパズルブロックを生成' },
  'platformer+rpg': { title: 'JUMP BARRIER', desc: 'ジャンプ台使用後に短時間の魔法シールド付与' },
  'rhythm+rpg': { title: 'HYMN MAGIC', desc: 'PERFECT判定成功時に魔法攻撃の威力が上昇' },
  'platformer+puzzle': { title: 'CHAIN JUMP', desc: 'ブロック連鎖爆発でジャンプ力を強化' },
  'puzzle+rhythm': { title: 'BEAT CHAIN', desc: 'リズム入力成功でブロック連鎖爆発を補助' },
  'platformer+rhythm': { title: 'BEAT STOMP', desc: 'タイミング良くジャンプ・着地すると衝撃波発生' },
};

export function pickDefaultReiSubApp(main: ReiGameApp): ReiGameApp {
  switch (main) {
    case 'action': return 'shooting';
    case 'shooting': return 'rpg';
    case 'rpg': return 'puzzle';
    case 'puzzle': return 'rhythm';
    case 'platformer': return 'action';
    case 'rhythm': return 'shooting';
  }
}

export function generateReiPuzzleBoard(): ReiPuzzleColor[] {
  // 6-tile compact strip without initial 3-in-a-row so player can swap to match
  const board: ReiPuzzleColor[] = [];
  for (let i = 0; i < 6; i++) {
    let col = REI_PUZZLE_COLORS[Math.floor(Math.random() * 4)];
    if (i >= 2 && board[i - 1] === col && board[i - 2] === col) {
      col = REI_PUZZLE_COLORS[(REI_PUZZLE_COLORS.indexOf(col) + 1) % 4];
    }
    board.push(col);
  }
  // Guarantee at least one 1-swap match exists (e.g. [A, B, A, A, ...])
  const c = REI_PUZZLE_COLORS[Math.floor(Math.random() * 4)];
  const other = REI_PUZZLE_COLORS[(REI_PUZZLE_COLORS.indexOf(c) + 1) % 4];
  board[0] = c;
  board[1] = other;
  board[2] = c;
  board[3] = c;
  return board;
}
