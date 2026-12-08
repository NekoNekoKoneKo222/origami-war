import type { FloorColor, RuleValidationResult, StructuredRule } from '../types';

const COLOR_MAP: Array<{ keys: string[]; color: FloorColor; jp: string }> = [
  { keys: ['赤', 'あか', 'レッド', 'red'], color: 'red', jp: '赤い床' },
  { keys: ['青', 'あお', 'ブルー', 'blue'], color: 'blue', jp: '青い床' },
  { keys: ['黄', 'きいろ', 'イエロー', 'yellow'], color: 'yellow', jp: '黄色い床' },
  { keys: ['緑', 'みどり', 'グリーン', 'green'], color: 'green', jp: '緑の床' },
  { keys: ['紫', 'むらさき', 'パープル', 'purple'], color: 'purple', jp: '紫の床' },
  { keys: ['白', 'しろ', 'ホワイト', 'white'], color: 'white', jp: '白い床' },
  { keys: ['黒', 'くろ', 'ブラック', 'black'], color: 'black', jp: '黒い床' },
];

function extractColorsInOrder(text: string): Array<{ color: FloorColor; jp: string; idx: number }> {
  const found: Array<{ color: FloorColor; jp: string; idx: number }> = [];
  const lower = text.toLowerCase();
  for (const entry of COLOR_MAP) {
    let bestIdx = -1;
    for (const k of entry.keys) {
      const i = lower.indexOf(k);
      if (i !== -1 && (bestIdx === -1 || i < bestIdx)) {
        bestIdx = i;
      }
    }
    if (bestIdx !== -1) {
      found.push({ color: entry.color, jp: entry.jp, idx: bestIdx });
    }
  }
  found.sort((a, b) => a.idx - b.idx);
  return found;
}

function extractNumber(text: string, fallback: number): number {
  const normalized = text.replace(/[０-９]/g, (s) =>
    String.fromCharCode(s.charCodeAt(0) - 0xfee0)
  );
  const m = normalized.match(/(\d+(?:\.\d+)?)/);
  if (!m) return fallback;
  const n = parseFloat(m[1]);
  return Number.isFinite(n) ? n : fallback;
}

/**
 * Validates and parses a free-form Japanese rule sentence into a safe StructuredRule.
 * Rejects impossible, unfair, or uncheckable rules just like the AI reviewer spec.
 */
export function parseJapaneseRule(
  rawText: string,
  existingRules: Array<Pick<StructuredRule, 'type' | 'params'>> = []
): RuleValidationResult {
  const text = rawText.trim();
  if (text.length < 3) {
    return { valid: false, reason: 'ルール文章が短すぎます。具体的な禁止条件を入力してください。' };
  }

  // 1. Reject strictly prohibited / impossible rules
  if (
    /(一切|まったく|全く).*(動|移動|歩|走)|動いてはいけない|移動禁止|一歩も動/.test(text)
  ) {
    return { valid: false, reason: '却下：一切移動できないルールは攻略不可能なため禁止です。' };
  }
  if (/ゴール(してはいけない|禁止|不可)|クリア(してはいけない|禁止)/.test(text)) {
    return { valid: false, reason: '却下：ゴールを禁止するルールは攻略不可能なため禁止です。' };
  }
  if (/必ず違反|全員(即|無条件)|スタートした瞬間|開始直後に脱落/.test(text)) {
    return { valid: false, reason: '却下：必ず違反するルールは禁止です。' };
  }
  if (/(特定の|〇〇|プレイヤー[0-9]|ホスト)だけ.*(脱落|違反|負け)/.test(text)) {
    return { valid: false, reason: '却下：特定のプレイヤーだけを無条件で脱落させるルールは禁止です。' };
  }
  if (/現実|リアル|声を出|瞬き|呼吸|課金|端末/.test(text)) {
    return { valid: false, reason: '却下：ゲーム内で判定できないルールです。' };
  }

  const colors = extractColorsInOrder(text);

  let parsed: Omit<StructuredRule, 'id' | 'authorName'> | null = null;
  let normalizedSummary = '';

  // 2. Match rich rule archetypes
  if (colors.length >= 2 && /(から|→|->|の次に|直接)/.test(text)) {
    parsed = {
      originalText: text,
      type: 'forbidden_color_transition',
      params: { fromColor: colors[0].color, toColor: colors[1].color },
    };
    normalizedSummary = `${colors[0].jp}から${colors[1].jp}への直接移動を禁止`;
  } else if (/ジャンプ.*(以内|直後).*ダッシュ|ダッシュ.*ジャンプ.*以内/.test(text)) {
    const sec = Math.max(0.5, Math.min(5, extractNumber(text, 2)));
    parsed = {
      originalText: text,
      type: 'no_dash_after_jump',
      params: { seconds: sec },
    };
    normalizedSummary = `ジャンプ後${sec}秒以内のダッシュを禁止`;
  } else if (/(連続|続けて).*(ジャンプ|跳)/.test(text) || /ジャンプ.*回/.test(text)) {
    const count = Math.max(2, Math.min(6, Math.round(extractNumber(text, 3))));
    parsed = {
      originalText: text,
      type: 'max_consecutive_jumps',
      params: { count },
    };
    normalizedSummary = `${count}回連続ジャンプを禁止`;
  } else if (/空中.*(方向転換|振り返|反転|向きを変)/.test(text)) {
    parsed = {
      originalText: text,
      type: 'no_air_direction_change',
      params: {},
    };
    normalizedSummary = '空中での方向転換を禁止';
  } else if (/(追い越|抜か|先を越)/.test(text)) {
    parsed = {
      originalText: text,
      type: 'no_overtake',
      params: {},
    };
    normalizedSummary = '他のプレイヤーの追い越しを禁止';
  } else if (/(同じ場所|止ま|静止|立ち止ま|動かず)/.test(text)) {
    const sec = Math.max(2, Math.min(15, extractNumber(text, 5)));
    parsed = {
      originalText: text,
      type: 'max_idle_seconds',
      params: { seconds: sec },
    };
    normalizedSummary = `${sec}秒以上の静止を禁止`;
  } else if (/コイン.*偶数|偶数.*コイン/.test(text)) {
    parsed = {
      originalText: text,
      type: 'forbidden_coin_parity',
      params: { parity: 'even' },
    };
    normalizedSummary = 'コインの偶数枚所持（0枚除く）を禁止';
  } else if (/コイン.*奇数|奇数.*コイン/.test(text)) {
    parsed = {
      originalText: text,
      type: 'forbidden_coin_parity',
      params: { parity: 'odd' },
    };
    normalizedSummary = 'コインの奇数枚所持を禁止';
  } else if (/(頭上|真上|上を通)/.test(text)) {
    parsed = {
      originalText: text,
      type: 'no_pass_above_player',
      params: {},
    };
    normalizedSummary = '他のプレイヤーの頭上通過を禁止';
  } else if (/ダッシュ/.test(text) && /氷/.test(text)) {
    parsed = {
      originalText: text,
      type: 'no_ice_dash',
      params: {},
    };
    normalizedSummary = '氷の床の上でのダッシュを禁止';
  } else if (/ダッシュ/.test(text) && /空中/.test(text)) {
    parsed = {
      originalText: text,
      type: 'no_dash_in_air',
      params: {},
    };
    normalizedSummary = '空中ダッシュを禁止';
  } else if (/ダッシュ/.test(text) && colors.length >= 1) {
    parsed = {
      originalText: text,
      type: 'no_dash_on_color',
      params: { color: colors[0].color },
    };
    normalizedSummary = `${colors[0].jp}の上でのダッシュを禁止`;
  } else if (/しゃが/.test(text)) {
    parsed = {
      originalText: text,
      type: 'no_crouch_on_color',
      params: colors.length >= 1 ? { color: colors[0].color } : {},
    };
    normalizedSummary =
      colors.length >= 1 ? `${colors[0].jp}の上でのしゃがみを禁止` : 'しゃがみ行動を禁止';
  } else if (/壁キック|壁ジャンプ/.test(text)) {
    parsed = {
      originalText: text,
      type: 'no_wall_kick',
      params: {},
    };
    normalizedSummary = '壁キックを禁止';
  } else if (/トランポリン|バネ|跳ね/.test(text)) {
    parsed = {
      originalText: text,
      type: 'no_trampoline',
      params: {},
    };
    normalizedSummary = 'トランポリンの使用を禁止';
  } else if (/ワープ|ポータル/.test(text)) {
    parsed = {
      originalText: text,
      type: 'no_warp',
      params: {},
    };
    normalizedSummary = 'ワープポータルの使用を禁止';
  } else if (/はしご|梯子|ハシゴ/.test(text)) {
    parsed = {
      originalText: text,
      type: 'no_ladder',
      params: {},
    };
    normalizedSummary = 'はしごの使用を禁止';
  } else if (/同じ色.*連続|連続.*同じ色/.test(text)) {
    parsed = {
      originalText: text,
      type: 'no_consecutive_same_color',
      params: {},
    };
    normalizedSummary = '同じ色の床への連続着地を禁止';
  } else if (colors.length >= 1) {
    parsed = {
      originalText: text,
      type: 'forbidden_color',
      params: { color: colors[0].color },
    };
    normalizedSummary = `${colors[0].jp}を踏むことを禁止`;
  }

  if (!parsed) {
    return {
      valid: false,
      reason:
        '判定可能なルール形式として解釈できませんでした。「赤い床を踏んではいけない」「3回連続でジャンプ禁止」「コインを偶数枚所持禁止」のように記述してください。',
    };
  }

  // 3. Combination solvability check: don't allow banning > 3 floor colors at once
  if (parsed.type === 'forbidden_color') {
    const bannedColors = new Set(
      existingRules
        .filter((r) => r.type === 'forbidden_color' && r.params.color)
        .map((r) => r.params.color)
    );
    if (parsed.params.color && bannedColors.has(parsed.params.color)) {
      return { valid: false, reason: '同じ色の床禁止ルールが既に存在します。' };
    }
    if (bannedColors.size >= 3) {
      return {
        valid: false,
        reason: '組み合わせ審査却下：4色以上の床を同時禁止すると攻略不可能になる恐れがあります。',
      };
    }
  }

  // Don't allow both even and odd coin parity simultaneously
  if (parsed.type === 'forbidden_coin_parity') {
    const hasOpposite = existingRules.some(
      (r) => r.type === 'forbidden_coin_parity' && r.params.parity !== parsed!.params.parity
    );
    if (hasOpposite) {
      return {
        valid: false,
        reason: '組み合わせ審査却下：偶数・奇数の両方を禁止するとコイン取得が不可能になります。',
      };
    }
  }

  return {
    valid: true,
    rule: parsed,
    normalizedSummary,
  };
}

export const PRESET_RULE_POOL: Array<Omit<StructuredRule, 'id' | 'authorName'>> = [
  {
    originalText: '赤い床を踏んではいけない',
    type: 'forbidden_color',
    params: { color: 'red' },
  },
  {
    originalText: '3回連続でジャンプしてはいけない',
    type: 'max_consecutive_jumps',
    params: { count: 3 },
  },
  {
    originalText: '空中で方向転換してはいけない',
    type: 'no_air_direction_change',
    params: {},
  },
  {
    originalText: '他のプレイヤーを追い越してはいけない',
    type: 'no_overtake',
    params: {},
  },
  {
    originalText: '5秒以上同じ場所にいてはいけない',
    type: 'max_idle_seconds',
    params: { seconds: 5 },
  },
  {
    originalText: '黄色い床の上でダッシュしてはいけない',
    type: 'no_dash_on_color',
    params: { color: 'yellow' },
  },
  {
    originalText: 'コインを偶数枚所持してはいけない（0枚を除く）',
    type: 'forbidden_coin_parity',
    params: { parity: 'even' },
  },
  {
    originalText: '他のプレイヤーの頭上を通過してはいけない',
    type: 'no_pass_above_player',
    params: {},
  },
  {
    originalText: '青い床から赤い床に直接移動してはいけない',
    type: 'forbidden_color_transition',
    params: { fromColor: 'blue', toColor: 'red' },
  },
  {
    originalText: 'ジャンプしてから2秒以内にダッシュしてはいけない',
    type: 'no_dash_after_jump',
    params: { seconds: 2 },
  },
  {
    originalText: '紫の床を踏んではいけない',
    type: 'forbidden_color',
    params: { color: 'purple' },
  },
  {
    originalText: '壁キックをしてはいけない',
    type: 'no_wall_kick',
    params: {},
  },
  {
    originalText: 'ワープポータルを使ってはいけない',
    type: 'no_warp',
    params: {},
  },
  {
    originalText: '氷の床の上でダッシュしてはいけない',
    type: 'no_ice_dash',
    params: {},
  },
  {
    originalText: '緑の床の上でしゃがんではいけない',
    type: 'no_crouch_on_color',
    params: { color: 'green' },
  },
  {
    originalText: '空中ダッシュをしてはいけない',
    type: 'no_dash_in_air',
    params: {},
  },
];

/**
 * Generates a balanced, solvable 10-rule set (used by AI CHALLENGE or quick-fill).
 */
export function generateBalancedRuleSet(
  authorName = 'AI マスター',
  seed = Date.now()
): StructuredRule[] {
  const pool = [...PRESET_RULE_POOL];
  let s = seed % 2147483647;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  const chosen: StructuredRule[] = [];
  let forbiddenColorCount = 0;

  for (const item of pool) {
    if (chosen.length >= 10) break;
    if (item.type === 'forbidden_color') {
      if (forbiddenColorCount >= 2) continue;
      forbiddenColorCount++;
    }
    chosen.push({
      id: chosen.length + 1,
      authorName,
      ...item,
    });
  }

  return chosen;
}
