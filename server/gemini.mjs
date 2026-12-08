import { parseJapaneseRule, generateBalancedRuleSet } from '../dist/server-shared.mjs';

const ALLOWED_TYPES = new Set([
  'forbidden_color',
  'max_consecutive_jumps',
  'no_air_direction_change',
  'no_overtake',
  'max_idle_seconds',
  'no_dash_on_color',
  'forbidden_coin_parity',
  'no_pass_above_player',
  'forbidden_color_transition',
  'no_dash_after_jump',
  'no_crouch_on_color',
  'no_wall_kick',
  'no_trampoline',
  'no_warp',
  'no_ladder',
  'no_dash_in_air',
  'no_ice_dash',
  'no_consecutive_same_color',
]);

/**
 * Parses and validates a Japanese rule sentence using Gemini API when GEMINI_API_KEY
 * is set on the server, falling back cleanly to the built-in local Japanese NLP parser.
 * Never executes arbitrary code (no eval) and never exposes API keys to clients.
 */
export async function parseRuleServerSide(text, existingRules = []) {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

  // First run local impossibility guardrails & fast deterministic parser
  const localResult = parseJapaneseRule(text, existingRules);
  if (!apiKey) {
    return localResult;
  }
  if (localResult.valid) {
    return localResult;
  }

  // Ask Gemini to map creative Japanese phrasing into one of our safe structured rule types
  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const prompt = [
      'You are the rule reviewer for a 2D Japanese action platformer.',
      'Convert the user Japanese rule into STRICT JSON ONLY (no markdown).',
      'Reject rules that ban all movement, ban reaching the goal, always violate, target a specific player, or cannot be checked by the allowed types.',
      'NEVER silently substitute an unrelated rule. If unsupported, set valid=false and ask the creator in polite Japanese to rephrase.',
      'Allowed types: forbidden_color, max_consecutive_jumps, no_air_direction_change, no_overtake, max_idle_seconds, no_dash_on_color, forbidden_coin_parity, no_pass_above_player, forbidden_color_transition, no_dash_after_jump, no_crouch_on_color, no_wall_kick, no_trampoline, no_warp, no_ladder, no_dash_in_air, no_ice_dash, no_consecutive_same_color.',
      'Allowed colors: red, blue, yellow, green, purple, white, black.',
      'Return JSON format: {"valid": boolean, "reason": "Japanese explanation if invalid", "type": "...", "params": {...}, "normalizedSummary": "Japanese summary"}',
      `User rule: ${text}`,
    ].join('\n');

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.1 },
      }),
    });

    if (!res.ok) return localResult;
    const json = await res.json();
    const raw = json?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!raw) return localResult;

    const parsed = JSON.parse(raw);
    if (!parsed.valid) {
      return {
        valid: false,
        reason:
          parsed.reason ||
          'この条件はゲーム内で判定できません。別の表現に言い換えてください。',
      };
    }
    if (!ALLOWED_TYPES.has(parsed.type)) {
      return {
        valid: false,
        reason:
          '対応していないルール形式です。「赤い床を踏んではいけない」「3回連続ジャンプ禁止」のように言い換えてください。',
      };
    }

    return {
      valid: true,
      rule: {
        originalText: text.trim(),
        type: parsed.type,
        params: parsed.params && typeof parsed.params === 'object' ? parsed.params : {},
      },
      normalizedSummary: parsed.normalizedSummary || text.trim(),
    };
  } catch {
    return localResult;
  }
}

export async function generateRulesServerSide(authorName = 'AI マスター') {
  return generateBalancedRuleSet(authorName, Date.now());
}
