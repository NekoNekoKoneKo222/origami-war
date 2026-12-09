import {
  CardEffectKind,
  CardElementKind,
  CardMethodKind,
  CardTriggerKind,
  CraftedCardDef,
  DuelistCardKind,
  DuelistDeckCardEntry,
  DuelistFusionKind,
  DuelistLegendKind,
  SavedDuelistDeck,
} from '../types';

export const CARD_METHODS: CardMethodKind[] = ['line', 'homing', 'aoe', 'trap'];
export const CARD_ELEMENTS: CardElementKind[] = ['fire', 'water', 'electric', 'ice', 'none'];
export const CARD_EFFECTS: CardEffectKind[] = ['heal', 'slow', 'pull', 'knockback'];
export const CARD_TRIGGERS: CardTriggerKind[] = ['instant', 'delay', 'proximity'];

export const CARD_METHOD_LABELS: Record<CardMethodKind, string> = {
  line: '直線弾',
  homing: '追尾弾',
  aoe: '範囲攻撃',
  trap: 'トラップ',
};

export const CARD_ELEMENT_LABELS: Record<CardElementKind, string> = {
  fire: '炎',
  water: '水',
  electric: '電気',
  ice: '氷',
  none: '無属性',
};

export const CARD_EFFECT_LABELS: Record<CardEffectKind, string> = {
  heal: '回復',
  slow: '減速',
  pull: '引き寄せ',
  knockback: 'ノックバック',
};

export const CARD_TRIGGER_LABELS: Record<CardTriggerKind, string> = {
  instant: '即時',
  delay: '時間差',
  proximity: '敵の接近',
};

export const CARD_ELEMENT_HEX: Record<CardElementKind, number> = {
  fire: 0xef4444,
  water: 0x38bdf8,
  electric: 0xfacc15,
  ice: 0x67e8f9,
  none: 0x818cf8,
};

export const CARD_ELEMENT_CSS: Record<CardElementKind, string> = {
  fire: '#ef4444',
  water: '#38bdf8',
  electric: '#facc15',
  ice: '#67e8f9',
  none: '#818cf8',
};

export interface CardBalanceResult {
  power: number;
  cost: number;
  craftPoints: number;
  healAmount: number;
  valid: boolean;
  note: string;
}

export function sanitizeCardText(raw: string, maxLen: number, fallback: string): string {
  const cleaned = String(raw ?? '')
    .replace(/[<>{}[\]`$\\]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
  return cleaned || fallback;
}

export function defaultCardName(method: CardMethodKind, element: CardElementKind, effect: CardEffectKind): string {
  const eShort: Record<CardElementKind, string> = {
    fire: '紅蓮',
    water: '蒼波',
    electric: '迅雷',
    ice: '氷結',
    none: '無色',
  };
  const mShort: Record<CardMethodKind, string> = {
    line: 'ショット',
    homing: 'チェイサー',
    aoe: 'バースト',
    trap: 'トラップ',
  };
  const fShort: Record<CardEffectKind, string> = {
    heal: '癒',
    slow: '縛',
    pull: '引',
    knockback: '衝',
  };
  return `${eShort[element]}${mShort[method]}・${fShort[effect]}`;
}

export function getCardArtIcon(method: CardMethodKind, element: CardElementKind): string {
  const eIcon: Record<CardElementKind, string> = {
    fire: '🔥',
    water: '💧',
    electric: '⚡',
    ice: '❄️',
    none: '✦',
  };
  const mIcon: Record<CardMethodKind, string> = {
    line: '➡',
    homing: '🎯',
    aoe: '💥',
    trap: '🪤',
  };
  return `${eIcon[element]}${mIcon[method]}`;
}

/**
 * Shared balance calculation & validation used for crafting, importing Card Codes,
 * and equipping CARD MAKER spells into DUELIST decks.
 * Guarantees: no instant-kill, no zero-cost high power, no infinite heal/stun/chain.
 */
export function calculateCardBalance(
  method: CardMethodKind,
  element: CardElementKind,
  effect: CardEffectKind,
  trigger: CardTriggerKind,
  secondaryEffect?: CardEffectKind | null,
  craftPointBonus = 0,
  isStudioSpecial = false
): CardBalanceResult {
  const methodPower: Record<CardMethodKind, number> = {
    line: 20,
    homing: 17,
    aoe: 22,
    trap: 21,
  };
  const methodCost: Record<CardMethodKind, number> = {
    line: 1.5,
    homing: 2.2,
    aoe: 2.5,
    trap: 2.0,
  };
  const elemPower: Record<CardElementKind, number> = {
    fire: 2,
    water: 1,
    electric: 1,
    ice: 0,
    none: 0,
  };
  const elemCost: Record<CardElementKind, number> = {
    fire: 0.6,
    water: 0.4,
    electric: 0.5,
    ice: 0.5,
    none: 0.0,
  };
  const effectCost: Record<CardEffectKind, number> = {
    heal: 1.2,
    slow: 0.8,
    pull: 1.3,
    knockback: 0.8,
  };
  const triggerPower: Record<CardTriggerKind, number> = {
    instant: 0,
    delay: 3,
    proximity: 2,
  };
  const triggerCost: Record<CardTriggerKind, number> = {
    instant: 0.6,
    delay: 0.2,
    proximity: 0.3,
  };

  const hasSecond = Boolean(secondaryEffect && secondaryEffect !== effect && isStudioSpecial);
  const clampedBonus = Math.max(0, Math.min(6, Math.round((craftPointBonus / 100) * 6)));
  const rawPower =
    methodPower[method] +
    elemPower[element] +
    triggerPower[trigger] +
    clampedBonus +
    (hasSecond ? 2 : 0);

  // Strict anti-instant-kill cap [12..32]
  const power = Math.max(12, Math.min(32, Math.round(rawPower)));

  const rawCost =
    methodCost[method] +
    elemCost[element] +
    effectCost[effect] +
    triggerCost[trigger] +
    (hasSecond && secondaryEffect ? effectCost[secondaryEffect] + 0.6 : 0) +
    (power >= 26 ? 0.8 : 0);

  // Strict anti-zero-cost cap [2..7]
  const cost = Math.max(2, Math.min(7, Math.round(rawCost)));
  const craftPoints = Math.max(12, Math.min(45, Math.round(10 + cost * 4.5 + (hasSecond ? 6 : 0))));
  const healAmount =
    effect === 'heal' || (hasSecond && secondaryEffect === 'heal') ? Math.min(12, 8 + Math.floor(cost * 0.6)) : 0;

  return {
    power,
    cost,
    craftPoints,
    healAmount,
    valid: true,
    note: hasSecond ? '開発室2重効果・バランス検証済' : 'バランス検証済',
  };
}

export function validateAndNormalizeCard(
  input: Partial<CraftedCardDef> & { id?: string },
  craftPointBonus = 0
): CraftedCardDef {
  const method: CardMethodKind = CARD_METHODS.includes(input.method as CardMethodKind)
    ? (input.method as CardMethodKind)
    : 'line';
  const element: CardElementKind = CARD_ELEMENTS.includes(input.element as CardElementKind)
    ? (input.element as CardElementKind)
    : 'none';
  const effect: CardEffectKind = CARD_EFFECTS.includes(input.effect as CardEffectKind)
    ? (input.effect as CardEffectKind)
    : 'knockback';
  const trigger: CardTriggerKind = CARD_TRIGGERS.includes(input.trigger as CardTriggerKind)
    ? (input.trigger as CardTriggerKind)
    : 'instant';

  const isStudioSpecial = Boolean(input.isStudioSpecial);
  const rawSec = input.secondaryEffect;
  const secondaryEffect: CardEffectKind | undefined =
    isStudioSpecial && rawSec && CARD_EFFECTS.includes(rawSec) && rawSec !== effect ? rawSec : undefined;

  const bal = calculateCardBalance(method, element, effect, trigger, secondaryEffect, craftPointBonus, isStudioSpecial);
  const name = sanitizeCardText(input.name ?? '', 18, defaultCardName(method, element, effect));
  const author = sanitizeCardText(input.author ?? '', 14, 'PLAYER');
  const id = sanitizeCardText(input.id ?? '', 32, `card_${Date.now().toString(36)}_${Math.floor(Math.random() * 9999)}`);

  const card: CraftedCardDef = {
    id,
    name,
    author,
    artIcon: getCardArtIcon(method, element),
    method,
    element,
    effect,
    secondaryEffect,
    trigger,
    cost: bal.cost,
    power: bal.power,
    craftPoints: bal.craftPoints,
    isStudioSpecial,
  };
  card.cardCode = encodeCardCode(card);
  return card;
}

function fnv1a32(str: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return ((hash >>> 0) % 0xffff).toString(36).toUpperCase().padStart(3, '0');
}

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(b64: string): string {
  const padded = b64.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64.length + 3) % 4);
  const bin = atob(padded);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

/**
 * Encodes a CraftedCardDef as a safe, structured, checksummed Card Code (PV4-...).
 * Contains only declarative attributes — never executable code.
 */
export function encodeCardCode(card: CraftedCardDef): string {
  const payload = JSON.stringify({
    v: 4,
    n: card.name.slice(0, 18),
    a: (card.author ?? 'PLAYER').slice(0, 14),
    m: card.method,
    e: card.element,
    f: card.effect,
    f2: card.secondaryEffect ?? null,
    t: card.trigger,
    s: card.isStudioSpecial ? 1 : 0,
  });
  const encoded = toBase64Url(payload);
  const sig = fnv1a32(encoded);
  return `PV4-${sig}-${encoded}`;
}

/**
 * Safely decodes and balance-validates an imported Card Code.
 * Returns null if malformed or checksum fails.
 */
export function decodeCardCode(rawCode: string): CraftedCardDef | null {
  try {
    const trimmed = String(rawCode ?? '').trim();
    if (!trimmed.startsWith('PV4-') || trimmed.length > 420) return null;
    const parts = trimmed.split('-');
    if (parts.length < 3) return null;
    const sig = parts[1];
    const encoded = parts.slice(2).join('-');
    if (fnv1a32(encoded) !== sig) return null;
    const parsed = JSON.parse(fromBase64Url(encoded)) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object' || parsed.v !== 4) return null;
    return validateAndNormalizeCard({
      id: `imp_${Date.now().toString(36)}_${Math.floor(Math.random() * 999)}`,
      name: typeof parsed.n === 'string' ? parsed.n : undefined,
      author: typeof parsed.a === 'string' ? parsed.a : 'GUEST',
      method: parsed.m as CardMethodKind,
      element: parsed.e as CardElementKind,
      effect: parsed.f as CardEffectKind,
      secondaryEffect: (parsed.f2 as CardEffectKind | null) ?? undefined,
      trigger: parsed.t as CardTriggerKind,
      isStudioSpecial: parsed.s === 1,
    });
  } catch {
    return null;
  }
}

// ===================== DUELIST MONSTER, FUSION & DECK DEFINITIONS =====================

export interface DuelistMonsterMeta {
  kind: DuelistCardKind;
  name: string;
  cost: number;
  hp: number;
  color: number;
  cssColor: string;
  role: string;
  icon: string;
}

export const DUELIST_MONSTER_LIST: DuelistCardKind[] = [
  'slime',
  'mage',
  'healer',
  'mimic',
  'golem',
  'assassin',
  'mech_knight',
  'dragon',
];

export const DUELIST_MONSTER_META: Record<DuelistCardKind, DuelistMonsterMeta> = {
  slime: {
    kind: 'slime',
    name: 'スライム',
    cost: 2,
    hp: 60,
    color: 0x34d399,
    cssColor: '#34d399',
    role: '敵を引き寄せ＆減速',
    icon: '🟢',
  },
  mage: {
    kind: 'mage',
    name: '魔法使い',
    cost: 3,
    hp: 55,
    color: 0x38bdf8,
    cssColor: '#38bdf8',
    role: '遠距離魔法攻撃',
    icon: '🧙',
  },
  healer: {
    kind: 'healer',
    name: 'ヒーラー',
    cost: 3,
    hp: 60,
    color: 0xf472b6,
    cssColor: '#f472b6',
    role: '味方＆召喚物を回復',
    icon: '💖',
  },
  mimic: {
    kind: 'mimic',
    name: 'ミミック',
    cost: 3,
    hp: 75,
    color: 0xf59e0b,
    cssColor: '#f59e0b',
    role: '宝箱擬態トラップ',
    icon: '🧰',
  },
  golem: {
    kind: 'golem',
    name: 'ゴーレム',
    cost: 4,
    hp: 135,
    color: 0x94a3b8,
    cssColor: '#94a3b8',
    role: '主を守る防御型',
    icon: '🗿',
  },
  assassin: {
    kind: 'assassin',
    name: 'アサシン',
    cost: 4,
    hp: 65,
    color: 0xa855f7,
    cssColor: '#a855f7',
    role: '背後を狙う高速型',
    icon: '🗡️',
  },
  mech_knight: {
    kind: 'mech_knight',
    name: 'メカナイト',
    cost: 5,
    hp: 115,
    color: 0xeab308,
    cssColor: '#eab308',
    role: '建築物・ロボ特効',
    icon: '🤖',
  },
  dragon: {
    kind: 'dragon',
    name: 'ドラゴン',
    cost: 7,
    hp: 165,
    color: 0xdc2626,
    cssColor: '#dc2626',
    role: '広範囲炎ブレス',
    icon: '🐉',
  },
};

export interface DuelistLegendMeta {
  kind: DuelistLegendKind;
  name: string;
  title: string;
  hp: number;
  color: number;
  cssColor: string;
  desc: string;
  icon: string;
}

export const DUELIST_LEGEND_LIST: DuelistLegendKind[] = ['omega_dragon', 'aegis_titan', 'phantom_emperor'];

export const DUELIST_LEGEND_META: Record<DuelistLegendKind, DuelistLegendMeta> = {
  omega_dragon: {
    kind: 'omega_dragon',
    name: '終焉の魔竜',
    title: 'OMEGA DRAGON',
    hp: 240,
    color: 0xf97316,
    cssColor: '#f97316',
    desc: '広範囲の貫通炎ブレスと爆発衝撃波を放つ破壊の切り札',
    icon: '🔥🐉',
  },
  aegis_titan: {
    kind: 'aegis_titan',
    name: '聖盾の巨神',
    title: 'AEGIS TITAN',
    hp: 310,
    color: 0x38bdf8,
    cssColor: '#38bdf8',
    desc: '超高耐久で主と味方を回復＆守護し、周囲へ衝撃波を放つ',
    icon: '🛡️🗿',
  },
  phantom_emperor: {
    kind: 'phantom_emperor',
    name: '幻影皇帝',
    title: 'PHANTOM EMPEROR',
    hp: 215,
    color: 0xc084fc,
    cssColor: '#c084fc',
    desc: '高速で敵の背後へ回り込み3WAY幻影弾を連射する覇王',
    icon: '👑⚡',
  },
};

export interface DuelistFusionRecipe {
  kind: DuelistFusionKind;
  name: string;
  ingredients: [DuelistCardKind, DuelistCardKind];
  hp: number;
  color: number;
  cssColor: string;
  desc: string;
  icon: string;
}

export const DUELIST_FUSION_RECIPES: DuelistFusionRecipe[] = [
  {
    kind: 'slime_golem',
    name: 'スライムゴーレム',
    ingredients: ['slime', 'golem'],
    hp: 210,
    color: 0x10b981,
    cssColor: '#10b981',
    desc: '敵を引き寄せて足止めする鉄壁の粘着巨人',
    icon: '🟢🗿',
  },
  {
    kind: 'arcane_dragon',
    name: '魔導竜',
    ingredients: ['mage', 'dragon'],
    hp: 225,
    color: 0x6366f1,
    cssColor: '#6366f1',
    desc: '貫通魔導弾と広範囲炎爆発を同時に撃つ究極竜',
    icon: '✨🐉',
  },
  {
    kind: 'shadow_mech',
    name: 'シャドウメカ',
    ingredients: ['assassin', 'mech_knight'],
    hp: 185,
    color: 0xa855f7,
    cssColor: '#a855f7',
    desc: '超高速の背後奇襲＆建築物・巨大ロボ特効',
    icon: '🌑🤖',
  },
  {
    kind: 'guardian_titan',
    name: '守護巨人',
    ingredients: ['healer', 'golem'],
    hp: 235,
    color: 0xf472b6,
    cssColor: '#f472b6',
    desc: '味方と召喚物を継続回復しながら主を守る聖巨人',
    icon: '💖🛡️',
  },
];

export function getDuelistFusionMeta(kind: DuelistFusionKind): DuelistFusionRecipe {
  return DUELIST_FUSION_RECIPES.find((r) => r.kind === kind) ?? DUELIST_FUSION_RECIPES[0];
}

export function createDefaultDuelistDeck(): SavedDuelistDeck {
  const cards: DuelistDeckCardEntry[] = [];
  for (const m of DUELIST_MONSTER_LIST) {
    cards.push({ kind: 'monster', monster: m });
    cards.push({ kind: 'monster', monster: m });
  }
  return {
    id: 'deck_default_balanced',
    name: 'バランス標準デッキ',
    legend: 'omega_dragon',
    cards,
  };
}

export function getDeckEntryKey(entry: DuelistDeckCardEntry): string {
  return entry.kind === 'monster' ? `m:${entry.monster}` : `s:${entry.cardId}`;
}

export function getDeckEntryCost(entry: DuelistDeckCardEntry): number {
  return entry.kind === 'monster' ? DUELIST_MONSTER_META[entry.monster].cost : entry.card.cost;
}

export function getDeckEntryName(entry: DuelistDeckCardEntry): string {
  return entry.kind === 'monster' ? DUELIST_MONSTER_META[entry.monster].name : entry.card.name;
}

/**
 * Validates and normalizes a SavedDuelistDeck:
 * - Exactly 16 cards
 * - Max 2 copies of any card (monster or custom spell)
 * - Every embedded custom spell card is passed through validateAndNormalizeCard
 */
export function sanitizeDuelistDeck(raw: Partial<SavedDuelistDeck>): SavedDuelistDeck {
  const def = createDefaultDuelistDeck();
  const id = sanitizeCardText(raw.id ?? '', 36, `deck_${Date.now().toString(36)}`);
  const name = sanitizeCardText(raw.name ?? '', 20, 'カスタムデッキ');
  const legend: DuelistLegendKind = DUELIST_LEGEND_LIST.includes(raw.legend as DuelistLegendKind)
    ? (raw.legend as DuelistLegendKind)
    : 'omega_dragon';

  const counts = new Map<string, number>();
  const validCards: DuelistDeckCardEntry[] = [];
  if (Array.isArray(raw.cards)) {
    for (const c of raw.cards) {
      if (validCards.length >= 16) break;
      if (!c || typeof c !== 'object') continue;
      if (c.kind === 'monster' && DUELIST_MONSTER_LIST.includes(c.monster)) {
        const key = `m:${c.monster}`;
        const cnt = counts.get(key) ?? 0;
        if (cnt < 2) {
          counts.set(key, cnt + 1);
          validCards.push({ kind: 'monster', monster: c.monster });
        }
      } else if (c.kind === 'spell' && c.card && typeof c.card === 'object') {
        const cleanCard = validateAndNormalizeCard(c.card);
        const key = `s:${cleanCard.id}`;
        const cnt = counts.get(key) ?? 0;
        if (cnt < 2) {
          counts.set(key, cnt + 1);
          validCards.push({ kind: 'spell', cardId: cleanCard.id, card: cleanCard });
        }
      }
    }
  }

  // Pad to 16 cards if short
  for (const fallback of def.cards) {
    if (validCards.length >= 16) break;
    const key = getDeckEntryKey(fallback);
    const cnt = counts.get(key) ?? 0;
    if (cnt < 2) {
      counts.set(key, cnt + 1);
      validCards.push(fallback);
    }
  }

  return { id, name, legend, cards: validCards };
}
