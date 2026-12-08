import type { FloorColor, PlayerSimState, StructuredRule } from '../types';

export interface RuleActionContext {
  justLandedColor?: FloorColor | null;
  previousNonNeutralColor?: FloorColor;
  justJumped?: boolean;
  justWallKicked?: boolean;
  justDashed?: boolean;
  justUsedTrampoline?: boolean;
  justWarped?: boolean;
  justChangedAirDir?: boolean;
  justOvertakenPlayer?: boolean;
  justPassedAbovePlayer?: boolean;
  justCollectedCoin?: boolean;
}

/**
 * Safe, deterministic, zero-eval structured rule evaluator.
 * Evaluates all active StructuredRule definitions for a player on a tick
 * and returns the list of violated rule IDs (1..10).
 */
export function evaluateRulesForPlayer(
  player: PlayerSimState,
  allPlayers: PlayerSimState[],
  rules: StructuredRule[],
  ctx: RuleActionContext
): number[] {
  if (player.isSpectator || player.finished || player.eliminated) return [];
  if (player.graceTimer > 0) return [];

  const violated: number[] = [];

  for (const rule of rules) {
    if (checkSingleRule(rule, player, allPlayers, ctx)) {
      violated.push(rule.id);
    }
  }

  return violated;
}

function checkSingleRule(
  rule: StructuredRule,
  p: PlayerSimState,
  allPlayers: PlayerSimState[],
  ctx: RuleActionContext
): boolean {
  const { type, params } = rule;

  switch (type) {
    case 'forbidden_color': {
      const target = params.color;
      if (!target || target === 'neutral') return false;
      return p.onGround && p.currentFloorColor === target;
    }

    case 'max_consecutive_jumps': {
      const limit = params.count ?? 3;
      return Boolean(ctx.justJumped && p.consecutiveJumps >= limit);
    }

    case 'no_air_direction_change': {
      return Boolean(ctx.justChangedAirDir);
    }

    case 'no_overtake': {
      return Boolean(ctx.justOvertakenPlayer);
    }

    case 'max_idle_seconds': {
      const sec = params.seconds ?? 5;
      return p.idleTime >= sec;
    }

    case 'no_dash_on_color': {
      const target = params.color;
      if (!target) return false;
      return (p.dashing || Boolean(ctx.justDashed)) && p.onGround && p.currentFloorColor === target;
    }

    case 'forbidden_coin_parity': {
      if (p.coins <= 0) return false; // 0枚は除外
      if (params.parity === 'even') return p.coins % 2 === 0;
      if (params.parity === 'odd') return p.coins % 2 === 1;
      return false;
    }

    case 'no_pass_above_player': {
      if (ctx.justPassedAbovePlayer) return true;
      for (const other of allPlayers) {
        if (other.id === p.id || other.isSpectator || other.eliminated || other.finished) continue;
        const dx = Math.abs(p.x - other.x);
        const dy = other.y - p.y; // positive if p is above other
        if (dx < 26 && dy > 24 && dy < 110 && !p.onGround) {
          return true;
        }
      }
      return false;
    }

    case 'forbidden_color_transition': {
      if (!ctx.justLandedColor || ctx.justLandedColor === 'neutral') return false;
      return (
        ctx.previousNonNeutralColor === params.fromColor &&
        ctx.justLandedColor === params.toColor
      );
    }

    case 'no_dash_after_jump': {
      const sec = params.seconds ?? 2;
      return Boolean(ctx.justDashed && p.timeSinceJump < sec);
    }

    case 'no_crouch_on_color': {
      const target = params.color;
      if (!target) return p.crouching && p.onGround;
      return p.crouching && p.onGround && p.currentFloorColor === target;
    }

    case 'no_wall_kick': {
      return Boolean(ctx.justWallKicked);
    }

    case 'no_trampoline': {
      return Boolean(ctx.justUsedTrampoline);
    }

    case 'no_warp': {
      return Boolean(ctx.justWarped);
    }

    case 'no_ladder': {
      return p.onLadder;
    }

    case 'no_dash_in_air': {
      return Boolean(ctx.justDashed && !p.onGround);
    }

    case 'no_ice_dash': {
      return (p.dashing || Boolean(ctx.justDashed)) && p.onIce;
    }

    case 'no_consecutive_same_color': {
      if (!ctx.justLandedColor || ctx.justLandedColor === 'neutral') return false;
      return ctx.previousNonNeutralColor === ctx.justLandedColor;
    }

    default:
      return false;
  }
}
