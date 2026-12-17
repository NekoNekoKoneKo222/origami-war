import {SOULVERSE_ROSTER,SOUL_MODES,SOUL_SHIFT_CD,soulverseProfile} from '../data/soulverseRoster';
import { battleRole } from '../data/combatRoles';
import { balanceDamage } from '../data/performanceBalance';
import { hasMastery, masterySlot } from '../data/mastery';
import { findSoulResonance, ResonanceTrigger } from '../data/soulResonance';
import EventEmitter from 'eventemitter3';
import { hasSoul, sanitizeSoulSelection, battleScore, ESCAPE_WARNING, ESCAPE_LIMIT, ESCAPE_DISTANCE, soulAttackRate, bellRequirement } from '../data/soulCustomize';
import {
  AimActionKind,
  AnimFrameTier,
  AquariumCreatureKind,
  AutoAimTarget,
  CardEffectKind,
  CardElementKind,
  CardMethodKind,
  CardTriggerKind,
  ChalkCompositeKind,
  ChalkNotebookEntry,
  ChalkShapeKind,
  CharacterId,
  ChemReagentKind,
  ClickClipboardItem,
  ClickDesktopAppKind,
  ClickMenuContext,
  ClickMenuOption,
  ClickTaskOption,
  ConstBuildOption,
  CpuBehavior,
  CraftedCardDef,
  CutInEvent,
  DuelistCardKind,
  DuelistDeckCardEntry,
  DuelistFusionKind,
  DuelistLegendKind,
  FighterInput,
  FighterState,
  GameMode,
  ItemBoxEntity,
  JumpPadEntity,
  KillFeedEntry,
  MousetrapGimmickKind,
  MousetrapTrapKind,
  MusicBeatRating,
  MusicBpm,
  NullFatigueKey,
  NullForm,
  ProgBalanceMode,
  ProjectileEntity,
  SandboxSettings,
  SavedDuelistDeck,
  SlashEffectEvent,
  SoulQuoteEvent,
  SpecialResonanceKind,
  SummonEntity,
  SwitchDeviceKind,
  SwitchLogicGate,
  TitanPartKey,
  TitanPartState,
  TrackEntity,
  WallEntity,
  WeaponId,
  ZoneEntity,
  DrinkKind,
  LightbearerUltChoice,
  MapId,
  ReiGameApp,
  ReiInventoryItemKind,
  ReiPuzzleColor,
  ReiRhythmRating,
  StaticObstacle,
} from '../types';
import { WEAPONS } from '../data/weapons';
import { CHARACTER_LIST, CHARACTERS } from '../data/characters';
import { BASE_DRINKS, getNextDrink, resolveDrinkProfile } from '../data/drinks';
import {
  REI_BATTERY_COST_APP_SWITCH,
  REI_BATTERY_COST_CHARGE,
  REI_BATTERY_COST_ITEM,
  REI_BATTERY_COST_SKILL1,
  REI_BATTERY_COST_ULT,
  REI_BATTERY_DRAIN_DEBUG_PER_SEC,
  REI_BATTERY_MAX,
  REI_BATTERY_RECHARGE_PER_SEC,
  REI_GAME_APPS,
  REI_GAME_APP_DEFS,
  REI_INVENTORY_ITEMS,
  REI_INVENTORY_ITEM_DEFS,
  REI_PUZZLE_COLORS,
  REI_PUZZLE_COLOR_HEX,
  REI_RHYTHM_BEAT_PERIOD,
  evaluateReiRhythmTiming,
  generateReiPuzzleBoard,
  pickDefaultReiSubApp,
} from '../data/reiGames';
import {
  CHALK_COMPOSITES,
  CHALK_SHAPES,
  createDefaultChalkNotebook,
  resolveChalkComposite,
  sanitizeChalkNotebook,
  simplifyChalkLine,
} from './chalkShapes';
import { ARENA_HALF_SIZE, getMapObstacles, getMapSpawns, SpawnPoint } from '../data/mapCityCrossing';
import { LIGHTBEARER_META_LINES } from '../data/littleLightEvent';
import {
  calculateCardBalance,
  createDefaultDuelistDeck,
  DUELIST_FUSION_RECIPES,
  DUELIST_LEGEND_META,
  DUELIST_MONSTER_META,
  getDeckEntryCost,
  getDuelistFusionMeta,
  sanitizeDuelistDeck,
  validateAndNormalizeCard,
} from '../data/cardAndDeckSystem';

export const FIXED_DT = 1 / 60;
export const MATCH_DURATION = 300; // 5 minutes
export const RESPAWN_TIME = 5.0;   // 5-second lightweight respawn
const BASE_MOVE_SPEED = 9.2;
const DASH_SPEED = 24.5;
const DASH_DURATION = 0.19;
const DASH_COOLDOWN = 1.6;
const GRAVITY = 28.0;

// Imagination Release (空想解放) constants
export const RELEASE_MIN_IMAG = 30;
export const RELEASE_ACTIVATION_COST = 15;
export const RELEASE_DRAIN_PER_SEC = 5;
export const RELEASE_MAX_DURATION = 12.0;
export const RELEASE_COOLDOWN = 20.0;
export const MIN_SKILL_COOLDOWN = 10.0;
export const MIN_ULT_COOLDOWN = 30.0;

export function getWeaponUltCooldown(wid: WeaponId): number {
  const custom = WEAPONS[wid].combat.ultCooldown;
  if (custom !== undefined) return Math.max(MIN_ULT_COOLDOWN, custom);
  // Stronger domain/summon/possession ults = 35s, high-impact line/storm ults = 32s, combo ult = 30s
  if (wid === 'eraser') return 30.0;
  if (wid === 'umbrella' || wid === 'railway') return 32.0;
  return 35.0;
}

// NULL Imagination Fatigue multipliers (1st: 100%, 2nd: 85%, 3rd: 65%, 4th: 40%, 5th+: 20%)
export const NULL_FATIGUE_MULT = [1.0, 0.85, 0.65, 0.4, 0.2] as const;

export function getNullFatigueMultiplier(uses: number): number {
  const idx = Math.min(4, Math.max(0, Math.floor(uses)));
  return NULL_FATIGUE_MULT[idx];
}

// NORMAL PROGRAMMER CHAOS & QUALITY balance helpers
export function getProgBalanceMode(chaos: number): ProgBalanceMode {
  if (chaos >= 80) return 'CHAOS';
  if (chaos <= 20) return 'QUALITY';
  return 'BALANCED';
}

export function getProgImagCost(f: FighterState, baseCost: number): number {
  if (f.characterId !== 'programmer') return baseCost;
  const mode = getProgBalanceMode(f.progChaos);
  if (mode === 'CHAOS') return Math.round(baseCost * 1.2);
  if (mode === 'QUALITY') return Math.max(1, Math.round(baseCost * 0.8));
  return baseCost;
}

// EDITOR PITCH UP playback speed tiers (1.0 -> 1.15 -> 1.3 -> 1.5 -> max 2.0x)
export const EDITOR_PITCH_SPEEDS = [1.0, 1.15, 1.3, 1.5, 2.0] as const;

export function getEditorPitchMultiplier(step: number): number {
  return EDITOR_PITCH_SPEEDS[Math.min(4, Math.max(0, Math.floor(step)))];
}

// ---- COMBAT BALANCE UPDATE: Archetypes, Intervals, Fatigue, Ranged/Melee Tuning ----
export type CombatArchetype =
  | 'fast_melee'
  | 'normal_melee'
  | 'heavy_melee'
  | 'mid_range'
  | 'ranged'
  | 'sniper'
  | 'aoe';

export const BASE_ATTACK_INTERVAL: Record<CombatArchetype, number> = {
  fast_melee: 0.45,
  normal_melee: 0.65,
  heavy_melee: 0.95,
  mid_range: 0.85,
  ranged: 1.10,
  sniper: 1.50,
  aoe: 1.25,
};

export const MIN_ATTACK_INTERVAL_FLOOR: Record<CombatArchetype, number> = {
  fast_melee: 0.26,
  normal_melee: 0.42,
  heavy_melee: 0.65,
  mid_range: 0.58,
  ranged: 0.75,
  sniper: 1.05,
  aoe: 0.85,
};

export const EDITOR_MIN_ATTACK_INTERVAL = 0.22;
export const MAX_STANDARD_ATTACK_SPEED_MULT = 1.5;
export const MAX_EDITOR_ATTACK_SPEED_MULT = 2.0;
export const MAX_MOVE_SPEED_BUFF_MULT = 1.45;
export const MIN_SLOW_SPEED_MULT = 0.5;

// Common Normal-Attack Imagination Fatigue (1st:100%, 2nd:100%, 3rd:90%, 4th:80%, 5th+:70%)
export const COMMON_FATIGUE_MULT = [1.0, 1.0, 0.9, 0.8, 0.7] as const;
export const COMMON_FATIGUE_RECOVERY_DELAY = 2.0;
export const COMMON_FATIGUE_RECOVERY_RATE = 1.25;

// Ranged normal attack adjustments (rebalanced so ranged and melee are both strong)
export const RANGED_NORMAL_DMG_MULT = 1.0;
export const RANGED_NORMAL_SPEED_MULT = 1.0;
export const RANGED_NORMAL_RANGE_MULT = 1.0;
export const RANGED_ATTACK_SLOW_MULT = 0.85;
export const RANGED_POST_ATTACK_SLOW_SEC = 0.15;

// Melee archetype buffs & Imagination Deflect (空想弾き)
export const MELEE_HP_MULT = 1.15;
export const MELEE_SPEED_MULT = 1.1;
export const MELEE_DASH_MULT = 1.2;
export const MELEE_KB_RESIST_MULT = 0.8;
export const DEFLECT_INTERNAL_COOLDOWN = 1.5;

export function getAnimFrameTier(gauge: number): AnimFrameTier {
  if (gauge >= 75) return 60;
  if (gauge >= 35) return 24;
  return 12;
}

export function getAnimImagCost(f: FighterState, baseCost: number): number {
  if (f.characterId !== 'animation') return baseCost;
  const tier = getAnimFrameTier(f.animFrameGauge);
  if (tier === 12) return Math.max(1, Math.round(baseCost * 0.8));
  if (tier === 60) return Math.round(baseCost * 1.25);
  return baseCost;
}

export function getConstImagCost(f: FighterState, baseCost: number): number {
  if (f.characterId !== 'construction') return baseCost;
  return f.imaginationReleased ? Math.max(1, Math.round(baseCost * 0.7)) : baseCost;
}

export function getEffectiveImagCost(f: FighterState, baseCost: number): number {
  if (f.characterId === 'programmer') return getProgImagCost(f, baseCost);
  if (f.characterId === 'animation') return getAnimImagCost(f, baseCost);
  if (f.characterId === 'construction') return getConstImagCost(f, baseCost);
  return baseCost;
}

export function getMusicBeatPhase(elapsed: number, bpm: MusicBpm): number {
  return (elapsed * (bpm / 60)) % 1.0;
}

export function evaluateMusicBeat(elapsed: number, bpm: MusicBpm, widened: boolean): { rating: MusicBeatRating; mult: number } {
  const phase = getMusicBeatPhase(elapsed, bpm);
  const dist = Math.min(phase, 1.0 - phase);
  const perfectWin = widened ? 0.2 : 0.12;
  const goodWin = widened ? 0.34 : 0.24;
  if (dist <= perfectWin) return { rating: 'PERFECT', mult: 1.25 };
  if (dist <= goodWin) return { rating: 'GOOD', mult: 1.1 };
  return { rating: 'NORMAL', mult: 1.0 };
}

export function createFreshTitanParts(): Record<TitanPartKey, TitanPartState> {
  return {
    rightArm: { hp: 25, maxHp: 25, broken: false, repairTimer: 0 },
    leftArm: { hp: 25, maxHp: 25, broken: false, repairTimer: 0 },
    legs: { hp: 25, maxHp: 25, broken: false, repairTimer: 0 },
    armor: { hp: 28, maxHp: 28, broken: false, repairTimer: 0 },
    core: { hp: 33, maxHp: 33, broken: false, repairTimer: 0 },
  };
}

export function isMeleeArchetype(charId: CharacterId): boolean {
  return (
    charId === 'shigure' ||
    charId === 'signal' ||
    charId === 'unknown' ||
    charId === 'editor' ||
    charId === 'cattia' ||
    charId === 'animation' ||
    charId === 'construction' ||
    charId === 'chronos' ||
    charId === 'crusher' ||
    charId === 'slime' ||
    charId === 'volt' || charId === 'broom' ||
    charId === 'strider'
  );
}

export function isRangedNormalAttack(f: FighterState): boolean {
  if (f.characterId === 'null') return f.nullForm === 'shot';
  if (f.characterId === 'rei') return f.reiActiveApp !== 'action';
  return (
    f.characterId === 'iroha' ||
    f.characterId === 'rail' ||
    f.characterId === 'mirror' ||
    f.characterId === 'click' ||
    f.characterId === 'programmer' ||
    f.characterId === 'musician' ||
    f.characterId === 'bowler' ||
    f.characterId === 'aquarium' ||
    f.characterId === 'chemist' ||
    f.characterId === 'mousetrap' ||
    f.characterId === 'switch' ||
    f.characterId === 'card_maker' ||
    f.characterId === 'duelist' ||
    f.characterId === 'drinker' ||
    f.characterId === 'chalk' ||
    f.characterId === 'ren' ||
    f.characterId === 'lightbearer' || f.characterId === 'bug' || f.characterId === 'patch' || (f.characterId==='collector'||f.characterId==='aster')
  );
}

export function getFighterCombatArchetype(f: FighterState): CombatArchetype {
  switch (f.characterId) {
    case 'volt':
    case 'cattia':
    case 'editor':
    case 'strider':
      return 'fast_melee';
    case 'unknown':
      return f.unknownPossessedTimer > 0 ? 'normal_melee' : 'fast_melee';
    case 'shigure':
    case 'animation':
    case 'chronos':
    case 'slime':
      return 'normal_melee';
    case 'signal':
    case 'construction':
    case 'crusher':
      return 'heavy_melee';
    case 'null':
      return f.nullForm === 'blade' ? 'normal_melee' : f.nullForm === 'fist' ? 'heavy_melee' : 'ranged';
    case 'rei':
      return f.reiActiveApp === 'action' ? 'normal_melee' : f.reiActiveApp === 'shooting' ? 'ranged' : 'mid_range';
    case 'iroha':
    case 'click':
    case 'musician':
    case 'bowler':
    case 'aquarium':
    case 'chemist':
    case 'mousetrap':
    case 'switch':
    case 'card_maker':
    case 'duelist':
    case 'drinker':
    case 'chalk':
    case 'ren':
    case 'lightbearer':
      return 'mid_range';
    case 'rail':
    case 'mirror':
    case 'programmer':
    case 'bug':
    case 'patch':
    case 'aster':
    case 'collector':
      return 'ranged';
    case 'broom': return 'normal_melee';
  }
}

export function getCommonFatigueMultiplier(stacks: number): number {
  const idx = Math.min(4, Math.max(0, Math.floor(stacks)));
  return COMMON_FATIGUE_MULT[idx];
}

export function getOptimalRangeMultiplier(travelDist: number): number {
  if (travelDist <= 2.0) return 0.88;
  if (travelDist >= 4.0) return 1.0;
  return 0.88 + ((travelDist - 2.0) / 2.0) * 0.12;
}

export function computeNormalAttackInterval(f: FighterState, postComboBonus = 0): number {
  if (f.characterId === 'volt') return f.voltOverdrive > 0 ? 0.36 : 0.48;
  if (f.characterId === 'bug'||f.characterId==='patch') return .55+postComboBonus;
  if(f.characterId==='broom')return .60+postComboBonus;
  // LIGHTBEARER: 0.50s LIGHT SHOT interval
  if (f.characterId === 'lightbearer') {
    const optMult = f.progOptimizeTimer > 0 ? 1.25 : f.progAllyOptimizeTimer > 0 ? 1.125 : 1.0;
    const domSlow = f.chronosSlowedByDominion ? 0.85 : 1.0;
    return Math.max(0.38, (0.50 + postComboBonus) / (optMult * domSlow));
  }
  // CHALK: 0.50s chalk dust slash interval
  if (f.characterId === 'chalk') {
    const optMult = f.progOptimizeTimer > 0 ? 1.25 : f.progAllyOptimizeTimer > 0 ? 1.125 : 1.0;
    const domSlow = f.chronosSlowedByDominion ? 0.85 : 1.0;
    return Math.max(0.38, (0.50 + postComboBonus) / (optMult * domSlow));
  }
  // REN: 0.45s electrical signal shot interval
  if (f.characterId === 'ren') {
    const optMult = f.progOptimizeTimer > 0 ? 1.25 : f.progAllyOptimizeTimer > 0 ? 1.125 : 1.0;
    const domSlow = f.chronosSlowedByDominion ? 0.85 : 1.0;
    return Math.max(0.34, (0.45 + postComboBonus) / (optMult * domSlow));
  }
  // DRINKER: 0.48s compressed liquid shot interval
  if (f.characterId === 'drinker') {
    const optMult = f.progOptimizeTimer > 0 ? 1.25 : f.progAllyOptimizeTimer > 0 ? 1.125 : 1.0;
    const domSlow = f.chronosSlowedByDominion ? 0.85 : 1.0;
    return Math.max(0.36, (0.48 + postComboBonus) / (optMult * domSlow));
  }
  // STRIDER: 0.55s kick interval
  if (f.characterId === 'strider') {
    const optMult = f.progOptimizeTimer > 0 ? 1.25 : f.progAllyOptimizeTimer > 0 ? 1.125 : 1.0;
    const domSlow = f.chronosSlowedByDominion ? 0.85 : 1.0;
    return Math.max(0.40, (0.55 + postComboBonus) / (optMult * domSlow));
  }
  // CLICK Rework: crisp 0.32s LEFT CLICK normal attack interval (supports DOUBLE CLICK within 0.8s)
  if (f.characterId === 'click') {
    const optMult = f.progOptimizeTimer > 0 ? 1.25 : f.progAllyOptimizeTimer > 0 ? 1.125 : 1.0;
    const domSlow = f.chronosSlowedByDominion ? 0.85 : 1.0;
    return Math.max(0.24, (0.32 + postComboBonus) / (optMult * domSlow));
  }
  // AQUARIUM: 0.40s mid-range Aqua Shot interval
  if (f.characterId === 'aquarium') {
    const optMult = f.progOptimizeTimer > 0 ? 1.25 : f.progAllyOptimizeTimer > 0 ? 1.125 : 1.0;
    const domSlow = f.chronosSlowedByDominion ? 0.85 : 1.0;
    return Math.max(0.28, (0.40 + postComboBonus) / (optMult * domSlow));
  }
  // CHEMIST: 0.55s mid-range colored reagent flask interval
  if (f.characterId === 'chemist') {
    const optMult = f.progOptimizeTimer > 0 ? 1.25 : f.progAllyOptimizeTimer > 0 ? 1.125 : 1.0;
    const domSlow = f.chronosSlowedByDominion ? 0.85 : 1.0;
    return Math.max(0.36, (0.55 + postComboBonus) / (optMult * domSlow));
  }
  // MOUSETRAP / SWITCH / SLIME / CARD MAKER / DUELIST balanced mid/close-mid attack intervals
  if (
    f.characterId === 'mousetrap' ||
    f.characterId === 'switch' ||
    f.characterId === 'slime' ||
    f.characterId === 'card_maker' ||
    f.characterId === 'duelist'
  ) {
    const base = f.characterId === 'mousetrap' ? 0.50 : 0.48;
    const optMult = f.progOptimizeTimer > 0 ? 1.25 : f.progAllyOptimizeTimer > 0 ? 1.125 : 1.0;
    const domSlow = f.chronosSlowedByDominion ? 0.85 : 1.0;
    return Math.max(0.34, (base + postComboBonus) / (optMult * domSlow));
  }

  // BOWLER strict minimum attack interval: 1.2s shared across ranged roll & melee swing (no rapid switch!)
  if (f.characterId === 'bowler') {
    const dominionSlow = f.chronosSlowedByDominion ? 0.85 : 1.0;
    return Math.max(1.2, (1.2 + postComboBonus) / dominionSlow);
  }

  // CHRONOS 3-hand cycle: 時針 0.95s, 分針 0.65s, 秒針 0.45s (TIME DOMINION +25% atk spd, respects min floor)
  if (f.characterId === 'chronos') {
    const handBase = f.chronosHandStep === 0 ? 0.95 : f.chronosHandStep === 1 ? 0.65 : 0.45;
    const domBoost = Math.max(f.chronosFast>0?1.35:1,f.chronosInTimeDominion?1.25:1);
    const optMult = f.progOptimizeTimer > 0 ? 1.25 : f.progAllyOptimizeTimer > 0 ? 1.125 : 1.0;
    const domSlow = f.chronosSlowedByDominion ? 0.85 : 1.0;
    const spdMult = Math.min(MAX_STANDARD_ATTACK_SPEED_MULT, domBoost * optMult) * domSlow;
    const floor = f.chronosHandStep === 0 ? 0.68 : f.chronosHandStep === 1 ? 0.48 : 0.34;
    return Math.max(floor, (handBase + postComboBonus) / spdMult);
  }

  const arch = getFighterCombatArchetype(f);
  const base = (f.characterId==='musician'?.60:BASE_ATTACK_INTERVAL[arch]) + postComboBonus;
  const optMult = f.progOptimizeTimer > 0 ? 1.25 : f.progAllyOptimizeTimer > 0 ? 1.125 : 1.0;
  const domSlow = (f.chronosSlowedByDominion ? 0.85 : 1.0) * (f.slimeAtkSlowTimer > 0 ? 0.72 : 1.0);

  let totalSpdMult = optMult;
  let floor = MIN_ATTACK_INTERVAL_FLOOR[arch];

  if (f.characterId === 'editor') {
    const pitchMult = getEditorPitchMultiplier(f.editorPitchStep);
    const studioMult = f.editorInStudio ? 1.15 : 1.0;
    totalSpdMult = Math.min(MAX_EDITOR_ATTACK_SPEED_MULT, pitchMult * studioMult * optMult);
    floor = EDITOR_MIN_ATTACK_INTERVAL;
  } else if (f.characterId === 'animation') {
    const tier = getAnimFrameTier(f.animFrameGauge);
    const tierSpd = tier === 12 ? 0.85 : tier === 60 ? 1.22 : 1.0;
    totalSpdMult = Math.min(MAX_STANDARD_ATTACK_SPEED_MULT, totalSpdMult * tierSpd);
  } else if (f.characterId === 'musician') {
    floor=.44;
    const bpmSpd = Math.min(1.35,(f.musicBpm === 180 ? 1.15 : 1.0)*(f.musicFever>0?1.2:f.musicCombo>=10?1.1:1));
    totalSpdMult = Math.min(MAX_STANDARD_ATTACK_SPEED_MULT, totalSpdMult * bpmSpd);
  } else {
    totalSpdMult = Math.min(MAX_STANDARD_ATTACK_SPEED_MULT, totalSpdMult);
  }

  return Math.max(floor, base / (totalSpdMult * domSlow));
}

// Universal Parry Shield constants
export const UNIVERSAL_PARRY_WINDOW = 0.2;
export const UNIVERSAL_PARRY_COOLDOWN = 4.0;
export const UNIVERSAL_PARRY_RECOVERY = 0.5;
export const UNIVERSAL_PARRY_FAIL_COST = 15;
export const UNIVERSAL_PARRY_REWARD = 10;
export const UNIVERSAL_PARRY_STAGGER = 0.6;

// Per-character Hit-Stop durations
const HIT_STOP_DURATIONS = {
  light: 0.025,
  normal: 0.045,
  heavy: 0.08,
  parry: 0.1,
  ult: 0.12,
} as const;

export interface SimEvents {
  hit: (data: { x: number; y: number; z: number; damage: number; color: number; isHeavy: boolean; targetId: string; attackerId: string }) => void;
  slash: (data: SlashEffectEvent) => void;
  ko: (data: { killer: FighterState | null; victim: FighterState; weaponId: WeaponId; entry: KillFeedEntry }) => void;
  dash: (data: { fighterId: string; x: number; z: number; dirX: number; dirZ: number; color: number }) => void;
  skill: (data: { fighterId: string; weaponId: WeaponId; slot: 1 | 2; x: number; z: number; color: number }) => void;
  ult: (data: CutInEvent & { x: number; z: number }) => void;
  reflect: (data: { x: number; z: number; color: number }) => void;
  deflect: (data: { fighterId: string; x: number; z: number; color: number }) => void;
  parry_success: (data: { fighterId: string; x: number; z: number; color: number; isRanged: boolean }) => void;
  parry_fail: (data: { fighterId: string; x: number; z: number; color: number }) => void;
  release: (data: { fighterId: string; weaponId: WeaponId; active: boolean; x: number; z: number; color: number }) => void;
  pickup: (data: { x: number; z: number; effect: 'heal' | 'speed' | 'bomb' }) => void;
  quote: (data: SoulQuoteEvent) => void;
  soul_resonance: (data:{fighterIds:string[];title:string;trigger:ResonanceTrigger;quote:SoulQuoteEvent;x:number;z:number;color:number})=>void;
  switch: (data: { fighterId: string; weaponId: WeaponId }) => void;
  prog_update_toast: (data: { fighterId: string; isPlayer: boolean }) => void;
  prog_game_banner: (data: { kind: 'start' | 'over'; isPlayer: boolean; fighterName: string }) => void;
  editor_pitch_slash: (data: { fighterId: string; isPlayer: boolean; pitchMult: number }) => void;
  editor_upload_card: (data: { fighterName: string; title: string; likes: number; comments: number; isPlayer: boolean }) => void;
  lets_play_resonance: (data: {
    phase: 'start' | 'edit' | 'upload';
    progName: string;
    editorName: string;
    likes?: number;
    comments?: number;
    speedMult?: number;
    title?: string;
    isPlayerInvolved: boolean;
  }) => void;
  cattia_sfx: (data: { kind: 'meow' | 'purr' | 'scratch'; step?: number; pitch?: number; isPlayer: boolean }) => void;
  creative_sfx: (data: { kind: 'anim_flip' | 'anim_word' | 'music_note' | 'bass_boost' | 'bpm_switch' | 'block_place' | 'block_build'; rating?: MusicBeatRating; bpm?: number; isPlayer: boolean }) => void;
  time_strike_sfx: (data: {
    kind: 'bowling_roll' | 'pin_crash' | 'strike' | 'turkey' | 'clock_tick' | 'time_stop' | 'rewind' | 'midnight_bell';
    count?: number;
    handStep?: number;
    isPlayer: boolean;
  }) => void;
  bowler_banner: (data: { text: string; sub: string; color: string; isPlayer: boolean }) => void;
  special_resonance: (data: { kind: SpecialResonanceKind; title: string; subtitle: string; color: string; isPlayerInvolved: boolean }) => void;
  card_crafted: (data: { fighterId: string; isPlayer: boolean; card: CraftedCardDef }) => void;
  little_light_quest: (data: {
    fighterId?: string;
    quest: 'auraHeal100' | 'revealTraps10' | 'useSaveWorld' | 'useReturnHome' | 'restoreLantern';
    amount: number;
  }) => void;
  lb_sfx: (data: { fighterId?: string; kind: 'chime' | 'door' | 'break'; isPlayer: boolean }) => void;
  gameover: (data: { rankings: FighterState[] }) => void;
}

export const MAX_SANDBOX_CPUS = 10;

const CPU_BEHAVIOR_BADGE: Record<CpuBehavior, string> = {
  passive: '攻撃なし',
  stationary_attack: '移動なし',
  mobile_attack: '移動攻撃',
};

export class BattleSimulation extends EventEmitter<SimEvents> {
  public mode: GameMode = 'soul_battle';
  public mapId: MapId = 'city_crossing';
  public timeRemaining: number = MATCH_DURATION;
  public elapsed: number = 0;
  public finished: boolean = false;
  public cameraShake: number = 0;
  public sandboxInfinite: boolean = false;
  public sandboxSettings: SandboxSettings = {
    infiniteImagination: true,
    noCooldowns: false,
    playerInvincible: false,
    autoRespawnCpu: true,
  };
  public soulCustomizeEnabled = false;
  public playerSoulSelection: number[] = [0, 2];
  public playerMasteryMask=0;
  private soulResonanceSeen=new Set<string>();
  private soulResonanceCooldown=0;
  private soulResonancePoll=0;
  public playerDuelistDeck: SavedDuelistDeck = createDefaultDuelistDeck();
  public playerSavedCards: CraftedCardDef[] = [];
  public playerChalkNotebook: ChalkNotebookEntry[] = createDefaultChalkNotebook();

  public getStaticObstacles(): StaticObstacle[] {
    return getMapObstacles(this.mapId);
  }

  public getSpawnPoints(): SpawnPoint[] {
    return getMapSpawns(this.mapId);
  }

  public setPlayerLoadoutConfig(
    deck: SavedDuelistDeck,
    savedCards: CraftedCardDef[],
    chalkNotebook?: ChalkNotebookEntry[]
  ): void {
    this.playerDuelistDeck = sanitizeDuelistDeck(deck);
    this.playerSavedCards = savedCards.slice(0, 20).map((c) => validateAndNormalizeCard(c));
    if (chalkNotebook) {
      this.playerChalkNotebook = sanitizeChalkNotebook(chalkNotebook);
      const player = this.fighters[0];
      if (player && player.isPlayer && player.characterId === 'chalk') {
        player.chalkNotebook = this.playerChalkNotebook.map((e) => ({ ...e }));
      }
    }
  }

  public fighters: FighterState[] = [];
  public projectiles: ProjectileEntity[] = [];
  public walls: WallEntity[] = [];
  public summons: SummonEntity[] = [];
  public itemBoxes: ItemBoxEntity[] = [];
  public jumpPads: JumpPadEntity[] = [];
  public tracks: TrackEntity[] = [];
  public zones: ZoneEntity[] = [];
  public killFeed: KillFeedEntry[] = [];

  private nextEntityId = 1;
  private nextAttackId = 1;
  private nextFeedId = 1;
  private quoteCooldown = 0;
  private reiBatchDamage = new Map<string, number>();

  public reset(mode: GameMode, playerCharId: CharacterId = 'aster', mapId?: MapId): void {
    this.mode = mode;
    if (mapId) this.mapId = mapId;
    this.reiBatchDamage.clear();
    this.sandboxSettings = {
      infiniteImagination: true,
      noCooldowns: false,
      playerInvincible: false,
      autoRespawnCpu: true,
    };
    this.sandboxInfinite = mode === 'sandbox' && this.sandboxSettings.infiniteImagination;
    this.timeRemaining = mode === 'sandbox' ? 999 : MATCH_DURATION;
    this.elapsed = 0;
    this.finished = false;
    this.cameraShake = 0;
    this.fighters = [];
    this.projectiles = [];
    this.walls = [];
    this.summons = [];
    this.itemBoxes = [];
    this.jumpPads = [];
    this.tracks = [];
    this.zones = [];
    this.killFeed = [];
    this.quoteCooldown = 0;
    this.soulResonanceSeen.clear();this.soulResonanceCooldown=0;this.soulResonancePoll=0;

    const totalFighters = mode === 'duel' ? 2 : mode === 'sandbox' ? 4 : 8;
    const isTeamMode = mode === 'team_battle';

    // Player fighter (index 0, team 0)
    const pSpawn = this.getSpawnPoints()[0];
    const pDef = CHARACTERS[playerCharId];
    this.fighters.push(
      this.createFighter('player', pDef.name, playerCharId, true, pSpawn.x, pSpawn.z, 0, 'mobile_attack')
    );

    // Pair resonance-compatible allies on Team 0 in TEAM BATTLE & SANDBOX
    const resonanceDefaultPartner: Partial<Record<CharacterId, CharacterId>> = {
      aster:'chronos',chronos:'aster',strider:'signal',signal:'strider',lightbearer:'crusher',crusher:'lightbearer',mirror:'duelist',duelist:'mirror',null:'collector',
      programmer: 'editor',
      editor: 'programmer',
      animation: 'musician',
      musician: 'animation',
      construction: 'cattia',
      cattia: 'construction',
      collector:'null',drinker:'collector',bug:'patch',patch:'bug',volt:'rei',
    };
    const proposedPartner=resonanceDefaultPartner[playerCharId];
    const partnerChar:CharacterId|null=(isTeamMode||mode==='sandbox')&&proposedPartner&&SOULVERSE_ROSTER.includes(proposedPartner)?proposedPartner:null;

    const otherChars = SOULVERSE_ROSTER.filter((id) => id !== playerCharId && id !== partnerChar);

    if (mode === 'sandbox') {
      // Spawn 1 of each sandbox CPU role by default (Passive Dummy, Stationary Attacker, Mobile Attacker)
      const defaultRoles: Array<{ behavior: CpuBehavior; ox: number; oz: number; cid: CharacterId }> = [
        { behavior: 'passive', ox: 0, oz: -6.0, cid: otherChars[0] ?? 'shigure' },
        { behavior: 'stationary_attack', ox: 6.5, oz: -7.5, cid: otherChars[1] ?? 'signal' },
        { behavior: 'mobile_attack', ox: -7.5, oz: -10.0, cid: otherChars[2] ?? 'iroha' },
      ];
      for (const spec of defaultRoles) {
        const sx = this.clampArena(pSpawn.x + spec.ox);
        const sz = this.clampArena(pSpawn.z + spec.oz);
        const cDef = CHARACTERS[spec.cid];
        const cpuFighter = this.createFighter(
          `cpu_${this.nextEntityId++}`,
          `${cDef.name} [${CPU_BEHAVIOR_BADGE[spec.behavior]}]`,
          spec.cid,
          false,
          sx,
          sz,
          1,
          spec.behavior
        );
        cpuFighter.sandboxHomeX = sx;
        cpuFighter.sandboxHomeZ = sz;
        this.fighters.push(cpuFighter);
      }
      // Keep optional resonance ally partner on team 0 if applicable
      if (partnerChar) {
        const cDef = CHARACTERS[partnerChar];
        const sx = this.clampArena(pSpawn.x + 2.8);
        const sz = this.clampArena(pSpawn.z - 1.5);
        const allyFighter = this.createFighter(
          `cpu_${this.nextEntityId++}`,
          `${cDef.name} [味方]`,
          partnerChar,
          false,
          sx,
          sz,
          0,
          'mobile_attack'
        );
        allyFighter.ultGauge = 100;
        allyFighter.resonanceGauge = 100;
        this.fighters.push(allyFighter);
      }
    } else {
      const cpuPool: CharacterId[] = partnerChar
        ? [partnerChar, ...otherChars, playerCharId]
        : [...otherChars, playerCharId, ...otherChars];
      const usedCounts = new Map<CharacterId, number>([[playerCharId, 1]]);

      for (let i = 1; i < totalFighters; i++) {
        const sp = this.getSpawnPoints()[i % this.getSpawnPoints().length];
        const cid = cpuPool[(i - 1) % cpuPool.length];
        const count = (usedCounts.get(cid) ?? 0) + 1;
        usedCounts.set(cid, count);
        const cDef = CHARACTERS[cid];
        const displayName = count > 1 ? `${cDef.name} #${count}` : cDef.name;
        const isAllyPartner = i === 1 && partnerChar !== null;
        const team = isTeamMode ? (i < 4 ? 0 : 1) : isAllyPartner ? 0 : this.nextEntityId++;
        const cpuFighter = this.createFighter(`cpu_${i}`, displayName, cid, false, sp.x, sp.z, team, 'mobile_attack');
        this.fighters.push(cpuFighter);
      }
    }

    // Opening player & clone soul banter (or CONSTRUCTION × CRUSHER rival banter if both are present)
    const player = this.getPlayer();
    if (player) {
      const rival =
        player.characterId === 'crusher'
          ? this.fighters.find((ft) => ft.characterId === 'construction')
          : player.characterId === 'construction'
            ? this.fighters.find((ft) => ft.characterId === 'crusher')
            : null;
      if (rival) {
        const crusherF = player.characterId === 'crusher' ? player : rival;
        const builderF = player.characterId === 'construction' ? player : rival;
        this.emitCrusherRivalBanter(crusherF, builderF, 'titan');
      } else {
        this.emitBanter(player, 'start', true);
      }
    }
  }

  public setSandboxSettings(partial: Partial<SandboxSettings>): void {
    this.sandboxSettings = { ...this.sandboxSettings, ...partial };
    this.sandboxInfinite = this.mode === 'sandbox' && this.sandboxSettings.infiniteImagination;
    if (this.mode === 'sandbox' && this.sandboxSettings.noCooldowns) {
      const p = this.getPlayer();
      if (p) {
        p.dashCooldown = 0;
        p.skill1Cooldown = 0;
        p.skill2Cooldown = 0;
        p.ultCooldown = 0;
        p.releaseCooldown = 0;
        p.universalParryCooldown = 0;
        p.deflectCooldown = 0;
        p.switchCooldown = 0;
      }
    }
  }

  public fillSandboxUlt(): void {
    if (this.mode !== 'sandbox') return;
    const p = this.getPlayer();
    if (!p) return;
    p.ultGauge = 100;
    p.ultCooldown = 0;
    p.resonanceGauge = 100;
    if (p.alive) {
      p.hp = p.maxHp;
      p.imagination = p.maxImagination;
      this.emit('pickup', { x: p.x, z: p.z, effect: 'speed' });
    }
  }

  public getSandboxCpuCount(): number {
    let count = 0;
    for (const f of this.fighters) {
      if (!f.isPlayer) count++;
    }
    return count;
  }

  private findSandboxSpawnPos(): { x: number; z: number } {
    const p = this.getPlayer();
    const baseX = p ? p.x : 0;
    const baseZ = p ? p.z : 0;
    const baseAngle = p ? Math.atan2(p.facingZ, p.facingX) : -Math.PI / 2;

    const radii = [5.5, 7.5, 9.5, 12.0];
    const angleOffsets = [0, 0.45, -0.45, 0.9, -0.9, 1.5, -1.5, Math.PI];

    for (const r of radii) {
      for (const aOff of angleOffsets) {
        const ang = baseAngle + aOff + (Math.random() - 0.5) * 0.12;
        const cx = this.clampArena(baseX + Math.cos(ang) * r);
        const cz = this.clampArena(baseZ + Math.sin(ang) * r);
        let blocked = false;
        for (const ob of this.getStaticObstacles()) {
          if (Math.abs(cx - ob.x) < ob.w * 0.5 + 1.2 && Math.abs(cz - ob.z) < ob.d * 0.5 + 1.2) {
            blocked = true;
            break;
          }
        }
        if (blocked) continue;
        for (const other of this.fighters) {
          if (!other.alive) continue;
          if (Math.hypot(cx - other.x, cz - other.z) < 2.2) {
            blocked = true;
            break;
          }
        }
        if (!blocked) return { x: cx, z: cz };
      }
    }
    const fallback = this.getSpawnPoints()[this.nextEntityId % this.getSpawnPoints().length];
    return { x: fallback.x, z: fallback.z };
  }

  public spawnSandboxCpu(behavior: CpuBehavior, charChoice: CharacterId | 'random' = 'random'): FighterState | null {
    if (this.mode !== 'sandbox') return null;
    if (this.getSandboxCpuCount() >= MAX_SANDBOX_CPUS) return null;

    const cid: CharacterId =
      charChoice === 'random'
        ? SOULVERSE_ROSTER[Math.floor(Math.random() * SOULVERSE_ROSTER.length)]
        : charChoice;
    const cDef = CHARACTERS[cid];
    const pos = this.findSandboxSpawnPos();
    const id = `cpu_${this.nextEntityId++}`;
    const displayName = `${cDef.name} [${CPU_BEHAVIOR_BADGE[behavior]}]`;
    const cpu = this.createFighter(id, displayName, cid, false, pos.x, pos.z, 1, behavior);
    cpu.sandboxHomeX = pos.x;
    cpu.sandboxHomeZ = pos.z;
    cpu.invulnTimer = 0.35;

    // Face toward player on spawn
    const p = this.getPlayer();
    if (p) {
      const dx = p.x - pos.x;
      const dz = p.z - pos.z;
      const len = Math.hypot(dx, dz) || 1;
      cpu.facingX = dx / len;
      cpu.facingZ = dz / len;
    }

    this.fighters.push(cpu);
    this.emit('dash', { fighterId: cpu.id, x: cpu.x, z: cpu.z, dirX: cpu.facingX, dirZ: cpu.facingZ, color: cDef.colorHex });
    return cpu;
  }

  public removeSandboxCpu(id: string): boolean {
    if (this.mode !== 'sandbox') return false;
    const idx = this.fighters.findIndex((f) => f.id === id && !f.isPlayer);
    if (idx < 0) return false;
    this.fighters.splice(idx, 1);
    this.projectiles = this.projectiles.filter((p) => p.ownerId !== id);
    this.walls = this.walls.filter((w) => w.ownerId !== id);
    this.summons = this.summons.filter((s) => s.ownerId !== id);
    this.itemBoxes = this.itemBoxes.filter((b) => b.ownerId !== id);
    this.jumpPads = this.jumpPads.filter((j) => j.ownerId !== id);
    this.tracks = this.tracks.filter((t) => t.ownerId !== id);
    this.zones = this.zones.filter((z) => z.ownerId !== id);
    return true;
  }

  public clearSandboxCpus(): void {
    if (this.mode !== 'sandbox') return;
    const removedIds = new Set<string>();
    this.fighters = this.fighters.filter((f) => {
      if (f.isPlayer) return true;
      removedIds.add(f.id);
      return false;
    });
    if (removedIds.size === 0) return;
    this.projectiles = this.projectiles.filter((p) => !removedIds.has(p.ownerId));
    this.walls = this.walls.filter((w) => !removedIds.has(w.ownerId));
    this.summons = this.summons.filter((s) => !removedIds.has(s.ownerId));
    this.itemBoxes = this.itemBoxes.filter((b) => !removedIds.has(b.ownerId));
    this.jumpPads = this.jumpPads.filter((j) => !removedIds.has(j.ownerId));
    this.tracks = this.tracks.filter((t) => !removedIds.has(t.ownerId));
    this.zones = this.zones.filter((z) => !removedIds.has(z.ownerId));
  }

  private createFighter(
    id: string,
    name: string,
    characterId: CharacterId,
    isPlayer: boolean,
    x: number,
    z: number,
    teamOverride?: number,
    cpuBehavior: CpuBehavior = 'mobile_attack'
  ): FighterState {
    const cDef = CHARACTERS[characterId];
    const weapons = [...cDef.weapons];
    const masteryMask=isPlayer&&soulverseProfile(characterId)?this.playerMasteryMask&15:0;
    const baseMaxHp = battleRole(characterId).hp;
    return {
      id,
      name,
      characterId,
      soulShiftCooldown:4,soulShiftTimer:0,
      masteryMask,masteryMatch:{skills:0,otherSkills:0,damage:0,ults:0},masteryProcTimer:0,
      asterWish:characterId==='aster'?20:0,asterOrbId:null,asterOrbTimer:0,asterSlicerTimer:0,
      collectorCaps:characterId==='collector'?2:0,collectorCoin:0,collectorCapTimer:0,
      isPlayer,
      cpuBehavior,
      team: teamOverride !== undefined ? teamOverride : isPlayer ? 0 : this.nextEntityId++,
      x,
      y: 0,
      z,
      vx: 0,
      vz: 0,
      vy: 0,
      facingX: 0,
      facingZ: -1,
      radius: 0.72,
      hp: baseMaxHp,
      maxHp: baseMaxHp,
      imagination: 100,
      maxImagination: 100,
      ultGauge: isPlayer && this.sandboxInfinite ? 100 : 0,
      weapons,
      activeSlot: 0,
      weaponId: weapons[0],
      switchCooldown: 0,
      attackCooldown: 0,
      nextAttackAllowedTime: 0,
      attackAnimTimer: 0,
      attackRecoveryTimer: 0,
      rangedAttackSlowTimer: 0,
      normalFatigueStacks: 0,
      normalFatigueIdleTimer: 0,
      deflectCooldown: 0,
      chargeTimer: 0,
      isCharging: false,
      wasAttackHeld: false,
      dashTimer: 0,
      dashCooldown: 0,
      dashDirX: 0,
      dashDirZ: -1,
      skill1Cooldown: 0,
      skill2Cooldown: 0,
      ultCooldown: 0,
      skill1PendingCd: false,
      skill2PendingCd: false,
      ultPendingCd: false,
      skillGlowTimer: 0,
      imaginationReleased: false,
      releaseTimer: 0,
      releaseCooldown: 0,
      universalParryTimer: 0,
      universalParryCooldown: 0,
      universalParryTriggered: false,
      universalParryRecoveryTimer: 0,
      passiveBuffTimer: 0,
      passiveReady: false,
      passiveProcCooldown: 0,
      paintMarkTimer: 0,
      unknownState: 'NORMAL',
      unknownSeparatedTimer: 0,
      unknownPossessedTimer: 0,
      unknownComboStep: 0,
      unknownComboResetTimer: 0,
      unknownCannonTimer: 0,
      unknownCannonDirX: 0,
      unknownCannonDirZ: -1,
      unknownCannonEnhanced: false,
      unknownRushTimer: 0,
      unknownRushDirX: 0,
      unknownRushDirZ: -1,
      inDreamLeakZone: false,
      nullForm: 'blade',
      nullFatigue: { blade: 0, shot: 0, fist: 0, shield: 0, wing: 0 },
      nullFatigueDelay: { blade: 0, shot: 0, fist: 0, shield: 0, wing: 0 },
      nullShieldTimer: 0,
      nullShieldMaxTimer: 1.6,
      nullShieldHp: 0,
      nullShieldMaxHp: 70,
      nullWingTimer: 0,
      nullWingDirX: 0,
      nullWingDirZ: -1,
      nullWingSpeed: 28,
      nullUltComboTimer: 0,
      nullUltComboStep: 0,
      nullManifestTimer: 0,
      nullManifestKind: 'none',
      clickMenuTimer: 0,
      clickMenuContext: 'self',
      clickMenuTargetId: null,
      clickMenuTargetX: x,
      clickMenuTargetZ: z,
      clickShieldTimer: 0,
      clickShieldHp: 0,
      clickClipboard: [],
      clickActiveSlot: 0,
      clickDoubleClickHits: {},
      clickDoubleClickCd: {},
      clickUndoHistory: [{ t: 0, x, z }],
      clickUndoSampleTimer: 0,
      clickTaskTimer: 0,
      clickTaskCenterX: x,
      clickTaskCenterZ: z,
      clickDesktopAppCd: 0,
      clickSelectedTimer: 0,
      sealAttackTimer: 0,
      sealSkillTimer: 0,
      sealDashTimer: 0,
      sealImmunityTimer: 0,
      portalTeleportCd: 0,
      lastNormalAttack: null,
      progChaos: 50,
      progOptimizeTimer: 0,
      progAllyOptimizeTimer: 0,
      progBurstLeft: 0,
      progBurstTimer: 0,
      progBurstDirX: 0,
      progBurstDirZ: -1,
      progBurstAttackId: '',
      bugHitboxTimer: 0,
      bugHitboxMult: 1.0,
      bugGhostTimer: 0,
      progHitQuoteCooldown: 0,
      editorPitchStep: 0,
      editorPitchResetTimer: 0,
      editorComboStep: 0,
      editorHyperTimer: 0,
      editorHyperDirX: 0,
      editorHyperDirZ: -1,
      editorHyperHits: {},
      editorHyperHitTimers: {},
      editorLikes: 0,
      editorComments: 0,
      editorUploadLikesLeft: 0,
      editorUploadCommentsLeft: 0,
      editorUploadTimer: 0,
      editorUploadHitCounts: {},
      editorGlassesLostTimer: 0,
      editorGlassesDropCd: 0,
      editorGlassesX: 0,
      editorGlassesZ: 0,
      editorInStudio: false,
      editorLowHpQuoteCd: 0,
      resonanceGauge: this.mode === 'sandbox' ? 100 : this.mode === 'team_battle' ? 60 : 0,
      editorResLikesLeft: 0,
      editorResCommentsLeft: 0,
      editorResTimer: 0,
      cattiaComboStep: 0,
      cattiaComboResetTimer: 0,
      cattiaDecoyTimer: 0,
      cattiaPurrBuffTimer: 0,
      cattiaPurrDrMult: 1.0,
      cattiaInSecondCat: false,
      cattiaBehindAlertTimer: 0,
      cattiaBehindAlertCd: 0,
      cattiaPlayfulCd: 0,
      cattiaWaveCd: 0,
      cattiaPounceReadyTimer: 0,
      cattiaPounceCd: 0,
      cattiaAffectionTimer: 0,
      cattiaMood: 'idle',
      cattiaSoulWord: characterId === 'cattia' ? 'まだあそぶ' : '',
      cattiaSoulWordTimer: characterId === 'cattia' ? 3.0 : 0,
      cattiaFeintRecastTimer: 0,
      cattiaFeintProjId: null,
      cattiaBondGauge: 0,
      cattiaBondDodgeCd: 0,
      animComboStep: 0,
      animComboResetTimer: 0,
      animFrameGauge: 45,
      animOverdriveTimer: 0,
      animWordCd: 0,
      animSquashTimer: 0,
      animLastAttackDirX: 0,
      animLastAttackDirZ: -1,
      animLastAttackDmg: 14,
      animLastAttackRange: 3.6,
      animLastAttackStep: 0,
      animHasRecordedAttack: false,
      musicBpm: 180,
      musicGenre: 0, musicCombo: 0, musicFever: 0, musicUltHits: {}, musicPulseTargets: [], musicStagePulse: 0,
      musicBpmTimer: 0,
      musicClimaxTimer: 0,
      musicClimaxBeatTimer: 0,
      musicClimaxTelegraph: 0,
      musicClimaxHitTimers: {},
      musicInLiveStage: false,
      musicLastRating: '',
      musicLastRatingTimer: 0,
      constMenuTimer: 0,
      constTitanTimer: 0,
      constTitanHp: 0,
      constTitanMaxHp: 90,
      constTitanShieldTimer: 0,
      constTitanParts: createFreshTitanParts(),
      bowlerFrameThrow: 0,
      bowlerPinsKnockedThisFrame: 0,
      bowlerStrikeStreak: 0,
      bowlerNextBonus: 'none',
      bowlerBannerText: '',
      bowlerBannerTimer: 0,
      bowlerUltTimer: 0,
      bowlerUltThrowsLeft: 0,
      bowlerUltThrowTimer: 0,
      bowlerUltScore: 0,
      bowlerUltOriginX: 0,
      bowlerUltOriginZ: 0,
      bowlerUltDirX: 0,
      bowlerUltDirZ: -1,
      bowlerInMyLane: false,
      bowlerCurveSpin: 0.45,
      chronosHandStep: 0,
      chronosClockHours: characterId==='chronos'?4:0,
      chronosTick: 0, chronosFast: 0, fourHold1: 0, fourHold2: 0, fourHoldUlt: 0, chronosUsedSave: false, chronosPreview:null, chronosPreviewLong:null,
      chronosHistory: [],
      chronosHistoryTimer: 0,
      chronosTimeStopTimer: 0,
      chronosTimeStopImmunity: 0,
      chronosInTimeDominion: false,
      chronosSlowedByDominion: false,
      chronosAfterimageTimer: 0,
      chronosAfterimageX: 0,
      chronosAfterimageZ: 0,
      aquariumFishStacks: characterId==='aquarium'?3:0,
      aquariumSchoolSerial: 0, aquariumSchoolHits: {},
      aquariumFishGainCd: 0,
      aquariumSkyTickTimer: 0,
      aquariumCreature: 'goldfish',
      aquariumInSky: false,
      crusherAnalysisTargetId: null,
      crusherAnalysisStacks: 0,
      crusherInFactory: false,
      crusherDefDownTimer: 0,
      crusherMachineStopTimer: 0,
      crusherRivalBanterCd: 0,
      chemMenuTimer: 0,
      chemMixBuffer: [],
      chemFormula: [],
      chemInLab: false,
      chemLastColorIdx: 0,
      chemChainQueue: [],
      chemChainTimer: 0,
      mousetrapSelectedTrap: 'snare',
      mousetrapMindStacks: 0,
      mousetrapMindDecayTimer: 0,
      mousetrapChainActiveTimer: 0,
      mousetrapChainQueue: [],
      mousetrapChainTimer: 0,
      mousetrapChainHits: {},
      mousetrapInHouse: false,
      mousetrapGimmickCd: 0,
      switchSelectedDevice: 'bomb',
      switchLogicGate: 'OR',
      switchInLab: false,
      switchNotPulseTimer: 0,
      switchNextNodeNum: 1,
      slimeStickyStacks: 0,
      slimeStickyTimer: 0,
      slimeAtkSlowTimer: 0,
      slimeInPool: false,
      slimePoolSlowed: false,
      cardCraftPoints: 25,
      cardDraftName: '',
      cardDraftMethod: 'line',
      cardDraftElement: 'fire',
      cardDraftEffect: 'knockback',
      cardDraftSecondaryEffect: null,
      cardDraftTrigger: 'instant',
      cardDeck: isPlayer ? this.playerSavedCards.slice(0, 5).map((c) => ({ ...c })) : [],
      cardTempSlot: null,
      cardActiveIdx: 0,
      cardPackQueue: [],
      cardPackTimer: 0,
      cardInStudio: false,
      duelistMana: 5,
      ...this.buildInitialDuelistState(isPlayer),
      duelistInField: false,
      striderSpeedMeter: 0,
      striderDropKickTimer: 0,
      striderDropKickDirX: 0,
      striderDropKickDirZ: -1,
      striderDropKickHitIds: new Set<string>(),
      striderOverboostTimer: 0,
      striderOverboostDirX: 0,
      striderOverboostDirZ: -1,
      striderOverboostHitIds: new Set<string>(),
      striderWallKickTimer: 0,
      striderWallKickDirX: 0,
      striderWallKickDirZ: -1,
      striderWallKickReady: false,
      striderUltCharging: false,
      striderUltChargeTimer: 0,
      striderFullThrottleTimer: 0,
      striderFullThrottleMaxTimer: 0,
      striderFullThrottleDirX: 0,
      striderFullThrottleDirZ: -1,
      striderFullThrottleSpeedMult: 2.5,
      striderFullThrottleTickTimer: 0,
      striderCarriedIds: [],
      striderInOverdriveRoad: false,
      drinkerActiveDrink: 'cola',
      drinkerActiveMix: null,
      drinkerActiveColorHex: BASE_DRINKS.cola.colorHex,
      drinkerStock: 3,
      drinkerMaxStock: 3,
      drinkerRefillTimer: 8.0,
      drinkerDrinkMotionTimer: 0,
      drinkerDrinkPending: null,
      drinkerBuffTimer: 0,
      drinkerBuffMaxTimer: 8.0,
      drinkerBuffLabel: '',
      drinkerBuffIcon: '',
      drinkerBuffColor: '#38bdf8',
      drinkerBuffAtkMult: 1.0,
      drinkerBuffSpeedMult: 1.0,
      drinkerBuffDrMult: 1.0,
      drinkerBuffCdRateMult: 1.0,
      drinkerBuffJumpBoost: 0,
      drinkerWheelOpen: false,
      drinkerS1HoldTimer: 0,
      drinkerWasS1Held: false,
      drinkerRocketTimer: 0,
      drinkerRocketDirX: 0,
      drinkerRocketDirZ: -1,
      drinkerRocketContactCds: {},
      drinkerRocketSprayTimer: 0,
      drinkerRocketSprayCds: {},
      drinkerInFactory: false,
      drinkerVendingDispenseTimer: 0,
      drinkerVendingDispenseColor: 0x38bdf8,
      drinkerAtkDownTimer: 0,
      drinkerAtkDownMult: 1.0,
      chalkAmount: 100,
      chalkDrawMode: 'none',
      chalkSelectedQuickShape: 'circle',
      chalkNotebook: (isPlayer ? this.playerChalkNotebook : createDefaultChalkNotebook()).map((e) => ({ ...e })),
      chalkActiveSlot: 0,
      chalkS1HoldTimer: 0,
      chalkWasS1Held: false,
      chalkS1LongTriggered: false,
      chalkS2HoldTimer: 0,
      chalkWasS2Held: false,
      chalkS2LongTriggered: false,
      chalkBoardDrawTimer: 0,
      chalkBoardTargetX: x,
      chalkBoardTargetZ: z,
      chalkBoardAttackCd: 0,
      chalkStealthTimer: 0,
      chalkUltOpenTimer: 0,
      chalkUltQueue: [],
      chalkAutoUlt: false, chalkUltHits: {}, chalkUltZoneIds: [],
      chalkUltSpawnTimer: 0,
      chalkInBlackboardWorld: false,
      chalkMarkTimer: 0,
      chalkCircleRootTimer: 0,
      chalkCircleRootId: null,
      chalkCircleImmunityTimer: 0,
      chalkArrowImmunityTimer: 0,
      renAddressBook: [],
      renSelectedTargetId: null,
      renConnectionTargetId: null,
      renConnectionTimer: 0,
      renS2HoldTimer: 0,
      renWasS2Held: false,
      renS2Mode: 'send',
      renGroupCallTargetIds: [],
      renGroupCallTimer: 0,
      renInConnectedWorld: false,
      renRivalBanterDone: false,
      renCrosstalkRootTimer: 0,
      renCrosstalkRootImmunity: 0,
      renCrosstalkGroupId: null,
      renCrosstalkOwnerId: null,
      reiActiveApp: 'action',
      reiSubApp: null,
      reiAppSwitchCd: 0,
      reiMorphAnimTimer: 0,
      reiComboCount: 0,
      reiComboTimer: 0,
      reiComboMilestones: 0,
      reiComboGainCd: 0,
      reiComboLastAttackId: '',
      reiChargeBonusReady: false,
      reiActionComboStep: 0,
      reiActionComboResetTimer: 0,
      reiActionDashTimer: 0,
      reiActionDashDirX: 0,
      reiActionDashDirZ: -1,
      reiActionDashHitsLeft: 0,
      reiActionDashHitTimer: 0,
      reiShieldHp: 0,
      reiShieldTimer: 0,
      reiPuzzleColorIdx: 0,
      reiPuzzleUiOpen: false,
      reiPuzzleBoard: generateReiPuzzleBoard(),
      reiRhythmLastRating: '',
      reiRhythmRatingTimer: 0,
      reiRhythmBurstLeft: 0,
      reiRhythmBurstWindow: 0,
      reiRhythmBurstHits: 0,
      reiGroundPoundTimer: 0,
      reiGroundPoundEnhanced: false,
      reiInventory: characterId === 'rei' ? [REI_INVENTORY_ITEMS[Math.floor(Math.random() * REI_INVENTORY_ITEMS.length)]] : [],
      reiSelectedItemSlot: 0,
      reiItemBoxTimer: 15.0,
      reiSpeedItemTimer: 0,
      reiPowerItemTimer: 0,
      reiS1HoldTimer: 0,
      reiWasS1Held: false,
      reiS1LongTriggered: false,
      reiS2HoldTimer: 0,
      reiWasS2Held: false,
      reiS2LongTriggered: false,
      reiAppMenuOpen: false,
      reiInvMenuOpen: false,
      reiGameWorldApp: null,
      reiGameWorldTimer: 0,
      reiActionWorldFollowCd: 0,
      reiPuzzleJumpBoostTimer: 0,
      patchPoints:0, patchScanTimes:{}, patchNerf:0, patchGuard:0, dustGauge:0, mtSkillHold:0, mtUltHold:0, mtCombo:0, mtComboTimer:0, mtLastTrap:"",
      bugGauge: 0, bugDup: 0, bugAnchorX: 0, bugAnchorZ: 0, bugAnchorTimer: 0, bugUltTimer: 0, bugUltTick: 0, bugUltCount: 0, bugUltX: 0, bugUltZ: 0, bugUltSerial: 0, bugUltHits: {},
      voltEnergy: 50, voltHold: 0, voltOverdrive: 0, voltLock: 0, voltCombo: 0, voltLinks: [], voltLinkTime: 0, voltLinkTick: 0,
      reiBattery: REI_BATTERY_MAX,
      reiRivalBanterDone: false,
      lbGuardCooldown: 0,
      lbLanternHp: 60,
      lbLanternMaxHp: 60,
      lbLuminance: 100,
      lbLanternBroken: false,
      lbLanternRestoreTimer: 0,
      lbLanternDeployed: false,
      lbLanternX: x,
      lbLanternZ: z,
      lbLanternDeployTimer: 0,
      lbLanternRecalling: false,
      lbLanternRecallStartX: x,
      lbLanternRecallStartZ: z,
      lbLanternRecallProgress: 0,
      lbLanternAuraHealGiven: {},
      lbLanternAuraTickTimer: 0,
      lbUltChoiceOpen: false,
      lbUltChoiceTimer: 0,
      lbUltSaveWorldTelegraph: 0,
      lbUltSaveWorldLuminance: 100,
      lbUltReturnHomeDoorTimer: 0,
      lbUltReturnHomeDoorX: x,
      lbUltReturnHomeDoorZ: z,
      lbReleasePulseTimer: 0,
      lbInLastSun: false,
      lbIdleTimer: 0,
      lbMetaQuoteCd: 0,
      lbLowHpQuoted: false,
      lbShardsCollected: 0,
      lbAstraGuidanceMsg: '',
      lbAstraGuidanceTimer: 0,
      lbTrailBuffTimer: 0,
      resonanceKind: null,
      resonanceBuffTimer: 0,
      resonanceProcCd: 0,
      resonanceProcsLeft: 0,
      hitStopTimer: 0,
      lastHitStopAttackId: '',
      recentHitAttackIds: new Map<string, number>(),
      bufferedDash: false,
      bufferedSkill1: false,
      bufferedSkill2: false,
      bufferedUlt: false,
      bufferedParry: false,
      bufferedRelease: false,
      bufferedSwitchSlot: -1,
      invulnTimer: 1.0,
      stunTimer: 0,
      stunImmunityTimer: 0,
      positionControlImmunityTimer: 0,
      pullTimer: 0,
      pullDuration: 0,
      pullStartX: 0,
      pullStartZ: 0,
      pullGoalX: 0,
      pullGoalZ: 0,
      pullLastT: 0,
      kbVx: 0,
      kbVz: 0,
      kbRecentHits: 0,
      kbDiminishTimer: 0,
      slowTimer: 0,
      slowFactor: 0.55,
      speedBuffTimer: 0,
      imaginationNullTimer: 0,
      parryTimer: 0,
      rideTimer: 0,
      rideDirX: 0,
      rideDirZ: -1,
      combatLockTimer: 0,
      attackingFlag: false,
      alive: true,
      respawnTimer: 0,
      kos: 0,
      soulSelection: this.soulCustomizeEnabled ? (isPlayer ? sanitizeSoulSelection(this.playerSoulSelection) : sanitizeSoulSelection([Math.floor(Math.random()*4), Math.floor(Math.random()*4)])) : [],
      soulProcTimer: 0,
      escapeTimer: 0, escapePenalties: 0, escapeDamage: 0,escapeDamageTimer:0,escapeContactTimer:0,escapeLastX:x,escapeLastZ:z,
      deaths: 0,
      damageDealt: 0,
      lastHitBy: null,
      lastHitTimer: 0,
      coatColor: cDef.appearance.coatColor,
      accentColor: cDef.appearance.accentColor,
      flashTimer: 0,
      autoAimTargetDist: null,
    };
  }

  public getPlayer(): FighterState | undefined {
    return this.fighters[0];
  }

  /**
   * Finds the nearest valid hostile target within action-appropriate range for Quick-Fire Auto-Aim.
   * Excludes allies (same team), KO'd fighters, and invincible targets (invulnTimer > 0).
   */
  public findAutoAimTarget(shooter: FighterState, action: AimActionKind = 'normal'): AutoAimTarget | null {
    if (!shooter || !shooter.alive) return null;
    const maxRange = this.getAutoAimRange(shooter, action);
    let bestScore = maxRange;
    let best: AutoAimTarget | null = null;

    for (const other of this.fighters) {
      if (other.id === shooter.id || !other.alive || other.team === shooter.team) continue;
      if (other.invulnTimer > 0) continue;
      const dx = other.x - shooter.x;
      const dz = other.z - shooter.z;
      const dist = Math.hypot(dx, dz);
      if (dist <= 0.05 || dist > maxRange) continue;
      if(shooter.characterId==='aster'&&!this.voltVisible(shooter,other))continue;
      if (shooter.characterId === 'lightbearer' && action === 'normal' && !this.voltVisible(shooter, other)) continue;
      if ((shooter.characterId === 'bug' || shooter.characterId==='patch') && action !== 'skill1' && !this.voltVisible(shooter,other)) continue;
      if (shooter.characterId === 'volt') {
        if (!this.voltVisible(shooter, other)) continue;
        if (action === 'normal' && dist > ((shooter.voltCombo + 1) % 3 === 0 ? 3.7 : 3.1) + other.radius) continue;
      }
      // CHALK 「黒板消し」 chalk dust stealth conceals CHALK from distant enemy auto-aim
      if (other.chalkStealthTimer > 0 && dist > 4.0) continue;
      if (dist < bestScore) {
        bestScore = dist;
        best = {
          id: other.id,
          x: other.x,
          z: other.z,
          dirX: dx / dist,
          dirZ: dz / dist,
          dist,
        };
      }
    }

    if(shooter.characterId==='volt'&&action==='skill2') {
      const ally=this.fighters.filter(t=>t.alive&&t.id!==shooter.id&&t.team===shooter.team&&this.voltVisible(shooter,t)&&Math.hypot(t.x-shooter.x,t.z-shooter.z)<=12).filter(t=>t.characterId==='rei'?t.reiBattery<70:t.characterId==='lightbearer'?t.lbLuminance<70:t.characterId==='construction'?t.constTitanTimer>0&&t.constTitanHp<65:t.characterId==='ren'?t.skill1Cooldown>2:t.imagination<60).sort((a,b)=>Math.hypot(a.x-shooter.x,a.z-shooter.z)-Math.hypot(b.x-shooter.x,b.z-shooter.z))[0];
      if(ally){const dx=ally.x-shooter.x,dz=ally.z-shooter.z,dist=Math.hypot(dx,dz);if(dist>.05)return {id:ally.id,x:ally.x,z:ally.z,dirX:dx/dist,dirZ:dz/dist,dist};}
    }
    // Also allow targeting hostile summons (unknown_soul gets normal priority; other summons slight penalty so fighters win ties)
    for (const s of this.summons) {
      if(shooter.characterId==='aster'&&(action==='skill2'||action==='ult'))break;
      // VOLT's connection and dash only hit fighters, never summons.
      if (shooter.characterId === 'volt' && (action === 'skill1' || action === 'skill2' || action === 'ult')) break;
      if (s.hp <= 0 || s.ownerId === shooter.id) continue;
      if (
        s.kind !== 'unknown_soul' &&
        s.kind !== 'paint_creature' &&
        s.kind !== 'mirror_clone' &&
        s.kind !== 'prog_cpu' &&
        s.kind !== 'const_turret'
      ) {
        continue;
      }
      const owner = this.fighters.find((ft) => ft.id === s.ownerId);
      if (owner && owner.team === shooter.team) continue;
      const dx = s.x - shooter.x;
      const dz = s.z - shooter.z;
      const dist = Math.hypot(dx, dz);
      if (dist <= 0.05 || dist > maxRange) continue;
      const priorityDist = s.kind === 'unknown_soul' ? dist : dist + 2.5;
      if (priorityDist < bestScore) {
        bestScore = priorityDist;
        best = {
          id: s.id,
          x: s.x,
          z: s.z,
          dirX: dx / dist,
          dirZ: dz / dist,
          dist,
        };
      }
    }

    // Respect CATTIA's decoy disruption subtly when shooter is affected
    if (best && shooter.cattiaDecoyTimer > 0) {
      const wobble = Math.sin(this.elapsed * 17.3 + shooter.x) >= 0 ? 0.24 : -0.24;
      const cos = Math.cos(wobble);
      const sin = Math.sin(wobble);
      const rx = best.dirX * cos - best.dirZ * sin;
      const rz = best.dirX * sin + best.dirZ * cos;
      best = {
        ...best,
        dirX: rx,
        dirZ: rz,
      };
    }

    return best;
  }

  // Shared by the authoritative attack and the client reticle; manual aim must actually face a nearby enemy.
  public lightbearerCanSweep(f: FighterState, dirX = f.facingX, dirZ = f.facingZ): boolean {
    if (f.characterId !== 'lightbearer' || f.lbLanternBroken || f.lbLanternDeployed || f.lbLanternRecalling) return false;
    return this.fighters.some(t => {
      if (!t.alive || t.id === f.id || t.team === f.team) return false;
      const dx = t.x - f.x, dz = t.z - f.z, d = Math.hypot(dx, dz);
      return d <= 3 && (d < 0.01 || (dx * dirX + dz * dirZ) / d >= 0.5) && this.voltVisible(f, t);
    });
  }

  private getAutoAimRange(f: FighterState, action: AimActionKind): number {
    const wid = f.weaponId;
    if(wid==='starchart')return action==='normal'?14:action==='charge'?16:action==='skill2'?10:12;
    if(wid==='capcase')return action==='normal'?14:action==='charge'?16:action==='skill1'?(f.imaginationReleased?18:16):action==='skill2'?7:18;
    if(wid==='headphones')return action==='normal'?13:action==='charge'?18:action==='skill1'?10:action==='skill2'?12:12;
    if(wid==='fishbowl')return action==='skill1'?16:action==='skill2'?15:action==='ult'?25:12;
    if(wid==='chalk')return action==='skill1'?10:action==='skill2'?12:action==='ult'?15:10;
    if (wid === 'stellarlantern' && action === 'normal') return 13;
    if(wid==='usbdrive')return action==='normal'?14:action==='charge'?16:action==='skill1'?8:action==='skill2'?12:8;
    if(wid==='broomstick')return action==='normal'?4.2:action==='charge'?13:action==='skill1'?5:action==='skill2'?7:6;
    if(wid==='glitchcart')return action==='normal'?14:action==='charge'?16:action==='skill1'?(f.imaginationReleased?10:7):action==='skill2'?16:12;
    if(wid==='powerbank')return action==='normal'?5:action==='charge'?18:action==='skill1'?6:action==='skill2'?12:5;
    if (action === 'normal' || action === 'charge') {
      if (wid === 'mouse') return 11.5;
      if (wid === 'railway' || wid === 'handmirror' || wid === 'laptop') return 24.0;
      if (wid === 'phone' || wid === 'paintbrush') return 21.5;
      if (wid === 'eraser') return f.nullForm === 'shot' ? 21.0 : 12.0;
      if (wid === 'umbrella' && f.imaginationReleased) return 15.0;
      if (wid === 'catheadband' && (action === 'charge' || f.cattiaPounceReadyTimer > 0)) return 13.5;
      return 12.0;
    }
    if (action === 'skill1') {
      if (wid === 'enigma' || wid === 'railway') return 24.0;
      if (wid === 'laptop' || wid === 'mouse' || wid === 'glasses' || wid === 'stopsign' || wid === 'blocks') return 15.0;
      return 16.0;
    }
    if (action === 'skill2') {
      if (wid === 'stopsign' || wid === 'railway') return 25.0;
      return 18.0;
    }
    // ult
    if (wid === 'railway') return 28.0;
    return 20.0;
  }

  private resolveCastDist(f: FighterState, defaultDist: number, minDist: number, maxDist: number): number {
    if (f.autoAimTargetDist !== null && Number.isFinite(f.autoAimTargetDist)) {
      return Math.max(minDist, Math.min(maxDist, f.autoAimTargetDist));
    }
    return defaultDist;
  }

  public getRankings(): FighterState[] {
    return [...this.fighters].sort((a, b) => {
      if (battleScore(b) !== battleScore(a)) return battleScore(b) - battleScore(a);
      // Equal net score: a player penalized for stalling cannot win on the KO/death tiebreak alone.
      if (a.escapePenalties !== b.escapePenalties) return a.escapePenalties - b.escapePenalties;
      if (a.deaths !== b.deaths) return a.deaths - b.deaths;
      return b.damageDealt - a.damageDealt;
    });
  }

  // Solo and duel matches use individual KO scoring; team/sandbox excluded.
  private updateEscapePressure(dt: number): void {
    if (this.mode !== 'duel' && this.mode !== 'soul_battle') return;
    const scores = this.fighters.map(battleScore);
    for(let i=0;i<this.fighters.length;i++){
      const f=this.fighters[i];
      f.escapeDamageTimer=Math.max(0,(f.escapeDamageTimer??0)-dt);
      f.escapeContactTimer=Math.max(0,(f.escapeContactTimer??0)-dt);
      const movedX=f.x-(f.escapeLastX??f.x),movedZ=f.z-(f.escapeLastZ??f.z);
      f.escapeLastX=f.x;f.escapeLastZ=f.z;
      if(f.escapeDamageTimer<=0)f.escapeDamage=0;
      if(!f.alive||scores[i]<=0||this.fighters.some((t,j)=>t.team!==f.team&&scores[j]>=scores[i])){
        f.escapeTimer=0;f.escapeDamage=0;f.escapeDamageTimer=0;continue;
      }
      let nearest:FighterState|undefined,dist=Infinity;
      for(const t of this.fighters){if(t.team===f.team||!t.alive||t.invulnTimer>0)continue;
        const d=Math.hypot(t.x-f.x,t.z-f.z);if(d<dist){dist=d;nearest=t;}}
      if(!nearest)continue;
      const close=dist<=ESCAPE_DISTANCE&&this.voltVisible(f,nearest);
      // Active fighting pauses pressure. Merely orbiting or sitting beside an opponent does not.
      if(close&&f.escapeContactTimer>0)continue;
      const toward=((nearest.x-f.x)*movedX+(nearest.z-f.z)*movedZ)/Math.max(.1,dist)/Math.max(.001,dt);
      // A leading player genuinely chasing an opponent is not treated as running away.
      if(!close&&toward>2.0)continue;
      f.escapeTimer+=dt*(close?.5:1);
      if(f.escapeTimer+1e-6>=ESCAPE_LIMIT){
        f.escapePenalties++;
        f.escapeTimer=0;f.escapeDamage=0;f.escapeDamageTimer=0;
        this.killFeed.unshift({id:this.nextFeedId++,killerName:f.name,victimName:'勝敗ポイント −1',weaponName:'逃走ペナルティ',color:'#fbbf24',time:this.elapsed});
      }
    }
  }

  public step(dt: number, inputs: Map<string, FighterInput>): void {
    if (this.finished) return;

    this.cameraShake = Math.max(0, this.cameraShake - dt * 3.2);
    this.quoteCooldown = Math.max(0, this.quoteCooldown - dt);
    this.soulResonanceCooldown=Math.max(0,this.soulResonanceCooldown-dt);
    this.soulResonancePoll-=dt;

    // Match timer & world simulation always advance cleanly (hit-stop is strictly per-character!)
    this.elapsed += dt;
    if (this.mode !== 'sandbox') {
      this.timeRemaining = Math.max(0, this.timeRemaining - dt);
      if (this.timeRemaining <= 0) {
        this.finished = true;
        this.emit('gameover', { rankings: this.getRankings() });
        return;
      }
    }

    // Evaluate non-stacking DREAM LEAK debuff before updating fighters
    for (const f of this.fighters) {
      f.inDreamLeakZone = false;
    }
    for (const owner of this.fighters) {
      if (
        owner.alive &&
        owner.characterId === 'unknown' &&
        owner.imaginationReleased &&
        owner.unknownSeparatedTimer <= 0
      ) {
        for (const other of this.fighters) {
          if (!other.alive || other.id === owner.id) continue;
          if (Math.hypot(other.x - owner.x, other.z - owner.z) <= 4.0) {
            other.inDreamLeakZone = true;
          }
        }
      }
    }

    // Update fighters
    for (const f of this.fighters) {
      const inp = inputs.get(f.id) ?? this.emptyInput(f);
      f.soulShiftCooldown=Math.max(0,f.soulShiftCooldown-dt);
      f.soulShiftTimer=f.alive?Math.max(0,f.soulShiftTimer-dt):0;
      if(inp.soulShiftPressed)this.trySoulShift(f);
      const q=f.skill1Cooldown,e=f.skill2Cooldown,u=f.ultGauge, qp=f.skill1PendingCd,ep=f.skill2PendingCd;
      f.masteryProcTimer=Math.max(0,f.masteryProcTimer-dt);
      if(f.characterId==='aster'){f.asterSlicerTimer=Math.max(0,f.asterSlicerTimer-dt);this.asterUpdateOrb(f);}
      if(f.characterId==='collector')f.collectorCapTimer=Math.max(0,f.collectorCapTimer-dt);
      this.updateFighter(f, inp, dt);
      if(f.characterId==='collector')f.collectorCaps=Math.min(this.collectorCap(f),f.collectorCaps);
      if(soulverseProfile(f.characterId)&&f.isPlayer&&this.mode!=='sandbox'&&f.alive){
        const qUsed=!qp&&(f.skill1PendingCd||f.skill1Cooldown>1&&f.skill1Cooldown>q+1);
        const eUsed=!ep&&(f.skill2PendingCd||f.skill2Cooldown>1&&f.skill2Cooldown>e+1);
        const slot=masterySlot(f.characterId);
        if(slot===1?qUsed:eUsed)f.masteryMatch.skills++;
        if(slot===1?eUsed:qUsed)f.masteryMatch.otherSkills++;
        if(u>=95&&f.ultGauge<=10&&(f.ultPendingCd||f.ultCooldown>1))f.masteryMatch.ults++;
      }
    }

    // In SANDBOX with autoRespawnCpu OFF, remove defeated CPUs cleanly after a short KO fade
    if (this.mode === 'sandbox' && !this.sandboxSettings.autoRespawnCpu) {
      const removedIds = new Set<string>();
      this.fighters = this.fighters.filter((f) => {
        if (f.isPlayer || f.alive || f.respawnTimer > RESPAWN_TIME - 0.85) return true;
        removedIds.add(f.id);
        return false;
      });
      if (removedIds.size > 0) {
        this.projectiles = this.projectiles.filter((p) => !removedIds.has(p.ownerId));
        this.walls = this.walls.filter((w) => !removedIds.has(w.ownerId));
        this.summons = this.summons.filter((s) => !removedIds.has(s.ownerId));
        this.itemBoxes = this.itemBoxes.filter((b) => !removedIds.has(b.ownerId));
        this.jumpPads = this.jumpPads.filter((j) => !removedIds.has(j.ownerId));
        this.tracks = this.tracks.filter((t) => !removedIds.has(t.ownerId));
        this.zones = this.zones.filter((z) => !removedIds.has(z.ownerId));
      }
    }

    // Fighter-fighter soft separation
    this.resolveFighterSeparation();

    // Update projectiles, summons, walls, items, pads, tracks, zones
    this.updateProjectiles(dt);
    this.updateSummons(dt);
    this.updateWalls(dt);
    this.updateItemBoxes(dt);
    this.updateJumpPads(dt);
    this.updateTracks(dt);
    this.updateZones(dt);
    this.updateEscapePressure(dt);
    if(this.soulResonancePoll<=0&&this.mode!=='sandbox'){this.soulResonancePoll=.5;this.pollSoulResonance();}

    // Trim old kill feed entries (> 6s)
    this.killFeed = this.killFeed.filter((k) => this.elapsed - k.time < 6.5);
  }

  // All Shift effects run on the authoritative sim; the client sends only a button edge.
  public canSoulShift(f:FighterState):boolean{
    return !!soulverseProfile(f.characterId)&&f.alive&&f.soulShiftCooldown<=0&&f.stunTimer<=0&&f.hitStopTimer<=0&&f.chronosTimeStopTimer<=0&&f.escapeTimer<ESCAPE_WARNING&&(this.mode==='sandbox'||this.fighters.some(t=>t.alive&&t.team!==f.team&&Math.hypot(t.x-f.x,t.z-f.z)<=10));
  }
  public trySoulShift(f:FighterState):boolean{
    const profile=soulverseProfile(f.characterId);
    if(!profile||!this.canSoulShift(f))return false;
    const enemies=this.fighters.filter(t=>t.alive&&t.team!==f.team&&Math.hypot(t.x-f.x,t.z-f.z)<=10);
    // A Shift is a combat action, not free resource farming outside the fight.
    if(!enemies.length&&this.mode!=='sandbox')return false;
    const mode=profile.mode;
    const upgrade=f.characterId==='aster'?0:f.masteryMask;
    const boost=!!(upgrade&1),extend=upgrade&4?.5:0;
    f.soulShiftCooldown=SOUL_SHIFT_CD-(upgrade&2?1:0);f.soulShiftTimer=4+extend;
    if(f.isPlayer&&this.mode!=='sandbox')f.masteryMatch.shifts=(f.masteryMatch.shifts??0)+1;
    if((upgrade&8)&&f.hp<=f.maxHp*.3)f.hp=Math.min(f.maxHp,f.hp+5);
    if(mode==='drift'){f.speedBuffTimer=Math.max(f.speedBuffTimer,3+(boost?.4:0)+extend);}
    else if(mode==='anchor'){
      for(const t of enemies.filter(t=>Math.hypot(t.x-f.x,t.z-f.z)<=6+(boost?.5:0)&&t.invulnTimer<=0).sort((a,b)=>Math.hypot(a.x-f.x,a.z-f.z)-Math.hypot(b.x-f.x,b.z-f.z)).slice(0,3)){
        if(t.slowTimer<=0||t.slowFactor>.75)t.slowFactor=.75;
        t.slowTimer=Math.max(t.slowTimer,2.5+extend);
      }
    }else if(mode==='mend'){
      f.hp=Math.min(f.maxHp,f.hp+7+(boost?2:0));
      for(const ally of this.fighters.filter(t=>t.alive&&t.id!==f.id&&t.team===f.team&&Math.hypot(t.x-f.x,t.z-f.z)<=6).slice(0,3))ally.hp=Math.min(ally.maxHp,ally.hp+9+(boost?2:0));
    }else if(mode==='sync'){
      if(!f.skill1PendingCd)f.skill1Cooldown=Math.max(0,f.skill1Cooldown-2-(boost?.5:0));
      if(!f.skill2PendingCd)f.skill2Cooldown=Math.max(0,f.skill2Cooldown-2-(boost?.5:0));
    }else if(mode==='charge'){f.ultGauge=Math.min(100,f.ultGauge+12+(boost?3:0));}
    this.emit('slash',{x:f.x,z:f.z,angle:0,radius:mode==='anchor'||mode==='mend'?6:2.3,arc:Math.PI*2,color:SOUL_MODES[mode].color,weaponId:f.weaponId,isHeavy:false});
    return true;
  }

  private emptyInput(f: FighterState): FighterInput {
    return {
      moveX: 0,
      moveZ: 0,
      aimX: f.facingX,
      aimZ: f.facingZ,
      attackHeld: false,
      dashPressed: false,
      skill1Pressed: false,
      skill2Pressed: false,
      ultPressed: false,
      releaseTogglePressed: false,
      parryPressed: false,
      switchSlot: -1,
      clickMenuChoice: null,
    };
  }

  private applyCharacterHitStop(f: FighterState, tier: keyof typeof HIT_STOP_DURATIONS, attackId: string): void {
    if (!f.alive) return;
    if (attackId && f.lastHitStopAttackId === attackId) return;
    f.lastHitStopAttackId = attackId;
    const dur = HIT_STOP_DURATIONS[tier];
    // Never naively add/stack durations; take max so multi-hits never cause permanent freezes
    f.hitStopTimer = Math.max(f.hitStopTimer, dur);
  }

  private deactivateRelease(f: FighterState, emitQuoteFlag = true): void {
    if (!f.imaginationReleased) return;
    f.imaginationReleased = false;
    f.releaseTimer = 0;
    f.releaseCooldown =
      f.characterId === 'animation' ||
      f.characterId === 'musician' ||
      f.characterId === 'construction' ||
      f.characterId === 'bowler' ||
      f.characterId === 'chronos' ||
      f.characterId === 'crusher' ||
      f.characterId === 'chemist' ||
      f.characterId === 'mousetrap' ||
      f.characterId === 'switch' ||
      f.characterId === 'slime' ||
      f.characterId === 'card_maker' ||
      f.characterId === 'duelist' ||
      f.characterId === 'strider'
        ? 25.0
        : RELEASE_COOLDOWN;

    // Clean up character-specific release zones/walls
    if (f.characterId === 'rei') {
      f.reiSubApp = null;
    } else if (f.characterId === 'unknown') {
      this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'dream_leak'));
    } else if (f.characterId === 'click') {
      this.zones = this.zones.filter((z) => !(z.ownerId === f.id && (z.kind === 'desktop_world' || z.kind === 'click_error_exe')));
      this.walls = this.walls.filter((w) => !(w.ownerId === f.id && w.isDesktopWindow));
      if (f.clickClipboard.length > 3) {
        f.clickClipboard.length = 3;
      }
      f.clickActiveSlot = Math.min(f.clickActiveSlot, 2);
    } else if (f.characterId === 'editor') {
      this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'editor_studio'));
      f.editorInStudio = false;
    } else if (f.characterId === 'cattia') {
      this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'cattia_second_cat'));
      f.cattiaInSecondCat = false;
    } else if (f.characterId === 'animation') {
      this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'anim_world'));
    } else if (f.characterId === 'musician') {
      this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'music_stage'));
      f.musicInLiveStage = false;
    } else if (f.characterId === 'construction') {
      // Creative Mode ends: remove oldest excess blocks beyond normal max (6)
      this.trimConstBlocks(f, 6);
    } else if (f.characterId === 'bowler') {
      this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'bowler_my_lane'));
      f.bowlerInMyLane = false;
    } else if (f.characterId === 'chronos') {
      f.chronosClockHours=Math.min(12,f.chronosClockHours);f.chronosUsedSave=false;
      this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'chronos_time_dominion'));
      f.chronosInTimeDominion = false;
    } else if (f.characterId === 'aquarium') {
      // SKY AQUARIUM ends: 25s CT, clean up domain & Release summons, cap fish stacks back to 5
      f.releaseCooldown = 25.0;
      this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'aquarium_sky'));
      this.summons = this.summons.filter((s) => !(s.ownerId === f.id && s.isReleaseSummon));
      f.aquariumFishStacks = Math.min(8, f.aquariumFishStacks);
      f.aquariumInSky = false;
      f.aquariumSkyTickTimer = 0;
    } else if (f.characterId === 'crusher') {
      // 巨大解体工場 ends: 25s CT & remove factory domain
      f.releaseCooldown = 25.0;
      this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'crusher_factory'));
      f.crusherInFactory = false;
    } else if (f.characterId === 'chemist') {
      // 空想研究室 ends: 25s CT & remove lab domain
      f.releaseCooldown = 25.0;
      this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'chem_lab'));
      f.chemInLab = false;
    } else if (f.characterId === 'mousetrap') {
      f.releaseCooldown=25;this.zones=this.zones.filter(z=>!(z.ownerId===f.id&&z.kind==='mousetrap_house'));const excess=this.zones.filter(z=>z.ownerId===f.id&&this.isMouseTrap(z)&&z.kind!=='mousetrap_dummy');for(const z of excess.slice(0,Math.max(0,excess.length-6)))this.zones.splice(this.zones.indexOf(z),1);
      f.mousetrapInHouse = false;
    } else if (f.characterId === 'switch') {
      // からくり実験室 ends: 25s CT & remove lab domain
      f.releaseCooldown = 25.0;
      this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'switch_lab'));
      f.switchInLab = false;
    } else if (f.characterId === 'slime') {
      // スライムプール ends: 25s CT & remove pool domain
      f.releaseCooldown = 25.0;
      this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'slime_pool'));
      f.slimeInPool = false;
    } else if (f.characterId === 'card_maker') {
      // カード開発室 ends: 25s CT & remove studio domain
      f.releaseCooldown = 25.0;
      this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'card_studio'));
      f.cardInStudio = false;
    } else if (f.characterId === 'duelist') {
      // DUEL FIELD ends: 25s CT & remove duel field domain
      f.releaseCooldown = 25.0;
      this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'duel_field'));
      f.duelistInField = false;
    } else if (f.characterId === 'strider') {
      // OVERDRIVE ROAD ends: 25s CT & remove glowing speed lane
      f.releaseCooldown = 25.0;
      this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'strider_road'));
      f.striderInOverdriveRoad = false;
    } else if (f.characterId === 'drinker') {
      // DRINK FACTORY ends: 25s CT, remove vending machine, restore stock cap to 3 & clear mix
      f.releaseCooldown = 25.0;
      this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'drink_factory'));
      f.drinkerInFactory = false;
      f.drinkerMaxStock = 3;
      f.drinkerStock = Math.min(3, f.drinkerStock);
      f.drinkerActiveMix = null;
      f.drinkerActiveColorHex = BASE_DRINKS[f.drinkerActiveDrink].colorHex;
    } else if (f.characterId === 'chalk') {
      // BLACKBOARD WORLD ends
      f.releaseCooldown = 25.0;
      this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'chalk_blackboard_world'));
      f.chalkInBlackboardWorld = false;
    } else if (f.characterId === 'ren') {
      // CONNECTED WORLD ends
      f.releaseCooldown = 25.0;
      this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'ren_connected_world'));
      f.renInConnectedWorld = false;
    } else if (f.characterId === 'lightbearer') {
      // THE LAST SUN ends
      f.releaseCooldown = 25.0;
      this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'lb_last_sun'));
      f.lbInLastSun = false;
    }

    const w = WEAPONS[f.weaponId];
    this.emit('release', {
      fighterId: f.id,
      weaponId: f.weaponId,
      active: false,
      x: f.x,
      z: f.z,
      color: w.colorHex,
    });
    if (emitQuoteFlag && f.isPlayer && w.soul.quotes.revert.length > 0) {
      this.emitQuote(f, w.soul.quotes.revert[0]);
    }
  }

  private addUltGauge(f: FighterState, amount: number): void {
    // UNKNOWN cannot recharge ult gauge while POSSESSED (BODY HIJACK) is active
    if (f.characterId === 'unknown' && f.unknownPossessedTimer > 0) return;
    f.ultGauge = Math.min(100, f.ultGauge + amount);
  }

  private updateFighter(f: FighterState, rawInp: FighterInput, dt: number): void {
    if (!f.alive) {
      f.respawnTimer -= dt;
      if (f.respawnTimer <= 0) {
        if (this.mode === 'sandbox' && !f.isPlayer && !this.sandboxSettings.autoRespawnCpu) {
          return;
        }
        this.respawnFighter(f);
      }
      return;
    }

    f.soulProcTimer = Math.max(0, (f.soulProcTimer ?? 0) - dt);
    this.updatePatchBroom(f,dt);
    // Update BOWLER curveSpin from input if provided
    if (f.characterId === 'bowler' && rawInp.curveSpin !== undefined) {
      f.bowlerCurveSpin = Math.max(-1, Math.min(1, rawInp.curveSpin));
    }

    // Track BOWLER MY LANE & CHRONOS TIME DOMINION domain membership (enemy slow clears immediately on exit!)
    f.bowlerInMyLane = false;
    f.chronosInTimeDominion = false;
    f.chronosSlowedByDominion = false;
    for (const z of this.zones) {
      if (z.kind === 'bowler_my_lane' && z.ownerId === f.id) {
        if (Math.hypot(f.x - z.x, f.z - z.z) <= z.radius) f.bowlerInMyLane = true;
      } else if (z.kind === 'chronos_time_dominion') {
        const d = Math.hypot(f.x - z.x, f.z - z.z);
        if (d <= z.radius) {
          if (z.ownerId === f.id) {
            f.chronosInTimeDominion = true;
          } else {
            const zOwner = this.fighters.find((ft) => ft.id === z.ownerId);
            if (!zOwner || zOwner.team !== f.team) {
              f.chronosSlowedByDominion = true;
            }
          }
        }
      }
    }

    // TIME STOP freeze & immunity timers (global match time & cooldowns continue normally!)
    if (f.chronosTimeStopTimer > 0) {
      f.chronosTimeStopTimer = Math.max(0, f.chronosTimeStopTimer - dt);
      if (f.chronosTimeStopTimer <= 0) {
        // Grant 4s TIME STOP immunity immediately after freeze ends so multiple CHRONOS cannot chain-lock
        f.chronosTimeStopImmunity = 4.0;
      }
    }
    if (f.chronosTimeStopImmunity > 0) {
      f.chronosTimeStopImmunity = Math.max(0, f.chronosTimeStopImmunity - dt);
    }
    if (f.chronosAfterimageTimer > 0) {
      f.chronosAfterimageTimer = Math.max(0, f.chronosAfterimageTimer - dt);
    }
    if (f.bowlerBannerTimer > 0) {
      f.bowlerBannerTimer = Math.max(0, f.bowlerBannerTimer - dt);
      if (f.bowlerBannerTimer <= 0) f.bowlerBannerText = '';
    }

    // CHRONOS fixed-length ring buffer (stores position, HP, status only at ~15Hz for 3.6s -> max 56 entries)
    if (f.characterId === 'chronos') {
      f.chronosFast = Math.max(0,f.chronosFast-dt);
      f.chronosTick += dt;
      const interval=f.imaginationReleased?1:3;
      if(f.chronosTick>=interval){f.chronosTick-=interval;f.chronosClockHours=Math.min(f.imaginationReleased?24:12,f.chronosClockHours+1);}
      f.chronosHistoryTimer -= dt;
      if (f.chronosHistoryTimer <= 0 || f.chronosHistory.length === 0) {
        f.chronosHistoryTimer = 1 / 15;
        f.chronosHistory.push({
          t: this.elapsed,
          x: f.x,
          z: f.z,
          hp: f.hp,
          slowTimer: f.slowTimer,
          stunTimer: f.stunTimer,
        });
        while (f.chronosHistory.length > 96) {
          f.chronosHistory.shift();
        }
        f.chronosPreview=this.getChronosRewindSample(f,4);f.chronosPreviewLong=this.getChronosRewindSample(f,6);
      }
    }

    // BOWLER Ultimate 「PERFECT GAME 300」: 15s duration, 12 sequential telegraphed giant bowling balls!
    if (f.characterId === 'bowler' && f.bowlerUltTimer > 0) {
      f.bowlerUltTimer = Math.max(0, f.bowlerUltTimer - dt);
      if (f.bowlerUltThrowsLeft > 0) {
        f.bowlerUltThrowTimer -= dt;
        if (f.bowlerUltThrowTimer <= 0) {
          f.bowlerUltThrowsLeft--;
          f.bowlerUltThrowTimer = 1.15;
          const throwNum = 12 - f.bowlerUltThrowsLeft; // 1..12
          const laneOffsets = [-4.2, -2.1, 0, 2.1, 4.2];
          const laneIdx = (throwNum - 1) % laneOffsets.length;
          const perpX = -f.bowlerUltDirZ;
          const perpZ = f.bowlerUltDirX;
          const lateral = laneOffsets[laneIdx];
          const lx = this.clampArena(f.bowlerUltOriginX + perpX * lateral);
          const lz = this.clampArena(f.bowlerUltOriginZ + perpZ * lateral);
          // Spawn telegraphed warning lane (0.65s warning -> fires giant bowling ball on expiry!)
          this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: 'bowler_ult_lane',
            x: lx,
            z: lz,
            dirX: f.bowlerUltDirX,
            dirZ: f.bowlerUltDirZ,
            radius: 2.2,
            width: 2.2,
            depth: 22.0,
            life: 0.65,
            maxLife: 0.65,
            tickTimer: throwNum,
            phase: throwNum === 12 ? 1 : 0,
            color: throwNum === 12 ? 0xfacc15 : 0xef4444,
            laneIndex: laneIdx,
          });
          f.bowlerUltScore = Math.min(300, throwNum * 25);
          if (throwNum === 12) {
            f.bowlerBannerText = 'PERFECT GAME 300!!';
            f.bowlerBannerTimer = 2.6;
            this.emit('bowler_banner', {
              text: 'PERFECT GAME',
              sub: 'SCORE 300 — FINAL STRIKE!!',
              color: '#facc15',
              isPlayer: f.isPlayer,
            });
            this.emit('time_strike_sfx', { kind: 'turkey', isPlayer: f.isPlayer });
          }
        }
      }
    }

    // Cooldowns & world-synced timers ALWAYS tick on fixed dt even during per-character hit-stop (30FPS/60FPS identical)
    const optAccel = f.progOptimizeTimer > 0 ? 1.3 : f.progAllyOptimizeTimer > 0 ? 1.15 : 1.0;
    const studioAccel = f.editorInStudio ? 1.25 : 1.0;
    const dominionAccel = f.chronosInTimeDominion ? 1.3 : 1.0;
    // Cap total CD acceleration to 1.3x so no skill can ever fall below the 10s minimum real CD
    const cdAccel = Math.min(1.3, optAccel * studioAccel * dominionAccel);
    f.attackCooldown = Math.max(0, f.nextAttackAllowedTime - this.elapsed);
    f.rangedAttackSlowTimer = Math.max(0, f.rangedAttackSlowTimer - dt);
    f.deflectCooldown = Math.max(0, f.deflectCooldown - dt);
    f.stunImmunityTimer = Math.max(0, f.stunImmunityTimer - dt);
    f.positionControlImmunityTimer = Math.max(0, f.positionControlImmunityTimer - dt);
    f.clickSelectedTimer = Math.max(0, f.clickSelectedTimer - dt);
    f.sealAttackTimer = Math.max(0, f.sealAttackTimer - dt);
    f.sealSkillTimer = Math.max(0, f.sealSkillTimer - dt);
    f.sealDashTimer = Math.max(0, f.sealDashTimer - dt);
    f.sealImmunityTimer = Math.max(0, f.sealImmunityTimer - dt);
    f.portalTeleportCd = Math.max(0, f.portalTeleportCd - dt);
    if (f.kbDiminishTimer > 0) {
      f.kbDiminishTimer = Math.max(0, f.kbDiminishTimer - dt);
      if (f.kbDiminishTimer <= 0) f.kbRecentHits = 0;
    }
    // Common normal-attack Imagination Fatigue gradual recovery after 2.0s without normal attacking
    f.normalFatigueIdleTimer += dt;
    if (f.normalFatigueIdleTimer >= COMMON_FATIGUE_RECOVERY_DELAY && f.normalFatigueStacks > 0) {
      f.normalFatigueStacks = Math.max(0, f.normalFatigueStacks - dt * COMMON_FATIGUE_RECOVERY_RATE);
    }
    if (f.recentHitAttackIds.size > 24) {
      for (const [aid, ts] of f.recentHitAttackIds) {
        if (this.elapsed - ts > 4.0) f.recentHitAttackIds.delete(aid);
      }
    }
    const drinkerS1S2Accel =
      f.characterId === 'drinker' && f.drinkerBuffTimer > 0 && f.drinkerBuffCdRateMult > 1
        ? f.drinkerBuffCdRateMult
        : 1.0;
    f.dashCooldown = Math.max(0, f.dashCooldown - dt * cdAccel);
    if (!f.skill1PendingCd) {
      f.skill1Cooldown = Math.max(0, f.skill1Cooldown - dt * cdAccel * drinkerS1S2Accel);
    }
    if (!f.skill2PendingCd && !(f.characterId === 'unknown' && f.unknownSeparatedTimer > 0)) {
      // OPTIMIZE itself is explicitly excluded from self cooldown acceleration
      const s2Accel = f.characterId === 'programmer' ? studioAccel : cdAccel * drinkerS1S2Accel;
      f.skill2Cooldown = Math.max(0, f.skill2Cooldown - dt * s2Accel);
    }
    if (!f.ultPendingCd) {
      f.ultCooldown = Math.max(0, f.ultCooldown - dt);
    }
    if (f.drinkerAtkDownTimer > 0) {
      f.drinkerAtkDownTimer = Math.max(0, f.drinkerAtkDownTimer - dt);
      if (f.drinkerAtkDownTimer <= 0) f.drinkerAtkDownMult = 1.0;
    }
    if (f.chalkCircleRootTimer > 0) {
      f.chalkCircleRootTimer = Math.max(0, f.chalkCircleRootTimer - dt);
      if (f.chalkCircleRootTimer <= 0) {
        f.chalkCircleRootId = null;
        f.chalkCircleImmunityTimer = Math.max(f.chalkCircleImmunityTimer, 2.5);
      }
    }
    f.chalkCircleImmunityTimer = Math.max(0, f.chalkCircleImmunityTimer - dt);
    f.chalkArrowImmunityTimer = Math.max(0, f.chalkArrowImmunityTimer - dt);
    f.chalkMarkTimer = Math.max(0, f.chalkMarkTimer - dt);
    f.chalkStealthTimer = Math.max(0, f.chalkStealthTimer - dt);
    f.chalkBoardDrawTimer = Math.max(0, f.chalkBoardDrawTimer - dt);
    f.chalkBoardAttackCd = Math.max(0, f.chalkBoardAttackCd - dt);
    if (f.renCrosstalkRootTimer > 0) {
      f.renCrosstalkRootTimer = Math.max(0, f.renCrosstalkRootTimer - dt);
      if (f.renCrosstalkRootTimer <= 0) {
        f.renCrosstalkGroupId = null;
        f.renCrosstalkOwnerId = null;
        f.renCrosstalkRootImmunity = Math.max(f.renCrosstalkRootImmunity, 2.5);
      }
    }
    f.renCrosstalkRootImmunity = Math.max(0, f.renCrosstalkRootImmunity - dt);
    f.switchCooldown = Math.max(0, f.switchCooldown - dt);
    f.releaseCooldown = Math.max(0, f.releaseCooldown - dt);
    f.universalParryCooldown = Math.max(0, f.universalParryCooldown - dt);
    f.passiveBuffTimer = Math.max(0, f.passiveBuffTimer - dt);
    f.passiveProcCooldown = Math.max(0, f.passiveProcCooldown - dt);
    f.invulnTimer = Math.max(0, f.invulnTimer - dt);
    f.combatLockTimer = Math.max(0, f.combatLockTimer - dt);
    f.flashTimer = Math.max(0, f.flashTimer - dt);
    f.lastHitTimer = Math.max(0, f.lastHitTimer - dt);
    f.imaginationNullTimer = Math.max(0, f.imaginationNullTimer - dt);
    f.progOptimizeTimer = Math.max(0, f.progOptimizeTimer - dt);
    f.progAllyOptimizeTimer = Math.max(0, f.progAllyOptimizeTimer - dt);
    f.bugHitboxTimer = Math.max(0, f.bugHitboxTimer - dt);
    if (f.bugHitboxTimer <= 0) f.bugHitboxMult = 1.0;
    f.bugGhostTimer = Math.max(0, f.bugGhostTimer - dt);
    f.progHitQuoteCooldown = Math.max(0, f.progHitQuoteCooldown - dt);
    f.editorGlassesDropCd = Math.max(0, f.editorGlassesDropCd - dt);
    f.editorLowHpQuoteCd = Math.max(0, f.editorLowHpQuoteCd - dt);
    f.cattiaDecoyTimer = Math.max(0, f.cattiaDecoyTimer - dt);
    f.cattiaPurrBuffTimer = Math.max(0, f.cattiaPurrBuffTimer - dt);
    if (f.cattiaPurrBuffTimer <= 0) f.cattiaPurrDrMult = 1.0;
    if (f.characterId === 'editor') {
      if (f.editorPitchResetTimer > 0) {
        f.editorPitchResetTimer = Math.max(0, f.editorPitchResetTimer - dt);
        if (f.editorPitchResetTimer <= 0) {
          f.editorPitchStep = 0;
          f.editorComboStep = 0;
        }
      }
      if (f.editorGlassesLostTimer > 0) {
        f.editorGlassesLostTimer = Math.max(0, f.editorGlassesLostTimer - dt);
        const distToGlasses = Math.hypot(f.x - f.editorGlassesX, f.z - f.editorGlassesZ);
        if (distToGlasses <= 1.55 || f.editorGlassesLostTimer <= 0) {
          // Recovered by walking close or recalled by Clone Soul after 5s!
          f.editorGlassesLostTimer = 0;
          this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'editor_dropped_glasses'));
          this.emit('pickup', { x: f.x, z: f.z, effect: 'speed' });
        }
      }
      // Check if EDITOR is inside own MY STUDIO 5m domain
      f.editorInStudio = false;
      for (const z of this.zones) {
        if (z.ownerId === f.id && z.kind === 'editor_studio' && Math.hypot(f.x - z.x, f.z - z.z) <= z.radius) {
          f.editorInStudio = true;
          break;
        }
      }
    }
    if (f.characterId === 'cattia') {
      if (f.cattiaComboResetTimer > 0) {
        f.cattiaComboResetTimer = Math.max(0, f.cattiaComboResetTimer - dt);
        if (f.cattiaComboResetTimer <= 0) f.cattiaComboStep = 0;
      }
      f.cattiaBehindAlertTimer = Math.max(0, f.cattiaBehindAlertTimer - dt);
      f.cattiaBehindAlertCd = Math.max(0, f.cattiaBehindAlertCd - dt);
      f.cattiaPlayfulCd = Math.max(0, f.cattiaPlayfulCd - dt);
      f.cattiaWaveCd = Math.max(0, f.cattiaWaveCd - dt);
      f.cattiaPounceReadyTimer = Math.max(0, f.cattiaPounceReadyTimer - dt);
      f.cattiaPounceCd = Math.max(0, f.cattiaPounceCd - dt);
      f.cattiaBondDodgeCd = Math.max(0, f.cattiaBondDodgeCd - dt);
      if (f.cattiaFeintRecastTimer > 0) {
        f.cattiaFeintRecastTimer = Math.max(0, f.cattiaFeintRecastTimer - dt);
        if (f.cattiaFeintRecastTimer <= 0) {
          f.cattiaFeintProjId = null;
        }
      }
      f.cattiaSoulWordTimer = Math.max(0, f.cattiaSoulWordTimer - dt);
      if (f.cattiaSoulWordTimer <= 0) f.cattiaSoulWord = '';

      // Check if CATTIA is inside own SECOND CAT 5m domain
      f.cattiaInSecondCat = false;
      for (const z of this.zones) {
        if (z.ownerId === f.id && z.kind === 'cattia_second_cat' && Math.hypot(f.x - z.x, f.z - z.z) <= z.radius) {
          f.cattiaInSecondCat = true;
          break;
        }
      }

      // Passive 「ねこはきまぐれ — CAT INSTINCT」:
      // 1) 警戒 (Alert): enemy approaching from behind within 5.5m
      let enemyBehind = false;
      for (const other of this.fighters) {
        if (!other.alive || other.id === f.id || other.team === f.team) continue;
        const dx = other.x - f.x;
        const dz = other.z - f.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.2 && dist <= 5.5) {
          const dot = (dx / dist) * f.facingX + (dz / dist) * f.facingZ;
          if (dot < -0.25) {
            enemyBehind = true;
            break;
          }
        }
      }
      if (enemyBehind && f.cattiaBehindAlertCd <= 0) {
        f.cattiaBehindAlertTimer = 1.6;
        f.cattiaBehindAlertCd = 2.0;
        f.cattiaMood = 'alert';
        f.cattiaSoulWord = 'あぶない！';
        f.cattiaSoulWordTimer = 1.6;
        if (f.isPlayer) this.emit('cattia_sfx', { kind: 'meow', pitch: 1.35, isPlayer: true });
      }

      // 2) 甘える (Affection): out of combat for 4s -> cat soul returns & gently restores imagination
      if (f.combatLockTimer <= 0 && !f.attackingFlag) {
        f.cattiaAffectionTimer += dt;
        if (f.cattiaAffectionTimer >= 4.0) {
          f.imagination = Math.min(f.maxImagination, f.imagination + 3.0 * dt);
          if (f.cattiaSoulWordTimer <= 0) {
            f.cattiaSoulWord = 'なでて♪';
            f.cattiaSoulWordTimer = 1.8;
          }
        }
      } else {
        f.cattiaAffectionTimer = 0;
      }

      // Update expressive cat soul mood
      if (f.cattiaBehindAlertTimer > 0) f.cattiaMood = 'alert';
      else if (this.isSkill2Active(f)) f.cattiaMood = 'purr';
      else if (this.isUltActive(f)) f.cattiaMood = 'fierce';
      else if (f.cattiaAffectionTimer >= 4.0 || f.cattiaInSecondCat) f.cattiaMood = 'happy';
      else f.cattiaMood = 'idle';
    }

    // ANIMATION timers & Passive 「作画枚数」 (12/24/60コマ)
    if (f.characterId === 'animation') {
      if (f.animComboResetTimer > 0) {
        f.animComboResetTimer = Math.max(0, f.animComboResetTimer - dt);
        if (f.animComboResetTimer <= 0) f.animComboStep = 0;
      }
      f.animWordCd = Math.max(0, f.animWordCd - dt);
      f.animSquashTimer = Math.max(0, f.animSquashTimer - dt);
      if (f.animOverdriveTimer > 0) {
        f.animOverdriveTimer = Math.max(0, f.animOverdriveTimer - dt);
      }
      // Out of combat decay (does NOT alter render FPS or simulation speed)
      if (f.combatLockTimer <= 0) {
        f.animFrameGauge = Math.max(0, f.animFrameGauge - dt * (hasSoul(f,'animmemory')?5:8));
      }
      f.passiveReady = getAnimFrameTier(f.animFrameGauge) === 60 || f.animOverdriveTimer > 0;
    }

    // MUSICIAN timers, BPM CHANGE, CLIMAX rhythmic shockwaves, and LIVE STAGE check
    if (f.characterId === 'musician') {
      f.musicFever=Math.max(0,f.musicFever-dt);
      f.musicLastRatingTimer = Math.max(0, f.musicLastRatingTimer - dt);
      if (f.musicLastRatingTimer <= 0) f.musicLastRating = '';
      if (f.musicBpmTimer > 0) {
        f.musicBpmTimer = Math.max(0, f.musicBpmTimer - dt);
        if (f.musicBpmTimer <= 0) {
          f.musicBpm = ([180,150,90,120] as MusicBpm[])[f.musicGenre];
        }
      }
      // Tick per-target CLIMAX hit limiters
      for (const tid of Object.keys(f.musicClimaxHitTimers)) {
        f.musicClimaxHitTimers[tid] = Math.max(0, f.musicClimaxHitTimers[tid] - dt);
        if (f.musicClimaxHitTimers[tid] <= 0) delete f.musicClimaxHitTimers[tid];
      }
      if(f.musicClimaxTimer>0){
        f.musicClimaxTimer=Math.max(0,f.musicClimaxTimer-dt);f.musicClimaxBeatTimer-=dt;
        if(f.musicClimaxTimer===0)this.zones.push({id:`zone_${this.nextEntityId++}`,ownerId:f.id,kind:'music_climax_ring',x:f.x,z:f.z,dirX:0,dirZ:1,radius:8,life:.4,maxLife:.4,tickTimer:0,phase:0,color:0xa855f7,fourMusicDamage:24,fourMusicUlt:true});
        if(f.musicClimaxBeatTimer<=0){f.musicClimaxBeatTimer=Math.max(.85,120/f.musicBpm);const targets=this.fighters.filter(e=>e.alive&&e.team!==f.team&&Math.hypot(e.x-f.x,e.z-f.z)<=12);const pts=[{x:f.x,z:f.z,r:5.5},...targets.map(e=>({x:e.x,z:e.z,r:2.6}))];for(const pt of pts)this.zones.push({id:`zone_${this.nextEntityId++}`,ownerId:f.id,kind:'music_climax_ring',x:pt.x,z:pt.z,dirX:0,dirZ:1,radius:pt.r,life:.4,maxLife:.4,tickTimer:0,phase:0,color:0x22d3ee,fourMusicDamage:16,fourMusicUlt:true});}
      }
      f.musicStagePulse=Math.max(0,f.musicStagePulse-dt);
      if(f.imaginationReleased&&f.musicStagePulse<=0){f.musicStagePulse=2;this.performMeleeArc(f,5,Math.PI*2,6,2,0xa855f7,false);}
      f.musicInLiveStage = false;
      for (const z of this.zones) {
        if (z.kind === 'music_stage') {
          const zOwner = this.fighters.find((ft) => ft.id === z.ownerId);
          if ((!zOwner || zOwner.team === f.team) && Math.hypot(f.x - z.x, f.z - z.z) <= z.radius) {
            f.musicInLiveStage = true;
            break;
          }
        }
      }
      f.passiveReady = f.musicLastRating === 'PERFECT' || f.musicInLiveStage || f.musicClimaxTimer > 0;
    }

    // Global CRUSHER debuffs on any fighter (防御力低下 / 緊急停止 / ライバル掛け合いCD)
    f.crusherDefDownTimer = Math.max(0, f.crusherDefDownTimer - dt);
    f.crusherMachineStopTimer = Math.max(0, f.crusherMachineStopTimer - dt);
    f.crusherRivalBanterCd = Math.max(0, f.crusherRivalBanterCd - dt);

    // CONSTRUCTION timers, build menu, and BLOCK TITAN durability + 5-part auto-repair
    if (f.characterId === 'construction') {
      if (f.constMenuTimer > 0) {
        f.constMenuTimer = Math.max(0, f.constMenuTimer - dt);
        if (rawInp.constBuildChoice) {
          this.executeConstBuildChoice(f, rawInp.constBuildChoice);
        }
      }
      f.constTitanShieldTimer = Math.max(0, f.constTitanShieldTimer - dt);
      if (f.constTitanTimer > 0) {
        f.constTitanTimer = Math.max(0, f.constTitanTimer - dt);
        // Auto-repair broken parts after 6s so part destruction is never permanent
        for (const key of ['rightArm', 'leftArm', 'legs', 'armor', 'core'] as TitanPartKey[]) {
          const part = f.constTitanParts[key];
          if (part.broken) {
            part.repairTimer = Math.max(0, part.repairTimer - dt);
            if (part.repairTimer <= 0) {
              part.broken = false;
              part.hp = Math.round(part.maxHp * 0.6);
            }
          }
        }
        if (f.constTitanTimer <= 0 || f.constTitanHp <= 0) {
          f.constTitanTimer = 0;
          f.constTitanHp = 0;
          f.constTitanShieldTimer = 0;
          f.constTitanParts = createFreshTitanParts();
          this.emit('slash', {
            x: f.x,
            z: f.z,
            angle: 0,
            radius: 3.4,
            arc: Math.PI * 2,
            color: 0xf97316,
            weaponId: 'blocks',
            isHeavy: true,
          });
        }
      }
      f.passiveReady = this.getConstBlockCount(f.id) >= 2 || f.constTitanTimer > 0;
    }

    // CRUSHER timers & 巨大解体工場 domain membership
    if (f.characterId === 'crusher') {
      f.crusherInFactory = false;
      for (const z of this.zones) {
        if (z.ownerId === f.id && z.kind === 'crusher_factory' && Math.hypot(f.x - z.x, f.z - z.z) <= z.radius) {
          f.crusherInFactory = true;
          break;
        }
      }
      f.passiveReady = f.crusherAnalysisStacks >= 2 || f.crusherInFactory;
    }

    // CHEMIST non-pausing reagent mixing menu, Chain Reaction queue, and 空想研究室 domain membership
    if (f.characterId === 'chemist') {
      if (f.chemMenuTimer > 0) {
        f.chemMenuTimer = Math.max(0, f.chemMenuTimer - dt);
        if (rawInp.chemMixChoice) {
          this.handleChemMixChoice(f, rawInp.chemMixChoice);
        }
        if (f.chemMenuTimer <= 0) {
          f.chemMixBuffer = [];
        }
      }
      if (f.chemChainQueue.length > 0) {
        f.chemChainTimer -= dt;
        if (f.chemChainTimer <= 0) {
          const next = f.chemChainQueue.shift()!;
          f.chemChainTimer = f.chemInLab || f.imaginationReleased ? 0.13 : 0.18;
          this.detonateChemTrace(f, next.x, next.z, next.kind, next.level ?? 1);
        }
      }
      f.chemInLab = false;
      for (const z of this.zones) {
        if (z.ownerId === f.id && z.kind === 'chem_lab' && Math.hypot(f.x - z.x, f.z - z.z) <= z.radius) {
          f.chemInLab = true;
          break;
        }
      }
      f.passiveReady = f.chemFormula.length >= 2 || f.chemInLab;
    }

    // Universal SLIME sticky stack decay, giant-robot attack slow decay & enemy slime_pool slow flag
    if (f.slimeStickyTimer > 0) {
      f.slimeStickyTimer = Math.max(0, f.slimeStickyTimer - dt);
      if (f.slimeStickyTimer <= 0) f.slimeStickyStacks = 0;
    }
    if (f.slimeAtkSlowTimer > 0) {
      f.slimeAtkSlowTimer = Math.max(0, f.slimeAtkSlowTimer - dt);
    }
    f.slimePoolSlowed = false;
    for (const z of this.zones) {
      if (z.kind === 'slime_pool' && z.ownerId !== f.id) {
        const zOwner = this.fighters.find((o) => o.id === z.ownerId);
        if ((!zOwner || zOwner.team !== f.team) && Math.hypot(f.x - z.x, f.z - z.z) <= z.radius) {
          f.slimePoolSlowed = true;
          break;
        }
      }
    }

    // MOUSETRAP update: trap type selector, mindgame decay, escalating chain trap queue, prank house
    if (f.characterId === 'mousetrap') {
      if(rawInp.mousetrapTrapChoice)f.mousetrapSelectedTrap=rawInp.mousetrapTrapChoice;
      f.mtComboTimer=Math.max(0,f.mtComboTimer-dt);if(f.mtComboTimer<=0){f.mtCombo=0;f.mtLastTrap='';}
      if(rawInp.skill2Held)f.mtSkillHold=Math.min(2,f.mtSkillHold+dt);
      if(rawInp.ultHeld)f.mtUltHold=Math.min(2,f.mtUltHold+dt);
      f.mousetrapGimmickCd = Math.max(0, f.mousetrapGimmickCd - dt);
      if (f.mousetrapMindStacks > 0) {
        f.mousetrapMindDecayTimer -= dt;
        if (f.mousetrapMindDecayTimer <= 0) {
          f.mousetrapMindStacks = Math.max(0, f.mousetrapMindStacks - 1);
          f.mousetrapMindDecayTimer = 4.0;
        }
      }
      if (f.mousetrapChainActiveTimer > 0) {
        f.mousetrapChainActiveTimer = Math.max(0, f.mousetrapChainActiveTimer - dt);
      }
      if (f.mousetrapChainQueue.length > 0) {
        f.mousetrapChainTimer -= dt;
        if (f.mousetrapChainTimer <= 0) {
          const next = f.mousetrapChainQueue.shift()!;
          f.mousetrapChainTimer = 0.20;
          this.detonateMousetrapChainNode(f, next.x, next.z, next.step);
        }
      }
      f.mousetrapInHouse = false;
      for (const z of this.zones) {
        if (z.ownerId === f.id && z.kind === 'mousetrap_house' && Math.hypot(f.x - z.x, f.z - z.z) <= z.radius) {
          f.mousetrapInHouse = true;
          break;
        }
      }
      if (f.imaginationReleased && rawInp.mousetrapGimmickChoice && f.mousetrapGimmickCd <= 0) {
        this.spawnMousetrapPrankGimmick(f, rawInp.mousetrapGimmickChoice);
      }
      f.passiveReady = f.mousetrapMindStacks > 0 || f.mousetrapInHouse;
    }

    // SWITCH update: 7-device selector, event-driven circuit wiring, logic gates (AND/OR/NOT/DELAY)
    if (f.characterId === 'switch') {
      if (rawInp.switchDeviceChoice) {
        f.switchSelectedDevice = rawInp.switchDeviceChoice;
      }
      if (rawInp.switchLogicGateChoice && f.imaginationReleased) {
        f.switchLogicGate = rawInp.switchLogicGateChoice;
      }
      if (rawInp.switchWirePair) {
        this.toggleSwitchWire(f, rawInp.switchWirePair.fromId, rawInp.switchWirePair.toId);
      }
      f.switchInLab = false;
      for (const z of this.zones) {
        if (z.ownerId === f.id && z.kind === 'switch_lab' && Math.hypot(f.x - z.x, f.z - z.z) <= z.radius) {
          f.switchInLab = true;
          break;
        }
      }
      if (f.imaginationReleased && f.switchLogicGate === 'NOT') {
        f.switchNotPulseTimer -= dt;
        if (f.switchNotPulseTimer <= 0) {
          f.switchNotPulseTimer = 2.6;
          const enemyNearSelf = this.fighters.some(
            (e) => e.alive && e.id !== f.id && e.team !== f.team && Math.hypot(e.x - f.x, e.z - f.z) <= 3.5
          );
          if (!enemyNearSelf) {
            this.triggerAllSwitchDevices(f, 0.92);
          }
        }
      }
      f.passiveReady =
        f.switchInLab ||
        this.zones.some(
          (z) => z.ownerId === f.id && z.kind === 'switch_device' && (z.switchLinked || (z.switchTargets && z.switchTargets.length > 0))
        );
    }

    // SLIME update: Slime Pool membership
    if (f.characterId === 'slime') {
      f.slimeInPool = false;
      for (const z of this.zones) {
        if (z.ownerId === f.id && z.kind === 'slime_pool' && Math.hypot(f.x - z.x, f.z - z.z) <= z.radius) {
          f.slimeInPool = true;
          break;
        }
      }
      f.passiveReady = f.slimeInPool;
    }

    // STRIDER update: SPEED METER, WALL KICK 2.5m wall detection, OVERDRIVE ROAD flag, FULL THROTTLE hold-to-charge
    if (f.characterId === 'strider') {
      f.striderInOverdriveRoad = f.imaginationReleased;
      const isRushing = f.striderOverboostTimer > 0 || f.striderWallKickTimer > 0 || f.striderFullThrottleTimer > 0;
      const moveMag = Math.hypot(rawInp.moveX, rawInp.moveZ);
      const isRunning = (moveMag > 0.15 && f.stunTimer <= 0 && f.chronosTimeStopTimer <= 0 && !f.striderUltCharging) || isRushing;
      if (isRunning) {
        const gainRate = f.striderInOverdriveRoad ? 38.0 : 24.0;
        f.striderSpeedMeter = Math.min(100, f.striderSpeedMeter + gainRate * dt);
      } else {
        const decayRate = f.striderUltCharging ? 8 : (hasSoul(f,'strdecay')?10:18);
        f.striderSpeedMeter = Math.max(0, f.striderSpeedMeter - decayRate * dt);
      }
      f.striderWallKickReady = this.isNearWallForWallKick(f, hasSoul(f,'strwall')?3.2:2.5);
      f.passiveReady = f.striderSpeedMeter >= 50 || f.striderWallKickReady;

      // FULL THROTTLE hold-to-charge state machine (PC KeyR & iPad Ult button hold + release)
      if (f.striderFullThrottleTimer <= 0) {
        if (f.striderUltCharging) {
          if (f.stunTimer > 0 || f.chronosTimeStopTimer > 0 || !f.alive) {
            f.striderUltCharging = false;
            f.striderUltChargeTimer = 0;
          } else if (rawInp.ultHeld) {
            f.striderUltChargeTimer = Math.min(2.5, f.striderUltChargeTimer + dt);
          } else {
            // Released! Launch FULL THROTTLE with charged duration & speed!
            this.launchStriderFullThrottle(f);
          }
        } else if ((rawInp.ultHeld || rawInp.ultPressed) && this.canUseUlt(f)) {
          f.striderUltCharging = true;
          f.striderUltChargeTimer = 0;
          f.isCharging = false;
          f.chargeTimer = 0;
          if (!rawInp.ultHeld && rawInp.ultPressed) {
            // Quick tap without hold launches at minimum 2.0s duration
            this.launchStriderFullThrottle(f);
          }
        }
      }
    }

    // DRINKER update: DRINK STOCK passive, DRINK TIME completion, active buff timer, DRINK CHANGE wheel/tap, SODA ROCKET recast
    if (f.characterId === 'drinker') {
      f.drinkerInFactory = f.imaginationReleased;
      f.drinkerMaxStock = f.drinkerInFactory ? 5 : 3;
      if (f.drinkerStock > f.drinkerMaxStock) f.drinkerStock = f.drinkerMaxStock;
      const refillInterval = f.drinkerInFactory ? 4 : (hasSoul(f,'drrefill')?6.5:8);
      if (f.drinkerRefillTimer > refillInterval) f.drinkerRefillTimer = refillInterval;

      // Passive DRINK STOCK refill (independent of Grape CD buff!)
      if (f.drinkerStock < f.drinkerMaxStock) {
        f.drinkerRefillTimer -= dt;
        if (f.drinkerRefillTimer <= 0) {
          f.drinkerStock = Math.min(f.drinkerMaxStock, f.drinkerStock + 1);
          f.drinkerRefillTimer = refillInterval;
          if (f.drinkerInFactory) {
            f.drinkerVendingDispenseTimer = 0.75;
            f.drinkerVendingDispenseColor = f.drinkerActiveColorHex;
          }
        }
      } else {
        f.drinkerRefillTimer = refillInterval;
      }

      if (f.drinkerVendingDispenseTimer > 0) {
        f.drinkerVendingDispenseTimer = Math.max(0, f.drinkerVendingDispenseTimer - dt);
      }

      // Active duration buff countdown (only 1 duration buff active at a time)
      if (f.drinkerBuffTimer > 0) {
        f.drinkerBuffTimer = Math.max(0, f.drinkerBuffTimer - dt);
        if (f.drinkerBuffTimer <= 0) {
          f.drinkerBuffLabel = '';
          f.drinkerBuffIcon = '';
          f.drinkerBuffAtkMult = 1.0;
          f.drinkerBuffSpeedMult = 1.0;
          f.drinkerBuffDrMult = 1.0;
          f.drinkerBuffCdRateMult = 1.0;
          f.drinkerBuffJumpBoost = 0;
        }
      }

      // Drinking motion (0.6s) — applies buff at end of motion
      if (f.drinkerDrinkMotionTimer > 0) {
        f.drinkerDrinkMotionTimer = Math.max(0, f.drinkerDrinkMotionTimer - dt);
        if (f.drinkerDrinkMotionTimer <= 0 && f.drinkerDrinkPending) {
          this.applyDrinkerDrinkEffect(f, f.drinkerDrinkPending.drinkA, f.drinkerDrinkPending.drinkB);
          f.drinkerDrinkPending = null;
        }
      }

      // Direct drink / mix selection (from radial menu, mix UI, Digit 1-6, or CPU AI)
      if (rawInp.drinkerSelectDrink) {
        f.drinkerActiveDrink = rawInp.drinkerSelectDrink;
        f.drinkerActiveMix = null;
        f.drinkerActiveColorHex = BASE_DRINKS[f.drinkerActiveDrink].colorHex;
        f.drinkerWheelOpen = false;
      }
      if (rawInp.drinkerClearMix) {
        f.drinkerActiveMix = null;
        f.drinkerActiveColorHex = BASE_DRINKS[f.drinkerActiveDrink].colorHex;
      }
      if (rawInp.drinkerSelectMix && f.drinkerInFactory) {
        const [da, db] = rawInp.drinkerSelectMix;
        if (da !== db) {
          f.drinkerActiveMix = [da, db];
          const prof = resolveDrinkProfile(da, db);
          f.drinkerActiveColorHex = prof.colorHex;
          f.drinkerVendingDispenseTimer = 0.85;
          f.drinkerVendingDispenseColor = prof.colorHex;
          f.drinkerWheelOpen = false;
        }
      }

      // Skill 1 (DRINK CHANGE): hold >= 0.22s opens radial menu (movement allowed!), short press cycles next drink
      if (f.drinkerRocketTimer <= 0 && f.stunTimer <= 0 && f.chronosTimeStopTimer <= 0) {
        if (rawInp.skill1Held) {
          f.drinkerS1HoldTimer += dt;
          if (f.drinkerS1HoldTimer >= 0.22) {
            f.drinkerWheelOpen = true;
          }
          f.drinkerWasS1Held = true;
        } else if (f.drinkerWasS1Held) {
          if (f.drinkerS1HoldTimer < 0.22 && f.skill1Cooldown <= 0) {
            this.cycleDrinkerDrink(f);
          }
          f.drinkerS1HoldTimer = 0;
          f.drinkerWasS1Held = false;
          f.drinkerWheelOpen = false;
        } else if (rawInp.skill1Pressed && f.skill1Cooldown <= 0) {
          // Single-frame tap (e.g. CPU or quick touch tap)
          this.cycleDrinkerDrink(f);
        }
      } else {
        f.drinkerS1HoldTimer = 0;
        f.drinkerWasS1Held = false;
        f.drinkerWheelOpen = false;
      }

      // SODA ROCKET recast: press Ult again while riding to safely dismount & launch giant bottle!
      if (f.drinkerRocketTimer > 0 && rawInp.ultPressed) {
        this.dismountAndLaunchSodaRocket(f);
      }

      f.passiveReady = f.drinkerStock >= (f.drinkerActiveMix ? 2 : 1);
    }

    // CHALK update: Sketchbook (落書きノート), passive chalk regen, S1/S2 tap vs hold, autonomous Board in BLACKBOARD WORLD, Ult sequential spawning
    if (f.characterId === 'chalk') {
      f.chalkInBlackboardWorld = f.imaginationReleased;
      f.chalkAmount = Math.min(100, f.chalkAmount + 5.0 * dt);
      if (f.chalkInBlackboardWorld) {
        f.chalkAmount = Math.min(100, f.chalkAmount + 5.0 * dt);
      }

      if (rawInp.chalkQuickShape) {
        f.chalkSelectedQuickShape = rawInp.chalkQuickShape;
      }

      if (rawInp.chalkUpdateNotebook && rawInp.chalkUpdateNotebook.length > 0) {
        f.chalkNotebook = sanitizeChalkNotebook(rawInp.chalkUpdateNotebook);
      }

      if (typeof rawInp.chalkSelectSlot === 'number' && rawInp.chalkSelectSlot >= 0 && rawInp.chalkSelectSlot < f.chalkNotebook.length) {
        f.chalkActiveSlot = rawInp.chalkSelectSlot;
      }

      const canActChalkSkills =
        f.alive &&
        f.stunTimer <= 0 &&
        f.chronosTimeStopTimer <= 0 &&
        f.sealSkillTimer <= 0 &&
        f.universalParryTimer <= 0 &&
        f.universalParryRecoveryTimer <= 0;

      if (typeof rawInp.chalkInstantSlot === 'number' && rawInp.chalkInstantSlot >= 0 && rawInp.chalkInstantSlot < f.chalkNotebook.length) {
        f.chalkActiveSlot = rawInp.chalkInstantSlot;
        if (canActChalkSkills) {
          this.executeChalkNotebookInstant(f, rawInp.aimTargetDist);
        }
      }

      if (rawInp.chalkCancelDraw) {
        if (f.chalkDrawMode === 'ult' && f.chalkUltOpenTimer > 0) {
          // Closing Ult blackboard early still finishes Ult cleanly
          f.chalkUltOpenTimer = 0;
          f.chalkDrawMode = 'none';
          if (f.chalkUltQueue.length === 0 && f.ultPendingCd) {
            f.ultPendingCd = false;
            f.ultCooldown = getWeaponUltCooldown('chalk');
          }
        } else {
          f.chalkDrawMode = 'none';
        }
      }

      // Skill 1 (Q) & Skill 2 (E) Short (<0.4s) vs Long (>=0.4s) press state machines
      if (canActChalkSkills) {
        // Skill 1: Short press -> instant frontal No-Entry Line + pushback; Long press (>=0.4s) -> freehand move-draw (Board draws!)
        if (rawInp.skill1Held) {
          f.chalkS1HoldTimer += dt;
          f.chalkWasS1Held = true;
          if (f.chalkS1HoldTimer >= 0.4 && !f.chalkS1LongTriggered) {
            f.chalkS1LongTriggered = true;
            if (f.chalkDrawMode === 'line') {
              f.chalkDrawMode = 'none';
            } else if (f.skill1Cooldown <= 0 && (f.chalkInBlackboardWorld || f.chalkAmount >= (hasSoul(f,'chalkregen')?10:15))) {
              f.chalkDrawMode = 'line';
              f.chalkBoardDrawTimer = Math.max(f.chalkBoardDrawTimer, 0.8);
              f.chalkBoardTargetX = this.clampArena(f.x + f.facingX * 3.0);
              f.chalkBoardTargetZ = this.clampArena(f.z + f.facingZ * 3.0);
            }
          }
        } else if (f.chalkWasS1Held) {
          const wasLong = f.chalkS1LongTriggered || f.chalkS1HoldTimer >= 0.4;
          f.chalkS1HoldTimer = 0;
          f.chalkWasS1Held = false;
          f.chalkS1LongTriggered = false;
          if (!wasLong) {
            if (f.chalkDrawMode === 'line') {
              f.chalkDrawMode = 'none';
            } else if (this.canUseSkill1(f)) {
              this.executeChalkInstantLine(f);
            }
          }
        } else if (rawInp.skill1Pressed) {
          if (f.chalkDrawMode === 'line') {
            f.chalkDrawMode = 'none';
          } else if (this.canUseSkill1(f)) {
            this.executeChalkInstantLine(f);
          }
        }

        // Skill 2: Short press -> instant Sketchbook materialization (100% power); Long press (>=0.4s) -> Freehand Drawing Mode (125% power, 80% cost, Composite enabled!)
        if (rawInp.skill2Held) {
          f.chalkS2HoldTimer += dt;
          f.chalkWasS2Held = true;
          if (f.chalkS2HoldTimer >= 0.4 && !f.chalkS2LongTriggered) {
            f.chalkS2LongTriggered = true;
            if (f.chalkDrawMode === 'shape') {
              f.chalkDrawMode = 'none';
            } else if (f.skill2Cooldown <= 0 && (f.chalkInBlackboardWorld || f.chalkAmount >= 12)) {
              f.chalkDrawMode = 'shape';
              f.chalkBoardDrawTimer = Math.max(f.chalkBoardDrawTimer, 0.8);
              f.chalkBoardTargetX = this.clampArena(f.x + f.facingX * 3.5);
              f.chalkBoardTargetZ = this.clampArena(f.z + f.facingZ * 3.5);
            }
          }
        } else if (f.chalkWasS2Held) {
          const wasLong = f.chalkS2LongTriggered || f.chalkS2HoldTimer >= 0.4;
          f.chalkS2HoldTimer = 0;
          f.chalkWasS2Held = false;
          f.chalkS2LongTriggered = false;
          if (!wasLong) {
            if (f.chalkDrawMode === 'shape') {
              f.chalkDrawMode = 'none';
            } else if (this.canUseSkill2(f)) {
              this.executeChalkNotebookInstant(f, rawInp.aimTargetDist);
            }
          }
        } else if (rawInp.skill2Pressed) {
          if (f.chalkDrawMode === 'shape') {
            f.chalkDrawMode = 'none';
          } else if (this.canUseSkill2(f)) {
            this.executeChalkNotebookInstant(f, rawInp.aimTargetDist);
          }
        }
      } else {
        f.chalkS1HoldTimer = 0;
        f.chalkWasS1Held = false;
        f.chalkS1LongTriggered = false;
        f.chalkS2HoldTimer = 0;
        f.chalkWasS2Held = false;
        f.chalkS2LongTriggered = false;
        if (f.chalkDrawMode === 'line' || f.chalkDrawMode === 'shape') {
          f.chalkDrawMode = 'none';
        }
      }

      // Keep Clone Soul "ボード" visually active while drawing
      if (f.chalkDrawMode === 'line' || f.chalkDrawMode === 'shape' || f.chalkDrawMode === 'ult') {
        f.chalkBoardDrawTimer = Math.max(f.chalkBoardDrawTimer, 0.25);
      }

      // Commit Skill 1 freehand line (「ここから先は通行禁止」) — strictly requires freehand line mode & ability to act
      if (rawInp.chalkCommitLine && rawInp.chalkCommitLine.length >= 2) {
        if (canActChalkSkills && f.chalkDrawMode === 'line') {
          this.commitChalkLine(f, rawInp.chalkCommitLine, false);
        }
      }

      // Commit Skill 2 recognized shape (「落書き実体化」) — strictly requires freehand shape mode & ability to act
      if (rawInp.chalkCommitShape) {
        if (canActChalkSkills && f.chalkDrawMode === 'shape') {
          this.commitChalkShape(f, rawInp.chalkCommitShape, false, false);
        }
      }

      // Commit Ult blackboard shapes (「黒板いっぱいの落書き」)
      const canActChalkUlt = f.alive && f.stunTimer <= 0 && f.chronosTimeStopTimer <= 0;
      if (rawInp.chalkUltCommit && rawInp.chalkUltCommit.length > 0 && f.chalkDrawMode === 'ult' && canActChalkUlt) {
        const capped = rawInp.chalkUltCommit.slice(0, 5).map((q) => {
          const safe = this.clampChalkPositionToSafeRange(f, q.x, q.z, 12.0, 0.5);
          return { ...q, x: safe.x, z: safe.z };
        });
        f.chalkUltQueue.push(...capped);
        f.chalkUltSpawnTimer = 0.08;
        f.chalkUltOpenTimer = 0;
        f.chalkDrawMode = 'none';
      }

      // Tick Ult blackboard selection window (max 6s, CHALK moves freely!)
      if (f.chalkDrawMode === 'ult' && f.chalkUltOpenTimer > 0) {
        f.chalkUltOpenTimer = Math.max(0, f.chalkUltOpenTimer - dt);
        if (f.chalkUltOpenTimer <= 0) {
          f.chalkDrawMode = 'none';
          if (f.chalkUltQueue.length === 0 && f.ultPendingCd) {
            f.ultPendingCd = false;
            f.ultCooldown = getWeaponUltCooldown('chalk');
          }
        }
      }

      // Materialize queued Ult shapes sequentially (0 chalk cost, 85% dmg, Board draws each!)
      if (f.chalkUltQueue.length > 0 && canActChalkUlt) {
        f.chalkUltSpawnTimer -= dt;
        if (f.chalkUltSpawnTimer <= 0) {
          const nextShape = f.chalkUltQueue.shift();
          if (nextShape) {
            f.chalkBoardDrawTimer = Math.max(f.chalkBoardDrawTimer, 0.55);
            f.chalkBoardTargetX = nextShape.x;
            f.chalkBoardTargetZ = nextShape.z;
            if(f.chalkAutoUlt){const enemy=this.fourTarget(f,15);if(enemy){const pt=this.findSafePoint(enemy.x+enemy.vx*.25,enemy.z+enemy.vz*.25,.4);nextShape.x=pt.x;nextShape.z=pt.z;}}
            const before=new Set(this.zones.map(z=>z.id));
            f.chalkBoardTargetX=nextShape.x;f.chalkBoardTargetZ=nextShape.z;this.commitChalkShape(f, nextShape, true, true);
            for(const z of this.zones)if(!before.has(z.id)&&z.ownerId===f.id)f.chalkUltZoneIds.push(z.id);
          }
          f.chalkUltSpawnTimer = 0.65;
          if (f.chalkUltQueue.length === 0 && f.ultPendingCd) {
            f.ultPendingCd = false;
            f.ultCooldown = getWeaponUltCooldown('chalk');
          }
        }
      }

      // BLACKBOARD WORLD: Materialized clone soul "ボード" fights alongside CHALK & protects during freehand drawing!
      if (f.chalkInBlackboardWorld && f.chalkBoardAttackCd <= 0) {
        const isFreehandDrawing = f.chalkDrawMode === 'line' || f.chalkDrawMode === 'shape';
        const boardRange = isFreehandDrawing ? 9.5 : 8.5;
        let nearestEnemy: FighterState | null = null;
        let bestDist = boardRange;
        for (const other of this.fighters) {
          if (!other.alive || other.id === f.id || other.team === f.team) continue;
          const d = Math.hypot(other.x - f.x, other.z - f.z);
          if (d < bestDist) {
            bestDist = d;
            nearestEnemy = other;
          }
        }
        if (nearestEnemy) {
          const bdx = nearestEnemy.x + nearestEnemy.vx*.2 - f.x;
          const bdz = nearestEnemy.z + nearestEnemy.vz*.2 - f.z;
          const bLen = Math.hypot(bdx, bdz) || 1;
          const bDmg = isFreehandDrawing ? 12 : 9;
          const bKb = isFreehandDrawing ? 7.5 : 4.5;
          f.chalkBoardAttackCd = isFreehandDrawing ? 0.65 : 0.8;
          f.chalkBoardDrawTimer = Math.max(f.chalkBoardDrawTimer, 0.45);
          f.chalkBoardTargetX = nearestEnemy.x;
          f.chalkBoardTargetZ = nearestEnemy.z;
          const boardAtkId = `board_atk_${this.nextAttackId++}`;
          this.spawnProjectile(
            f,
            'chalk_slash',
            bdx / bLen,
            bdz / bLen,
            23.0,
            0.44,
            bDmg,
            bKb,
            boardRange / 23.0,
            false,
            true,
            0xfef08a,
            boardAtkId,
            false,
            0,
            { deflectable: true, noUltCharge: true }
          );
        }
      }

      f.passiveReady = f.chalkAmount >= (hasSoul(f,'chalkregen')?10:15) || f.chalkInBlackboardWorld;
    }

    if (f.characterId === 'volt') this.updateVolt(f, rawInp, dt);
    if (f.characterId === 'bug') this.updateBug(f, dt);
    // LIGHTBEARER update: Stellar Lantern passive, Luminance regen, Light Aura, Shards, ONE CHOICE, THE LAST SUN, Meta dialogue
    if (f.characterId === 'lightbearer') {
      this.updateLightbearer(f, rawInp, dt);
    }

    // REN update: Address Book, CONNECTION tether, Skill 2 Tap(SEND) / Hold(CROSSTALK), GROUP CALL, REI banter
    if (f.characterId === 'ren') {
      f.renInConnectedWorld = f.imaginationReleased;

      // Team battle: automatically register allies into address book so REN can heal them with SEND!
      if (this.mode === 'team_battle') {
        for (const ally of this.fighters) {
          if (ally.id !== f.id && ally.team === f.team) {
            this.registerRenContact(f, ally.id);
          }
        }
      }

      // Special REI vs REN match start banter!
      if (!f.renRivalBanterDone && this.elapsed > 1.2) {
        const rei = this.fighters.find((other) => other.characterId === 'rei' && other.id !== f.id);
        if (rei) {
          f.renRivalBanterDone = true;
          rei.reiRivalBanterDone = true;
          this.emit('quote', {
            fighterId: f.id,
            dreamerName: 'REN × REI',
            dreamerLine: 'REN「ねえ！ またゲームばっかりやってる！」 / REI「今は攻略中だから。」',
            soulName: 'REN × ピコ',
            soulLine: 'REN「メールくらい返信してよ！」 / ピコ「レイ、そろそろ返信してやれよ。」',
            text: 'REN「ねえ！ またゲームばっかりやってる！」 / REI「今は攻略中だから。」',
            color: '#38bdf8',
          });
        } else {
          f.renRivalBanterDone = true;
        }
      }

      // Target selection from HUD or CPU
      if (rawInp.renSelectTargetId && f.renAddressBook.includes(rawInp.renSelectTargetId)) {
        f.renSelectedTargetId = rawInp.renSelectTargetId;
      }
      if (!f.renSelectedTargetId || !f.renAddressBook.includes(f.renSelectedTargetId)) {
        f.renSelectedTargetId = f.renAddressBook[0] ?? null;
      }

      const canActRenSkills =
        f.alive &&
        f.stunTimer <= 0 &&
        f.chronosTimeStopTimer <= 0 &&
        f.sealSkillTimer <= 0 &&
        f.universalParryTimer <= 0 &&
        f.universalParryRecoveryTimer <= 0;

      // Direct SEND / CROSSTALK triggers (from HUD tap or CPU AI) — only when able to act!
      if (canActRenSkills) {
        if (rawInp.renSendTargetId) {
          this.executeRenSend(f, rawInp.renSendTargetId);
        } else if (rawInp.renCrosstalkTargetIds && rawInp.renCrosstalkTargetIds.length > 0) {
          this.executeRenCrosstalk(f, rawInp.renCrosstalkTargetIds);
        }
      }

      // Skill 2 Tap (<0.5s: SEND) vs Hold (>=0.5s: CROSSTALK) state machine — prevents firing both!
      if (canActRenSkills) {
        if (rawInp.skill2Held) {
          f.renS2HoldTimer += dt;
          f.renS2Mode = f.renS2HoldTimer >= 0.5 ? 'crosstalk' : 'send';
          f.renWasS2Held = true;
        } else if (f.renWasS2Held) {
          const heldDur = f.renS2HoldTimer;
          f.renS2HoldTimer = 0;
          f.renWasS2Held = false;
          if (f.skill2Cooldown <= 0) {
            if (heldDur >= 0.5) {
              this.executeRenCrosstalk(f, f.renSelectedTargetId ? [f.renSelectedTargetId] : []);
            } else {
              this.executeRenSend(f, f.renSelectedTargetId);
            }
          }
          f.renS2Mode = 'send';
        } else if (rawInp.skill2Pressed && f.skill2Cooldown <= 0) {
          // Single-frame tap (e.g., quick tap or gamepad) -> SEND
          this.executeRenSend(f, f.renSelectedTargetId);
        }
      } else {
        f.renS2HoldTimer = 0;
        f.renWasS2Held = false;
        f.renS2Mode = 'send';
      }

      // Update Skill 1 CONNECTION tether (breaks if target dies or exceeds 18m / 24m in CONNECTED WORLD)
      if (f.renConnectionTimer > 0 && f.renConnectionTargetId) {
        f.renConnectionTimer = Math.max(0, f.renConnectionTimer - dt);
        const connTarget = this.fighters.find((ft) => ft.id === f.renConnectionTargetId);
        const maxConnRange = (f.renInConnectedWorld ? 24 : 18)+(hasSoul(f,'renconn')?4:0);
        if (!connTarget || !connTarget.alive || Math.hypot(connTarget.x - f.x, connTarget.z - f.z) > maxConnRange) {
          f.renConnectionTimer = 0;
          f.renConnectionTargetId = null;
        }
      } else if (f.renConnectionTimer <= 0) {
        f.renConnectionTargetId = null;
      }

      // Update Ult GROUP CALL tether (8s, disconnects dead or out-of-range targets)
      if (f.renGroupCallTimer > 0) {
        f.renGroupCallTimer = Math.max(0, f.renGroupCallTimer - dt);
        const maxGroupDist = f.renInConnectedWorld ? 28.0 : 22.0;
        f.renGroupCallTargetIds = f.renGroupCallTargetIds.filter((tid) => {
          const t = this.fighters.find((ft) => ft.id === tid);
          return Boolean(t && t.alive && Math.hypot(t.x - f.x, t.z - f.z) <= maxGroupDist);
        });
        if (f.renGroupCallTimer <= 0 || f.renGroupCallTargetIds.length < 2) {
          f.renGroupCallTimer = 0;
          f.renGroupCallTargetIds = [];
        }
      }

      f.passiveReady = f.renAddressBook.length > 0;
    }

    // REI GAME SYSTEM 2.0 update: COMBO CLOCK 2.0, Skill 1/2 short/long press, 6 Apps, Inventory, DEBUG MODE
    if (f.characterId === 'rei') {
      this.stepReiGameSystem2(f, rawInp, dt);
    }

    // Universal 大混線 (CONNECTED WORLD Crosstalk) elastic pull between linked rooted enemies
    if (f.renCrosstalkRootTimer > 0 && f.renCrosstalkGroupId) {
      for (const peer of this.fighters) {
        if (peer.id === f.id || !peer.alive || peer.renCrosstalkGroupId !== f.renCrosstalkGroupId) continue;
        const dx = peer.x - f.x;
        const dz = peer.z - f.z;
        const d = Math.hypot(dx, dz);
        if (d > 4.2) {
          const pullStep = Math.min(d - 4.0, 5.5 * dt);
          this.stepFighterSafely(f, (dx / d) * pullStep, (dz / d) * pullStep);
        }
      }
    }

    // CARD MAKER update: draft editor patches, field cycling, crafting, saved card loading, booster pack queue
    if (f.characterId === 'card_maker') {
      if (rawInp.cardDraftPatch) {
        const p = rawInp.cardDraftPatch;
        if (p.name !== undefined) f.cardDraftName = p.name.slice(0, 18);
        if (p.method) f.cardDraftMethod = p.method;
        if (p.element) f.cardDraftElement = p.element;
        if (p.effect) f.cardDraftEffect = p.effect;
        if (p.secondaryEffect !== undefined) {
          f.cardDraftSecondaryEffect = f.imaginationReleased || f.cardInStudio ? p.secondaryEffect : null;
        }
        if (p.trigger) f.cardDraftTrigger = p.trigger;
      }
      if (rawInp.cardCycleField) {
        this.cycleCardDraftField(f, rawInp.cardCycleField);
      }
      if (rawInp.cardLoadSaved) {
        const clean = validateAndNormalizeCard(rawInp.cardLoadSaved);
        if (f.cardDeck.length >= 5) f.cardDeck.shift();
        f.cardDeck.push(clean);
        f.cardActiveIdx = f.cardDeck.length - 1;
      }
      if (rawInp.cardCraftNow && f.alive) {
        this.craftCustomCard(f);
      }
      if (rawInp.cardSelectIdx !== undefined) {
        if (rawInp.cardSelectIdx === -1 && f.cardTempSlot) {
          f.cardActiveIdx = -1;
        } else if (rawInp.cardSelectIdx >= 0 && rawInp.cardSelectIdx < f.cardDeck.length) {
          f.cardActiveIdx = rawInp.cardSelectIdx;
        }
      }
      if (f.cardPackQueue.length > 0) {
        f.cardPackTimer -= dt;
        if (f.cardPackTimer <= 0) {
          const card = f.cardPackQueue.shift()!;
          f.cardPackTimer = hasSoul(f,'carddelay')?.25:.34;
          this.castCraftedCard(f, card, `pack_${this.nextAttackId++}`, true);
        }
      }
      f.cardInStudio = false;
      for (const z of this.zones) {
        if (z.ownerId === f.id && z.kind === 'card_studio' && Math.hypot(f.x - z.x, f.z - z.z) <= z.radius) {
          f.cardInStudio = true;
          break;
        }
      }
      f.passiveReady = f.cardDeck.length > 0 || f.cardInStudio;
      // Special CARD MAKER x DUELIST cross-character banter trigger
      if (f.crusherRivalBanterCd > 0) f.crusherRivalBanterCd = Math.max(0, f.crusherRivalBanterCd - dt);
      if (this.elapsed >= 3.2 && f.crusherRivalBanterCd <= 0) {
        const duelistF = this.fighters.find((ft) => ft.alive && ft.characterId === 'duelist' && ft.id !== f.id);
        if (duelistF && (f.isPlayer || duelistF.isPlayer)) {
          f.crusherRivalBanterCd = 42.0;
          this.emit('quote', {
            fighterId: f.id,
            dreamerName: 'CARD MAKER × DUELIST',
            dreamerLine: '「新しいカード作ったから使ってみて！」「コスト1で攻撃力999！？ 何考えてるの！？」',
            soulName: 'ルール × ドロー',
            soulLine: '「だからバランス調整しろって言っただろ！」「……大会では禁止カードだね。」',
            text: '「コスト1で攻撃力999！？」「……大会では禁止カードだね。」',
            color: '#6366f1',
          } satisfies SoulQuoteEvent);
        }
      }
    }

    // DUELIST update: continuous mana regen (max 10), 5-card hand selection, Fusion/Evolution in DUEL FIELD
    if (f.characterId === 'duelist') {
      f.duelistInField = false;
      for (const z of this.zones) {
        if (z.ownerId === f.id && z.kind === 'duel_field' && Math.hypot(f.x - z.x, f.z - z.z) <= z.radius) {
          f.duelistInField = true;
          break;
        }
      }
      const manaRate = f.duelistInField || f.imaginationReleased ? 2.1 : 0.90;
      f.duelistMana = Math.min(10, f.duelistMana + manaRate * dt);
      if (
        rawInp.duelistSelectHandIdx !== undefined &&
        rawInp.duelistSelectHandIdx >= 0 &&
        rawInp.duelistSelectHandIdx < f.duelistHand.length
      ) {
        f.duelistSelectedHandIdx = rawInp.duelistSelectHandIdx;
      }
      if (f.duelistSelectedHandIdx >= f.duelistHand.length) {
        f.duelistSelectedHandIdx = Math.max(0, f.duelistHand.length - 1);
      }
      if (f.alive && (f.imaginationReleased || f.duelistInField)) {
        if (rawInp.duelistFusePressed) {
          this.tryDuelistFusionSummon(f);
        } else if (rawInp.duelistEvolvePressed) {
          this.tryDuelistEvolutionSummon(f);
        }
      }
      f.passiveReady = f.duelistMana >= 3 || f.duelistInField;
    }

    // General Special Resonance buff decay & CAT TOWER periodic cat leap
    if (f.resonanceBuffTimer > 0) {
      f.resonanceBuffTimer = Math.max(0, f.resonanceBuffTimer - dt);
      f.resonanceProcCd = Math.max(0, f.resonanceProcCd - dt);
      if (f.resonanceKind === 'cat_tower' && f.characterId === 'cattia' && f.resonanceProcCd <= 0 && f.resonanceProcsLeft > 0) {
        // Cat soul leaps from a nearby ally CONSTRUCTION block toward nearest enemy (capped!)
        const nearBlock = this.walls.find((w) => {
          if (!w.isConstBlock) return false;
          const bOwner = this.fighters.find((ft) => ft.id === w.ownerId);
          return Boolean(bOwner && bOwner.team === f.team && Math.hypot(w.x - f.x, w.z - f.z) <= 8.5);
        });
        if (nearBlock) {
          let target: FighterState | null = null;
          let bestD = 9.0;
          for (const other of this.fighters) {
            if (!other.alive || other.team === f.team) continue;
            const d = Math.hypot(other.x - nearBlock.x, other.z - nearBlock.z);
            if (d < bestD) {
              bestD = d;
              target = other;
            }
          }
          if (target) {
            f.resonanceProcCd = 2.0;
            f.resonanceProcsLeft--;
            const dx = target.x - nearBlock.x;
            const dz = target.z - nearBlock.z;
            const len = Math.hypot(dx, dz) || 1;
            this.applyDamage(target, f, 14, (dx / len) * 8.5, (dz / len) * 8.5, 0xfacc15, true, {
              attackId: `cattower_${this.nextAttackId++}`,
              hitStopTier: 'light',
              noUltCharge: true,
            });
            this.emit('cattia_sfx', { kind: 'meow', pitch: 1.3, isPlayer: f.isPlayer });
          }
        }
      }
      if (f.resonanceBuffTimer <= 0) {
        f.resonanceKind = null;
        f.resonanceProcsLeft = 0;
      }
    }

    if (f.lastHitTimer <= 0) f.lastHitBy = null;

    // UNKNOWN state timers tick in world time
    if (f.characterId === 'unknown') {
      if (f.unknownComboResetTimer > 0) {
        f.unknownComboResetTimer = Math.max(0, f.unknownComboResetTimer - dt);
        if (f.unknownComboResetTimer <= 0) f.unknownComboStep = 0;
      }
      if (f.unknownSeparatedTimer > 0) {
        f.unknownSeparatedTimer = Math.max(0, f.unknownSeparatedTimer - dt);
        if (f.unknownSeparatedTimer <= 0) {
          // Forced soul return after 10s
          this.returnUnknownSoul(f, 'timeout');
        }
      }
      if (f.unknownPossessedTimer > 0) {
        f.unknownPossessedTimer = Math.max(0, f.unknownPossessedTimer - dt);
        f.ultGauge = 0;
        if (f.unknownPossessedTimer <= 0) {
          // Boy regains consciousness; ult gauge recharge resumes now
          this.emit('release', { fighterId: f.id, weaponId: f.weaponId, active: false, x: f.x, z: f.z, color: 0x3b82f6 });
          if (f.isPlayer) {
            this.emitCustomBanter(f, '「……え？ 何したの？」', '', '#3b82f6', true);
          }
        }
      }
      if (f.unknownCannonTimer > 0) {
        f.unknownCannonTimer = Math.max(0, f.unknownCannonTimer - dt);
        if (f.unknownCannonTimer <= 0) {
          this.fireUnknownOverwriteBeam(f);
        }
      }
      // Derive UNKNOWN 4-state passive label
      if (f.unknownSeparatedTimer > 0) f.unknownState = 'SEPARATED';
      else if (f.unknownPossessedTimer > 0) f.unknownState = 'POSSESSED';
      else if (f.imaginationReleased) f.unknownState = 'DREAM_LEAK';
      else f.unknownState = 'NORMAL';
    }

    // NULL fatigue gradual recovery for unused abilities (switching never resets instantly!)
    if (f.characterId === 'null') {
      f.nullManifestTimer = Math.max(0, f.nullManifestTimer - dt);
      if (f.nullManifestTimer <= 0) f.nullManifestKind = 'none';
      if (f.nullShieldTimer > 0) {
        f.nullShieldTimer = Math.max(0, f.nullShieldTimer - dt);
        if (f.nullShieldTimer <= 0) f.nullShieldHp = 0;
      }
      const keys: NullFatigueKey[] = ['blade', 'shot', 'fist', 'shield', 'wing'];
      for (const k of keys) {
        if (f.nullFatigueDelay[k] > 0) {
          f.nullFatigueDelay[k] = Math.max(0, f.nullFatigueDelay[k] - dt);
        } else if (f.nullFatigue[k] > 0) {
          f.nullFatigue[k] = Math.max(0, f.nullFatigue[k] - dt * 0.38);
        }
      }
      if (f.nullUltComboTimer > 0) {
        this.updateNullUltCombo(f, dt);
      }
    }

    // CLICK Rework: shield, undo history, double-click CDs, clipboard slot, Desktop World 2.0 apps, Context Menu (S1) & Task Manager (Ult)
    if (f.characterId === 'click') {
      if (f.clickShieldTimer > 0) {
        f.clickShieldTimer = Math.max(0, f.clickShieldTimer - dt);
        if (f.clickShieldTimer <= 0) f.clickShieldHp = 0;
      }
      f.clickDesktopAppCd = Math.max(0, f.clickDesktopAppCd - dt);
      for (const k of Object.keys(f.clickDoubleClickCd)) {
        f.clickDoubleClickCd[k] -= dt;
        if (f.clickDoubleClickCd[k] <= 0) delete f.clickDoubleClickCd[k];
      }
      // Sample UNDO position history every 0.15s (retains ~2.5s for 2s UNDO)
      f.clickUndoSampleTimer += dt;
      if (f.clickUndoSampleTimer >= 0.15) {
        f.clickUndoSampleTimer = 0;
        f.clickUndoHistory.push({ t: this.elapsed, x: f.x, z: f.z });
        while (f.clickUndoHistory.length > 20 && this.elapsed - f.clickUndoHistory[0].t > 2.8) {
          f.clickUndoHistory.shift();
        }
      }
      // Switch active Clipboard slot (0..2 normally, 0..4 during DESKTOP WORLD 2.0)
      const maxSlots = f.imaginationReleased ? 5 : 3;
      if (rawInp.clickClipboardSelect !== undefined && rawInp.clickClipboardSelect >= 0 && rawInp.clickClipboardSelect < maxSlots) {
        f.clickActiveSlot = rawInp.clickClipboardSelect;
      }
      // Launch Desktop World 2.0 Taskbar App while Imagination Release is active
      if (rawInp.clickDesktopApp && f.imaginationReleased && f.clickDesktopAppCd <= 0) {
        this.launchClickDesktopApp(f, rawInp.clickDesktopApp);
      }
      // Skill 1: RIGHT CLICK Context Menu (3s window, cancellable without consuming CT or Imagination)
      if (f.clickMenuTimer > 0) {
        if (rawInp.clickMenuChoice) {
          const choice = rawInp.clickMenuChoice;
          f.clickMenuTimer = 0;
          if (choice !== 'cancel') {
            this.executeClickMenuChoice(f, choice);
          }
        } else {
          f.clickMenuTimer = Math.max(0, f.clickMenuTimer - dt);
        }
      }
      // Ultimate: TASK MANAGER (3s window, cancellable without consuming Ult gauge or CT)
      if (f.clickTaskTimer > 0) {
        if (rawInp.clickTaskChoice) {
          const tChoice = rawInp.clickTaskChoice;
          f.clickTaskTimer = 0;
          if (tChoice !== 'cancel') {
            this.executeClickTaskChoice(f, tChoice);
          }
        } else {
          f.clickTaskTimer = Math.max(0, f.clickTaskTimer - dt);
        }
      }
    }

    // AQUARIUM: fish stack CD, Sky Aquarium +1 fish / 2s inside 8m domain, 6-creature selector
    if (f.characterId === 'aquarium') {
      f.aquariumFishGainCd = Math.max(0, f.aquariumFishGainCd - dt);
      if (rawInp.aquariumCreatureChoice && f.imaginationReleased) {
        f.aquariumCreature = rawInp.aquariumCreatureChoice;
      }
      f.aquariumInSky = false;
      for (const z of this.zones) {
        if (z.ownerId === f.id && z.kind === 'aquarium_sky' && Math.hypot(f.x - z.x, f.z - z.z) <= z.radius) {
          f.aquariumInSky = true;
          break;
        }
      }
      f.aquariumSkyTickTimer+=dt;
      if(f.aquariumSkyTickTimer>=(f.imaginationReleased?1:hasSoul(f,'fishbreed')?3:4)){f.aquariumSkyTickTimer=0;f.aquariumFishStacks=Math.min(f.imaginationReleased?12:8,f.aquariumFishStacks+1);}

    }

    // Per-character Hit-Stop: pause ONLY this fighter's movement & attack animation while buffering inputs
    if (f.hitStopTimer > 0) {
      f.hitStopTimer = Math.max(0, f.hitStopTimer - dt);
      if (rawInp.dashPressed) f.bufferedDash = true;
      if (rawInp.skill1Pressed) f.bufferedSkill1 = true;
      if (rawInp.skill2Pressed) f.bufferedSkill2 = true;
      if (rawInp.ultPressed) f.bufferedUlt = true;
      if (rawInp.parryPressed) f.bufferedParry = true;
      if (rawInp.releaseTogglePressed) f.bufferedRelease = true;
      if (rawInp.switchSlot >= 0) f.bufferedSwitchSlot = rawInp.switchSlot;
      return;
    }

    // Four-character tap/hold controls. Authoritative server uses existing held input fields.
    if(['musician','chronos','aquarium','chalk','aster'].includes(f.characterId)){
      if(rawInp.skill1Held && ['musician','chronos','aquarium','aster'].includes(f.characterId))f.fourHold1=Math.min(2,f.fourHold1+dt);
      if(rawInp.skill2Held && ['musician','chronos','aquarium','aster'].includes(f.characterId))f.fourHold2=Math.min(2,f.fourHold2+dt);
      if(rawInp.ultHeld && f.characterId==='chalk')f.fourHoldUlt=Math.min(2,f.fourHoldUlt+dt);
    }
    // Merge buffered inputs smoothly once hit-stop ends
    const inp: FighterInput = {
      ...rawInp,
      dashPressed: rawInp.dashPressed || f.bufferedDash,
      skill1Pressed: rawInp.skill1Pressed || f.bufferedSkill1,
      skill2Pressed: rawInp.skill2Pressed || f.bufferedSkill2,
      ultPressed: rawInp.ultPressed || f.bufferedUlt,
      parryPressed: rawInp.parryPressed || f.bufferedParry,
      releaseTogglePressed: rawInp.releaseTogglePressed || f.bufferedRelease,
      switchSlot: rawInp.switchSlot >= 0 ? rawInp.switchSlot : f.bufferedSwitchSlot,
    };
    if(['musician','chronos','aquarium','aster'].includes(f.characterId)){
      if(rawInp.skill1Held)inp.skill1Pressed=false;else if(f.fourHold1>0)inp.skill1Pressed=true;
      if(rawInp.skill2Held)inp.skill2Pressed=false;else if(f.fourHold2>0)inp.skill2Pressed=true;
    }
    if(f.characterId==='musician'&&!rawInp.skill2Held&&f.fourHold2>=.4){
      if(f.alive&&f.stunTimer<=0&&f.chronosTimeStopTimer<=0&&f.sealSkillTimer<=0){f.musicGenre=(f.musicGenre+1)%4;f.musicBpm=([180,150,90,120] as MusicBpm[])[f.musicGenre];this.emit('creative_sfx',{kind:'bpm_switch',bpm:f.musicBpm,isPlayer:f.isPlayer});}f.fourHold2=0;inp.skill2Pressed=false;
    }
    if(f.characterId==='chalk'){if(rawInp.ultHeld)inp.ultPressed=false;else if(f.fourHoldUlt>0)inp.ultPressed=true;}
    if(f.characterId==='mousetrap'){
      if(rawInp.skill2Held)inp.skill2Pressed=false;else if(f.mtSkillHold>0)inp.skill2Pressed=true;
      if(rawInp.ultHeld)inp.ultPressed=false;else if(f.mtUltHold>0)inp.ultPressed=true;
    }
    f.bufferedDash = false;
    f.bufferedSkill1 = false;
    f.bufferedSkill2 = false;
    f.bufferedUlt = false;
    f.bufferedParry = false;
    f.bufferedRelease = false;
    f.bufferedSwitchSlot = -1;

    // Action & status timers (paused during hit-stop, resumed here)
    f.attackAnimTimer = Math.max(0, f.attackAnimTimer - dt);
    f.attackRecoveryTimer = Math.max(0, f.attackRecoveryTimer - dt);
    f.skillGlowTimer = Math.max(0, f.skillGlowTimer - dt);
    f.stunTimer = Math.max(0, f.stunTimer - dt);
    f.slowTimer = Math.max(0, f.slowTimer - dt*(f.slimeInPool&&hasSoul(f,'slresist')?1.5:1));
    f.paintMarkTimer = Math.max(0, f.paintMarkTimer - dt);
    if (f.slowTimer <= 0) f.slowFactor = 0.55;
    f.speedBuffTimer = Math.max(0, f.speedBuffTimer - dt);
    f.parryTimer = Math.max(0, f.parryTimer - dt);
    f.universalParryRecoveryTimer = Math.max(0, f.universalParryRecoveryTimer - dt);

    // Universal Parry window countdown & whiff check
    if (f.universalParryTimer > 0) {
      f.universalParryTimer -= dt;
      if (f.universalParryTimer <= 0) {
        f.universalParryTimer = 0;
        if (!f.universalParryTriggered) {
          // Whiff! Consume 15 imagination, 0.5s recovery end-lag, shatter shield
          f.imagination = Math.max(0, f.imagination - UNIVERSAL_PARRY_FAIL_COST);
          f.universalParryRecoveryTimer = UNIVERSAL_PARRY_RECOVERY;
          this.emit('parry_fail', {
            fighterId: f.id,
            x: f.x,
            z: f.z,
            color: WEAPONS[f.weaponId].colorHex,
          });
        }
        f.universalParryTriggered = false;
      }
    }

    // Start cooldown strictly AFTER continuous/duration skills finish (prevents overlap & spam)
    const wDefCurr = WEAPONS[f.weaponId];
    if (f.skill1PendingCd && !this.isSkill1Active(f)) {
      f.skill1PendingCd = false;
      f.skill1Cooldown = Math.max(MIN_SKILL_COOLDOWN, wDefCurr.combat.skill1Cooldown);
    }
    if (f.skill2PendingCd && !this.isSkill2Active(f)) {
      f.skill2PendingCd = false;
      const baseS2 =
        f.characterId === 'unknown' && f.unknownPossessedTimer > 0
          ? 16.5
          : wDefCurr.combat.skill2Cooldown;
      f.skill2Cooldown = Math.max(MIN_SKILL_COOLDOWN, baseS2);
    }
    if (f.ultPendingCd && !this.isUltActive(f)) {
      f.ultPendingCd = false;
      f.ultCooldown = getWeaponUltCooldown(f.weaponId);
    }

    // Sandbox "anything goes" perks for player (controlled by sandboxSettings toggles)
    if (this.mode === 'sandbox' && f.isPlayer) {
      if (this.sandboxSettings.infiniteImagination) {
        f.imagination = f.maxImagination;
        this.addUltGauge(f, dt * 25);
      }
      if (this.sandboxSettings.noCooldowns) {
        f.dashCooldown = 0;
        f.skill1Cooldown = 0;
        f.skill2Cooldown = 0;
        f.ultCooldown = 0;
        f.releaseCooldown = 0;
        f.universalParryCooldown = 0;
        f.deflectCooldown = 0;
        f.switchCooldown = 0;
      }
    }

    // Weapon switch (only active for future unique characters with multiple weapons)
    if (
      f.weapons.length > 1 &&
      inp.switchSlot >= 0 &&
      inp.switchSlot < f.weapons.length &&
      inp.switchSlot !== f.activeSlot &&
      f.switchCooldown <= 0 &&
      f.stunTimer <= 0
    ) {
      f.activeSlot = inp.switchSlot;
      f.weaponId = f.weapons[inp.switchSlot];
      f.switchCooldown = 0.65;
      f.isCharging = false;
      f.chargeTimer = 0;
      f.skillGlowTimer = 0.4;
      this.emit('switch', { fighterId: f.id, weaponId: f.weaponId });
    }

    const wDef = WEAPONS[f.weaponId];

    // Imagination Release (空想解放) Toggle — OR NULL's 空想転換 (F button replacement)
    if (inp.releaseTogglePressed && f.stunTimer <= 0) {
      if (f.characterId === 'null') {
        // NULL Special: 空想転換 (BLADE -> SHOT -> FIST, 1s cooldown, does NOT reset fatigue)
        if (f.releaseCooldown <= 0) {
          const order: NullForm[] = ['blade', 'shot', 'fist'];
          const nextIdx = (order.indexOf(f.nullForm) + 1) % order.length;
          f.nullForm = order[nextIdx];
          f.releaseCooldown = 1.0;
          f.skillGlowTimer = 0.35;
          this.emit('switch', { fighterId: f.id, weaponId: f.weaponId });
          if (f.isPlayer && Math.random() < 0.45) {
            this.emitCustomBanter(f, '「同じことばっかり考えてられないんだよ。」', '', '#e2e8f0', false);
          }
        }
      } else if (f.characterId === 'unknown' && f.unknownSeparatedTimer > 0) {
        // UNKNOWN cannot activate DREAM LEAK while soul is separated
      } else if (f.characterId === 'editor' && f.editorGlassesLostTimer > 0) {
        // EDITOR cannot open MY STUDIO while glasses are lost
      } else if (f.imaginationReleased) {
        this.deactivateRelease(f, true);
      } else if (
        f.releaseCooldown <= 0 &&
        (f.characterId !== 'rei' || f.reiBattery > 0) &&
        f.imagination >=
          (f.characterId === 'bowler' ||
          f.characterId === 'chronos' ||
          f.characterId === 'crusher' ||
          f.characterId === 'chemist' ||
          f.characterId === 'mousetrap' ||
          f.characterId === 'switch' ||
          f.characterId === 'slime' ||
          f.characterId === 'card_maker' ||
          f.characterId === 'duelist' ||
          f.characterId === 'strider' ||
          f.characterId === 'drinker'
            ? 15
            : RELEASE_MIN_IMAG)
      ) {
        if (!(this.sandboxInfinite && f.isPlayer)) {
          const actCost =
            f.characterId === 'bowler' ||
            f.characterId === 'chronos' ||
            f.characterId === 'crusher' ||
            f.characterId === 'chemist' ||
            f.characterId === 'mousetrap' ||
            f.characterId === 'switch' ||
            f.characterId === 'slime' ||
            f.characterId === 'card_maker' ||
            f.characterId === 'duelist' ||
            f.characterId === 'strider' ||
            f.characterId === 'drinker'
              ? 15
              : RELEASE_ACTIVATION_COST;
          f.imagination = Math.max(0, f.imagination - actCost);
        }
        f.imaginationReleased = true;
        f.releaseTimer = f.characterId === 'drinker' ? 15.0 : RELEASE_MAX_DURATION;
        f.skillGlowTimer = 1.0;

        if (f.characterId === 'unknown') {
          // Spawn DREAM LEAK 4m crimson-black domain following UNKNOWN
          this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: 'dream_leak',
            x: f.x,
            z: f.z,
            dirX: 0,
            dirZ: 1,
            radius: 4.0,
            life: RELEASE_MAX_DURATION,
            maxLife: RELEASE_MAX_DURATION,
            tickTimer: 0,
            phase: 0,
            color: 0x991b1b,
          });
        } else if (f.characterId === 'click') {
          // DESKTOP WORLD 2.0: 15s duration, 5 clipboard slots, max 4 desktop windows + 6 Taskbar Apps
          f.releaseTimer = 15.0;
          this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: 'desktop_world',
            x: f.x,
            z: f.z,
            dirX: 0,
            dirZ: 1,
            radius: 10.0,
            life: 15.0,
            maxLife: 15.0,
            tickTimer: 0,
            phase: 0,
            color: 0x22d3ee,
          });
          this.spawnClickDesktopWindows(f, 2);
        } else if (f.characterId === 'programmer') {
          // VERSION UPDATE v2.0.0: emit non-blocking update toast & enhance active GAME START domain
          this.emit('prog_update_toast', { fighterId: f.id, isPlayer: f.isPlayer });
          for (const gz of this.zones) {
            if (gz.ownerId === f.id && gz.kind === 'prog_game_world') {
              gz.enhancedV2 = true;
            }
          }
        } else if (f.characterId === 'editor') {
          // MY STUDIO: stationary 5m editing room (max 12s, enemies can enter, does not extend releaseTimer)
          this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'editor_studio'));
          this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: 'editor_studio',
            x: f.x,
            z: f.z,
            dirX: f.facingX,
            dirZ: f.facingZ,
            radius: 5.0,
            life: RELEASE_MAX_DURATION,
            maxLife: RELEASE_MAX_DURATION,
            tickTimer: 0,
            phase: 0,
            color: 0xa855f7,
          });
          f.editorInStudio = true;
        } else if (f.characterId === 'cattia') {
          // SECOND CAT (第二の飼いねこ): stationary 5m cozy cat zone (max 12s, cushions, yarn, bell, cat tower, paw ground)
          this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'cattia_second_cat'));
          this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: 'cattia_second_cat',
            x: f.x,
            z: f.z,
            dirX: f.facingX,
            dirZ: f.facingZ,
            radius: 5.0,
            life: RELEASE_MAX_DURATION,
            maxLife: RELEASE_MAX_DURATION,
            tickTimer: 0,
            phase: 0,
            color: 0x93c5fd,
          });
          f.cattiaInSecondCat = true;
          f.cattiaMood = 'happy';
          f.cattiaSoulWord = 'ここ、すき♪';
          f.cattiaSoulWordTimer = 2.4;
          if (f.isPlayer) this.emit('cattia_sfx', { kind: 'meow', pitch: 1.15, isPlayer: true });
        } else if (f.characterId === 'animation') {
          // アニメの世界 (max 12s): hand-drawn manga world around ANIMATION
          this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'anim_world'));
          this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: 'anim_world',
            x: f.x,
            z: f.z,
            dirX: f.facingX,
            dirZ: f.facingZ,
            radius: 6.5,
            life: RELEASE_MAX_DURATION,
            maxLife: RELEASE_MAX_DURATION,
            tickTimer: 0,
            phase: 0,
            color: 0xfacc15,
          });
          this.tryTriggerSpecialResonance(f);
        } else if (f.characterId === 'musician') {
          // LIVE STAGE (max 12s): speakers, lights, widened PERFECT window, +10% normal dmg, +10% ally speed, periodic shockwave
          this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'music_stage'));
          this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: 'music_stage',
            x: f.x,
            z: f.z,
            dirX: f.facingX,
            dirZ: f.facingZ,
            radius: 7.5,
            life: RELEASE_MAX_DURATION,
            maxLife: RELEASE_MAX_DURATION,
            tickTimer: 0,
            phase: 0,
            color: 0xa855f7,
          });
          f.musicInLiveStage = true;
          this.tryTriggerSpecialResonance(f);
        } else if (f.characterId === 'construction') {
          // クリエイティブモード (max 12s): max blocks 6->12, +20% structure HP, faster placement, lower build cost
          for (const w of this.walls) {
            if (w.ownerId === f.id && w.isConstBlock) {
              w.maxHp = Math.round(w.maxHp * 1.2);
              w.hp = Math.min(w.maxHp, Math.round(w.hp * 1.2));
            }
          }
          this.tryTriggerSpecialResonance(f);
        } else if (f.characterId === 'bowler') {
          // マイレーン — MY LANE (radius 6m, max 12s): neon bowling lane with bumpers (+30% ball spd, +15% ball dmg, +15% move spd, 2 bumper bounces)
          this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'bowler_my_lane'));
          this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: 'bowler_my_lane',
            x: f.x,
            z: f.z,
            dirX: f.facingX,
            dirZ: f.facingZ,
            radius: 6.0,
            life: RELEASE_MAX_DURATION,
            maxLife: RELEASE_MAX_DURATION,
            tickTimer: 0,
            phase: 0,
            color: 0xf97316,
          });
          f.bowlerInMyLane = true;
          this.tryTriggerSpecialResonance(f);
        } else if (f.characterId === 'chronos') {
          // 時の支配 — TIME DOMINION (radius 5m, max 12s): clockwork interior (+20% self move, +25% atk spd, +30% CD; -25% enemy move, -15% enemy atk spd)
          this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'chronos_time_dominion'));
          this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: 'chronos_time_dominion',
            x: f.x,
            z: f.z,
            dirX: f.facingX,
            dirZ: f.facingZ,
            radius: 5.0,
            life: RELEASE_MAX_DURATION,
            maxLife: RELEASE_MAX_DURATION,
            tickTimer: 0,
            phase: 0,
            color: 0xeab308,
          });
          f.chronosInTimeDominion = true;
          this.tryTriggerSpecialResonance(f);
        } else if (f.characterId === 'aquarium') {
          // 空中水族館 — SKY AQUARIUM (8m radius, 15s duration, 25s CT after): max fish 5->8, +1 fish/2s, 6-creature selector
          f.releaseTimer = 20.0;
          f.aquariumSkyTickTimer = 0;
          this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'aquarium_sky'));
          this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: 'aquarium_sky',
            x: f.x,
            z: f.z,
            dirX: f.facingX,
            dirZ: f.facingZ,
            radius: 10.0,
            life: 20.0,
            maxLife: 20.0,
            tickTimer: 0,
            phase: 0,
            color: 0x38bdf8,
          });
          f.aquariumInSky = true;
        } else if (f.characterId === 'crusher') {
          // 巨大解体工場 (radius 6.5m, max 12s, 25s CT after): +35% dmg vs structures/robots & absorb destroyed parts for HP/Imagination heal
          this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'crusher_factory'));
          this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: 'crusher_factory',
            x: f.x,
            z: f.z,
            dirX: f.facingX,
            dirZ: f.facingZ,
            radius: 6.5,
            life: RELEASE_MAX_DURATION,
            maxLife: RELEASE_MAX_DURATION,
            tickTimer: 0,
            phase: 0,
            color: 0xfacc15,
          });
          f.crusherInFactory = true;
        } else if (f.characterId === 'chemist') {
          // 空想研究室 — DREAM LAB (radius 6.5m, max 12s, 25s CT after): enables 3-reagent simultaneous mixing & +20% flask power
          this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'chem_lab'));
          this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: 'chem_lab',
            x: f.x,
            z: f.z,
            dirX: f.facingX,
            dirZ: f.facingZ,
            radius: 6.5,
            life: RELEASE_MAX_DURATION,
            maxLife: RELEASE_MAX_DURATION,
            tickTimer: 0,
            phase: 0,
            color: 0x84cc16,
          });
          f.chemInLab = true;
        } else if (f.characterId === 'mousetrap') {
          // いたずら屋敷 — PRANK HOUSE (7m, 12s, spawns 1 pitfall + 1 spring + 1 fake heal immediately)
          this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'mousetrap_house'));
          this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: 'mousetrap_house',
            x: f.x,
            z: f.z,
            dirX: f.facingX,
            dirZ: f.facingZ,
            radius: 7.0,
            life: RELEASE_MAX_DURATION,
            maxLife: RELEASE_MAX_DURATION,
            tickTimer: 0,
            phase: 0,
            color: 0xa855f7,
          });
          f.mousetrapInHouse = true;
          this.spawnMousetrapPrankGimmick(f, 'pitfall', f.x + 2.8, f.z);
          this.spawnMousetrapPrankGimmick(f, 'spring', f.x - 2.6, f.z + 1.8);
          this.spawnMousetrapPrankGimmick(f, 'fake_heal', f.x, f.z - 2.8);
          f.mousetrapGimmickCd = 0;
        } else if (f.characterId === 'switch') {
          // からくり実験室 — CLOCKWORK LAB (7m, 12s, enables OR/AND/NOT logic circuits)
          this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'switch_lab'));
          this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: 'switch_lab',
            x: f.x,
            z: f.z,
            dirX: f.facingX,
            dirZ: f.facingZ,
            radius: 7.0,
            life: RELEASE_MAX_DURATION,
            maxLife: RELEASE_MAX_DURATION,
            tickTimer: 0,
            phase: 0,
            color: 0x22d3ee,
          });
          f.switchInLab = true;
          f.switchNotPulseTimer = 1.6;
        } else if (f.characterId === 'slime') {
          // スライムプール — SLIME POOL (7.2m, 12s, self +28% speed, enemy -28% slow, S1 pull 15.5m)
          this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'slime_pool'));
          this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: 'slime_pool',
            x: f.x,
            z: f.z,
            dirX: f.facingX,
            dirZ: f.facingZ,
            radius: 7.2,
            life: RELEASE_MAX_DURATION,
            maxLife: RELEASE_MAX_DURATION,
            tickTimer: 0,
            phase: 0,
            color: 0x34d399,
          });
          f.slimeInPool = true;
        } else if (f.characterId === 'card_maker') {
          // カード開発室 — CARD STUDIO (7m, 12s, 2x craft points & Dual-Effect Special Cards)
          this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'card_studio'));
          this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: 'card_studio',
            x: f.x,
            z: f.z,
            dirX: f.facingX,
            dirZ: f.facingZ,
            radius: 7.0,
            life: RELEASE_MAX_DURATION,
            maxLife: RELEASE_MAX_DURATION,
            tickTimer: 0,
            phase: 0,
            color: 0x6366f1,
          });
          f.cardInStudio = true;
        } else if (f.characterId === 'duelist') {
          // DUEL FIELD (7.5m, 12s, 2.2x mana regen & Fusion/Evolution Summon)
          this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'duel_field'));
          this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: 'duel_field',
            x: f.x,
            z: f.z,
            dirX: f.facingX,
            dirZ: f.facingZ,
            radius: 7.5,
            life: RELEASE_MAX_DURATION,
            maxLife: RELEASE_MAX_DURATION,
            tickTimer: 0,
            phase: 0,
            color: 0xeab308,
          });
          f.duelistInField = true;
        } else if (f.characterId === 'strider') {
          // OVERDRIVE ROAD (12s glowing speed lane following STRIDER: 1.3x speed, enhanced accel/turn/KB, extended OVERBOOST & FULL THROTTLE, shorter WALL KICK CD!)
          this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'strider_road'));
          this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: 'strider_road',
            x: f.x,
            z: f.z,
            dirX: f.facingX,
            dirZ: f.facingZ,
            radius: 5.5,
            width: 3.4,
            depth: 13.0,
            life: RELEASE_MAX_DURATION,
            maxLife: RELEASE_MAX_DURATION,
            tickTimer: 0,
            phase: 0,
            color: 0x06b6d4,
          });
          f.striderInOverdriveRoad = true;
        } else if (f.characterId === 'drinker') {
          // DRINK FACTORY (15s giant Dream Vending Machine: stock cap 5, refill 4s, unlocks all 15 Mix Drinks!)
          this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'drink_factory'));
          const vmPt = this.findSafePoint(f.x + f.facingX * 2.6, f.z + f.facingZ * 2.6, 1.3);
          this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: 'drink_factory',
            x: vmPt.x,
            z: vmPt.z,
            dirX: -f.facingX,
            dirZ: -f.facingZ,
            radius: 4.5,
            life: 15.0,
            maxLife: 15.0,
            tickTimer: 0,
            phase: 0,
            color: 0x38bdf8,
          });
          f.drinkerInFactory = true;
          f.drinkerMaxStock = 5;
          f.drinkerRefillTimer = Math.min(f.drinkerRefillTimer, 4.0);
          f.drinkerVendingDispenseTimer = 0.9;
          f.drinkerVendingDispenseColor = f.drinkerActiveColorHex;
        } else if (f.characterId === 'chalk') {
          // BLACKBOARD WORLD: turns ground into a giant blackboard! 0 chalk cost, higher shape cap, faster draw CD
          this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'chalk_blackboard_world'));
          this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: 'chalk_blackboard_world',
            x: f.x,
            z: f.z,
            dirX: 0,
            dirZ: 1,
            radius: 13.0,
            life: RELEASE_MAX_DURATION,
            maxLife: RELEASE_MAX_DURATION,
            tickTimer: 0,
            phase: 0,
            color: 0x1f4d3a,
          });
          f.chalkInBlackboardWorld = true;
          f.chalkAmount = 100;
        } else if (f.characterId === 'ren') {
          // CONNECTED WORLD: turns battlefield into red & lime-green network! Boosts regen, homing, SEND, range, 大混線
          this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'ren_connected_world'));
          this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: 'ren_connected_world',
            x: f.x,
            z: f.z,
            dirX: 0,
            dirZ: 1,
            radius: 13.5,
            life: RELEASE_MAX_DURATION,
            maxLife: RELEASE_MAX_DURATION,
            tickTimer: 0,
            phase: 0,
            color: 0xe11d48,
          });
          f.renInConnectedWorld = true;
        } else if (f.characterId === 'rei') {
          // DEBUG MODE — LIMIT BREAK: dual-app simultaneous activation!
          if (!f.reiSubApp || f.reiSubApp === f.reiActiveApp) {
            f.reiSubApp = pickDefaultReiSubApp(f.reiActiveApp);
          }
          f.reiMorphAnimTimer = 0.45;
        } else if (f.characterId === 'lightbearer') {
          // THE LAST SUN: transforms area into quiet starry night, 2x luminance regen, +20% attack, 1.5x aura radius, periodic shockwaves, immediately restores broken lantern!
          this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'lb_last_sun'));
          this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: 'lb_last_sun',
            x: f.x,
            z: f.z,
            dirX: 0,
            dirZ: 1,
            radius: 14.5,
            life: RELEASE_MAX_DURATION,
            maxLife: RELEASE_MAX_DURATION,
            tickTimer: 0,
            phase: 0,
            color: 0xffd84d,
          });
          f.lbInLastSun = true;
          f.lbReleasePulseTimer = 1.8;
          if (f.lbLanternBroken) {
            f.lbLanternBroken = false;
            f.lbLanternHp = f.lbLanternMaxHp;
            f.lbLanternRestoreTimer = 0;
            f.lbShardsCollected = 0;
            this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'lb_light_shard'));
            if (f.isPlayer) {
              this.emit('little_light_quest', { fighterId: f.id, quest: 'restoreLantern', amount: 1 });
            }
          }
          // Expand any active deployed light aura to 1.5x radius (7.5m)
          for (const z of this.zones) {
            if (z.ownerId === f.id && z.kind === 'lb_light_aura') {
              z.radius = 7.5;
            }
          }
          this.emitLightbearerMetaLine(f, LIGHTBEARER_META_LINES.release, true);
        }

        this.emit('release', {
          fighterId: f.id,
          weaponId: f.weaponId,
          active: true,
          x: f.x,
          z: f.z,
          color: f.characterId === 'unknown' ? 0x991b1b : wDef.colorHex,
        });
        if (f.isPlayer) {
          this.emitBanter(f, 'release', true);
        }
      }
    }

    // Check environmental buffs (Game World / Railway track / IROHA Atelier passive)
    let inGameWorld = false;
    for (const z of this.zones) {
      if ((z.kind === 'game_world' || z.kind === 'prog_game_world') && Math.hypot(f.x - z.x, f.z - z.z) <= z.radius) {
        inGameWorld = true;
        break;
      }
    }
    const onTrack = this.isPointOnTrack(f.x, f.z);

    // Character passive active indicator
    let inIrohaAtelier = false;
    if (f.characterId === 'iroha') {
      inIrohaAtelier = this.isNearOwnPaintCreation(f);
      f.passiveReady = inIrohaAtelier;
      if (inIrohaAtelier && f.hp < f.maxHp) {
        f.hp = Math.min(f.maxHp, f.hp + 2.5 * dt);
      }
    } else if (f.characterId === 'rei') {
      f.passiveReady = f.reiComboCount >= 5;
    } else if (f.characterId === 'rail') {
      if (onTrack) {
        f.passiveReady = true;
      } else if (f.passiveBuffTimer <= 0) {
        f.passiveReady = false;
      }
    } else if (f.characterId === 'unknown') {
      f.passiveReady = f.unknownState !== 'NORMAL';
    } else if (f.characterId === 'null') {
      const formKey: NullFatigueKey = f.nullForm;
      f.passiveReady = getNullFatigueMultiplier(f.nullFatigue[formKey]) >= 0.85;
    } else if (f.characterId === 'programmer') {
      f.passiveReady = f.progChaos >= 80 || f.progChaos <= 20;
    } else if (f.characterId === 'editor') {
      f.passiveReady = f.editorGlassesLostTimer > 0 || f.editorInStudio;
    } else if (f.characterId === 'cattia') {
      f.passiveReady = f.cattiaBondGauge >= 100 || f.cattiaBehindAlertTimer > 0 || f.cattiaPounceReadyTimer > 0 || f.cattiaAffectionTimer >= 4.0 || f.cattiaInSecondCat;
    } else {
      f.passiveReady = f.passiveBuffTimer > 0;
    }

    // NORMAL PROGRAMMER 3-round HELLO WORLD burst scheduler (part of 1 normal attack)
    if (f.characterId === 'programmer' && f.progBurstLeft > 0) {
      f.progBurstTimer -= dt;
      if (f.progBurstTimer <= 0) {
        const isThird = f.progBurstLeft === 1;
        f.progBurstLeft--;
        f.progBurstTimer = f.progBurstLeft > 0 ? 0.085 : 0;
        const qualityMode = f.progChaos <= 20;
        const fatMult = getCommonFatigueMultiplier(Math.max(0, f.normalFatigueStacks - 1));
        const shotSpd = (qualityMode ? 29.5 : 25.0) * RANGED_NORMAL_SPEED_MULT;
        const baseDmg = WEAPONS.laptop.combat.normalDamage;
        const shotDmg = Math.max(
          2,
          Math.round((isThird ? baseDmg + 3 : baseDmg) * (qualityMode ? 1.15 : 1.0) * RANGED_NORMAL_DMG_MULT * fatMult)
        );
        this.spawnProjectile(
          f,
          isThird ? 'code_pierce' : 'code_shot',
          f.progBurstDirX,
          f.progBurstDirZ,
          shotSpd,
          isThird ? 0.44 : 0.36,
          shotDmg,
          isThird ? 7.5 : 4.5,
          0.78 * RANGED_NORMAL_RANGE_MULT,
          isThird,
          true,
          isThird ? 0x38bdf8 : 0xa3e635,
          `${f.progBurstAttackId}_b${f.progBurstLeft}`,
          false,
          0,
          { deflectable: !isThird, applyOptimalRange: true }
        );
      }
    }

    // EDITOR sequential UPLOAD volley scheduler (fires likes & comments at safe intervals, never lag-spiking!)
    if (f.characterId === 'editor' && (f.editorUploadLikesLeft > 0 || f.editorUploadCommentsLeft > 0)) {
      f.editorUploadTimer -= dt;
      if (f.editorUploadTimer <= 0 && this.projectiles.length < 56) {
        f.editorUploadTimer = 0.085;
        // Alternate comments & likes for rich visual variety
        const fireComment =
          f.editorUploadCommentsLeft > 0 &&
          (f.editorUploadLikesLeft <= 0 || (f.editorUploadLikesLeft + f.editorUploadCommentsLeft) % 2 === 0);
        // Find nearest enemy within 16m for aim direction
        let aimX = f.facingX;
        let aimZ = f.facingZ;
        let bestD = 16.0;
        for (const cand of this.fighters) {
          if (!cand.alive || cand.id === f.id || cand.team === f.team) continue;
          const d = Math.hypot(cand.x - f.x, cand.z - f.z);
          if (d < bestD && d > 0.1) {
            bestD = d;
            aimX = (cand.x - f.x) / d;
            aimZ = (cand.z - f.z) / d;
          }
        }
        const spread = (Math.random() - 0.5) * 0.35;
        const a = Math.atan2(aimZ, aimX) + spread;
        const dx = Math.cos(a);
        const dz = Math.sin(a);
        if (fireComment) {
          f.editorUploadCommentsLeft--;
          this.spawnProjectile(
            f,
            'comment_pierce',
            dx,
            dz,
            26,
            0.46,
            13,
            6.5,
            0.9,
            true,
            true,
            0xf8fafc,
            `eup_c_${this.nextAttackId++}`,
            false,
            0,
            { noUltCharge: true }
          );
        } else {
          f.editorUploadLikesLeft--;
          this.spawnProjectile(
            f,
            'like_homing',
            dx,
            dz,
            21,
            0.36,
            8,
            4.0,
            1.15,
            false,
            true,
            0xef4444,
            `eup_l_${this.nextAttackId++}`,
            false,
            0,
            { noUltCharge: true, homing: true }
          );
        }
      }
    }

    // Special Resonance 「ゲーム実況 — LET'S PLAY」: passive resonance gauge charge + separate follow-up video volley
    if ((f.characterId === 'programmer' || f.characterId === 'editor') && this.hasResonancePartner(f)) {
      f.resonanceGauge = Math.min(100, f.resonanceGauge + dt * 4.5);
    }
    if (f.editorResLikesLeft > 0 || f.editorResCommentsLeft > 0) {
      f.editorResTimer -= dt;
      if (f.editorResTimer <= 0 && this.projectiles.length < 54) {
        f.editorResTimer = 0.09;
        const fireComment =
          f.editorResCommentsLeft > 0 &&
          (f.editorResLikesLeft <= 0 || (f.editorResLikesLeft + f.editorResCommentsLeft) % 2 === 0);
        let aimX = f.facingX;
        let aimZ = f.facingZ;
        let bestD = 18.0;
        for (const cand of this.fighters) {
          if (!cand.alive || cand.id === f.id || cand.team === f.team) continue;
          const d = Math.hypot(cand.x - f.x, cand.z - f.z);
          if (d < bestD && d > 0.1) {
            bestD = d;
            aimX = (cand.x - f.x) / d;
            aimZ = (cand.z - f.z) / d;
          }
        }
        const a = Math.atan2(aimZ, aimX) + (Math.random() - 0.5) * 0.32;
        const dx = Math.cos(a);
        const dz = Math.sin(a);
        if (fireComment) {
          f.editorResCommentsLeft--;
          this.spawnProjectile(
            f, 'comment_pierce', dx, dz, 26, 0.46, 12, 6.0, 0.9, true, true, 0xa3e635,
            `res_c_${this.nextAttackId++}`, false, 0, { noUltCharge: true }
          );
        } else {
          f.editorResLikesLeft--;
          this.spawnProjectile(
            f, 'like_homing', dx, dz, 22, 0.36, 8, 4.0, 1.15, false, true, 0xc084fc,
            `res_l_${this.nextAttackId++}`, false, 0, { noUltCharge: true, homing: true }
          );
        }
      }
    }

    // Imagination Release drain vs. Normal state natural imagination regeneration
    if (f.imaginationReleased) {
      f.releaseTimer -= dt;
      if (!(this.sandboxInfinite && f.isPlayer)) {
        // MY STUDIO restores +5/s while inside 5m radius (offsets drain while staying strictly capped at 12s!)
        const netDrain = f.characterId === 'editor' && f.editorInStudio ? RELEASE_DRAIN_PER_SEC - 5 : RELEASE_DRAIN_PER_SEC;
        f.imagination = Math.max(0, Math.min(f.maxImagination, f.imagination - netDrain * dt));
      }
      if (f.releaseTimer <= 0 || f.imagination <= 0) {
        this.deactivateRelease(f, true);
      }
    } else {
      const reiComboRegenMult = f.characterId === 'rei' && f.reiComboCount >= 10 ? 1.2 : 1.0;
      const imagRegen =
        (f.attackingFlag || f.isCharging ? 6.5 : 15.5) *
        (inGameWorld ? 1.5 : 1.0) *
        (inIrohaAtelier ? 1.55 : 1.0) *
        reiComboRegenMult;
      f.imagination = Math.min(f.maxImagination, f.imagination + imagRegen * dt);
    }

    // HP natural regen (paused during & right after attacking or taking damage)
    if (f.combatLockTimer <= 0 && f.hp < f.maxHp && f.escapeTimer < ESCAPE_WARNING) {
      f.hp = Math.min(f.maxHp, f.hp + 7.5 * dt);
    }

    // Passive slight ult buildup over time (blocked during UNKNOWN POSSESSED)
    this.addUltGauge(f, dt * 1.4);

    // Update facing & optional auto-aim target distance if not stunned
    f.autoAimTargetDist = inp.aimTargetDist ?? null;
    if (f.stunTimer <= 0) {
      const aimLen = Math.hypot(inp.aimX, inp.aimZ);
      if (aimLen > 0.05) {
        f.facingX = inp.aimX / aimLen;
        f.facingZ = inp.aimZ / aimLen;
      }
    }

    f.attackingFlag = f.attackAnimTimer > 0 || f.isCharging;

    // Handle active special movement states: Train Ride / UNKNOWN Possessed Rush / NULL Wing Flight / EDITOR 1024x / Dash
    if (f.editorHyperTimer > 0) {
      // EDITOR Skill 2: 「1024倍速 — HYPER PLAYBACK」 — 12m swept dash with continuous wall collision (max 5 hits/enemy, 0.6s end-lag)
      const prevTimer = f.editorHyperTimer;
      f.editorHyperTimer = Math.max(0, f.editorHyperTimer - dt);
      const stepDt = prevTimer - f.editorHyperTimer;
      const hyperSpeed = 40.0; // 40 m/s * 0.30s = 12.0m
      const subSteps = 4;
      const subDist = (hyperSpeed * stepDt) / subSteps;
      for (const k of Object.keys(f.editorHyperHitTimers)) {
        f.editorHyperHitTimers[k] = Math.max(0, f.editorHyperHitTimers[k] - stepDt);
      }
      let hitWall = false;
      for (let s = 0; s < subSteps; s++) {
        const nx = f.x + f.editorHyperDirX * subDist;
        const nz = f.z + f.editorHyperDirZ * subDist;
        if (Math.abs(nx) > ARENA_HALF_SIZE - f.radius || Math.abs(nz) > ARENA_HALF_SIZE - f.radius) {
          hitWall = true;
          break;
        }
        if (!this.isPointInEditorCut(nx, nz) && (this.pointHitsStaticObstacle(nx, nz, f.radius * 0.85) || this.pointHitsAnyEnemyWall(nx, nz, f.radius * 0.85, f.id))) {
          hitWall = true;
          break;
        }
        f.x = nx;
        f.z = nz;
        const nullMult = f.imaginationNullTimer > 0 ? 0.55 : 1.0;
        const hitDmg = Math.max(3, Math.round(9 * nullMult));
        for (const other of this.fighters) {
          if (!other.alive || other.id === f.id || other.team === f.team) continue;
          const count = f.editorHyperHits[other.id] ?? 0;
          if (count >= 5) continue;
          if ((f.editorHyperHitTimers[other.id] ?? 0) > 0) continue;
          if (Math.hypot(other.x - f.x, other.z - f.z) <= f.radius + other.radius + 1.35) {
            f.editorHyperHits[other.id] = count + 1;
            f.editorHyperHitTimers[other.id] = 0.05; // prevents multi-hit frame bugs on same target
            other.invulnTimer = 0; // allow rapid multi-hit slashes up to 5 cap
            this.applyDamage(other, f, hitDmg, f.editorHyperDirX * 5, f.editorHyperDirZ * 5, 0xa855f7, count === 4, {
              attackId: `hyper_${f.id}_${other.id}_${count}_${Math.floor(this.elapsed * 2)}`,
              hitStopTier: 'light',
              isMelee: true,
            });
          }
        }
      }
      f.vx = hitWall ? 0 : f.editorHyperDirX * hyperSpeed * 0.35;
      f.vz = hitWall ? 0 : f.editorHyperDirZ * hyperSpeed * 0.35;
      if (hitWall || f.editorHyperTimer <= 0) {
        f.editorHyperTimer = 0;
        f.attackRecoveryTimer = hasSoul(f,'edlag')?.35:.6;
        const distinctHit = Object.keys(f.editorHyperHits).length;
        if (distinctHit >= 2) {
          this.awardEditorEngagement(f, 0, 3);
        }
        this.emit('slash', {
          x: f.x,
          z: f.z,
          angle: Math.atan2(f.editorHyperDirZ, f.editorHyperDirX),
          radius: 3.6,
          arc: 2.2,
          color: 0xa855f7,
          weaponId: 'glasses',
          isHeavy: true,
        });
      }
      return;
    } else if (f.striderFullThrottleTimer > 0) {
      // STRIDER Ultimate: 「FULL THROTTLE」 — 2..8s (12s in Overdrive Road) smooth-turning rush carrying enemies forward!
      this.stepStriderFullThrottle(f, inp, dt);
      return;
    } else if (f.striderOverboostTimer > 0) {
      // STRIDER Skill 1: 「OVERBOOST」 — straight-line 3x rush (no turning, ends on wall collision, max 1 hit/enemy)
      this.stepStriderOverboost(f, dt);
      return;
    } else if (f.striderWallKickTimer > 0) {
      // STRIDER Skill 2: 「WALL KICK」 — 0.6s 2.0x moderate wall-kick mobility boost (no damage, wall-safe, no infinite stacking)
      this.stepStriderWallKick(f, inp, dt);
      return;
    } else if (f.striderDropKickTimer > 0) {
      // STRIDER Charge Attack: 「DROP KICK」 — flying double-foot kick lunge + short landing recovery
      this.stepStriderDropKick(f, dt);
      return;
    } else if (f.drinkerRocketTimer > 0) {
      // DRINKER Ultimate: 「SODA ROCKET」 — up to 6s riding giant soda bottle at 2.5x speed with smooth steering
      this.stepDrinkerSodaRocket(f, inp, dt);
      return;
    } else if (f.rideTimer > 0) {
      f.rideTimer -= dt;
      const rideSpeed = f.imaginationReleased ? 25.5 : 22.0;
      f.vx = f.rideDirX * rideSpeed;
      f.vz = f.rideDirZ * rideSpeed;
      const rideAtkId = `ride_${f.id}_${Math.floor(this.elapsed * 3)}`;
      for (const other of this.fighters) {
        if (!other.alive || other.id === f.id) continue;
        if (Math.hypot(other.x - f.x, other.z - f.z) < f.radius + other.radius + 0.7) {
          this.applyDamage(other, f, 20, f.rideDirX * 16, f.rideDirZ * 16, wDef.colorHex, true, {
            attackId: rideAtkId,
            hitStopTier: 'heavy',
          });
        }
      }
    } else if (f.unknownRushTimer > 0) {
      f.unknownRushTimer = Math.max(0, f.unknownRushTimer - dt);
      const rushSpeed = 25.5;
      f.vx = f.unknownRushDirX * rushSpeed;
      f.vz = f.unknownRushDirZ * rushSpeed;
      const rushAtkId = `urush_${f.id}_${Math.floor(this.elapsed * 4)}`;
      for (const other of this.fighters) {
        if (!other.alive || other.id === f.id) continue;
        if (Math.hypot(other.x - f.x, other.z - f.z) < f.radius + other.radius + 0.85) {
          this.applyDamage(other, f, 28, f.unknownRushDirX * 19, f.unknownRushDirZ * 19, 0xdc2626, true, {
            attackId: rushAtkId,
            hitStopTier: 'heavy',
          });
        }
      }
    } else if (f.nullWingTimer > 0) {
      f.nullWingTimer = Math.max(0, f.nullWingTimer - dt);
      f.vx = f.nullWingDirX * f.nullWingSpeed;
      f.vz = f.nullWingDirZ * f.nullWingSpeed;
    } else if (f.dashTimer > 0) {
      f.dashTimer -= dt;
      let dashSpd = DASH_SPEED * (isMeleeArchetype(f.characterId) ? MELEE_DASH_MULT : 1.0);
      if (f.characterId === 'unknown' && f.unknownPossessedTimer > 0) dashSpd *= 1.1;
      if (f.escapeTimer >= ESCAPE_WARNING) dashSpd *= .8;
      f.vx = f.dashDirX * dashSpd;
      f.vz = f.dashDirZ * dashSpd;
    } else if (f.chronosTimeStopTimer > 0) {
      // Frozen by CHRONOS TIME STOP: halts movement and attacks without freezing match timer or cooldowns
      f.vx = 0;
      f.vz = 0;
      f.isCharging = false;
      f.chargeTimer = 0;
    } else if (f.pullTimer > 0) {
      // Unified smooth forced-pull interpolation with sub-stepped wall/obstacle collision
      if (f.rideTimer > 0 || f.nullWingTimer > 0 || f.clickShieldTimer > 0) {
        f.pullTimer = 0;
        f.pullLastT = 0;
      } else {
        f.pullTimer = Math.max(0, f.pullTimer - dt);
        const dur = Math.max(0.05, f.pullDuration);
        const u = Math.min(1, 1 - f.pullTimer / dur);
        // Smooth ease-out cubic: starts briskly and settles cleanly without snapping
        const eased = 1 - Math.pow(1 - u, 3);
        const dEased = Math.max(0, eased - f.pullLastT);
        f.pullLastT = eased;

        const stepDx = (f.pullGoalX - f.pullStartX) * dEased;
        const stepDz = (f.pullGoalZ - f.pullStartZ) * dEased;
        const { blocked } = this.stepFighterSafely(f, stepDx, stepDz);

        // Zero residual velocity so post-branch integration does not fight the smooth pull
        f.vx = 0;
        f.vz = 0;
        f.kbVx = 0;
        f.kbVz = 0;
        f.isCharging = false;
        f.chargeTimer = 0;
        if (blocked || f.pullTimer <= 0) {
          f.pullTimer = 0;
          f.pullLastT = 0;
        }
      }
    } else if (f.stunTimer > 0) {
      // Stunned: damp velocity while still allowing smooth environmental suction (e.g. SLIME Predation)
      let suctionX = 0;
      let suctionZ = 0;
      if (f.invulnTimer <= 0 && f.clickShieldTimer <= 0) {
        for (const lz of this.zones) {
          if (lz.kind !== 'slime_predation' || lz.ownerId === f.id) continue;
          const zOwner = this.fighters.find((ft) => ft.id === lz.ownerId);
          if (zOwner && zOwner.team === f.team) continue;
          const dx = lz.x - f.x;
          const dz = lz.z - f.z;
          const d = Math.hypot(dx, dz);
          if (d <= lz.radius + f.radius && d > 0.45) {
            const pullSpd = f.constTitanTimer > 0 ? 1.6 : 5.4;
            const centerEase = Math.min(1, (d - 0.45) / 0.75);
            suctionX += (dx / d) * pullSpd * centerEase;
            suctionZ += (dz / d) * pullSpd * centerEase;
          }
        }
      }
      if (suctionX !== 0 || suctionZ !== 0) {
        const accel = 12.0;
        f.vx += (suctionX - f.vx) * Math.min(1, accel * dt);
        f.vz += (suctionZ - f.vz) * Math.min(1, accel * dt);
      } else {
        f.vx *= Math.pow(0.05, dt);
        f.vz *= Math.pow(0.05, dt);
      }
      f.isCharging = false;
      f.chargeTimer = 0;
    } else {
      // Normal movement (CLICK's right-click menu does NOT block movement!)
      let mx = inp.moveX;
      let mz = inp.moveZ;
      const mLen = Math.hypot(mx, mz);
      if (mLen > 1) {
        mx /= mLen;
        mz /= mLen;
      }

      const isMeleeChar = isMeleeArchetype(f.characterId);
      const baseSpeed = BASE_MOVE_SPEED * wDef.combat.moveSpeedMult * (isMeleeChar ? MELEE_SPEED_MULT : 1.0);

      // Compute positive speed buffs with global cap (MAX_MOVE_SPEED_BUFF_MULT = 1.45)
      let buffMult = 1.0;
      if (f.characterId === 'volt') { if (f.voltOverdrive > 0) buffMult *= 1.25; if (f.voltHold >= 0.28 && !f.imaginationReleased) buffMult *= 0.55; }
      if (f.characterId === 'unknown' && f.unknownPossessedTimer > 0) buffMult *= 1.15;
      if (f.progOptimizeTimer > 0) buffMult *= 1.2;
      else if (f.progAllyOptimizeTimer > 0) buffMult *= 1.1;
      if (f.characterId === 'cattia' && f.cattiaInSecondCat) buffMult *= 1.2;
      if (f.characterId === 'bowler' && f.bowlerInMyLane) buffMult *= 1.15;
      if (f.characterId === 'chronos' && f.chronosInTimeDominion) buffMult *= 1.2;
      if (f.characterId === 'animation') {
        const tier = getAnimFrameTier(f.animFrameGauge);
        if (tier === 60) buffMult *= 1.12;
        else if (tier === 12) buffMult *= 0.97;
        if (f.animOverdriveTimer > 0) buffMult *= 1.15;
      }
      if (f.characterId === 'musician' && f.musicBpm === 180) buffMult *= 1.15;
      if(f.characterId==='musician'&&f.musicGenre===1)buffMult*=1.1;
      if(f.characterId==='chronos'&&f.chronosFast>0)buffMult*=1.3;
      // BLOCK TITAN broken legs: -40% movement speed until repaired
      if (f.characterId === 'construction' && f.constTitanTimer > 0 && f.constTitanParts.legs.broken) {
        buffMult *= 0.6;
      }
      // Ally inside MUSICIAN LIVE STAGE gains +10% move speed; AQUARIUM Water Stream gives +30% to self/allies & gentle push to enemies; SLIME Predation smoothly pulls enemies inward
      let streamPushX = 0; let streamAlly=false,streamEnemy=false;
      let streamPushZ = 0;
      for (const lz of this.zones) {
        if (lz.kind === 'music_stage') {
          const zOwner = this.fighters.find((ft) => ft.id === lz.ownerId);
          if ((!zOwner || zOwner.team === f.team) && Math.hypot(f.x - lz.x, f.z - lz.z) <= lz.radius) {
            buffMult *= 1.1;
          }
        } else if (lz.kind === 'aquarium_stream') {
          const hw = (lz.width ?? 3.0) * 0.5 + f.radius * 0.5;
          const hd = (lz.depth ?? 12.0) * 0.5 + f.radius * 0.5;
          const relX = f.x - lz.x;
          const relZ = f.z - lz.z;
          const along = relX * lz.dirX + relZ * lz.dirZ;
          const across = -lz.dirZ * relX + lz.dirX * relZ;
          if (Math.abs(along) <= hd && Math.abs(across) <= hw) {
            const zOwner = this.fighters.find((ft) => ft.id === lz.ownerId);
            if (!zOwner || zOwner.id === f.id || zOwner.team === f.team) {
              if(!streamAlly){buffMult*=zOwner?.id===f.id&&hasSoul(f,'current')?1.5:1.4;streamAlly=true;}
            } else if(!streamEnemy){
              streamEnemy=true;buffMult*=.8;
              // Gentle push along stream direction (walkable against, never pushes through walls due to resolveFighterCollisions)
              streamPushX += lz.dirX * 5;
              streamPushZ += lz.dirZ * 5;
            }
          }
        } else if (lz.kind === 'slime_predation' && lz.ownerId !== f.id) {
          if (f.invulnTimer <= 0 && f.clickShieldTimer <= 0) {
            const zOwner = this.fighters.find((ft) => ft.id === lz.ownerId);
            if (!zOwner || zOwner.team !== f.team) {
              const dx = lz.x - f.x;
              const dz = lz.z - f.z;
              const d = Math.hypot(dx, dz);
              if (d <= lz.radius + f.radius && d > 0.45) {
                const pullSpd = f.constTitanTimer > 0 ? 1.6 : 5.4;
                const centerEase = Math.min(1, (d - 0.45) / 0.75);
                streamPushX += (dx / d) * pullSpd * centerEase;
                streamPushZ += (dz / d) * pullSpd * centerEase;
              }
            }
          }
        }
      }
      if (f.resonanceKind === 'opening_op' && f.resonanceBuffTimer > 0) buffMult *= 1.15;
      if (f.speedBuffTimer > 0 || inGameWorld) buffMult *= 1.25;
      if (onTrack) buffMult *= f.imaginationReleased && f.weaponId === 'railway' ? 1.42 : 1.28;
      else if (f.imaginationReleased && f.weaponId === 'railway') buffMult *= 1.15;
      if (f.characterId === 'rail' && !onTrack && f.passiveBuffTimer > 0) {
        buffMult *= 1.15;
      }
      if (f.slimeInPool) buffMult *= 1.28;
      if (f.characterId === 'strider') {
        // SPEED METER passive: up to +20% move speed; OVERDRIVE ROAD: 1.22x move speed (capped cleanly)
        buffMult *= 1.0 + (f.striderSpeedMeter / 100) * 0.20;
        if (f.striderInOverdriveRoad) buffMult *= 1.22;
      }
      if (f.characterId === 'drinker' && f.drinkerBuffTimer > 0) {
        if (f.drinkerBuffSpeedMult > 1.0) buffMult *= f.drinkerBuffSpeedMult;
        if (f.drinkerBuffJumpBoost > 0 && f.y > 0.05) buffMult *= 1.0 + 0.14 * f.drinkerBuffJumpBoost;
      }
      if (f.characterId === 'rei') {
        if (f.reiComboCount >= 5) buffMult *= 1.1;
        if (f.reiSpeedItemTimer > 0) buffMult *= 1.25;
        if (f.reiGameWorldTimer > 0 && f.reiGameWorldApp === 'platformer') buffMult *= 1.2;
        if (f.imaginationReleased && (f.reiActiveApp === 'platformer' || f.reiSubApp === 'platformer') && f.y > 0.05) {
          buffMult *= 1.12;
        }
      }
      for (const spz of this.zones) {
        if (spz.kind === 'rei_speed_pad' && Math.hypot(f.x - spz.x, f.z - spz.z) <= spz.radius) {
          const zOwner = this.fighters.find((ft) => ft.id === spz.ownerId);
          if (!zOwner || zOwner.team === f.team) {
            buffMult *= 1.2;
            break;
          }
        }
      }
      buffMult = Math.min(f.characterId === 'strider' && f.striderInOverdriveRoad ? 1.50 : MAX_MOVE_SPEED_BUFF_MULT, buffMult);

      // Compute slows WITHOUT unlimited stacking: take the strongest active slow, floored at MIN_SLOW_SPEED_MULT (0.50)
      let slowMult = 1.0;
      if (f.isCharging) slowMult = Math.min(slowMult, 0.62);
      if (f.characterId === 'strider' && f.striderUltCharging) slowMult = Math.min(slowMult, 0.50);
      if (f.characterId === 'drinker' && f.drinkerDrinkMotionTimer > 0) slowMult = Math.min(slowMult, 0.55);
      if (f.rangedAttackSlowTimer > 0) slowMult = Math.min(slowMult, RANGED_ATTACK_SLOW_MULT);
      if (f.attackRecoveryTimer > 0) slowMult = Math.min(slowMult, isMeleeChar ? 0.88 : 0.72);
      if (f.universalParryRecoveryTimer > 0) slowMult = Math.min(slowMult, 0.45);
      if (f.universalParryTimer > 0) slowMult = Math.min(slowMult, 0.5);
      if (f.parryTimer > 0 || f.nullShieldTimer > 0) slowMult = Math.min(slowMult, 0.68);
      if (f.slowTimer > 0) slowMult = Math.min(slowMult, f.slowFactor);
      if (f.inDreamLeakZone) slowMult = Math.min(slowMult, 0.75);
      if (f.chronosSlowedByDominion) slowMult = Math.min(slowMult, 0.75);
      if (f.slimePoolSlowed) slowMult = Math.min(slowMult, 0.72);
      if (f.slimeStickyStacks > 0) {
        const stickyFactor = f.slimeStickyStacks >= 3 ? 0.68 : f.slimeStickyStacks === 2 ? 0.80 : 0.90;
        slowMult = Math.min(slowMult, stickyFactor);
      }
      // Enemy inside an opposing CATTIA's SECOND CAT zone suffers -25% movement speed (non-stacking)
      for (const sz of this.zones) {
        if (sz.kind === 'cattia_second_cat' && sz.ownerId !== f.id) {
          const zOwner = this.fighters.find((o) => o.id === sz.ownerId);
          if ((!zOwner || zOwner.team !== f.team) && Math.hypot(f.x - sz.x, f.z - sz.z) <= sz.radius) {
            slowMult = Math.min(slowMult, 0.75);
            break;
          }
        }
      }
      slowMult = Math.max(MIN_SLOW_SPEED_MULT, slowMult);

      const speed = baseSpeed * buffMult * slowMult * (f.escapeTimer >= ESCAPE_WARNING ? .8 : 1);

      const rootedByCrosstalk = f.renCrosstalkRootTimer > 0;
      const targetVx = rootedByCrosstalk ? 0 : mx * speed + streamPushX;
      const targetVz = rootedByCrosstalk ? 0 : mz * speed + streamPushZ;
      const accel = 16.0;
      f.vx += (targetVx - f.vx) * Math.min(1, accel * dt);
      f.vz += (targetVz - f.vz) * Math.min(1, accel * dt);

      const lockedByParryRecovery = f.universalParryRecoveryTimer > 0;
      const unknownPossessed = f.characterId === 'unknown' && f.unknownPossessedTimer > 0;

      // Universal Parry Shield (Right-click / dedicated button)
      if (
        !lockedByParryRecovery &&
        inp.parryPressed &&
        f.universalParryCooldown <= 0 &&
        f.universalParryTimer <= 0
      ) {
        f.universalParryTimer = UNIVERSAL_PARRY_WINDOW;
        f.universalParryCooldown = UNIVERSAL_PARRY_COOLDOWN;
        f.universalParryTriggered = false;
        f.isCharging = false;
        f.chargeTimer = 0;
      }
      // Dash / Dodge (never resets nextAttackAllowedTime!; blocked by DASH.exe seal or REN CROSSTALK root)
      else if (!lockedByParryRecovery && !rootedByCrosstalk && f.sealDashTimer <= 0 && inp.dashPressed && f.characterId==='bug' && f.imaginationReleased && f.bugAnchorTimer>0) {
        if(this.bugSafe(f,f.bugAnchorX,f.bugAnchorZ)){f.x=f.bugAnchorX;f.z=f.bugAnchorZ;f.vx=0;f.vz=0;f.dashTimer=0;}
        f.bugAnchorTimer=0;this.zones=this.zones.filter(z=>!(z.ownerId===f.id&&z.kind==='bug_anchor'));
      } else if (!lockedByParryRecovery && !rootedByCrosstalk && f.sealDashTimer <= 0 && inp.dashPressed && f.dashCooldown <= 0) {
        if(f.characterId==='bug'&&f.imaginationReleased){f.bugAnchorX=f.x;f.bugAnchorZ=f.z;f.bugAnchorTimer=3;this.bugZone(f,'bug_anchor',f.x,f.z,.65,3,0);}
        const dx = mLen > 0.1 ? mx / mLen : f.facingX;
        const dz = mLen > 0.1 ? mz / mLen : f.facingZ;
        f.dashDirX = dx;
        f.dashDirZ = dz;
        f.dashTimer = DASH_DURATION;
        f.dashCooldown = DASH_COOLDOWN * (f.escapeTimer >= ESCAPE_WARNING ? 1.5 : 1);
        f.invulnTimer = Math.max(f.invulnTimer, 0.24);
        f.isCharging = false;
        f.chargeTimer = 0;
        if (f.characterId === 'drinker' && f.drinkerBuffTimer > 0 && f.drinkerBuffJumpBoost > 0) {
          // MELON SODA drink buff: springy vertical leap & enhanced air mobility!
          f.vy = Math.max(f.vy, 7.6 * f.drinkerBuffJumpBoost);
        }
        if (f.characterId === 'rail') {
          f.passiveBuffTimer = 2.2;
          f.passiveReady = true;
        } else if (f.characterId === 'cattia') {
          this.addCattiaBond(f, 15);
          if (f.cattiaPounceCd <= 0) {
            // Passive 飛びつく (Pounce): first normal attack after dash gets lunge assist!
            f.cattiaPounceReadyTimer = 1.25;
            f.cattiaSoulWord = 'とびつく！';
            f.cattiaSoulWordTimer = 1.0;
          }
        }
        const dashCol = unknownPossessed ? 0x991b1b : wDef.colorHex;
        this.emit('dash', { fighterId: f.id, x: f.x, z: f.z, dirX: dx, dirZ: dz, color: dashCol });
      }
      // Ultimate (R) — STRIDER handles Ult via hold-to-charge state machine above
      else if (f.characterId !== 'strider' && inp.ultPressed && this.canUseUlt(f)) {
        this.executeUltimate(f);
      }
      // Skill 1 (Q) — DRINKER, REI & CHALK handle S1 hold/tap via their own state machines above
      else if (f.characterId !== 'volt' && f.characterId !== 'drinker' && f.characterId !== 'rei' && f.characterId !== 'chalk' && !f.striderUltCharging && inp.skill1Pressed && this.canUseSkill1(f)) {
        this.executeSkill1(f);
      }
      // Skill 2 (E) — REN, REI & CHALK handle S2 tap/hold via their own state machines above
      else if (f.characterId !== 'ren' && f.characterId !== 'rei' && f.characterId !== 'chalk' && !f.striderUltCharging && inp.skill2Pressed && this.canUseSkill2(f)) {
        this.executeSkill2(f, rawInp.lbGuidingLightPath);
      }
      // Normal / Charge attack (Left Click / Hold; blocked by ATTACK.exe seal or DRINKER drinking motion)
      else if (
        !f.striderUltCharging &&
        f.drinkerDrinkMotionTimer <= 0 &&
        !(f.characterId === 'volt' && f.voltHold > 0) &&
        !lockedByParryRecovery &&
        f.universalParryTimer <= 0 &&
        f.sealAttackTimer <= 0
      ) {
        this.handleNormalAndChargeAttack(f, inp.attackHeld, dt);
      }
    }

    // Integrate vertical jump physics (from GAME WORLD jump pads or NULL wing flight or Gravity Bug)
    const wasAirborne = f.y > 0.08;
    if (f.y > 0 || f.vy !== 0) {
      f.y += f.vy * dt;
      f.vy -= GRAVITY * dt;
      if (f.y <= 0) {
        f.y = 0;
        f.vy = 0;
        if (wasAirborne && f.characterId === 'rei') {
          this.onReiLanded(f);
        }
      }
    }

    // Integrate smooth velocity-based knockback (sub-stepped wall-safe glide with exponential deceleration)
    const kbSpeed = Math.hypot(f.kbVx, f.kbVz);
    let moveControlScale = 1.0;
    if (kbSpeed > 0.05) {
      if (f.chronosTimeStopTimer > 0) {
        // Paused while frozen in time
      } else if (f.rideTimer > 0 || f.nullWingTimer > 0 || f.clickShieldTimer > 0 || f.pullTimer > 0) {
        f.kbVx = 0;
        f.kbVz = 0;
      } else {
        const kbStep = this.stepFighterSafely(f, f.kbVx * dt, f.kbVz * dt);
        if (kbStep.hitX) f.kbVx *= 0.2;
        if (kbStep.hitZ) f.kbVz *= 0.2;
        if (kbStep.blocked) {
          f.kbVx *= 0.25;
          f.kbVz *= 0.25;
        }
        // Smooth exponential deceleration (glides cleanly over ~0.25-0.40s)
        const kbDrag = Math.exp(-9.0 * dt);
        f.kbVx *= kbDrag;
        f.kbVz *= kbDrag;
        if (Math.hypot(f.kbVx, f.kbVz) < 0.12) {
          f.kbVx = 0;
          f.kbVz = 0;
        }
        // Smoothly blend normal walk input back in as knockback decelerates
        moveControlScale = kbSpeed > 4.0 ? 0.35 : 0.35 + 0.65 * (1 - kbSpeed / 4.0);
      }
    }

    // Integrate horizontal movement & collide with arena/obstacles/walls
    f.x += f.vx * moveControlScale * dt;
    f.z += f.vz * moveControlScale * dt;
    if(!rawInp.skill1Held)f.fourHold1=0;if(!rawInp.skill2Held)f.fourHold2=0;if(!rawInp.ultHeld)f.fourHoldUlt=0;
    if(f.characterId==='mousetrap'){if(!rawInp.skill2Held)f.mtSkillHold=0;if(!rawInp.ultHeld)f.mtUltHold=0;}
    this.resolveFighterCollisions(f, f.nullWingTimer > 0);
  }

  private handleNormalAndChargeAttack(f: FighterState, attackHeld: boolean, dt: number): void {
    const wDef = WEAPONS[f.weaponId];
    const isUnknownPossessed = f.characterId === 'unknown' && f.unknownPossessedTimer > 0;
    const isConstTitan = f.characterId === 'construction' && f.constTitanTimer > 0;
    const normalCost = isUnknownPossessed ? 3 : getProgImagCost(f, wDef.combat.normalImagination);
    const chargeCost = isUnknownPossessed ? 12 : getProgImagCost(f, wDef.combat.chargeImagination);
    const startCost = isConstTitan ? chargeCost : normalCost;
    const canAttackNow = this.elapsed >= f.nextAttackAllowedTime;

    // REI RHYTHM BURST follow-up timing taps (up to 3 beats)
    if (f.characterId === 'rei' && f.reiRhythmBurstLeft > 0) {
      if (attackHeld && !f.wasAttackHeld) {
        this.triggerReiRhythmBurstBeat(f);
      }
      f.wasAttackHeld = attackHeld;
      return;
    }

    const effectiveChargeTime =
      f.characterId === 'rei' ? REI_GAME_APP_DEFS[f.reiActiveApp].chargeTime : wDef.combat.chargeTime;

    if (attackHeld) {
      if (!f.wasAttackHeld && canAttackNow && f.imagination >= startCost) {
        f.isCharging = true;
        f.chargeTimer = 0;
      } else if (f.isCharging) {
        f.chargeTimer += dt*(f.characterId==='chronos'&&f.chronosFast>0?1.4:1);
      }
    } else if (f.wasAttackHeld && f.isCharging) {
      const drinkerPartialCharge =
        (f.characterId === 'drinker' && f.chargeTimer >= 0.30) ||
        ((f.characterId === 'chalk' || f.characterId === 'ren') && f.chargeTimer >= 0.35) ||
        (f.characterId === 'lightbearer' && !f.lbLanternBroken && !f.lbLanternDeployed && f.chargeTimer >= 0.35) ||
        (f.characterId === 'rei' && f.chargeTimer >= 0.42);
      const hasReiChargeBattery = (f.characterId !== 'rei' || f.reiBattery >= REI_BATTERY_COST_CHARGE) && (f.characterId !== 'volt' || f.voltEnergy >= 20);
      const canLbCharge = f.characterId !== 'lightbearer' || (!f.lbLanternBroken && !f.lbLanternDeployed);
      if (canAttackNow && canLbCharge && (f.chargeTimer >= effectiveChargeTime || drinkerPartialCharge) && f.imagination >= chargeCost && hasReiChargeBattery) {
        this.executeChargeAttack(f);
      } else if (!isConstTitan && canAttackNow && f.imagination >= normalCost && !(f.characterId === 'rei' && (f.chargeTimer >= effectiveChargeTime || drinkerPartialCharge) && !hasReiChargeBattery)) {
        this.executeNormalAttack(f);
      }
      f.isCharging = false;
      f.chargeTimer = 0;
    }

    if (attackHeld && !f.isCharging && canAttackNow && f.imagination >= startCost) {
      f.isCharging = true;
      f.chargeTimer = 0;
    }

    f.wasAttackHeld = attackHeld;
  }

  private executeNormalAttack(f: FighterState): void {
    // Hard server/simulation-side attack interval gate (cannot be bypassed by input spam, dash, skills, or FPS)
    if (this.elapsed < f.nextAttackAllowedTime) return;

    const w = WEAPONS[f.weaponId];
    const rel = f.imaginationReleased;
    const isUnknownPossessed = f.characterId === 'unknown' && f.unknownPossessedTimer > 0;
    const isPurePhysical = f.characterId === 'unknown' && !isUnknownPossessed;
    const usesCommonFatigue = !isPurePhysical && f.characterId !== 'null';
    const lbSweep = this.lightbearerCanSweep(f);
    const isRanged = isRangedNormalAttack(f) && !lbSweep;

    // Common Imagination Fatigue (100% -> 100% -> 90% -> 80% -> 70%, never applied to UNKNOWN pure physical or NULL)
    let fatigueMult = 1.0;
    if (usesCommonFatigue) {
      fatigueMult = getCommonFatigueMultiplier(f.normalFatigueStacks);
      f.normalFatigueStacks = Math.min(4, Math.floor(f.normalFatigueStacks) + 1);
      f.normalFatigueIdleTimer = 0;
    }

    const rangedDmgMult = isRanged ? RANGED_NORMAL_DMG_MULT : 1.0;
    const rangedSpdMult = isRanged ? RANGED_NORMAL_SPEED_MULT : 1.0;
    const rangedRangeMult = isRanged ? RANGED_NORMAL_RANGE_MULT : 1.0;
    const totalDmgMult = fatigueMult * rangedDmgMult;

    // Determine combo finisher post-combo interval bonus for 3-hit melee combos
    let postComboBonus = 0;
    if (f.weaponId === 'enigma' && f.unknownComboStep % 3 === 2) postComboBonus = 0.1;
    else if (f.weaponId === 'glasses' && f.editorComboStep % 3 === 2) postComboBonus = 0.08;
    else if (f.weaponId === 'catheadband' && f.cattiaComboStep % 3 === 2) postComboBonus = 0.1;

    // Immediately set nextAttackAllowedTime on trigger (never wait for animation end!)
    const interval = soulAttackRate(f) * (
      f.characterId === 'rei'
        ? REI_GAME_APP_DEFS[f.reiActiveApp].attackInterval
        : computeNormalAttackInterval(f, postComboBonus + (lbSweep ? 0.1 : 0)));
    f.nextAttackAllowedTime = this.elapsed + interval;
    f.attackCooldown = interval;

    const normalImagCost = isUnknownPossessed ? 3 : getProgImagCost(f, w.combat.normalImagination);
    f.imagination = Math.max(0, f.imagination - normalImagCost);

    const optMult = f.progOptimizeTimer > 0 ? 1.25 : f.progAllyOptimizeTimer > 0 ? 1.125 : 1.0;
    const animSpd =
      f.characterId === 'editor'
        ? Math.min(MAX_EDITOR_ATTACK_SPEED_MULT, getEditorPitchMultiplier(f.editorPitchStep) * (f.editorInStudio ? 1.15 : 1.0) * optMult)
        : Math.min(MAX_STANDARD_ATTACK_SPEED_MULT, optMult);

    f.attackAnimTimer = Math.max(0.11, 0.22 / animSpd);
    f.attackRecoveryTimer = Math.max(0.06, (rel ? 0.18 : 0.13) / animSpd);
    if (isRanged) {
      // Ranged normal attacks apply -30% move speed during firing AND for 0.3s afterward
      f.rangedAttackSlowTimer = Math.max(f.rangedAttackSlowTimer, f.attackAnimTimer + RANGED_POST_ATTACK_SLOW_SEC);
    }
    f.combatLockTimer = Math.max(f.combatLockTimer, 2.2);

    const attackId = `atk_${this.nextAttackId++}`;
    const baseAngle = Math.atan2(f.facingZ, f.facingX);

    // Record last normal attack for CLICK COPY (never copies Ults, Releases, Passives, or copied attacks)
    const projKindMap: Partial<Record<WeaponId, ProjectileEntity['kind']>> = {
      phone: 'digital',
      paintbrush: 'ink',
      railway: 'train_mini',
      eraser: 'null_shot',
      handmirror: 'prism_beam',
      mouse: 'click_dart',
      laptop: 'code_shot',
      headphones: 'music_note',
      bowling: 'bowling_ball',
      fishbowl: 'aqua_shot',
    };
    const recKind = isRanged ? (projKindMap[f.weaponId] ?? 'digital') : 'melee_arc';
    f.lastNormalAttack = {
      weaponId: f.weaponId,
      charId: f.characterId,
      damage: lbSweep ? 18 : w.combat.normalDamage,
      speed: isRanged ? 24 : 0,
      range: lbSweep ? 3 : isRanged ? 15.0 : 4.0,
      kind: recKind,
      color: w.colorHex,
    };

    switch (f.weaponId) {
      case 'phone': {
        this.executeReiNormalAttack(f, attackId, baseAngle, fatigueMult);
        break;
      }
      case 'umbrella': {
        const dmg = Math.max(4, Math.round(w.combat.normalDamage * fatigueMult));
        this.applySafeForwardLunge(f, 0.42);
        this.performMeleeArc(f, 3.55, 1.45, dmg, 9.5, w.colorHex, false, attackId, 'normal', 0, false, true);
        if (rel) {
          // Released UMBRELLA: adds a piercing water-pressure slash wave!
          this.spawnProjectile(
            f, 'water_wave', f.facingX, f.facingZ, 22, 0.95, Math.max(4, Math.round(13 * fatigueMult)), 8.5, 0.52,
            true, true, 0x38bdf8, `${attackId}_w`, false, 0, { deflectable: false }
          );
        }
        break;
      }
      case 'stopsign': {
        this.applySafeForwardLunge(f, 0.38);
        if (rel) {
          // Released STOP SIGN: wider & longer strike + brief traffic-control zone ahead!
          const dmg = Math.max(6, Math.round((w.combat.normalDamage + 4) * fatigueMult));
          this.performMeleeArc(f, 5.1, 2.35, dmg, 15.5, 0xfb7185, true, attackId, 'heavy', 1.3, false, true);
          const zx = this.clampArena(f.x + f.facingX * 3.6);
          const zz = this.clampArena(f.z + f.facingZ * 3.6);
          this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: 'stop_field',
            x: zx,
            z: zz,
            dirX: f.facingX,
            dirZ: f.facingZ,
            radius: 3.1,
            life: 1.35,
            maxLife: 1.35,
            tickTimer: 0,
            phase: 0,
            color: 0xf43f5e,
          });
        } else {
          // Normal STOP SIGN: heavy strike + brief slow
          const dmg = Math.max(6, Math.round(w.combat.normalDamage * fatigueMult));
          this.performMeleeArc(f, 4.2, 1.95, dmg, 14.5, w.colorHex, false, attackId, 'normal', 0.9, false, true);
        }
        break;
      }
      case 'paintbrush': {
        const dmg = Math.max(2, Math.round(w.combat.normalDamage * totalDmgMult));
        this.spawnProjectile(
          f, 'ink', f.facingX, f.facingZ, 21 * rangedSpdMult, 0.44, dmg, 6.0, 0.9 * rangedRangeMult,
          false, true, w.colorHex, attackId, false, 0,
          { deflectable: true, applyOptimalRange: true }
        );
        if (rel) {
          // Released PAINTBRUSH: leaves a temporary rainbow paint zone on the ground ahead
          const px = this.clampArena(f.x + f.facingX * 5.2);
          const pz = this.clampArena(f.z + f.facingZ * 5.2);
          const palette = [0xc084fc, 0x38bdf8, 0xf472b6, 0xfbbf24, 0x34d399];
          this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: 'paint_puddle',
            x: px,
            z: pz,
            dirX: f.facingX,
            dirZ: f.facingZ,
            radius: 2.6,
            life: 3.2,
            maxLife: 3.2,
            tickTimer: 0.25,
            phase: 0,
            color: palette[this.nextEntityId % palette.length],
          });
        }
        break;
      }
      case 'railway': {
        const onTrack = this.isPointOnTrack(f.x, f.z);
        const railBoosted = f.characterId === 'rail' && (onTrack || f.passiveReady);
        const speed = (onTrack ? (hasSoul(f,'railshot')?34:28) : 20) * (railBoosted && !onTrack ? 1.2 : 1.0) * rangedSpdMult;
        const dmg = Math.max(
          3,
          Math.round((onTrack ? w.combat.normalDamage + 6 : w.combat.normalDamage) * (railBoosted && !onTrack ? 1.25 : 1.0) * totalDmgMult)
        );
        const shotColor = railBoosted ? 0xfef08a : w.colorHex;
        if (railBoosted && !onTrack) {
          f.passiveReady = false;
          f.passiveBuffTimer = 0;
        }
        if (rel) {
          // Released RAILWAY: summons a 3-car linked train consist!
          for (let car = 0; car < 3; car++) {
            this.spawnProjectile(
              f, 'train_mini', f.facingX, f.facingZ, speed + 3.5, 0.58,
              Math.max(2, Math.round(dmg * 0.72)), 9.5, 1.2 * rangedRangeMult, false, true,
              car === 0 ? 0xfde047 : shotColor,
              `${attackId}_c${car}`, false, car * 1.45,
              { deflectable: true, applyOptimalRange: true }
            );
          }
        } else {
          this.spawnProjectile(
            f, 'train_mini', f.facingX, f.facingZ, speed, 0.55, dmg, 9.0, 1.15 * rangedRangeMult,
            false, true, shotColor, attackId, false, 0,
            { deflectable: true, applyOptimalRange: true }
          );
        }
        break;
      }
      case 'enigma': {
        // UNKNOWN: NORMAL/SEPARATED -> pure physical 3-hit combo 「抵抗」 (0 imag, immune to common fatigue & nullification)
        // POSSESSED -> Giant fantasy fist 3-hit combo (obeys normal_melee interval & common fatigue)
        const possessed = isUnknownPossessed;
        const step = f.unknownComboStep % 3;
        f.unknownComboStep = (step + 1) % 3;
        f.unknownComboResetTimer = 1.25;
        if (possessed) {
          const nullMult = f.imaginationNullTimer > 0 ? 0.55 : 1.0;
          const dmg = Math.max(6, Math.round((step === 2 ? 34 : step === 1 ? 23 : 20) * nullMult * fatigueMult));
          const range = step === 2 ? 5.0 : step === 1 ? 4.5 : 4.3;
          const arc = step === 2 ? 2.1 : 1.65;
          const kb = step === 2 ? 20.0 : step === 1 ? 11.5 : 9.5;
          const tier = step === 2 ? 'heavy' : 'normal';
          this.applySafeForwardLunge(f, step === 2 ? 0.5 : 0.34);
          this.performMeleeArc(f, range, arc, dmg, kb, 0xdc2626, step === 2, attackId, tier, 0, false, true);
        } else {
          // Pure physical 「抵抗」: Right Fist -> Left Fist -> Heavy Knockback + strong 0.5m lunge on 3rd hit
          const dmg = step === 2 ? 24 : step === 1 ? 15 : 13;
          const range = step === 2 ? 3.8 : step === 1 ? 3.3 : 3.2;
          const arc = step === 2 ? 1.85 : step === 1 ? 1.45 : 1.35;
          const kb = step === 2 ? 18.0 : step === 1 ? 6.5 : 5.5;
          const tier = step === 2 ? 'heavy' : step === 1 ? 'normal' : 'light';
          this.applySafeForwardLunge(f, step === 2 ? 0.5 : 0.28);
          this.performMeleeArc(f, range, arc, dmg, kb, 0x93c5fd, step === 2, attackId, tier, 0, true, true);
        }
        break;
      }
      case 'eraser': {
        // NULL: Form-based pure imagination attack with independent NULL passive fatigue (no double common fatigue!)
        if (f.nullForm === 'blade') {
          const mult = this.consumeNullFatigue(f, 'blade');
          f.nullManifestKind = 'blade';
          f.nullManifestTimer = 0.36;
          const dmg = Math.max(3, Math.round(18 * mult));
          this.applySafeForwardLunge(f, 0.35);
          this.performMeleeArc(f, 3.8, 1.75, dmg, 8.5, 0xf8fafc, false, attackId, 'normal', 0, false, true);
        } else if (f.nullForm === 'shot') {
          const mult = this.consumeNullFatigue(f, 'shot');
          f.nullManifestKind = 'shot';
          f.nullManifestTimer = 0.36;
          const dmg = Math.max(3, Math.round(16 * mult * rangedDmgMult));
          const life = 0.85 * rangedRangeMult * (0.35 + 0.65 * mult);
          this.spawnProjectile(
            f, 'null_shot', f.facingX, f.facingZ, 24 * rangedSpdMult, 0.44, dmg, 6.0, life, false, true, 0xf8fafc, attackId, false, 0,
            { cracked: mult <= 0.4, deflectable: true, applyOptimalRange: true }
          );
        } else {
          // FIST: short-range heavy punch
          const mult = this.consumeNullFatigue(f, 'fist');
          f.nullManifestKind = 'fist';
          f.nullManifestTimer = 0.4;
          const dmg = Math.max(5, Math.round(26 * mult));
          const kb = 15.0 * (0.5 + 0.5 * mult);
          this.applySafeForwardLunge(f, 0.42);
          this.performMeleeArc(f, 3.0, 1.35, dmg, kb, 0xf8fafc, true, attackId, 'heavy', 0, false, true);
        }
        break;
      }
      case 'handmirror': {
        // MIRROR: Straight reflective beam 「反射光」 (weakened ranged normal + independent clone cooldown)
        const bounces = (rel ? 3 : 2)+(hasSoul(f,'mirbounce')?1:0);
        const dmg = Math.max(3, Math.round(w.combat.normalDamage * totalDmgMult));
        this.spawnProjectile(
          f, 'prism_beam', f.facingX, f.facingZ, 28 * rangedSpdMult, 0.36, dmg, 5.5, 0.85 * rangedRangeMult,
          false, true, 0xe2e8f0, attackId, false, 0,
          { bouncesLeft: bounces, reflectedCloneIds: new Set<string>(), isMimic: false, deflectable: true, applyOptimalRange: true }
        );
        // Queue delayed mimic attack ONLY when clone's independent attackCooldown is ready (max 1 queued, no infinite replication!)
        const mimicDmg = Math.max(3, Math.round(dmg * 0.4));
        const mimicDelay = hasSoul(f,'mirmimic')?(rel?.10:.18):(rel?.18:.34);
        for (const s of this.summons) {
          if (s.ownerId === f.id && s.kind === 'mirror_clone' && !s.isUltClone) {
            if (!s.mimicQueue) s.mimicQueue = [];
            if (s.attackCooldown <= 0 && s.mimicQueue.length < 1) {
              s.attackCooldown = 1.25;
              s.mimicQueue.push({ delay: mimicDelay, dirX: f.facingX, dirZ: f.facingZ, damage: mimicDmg });
              s.telegraphTimer = Math.max(s.telegraphTimer, mimicDelay);
            }
          }
        }
        break;
      }
      case 'mouse': {
        // CLICK: 「LEFT CLICK」 — 13 dmg, 0.32s interval, 8.5m range, circular cursor impact + DOUBLE CLICK passive
        const maxCastRange = 8.5 * rangedRangeMult;
        const castRange = this.resolveCastDist(f, maxCastRange, 1.2, maxCastRange);
        const tx = this.clampArena(f.x + f.facingX * castRange);
        const tz = this.clampArena(f.z + f.facingZ * castRange);
        const dmg = Math.max(4, Math.round(w.combat.normalDamage * totalDmgMult));
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: 'click_strike',
          x: tx,
          z: tz,
          dirX: f.facingX,
          dirZ: f.facingZ,
          radius: 1.65,
          life: 0.18,
          maxLife: 0.18,
          tickTimer: dmg,
          phase: 0,
          color: 0x22d3ee,
          originX: f.x,
          originZ: f.z,
          applyOptimalRange: true,
        });
        break;
      }
      case 'laptop': {
        // NORMAL PROGRAMMER: 「HELLO WORLD」 — 3-round code burst treated as 1 normal attack (1.1s interval, ranged adjustments)
        const qualityMode = f.progChaos <= 20;
        const shotSpd = (qualityMode ? 29.5 : 25.0) * rangedSpdMult;
        const shotDmg = Math.max(2, Math.round(w.combat.normalDamage * (qualityMode ? 1.15 : 1.0) * totalDmgMult));
        this.spawnProjectile(
          f, 'code_shot', f.facingX, f.facingZ, shotSpd, 0.36, shotDmg, 4.5, 0.78 * rangedRangeMult,
          false, true, 0xa3e635, `${attackId}_b2`, false, 0,
          { deflectable: true, applyOptimalRange: true }
        );
        f.progBurstLeft = 2;
        f.progBurstTimer = 0.085;
        f.progBurstDirX = f.facingX;
        f.progBurstDirZ = f.facingZ;
        f.progBurstAttackId = attackId;
        if (f.isPlayer && Math.random() < 0.16) {
          if (Math.random() < 0.5) {
            this.emitCustomBanter(f, '「実行！」', '「テストした？」', '#a3e635', false);
          } else {
            this.emitCustomBanter(f, '「とりあえず動いた！」', '「動けばいいってもんじゃない！」', '#a3e635', false);
          }
        }
        break;
      }
      case 'glasses': {
        // EDITOR: 「ピッチ変更 — PITCH UP」 — 3-hit Dream Sword combo accelerating up to max 2.0x (hard floor 0.22s)
        const step = f.editorComboStep % 3;
        f.editorComboStep = (step + 1) % 3;
        f.editorPitchStep = Math.min(4, f.editorPitchStep + 1);
        f.editorPitchResetTimer = 1.65;

        const nullMult = f.imaginationNullTimer > 0 ? 0.55 : 1.0;
        const noGlasses = f.editorGlassesLostTimer > 0;
        const range = noGlasses ? 2.3 : step === 2 ? 4.35 : 3.8;
        const arc = step === 2 ? 2.15 : 1.65;
        const dmg = Math.max(4, Math.round((step === 2 ? 22 : step === 1 ? 15 : 13) * nullMult * fatigueMult));
        const kb = step === 2 ? 11.5 : 5.5;

        this.applySafeForwardLunge(f, step === 2 ? 0.48 : 0.35);

        // Slight aim jitter when glasses are lost (never blurs screen)
        const savedFX = f.facingX;
        const savedFZ = f.facingZ;
        if (noGlasses) {
          const jitter = (Math.random() - 0.5) * 0.52;
          const a = Math.atan2(f.facingZ, f.facingX) + jitter;
          f.facingX = Math.cos(a);
          f.facingZ = Math.sin(a);
        }
        const hitsLanded = this.performMeleeArc(
          f,
          range,
          arc,
          dmg,
          kb,
          step === 2 ? 0xf43f5e : 0xa855f7,
          step === 2,
          attackId,
          step === 2 ? 'normal' : 'light',
          0,
          false,
          true
        );
        f.facingX = savedFX;
        f.facingZ = savedFZ;

        this.emit('editor_pitch_slash', { fighterId: f.id, isPlayer: f.isPlayer, pitchMult: animSpd });
        if (step === 2 && hitsLanded > 0) {
          this.awardEditorEngagement(f, 1, 0);
        }
        if (f.isPlayer && Math.random() < 0.14) {
          this.emitCustomBanter(f, '「倍速でいきます」', '「音ズレしてるぞ」', '#a855f7', false);
        }
        break;
      }
      case 'catheadband': {
        // CATTIA: 「キャットラッシュ — CAT RUSH」 — 3-hit cat-claw combo with safe lunge, Bond with Luna coop finisher, & anti-infinite-combo wave CD
        const step = f.cattiaComboStep % 3;
        f.cattiaComboStep = (step + 1) % 3;
        f.cattiaComboResetTimer = 1.35;

        const pounceActive = f.cattiaPounceReadyTimer > 0;
        if (pounceActive) {
          f.cattiaPounceReadyTimer = 0;
          f.cattiaPounceCd = 4.0;
        }

        const bondCoop = step === 2 && f.cattiaBondGauge >= 100;
        if (bondCoop) {
          f.cattiaBondGauge = 0;
        }

        const inDomain = f.cattiaInSecondCat;
        const range = (step === 2 ? 4.0 : 3.5) + (inDomain ? 0.5 : 0) + (pounceActive ? 0.65 : 0) + (bondCoop ? 0.8 : 0);
        const arc = bondCoop ? 2.25 : step === 2 ? 2.0 : 1.7;
        const dmg = Math.max(4, Math.round(((step === 2 ? 17 : step === 1 ? 13 : 12) + (pounceActive ? 6 : 0)) * fatigueMult));
        const kb = bondCoop ? 11.5 : step === 2 ? 9.0 : 4.2;
        const clawCol = bondCoop ? 0xfef08a : step === 2 ? 0xfef3c7 : 0x93c5fd;

        // Safe forward lunge (up to 0.5m, wall-safe, no speed exploit)
        this.applySafeForwardLunge(f, step === 2 || pounceActive ? 0.5 : 0.38);

        const hitsLanded = this.performMeleeArc(
          f,
          range,
          arc,
          dmg,
          kb,
          clawCol,
          step === 2,
          attackId,
          bondCoop ? 'heavy' : step === 2 ? 'normal' : 'light',
          0,
          false,
          true
        );
        this.emit('cattia_sfx', { kind: 'scratch', step, isPlayer: f.isPlayer });

        if (bondCoop) {
          // Passive 「猫との絆」 100% MAX: Luna joins in for a powerful cooperative cross-claw finisher + spirit claw wave!
          f.cattiaMood = 'fierce';
          f.cattiaSoulWord = 'いっしょににゃあっ！！';
          f.cattiaSoulWordTimer = 2.2;
          f.skillGlowTimer = Math.max(f.skillGlowTimer, 0.75);
          if (f.isPlayer) this.cameraShake = Math.max(this.cameraShake, 0.18);
          this.performMeleeArc(
            f,
            range + 0.7,
            2.4,
            Math.max(12, Math.round(24 * fatigueMult)),
            12.5,
            0xfef08a,
            true,
            `${attackId}_bond`,
            'heavy',
            0,
            false,
            false
          );
          this.spawnProjectile(
            f,
            'cat_claw_wave',
            f.facingX,
            f.facingZ,
            25.0,
            0.55,
            Math.max(8, Math.round(14 * fatigueMult)),
            7.0,
            0.48,
            true,
            true,
            0xfef08a,
            `${attackId}_bondwave`,
            false
          );
          this.emit('cattia_sfx', { kind: 'meow', pitch: 1.15, isPlayer: f.isPlayer });
        } else if (step === 2 && hitsLanded > 0) {
          // 3-hit normal attack combo completion builds Bond with Luna
          this.addCattiaBond(f, 25);
        }

        // Passive じゃれる (Playful): 3-hit combo success triggers bonus cat-paw follow-up (4s internal CD)
        if (!bondCoop && step === 2 && hitsLanded > 0 && f.cattiaPlayfulCd <= 0) {
          f.cattiaPlayfulCd = 4.0;
          f.cattiaSoulWord = 'じゃれちゃう♪';
          f.cattiaSoulWordTimer = 1.4;
          this.performMeleeArc(
            f,
            range + 0.4,
            1.9,
            inDomain ? 12 : 8,
            5.0,
            0xe0f2fe,
            false,
            `${attackId}_play`,
            'light',
            0,
            false,
            false
          );
        }

        // SECOND CAT (空想解放) or NINE LIVES (必殺技): cat-claw wave gated by cattiaWaveCd (0.9s) to prevent infinite follow-up combos!
        const ultActive = this.isUltActive(f);
        if ((inDomain || ultActive) && f.cattiaWaveCd <= 0) {
          f.cattiaWaveCd = hasSoul(f,'catwave')?.7:.9;
          const waveDmg = Math.max(3, Math.round(((ultActive ? 10 : 7) + (inDomain && ultActive ? 4 : 0)) * fatigueMult));
          this.spawnProjectile(
            f,
            'cat_claw_wave',
            f.facingX,
            f.facingZ,
            23.0,
            0.48,
            waveDmg,
            4.5,
            0.38,
            true,
            true,
            ultActive ? 0xfef3c7 : 0x93c5fd,
            `${attackId}_soul`,
            false,
            0,
            { noUltCharge: true, deflectable: false }
          );
        }
        break;
      }
      case 'flipbook': {
        // ANIMATION Normal Attack: 「誇張表現」 — 3-hit comic enlarged arm combo with squash/stretch & 3rd hit lunge + knockback
        const step = f.animComboStep;
        f.animComboStep = (f.animComboStep + 1) % 3;
        f.animComboResetTimer = 1.6;
        f.animSquashTimer = 0.28;
        if (step === 2) {
          const postCombo = computeNormalAttackInterval(f, 0.14);
          f.nextAttackAllowedTime = this.elapsed + postCombo;
          f.attackCooldown = postCombo;
        }
        const od = f.animOverdriveTimer > 0;
        const range = (step === 2 ? 4.1 : 3.5) * (od ? 1.2 : 1.0);
        const arc = step === 2 ? 2.15 : 1.75;
        const baseDmg = step === 2 ? 19 : step === 1 ? 15 : 13;
        const dmg = Math.max(4, Math.round(baseDmg * (od ? 1.2 : 1.0) * fatigueMult));
        const kb = step === 2 ? 9.5 : 4.2;

        // Step-in on 3rd hit (wall-safe)
        this.applySafeForwardLunge(f, step === 2 ? 0.5 : 0.25);

        // Record last normal attack for Skill 2 「ループ再生」 (never records skills/ults)
        f.animLastAttackDirX = f.facingX;
        f.animLastAttackDirZ = f.facingZ;
        f.animLastAttackDmg = dmg;
        f.animLastAttackRange = range;
        f.animLastAttackStep = step;
        f.animHasRecordedAttack = true;

        const hits = this.performMeleeArc(
          f,
          range,
          arc,
          dmg,
          kb,
          od ? 0xfef08a : 0xfacc15,
          step === 2 || od,
          attackId,
          step === 2 ? 'normal' : 'light',
          0,
          false,
          true
        );
        this.emit('creative_sfx', { kind: 'anim_flip', isPlayer: f.isPlayer });

        // Passive 「作画枚数」: builds gauge on hit
        if (hits > 0) {
          f.animFrameGauge = Math.min(100, f.animFrameGauge + 14);
        }

        // ANIMATION OVERDRIVE: hand-drawn follow-up VFX + light bonus slash
        if (od && hits > 0) {
          this.performMeleeArc(
            f,
            range + 0.35,
            arc,
            Math.max(3, Math.round(dmg * 0.22)),
            3.0,
            0xffffff,
            false,
            `${attackId}_od`,
            'light',
            0,
            false,
            false
          );
        }

        // Imagination Release 「アニメの世界」: materialize 「ドン！」「バキッ！」 word attack (internal CD 0.9s)
        if (f.imaginationReleased && f.animWordCd <= 0) {
          f.animWordCd = 0.9;
          const words = ['ドン！', 'バキッ！', 'ドゴッ！', 'バンッ！'];
          const wx = this.clampArena(f.x + f.facingX * (range * 0.72));
          const wz = this.clampArena(f.z + f.facingZ * (range * 0.72));
          this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: 'anim_sfx_word',
            x: wx,
            z: wz,
            dirX: f.facingX,
            dirZ: f.facingZ,
            radius: 2.2,
            life: 0.45,
            maxLife: 0.45,
            tickTimer: 0.12,
            phase: 0,
            color: 0xfacc15,
            sfxText: words[step % words.length],
          });
          this.emit('creative_sfx', { kind: 'anim_word', isPlayer: f.isPlayer });
        }

        // Special Resonance follow-ups (capped!)
        if (hits > 0 && f.resonanceBuffTimer > 0 && f.resonanceProcCd <= 0 && f.resonanceProcsLeft > 0) {
          if (f.resonanceKind === 'god_mad' || f.resonanceKind === 'opening_op') {
            f.resonanceProcCd = f.resonanceKind === 'god_mad' ? 0.85 : 1.2;
            f.resonanceProcsLeft--;
            this.performMeleeArc(
              f,
              range + 0.6,
              2.2,
              f.resonanceKind === 'god_mad' ? 10 : 12,
              5.5,
              f.resonanceKind === 'god_mad' ? 0xa855f7 : 0x22d3ee,
              true,
              `${attackId}_res`,
              'light',
              0,
              false,
              false
            );
          }
        }
        break;
      }
      case 'headphones': {
        // MUSICIAN Normal Attack: 「NOTE」 — rhythm-judged note projectile (PERFECT 120%, GOOD 110%, NORMAL 100%)
        const beat = evaluateMusicBeat(this.elapsed, f.musicBpm, f.musicInLiveStage||f.musicGenre===3);
        this.musicBeatCombo(f,beat.rating);
        f.musicLastRating = beat.rating;
        f.musicLastRatingTimer = 1.1;

        // Lightweight cap: max 10 active note projectiles per musician
        const ownNotes = this.projectiles.filter((p) => p.ownerId === f.id && p.kind === 'music_note');
        if (ownNotes.length >= 10) {
          const oldestIdx = this.projectiles.indexOf(ownNotes[0]);
          if (oldestIdx >= 0) this.projectiles.splice(oldestIdx, 1);
        }

        const stageBonus = f.musicInLiveStage ? 1.1 : 1.0;
        const dmg = Math.max(5, Math.round(w.combat.normalDamage * beat.mult * Math.min(1.3,(f.musicFever>0?1.2:f.musicCombo>=5?1.05:1)*stageBonus) * RANGED_NORMAL_DMG_MULT * fatigueMult));
        const col = beat.rating === 'PERFECT' ? 0x22d3ee : beat.rating === 'GOOD' ? 0xc084fc : 0xa855f7;
        this.spawnProjectile(
          f,
          'music_note',
          f.facingX,
          f.facingZ,
          23.5 * RANGED_NORMAL_SPEED_MULT,
          0.95 * RANGED_NORMAL_RANGE_MULT,
          dmg,
          beat.rating === 'PERFECT' ? 7.5 : 4.5,
          beat.rating === 'PERFECT' ? 0.48 : 0.4,
          false,
          true,
          col,
          attackId,
          false,
          0,
          { applyOptimalRange: true, beatRating: beat.rating }
        );
        if(f.musicCombo>=15||f.imaginationReleased){this.spawnProjectile(f,'music_note',f.facingX,f.facingZ,24,.4,5,2,.6,false,true,0x22d3ee,attackId+'_echo');}
        this.emit('creative_sfx', { kind: 'music_note', rating: beat.rating, isPlayer: f.isPlayer });
        break;
      }
      case 'blocks': {
        // CONSTRUCTION Normal Attack: 「BLOCK HAMMER」 (or Giant Block Fist in BLOCK TITAN; -50% dmg if rightArm broken)
        const inTitan = f.constTitanTimer > 0;
        const range = inTitan ? 5.4 : 4.2;
        const arc = inTitan ? 2.2 : 1.9;
        const baseDmg = inTitan ? (f.constTitanParts.rightArm.broken ? 13 : 26) : w.combat.normalDamage;
        const dmg = Math.max(6, Math.round(baseDmg * fatigueMult));
        const kb = inTitan ? 14.0 : 10.5;
        this.applySafeForwardLunge(f, inTitan ? 0.45 : 0.3);
        this.performMeleeArc(
          f,
          range,
          arc,
          dmg,
          kb,
          inTitan ? 0xfacc15 : 0xf97316,
          true,
          attackId,
          inTitan ? 'heavy' : 'normal',
          0,
          false,
          true
        );
        this.emit('creative_sfx', { kind: 'block_place', isPlayer: f.isPlayer });
        break;
      }
      case 'bowling': {
        // BOWLER Normal Attack: 「ローリングボール — ROLLING BALL」
        // Strict 1.2s min interval shared between point-blank melee swing and rolling ball!
        const hasPointBlankEnemy = this.fighters.some(
          (other) => other.alive && other.id !== f.id && other.team !== f.team && Math.hypot(other.x - f.x, other.z - f.z) <= 2.65
        );
        const isTurkey = f.bowlerNextBonus === 'turkey';
        const isStrike = f.bowlerNextBonus === 'strike';
        const inLane = f.bowlerInMyLane;
        const baseDmg = w.combat.normalDamage * (isTurkey ? 1.4 : isStrike ? 1.3 : 1.0) * (inLane ? 1.15 : 1.0);
        const finalDmg = Math.max(8, Math.round(baseDmg * fatigueMult));

        if (hasPointBlankEnemy && !isTurkey) {
          // Point-blank melee bowling ball swing (shares the exact 1.2s interval!)
          if (isStrike) f.bowlerNextBonus = 'none';
          this.performMeleeArc(f, 3.2, 1.85, finalDmg, 11.5, 0xef4444, true, attackId, 'heavy', 0, false, true);
          this.emit('time_strike_sfx', { kind: 'bowling_roll', isPlayer: f.isPlayer });
        } else {
          // Rolling bowling ball: slower than standard ranged, pierces up to 3 enemies (-20% dmg per pierce)
          if (isTurkey) {
            f.bowlerNextBonus = 'none';
            f.bowlerStrikeStreak = 0;
          } else if (isStrike) {
            f.bowlerNextBonus = 'none';
          }
          const hasPins = this.getBowlerPinCount(f.id) > 0;
          if (hasPins) {
            this.registerBowlerFrameThrow(f);
          }
          const speed = (isTurkey ? 15.0 : 13.5) * (inLane ? 1.3 : 1.0);
          const radius = isTurkey ? 1.15 : 0.62;
          const kb = isTurkey ? 15.5 : 9.0;
          const bounces = (inLane ? 2 : f.resonanceKind === 'custom_alley' && f.resonanceBuffTimer > 0 ? 2 : 0)+(hasSoul(f,'bowlbounce')?1:0);
          const col = isTurkey ? 0xfacc15 : isStrike ? 0xf97316 : 0xef4444;
          this.spawnProjectile(
            f,
            isTurkey ? 'bowling_giant' : 'bowling_ball',
            f.facingX,
            f.facingZ,
            speed,
            radius,
            finalDmg,
            kb,
            1.65,
            true,
            true,
            col,
            attackId,
            false,
            0,
            {
              maxPierceHits: 3,
              pierceDmgDecay: 0.8,
              bouncesLeft: bounces,
              wallBounceable: bounces > 0,
              isBowlerFrameThrow: hasPins,
              isBowlerTurkey: isTurkey,
              perEnemyHitCooldown: {},
              spinAngle: 0,
            }
          );
          this.emit('time_strike_sfx', { kind: 'bowling_roll', isPlayer: f.isPlayer });
        }
        break;
      }
      case 'pocketwatch': {
        // CHRONOS Normal Attack: 「時針・分針・秒針 — CLOCK HANDS」
        // Step 0: 時針 (0.95s, short/thick, high dmg, strong KB)
        // Step 1: 分針 (0.65s, medium/wide arc, standard dmg)
        // Step 2: 秒針 (0.45s, long/thin fast thrust, low dmg)
        const step = f.chronosHandStep;
        const range = step === 0 ? 3.3 : step === 1 ? 4.2 : 5.2;
        const arc = step === 0 ? 1.5 : step === 1 ? 2.35 : 0.68;
        const baseDmg = step === 0 ? 26 : step === 1 ? 17 : 11;
        const kb = step === 0 ? 12.5 : step === 1 ? 6.0 : 3.0;
        const col = step === 0 ? 0xeab308 : step === 1 ? 0xfacc15 : 0x22c55e;
        const dmg = Math.max(5, Math.round(baseDmg * fatigueMult));
        this.applySafeForwardLunge(f, step === 2 ? 0.45 : 0.25);

        const midnightReady = f.chronosClockHours >= bellRequirement(f);
        const hitCount = this.performMeleeArc(
          f,
          range,
          arc,
          dmg,
          kb,
          midnightReady ? 0xfef08a : col,
          step === 0 || midnightReady,
          attackId,
          step === 0 || midnightReady ? 'heavy' : step === 1 ? 'normal' : 'light',
          0,
          false,
          true
        );

        // Passive 「12時の鐘 — MIDNIGHT BELL」: +1 hour per normal attack that hits >=1 enemy (max +1 per attack)
        if (midnightReady) {
          this.triggerChronosMidnightBell(f, attackId);
        } else if (hitCount > 0) {
          f.chronosClockHours = Math.min(f.imaginationReleased?24:12, f.chronosClockHours + 1);
          if (f.chronosClockHours >= bellRequirement(f) && f.isPlayer) {
            this.emit('time_strike_sfx', { kind: 'midnight_bell', isPlayer: true });
          }
        }

        this.emit('time_strike_sfx', { kind: 'clock_tick', handStep: step, isPlayer: f.isPlayer });
        f.chronosHandStep = ((step + 1) % 3) as 0 | 1 | 2;
        break;
      }
      case 'fishbowl': {
        // AQUARIUM Normal Attack: 「アクアショット」 — 11 dmg mid-range water projectile, 0.40s interval
        const dmg = Math.max(3, Math.round(w.combat.normalDamage * totalDmgMult));
        this.spawnProjectile(
          f,
          'aqua_shot',
          f.facingX,
          f.facingZ,
          22 * rangedSpdMult,
          0.42,
          dmg,
          5.0,
          0.48 * rangedRangeMult,
          false,
          true,
          0x38bdf8,
          attackId,
          false,
          0,
          { deflectable: true, applyOptimalRange: true }
        );
        break;
      }
      case 'toolbox': {
        // CRUSHER Normal Attack: 「巨大スパナ」 — heavy melee fan (0.95s), 2x dmg vs buildings/machines (walls, turrets, windows, BLOCK TITAN)
        const dmg = Math.max(6, Math.round(w.combat.normalDamage * fatigueMult));
        this.applySafeForwardLunge(f, 0.35);
        this.performMeleeArc(
          f,
          4.3,
          1.95,
          dmg,
          11.0,
          0xfacc15,
          true,
          attackId,
          'heavy',
          0,
          false,
          true
        );
        // Also damage enemy jumpPads and CONSTRUCTION shelters in melee fan!
        this.damageCrusherDeployablesInArc(f, 4.3, 1.95, Math.round(dmg * 2.0 * (f.imaginationReleased ? 1.35 : 1.0)));
        break;
      }
      case 'chemkit': {
        // CHEMIST Normal Attack: 「カラーフラスコ」 — faster, larger hitbox, small AoE on impact & trace upgrade!
        const palette: ChemReagentKind[] = ['red', 'blue', 'green'];
        const chemKind = f.chemFormula[0] ?? palette[f.chemLastColorIdx % 3];
        f.chemLastColorIdx = (f.chemLastColorIdx + 1) % 3;
        const col = this.getChemColor(chemKind);
        const dmg = Math.max(4, Math.round(w.combat.normalDamage * totalDmgMult * (f.chemInLab ? 1.3 : 1.0)));
        this.spawnProjectile(
          f,
          'chem_flask',
          f.facingX,
          f.facingZ,
          27.0 * rangedSpdMult,
          0.6,
          dmg,
          5.0,
          0.6 * rangedRangeMult,
          false,
          true,
          col,
          attackId,
          false,
          0,
          { deflectable: true, applyOptimalRange: true, chemKind }
        );
        break;
      }
      case 'toymousetrap': {
        // MOUSETRAP Normal Attack: 「ミニネズミ捕り投げ」
        const mindMult = 1 + f.mousetrapMindStacks * 0.06;
        const dmg = Math.max(4, Math.round(w.combat.normalDamage * totalDmgMult * mindMult));
        this.spawnProjectile(
          f,
          'mousetrap_snap',
          f.facingX,
          f.facingZ,
          21.5 * rangedSpdMult,
          0.42,
          dmg,
          4.5,
          0.56 * rangedRangeMult,
          false,
          true,
          0xf59e0b,
          attackId,
          false,
          0,
          { deflectable: true, applyOptimalRange: true }
        );
        break;
      }
      case 'redbutton': {
        // SWITCH Normal Attack: 「スイッチ弾」 (buffed speed/size/KB for reliable self-defense)
        const dmg = Math.max(4, Math.round(w.combat.normalDamage * totalDmgMult));
        this.spawnProjectile(
          f,
          'switch_bolt',
          f.facingX,
          f.facingZ,
          25.5 * rangedSpdMult,
          0.5,
          dmg,
          6.5,
          0.6 * rangedRangeMult,
          false,
          true,
          0xef4444,
          attackId,
          false,
          0,
          { deflectable: true, applyOptimalRange: true }
        );
        // SWITCH AND-gate in からくり実験室: attacking while an enemy is near a linked device triggers overcharged pulse!
        if (f.imaginationReleased && f.switchLogicGate === 'AND') {
          const enemyNearDev = this.zones.some(
            (z) =>
              z.ownerId === f.id &&
              z.kind === 'switch_device' &&
              z.switchLinked &&
              this.fighters.some((e) => e.alive && e.team !== f.team && Math.hypot(e.x - z.x, e.z - z.z) <= z.radius + 1.8)
          );
          if (enemyNearDev) this.triggerAllSwitchDevices(f, 1.35);
        }
        break;
      }
      case 'slimejar': {
        // SLIME Normal Attack: 「スライムスラップ」 — stretchy close-mid slime arm applying +1 粘着性!
        const dmg = Math.max(5, Math.round(w.combat.normalDamage * totalDmgMult));
        this.applySafeForwardLunge(f, 0.35);
        this.performMeleeArc(f, 4.8, 1.65, dmg, 5.5, 0x34d399, false, attackId, 'normal');
        for (const e of this.fighters) {
          if (!e.alive || e.id === f.id || e.team === f.team) continue;
          if (e.recentHitAttackIds.has(attackId)) {
            this.applySlimeStickyStack(e, 1);
          }
        }
        break;
      }
      case 'blankcards': {
        // CARD MAKER Normal Attack: 「白紙カード投げ」 — faster speed & larger hitbox for reliable hits & Craft Pt
        const dmg = Math.max(4, Math.round(w.combat.normalDamage * totalDmgMult));
        this.spawnProjectile(
          f,
          'card_blank',
          f.facingX,
          f.facingZ,
          28.5 * rangedSpdMult,
          0.62,
          dmg,
          5.2,
          0.64 * rangedRangeMult,
          false,
          true,
          0x6366f1,
          attackId,
          false,
          0,
          { deflectable: true, applyOptimalRange: true }
        );
        break;
      }
      case 'deckcase': {
        // DUELIST Normal Attack: 「カードエネルギー弾」
        const dmg = Math.max(4, Math.round(w.combat.normalDamage * totalDmgMult));
        this.spawnProjectile(
          f,
          'duel_bolt',
          f.facingX,
          f.facingZ,
          22.5 * rangedSpdMult,
          0.42,
          dmg,
          4.2,
          0.56 * rangedRangeMult,
          false,
          true,
          0xeab308,
          attackId,
          false,
          0,
          { deflectable: true, applyOptimalRange: true }
        );
        break;
      }
      case 'kineticsneaker': {
        // STRIDER Normal Attack: 「キネティックキック」 (17..20 dmg by SPEED METER, 0.55s interval, smooth knockback)
        const speedRatio = f.striderSpeedMeter / 100;
        const baseDmg = 17 + Math.round(speedRatio * 3);
        const dmg = Math.max(8, Math.round(baseDmg * totalDmgMult));
        const roadKbMult = f.striderInOverdriveRoad ? 1.15 : 1.0;
        const kbForce = (15.5 + speedRatio * 5.5) * roadKbMult;
        this.applySafeForwardLunge(f, 0.38);
        this.performMeleeArc(f, 3.45, 1.55, dmg, kbForce, 0x06b6d4, false, attackId);
        break;
      }
      case 'drinkbottle': {
        // DRINKER Normal Attack: Compressed liquid projectile (base DMG 14, interval 0.48s, range 12m, no stock consumed)
        const dA = f.drinkerActiveMix ? f.drinkerActiveMix[0] : f.drinkerActiveDrink;
        const dB = f.drinkerActiveMix ? f.drinkerActiveMix[1] : null;
        const prof = resolveDrinkProfile(dA, dB);
        const dmg = Math.max(6, Math.round(14 * fatigueMult));
        const speed = 22.0;
        const life = 12.0 / speed; // exact 12m range
        const kb = 7.2 * prof.knockbackMult;
        this.spawnProjectile(
          f,
          'drink_shot',
          f.facingX,
          f.facingZ,
          speed,
          0.42,
          dmg,
          kb,
          life,
          false,
          true,
          prof.colorHex,
          attackId,
          false,
          0,
          {
            deflectable: true,
            bouncesLeft: prof.bounces,
            wallBounceable: prof.bounces > 0,
            drinkA: dA,
            drinkB: dB,
            drinkSecondaryColor: prof.secondaryHex,
          }
        );
        break;
      }
      case 'chalk': {
        // CHALK Normal Attack: White chalk dust slash (DMG 15, interval 0.5s, range 9m, works at 0 chalk!)
        const dmg = Math.max(6, Math.round(15 * fatigueMult));
        const speed = 20.0;
        const life = 9.0 / speed; // exact 9m range
        this.spawnProjectile(
          f,
          'chalk_slash',
          f.facingX,
          f.facingZ,
          speed,
          0.56,
          dmg,
          6.8,
          life,
          false,
          true,
          0xf8fafc,
          attackId,
          false,
          0,
          { deflectable: true }
        );
        this.emit('slash', {
          x: f.x + f.facingX * 1.1,
          z: f.z + f.facingZ * 1.1,
          angle: Math.atan2(f.facingZ, f.facingX),
          radius: 1.9,
          arc: 1.5,
          color: 0xffffff,
          weaponId: 'chalk',
          isHeavy: false,
        });
        break;
      }
      case 'flipphone': {
        // Flip phone Normal Attack: Electrical signal shot (DMG 14, interval 0.45s, range 12m, registers hit enemy, gently homes if CONNECTED!)
        const dmg = Math.max(6, Math.round(w.combat.normalDamage * fatigueMult));
        const speed = 23.0;
        const life = 12.0 / speed; // exact 12m range
        const hasConn = Boolean(f.renConnectionTargetId && f.renConnectionTimer > 0);
        this.spawnProjectile(
          f,
          'ren_signal',
          f.facingX,
          f.facingZ,
          speed,
          0.42,
          dmg,
          6.2,
          life,
          false,
          true,
          f.renInConnectedWorld ? 0x84cc16 : 0xe11d48,
          attackId,
          false,
          0,
          {
            deflectable: true,
            homing: hasConn,
            renTargetId: hasConn ? f.renConnectionTargetId ?? undefined : undefined,
          }
        );
        break;
      }
      case 'starchart': {this.asterShot(f,false,attackId,totalDmgMult);break;}
      case 'capcase': {this.collectorShot(f,false,attackId,totalDmgMult);break;}
      case 'usbdrive': { this.spawnProjectile(f,'digital',f.facingX,f.facingZ,24,.36,Math.max(1,Math.round(11*fatigueMult)),3,14/24,false,true,0x38bdf8,attackId,false); break; }
      case 'broomstick': {const hits=this.performMeleeArc(f,4.2,2.2,Math.max(1,Math.round(13*fatigueMult)),5,0xeab308,false,attackId,'normal',0,false,true); if(hits>0)f.dustGauge=Math.min(100,f.dustGauge+7);this.broomClean(f,3,1);break;}
      case 'glitchcart': { this.bugShot(f,false,attackId,fatigueMult); break; }
      case 'powerbank': {
        f.voltCombo = (f.voltCombo + 1) % 3;
        const full = f.voltEnergy >= 100 || f.voltOverdrive > 0;
        const hits = this.performMeleeArc(f, f.voltCombo === 0 ? 3.7 : 3.1, f.voltCombo === 0 ? Math.PI : 1.5, Math.round((f.voltCombo === 0 ? 17 : 13) * (1 + Math.min(4,Math.floor(f.voltEnergy/25))*.05) * fatigueMult), f.voltCombo === 0 ? 8 : 4, 0xfacc15, f.voltCombo === 0, attackId);
        if(hits && f.voltLock <= 0) f.voltEnergy=Math.min(this.voltCap(f),f.voltEnergy+5);
        if(hits && (f.voltOverdrive>0 || (full && f.voltCombo===0) || (f.imaginationReleased && f.voltCombo===0))) {
          const chain=this.fighters.filter(t=>t.alive&&t.team!==f.team&&Math.hypot(t.x-f.x,t.z-f.z)<=7&&Math.hypot(t.x-f.x,t.z-f.z)>3.2&&this.voltVisible(f,t)).slice(0,f.imaginationReleased?3:2);
          for(const t of chain) this.voltShock(f,t,f.imaginationReleased?10:7,'chain');
        }
        break;
      }
      case 'stellarlantern': {
        // LIGHTBEARER Normal Attack: 「LIGHT SHOT」 (14 base dmg, 0.5s interval, 13m range, 0% luminance cost)
        // Luminance scales power (0.85..1.15), THE LAST SUN +20%, broken lantern drops to 50% (Astra fallback)
        const lumMult = 0.85 + 0.30 * (f.lbLuminance / 100);
        const relMult = f.lbInLastSun ? 1.2 : 1.0;
        if (lbSweep) {
          const dmg = Math.max(1, Math.round(18 * lumMult * relMult * fatigueMult));
          this.performMeleeArc(f, 3, Math.PI * 2 / 3, dmg, 9, 0xffd84d, false, attackId, 'normal');
          break;
        }
        const brokenMult = f.lbLanternBroken ? 0.5 : 1.0;
        const dmg = Math.max(5, Math.round(w.combat.normalDamage * lumMult * relMult * brokenMult * fatigueMult));
        const speed = 24.0;
        const life = 13.0 / speed; // exact 13m range
        const astraFires = f.lbLanternDeployed || f.lbLanternBroken;
        this.spawnProjectile(
          f,
          astraFires ? 'light_astra_shot' : 'light_shot',
          f.facingX,
          f.facingZ,
          speed,
          astraFires ? 0.34 : 0.44,
          dmg,
          5.8,
          life,
          false,
          true,
          astraFires ? 0xfef08a : 0xffd84d,
          attackId,
          false,
          0,
          { deflectable: true }
        );
        break;
      }
    }
  }

  private executeChargeAttack(f: FighterState): void {
    if (this.elapsed < f.nextAttackAllowedTime) return;
    if (f.characterId === 'volt' && f.voltEnergy < 20) return;
    const w = WEAPONS[f.weaponId];
    const rel = f.imaginationReleased;
    const isRanged = isRangedNormalAttack(f);
    f.imagination = Math.max(0, f.imagination - getProgImagCost(f, w.combat.chargeImagination));
    const chargeInterval = computeNormalAttackInterval(f, rel ? 0.28 : 0.22) * soulAttackRate(f);
    f.nextAttackAllowedTime = this.elapsed + chargeInterval;
    f.attackCooldown = chargeInterval;
    f.attackAnimTimer = 0.32;
    f.attackRecoveryTimer = rel ? 0.3 : 0.24;
    if (isRanged) {
      f.rangedAttackSlowTimer = Math.max(f.rangedAttackSlowTimer, f.attackAnimTimer + RANGED_POST_ATTACK_SLOW_SEC);
    }
    f.skillGlowTimer = 0.45;
    f.combatLockTimer = Math.max(f.combatLockTimer, 2.5);

    const attackId = `chg_${this.nextAttackId++}`;
    const baseAngle = Math.atan2(f.facingZ, f.facingX);

    switch (f.weaponId) {
      case 'chemkit': {
        // CHEMIST Charge Attack: 「濃縮試薬」 — faster, larger hitbox, 3.0m AoE burst & trace upgrade!
        const palette: ChemReagentKind[] = ['red', 'blue', 'green'];
        const chemKind = f.chemFormula[0] ?? palette[f.chemLastColorIdx % 3];
        f.chemLastColorIdx = (f.chemLastColorIdx + 1) % 3;
        const col = this.getChemColor(chemKind);
        this.spawnProjectile(
          f,
          'chem_heavy',
          f.facingX,
          f.facingZ,
          24.5,
          0.78,
          Math.round(w.combat.chargeDamage * (f.chemInLab ? 1.3 : 1.0)),
          9.5,
          0.62,
          false,
          true,
          col,
          attackId,
          false,
          0,
          { deflectable: true, chemKind }
        );
        break;
      }
      case 'toymousetrap': {
        // MOUSETRAP Charge Attack: 「ジャンボバネ捕り」 — heavy spring trap bursting in 2.2m AoE + slow
        const mindMult = 1 + f.mousetrapMindStacks * 0.06;
        this.spawnProjectile(
          f,
          'mousetrap_heavy',
          f.facingX,
          f.facingZ,
          19.0,
          0.52,
          Math.round(w.combat.chargeDamage * mindMult),
          9.0,
          0.58,
          false,
          true,
          0xf97316,
          attackId,
          false,
          0,
          { deflectable: true, slowDuration: 1.2, slowFactor: 0.72 }
        );
        break;
      }
      case 'redbutton': {
        // SWITCH Charge Attack: 「オーバーロードパルス」 — piercing cyan-red bolt that remotely triggers own devices it passes!
        this.spawnProjectile(
          f,
          'switch_pulse',
          f.facingX,
          f.facingZ,
          23.5,
          0.54,
          w.combat.chargeDamage,
          9.5,
          0.58,
          true,
          true,
          0x22d3ee,
          attackId,
          false,
          0,
          { maxPierceHits: 2 }
        );
        break;
      }
      case 'slimejar': {
        // SLIME Charge Attack: 「スライムハンマー」 — giant slime hammer slam ahead (3.2m AoE + knockback + 粘着性+1)
        const bx = this.clampArena(f.x + f.facingX * 2.8);
        const bz = this.clampArena(f.z + f.facingZ * 2.8);
        this.emit('slash', {
          x: bx,
          z: bz,
          angle: baseAngle,
          radius: 3.2,
          arc: Math.PI * 2,
          color: 0xf472b6,
          weaponId: 'slimejar',
          isHeavy: true,
        });
        for (const other of this.fighters) {
          if (!other.alive || other.id === f.id || other.team === f.team) continue;
          const dx = other.x - bx;
          const dz = other.z - bz;
          const d = Math.hypot(dx, dz);
          if (d <= 3.2 + other.radius) {
            const len = d || 1;
            const landed = this.applyDamage(other, f, w.combat.chargeDamage, (dx / len) * 12.5, (dz / len) * 12.5, 0xf472b6, true, {
              attackId,
              hitStopTier: 'heavy',
            });
            if (landed) this.applySlimeStickyStack(other, 1);
          }
        }
        this.cameraShake = Math.max(this.cameraShake, 0.25);
        break;
      }
      case 'blankcards': {
        // CARD MAKER Charge Attack: 「試作品 — PROTOTYPE」 — faster, larger hitbox & tracking trajectory
        const elems: CardElementKind[] = ['fire', 'water', 'electric', 'ice'];
        const el = elems[Math.floor(Math.random() * elems.length)];
        this.spawnProjectile(
          f,
          'card_proto',
          f.facingX,
          f.facingZ,
          26.5,
          0.78,
          w.combat.chargeDamage,
          9.5,
          0.66,
          false,
          true,
          this.getCardElementColor(el),
          attackId,
          false,
          0,
          { deflectable: true, homing: true, cardElement: el, cardEffect: el === 'ice' ? 'slow' : 'knockback' }
        );
        break;
      }
      case 'deckcase': {
        // DUELIST Charge Attack: 「生贄 — SACRIFICE」 — consumes 1 own summoned monster for a 36-dmg piercing wave + 2 Mana!
        const sacIdx = this.summons.findIndex((s) => s.ownerId === f.id && (s.kind === 'duel_monster' || s.kind === 'duel_legend'));
        const hasSac = sacIdx >= 0;
        if (hasSac) {
          this.summons.splice(sacIdx, 1);
          f.duelistMana = Math.min(10, f.duelistMana + 2.0);
        }
        this.spawnProjectile(
          f,
          'duel_sacrifice',
          f.facingX,
          f.facingZ,
          hasSac ? 25.0 : 21.0,
          hasSac ? 0.68 : 0.50,
          hasSac ? 36 : 22,
          hasSac ? 13.0 : 8.5,
          0.60,
          hasSac,
          true,
          hasSac ? 0xdc2626 : 0xeab308,
          attackId,
          false,
          0,
          { maxPierceHits: hasSac ? 3 : 1 }
        );
        break;
      }
      case 'kineticsneaker': {
        // STRIDER Charge Attack: 「DROP KICK」 — flying double-foot kick lunge with high dmg, strong smooth KB, and short landing recovery!
        f.striderDropKickTimer = 0.26;
        f.striderDropKickDirX = f.facingX;
        f.striderDropKickDirZ = f.facingZ;
        f.striderDropKickHitIds.clear();
        f.vy = Math.max(f.vy, 5.2);
        this.emit('dash', { fighterId: f.id, x: f.x, z: f.z, dirX: f.facingX, dirZ: f.facingZ, color: 0xf97316 });
        break;
      }
      case 'drinkbottle': {
        // DRINKER Charge Attack: 「SHAKE」 — scales smoothly up to 1.5s charge (max DMG 32, wider hitbox, longer range 12..17m)
        const chargeRatio = Math.max(0.15, Math.min(1.0, f.chargeTimer / 1.5));
        const dA = f.drinkerActiveMix ? f.drinkerActiveMix[0] : f.drinkerActiveDrink;
        const dB = f.drinkerActiveMix ? f.drinkerActiveMix[1] : null;
        const prof = resolveDrinkProfile(dA, dB);
        const dmg = Math.round(14 + 18 * chargeRatio); // 14..32
        const range = 12.0 + 5.0 * chargeRatio; // 12m..17m
        const radius = 0.62 + 0.36 * chargeRatio; // wider pressurized blast
        const speed = 24.0;
        const life = range / speed;
        const kb = (10.5 + 4.5 * chargeRatio) * prof.knockbackMult;
        this.spawnProjectile(
          f,
          'drink_blast',
          f.facingX,
          f.facingZ,
          speed,
          radius,
          dmg,
          kb,
          life,
          chargeRatio >= 0.7,
          true,
          prof.colorHex,
          attackId,
          false,
          0,
          {
            deflectable: false,
            maxPierceHits: chargeRatio >= 0.7 ? 3 : 1,
            bouncesLeft: prof.bounces,
            wallBounceable: prof.bounces > 0,
            drinkA: dA,
            drinkB: dB,
            drinkSecondaryColor: prof.secondaryHex,
          }
        );
        this.emit('slash', {
          x: f.x + f.facingX * 1.1,
          z: f.z + f.facingZ * 1.1,
          angle: Math.atan2(f.facingZ, f.facingX),
          radius: 1.8 + chargeRatio * 1.2,
          arc: 1.4,
          color: prof.colorHex,
          weaponId: 'drinkbottle',
          isHeavy: chargeRatio >= 0.65,
        });
        break;
      }
      case 'chalk': {
        // CHALK Charge Attack: 「黒板消し」 — giant blackboard eraser swing (max charge 1.2s, max DMG 32, 1.5x vs deployables + lingering chalk dust cloud!)
        const chargeRatio = Math.max(0.25, Math.min(1.0, f.chargeTimer / 1.2));
        const dmg = Math.round(14 + 18 * chargeRatio); // 14..32
        const deployDmg = Math.round(dmg * 1.5); // 1.5x damage to enemy deployables/constructs/traps/chalk shapes
        const radius = 3.2 + 0.9 * chargeRatio;
        const cx = this.clampArena(f.x + f.facingX * 1.5);
        const cz = this.clampArena(f.z + f.facingZ * 1.5);
        this.performMeleeArc(f, radius, 2.35, dmg, 12.0 + 4.0 * chargeRatio, 0xf8fafc, true, attackId);
        // Apply 1.5x durability damage to enemy deployables in swing arc!
        this.damageEnemyDeployablesInRadius(f, cx, cz, radius, deployDmg);
        // Spawn lingering chalk dust cloud (3.2s) that partially conceals CHALK so CHALK can draw new shapes safely!
        this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'chalk_dust_cloud'));
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: 'chalk_dust_cloud',
          x: cx,
          z: cz,
          dirX: 0,
          dirZ: 1,
          radius: 3.8,
          life: 3.2,
          maxLife: 3.2,
          tickTimer: 0,
          phase: 0,
          color: 0xf8fafc,
        });
        f.chalkStealthTimer = Math.max(f.chalkStealthTimer, 1.6);
        break;
      }
      case 'flipphone': {
        // Charge Attack: 「着信中」 — 4m wide radio wave pulse (max charge 1.2s, max DMG 25, outward knockback + registers hit enemies!)
        const chargeRatio = Math.max(0.25, Math.min(1.0, f.chargeTimer / 1.2));
        const dmg = Math.max(1, Math.round(5 + 20 * chargeRatio)); // 10..25 (min charge 0.25 -> 10, max charge 1.0 -> 25)
        const pulseRadius = 4.0;
        this.emit('slash', {
          x: f.x,
          z: f.z,
          angle: 0,
          radius: pulseRadius,
          arc: Math.PI * 2,
          color: 0x84cc16,
          weaponId: 'flipphone',
          isHeavy: true,
        });
        for (const other of this.fighters) {
          if (!other.alive || other.id === f.id || other.team === f.team) continue;
          const dx = other.x - f.x;
          const dz = other.z - f.z;
          const d = Math.hypot(dx, dz);
          if (d <= pulseRadius + other.radius) {
            const len = d || 1;
            const kb = 12.0 + 4.5 * chargeRatio;
            const landed = this.applyDamage(other, f, dmg, (dx / len) * kb, (dz / len) * kb, 0xe11d48, true, {
              attackId,
              hitStopTier: 'heavy',
              isMelee: false,
            });
            if (landed) {
              this.registerRenContact(f, other.id);
            }
          }
        }
        break;
      }
      case 'starchart': {this.asterShot(f,true,attackId,1);break;}
      case 'capcase': {this.collectorShot(f,true,attackId,1);break;}
      case 'usbdrive': {this.spawnProjectile(f,'digital_burst',f.facingX,f.facingZ,25,.65,25,5,16/25,false,true,0x38bdf8,attackId,false);break;}
      case 'broomstick': {const spend=Math.min(25,f.dustGauge);f.dustGauge-=spend;this.spawnProjectile(f,'digital_burst',f.facingX,f.facingZ,22,.55+spend*.012,Math.round(12+16*spend/25),6,13/22,false,true,0xb99a55,attackId,false);break;}
      case 'glitchcart': { this.bugShot(f,true,attackId,1); break; }
      case 'powerbank': {
        f.voltEnergy=Math.max(0,f.voltEnergy-20);
        this.spawnProjectile(f,'switch_laser',f.facingX,f.facingZ,30,0.55,Math.round(36*(f.voltOverdrive>0?1.15:1)),10,0.6,false,true,0xfacc15,attackId);
        break;
      }
      case 'stellarlantern': {
        // LIGHTBEARER Charge Attack: 「SUNLIGHT」 (max 1.5s charge, max 32 dmg, radius 2.4..4.5m, up to 15% luminance cost, smooth outward knockback)
        const chargeRatio = Math.max(0.25, Math.min(1.0, f.chargeTimer / 1.5));
        const lumCost = Math.round(15 * chargeRatio);
        const effLum = Math.min(100, f.lbLuminance);
        if (!(this.sandboxInfinite && f.isPlayer)) {
          f.lbLuminance = Math.max(0, f.lbLuminance - lumCost);
        }
        const lumMult = 0.8 + 0.25 * (effLum / 100);
        const relMult = f.lbInLastSun ? 1.2 : 1.0;
        const dmg = Math.max(10, Math.round((12 + 20 * chargeRatio) * lumMult * relMult));
        const waveRadius = 2.4 + 2.1 * chargeRatio; // up to 4.5m
        this.emit('slash', {
          x: f.x,
          z: f.z,
          angle: 0,
          radius: waveRadius,
          arc: Math.PI * 2,
          color: 0xffd84d,
          weaponId: 'stellarlantern',
          isHeavy: true,
        });
        this.emit('lb_sfx', { fighterId: f.id, kind: 'chime', isPlayer: f.isPlayer });
        for (const other of this.fighters) {
          if (!other.alive || other.id === f.id || other.team === f.team) continue;
          const dx = other.x - f.x;
          const dz = other.z - f.z;
          const d = Math.hypot(dx, dz);
          if (d <= waveRadius + other.radius) {
            const len = d || 1;
            const kb = 11.5 + 6.0 * chargeRatio;
            this.applyDamage(other, f, dmg, (dx / len) * kb, (dz / len) * kb, 0xffd84d, true, {
              attackId,
              hitStopTier: 'heavy',
              isMelee: false,
            });
          }
        }
        break;
      }
      case 'toolbox': {
        // CRUSHER Charge Attack: 「装甲破壊」 — giant drill thrust ignoring 50% enemy DR, 2x vs buildings/machines, high TITAN part dmg
        const structMult = f.imaginationReleased ? 2.7 : 2.0;
        this.spawnProjectile(
          f,
          'crusher_drill',
          f.facingX,
          f.facingZ,
          22.0,
          0.92,
          w.combat.chargeDamage,
          13.5,
          0.34,
          true,
          false,
          0xef4444,
          attackId,
          false,
          0,
          { structDmgMult: structMult, armorPiercePct: 0.5, titanPartDmgMult: 1.8 }
        );
        this.cameraShake = Math.max(this.cameraShake, 0.26);
        break;
      }
      case 'fishbowl': {
        // AQUARIUM Charge Attack: 「アクアバースト」 — 23 dmg water sphere bursting in 2.2m AoE (does NOT consume fish stacks)
        this.spawnProjectile(
          f,
          'aqua_burst',
          f.facingX,
          f.facingZ,
          18.5,
          0.58,
          w.combat.chargeDamage,
          9.5,
          0.56,
          false,
          true,
          0x38bdf8,
          attackId,
          false,
          0,
          { deflectable: true }
        );
        break;
      }
      case 'phone': {
        this.executeReiChargeAttack(f, attackId, baseAngle);
        break;
      }
      case 'umbrella': {
        this.performMeleeArc(f, rel ? 5.2 : 4.4, Math.PI * 2, w.combat.chargeDamage, 15.0, 0x93c5fd, true, attackId, 'heavy');
        if (rel) {
          this.spawnProjectile(f, 'water_wave', f.facingX, f.facingZ, 23, 1.1, 16, 10, 0.6, true, true, 0x38bdf8, attackId, false);
        }
        break;
      }
      case 'stopsign': {
        this.performMeleeArc(f, rel ? 6.0 : 5.2, Math.PI * 2, w.combat.chargeDamage, 19.0, 0xfb7185, true, attackId, 'heavy', rel ? 1.5 : 0.8);
        this.cameraShake = Math.max(this.cameraShake, 0.45);
        break;
      }
      case 'paintbrush': {
        const colors = [0xc084fc, 0x38bdf8, 0xf472b6, 0xfbbf24, 0x34d399];
        for (let i = 0; i < 5; i++) {
          const offset = (i - 2) * 0.16;
          const a = baseAngle + offset;
          this.spawnProjectile(
            f, 'ink', Math.cos(a), Math.sin(a), 20, 0.42, w.combat.chargeDamage, 6.5, 0.8, false, true, colors[i], attackId, false
          );
        }
        if (rel) {
          this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: 'paint_puddle',
            x: this.clampArena(f.x + f.facingX * 6.0),
            z: this.clampArena(f.z + f.facingZ * 6.0),
            dirX: f.facingX,
            dirZ: f.facingZ,
            radius: 3.4,
            life: 4.0,
            maxLife: 4.0,
            tickTimer: 0.2,
            phase: 0,
            color: 0xf472b6,
          });
        }
        break;
      }
      case 'railway': {
        this.spawnProjectile(
          f, 'train_express', f.facingX, f.facingZ, 28, 0.85, w.combat.chargeDamage, 14.0, 1.35, true, false, 0xfde047, attackId, false
        );
        break;
      }
      case 'enigma': {
        const possessed = f.unknownPossessedTimer > 0;
        if (possessed) {
          f.imagination = Math.max(0, f.imagination - 12);
          const nullMult = f.imaginationNullTimer > 0 ? 0.55 : 1.0;
          this.performMeleeArc(f, 5.2, 2.4, Math.round(36 * nullMult), 22.0, 0xdc2626, true, attackId, 'heavy', 0, false);
        } else {
          // Pure physical heavy strike (0 imag)
          this.performMeleeArc(f, 3.8, 1.9, 24, 18.0, 0x93c5fd, true, attackId, 'heavy', 0, true);
        }
        break;
      }
      case 'eraser': {
        if (f.nullForm === 'blade') {
          const mult = this.consumeNullFatigue(f, 'blade');
          f.nullManifestKind = 'blade';
          f.nullManifestTimer = 0.45;
          this.performMeleeArc(f, 4.8, 2.6, Math.max(5, Math.round(28 * mult)), 13.0, 0xf8fafc, true, attackId, 'heavy');
        } else if (f.nullForm === 'shot') {
          const mult = this.consumeNullFatigue(f, 'shot');
          f.nullManifestKind = 'shot';
          f.nullManifestTimer = 0.45;
          const life = 0.95 * (0.35 + 0.65 * mult);
          this.spawnProjectile(
            f, 'null_shot', f.facingX, f.facingZ, 27, 0.62, Math.max(5, Math.round(26 * mult)), 10.0, life, true, true, 0xf8fafc, attackId, false, 0,
            { cracked: mult <= 0.4 }
          );
        } else {
          const mult = this.consumeNullFatigue(f, 'fist');
          f.nullManifestKind = 'fist';
          f.nullManifestTimer = 0.45;
          this.performMeleeArc(f, 3.5, 1.6, Math.max(6, Math.round(34 * mult)), 19.0 * (0.5 + 0.5 * mult), 0xf8fafc, true, attackId, 'heavy');
        }
        break;
      }
      case 'handmirror': {
        const bounces = (rel ? 3 : 2)+(hasSoul(f,'mirbounce')?1:0);
        this.spawnProjectile(
          f, 'prism_beam', f.facingX, f.facingZ, 30, 0.48, w.combat.chargeDamage, 9.0, 0.92, true, true, 0x38bdf8, attackId, false, 0,
          { bouncesLeft: bounces, reflectedCloneIds: new Set<string>(), isMimic: false }
        );
        break;
      }
      case 'mouse': {
        // CLICK Charge: 「SELECT AREA」 — 6m x 6m rectangle dealing 22 dmg & marking up to 3 enemies as Selected for 5s!
        const castDist = this.resolveCastDist(f, 5.2, 1.5, 7.5);
        const tx = this.clampArena(f.x + f.facingX * castDist);
        const tz = this.clampArena(f.z + f.facingZ * castDist);
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: 'click_select',
          x: tx,
          z: tz,
          dirX: f.facingX,
          dirZ: f.facingZ,
          radius: 4.2,
          width: 6.0,
          depth: 6.0,
          life: 0.22,
          maxLife: 0.22,
          tickTimer: w.combat.chargeDamage,
          phase: 1,
          color: 0x22d3ee,
        });
        break;
      }
      case 'laptop': {
        const qualityMode = f.progChaos <= 20;
        const spread = qualityMode ? 0.14 : 0.2;
        const spd = qualityMode ? 30 : 27;
        const dmg = Math.round(w.combat.chargeDamage * (qualityMode ? 1.15 : 1.0));
        for (const off of [-spread, 0, spread]) {
          const a = baseAngle + off;
          this.spawnProjectile(
            f, 'code_pierce', Math.cos(a), Math.sin(a), spd, 0.42, dmg, 7.5, 0.82, true, true, off === 0 ? 0x38bdf8 : 0xa3e635, attackId, false
          );
        }
        break;
      }
      case 'glasses': {
        const nullMult = f.imaginationNullTimer > 0 ? 0.55 : 1.0;
        const noGlasses = f.editorGlassesLostTimer > 0;
        const hits = this.performMeleeArc(
          f,
          noGlasses ? 2.6 : 4.9,
          2.5,
          Math.max(6, Math.round(w.combat.chargeDamage * nullMult)),
          14.5,
          0xf43f5e,
          true,
          attackId,
          'heavy'
        );
        this.emit('editor_pitch_slash', { fighterId: f.id, isPlayer: f.isPlayer, pitchMult: 1.75 });
        if (hits > 0) this.awardEditorEngagement(f, 1, 0);
        break;
      }
      case 'catheadband': {
        this.performMeleeArc(
          f,
          f.cattiaInSecondCat ? 4.8 : 4.3,
          2.25,
          w.combat.chargeDamage,
          12.0,
          0x93c5fd,
          true,
          attackId,
          'heavy'
        );
        this.spawnProjectile(
          f,
          'cat_claw_wave',
          f.facingX,
          f.facingZ,
          24.0,
          0.58,
          14,
          7.0,
          0.42,
          true,
          true,
          0xfef3c7,
          `${attackId}_w`,
          false
        );
        this.emit('cattia_sfx', { kind: 'scratch', step: 2, isPlayer: f.isPlayer });
        break;
      }
      case 'flipbook': {
        const od = f.animOverdriveTimer > 0;
        f.animSquashTimer = 0.34;
        const hits = this.performMeleeArc(
          f,
          4.4 * (od ? 1.2 : 1.0),
          2.25,
          Math.round(w.combat.chargeDamage * (od ? 1.2 : 1.0)),
          13.0,
          0xfacc15,
          true,
          attackId,
          'heavy'
        );
        if (hits > 0) f.animFrameGauge = Math.min(100, f.animFrameGauge + 18);
        this.emit('creative_sfx', { kind: 'anim_flip', isPlayer: f.isPlayer });
        break;
      }
      case 'headphones': {
        const beat=evaluateMusicBeat(this.elapsed,f.musicBpm,f.musicInLiveStage||f.musicGenre===3);this.musicBeatCombo(f,beat.rating);f.musicLastRating=beat.rating;f.musicLastRatingTimer=1.1;
        this.spawnProjectile(f,'music_note',f.facingX,f.facingZ,24,1.3,Math.round(32*beat.mult),7,18/24,true,false,0x22d3ee,attackId,false,0,{maxPierceHits:8,beatRating:beat.rating});
        this.emit('creative_sfx',{kind:'music_note',rating:beat.rating,isPlayer:f.isPlayer});break;
      }
      case 'blocks': {
        const inTitan = f.constTitanTimer > 0;
        const titanDmg = f.constTitanParts.rightArm.broken ? 17 : 34;
        if (inTitan) {
          this.applySafeForwardLunge(f, 0.45);
        }
        this.performMeleeArc(
          f,
          inTitan ? 5.8 : 4.8,
          2.35,
          inTitan ? titanDmg : w.combat.chargeDamage,
          15.5,
          inTitan ? 0xfacc15 : 0xf97316,
          true,
          attackId,
          'heavy'
        );
        this.emit('creative_sfx', { kind: 'block_build', isPlayer: f.isPlayer });
        break;
      }
      case 'bowling': {
        const inLane = f.bowlerInMyLane;
        const isTurkey = f.bowlerNextBonus === 'turkey';
        const isStrike = f.bowlerNextBonus === 'strike';
        const dmg = Math.round(w.combat.chargeDamage * (isTurkey ? 1.35 : isStrike ? 1.3 : 1.0) * (inLane ? 1.15 : 1.0));
        if (isTurkey) {
          f.bowlerNextBonus = 'none';
          f.bowlerStrikeStreak = 0;
        } else if (isStrike) {
          f.bowlerNextBonus = 'none';
        }
        const hasPins = this.getBowlerPinCount(f.id) > 0;
        if (hasPins) this.registerBowlerFrameThrow(f);
        const speed = 15.0 * (inLane ? 1.3 : 1.0);
        const bounces = (inLane ? 2 : f.resonanceKind === 'custom_alley' && f.resonanceBuffTimer > 0 ? 2 : 0)+(hasSoul(f,'bowlbounce')?1:0);
        this.spawnProjectile(
          f,
          isTurkey ? 'bowling_giant' : 'bowling_ball',
          f.facingX,
          f.facingZ,
          speed,
          isTurkey ? 1.15 : 0.72,
          dmg,
          isTurkey ? 16.5 : 12.5,
          1.75,
          true,
          true,
          isTurkey ? 0xfacc15 : 0xf97316,
          attackId,
          false,
          0,
          {
            maxPierceHits: 3,
            pierceDmgDecay: 0.8,
            bouncesLeft: bounces,
            wallBounceable: bounces > 0,
            isBowlerFrameThrow: hasPins,
            isBowlerTurkey: isTurkey,
            perEnemyHitCooldown: {},
            spinAngle: 0,
          }
        );
        this.emit('time_strike_sfx', { kind: 'bowling_roll', isPlayer: f.isPlayer });
        break;
      }
      case 'pocketwatch': {
        const step = f.chronosHandStep;
        const range = step === 0 ? 4.0 : step === 1 ? 4.8 : 5.6;
        const arc = step === 0 ? 1.9 : step === 1 ? 2.6 : 1.0;
        const midnightReady = f.chronosClockHours >= bellRequirement(f);
        const hitCount = this.performMeleeArc(
          f,
          range,
          arc,
          w.combat.chargeDamage,
          13.0,
          0xfacc15,
          true,
          attackId,
          'heavy',
          0,
          false,
          true
        );
        if (midnightReady) {
          this.triggerChronosMidnightBell(f, attackId);
        } else if (hitCount > 0) {
          f.chronosClockHours = Math.min(f.imaginationReleased?24:12, f.chronosClockHours + 3);
        }
        this.emit('time_strike_sfx', { kind: 'clock_tick', handStep: step, isPlayer: f.isPlayer });
        f.chronosHandStep = ((step + 1) % 3) as 0 | 1 | 2;
        break;
      }
    }
  }

  private executeSkill1(f: FighterState): void {
    if (!this.canUseSkill1(f)) return;
    if(f.characterId==='aster'&&this.canRecastAsterOrb(f)){this.asterSplit(f);return;}
    if(f.characterId==='bug'){this.bugClip(f);return;}
    if (f.weaponId === 'catheadband') {
      const feintProj = this.getCattiaFeintProjectile(f);
      if (feintProj) {
        this.executeCattiaFeintLeap(f, feintProj);
        return;
      }
    }
    if (f.weaponId === 'mouse') {
      this.openClickContextMenu(f);
      return;
    }
    if (f.weaponId === 'chemkit') {
      // CHEMIST Skill 1 「調合」: opens non-pausing reagent picker (2 reagents, or 3 in Dream Lab); CD & imagination consumed on completion!
      if (f.chemMenuTimer > 0) {
        f.chemMenuTimer = 0;
        f.chemMixBuffer = [];
      } else {
        f.chemMenuTimer = 5.5;
        f.chemMixBuffer = [];
      }
      return;
    }
    if (f.weaponId === 'chalk') {
      // CHALK Skill 1 「ここから先は通行禁止」: toggles freehand line drawing mode (CD & chalk 15 consumed only on valid commit!)
      if (f.chalkDrawMode === 'line') {
        f.chalkDrawMode = 'none';
      } else if (f.chalkInBlackboardWorld || f.chalkAmount >= (hasSoul(f,'chalkregen')?10:15)) {
        f.chalkDrawMode = 'line';
      }
      return;
    }
    if (f.weaponId === 'stellarlantern' && f.lbLanternDeployed && !f.lbLanternRecalling) {
      // LIGHTBEARER Skill 1 Recall: smoothly returns lantern to hand with NO extra luminance or cooldown!
      f.lbLanternRecalling = true;
      f.lbLanternRecallStartX = f.lbLanternX;
      f.lbLanternRecallStartZ = f.lbLanternZ;
      f.lbLanternRecallProgress = 0;
      this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'lb_light_aura'));
      this.emit('lb_sfx', { fighterId: f.id, kind: 'chime', isPlayer: f.isPlayer });
      return;
    }
    const w = WEAPONS[f.weaponId];
    const rel = f.imaginationReleased;
    f.imagination = Math.max(0, f.imagination - (f.characterId==='mousetrap'&&f.mousetrapSelectedTrap==='dummy'?3:getEffectiveImagCost(f, w.combat.skill1Imagination)));
    // Duration skills lock via skill1PendingCd and start full CD after effect ends; instant skills lock CD immediately!
    const isDurationS1 = f.weaponId === 'umbrella' || f.weaponId === 'enigma' || f.weaponId === 'eraser' || f.weaponId === 'catheadband';
    if (isDurationS1) {
      f.skill1PendingCd = true;
      f.skill1Cooldown = 0;
    } else {
      f.skill1PendingCd = false;
      f.skill1Cooldown = ['starchart','capcase','usbdrive','broomstick','toymousetrap','headphones','fishbowl','pocketwatch'].includes(f.weaponId) ? w.combat.skill1Cooldown : Math.max(MIN_SKILL_COOLDOWN, w.combat.skill1Cooldown);
    }
    f.skillGlowTimer = 0.85;
    f.attackAnimTimer = 0.35;
    f.combatLockTimer = Math.max(f.combatLockTimer, 2.2);

    const attackId = `s1_${this.nextAttackId++}`;
    this.emit('skill', { fighterId: f.id, weaponId: f.weaponId, slot: 1, x: f.x, z: f.z, color: w.colorHex });
    if (f.isPlayer && Math.random() < 0.65) {
      this.emitBanter(f, 'skill', false, 0);
    }

    switch (f.weaponId) {
      case 'starchart': {this.asterStarShot(f);break;}
      case 'capcase': {this.collectorToss(f,attackId);break;}
      case 'usbdrive': {const t=this.patchAlly(f,8);const wasBug=!!t&&t.bugHitboxTimer>0;if(t&&this.patchClean(t,false)){f.patchPoints-=15;if(wasBug&&t.bugHitboxTimer<=0)this.resonanceBugClean(f,t);if(hasSoul(f,'patchheal'))t.hp=Math.min(t.maxHp,t.hp+8);this.newSpecialZone(f,'patch_scan',t.x,t.z,1.4,.45,0x38bdf8);}else{f.skill1Cooldown=0;f.imagination=Math.min(f.maxImagination,f.imagination+getEffectiveImagCost(f,w.combat.skill1Imagination));}break;}
      case 'broomstick': {const radius=(rel?7:5)+(hasSoul(f,'broomclean')?1:0);this.broomClean(f,radius,4);this.emit('slash',{x:f.x,z:f.z,angle:0,radius,arc:Math.PI*2,color:0x34d399,weaponId:f.weaponId,isHeavy:false});break;}
      case 'phone': {
        // Game Sword Manifestation — released materializes wider dual-blade + energy wave!
        this.performMeleeArc(f, rel ? 6.4 : 5.4, rel ? 2.9 : 2.3, rel ? 34 : 30, 14.0, 0x38bdf8, true, attackId, 'heavy');
        if (rel) {
          this.spawnProjectile(
            f, 'digital_burst', f.facingX, f.facingZ, 28, 0.85, 22, 12.0, 0.85, true, true, 0x38bdf8, attackId, false
          );
        }
        f.vx += f.facingX * 8;
        f.vz += f.facingZ * 8;
        break;
      }
      case 'umbrella': {
        // Open Umbrella Guard/Reflect Shield — longer-duration guard (distinct from Universal Parry)
        f.parryTimer = hasSoul(f,'shiguard')?2:1.55;
        if (rel) {
          // Released UMBRELLA emits an opening water-pressure shockwave ring!
          this.performMeleeArc(f, 4.6, Math.PI * 2, 14, 15.0, 0x38bdf8, true, attackId, 'normal');
        }
        break;
      }
      case 'stopsign': {
        // Temporary Stop Field — stuns enemies in front
        const stopDist = this.resolveCastDist(f, 4.5, 1.2, 6.5);
        const zx = this.clampArena(f.x + f.facingX * stopDist);
        const zz = this.clampArena(f.z + f.facingZ * stopDist);
        const rad = (rel ? 5.4 : 4.4)+(hasSoul(f,'sigstop')?.8:0);
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: 'stop_field',
          x: zx,
          z: zz,
          dirX: f.facingX,
          dirZ: f.facingZ,
          radius: rad,
          life: rel ? 2.4 : 1.8,
          maxLife: rel ? 2.4 : 1.8,
          tickTimer: 0,
          phase: 0,
          color: 0xf43f5e,
        });
        for (const other of this.fighters) {
          if (!other.alive || other.id === f.id || other.team === f.team) continue;
          if (Math.hypot(other.x - zx, other.z - zz) <= rad) {
            if (other.stunImmunityTimer <= 0) {
              const dur = rel ? 1.8 : 1.4;
              other.stunTimer = Math.max(other.stunTimer, dur);
              other.stunImmunityTimer = dur + 1.8;
            }
            this.triggerSignalPassive(f);
            this.applyDamage(other, f, 14, 0, 0, 0xf43f5e, true, {
              attackId,
              hitStopTier: 'heavy',
              unparryable: true,
            });
          }
        }
        break;
      }
      case 'paintbrush': {
        // IROHA Skill 1: Paint explosion at target location applying visible Paint Mark + slow + lingering paint puddle
        const targetDist =
          f.autoAimTargetDist !== null
            ? Math.max(2.0, Math.min(10.5, f.autoAimTargetDist))
            : 6.5;
        const tx = this.clampArena(f.x + f.facingX * targetDist);
        const tz = this.clampArena(f.z + f.facingZ * targetDist);
        const radius = rel ? 4.4 : 3.5;
        const dmg = rel ? 24 : 18;
        const expAtkId = `iroha_s1_${this.nextAttackId++}`;
        for (const other of this.fighters) {
          if (!other.alive || other.id === f.id || other.team === f.team) continue;
          const dist = Math.hypot(other.x - tx, other.z - tz);
          if (dist <= radius + other.radius) {
            const dx = other.x - tx;
            const dz = other.z - tz;
            const len = Math.hypot(dx, dz) || 1;
            this.applyDamage(other, f, dmg, (dx / len) * 8.5, (dz / len) * 8.5, 0xe879f9, true, {
              attackId: expAtkId,
              hitStopTier: 'normal',
            });
            other.slowTimer = Math.max(other.slowTimer, rel ? 3.2 : 2.5);
            other.slowFactor = Math.min(other.slowFactor, 0.55);
            other.paintMarkTimer = Math.max(other.paintMarkTimer, (rel ? 6.0 : 5.0)+(hasSoul(f,'iromark')?2:0));
          }
        }
        // Leave a vibrant paint puddle at the blast site for Atelier passive & slow/DoT synergy
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: 'paint_puddle',
          x: tx,
          z: tz,
          dirX: f.facingX,
          dirZ: f.facingZ,
          radius: rel ? 4.0 : 3.2,
          life: (rel ? 5 : 4)+(hasSoul(f,'iropool')?2:0),
          maxLife: (rel ? 5 : 4)+(hasSoul(f,'iropool')?2:0),
          tickTimer: 0.35,
          phase: 0,
          color: rel ? 0xf472b6 : 0xc084fc,
        });
        this.emit('hit', {
          x: tx,
          y: 0.9,
          z: tz,
          color: 0xe879f9,
          isHeavy: true,
          damage: dmg,
          targetId: f.id,
          attackerId: f.id,
        });
        break;
      }
      case 'railway': {
        // Place railway track segment forward (longer glowing track when released)
        const len = (rel ? 16 : 11)+(hasSoul(f,'raillen')?3:0);
        const tx = this.clampArena(f.x + f.facingX * (len * 0.45));
        const tz = this.clampArena(f.z + f.facingZ * (len * 0.45));
        this.tracks.push({
          id: `track_${this.nextEntityId++}`,
          ownerId: f.id,
          x: tx,
          z: tz,
          dirX: f.facingX,
          dirZ: f.facingZ,
          length: len,
          width: rel ? 2.6 : 2.2,
          life: 14.0,
          maxLife: 14.0,
        });
        if (this.tracks.length > 8) this.tracks.shift();
        break;
      }
      case 'enigma': {
        // UNKNOWN Skill 1: 「空想上書き」 — Blue mini-cannon eroded by crimson-black soul -> piercing slow beam
        f.unknownCannonTimer = hasSoul(f,'unkcannon')?.16:.28;
        f.unknownCannonDirX = f.facingX;
        f.unknownCannonDirZ = f.facingZ;
        f.unknownCannonEnhanced = f.unknownPossessedTimer > 0;
        if (f.isPlayer) {
          if (f.unknownPossessedTimer > 0) {
            this.emitCustomBanter(f, '', '「もっとぶっ壊せ！！上書きしてやるよ！！」', '#dc2626', true);
          } else {
            this.emitCustomBanter(f, '「これくらいなら……」', '「そんな威力じゃ足りねぇよ！！」', '#3b82f6', true);
          }
        }
        break;
      }
      case 'eraser': {
        // NULL Skill 1: 「空想盾」 — Frontal white shield (distinct from universal parry); timely guard emits shockwave
        const mult = this.consumeNullFatigue(f, 'shield');
        f.nullShieldMaxTimer = hasSoul(f,'nullguard')?2:1.6;
        f.nullShieldTimer = f.nullShieldMaxTimer;
        f.nullShieldMaxHp = Math.max(14, Math.round((hasSoul(f,'nullshield')?85:70) * mult));
        f.nullShieldHp = f.nullShieldMaxHp;
        f.nullManifestKind = 'shield';
        f.nullManifestTimer = f.nullShieldMaxTimer;
        break;
      }
      case 'handmirror': {
        // MIRROR Skill 1: 「鏡像生成」 — Spawns 1 independent-HP mirror clone (8s) mimicking movement & normal attack
        const cloneDist = this.resolveCastDist(f, 5.8, 2.0, 7.5);
        const spawnPt = this.findSafePoint(f.x + f.facingX * cloneDist, f.z + f.facingZ * cloneDist, f.radius);
        // Replace oldest non-ult mirror clone if already active (clones never spawn clones)
        const existingIdx = this.summons.findIndex((s) => s.ownerId === f.id && s.kind === 'mirror_clone' && !s.isUltClone);
        if (existingIdx >= 0) this.summons.splice(existingIdx, 1);
        this.summons.push({
          id: `sum_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: 'mirror_clone',
          x: spawnPt.x,
          z: spawnPt.z,
          vx: 0,
          vz: 0,
          facingX: f.facingX,
          facingZ: f.facingZ,
          radius: 0.72,
          hp: 60,
          maxHp: 60,
          life: hasSoul(f,'mirclone')?11:8,
          maxLife: hasSoul(f,'mirclone')?11:8,
          color: 0xe2e8f0,
          attackCooldown: 0,
          telegraphTimer: 0,
          isUltClone: false,
          mimicQueue: [],
        });
        break;
      }
      case 'laptop': {
        // NORMAL PROGRAMMER Skill 1: 「バグ実装 — BUG IMPLEMENT」 (4m radius, 6s, 1.5s interval, CHAOS+20)
        f.progChaos = Math.min(100, f.progChaos + (hasSoul(f,'progchaos')?30:20));
        const mode = getProgBalanceMode(f.progChaos);
        const bugDist = this.resolveCastDist(f, 6.0, 1.5, 10.0);
        const bx = this.clampArena(f.x + f.facingX * bugDist);
        const bz = this.clampArena(f.z + f.facingZ * bugDist);
        // Cap max 2 simultaneous bug spaces per owner
        const myBugs = this.zones.filter((z) => z.ownerId === f.id && z.kind === 'bug_space');
        if (myBugs.length >= 2) {
          const oldestIdx = this.zones.indexOf(myBugs[0]);
          if (oldestIdx >= 0) this.zones.splice(oldestIdx, 1);
        }
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: 'bug_space',
          x: bx,
          z: bz,
          dirX: f.facingX,
          dirZ: f.facingZ,
          radius: hasSoul(f,'progzone')?5:4,
          life: 6.0,
          maxLife: 6.0,
          tickTimer: 0.25,
          phase: Math.floor(Math.random() * 5),
          color: mode === 'CHAOS' ? 0xef4444 : 0xa3e635,
          chaosMode: mode,
        });
        break;
      }
      case 'glasses': {
        // EDITOR Skill 1: 「カット — CUT」 — Rectangular edit box (width 3.4m, depth 5.0m), 6s temporary terrain cut (max 2)
        const cutDist = this.resolveCastDist(f, 4.2, 1.5, 6.5);
        const cx = this.clampArena(f.x + f.facingX * cutDist);
        const cz = this.clampArena(f.z + f.facingZ * cutDist);
        const cutW = 3.4;
        const cutD = 5.0;

        // Cap simultaneous cuts per owner to 2
        const myCuts = this.zones.filter((z) => z.ownerId === f.id && z.kind === 'editor_cut_zone');
        if (myCuts.length >= 2) {
          const oldest = myCuts[0];
          const idx = this.zones.indexOf(oldest);
          if (idx >= 0) this.zones.splice(idx, 1);
          this.pushFightersOutOfRestoredCut(oldest);
        }

        // Check if cut box overlaps a static obstacle/wall or enemy wall -> cut rock/wall!
        const overlapsStatic = this.pointHitsStaticObstacle(cx, cz, 2.1);
        let overlapsEnemyWall = false;
        for (const wl of this.walls) {
          if (wl.ownerId !== f.id && Math.hypot(wl.x - cx, wl.z - cz) <= 3.4) {
            wl.hp -= 55;
            overlapsEnemyWall = true;
          }
        }
        // Heavy damage to enemy summons inside cut rectangle
        for (let si = this.summons.length - 1; si >= 0; si--) {
          const s = this.summons[si];
          if (!s || s.ownerId === f.id) continue;
          if (Math.hypot(s.x - cx, s.z - cz) <= 3.3 + s.radius) {
            this.damageSummon(s, f, 45, 0xa855f7, true);
          }
        }

        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: 'editor_cut_zone',
          x: cx,
          z: cz,
          dirX: f.facingX,
          dirZ: f.facingZ,
          radius: 2.6,
          width: cutW,
          depth: cutD,
          life: hasSoul(f,'edcut')?8:6,
          maxLife: hasSoul(f,'edcut')?8:6,
          tickTimer: 0,
          phase: overlapsStatic || overlapsEnemyWall ? 1 : 0,
          color: 0xa855f7,
        });

        // Launch cut terrain slice or giant cut rock forward
        if (overlapsStatic || overlapsEnemyWall) {
          this.spawnProjectile(
            f,
            'cut_rock',
            f.facingX,
            f.facingZ,
            20,
            1.15,
            30,
            15.5,
            0.95,
            true,
            false,
            0xf43f5e,
            attackId,
            false,
            0,
            undefined,
            { x: cx, z: cz }
          );
        } else {
          this.spawnProjectile(
            f,
            'cut_ground',
            f.facingX,
            f.facingZ,
            24,
            0.85,
            22,
            11.0,
            0.8,
            true,
            true,
            0xa855f7,
            attackId,
            false,
            0,
            undefined,
            { x: cx, z: cz }
          );
        }
        break;
      }
      case 'catheadband': {
        // CATTIA Skill 1: 「しっぽフェイント — TAIL FEINT」 — 12m cat phantom dealing 15 dmg + 1.5s decoy, 2.0s recast to leap to phantom
        this.projectiles = this.projectiles.filter((pr) => !(pr.ownerId === f.id && pr.kind === 'cat_feint'));
        this.spawnProjectile(
          f,
          'cat_feint',
          f.facingX,
          f.facingZ,
          20.0,
          0.65,
          15,
          6.5,
          2.05,
          true,
          true,
          0x93c5fd,
          attackId,
          false,
          0,
          { maxPierceHits: 2, maxTravelDist: hasSoul(f,'catfeint')?15:12 }
        );
        const spawnedFeint = this.projectiles[this.projectiles.length - 1];
        f.cattiaFeintProjId = spawnedFeint ? spawnedFeint.id : null;
        f.cattiaFeintRecastTimer = spawnedFeint ? (hasSoul(f,'catfeint')?2.5:2) : 0;
        f.cattiaSoulWord = 'こっちだよ♪';
        f.cattiaSoulWordTimer = 1.8;
        this.emit('cattia_sfx', { kind: 'meow', pitch: 1.25, isPlayer: f.isPlayer });
        break;
      }
      case 'flipbook': {
        // ANIMATION Skill 1: 「中割り省略」 — instant blink up to 7m along aim direction with wall/stage collision, damaging enemies along path
        const startX = f.x;
        const startZ = f.z;
        const maxDist = hasSoul(f,'animdash')?8.5:7;
        const steps = 20;
        let curX = startX;
        let curZ = startZ;
        for (let s = 1; s <= steps; s++) {
          const nx = startX + f.facingX * ((maxDist * s) / steps);
          const nz = startZ + f.facingZ * ((maxDist * s) / steps);
          if (Math.abs(nx) > ARENA_HALF_SIZE - f.radius || Math.abs(nz) > ARENA_HALF_SIZE - f.radius) break;
          if (
            !this.isPointInEditorCut(nx, nz) &&
            (this.pointHitsStaticObstacle(nx, nz, f.radius * 0.92) || this.pointHitsAnyEnemyWall(nx, nz, f.radius * 0.92, f.id))
          ) {
            break;
          }
          curX = nx;
          curZ = nz;
        }
        const segDx = curX - startX;
        const segDz = curZ - startZ;
        const segLenSq = segDx * segDx + segDz * segDz;
        const odMult = f.animOverdriveTimer > 0 ? 1.2 : 1.0;
        const dmg = Math.round(22 * odMult);
        let hits = 0;
        for (const other of this.fighters) {
          if (!other.alive || other.id === f.id || other.team === f.team) continue;
          const t = segLenSq > 1e-4 ? Math.max(0, Math.min(1, ((other.x - startX) * segDx + (other.z - startZ) * segDz) / segLenSq)) : 0;
          const px = startX + segDx * t;
          const pz = startZ + segDz * t;
          if (Math.hypot(other.x - px, other.z - pz) <= 1.45 + other.radius) {
            if (
              this.applyDamage(other, f, dmg, f.facingX * 8.0, f.facingZ * 8.0, 0xfacc15, true, {
                attackId,
                hitStopTier: 'normal',
                isMelee: true,
              })
            ) {
              hits++;
            }
          }
        }
        f.x = curX;
        f.z = curZ;
        f.animSquashTimer = 0.25;
        if (hits > 0) f.animFrameGauge = Math.min(100, f.animFrameGauge + 18);
        this.emit('slash', {
          x: (startX + curX) * 0.5,
          z: (startZ + curZ) * 0.5,
          angle: Math.atan2(f.facingZ, f.facingX),
          radius: Math.max(2.2, Math.hypot(segDx, segDz) * 0.55),
          arc: 1.2,
          color: 0xfacc15,
          weaponId: 'flipbook',
          isHeavy: true,
        });
        this.emit('creative_sfx', { kind: 'anim_flip', isPlayer: f.isPlayer });
        break;
      }
      case 'headphones': {
        // MUSICIAN Skill 1: 「BASS BOOST」 — forward fan bass shockwave, damage + knockback + destroys small projectiles
        if(f.imaginationReleased)f.skill1Cooldown=5.25;
        const range = (f.fourHold1>=.4?5:10)+(hasSoul(f,'musicbass')?1.5:0);
        const arc = f.fourHold1>=.4?Math.PI*2:1.75;
        this.performMeleeArc(f, range, arc, f.fourHold1>=.4?24:30, 13.5, 0x22d3ee, true, attackId, 'normal', 0, false, false);
        // Destroy small enemy projectiles inside the forward fan cone
        const halfArc = arc * 0.52;
        for (let pi = this.projectiles.length - 1; pi >= 0; pi--) {
          const p = this.projectiles[pi];
          if (p.ownerId === f.id || p.unparryable || !p.reflectable) continue;
          const pOwner = this.fighters.find((ft) => ft.id === p.ownerId);
          if (pOwner && pOwner.team === f.team) continue;
          const dx = p.x - f.x;
          const dz = p.z - f.z;
          const d = Math.hypot(dx, dz);
          if (d <= range + p.radius) {
            const dot = (dx / (d || 1)) * f.facingX + (dz / (d || 1)) * f.facingZ;
            if (Math.acos(Math.max(-1, Math.min(1, dot))) <= halfArc) {
              this.emit('deflect', { fighterId: f.id, x: p.x, z: p.z, color: 0x22d3ee });
              this.projectiles.splice(pi, 1);
            }
          }
        }
        this.emit('creative_sfx', { kind: 'bass_boost', isPlayer: f.isPlayer });
        break;
      }
      case 'blocks': {
        if (f.constTitanTimer > 0) {
          // BLOCK TITAN Skill 1: Ground Slam Shockwave (radius 6.2m, 22 dmg — halved to 11 if leftArm broken)
          const slamDmg = f.constTitanParts.leftArm.broken ? 11 : 22;
          this.emit('slash', {
            x: f.x,
            z: f.z,
            angle: 0,
            radius: 6.2,
            arc: Math.PI * 2,
            color: 0xf97316,
            weaponId: 'blocks',
            isHeavy: true,
          });
          for (const other of this.fighters) {
            if (!other.alive || other.id === f.id || other.team === f.team) continue;
            const dx = other.x - f.x;
            const dz = other.z - f.z;
            const d = Math.hypot(dx, dz);
            if (d <= 6.2 + other.radius) {
              const len = d || 1;
              this.applyDamage(other, f, slamDmg, (dx / len) * 14.5, (dz / len) * 14.5, 0xf97316, true, {
                attackId,
                hitStopTier: 'heavy',
              });
              other.slowTimer = Math.max(other.slowTimer, 1.4);
              other.slowFactor = Math.min(other.slowFactor, 0.68);
            }
          }
          this.emit('creative_sfx', { kind: 'block_build', isPlayer: f.isPlayer });
        } else {
          // CONSTRUCTION Skill 1: 「ブロック設置」 — place up to 3 blocks at aimed location (max 6 normal, 12 Creative)
          this.placeConstBlocks(f, 3);
          if (f.imaginationReleased) {
            f.attackAnimTimer = 0.14; // Creative Mode faster placement
          }
          this.emit('creative_sfx', { kind: 'block_place', isPlayer: f.isPlayer });
        }
        break;
      }
      case 'bowling': {
        // BOWLER Skill 1: 「カーブショット — CURVE SHOT」 (CD 12s, Imag 25)
        // Strong spinning curved trajectory controllable left/right via bowlerCurveSpin (-1..1)
        const inLane = f.bowlerInMyLane;
        const spin = Math.abs(f.bowlerCurveSpin) < 0.08 ? 0.5 : f.bowlerCurveSpin;
        const speed = 15.0 * (inLane ? 1.3 : 1.0);
        const dmg = Math.round(28 * (inLane ? 1.15 : 1.0));
        const hasPins = this.getBowlerPinCount(f.id) > 0;
        if (hasPins) this.registerBowlerFrameThrow(f);
        const bounces = (inLane ? 2 : f.resonanceKind === 'custom_alley' && f.resonanceBuffTimer > 0 ? 2 : 0)+(hasSoul(f,'bowlbounce')?1:0);
        // Start slightly angled opposite the curve so it arcs cleanly into the aimed corridor
        const baseAng = Math.atan2(f.facingZ, f.facingX) - spin * 0.42;
        this.spawnProjectile(
          f,
          'bowling_curve',
          Math.cos(baseAng),
          Math.sin(baseAng),
          speed,
          0.66,
          dmg,
          12.5,
          1.75,
          true,
          true,
          0xf97316,
          attackId,
          false,
          0,
          {
            curveAccel: spin * (hasSoul(f,'bowlcurve')?2:1.35), // angular velocity in rad/s!
            maxPierceHits: 3,
            pierceDmgDecay: 0.85,
            bouncesLeft: bounces,
            wallBounceable: bounces > 0,
            isBowlerFrameThrow: hasPins,
            perEnemyHitCooldown: {},
            spinAngle: 0,
          }
        );
        this.emit('time_strike_sfx', { kind: 'bowling_roll', isPlayer: f.isPlayer });
        this.tryTriggerSpecialResonance(f);
        break;
      }
      case 'pocketwatch': {
        if(f.fourHold1>=.4 && f.chronosClockHours>=4){f.chronosClockHours-=4;f.chronosFast=f.imaginationReleased?8:5;f.skill1Cooldown=10;break;}
        // CHRONOS Skill 1: 「時間停止 — TIME STOP」 (CD 25s, Imag 35, radius 3.5m, 0.5s telegraph -> 2.0s freeze)
        const dist = this.resolveCastDist(f, 5.2, 1.5, 9.0);
        const tx = this.clampArena(f.x + f.facingX * dist);
        const tz = this.clampArena(f.z + f.facingZ * dist);
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: 'chronos_time_stop',
          x: tx,
          z: tz,
          dirX: f.facingX,
          dirZ: f.facingZ,
          radius: 3.5,
          life: 2.5, // 0.5s telegraph + 2.0s active freeze
          maxLife: 2.5,
          tickTimer: 0,
          phase: 0,
          color: 0xeab308,
          telegraphTimer: 0.5,
          timeStopTriggered: false,
        });
        this.emit('time_strike_sfx', { kind: 'clock_tick', handStep: 0, isPlayer: f.isPlayer });
        this.tryTriggerSpecialResonance(f);
        break;
      }
      case 'fishbowl': {
        const oldFish=this.summons.filter(s=>s.ownerId===f.id&&s.kind==='aquarium_fish');while(oldFish.length>4){const old=oldFish.shift();this.summons=this.summons.filter(s=>s.id!==old!.id);}
        // AQUARIUM Skill 1: 「魚群 — FISH SCHOOL」 (or Sky Aquarium 6-creature summoning during Release)
        const baseAng = Math.atan2(f.facingZ, f.facingX);
        if (f.imaginationReleased) {
          const costs: Record<AquariumCreatureKind, number> = {
            goldfish: 1,
            jellyfish: 2,
            octopus: 3,
            shark: hasSoul(f,'shark')?3:4,
            dolphin: 2,
            ray: 3,
          };
          f.skill1Cooldown=3;
          const creature = f.aquariumCreature;
          const school=++f.aquariumSchoolSerial;f.aquariumSchoolHits[school]={};for(const k of Object.keys(f.aquariumSchoolHits))if(+k<school-8)delete f.aquariumSchoolHits[+k];
          const cost = costs[creature];
          if (f.aquariumFishStacks >= cost) {
            f.aquariumFishStacks -= cost;
            if (creature === 'goldfish') {
              for (const off of [-0.18, 0, 0.18]) {
                const a = baseAng + off;
                const sx = this.clampArena(f.x + Math.cos(a) * 1.4);
                const sz = this.clampArena(f.z + Math.sin(a) * 1.4);
                this.summons.push({
                  id: `sum_${this.nextEntityId++}`,
                  ownerId: f.id,
                  kind: 'aquarium_fish',
                  x: sx,
                  z: sz,
                  vx: Math.cos(a) * 12.5,
                  vz: Math.sin(a) * 12.5,
                  facingX: Math.cos(a),
                  facingZ: Math.sin(a),
                  radius: 0.45,
                  hp: 25,
                  maxHp: 25,
                  life: 6.0,
                  maxLife: 6.0,
                  color: 0xfb923c,
                  attackCooldown: 0,
                  telegraphTimer: 0,
                  spawnX: sx,
                  spawnZ: sz, fourSchool:school, fourDelay:(off+.18)/.18*.22,
                  isReleaseSummon: true,
                });
              }
            } else if (creature === 'jellyfish') {
              const dist = this.resolveCastDist(f, 6.2, 1.5, 9.0);
              const pt = this.findSafePoint(f.x + f.facingX * dist, f.z + f.facingZ * dist, 0.7);
              this.summons.push({
                id: `sum_${this.nextEntityId++}`,
                ownerId: f.id,
                kind: 'aquarium_jellyfish',
                x: pt.x,
                z: pt.z,
                vx: 0,
                vz: 0,
                facingX: f.facingX,
                facingZ: f.facingZ,
                radius: 0.72,
                hp: 45,
                maxHp: 45,
                life: 6.0,
                maxLife: 6.0,
                color: 0x7dd3fc,
                attackCooldown: 0.25,
                telegraphTimer: 0,
                isReleaseSummon: true,
              });
            } else if (creature === 'octopus') {
              const dist = this.resolveCastDist(f, 5.8, 1.5, 8.5);
              const pt = this.findSafePoint(f.x + f.facingX * dist, f.z + f.facingZ * dist, 0.75);
              this.summons.push({
                id: `sum_${this.nextEntityId++}`,
                ownerId: f.id,
                kind: 'aquarium_octopus',
                x: pt.x,
                z: pt.z,
                vx: 0,
                vz: 0,
                facingX: f.facingX,
                facingZ: f.facingZ,
                radius: 0.75,
                hp: 50,
                maxHp: 50,
                life: 2.5,
                maxLife: 2.5,
                color: 0xfb923c,
                attackCooldown: 0.15,
                telegraphTimer: 0,
                isReleaseSummon: true,
              });
            } else if (creature === 'shark') {
              this.spawnProjectile(
                f,
                'aqua_shark',
                f.facingX,
                f.facingZ,
                27.0,
                0.85,
                34,
                14.5,
                0.55,
                true,
                false,
                0x0284c7,
                attackId,
                false
              );
            } else if (creature === 'dolphin') {
              const sx = this.clampArena(f.x + f.facingX * 5.0);
              const sz = this.clampArena(f.z + f.facingZ * 5.0);
              this.zones.push({
                id: `zone_${this.nextEntityId++}`,
                ownerId: f.id,
                kind: 'aquarium_stream',
                x: sx,
                z: sz,
                dirX: f.facingX,
                dirZ: f.facingZ,
                radius: 5.5,
                width: 3.2,
                depth: 10.0,
                life: 5.0,
                maxLife: 5.0,
                tickTimer: 0,
                phase: 0,
                color: 0x38bdf8,
              });
              f.speedBuffTimer = Math.max(f.speedBuffTimer, 3.0);
            } else if (creature === 'ray') {
              const rx = this.clampArena(f.x + f.facingX * 2.1);
              const rz = this.clampArena(f.z + f.facingZ * 2.1);
              this.summons.push({
                id: `sum_${this.nextEntityId++}`,
                ownerId: f.id,
                kind: 'aquarium_ray',
                x: rx,
                z: rz,
                vx: 0,
                vz: 0,
                facingX: f.facingX,
                facingZ: f.facingZ,
                radius: 1.25,
                hp: 65,
                maxHp: 65,
                life: 6.0,
                maxLife: 6.0,
                color: 0x38bdf8,
                attackCooldown: 0,
                telegraphTimer: 0,
                rayBlocksLeft: 3,
                isReleaseSummon: true,
              });
            }
            break;
          }
        }
        // Standard Fish School (or fallback when stacks < creature cost)
        const stacks = Math.min(f.aquariumFishStacks,f.fourHold1>=.4?8:3);
        const school=++f.aquariumSchoolSerial; f.aquariumSchoolHits[school]={};
        for(const k of Object.keys(f.aquariumSchoolHits))if(+k<school-5)delete f.aquariumSchoolHits[+k];
        if(f.imaginationReleased)f.skill1Cooldown=3;
        if (stacks <= 0) {
          this.spawnProjectile(
            f,
            'aqua_shot',
            f.facingX,
            f.facingZ,
            23.0,
            0.46,
            18,
            6.0,
            0.52,
            false,
            true,
            0x38bdf8,
            attackId,
            false,
            0,
            { deflectable: true }
          );
        } else {
          f.aquariumFishStacks -= stacks;
          for (let fi = 0; fi < stacks; fi++) {
            const spread =
              stacks >= 5
                ? ((fi - (stacks - 1) * 0.5) / Math.max(1, stacks - 1)) * 1.45
                : stacks >= 3
                  ? ((fi - (stacks - 1) * 0.5) / Math.max(1, stacks - 1)) * 0.72
                  : (fi - (stacks - 1) * 0.5) * 0.28;
            const a = baseAng + spread;
            const fwd = stacks >= 5 ? 1.5 + (fi % 2) * 0.65 : 1.3 + fi * 0.35;
            const sx = this.clampArena(f.x + Math.cos(a) * fwd);
            const sz = this.clampArena(f.z + Math.sin(a) * fwd);
            this.summons.push({
              id: `sum_${this.nextEntityId++}`,
              ownerId: f.id,
              kind: 'aquarium_fish',
              x: sx,
              z: sz,
              vx: Math.cos(a) * 12.0,
              vz: Math.sin(a) * 12.0,
              facingX: Math.cos(a),
              facingZ: Math.sin(a),
              radius: 0.45,
              hp: 25,
              maxHp: 25,
              life: 6.0,
              maxLife: 6.0,
              color: 0xfb923c,
              attackCooldown: 0,
              telegraphTimer: 0,
              spawnX: sx,
              spawnZ: sz, fourSchool:school, fourDelay:fi*.24,
            });
          }
        }
        break;
      }
      case 'toolbox': {
        // CRUSHER Skill 1: 「分解」 (CD 12s, Imag 25)
        // Dismantles robot joints/armor (massive BLOCK TITAN part dmg), applies 防御力低下 (+25% dmg taken, 5s) to non-robot enemies, destroys structures
        const dist = this.resolveCastDist(f, 5.6, 1.5, 8.5);
        const tx = this.clampArena(f.x + f.facingX * dist);
        const tz = this.clampArena(f.z + f.facingZ * dist);
        const rad = 2.8;
        const facMult = f.imaginationReleased ? 1.35 : 1.0;

        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: 'crusher_disassemble',
          x: tx,
          z: tz,
          dirX: f.facingX,
          dirZ: f.facingZ,
          radius: rad,
          life: 0.65,
          maxLife: 0.65,
          tickTimer: 0,
          phase: 0,
          color: 0xfacc15,
        });

        for (const other of this.fighters) {
          if (!other.alive || other.id === f.id || other.team === f.team) continue;
          const dx = other.x - tx;
          const dz = other.z - tz;
          const d = Math.hypot(dx, dz);
          if (d <= rad + other.radius) {
            const len = d || 1;
            const isTitan = other.characterId === 'construction' && other.constTitanTimer > 0;
            const dmg = isTitan ? Math.round(30 * facMult) : 26;
            const landed = this.applyDamage(other, f, dmg, (dx / len) * 7.5, (dz / len) * 7.5, 0xfacc15, true, {
              attackId,
              hitStopTier: 'heavy',
              titanPartDmgMult: hasSoul(f,'crtitan')?2.8:2.2,
            });
            if (landed) {
              if (isTitan) {
                // Direct targeted joint/armor disassembly for high part break contribution!
                this.damageTitanPart(other, f, Math.round(38 * facMult));
              } else {
                // Non-robot enemies receive 防御力低下 (+25% damage taken for 5s)
                other.crusherDefDownTimer = Math.max(other.crusherDefDownTimer, hasSoul(f,'crweak')?6.5:5);
              }
            }
          }
        }

        // Dismantle enemy walls, summons, jumpPads, and shelters in radius!
        const structDmg = Math.round(90 * facMult);
        for (const w of this.walls) {
          if (w.ownerId === f.id || w.hp <= 0) continue;
          const wOwner = this.fighters.find((ft) => ft.id === w.ownerId);
          if (wOwner && wOwner.team === f.team) continue;
          if (Math.hypot(w.x - tx, w.z - tz) <= rad + w.width * 0.45) {
            this.damageWallByAttacker(w, f, structDmg);
          }
        }
        for (let si = this.summons.length - 1; si >= 0; si--) {
          const s = this.summons[si];
          if (!s || s.ownerId === f.id) continue;
          const sOwner = this.fighters.find((ft) => ft.id === s.ownerId);
          if (sOwner && sOwner.team === f.team) continue;
          if (Math.hypot(s.x - tx, s.z - tz) <= rad + s.radius) {
            this.damageSummon(s, f, structDmg, 0xfacc15, true);
          }
        }
        this.damageCrusherDeployablesAt(f, tx, tz, rad, structDmg);
        this.cameraShake = Math.max(this.cameraShake, 0.28);
        break;
      }
      case 'toymousetrap': {
        const sel=f.mousetrapSelectedTrap;
        const dist=this.resolveCastDist(f,5,1.5,10);const tx=this.clampArena(f.x+f.facingX*dist),tz=this.clampArena(f.z+f.facingZ*dist);
        if(this.pointHitsStaticObstacle(tx,tz,.4)){f.skill1Cooldown=0;f.imagination=Math.min(f.maxImagination,f.imagination+(sel==='dummy'?3:getEffectiveImagCost(f,w.combat.skill1Imagination)));break;}
        const kinds:Record<MousetrapTrapKind,ZoneEntity['kind']>={snare:'mousetrap_snare',spring:'mousetrap_spring',bomb_box:'mousetrap_bomb_box',pitfall:'mousetrap_pitfall',fake_heal:'mousetrap_fake_heal',suction:'mousetrap_suction',wire:'mousetrap_wire',dummy:'mousetrap_dummy'};
        const kind=kinds[sel]??'mousetrap_snare';const dummy=sel==='dummy';const cap=dummy?3:(f.imaginationReleased?10:6)+(hasSoul(f,'trapcap')?2:0);
        const own=this.zones.filter(z=>z.ownerId===f.id&&this.isMouseTrap(z)&&((z.kind==='mousetrap_dummy')===dummy));if(own.length>=cap)this.zones.splice(this.zones.indexOf(own[0]),1);
        
        this.zones.push({id:`zone_${this.nextEntityId++}`,ownerId:f.id,kind,x:tx,z:tz,dirX:f.facingX,dirZ:f.facingZ,radius:(sel==='suction'?4:sel==='wire'?3:sel==='bomb_box'?2.1:1.75)*(hasSoul(f,'traprange')&&!dummy?1.15:1),life:40,maxLife:40,tickTimer:0,phase:0,color:sel==='suction'?0xa855f7:sel==='wire'?0xfb7185:sel==='fake_heal'?0x22c55e:0xf59e0b,trapArmedTimer:hasSoul(f,'trapdamage')&&!dummy?.2:.4,trapLinked:!dummy&&f.mousetrapChainActiveTimer>0});
        f.skill1Cooldown=f.imaginationReleased?2.5:5;break;
      }
      case 'redbutton': {
        // SWITCH Skill 1: 「装置設置」 — 7 devices (bomb/spring/laser/emp/sensor/timer/button), max 6 (8 in Lab)
        const dist = this.resolveCastDist(f, 5.2, 1.5, 7.5);
        const tx = this.clampArena(f.x + f.facingX * dist);
        const tz = this.clampArena(f.z + f.facingZ * dist);
        const maxDevs = f.imaginationReleased ? 8 : 6;
        const ownDevs = this.zones.filter((z) => z.ownerId === f.id && z.kind === 'switch_device');
        if (ownDevs.length >= maxDevs) {
          const removed = ownDevs[0];
          const oi = this.zones.indexOf(removed);
          if (oi >= 0) this.zones.splice(oi, 1);
          for (const d of ownDevs) {
            if (d.switchTargets) d.switchTargets = d.switchTargets.filter((tid) => tid !== removed.id);
          }
        }
        const kind = f.switchSelectedDevice;
        const devCol = this.getSwitchDeviceColor(kind);
        const nodeNum = f.switchNextNodeNum++;
        const newZone: ZoneEntity = {
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: 'switch_device',
          switchDeviceKind: kind,
          switchNodeNum: nodeNum,
          switchLinked: false,
          switchTargets: [],
          switchGate: f.imaginationReleased ? f.switchLogicGate : 'OR',
          switchRetriggerCd: 0,
          switchSensorActive: false,
          switchTimerAccum: 0,
          x: tx,
          z: tz,
          dirX: f.facingX,
          dirZ: f.facingZ,
          radius: kind === 'sensor' ? (hasSoul(f,'swsensor')?4.3:3.4) : kind === 'bomb' ? 3.2 : kind === 'button' ? 1.8 : 2.6,
          life: hasSoul(f,'swlife')?35:28,
          maxLife: hasSoul(f,'swlife')?35:28,
          tickTimer: 0,
          phase: 0,
          color: devCol,
        };
        this.zones.push(newZone);
        // Passive 「からくり回路網」: automatically link newly placed device to nearby devices!
        this.autoLinkSwitchDevice(f, newZone);
        // Brief deployment agility boost so SWITCH isn't vulnerable while placing traps
        f.speedBuffTimer = Math.max(f.speedBuffTimer, hasSoul(f,'swstep')?1.8:1.2);
        break;
      }
      case 'slimejar': {
        // SLIME Skill 1: 「粘着キャッチ」 (CD 11s, Imag 20) — stretchy slime arm up to 12m (15.5m in Slime Pool) pulling enemy safely!
        const maxDist = f.slimeInPool ? 15.5 : 12.0;
        const speed = 26.0;
        this.spawnProjectile(
          f,
          'slime_grab',
          f.facingX,
          f.facingZ,
          speed,
          0.56,
          8,
          0,
          maxDist / speed,
          false,
          true,
          0x34d399,
          attackId,
          false,
          0,
          { maxTravelDist: maxDist }
        );
        break;
      }
      case 'blankcards': {
        // CARD MAKER Skill 1: 「オリジナルカード」 (CD 10.5s, Imag 18) — forges balanced custom card from draft
        this.craftCustomCard(f);
        break;
      }
      case 'deckcase': {
        // DUELIST Skill 1: 「ドロー」 (CD 10s, Imag 14) — draws 1 card from 16-card deck (cannot exceed 5-card hand limit)
        if (f.duelistHand.length < 5) {
          this.drawDuelistCard(f, hasSoul(f,'dudraw')?2:1);
          f.duelistMana = Math.min(10, f.duelistMana + 1.5);
        }
        break;
      }
      case 'kineticsneaker': {
        // STRIDER Skill 1: 「OVERBOOST」 (CD 11s, Imag 20) — straight-line 2.65x rush (0.65s / 0.90s in OVERDRIVE ROAD)
        f.striderOverboostTimer = (f.striderInOverdriveRoad ? .90 : .65)+(hasSoul(f,'strover')?.12:0);
        f.striderOverboostDirX = f.facingX;
        f.striderOverboostDirZ = f.facingZ;
        f.striderOverboostHitIds.clear();
        f.striderSpeedMeter = Math.min(100, f.striderSpeedMeter + 25);
        this.emit('dash', { fighterId: f.id, x: f.x, z: f.z, dirX: f.facingX, dirZ: f.facingZ, color: 0x06b6d4 });
        break;
      }
      case 'flipphone': {
        // REN Skill 1: 「矢印 — CONNECTION」 (DMG 18, CD 7s) — giant arrow signal connecting REN & target for 8s (max 18m / 24m in Release)
        const speed = 25.0;
        const life = 16.0 / speed;
        this.spawnProjectile(
          f,
          'ren_arrow',
          f.facingX,
          f.facingZ,
          speed,
          0.78,
          18,
          8.5,
          life,
          false,
          true,
          0x84cc16,
          attackId,
          false,
          0,
          { deflectable: false }
        );
        break;
      }
      case 'stellarlantern': {
        // LIGHTBEARER Skill 1: 「光を届ける — DELIVER THE LIGHT」 (up to 8m deploy, 5m/7.5m aura, 12s duration, 20% luminance, does NOT restore lantern HP!)
        if (!(this.sandboxInfinite && f.isPlayer)) {
          f.lbLuminance = Math.max(0, f.lbLuminance - 20);
        }
        const dist = this.resolveCastDist(f, 5.5, 1.5, 8.0);
        const rawX = this.clampArena(f.x + f.facingX * dist);
        const rawZ = this.clampArena(f.z + f.facingZ * dist);
        const safePt = this.resolveStaticObstacles(rawX, rawZ, 0.75);
        f.lbLanternDeployed = true;
        f.lbLanternRecalling = false;
        f.lbLanternX = this.clampArena(safePt.x);
        f.lbLanternZ = this.clampArena(safePt.z);
        f.lbLanternDeployTimer = 12.0;
        f.lbLanternAuraHealGiven = {};
        f.lbLanternAuraTickTimer = 0.25;
        this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'lb_light_aura'));
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: 'lb_light_aura',
          x: f.lbLanternX,
          z: f.lbLanternZ,
          dirX: 0,
          dirZ: 1,
          radius: f.lbInLastSun ? 7.5 : 5.0,
          life: 12.0,
          maxLife: 12.0,
          tickTimer: 0.25,
          phase: 0,
          color: 0xffd84d,
        });
        f.lbAstraGuidanceMsg = '光の領域を展開したよ！再入力で回収できるよ。';
        f.lbAstraGuidanceTimer = 3.0;
        this.emit('lb_sfx', { fighterId: f.id, kind: 'chime', isPlayer: f.isPlayer });
        break;
      }
    }
  }

  private executeSkill2(
    f: FighterState,
    lbGuidingLightPath?: Array<{ x: number; z: number }> | null
  ): void {
    if (!this.canUseSkill2(f)) return;
    if(f.characterId==='mousetrap'&&f.mtSkillHold>=.45){const d=this.summons.filter(t=>t.ownerId===f.id&&t.kind==='mousetrap_decoy'&&t.life>0&&Math.hypot(t.x-f.x,t.z-f.z)<=15&&!this.pointHitsStaticObstacle(t.x,t.z,f.radius)).sort((a,b)=>Math.hypot(a.x-f.x,a.z-f.z)-Math.hypot(b.x-f.x,b.z-f.z))[0];if(d){const x=f.x,z=f.z;f.x=d.x;f.z=d.z;d.x=x;d.z=z;f.skill2Cooldown=9;f.imagination=Math.max(0,f.imagination-getEffectiveImagCost(f,22));this.resolveFighterCollisions(f);if(f.isPlayer)this.emitCustomBanter(f,'「残念！ そっちは偽物でした！」','「お前、本物の方が偽物っぽいぞ。」','#f59e0b',false);}return;}
    if (f.characterId === 'volt') { this.voltConnect(f); return; }
    if(f.characterId==='bug'){const g=f.bugGauge;f.bugDup=(f.imaginationReleased?Math.min(7,2+Math.floor(g/25)):g>=100?5:g>=75?4:g>=50?3:2)+(hasSoul(f,'bugcopy')?1:0);f.bugGauge-=20;f.skill2Cooldown=8;if(f.isPlayer)this.emitBanter(f,'skill',false,1);return;}
    const w = WEAPONS[f.weaponId];
    const rel = f.imaginationReleased;

    // CONSTRUCTION Skill 2 「組み立て」 (normal mode): opening the build menu alone does NOT consume CD or imagination!
    if (f.weaponId === 'blocks' && f.constTitanTimer <= 0) {
      f.constMenuTimer = f.constMenuTimer > 0 ? 0 : 4.5;
      return;
    }

    // CHALK Skill 2 「落書き実体化」: toggles freehand shape drawing mode (CD & chalk consumed only on recognized commit!)
    if (f.weaponId === 'chalk') {
      if (f.chalkDrawMode === 'shape') {
        f.chalkDrawMode = 'none';
      } else {
        f.chalkDrawMode = 'shape';
      }
      return;
    }

    // STRIDER Skill 2 「WALL KICK」: requires a wall/obstacle/arena edge within 2.5m (never consumes CD/imagination without a wall)
    if (f.weaponId === 'kineticsneaker' && !this.isNearWallForWallKick(f, hasSoul(f,'strwall')?3.2:2.5)) {
      return;
    }

    // DRINKER Skill 2 「DRINK TIME」: requires 1 stock (2 for Mix Drink) and not currently drinking
    if (f.weaponId === 'drinkbottle') {
      const stockCost = f.drinkerActiveMix ? 2 : 1;
      if (f.drinkerStock < stockCost || f.drinkerDrinkMotionTimer > 0) {
        return;
      }
    }

    const isUnknownPos = f.characterId === 'unknown' && f.unknownPossessedTimer > 0;
    const s2Cost = isUnknownPos ? 20 : getEffectiveImagCost(f, w.combat.skill2Imagination);
    f.imagination = Math.max(0, f.imagination - s2Cost);
    // Duration skills lock via skill2PendingCd and start full CD after effect ends; instant skills lock CD immediately!
    const isDurationS2 =
      f.weaponId === 'railway' ||
      f.weaponId === 'enigma' ||
      f.weaponId === 'eraser' ||
      f.weaponId === 'laptop' ||
      f.weaponId === 'glasses' ||
      f.weaponId === 'catheadband' ||
      (f.weaponId === 'blocks' && f.constTitanTimer > 0);
    if (isDurationS2) {
      f.skill2PendingCd = true;
      f.skill2Cooldown = 0;
    } else {
      f.skill2PendingCd = false;
      if (f.weaponId === 'kineticsneaker' && f.striderInOverdriveRoad) {
        f.skill2Cooldown = 7.5; // WALL KICK CD shortened during OVERDRIVE ROAD
      } else if (f.weaponId === 'drinkbottle') {
        f.skill2Cooldown = 4.0; // DRINK TIME exact 4s cooldown
      } else {
        f.skill2Cooldown = ['starchart','capcase','mouse','usbdrive','broomstick','toymousetrap','headphones','fishbowl','pocketwatch'].includes(f.weaponId) ? w.combat.skill2Cooldown : Math.max(MIN_SKILL_COOLDOWN, w.combat.skill2Cooldown);
      }
    }
    f.skillGlowTimer = 0.85;
    f.attackAnimTimer = 0.3;
    f.combatLockTimer = Math.max(f.combatLockTimer, 2.0);

    const attackId = `s2_${this.nextAttackId++}`;
    this.emit('skill', { fighterId: f.id, weaponId: f.weaponId, slot: 2, x: f.x, z: f.z, color: w.colorHex });
    if (f.isPlayer && Math.random() < 0.65) {
      this.emitBanter(f, 'skill', false, 1);
    }

    switch (f.weaponId) {
      case 'starchart': {this.asterShock(f);break;}
      case 'capcase': {this.collectorCase(f);break;}
      case 'usbdrive': {const t=this.patchEnemy(f,12);if(t){f.patchPoints-=20;const debuff=hasSoul(f,'patchdebuff')?4:3;t.patchNerf=Math.max(t.patchNerf,debuff);if(t.characterId==='bug'&&t.bugDup>0){t.bugDup=0;this.triggerSoulResonance(f,t,'counter',['予約したコピーまで消すなんて！','複製予約を無効化。異常データは残さないよ。']);}t.slowFactor=t.slowTimer>0?Math.min(t.slowFactor,.75):.75;t.slowTimer=Math.max(t.slowTimer,debuff);this.newSpecialZone(f,'patch_scan',t.x,t.z,1.5,.7,0x38bdf8);}else{f.skill2Cooldown=0;f.imagination=Math.min(f.maxImagination,f.imagination+getEffectiveImagCost(f,w.combat.skill2Imagination));}break;}
      case 'broomstick': {const sx=f.x,sz=f.z;let ex=sx,ez=sz;for(let d=.2;d<=7.001;d+=.2){const x=this.clampArena(sx+f.facingX*d),z=this.clampArena(sz+f.facingZ*d);if(this.pointHitsStaticObstacle(x,z,f.radius))break;ex=x;ez=z;}const dx=ex-sx,dz=ez-sz,dd=dx*dx+dz*dz;for(const t of this.fighters){if(!t.alive||t.team===f.team||dd<.01)continue;const a=Math.max(0,Math.min(1,((t.x-sx)*dx+(t.z-sz)*dz)/dd));if(Math.hypot(t.x-sx-a*dx,t.z-sz-a*dz)<=.8+t.radius)this.applyDamage(t,f,14,0,0,0xeab308,false,{attackId,hitStopTier:'light'});}f.x=ex;f.z=ez;f.vx=f.vz=0;this.resolveFighterCollisions(f);this.emit('dash',{fighterId:f.id,x:sx,z:sz,dirX:f.facingX,dirZ:f.facingZ,color:0xeab308});break;}
      case 'phone': {
        // Summon Item Box (released drops 2 materialized game boxes side-by-side)
        const count = rel ? 2 : 1;
        for (let i = 0; i < count; i++) {
          const lateral = count === 2 ? (i === 0 ? -1.1 : 1.1) : 0;
          const bx = this.clampArena(f.x + f.facingX * 3.5 - f.facingZ * lateral);
          const bz = this.clampArena(f.z + f.facingZ * 3.5 + f.facingX * lateral);
          const roll = Math.random();
          const effect: 'heal' | 'speed' | 'bomb' = roll < 0.42 ? 'heal' : roll < 0.76 ? 'speed' : 'bomb';
          this.itemBoxes.push({
            id: `box_${this.nextEntityId++}`,
            ownerId: f.id,
            x: bx,
            z: bz,
            radius: 1.0,
            effect,
            life: 14.0,
            maxLife: 14.0,
          });
        }
        break;
      }
      case 'umbrella': {
        // Water-jet high-speed dash + splash hit
        f.dashDirX = f.facingX;
        f.dashDirZ = f.facingZ;
        f.dashTimer = hasSoul(f,'shidash')?.38:.32;
        f.invulnTimer = Math.max(f.invulnTimer, 0.32);
        this.performMeleeArc(f, 4.2, 1.8, 22, 13.0, 0x60a5fa, true, attackId, 'heavy');
        if (rel) {
          this.spawnProjectile(f, 'water_wave', f.facingX, f.facingZ, 24, 1.0, 15, 10, 0.55, true, true, 0x38bdf8, attackId, false);
        }
        break;
      }
      case 'stopsign': {
        // Summon temporary road & launch speeding imaginary car! (unparryable heavy charge)
        const rx = this.clampArena(f.x + f.facingX * 7.0);
        const rz = this.clampArena(f.z + f.facingZ * 7.0);
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: 'road_line',
          x: rx,
          z: rz,
          dirX: f.facingX,
          dirZ: f.facingZ,
          radius: 8.5,
          life: 1.8,
          maxLife: 1.8,
          tickTimer: 0,
          phase: 0,
          color: 0xf43f5e,
        });
        this.spawnProjectile(f, 'car', f.facingX, f.facingZ, 30, hasSoul(f,'sigcar')?1.55:1.25, 34, 18.0, 1.4, true, false, 0xf43f5e, attackId, true);
        break;
      }
      case 'paintbrush': {
        // Summon autonomous painted creature(s) — attacks 3 times then explodes! Released spawns 2!
        const count = rel ? 2 : 1;
        for (let i = 0; i < count; i++) {
          const lateral = count === 2 ? (i === 0 ? -1.1 : 1.1) : 0;
          const sx = this.clampArena(f.x + f.facingX * 2.5 - f.facingZ * lateral);
          const sz = this.clampArena(f.z + f.facingZ * 2.5 + f.facingX * lateral);
          this.summons.push({
            id: `sum_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: 'paint_creature',
            x: sx,
            z: sz,
            vx: 0,
            vz: 0,
            facingX: f.facingX,
            facingZ: f.facingZ,
            radius: 0.85,
            hp: 55,
            maxHp: 55,
            life: rel ? 12.0 : 10.5,
            maxLife: rel ? 12.0 : 10.5,
            color: i === 0 ? 0xe879f9 : 0x38bdf8,
            attackCooldown: 0,
            telegraphTimer: 0,
            paintAttacksLeft: hasSoul(f,'irocreature')?4:3,
          });
        }
        break;
      }
      case 'railway': {
        // Ride train for high-speed dash!
        f.rideTimer = (rel ? .8 : .65)+(hasSoul(f,'railride')?.15:0);
        f.rideDirX = f.facingX;
        f.rideDirZ = f.facingZ;
        f.invulnTimer = Math.max(f.invulnTimer, 0.4);
        break;
      }
      case 'enigma': {
        if (f.unknownPossessedTimer > 0) {
          // POSSESSED Skill 2: 「破壊衝動突進」 — high-speed destructive crimson rush (starts 16.5s CD after rush ends)
          f.unknownRushTimer = hasSoul(f,'unkrush')?.50:.42;
          f.unknownRushDirX = f.facingX;
          f.unknownRushDirZ = f.facingZ;
          f.invulnTimer = Math.max(f.invulnTimer, 0.28);
          this.emit('dash', { fighterId: f.id, x: f.x, z: f.z, dirX: f.facingX, dirZ: f.facingZ, color: 0xdc2626 });
        } else {
          // NORMAL Skill 2: 「強制退去」 — eject soul (500 HP) for 10s autonomous combat.
          // Locks S1/S2/Ult/Release and delays S2 cooldown until soul returns.
          if (f.imaginationReleased) {
            this.deactivateRelease(f, false);
          }
          f.skill2Cooldown = 0;
          f.unknownSeparatedTimer = hasSoul(f,'unksoul')?12:10;
          f.unknownState = 'SEPARATED';
          const sx = this.clampArena(f.x + f.facingX * 2.2);
          const sz = this.clampArena(f.z + f.facingZ * 2.2);
          // Remove any stale soul entity
          this.summons = this.summons.filter((s) => !(s.ownerId === f.id && s.kind === 'unknown_soul'));
          this.summons.push({
            id: `sum_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: 'unknown_soul',
            x: sx,
            z: sz,
            vx: f.facingX * 12,
            vz: f.facingZ * 12,
            facingX: f.facingX,
            facingZ: f.facingZ,
            radius: 0.78,
            hp: 500,
            maxHp: 500,
            life: hasSoul(f,'unksoul')?12:10,
            maxLife: hasSoul(f,'unksoul')?12:10,
            color: 0xdc2626,
            attackCooldown: 0.25,
            telegraphTimer: 0,
          });
          if (f.isPlayer) {
            this.emitCustomBanter(f, '「やっと出ていった……」', '「ヒャッハー！！ 自由だぁ！！」', '#3b82f6', true);
          }
        }
        break;
      }
      case 'eraser': {
        // NULL Skill 2: 「空想翼」 — Manifest white wings & fly in aimed direction (+15% distance buff; jumps low obstacles)
        const mult = this.consumeNullFatigue(f, 'wing');
        const dist = Math.max(2.5, (10.5 * 1.15+(hasSoul(f,'nullwing')?1.5:0)) * mult);
        f.nullWingTimer = 0.36;
        f.nullWingDirX = f.facingX;
        f.nullWingDirZ = f.facingZ;
        f.nullWingSpeed = dist / 0.36;
        f.vy = 7.4;
        f.invulnTimer = Math.max(f.invulnTimer, 0.25);
        f.nullManifestKind = 'wing';
        f.nullManifestTimer = 0.52;
        this.emit('dash', { fighterId: f.id, x: f.x, z: f.z, dirX: f.facingX, dirZ: f.facingZ, color: 0xf8fafc });
        break;
      }
      case 'handmirror': {
        // MIRROR Skill 2: 「反転」 — Instantly swap positions with selected Mirror Clone
        const clone = this.findBestMirrorClone(f);
        if (clone) {
          const oldX = f.x;
          const oldZ = f.z;
          const safeDest = this.findSafePoint(clone.x, clone.z, f.radius);
          const safeClone = this.findSafePoint(oldX, oldZ, clone.radius);
          f.x = safeDest.x;
          f.z = safeDest.z;
          clone.x = safeClone.x;
          clone.z = safeClone.z;
          f.invulnTimer = Math.max(f.invulnTimer, 0.2);
          if(hasSoul(f,'mirswap'))this.performMeleeArc(f,2.8,Math.PI*2,8,4,0x38bdf8,false,attackId);
          // Shattering glass burst at both positions
          this.emit('slash', { x: oldX, z: oldZ, angle: 0, radius: 2.2, arc: Math.PI * 2, color: 0xe2e8f0, weaponId: 'handmirror', isHeavy: false });
          this.emit('slash', { x: f.x, z: f.z, angle: 0, radius: 2.2, arc: Math.PI * 2, color: 0x38bdf8, weaponId: 'handmirror', isHeavy: false });
        }
        break;
      }
      case 'mouse': {
        // CLICK Skill 2: 「Ctrl+V — PASTE」 — Pastes active clipboard item (or giant cursor shot if empty)
        this.executeClickPaste(f, attackId);
        break;
      }
      case 'laptop': {
        // NORMAL PROGRAMMER Skill 2: 「最適化 — OPTIMIZE」 (8s buff, slow cleanse, remove own bug zone for +15 imag, QUALITY+20)
        f.progChaos = Math.max(0, f.progChaos - (hasSoul(f,'progquality')?30:20));
        f.progOptimizeTimer = 8.0;
        // Cleanse partial slow effects
        f.slowTimer = 0;
        f.slowFactor = 0.55;
        // Clear own bug_space zones and restore +15 imagination (capped at maxImagination)
        const hadBugZone = this.zones.some((z) => z.ownerId === f.id && z.kind === 'bug_space');
        if (hadBugZone) {
          this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'bug_space'));
          f.imagination = Math.min(f.maxImagination, f.imagination + (hasSoul(f,'progrecycle')?25:15));
        }
        // During VERSION UPDATE: grant half-strength OPTIMIZE to nearby allies (within 8m)
        if (rel) {
          for (const other of this.fighters) {
            if (!other.alive || other.id === f.id || other.team !== f.team) continue;
            if (Math.hypot(other.x - f.x, other.z - f.z) <= 8.0) {
              other.progAllyOptimizeTimer = 8.0;
            }
          }
        }
        this.emit('slash', {
          x: f.x,
          z: f.z,
          angle: 0,
          radius: rel ? 6.5 : 2.6,
          arc: Math.PI * 2,
          color: 0x38bdf8,
          weaponId: 'laptop',
          isHeavy: false,
        });
        break;
      }
      case 'glasses': {
        // EDITOR Skill 2: 「1024倍速 — HYPER PLAYBACK」 — 12m swept dash slashing enemies (max 5 hits/enemy, 0.6s end-lag)
        f.editorHyperTimer = 0.3;
        f.editorHyperDirX = f.facingX;
        f.editorHyperDirZ = f.facingZ;
        f.editorHyperHits = {};
        f.editorHyperHitTimers = {};
        f.invulnTimer = Math.max(f.invulnTimer, 0.25);
        this.emit('dash', { fighterId: f.id, x: f.x, z: f.z, dirX: f.facingX, dirZ: f.facingZ, color: 0xa855f7 });
        this.emit('editor_pitch_slash', { fighterId: f.id, isPlayer: f.isPlayer, pitchMult: 2.0 });
        break;
      }
      case 'catheadband': {
        // CATTIA Skill 2: 「ごろごろタイム — PURR TIME」 — 5s, radius 3.5m comfort zone (non-stacking; self 3% HP/s & 15% DR, allies half)
        this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'cattia_purr_zone'));
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: 'cattia_purr_zone',
          x: f.x,
          z: f.z,
          dirX: 0,
          dirZ: 1,
          radius: hasSoul(f,'catpurr')?4.5:3.5,
          life: 5.0,
          maxLife: 5.0,
          tickTimer: 0,
          phase: 0,
          color: 0xfef3c7,
        });
        f.cattiaMood = 'purr';
        f.cattiaSoulWord = 'ごろごろ…';
        f.cattiaSoulWordTimer = 2.5;
        this.emit('cattia_sfx', { kind: 'purr', isPlayer: f.isPlayer });
        break;
      }
      case 'flipbook': {
        // ANIMATION Skill 2: 「ループ再生」 — spawns an afterimage replaying the last recorded normal attack 3 times at 35% dmg
        // Never copies skills/ults and never spawns nested afterimages!
        const recDmg = Math.max(3, Math.round((f.animHasRecordedAttack ? f.animLastAttackDmg : 14) * 0.35));
        const recRange = f.animHasRecordedAttack ? f.animLastAttackRange : 3.6;
        const recDirX = f.animHasRecordedAttack ? f.animLastAttackDirX : f.facingX;
        const recDirZ = f.animHasRecordedAttack ? f.animLastAttackDirZ : f.facingZ;
        // Cap to 1 active afterimage per ANIMATION
        this.summons = this.summons.filter((s) => !(s.ownerId === f.id && s.kind === 'anim_afterimage'));
        this.summons.push({
          id: `sum_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: 'anim_afterimage',
          x: f.x,
          z: f.z,
          vx: 0,
          vz: 0,
          facingX: recDirX,
          facingZ: recDirZ,
          radius: 0.72,
          hp: 50,
          maxHp: 50,
          life: hasSoul(f,'animreplay')?2.8:2.2,
          maxLife: hasSoul(f,'animreplay')?2.8:2.2,
          color: 0xfacc15,
          attackCooldown: 0.25,
          telegraphTimer: 0,
          replayCountLeft: hasSoul(f,'animreplay')?4:3,
          replayDmg: recDmg,
          replayRange: recRange,
          replayStep: f.animLastAttackStep,
        });
        this.emit('creative_sfx', { kind: 'anim_flip', isPlayer: f.isPlayer });
        break;
      }
      case 'headphones': {
        if(f.fourHold2>=.4){f.musicGenre=(f.musicGenre+1)%4;f.musicBpm=([180,150,90,120] as MusicBpm[])[f.musicGenre];f.musicBpmTimer=0;f.skill2Cooldown=0;f.imagination=Math.min(f.maxImagination,f.imagination+s2Cost);this.emit('creative_sfx',{kind:'bpm_switch',bpm:f.musicBpm,isPlayer:f.isPlayer});break;}
        const a=Math.atan2(f.facingZ,f.facingX);
        if(f.musicGenre===0)this.performMeleeArc(f,10,1.9,30,8,0xef4444,true,attackId);
        else if(f.musicGenre===1){const d=this.resolveCastDist(f,7,1,12);const pt=this.findSafePoint(f.x+f.facingX*d,f.z+f.facingZ*d,.4);for(let i=0;i<(hasSoul(f,'musictempo')?4:3);i++){this.zones.push({id:`zone_${this.nextEntityId++}`,ownerId:f.id,kind:'music_climax_ring',x:pt.x,z:pt.z,dirX:0,dirZ:1,radius:2.8,life:.45+i*.45,maxLife:.45+i*.45,tickTimer:0,phase:0,color:0xa855f7,fourMusicDamage:12});}}
        else if(f.musicGenre===2){for(let i=0;i<5;i++){const q=a+(i-2)*.16;this.spawnProjectile(f,'music_note',Math.cos(q),Math.sin(q),19,.5,7,2,1,false,true,0xfacc15,attackId+'_'+i,false,0,{homing:true});}}
        else this.performMeleeArc(f,4.5,Math.PI*2,32,7,0x14b8a6,true,attackId);
        f.skill2Cooldown=f.imaginationReleased?6:8;break;
      }
      case 'blocks': {
        // BLOCK TITAN Skill 2: deploy 3s Block Shield + repair 1 broken part (or heal damaged parts) so breaks are never permanent!
        if (f.constTitanTimer > 0) {
          f.constTitanShieldTimer = hasSoul(f,'conshield')?4:3;
          const brokenKeys = (['core', 'armor', 'legs', 'rightArm', 'leftArm'] as TitanPartKey[]).filter(
            (k) => f.constTitanParts[k].broken
          );
          if (brokenKeys.length > 0) {
            const fixKey = brokenKeys[0];
            const pt = f.constTitanParts[fixKey];
            pt.broken = false;
            pt.hp = pt.maxHp;
            pt.repairTimer = 0;
          } else {
            for (const k of ['rightArm', 'leftArm', 'legs', 'armor', 'core'] as TitanPartKey[]) {
              const pt = f.constTitanParts[k];
              pt.hp = Math.min(pt.maxHp, pt.hp + 25);
            }
          }
          this.emit('creative_sfx', { kind: 'block_build', isPlayer: f.isPlayer });
        }
        break;
      }
      case 'bowling': {
        // BOWLER Skill 2: 「ピンセッティング — PIN SETTING」 (CD 20s, Imag 30, 15s, 10 pins in triangle, max 1 set)
        this.spawnBowlerPins(f);
        this.emit('time_strike_sfx', { kind: 'pin_crash', count: 2, isPlayer: f.isPlayer });
        break;
      }
      case 'pocketwatch': {
        // CHRONOS Skill 2: 「巻き戻し — REWIND」 (CD 20s, Imag 30, cannot revive after KO!)
        // Restores position from ~3s ago (wall-safe), heals 50% of HP lost in last 3s, clears recent debuffs.
        // Does NOT rewind Imagination, cooldowns, Ult gauge, Release gauge, KO count, match time, or Midnight Bell!
        if (!f.alive) break;
        const perfect=f.fourHold2>=.4 && f.chronosClockHours>=8;
        const sample = this.getChronosRewindSample(f,perfect?6:4);
        f.chronosAfterimageX = f.x;
        f.chronosAfterimageZ = f.z;
        f.chronosAfterimageTimer = 1.4;
        if (sample) {
          const hpLost = Math.max(0, sample.hp - f.hp);
          if (hpLost > 0) {
            f.hp = Math.min(f.maxHp, f.hp + Math.min((perfect?60:40)*(hasSoul(f,'rewindheal')?1.25:1),Math.round(hpLost * (perfect?1:.6)*(hasSoul(f,'rewindheal')?1.25:1))));
          }
          if(perfect){f.chronosClockHours-=8;f.skill1Cooldown=Math.max(0,f.skill1Cooldown-3);}
          // Safely place at 3s-ago position and push out of any obstacle/wall so no wall-clipping occurs!
          f.x = this.clampArena(sample.x);
          f.z = this.clampArena(sample.z);
          f.vx = 0;
          f.vz = 0;
          this.resolveFighterCollisions(f, false);
          // Clear recent debuffs
          f.slowTimer = 0;
          f.slowFactor=1;
          f.stunTimer = 0;
          f.slimeStickyStacks=0;f.slimeAtkSlowTimer=0;f.patchNerf=0;
          f.bugHitboxTimer = 0;
          f.bugGhostTimer = 0;
          if(hasSoul(f,'rewindslow')) for(const e of this.fighters) if(e.alive&&e.team!==f.team&&Math.hypot(e.x-f.x,e.z-f.z)<=4&&this.voltVisible(f,e)){e.slowFactor=e.slowTimer>0?Math.min(e.slowFactor,.8):.8;e.slowTimer=Math.max(e.slowTimer,2);}
          f.chronosHistory=[];f.chronosPreview=null;f.chronosPreviewLong=null;
        }
        this.emit('time_strike_sfx', { kind: 'rewind', isPlayer: f.isPlayer });
        break;
      }
      case 'fishbowl': {
        const surf=f.fourHold2>=.4, ox=f.x,oz=f.z,dx=f.facingX,dz=f.facingZ;let dist=0;
        for(let d=.2;d<=(surf?10:15)+.001;d+=.2){const x=ox+dx*d,z=oz+dz*d;if(!this.bugSafe(f,x,z))break;dist=d;}
        const width=hasSoul(f,'waterwide')?6.5:5;
        if(dist>.1){this.zones.push({id:`zone_${this.nextEntityId++}`,ownerId:f.id,kind:'aquarium_stream',x:ox+dx*dist/2,z:oz+dz*dist/2,dirX:dx,dirZ:dz,radius:dist/2,width,depth:dist,life:8,maxLife:8,tickTimer:0,phase:0,color:0x38bdf8});
          for(const e of this.fighters){if(!e.alive||e.team===f.team)continue;const rx=e.x-ox,rz=e.z-oz,along=rx*dx+rz*dz,across=-rx*dz+rz*dx;if(along>=-e.radius&&along<=dist+e.radius&&Math.abs(across)<=width/2+e.radius&&this.voltVisible(f,e))this.applyDamage(e,f,surf?18:24,dx*9,dz*9,0x38bdf8,false,{attackId});}
          if(surf){f.x=ox+dx*dist;f.z=oz+dz*dist;this.resolveFighterCollisions(f,false);}}
        break;
      }
      case 'toolbox': {
        // CRUSHER Skill 2: 「緊急停止」 (CD 14s, Imag 25)
        // Attaches an imaginary emergency-stop device: halts machine special attacks (BLOCK TITAN / turrets / windows) for 2s, or slows normal enemies
        this.spawnProjectile(
          f,
          'crusher_stop_plug',
          f.facingX,
          f.facingZ,
          24.0,
          0.55,
          20,
          6.5,
          0.64,
          false,
          true,
          0xef4444,
          attackId,
          false,
          0,
          { slowDuration: 2.5, slowFactor: 0.6, structDmgMult: 2.0 }
        );
        break;
      }
      case 'chemkit': {
        // CHEMIST Skill 2: 「化学反応」 (CD 12s, Imag 25) — detonates formula-specific chemical reaction at aimed point!
        this.executeChemReaction(f, attackId);
        break;
      }
      case 'toymousetrap': {
        // MOUSETRAP Skill 2: 「おとり」 (CD 12.5s, Imag 22) — spawns decoy puppet (max 2) that explodes when attacked!
        const ownDecoys = this.summons.filter((s) => s.ownerId === f.id && s.kind === 'mousetrap_decoy');
        if (ownDecoys.length >= (f.imaginationReleased?3:2)) {
          const oi = this.summons.indexOf(ownDecoys[0]);
          if (oi >= 0) this.summons.splice(oi, 1);
        }
        let tx = this.clampArena(f.x + f.facingX * 2.6);
        let tz = this.clampArena(f.z + f.facingZ * 2.6);
        if(this.pointHitsStaticObstacle(tx,tz,.72)){tx=f.x;tz=f.z;}
        this.summons.push({
          id: `sum_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: 'mousetrap_decoy',
          x: tx,
          z: tz,
          vx: 0,
          vz: 0,
          facingX: f.facingX,
          facingZ: f.facingZ,
          radius: 0.72,
          hp: 70,
          maxHp: 70,
          life: 18.0,
          maxLife: 18.0,
          color: 0xf59e0b,
          attackCooldown: 0,
          telegraphTimer: 0,
          trapLinked: f.mousetrapChainActiveTimer > 0,
        });
        break;
      }
      case 'redbutton': {
        // SWITCH Skill 2: 「回路接続」 (CD 11s, Imag 18) — links devices with colored circuit wires & triggers them!
        const ownDevs = this.zones.filter((z) => z.ownerId === f.id && z.kind === 'switch_device');
        if (ownDevs.length === 0) {
          const tx = this.clampArena(f.x + f.facingX * 4.5);
          const tz = this.clampArena(f.z + f.facingZ * 4.5);
          const dk = this.isSwitchTriggerDevice(f.switchSelectedDevice) ? 'bomb' : f.switchSelectedDevice;
          this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: 'switch_device',
            switchDeviceKind: dk,
            switchNodeNum: f.switchNextNodeNum++,
            switchLinked: true,
            switchTargets: [],
            switchGate: f.imaginationReleased ? f.switchLogicGate : 'OR',
            switchRetriggerCd: 0,
            originX: f.x,
            originZ: f.z,
            x: tx,
            z: tz,
            dirX: f.facingX,
            dirZ: f.facingZ,
            radius: 3.2,
            life: 28.0,
            maxLife: 28.0,
            tickTimer: 0,
            phase: 0,
            color: this.getSwitchDeviceColor(dk),
          });
        } else {
          // Auto-wire all nearby devices & triggers to actuators (cycle-safe!)
          for (const d of ownDevs) {
            this.autoLinkSwitchDevice(f, d);
            d.switchLinked = true;
            d.originX = f.x;
            d.originZ = f.z;
          }
        }
        this.triggerAllSwitchDevices(f, 1.12);
        break;
      }
      case 'slimejar': {
        // SLIME Skill 2: 「べたべたトラップ」 (CD 11.5s, Imag 22) — places sticky snare trap (max 3, 1.5s root; enhanced in Slime Pool!)
        const dist = this.resolveCastDist(f, 4.8, 1.5, 7.0);
        const tx = this.clampArena(f.x + f.facingX * dist);
        const tz = this.clampArena(f.z + f.facingZ * dist);
        const ownTraps = this.zones.filter((z) => z.ownerId === f.id && z.kind === 'slime_trap');
        if (ownTraps.length >= 3) {
          const oi = this.zones.indexOf(ownTraps[0]);
          if (oi >= 0) this.zones.splice(oi, 1);
        }
        const enhanced = f.slimeInPool || f.imaginationReleased;
        if(f.slimeInPool&&hasSoul(f,'slrefund'))f.imagination=Math.min(f.maxImagination,f.imagination+4);
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: 'slime_trap',
          slimeEnhanced: enhanced,
          x: tx,
          z: tz,
          dirX: f.facingX,
          dirZ: f.facingZ,
          radius: enhanced ? 2.35 : 1.8,
          life: hasSoul(f,'sllife')?24:18,
          maxLife: hasSoul(f,'sllife')?24:18,
          tickTimer: 0,
          phase: 0,
          color: enhanced ? 0x10b981 : 0x34d399,
          trapArmedTimer: hasSoul(f,'slarm')?.20:.35,
        });
        break;
      }
      case 'blankcards': {
        // CARD MAKER Skill 2: 「カード発動」 (CD 4s, Imag 14) — casts instant temp card or selected pre-made card
        const card =
          (f.cardActiveIdx === -1 ? f.cardTempSlot : f.cardDeck[f.cardActiveIdx]) ??
          f.cardTempSlot ??
          f.cardDeck[0] ??
          this.buildCraftedCardObject(f, f.cardDraftMethod, f.cardDraftElement, f.cardDraftEffect, f.cardDraftTrigger);
        this.castCraftedCard(f, card, attackId, false);
        break;
      }
      case 'deckcase': {
        // DUELIST Skill 2: 「召喚」 (CD 10.5s, Imag 18) — summons selected monster card from hand using Mana (Fusion/Evolution in DUEL FIELD!)
        this.executeDuelistSummon(f);
        break;
      }
      case 'kineticsneaker': {
        // STRIDER Skill 2: 「WALL KICK」 — kicks off nearby wall within 2.5m for 0.6s of moderate 2.0x mobility boost (NO damage)
        f.striderWallKickTimer = 0.6;
        f.striderWallKickDirX = f.facingX;
        f.striderWallKickDirZ = f.facingZ;
        f.striderSpeedMeter = Math.min(100, f.striderSpeedMeter + (hasSoul(f,'strkick')?45:35));
        f.vy = Math.max(f.vy, 3.2);
        this.emit('dash', { fighterId: f.id, x: f.x, z: f.z, dirX: f.facingX, dirZ: f.facingZ, color: 0xf97316 });
        break;
      }
      case 'drinkbottle': {
        // DRINKER Skill 2: 「DRINK TIME」 — consume 1 stock (2 for Mix), 0.6s drinking motion (slow move allowed), apply buff at end!
        const dA = f.drinkerActiveMix ? f.drinkerActiveMix[0] : f.drinkerActiveDrink;
        const dB = f.drinkerActiveMix ? f.drinkerActiveMix[1] : null;
        const stockCost = dB ? 2 : 1;
        f.drinkerStock = Math.max(0, f.drinkerStock - stockCost);
        f.drinkerDrinkMotionTimer = hasSoul(f,'drdrink')?.4:.6;
        f.drinkerDrinkPending = { drinkA: dA, drinkB: dB };
        f.isCharging = false;
        f.chargeTimer = 0;
        break;
      }
      case 'stellarlantern': {
        // LIGHTBEARER Skill 2: 「世界の案内人 — GUIDING LIGHT」
        // Short press: straight-line light attack; Long press (up to 2s): freehand drawn path
        // 24 path dmg (max 1/enemy), 16 endpoint 2.5m blast + KB, max 15m (22m in THE LAST SUN),
        // 20% luminance, 8s CD, wall-clipped, lantern combo shockwave, THE LAST SUN 1.5x width + up to 5 stars
        f.skill2Cooldown = 8.0;
        if (!(this.sandboxInfinite && f.isPlayer)) {
          f.lbLuminance = Math.max(0, f.lbLuminance - 20);
        }
        const enhanced = f.lbInLastSun || f.imaginationReleased;
        const maxLen = enhanced ? 22.0 : 15.0;
        const pathWidth = (enhanced ? 1.7*1.5 : 1.7)+(hasSoul(f,'lbpath')?.4:0);
        const built = this.buildValidatedGuidingLightPath(f, lbGuidingLightPath, maxLen);
        const pts = built.points;
        const totalLen = built.totalLen;
        const speed = 34.0;
        const travelDur = Math.max(0.06, totalLen / speed);
        const totalLife = travelDur + 0.55;

        // Precompute up to 5 evenly distributed star spawn distances during THE LAST SUN
        const starThresholds: number[] = [];
        if (enhanced && totalLen >= 1.5) {
          const starCount = Math.min(5, Math.max(1, Math.floor(totalLen / 2.6)));
          for (let i = 0; i < starCount; i++) {
            starThresholds.push((totalLen * (i + 1)) / (starCount + 1));
          }
        }

        const startPt = pts[0] ?? { x: f.x, z: f.z };
        const endPt = pts[pts.length - 1] ?? startPt;
        const midPt = pts[Math.floor(pts.length / 2)] ?? startPt;
        const dxEnd = endPt.x - startPt.x;
        const dzEnd = endPt.z - startPt.z;
        const dLen = Math.hypot(dxEnd, dzEnd) || 1;

        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: 'lb_guiding_trail',
          x: midPt.x,
          z: midPt.z,
          dirX: dxEnd / dLen,
          dirZ: dzEnd / dLen,
          radius: pathWidth * 0.5,
          life: totalLife,
          maxLife: totalLife,
          tickTimer: 0,
          phase: 0,
          color: enhanced ? 0xfff3a1 : 0xffd84d,
          lbTrailPoints: pts,
          lbPathProgress: 0,
          lbPathTotalLen: totalLen,
          lbPathWidth: pathWidth,
          lbHeadX: startPt.x,
          lbHeadZ: startPt.z,
          lbPathHitIds: {},
          lbLanternTriggered: false,
          lbExploded: false,
          lbEnhanced: enhanced,
          lbStarsSpawned: 0,
          lbStarThresholds: starThresholds,
        });

        f.lbAstraGuidanceMsg = enhanced
          ? `世界の案内人（強化）！光の経路 ${totalLen.toFixed(1)}m 発射！`
          : `世界の案内人！光の経路 ${totalLen.toFixed(1)}m 発射！`;
        f.lbAstraGuidanceTimer = 2.6;
        this.emit('lb_sfx', { fighterId: f.id, kind: 'chime', isPlayer: f.isPlayer });
        break;
      }
    }
  }

  private executeUltimate(f: FighterState): void {
    if (!this.canUseUlt(f)) return;
    if(f.characterId==='bug'){f.ultGauge=0;f.ultCooldown=40;f.bugUltCount=4+Math.floor(f.bugGauge/20);f.bugGauge=0;f.bugUltTimer=6;f.bugUltTick=0;f.bugUltX=f.x;f.bugUltZ=f.z;f.bugUltSerial++;f.bugUltHits={};if(f.isPlayer)this.emitBanter(f,'ult',true);return;}
    if (f.characterId === 'volt') { if(f.isPlayer)this.emitBanter(f,'ult',true); f.ultGauge=0; f.ultCooldown=45; f.voltOverdrive=8; f.voltEnergy=200; f.voltLock=0; this.emit('slash',{x:f.x,z:f.z,angle:0,radius:4,arc:Math.PI*2,color:0xfacc15,weaponId:f.weaponId,isHeavy:true}); return; }
    if (f.weaponId === 'mouse') {
      this.openClickTaskManager(f);
      return;
    }
    if (f.weaponId === 'stellarlantern') {
      // LIGHTBEARER Ultimate: 「ONE CHOICE」 — opens compact non-blocking 2-choice prompt without consuming CD/gauge yet!
      if (!f.lbUltChoiceOpen) {
        f.lbUltChoiceOpen = true;
        f.lbUltChoiceTimer = 8.0;
        f.lbAstraGuidanceMsg = 'あなたは、どちらを選びますか？';
        f.lbAstraGuidanceTimer = 4.0;
        this.emitLightbearerMetaLine(f, LIGHTBEARER_META_LINES.ultChoice, true);
      }
      return;
    }
    const w = WEAPONS[f.weaponId];
    f.ultGauge = 0;
    const isDurationUlt =
      f.weaponId === 'enigma' ||
      f.weaponId === 'eraser' ||
      f.weaponId === 'laptop' ||
      f.weaponId === 'glasses' ||
      f.weaponId === 'catheadband' ||
      f.weaponId === 'flipbook' ||
      f.weaponId === 'headphones' ||
      f.weaponId === 'blocks' ||
      f.weaponId === 'bowling' ||
      f.weaponId === 'pocketwatch' ||
      f.weaponId === 'drinkbottle';
    if (isDurationUlt) {
      f.ultPendingCd = true;
      f.ultCooldown = 0;
    } else {
      f.ultPendingCd = false;
      f.ultCooldown = getWeaponUltCooldown(f.weaponId);
    }
    f.skillGlowTimer = 2.0;
    // DRINKER SODA ROCKET explicitly grants NO invincibility while riding!
    if (f.weaponId !== 'drinkbottle') {
      f.invulnTimer = Math.max(f.invulnTimer, 0.8);
    }
    f.combatLockTimer = Math.max(f.combatLockTimer, 3.0);
    this.cameraShake = Math.max(this.cameraShake, 0.8);

    const ultAtkId = `ult_${this.nextAttackId++}`;
    this.emit('ult', {
      fighterName: f.name,
      soulName: w.soul.name,
      ultName: w.combat.ultName,
      weaponName: w.name,
      color: w.color,
      isPlayer: f.isPlayer,
      x: f.x,
      z: f.z,
    });
    this.emitBanter(f, 'ult', true);

    switch (f.weaponId) {
      case 'starchart': {this.asterUlt(f);break;}
      case 'capcase': {this.collectorUlt(f,ultAtkId);break;}
      case 'usbdrive': {for(const t of this.fighters){if(t.alive&&t.team===f.team&&Math.hypot(t.x-f.x,t.z-f.z)<=(hasSoul(f,'patchcd')?10:8)){const wasBug=t.bugHitboxTimer>0;this.patchClean(t,true);if(wasBug)this.resonanceBugClean(f,t);t.patchGuard=Math.max(t.patchGuard,5);this.newSpecialZone(f,'patch_scan',t.x,t.z,1.4,.7,0x38bdf8);}}this.newSpecialZone(f,'patch_scan',f.x,f.z,hasSoul(f,'patchcd')?10:8,.8,0x38bdf8);break;}
      case 'broomstick': {const power=f.dustGauge;f.dustGauge=0;this.newSpecialZone(f,'broom_tornado',f.x,f.z,hasSoul(f,'broomtornado')?7:6,5,0xeab308,power);break;}
      case 'phone': {
        this.executeReiGameWorld2(f);
        break;
      }
      case 'umbrella': {
        // Localized Downpour AoE (局地的な豪雨)
        const rainDist = this.resolveCastDist(f, 4.0, 1.0, hasSoul(f,'shirain')?11:8);
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: 'rain_storm',
          x: this.clampArena(f.x + f.facingX * rainDist),
          z: this.clampArena(f.z + f.facingZ * rainDist),
          dirX: 0,
          dirZ: 1,
          radius: 11.5,
          life: 7.5,
          maxLife: 7.5,
          tickTimer: 0.2,
          phase: 0,
          color: 0x60a5fa,
        });
        break;
      }
      case 'stopsign': {
        // Giant Intersection Manifestation (巨大交差点)
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: 'intersection',
          x: f.x,
          z: f.z,
          dirX: 0,
          dirZ: 1,
          radius: 13.0,
          life: 4.5,
          maxLife: 4.5,
          tickTimer: 0.9,
          phase: 0,
          color: 0xf43f5e,
        });
        for (const other of this.fighters) {
          if (!other.alive || other.id === f.id || other.team === f.team) continue;
          if (Math.hypot(other.x - f.x, other.z - f.z) <= 12.0) {
            if (other.stunImmunityTimer <= 0) {
              other.stunTimer = Math.max(other.stunTimer, hasSoul(f,'sigult')?1.5:1.1);
              other.stunImmunityTimer = 2.9;
            }
            this.triggerSignalPassive(f);
            this.applyCharacterHitStop(other, 'ult', ultAtkId);
          }
        }
        break;
      }
      case 'paintbrush': {
        // PAINT WORLD: inked terrain + 3 walls + 3 chasing creatures
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: 'paint_world',
          x: f.x,
          z: f.z,
          dirX: 0,
          dirZ: 1,
          radius: 12.5,
          life: 10.0,
          maxLife: 10.0,
          tickTimer: 0.5,
          phase: 0,
          color: 0xc084fc,
        });
        for (let i = 0; i < 3; i++) {
          const a = (i * Math.PI * 2) / 3;
          this.walls.push({
            id: `wall_${this.nextEntityId++}`,
            ownerId: f.id,
            x: this.clampArena(f.x + Math.cos(a) * 6.5),
            z: this.clampArena(f.z + Math.sin(a) * 6.5),
            angle: a + Math.PI / 2,
            width: 4.2,
            depth: 0.9,
            hp: hasSoul(f,'irowall')?85:65,
            maxHp: hasSoul(f,'irowall')?85:65,
            life: 10.0,
            maxLife: 10.0,
            color: i === 0 ? 0xc084fc : i === 1 ? 0x38bdf8 : 0xf472b6,
          });
          this.summons.push({
            id: `sum_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: 'paint_creature',
            x: this.clampArena(f.x + Math.cos(a + 0.5) * 4.0),
            z: this.clampArena(f.z + Math.sin(a + 0.5) * 4.0),
            vx: 0,
            vz: 0,
            facingX: Math.cos(a + 0.5),
            facingZ: Math.sin(a + 0.5),
            radius: 0.9,
            hp: 55,
            maxHp: 55,
            life: 10.5,
            maxLife: 10.5,
            color: i === 0 ? 0xe879f9 : i === 1 ? 0x38bdf8 : 0xfbbf24,
            attackCooldown: 0,
            telegraphTimer: 0,
            paintAttacksLeft: hasSoul(f,'irocreature')?4:3,
          });
        }
        break;
      }
      case 'railway': {
        // Giant Express Train Pass-Through! (Unparryable ultimate finisher!)
        const startX = f.x - f.facingX * 14;
        const startZ = f.z - f.facingZ * 14;
        this.tracks.push({
          id: `track_${this.nextEntityId++}`,
          ownerId: f.id,
          x: this.clampArena(f.x + f.facingX * 6),
          z: this.clampArena(f.z + f.facingZ * 6),
          dirX: f.facingX,
          dirZ: f.facingZ,
          length: 28,
          width: 3.4,
          life: 6.0,
          maxLife: 6.0,
        });
        this.projectiles.push({
          id: `proj_${this.nextEntityId++}`,
          attackId: ultAtkId,
          ownerId: f.id,
          weaponId: 'railway',
          kind: 'giant_train',
          x: startX,
          y: 1.1,
          z: startZ,
          vx: f.facingX * 36,
          vz: f.facingZ * 36,
          radius: hasSoul(f,'railult')?3.3:2.8,
          damage: 55,
          knockback: 24.0,
          life: 2.2,
          maxLife: 2.2,
          pierce: true,
          reflectable: false,
          unparryable: true,
          color: 0xfbbf24,
          hitIds: new Set(),
        });
        break;
      }
      case 'enigma': {
        // UNKNOWN Ult: 「主導権崩壊 — BODY HIJACK」 (30s soul possession, no ult recharge during possession, NEVER resets S2 CD!)
        f.unknownPossessedTimer = 30.0;
        f.unknownState = 'POSSESSED';
        f.ultGauge = 0;
        this.emit('slash', {
          x: f.x,
          z: f.z,
          angle: 0,
          radius: 4.5,
          arc: Math.PI * 2,
          color: 0xdc2626,
          weaponId: 'enigma',
          isHeavy: true,
        });
        break;
      }
      case 'eraser': {
        // NULL Ult: 「連続空想 — IMAGINATION COMBO」 (5-step combo, unaffected by fatigue, does not clear fatigue)
        f.nullUltComboTimer = 1.35;
        f.nullUltComboStep = 0;
        break;
      }
      case 'handmirror': {
        // MIRROR Ult: 「鏡の世界 — MIRROR WORLD」 — Spawns 3 independent mirror clones around MIRROR (12s, 30% dmg)
        // Clear previous ult clones first
        this.summons = this.summons.filter((s) => !(s.ownerId === f.id && s.kind === 'mirror_clone' && s.isUltClone));
        for (let i = 0; i < 3; i++) {
          const a = (i / 3) * Math.PI * 2 + Math.atan2(f.facingZ, f.facingX);
          const pt = this.findSafePoint(f.x + Math.cos(a) * 4.2, f.z + Math.sin(a) * 4.2, f.radius);
          this.summons.push({
            id: `sum_${this.nextEntityId++}`,
            ownerId: f.id,
            kind: 'mirror_clone',
            x: pt.x,
            z: pt.z,
            vx: 0,
            vz: 0,
            facingX: Math.cos(a),
            facingZ: Math.sin(a),
            radius: 0.72,
            hp: 75,
            maxHp: 75,
            life: 12.0,
            maxLife: 12.0,
            color: 0x38bdf8,
            attackCooldown: 0.7 + i * 0.25,
            telegraphTimer: 0,
            isUltClone: true,
            mimicQueue: [],
          });
        }
        break;
      }
      case 'laptop': {
        // NORMAL PROGRAMMER Ult: 「ゲーム起動 — GAME START」 (20s chaotic handmade game world, sequential capped gimmicks)
        for (const oldZ of this.zones.filter((z) => z.ownerId === f.id && z.kind === 'prog_game_world')) {
          this.cleanupProgGameWorld(oldZ.id, f, false);
        }
        this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'prog_game_world'));
        const gameDist = this.resolveCastDist(f, 3.5, 0.0, 6.0);
        const gx = this.clampArena(f.x + f.facingX * gameDist);
        const gz = this.clampArena(f.z + f.facingZ * gameDist);
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: 'prog_game_world',
          x: gx,
          z: gz,
          dirX: f.facingX,
          dirZ: f.facingZ,
          radius: 12.5,
          life: 20.0,
          maxLife: 20.0,
          tickTimer: 0.6,
          phase: 0,
          color: 0xa3e635,
          enhancedV2: f.imaginationReleased,
        });
        this.emit('prog_game_banner', { kind: 'start', isPlayer: f.isPlayer, fighterName: f.name });
        break;
      }
      case 'glasses': {
        // EDITOR Ult: 「動画投稿 — UPLOAD」 — Sequential volley of homing Likes + piercing Comments (resets counts)
        const minLikes = this.mode === 'sandbox' ? 8 : 4;
        const minComments = this.mode === 'sandbox' ? 5 : 2;
        const likes = Math.min(30, Math.max(minLikes, Math.round(f.editorLikes)));
        const comments = Math.min(20, Math.max(minComments, Math.round(f.editorComments)));
        f.editorUploadLikesLeft = likes;
        f.editorUploadCommentsLeft = comments;
        f.editorUploadTimer = 0.05;
        f.editorUploadHitCounts = {};
        f.editorLikes = 0;
        f.editorComments = 0;
        const titles = [
          '空想剣を1024倍速にした結果www',
          '地面をカットして戦ってみた',
          'メガネが本体の人の戦闘記録',
        ];
        const title = titles[Math.floor(Math.random() * titles.length)];
        this.emit('editor_upload_card', {
          title,
          likes,
          comments,
          isPlayer: f.isPlayer,
          fighterName: f.name,
        });
        break;
      }
      case 'catheadband': {
        // CATTIA Ult: 「ナインライブス — NINE LIVES」 — 15s Giant Spirit Cat summon (independent 260 HP, up to 9 telegraphed dashes)
        this.summons = this.summons.filter((s) => !(s.ownerId === f.id && s.kind === 'cattia_giant_cat'));
        const sx = this.clampArena(f.x + f.facingX * 2.2);
        const sz = this.clampArena(f.z + f.facingZ * 2.2);
        this.summons.push({
          id: `sum_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: 'cattia_giant_cat',
          x: sx,
          z: sz,
          vx: 0,
          vz: 0,
          facingX: f.facingX,
          facingZ: f.facingZ,
          radius: 1.35,
          hp: 260,
          maxHp: 260,
          life: 15.0,
          maxLife: 15.0,
          color: 0x93c5fd,
          attackCooldown: 0.45,
          telegraphTimer: 0,
          dashesLeft: 9,
          dashCooldowns: {},
          dashDirX: f.facingX,
          dashDirZ: f.facingZ,
          dashActiveTimer: 0,
        });
        f.cattiaMood = 'fierce';
        f.cattiaSoulWord = 'まもる！！';
        f.cattiaSoulWordTimer = 3.0;
        this.emit('cattia_sfx', { kind: 'meow', pitch: 0.72, isPlayer: f.isPlayer });
        this.tryTriggerSpecialResonance(f);
        break;
      }
      case 'flipbook': {
        // ANIMATION Ult: 「作画解放 — ANIMATION OVERDRIVE」 (20s buff, does NOT reset attack/skill cooldowns!)
        f.animOverdriveTimer = hasSoul(f,'animult')?23:20;
        f.animFrameGauge = Math.min(100, f.animFrameGauge + 35);
        this.emit('slash', {
          x: f.x,
          z: f.z,
          angle: 0,
          radius: 4.8,
          arc: Math.PI * 2,
          color: 0xfacc15,
          weaponId: 'flipbook',
          isHeavy: true,
        });
        this.tryTriggerSpecialResonance(f);
        break;
      }
      case 'headphones': {
        // MUSICIAN Ult: 「サビ突入 — CLIMAX」 (15s rhythmic shockwave aura with telegraph rings)
        f.musicClimaxTimer = 12.0; f.musicUltHits={};
        f.musicClimaxBeatTimer = 0.55;
        f.musicClimaxTelegraph = 0;
        f.musicClimaxHitTimers = {};
        this.tryTriggerSpecialResonance(f);
        break;
      }
      case 'blocks': {
        // CONSTRUCTION Ult: 「巨大建築 — BLOCK TITAN」 (20s rideable giant block robot, independent HP 90, 5 destructible/repairable parts)
        f.constMenuTimer = 0;
        f.constTitanTimer = 20.0;
        f.constTitanMaxHp = 90;
        f.constTitanHp = 90;
        f.constTitanShieldTimer = 0;
        f.constTitanParts = createFreshTitanParts();
        this.emit('slash', {
          x: f.x,
          z: f.z,
          angle: 0,
          radius: 4.5,
          arc: Math.PI * 2,
          color: 0xf97316,
          weaponId: 'blocks',
          isHeavy: true,
        });
        this.emit('creative_sfx', { kind: 'block_build', isPlayer: f.isPlayer });
        this.tryTriggerSpecialResonance(f);
        // Trigger rival banter if CRUSHER is in the match!
        const rivalCrusher = this.fighters.find((ft) => ft.alive && ft.characterId === 'crusher');
        if (rivalCrusher) {
          this.emitCrusherRivalBanter(rivalCrusher, f, 'titan');
        }
        break;
      }
      case 'bowling': {
        // BOWLER Ult: 「パーフェクトゲーム — PERFECT GAME 300」 (15s duration, 12 sequential giant balls, 45s CD after ending)
        f.bowlerUltTimer = 15.0;
        f.bowlerUltThrowsLeft = 12;
        f.bowlerUltThrowTimer = 0.25;
        f.bowlerUltScore = 0;
        f.bowlerUltOriginX = f.x;
        f.bowlerUltOriginZ = f.z;
        f.bowlerUltDirX = f.facingX;
        f.bowlerUltDirZ = f.facingZ;
        this.emit('time_strike_sfx', { kind: 'strike', isPlayer: f.isPlayer });
        this.tryTriggerSpecialResonance(f);
        break;
      }
      case 'pocketwatch': {
        f.chronosClockHours=f.imaginationReleased?24:12;
        // CHRONOS Ult: 「時間崩壊 — CLOCK BREAK」 (12s duration, 6m giant clock face with rotating Hour/Minute/Second hands, 40s CD after ending)
        const dist = this.resolveCastDist(f, 4.5, 0, 8.0);
        const cx = this.clampArena(f.x + f.facingX * dist);
        const cz = this.clampArena(f.z + f.facingZ * dist);
        this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'chronos_clock_break'));
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: 'chronos_clock_break',
          x: cx,
          z: cz,
          dirX: f.facingX,
          dirZ: f.facingZ,
          radius: 6.0,
          life: 12.0,
          maxLife: 12.0,
          tickTimer: 0,
          phase: 0,
          color: 0xeab308,
          hourAngle: 0,
          minuteAngle: Math.PI * 0.66,
          secondAngle: Math.PI * 1.33,
          handHitCooldowns: {},
        });
        this.emit('time_strike_sfx', { kind: 'midnight_bell', isPlayer: f.isPlayer });
        this.tryTriggerSpecialResonance(f);
        break;
      }
      case 'fishbowl': {
        // AQUARIUM Ultimate: 「深海からの訪問者 — OCEAN GIANT」 (0.8s telegraph -> 25m x 5m giant whale dealing 65 dmg + KB + 8s stream)
        const cx = this.clampArena(f.x + f.facingX * 11.0);
        const cz = this.clampArena(f.z + f.facingZ * 11.0);
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: 'aquarium_whale_telegraph',
          x: cx,
          z: cz,
          dirX: f.facingX,
          dirZ: f.facingZ,
          radius: 12.5,
          width: 5.0,
          depth: 25.0,
          life: 0.8,
          maxLife: 0.8,
          tickTimer: 0,
          phase: 0,
          color: 0x0284c7,
          originX: f.x,
          originZ: f.z,
        });
        break;
      }
      case 'toolbox': {
        // CRUSHER Ultimate: 「完全解体 — FULL DISMANTLE」 (0.55s telegraph -> giant demolition claw arm dealing 35% max durability to robots, 52 AoE to general enemies)
        const cx = this.clampArena(f.x + f.facingX * 6.5);
        const cz = this.clampArena(f.z + f.facingZ * 6.5);
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: 'crusher_ult_telegraph',
          x: cx,
          z: cz,
          dirX: f.facingX,
          dirZ: f.facingZ,
          radius: 6.8,
          width: 4.4,
          depth: 13.5,
          life: 0.55,
          maxLife: 0.55,
          tickTimer: 0,
          phase: 0,
          color: 0xef4444,
          originX: f.x,
          originZ: f.z,
        });
        break;
      }
      case 'chemkit': {
        // CHEMIST Ultimate: 「連鎖反応 — CHAIN REACTION」 (CD 35s) — prioritizes reagent traces near enemies (spawns extra if <3)!
        const ownTraces = this.zones.filter((z) => z.ownerId === f.id && z.kind === 'chem_trace');
        this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'chem_trace'));
        const enemies = this.fighters.filter((ft) => ft.alive && ft.id !== f.id && ft.team !== f.team);
        const sortedTraces = [...ownTraces].sort((a, b) => {
          const da = enemies.length > 0 ? Math.min(...enemies.map((e) => Math.hypot(e.x - a.x, e.z - a.z))) : 99;
          const db = enemies.length > 0 ? Math.min(...enemies.map((e) => Math.hypot(e.x - b.x, e.z - b.z))) : 99;
          return da - db;
        });
        f.chemChainQueue = sortedTraces.slice(0, hasSoul(f,'chemchain')?8:6).map((z) => ({
          x: z.x,
          z: z.z,
          kind: z.chemKind ?? 'red',
          level: z.chemLevel ?? 1,
        }));
        // If fewer than 3 traces exist, spawn extra chain nodes near nearest enemy (or ahead of CHEMIST)
        if (f.chemChainQueue.length < 3) {
          const kinds: ChemReagentKind[] = ['red', 'blue', 'green'];
          const anchor = enemies.length > 0
            ? [...enemies].sort((a, b) => Math.hypot(a.x - f.x, a.z - f.z) - Math.hypot(b.x - f.x, b.z - f.z))[0]
            : null;
          while (f.chemChainQueue.length < 3) {
            const idx = f.chemChainQueue.length;
            const ang = Math.atan2(f.facingZ, f.facingX) + (idx - 1) * 0.65;
            const bx = anchor ? anchor.x + Math.cos(ang) * (idx === 0 ? 0.5 : 2.4) : f.x + Math.cos(ang) * (4.2 + idx * 1.3);
            const bz = anchor ? anchor.z + Math.sin(ang) * (idx === 0 ? 0.5 : 2.4) : f.z + Math.sin(ang) * (4.2 + idx * 1.3);
            f.chemChainQueue.push({
              x: this.clampArena(bx),
              z: this.clampArena(bz),
              kind: kinds[idx % 3],
              level: f.chemInLab || f.imaginationReleased ? 2 : 1,
            });
          }
        }
        f.chemChainTimer = 0.08;
        break;
      }
      case 'toymousetrap': {
        // MOUSETRAP Ultimate: 「連鎖トラップ — CHAIN TRAP」 (CD 35s) — links all active traps/decoys so 1 trigger cascades with escalating dmg!
        f.mousetrapChainActiveTimer = hasSoul(f,'trapfast')?15:12;
        f.mousetrapChainHits = {};
        const ownTrapZones = this.zones.filter(
          (z) =>
            z.ownerId === f.id &&
            (this.isMouseTrap(z) && z.kind !== 'mousetrap_dummy')
        );
        const ownDecoys = this.summons.filter((s) => s.ownerId === f.id && s.kind === 'mousetrap_decoy');
        if (ownTrapZones.length + ownDecoys.length === 0) {
          const baseA = Math.atan2(f.facingZ, f.facingX);
          for (let k = -1; k <= 1; k++) {
            const ang = baseA + k * 0.55;
            const tx = this.clampArena(f.x + Math.cos(ang) * 4.8);
            const tz = this.clampArena(f.z + Math.sin(ang) * 4.8);
            this.zones.push({
              id: `zone_${this.nextEntityId++}`,
              ownerId: f.id,
              kind: k === 0 ? 'mousetrap_bomb_box' : 'mousetrap_snare',
              x: tx,
              z: tz,
              dirX: f.facingX,
              dirZ: f.facingZ,
              radius: 1.85,
              life: 10.0,
              maxLife: 10.0,
              tickTimer: 0,
              phase: 0,
              color: 0xf97316,
              trapArmedTimer: 0,
              trapLinked: true,
            });
          }
          this.triggerMousetrapChain(f, f.x + f.facingX * 4.8, f.z + f.facingZ * 4.8);if(f.mtUltHold>=.45){f.mousetrapChainTimer=.5;for(const q of f.mousetrapChainQueue)this.newSpecialZone(f,'mt_warning',q.x,q.z,3.8,.5+q.step*.2,0xf97316);}
        } else {
          for (const z of ownTrapZones) z.trapLinked = true;
          for (const s of ownDecoys) s.trapLinked = true;
          const trigZone = ownTrapZones.find((z) =>
            this.fighters.some((e) => e.alive && e.team !== f.team && Math.hypot(e.x - z.x, e.z - z.z) <= z.radius + 2.4)
          );
          if(f.mtUltHold>=.45){this.triggerMousetrapChain(f);f.mousetrapChainTimer=.5;for(const q of f.mousetrapChainQueue)this.newSpecialZone(f,'mt_warning',q.x,q.z,3.8,.5+q.step*.2,0xf97316);}else if (trigZone) this.triggerMousetrapChain(f, trigZone.x, trigZone.z);
        }
        break;
      }
      case 'redbutton': {
        // SWITCH Ultimate: 「絶対に押すな！ — DO NOT PRESS!」 (CD 35s) — places giant red button linked to all devices!
        const dist = this.resolveCastDist(f, 4.5, 1.5, 6.5);
        const tx = this.clampArena(f.x + f.facingX * dist);
        const tz = this.clampArena(f.z + f.facingZ * dist);
        this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'switch_big_button'));
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: 'switch_big_button',
          x: tx,
          z: tz,
          dirX: f.facingX,
          dirZ: f.facingZ,
          radius: 2.2,
          life: 14.0,
          maxLife: 14.0,
          tickTimer: 0,
          phase: 0,
          color: 0xef4444,
          trapArmedTimer: 0.45,
        });
        const ownDevs = this.zones.filter((z) => z.ownerId === f.id && z.kind === 'switch_device');
        if (ownDevs.length < 2) {
          const extraKinds: SwitchDeviceKind[] = ['bomb', 'emp'];
          for (let k = ownDevs.length; k < 2; k++) {
            const ang = k * Math.PI + Math.atan2(f.facingZ, f.facingX);
            const dx = this.clampArena(tx + Math.cos(ang) * 3.4);
            const dz = this.clampArena(tz + Math.sin(ang) * 3.4);
            const dk = extraKinds[k];
            this.zones.push({
              id: `zone_${this.nextEntityId++}`,
              ownerId: f.id,
              kind: 'switch_device',
              switchDeviceKind: dk,
              switchNodeNum: f.switchNextNodeNum++,
              switchLinked: true,
              switchTargets: [],
              switchGate: 'OR',
              switchRetriggerCd: 0,
              originX: tx,
              originZ: tz,
              x: dx,
              z: dz,
              dirX: f.facingX,
              dirZ: f.facingZ,
              radius: 3.2,
              life: 18.0,
              maxLife: 18.0,
              tickTimer: 0,
              phase: 0,
              color: this.getSwitchDeviceColor(dk),
            });
          }
        }
        for (const z of this.zones) {
          if (z.ownerId === f.id && z.kind === 'switch_device') {
            z.switchLinked = true;
            z.originX = tx;
            z.originZ = tz;
          }
        }
        break;
      }
      case 'slimejar': {
        // SLIME Ultimate: 「PREDATION — スライム捕食」 (CD 35s) — giant slime dome pulling enemies inward then bursting!
        const dist = this.resolveCastDist(f, 4.5, 1.5, 6.5);
        const tx = this.clampArena(f.x + f.facingX * dist);
        const tz = this.clampArena(f.z + f.facingZ * dist);
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: 'slime_predation',
          x: tx,
          z: tz,
          dirX: f.facingX,
          dirZ: f.facingZ,
          radius: 6.2,
          life: 2.4,
          maxLife: 2.4,
          tickTimer: 0,
          phase: 0,
          color: 0x34d399,
        });
        break;
      }
      case 'blankcards': {
        // CARD MAKER Ultimate: 「新カードパック — BOOSTER PACK」 (CD 35s) — fires up to 5 crafted cards in sequence with escalating combo synergy!
        const sourceCards: CraftedCardDef[] = [];
        if (f.cardTempSlot) sourceCards.push(f.cardTempSlot);
        for (const c of f.cardDeck) {
          if (sourceCards.length < 5) sourceCards.push(c);
        }
        const comboMults = [0.74, 0.82, 0.9, 0.98, 1.1];
        const pack: CraftedCardDef[] = sourceCards.map((c, idx) => ({
          ...c,
          power: Math.max(10, Math.round(c.power * (comboMults[idx] ?? 0.9))),
        }));
        const promoMethods: CardMethodKind[] = ['line', 'aoe', 'homing', 'line', 'aoe'];
        const promoElems: CardElementKind[] = ['fire', 'ice', 'electric', 'water', 'fire'];
        const promoEffects: CardEffectKind[] = ['knockback', 'slow', 'pull', 'heal', 'knockback'];
        while (pack.length < 5) {
          const idx = pack.length;
          const base = this.buildCraftedCardObject(f, promoMethods[idx], promoElems[idx], promoEffects[idx], 'instant');
          pack.push({ ...base, power: Math.max(10, Math.round(base.power * (comboMults[idx] ?? 0.9))) });
        }
        if(hasSoul(f,'cardpack')&&pack.length)pack.push({...pack[0],power:Math.max(5,Math.round(pack[0].power*.55))});
        f.cardPackQueue = pack;
        f.cardPackTimer = 0.05;
        break;
      }
      case 'deckcase': {
        // DUELIST Ultimate: 「切り札召喚 — ACE SUMMON」 (CD 35s) — summons configured Legendary Trump Monster + restores +3 Mana!
        const dist = this.resolveCastDist(f, 4.5, 1.5, 6.5);
        const tx = this.clampArena(f.x + f.facingX * dist);
        const tz = this.clampArena(f.z + f.facingZ * dist);
        f.duelistMana = Math.min(10, f.duelistMana + (hasSoul(f,'dumanna')?4:3));
        const legKind = f.duelistLegendKind ?? 'omega_dragon';
        const legMeta = DUELIST_LEGEND_META[legKind];
        this.summons = this.summons.filter((s) => !(s.ownerId === f.id && s.kind === 'duel_legend'));
        this.summons.push({
          id: `sum_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: 'duel_legend',
          duelCardKind: 'dragon',
          duelLegendKind: legKind,
          duelEvolved: true,
          x: tx,
          z: tz,
          vx: 0,
          vz: 0,
          facingX: f.facingX,
          facingZ: f.facingZ,
          radius: legKind === 'aegis_titan' ? 1.35 : 1.25,
          hp: legMeta.hp,
          maxHp: legMeta.hp,
          life: hasSoul(f,'dulegend')?20:16,
          maxLife: hasSoul(f,'dulegend')?20:16,
          color: legMeta.color,
          attackCooldown: 0.4,
          telegraphTimer: 0,
        });
        break;
      }
      case 'drinkbottle': {
        // DRINKER Ultimate: 「SODA ROCKET」 — mount giant soda bottle for up to 6.0s at 2.5x speed (NO invincibility!)
        f.drinkerRocketTimer = hasSoul(f,'drrocket')?7:6;
        f.drinkerRocketDirX = f.facingX;
        f.drinkerRocketDirZ = f.facingZ;
        f.drinkerRocketContactCds = {};
        f.drinkerRocketSprayTimer = 0.12;
        f.drinkerRocketSprayCds = {};
        f.isCharging = false;
        f.chargeTimer = 0;
        f.drinkerDrinkMotionTimer = 0;
        f.drinkerDrinkPending = null;
        f.drinkerWheelOpen = false;
        break;
      }
      case 'chalk': {
        // CHALK Ultimate: 「黒板いっぱいの落書き」 — opens 6s giant blackboard for up to 5 free shapes at 75% DMG!
        f.chalkUltHits={};f.chalkUltZoneIds=[];f.chalkAutoUlt=f.fourHoldUlt<.4;
        f.chalkDrawMode=f.chalkAutoUlt?'none':'ult';f.chalkUltOpenTimer=f.chalkAutoUlt?0:6;
        const attackNotes=f.chalkNotebook.filter(n=>['triangle','star','cross','arrow'].includes(n.shape));
        f.chalkUltQueue=f.chalkAutoUlt?Array.from({length:hasSoul(f,'chalkult')?6:5},(_,i)=>{const n=attackNotes.length?attackNotes[i%attackNotes.length]:null;return {shape:n?.shape??'triangle',x:f.x+f.facingX*5,z:f.z+f.facingZ*5,radius:n?.radius??3,dirX:f.facingX,dirZ:f.facingZ};}):[];
        f.chalkUltSpawnTimer=0;
        break;
      }
      case 'flipphone': {
        // Flip phone Ultimate: 「GROUP CALL」 — connects up to 4 registered enemies for 8s (30% dmg relay, no recursion).
        // 1v1 fallback: if fewer than 2 alive enemies can be connected, deals direct special signal damage (25 DMG)!
        const maxDist = f.renInConnectedWorld ? 28.0 : 22.0;
        const regEnemies = f.renAddressBook
          .map((id) => this.fighters.find((ft) => ft.id === id))
          .filter((ft): ft is FighterState => Boolean(ft && ft.alive && ft.id !== f.id && ft.team !== f.team && Math.hypot(ft.x - f.x, ft.z - f.z) <= maxDist));
        // If fewer than 2 registered enemies, also check nearby alive enemies in range for 1v1 fallback
        if (regEnemies.length >= 2) {
          f.renGroupCallTargetIds = regEnemies.slice(0, 4).map((e) => e.id);
          f.renGroupCallTimer = 8.0;
          for (const e of regEnemies.slice(0, 4)) {
            this.emit('slash', {
              x: e.x,
              z: e.z,
              angle: 0,
              radius: 1.8,
              arc: Math.PI * 2,
              color: 0x84cc16,
              weaponId: 'flipphone',
              isHeavy: true,
            });
          }
        } else {
          // 1v1 fallback: direct special communication signal to registered enemy or nearest enemy
          let soloTarget: FighterState | null = regEnemies[0] ?? null;
          if (!soloTarget) {
            let bestD = 999;
            for (const cand of this.fighters) {
              if (!cand.alive || cand.id === f.id || cand.team === f.team) continue;
              const d = Math.hypot(cand.x - f.x, cand.z - f.z);
              if (d < bestD) {
                bestD = d;
                soloTarget = cand;
              }
            }
          }
          if (soloTarget) {
            this.registerRenContact(f, soloTarget.id);
            const dx = soloTarget.x - f.x;
            const dz = soloTarget.z - f.z;
            const dl = Math.hypot(dx, dz) || 1;
            this.applyDamage(soloTarget, f, 25, (dx / dl) * 12.5, (dz / dl) * 12.5, 0xe11d48, true, {
              attackId: ultAtkId,
              hitStopTier: 'ult',
              noUltCharge: true,
            });
            this.emit('slash', {
              x: soloTarget.x,
              z: soloTarget.z,
              angle: 0,
              radius: 2.8,
              arc: Math.PI * 2,
              color: 0xe11d48,
              weaponId: 'flipphone',
              isHeavy: true,
            });
          }
        }
        break;
      }
    }
  }

  /**
   * Wall-safe forward lunge for melee normal attacks (strictly capped <= 0.5m, never clips obstacles/walls).
   */
  private applySafeForwardLunge(f: FighterState, rawDist: number): void {
    const dist = Math.min(0.5, Math.max(0, rawDist));
    if (dist <= 0.001) return;
    const steps = 4;
    const step = dist / steps;
    for (let i = 0; i < steps; i++) {
      const nx = f.x + f.facingX * step;
      const nz = f.z + f.facingZ * step;
      if (Math.abs(nx) > ARENA_HALF_SIZE - f.radius || Math.abs(nz) > ARENA_HALF_SIZE - f.radius) {
        break;
      }
      if (
        !this.isPointInEditorCut(nx, nz) &&
        (this.pointHitsStaticObstacle(nx, nz, f.radius * 0.92) || this.pointHitsAnyEnemyWall(nx, nz, f.radius * 0.92, f.id))
      ) {
        break;
      }
      f.x = nx;
      f.z = nz;
    }
  }

  private performMeleeArc(
    attacker: FighterState,
    range: number,
    arcRad: number,
    damage: number,
    knockback: number,
    color: number,
    isHeavy: boolean,
    attackId = `melee_${this.nextAttackId++}`,
    hitStopTier: keyof typeof HIT_STOP_DURATIONS = isHeavy ? 'heavy' : 'normal',
    slowDuration = 0,
    isPurePhysical = false,
    canDeflect = false
  ): number {
    const faceAngle = Math.atan2(attacker.facingZ, attacker.facingX);
    this.emit('slash', {
      x: attacker.x,
      z: attacker.z,
      angle: faceAngle,
      radius: range,
      arc: arcRad,
      color,
      weaponId: attacker.weaponId,
      isHeavy,
    });

    // Melee-exclusive 「空想弾き — IMAGINATION DEFLECT」: destroys up to 1 nearby deflectable enemy projectile colliding with melee arc (1.5s internal CD)
    if (canDeflect && attacker.deflectCooldown <= 0 && this.projectiles.length > 0) {
      const maxCheckDist = range + 1.1;
      const maxCheckDistSq = maxCheckDist * maxCheckDist;
      for (let pi = this.projectiles.length - 1; pi >= 0; pi--) {
        const p = this.projectiles[pi];
        if (!p.deflectable || p.pierce || p.unparryable || p.ownerId === attacker.id) continue;
        // Quick squared-distance pre-filter so we never run trig on distant projectiles
        const pdx = p.x - attacker.x;
        const pdz = p.z - attacker.z;
        const dSq = pdx * pdx + pdz * pdz;
        if (dSq > maxCheckDistSq) continue;
        const pOwner = this.fighters.find((ft) => ft.id === p.ownerId);
        if (pOwner && pOwner.team === attacker.team) continue;
        const pDist = Math.sqrt(dSq);
        if (pDist > range + p.radius) continue;
        if (arcRad < Math.PI * 1.99 && pDist > 0.01) {
          const toAng = Math.atan2(pdz, pdx);
          let diff = toAng - faceAngle;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          if (Math.abs(diff) > arcRad * 0.5) continue;
        }
        // Destroy exactly 1 projectile and start 1.5s internal CD (distinct from Parry which reflects!)
        this.projectiles.splice(pi, 1);
        attacker.deflectCooldown = DEFLECT_INTERNAL_COOLDOWN;
        this.emit('deflect', { fighterId: attacker.id, x: p.x, z: p.z, color });
        break;
      }
    }

    let hitsLanded = 0;
    for (const target of this.fighters) {
      if (!target.alive || target.id === attacker.id) continue;
      const dx = target.x - attacker.x;
      const dz = target.z - attacker.z;
      const dist = Math.hypot(dx, dz);
      if (dist > range + target.radius) continue;
      if (attacker.characterId === 'lightbearer' && !this.voltVisible(attacker, target)) continue;

      if (arcRad < Math.PI * 1.99 && dist > 0.01) {
        const toAngle = Math.atan2(dz, dx);
        let diff = toAngle - faceAngle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        if (Math.abs(diff) > arcRad * 0.5) continue;
      }

      const nx = dist > 0.01 ? dx / dist : attacker.facingX;
      const nz = dist > 0.01 ? dz / dist : attacker.facingZ;
      const landed = this.applyDamage(target, attacker, damage, nx * knockback, nz * knockback, color, isHeavy, {
        attackId,
        hitStopTier,
        isMelee: true,
        isPurePhysical,
      });
      if (landed) {
        hitsLanded++;
        if (slowDuration > 0) {
          target.slowTimer = Math.max(target.slowTimer, slowDuration);
          target.slowFactor = Math.min(target.slowFactor, 0.55);
          this.triggerSignalPassive(attacker);
        }
      }
    }

    // Also damage painted walls & desktop windows (CRUSHER deals 2x dmg to buildings/machines, +35% in Factory)
    const crusherStructMult = attacker.characterId === 'crusher' ? 2.0 * (attacker.imaginationReleased ? 1.35 : 1.0) : 1.0;
    for (const wall of this.walls) {
      if (wall.ownerId === attacker.id) continue;
      if (Math.hypot(wall.x - attacker.x, wall.z - attacker.z) < range + wall.width * 0.4) {
        this.damageWallByAttacker(wall, attacker, Math.round(damage * crusherStructMult));
      }
    }

    // Also damage enemy mirror clones, paint creatures, turrets, and UNKNOWN separated souls
    for (let i = this.summons.length - 1; i >= 0; i--) {
      const s = this.summons[i];
      if (!s || s.ownerId === attacker.id) continue;
      if (Math.hypot(s.x - attacker.x, s.z - attacker.z) <= range + s.radius) {
        this.damageSummon(s, attacker, Math.round(damage * crusherStructMult), color, isHeavy);
      }
    }
    return hitsLanded;
  }

  private spawnProjectile(
    owner: FighterState,
    kind: ProjectileEntity['kind'],
    dirX: number,
    dirZ: number,
    speed: number,
    radius: number,
    damage: number,
    knockback: number,
    life: number,
    pierce: boolean,
    reflectable: boolean,
    color: number,
    attackId = `proj_${this.nextAttackId++}`,
    unparryable = false,
    backOffset = 0,
    extra?: Partial<Pick<ProjectileEntity, 'slowDuration' | 'slowFactor' | 'bouncesLeft' | 'reflectedCloneIds' | 'cracked' | 'isMimic' | 'isSplitChild' | 'noUltCharge' | 'homing' | 'maxPierceHits' | 'deflectable' | 'applyOptimalRange' | 'beatRating' | 'curveAccel' | 'pierceDmgDecay' | 'perEnemyHitCooldown' | 'isBowlerFrameThrow' | 'isBowlerTurkey' | 'isBowlerUltBall' | 'spinAngle' | 'wallBounceable' | 'maxTravelDist' | 'lingerStopped' | 'isCopiedAttack' | 'structDmgMult' | 'armorPiercePct' | 'titanPartDmgMult' | 'chemKind' | 'cardElement' | 'cardEffect' | 'cardSecondaryEffect' | 'drinkA' | 'drinkB' | 'drinkSecondaryColor' | 'renTargetId' | 'renIsHeal' | 'renIgnoreWalls' | 'reiPuzzleColor' | 'reiRhythmRating' | 'reiSubProc' | 'reiStormBatchId' | 'reiDamageCap' | 'bugPrimary' | 'bugCharged' | 'bugEcho'>>,
    originOverride?: { x: number; z: number }
  ): void {
    const startOffset = owner.radius + radius + 0.15 - backOffset;
    const ox = originOverride ? originOverride.x + dirX * (radius + 0.35) : owner.x + dirX * startOffset;
    const oz = originOverride ? originOverride.z + dirZ * (radius + 0.35) : owner.z + dirZ * startOffset;
    const defaultDeflectable =
      !pierce &&
      !unparryable &&
      kind !== 'car' &&
      kind !== 'giant_train' &&
      kind !== 'train_express' &&
      kind !== 'unknown_beam' &&
      kind !== 'cut_ground' &&
      kind !== 'cut_rock' &&
      kind !== 'comment_pierce';
    this.projectiles.push({
      id: `proj_${this.nextEntityId++}`,
      attackId,
      ownerId: owner.id,
      weaponId: owner.weaponId,
      kind,
      x: ox,
      y: 0.95,
      z: oz,
      spawnX: ox,
      spawnZ: oz,
      vx: dirX * speed,
      vz: dirZ * speed,
      radius,
      damage,
      knockback,
      life,
      maxLife: life,
      pierce,
      reflectable,
      unparryable,
      deflectable: extra?.deflectable ?? defaultDeflectable,
      color,
      hitIds: new Set(),
      ...extra,
    });
  }

  private isFrontalHit(defender: FighterState, sourceX: number, sourceZ: number): boolean {
    const dx = sourceX - defender.x;
    const dz = sourceZ - defender.z;
    const len = Math.hypot(dx, dz);
    if (len < 0.01) return true;
    const dot = (dx / len) * defender.facingX + (dz / len) * defender.facingZ;
    return dot > 0.1; // Blocks frontal hemisphere only; cannot parry from behind
  }

  private emitUmbrellaReleasedShockwave(defender: FighterState): void {
    if (!defender.imaginationReleased || defender.weaponId !== 'umbrella') return;
    const shockId = `ushock_${this.nextAttackId++}`;
    this.emit('slash', {
      x: defender.x,
      z: defender.z,
      angle: 0,
      radius: 5.0,
      arc: Math.PI * 2,
      color: 0x38bdf8,
      weaponId: 'umbrella',
      isHeavy: true,
    });
    for (const other of this.fighters) {
      if (!other.alive || other.id === defender.id) continue;
      const dx = other.x - defender.x;
      const dz = other.z - defender.z;
      const dist = Math.hypot(dx, dz);
      if (dist <= 5.0 + other.radius) {
        const nx = dist > 0.01 ? dx / dist : defender.facingX;
        const nz = dist > 0.01 ? dz / dist : defender.facingZ;
        this.applyDamage(other, defender, 16, nx * 16, nz * 16, 0x38bdf8, true, {
          attackId: shockId,
          hitStopTier: 'normal',
        });
      }
    }
  }

  private updateProjectiles(dt: number): void {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];

      // CHRONOS TIME STOP / TIME STRIKE frozen projectile: pause movement & lifetime, resume exact velocity when thawed!
      if (p.timeFrozenTimer !== undefined && p.timeFrozenTimer > 0) {
        p.timeFrozenTimer = Math.max(0, p.timeFrozenTimer - dt);
        if (p.timeFrozenTimer <= 0 && p.frozenVx !== undefined && p.frozenVz !== undefined) {
          p.vx = p.frozenVx;
          p.vz = p.frozenVz;
          p.frozenVx = undefined;
          p.frozenVz = undefined;
        }
        continue;
      }

      // Tick per-enemy bounce hit cooldowns (prevents bounced bowling balls from infinitely hitting the same enemy)
      if (p.perEnemyHitCooldown) {
        for (const key of Object.keys(p.perEnemyHitCooldown)) {
          p.perEnemyHitCooldown[key] -= dt;
          if (p.perEnemyHitCooldown[key] <= 0) delete p.perEnemyHitCooldown[key];
        }
      }

      p.life -= dt;
      if (p.life <= 0) {
        if (p.kind === 'chem_flask' || p.kind === 'chem_heavy') {
          const chemOwner = this.fighters.find((ft) => ft.id === p.ownerId);
          if (chemOwner && chemOwner.alive) {
            this.spawnChemTrace(chemOwner, p.x, p.z, p.chemKind ?? 'red', p.kind === 'chem_heavy' ? 2.2 : 1.65);
          }
        } else if (p.kind === 'soda_rocket_giant') {
          const rOwner = this.fighters.find((ft) => ft.id === p.ownerId) ?? null;
          this.detonateSodaRocketBottle(rOwner, p.x, p.z);
        } else if (p.kind === 'rei_block_shot') {
          const rOwner = this.fighters.find((ft) => ft.id === p.ownerId);
          if (rOwner && rOwner.alive) {
            this.spawnReiPuzzleBlock(rOwner, p.x, p.z, p.reiPuzzleColor ?? 'blue', Boolean(p.reiSubProc));
          }
        } else if (p.kind === 'rei_bomb') {
          const rOwner = this.fighters.find((ft) => ft.id === p.ownerId) ?? null;
          this.detonateReiBomb(rOwner, p.x, p.z);
        }
        this.projectiles.splice(i, 1);
        continue;
      }

      // BOWLER Curve Shot lateral curvature (exact match with predictive curve reticle!)
      if (p.curveAccel && Math.abs(p.curveAccel) > 0.001) {
        const turn = p.curveAccel * dt;
        const c = Math.cos(turn);
        const s = Math.sin(turn);
        const nvx = p.vx * c - p.vz * s;
        const nvz = p.vx * s + p.vz * c;
        p.vx = nvx;
        p.vz = nvz;
      }

      if (p.kind === 'bowling_ball' || p.kind === 'bowling_curve' || p.kind === 'bowling_giant') {
        const spd = Math.hypot(p.vx, p.vz);
        p.spinAngle = (p.spinAngle ?? 0) + (spd / Math.max(0.3, p.radius)) * dt;
      }

      if (p.homing) {
        const ownerFighter = this.fighters.find((ft) => ft.id === p.ownerId);
        const ownerTeam = ownerFighter?.team;
        let bestT: FighterState | null = null;
        if (p.renTargetId) {
          const explicit = this.fighters.find((ft) => ft.id === p.renTargetId && ft.alive);
          if (explicit) bestT = explicit;
        }
        if (!bestT && !p.renIsHeal) {
          let bestD = 14.0;
          for (const cand of this.fighters) {
            if (!cand.alive || cand.id === p.ownerId || (ownerTeam !== undefined && cand.team === ownerTeam) || p.hitIds.has(cand.id)) continue;
            const d = Math.hypot(cand.x - p.x, cand.z - p.z);
            if (d < bestD && d > 0.1) {
              bestD = d;
              bestT = cand;
            }
          }
        }
        if (bestT) {
          const spd = Math.hypot(p.vx, p.vz) || 20;
          const curA = Math.atan2(p.vz, p.vx);
          const desA = Math.atan2(bestT.z - p.z, bestT.x - p.x);
          let diff = desA - curA;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          const turnRate =
            p.kind === 'ren_send_mail'
              ? 16.0
              : p.kind === 'ren_signal'
              ? ownerFighter?.renInConnectedWorld
                ? 5.6
                : 3.1
              : 6.2;
          const maxTurn = turnRate * dt;
          const newA = curA + Math.max(-maxTurn, Math.min(maxTurn, diff));
          p.vx = Math.cos(newA) * spd;
          p.vz = Math.sin(newA) * spd;
        }
      }

      if (p.lingerStopped) {
        continue;
      }

      const prevX = p.x;
      const prevZ = p.z;
      p.x += p.vx * dt;
      p.z += p.vz * dt;

      // REN SEND heal mail to ally (ignores walls and heals target ally on arrival)
      if (p.kind === 'ren_send_mail' && p.renIsHeal && p.renTargetId) {
        const allyTarget = this.fighters.find((ft) => ft.id === p.renTargetId && ft.alive);
        if (allyTarget && Math.hypot(allyTarget.x - p.x, allyTarget.z - p.z) <= allyTarget.radius + p.radius + 0.5) {
          allyTarget.hp = Math.min(allyTarget.maxHp, allyTarget.hp + p.damage);
          this.emit('pickup', { x: allyTarget.x, z: allyTarget.z, effect: 'heal' });
          this.projectiles.splice(i, 1);
          continue;
        }
      }

      // CATTIA Tail Feint: stop and linger visibly once maxTravelDist (12m) is reached so recast leap remains available for 2s
      if (p.kind === 'cat_feint' && p.maxTravelDist !== undefined && p.spawnX !== undefined && p.spawnZ !== undefined) {
        const dx = p.x - p.spawnX;
        const dz = p.z - p.spawnZ;
        const traveled = Math.hypot(dx, dz);
        if (traveled >= p.maxTravelDist) {
          const scale = p.maxTravelDist / (traveled || 1);
          p.x = this.clampArena(p.spawnX + dx * scale);
          p.z = this.clampArena(p.spawnZ + dz * scale);
          p.vx = 0;
          p.vz = 0;
          p.lingerStopped = true;
          continue;
        }
      }

      const isBowlingBall = p.kind === 'bowling_ball' || p.kind === 'bowling_curve' || p.kind === 'bowling_giant';

      // MY LANE bumper reflection for BOWLER balls (max 2 bounces, prevents infinite same-enemy hits via perEnemyHitCooldown)
      if (isBowlingBall && (p.bouncesLeft ?? 0) > 0) {
        for (const z of this.zones) {
          if (z.kind !== 'bowler_my_lane' || z.ownerId !== p.ownerId) continue;
          const prevD = Math.hypot(prevX - z.x, prevZ - z.z);
          const curD = Math.hypot(p.x - z.x, p.z - z.z);
          if (prevD <= z.radius - 0.15 && curD >= z.radius - p.radius * 0.4) {
            const nx = (p.x - z.x) / (curD || 1);
            const nz = (p.z - z.z) / (curD || 1);
            const dot = p.vx * nx + p.vz * nz;
            if (dot > 0) {
              p.vx -= 2 * dot * nx;
              p.vz -= 2 * dot * nz;
              p.x = z.x + nx * (z.radius - p.radius * 0.55);
              p.z = z.z + nz * (z.radius - p.radius * 0.55);
              p.bouncesLeft = (p.bouncesLeft ?? 1) - 1;
              p.life = Math.max(p.life, 0.85);
              p.hitIds.clear();
              this.emit('reflect', { x: p.x, z: p.z, color: 0xf97316 });
              break;
            }
          }
        }
      }

      // Arena bounds (giant_train passes through full map; cat_feint stops safely at edge to allow recast leap)
      if (p.kind === 'cat_feint' && (Math.abs(p.x) > ARENA_HALF_SIZE - 0.85 || Math.abs(p.z) > ARENA_HALF_SIZE - 0.85)) {
        p.x = this.clampArena(prevX);
        p.z = this.clampArena(prevZ);
        p.vx = 0;
        p.vz = 0;
        p.lingerStopped = true;
        continue;
      }
      if (p.kind !== 'giant_train' && p.kind !== 'aqua_whale' && (Math.abs(p.x) > ARENA_HALF_SIZE + 1 || Math.abs(p.z) > ARENA_HALF_SIZE + 1)) {
        this.projectiles.splice(i, 1);
        continue;
      }

      // Static obstacle collision (bowling balls stop on walls normally, or bounce if wallBounceable & bouncesLeft > 0; REN SEND ignores walls!)
      if (!p.renIgnoreWalls && p.kind !== 'giant_train' && p.kind !== 'aqua_whale' && p.kind !== 'car' && p.kind !== 'cut_rock' && !p.isBowlerUltBall) {
        if (!this.isPointInEditorCut(p.x, p.z) && this.pointHitsStaticObstacle(p.x, p.z, p.radius * 0.6)) {
          if (p.kind === 'cat_feint') {
            p.x = prevX;
            p.z = prevZ;
            p.vx = 0;
            p.vz = 0;
            p.lingerStopped = true;
            continue;
          }
          if (p.wallBounceable && (p.bouncesLeft ?? 0) > 0) {
            p.bouncesLeft = (p.bouncesLeft ?? 1) - 1;
            const hitX = this.pointHitsStaticObstacle(p.x, prevZ, p.radius * 0.6);
            if (hitX) p.vx = -p.vx;
            else p.vz = -p.vz;
            p.x = prevX;
            p.z = prevZ;
            // MELON SODA: same enemy can only be hit once per projectile even after bouncing!
            if (p.kind !== 'drink_shot' && p.kind !== 'drink_blast') {
              p.hitIds.clear();
            }
            this.emit('reflect', { x: p.x, z: p.z, color: p.color });
          } else {
            if (p.kind === 'soda_rocket_giant') {
              const rOwner = this.fighters.find((ft) => ft.id === p.ownerId) ?? null;
              this.detonateSodaRocketBottle(rOwner, p.x, p.z);
            }
            this.projectiles.splice(i, 1);
            continue;
          }
        }
      }

      // Painted wall & Desktop Window & CONSTRUCTION Block collision
      let destroyed = false;
      for (const wall of this.walls) {
        if (wall.ownerId === p.ownerId) continue;
        if (this.pointHitsWall(p.x, p.z, p.radius, wall)) {
          if ((isBowlingBall && wall.isConstBlock && (p.bouncesLeft ?? 0) > 0) || ((p.kind === 'drink_shot' || p.kind === 'drink_blast') && p.wallBounceable && (p.bouncesLeft ?? 0) > 0)) {
            p.bouncesLeft = (p.bouncesLeft ?? 1) - 1;
            p.vx = -p.vx;
            p.vz = -p.vz;
            p.x = prevX;
            p.z = prevZ;
            if (p.kind !== 'drink_shot' && p.kind !== 'drink_blast') {
              p.hitIds.clear();
            }
            this.emit('reflect', { x: p.x, z: p.z, color: p.color });
            break;
          }
          const pOwnerWall = this.fighters.find((ft) => ft.id === p.ownerId) ?? null;
          if (p.kind === 'soda_rocket_giant') {
            this.detonateSodaRocketBottle(pOwnerWall, p.x, p.z);
            destroyed = true;
            break;
          }
          const wallDmg = Math.round(p.damage * (p.structDmgMult ?? 1.0));
          if (p.kind === 'crusher_stop_plug' && wall.isDesktopWindow) {
            wall.machineStopTimer = Math.max(wall.machineStopTimer ?? 0, 2.0);
          }
          this.damageWallByAttacker(wall, pOwnerWall, wallDmg);
          if (!p.pierce) {
            destroyed = true;
            break;
          }
        }
      }
      if (destroyed) {
        this.projectiles.splice(i, 1);
        continue;
      }

      // Summon interaction: BOWLER bowling_pin chain reaction, MIRROR prism_beam reflection, AQUARIUM Ray block, enemy summon damage
      const projOwner = this.fighters.find((f) => f.id === p.ownerId) ?? null;

      // Enemy projectile hitting a deployed LIGHTBEARER Stellar Lantern damages its independent durability!
      for (const lb of this.fighters) {
        if (!lb.alive || lb.characterId !== 'lightbearer' || !lb.lbLanternDeployed || lb.lbLanternBroken || lb.lbLanternRecalling) continue;
        if (projOwner && (projOwner.id === lb.id || projOwner.team === lb.team)) continue;
        if (p.hitIds.has(`lantern_${lb.id}`)) continue;
        if (Math.hypot(lb.lbLanternX - p.x, lb.lbLanternZ - p.z) <= 0.95 + p.radius) {
          p.hitIds.add(`lantern_${lb.id}`);
          this.damageLightbearerLantern(lb, Math.max(4, Math.round(p.damage * 0.85)));
          if (!p.pierce) {
            destroyed = true;
            break;
          }
        }
      }
      if (destroyed) {
        this.projectiles.splice(i, 1);
        continue;
      }

      for (let si = this.summons.length - 1; si >= 0; si--) {
        const s = this.summons[si];
        if (!s) continue;
        const sd = Math.hypot(s.x - p.x, s.z - p.z);
        if (sd <= s.radius + p.radius + 0.18) {
          if (s.kind === 'aquarium_ray' && s.ownerId !== p.ownerId && !p.unparryable && p.kind !== 'giant_train' && p.kind !== 'aqua_whale' && p.kind !== 'crusher_demo_arm' && !p.isBowlerUltBall) {
            const sOwner = this.fighters.find((ft) => ft.id === s.ownerId);
            if (!projOwner || !sOwner || projOwner.team !== sOwner.team) {
              s.rayBlocksLeft = (s.rayBlocksLeft ?? 3) - 1;
              this.emit('reflect', { x: p.x, z: p.z, color: 0x38bdf8 });
              if (s.rayBlocksLeft <= 0) {
                this.summons.splice(si, 1);
              }
              destroyed = true;
              break;
            }
          }
          if (isBowlingBall && s.kind === 'bowling_pin' && s.ownerId === p.ownerId && projOwner) {
            // BOWLER's own ball hits his pins -> scatter & chain reaction!
            this.triggerBowlerPinChain(projOwner, s, p);
            continue;
          } else if (
            p.kind === 'prism_beam' &&
            s.kind === 'mirror_clone' &&
            s.ownerId === p.ownerId &&
            (p.bouncesLeft ?? 0) > 0 &&
            !(p.reflectedCloneIds && p.reflectedCloneIds.has(s.id))
          ) {
            // Reflect beam off dedicated Mirror Clone toward nearest enemy!
            p.bouncesLeft = (p.bouncesLeft ?? 1) - 1;
            if (!p.reflectedCloneIds) p.reflectedCloneIds = new Set();
            p.reflectedCloneIds.add(s.id);
            const spd = Math.hypot(p.vx, p.vz) || 28;
            let bestEnemy: FighterState | null = null;
            let bestDist = 999;
            for (const cand of this.fighters) {
              if (!cand.alive || cand.id === p.ownerId) continue;
              const cd = Math.hypot(cand.x - s.x, cand.z - s.z);
              if (cd < bestDist) {
                bestDist = cd;
                bestEnemy = cand;
              }
            }
            if (bestEnemy) {
              const rdx = bestEnemy.x - s.x;
              const rdz = bestEnemy.z - s.z;
              const rlen = Math.hypot(rdx, rdz) || 1;
              p.vx = (rdx / rlen) * spd;
              p.vz = (rdz / rlen) * spd;
            } else {
              p.vx = -p.vx;
              p.vz = -p.vz;
            }
            p.x = s.x;
            p.z = s.z;
            p.life = Math.max(p.life, 0.72);
            p.hitIds.clear();
            this.emit('reflect', { x: s.x, z: s.z, color: 0x38bdf8 });
            break;
          } else if (s.ownerId !== p.ownerId && !p.hitIds.has(s.id)) {
            p.hitIds.add(s.id);
            const isHeavyProj = p.kind === 'car' || p.kind === 'giant_train' || p.kind === 'train_express' || p.kind === 'unknown_beam' || p.kind === 'crusher_drill' || p.kind === 'crusher_demo_arm' || isBowlingBall;
            if (p.kind === 'crusher_stop_plug' && s.kind === 'const_turret') {
              s.machineStopTimer = Math.max(s.machineStopTimer ?? 0, 2.0);
            }
            const sumDmg = Math.round(p.damage * (p.structDmgMult ?? 1.0));
            this.damageSummon(s, projOwner, sumDmg, p.color, isHeavyProj);
            if (!p.pierce) {
              destroyed = true;
              break;
            }
          }
        }
      }
      if (destroyed) {
        this.projectiles.splice(i, 1);
        continue;
      }

      // Fighter collision
      const owner = this.fighters.find((f) => f.id === p.ownerId) ?? null;
      for (const f of this.fighters) {
        if (!f.alive || f.id === p.ownerId || p.hitIds.has(f.id)) continue;
        const dist = Math.hypot(f.x - p.x, f.z - p.z);
        if (dist <= f.radius + p.radius) {
          // 1. Universal Parry Shield (0.2s frontal parry, reflects reflectable projectiles toward attacker)
          if (f.universalParryTimer > 0 && !p.unparryable && this.isFrontalHit(f, p.x, p.z)) {
            if (!f.universalParryTriggered) {
              f.universalParryTriggered = true;
              f.imagination = Math.min(f.maxImagination, f.imagination + UNIVERSAL_PARRY_REWARD);
            }
            const parryAtkId = `parry_${this.nextAttackId++}`;
            this.applyCharacterHitStop(f, 'parry', parryAtkId);
            if (owner && owner.alive && Math.hypot(owner.x - f.x, owner.z - f.z) < 8) {
              this.applyCharacterHitStop(owner, 'parry', parryAtkId);
            }
            if (p.reflectable) {
              const spd = Math.hypot(p.vx, p.vz) * 1.28;
              if (owner && owner.alive) {
                const rdx = owner.x - p.x;
                const rdz = owner.z - p.z;
                const rlen = Math.hypot(rdx, rdz) || 1;
                p.vx = (rdx / rlen) * spd;
                p.vz = (rdz / rlen) * spd;
              } else {
                p.vx = -p.vx * 1.28;
                p.vz = -p.vz * 1.28;
              }
              p.ownerId = f.id;
              p.attackId = parryAtkId;
              p.damage = Math.round(p.damage * 1.35);
              p.life = Math.max(p.life, 0.9);
              p.color = WEAPONS[f.weaponId].colorHex;
              p.hitIds.clear();
            } else {
              destroyed = true;
            }
            this.emit('parry_success', {
              fighterId: f.id,
              x: f.x,
              z: f.z,
              color: WEAPONS[f.weaponId].colorHex,
              isRanged: true,
            });
            this.triggerShigurePassive(f);
            if (f.characterId === 'editor') {
              this.awardEditorEngagement(f, 2, 0);
              if (f.isPlayer) {
                this.emitCustomBanter(f, '「今の切り抜きにしよう」', '「いい素材撮れたな」', '#a855f7', false);
              }
            }
            break;
          }

          // 2. Umbrella Skill 1 Guard/Reflect Shield (longer-duration reflect ability)
          if (f.parryTimer > 0 && p.reflectable) {
            p.ownerId = f.id;
            p.attackId = `refl_${this.nextAttackId++}`;
            p.vx = -p.vx * 1.25;
            p.vz = -p.vz * 1.25;
            p.damage = Math.round(p.damage * 1.4);
            p.life = Math.max(p.life, 0.8);
            p.color = 0x60a5fa;
            p.hitIds.clear();
            this.emit('reflect', { x: f.x, z: f.z, color: 0x60a5fa });
            this.emitUmbrellaReleasedShockwave(f);
            this.triggerShigurePassive(f);
            break;
          }

          const vLen = Math.hypot(p.vx, p.vz) || 1;
          if (p.perEnemyHitCooldown && (p.perEnemyHitCooldown[f.id] ?? 0) > 0) {
            continue;
          }
          const isHeavy =
            p.kind === 'car' ||
            p.kind === 'giant_train' ||
            p.kind === 'train_express' ||
            p.kind === 'unknown_beam' ||
            p.kind === 'cut_rock' ||
            p.kind === 'bowling_giant' ||
            p.kind === 'bowling_curve' ||
            p.kind === 'crusher_drill' ||
            p.kind === 'crusher_demo_arm';
          const hitStopTier: keyof typeof HIT_STOP_DURATIONS =
            p.kind === 'giant_train' || p.kind === 'crusher_demo_arm' || p.isBowlerUltBall
              ? 'ult'
              : isHeavy
              ? 'heavy'
              : p.kind === 'digital' ||
                p.kind === 'ink' ||
                p.kind === 'code_shot' ||
                p.kind === 'code_mini' ||
                p.kind === 'like_homing' ||
                p.kind === 'comment_pierce'
              ? 'light'
              : 'normal';

          // Optimal range damage falloff for ranged normal attacks (0-2m: 80%, 2-4m: 80->100%, 4m+: 100%)
          let projDmg = p.damage;
          const targetIsTitan = f.characterId === 'construction' && f.constTitanTimer > 0;
          if (p.kind === 'crusher_demo_arm' && targetIsTitan) {
            // 「完全解体」: deals 35% of robot's max durability to BLOCK TITAN!
            projDmg = Math.round(f.constTitanMaxHp * 0.35);
          } else if (p.kind === 'crusher_drill' && targetIsTitan && p.structDmgMult) {
            projDmg = Math.round(projDmg * p.structDmgMult);
          }
          if (p.applyOptimalRange && p.spawnX !== undefined && p.spawnZ !== undefined) {
            const travelDist = Math.hypot(f.x - p.spawnX, f.z - p.spawnZ);
            projDmg = Math.max(1, Math.round(projDmg * getOptimalRangeMultiplier(travelDist)));
          }
          // EDITOR UPLOAD anti-focus scaling: prevent single-target melt if >6 hits from same volley
          if (owner && owner.characterId === 'editor' && (p.kind === 'like_homing' || p.kind === 'comment_pierce')) {
            const prevHits = owner.editorUploadHitCounts[f.id] ?? 0;
            owner.editorUploadHitCounts[f.id] = prevHits + 1;
            if (prevHits >= 6) {
              projDmg = Math.max(2, Math.round(projDmg * 0.45));
            }
          }

          if (p.reiStormBatchId && p.reiDamageCap) {
            const batchKey = `${p.reiStormBatchId}_${f.id}`;
            const used = this.reiBatchDamage.get(batchKey) ?? 0;
            const remain = Math.max(0, p.reiDamageCap - used);
            if (remain <= 0) {
              p.hitIds.add(f.id);
              if (!p.pierce) {
                this.projectiles.splice(i, 1);
                break;
              }
              continue;
            }
            projDmg = Math.min(projDmg, remain);
            this.reiBatchDamage.set(batchKey, used + projDmg);
          }

          if (p.kind === 'rei_bomb') {
            this.detonateReiBomb(owner, p.x, p.z);
            this.projectiles.splice(i, 1);
            break;
          }

          if (p.kind === 'soda_rocket_giant') {
            this.detonateSodaRocketBottle(owner, p.x, p.z);
            destroyed = true;
            break;
          }

          const landed = this.applyDamage(f, owner, projDmg, (p.vx / vLen) * p.knockback, (p.vz / vLen) * p.knockback, p.color, isHeavy, {
            attackId: p.attackId,
            hitStopTier,
            unparryable: p.unparryable,
            isMelee: false,
            noUltCharge: p.noUltCharge,
            armorPiercePct: p.armorPiercePct,
            titanPartDmgMult: p.titanPartDmgMult,
          });
          if (landed) {
            if(owner?.alive&&owner.characterId==='aster'&&owner.isPlayer&&(p.kind==='aster_orb'||p.kind==='aster_split')&&!p.isCopiedAttack&&this.mode!=='sandbox')owner.masteryMatch.links=(owner.masteryMatch.links??0)+1;
            if(owner?.alive&&owner.characterId==='aster'&&owner.isPlayer&&p.kind==='aster_charge'&&!p.isCopiedAttack&&this.mode!=='sandbox')owner.masteryMatch.charges=(owner.masteryMatch.charges??0)+1;
            if(owner?.alive&&owner.characterId==='collector'&&p.weaponId==='capcase'&&p.kind==='collector_cap'&&owner.collectorCapTimer<=0&&!p.isCopiedAttack){
              owner.collectorCaps=Math.min(this.collectorCap(owner),owner.collectorCaps+1);owner.collectorCapTimer=owner.imaginationReleased?.9:1.2;
            }
            if(owner?.alive&&owner.characterId==='bug'&&p.weaponId==='glitchcart'&&p.bugPrimary){owner.bugGauge=Math.min(this.bugCap(owner),owner.bugGauge+(p.bugCharged?12:5));if(p.bugEcho)this.bugZone(owner,'bug_echo',f.x,f.z,1.25,.28,0);}
            if (p.kind === 'chalk_slash') {
              // CHALK Normal Attack 「白いチョークの印」: +10% damage from CHALK shape attacks for 5s!
              f.chalkMarkTimer = Math.max(f.chalkMarkTimer, 5.0);
            }
            if ((p.kind === 'drink_shot' || p.kind === 'drink_blast') && p.drinkA) {
              const prof = resolveDrinkProfile(p.drinkA, p.drinkB ?? null);
              // ORANGE: heal self +1 HP on hit (capped at maxHp)
              if (prof.healOnHit > 0 && owner && owner.alive) {
                owner.hp = Math.min(owner.maxHp, owner.hp + prof.healOnHit);
              }
              // MILK: enemy ATK down for 2s (non-stacking)
              if (prof.enemyAtkDownPct > 0 && prof.enemyAtkDownDur > 0) {
                f.drinkerAtkDownTimer = Math.max(f.drinkerAtkDownTimer, prof.enemyAtkDownDur);
                f.drinkerAtkDownMult = Math.min(f.drinkerAtkDownMult, 1.0 - prof.enemyAtkDownPct);
              }
              // GRAPE: enemy Move Speed slow for 2s (non-stacking)
              if (prof.enemySlowPct > 0 && prof.enemySlowDur > 0) {
                f.slowTimer = Math.max(f.slowTimer, prof.enemySlowDur);
                f.slowFactor = Math.min(f.slowFactor, 1.0 - prof.enemySlowPct);
              }
              // COLA: small carbonated explosion on hit!
              if (prof.explosionRadius > 0) {
                const expId = `cola_exp_${this.nextAttackId++}`;
                this.emit('slash', {
                  x: p.x,
                  z: p.z,
                  angle: 0,
                  radius: prof.explosionRadius,
                  arc: Math.PI * 2,
                  color: prof.colorHex,
                  weaponId: 'drinkbottle',
                  isHeavy: p.kind === 'drink_blast',
                });
                for (const other of this.fighters) {
                  if (!other.alive || other.id === p.ownerId) continue;
                  if (owner && other.team === owner.team) continue;
                  const od = Math.hypot(other.x - p.x, other.z - p.z);
                  if (od <= prof.explosionRadius + other.radius) {
                    const odx = (other.x - p.x) / (od || 1);
                    const odz = (other.z - p.z) / (od || 1);
                    const splashDmg = other.id === f.id ? Math.max(2, prof.explosionBonusDmg) : Math.max(4, prof.explosionBonusDmg + 4);
                    this.applyDamage(other, owner, splashDmg, odx * 6.5, odz * 6.5, prof.colorHex, false, {
                      attackId: expId,
                      hitStopTier: 'light',
                      isMelee: false,
                    });
                  }
                }
              }
            }
            if (p.kind === 'crusher_stop_plug' && targetIsTitan) {
              // 「緊急停止」: halts BLOCK TITAN special attacks for 2.0s!
              f.crusherMachineStopTimer = Math.max(f.crusherMachineStopTimer, 2.0);
            }
            if (p.kind === 'crusher_demo_arm' && targetIsTitan && owner) {
              this.damageTitanPart(f, owner, 45);
            }
            if (p.perEnemyHitCooldown) {
              p.perEnemyHitCooldown[f.id] = 0.55;
            }
            if (p.pierceDmgDecay && p.pierceDmgDecay > 0 && p.pierceDmgDecay < 1) {
              p.damage = Math.max(4, Math.round(p.damage * p.pierceDmgDecay));
            }
            if (p.isBowlerTurkey && owner) {
              // TURKEY giant bowling ball splash AoE + knockback
              const splashId = `turkey_aoe_${this.nextAttackId++}`;
              this.emit('slash', {
                x: p.x,
                z: p.z,
                angle: 0,
                radius: 3.8,
                arc: Math.PI * 2,
                color: 0xfacc15,
                weaponId: 'bowling',
                isHeavy: true,
              });
              for (const near of this.fighters) {
                if (!near.alive || near.id === owner.id || near.team === owner.team || near.id === f.id) continue;
                const nd = Math.hypot(near.x - p.x, near.z - p.z);
                if (nd <= 3.8 + near.radius) {
                  const nl = nd || 1;
                  this.applyDamage(near, owner, Math.round(projDmg * 0.6), ((near.x - p.x) / nl) * 12, ((near.z - p.z) / nl) * 12, 0xfacc15, true, {
                    attackId: splashId,
                    hitStopTier: 'normal',
                  });
                }
              }
            }
          }
          if (landed && p.slowDuration && p.slowDuration > 0) {
            f.slowTimer = Math.max(f.slowTimer, p.slowDuration);
            f.slowFactor = p.slowFactor ?? 0.7;
          }
          // EDITOR CUT hit awards +2 Comments
          if (landed && owner && owner.characterId === 'editor' && (p.kind === 'cut_ground' || p.kind === 'cut_rock')) {
            this.awardEditorEngagement(owner, 0, 2);
          }
          // CATTIA TAIL FEINT hit: phantom slashes enemy for 15 dmg, spawns 1.5s decoy afterimage, and builds Bond with Luna
          if (landed && p.kind === 'cat_feint') {
            f.cattiaDecoyTimer = Math.max(f.cattiaDecoyTimer, 1.5);
            this.emit('slash', {
              x: f.x,
              z: f.z,
              angle: Math.atan2(p.vz, p.vx),
              radius: 2.1,
              arc: 1.9,
              color: 0x93c5fd,
              weaponId: 'catheadband',
              isHeavy: false,
            });
            if (owner) {
              this.emit('cattia_sfx', { kind: 'scratch', step: 1, isPlayer: owner.isPlayer });
              this.addCattiaBond(owner, 20);
            }
          }
          if (landed && p.kind === 'cat_claw_wave' && owner && owner.characterId === 'cattia' && !p.attackId.endsWith('_bondwave')) {
            this.addCattiaBond(owner, 10);
          }
          // AQUARIUM Passive 「小さな水族館」: normal/charge/skill hits add +1 fish (1s internal CD, max 5 or 8 in Sky Aquarium)
          if (landed && owner && owner.characterId === 'aquarium' && (p.kind === 'aqua_shot' || p.kind === 'aqua_burst' || p.kind === 'aqua_shark')) {
            this.addAquariumFish(owner, p.kind==='aqua_burst'?2:1);
          }
          // REI 2.0: PUZZLE block shot spawns color block on hit; DEBUG MODE SHOOTING+RPG / SHOOTING+PUZZLE triggers (no recursion)
          if (owner && owner.characterId === 'rei') {
            if (p.kind === 'rei_block_shot') {
              this.spawnReiPuzzleBlock(owner, f.x, f.z, p.reiPuzzleColor ?? 'blue', Boolean(p.reiSubProc));
            }
            if (landed && !p.reiSubProc && owner.imaginationReleased && owner.reiSubApp) {
              const main = owner.reiActiveApp;
              const sub = owner.reiSubApp;
              const isShootingShot = p.kind === 'digital' || p.kind === 'digital_burst' || p.kind === 'rei_laser';
              if (isShootingShot && (main === 'shooting' || sub === 'shooting')) {
                if (sub === 'rpg' || main === 'rpg') {
                  // SHOOTING + RPG: small magic circle at impact (<=50% power = 10 dmg)
                  this.zones.push({
                    id: `zone_${this.nextEntityId++}`,
                    ownerId: owner.id,
                    kind: 'rei_area_magic',
                    x: f.x,
                    z: f.z,
                    dirX: 0,
                    dirZ: 1,
                    radius: 2.1,
                    life: 0.45,
                    maxLife: 0.45,
                    tickTimer: 0,
                    phase: 0,
                    color: 0xa78bfa,
                    reiBurstDamage: 10,
                    reiSubProc: true,
                  });
                } else if (sub === 'puzzle' || main === 'puzzle') {
                  // SHOOTING + PUZZLE: spawn puzzle block at impact
                  const pcol = REI_PUZZLE_COLORS[owner.reiPuzzleColorIdx % 4];
                  owner.reiPuzzleColorIdx = (owner.reiPuzzleColorIdx + 1) % 4;
                  this.spawnReiPuzzleBlock(owner, f.x, f.z, pcol, true);
                }
              }
            }
          }
          // AQUARIUM Charge 「アクアバースト」: 2.2m radius water splash AoE on hit
          if (p.kind === 'aqua_burst') {
            this.emit('slash', {
              x: p.x,
              z: p.z,
              angle: 0,
              radius: 2.2,
              arc: Math.PI * 2,
              color: 0x38bdf8,
              weaponId: 'fishbowl',
              isHeavy: true,
            });
            for (const near of this.fighters) {
              if (!near.alive || near.id === p.ownerId || near.id === f.id || (owner && near.team === owner.team)) continue;
              const nd = Math.hypot(near.x - p.x, near.z - p.z);
              if (nd <= 2.2 + near.radius) {
                const nl = nd || 1;
                this.applyDamage(near, owner, p.damage, ((near.x - p.x) / nl) * 8.5, ((near.z - p.z) / nl) * 8.5, 0x38bdf8, true, {
                  attackId: `${p.attackId}_aoe`,
                  hitStopTier: 'normal',
                });
              }
            }
          }
          // CHEMIST Normal/Charge: spawn/upgrade reagent trace + small AoE on Normal (1.9m) & 3.0m AoE on Charge
          if (owner && (p.kind === 'chem_flask' || p.kind === 'chem_heavy')) {
            const cKind = p.chemKind ?? 'red';
            const isHeavyFlask = p.kind === 'chem_heavy';
            this.spawnChemTrace(owner, p.x, p.z, cKind, isHeavyFlask ? 2.2 : 1.75);
            const splashRad = isHeavyFlask ? 3.0 : 1.9;
            const splashMult = isHeavyFlask ? 0.78 : 0.55;
            this.emit('slash', {
              x: p.x,
              z: p.z,
              angle: 0,
              radius: splashRad,
              arc: Math.PI * 2,
              color: p.color,
              weaponId: 'chemkit',
              isHeavy: isHeavyFlask,
            });
            for (const near of this.fighters) {
              if (!near.alive || near.id === p.ownerId || near.id === f.id || near.team === owner.team) continue;
              const nd = Math.hypot(near.x - p.x, near.z - p.z);
              if (nd <= splashRad + near.radius) {
                const nl = nd || 1;
                this.applyDamage(near, owner, Math.round(p.damage * splashMult), ((near.x - p.x) / nl) * (isHeavyFlask ? 8.5 : 4.5), ((near.z - p.z) / nl) * (isHeavyFlask ? 8.5 : 4.5), p.color, isHeavyFlask, {
                  attackId: `${p.attackId}_chem_aoe`,
                  hitStopTier: isHeavyFlask ? 'normal' : 'light',
                });
              }
            }
          }
          // MOUSETRAP Charge: 2.2m snappy AoE splash + slow
          if (owner && p.kind === 'mousetrap_heavy') {
            this.emit('slash', { x: p.x, z: p.z, angle: 0, radius: 2.2, arc: Math.PI * 2, color: 0xf97316, weaponId: 'toymousetrap', isHeavy: true });
            for (const near of this.fighters) {
              if (!near.alive || near.id === p.ownerId || near.id === f.id || near.team === owner.team) continue;
              const nd = Math.hypot(near.x - p.x, near.z - p.z);
              if (nd <= 2.2 + near.radius) {
                const nl = nd || 1;
                this.applyDamage(near, owner, Math.round(p.damage * 0.65), ((near.x - p.x) / nl) * 7.0, ((near.z - p.z) / nl) * 7.0, 0xf97316, true, {
                  attackId: `${p.attackId}_mt_aoe`,
                  hitStopTier: 'normal',
                });
                near.slowTimer = Math.max(near.slowTimer, 1.2);
                near.slowFactor = Math.min(near.slowFactor, 0.72);
              }
            }
          }
          // SWITCH Charge: Overload Pulse remotely triggers own devices near hit point
          if (owner && p.kind === 'switch_pulse') {
            for (const z of this.zones) {
              if (z.ownerId === owner.id && z.kind === 'switch_device' && Math.hypot(z.x - p.x, z.z - p.z) <= 5.5) {
                this.activateSwitchDevice(owner, z, 1.15);
              }
            }
          }
          // SLIME Skill 1 「粘着キャッチ」: wall-safe pull (giant robots receive slow + atk slow instead of full pull) + +6 bonus at 3 stacks!
          if (landed && owner && p.kind === 'slime_grab') {
            const wasMaxSticky = f.slimeStickyStacks >= 3;
            this.applySlimeStickyStack(f, 1);
            const isGiantRobot = f.constTitanTimer > 0;
            if (isGiantRobot) {
              // Giant robots are not fully pulled — apply strong slow + attack speed debuff instead
              f.slowTimer = Math.max(f.slowTimer, 2.8);
              f.slowFactor = Math.min(f.slowFactor, 0.58);
              f.slimeAtkSlowTimer = Math.max(f.slimeAtkSlowTimer, 2.8);
            } else if (f.positionControlImmunityTimer <= 0) {
              const goalX = this.clampArena(owner.x + owner.facingX * (owner.radius + f.radius + 0.85));
              const goalZ = this.clampArena(owner.z + owner.facingZ * (owner.radius + f.radius + 0.85));
              this.pullFighterSafely(f, goalX, goalZ);
              f.positionControlImmunityTimer = 1.5;
            }
            if (wasMaxSticky) {
              this.applyDamage(f, owner, 6, 0, 0, 0xf472b6, true, {
                attackId: `${p.attackId}_sticky_bonus`,
                hitStopTier: 'heavy',
              });
            }
          }
          // CARD MAKER Normal/Charge/Custom: grant 制作Pt on hit & apply custom card effects!
          if (landed && owner && (p.kind === 'card_blank' || p.kind === 'card_proto' || p.kind === 'card_custom')) {
            const ptGain = (p.kind === 'card_blank' ? 12 : 18) * (owner.cardInStudio ? 2 : 1);
            owner.cardCraftPoints = Math.min(100, owner.cardCraftPoints + ptGain);
            if (p.cardEffect) this.applyCardEffectOnHit(owner, f, p.cardEffect);
            if (p.cardSecondaryEffect) this.applyCardEffectOnHit(owner, f, p.cardSecondaryEffect);
          }
          // NORMAL PROGRAMMER VERSION UPDATE: code projectiles split into 2 mini code shots on enemy hit (never re-split!)
          if (
            landed &&
            owner &&
            owner.characterId === 'programmer' &&
            owner.imaginationReleased &&
            !p.isSplitChild &&
            (p.kind === 'code_shot' || p.kind === 'code_pierce') &&
            this.projectiles.length < 48
          ) {
            const baseAng = Math.atan2(p.vz, p.vx);
            const splitDmg = Math.max(3, Math.round(p.damage * 0.55));
            for (const off of [-0.55, 0.55]) {
              const sa = baseAng + off;
              const sdx = Math.cos(sa);
              const sdz = Math.sin(sa);
              this.spawnProjectile(
                owner,
                'code_mini',
                sdx,
                sdz,
                22,
                0.28,
                splitDmg,
                3.0,
                0.42,
                false,
                true,
                0x38bdf8,
                `${p.attackId}_sp`,
                false,
                0,
                { isSplitChild: true },
                { x: f.x, z: f.z }
              );
              const spawned = this.projectiles[this.projectiles.length - 1];
              if (spawned) spawned.hitIds.add(f.id);
            }
          }
          p.hitIds.add(f.id);

          if (!p.pierce || (p.maxPierceHits !== undefined && p.hitIds.size >= p.maxPierceHits)) {
            if (p.kind === 'cat_feint') {
              p.vx = 0;
              p.vz = 0;
              p.lingerStopped = true;
              break;
            }
            destroyed = true;
            break;
          }
        }
      }
      if (destroyed) {
        this.projectiles.splice(i, 1);
      }
    }
  }

  private updateSummons(dt: number): void {
    for (let i = this.summons.length - 1; i >= 0; i--) {
      const s = this.summons[i];
      s.life -= dt;
      s.attackCooldown = Math.max(0, s.attackCooldown - dt);
      s.telegraphTimer = Math.max(0, s.telegraphTimer - dt);

      const owner = this.fighters.find((f) => f.id === s.ownerId) ?? null;
      if(s.kind==='mousetrap_decoy'&&owner?.alive&&s.hp<=0){this.explodeMousetrapDecoy(owner,s);this.summons.splice(i,1);continue;}
      if (s.life <= 0 || s.hp <= 0 || !owner || !owner.alive) {
        if (s.kind === 'unknown_soul' && s.hp <= 0 && owner && owner.alive && owner.unknownSeparatedTimer > 0) {
          this.returnUnknownSoul(owner, 'defeated');
          continue;
        }
        this.summons.splice(i, 1);
        continue;
      }

      if (s.timeFrozenTimer !== undefined && s.timeFrozenTimer > 0) {
        s.timeFrozenTimer = Math.max(0, s.timeFrozenTimer - dt);
        continue;
      }
      if (s.kind === 'bowling_pin') {
        // Static attackable bowling pin (knocked down by BOWLER ball chain or enemy damage)
        continue;
      }

      if (s.kind === 'mousetrap_decoy') {
        if(s.hp<s.maxHp||this.fighters.some(t=>t.alive&&t.team!==owner.team&&Math.hypot(t.x-s.x,t.z-s.z)<=t.radius+s.radius)){this.explodeMousetrapDecoy(owner,s);this.summons.splice(i,1);continue;}
        const trap=this.zones.filter(z=>z.ownerId===owner.id&&this.isMouseTrap(z)&&z.kind!=='mousetrap_dummy').sort((a,b)=>Math.hypot(a.x-s.x,a.z-s.z)-Math.hypot(b.x-s.x,b.z-s.z))[0];
        const dx=trap?trap.x-s.x:s.facingX,dz=trap?trap.z-s.z:s.facingZ,d=Math.hypot(dx,dz);if(d>.65){const x=this.clampArena(s.x+dx/d*3.5*dt),z=this.clampArena(s.z+dz/d*3.5*dt);if(!this.pointHitsStaticObstacle(x,z,s.radius)){s.x=x;s.z=z;s.facingX=dx/d;s.facingZ=dz/d;s.vx=dx/d*3.5;s.vz=dz/d*3.5;}}else{s.vx=s.vz=0;}
        if(s.attackCooldown<=0){s.attackCooldown=1.8;s.telegraphTimer=.25;}continue;
      }

      if (s.kind === 'rei_turret') {
        // REI SHOOTING WORLD destructible digital turret (6 dmg, 0.9s interval)
        s.attackCooldown = Math.max(0, s.attackCooldown - dt);
        if (s.attackCooldown <= 0 && this.projectiles.length < 64) {
          let bestT: FighterState | null = null;
          let bestD = 16.5;
          for (const cand of this.fighters) {
            if (!cand.alive || cand.id === owner.id || cand.team === owner.team) continue;
            const d = Math.hypot(cand.x - s.x, cand.z - s.z);
            if (d < bestD) {
              bestD = d;
              bestT = cand;
            }
          }
          if (bestT) {
            s.attackCooldown = 0.9;
            const dx = (bestT.x - s.x) / (bestD || 1);
            const dz = (bestT.z - s.z) / (bestD || 1);
            s.facingX = dx;
            s.facingZ = dz;
            this.spawnProjectile(
              owner,
              'rei_turret_shot',
              dx,
              dz,
              25.0,
              0.3,
              6,
              2.5,
              0.72,
              false,
              true,
              0x22d3ee,
              `rei_turret_${this.nextAttackId++}`,
              false,
              0,
              { noUltCharge: true, reiSubProc: true },
              { x: s.x, z: s.z }
            );
          }
        }
        continue;
      }

      if (s.kind === 'duel_monster' || s.kind === 'duel_legend') {
        // DUELIST Summoned Monsters, Fusion Monsters & Legendary Ace Summons!
        const isLegend = s.kind === 'duel_legend';
        const kind = s.duelCardKind ?? 'slime';
        const fusion = s.duelFusionKind;
        const legendKind = s.duelLegendKind ?? 'omega_dragon';
        const evoMult = fusion ? 1.45 : s.duelEvolved ? 1.35 : 1.0;
        s.attackCooldown = Math.max(0, s.attackCooldown - dt);

        // Healer / Guardian Titan / Aegis Titan healing aura (heals allies AND friendly summons!)
        const isHealerType =
          (!isLegend && (kind === 'healer' || fusion === 'guardian_titan')) ||
          (isLegend && legendKind === 'aegis_titan');
        if (isHealerType && !isLegend && kind === 'healer' && !fusion) {
          const dx = owner.x - s.x;
          const dz = owner.z - s.z;
          const d = Math.hypot(dx, dz);
          if (d > 2.6) {
            s.x = this.clampArena(s.x + (dx / d) * 6.5 * dt);
            s.z = this.clampArena(s.z + (dz / d) * 6.5 * dt);
          }
          if (s.attackCooldown <= 0) {
            s.attackCooldown = 2.0;
            const healAmt = Math.round(9 * evoMult);
            for (const ally of this.fighters) {
              if (!ally.alive || ally.team !== owner.team) continue;
              if (Math.hypot(ally.x - s.x, ally.z - s.z) <= 5.8) {
                ally.hp = Math.min(ally.maxHp, ally.hp + healAmt);
              }
            }
            for (const allySum of this.summons) {
              if (allySum.ownerId === owner.id && allySum.id !== s.id && Math.hypot(allySum.x - s.x, allySum.z - s.z) <= 6.2) {
                allySum.hp = Math.min(allySum.maxHp, allySum.hp + healAmt);
              }
            }
          }
          continue;
        }

        // Mimic: stays disguised as treasure chest until an enemy gets within 3.2m, then ambushes with burst + stun!
        if (!isLegend && !fusion && kind === 'mimic' && !s.duelMimicRevealed) {
          const victim = this.fighters.find(
            (f) => f.alive && f.id !== owner.id && f.team !== owner.team && Math.hypot(f.x - s.x, f.z - s.z) <= 3.2 + f.radius
          );
          if (victim) {
            s.duelMimicRevealed = true;
            const atkId = `dmimic_${this.nextAttackId++}`;
            this.emit('slash', { x: s.x, z: s.z, angle: 0, radius: 3.4, arc: Math.PI * 2, color: 0xf59e0b, weaponId: 'deckcase', isHeavy: true });
            const landed = this.applyDamage(victim, owner, Math.round(22 * evoMult), 0, 0, 0xf59e0b, true, {
              attackId: atkId,
              hitStopTier: 'normal',
              noUltCharge: true,
            });
            if (landed && victim.stunImmunityTimer <= 0) {
              victim.stunTimer = Math.max(victim.stunTimer, 1.0);
              victim.stunImmunityTimer = 3.2;
            }
            s.attackCooldown = 1.4;
          }
          continue;
        }

        // Find nearest enemy (Golem & Guardian Titan & Aegis Titan prioritize enemies threatening owner)
        const isGuardType =
          (!isLegend && (kind === 'golem' || fusion === 'slime_golem' || fusion === 'guardian_titan')) ||
          (isLegend && legendKind === 'aegis_titan');
        let nearest: FighterState | null = null;
        let bestDist = 17.0;
        for (const f of this.fighters) {
          if (!f.alive || f.id === owner.id || f.team === owner.team) continue;
          const d = isGuardType ? Math.hypot(f.x - owner.x, f.z - owner.z) : Math.hypot(f.x - s.x, f.z - s.z);
          if (d < bestDist) {
            bestDist = d;
            nearest = f;
          }
        }

        // Golem / Guardian / Aegis stays close to owner when no enemy is within 7m
        if (isGuardType && (!nearest || bestDist > 7.5)) {
          const gdx = owner.x + owner.facingX * 2.2 - s.x;
          const gdz = owner.z + owner.facingZ * 2.2 - s.z;
          const gd = Math.hypot(gdx, gdz);
          if (gd > 1.2) {
            s.x = this.clampArena(s.x + (gdx / gd) * 6.0 * dt);
            s.z = this.clampArena(s.z + (gdz / gd) * 6.0 * dt);
          }
        }

        if (nearest) {
          let goalX = nearest.x;
          let goalZ = nearest.z;
          // Assassin / Shadow Mech / Phantom Emperor flanks behind enemy!
          const isFlanker =
            (!isLegend && (kind === 'assassin' || fusion === 'shadow_mech')) ||
            (isLegend && legendKind === 'phantom_emperor');
          if (isFlanker) {
            goalX = this.clampArena(nearest.x - nearest.facingX * 1.4);
            goalZ = this.clampArena(nearest.z - nearest.facingZ * 1.4);
          }
          const dx = nearest.x - s.x;
          const dz = nearest.z - s.z;
          const d = Math.hypot(dx, dz) || 1;
          s.facingX = dx / d;
          s.facingZ = dz / d;

          const isRangedMon =
            isLegend ||
            kind === 'mage' ||
            kind === 'dragon' ||
            fusion === 'arcane_dragon';
          const desiredDist = isRangedMon ? 6.5 : 1.65;
          const spd =
            isLegend
              ? legendKind === 'phantom_emperor'
                ? 11.2
                : 7.8
              : fusion === 'shadow_mech' || kind === 'assassin'
                ? 10.8
                : isGuardType
                  ? 5.6
                  : 7.2;

          if (d > desiredDist) {
            const mdx = goalX - s.x;
            const mdz = goalZ - s.z;
            const md = Math.hypot(mdx, mdz) || 1;
            const nx = this.clampArena(s.x + (mdx / md) * spd * dt);
            const nz = this.clampArena(s.z + (mdz / md) * spd * dt);
            if (!this.pointHitsStaticObstacle(nx, nz, s.radius * 0.7)) {
              s.x = nx;
              s.z = nz;
            }
          }

          if (s.attackCooldown <= 0 && d <= (isRangedMon ? 13.0 : 2.5 + nearest.radius)) {
            s.attackCooldown = isLegend ? 1.05 : isFlanker ? 0.85 : 1.40;

            // Guardian Titan / Aegis Titan periodic heal pulse on attack cycle
            if (isHealerType) {
              const healAmt = isLegend ? 10 : 8;
              for (const ally of this.fighters) {
                if (ally.alive && ally.team === owner.team && Math.hypot(ally.x - s.x, ally.z - s.z) <= 6.0) {
                  ally.hp = Math.min(ally.maxHp, ally.hp + healAmt);
                }
              }
            }

            if (isLegend && legendKind === 'phantom_emperor') {
              // 3-way phantom energy burst
              const baseA = Math.atan2(s.facingZ, s.facingX);
              for (const off of [-0.24, 0, 0.24]) {
                this.spawnProjectile(
                  owner,
                  'duel_monster_shot',
                  Math.cos(baseA + off),
                  Math.sin(baseA + off),
                  23.0,
                  0.48,
                  16,
                  7.0,
                  0.60,
                  false,
                  true,
                  s.color,
                  `dleg_${this.nextAttackId++}`,
                  false,
                  0,
                  { noUltCharge: true }
                );
                const lastP = this.projectiles[this.projectiles.length - 1];
                if (lastP) {
                  lastP.x = s.x + s.facingX * 0.9;
                  lastP.z = s.z + s.facingZ * 0.9;
                }
              }
            } else if (isRangedMon) {
              const isFireAoE = (isLegend && legendKind === 'omega_dragon') || kind === 'dragon' || fusion === 'arcane_dragon';
              const dmg = Math.round((isLegend ? 24 : fusion === 'arcane_dragon' ? 22 : kind === 'dragon' ? 19 : 12) * evoMult);
              this.spawnProjectile(
                owner,
                'duel_monster_shot',
                s.facingX,
                s.facingZ,
                21.0,
                isFireAoE ? 0.65 : 0.42,
                dmg,
                isFireAoE ? 9.5 : 5.0,
                0.68,
                isFireAoE,
                true,
                s.color,
                `dmon_${this.nextAttackId++}`,
                false,
                0,
                { noUltCharge: true, maxPierceHits: isFireAoE ? 3 : 1 }
              );
              const lastP = this.projectiles[this.projectiles.length - 1];
              if (lastP) {
                lastP.x = s.x + s.facingX * 0.9;
                lastP.z = s.z + s.facingZ * 0.9;
              }
              if (isFireAoE && d <= 4.8) {
                this.emit('slash', { x: nearest.x, z: nearest.z, angle: 0, radius: 3.4, arc: Math.PI * 2, color: s.color, weaponId: 'deckcase', isHeavy: true });
              }
            } else {
              const isAntiMech = kind === 'mech_knight' || fusion === 'shadow_mech';
              const isTargetGiant = nearest.constTitanTimer > 0;
              const baseDmg = kind === 'golem' || isAntiMech || fusion ? 17 : kind === 'assassin' ? 16 : 11;
              const dmg = Math.round(baseDmg * evoMult * (isAntiMech && isTargetGiant ? 1.65 : 1.0));
              this.applyDamage(nearest, owner, dmg, s.facingX * 7.5, s.facingZ * 7.5, s.color, true, {
                attackId: `dmon_${this.nextAttackId++}`,
                hitStopTier: 'light',
                noUltCharge: true,
              });
              // Mech Knight / Shadow Mech also deals heavy bonus damage to nearby enemy walls/structures
              if (isAntiMech) {
                for (let wi = this.walls.length - 1; wi >= 0; wi--) {
                  const w = this.walls[wi];
                  if (w.ownerId === owner.id) continue;
                  if (Math.hypot(w.x - s.x, w.z - s.z) <= 3.6) {
                    w.hp -= Math.round(28 * evoMult);
                    if (w.hp <= 0) this.walls.splice(wi, 1);
                  }
                }
              }
              // Slime & Slime Golem pulls hit enemy slightly toward it & slows
              if (kind === 'slime' || fusion === 'slime_golem') {
                nearest.slowTimer = Math.max(nearest.slowTimer, 1.4);
                nearest.slowFactor = Math.min(nearest.slowFactor, 0.72);
                if (nearest.positionControlImmunityTimer <= 0 && nearest.constTitanTimer <= 0) {
                  this.pullFighterSafely(nearest, s.x + s.facingX * 1.4, s.z + s.facingZ * 1.4);
                  nearest.positionControlImmunityTimer = 2.0;
                }
              }
            }
          }
        }
        continue;
      }

      if (s.kind === 'aquarium_fish') {
        if((s.fourDelay??0)>0){s.fourDelay=Math.max(0,(s.fourDelay??0)-dt);continue;}
        // AQUARIUM Fish School summon: gentle homing up to 12m, +40% speed inside Water Stream, blocked by walls, 7 dmg (NEVER grants fish stacks!)
        if (s.spawnX !== undefined && s.spawnZ !== undefined && Math.hypot(s.x - s.spawnX, s.z - s.spawnZ) > 16.0) {
          this.summons.splice(i, 1);
          continue;
        }
        let nearest: FighterState | null = null;
        let bestDist = 16.0;
        for (const f of this.fighters) {
          if (!f.alive || f.id === owner.id || f.team === owner.team) continue;
          const d = Math.hypot(f.x - s.x, f.z - s.z);
          if (d < bestDist) {
            bestDist = d;
            nearest = f;
          }
        }
        let spd = 12.2; let inStream=false;
        // +40% move speed inside any AQUARIUM water stream
        for (const z of this.zones) {
          if (z.kind !== 'aquarium_stream' || !this.fighters.some(f=>f.id===z.ownerId&&f.team===owner.team)) continue;
          const relX = s.x - z.x;
          const relZ = s.z - z.z;
          const along = relX * z.dirX + relZ * z.dirZ;
          const across = -z.dirZ * relX + z.dirX * relZ;
          if (Math.abs(along) <= (z.depth ?? 12) * 0.5 && Math.abs(across) <= (z.width ?? 3) * 0.5) {
            spd *= 1.6;inStream=true;
            break;
          }
        }
        if (nearest) {
          const curA = Math.atan2(s.facingZ, s.facingX);
          const desA = Math.atan2(nearest.z - s.z, nearest.x - s.x);
          let diff = desA - curA;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          // Gentle homing so enemies can dodge with dash
          const maxTurn = 3.2 * dt;
          const newA = curA + Math.max(-maxTurn, Math.min(maxTurn, diff));
          s.facingX = Math.cos(newA);
          s.facingZ = Math.sin(newA);
        }
        s.vx = s.facingX * spd;
        s.vz = s.facingZ * spd;
        s.x += s.vx * dt;
        s.z += s.vz * dt;
        // Blocked by arena edge or walls/obstacles
        if (
          Math.abs(s.x) > ARENA_HALF_SIZE - 0.5 ||
          Math.abs(s.z) > ARENA_HALF_SIZE - 0.5 ||
          (!this.isPointInEditorCut(s.x, s.z) && this.pointHitsStaticObstacle(s.x, s.z, s.radius * 0.6)) ||
          this.pointHitsAnyEnemyWall(s.x, s.z, s.radius * 0.6, owner.id)
        ) {
          this.summons.splice(i, 1);
          continue;
        }
        // Hit check (7 dmg, no fish stack gain)
        let hitEnemy = false;
        for (const f of this.fighters) {
          if (!f.alive || f.id === owner.id || f.team === owner.team) continue;
          if (Math.hypot(f.x - s.x, f.z - s.z) <= f.radius + s.radius + 0.12) {
            const hits=s.fourSchool?owner.aquariumSchoolHits[s.fourSchool]:undefined;const damage=Math.min(inStream?12:10,hits?45-(hits[f.id]||0):12);
            if(damage>0&&this.applyDamage(f, owner, damage, s.facingX * 3.5, s.facingZ * 3.5, 0xfb923c, false, {
              attackId: `afish_${s.id}`,
              hitStopTier: 'light',
              noUltCharge: false,
            })&&hits)hits[f.id]=(hits[f.id]||0)+damage;
            hitEnemy = true;
            break;
          }
        }
        if (hitEnemy) {
          this.summons.splice(i, 1);
        }
        continue;
      }

      if (s.kind === 'aquarium_jellyfish') {
        // Sky Aquarium JELLYFISH: floats at target, applies 30% slow within 3.5m
        for (const f of this.fighters) {
          if (!f.alive || f.id === owner.id || f.team === owner.team) continue;
          if (Math.hypot(f.x - s.x, f.z - s.z) <= 3.5 + f.radius) {
            f.slowTimer = Math.max(f.slowTimer, 0.45);
            f.slowFactor = Math.min(f.slowFactor, 0.7);
          }
        }
        continue;
      }

      if (s.kind === 'aquarium_octopus') {
        // Sky Aquarium OCTOPUS: smoothly pulls nearby enemies within 4.5m toward center + deals 12 dmg once
        if (s.attackCooldown <= 0) {
          s.attackCooldown = 9.0;
          for (const f of this.fighters) {
            if (!f.alive || f.id === owner.id || f.team === owner.team) continue;
            const dx = s.x - f.x;
            const dz = s.z - f.z;
            const d = Math.hypot(dx, dz);
            if (d <= 4.5 + f.radius && d > 0.2) {
              const landed = this.applyDamage(f, owner, 12, 0, 0, 0xfb923c, false, {
                attackId: `aoct_${s.id}`,
                hitStopTier: 'normal',
              });
              if (landed) {
                const basePull = Math.min(2.5, Math.max(0, d - 0.6));
                const pullDist = f.constTitanTimer > 0 ? basePull * 0.35 : basePull;
                if (pullDist > 0.1) {
                  const goalX = this.clampArena(f.x + (dx / d) * pullDist);
                  const goalZ = this.clampArena(f.z + (dz / d) * pullDist);
                  this.startSmoothPull(f, goalX, goalZ, {
                    duration: Math.max(0.22, Math.min(0.32, 0.18 + pullDist * 0.045)),
                    ignoreTitan: true,
                    immunityDuration: 1.2,
                    afterHit: true,
                  });
                }
              }
            }
          }
          this.emit('slash', { x: s.x, z: s.z, angle: 0, radius: 4.4, arc: Math.PI * 2, color: 0xfb923c, weaponId: 'fishbowl', isHeavy: false });
        }
        continue;
      }

      if (s.kind === 'aquarium_ray') {
        // Sky Aquarium RAY: floats 2.1m in front of AQUARIUM blocking up to 3 enemy normal projectiles
        s.x = this.clampArena(owner.x + owner.facingX * 2.1);
        s.z = this.clampArena(owner.z + owner.facingZ * 2.1);
        s.facingX = owner.facingX;
        s.facingZ = owner.facingZ;
        continue;
      }

      if (s.kind === 'anim_afterimage') {
        // ANIMATION Skill 2 「ループ再生」: replays recorded normal attack 3 times at 35% dmg (never copies skills/ults or spawns clones)
        const left = s.replayCountLeft ?? 0;
        if (left <= 0) {
          this.summons.splice(i, 1);
          continue;
        }
        if (s.attackCooldown <= 0) {
          s.replayCountLeft = left - 1;
          s.attackCooldown = 0.55;
          const range = s.replayRange ?? 3.6;
          const dmg = s.replayDmg ?? 5;
          const ang = Math.atan2(s.facingZ, s.facingX);
          this.emit('slash', {
            x: s.x + s.facingX * (range * 0.45),
            z: s.z + s.facingZ * (range * 0.45),
            angle: ang,
            radius: range * 0.85,
            arc: 1.75,
            color: 0xfef08a,
            weaponId: 'flipbook',
            isHeavy: false,
          });
          const replayId = `animloop_${s.id}_${left}`;
          for (const other of this.fighters) {
            if (!other.alive || other.id === owner.id || other.team === owner.team) continue;
            const dx = other.x - s.x;
            const dz = other.z - s.z;
            const d = Math.hypot(dx, dz);
            if (d <= range + other.radius) {
              const dot = (dx / (d || 1)) * s.facingX + (dz / (d || 1)) * s.facingZ;
              if (Math.acos(Math.max(-1, Math.min(1, dot))) <= 0.92) {
                this.applyDamage(other, owner, dmg, s.facingX * 4.5, s.facingZ * 4.5, 0xfacc15, false, {
                  attackId: replayId,
                  hitStopTier: 'light',
                  isMelee: true,
                  noUltCharge: true,
                });
              }
            }
          }
          if ((s.replayCountLeft ?? 0) <= 0) {
            s.life = Math.min(s.life, 0.28);
          }
        }
        continue;
      }

      if (s.kind === 'const_turret') {
        // CONSTRUCTION Skill 2 「砲台」: stationary block turret firing at nearest enemy within 13.5m
        if (s.machineStopTimer && s.machineStopTimer > 0) {
          s.machineStopTimer = Math.max(0, s.machineStopTimer - dt);
          continue;
        }
        let nearest: FighterState | null = null;
        let bestDist = 13.5;
        for (const f of this.fighters) {
          if (!f.alive || f.id === owner.id || f.team === owner.team) continue;
          const d = Math.hypot(f.x - s.x, f.z - s.z);
          if (d < bestDist) {
            bestDist = d;
            nearest = f;
          }
        }
        if (nearest) {
          const dx = nearest.x - s.x;
          const dz = nearest.z - s.z;
          const len = Math.hypot(dx, dz) || 1;
          s.facingX = dx / len;
          s.facingZ = dz / len;
          if (s.attackCooldown <= 0) {
            const sandboxBoost = owner.resonanceKind === 'sandbox_game' && owner.resonanceBuffTimer > 0 ? 0.82 : 1.0;
            s.attackCooldown = 1.4 * sandboxBoost;
            this.spawnProjectile(
              owner,
              'const_turret_shot',
              s.facingX,
              s.facingZ,
              21.0,
              0.75,
              9,
              4.0,
              0.38,
              false,
              true,
              0xfacc15,
              `turret_${s.id}_${this.nextAttackId++}`,
              false,
              0,
              { noUltCharge: true },
              { x: s.x, z: s.z }
            );
          }
        }
        continue;
      }

      if (s.kind === 'unknown_soul') {
        // Autonomous ejected Rogue Soul (10s): chases nearest enemy & strikes repeatedly without despawning
        let nearest: FighterState | null = null;
        let bestDist = 999;
        for (const f of this.fighters) {
          if (!f.alive || f.id === s.ownerId) continue;
          const d = Math.hypot(f.x - s.x, f.z - s.z);
          if (d < bestDist) {
            bestDist = d;
            nearest = f;
          }
        }
        if (nearest) {
          const dx = nearest.x - s.x;
          const dz = nearest.z - s.z;
          const len = Math.hypot(dx, dz) || 1;
          s.facingX = dx / len;
          s.facingZ = dz / len;
          if (bestDist > 1.7) {
            const spd = 12.2;
            s.vx = (dx / len) * spd;
            s.vz = (dz / len) * spd;
            s.x = this.clampArena(s.x + s.vx * dt);
            s.z = this.clampArena(s.z + s.vz * dt);
          } else {
            s.vx *= 0.85;
            s.vz *= 0.85;
          }
          if (bestDist <= 2.3 && s.attackCooldown <= 0) {
            s.attackCooldown = 0.72;
            this.emit('slash', {
              x: s.x,
              z: s.z,
              angle: Math.atan2(dz, dx),
              radius: 2.3,
              arc: 1.8,
              color: 0xdc2626,
              weaponId: 'enigma',
              isHeavy: false,
            });
            this.applyDamage(nearest, owner, 14, (dx / len) * 9, (dz / len) * 9, 0xdc2626, false, {
              attackId: `usoul_${s.id}_${Math.floor(this.elapsed * 4)}`,
              hitStopTier: 'light',
              isMelee: true,
              noUltCharge: true,
            });
          }
        }
        continue;
      }

      if (s.kind === 'mirror_clone') {
        if (s.isUltClone) {
          // MIRROR WORLD Ult clone: independently targets nearest enemy with clear telegraph -> fires 30% dmg beam
          let nearest: FighterState | null = null;
          let bestDist = 999;
          for (const f of this.fighters) {
            if (!f.alive || f.id === s.ownerId) continue;
            const d = Math.hypot(f.x - s.x, f.z - s.z);
            if (d < bestDist) {
              bestDist = d;
              nearest = f;
            }
          }
          if (nearest) {
            const dx = nearest.x - s.x;
            const dz = nearest.z - s.z;
            const len = Math.hypot(dx, dz) || 1;
            s.facingX = dx / len;
            s.facingZ = dz / len;
            // Gentle orbit/approach
            if (bestDist > 8.5) {
              s.vx = (dx / len) * 5.2;
              s.vz = (dz / len) * 5.2;
            } else {
              s.vx = (-dz / len) * 2.8;
              s.vz = (dx / len) * 2.8;
            }
            const nextPt = this.findSafePoint(s.x + s.vx * dt, s.z + s.vz * dt, s.radius);
            s.x = nextPt.x;
            s.z = nextPt.z;

            if (s.attackCooldown <= 0 && s.telegraphTimer <= 0 && bestDist < 16) {
              s.telegraphTimer = 0.35;
              s.attackCooldown = 1.45;
              if (!s.mimicQueue) s.mimicQueue = [];
              const ultCloneDmg = Math.max(3, Math.round(WEAPONS.handmirror.combat.normalDamage * 0.3));
              s.mimicQueue.push({ delay: 0.35, dirX: dx / len, dirZ: dz / len, damage: ultCloneDmg });
            }
          }
        } else {
          // Skill 1 Mirror Clone: mimics owner's movement gently & mimics owner's normal attacks after short delay
          s.vx = owner.vx * 0.85;
          s.vz = owner.vz * 0.85;
          const nextPt = this.findSafePoint(s.x + s.vx * dt, s.z + s.vz * dt, s.radius);
          s.x = nextPt.x;
          s.z = nextPt.z;
          s.facingX = owner.facingX;
          s.facingZ = owner.facingZ;
        }

        // Process delayed mimic shots (never recursively triggers other clones!)
        if (s.mimicQueue && s.mimicQueue.length > 0) {
          for (let q = s.mimicQueue.length - 1; q >= 0; q--) {
            s.mimicQueue[q].delay -= dt;
            if (s.mimicQueue[q].delay <= 0) {
              const shot = s.mimicQueue.splice(q, 1)[0];
              const bounces = owner.imaginationReleased ? 1 : 0;
              this.spawnProjectile(
                owner,
                'prism_beam',
                shot.dirX,
                shot.dirZ,
                26 * RANGED_NORMAL_SPEED_MULT,
                0.32,
                shot.damage,
                4.0,
                0.78 * RANGED_NORMAL_RANGE_MULT,
                false,
                true,
                0x38bdf8,
                `mclone_${s.id}_${Math.floor(this.elapsed * 10)}`,
                false,
                0,
                { bouncesLeft: bounces, reflectedCloneIds: new Set([s.id]), isMimic: true, noUltCharge: true, deflectable: true, applyOptimalRange: true },
                { x: s.x, z: s.z }
              );
            }
          }
        }
        continue;
      }

      if (s.kind === 'prog_cpu') {
        // GAME START Ally Mini CPU: orbits/approaches nearest enemy & fires code_mini shots (noUltCharge)
        let nearest: FighterState | null = null;
        let bestDist = 15.0;
        for (const f of this.fighters) {
          if (!f.alive || f.id === s.ownerId || f.team === owner.team) continue;
          const d = Math.hypot(f.x - s.x, f.z - s.z);
          if (d < bestDist) {
            bestDist = d;
            nearest = f;
          }
        }
        if (nearest) {
          const dx = nearest.x - s.x;
          const dz = nearest.z - s.z;
          const len = Math.hypot(dx, dz) || 1;
          s.facingX = dx / len;
          s.facingZ = dz / len;
          const spd = s.isGoldenCpu ? 8.2 : 6.4;
          if (bestDist > 6.5) {
            s.vx = (dx / len) * spd;
            s.vz = (dz / len) * spd;
          } else {
            s.vx = (-dz / len) * (spd * 0.55);
            s.vz = (dx / len) * (spd * 0.55);
          }
          const nextPt = this.findSafePoint(s.x + s.vx * dt, s.z + s.vz * dt, s.radius);
          s.x = nextPt.x;
          s.z = nextPt.z;

          if (s.attackCooldown <= 0 && this.projectiles.length < 48) {
            s.attackCooldown = s.isGoldenCpu ? 0.85 : 1.25;
            this.spawnProjectile(
              owner,
              'code_mini',
              dx / len,
              dz / len,
              21,
              0.3,
              s.isGoldenCpu ? 10 : 7,
              4.0,
              0.7,
              false,
              true,
              s.isGoldenCpu ? 0xfbbf24 : 0xa3e635,
              `pcpu_${s.id}_${Math.floor(this.elapsed * 4)}`,
              false,
              0,
              { isSplitChild: true, noUltCharge: true },
              { x: s.x, z: s.z }
            );
          }
        }
        continue;
      }

      if (s.kind === 'cattia_giant_cat') {
        if (!owner || !owner.alive || s.hp <= 0) {
          this.summons.splice(i, 1);
          continue;
        }
        // Tick per-target internal CDs so same enemy cannot be rapidly chain-hit
        if (s.dashCooldowns) {
          for (const k of Object.keys(s.dashCooldowns)) {
            s.dashCooldowns[k] = Math.max(0, s.dashCooldowns[k] - dt);
          }
        } else {
          s.dashCooldowns = {};
        }

        if ((s.dashActiveTimer ?? 0) > 0) {
          s.dashActiveTimer = Math.max(0, (s.dashActiveTimer ?? 0) - dt);
          const dashSpd = 24.0;
          const dx = s.dashDirX ?? s.facingX;
          const dz = s.dashDirZ ?? s.facingZ;
          const nx = this.clampArena(s.x + dx * dashSpd * dt);
          const nz = this.clampArena(s.z + dz * dashSpd * dt);
          // Wall-collision safe: stop dash if hitting a static obstacle
          const resolved = this.resolveStaticObstacles(nx, nz, s.radius);
          const blocked = Math.hypot(resolved.x - nx, resolved.z - nz) > 0.08;
          s.x = resolved.x;
          s.z = resolved.z;
          if (blocked) {
            s.dashActiveTimer = 0;
          }
          for (const target of this.fighters) {
            if (!target.alive || target.id === owner.id || target.team === owner.team) continue;
            if ((s.dashCooldowns[target.id] ?? 0) > 0) continue;
            if (Math.hypot(target.x - s.x, target.z - s.z) <= s.radius + target.radius + 0.55) {
              s.dashCooldowns[target.id] = 1.1;
              const landed = this.applyDamage(target, owner, 22, dx * 10.5, dz * 10.5, 0x93c5fd, true, {
                attackId: `gcat_${s.id}_${s.dashesLeft ?? 0}_${target.id}`,
                hitStopTier: 'normal',
                isMelee: true,
                noUltCharge: true,
              });
              if (landed) {
                this.addCattiaBond(owner, 15);
              }
            }
          }
          continue;
        }

        if (s.telegraphTimer > 0) {
          s.telegraphTimer = Math.max(0, s.telegraphTimer - dt);
          if (s.telegraphTimer <= 0) {
            s.dashActiveTimer = 0.30;
            s.dashesLeft = Math.max(0, (s.dashesLeft ?? 1) - 1);
            s.attackCooldown = 0.85;
            this.emit('slash', {
              x: s.x,
              z: s.z,
              angle: Math.atan2(s.dashDirZ ?? s.facingZ, s.dashDirX ?? s.facingX),
              radius: 3.4,
              arc: 1.8,
              color: 0xfef3c7,
              weaponId: 'catheadband',
              isHeavy: true,
            });
            this.emit('cattia_sfx', { kind: 'scratch', step: 2, isPlayer: owner.isPlayer });
          }
          continue;
        }

        // Orbit near owner & search for next dash target
        s.attackCooldown = Math.max(0, s.attackCooldown - dt);
        let bestTarget: FighterState | null = null;
        let bestDist = 11.5;
        for (const cand of this.fighters) {
          if (!cand.alive || cand.id === owner.id || cand.team === owner.team) continue;
          if ((s.dashCooldowns[cand.id] ?? 0) > 0) continue;
          const d = Math.hypot(cand.x - s.x, cand.z - s.z);
          if (d < bestDist) {
            bestDist = d;
            bestTarget = cand;
          }
        }
        if (bestTarget && s.attackCooldown <= 0 && (s.dashesLeft ?? 0) > 0) {
          const dx = bestTarget.x - s.x;
          const dz = bestTarget.z - s.z;
          const len = Math.hypot(dx, dz) || 1;
          s.facingX = dx / len;
          s.facingZ = dz / len;
          s.dashDirX = s.facingX;
          s.dashDirZ = s.facingZ;
          s.dashTargetId = bestTarget.id;
          s.telegraphTimer = 0.36;
        } else {
          const ang = this.elapsed * 1.4;
          const desiredX = this.clampArena(owner.x + Math.cos(ang) * 2.5);
          const desiredZ = this.clampArena(owner.z + Math.sin(ang) * 2.5);
          const ox = desiredX - s.x;
          const oz = desiredZ - s.z;
          const oLen = Math.hypot(ox, oz) || 1;
          const step = Math.min(oLen, 9.5 * dt);
          const res = this.resolveStaticObstacles(s.x + (ox / oLen) * step, s.z + (oz / oLen) * step, s.radius);
          s.x = res.x;
          s.z = res.z;
          if (oLen > 0.2) {
            s.facingX = ox / oLen;
            s.facingZ = oz / oLen;
          }
        }
        continue;
      }

      // Default: paint_creature chases nearest enemy (preferring Paint Marked targets), attacks 3 times, then explodes in AoE!
      let nearest: FighterState | null = null;
      let bestScore = 999;
      for (const f of this.fighters) {
        if (!f.alive || f.id === s.ownerId || (owner && f.team === owner.team)) continue;
        const d = Math.hypot(f.x - s.x, f.z - s.z);
        const score = f.paintMarkTimer > 0 && d <= 16.0 ? d - 4.5 : d;
        if (score < bestScore) {
          bestScore = score;
          nearest = f;
        }
      }

      if (nearest) {
        const dx = nearest.x - s.x;
        const dz = nearest.z - s.z;
        const len = Math.hypot(dx, dz) || 1;
        const speed = 11.2;
        s.vx = (dx / len) * speed;
        s.vz = (dz / len) * speed;
        s.facingX = dx / len;
        s.facingZ = dz / len;
        if (len > s.radius + nearest.radius + 0.35) {
          s.x = this.clampArena(s.x + s.vx * dt);
          s.z = this.clampArena(s.z + s.vz * dt);
        }

        if (len <= s.radius + nearest.radius + 0.75 && s.attackCooldown <= 0) {
          const hitsLeft = (s.paintAttacksLeft ?? 3) - 1;
          s.paintAttacksLeft = hitsLeft;
          s.attackCooldown = 0.72;
          const isRel = Boolean(owner?.imaginationReleased);
          const biteDmg = isRel ? 14 : 11;
          this.applyDamage(nearest, owner, biteDmg, (dx / len) * 6.5, (dz / len) * 6.5, s.color, false, {
            attackId: `sum_${s.id}_${hitsLeft}`,
            hitStopTier: 'light',
            isMelee: true,
            noUltCharge: true,
          });

          if (hitsLeft <= 0) {
            // Final 3rd attack triggers AoE paint explosion!
            const expRadius = isRel ? 4.2 : 3.4;
            const expDmg = isRel ? 26 : 20;
            const expAtkId = `sum_exp_${s.id}`;
            for (const other of this.fighters) {
              if (!other.alive || other.id === s.ownerId || (owner && other.team === owner.team)) continue;
              const ed = Math.hypot(other.x - s.x, other.z - s.z);
              if (ed <= expRadius + other.radius) {
                const edx = other.x - s.x;
                const edz = other.z - s.z;
                const elen = Math.hypot(edx, edz) || 1;
                this.applyDamage(other, owner, expDmg, (edx / elen) * 11.5, (edz / elen) * 11.5, s.color, true, {
                  attackId: expAtkId,
                  hitStopTier: 'normal',
                  isMelee: false,
                  noUltCharge: true,
                });
                other.slowTimer = Math.max(other.slowTimer, isRel ? 2.2 : 1.5);
                if (isRel) other.paintMarkTimer = Math.max(other.paintMarkTimer, 4.0);
              }
            }
            if (isRel && owner) {
              this.zones.push({
                id: `zone_${this.nextEntityId++}`,
                ownerId: owner.id,
                kind: 'paint_puddle',
                x: s.x,
                z: s.z,
                dirX: s.facingX,
                dirZ: s.facingZ,
                radius: 3.0,
                life: 3.8,
                maxLife: 3.8,
                tickTimer: 0.3,
                phase: 0,
                color: s.color,
              });
            }
            this.emit('hit', {
              x: s.x,
              y: 0.85,
              z: s.z,
              color: s.color,
              isHeavy: true,
              damage: expDmg,
              targetId: nearest.id,
              attackerId: s.ownerId,
            });
            this.summons.splice(i, 1);
          }
        }
      }
    }
  }

  private updateWalls(dt: number): void {
    for (let i = this.walls.length - 1; i >= 0; i--) {
      const w = this.walls[i];
      w.life -= dt;
      if (w.life <= 0 || w.hp <= 0) {
        this.walls.splice(i, 1);
        continue;
      }
      if (w.isMovingPlatform && w.moveBaseX !== undefined && w.moveBaseZ !== undefined) {
        const srcZone = w.sourceZoneId ? this.zones.find((z) => z.id === w.sourceZoneId) : null;
        const speedMult = srcZone?.resonanceActive ? (srcZone.resGimmickSpeedMult ?? 1.0) : 1.0;
        w.movePhase = (w.movePhase ?? 0) + dt * 1.9 * speedMult;
        const offset = Math.sin(w.movePhase) * (w.moveRange ?? 3.6);
        w.x = this.clampArena(w.moveBaseX + (w.moveAxisX ?? 1) * offset);
        w.z = this.clampArena(w.moveBaseZ + (w.moveAxisZ ?? 0) * offset);
      }

      // DESKTOP WORLD 2.0 Window Apps: TERMINAL, RECOVERY, PORTAL, RECYCLE BIN
      if (w.isDesktopWindow && w.desktopAppKind) {
        const owner = this.fighters.find((ft) => ft.id === w.ownerId) ?? null;
        if (!owner || !owner.alive || !owner.imaginationReleased) {
          this.walls.splice(i, 1);
          continue;
        }
        if (w.machineStopTimer && w.machineStopTimer > 0) {
          w.machineStopTimer = Math.max(0, w.machineStopTimer - dt);
          continue;
        }
        w.appTickTimer = Math.max(0, (w.appTickTimer ?? 0) - dt);
        if (w.desktopAppKind === 'terminal' && w.appTickTimer <= 0) {
          // TERMINAL: fires cursor shots at nearest enemy within 12m
          let bestT: FighterState | null = null;
          let bestD = 12.0;
          for (const cand of this.fighters) {
            if (!cand.alive || cand.id === owner.id || cand.team === owner.team) continue;
            const d = Math.hypot(cand.x - w.x, cand.z - w.z);
            if (d < bestD) {
              bestD = d;
              bestT = cand;
            }
          }
          if (bestT) {
            w.appTickTimer = 0.9;
            const dx = (bestT.x - w.x) / (bestD || 1);
            const dz = (bestT.z - w.z) / (bestD || 1);
            this.spawnProjectile(
              owner,
              'click_dart',
              dx,
              dz,
              24.0,
              0.38,
              10,
              4.0,
              0.7,
              false,
              true,
              0xa3e635,
              `term_${this.nextAttackId++}`,
              false,
              0,
              { isCopiedAttack: true, noUltCharge: true },
              { x: w.x, z: w.z }
            );
          }
        } else if (w.desktopAppKind === 'recovery') {
          // RECOVERY: heals self & allies' Imagination (+6/s within 4.5m)
          for (const ally of this.fighters) {
            if (!ally.alive || ally.team !== owner.team) continue;
            if (Math.hypot(ally.x - w.x, ally.z - w.z) <= 4.5) {
              ally.imagination = Math.min(ally.maxImagination, ally.imagination + 6.0 * dt);
            }
          }
        } else if (w.desktopAppKind === 'portal' && w.portalPairId) {
          // PORTAL: links 2 windows for teleport (1.5s per-fighter cooldown)
          const partner = this.walls.find((pw) => pw.id === w.portalPairId && pw.hp > 0 && pw.life > 0);
          if (partner) {
            for (const ally of this.fighters) {
              if (!ally.alive || ally.team !== owner.team || ally.portalTeleportCd > 0) continue;
              if (Math.hypot(ally.x - w.x, ally.z - w.z) <= 1.55) {
                const dest = this.findSafePoint(partner.x + ally.facingX * 1.35, partner.z + ally.facingZ * 1.35, ally.radius);
                ally.x = dest.x;
                ally.z = dest.z;
                ally.portalTeleportCd = 1.5;
                this.emit('dash', { fighterId: ally.id, x: dest.x, z: dest.z, dirX: ally.facingX, dirZ: ally.facingZ, color: 0x38bdf8 });
              }
            }
          }
        } else if (w.desktopAppKind === 'recycle') {
          // RECYCLE BIN: absorbs enemy normal (non-ult, non-unparryable) projectiles within 2.8m
          for (let pi = this.projectiles.length - 1; pi >= 0; pi--) {
            const pr = this.projectiles[pi];
            if (pr.ownerId === owner.id || pr.unparryable || pr.kind === 'giant_train' || pr.isBowlerUltBall) continue;
            const pOwner = this.fighters.find((ft) => ft.id === pr.ownerId);
            if (pOwner && pOwner.team === owner.team) continue;
            if (Math.hypot(pr.x - w.x, pr.z - w.z) <= 2.8 + pr.radius) {
              this.emit('reflect', { x: pr.x, z: pr.z, color: 0x22d3ee });
              this.projectiles.splice(pi, 1);
            }
          }
        }
      }
    }
  }

  private updateItemBoxes(dt: number): void {
    for (let i = this.itemBoxes.length - 1; i >= 0; i--) {
      const b = this.itemBoxes[i];
      b.life -= dt;
      if (b.life <= 0) {
        this.itemBoxes.splice(i, 1);
        continue;
      }
      for (const f of this.fighters) {
        if (!f.alive) continue;
        if (Math.hypot(f.x - b.x, f.z - b.z) <= f.radius + b.radius) {
          if (b.effect === 'bomb' && f.id !== b.ownerId) {
            const owner = this.fighters.find((o) => o.id === b.ownerId) ?? null;
            this.applyDamage(f, owner, 26, (f.x - b.x) * 8, (f.z - b.z) * 8, 0xf97316, true, {
              attackId: `bomb_${b.id}`,
              hitStopTier: 'heavy',
              isMelee: false,
            });
          } else if (b.effect === 'heal') {
            f.hp = Math.min(f.maxHp, f.hp + 30);
            f.imagination = Math.min(f.maxImagination, f.imagination + 25);
          } else {
            f.speedBuffTimer = Math.max(f.speedBuffTimer, 4.5);
            f.imagination = Math.min(f.maxImagination, f.imagination + 20);
          }
          this.emit('pickup', { x: b.x, z: b.z, effect: b.effect });
          this.itemBoxes.splice(i, 1);
          break;
        }
      }
    }
  }

  private updateJumpPads(dt: number): void {
    for (let i = this.jumpPads.length - 1; i >= 0; i--) {
      const p = this.jumpPads[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.jumpPads.splice(i, 1);
        continue;
      }
      const srcZone = p.sourceZoneId ? this.zones.find((z) => z.id === p.sourceZoneId) : null;
      const speedMult = srcZone?.resonanceActive ? (srcZone.resGimmickSpeedMult ?? 1.0) : 1.0;
      const launchMult = speedMult > 1.0 ? 1.25 : speedMult < 1.0 ? 0.82 : 1.0;
      for (const f of this.fighters) {
        if (!f.alive || f.y > 0.5) continue;
        if (p.isReiJumpPad && p.ownerTeam !== undefined && f.team !== p.ownerTeam) continue;
        if (Math.hypot(f.x - p.x, f.z - p.z) <= p.radius) {
          const puzzleBoost = f.characterId === 'rei' && f.reiPuzzleJumpBoostTimer > 0 ? 1.2 : 1.0;
          f.vy = 13.5 * launchMult * puzzleBoost;
          // Moderate horizontal boost clamped cleanly by collision resolver so jump pads never clip walls/bounds
          f.vx += f.facingX * 8.5 * launchMult;
          f.vz += f.facingZ * 8.5 * launchMult;
          f.speedBuffTimer = Math.max(f.speedBuffTimer, 1.5);
          if (f.characterId === 'rei' && f.imaginationReleased && f.reiSubApp) {
            const hasRpg = f.reiActiveApp === 'rpg' || f.reiSubApp === 'rpg';
            const hasPlat = f.reiActiveApp === 'platformer' || f.reiSubApp === 'platformer';
            const hasRhy = f.reiActiveApp === 'rhythm' || f.reiSubApp === 'rhythm';
            if (hasRpg && hasPlat) {
              // RPG + PLATFORMER: brief magic shield after using jump pad (no stacking)
              f.reiShieldHp = Math.max(f.reiShieldHp, 15);
              f.reiShieldTimer = Math.max(f.reiShieldTimer, 2.5);
            }
            if (hasPlat && hasRhy) {
              // PLATFORMER + RHYTHM: beat-timed jump emits shockwave
              const r = evaluateReiRhythmTiming(this.elapsed);
              if (r !== 'MISS') {
                this.triggerReiBeatShockwave(f, f.x, f.z, r === 'PERFECT' ? 12 : 8, 3.0, true);
              }
            }
          }
        }
      }
    }
  }

  private updateTracks(dt: number): void {
    for (let i = this.tracks.length - 1; i >= 0; i--) {
      this.tracks[i].life -= dt;
      if (this.tracks[i].life <= 0) this.tracks.splice(i, 1);
    }
  }

  private updateZones(dt: number): void {
    for (let i = this.zones.length - 1; i >= 0; i--) {
      const z = this.zones[i];
      if(!z)continue;
      if(z.kind.startsWith('aster_')){
        z.life-=dt;const own=this.fighters.find(t=>t.id===z.ownerId);
        if(own?.alive&&z.kind==='aster_slicer'){z.x=own.x;z.z=own.z;}
        if(own?.alive&&z.kind==='aster_beam'){z.x=own.x+z.dirX*z.radius;z.z=own.z+z.dirZ*z.radius;}
        if(!own?.alive||z.life<=0){this.zones.splice(i,1);if(own?.alive&&z.kind!=='aster_seed')this.asterResolve(own,z);}
        continue;
      }
      if(z.kind==='broom_tornado'){
        const own=this.fighters.find(t=>t.id===z.ownerId);if(!own?.alive){this.zones.splice(i,1);continue;}
        z.tickTimer-=dt;if(z.tickTimer<=0&&z.life>0){z.tickTimer=1.6;z.trapArmedTimer=(z.trapArmedTimer??0)+1;if(z.trapArmedTimer<=3){for(const t of this.fighters){const d=Math.hypot(t.x-z.x,t.z-z.z);if(!t.alive||t.team===own.team||d>z.radius+t.radius||!this.voltVisible(own,t))continue;const hit=this.applyDamage(t,own,Math.round(8+z.phase*.08),0,0,z.color,false,{attackId:z.id+'_'+z.trapArmedTimer,hitStopTier:'light'});if(hit)this.startSmoothPull(t,z.x,z.z,{duration:.35,afterHit:true,immunityDuration:.8});}}}
      }
      z.life -= dt;
      if (z.life <= 0) {
        if(z.kind==='music_climax_ring'&&z.fourMusicDamage){const own=this.fighters.find(t=>t.id===z.ownerId);if(own?.alive){this.emit('slash',{x:z.x,z:z.z,angle:0,radius:z.radius,arc:Math.PI*2,color:z.color,weaponId:'headphones',isHeavy:false});for(const e of this.fighters){if(!e.alive||e.team===own.team||Math.hypot(e.x-z.x,e.z-z.z)>z.radius+e.radius)continue;const dmg=z.fourMusicUlt?Math.min(z.fourMusicDamage,80-(own.musicUltHits[e.id]||0)):z.fourMusicDamage;if(dmg>0&&this.applyDamage(e,own,dmg,0,0,z.color,false,{attackId:z.id,noUltCharge:z.fourMusicUlt})&&z.fourMusicUlt)own.musicUltHits[e.id]=(own.musicUltHits[e.id]||0)+dmg;}}this.zones.splice(i,1);continue;}
        if(z.kind==='bug_warning' ||z.kind==='bug_echo'||z.kind==='bug_anchor'){this.zones.splice(i,1);const owner=this.fighters.find(f=>f.id===z.ownerId);if(owner?.alive&&z.kind!=='bug_anchor'){this.emit('slash',{x:z.x,z:z.z,angle:0,radius:z.radius,arc:Math.PI*2,color:z.color,weaponId:'glitchcart',isHeavy:false});for(const t of this.fighters){if(!t.alive||t.team===owner.team||Math.hypot(t.x-z.x,t.z-z.z)>z.radius+t.radius)continue;if(z.kind==='bug_warning'&&(z.phase!==owner.bugUltSerial||(owner.bugUltHits[t.id]??0)>=3))continue;const hit=this.applyDamage(t,owner,z.kind==='bug_warning'?12:4,0,0,z.color,false,{attackId:z.id,hitStopTier:'light'});if(hit&&z.kind==='bug_warning')owner.bugUltHits[t.id]=(owner.bugUltHits[t.id]??0)+1;}}continue;}
        if (z.kind === 'rei_area_magic') {
          this.detonateReiAreaMagic(z);
          this.zones.splice(i, 1);
          continue;
        }
        if (z.kind === 'rei_block_drop') {
          this.detonateReiBlockDrop(z);
          this.zones.splice(i, 1);
          continue;
        }
        if (z.kind === 'rei_rhythm_wave') {
          this.detonateReiRhythmWave(z);
          this.zones.splice(i, 1);
          continue;
        }
        if (z.kind === 'editor_cut_zone') {
          this.zones.splice(i, 1);
          this.pushFightersOutOfRestoredCut(z);
          continue;
        }
        if (z.kind === 'bowler_ult_lane') {
          // Telegraph complete -> launch giant bowling ball down the warned lane!
          const laneOwner = this.fighters.find((f) => f.id === z.ownerId) ?? null;
          if (laneOwner && laneOwner.alive) {
            const isFinal = z.phase === 1;
            const startX = this.clampArena(z.x - z.dirX * 3.0);
            const startZ = this.clampArena(z.z - z.dirZ * 3.0);
            const proj: ProjectileEntity = {
              id: `proj_${this.nextEntityId++}`,
              attackId: `bult_${this.nextAttackId++}`,
              ownerId: laneOwner.id,
              weaponId: 'bowling',
              kind: 'bowling_giant',
              x: startX,
              y: 1.0,
              z: startZ,
              vx: z.dirX * (isFinal ? 24.0 : 21.0),
              vz: z.dirZ * (isFinal ? 24.0 : 21.0),
              radius: isFinal ? 1.5 : 1.25,
              damage: isFinal ? 36 : 26,
              knockback: isFinal ? 16.0 : 12.5,
              life: 1.35,
              maxLife: 1.35,
              pierce: true,
              reflectable: false,
              unparryable: false,
              color: isFinal ? 0xfacc15 : 0xef4444,
              hitIds: new Set<string>(),
              noUltCharge: true,
              isBowlerUltBall: true,
              spinAngle: 0,
            };
            this.projectiles.push(proj);
            this.emit('time_strike_sfx', { kind: 'bowling_roll', isPlayer: laneOwner.isPlayer });
          }
          this.zones.splice(i, 1);
          continue;
        }
        if (z.kind === 'aquarium_whale_telegraph') {
          // 0.8s telegraph complete -> summon Giant Whale (25m x 5m, 65 dmg + KB, max 1 hit/enemy) + leave 8s Water Stream!
          const wOwner = this.fighters.find((f) => f.id === z.ownerId) ?? null;
          if (wOwner && wOwner.alive) {
            const startX = (z.originX ?? wOwner.x) - z.dirX * 1.5;
            const startZ = (z.originZ ?? wOwner.z) - z.dirZ * 1.5;
            this.projectiles.push({
              id: `proj_${this.nextEntityId++}`,
              attackId: `awhale_${this.nextAttackId++}`,
              ownerId: wOwner.id,
              weaponId: 'fishbowl',
              kind: 'aqua_whale',
              x: startX,
              y: 1.5,
              z: startZ,
              vx: z.dirX * 25.0,
              vz: z.dirZ * 25.0,
              radius: 2.5,
              damage: 65,
              knockback: 19.0,
              life: 1.05,
              maxLife: 1.05,
              pierce: true,
              reflectable: false,
              unparryable: true,
              color: 0x38bdf8,
              hitIds: new Set<string>(),
              noUltCharge: true,
            });
            this.zones.push({
              id: `zone_${this.nextEntityId++}`,
              ownerId: wOwner.id,
              kind: 'aquarium_stream',
              x: z.x,
              z: z.z,
              dirX: z.dirX,
              dirZ: z.dirZ,
              radius: 11.5,
              width: 4.2,
              depth: 22.0,
              life: 8.0,
              maxLife: 8.0,
              tickTimer: 0,
              phase: 0,
              color: 0x38bdf8,
            });
            this.cameraShake = Math.max(this.cameraShake, 0.55);
          }
          this.zones.splice(i, 1);
          continue;
        }
        if (z.kind === 'crusher_ult_telegraph') {
          // CRUSHER Ultimate 「完全解体」: 0.55s telegraph complete -> unleash Giant Demolition Claw Arm!
          const cOwner = this.fighters.find((f) => f.id === z.ownerId) ?? null;
          if (cOwner && cOwner.alive) {
            const startX = (z.originX ?? cOwner.x) + z.dirX * 0.8;
            const startZ = (z.originZ ?? cOwner.z) + z.dirZ * 0.8;
            this.projectiles.push({
              id: `proj_${this.nextEntityId++}`,
              attackId: `cdemo_${this.nextAttackId++}`,
              ownerId: cOwner.id,
              weaponId: 'toolbox',
              kind: 'crusher_demo_arm',
              x: startX,
              y: 1.4,
              z: startZ,
              vx: z.dirX * 22.0,
              vz: z.dirZ * 22.0,
              radius: 2.25,
              damage: 52,
              knockback: 16.5,
              life: 0.62,
              maxLife: 0.62,
              pierce: true,
              reflectable: false,
              unparryable: true,
              color: 0xef4444,
              hitIds: new Set<string>(),
              noUltCharge: true,
              structDmgMult: 4.0,
              armorPiercePct: 0.5,
              titanPartDmgMult: 2.0,
            });
            this.damageCrusherDeployablesAt(cOwner, z.x, z.z, 6.8, 220);
            this.cameraShake = Math.max(this.cameraShake, 0.6);
          }
          this.zones.splice(i, 1);
          continue;
        }
        this.zones.splice(i, 1);
        continue;
      }

      const owner = this.fighters.find((f) => f.id === z.ownerId) ?? null;


      if (z.kind === 'aquarium_sky') {
        if (!owner || !owner.alive || !owner.imaginationReleased) {
          this.zones.splice(i, 1);
          continue;
        }
        z.x = owner.x;
        z.z = owner.z;
        z.life = owner.releaseTimer;
        continue;
      } else if (z.kind === 'strider_road') {
        if (!owner || !owner.alive || !owner.imaginationReleased) {
          this.zones.splice(i, 1);
          continue;
        }
        z.x = owner.x;
        z.z = owner.z;
        z.dirX = owner.facingX;
        z.dirZ = owner.facingZ;
        z.life = owner.releaseTimer;
        continue;
      } else if (z.kind === 'crusher_factory') {
        if (!owner || !owner.alive || !owner.imaginationReleased) {
          this.zones.splice(i, 1);
          continue;
        }
        z.life = owner.releaseTimer;
        continue;
      } else if (z.kind === 'chem_lab') {
        if (!owner || !owner.alive || !owner.imaginationReleased) {
          this.zones.splice(i, 1);
          continue;
        }
        z.life = owner.releaseTimer;
        continue;
      } else if (
        z.kind === 'mousetrap_house' ||
        z.kind === 'switch_lab' ||
        z.kind === 'slime_pool' ||
        z.kind === 'card_studio' ||
        z.kind === 'duel_field'
      ) {
        if (!owner || !owner.alive || !owner.imaginationReleased) {
          this.zones.splice(i, 1);
          continue;
        }
        z.life = owner.releaseTimer;
        continue;
      } else if (
        this.isMouseTrap(z)
      ) {
        if (z.trapArmedTimer && z.trapArmedTimer > 0) {
          z.trapArmedTimer = Math.max(0, z.trapArmedTimer - dt);
          continue;
        }
        if (!owner) continue;
        let triggered = false;
        for (const ft of this.fighters) {
          if (!ft.alive || ft.id === owner.id) continue;
          const dist = Math.hypot(ft.x - z.x, ft.z - z.z);
          if(z.kind==='mousetrap_wire'){const dx=ft.x-z.x,dz=ft.z-z.z;if(Math.abs(dx*z.dirX+dz*z.dirZ)>.35+ft.radius||Math.abs(-dx*z.dirZ+dz*z.dirX)>z.radius+ft.radius)continue;}else if (dist > z.radius + ft.radius * 0.45) continue;
          if (ft.team === owner.team) {
            if (z.kind === 'mousetrap_spring') {
              ft.speedBuffTimer = Math.max(ft.speedBuffTimer, 1.8);
            }
            continue;
          }
          // Enemy triggered the trap!
          triggered = true;
          this.fireMousetrapZoneEffect(owner, z, ft);
          if(z.kind!=='mousetrap_dummy'){this.grantMousetrapMindStack(owner);if(owner.mtLastTrap!==z.kind){owner.mtCombo=Math.min(3,owner.mtCombo+1);owner.mtComboTimer=3;owner.mtLastTrap=z.kind;if(owner.mtCombo===3&&owner.isPlayer)this.emitCustomBanter(owner,'「全部計画どおり！」','「……最初のバネ床、逆向きだったけどな。」','#f59e0b',false);}}
          break;
        }
        if (triggered) {
          const wasLinked = z.kind!=='mousetrap_dummy'&&(Boolean(z.trapLinked) || owner.mousetrapChainActiveTimer > 0);
          const zx = z.x;
          const zz = z.z;
          this.zones.splice(i, 1);
          if (wasLinked) this.triggerMousetrapChain(owner, zx, zz);
          else if(z.kind==='mousetrap_wire'){const next=this.zones.find(q=>q.ownerId===owner.id&&this.isMouseTrap(q)&&q.kind!=='mousetrap_wire'&&q.kind!=='mousetrap_dummy'&&(q.trapArmedTimer??0)<=0&&Math.hypot(q.x-zx,q.z-zz)<=4);if(next){this.fireMousetrapZoneEffect(owner,next,this.fighters.find(t=>t.alive&&t.team!==owner.team&&Math.hypot(t.x-next.x,t.z-next.z)<=next.radius+t.radius));next.life=0;}}

        }
        continue;
      } else if (z.kind === 'switch_device') {
        if (z.switchRetriggerCd && z.switchRetriggerCd > 0) {
          z.switchRetriggerCd = Math.max(0, z.switchRetriggerCd - dt);
        }
        if (!owner) continue;
        // Handle DELAY gate pending countdown (only ticks when an event scheduled it!)
        if (z.switchDelayPending && z.switchDelayPending > 0) {
          z.switchDelayPending -= dt;
          if (z.switchDelayPending <= 0) {
            z.switchDelayPending = 0;
            const pow = z.switchDelayPower ?? 1.0;
            this.propagateSwitchSignal(owner, z, pow, new Set<string>([z.id]), 0);
          }
        }
        if (z.switchLinked) {
          const bigBtn = this.zones.find((b) => b.ownerId === owner.id && b.kind === 'switch_big_button');
          z.originX = bigBtn ? bigBtn.x : owner.x;
          z.originZ = bigBtn ? bigBtn.z : owner.z;
        }
        const devKind = z.switchDeviceKind ?? 'bomb';
        // Event-driven trigger devices: sensor (proximity edge), timer (periodic tick), button (step-on)
        if (devKind === 'sensor') {
          const enemyNear = this.fighters.some(
            (ft) => ft.alive && ft.id !== owner.id && ft.team !== owner.team && Math.hypot(ft.x - z.x, ft.z - z.z) <= z.radius + ft.radius * 0.4
          );
          const wasActive = Boolean(z.switchSensorActive);
          z.switchSensorActive = enemyNear;
          if (enemyNear && !wasActive && (!z.switchRetriggerCd || z.switchRetriggerCd <= 0)) {
            z.switchRetriggerCd = owner.imaginationReleased ? 1.4 : 2.2;
            this.fireSwitchTriggerNode(owner, z, 1.05);
          }
        } else if (devKind === 'timer') {
          z.switchTimerAccum = (z.switchTimerAccum ?? 0) + dt;
          const period = owner.imaginationReleased ? 2.6 : 3.5;
          if (z.switchTimerAccum >= period) {
            z.switchTimerAccum = 0;
            this.fireSwitchTriggerNode(owner, z, 1.0);
          }
        } else if (devKind === 'button') {
          if (!z.switchRetriggerCd || z.switchRetriggerCd <= 0) {
            const pressed = this.fighters.some(
              (ft) => ft.alive && Math.hypot(ft.x - z.x, ft.z - z.z) <= z.radius + ft.radius * 0.35
            );
            if (pressed) {
              z.switchRetriggerCd = owner.imaginationReleased ? 1.6 : 2.5;
              this.fireSwitchTriggerNode(owner, z, 1.15);
            }
          }
        } else if (owner.imaginationReleased && owner.switchLogicGate === 'OR' && z.switchLinked && (!z.switchRetriggerCd || z.switchRetriggerCd <= 0)) {
          // OR-gate during からくり実験室: enemy stepping on any linked actuator triggers linked devices!
          const stepped = this.fighters.some(
            (ft) => ft.alive && ft.team !== owner.team && Math.hypot(ft.x - z.x, ft.z - z.z) <= z.radius + ft.radius * 0.4
          );
          if (stepped) {
            this.triggerAllSwitchDevices(owner, 1.15);
          }
        }
        continue;
      } else if (z.kind === 'switch_big_button') {
        if (z.trapArmedTimer && z.trapArmedTimer > 0) {
          z.trapArmedTimer = Math.max(0, z.trapArmedTimer - dt);
          continue;
        }
        if (!owner) continue;
        // Anyone (self, ally, or enemy!) stepping on the Giant Red Button presses it!
        const pressed = this.fighters.some((ft) => ft.alive && Math.hypot(ft.x - z.x, ft.z - z.z) <= z.radius + ft.radius * 0.35);
        if (pressed) {
          const atkId = `bigbtn_${this.nextAttackId++}`;
          this.emit('slash', { x: z.x, z: z.z, angle: 0, radius: 4.8, arc: Math.PI * 2, color: 0xef4444, weaponId: 'redbutton', isHeavy: true });
          for (const ft of this.fighters) {
            if (!ft.alive || ft.id === owner.id || ft.team === owner.team) continue;
            const dx = ft.x - z.x;
            const dz = ft.z - z.z;
            const d = Math.hypot(dx, dz);
            if (d <= 4.8 + ft.radius) {
              const len = d || 1;
              this.applyDamage(ft, owner, 32, (dx / len) * 14.0, (dz / len) * 14.0, 0xef4444, true, {
                attackId: atkId,
                hitStopTier: 'ult',
                noUltCharge: true,
              });
            }
          }
          this.triggerAllSwitchDevices(owner, 1.45, true);
          this.cameraShake = Math.max(this.cameraShake, 0.55);
          this.zones.splice(i, 1);
        }
        continue;
      } else if (z.kind === 'slime_trap') {
        if (z.trapArmedTimer && z.trapArmedTimer > 0) {
          z.trapArmedTimer = Math.max(0, z.trapArmedTimer - dt);
          continue;
        }
        if (!owner) continue;
        let sprung = false;
        for (const ft of this.fighters) {
          if (!ft.alive || ft.id === owner.id || ft.team === owner.team) continue;
          if (Math.hypot(ft.x - z.x, ft.z - z.z) <= z.radius + ft.radius * 0.45) {
            sprung = true;
            const dmg = z.slimeEnhanced ? 12 : 8;
            const stacks = z.slimeEnhanced ? 2 : 1;
            const landed = this.applyDamage(ft, owner, dmg, 0, 0, 0x34d399, true, { attackId: `strap_${z.id}`, hitStopTier: 'normal' });
            if (landed) {
              this.applySlimeStickyStack(ft, stacks);
              if (ft.stunImmunityTimer <= 0) {
                ft.stunTimer = Math.max(ft.stunTimer, 1.5);
                ft.stunImmunityTimer = 3.5;
              }
            }
            break;
          }
        }
        if (sprung) this.zones.splice(i, 1);
        continue;
      } else if (z.kind === 'slime_predation') {
        if (!owner) continue;
        // Continuous smooth inward suction is applied via velocity in updateFighter (wall-safe & jitter-free); burst at end!
        if (z.life <= dt * 1.5) {
          const atkId = `pred_${this.nextAttackId++}`;
          this.emit('slash', { x: z.x, z: z.z, angle: 0, radius: z.radius, arc: Math.PI * 2, color: 0xf472b6, weaponId: 'slimejar', isHeavy: true });
          for (const ft of this.fighters) {
            if (!ft.alive || ft.id === owner.id || ft.team === owner.team) continue;
            const dx = ft.x - z.x;
            const dz = ft.z - z.z;
            const d = Math.hypot(dx, dz);
            if (d <= z.radius + ft.radius) {
              const len = d || 1;
              const landed = this.applyDamage(ft, owner, 24, (dx / len) * 14.0, (dz / len) * 14.0, 0xf472b6, true, {
                attackId: atkId,
                hitStopTier: 'ult',
                noUltCharge: true,
              });
              if (landed) this.applySlimeStickyStack(ft, 2);
            }
          }
          this.cameraShake = Math.max(this.cameraShake, 0.5);
          this.zones.splice(i, 1);
        }
        continue;
      } else if (z.kind === 'card_trap' || z.kind === 'card_delay_aoe') {
        if (!owner || !z.cardDef) continue;
        if (z.kind === 'card_delay_aoe') {
          if (z.life <= dt * 1.5) {
            this.detonateCraftedCardAoE(owner, z.cardDef, z.x, z.z, `cdel_${this.nextAttackId++}`);
            this.zones.splice(i, 1);
          }
          continue;
        }
        if (z.trapArmedTimer && z.trapArmedTimer > 0) {
          z.trapArmedTimer = Math.max(0, z.trapArmedTimer - dt);
          continue;
        }
        const hitEnemy = this.fighters.some(
          (ft) => ft.alive && ft.id !== owner.id && ft.team !== owner.team && Math.hypot(ft.x - z.x, ft.z - z.z) <= z.radius + ft.radius * 0.45
        );
        if (hitEnemy) {
          this.detonateCraftedCardAoE(owner, z.cardDef, z.x, z.z, `ctrap_${this.nextAttackId++}`);
          this.zones.splice(i, 1);
        }
        continue;
      } else if (z.kind === 'chem_trace') {
        z.tickTimer += dt;
        if (z.tickTimer >= 1.0 && owner) {
          z.tickTimer = 0;
          const kind = z.chemKind ?? 'red';
          const lv = Math.max(1, Math.min(3, z.chemLevel ?? 1));
          const redTickDmg = lv === 3 ? 10 : lv === 2 ? 7 : 4;
          const greenTickHeal = lv === 3 ? 10 : lv === 2 ? 7 : 4;
          const blueSlowFac = lv === 3 ? 0.52 : lv === 2 ? 0.65 : 0.78;
          for (const ft of this.fighters) {
            if (!ft.alive) continue;
            if (Math.hypot(ft.x - z.x, ft.z - z.z) > z.radius + ft.radius * 0.5) continue;
            if (kind === 'green') {
              if (ft.team === owner.team) {
                ft.hp = Math.min(ft.maxHp, ft.hp + greenTickHeal);
              }
            } else if (ft.id !== owner.id && ft.team !== owner.team) {
              if (kind === 'red') {
                this.applyDamage(ft, owner, redTickDmg, 0, 0, z.color, false, {
                  attackId: `ctrace_${z.id}_${Math.floor(this.elapsed)}`,
                  hitStopTier: 'light',
                  noUltCharge: true,
                });
              } else {
                ft.slowTimer = Math.max(ft.slowTimer, 1.25);
                ft.slowFactor = Math.min(ft.slowFactor, blueSlowFac);
              }
            }
          }
        }
        continue;
      } else if (
        z.kind === 'aquarium_stream' ||
        z.kind === 'aquarium_whale_telegraph' ||
        z.kind === 'crusher_disassemble' ||
        z.kind === 'crusher_ult_telegraph' ||
        z.kind === 'chem_reaction'
      ) {
        continue;
      }

      if (z.kind === 'bowler_my_lane') {
        if (!owner || !owner.alive || !owner.imaginationReleased) {
          this.zones.splice(i, 1);
          continue;
        }
        z.life = owner.releaseTimer;
        continue;
      } else if (z.kind === 'bowler_ult_lane') {
        continue;
      } else if (z.kind === 'chronos_time_dominion') {
        if (!owner || !owner.alive || !owner.imaginationReleased) {
          this.zones.splice(i, 1);
          continue;
        }
        z.life = owner.releaseTimer;
        z.phase += dt;
        continue;
      } else if (z.kind === 'chronos_midnight_bell') {
        z.phase += dt;
        continue;
      } else if (z.kind === 'chronos_time_stop') {
        // 0.5s telegraph -> triggers 2.0s local time freeze on enemies, enemy projectiles, and enemy summons
        if (z.telegraphTimer !== undefined && z.telegraphTimer > 0) {
          z.telegraphTimer = Math.max(0, z.telegraphTimer - dt);
        } else if (!z.timeStopTriggered) {
          z.timeStopTriggered = true;
          const ownerTeam = owner?.team;
          for (const target of this.fighters) {
            if (!target.alive || target.id === z.ownerId || (ownerTeam !== undefined && target.team === ownerTeam)) continue;
            if (target.chronosTimeStopImmunity > 0) continue; // 4s immunity prevents chain-freeze!
            if (Math.hypot(target.x - z.x, target.z - z.z) <= z.radius + target.radius) {
              target.chronosTimeStopTimer = Math.max(target.chronosTimeStopTimer, 2.0);
              target.vx = 0;
              target.vz = 0;
            }
          }
          // Freeze enemy normal projectiles (store velocity and resume after 2s)
          for (const proj of this.projectiles) {
            if (proj.ownerId === z.ownerId || proj.unparryable || proj.kind === 'giant_train') continue;
            const pOwner = this.fighters.find((ft) => ft.id === proj.ownerId);
            if (pOwner && ownerTeam !== undefined && pOwner.team === ownerTeam) continue;
            if (Math.hypot(proj.x - z.x, proj.z - z.z) <= z.radius + proj.radius) {
              if (!proj.timeFrozenTimer || proj.timeFrozenTimer <= 0) {
                proj.frozenVx = proj.vx;
                proj.frozenVz = proj.vz;
                proj.vx = 0;
                proj.vz = 0;
              }
              proj.timeFrozenTimer = Math.max(proj.timeFrozenTimer ?? 0, 2.0);
            }
          }
          // Freeze enemy summons inside zone
          for (const s of this.summons) {
            if (s.ownerId === z.ownerId) continue;
            const sOwner = this.fighters.find((ft) => ft.id === s.ownerId);
            if (sOwner && ownerTeam !== undefined && sOwner.team === ownerTeam) continue;
            if (Math.hypot(s.x - z.x, s.z - z.z) <= z.radius + s.radius) {
              s.timeFrozenTimer = Math.max(s.timeFrozenTimer ?? 0, 2.0);
            }
          }
          this.emit('time_strike_sfx', { kind: 'time_stop', isPlayer: Boolean(owner?.isPlayer) });
        }
        continue;
      } else if (z.kind === 'chronos_clock_break') {
        // Giant 6m rotating clock face: Hour (slow, high dmg, wide), Minute (med, KB), Second (fast, low dmg)
        z.hourAngle = (z.hourAngle ?? 0) + 0.65 * dt;
        z.minuteAngle = (z.minuteAngle ?? 0) + 1.45 * dt;
        z.secondAngle = (z.secondAngle ?? 0) + 2.85 * dt;
        if (!z.handHitCooldowns) z.handHitCooldowns = {};
        for (const k of Object.keys(z.handHitCooldowns)) {
          z.handHitCooldowns[k] -= dt;
          if (z.handHitCooldowns[k] <= 0) delete z.handHitCooldowns[k];
        }
        if (owner) {
          const hands: Array<{ key: string; angle: number; len: number; halfWidth: number; dmg: number; kb: number; cd: number; heavy: boolean }> = [
            { key: 'H', angle: z.hourAngle, len: 4.5, halfWidth: 0.95, dmg: 26, kb: 10.5, cd: 1.1, heavy: true },
            { key: 'M', angle: z.minuteAngle, len: 5.5, halfWidth: 0.65, dmg: 16, kb: 13.5, cd: 0.75, heavy: false },
            { key: 'S', angle: z.secondAngle, len: 6.0, halfWidth: 0.42, dmg: 8, kb: 3.5, cd: 0.45, heavy: false },
          ];
          for (const target of this.fighters) {
            if (!target.alive || target.id === owner.id || target.team === owner.team) continue;
            const relX = target.x - z.x;
            const relZ = target.z - z.z;
            if (Math.hypot(relX, relZ) > z.radius + target.radius) continue;
            for (const h of hands) {
              const cdKey = `${target.id}:${h.key}`;
              if ((z.handHitCooldowns[cdKey] ?? 0) > 0) continue;
              const hx = Math.cos(h.angle);
              const hz = Math.sin(h.angle);
              const projDist = relX * hx + relZ * hz;
              if (projDist < 0 || projDist > h.len + target.radius) continue;
              const perpDist = Math.abs(-hz * relX + hx * relZ);
              if (perpDist <= h.halfWidth + target.radius) {
                z.handHitCooldowns[cdKey] = h.cd;
                // Tangential knockback along rotation direction
                const tanX = -hz;
                const tanZ = hx;
                this.applyDamage(target, owner, h.dmg, tanX * h.kb, tanZ * h.kb, h.key === 'S' ? 0x22c55e : 0xeab308, h.heavy, {
                  attackId: `cbreak_${z.id}_${h.key}_${Math.floor(this.elapsed * 5)}`,
                  hitStopTier: h.heavy ? 'normal' : 'light',
                  noUltCharge: true,
                });
              }
            }
          }
        }
        continue;
      }

      if (z.kind === 'editor_studio') {
        if (!owner || !owner.alive || !owner.imaginationReleased) {
          this.zones.splice(i, 1);
          continue;
        }
        z.life = owner.releaseTimer;
        continue;
      } else if (z.kind === 'editor_dropped_glasses') {
        if (!owner || !owner.alive || owner.editorGlassesLostTimer <= 0) {
          this.zones.splice(i, 1);
          continue;
        }
        z.life = owner.editorGlassesLostTimer;
        continue;
      } else if (z.kind === 'editor_cut_zone') {
        continue;
      }

      if (z.kind === 'dream_leak') {
        if (!owner || !owner.alive || !owner.imaginationReleased || owner.unknownSeparatedTimer > 0) {
          this.zones.splice(i, 1);
          continue;
        }
        z.x = owner.x;
        z.z = owner.z;
        z.life = owner.releaseTimer;
        continue;
      } else if (z.kind === 'desktop_world') {
        if (!owner || !owner.alive || !owner.imaginationReleased) {
          this.zones.splice(i, 1);
          continue;
        }
        z.x = owner.x;
        z.z = owner.z;
        z.life = owner.releaseTimer;
        continue;
      } else if (z.kind === 'click_strike') {
        // Giant cursor click telegraph -> detonates on expiration (+ DOUBLE CLICK passive)
        if (z.life <= dt * 1.1) {
          const dmg = Math.max(8, Math.round(z.tickTimer));
          const strikeId = `cstrike_${z.id}`;
          this.emit('slash', {
            x: z.x,
            z: z.z,
            angle: 0,
            radius: z.radius,
            arc: Math.PI * 2,
            color: z.color,
            weaponId: 'mouse',
            isHeavy: z.phase > 0,
          });
          for (const f of this.fighters) {
            if (!f.alive || f.id === z.ownerId) continue;
            const dx = f.x - z.x;
            const dz = f.z - z.z;
            const dist = Math.hypot(dx, dz);
            if (dist <= z.radius + f.radius) {
              const len = dist || 1;
              let finalStrikeDmg = dmg;
              if (z.applyOptimalRange && z.originX !== undefined && z.originZ !== undefined) {
                const castDist = Math.hypot(f.x - z.originX, f.z - z.originZ);
                finalStrikeDmg = Math.max(2, Math.round(dmg * getOptimalRangeMultiplier(castDist)));
              }
              // DOUBLE CLICK passive: hitting same enemy twice within 0.8s deals +6 bonus dmg & 30% slow for 0.5s (3s per-target CD)
              let doubleClickProcced = false;
              if (owner && owner.characterId === 'click' && z.phase === 0) {
                const prevTs = owner.clickDoubleClickHits[f.id];
                const onCd = (owner.clickDoubleClickCd[f.id] ?? 0) > 0;
                if (prevTs !== undefined && this.elapsed - prevTs <= (hasSoul(owner,'clidouble')?1.1:.8) && !onCd) {
                  finalStrikeDmg += 6;
                  doubleClickProcced = true;
                  owner.clickDoubleClickCd[f.id] = 3.0;
                  delete owner.clickDoubleClickHits[f.id];
                } else {
                  owner.clickDoubleClickHits[f.id] = this.elapsed;
                }
              }
              const landed = this.applyDamage(
                f,
                owner,
                finalStrikeDmg,
                (dx / len) * 6.5,
                (dz / len) * 6.5,
                doubleClickProcced ? 0xa3e635 : z.color,
                doubleClickProcced || z.phase > 0,
                {
                  attackId: strikeId,
                  hitStopTier: doubleClickProcced || z.phase > 0 ? 'normal' : 'light',
                }
              );
              if (landed && doubleClickProcced) {
                f.slowTimer = Math.max(f.slowTimer, 0.5);
                f.slowFactor = Math.min(f.slowFactor, 0.7);
              }
            }
          }
          // Also damage enemy summons
          for (let si = this.summons.length - 1; si >= 0; si--) {
            const s = this.summons[si];
            if (!s || s.ownerId === z.ownerId) continue;
            if (Math.hypot(s.x - z.x, s.z - z.z) <= z.radius + s.radius) {
              this.damageSummon(s, owner, dmg, z.color, z.phase > 0);
            }
          }
          this.zones.splice(i, 1);
        }
        continue;
      } else if (z.kind === 'click_select') {
        // CLICK Charge Attack: SELECT AREA (6m x 6m) -> deals 22 dmg & marks up to 3 enemies as Selected for 5s (cyan outline)
        if (z.life <= dt * 1.1) {
          const hw = (z.width ?? 6.0) * 0.5;
          const hd = (z.depth ?? 6.0) * 0.5;
          const angle = Math.atan2(z.dirX, z.dirZ);
          const cos = Math.cos(-angle);
          const sin = Math.sin(-angle);
          const selected: FighterState[] = [];
          for (const f of this.fighters) {
            if (!f.alive || f.id === z.ownerId || (owner && f.team === owner.team)) continue;
            const rx = f.x - z.x;
            const rz = f.z - z.z;
            const lx = rx * cos - rz * sin;
            const lz = rx * sin + rz * cos;
            if (Math.abs(lx) <= hw + f.radius && Math.abs(lz) <= hd + f.radius) {
              selected.push(f);
            }
          }
          const selAtkId = `csel_${z.id}`;
          this.emit('slash', {
            x: z.x,
            z: z.z,
            angle: Math.atan2(z.dirZ, z.dirX),
            radius: 4.2,
            arc: Math.PI * 2,
            color: 0x22d3ee,
            weaponId: 'mouse',
            isHeavy: true,
          });
          const selDmg = Math.max(12, Math.round(z.tickTimer || 22));
          for (const target of selected.slice(0, 3)) {
            const landed = this.applyDamage(target, owner, selDmg, z.dirX * 8, z.dirZ * 8, 0x22d3ee, true, {
              attackId: selAtkId,
              hitStopTier: 'normal',
            });
            if (landed) {
              target.clickSelectedTimer = owner && hasSoul(owner,'cliselect') ? 7 : 5;
            }
          }
          this.zones.splice(i, 1);
        }
        continue;
      } else if (z.kind === 'click_error_exe') {
        // DESKTOP WORLD 2.0 App: ERROR.EXE — warns for 0.6s then explodes for 26 dmg + knockback
        if (z.life <= dt * 1.1) {
          const errId = `err_${z.id}`;
          this.emit('slash', {
            x: z.x,
            z: z.z,
            angle: 0,
            radius: z.radius,
            arc: Math.PI * 2,
            color: 0xef4444,
            weaponId: 'mouse',
            isHeavy: true,
          });
          for (const f of this.fighters) {
            if (!f.alive || f.id === z.ownerId || (owner && f.team === owner.team)) continue;
            const dx = f.x - z.x;
            const dz = f.z - z.z;
            const d = Math.hypot(dx, dz);
            if (d <= z.radius + f.radius) {
              const l = d || 1;
              this.applyDamage(f, owner, 26, (dx / l) * 14, (dz / l) * 14, 0xef4444, true, {
                attackId: errId,
                hitStopTier: 'heavy',
              });
            }
          }
          this.zones.splice(i, 1);
        }
        continue;
      } else if (z.kind === 'click_task_telegraph') {
        // CLICK Ultimate: TASK MANAGER — 0.45s telegraph -> applies chosen task to up to 3 enemies in range!
        if (z.life <= dt * 1.1) {
          const taskOpt = z.taskOption ?? 'attack';
          const taskId = `task_${z.id}`;
          this.emit('slash', {
            x: z.x,
            z: z.z,
            angle: 0,
            radius: z.radius,
            arc: Math.PI * 2,
            color: 0x22d3ee,
            weaponId: 'mouse',
            isHeavy: true,
          });
          if (taskOpt === 'summon') {
            // SUMMON.exe: erase up to 2 normal enemy summons (NEVER Ult summons like Giant Luna or Ult Mirror Clones)
            let erased = 0;
            for (let si = this.summons.length - 1; si >= 0 && erased < 2; si--) {
              const s = this.summons[si];
              if (!s || s.ownerId === z.ownerId) continue;
              const sOwner = this.fighters.find((ft) => ft.id === s.ownerId);
              if (owner && sOwner && sOwner.team === owner.team) continue;
              if (s.kind === 'cattia_giant_cat' || s.isUltClone) continue;
              if (Math.hypot(s.x - z.x, s.z - z.z) <= z.radius + s.radius + 2.5) {
                this.emit('reflect', { x: s.x, z: s.z, color: 0x22d3ee });
                this.summons.splice(si, 1);
                erased++;
              }
            }
          } else {
            const targets: FighterState[] = [];
            for (const f of this.fighters) {
              if (!f.alive || f.id === z.ownerId || (owner && f.team === owner.team)) continue;
              if (Math.hypot(f.x - z.x, f.z - z.z) <= z.radius + f.radius) {
                targets.push(f);
              }
            }
            for (const target of targets.slice(0, 3)) {
              this.applyDamage(target, owner, 18, 0, 0, 0x22d3ee, true, {
                attackId: taskId,
                hitStopTier: 'ult',
                unparryable: true,
              });
              if (target.sealImmunityTimer <= 0) {
                if (taskOpt === 'attack') target.sealAttackTimer = Math.max(target.sealAttackTimer, 2.0);
                else if (taskOpt === 'skill') target.sealSkillTimer = Math.max(target.sealSkillTimer, 2.0);
                else if (taskOpt === 'dash') target.sealDashTimer = Math.max(target.sealDashTimer, 2.0);
                target.sealImmunityTimer = 6.0; // 2s seal + 4s immunity after
              }
            }
          }
          this.zones.splice(i, 1);
        }
        continue;
      }

      if (z.kind === 'rain_storm') {
        z.tickTimer -= dt;
        for (const f of this.fighters) {
          if (!f.alive || f.id === z.ownerId) continue;
          if (Math.hypot(f.x - z.x, f.z - z.z) <= z.radius) {
            f.slowTimer = Math.max(f.slowTimer, 0.4);
          }
        }
        if (z.tickTimer <= 0) {
          z.tickTimer = 0.55;
          const tickAtkId = `rain_${z.id}_${Math.floor(this.elapsed * 2)}`;
          for (const f of this.fighters) {
            if (!f.alive || f.id === z.ownerId) continue;
            if (Math.hypot(f.x - z.x, f.z - z.z) <= z.radius) {
              this.applyDamage(f, owner, 9, 0, 0, 0x60a5fa, false, {
                attackId: tickAtkId,
                hitStopTier: 'light',
                unparryable: true,
              });
            }
          }
          for (let si = this.summons.length - 1; si >= 0; si--) {
            const s = this.summons[si];
            if (!s || s.ownerId === z.ownerId || s.kind !== 'unknown_soul') continue;
            if (Math.hypot(s.x - z.x, s.z - z.z) <= z.radius + s.radius) {
              this.damageSummon(s, owner, 9, 0x60a5fa, false);
            }
          }
        }
      } else if (z.kind === 'stop_field') {
        for (const f of this.fighters) {
          if (!f.alive || f.id === z.ownerId) continue;
          if (Math.hypot(f.x - z.x, f.z - z.z) <= z.radius) {
            f.slowTimer = Math.max(f.slowTimer, 0.45);
            if (owner) this.triggerSignalPassive(owner);
          }
        }
      } else if (z.kind === 'paint_puddle' || z.kind === 'paint_world') {
        const isWorld = z.kind === 'paint_world';
        const isRel = Boolean(owner?.imaginationReleased);
        z.tickTimer -= dt;
        for (const f of this.fighters) {
          if (!f.alive || f.id === z.ownerId || (owner && f.team === owner.team)) continue;
          if (Math.hypot(f.x - z.x, f.z - z.z) <= z.radius) {
            f.slowTimer = Math.max(f.slowTimer, isWorld ? 0.55 : 0.45);
            if (isWorld) {
              f.paintMarkTimer = Math.max(f.paintMarkTimer, 1.5);
            }
          }
        }
        if (z.tickTimer <= 0) {
          z.tickTimer = 0.65;
          const dotDmg = isWorld ? (isRel ? 10 : 8) : 6;
          const tickAtkId = `paint_${z.id}_${Math.floor(this.elapsed * 2)}`;
          for (const f of this.fighters) {
            if (!f.alive || f.id === z.ownerId || (owner && f.team === owner.team)) continue;
            if (Math.hypot(f.x - z.x, f.z - z.z) <= z.radius) {
              this.applyDamage(f, owner, dotDmg, 0, 0, z.color, false, {
                attackId: tickAtkId,
                hitStopTier: 'light',
                unparryable: true,
                noUltCharge: isWorld,
              });
            }
          }
          for (let si = this.summons.length - 1; si >= 0; si--) {
            const s = this.summons[si];
            if (!s || s.ownerId === z.ownerId || s.kind !== 'unknown_soul') continue;
            if (Math.hypot(s.x - z.x, s.z - z.z) <= z.radius + s.radius) {
              this.damageSummon(s, owner, dotDmg, z.color, false);
            }
          }
        }
      } else if (z.kind === 'intersection') {
        z.tickTimer -= dt;
        if (z.tickTimer <= 0 && z.phase < 2 && owner) {
          z.phase++;
          z.tickTimer = 1.4;
          const waveAtkId = `inter_${z.id}_${z.phase}`;
          const dirs = [
            { x: 1, z: 0 },
            { x: -1, z: 0 },
            { x: 0, z: 1 },
            { x: 0, z: -1 },
          ];
          for (const d of dirs) {
            this.projectiles.push({
              id: `proj_${this.nextEntityId++}`,
              attackId: waveAtkId,
              ownerId: owner.id,
              weaponId: 'stopsign',
              kind: 'car',
              x: z.x - d.x * 13,
              y: 0.9,
              z: z.z - d.z * 13,
              vx: d.x * 28,
              vz: d.z * 28,
              radius: 1.25,
              damage: 26,
              knockback: 16,
              life: 1.15,
              maxLife: 1.15,
              pierce: true,
              reflectable: false,
              unparryable: true,
              color: 0xf43f5e,
              hitIds: new Set(),
            });
          }
        }
      } else if (z.kind === 'bug_space') {
        // NORMAL PROGRAMMER Skill 1: 4m abnormal game space (drifts toward nearest enemy during VERSION UPDATE)
        if (owner && owner.alive && owner.imaginationReleased) {
          let nearest: FighterState | null = null;
          let bestD = 18.0;
          for (const f of this.fighters) {
            if (!f.alive || f.id === z.ownerId || f.team === owner.team) continue;
            const d = Math.hypot(f.x - z.x, f.z - z.z);
            if (d < bestD) {
              bestD = d;
              nearest = f;
            }
          }
          if (nearest && bestD > 0.6) {
            const dx = (nearest.x - z.x) / bestD;
            const dz = (nearest.z - z.z) / bestD;
            z.x = this.clampArena(z.x + dx * 2.6 * dt);
            z.z = this.clampArena(z.z + dz * 2.6 * dt);
          }
        }
        z.tickTimer -= dt;
        if (z.tickTimer <= 0) {
          z.tickTimer = 1.5;
          const bugType = z.phase % 5;
          z.phase = (z.phase + 1) % 5;
          const isChaos = z.chaosMode === 'CHAOS';
          const isQuality = z.chaosMode === 'QUALITY';
          const hitboxMult = isChaos ? 1.22 : isQuality ? 1.1 : 1.15;
          const slowFac = isChaos ? 0.6 : isQuality ? 0.8 : 0.7;
          const tickDmg = isChaos ? 8 : isQuality ? 4 : 6;
          const bugAtkId = `bug_${z.id}_${Math.floor(this.elapsed * 2)}`;

          for (const f of this.fighters) {
            if (!f.alive || f.id === z.ownerId || (owner && f.team === owner.team)) continue;
            if (Math.hypot(f.x - z.x, f.z - z.z) <= z.radius + f.radius * 0.5) {
              if (bugType === 0) {
                // 1. 当たり判定バグ (Hitbox Bug): +15% dmg taken (non-stacking)
                f.bugHitboxTimer = Math.max(f.bugHitboxTimer, 2.5);
                f.bugHitboxMult = Math.max(f.bugHitboxMult, hitboxMult);
              } else if (bugType === 1) {
                // 2. 移動バグ (Movement Bug): -30% move speed (non-stacking)
                f.slowTimer = Math.max(f.slowTimer, 2.0);
                f.slowFactor = Math.min(f.slowFactor, slowFac);
              } else if (bugType === 2) {
                // 3. 座標バグ (Coordinate Bug): safe short-distance shift (never inside walls or out of bounds)
                const ang = Math.random() * Math.PI * 2;
                const shiftDist = isChaos ? 2.2 : isQuality ? 1.3 : 1.8;
                const safe = this.findSafePoint(f.x + Math.cos(ang) * shiftDist, f.z + Math.sin(ang) * shiftDist, f.radius);
                f.x = safe.x;
                f.z = safe.z;
              } else if (bugType === 3) {
                // 4. 描画バグ (Render Bug): fake visual afterimages without altering hitbox
                f.bugGhostTimer = Math.max(f.bugGhostTimer, 2.2);
              } else {
                // 5. 重力バグ (Gravity Bug): brief upward lift disrupting movement until landing
                if (f.y <= 0.1) {
                  f.vy = isChaos ? 9.6 : isQuality ? 7.2 : 8.5;
                }
              }
              this.applyDamage(f, owner, tickDmg, 0, 0, z.color, false, {
                attackId: bugAtkId,
                hitStopTier: 'light',
                unparryable: true,
              });
            }
          }
        }
      } else if (z.kind === 'rei_rpg_heal') {
        // RPG WORLD heal point: heals self and allies up to 25 HP total per fighter
        z.tickTimer -= dt;
        if (z.tickTimer <= 0) {
          z.tickTimer = 0.5;
          if (!z.reiHealGiven) z.reiHealGiven = {};
          for (const ally of this.fighters) {
            if (!ally.alive || (owner && ally.team !== owner.team)) continue;
            if (Math.hypot(ally.x - z.x, ally.z - z.z) <= z.radius + ally.radius) {
              const given = z.reiHealGiven[ally.id] ?? 0;
              if (given < 25 && ally.hp < ally.maxHp) {
                const amt = Math.min(5, 25 - given, ally.maxHp - ally.hp);
                if (amt > 0) {
                  ally.hp += amt;
                  z.reiHealGiven[ally.id] = given + amt;
                  this.emit('pickup', { x: ally.x, z: ally.z, effect: 'heal' });
                }
              }
            }
          }
        }
      } else if (z.kind === 'game_world' && z.reiApp) {
        // REI GAME WORLD 2.0 per-app periodic effects (locked to z.reiApp)
        z.tickTimer -= dt;
        if (z.reiApp === 'puzzle' && z.tickTimer <= 0 && owner && owner.alive) {
          z.tickTimer = 1.25;
          const curBlocks = this.zones.filter((bz) => bz.ownerId === owner.id && bz.kind === 'rei_puzzle_block').length;
          if (curBlocks < 20) {
            const ang = Math.random() * Math.PI * 2;
            const dist = 2.0 + Math.random() * (z.radius - 2.5);
            const pt = this.findSafePoint(z.x + Math.cos(ang) * dist, z.z + Math.sin(ang) * dist, 0.8);
            const col = REI_PUZZLE_COLORS[z.phase % 4];
            z.phase++;
            this.zones.push({
              id: `zone_${this.nextEntityId++}`,
              ownerId: owner.id,
              kind: 'rei_block_drop',
              x: pt.x,
              z: pt.z,
              dirX: 0,
              dirZ: 1,
              radius: 2.2,
              life: 0.6,
              maxLife: 0.6,
              tickTimer: 0,
              phase: 0,
              color: REI_PUZZLE_COLOR_HEX[col],
              reiPuzzleColor: col,
              reiBurstDamage: 16,
              reiSubProc: true,
            });
          }
        } else if (z.reiApp === 'rhythm' && z.tickTimer <= 0 && owner && owner.alive) {
          z.tickTimer = REI_RHYTHM_BEAT_PERIOD * 2; // telegraphed beat shockwave every 1.2s
          this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: owner.id,
            kind: 'rei_rhythm_wave',
            x: z.x,
            z: z.z,
            dirX: 0,
            dirZ: 1,
            radius: Math.min(z.radius, 8.5),
            life: 0.35,
            maxLife: 0.35,
            tickTimer: 0,
            phase: 0,
            color: 0xf472b6,
            reiBurstDamage: 8,
            reiSubProc: true,
          });
        }
      } else if (z.kind === 'prog_game_world') {
        // NORMAL PROGRAMMER Ult: 20s handmade chaotic game world with sequential capped gimmicks
        if (z.life <= dt * 1.1) {
          this.cleanupProgGameWorld(z.id, owner, true);
          this.zones.splice(i, 1);
          continue;
        }

        // Special Resonance 「ゲーム実況 — LET'S PLAY」 trigger & live gimmick speed editing
        if (owner && owner.alive) {
          if (!z.resonanceActive) {
            const allyEditor = this.fighters.find(
              (ed) =>
                ed.alive &&
                ed.id !== owner.id &&
                ed.team === owner.team &&
                ed.characterId === 'editor' &&
                Math.hypot(ed.x - z.x, ed.z - z.z) <= z.radius
            );
            if (allyEditor && (this.sandboxInfinite || (owner.resonanceGauge >= 60 && allyEditor.resonanceGauge >= 60))) {
              if (!this.sandboxInfinite) {
                owner.resonanceGauge = Math.max(0, owner.resonanceGauge - 60);
                allyEditor.resonanceGauge = Math.max(0, allyEditor.resonanceGauge - 60);
              }
              z.resonanceActive = true;
              z.resonanceEditorId = allyEditor.id;
              z.resLikes = 0;
              z.resComments = 0;
              z.resGimmickSpeedMult = 1.75;
              z.resEditTimer = 3.2;
              z.color = 0xc084fc;
              const involved = owner.isPlayer || allyEditor.isPlayer;
              this.emit('lets_play_resonance', {
                phase: 'start',
                progName: owner.name,
                editorName: allyEditor.name,
                speedMult: 1.75,
                isPlayerInvolved: involved,
              });
              if (involved) {
                this.emitCustomBanter(
                  owner,
                  '「新作ゲーム実況してくれ！」 ／ EDITOR「了解！ バグ集で投稿するね！」',
                  '「普通に実況してくれ！！」',
                  '#c084fc',
                  true
                );
              }
            }
          } else {
            z.resEditTimer = (z.resEditTimer ?? 3.2) - dt;
            if (z.resEditTimer <= 0) {
              z.resEditTimer = 3.2;
              const nextSpd = (z.resGimmickSpeedMult ?? 1.75) > 1.0 ? 0.55 : 1.75;
              z.resGimmickSpeedMult = nextSpd;
              const ed = this.fighters.find((ft) => ft.id === z.resonanceEditorId);
              this.emit('lets_play_resonance', {
                phase: 'edit',
                progName: owner.name,
                editorName: ed?.name ?? 'EDITOR',
                speedMult: nextSpd,
                isPlayerInvolved: Boolean(owner.isPlayer || ed?.isPlayer),
              });
            }
          }
        }

        z.tickTimer -= dt;
        if (z.tickTimer <= 0 && owner && owner.alive) {
          z.tickTimer = 2.2;
          const step = z.phase % 6;
          z.phase++;
          const ang = Math.random() * Math.PI * 2;
          const dist = 2.5 + Math.random() * (z.radius - 4.0);
          const pt = this.findSafePoint(z.x + Math.cos(ang) * dist, z.z + Math.sin(ang) * dist, 1.0);
          const remLife = Math.max(1.0, z.life);

          if (step === 0) {
            // Item Box (usable by enemies too, cap 3 per domain)
            const boxes = this.itemBoxes.filter((b) => b.sourceZoneId === z.id);
            if (boxes.length < 3) {
              const roll = Math.random();
              this.itemBoxes.push({
                id: `box_${this.nextEntityId++}`,
                ownerId: owner.id,
                x: pt.x,
                z: pt.z,
                radius: 1.0,
                effect: roll < 0.4 ? 'heal' : roll < 0.75 ? 'speed' : 'bomb',
                life: remLife,
                maxLife: remLife,
                sourceZoneId: z.id,
              });
            }
          } else if (step === 1) {
            // Jump Pad (usable by enemies too, cap 2 per domain)
            const pads = this.jumpPads.filter((p) => p.sourceZoneId === z.id);
            if (pads.length < 2) {
              this.jumpPads.push({
                id: `pad_${this.nextEntityId++}`,
                ownerId: owner.id,
                x: pt.x,
                z: pt.z,
                radius: 1.45,
                life: remLife,
                maxLife: remLife,
                sourceZoneId: z.id,
              });
            }
          } else if (step === 2) {
            // Mini Ally CPU (cap 2 per domain; Golden Super CPU if VERSION UPDATE active!)
            const cpus = this.summons.filter((s) => s.sourceZoneId === z.id && s.kind === 'prog_cpu');
            if (cpus.length < 2) {
              const golden = Boolean(z.enhancedV2 || owner.imaginationReleased);
              this.summons.push({
                id: `sum_${this.nextEntityId++}`,
                ownerId: owner.id,
                kind: 'prog_cpu',
                x: pt.x,
                z: pt.z,
                vx: 0,
                vz: 0,
                facingX: 0,
                facingZ: 1,
                radius: 0.65,
                hp: golden ? 65 : 42,
                maxHp: golden ? 65 : 42,
                life: remLife,
                maxLife: remLife,
                color: golden ? 0xfbbf24 : 0xa3e635,
                attackCooldown: 0.5,
                telegraphTimer: 0,
                sourceZoneId: z.id,
                isGoldenCpu: golden,
              });
            }
          } else if (step === 3) {
            // Moving Platform / Game Obstacle (cap 2 per domain)
            const plats = this.walls.filter((w) => w.sourceZoneId === z.id && w.isMovingPlatform);
            if (plats.length < 2) {
              const axisAng = Math.random() * Math.PI;
              this.walls.push({
                id: `wall_${this.nextEntityId++}`,
                ownerId: owner.id,
                x: pt.x,
                z: pt.z,
                angle: axisAng,
                width: 3.4,
                depth: 0.9,
                hp: 80,
                maxHp: 80,
                life: remLife,
                maxLife: remLife,
                color: 0x38bdf8,
                isMovingPlatform: true,
                moveBaseX: pt.x,
                moveBaseZ: pt.z,
                moveAxisX: Math.cos(axisAng),
                moveAxisZ: Math.sin(axisAng),
                moveRange: 3.2,
                movePhase: Math.random() * Math.PI * 2,
                sourceZoneId: z.id,
              });
            }
          } else if (step === 4) {
            // Giant Falling Object with clear 1.1s telegraph (cap 2)
            const falls = this.zones.filter((fz) => fz.sourceZoneId === z.id && fz.kind === 'prog_fall_telegraph');
            if (falls.length < 2) {
              this.zones.push({
                id: `zone_${this.nextEntityId++}`,
                ownerId: owner.id,
                kind: 'prog_fall_telegraph',
                x: pt.x,
                z: pt.z,
                dirX: 0,
                dirZ: 1,
                radius: 2.8,
                life: 1.1,
                maxLife: 1.1,
                tickTimer: 0,
                phase: 0,
                color: 0xf97316,
                sourceZoneId: z.id,
              });
            }
          } else {
            // Mini-Game AoE Attack with clear 0.9s telegraph (cap 2; bonus extra burst in v2.0!)
            const aoes = this.zones.filter((az) => az.sourceZoneId === z.id && az.kind === 'prog_minigame_aoe');
            if (aoes.length < 2) {
              this.zones.push({
                id: `zone_${this.nextEntityId++}`,
                ownerId: owner.id,
                kind: 'prog_minigame_aoe',
                x: pt.x,
                z: pt.z,
                dirX: 0,
                dirZ: 1,
                radius: z.enhancedV2 || owner.imaginationReleased ? 3.8 : 3.2,
                life: 0.9,
                maxLife: 0.9,
                tickTimer: 0,
                phase: 0,
                color: 0xa3e635,
                sourceZoneId: z.id,
              });
            }
          }
        }
      } else if (z.kind === 'prog_fall_telegraph' || z.kind === 'prog_minigame_aoe') {
        if (z.life <= dt * 1.1) {
          const isFall = z.kind === 'prog_fall_telegraph';
          const dmg = isFall ? 22 : 16;
          const kb = isFall ? 14 : 9;
          const atkId = `pgim_${z.id}`;
          this.emit('slash', {
            x: z.x,
            z: z.z,
            angle: 0,
            radius: z.radius,
            arc: Math.PI * 2,
            color: z.color,
            weaponId: 'laptop',
            isHeavy: isFall,
          });
          for (const f of this.fighters) {
            if (!f.alive || f.id === z.ownerId || (owner && f.team === owner.team)) continue;
            const dx = f.x - z.x;
            const dz = f.z - z.z;
            const dist = Math.hypot(dx, dz);
            if (dist <= z.radius + f.radius) {
              const len = dist || 1;
              this.applyDamage(f, owner, dmg, (dx / len) * kb, (dz / len) * kb, z.color, isFall, {
                attackId: atkId,
                hitStopTier: isFall ? 'heavy' : 'normal',
                noUltCharge: true,
              });
            }
          }
          this.zones.splice(i, 1);
        }
      } else if (z.kind === 'cattia_purr_zone') {
        if (!owner || !owner.alive) {
          this.zones.splice(i, 1);
          continue;
        }
        // Comfort zone follows CATTIA gently (move & normal attack allowed!)
        z.x = owner.x;
        z.z = owner.z;
        for (const f of this.fighters) {
          if (!f.alive) continue;
          const isSelf = f.id === owner.id;
          const isAlly = !isSelf && f.team === owner.team;
          if (!isSelf && !isAlly) continue;
          if (Math.hypot(f.x - z.x, f.z - z.z) <= z.radius) {
            const healRate = isSelf ? 0.03 : 0.015;
            f.hp = Math.min(f.maxHp, f.hp + f.maxHp * healRate * dt);
            const dr = isSelf ? 0.85 : 0.925;
            // Non-stacking: keep strongest DR without multiplying
            f.cattiaPurrBuffTimer = Math.max(f.cattiaPurrBuffTimer, 0.25);
            f.cattiaPurrDrMult = Math.min(f.cattiaPurrDrMult, dr);
          }
        }
      } else if (z.kind === 'anim_world') {
        if (!owner || !owner.alive || !owner.imaginationReleased) {
          this.zones.splice(i, 1);
          continue;
        }
        z.x = owner.x;
        z.z = owner.z;
      } else if (z.kind === 'anim_sfx_word') {
        // Materialized comic sound-effect attack (「ドン！」「バキッ！」) triggers once after 0.12s
        if (z.phase === 0 && z.tickTimer <= 0) {
          z.phase = 1;
          const atkId = `animword_${z.id}`;
          for (const f of this.fighters) {
            if (!f.alive || f.id === z.ownerId || (owner && f.team === owner.team)) continue;
            const dx = f.x - z.x;
            const dz = f.z - z.z;
            const d = Math.hypot(dx, dz);
            if (d <= z.radius + f.radius) {
              const len = d || 1;
              this.applyDamage(f, owner, 10, (dx / len) * 6.5, (dz / len) * 6.5, 0xfacc15, false, {
                attackId: atkId,
                hitStopTier: 'light',
                noUltCharge: true,
              });
            }
          }
        }
      } else if (z.kind === 'music_stage') {
        if (!owner || !owner.alive || !owner.imaginationReleased) {
          this.zones.splice(i, 1);
          continue;
        }
        // Periodic music shockwave every 2.5s inside LIVE STAGE
        if (z.tickTimer <= 0) {
          z.tickTimer = 2.5;
          const atkId = `stage_${z.id}_${Math.floor(this.elapsed * 10)}`;
          this.emit('slash', {
            x: z.x,
            z: z.z,
            angle: 0,
            radius: z.radius * 0.92,
            arc: Math.PI * 2,
            color: 0x22d3ee,
            weaponId: 'headphones',
            isHeavy: false,
          });
          for (const f of this.fighters) {
            if (!f.alive || f.id === z.ownerId || (owner && f.team === owner.team)) continue;
            const dx = f.x - z.x;
            const dz = f.z - z.z;
            const d = Math.hypot(dx, dz);
            if (d <= z.radius + f.radius) {
              const len = d || 1;
              this.applyDamage(f, owner, 11, (dx / len) * 6.0, (dz / len) * 6.0, 0xa855f7, false, {
                attackId: atkId,
                hitStopTier: 'light',
                noUltCharge: true,
              });
            }
          }
        }
      } else if (z.kind === 'chalk_blackboard_world' || z.kind === 'ren_connected_world') {
        if (!owner || !owner.alive || !owner.imaginationReleased) {
          this.zones.splice(i, 1);
          continue;
        }
        z.x = owner.x;
        z.z = owner.z;
      } else if (z.kind === 'chalk_line') {
        // CHALK Skill 1: 「ここから先は通行禁止」 — enemies crossing take 18 DMG and are smoothly pushed back; allies/self pass freely
        if ((z.chalkHp ?? 45) <= 0) {
          this.zones.splice(i, 1);
          continue;
        }
        const pts = z.chalkPoints;
        if (!pts || pts.length < 2) {
          this.zones.splice(i, 1);
          continue;
        }
        if (!z.chalkHitCooldowns) z.chalkHitCooldowns = {};
        for (const k of Object.keys(z.chalkHitCooldowns)) {
          z.chalkHitCooldowns[k] -= dt;
          if (z.chalkHitCooldowns[k] <= 0) delete z.chalkHitCooldowns[k];
        }
        const dmgScale = z.chalkDamageScale ?? 1.0;
        for (const f of this.fighters) {
          if (!f.alive || f.id === z.ownerId || (owner && f.team === owner.team)) continue;
          if ((z.chalkHitCooldowns[f.id] ?? 0) > 0) continue;
          // Find closest point on polyline segments
          let minD = Infinity;
          let closestX = f.x;
          let closestZ = f.z;
          for (let si = 0; si < pts.length - 1; si++) {
            const a = pts[si];
            const b = pts[si + 1];
            const abx = b.x - a.x;
            const abz = b.z - a.z;
            const abLen2 = abx * abx + abz * abz;
            const t = abLen2 > 1e-5 ? Math.max(0, Math.min(1, ((f.x - a.x) * abx + (f.z - a.z) * abz) / abLen2)) : 0;
            const px = a.x + abx * t;
            const pz = a.z + abz * t;
            const d = Math.hypot(f.x - px, f.z - pz);
            if (d < minD) {
              minD = d;
              closestX = px;
              closestZ = pz;
            }
          }
          if (minD <= f.radius + 0.45) {
            z.chalkHitCooldowns[f.id] = 0.7;
            // Push back smoothly in the direction away from the line (opposite entry direction, no teleport!)
            let pushX = f.x - closestX;
            let pushZ = f.z - closestZ;
            const pLen = Math.hypot(pushX, pushZ);
            if (pLen > 0.05) {
              pushX /= pLen;
              pushZ /= pLen;
            } else if (Math.hypot(f.vx, f.vz) > 0.2) {
              const vl = Math.hypot(f.vx, f.vz);
              pushX = -f.vx / vl;
              pushZ = -f.vz / vl;
            } else {
              pushX = -f.facingX;
              pushZ = -f.facingZ;
            }
            this.applyDamage(f, owner, Math.round(18 * dmgScale), pushX * 13.5, pushZ * 13.5, 0xf8fafc, false, {
              attackId: `chalk_line_${z.id}_${Math.floor(this.elapsed * 10)}`,
              hitStopTier: 'light',
              isChalkShape: true,
            });
          }
        }
      } else if (z.kind === 'chalk_dust_cloud') {
        // CHALK Charge Attack 「黒板消し」 lingering chalk dust cloud: partially conceals CHALK inside!
        if (owner && owner.alive && Math.hypot(owner.x - z.x, owner.z - z.z) <= z.radius + 0.6) {
          owner.chalkStealthTimer = Math.max(owner.chalkStealthTimer, 0.65);
        }
      } else if (z.kind === 'chalk_spike_prison') {
        // Composite Shape 「トゲの牢獄」 (Circle + Triangle): traps enemies inside + erupts internal spikes twice!
        if ((z.chalkHp ?? 55) <= 0) {
          for (const f of this.fighters) {
            if (f.chalkCircleRootId === z.id) {
              f.chalkCircleRootId = null;
              f.chalkCircleRootTimer = 0;
              f.chalkCircleImmunityTimer = Math.max(f.chalkCircleImmunityTimer, 2.5);
            }
          }
          this.zones.splice(i, 1);
          continue;
        }
        for (const f of this.fighters) {
          if (!f.alive || f.id === z.ownerId || (owner && f.team === owner.team)) continue;
          const dx = f.x - z.x;
          const dz = f.z - z.z;
          const d = Math.hypot(dx, dz);
          if (f.chalkCircleRootId === z.id) {
            const maxR = Math.max(0.4, z.radius - f.radius * 0.6);
            if (d > maxR) {
              const nx = dx / (d || 1);
              const nz = dz / (d || 1);
              f.x = this.clampArena(z.x + nx * maxR);
              f.z = this.clampArena(z.z + nz * maxR);
              f.vx *= 0.25;
              f.vz *= 0.25;
            }
          } else if (d <= z.radius && f.chalkCircleImmunityTimer <= 0 && f.chalkCircleRootTimer <= 0) {
            f.chalkCircleRootId = z.id;
            f.chalkCircleRootTimer = Math.min(2.2, z.life);
          }
        }
        // Erupt spikes twice inside the circle (at 0.45s and 1.25s)
        const elapsedLife = z.maxLife - z.life;
        const pulsesDone = z.chalkPulseCount ?? 0;
        const nextPulseAt = pulsesDone === 0 ? 0.45 : pulsesDone === 1 ? 1.25 : 99;
        if (elapsedLife >= nextPulseAt) {
          z.chalkPulseCount = pulsesDone + 1;
          const dmg = Math.round(26 * (z.chalkDamageScale ?? 1.25));
          const atkId = `chalk_sp_${z.id}_${pulsesDone}`;
          this.emit('slash', {
            x: z.x,
            z: z.z,
            angle: 0,
            radius: z.radius,
            arc: Math.PI * 2,
            color: 0xfde047,
            weaponId: 'chalk',
            isHeavy: true,
          });
          for (const f of this.fighters) {
            if (!f.alive || f.id === z.ownerId || (owner && f.team === owner.team)) continue;
            const dx = f.x - z.x;
            const dz = f.z - z.z;
            const d = Math.hypot(dx, dz);
            if (d <= z.radius + f.radius * 0.6) {
              const len = d || 1;
              this.applyDamage(f, owner, dmg, (dx / len) * 6.0, (dz / len) * 6.0, 0xfde047, true, {
                attackId: atkId,
                hitStopTier: 'normal',
                isChalkShape: true,
              });
            }
          }
        }
      } else if (z.kind === 'chalk_blast_guide') {
        // Composite Shape 「爆発誘導」 (Arrow + Star): launches enemies along arrow into the linked star explosion point!
        const tx = z.chalkTargetX ?? this.clampArena(z.x + z.dirX * 5.5);
        const tz = z.chalkTargetZ ?? this.clampArena(z.z + z.dirZ * 5.5);
        if (!z.chalkTriggered) {
          for (const f of this.fighters) {
            if (!f.alive || f.id === z.ownerId || (owner && f.team === owner.team)) continue;
            if (f.chalkArrowImmunityTimer > 0) continue;
            const d = Math.hypot(f.x - z.x, f.z - z.z);
            if (d <= z.radius + f.radius * 0.5) {
              f.chalkArrowImmunityTimer = 1.6;
              this.startSmoothPull(f, tx, tz, { duration: 0.30 });
              this.emit('dash', { fighterId: f.id, x: f.x, z: f.z, dirX: z.dirX, dirZ: z.dirZ, color: 0x38bdf8 });
              z.telegraphTimer = Math.min(z.telegraphTimer ?? 1.8, 0.34);
            }
          }
          if ((z.telegraphTimer ?? 0) > 0) {
            z.telegraphTimer = Math.max(0, (z.telegraphTimer ?? 0) - dt);
          }
          if ((z.telegraphTimer ?? 0) <= 0) {
            z.chalkTriggered = true;
            const blastRad = z.chalkEnhanced ? 4.1 : 3.6;
            const dmg = Math.round(42 * (z.chalkDamageScale ?? 1.25));
            const atkId = `chalk_bg_${z.id}`;
            this.emit('slash', {
              x: tx,
              z: tz,
              angle: 0,
              radius: blastRad,
              arc: Math.PI * 2,
              color: 0x38bdf8,
              weaponId: 'chalk',
              isHeavy: true,
            });
            this.cameraShake = Math.max(this.cameraShake, 0.38);
            for (const f of this.fighters) {
              if (!f.alive || f.id === z.ownerId || (owner && f.team === owner.team)) continue;
              const dx = f.x - tx;
              const dz = f.z - tz;
              const d = Math.hypot(dx, dz);
              if (d <= blastRad + f.radius) {
                const len = d || 1;
                this.applyDamage(f, owner, dmg, (dx / len) * 14.0, (dz / len) * 14.0, 0xfde047, true, {
                  attackId: atkId,
                  hitStopTier: 'heavy',
                  isChalkShape: true,
                });
              }
            }
            z.life = Math.min(z.life, 0.35);
          }
        }
      } else if (z.kind === 'chalk_siege_blast') {
        // Composite Shape 「包囲爆発」 (Circle + Star): traps inside + 3 staggered time-delay explosions!
        if ((z.chalkHp ?? 50) <= 0) {
          for (const f of this.fighters) {
            if (f.chalkCircleRootId === z.id) {
              f.chalkCircleRootId = null;
              f.chalkCircleRootTimer = 0;
              f.chalkCircleImmunityTimer = Math.max(f.chalkCircleImmunityTimer, 2.5);
            }
          }
          this.zones.splice(i, 1);
          continue;
        }
        for (const f of this.fighters) {
          if (!f.alive || f.id === z.ownerId || (owner && f.team === owner.team)) continue;
          const dx = f.x - z.x;
          const dz = f.z - z.z;
          const d = Math.hypot(dx, dz);
          if (f.chalkCircleRootId === z.id) {
            const maxR = Math.max(0.4, z.radius - f.radius * 0.6);
            if (d > maxR) {
              const nx = dx / (d || 1);
              const nz = dz / (d || 1);
              f.x = this.clampArena(z.x + nx * maxR);
              f.z = this.clampArena(z.z + nz * maxR);
              f.vx *= 0.25;
              f.vz *= 0.25;
            }
          } else if (d <= z.radius && f.chalkCircleImmunityTimer <= 0 && f.chalkCircleRootTimer <= 0) {
            f.chalkCircleRootId = z.id;
            f.chalkCircleRootTimer = Math.min(2.2, z.life);
          }
        }
        const elapsedLife = z.maxLife - z.life;
        const pulsesDone = z.chalkPulseCount ?? 0;
        const schedule = [0.55, 1.10, 1.65];
        if (pulsesDone < schedule.length && elapsedLife >= schedule[pulsesDone]) {
          z.chalkPulseCount = pulsesDone + 1;
          const dmg = Math.round(20 * (z.chalkDamageScale ?? 1.25));
          const atkId = `chalk_sb_${z.id}_${pulsesDone}`;
          this.emit('slash', {
            x: z.x,
            z: z.z,
            angle: 0,
            radius: z.radius,
            arc: Math.PI * 2,
            color: 0xfb923c,
            weaponId: 'chalk',
            isHeavy: pulsesDone === 2,
          });
          if (pulsesDone === 2) this.cameraShake = Math.max(this.cameraShake, 0.30);
          for (const f of this.fighters) {
            if (!f.alive || f.id === z.ownerId || (owner && f.team === owner.team)) continue;
            const dx = f.x - z.x;
            const dz = f.z - z.z;
            const d = Math.hypot(dx, dz);
            if (d <= z.radius + f.radius * 0.6) {
              const len = d || 1;
              const kb = pulsesDone === 2 ? 11.0 : 4.5;
              this.applyDamage(f, owner, dmg, (dx / len) * kb, (dz / len) * kb, 0xfb923c, pulsesDone === 2, {
                attackId: atkId,
                hitStopTier: pulsesDone === 2 ? 'heavy' : 'light',
                isChalkShape: true,
              });
            }
          }
        }
      } else if (z.kind === 'chalk_destroy_wall_aura') {
        // Composite Shape 「破壊防壁」 (Square + Cross): periodically pulses anti-deployable shockwaves!
        z.tickTimer += dt;
        if (z.tickTimer >= 2.0) {
          z.tickTimer = 0;
          if (owner && owner.alive) {
            const pulseDmg = Math.round(30 * (z.chalkDamageScale ?? 1.25));
            this.damageEnemyDeployablesInRadius(owner, z.x, z.z, z.radius, pulseDmg);
            this.emit('slash', {
              x: z.x,
              z: z.z,
              angle: 0,
              radius: z.radius,
              arc: Math.PI * 2,
              color: 0xf87171,
              weaponId: 'chalk',
              isHeavy: false,
            });
          }
        }
      } else if (z.kind === 'chalk_circle') {
        // CHALK Shape CIRCLE: traps enemies inside for 2s (can still attack/parry/destroy boundary; respects immunity!)
        if ((z.chalkHp ?? 40) <= 0) {
          for (const f of this.fighters) {
            if (f.chalkCircleRootId === z.id) {
              f.chalkCircleRootId = null;
              f.chalkCircleRootTimer = 0;
              f.chalkCircleImmunityTimer = Math.max(f.chalkCircleImmunityTimer, 2.5);
            }
          }
          this.zones.splice(i, 1);
          continue;
        }
        for (const f of this.fighters) {
          if (!f.alive || f.id === z.ownerId || (owner && f.team === owner.team)) continue;
          const dx = f.x - z.x;
          const dz = f.z - z.z;
          const d = Math.hypot(dx, dz);
          if (f.chalkCircleRootId === z.id) {
            // Keep enemy smoothly inside the circle boundary (never teleports outside walls)
            const maxR = Math.max(0.4, z.radius - f.radius * 0.6);
            if (d > maxR) {
              const nx = dx / (d || 1);
              const nz = dz / (d || 1);
              f.x = this.clampArena(z.x + nx * maxR);
              f.z = this.clampArena(z.z + nz * maxR);
              f.vx *= 0.25;
              f.vz *= 0.25;
            }
          } else if (d <= z.radius && f.chalkCircleImmunityTimer <= 0 && f.chalkCircleRootTimer <= 0) {
            f.chalkCircleRootId = z.id;
            f.chalkCircleRootTimer = Math.min(2.0, z.life);
          }
        }
      } else if (z.kind === 'chalk_triangle') {
        // CHALK Shape TRIANGLE: chalk spikes erupt after 0.5s telegraph (28 DMG * scale)
        if (!z.chalkTriggered && (z.telegraphTimer ?? 0) > 0) {
          z.telegraphTimer = Math.max(0, (z.telegraphTimer ?? 0) - dt);
        }
        if (!z.chalkTriggered && (z.telegraphTimer ?? 0) <= 0) {
          z.chalkTriggered = true;
          const dmg = Math.round(28 * (z.chalkDamageScale ?? 1.0));
          const atkId = `chalk_tri_${z.id}`;
          this.emit('slash', {
            x: z.x,
            z: z.z,
            angle: 0,
            radius: z.radius,
            arc: Math.PI * 2,
            color: 0xfef08a,
            weaponId: 'chalk',
            isHeavy: true,
          });
          for (const f of this.fighters) {
            if (!f.alive || f.id === z.ownerId || (owner && f.team === owner.team)) continue;
            const dx = f.x - z.x;
            const dz = f.z - z.z;
            const d = Math.hypot(dx, dz);
            if (d <= z.radius + f.radius) {
              const len = d || 1;
              const ult=owner?.chalkUltZoneIds.includes(z.id);const amount=ult?Math.min(dmg,75-(owner!.chalkUltHits[f.id]||0)):dmg;
              if(amount>0&&this.applyDamage(f, owner, amount, (dx / len) * 10.5, (dz / len) * 10.5, 0xfef08a, true, {
                attackId: atkId,
                hitStopTier: 'normal',
                isChalkShape: true,
              })&&ult)owner!.chalkUltHits[f.id]=(owner!.chalkUltHits[f.id]||0)+amount;
            }
          }
        }
      } else if (z.kind === 'chalk_arrow') {
        // CHALK Shape ARROW: smoothly launches touching characters ~5m in arrow direction (allies/self/enemies; immunity prevents infinite loops!)
        for (const f of this.fighters) {
          if (!f.alive || f.chalkArrowImmunityTimer > 0) continue;
          const d = Math.hypot(f.x - z.x, f.z - z.z);
          if (d <= z.radius + f.radius * 0.4) {
            f.chalkArrowImmunityTimer = 1.25;
            if(owner&&owner.team!==f.team){z.chalkHitCooldowns??={};if(!z.chalkHitCooldowns[f.id]){z.chalkHitCooldowns[f.id]=1;const ult=owner.chalkUltZoneIds.includes(z.id),dmg=ult?Math.min(10,75-(owner.chalkUltHits[f.id]||0)):10;if(dmg>0&&this.applyDamage(f,owner,dmg,0,0,0x7dd3fc,false,{attackId:`chalk_arrow_${z.id}_${f.id}`,isChalkShape:true})&&ult)owner.chalkUltHits[f.id]=(owner.chalkUltHits[f.id]||0)+dmg;}}
            const goalX = this.clampArena(f.x + z.dirX * 5.0);
            const goalZ = this.clampArena(f.z + z.dirZ * 5.0);
            this.startSmoothPull(f, goalX, goalZ, { duration: 0.28 });
            this.emit('dash', { fighterId: f.id, x: f.x, z: f.z, dirX: z.dirX, dirZ: z.dirZ, color: 0x7dd3fc });
          }
        }
      } else if (z.kind === 'chalk_star') {
        // CHALK Shape STAR: explodes after 0.8s telegraph (34 DMG * scale, radius 3.5m)
        if (!z.chalkTriggered && (z.telegraphTimer ?? 0) > 0) {
          z.telegraphTimer = Math.max(0, (z.telegraphTimer ?? 0) - dt);
        }
        if (!z.chalkTriggered && (z.telegraphTimer ?? 0) <= 0) {
          z.chalkTriggered = true;
          const dmg = Math.round(34 * (z.chalkDamageScale ?? 1.0));
          const atkId = `chalk_star_${z.id}`;
          this.emit('slash', {
            x: z.x,
            z: z.z,
            angle: 0,
            radius: z.radius,
            arc: Math.PI * 2,
            color: 0xfde047,
            weaponId: 'chalk',
            isHeavy: true,
          });
          this.cameraShake = Math.max(this.cameraShake, 0.35);
          for (const f of this.fighters) {
            if (!f.alive || f.id === z.ownerId || (owner && f.team === owner.team)) continue;
            const dx = f.x - z.x;
            const dz = f.z - z.z;
            const d = Math.hypot(dx, dz);
            if (d <= z.radius + f.radius) {
              const len = d || 1;
              const ult=owner?.chalkUltZoneIds.includes(z.id);const amount=ult?Math.min(dmg,75-(owner!.chalkUltHits[f.id]||0)):dmg;
              if(amount>0&&this.applyDamage(f, owner, amount, (dx / len) * 14.5, (dz / len) * 14.5, 0xfde047, true, {
                attackId: atkId,
                hitStopTier: 'heavy',
                isChalkShape: true,
              })&&ult)owner!.chalkUltHits[f.id]=(owner!.chalkUltHits[f.id]||0)+amount;
            }
          }
        }
      } else if (z.kind === 'lb_guiding_trail') {
        // LIGHTBEARER Skill 2 「世界の案内人 — GUIDING LIGHT」:
        // High-speed light travels along committed path, dealing 24 dmg (max 1/enemy/cast),
        // triggering 1 bonus shockwave if passing through own deployed lantern,
        // dropping up to 5 stars during THE LAST SUN, and exploding at endpoint (2.5m, 16 dmg + KB).
        const pts = z.lbTrailPoints;
        if (!z.lbExploded && pts && pts.length >= 1) {
          const totalLen = Math.max(0, z.lbPathTotalLen ?? 0);
          const halfW = (z.lbPathWidth ?? 1.7) * 0.5;
          const prevProg = z.lbPathProgress ?? 0;
          const nextProg = Math.min(totalLen, prevProg + 34.0 * dt);
          z.lbPathProgress = nextProg;
          if (!z.lbPathHitIds) z.lbPathHitIds = {};

          // Sub-step swept range [prevProg, nextProg] to prevent tunneling at high speed
          const sweepDist = Math.max(0, nextProg - prevProg);
          const subSteps = Math.max(1, Math.ceil(sweepDist / 0.45));
          let segA = this.samplePolylineAtDist(pts, prevProg);
          for (let s = 1; s <= subSteps; s++) {
            const dAt = prevProg + (sweepDist * s) / subSteps;
            const segB = this.samplePolylineAtDist(pts, dAt);

            // 1. Path hit detection: 24 damage, max 1 hit per enemy per cast
            const segDx = segB.x - segA.x;
            const segDz = segB.z - segA.z;
            const segL = Math.hypot(segDx, segDz) || 1;
            const dirX = segDx / segL;
            const dirZ = segDz / segL;

            for (const f of this.fighters) {
              if (!f.alive || f.id === z.ownerId || (owner && f.team === owner.team)) continue;
              if (z.lbPathHitIds[f.id]) continue;
              const dSeg = this.pointToSegmentDist(f.x, f.z, segA.x, segA.z, segB.x, segB.z);
              const segSq = segDx * segDx + segDz * segDz;
              const u = segSq > 0 ? Math.max(0, Math.min(1, ((f.x - segA.x) * segDx + (f.z - segA.z) * segDz) / segSq)) : 0;
              if (sweepDist > 0 && dSeg <= halfW + f.radius && this.guidingLightHasClearRay(segA.x + segDx * u, segA.z + segDz * u, f.x, f.z, z.ownerId)) {
                z.lbPathHitIds[f.id] = true;
                this.applyDamage(f, owner, 24, dirX * 4.5, dirZ * 4.5, 0xffd84d, false, {
                  attackId: `lb_path_${z.id}`,
                  hitStopTier: 'normal',
                  isMelee: false,
                });
              }
            }

            // 2. Deployed Lantern Synergy: passing through own deployed lantern triggers 1 bonus shockwave
            if (
              !z.lbLanternTriggered &&
              owner &&
              owner.alive &&
              owner.lbLanternDeployed &&
              !owner.lbLanternBroken &&
              !owner.lbLanternRecalling
            ) {
              const dLantern = this.pointToSegmentDist(
                owner.lbLanternX,
                owner.lbLanternZ,
                segA.x,
                segA.z,
                segB.x,
                segB.z
              );
              if (dLantern <= halfW + 1.15 && this.guidingLightHasClearRay(segB.x, segB.z, owner.lbLanternX, owner.lbLanternZ, z.ownerId)) {
                z.lbLanternTriggered = true;
                this.triggerLightbearerLanternComboShockwave(owner, z.id);
              }
            }

            segA = segB;
          }

          // 3. THE LAST SUN stars: leave up to 5 glowing stars along the path (3s duration, 5 dmg on touch)
          if (z.lbEnhanced && z.lbStarThresholds && z.lbStarThresholds.length > 0) {
            let spawned = z.lbStarsSpawned ?? 0;
            while (spawned < z.lbStarThresholds.length && spawned < 5 && nextProg >= z.lbStarThresholds[spawned]) {
              const starPt = this.samplePolylineAtDist(pts, z.lbStarThresholds[spawned]);
              this.zones.push({
                id: `zone_${this.nextEntityId++}`,
                ownerId: z.ownerId,
                kind: 'lb_guiding_star',
                x: starPt.x,
                z: starPt.z,
                dirX: 0,
                dirZ: 1,
                radius: 0.9,
                life: 3.0,
                maxLife: 3.0,
                tickTimer: 0,
                phase: spawned * 1.25,
                color: 0xfff3a1,
              });
              spawned++;
            }
            z.lbStarsSpawned = spawned;
          }

          // Update moving head coordinates
          z.lbHeadX = segA.x;
          z.lbHeadZ = segA.z;

          // 4. Endpoint Explosion: 2.5m radius, 16 damage + smooth outward knockback
          if (nextProg >= totalLen - 0.001) {
            z.lbExploded = true;
            z.life = Math.min(z.life, 0.45);
            const endPt = pts[pts.length - 1];
            z.lbHeadX = endPt.x;
            z.lbHeadZ = endPt.z;
            const blastRadius = 2.5;
            const endAtkId = `lb_path_end_${z.id}`;
            this.emit('slash', {
              x: endPt.x,
              z: endPt.z,
              angle: 0,
              radius: blastRadius,
              arc: Math.PI * 2,
              color: z.lbEnhanced ? 0xfff3a1 : 0xffd84d,
              weaponId: 'stellarlantern',
              isHeavy: true,
            });
            this.emit('lb_sfx', { fighterId: owner?.id, kind: 'chime', isPlayer: owner?.isPlayer ?? false });
            this.cameraShake = Math.max(this.cameraShake, 0.22);
            for (const f of this.fighters) {
              if (!f.alive || f.id === z.ownerId || (owner && f.team === owner.team)) continue;
              const dx = f.x - endPt.x;
              const dz = f.z - endPt.z;
              const d = Math.hypot(dx, dz);
              if (d <= blastRadius + f.radius && this.guidingLightHasClearRay(endPt.x, endPt.z, f.x, f.z, z.ownerId)) {
                const len = d || 1;
                const kb = 12.5;
                this.applyDamage(f, owner, 16, (dx / len) * kb, (dz / len) * kb, 0xffd84d, true, {
                  attackId: endAtkId,
                  hitStopTier: 'normal',
                  isMelee: false,
                });
              }
            }
          }
        }
      } else if (z.kind === 'lb_guiding_star') {
        // THE LAST SUN lingering star along Guiding Light path: 3s duration, 5 dmg on enemy touch + disappears
        for (const f of this.fighters) {
          if (!f.alive || f.id === z.ownerId || (owner && f.team === owner.team)) continue;
          const dx = f.x - z.x;
          const dz = f.z - z.z;
          const d = Math.hypot(dx, dz);
          if (d <= z.radius + f.radius && this.guidingLightHasClearRay(z.x, z.z, f.x, f.z, z.ownerId)) {
            const len = d || 1;
            this.applyDamage(f, owner, 5, (dx / len) * 3.5, (dz / len) * 3.5, 0xfff3a1, false, {
              attackId: `lb_star_${z.id}`,
              hitStopTier: 'light',
              isMelee: false,
            });
            z.life = 0;
            break;
          }
        }
      }
    }
  }

  private cleanupProgGameWorld(zoneId: string, owner: FighterState | null, emitBanner: boolean): void {
    const srcZone = this.zones.find((z) => z.id === zoneId) ?? null;
    if (emitBanner && srcZone?.resonanceActive && owner) {
      const resEditor =
        this.fighters.find((f) => f.id === srcZone.resonanceEditorId && f.alive) ??
        this.fighters.find((f) => f.team === owner.team && f.characterId === 'editor' && f.alive) ??
        owner;
      // Strictly separate capped pool so normal UPLOAD likes/comments are NEVER double-consumed!
      const resLikes = Math.min(16, Math.max(4, Math.round(srcZone.resLikes ?? 0)));
      const resComments = Math.min(10, Math.max(3, Math.round(srcZone.resComments ?? 0)));
      if (resEditor && resEditor.alive) {
        resEditor.editorResLikesLeft = Math.min(16, resEditor.editorResLikesLeft + resLikes);
        resEditor.editorResCommentsLeft = Math.min(10, resEditor.editorResCommentsLeft + resComments);
        resEditor.editorResTimer = 0.06;
      }
      this.emit('lets_play_resonance', {
        phase: 'upload',
        progName: owner.name,
        editorName: resEditor?.name ?? 'EDITOR',
        likes: resLikes,
        comments: resComments,
        title: '【神ゲー検証】新作ベータ版のバグ集まとめwww',
        isPlayerInvolved: Boolean(owner.isPlayer || resEditor?.isPlayer),
      });
    }

    this.itemBoxes = this.itemBoxes.filter((b) => b.sourceZoneId !== zoneId);
    this.jumpPads = this.jumpPads.filter((p) => p.sourceZoneId !== zoneId);
    this.summons = this.summons.filter((s) => s.sourceZoneId !== zoneId);
    this.walls = this.walls.filter((w) => w.sourceZoneId !== zoneId);
    this.zones = this.zones.filter((z) => z.sourceZoneId !== zoneId);
    if (emitBanner && owner) {
      this.emit('prog_game_banner', { kind: 'over', isPlayer: owner.isPlayer, fighterName: owner.name });
    }
  }

  private applyDamage(
    target: FighterState,
    attacker: FighterState | null,
    damage: number,
    kbX: number,
    kbZ: number,
    color: number,
    isHeavy: boolean,
    opts?: {
      attackId?: string;
      hitStopTier?: keyof typeof HIT_STOP_DURATIONS;
      unparryable?: boolean;
      isMelee?: boolean;
      isPurePhysical?: boolean;
      noUltCharge?: boolean;
      armorPiercePct?: number;
      titanPartDmgMult?: number;
      noRelay?: boolean;
      isSharedDamage?: boolean;
      isChalkShape?: boolean;
    }
  ): boolean {
    if (!target.alive) return false;
    if (target.invulnTimer > 0) {
      if (
        target.characterId === 'cattia' &&
        target.dashTimer > 0 &&
        attacker &&
        attacker.id !== target.id &&
        attacker.team !== target.team &&
        target.cattiaBondDodgeCd <= 0
      ) {
        target.cattiaBondDodgeCd = 0.6;
        this.addCattiaBond(target, 20, 'ナイスかいひ♪');
      }
      return false;
    }
    // Team friendly-fire guard (TEAM BATTLE & SANDBOX ally partner)
    if (attacker && attacker.id !== target.id && attacker.team === target.team) return false;

    const attackId = opts?.attackId ?? `hit_${this.nextAttackId++}`;
    const prevHitTs = target.recentHitAttackIds.get(attackId);
    if (prevHitTs !== undefined && this.elapsed - prevHitTs < 1.5) {
      return false;
    }
    const unparryable = opts?.unparryable ?? false;
    const isMelee = opts?.isMelee ?? false;

    // 1. Universal Parry Shield (frontal only, cannot parry unparryable attacks)
    if (
      target.universalParryTimer > 0 &&
      !unparryable &&
      attacker &&
      attacker.id !== target.id &&
      this.isFrontalHit(target, attacker.x, attacker.z)
    ) {
      if (!target.universalParryTriggered) {
        target.universalParryTriggered = true;
        target.imagination = Math.min(target.maxImagination, target.imagination + UNIVERSAL_PARRY_REWARD);
      }
      if (isMelee) {
        attacker.stunTimer = Math.max(attacker.stunTimer, UNIVERSAL_PARRY_STAGGER);
      }
      const parryId = `parry_${this.nextAttackId++}`;
      this.applyCharacterHitStop(target, 'parry', parryId);
      this.applyCharacterHitStop(attacker, 'parry', parryId);
      target.invulnTimer = Math.max(target.invulnTimer, 0.22);
      this.emit('parry_success', {
        fighterId: target.id,
        x: target.x,
        z: target.z,
        color: WEAPONS[target.weaponId].colorHex,
        isRanged: false,
      });
      this.triggerShigurePassive(target);
      if (target.characterId === 'cattia') {
        this.addCattiaBond(target, 20, 'ナイスパリィ♪');
      }
      if (target.characterId === 'editor') {
        this.awardEditorEngagement(target, 2, 0);
        if (target.isPlayer) {
          this.emitCustomBanter(target, '「今の切り抜きにしよう」', '「いい素材撮れたな」', '#a855f7', false);
        }
      }
      return false;
    }

    // 2. Umbrella Skill 1 Guard/Reflect blocks melee too and reflects a counter pulse!
    if (target.parryTimer > 0 && attacker && attacker.id !== target.id) {
      this.emit('reflect', { x: target.x, z: target.z, color: 0x60a5fa });
      const dx = attacker.x - target.x;
      const dz = attacker.z - target.z;
      const len = Math.hypot(dx, dz) || 1;
      this.applySmoothKnockback(attacker, (dx / len) * 14, (dz / len) * 14, { applyResist: false });
      target.invulnTimer = 0.25;
      this.emitUmbrellaReleasedShockwave(target);
      this.triggerShigurePassive(target);
      return false;
    }

    // 3. NULL Skill 1 「空想盾」 — frontal white shield absorbs damage; timely guard (first 0.45s) emits shockwave!
    if (
      target.characterId === 'null' &&
      target.nullShieldTimer > 0 &&
      target.nullShieldHp > 0 &&
      (!attacker || this.isFrontalHit(target, attacker.x, attacker.z))
    ) {
      const timely = target.nullShieldMaxTimer - target.nullShieldTimer <= 0.45;
      target.nullShieldHp = Math.max(0, target.nullShieldHp - damage);
      if (target.nullShieldHp <= 0) {
        target.nullShieldTimer = 0;
      }
      this.emit('reflect', { x: target.x, z: target.z, color: 0xf8fafc });
      if (timely) {
        const swId = `nshield_${this.nextAttackId++}`;
        this.emit('slash', {
          x: target.x,
          z: target.z,
          angle: 0,
          radius: 4.5,
          arc: Math.PI * 2,
          color: 0xf8fafc,
          weaponId: 'eraser',
          isHeavy: true,
        });
        for (const other of this.fighters) {
          if (!other.alive || other.id === target.id) continue;
          const dx = other.x - target.x;
          const dz = other.z - target.z;
          const dist = Math.hypot(dx, dz);
          if (dist <= 4.5 + other.radius) {
            const len = dist || 1;
            this.applyDamage(other, target, 18, (dx / len) * 15, (dz / len) * 15, 0xf8fafc, true, {
              attackId: swId,
              hitStopTier: 'normal',
            });
          }
        }
      }
      return false;
    }

    // 4. CLICK Right-Click 「PROTECT」 temporary shield
    if (target.characterId === 'click' && target.clickShieldTimer > 0 && target.clickShieldHp > 0) {
      const absorbed = Math.min(target.clickShieldHp, damage);
      target.clickShieldHp -= absorbed;
      damage -= absorbed;
      if (target.clickShieldHp <= 0) target.clickShieldTimer = 0;
      if (damage <= 0) {
        this.emit('reflect', { x: target.x, z: target.z, color: 0x22d3ee });
        return false;
      }
    }

    // 5. CONSTRUCTION BLOCK TITAN Skill 2 frontal block shield
    if (
      target.characterId === 'construction' &&
      target.constTitanTimer > 0 &&
      target.constTitanShieldTimer > 0 &&
      (!attacker || this.isFrontalHit(target, attacker.x, attacker.z))
    ) {
      this.emit('reflect', { x: target.x, z: target.z, color: 0xfacc15 });
      return false;
    }

    // SANDBOX Player Invincibility (checked after parry/shield so players can still practice parrying!)
    if (this.mode === 'sandbox' && this.sandboxSettings.playerInvincible && target.isPlayer) {
      return false;
    }

    // Damage modifiers split into Damage Reduction (drMult <= 1) and Vulnerability (vulnMult >= 1)
    let drMult = target.patchGuard>0?.8:1.0;
    if(attacker&&attacker.patchNerf>0)damage*=.8;
    if (target.characterId === 'signal' && target.passiveBuffTimer > 0) drMult *= 0.8;
    if (target.cattiaPurrBuffTimer > 0) drMult *= target.cattiaPurrDrMult;
    if (target.characterId === 'musician' && target.musicBpm === 90) drMult *= 0.9;
    // Check if target is inside an ally CONSTRUCTION Defense Shelter
    for (const sz of this.zones) {
      if (sz.kind === 'const_shelter') {
        const sOwner = this.fighters.find((ft) => ft.id === sz.ownerId);
        if ((!sOwner || sOwner.team === target.team) && Math.hypot(target.x - sz.x, target.z - sz.z) <= sz.radius) {
          drMult *= 0.75;
          break;
        }
      }
    }
    if (target.chronosTimeStopTimer > 0) drMult *= 0.5;
    if (target.characterId === 'drinker' && target.drinkerBuffTimer > 0 && target.drinkerBuffDrMult < 1.0) {
      drMult *= target.drinkerBuffDrMult;
    }
    // CHALK 「BLACKBOARD WORLD」: 25% damage reduction while in Freehand Drawing Mode (not invincible!)
    if (
      target.characterId === 'chalk' &&
      target.chalkInBlackboardWorld &&
      (target.chalkDrawMode === 'line' || target.chalkDrawMode === 'shape')
    ) {
      drMult *= 0.75;
    }
    // BLOCK TITAN innate armor plating (15% DR while armor part is intact)
    const targetIsTitan = target.characterId === 'construction' && target.constTitanTimer > 0 && target.constTitanHp > 0;
    if (targetIsTitan && !target.constTitanParts.armor.broken) {
      drMult *= 0.85;
    }

    // CRUSHER Passive 「構造解析」: attacking same target advances analysis (up to 4 stacks = 50% armor/DR ignore!)
    let analysisPierce = 0;
    let crusherBonusMult = 1.0;
    if (attacker && attacker.characterId === 'crusher') {
      analysisPierce = this.advanceCrusherAnalysis(attacker, target.id);
      if (targetIsTitan) {
        // CRUSHER melee (巨大スパナ) deals 2x dmg to BLOCK TITAN; 巨大解体工場 adds +35% vs robots
        if (opts?.isMelee) crusherBonusMult *= 2.0;
        if (attacker.imaginationReleased) crusherBonusMult *= 1.35;
      }
    }

    const totalArmorPierce = Math.min(0.85, analysisPierce + (opts?.armorPiercePct ?? 0));
    const effectiveDr = 1.0 - (1.0 - drMult) * (1.0 - totalArmorPierce);

    let vulnMult = 1.0;
    if (target.characterId === 'unknown' && target.unknownPossessedTimer > 0) vulnMult *= hasSoul(target,'unkpossess')?1.05:1.15;
    if (target.inDreamLeakZone) vulnMult *= 1.2;
    if (attacker && attacker.characterId === 'iroha' && target.paintMarkTimer > 0) {
      vulnMult *= attacker.imaginationReleased ? 1.35 : 1.25;
    }
    // CHALK 「白いチョークの印」: +10% damage from CHALK's shape attacks!
    if (attacker && attacker.characterId === 'chalk' && opts?.isChalkShape && target.chalkMarkTimer > 0) {
      vulnMult *= 1.10;
    }
    if (target.bugHitboxTimer > 0) vulnMult *= target.bugHitboxMult;
    if (target.crusherDefDownTimer > 0) vulnMult *= 1.25;
    if (targetIsTitan && target.constTitanParts.armor.broken) vulnMult *= 1.25;

    let drinkerAtkMult = 1.0;
    if (attacker && attacker.characterId === 'drinker' && attacker.drinkerBuffTimer > 0 && attacker.drinkerBuffAtkMult > 1.0) {
      drinkerAtkMult *= attacker.drinkerBuffAtkMult;
    }
    if (attacker && attacker.drinkerAtkDownTimer > 0) {
      drinkerAtkMult *= attacker.drinkerAtkDownMult;
    }
    if (attacker && attacker.characterId === 'rei') {
      if (attacker.reiPowerItemTimer > 0) drinkerAtkMult *= 1.2;
      if (attacker.reiGameWorldTimer > 0 && attacker.reiGameWorldApp === 'rpg' && attacker.reiActiveApp === 'rpg') {
        drinkerAtkMult *= 1.15;
      }
    }

    const craftPowerBonus =
      attacker && attacker.characterId === 'card_maker'
        ? Math.round((Math.max(0, Math.min(100, attacker.cardCraftPoints)) / 100) * 8)
        : 0;
    const soulAttack=attacker?.alive&&attacker.team!==target.team&&attacker.soulShiftTimer>0&&soulverseProfile(attacker.characterId)?.mode==='flare'?(attacker.characterId!=='aster'&&(attacker.masteryMask&1)?1.12:1.1):1;
    const soulDefense=target.soulShiftTimer>0&&soulverseProfile(target.characterId)?.mode==='shell'?(target.masteryMask&1?.80:.82):1;
    const finalDamage = Math.max(1, Math.round(soulAttack*soulDefense*(damage + craftPowerBonus) * drinkerAtkMult * effectiveDr * vulnMult * crusherBonusMult * (attacker&&attacker.team!==target.team?(balanceDamage(attacker.characterId)<=1||attackId.startsWith('atk_')||attackId.startsWith('chg_')?balanceDamage(attacker.characterId):1):1)));

    target.recentHitAttackIds.set(attackId, this.elapsed);
    const oldHp=target.hp,oldShield=target.reiShieldHp||0,oldTitan=target.constTitanHp||0;

    // CARD MAKER Passive 「制作力」: taking damage reduces Craft Pt!
    if(attacker?.characterId==='patch'&&opts?.attackId&&!opts.noUltCharge)attacker.patchPoints=Math.min(100,attacker.patchPoints+3);
    if (target.characterId === 'card_maker' && finalDamage > 0) {
      target.cardCraftPoints = Math.max(0, target.cardCraftPoints - Math.min(hasSoul(target,'cardprotect')?12:18, Math.round(finalDamage * (hasSoul(target,'cardprotect')?.30:.45))));
    }

    // BLOCK TITAN independent robot durability absorbs damage before pilot HP (no full heal on transform!)
    if (targetIsTitan) {
      target.constTitanHp = Math.max(0, target.constTitanHp - finalDamage);
      // Apply part damage to BLOCK TITAN's 5 destructible & repairable parts!
      const partDmg = Math.max(4, Math.round(finalDamage * (opts?.titanPartDmgMult ?? 0.65)));
      this.damageTitanPart(target, attacker, partDmg);
      if (target.constTitanHp <= 0) {
        target.constTitanTimer = 0;
        target.constTitanShieldTimer = 0;
        target.constTitanParts = createFreshTitanParts();
        if (attacker && attacker.characterId === 'crusher') {
          this.onCrusherPartDestroyed(attacker, 20, 25);
        }
        this.emit('slash', {
          x: target.x,
          z: target.z,
          angle: 0,
          radius: 3.6,
          arc: Math.PI * 2,
          color: 0xf97316,
          weaponId: 'blocks',
          isHeavy: true,
        });
      }
    } else {
      let hpDmg = finalDamage;
      if (target.characterId === 'rei' && target.reiShieldTimer > 0 && target.reiShieldHp > 0) {
        const absorbed = Math.min(target.reiShieldHp, hpDmg);
        target.reiShieldHp = Math.max(0, target.reiShieldHp - absorbed);
        hpDmg -= absorbed;
        if (target.reiShieldHp <= 0) {
          target.reiShieldTimer = 0;
        }
      }
      if (hpDmg > 0) {
        target.hp = Math.max(0, target.hp - hpDmg);
      }
    }

    const actualDamage=Math.max(0,oldHp-target.hp)+Math.max(0,oldShield-(target.reiShieldHp||0))+Math.max(0,oldTitan-(target.constTitanHp||0));
    // Apply smooth velocity-based knockback (with melee/Titan resistance & rapid-hit diminishing returns)
    const isSharedDmg = Boolean(opts?.noRelay || opts?.isSharedDamage);
    this.applySmoothKnockback(target, kbX, kbZ, { applyResist: true });
    if (target.characterId === 'volt' && target.voltHold > 0) { target.voltHold=0; target.skill1Cooldown=Math.max(target.skill1Cooldown,7); }
    target.flashTimer = 0.16;
    if (!isSharedDmg) {
      target.invulnTimer = isHeavy ? 0.26 : 0.14;
    }
    target.combatLockTimer = Math.max(target.combatLockTimer, 3.0);
    this.addUltGauge(target, finalDamage * 0.45);

    if (
      target.characterId === 'programmer' &&
      target.isPlayer &&
      target.hp > 0 &&
      target.progHitQuoteCooldown <= 0 &&
      Math.random() < 0.35
    ) {
      target.progHitQuoteCooldown = 7.0;
      this.emitCustomBanter(target, '「ラグいって！」', '「それは実力だ」', '#a3e635', false);
    }

    // EDITOR Passive: 「メガネが本体」 — heavy knockback drops glasses (20s internal CD, 5s auto-recall)
    const kbMag = Math.hypot(kbX, kbZ);
    if (
      target.characterId === 'editor' &&
      target.hp > 0 &&
      kbMag >= 13.0 &&
      target.editorGlassesLostTimer <= 0 &&
      target.editorGlassesDropCd <= 0
    ) {
      const kbxN = kbX / (kbMag || 1);
      const kbzN = kbZ / (kbMag || 1);
      const dropPt = this.findSafePoint(target.x + kbxN * 3.2, target.z + kbzN * 3.2, 0.7);
      target.editorGlassesLostTimer = hasSoul(target,'edglass')?3:5;
      target.editorGlassesDropCd = 20.0;
      target.editorGlassesX = dropPt.x;
      target.editorGlassesZ = dropPt.z;
      this.zones = this.zones.filter((z) => !(z.ownerId === target.id && z.kind === 'editor_dropped_glasses'));
      this.zones.push({
        id: `zone_${this.nextEntityId++}`,
        ownerId: target.id,
        kind: 'editor_dropped_glasses',
        x: dropPt.x,
        z: dropPt.z,
        dirX: 0,
        dirZ: 1,
        radius: 1.55,
        life: 5.0,
        maxLife: 5.0,
        tickTimer: 0,
        phase: 0,
        color: 0xf43f5e,
      });
      if (target.isPlayer) {
        this.emitCustomBanter(target, '「メガネ！ メガネどこ！？」', '「お前、本当にメガネが本体だな」', '#f43f5e', true);
      }
    } else if (
      target.characterId === 'editor' &&
      target.isPlayer &&
      target.hp > 0 &&
      target.hp / target.maxHp < 0.35 &&
      target.progHitQuoteCooldown <= 0
    ) {
      target.progHitQuoteCooldown = 9.0;
      this.emitCustomBanter(target, '「ここカットできない？」', '「現実から逃げるな」', '#a855f7', false);
    }

    if (attacker && attacker.id !== target.id) {
      target.lastHitBy = attacker.id;
      target.lastHitTimer = 5.0;
      attacker.damageDealt += finalDamage;
      if (attacker.alive && attacker.team !== target.team) {
        // Only landed hostile damage refreshes engagement. Empty input and decoy hits do not count.
        attacker.escapeDamage += actualDamage;attacker.escapeDamageTimer=4;
        if(actualDamage>0){attacker.escapeContactTimer=2;target.escapeContactTimer=2;}
        if(attacker.isPlayer&&this.mode!=='sandbox')attacker.masteryMatch.damage+=actualDamage;
        if(actualDamage>0&&attacker.characterId==='aster'&&!opts?.noUltCharge)attacker.asterWish=Math.min(100,attacker.asterWish+6+(hasSoul(attacker,'asterwish')?2:0));
        this.triggerSoulResonance(attacker,target,'enemy');
        if (attacker.escapeDamage >= 10) { attacker.escapeDamage = 0; attacker.escapeTimer = 0;attacker.escapeDamageTimer=0; }

      }
      if (!opts?.noUltCharge && !attackId.startsWith('ult_')) {
        this.addUltGauge(attacker, finalDamage * 0.75);
      }
      attacker.combatLockTimer = Math.max(attacker.combatLockTimer, 2.0);
      if (attacker.characterId === 'rei') {
        this.registerReiComboHit(attacker, attackId);
      }
      // Special Resonance 「ゲーム実況 — LET'S PLAY」 engagement on hits inside/during active Game World
      if ((attacker.characterId === 'programmer' || attacker.characterId === 'editor') && this.hasResonancePartner(attacker)) {
        attacker.resonanceGauge = Math.min(100, attacker.resonanceGauge + 6);
      }
      const resZone = this.getActiveResonanceForTeam(attacker.team);
      if (resZone && !attackId.startsWith('res_')) {
        resZone.resLikes = Math.min(16, (resZone.resLikes ?? 0) + 1);
        if (isHeavy) {
          resZone.resComments = Math.min(10, (resZone.resComments ?? 0) + 1);
        }
      }
    }

    const tier = opts?.hitStopTier ?? (isHeavy ? 'heavy' : 'normal');
    this.applyCharacterHitStop(target, tier, attackId);
    if (attacker && attacker.id !== target.id) {
      this.applyCharacterHitStop(attacker, tier, attackId);
    }

    if ((target.isPlayer || attacker?.isPlayer) && isHeavy) {
      this.cameraShake = Math.max(this.cameraShake, 0.35);
    } else if (target.isPlayer || attacker?.isPlayer) {
      this.cameraShake = Math.max(this.cameraShake, 0.14);
    }

    this.emit('hit', {
      x: target.x,
      y: target.y + 1.0,
      z: target.z,
      damage: finalDamage,
      color,
      isHeavy,
      targetId: target.id,
      attackerId: attacker?.id ?? '',
    });

    // LIGHTBEARER passive: holding the Stellar Lantern exposes it to partial wear on hit (never absorbs player damage)
    if (
      target.characterId === 'lightbearer' &&
      !target.lbLanternDeployed &&
      !target.lbLanternBroken &&
      finalDamage > 0 &&
      !isSharedDmg
    ) {
      const wear = Math.min(12, Math.max(2, Math.round(finalDamage * 0.25)));
      this.damageLightbearerLantern(target, wear);
    }

    // REN Ultimate 「GROUP CALL」: propagate 30% of landed damage to other connected enemies (non-recursive!)
    if (!isSharedDmg && finalDamage > 0) {
      for (const ren of this.fighters) {
        if (
          !ren.alive ||
          ren.characterId !== 'ren' ||
          ren.renGroupCallTimer <= 0 ||
          ren.renGroupCallTargetIds.length < 2
        ) {
          continue;
        }
        const connectedIds = ren.renGroupCallTargetIds.slice(0, 4);
        if (!connectedIds.includes(target.id)) continue;
        // Only propagate among REN's enemies (never allies or self)
        if (target.id === ren.id || target.team === ren.team) continue;
        const maxGroupDist = ren.renInConnectedWorld ? 28.0 : 22.0;
        if (Math.hypot(target.x - ren.x, target.z - ren.z) > maxGroupDist) continue;

        const sharedDmg = Math.max(1, Math.round(finalDamage * 0.3));
        const seen = new Set<string>([target.id]);
        for (const linkedId of connectedIds) {
          if (seen.has(linkedId)) continue;
          seen.add(linkedId);
          const linked = this.fighters.find((ft) => ft.id === linkedId);
          if (!linked || !linked.alive) continue;
          if (linked.id === ren.id || linked.team === ren.team) continue;
          if (Math.hypot(linked.x - ren.x, linked.z - ren.z) > maxGroupDist) continue;
          this.applyDamage(linked, ren, sharedDmg, 0, 0, 0x84cc16, false, {
            attackId: `ren_gcall_${attackId}_${linked.id}`,
            hitStopTier: 'light',
            unparryable: true,
            noUltCharge: true,
            noRelay: true,
            isSharedDamage: true,
          });
        }
      }
    }

    if(target.hp<=0&&target.characterId==='chronos'&&target.imaginationReleased&&!target.chronosUsedSave&&target.chronosClockHours>=12){const sample=this.getChronosRewindSample(target,3);if(sample){target.chronosUsedSave=true;target.chronosClockHours-=12;target.hp=Math.min(target.maxHp,30);const pt=this.findSafePoint(sample.x,sample.z,target.radius);target.x=pt.x;target.z=pt.z;this.resolveFighterCollisions(target,false);target.chronosHistory=[];target.chronosPreview=null;target.chronosPreviewLong=null;target.invulnTimer=Math.max(target.invulnTimer,.35);}}
    if (target.hp <= 0) {
      if(attacker?.characterId==='chronos'&&attacker.id!==target.id)attacker.chronosClockHours=Math.min(attacker.imaginationReleased?24:12,attacker.chronosClockHours+4);
      if(attacker?.alive&&attacker.isPlayer&&attacker.characterId==='aster'&&attacker.team!==target.team&&this.mode!=='sandbox'){
        if(attacker.hp<=attacker.maxHp*.3)attacker.masteryMatch.clutch=(attacker.masteryMatch.clutch??0)+1;
        if(attackId.startsWith('aster_r_'))attacker.masteryMatch.ultKOs=(attacker.masteryMatch.ultKOs??0)+1;
      }
      this.handleKO(target, attacker);
    } else if (target.characterId === 'lightbearer' && isMelee && !isSharedDmg && finalDamage > 0 && attacker && attacker.id !== target.id && attacker.team !== target.team && Math.hypot(attacker.x - target.x, attacker.z - target.z) <= 3.5 + attacker.radius) {
      this.triggerLightbearerGuard(target);
    }
    return true;
  }

  private handleKO(victim: FighterState, killer: FighterState | null): void {
    victim.patchNerf=0;victim.patchGuard=0;victim.mtSkillHold=0;victim.mtUltHold=0;
    if(victim.characterId==='bug'){victim.bugDup=0;victim.bugAnchorTimer=0;victim.bugUltTimer=0;for(const z of this.zones)if(z.ownerId===victim.id&&['bug_warning','bug_echo','bug_anchor'].includes(z.kind))z.life=0;}
    // Auto-deactivate Imagination Release on KO (sets 10s cooldown & cleans up DREAM LEAK / DESKTOP WORLD)
    if (victim.imaginationReleased) {
      this.deactivateRelease(victim, false);
    }

    // Clear all character-specific special states & summons on KO
    if (victim.characterId === 'unknown' && victim.unknownSeparatedTimer > 0) {
      this.returnUnknownSoul(victim, 'ko');
    }
    victim.unknownSeparatedTimer = 0;
    victim.unknownPossessedTimer = 0;
    victim.unknownCannonTimer = 0;
    victim.unknownRushTimer = 0;
    victim.unknownComboStep = 0;
    victim.unknownState = 'NORMAL';
    victim.inDreamLeakZone = false;

    victim.nullShieldTimer = 0;
    victim.nullShieldHp = 0;
    victim.nullWingTimer = 0;
    victim.nullUltComboTimer = 0;
    victim.nullManifestTimer = 0;
    victim.nullManifestKind = 'none';

    victim.clickMenuTimer = 0;
    victim.clickTaskTimer = 0;
    victim.clickShieldTimer = 0;
    victim.clickShieldHp = 0;
    victim.clickClipboard = [];
    victim.clickActiveSlot = 0;
    victim.clickDoubleClickHits = {};
    victim.clickDoubleClickCd = {};
    if(victim.characterId==='aster'){victim.asterWish=20;victim.asterOrbId=null;victim.asterOrbTimer=0;victim.asterSlicerTimer=0;for(const z of this.zones)if(z.ownerId===victim.id&&z.kind.startsWith('aster_')){z.life=0;z.asterDamage=undefined;}for(const p of this.projectiles)if(p.ownerId===victim.id&&p.kind.startsWith('aster_'))p.life=0;}
    victim.collectorCaps=victim.characterId==='collector'?2:0;victim.collectorCoin=0;victim.collectorCapTimer=0;
    victim.clickSelectedTimer = 0;
    victim.sealAttackTimer = 0;
    victim.sealSkillTimer = 0;
    victim.sealDashTimer = 0;
    victim.sealImmunityTimer = 0;

    victim.progOptimizeTimer = 0;
    victim.progAllyOptimizeTimer = 0;
    victim.progBurstLeft = 0;
    victim.bugHitboxTimer = 0;
    victim.bugHitboxMult = 1.0;
    victim.bugGhostTimer = 0;

    victim.editorPitchStep = 0;
    victim.editorPitchResetTimer = 0;
    victim.editorComboStep = 0;
    victim.editorHyperTimer = 0;
    victim.editorUploadLikesLeft = 0;
    victim.editorUploadCommentsLeft = 0;
    victim.editorResLikesLeft = 0;
    victim.editorResCommentsLeft = 0;
    victim.editorGlassesLostTimer = 0;
    victim.editorInStudio = false;

    victim.cattiaComboStep = 0;
    victim.cattiaComboResetTimer = 0;
    victim.cattiaDecoyTimer = 0;
    victim.cattiaPurrBuffTimer = 0;
    victim.cattiaPurrDrMult = 1.0;
    victim.cattiaInSecondCat = false;
    victim.cattiaPounceReadyTimer = 0;
    victim.cattiaBehindAlertTimer = 0;
    victim.cattiaFeintRecastTimer = 0;
    victim.cattiaFeintProjId = null;
    victim.cattiaBondDodgeCd = 0;
    victim.aquariumFishStacks = victim.characterId==='aquarium'?3:0; victim.aquariumSchoolHits={}; victim.aquariumSkyTickTimer=0;
    victim.chronosHistory=[];victim.chronosPreview=null;victim.chronosPreviewLong=null;victim.chronosClockHours=victim.characterId==='chronos'?4:0;victim.chronosTick=0;victim.chronosFast=0;victim.chronosUsedSave=false;victim.fourHold1=0;victim.fourHold2=0;victim.fourHoldUlt=0;
    victim.musicCombo=0;victim.musicFever=0;victim.musicGenre=0;victim.musicUltHits={};victim.chalkAutoUlt=false;victim.chalkUltHits={};victim.chalkUltZoneIds=[];
    victim.aquariumFishGainCd = 0;
    victim.aquariumInSky = false;
    victim.crusherAnalysisTargetId = null;
    victim.crusherAnalysisStacks = 0;
    victim.crusherInFactory = false;
    victim.crusherDefDownTimer = 0;
    victim.crusherMachineStopTimer = 0;
    victim.constTitanParts = createFreshTitanParts();
    victim.chemMenuTimer = 0;
    victim.chemMixBuffer = [];
    victim.chemFormula = [];
    victim.chemInLab = false;
    victim.chemChainQueue = [];
    victim.chemChainTimer = 0;
    victim.mousetrapChainActiveTimer = 0;
    victim.mousetrapChainQueue = [];
    victim.mousetrapChainTimer = 0;
    victim.mousetrapChainHits = {};
    victim.mousetrapInHouse = false;
    victim.switchInLab = false;
    victim.slimeStickyStacks = 0;
    victim.slimeStickyTimer = 0;
    victim.slimeInPool = false;
    victim.slimePoolSlowed = false;
    victim.cardPackQueue = [];
    victim.cardPackTimer = 0;
    victim.cardInStudio = false;
    victim.duelistInField = false;
    victim.striderSpeedMeter = 0;
    victim.striderDropKickTimer = 0;
    victim.striderDropKickHitIds.clear();
    victim.striderOverboostTimer = 0;
    victim.striderOverboostHitIds.clear();
    victim.striderWallKickTimer = 0;
    victim.striderWallKickReady = false;
    victim.striderUltCharging = false;
    victim.striderUltChargeTimer = 0;
    victim.striderFullThrottleTimer = 0;
    victim.striderFullThrottleMaxTimer = 0;
    victim.striderCarriedIds = [];
    victim.striderInOverdriveRoad = false;
    victim.drinkerDrinkMotionTimer = 0;
    victim.drinkerDrinkPending = null;
    victim.drinkerBuffTimer = 0;
    victim.drinkerBuffLabel = '';
    victim.drinkerBuffIcon = '';
    victim.drinkerBuffAtkMult = 1.0;
    victim.drinkerBuffSpeedMult = 1.0;
    victim.drinkerBuffDrMult = 1.0;
    victim.drinkerBuffCdRateMult = 1.0;
    victim.drinkerBuffJumpBoost = 0;
    victim.drinkerWheelOpen = false;
    victim.drinkerS1HoldTimer = 0;
    victim.drinkerWasS1Held = false;
    victim.drinkerRocketTimer = 0;
    victim.drinkerInFactory = false;
    victim.drinkerMaxStock = 3;
    victim.drinkerStock = Math.min(3, victim.drinkerStock);
    victim.drinkerActiveMix = null;
    victim.drinkerAtkDownTimer = 0;
    victim.drinkerAtkDownMult = 1.0;
    this.zones = this.zones.filter((z) => !(z.ownerId === victim.id && z.kind === 'drink_factory'));
    this.projectiles = this.projectiles.filter((pr) => !(pr.ownerId === victim.id && pr.kind === 'cat_feint'));
    if (victim.characterId === 'cattia') {
      // Cat Clone Soul NEVER vanishes on KO — it snuggles beside CATTIA!
      victim.cattiaMood = 'snuggle';
      victim.cattiaSoulWord = 'そばにいるよ';
      victim.cattiaSoulWordTimer = 5.0;
    }

    // Resolve any active duration-skill pending cooldowns into full cooldowns on KO (never reset CD to 0!)
    const vw = WEAPONS[victim.weaponId];
    if (victim.skill1PendingCd) {
      victim.skill1PendingCd = false;
      victim.skill1Cooldown = Math.max(victim.skill1Cooldown, Math.max(MIN_SKILL_COOLDOWN, vw.combat.skill1Cooldown));
    }
    if (victim.skill2PendingCd) {
      victim.skill2PendingCd = false;
      victim.skill2Cooldown = Math.max(victim.skill2Cooldown, Math.max(MIN_SKILL_COOLDOWN, vw.combat.skill2Cooldown));
    }
    if (victim.ultPendingCd) {
      victim.ultPendingCd = false;
      victim.ultCooldown = Math.max(victim.ultCooldown, getWeaponUltCooldown(victim.weaponId));
    }

    // Clean up NORMAL PROGRAMMER GAME START domains & gimmicks on KO
    for (const gz of this.zones.filter((z) => z.ownerId === victim.id && z.kind === 'prog_game_world')) {
      this.cleanupProgGameWorld(gz.id, victim, true);
    }

    // Remove independent soul entities, mirror clones, prog CPUs, giant cat summon, desktop windows, and domains belonging to KO'd fighter
    this.summons = this.summons.filter(
      (s) =>
        !(
          s.ownerId === victim.id &&
          (s.kind === 'unknown_soul' ||
            s.kind === 'mirror_clone' ||
            s.kind === 'prog_cpu' ||
            s.kind === 'cattia_giant_cat' ||
            s.kind === 'aquarium_fish' ||
            s.kind === 'aquarium_jellyfish' ||
            s.kind === 'aquarium_octopus' ||
            s.kind === 'aquarium_ray')
        )
    );
    this.zones = this.zones.filter((z) => !(z.ownerId === victim.id && (z.kind === 'cattia_purr_zone' || z.kind === 'cattia_second_cat' || z.kind === 'aquarium_sky')));
    this.walls = this.walls.filter((w) => !(w.ownerId === victim.id && (w.isDesktopWindow || w.isMovingPlatform)));
    this.zones = this.zones.filter(
      (z) =>
        !(
          z.ownerId === victim.id &&
          (z.kind === 'dream_leak' ||
            z.kind === 'desktop_world' ||
            z.kind === 'bug_space' ||
            z.kind === 'prog_game_world' ||
            z.kind === 'editor_studio' ||
            z.kind === 'editor_dropped_glasses')
        )
    );

    victim.alive = false;
    victim.deaths++;
    victim.escapeTimer=0;victim.escapeDamage=0;victim.escapeDamageTimer=0;victim.escapeContactTimer=0;victim.soulProcTimer=0;
    victim.respawnTimer = RESPAWN_TIME;
    victim.vx = 0;
    victim.vz = 0;
    victim.isCharging = false;
    victim.parryTimer = 0;
    victim.universalParryTimer = 0;
    victim.universalParryRecoveryTimer = 0;
    victim.hitStopTimer = 0;
    victim.pullTimer = 0;
    victim.pullDuration = 0;
    victim.pullLastT = 0;
    victim.kbVx = 0;
    victim.kbVz = 0;
    victim.rideTimer = 0;
    victim.animOverdriveTimer = 0;
    victim.musicClimaxTimer = 0;
    victim.musicBpmTimer = 0;
    victim.musicBpm = 180;
    victim.constMenuTimer = 0;
    victim.constTitanTimer = 0;
    victim.constTitanHp = 0;
    victim.constTitanShieldTimer = 0;

    const resolvedKiller =
      killer ?? (victim.lastHitBy ? this.fighters.find((f) => f.id === victim.lastHitBy) ?? null : null);
    const weaponId = resolvedKiller ? resolvedKiller.weaponId : victim.weaponId;
    const wDef = WEAPONS[weaponId];

    if (resolvedKiller && resolvedKiller.id !== victim.id) {
      resolvedKiller.kos++;
      resolvedKiller.escapeTimer=0;resolvedKiller.escapeDamage=0;resolvedKiller.escapeDamageTimer=0;
      if(resolvedKiller.characterId==='bug')resolvedKiller.bugGauge=Math.min(this.bugCap(resolvedKiller),resolvedKiller.bugGauge+(hasSoul(resolvedKiller,'bugrepair')?30:20));
      this.addUltGauge(resolvedKiller, 18);
      if (resolvedKiller.characterId === 'editor') {
        const lowHpComeback = resolvedKiller.hp / resolvedKiller.maxHp < 0.4 ? 5 : 0;
        this.awardEditorEngagement(resolvedKiller, 5, lowHpComeback);
      }
      const resZone = this.getActiveResonanceForTeam(resolvedKiller.team);
      if (resZone) {
        resZone.resLikes = Math.min(16, (resZone.resLikes ?? 0) + 4);
        resZone.resComments = Math.min(10, (resZone.resComments ?? 0) + 3);
        const resEd = this.fighters.find((ft) => ft.id === resZone.resonanceEditorId && ft.alive);
        if (resEd) this.awardEditorEngagement(resEd, 2, 1);
      }
    }

    const entry: KillFeedEntry = {
      id: this.nextFeedId++,
      killerName: resolvedKiller ? resolvedKiller.name : '都市ギミック',
      victimName: victim.name,
      weaponName: wDef.name,
      color: wDef.color,
      time: this.elapsed,
    };
    this.killFeed.unshift(entry);
    if (this.killFeed.length > 5) this.killFeed.pop();

    this.emit('ko', { killer: resolvedKiller, victim, weaponId, entry });

    if (victim.isPlayer) {
      this.emitBanter(victim, 'defeated', true);
    } else if (resolvedKiller?.isPlayer) {
      if (resolvedKiller.characterId === 'ren' && victim.characterId === 'rei') {
        this.emitCustomBanter(
          resolvedKiller,
          '「これで私のこと、ちょっとは覚えてくれた？」',
          '「次は普通にメールしようね……。」',
          '#e11d48',
          true
        );
      } else {
        this.emitBanter(resolvedKiller, 'ko', false);
      }
    }
    // Clean up temporary CHALK/REN/REI combat timers on KO (NOTE: REN's renAddressBook intentionally persists through KO!)
    victim.chalkDrawMode = 'none';
    victim.chalkUltOpenTimer = 0;
    victim.chalkUltQueue = [];
    victim.chalkInBlackboardWorld = false;
    victim.chalkS1HoldTimer = 0;
    victim.chalkWasS1Held = false;
    victim.chalkS1LongTriggered = false;
    victim.chalkS2HoldTimer = 0;
    victim.chalkWasS2Held = false;
    victim.chalkS2LongTriggered = false;
    victim.chalkBoardDrawTimer = 0;
    victim.chalkStealthTimer = 0;
    victim.chalkMarkTimer = 0;
    victim.chalkCircleRootTimer = 0;
    victim.chalkCircleRootId = null;
    victim.renConnectionTargetId = null;
    // REI 2.0 KO reset: reset combo streak, menus, active states, sub-app
    victim.reiComboCount = 0;
    victim.reiComboTimer = 0;
    victim.reiComboMilestones = 0;
    victim.reiChargeBonusReady = false;
    victim.reiSubApp = null;
    victim.reiAppMenuOpen = false;
    victim.reiInvMenuOpen = false;
    victim.reiPuzzleUiOpen = false;
    victim.reiActionDashTimer = 0;
    victim.reiActionDashHitsLeft = 0;
    victim.reiGroundPoundTimer = 0;
    victim.reiRhythmBurstLeft = 0;
    victim.reiShieldHp = 0;
    victim.reiShieldTimer = 0;
    victim.reiS1HoldTimer = 0;
    victim.reiWasS1Held = false;
    victim.reiS1LongTriggered = false;
    victim.reiS2HoldTimer = 0;
    victim.reiWasS2Held = false;
    victim.reiS2LongTriggered = false;
    victim.renConnectionTimer = 0;
    victim.renS2HoldTimer = 0;
    victim.renWasS2Held = false;
    victim.renGroupCallTargetIds = [];
    victim.renGroupCallTimer = 0;
    for (const other of this.fighters) {
      if (other.renGroupCallTargetIds.length > 0 && other.renGroupCallTargetIds.includes(victim.id)) {
        other.renGroupCallTargetIds = other.renGroupCallTargetIds.filter((id) => id !== victim.id);
        if (other.renGroupCallTargetIds.length < 2) {
          other.renGroupCallTargetIds = [];
          other.renGroupCallTimer = 0;
        }
      }
    }
    victim.renInConnectedWorld = false;
    victim.renCrosstalkRootTimer = 0;
    victim.renCrosstalkGroupId = null;
    victim.renCrosstalkOwnerId = null;
    victim.lbLanternDeployed = false;
    victim.lbLanternRecalling = false;
    victim.lbUltChoiceOpen = false;
    victim.lbUltSaveWorldTelegraph = 0;
    victim.lbInLastSun = false;
    this.zones = this.zones.filter(
      (z) =>
        !(
          z.ownerId === victim.id &&
          (z.kind === 'chalk_blackboard_world' ||
            z.kind === 'ren_connected_world' ||
            z.kind === 'lb_light_aura' ||
            z.kind === 'lb_last_sun' ||
            z.kind === 'lb_light_shard' ||
            z.kind === 'lb_save_world_telegraph')
        )
    );
  }

  private respawnFighter(f: FighterState): void {
    let spawnX = this.getSpawnPoints()[0].x;
    let spawnZ = this.getSpawnPoints()[0].z;

    if (
      this.mode === 'sandbox' &&
      !f.isPlayer &&
      f.cpuBehavior !== 'mobile_attack' &&
      f.sandboxHomeX !== undefined &&
      f.sandboxHomeZ !== undefined
    ) {
      spawnX = f.sandboxHomeX;
      spawnZ = f.sandboxHomeZ;
    } else {
      let bestSpawn = this.getSpawnPoints()[0];
      let bestScore = -1;
      for (const sp of this.getSpawnPoints()) {
        let minDist = 999;
        for (const other of this.fighters) {
          if (!other.alive || other.id === f.id) continue;
          const d = Math.hypot(other.x - sp.x, other.z - sp.z);
          if (d < minDist) minDist = d;
        }
        if (minDist > bestScore) {
          bestScore = minDist;
          bestSpawn = sp;
        }
      }
      spawnX = bestSpawn.x;
      spawnZ = bestSpawn.z;
    }

    f.alive = true;
    f.soulShiftTimer=0;f.soulShiftCooldown=Math.max(4,f.soulShiftCooldown);
    f.x = spawnX;
    f.y = 0;
    f.z = spawnZ;
    f.vx = 0;
    f.vz = 0;
    f.vy = 0;
    f.hp = f.maxHp;
    Object.assign(f,{patchPoints:0,patchScanTimes:{},patchNerf:0,patchGuard:0,dustGauge:0,mtSkillHold:0,mtUltHold:0,mtCombo:0,mtComboTimer:0,mtLastTrap:""});
    Object.assign(f,{bugGauge:0,bugDup:0,bugAnchorTimer:0,bugUltTimer:0,bugUltTick:0,bugUltCount:0,bugUltHits:{}});
    Object.assign(f, {voltEnergy:50,voltHold:0,voltOverdrive:0,voltLock:0,voltCombo:0,voltLinks:[],voltLinkTime:0,voltLinkTick:0});
    f.reiBattery = REI_BATTERY_MAX;
    if (f.characterId === 'lightbearer') {
      f.lbGuardCooldown = 0;
      f.lbLanternHp = f.lbLanternMaxHp;
      f.lbLanternBroken = false;
      f.lbLanternRestoreTimer = 0;
      f.lbLanternDeployed = false;
      f.lbLanternRecalling = false;
      f.lbLanternX = spawnX;
      f.lbLanternZ = spawnZ;
      f.lbLuminance = Math.max(60, f.lbLuminance);
      f.lbLowHpQuoted = false;
      f.lbShardsCollected = 0;
    }
    f.imagination = f.maxImagination;
    f.invulnTimer = 2.0;
    f.stunTimer = 0;
    f.stunImmunityTimer = 0;
    f.positionControlImmunityTimer = 0;
    f.pullTimer = 0;
    f.pullDuration = 0;
    f.pullLastT = 0;
    f.kbVx = 0;
    f.kbVz = 0;
    f.kbRecentHits = 0;
    f.kbDiminishTimer = 0;
    f.slowTimer = 0;
    f.slowFactor = 0.55;
    f.rangedAttackSlowTimer = 0;
    f.normalFatigueStacks = 0;
    f.normalFatigueIdleTimer = 0;
    f.deflectCooldown = 0;
    f.cattiaWaveCd = 0;
    f.nextAttackAllowedTime = 0;
    f.attackCooldown = 0;
    f.recentHitAttackIds.clear();
    f.combatLockTimer = 0;
    f.lastHitBy = null;

    if (f.isPlayer) {
      if (f.characterId === 'lightbearer') {
        this.emitLightbearerMetaLine(f, LIGHTBEARER_META_LINES.respawn, true);
      } else {
        this.emitBanter(f, 'respawn', true);
      }
    }
  }

  // ---- Character-specific helpers for UNKNOWN, NULL, MIRROR, CLICK ----

  private returnUnknownSoul(f: FighterState, reason: 'timeout' | 'defeated' | 'ko'): void {
    this.summons = this.summons.filter((s) => !(s.ownerId === f.id && s.kind === 'unknown_soul'));
    f.unknownSeparatedTimer = 0;
    f.unknownState =
      f.unknownPossessedTimer > 0 ? 'POSSESSED' : f.imaginationReleased ? 'DREAM_LEAK' : 'NORMAL';
    // Skill 2 cooldown starts ONLY once the soul returns to UNKNOWN's body
    f.skill2PendingCd = false;
    f.skill2Cooldown = WEAPONS.enigma.combat.skill2Cooldown;

    if (reason !== 'ko') {
      this.emit('skill', { fighterId: f.id, weaponId: f.weaponId, slot: 2, x: f.x, z: f.z, color: 0x3b82f6 });
      if (f.isPlayer) {
        if (reason === 'defeated') {
          this.emitCustomBanter(f, '「……戻ってきちゃった。」', '「チッ、押し戻されたか……！」', '#3b82f6', true);
        } else {
          this.emitCustomBanter(f, '「なんで戻ってくるんだよ！！」', '', '#3b82f6', true);
        }
      }
    }
  }

  private damageSummon(
    s: SummonEntity,
    attacker: FighterState | null,
    damage: number,
    color: number,
    isHeavy = false
  ): void {
    if (s.hp <= 0) return;
    if (attacker && attacker.characterId === 'crusher') {
      this.advanceCrusherAnalysis(attacker, s.id);
    }
    s.hp = Math.max(0, s.hp - damage);
    this.emit('hit', {
      x: s.x,
      y: 1.0,
      z: s.z,
      damage,
      color,
      isHeavy,
      targetId: s.id,
      attackerId: attacker?.id ?? '',
    });
    if (s.hp <= 0 && attacker && attacker.characterId === 'crusher') {
      this.onCrusherPartDestroyed(attacker, 12, 16);
    }
    if (s.kind === 'unknown_soul' && s.hp <= 0) {
      const owner = this.fighters.find((f) => f.id === s.ownerId);
      if (owner && owner.alive && owner.unknownSeparatedTimer > 0) {
        this.returnUnknownSoul(owner, 'defeated');
      } else {
        this.summons = this.summons.filter((item) => item.id !== s.id);
      }
    }
  }

  private fireUnknownOverwriteBeam(f: FighterState): void {
    const enh = f.unknownCannonEnhanced;
    const dmg = enh ? 38 : 28;
    const rad = enh ? 1.1 : 0.85;
    const atkId = `ubeam_${this.nextAttackId++}`;
    this.spawnProjectile(
      f,
      'unknown_beam',
      f.unknownCannonDirX,
      f.unknownCannonDirZ,
      34,
      rad,
      dmg,
      enh ? 15.0 : 10.0,
      0.68,
      true,
      false,
      enh ? 0xef4444 : 0x991b1b,
      atkId,
      false,
      0,
      { slowDuration: 2.0, slowFactor: 0.7 } // 30% slow for 2s
    );
    this.cameraShake = Math.max(this.cameraShake, enh ? 0.42 : 0.24);
  }

  private consumeNullFatigue(f: FighterState, key: NullFatigueKey): number {
    const mult = getNullFatigueMultiplier(f.nullFatigue[key]);
    f.nullFatigue[key] = Math.min(5, f.nullFatigue[key] + 1);
    f.nullFatigueDelay[key] = hasSoul(f,'nullfatigue')?1.2:1.8;
    return mult;
  }

  private updateNullUltCombo(f: FighterState, dt: number): void {
    f.nullUltComboTimer = Math.max(0, f.nullUltComboTimer - dt);
    const elapsedInCombo = 1.35 - f.nullUltComboTimer;
    const targetStep = Math.min(5, Math.floor(elapsedInCombo / 0.26) + 1);

    while (f.nullUltComboStep < targetStep && f.nullUltComboStep < 5) {
      const step = f.nullUltComboStep;
      f.nullUltComboStep++;
      const atkId = `nult_${this.nextAttackId++}_${step}`;
      f.attackAnimTimer = 0.24;

      if (step === 0) {
        // 1. 剣斬撃 (Blade Slash)
        f.nullManifestKind = 'blade';
        f.nullManifestTimer = 0.28;
        this.performMeleeArc(f, 4.8, 2.3, 18, 8.0, 0xf8fafc, false, atkId, 'normal');
      } else if (step === 1) {
        // 2. 盾突進 (Shield Bash)
        f.nullManifestKind = 'shield';
        f.nullManifestTimer = 0.28;
        f.vx += f.facingX * 14;
        f.vz += f.facingZ * 14;
        this.performMeleeArc(f, 3.8, 1.8, 18, 12.0, 0xe2e8f0, true, atkId, 'normal');
      } else if (step === 2) {
        // 3. 弾 (3-Way White Shots)
        f.nullManifestKind = 'shot';
        f.nullManifestTimer = 0.28;
        const base = Math.atan2(f.facingZ, f.facingX);
        for (const off of [-0.18, 0, 0.18]) {
          const a = base + off;
          this.spawnProjectile(
            f, 'null_shot', Math.cos(a), Math.sin(a), 28, 0.48, 16, 7.0, 0.75, true, true, 0xf8fafc, atkId, false
          );
        }
      } else if (step === 3) {
        // 4. 翼移動攻撃 (Wing Lunge Strike)
        f.nullManifestKind = 'wing';
        f.nullManifestTimer = 0.28;
        f.vx += f.facingX * 18;
        f.vz += f.facingZ * 18;
        this.performMeleeArc(f, 4.4, 2.1, 20, 10.0, 0xf8fafc, true, atkId, 'normal');
      } else if (step === 4) {
        // 5. 巨大拳フィニッシュ (Giant Fist Finisher)
        f.nullManifestKind = 'fist';
        f.nullManifestTimer = 0.42;
        this.performMeleeArc(f, 5.2, 2.5, 34, 22.0, 0xffffff, true, atkId, 'ult');
        this.cameraShake = Math.max(this.cameraShake, 0.55);
      }
    }
  }

  public findBestMirrorClone(owner: FighterState): SummonEntity | null {
    let best: SummonEntity | null = null;
    let bestScore = -Infinity;
    for (const s of this.summons) {
      if (s.ownerId !== owner.id || s.kind !== 'mirror_clone') continue;
      const dx = s.x - owner.x;
      const dz = s.z - owner.z;
      const dist = Math.hypot(dx, dz) || 1;
      const dot = (dx / dist) * owner.facingX + (dz / dist) * owner.facingZ;
      const score = dot * 10 - dist * 0.15;
      if (score > bestScore) {
        bestScore = score;
        best = s;
      }
    }
    return best;
  }

  public findDragTarget(owner: FighterState, dirX: number, dirZ: number): FighterState | null {
    const cursorX = this.clampArena(owner.x + dirX * 6.5);
    const cursorZ = this.clampArena(owner.z + dirZ * 6.5);
    let best: FighterState | null = null;
    let bestDist = 4.2;
    for (const other of this.fighters) {
      if (!other.alive || other.id === owner.id) continue;
      const dToOwner = Math.hypot(other.x - owner.x, other.z - owner.z);
      if (dToOwner > 10.5) continue;
      const dToCursor = Math.hypot(other.x - cursorX, other.z - cursorZ);
      if (dToCursor < bestDist) {
        bestDist = dToCursor;
        best = other;
      }
    }
    return best;
  }

  private openClickContextMenu(f: FighterState): void {
    // Toggle off without consuming CT or Imagination if already open
    if (f.clickMenuTimer > 0) {
      f.clickMenuTimer = 0;
      return;
    }
    const enemy = this.findDragTarget(f, f.facingX, f.facingZ);
    const cursorX = this.clampArena(f.x + f.facingX * 5.8);
    const cursorZ = this.clampArena(f.z + f.facingZ * 5.8);
    if (enemy && enemy.team !== f.team) {
      f.clickMenuContext = 'enemy';
      f.clickMenuTargetId = enemy.id;
      f.clickMenuTargetX = enemy.x;
      f.clickMenuTargetZ = enemy.z;
    } else {
      // Check for nearby movable wall/window or static obstacle at cursor
      const wall = this.walls.find((w) => Math.hypot(w.x - cursorX, w.z - cursorZ) <= 3.6);
      const staticOb = this.getStaticObstacles().find(
        (ob) => Math.hypot(ob.x - cursorX, ob.z - cursorZ) <= Math.max(ob.w, ob.d) * 0.5 + 2.4
      );
      if (wall) {
        f.clickMenuContext = 'terrain';
        f.clickMenuTargetId = wall.id;
        f.clickMenuTargetX = wall.x;
        f.clickMenuTargetZ = wall.z;
      } else if (staticOb) {
        f.clickMenuContext = 'terrain';
        f.clickMenuTargetId = `ob_${staticOb.id}`;
        f.clickMenuTargetX = staticOb.x;
        f.clickMenuTargetZ = staticOb.z;
      } else {
        f.clickMenuContext = 'self';
        f.clickMenuTargetId = f.id;
        f.clickMenuTargetX = f.x;
        f.clickMenuTargetZ = f.z;
      }
    }
    f.clickMenuTimer = 3.0;
  }

  private addClickClipboardItem(f: FighterState, item: ClickClipboardItem): void {
    const maxSlots = f.imaginationReleased ? 5 : 3;
    if (f.clickClipboard.length >= maxSlots) {
      f.clickClipboard.shift();
    }
    f.clickClipboard.push(item);
    f.clickActiveSlot = Math.max(0, f.clickClipboard.length - 1);
  }

  private executeClickMenuChoice(f: FighterState, choice: ClickMenuOption): void {
    if (choice === 'cancel') return;
    const w = WEAPONS.mouse;
    const atkId = `cmenu_${this.nextAttackId++}`;

    // PASTE from terrain menu shares Skill 2 PASTE logic & CT directly!
    if (choice === 'paste_terrain') {
      if (this.canUseSkill2(f)) {
        this.executeSkill2(f);
      }
      return;
    }

    const cost = getEffectiveImagCost(f, w.combat.skill1Imagination);
    if (f.imagination < cost) return;
    f.imagination = Math.max(0, f.imagination - cost);
    f.skill1Cooldown = Math.max(MIN_SKILL_COOLDOWN, w.combat.skill1Cooldown);
    f.skillGlowTimer = 0.75;
    this.emit('skill', { fighterId: f.id, weaponId: 'mouse', slot: 1, x: f.x, z: f.z, color: 0x22d3ee });

    if (choice === 'drag') {
      const target =
        this.fighters.find((ft) => ft.id === f.clickMenuTargetId && ft.alive && ft.team !== f.team) ??
        this.findDragTarget(f, f.facingX, f.facingZ);
      if (target && target.team !== f.team) {
        const immune =
          target.invulnTimer > 0 ||
          target.rideTimer > 0 ||
          target.nullWingTimer > 0 ||
          target.clickShieldTimer > 0 ||
          target.positionControlImmunityTimer > 0;
        if (!immune) {
          const dx = f.x - target.x;
          const dz = f.z - target.z;
          const dist = Math.hypot(dx, dz) || 1;
          const basePullDist = Math.min(4.0, Math.max(0.8, dist - 1.4));
          const pullDist = target.constTitanTimer > 0 ? basePullDist * 0.45 : basePullDist;
          const rawX = target.x + (dx / dist) * pullDist;
          const rawZ = target.z + (dz / dist) * pullDist;
          let hitWall = false;
          const checkSteps = 8;
          for (let s = 1; s <= checkSteps; s++) {
            const frac = s / checkSteps;
            const sx = target.x + (dx / dist) * pullDist * frac;
            const sz = target.z + (dz / dist) * pullDist * frac;
            if (
              Math.abs(sx) > ARENA_HALF_SIZE - target.radius ||
              Math.abs(sz) > ARENA_HALF_SIZE - target.radius ||
              (!this.isPointInEditorCut(sx, sz) &&
                (this.pointHitsStaticObstacle(sx, sz, target.radius) ||
                  this.pointHitsAnyEnemyWall(sx, sz, target.radius, target.id)))
            ) {
              hitWall = true;
              break;
            }
          }
          const dmg = 10 + (hitWall ? 8 : 0);
          const landed = this.applyDamage(target, f, dmg, 0, 0, hitWall ? 0xfacc15 : 0x22d3ee, hitWall, {
            attackId: atkId,
            hitStopTier: hitWall ? 'normal' : 'light',
          });
          if (landed) {
            this.startSmoothPull(target, rawX, rawZ, {
              duration: Math.max(0.24, Math.min(0.36, 0.18 + pullDist * 0.042)),
              ignoreTitan: true,
              ignorePositionControlImmunity: true,
              immunityDuration: 2.5,
              afterHit: true,
            });
          }
          this.emit('slash', {
            x: this.clampArena(rawX),
            z: this.clampArena(rawZ),
            angle: Math.atan2(dz, dx),
            radius: 2.2,
            arc: Math.PI * 2,
            color: hitWall ? 0xfacc15 : 0xa3e635,
            weaponId: 'mouse',
            isHeavy: hitWall,
          });
        }
      }
    } else if (choice === 'copy_enemy') {
      const target =
        this.fighters.find((ft) => ft.id === f.clickMenuTargetId && ft.alive && ft.team !== f.team) ??
        this.findDragTarget(f, f.facingX, f.facingZ);
      const src = target?.lastNormalAttack ?? f.lastNormalAttack;
      if (target && src) {
        const wDef = WEAPONS[src.weaponId];
        this.addClickClipboardItem(f, {
          id: `clip_${this.nextEntityId++}`,
          kind: 'attack',
          name: `${wDef.enName} 60%`,
          icon: src.kind === 'melee_arc' ? '⚔' : '⚡',
          color: src.color,
          sourceWeaponId: src.weaponId,
          sourceCharId: src.charId,
          attackDamage: Math.max(4, Math.round(src.damage * (hasSoul(f,'clipower')?.72:.6))),
          attackSpeed: src.speed || 24,
          attackRange: src.range || 14,
          attackKind: src.kind,
        });
        this.emit('reflect', { x: target.x, z: target.z, color: 0x22d3ee });
      }
    } else if (choice === 'cut') {
      const target =
        this.fighters.find((ft) => ft.id === f.clickMenuTargetId && ft.alive && ft.team !== f.team) ??
        this.findDragTarget(f, f.facingX, f.facingZ);
      if (target && target.team !== f.team) {
        const wasSelected = target.clickSelectedTimer > 0;
        target.clickSelectedTimer = 0;
        const dmg = 20 + (wasSelected ? 6 : 0);
        this.applyDamage(target, f, dmg, f.facingX * 9, f.facingZ * 9, 0xa3e635, true, {
          attackId: atkId,
          hitStopTier: 'normal',
        });
        this.emit('slash', {
          x: target.x,
          z: target.z,
          angle: Math.atan2(f.facingZ, f.facingX),
          radius: 2.6,
          arc: 2.0,
          color: 0xa3e635,
          weaponId: 'mouse',
          isHeavy: true,
        });
      }
    } else if (choice === 'undo') {
      // UNDO: return to safe position from ~2s ago (NO HP / energy / CT rewind)
      let sample = f.clickUndoHistory[0];
      const targetTime = this.elapsed - 2.0;
      for (const h of f.clickUndoHistory) {
        if (h.t <= targetTime) sample = h;
      }
      if (sample) {
        const safe = this.findSafePoint(sample.x, sample.z, f.radius);
        this.emit('dash', { fighterId: f.id, x: f.x, z: f.z, dirX: f.facingX, dirZ: f.facingZ, color: 0x22d3ee });
        f.x = safe.x;
        f.z = safe.z;
        f.invulnTimer = Math.max(f.invulnTimer, 0.25);
        this.emit('dash', { fighterId: f.id, x: f.x, z: f.z, dirX: f.facingX, dirZ: f.facingZ, color: 0xa3e635 });
      }
    } else if (choice === 'protect') {
      // PROTECT: 20% max HP shield for 4s
      f.clickShieldTimer = 4.0;
      f.clickShieldHp = Math.max(20, Math.round(f.maxHp * 0.2));
      this.emit('reflect', { x: f.x, z: f.z, color: 0x22d3ee });
    } else if (choice === 'refresh') {
      // REFRESH: +15 Imagination, -2s Skill 2 CT
      f.imagination = Math.min(f.maxImagination, f.imagination + 15);
      f.skill2Cooldown = Math.max(0, f.skill2Cooldown - 2.0);
      this.emit('pickup', { x: f.x, z: f.z, effect: 'speed' });
    } else if (choice === 'copy_terrain') {
      const wall = this.walls.find((wl) => wl.id === f.clickMenuTargetId);
      if (wall) {
        this.addClickClipboardItem(f, {
          id: `clip_${this.nextEntityId++}`,
          kind: wall.isDesktopWindow ? 'window' : 'obstacle',
          name: wall.isDesktopWindow ? 'WINDOW' : 'OBSTACLE',
          icon: wall.isDesktopWindow ? '🪟' : '🧱',
          color: wall.color,
          width: Math.min(4.2, wall.width),
          depth: Math.min(1.4, wall.depth),
          hp: Math.min(80, wall.maxHp),
          appKind: wall.desktopAppKind,
        });
      } else {
        this.addClickClipboardItem(f, {
          id: `clip_${this.nextEntityId++}`,
          kind: 'obstacle',
          name: 'COVER BLOCK',
          icon: '🧱',
          color: 0x22d3ee,
          width: 3.4,
          depth: 1.0,
          hp: 65,
        });
      }
      this.emit('reflect', { x: f.clickMenuTargetX, z: f.clickMenuTargetZ, color: 0xa3e635 });
    } else if (choice === 'move_terrain') {
      const wall =
        this.walls.find((wl) => wl.id === f.clickMenuTargetId) ??
        this.walls.find((wl) => wl.ownerId === f.id && (wl.isDesktopWindow || wl.isPastedObject));
      if (wall) {
        const destX = this.clampArena(f.x + f.facingX * 5.2);
        const destZ = this.clampArena(f.z + f.facingZ * 5.2);
        if (this.isSafeDesktopWindowSpot(destX, destZ, wall.width, f.id)) {
          wall.x = destX;
          wall.z = destZ;
          wall.angle = Math.atan2(f.facingX, f.facingZ);
          this.emit('reflect', { x: destX, z: destZ, color: 0x22d3ee });
        }
      }
    }
  }

  private executeClickPaste(f: FighterState, attackId: string): void {
    const slotIdx = Math.min(f.clickActiveSlot, Math.max(0, f.clickClipboard.length - 1));
    const item = f.clickClipboard[slotIdx];
    if (!item) {
      // Empty clipboard: fire a crisp Giant Cursor Shot (18 dmg)
      this.spawnProjectile(
        f,
        'click_heavy',
        f.facingX,
        f.facingZ,
        24.0,
        0.55,
        18,
        8.5,
        0.75,
        false,
        true,
        0x22d3ee,
        attackId,
        false,
        0,
        { isCopiedAttack: true }
      );
      return;
    }

    // Consume active clipboard slot
    f.clickClipboard.splice(slotIdx, 1);
    f.clickActiveSlot = Math.max(0, Math.min(f.clickActiveSlot, f.clickClipboard.length - 1));

    if (item.kind === 'attack') {
      const dmg = Math.max(4, item.attackDamage ?? 10);
      if (item.attackKind === 'melee_arc') {
        this.performMeleeArc(f, item.attackRange ?? 4.0, 1.9, dmg, 8.0, item.color, false, `${attackId}_paste`, 'normal');
      } else {
        const pKind = item.attackKind ?? 'click_dart';
        const spd = item.attackSpeed ?? 24;
        const life = Math.max(0.45, Math.min(0.9, (item.attackRange ?? 14) / Math.max(10, spd)));
        this.spawnProjectile(
          f,
          pKind,
          f.facingX,
          f.facingZ,
          spd,
          0.44,
          dmg,
          6.5,
          life,
          false,
          true,
          item.color,
          `${attackId}_paste`,
          false,
          0,
          { isCopiedAttack: true }
        );
      }
    } else if (item.kind === 'obstacle' || item.kind === 'window') {
      // Cap max 3 pasted objects at once
      const existingPasted = this.walls.filter((wl) => wl.ownerId === f.id && wl.isPastedObject);
      if (existingPasted.length >= 3) {
        const oldestIdx = this.walls.indexOf(existingPasted[0]);
        if (oldestIdx >= 0) this.walls.splice(oldestIdx, 1);
      }
      const wx = this.clampArena(f.x + f.facingX * 4.6);
      const wz = this.clampArena(f.z + f.facingZ * 4.6);
      const safe = this.findSafePoint(wx, wz, 0.9);
      this.walls.push({
        id: `wall_${this.nextEntityId++}`,
        ownerId: f.id,
        x: safe.x,
        z: safe.z,
        angle: Math.atan2(f.facingX, f.facingZ),
        width: item.width ?? 3.4,
        depth: item.depth ?? 0.9,
        hp: item.hp ?? 65,
        maxHp: item.hp ?? 65,
        life: hasSoul(f,'cliwall')?11:8,
        maxLife: hasSoul(f,'cliwall')?11:8,
        color: item.color,
        isDesktopWindow: item.kind === 'window',
        isPastedObject: true,
        desktopAppKind: item.appKind,
      });
      this.emit('reflect', { x: safe.x, z: safe.z, color: item.color });
    }
  }

  private launchClickDesktopApp(f: FighterState, app: ClickDesktopAppKind): void {
    if (!f.imaginationReleased || f.characterId !== 'click') return;
    f.clickDesktopAppCd = 0.45;
    const curWindows = this.walls.filter((w) => w.ownerId === f.id && w.isDesktopWindow);

    if (app === 'error') {
      // ERROR.EXE: warning zone at aim spot -> explodes after 0.6s
      const dist = this.resolveCastDist(f, 6.8, 1.5, 9.5);
      const ex = this.clampArena(f.x + f.facingX * dist);
      const ez = this.clampArena(f.z + f.facingZ * dist);
      this.zones.push({
        id: `zone_${this.nextEntityId++}`,
        ownerId: f.id,
        kind: 'click_error_exe',
        x: ex,
        z: ez,
        dirX: f.facingX,
        dirZ: f.facingZ,
        radius: 3.1,
        life: 0.6,
        maxLife: 0.6,
        tickTimer: 0,
        phase: 0,
        color: 0xef4444,
      });
      return;
    }

    if (app === 'portal') {
      // PORTAL: links 2 windows (uses 2 window slots; trims oldest if > 2)
      while (this.walls.filter((w) => w.ownerId === f.id && w.isDesktopWindow).length > 2) {
        const oldest = this.walls.find((w) => w.ownerId === f.id && w.isDesktopWindow);
        if (!oldest) break;
        this.walls.splice(this.walls.indexOf(oldest), 1);
      }
      const p1 = this.findSafePoint(f.x + f.facingX * 2.4, f.z + f.facingZ * 2.4, 0.8);
      const p2 = this.findSafePoint(f.x + f.facingX * 9.5, f.z + f.facingZ * 9.5, 0.8);
      const id1 = `wall_${this.nextEntityId++}`;
      const id2 = `wall_${this.nextEntityId++}`;
      const life = Math.max(2.0, f.releaseTimer);
      this.walls.push(
        {
          id: id1,
          ownerId: f.id,
          x: p1.x,
          z: p1.z,
          angle: Math.atan2(f.facingX, f.facingZ),
          width: 2.2,
          depth: 0.6,
          hp: 65,
          maxHp: 65,
          life,
          maxLife: 15.0,
          color: 0x38bdf8,
          isDesktopWindow: true,
          desktopAppKind: 'portal',
          portalPairId: id2,
        },
        {
          id: id2,
          ownerId: f.id,
          x: p2.x,
          z: p2.z,
          angle: Math.atan2(f.facingX, f.facingZ),
          width: 2.2,
          depth: 0.6,
          hp: 65,
          maxHp: 65,
          life,
          maxLife: 15.0,
          color: 0x38bdf8,
          isDesktopWindow: true,
          desktopAppKind: 'portal',
          portalPairId: id1,
        }
      );
      this.emit('reflect', { x: p1.x, z: p1.z, color: 0x38bdf8 });
      return;
    }

    // Single-window apps: FIREWALL, TERMINAL, RECOVERY, RECYCLE BIN (max 4 windows total)
    if (curWindows.length >= 4) {
      const oldestIdx = this.walls.indexOf(curWindows[0]);
      if (oldestIdx >= 0) this.walls.splice(oldestIdx, 1);
    }
    const wx = this.clampArena(f.x + f.facingX * 4.5);
    const wz = this.clampArena(f.z + f.facingZ * 4.5);
    const safe = this.findSafePoint(wx, wz, 0.9);
    const colorMap: Record<ClickDesktopAppKind, number> = {
      firewall: 0x22d3ee,
      error: 0xef4444,
      terminal: 0xa3e635,
      recovery: 0x4ade80,
      portal: 0x38bdf8,
      recycle: 0xc084fc,
    };
    this.walls.push({
      id: `wall_${this.nextEntityId++}`,
      ownerId: f.id,
      x: safe.x,
      z: safe.z,
      angle: Math.atan2(f.facingX, f.facingZ),
      width: app === 'firewall' ? 4.2 : 2.8,
      depth: 0.75,
      hp: app === 'firewall' ? 95 : 65,
      maxHp: app === 'firewall' ? 95 : 65,
      life: Math.max(2.0, f.releaseTimer),
      maxLife: 15.0,
      color: colorMap[app],
      isDesktopWindow: true,
      desktopAppKind: app,
      appTickTimer: 0.3,
    });
    this.emit('reflect', { x: safe.x, z: safe.z, color: colorMap[app] });
  }

  private openClickTaskManager(f: FighterState): void {
    if (f.clickTaskTimer > 0) {
      f.clickTaskTimer = 0;
      return;
    }
    const dist = this.resolveCastDist(f, 5.5, 1.0, 9.0);
    f.clickTaskCenterX = this.clampArena(f.x + f.facingX * dist);
    f.clickTaskCenterZ = this.clampArena(f.z + f.facingZ * dist);
    f.clickTaskTimer = 3.0;
  }

  private executeClickTaskChoice(f: FighterState, choice: ClickTaskOption): void {
    if (choice === 'cancel') return;
    const w = WEAPONS.mouse;
    f.ultGauge = 0;
    f.ultPendingCd = false;
    f.ultCooldown = getWeaponUltCooldown('mouse');
    f.skillGlowTimer = 1.6;
    f.invulnTimer = Math.max(f.invulnTimer, 0.5);
    f.combatLockTimer = Math.max(f.combatLockTimer, 2.5);
    this.cameraShake = Math.max(this.cameraShake, 0.55);

    this.emit('ult', {
      fighterName: f.name,
      soulName: w.soul.name,
      ultName: `TASK MANAGER: ${choice.toUpperCase()}.exe`,
      weaponName: w.name,
      color: w.color,
      isPlayer: f.isPlayer,
      x: f.x,
      z: f.z,
    });
    this.emitBanter(f, 'ult', true);

    this.zones.push({
      id: `zone_${this.nextEntityId++}`,
      ownerId: f.id,
      kind: 'click_task_telegraph',
      x: f.clickTaskCenterX,
      z: f.clickTaskCenterZ,
      dirX: f.facingX,
      dirZ: f.facingZ,
      radius: 6.5,
      life: 0.45,
      maxLife: 0.45,
      tickTimer: 0,
      phase: 0,
      color: 0x22d3ee,
      taskOption: choice,
    });
  }

  private spawnClickDesktopWindows(f: FighterState, count: number): void {
    const existing = this.walls.filter((w) => w.ownerId === f.id && w.isDesktopWindow).length;
    const toSpawn = Math.min(count, Math.max(0, 4 - existing));
    for (let i = 0; i < toSpawn; i++) {
      const lat = toSpawn === 2 ? (i === 0 ? -2.8 : 2.8) : 0;
      const wx = this.clampArena(f.x + f.facingX * 4.8 - f.facingZ * lat);
      const wz = this.clampArena(f.z + f.facingZ * 4.8 + f.facingX * lat);
      if (!this.isSafeDesktopWindowSpot(wx, wz, 3.6, f.id)) continue;
      this.walls.push({
        id: `wall_${this.nextEntityId++}`,
        ownerId: f.id,
        x: wx,
        z: wz,
        angle: Math.atan2(f.facingX, f.facingZ),
        width: 3.6,
        depth: 0.7,
        hp: 85,
        maxHp: 85,
        life: f.releaseTimer > 0 ? f.releaseTimer : 15.0,
        maxLife: 15.0,
        color: 0x22d3ee,
        isDesktopWindow: true,
        desktopAppKind: 'firewall',
      });
    }
  }

  private isSafeDesktopWindowSpot(x: number, z: number, width: number, ownerId: string): boolean {
    // Disallow overlapping any fighter or completely enclosing an enemy
    for (const f of this.fighters) {
      if (!f.alive) continue;
      if (Math.hypot(f.x - x, f.z - z) < f.radius + width * 0.45) return false;
      // Prevent placing 3rd wall too tightly around an enemy already near 2 desktop windows
      if (f.id !== ownerId) {
        let nearWins = 0;
        for (const w of this.walls) {
          if (w.isDesktopWindow && Math.hypot(f.x - w.x, f.z - w.z) < 3.6) nearWins++;
        }
        if (nearWins >= 2 && Math.hypot(f.x - x, f.z - z) < 3.6) return false;
      }
    }
    return true;
  }

  private findSafePoint(tx: number, tz: number, radius: number): { x: number; z: number } {
    let x = this.clampArena(tx);
    let z = this.clampArena(tz);
    for (let iter = 0; iter < 3; iter++) {
      for (const ob of this.getStaticObstacles()) {
        const halfW = ob.w * 0.5;
        const halfD = ob.d * 0.5;
        const cx = Math.max(ob.x - halfW, Math.min(x, ob.x + halfW));
        const cz = Math.max(ob.z - halfD, Math.min(z, ob.z + halfD));
        const dx = x - cx;
        const dz = z - cz;
        const dSq = dx * dx + dz * dz;
        if (dSq < radius * radius) {
          const d = Math.sqrt(dSq);
          if (d > 0.001) {
            x += (dx / d) * (radius - d + 0.05);
            z += (dz / d) * (radius - d + 0.05);
          } else {
            x += radius + 0.2;
          }
        }
      }
      x = this.clampArena(x);
      z = this.clampArena(z);
    }
    return { x, z };
  }

  // =========================================================================
  // REI — GAME SYSTEM 2.0 (COMBO CLOCK 2.0 / 6 GAME APPS / INVENTORY / GAME WORLD 2.0 / DEBUG MODE)
  // =========================================================================

  private registerReiComboHit(f: FighterState, attackId: string): void {
    if (f.characterId !== 'rei' || !f.alive) return;
    // Prevent multi-hit / DoT / sub-app / turret spam from inflating combo
    if (
      attackId.startsWith('rei_sub_') ||
      attackId.startsWith('rei_turret_') ||
      attackId.startsWith('rei_rwave_') ||
      attackId.startsWith('rei_aw_')
    ) {
      return;
    }
    const baseAttackKey = attackId.replace(/_\d+$/, '');
    if (f.reiComboGainCd > 0 && baseAttackKey === f.reiComboLastAttackId) return;
    if (f.reiComboGainCd > 0.08) return;

    f.reiComboLastAttackId = baseAttackKey;
    f.reiComboGainCd = 0.18;
    f.reiComboCount++;
    f.reiComboTimer = hasSoul(f,'reicombo')?7:5;
    f.passiveBuffTimer = Math.max(f.passiveBuffTimer, 5.0);

    // 15 COMBO (once per streak): -2s Skill 1 remaining CD
    if (f.reiComboCount >= 15 && (f.reiComboMilestones & 1) === 0) {
      f.reiComboMilestones |= 1;
      f.skill1Cooldown = Math.max(0, f.skill1Cooldown - 2.0);
      f.skillGlowTimer = Math.max(f.skillGlowTimer, 0.35);
    }
    // 20 COMBO (once per streak): +25% next charge attack damage
    if (f.reiComboCount >= (hasSoul(f,'reimile')?16:20) && (f.reiComboMilestones & 2) === 0) {
      f.reiComboMilestones |= 2;
      f.reiChargeBonusReady = true;
      f.skillGlowTimer = Math.max(f.skillGlowTimer, 0.4);
    }
    // 30 COMBO (once per streak): bonus item box
    if (f.reiComboCount >= 30 && (f.reiComboMilestones & 4) === 0) {
      f.reiComboMilestones |= 4;
      this.grantReiRandomItem(f);
      f.skillGlowTimer = Math.max(f.skillGlowTimer, 0.45);
    }
  }

  private grantReiRandomItem(f: FighterState): void {
    if (f.reiInventory.length >= 3) return;
    const item = REI_INVENTORY_ITEMS[Math.floor(Math.random() * REI_INVENTORY_ITEMS.length)];
    f.reiInventory.push(item);
    if (f.reiSelectedItemSlot >= f.reiInventory.length) {
      f.reiSelectedItemSlot = Math.max(0, f.reiInventory.length - 1);
    }
    this.emit('pickup', { x: f.x, z: f.z, effect: 'speed' });
  }

  private switchReiApp(f: FighterState, app: ReiGameApp): boolean {
    if (f.reiActiveApp === app || f.reiAppSwitchCd > 0) return false;
    const switchCost=REI_BATTERY_COST_APP_SWITCH*(hasSoul(f,'reiapp')?.5:1);
    if (f.reiBattery < switchCost) return false;
    f.reiBattery = Math.max(0, f.reiBattery - switchCost);
    f.reiActiveApp = app;
    f.reiAppSwitchCd = 2.0; // 2s shared switch limit; never resets attack/skill/ult CDs or combo!
    f.reiMorphAnimTimer = 0.45;
    if (f.reiSubApp === app) {
      f.reiSubApp = pickDefaultReiSubApp(app);
    }
    f.reiAppMenuOpen = false;
    f.reiPuzzleUiOpen = false;
    this.emit('switch', { fighterId: f.id, weaponId: 'phone' });
    return true;
  }

  private stepReiGameSystem2(f: FighterState, rawInp: FighterInput, dt: number): void {
    // Smartphone BATTERY system (0..100%): Dual-app DEBUG MODE drains 4%/s; non-attacking recharges +5%/s
    if (f.alive) {
      const dualAppActive = f.imaginationReleased && f.reiSubApp !== null;
      const isAttacking =
        f.attackAnimTimer > 0 ||
        f.isCharging ||
        f.reiActionDashTimer > 0 ||
        f.reiGroundPoundTimer > 0 ||
        f.reiRhythmBurstLeft > 0;
      if (dualAppActive) {
        f.reiBattery = Math.max(0, f.reiBattery - REI_BATTERY_DRAIN_DEBUG_PER_SEC * dt);
        if (f.reiBattery <= 0) {
          this.deactivateRelease(f, false);
        }
      } else if (!isAttacking) {
        f.reiBattery = Math.min(REI_BATTERY_MAX, f.reiBattery + REI_BATTERY_RECHARGE_PER_SEC * dt);
      }
    }

    // Decrement timers
    if (f.reiAppSwitchCd > 0) f.reiAppSwitchCd = Math.max(0, f.reiAppSwitchCd - dt);
    if (f.reiMorphAnimTimer > 0) f.reiMorphAnimTimer = Math.max(0, f.reiMorphAnimTimer - dt);
    if (f.reiComboGainCd > 0) f.reiComboGainCd = Math.max(0, f.reiComboGainCd - dt);
    if (f.reiActionComboResetTimer > 0) {
      f.reiActionComboResetTimer = Math.max(0, f.reiActionComboResetTimer - dt);
      if (f.reiActionComboResetTimer <= 0) f.reiActionComboStep = 0;
    }
    if (f.reiShieldTimer > 0) {
      f.reiShieldTimer = Math.max(0, f.reiShieldTimer - dt);
      if (f.reiShieldTimer <= 0) f.reiShieldHp = 0;
    } else {
      f.reiShieldHp = 0;
    }
    if (f.reiRhythmRatingTimer > 0) {
      f.reiRhythmRatingTimer = Math.max(0, f.reiRhythmRatingTimer - dt);
      if (f.reiRhythmRatingTimer <= 0) f.reiRhythmLastRating = '';
    }
    if (f.reiSpeedItemTimer > 0) f.reiSpeedItemTimer = Math.max(0, f.reiSpeedItemTimer - dt);
    if (f.reiPowerItemTimer > 0) f.reiPowerItemTimer = Math.max(0, f.reiPowerItemTimer - dt);
    if (f.reiActionWorldFollowCd > 0) f.reiActionWorldFollowCd = Math.max(0, f.reiActionWorldFollowCd - dt);
    if (f.reiPuzzleJumpBoostTimer > 0) f.reiPuzzleJumpBoostTimer = Math.max(0, f.reiPuzzleJumpBoostTimer - dt);

    // GAME WORLD 2.0 timer (locked to reiGameWorldApp)
    if (f.reiGameWorldTimer > 0) {
      f.reiGameWorldTimer = Math.max(0, f.reiGameWorldTimer - dt);
      if (f.reiGameWorldTimer <= 0) {
        f.reiGameWorldApp = null;
      }
    }

    // COMBO CLOCK 2.0 5-second timeout
    if (f.reiComboTimer > 0) {
      f.reiComboTimer = Math.max(0, f.reiComboTimer - dt);
      if (f.reiComboTimer <= 0) {
        f.reiComboCount = 0;
        f.reiComboMilestones = 0;
        f.reiChargeBonusReady = false;
      }
    }

    // Periodic 15s item box generation (never accelerated by items; capped at 3 slots)
    f.reiItemBoxTimer -= dt;
    if (f.reiItemBoxTimer <= 0) {
      f.reiItemBoxTimer = hasSoul(f,'reiitem')?12:15;
      this.grantReiRandomItem(f);
    }

    // UI menu toggles & selections (non-pausing, never blocks movement!)
    if (rawInp.reiCloseMenus) {
      f.reiAppMenuOpen = false;
      f.reiInvMenuOpen = false;
      f.reiPuzzleUiOpen = false;
    }
    if (rawInp.reiToggleAppMenu) {
      f.reiAppMenuOpen = !f.reiAppMenuOpen;
      if (f.reiAppMenuOpen) f.reiInvMenuOpen = false;
    }
    if (rawInp.reiToggleInvMenu) {
      f.reiInvMenuOpen = !f.reiInvMenuOpen;
      if (f.reiInvMenuOpen) f.reiAppMenuOpen = false;
    }
    if (rawInp.reiSelectApp) {
      this.switchReiApp(f, rawInp.reiSelectApp);
    }
    if (rawInp.reiSelectSubApp && f.imaginationReleased && rawInp.reiSelectSubApp !== f.reiActiveApp) {
      f.reiSubApp = rawInp.reiSelectSubApp;
      f.reiMorphAnimTimer = 0.35;
      f.reiAppMenuOpen = false;
    }
    if (rawInp.reiSelectItemSlot !== undefined && rawInp.reiSelectItemSlot >= 0 && rawInp.reiSelectItemSlot < f.reiInventory.length) {
      f.reiSelectedItemSlot = rawInp.reiSelectItemSlot;
    }
    if (rawInp.reiDiscardItemSlot !== undefined && rawInp.reiDiscardItemSlot >= 0 && rawInp.reiDiscardItemSlot < f.reiInventory.length) {
      f.reiInventory.splice(rawInp.reiDiscardItemSlot, 1);
      f.reiSelectedItemSlot = Math.max(0, Math.min(f.reiSelectedItemSlot, f.reiInventory.length - 1));
    }
    const canActSkills =
      f.alive &&
      f.stunTimer <= 0 &&
      f.chronosTimeStopTimer <= 0 &&
      f.sealSkillTimer <= 0 &&
      f.universalParryTimer <= 0 &&
      f.universalParryRecoveryTimer <= 0;

    if (rawInp.reiUseItemSlot !== undefined && rawInp.reiUseItemSlot >= 0 && rawInp.reiUseItemSlot < f.reiInventory.length) {
      if (canActSkills) {
        f.reiSelectedItemSlot = rawInp.reiUseItemSlot;
        this.useReiInventoryItem(f);
      }
    }
    if (rawInp.reiPuzzleSwap && f.reiPuzzleUiOpen) {
      this.handleReiPuzzleSwap(f, rawInp.reiPuzzleSwap[0], rawInp.reiPuzzleSwap[1]);
    }

    // Skill 1 Short (<0.5s: App Special) vs Long (>=0.5s: App Launcher) — prevents misfire on release!
    if (canActSkills) {
      if (rawInp.skill1Held) {
        f.reiS1HoldTimer += dt;
        f.reiWasS1Held = true;
        if (f.reiS1HoldTimer >= 0.5 && !f.reiS1LongTriggered) {
          f.reiS1LongTriggered = true;
          f.reiAppMenuOpen = !f.reiAppMenuOpen;
          if (f.reiAppMenuOpen) f.reiInvMenuOpen = false;
        }
      } else if (f.reiWasS1Held) {
        const wasLong = f.reiS1LongTriggered || f.reiS1HoldTimer >= 0.5;
        f.reiS1HoldTimer = 0;
        f.reiWasS1Held = false;
        f.reiS1LongTriggered = false;
        if (!wasLong && this.canUseSkill1(f)) {
          this.executeReiAppSpecial(f);
        }
      } else if (rawInp.skill1Pressed && this.canUseSkill1(f)) {
        this.executeReiAppSpecial(f);
      }

      // Skill 2 Short (<0.5s: Use Selected Item) vs Long (>=0.5s: Inventory Drawer)
      if (rawInp.skill2Held) {
        f.reiS2HoldTimer += dt;
        f.reiWasS2Held = true;
        if (f.reiS2HoldTimer >= 0.5 && !f.reiS2LongTriggered) {
          f.reiS2LongTriggered = true;
          f.reiInvMenuOpen = !f.reiInvMenuOpen;
          if (f.reiInvMenuOpen) f.reiAppMenuOpen = false;
        }
      } else if (f.reiWasS2Held) {
        const wasLong = f.reiS2LongTriggered || f.reiS2HoldTimer >= 0.5;
        f.reiS2HoldTimer = 0;
        f.reiWasS2Held = false;
        f.reiS2LongTriggered = false;
        if (!wasLong && this.canUseSkill2(f)) {
          this.useReiInventoryItem(f);
        }
      } else if (rawInp.skill2Pressed && this.canUseSkill2(f)) {
        this.useReiInventoryItem(f);
      }
    } else {
      f.reiS1HoldTimer = 0;
      f.reiWasS1Held = false;
      f.reiS1LongTriggered = false;
      f.reiS2HoldTimer = 0;
      f.reiWasS2Held = false;
      f.reiS2LongTriggered = false;
    }

    // ACTION COMBO special dash-in 3-hit state (wall-safe, no long stun)
    if (f.reiActionDashTimer > 0) {
      f.reiActionDashTimer = Math.max(0, f.reiActionDashTimer - dt);
      const stepDist = 17.0 * dt;
      this.stepFighterSafely(f, f.reiActionDashDirX * stepDist, f.reiActionDashDirZ * stepDist);
      f.reiActionDashHitTimer -= dt;
      if (f.reiActionDashHitsLeft > 0 && f.reiActionDashHitTimer <= 0) {
        const hitIdx = 3 - f.reiActionDashHitsLeft;
        f.reiActionDashHitsLeft--;
        f.reiActionDashHitTimer = 0.11;
        const atkId = `s1_rei_act_${this.nextAttackId++}`;
        const rangeBoost = f.reiGameWorldTimer > 0 && f.reiGameWorldApp === 'action' ? 1.3 : 1.0;
        this.performMeleeArc(
          f,
          3.9 * rangeBoost,
          2.1,
          12, // 12 x 3 = 36 total damage
          hitIdx === 2 ? 10.0 : 3.5,
          0x38bdf8,
          hitIdx === 2,
          atkId,
          hitIdx === 2 ? 'normal' : 'light',
          0,
          false,
          true
        );
      }
    }

    // RHYTHM BURST 3-beat timing window
    if (f.reiRhythmBurstLeft > 0) {
      f.reiRhythmBurstWindow -= dt;
      if (f.reiRhythmBurstWindow <= 0) {
        // Auto-expire burst cleanly
        f.reiRhythmBurstLeft = 0;
        f.reiRhythmBurstHits = 0;
      }
    }

    // PLATFORMER GROUND POUND active timer (safety fallback if already on ground)
    if (f.reiGroundPoundTimer > 0) {
      f.reiGroundPoundTimer = Math.max(0, f.reiGroundPoundTimer - dt);
      if (f.reiGroundPoundTimer <= 0 && f.y <= 0.12) {
        this.onReiLanded(f);
      }
    }
  }

  private executeReiNormalAttack(f: FighterState, attackId: string, baseAngle: number, fatigueMult: number): void {
    const app = f.reiActiveApp;
    const def = REI_GAME_APP_DEFS[app];
    const inActionWorld = f.reiGameWorldTimer > 0 && f.reiGameWorldApp === 'action';
    const hasDebug = f.imaginationReleased && f.reiSubApp !== null && f.reiSubApp !== app;
    const sub = hasDebug ? f.reiSubApp : null;

    if (app === 'action') {
      // Digital Sword 3-hit combo: 8 / 8 / 14 (3rd hit knockback)
      const step = f.reiActionComboStep % 3;
      f.reiActionComboStep = (step + 1) % 3;
      f.reiActionComboResetTimer = 1.6;
      const baseDmg = step === 2 ? def.normalDmg + 6 : def.normalDmg;
      const dmg = Math.max(1, Math.round(baseDmg * fatigueMult));
      // ACTION weakness: short melee range only
      const range = (inActionWorld ? 4.2 : 3.3) * (sub === 'platformer' && f.y > 0.1 ? 1.2 : 1.0);
      this.applySafeForwardLunge(f, sub === 'platformer' && f.y > 0.1 ? 0.85 : 0.45);
      const hits = this.performMeleeArc(
        f,
        range,
        step === 2 ? 2.25 : 1.65,
        dmg,
        step === 2 ? 13.5 : 5.5,
        def.colorHex,
        step === 2,
        attackId,
        step === 2 ? 'heavy' : 'normal',
        0,
        false,
        true
      );
      if (inActionWorld && f.reiActionWorldFollowCd <= 0) {
        f.reiActionWorldFollowCd = 0.85;
        this.performMeleeArc(f, range + 0.9, 2.3, 8, 4.0, 0x7dd3fc, false, `rei_aw_${this.nextAttackId++}`, 'light', 0, false, false);
      }
      if (sub) {
        this.applyReiDebugSubAttack(f, app, sub, baseAngle, hits > 0);
      }
    } else if (app === 'shooting') {
      // Digital Blaster: 4 dmg, 0.35s interval, 16m range
      const airBoost = sub === 'platformer' && f.y > 0.1 ? 1.18 : 1.0;
      const spd = 27.0 * airBoost;
      const life = 16.0 / spd;
      const dmg = Math.max(1, Math.round(def.normalDmg * fatigueMult));
      this.spawnProjectile(
        f,
        'digital',
        f.facingX,
        f.facingZ,
        spd,
        0.34,
        dmg,
        4.0,
        life,
        false,
        true,
        def.colorHex,
        attackId,
        false,
        0,
        { deflectable: true }
      );
      if (sub) {
        this.applyReiDebugSubAttack(f, app, sub, baseAngle, false);
      }
    } else if (app === 'rpg') {
      // Magic Wand: 7 dmg, 0.78s interval (RPG weakness: slower attack speed), 12m range
      const spd = 20.0;
      const life = 12.0 / spd;
      const rhythmBoost = sub === 'rhythm' && evaluateReiRhythmTiming(this.elapsed) === 'PERFECT' ? 1.25 : 1.0;
      const dmg = Math.max(1, Math.round(def.normalDmg * fatigueMult * rhythmBoost));
      this.spawnProjectile(
        f,
        'rei_magic_bolt',
        f.facingX,
        f.facingZ,
        spd,
        0.42,
        dmg,
        5.5,
        life,
        false,
        true,
        def.colorHex,
        attackId,
        false,
        0,
        { deflectable: true }
      );
      if (sub) {
        this.applyReiDebugSubAttack(f, app, sub, baseAngle, false);
      }
    } else if (app === 'puzzle') {
      // 4-Color Digital Block Shot: 5 dmg, 0.5s interval, spawns block on hit/expiry
      const pcol = REI_PUZZLE_COLORS[f.reiPuzzleColorIdx % 4];
      f.reiPuzzleColorIdx = (f.reiPuzzleColorIdx + 1) % 4;
      const spd = 20.0;
      const life = 11.0 / spd;
      const dmg = Math.max(1, Math.round(def.normalDmg * fatigueMult));
      this.spawnProjectile(
        f,
        'rei_block_shot',
        f.facingX,
        f.facingZ,
        spd,
        0.42,
        dmg,
        4.5,
        life,
        false,
        true,
        REI_PUZZLE_COLOR_HEX[pcol],
        attackId,
        false,
        0,
        { deflectable: true, reiPuzzleColor: pcol }
      );
      if (sub) {
        this.applyReiDebugSubAttack(f, app, sub, baseAngle, false);
      }
    } else if (app === 'platformer') {
      // Small Energy Shot: 3 dmg (PLATFORMER weakness: lower attack power), 0.4s interval
      const inPlatWorld = f.reiGameWorldTimer > 0 && f.reiGameWorldApp === 'platformer';
      const airBonus = f.y > 0.1 && inPlatWorld ? 1.2 : 1.0;
      const spd = 23.0;
      const life = 12.5 / spd;
      const dmg = Math.max(1, Math.round(def.normalDmg * fatigueMult * airBonus));
      this.spawnProjectile(
        f,
        'rei_plat_shot',
        f.facingX,
        f.facingZ,
        spd,
        0.34,
        dmg,
        4.5,
        life,
        false,
        true,
        def.colorHex,
        attackId,
        false,
        0,
        { deflectable: true }
      );
      if (sub) {
        this.applyReiDebugSubAttack(f, app, sub, baseAngle, false);
      }
    } else if (app === 'rhythm') {
      // Rhythm Note Shot: MISS 1 (+slight recovery) / GOOD 6 / PERFECT 10, 0.5s interval
      const rating = evaluateReiRhythmTiming(this.elapsed);
      f.reiRhythmLastRating = rating;
      f.reiRhythmRatingTimer = 0.85;
      const baseDmg = rating === 'PERFECT' ? def.normalDmg + 4 : rating === 'GOOD' ? def.normalDmg : 1;
      const dmg = Math.max(1, Math.round(baseDmg * fatigueMult));
      if (rating === 'MISS') {
        // RHYTHM weakness: missing timing deals low damage and leaves a slight recovery opening
        f.attackRecoveryTimer = Math.max(f.attackRecoveryTimer, 0.32);
        f.nextAttackAllowedTime = Math.max(f.nextAttackAllowedTime, this.elapsed + def.attackInterval + 0.2);
      }
      const col = rating === 'PERFECT' ? 0xfacc15 : rating === 'GOOD' ? 0xf472b6 : 0x94a3b8;
      this.spawnProjectile(
        f,
        'rei_note_shot',
        f.facingX,
        f.facingZ,
        23.0,
        rating === 'PERFECT' ? 0.46 : 0.36,
        dmg,
        rating === 'PERFECT' ? 7.5 : 4.0,
        0.65,
        false,
        true,
        col,
        attackId,
        false,
        0,
        { deflectable: true, reiRhythmRating: rating }
      );
      this.emit('creative_sfx', { kind: 'music_note', rating: rating === 'MISS' ? 'NORMAL' : rating, isPlayer: f.isPlayer });
      // RHYTHM WORLD: PERFECT judgment triggers extra 10-dmg shockwave!
      if (rating === 'PERFECT' && f.reiGameWorldTimer > 0 && f.reiGameWorldApp === 'rhythm') {
        this.triggerReiBeatShockwave(f, f.x, f.z, 10, 4.6, true);
      }
      if (sub) {
        this.applyReiDebugSubAttack(f, app, sub, baseAngle, rating === 'PERFECT');
      }
    }
  }

  private executeReiChargeAttack(f: FighterState, attackId: string, baseAngle: number): void {
    if (f.reiBattery < REI_BATTERY_COST_CHARGE) return;
    f.reiBattery = Math.max(0, f.reiBattery - REI_BATTERY_COST_CHARGE);
    const app = f.reiActiveApp;
    const def = REI_GAME_APP_DEFS[app];
    const ratio = Math.max(0.55, Math.min(1.0, f.chargeTimer / Math.max(0.2, def.chargeTime)));
    const comboMult = f.reiChargeBonusReady ? 1.25 : 1.0;
    f.reiChargeBonusReady = false;
    const hasDebug = f.imaginationReleased && f.reiSubApp !== null && f.reiSubApp !== app;
    const sub = hasDebug ? f.reiSubApp : null;

    if (app === 'action') {
      // POWER SLASH: short-range digital slash wave (5m max — ACTION weakness: no long-range poke), max 34 dmg
      const dmg = Math.round(34 * ratio * comboMult);
      const spd = 22.0;
      this.spawnProjectile(
        f,
        'rei_slash_wave',
        f.facingX,
        f.facingZ,
        spd,
        1.15,
        dmg,
        11.0,
        5.0 / spd,
        true,
        true,
        0x38bdf8,
        attackId,
        false,
        0,
        { deflectable: false }
      );
      if (sub) this.applyReiDebugSubAttack(f, app, sub, baseAngle, true);
    } else if (app === 'shooting') {
      // LASER SHOT: piercing enemies, blocked by walls, max 30 dmg, 20m range
      const dmg = Math.round(30 * ratio * comboMult);
      const spd = 38.0;
      this.spawnProjectile(
        f,
        'rei_laser',
        f.facingX,
        f.facingZ,
        spd,
        0.55,
        dmg,
        8.5,
        20.0 / spd,
        true,
        false,
        0x22d3ee,
        attackId,
        false,
        0,
        { deflectable: false }
      );
      if (sub) this.applyReiDebugSubAttack(f, app, sub, baseAngle, false);
    } else if (app === 'rpg') {
      // AREA MAGIC: 0.5s telegraph, 3.5m radius (4.4m in RPG WORLD), max 32 dmg
      const inRpgWorld = f.reiGameWorldTimer > 0 && f.reiGameWorldApp === 'rpg';
      const dist = this.resolveCastDist(f, 7.5, 2.0, 12.0);
      const tx = this.clampArena(f.x + f.facingX * dist);
      const tz = this.clampArena(f.z + f.facingZ * dist);
      const rhythmBoost = sub === 'rhythm' && evaluateReiRhythmTiming(this.elapsed) === 'PERFECT' ? 1.2 : 1.0;
      this.zones.push({
        id: `zone_${this.nextEntityId++}`,
        ownerId: f.id,
        kind: 'rei_area_magic',
        x: tx,
        z: tz,
        dirX: f.facingX,
        dirZ: f.facingZ,
        radius: inRpgWorld ? 4.4 : 3.5,
        life: 0.5,
        maxLife: 0.5,
        tickTimer: 0,
        phase: 0,
        color: 0xa78bfa,
        reiBurstDamage: Math.round(32 * ratio * comboMult * rhythmBoost),
      });
      if (sub) this.applyReiDebugSubAttack(f, app, sub, baseAngle, false);
    } else if (app === 'puzzle') {
      // BLOCK DROP: 0.85s telegraph (PUZZLE weakness: longer setup delay), 2.5m radius, max 28 dmg + spawns block
      const dist = this.resolveCastDist(f, 7.0, 2.0, 11.0);
      const tx = this.clampArena(f.x + f.facingX * dist);
      const tz = this.clampArena(f.z + f.facingZ * dist);
      const pcol = REI_PUZZLE_COLORS[f.reiPuzzleColorIdx % 4];
      f.reiPuzzleColorIdx = (f.reiPuzzleColorIdx + 1) % 4;
      this.zones.push({
        id: `zone_${this.nextEntityId++}`,
        ownerId: f.id,
        kind: 'rei_block_drop',
        x: tx,
        z: tz,
        dirX: 0,
        dirZ: 1,
        radius: 2.5,
        life: 0.85,
        maxLife: 0.85,
        tickTimer: 0,
        phase: 0,
        color: REI_PUZZLE_COLOR_HEX[pcol],
        reiPuzzleColor: pcol,
        reiBurstDamage: Math.round(28 * ratio * comboMult),
      });
      if (sub) this.applyReiDebugSubAttack(f, app, sub, baseAngle, false);
    } else if (app === 'platformer') {
      // GROUND POUND: leap up & slam 3m AoE (max 22 dmg — PLATFORMER weakness: lower attack power)
      const inPlatWorld = f.reiGameWorldTimer > 0 && f.reiGameWorldApp === 'platformer';
      f.reiGroundPoundEnhanced = inPlatWorld || f.reiPuzzleJumpBoostTimer > 0 || comboMult > 1.0;
      f.vy = f.y > 0.4 ? Math.min(f.vy, -14.0) : 10.5;
      f.vx += f.facingX * 7.5;
      f.vz += f.facingZ * 7.5;
      f.reiGroundPoundTimer = 0.85;
      if (sub) this.applyReiDebugSubAttack(f, app, sub, baseAngle, false);
    } else if (app === 'rhythm') {
      // RHYTHM BURST: up to 3 timing inputs, max total 36 dmg (fires 1st beat immediately + 2 follow-up inputs)
      f.reiRhythmBurstLeft = 3;
      f.reiRhythmBurstWindow = 2.4;
      f.reiRhythmBurstHits = 0;
      this.triggerReiRhythmBurstBeat(f, comboMult);
      if (sub) this.applyReiDebugSubAttack(f, app, sub, baseAngle, true);
    }
  }

  private triggerReiRhythmBurstBeat(f: FighterState, dmgMult = 1.0): void {
    if (f.reiRhythmBurstLeft <= 0) return;
    f.reiRhythmBurstLeft--;
    f.reiRhythmBurstWindow = f.reiRhythmBurstLeft > 0 ? 1.1 : 0;
    const rating = evaluateReiRhythmTiming(this.elapsed);
    f.reiRhythmLastRating = rating;
    f.reiRhythmRatingTimer = 0.85;
    if (rating !== 'MISS') {
      f.reiRhythmBurstHits++;
    } else {
      f.attackRecoveryTimer = Math.max(f.attackRecoveryTimer, 0.28);
    }
    // Max 3 beats x 12 = 36 total damage; MISS drops to 2
    const beatDmg = Math.round((rating === 'PERFECT' ? 12 : rating === 'GOOD' ? 9 : 2) * dmgMult);
    const col = rating === 'PERFECT' ? 0xfacc15 : rating === 'GOOD' ? 0xf472b6 : 0x94a3b8;
    this.spawnProjectile(
      f,
      'rei_note_shot',
      f.facingX,
      f.facingZ,
      25.0,
      0.48,
      beatDmg,
      5.5,
      0.62,
      false,
      true,
      col,
      `rei_rburst_${this.nextAttackId++}`,
      false,
      0,
      { deflectable: true, reiRhythmRating: rating }
    );
    this.emit('creative_sfx', { kind: 'music_note', rating: rating === 'MISS' ? 'NORMAL' : rating, isPlayer: f.isPlayer });
    if (rating === 'PERFECT' && f.reiGameWorldTimer > 0 && f.reiGameWorldApp === 'rhythm') {
      this.triggerReiBeatShockwave(f, f.x, f.z, 10, 4.6, true);
    }
  }

  private executeReiAppSpecial(f: FighterState): void {
    const app = f.reiActiveApp;
    const def = REI_GAME_APP_DEFS[app];
    if (f.reiBattery < REI_BATTERY_COST_SKILL1) return;
    const cost = getEffectiveImagCost(f, WEAPONS.phone.combat.skill1Imagination);
    if (f.imagination < cost) return;
    f.reiBattery = Math.max(0, f.reiBattery - REI_BATTERY_COST_SKILL1);
    f.imagination = Math.max(0, f.imagination - cost);
    f.skill1Cooldown = this.sandboxSettings.noCooldowns ? 0.5 : def.specialCd;
    f.skillGlowTimer = 0.45;
    f.combatLockTimer = Math.max(f.combatLockTimer, 2.2);
    this.emit('skill', { fighterId: f.id, weaponId: 'phone', slot: 1, x: f.x, z: f.z, color: def.colorHex });
    if (f.isPlayer && Math.random() < 0.65) {
      this.emitBanter(f, 'skill', false, 0);
    }

    if (app === 'action') {
      // ACTION COMBO: dash-in 3-hit sword combo (36 total dmg, 8s CD, wall-safe)
      f.reiActionDashDirX = f.facingX;
      f.reiActionDashDirZ = f.facingZ;
      f.reiActionDashTimer = 0.34;
      f.reiActionDashHitsLeft = 3;
      f.reiActionDashHitTimer = 0.02;
    } else if (app === 'shooting') {
      // BULLET STORM: 9-shot fan, 7 dmg each, max 28 dmg per target, 9s CD
      const baseAngle = Math.atan2(f.facingZ, f.facingX);
      const batchId = `rei_storm_${this.nextAttackId++}`;
      for (let i = 0; i < 9; i++) {
        const off = (i - 4) * 0.12;
        const a = baseAngle + off;
        this.spawnProjectile(
          f,
          'digital_burst',
          Math.cos(a),
          Math.sin(a),
          26.0,
          0.32,
          7,
          3.0,
          0.62,
          false,
          true,
          0x22d3ee,
          `${batchId}_${i}`,
          false,
          0,
          { deflectable: true, reiStormBatchId: batchId, reiDamageCap: 28 }
        );
      }
    } else if (app === 'rpg') {
      // PROTECT MAGIC: 35 shield for 5s (no stacking, preserved across app switch)
      f.reiShieldHp = Math.max(f.reiShieldHp, 35);
      f.reiShieldTimer = Math.max(f.reiShieldTimer, 5.0);
    } else if (app === 'puzzle') {
      // PUZZLE CHAIN: open mini puzzle UI (for human) or auto-trigger chain (for CPU)
      // PUZZLE weakness: requires brief setup/cast delay
      f.attackRecoveryTimer = Math.max(f.attackRecoveryTimer, 0.35);
      f.reiPuzzleBoard = generateReiPuzzleBoard();
      if (f.isPlayer) {
        f.reiPuzzleUiOpen = true;
      } else {
        // CPU immediately swaps the guaranteed match on board[0..1]
        this.handleReiPuzzleSwap(f, 0, 1);
      }
    } else if (app === 'platformer') {
      // JUMP PLATFORM: place jump pad (max 2 pads, 10s duration, 7s CD, self+allies, wall-safe)
      const dist = this.resolveCastDist(f, 3.8, 1.5, 6.5);
      const pt = this.findSafePoint(f.x + f.facingX * dist, f.z + f.facingZ * dist, 1.1);
      const existing = this.jumpPads.filter((p) => p.ownerId === f.id && p.isReiJumpPad && !p.sourceZoneId);
      if (existing.length >= 2) {
        const oldest = existing[0];
        const idx = this.jumpPads.indexOf(oldest);
        if (idx >= 0) this.jumpPads.splice(idx, 1);
      }
      this.jumpPads.push({
        id: `pad_${this.nextEntityId++}`,
        ownerId: f.id,
        x: pt.x,
        z: pt.z,
        radius: 1.35,
        life: 10.0,
        maxLife: 10.0,
        isReiJumpPad: true,
        ownerTeam: f.team,
      });
    } else if (app === 'rhythm') {
      // PERFECT BEAT: timing shockwave (MISS 6 + recovery / GOOD 24 / PERFECT 36, 8s CD)
      const rating = evaluateReiRhythmTiming(this.elapsed);
      f.reiRhythmLastRating = rating;
      f.reiRhythmRatingTimer = 1.0;
      const dmg = rating === 'PERFECT' ? 36 : rating === 'GOOD' ? 24 : 6;
      const rad = rating === 'PERFECT' ? 5.2 : rating === 'GOOD' ? 4.3 : 3.2;
      if (rating === 'MISS') {
        f.attackRecoveryTimer = Math.max(f.attackRecoveryTimer, 0.35);
      }
      this.triggerReiBeatShockwave(f, f.x, f.z, dmg, rad, false);
      this.emit('creative_sfx', { kind: 'music_note', rating: rating === 'MISS' ? 'NORMAL' : rating, isPlayer: f.isPlayer });
      if (rating === 'PERFECT' && f.reiGameWorldTimer > 0 && f.reiGameWorldApp === 'rhythm') {
        this.triggerReiBeatShockwave(f, f.x, f.z, 10, 5.5, true);
      }
    }
  }

  private useReiInventoryItem(f: FighterState): void {
    if (
      !f.alive ||
      f.stunTimer > 0 ||
      f.chronosTimeStopTimer > 0 ||
      f.sealSkillTimer > 0 ||
      f.universalParryTimer > 0 ||
      f.universalParryRecoveryTimer > 0 ||
      f.reiInventory.length === 0 ||
      f.skill2Cooldown > 0 ||
      f.reiBattery < REI_BATTERY_COST_ITEM
    ) {
      return;
    }
    const slot = Math.max(0, Math.min(f.reiSelectedItemSlot, f.reiInventory.length - 1));
    const item = f.reiInventory[slot];
    if (!item) return;

    f.reiBattery = Math.max(0, f.reiBattery - REI_BATTERY_COST_ITEM);
    f.reiInventory.splice(slot, 1);
    f.reiSelectedItemSlot = Math.max(0, Math.min(slot, f.reiInventory.length - 1));
    f.skill2Cooldown = this.sandboxSettings.noCooldowns ? 0.5 : 5.0; // 5s shared item CD
    f.skillGlowTimer = 0.35;
    const def = REI_INVENTORY_ITEM_DEFS[item];
    this.emit('skill', { fighterId: f.id, weaponId: 'phone', slot: 2, x: f.x, z: f.z, color: def.colorHex });
    if (f.isPlayer && Math.random() < 0.65) {
      this.emitBanter(f, 'skill', false, 1);
    }

    if (item === 'heal_potion') {
      f.hp = Math.min(f.maxHp, f.hp + 25);
      this.emit('pickup', { x: f.x, z: f.z, effect: 'heal' });
    } else if (item === 'speed_boots') {
      f.reiSpeedItemTimer = 6.0; // non-stacking refresh
      this.emit('pickup', { x: f.x, z: f.z, effect: 'speed' });
    } else if (item === 'bomb') {
      // Throw digital bomb to target point (28 dmg, 3m radius)
      const dist = this.resolveCastDist(f, 7.5, 2.0, 11.0);
      const spd = 22.0;
      this.spawnProjectile(
        f,
        'rei_bomb',
        f.facingX,
        f.facingZ,
        spd,
        0.5,
        28,
        11.0,
        dist / spd,
        false,
        false,
        0xf97316,
        `rei_bomb_${this.nextAttackId++}`,
        false
      );
    } else if (item === 'shield') {
      // Non-stacking 30 shield for 5s
      f.reiShieldHp = Math.max(f.reiShieldHp, 30);
      f.reiShieldTimer = Math.max(f.reiShieldTimer, 5.0);
    } else if (item === 'power_up') {
      f.reiPowerItemTimer = 6.0; // non-stacking refresh
    } else if (item === 'ct_recovery') {
      // Reduces Skill 1 remaining CD by 4s (never affects Ult CD or item box timer)
      f.skill1Cooldown = Math.max(0, f.skill1Cooldown - 4.0);
    }
  }

  private executeReiGameWorld2(f: FighterState): void {
    f.reiBattery = Math.max(0, f.reiBattery - REI_BATTERY_COST_ULT);
    // Only 1 GAME WORLD active per REI; locked to active app at cast; 10s duration; 40s CD
    const app = f.reiActiveApp;
    const def = REI_GAME_APP_DEFS[app];
    this.zones = this.zones.filter((z) => !(z.ownerId === f.id && (z.kind === 'game_world' || z.kind === 'rei_rpg_heal' || z.kind === 'rei_speed_pad')));
    this.summons = this.summons.filter((s) => !(s.ownerId === f.id && s.kind === 'rei_turret'));

    f.reiGameWorldApp = app;
    f.reiGameWorldTimer = 10.0;
    f.ultCooldown = this.sandboxSettings.noCooldowns ? 1.0 : 40.0;

    const worldZoneId = `zone_${this.nextEntityId++}`;
    this.zones.push({
      id: worldZoneId,
      ownerId: f.id,
      kind: 'game_world',
      x: f.x,
      z: f.z,
      dirX: 0,
      dirZ: 1,
      radius: 13.0,
      life: 10.0,
      maxLife: 10.0,
      tickTimer: 0.6,
      phase: 0,
      color: def.colorHex,
      reiApp: app,
    });

    if (app === 'shooting') {
      // Up to 3 destructible digital turrets
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 + 0.3;
        const pt = this.findSafePoint(f.x + Math.cos(a) * 4.2, f.z + Math.sin(a) * 4.2, 0.7);
        this.summons.push({
          id: `summon_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: 'rei_turret',
          x: pt.x,
          z: pt.z,
          vx: 0,
          vz: 0,
          facingX: f.facingX,
          facingZ: f.facingZ,
          radius: 0.7,
          hp: 55,
          maxHp: 55,
          life: 10.0,
          maxLife: 10.0,
          color: 0x22d3ee,
          attackCooldown: 0.35 + i * 0.2,
          telegraphTimer: 0,
          sourceZoneId: worldZoneId,
        });
      }
    } else if (app === 'rpg') {
      // RPG WORLD heal point (up to 25 HP total per ally)
      this.zones.push({
        id: `zone_${this.nextEntityId++}`,
        ownerId: f.id,
        kind: 'rei_rpg_heal',
        x: f.x,
        z: f.z,
        dirX: 0,
        dirZ: 1,
        radius: 3.4,
        life: 10.0,
        maxLife: 10.0,
        tickTimer: 0.2,
        phase: 0,
        color: 0x34d399,
        reiHealGiven: {},
        sourceZoneId: worldZoneId,
      });
    } else if (app === 'platformer') {
      // PLATFORMER WORLD: 3 jump pads + 2 speed boost pads (wall-safe)
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2;
        const pt = this.findSafePoint(f.x + Math.cos(a) * 5.2, f.z + Math.sin(a) * 5.2, 1.1);
        this.jumpPads.push({
          id: `pad_${this.nextEntityId++}`,
          ownerId: f.id,
          x: pt.x,
          z: pt.z,
          radius: 1.4,
          life: 10.0,
          maxLife: 10.0,
          sourceZoneId: worldZoneId,
          isReiJumpPad: true,
          ownerTeam: f.team,
        });
      }
      for (let i = 0; i < 2; i++) {
        const a = i * Math.PI + Math.PI / 2;
        const pt = this.findSafePoint(f.x + Math.cos(a) * 3.8, f.z + Math.sin(a) * 3.8, 1.2);
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: 'rei_speed_pad',
          x: pt.x,
          z: pt.z,
          dirX: f.facingX,
          dirZ: f.facingZ,
          radius: 2.2,
          life: 10.0,
          maxLife: 10.0,
          tickTimer: 0,
          phase: 0,
          color: 0x34d399,
          sourceZoneId: worldZoneId,
        });
      }
    }
  }

  private spawnReiPuzzleBlock(
    owner: FighterState,
    x: number,
    z: number,
    color: ReiPuzzleColor,
    isSubProc = false
  ): void {
    const inPuzzleWorld = owner.reiGameWorldTimer > 0 && owner.reiGameWorldApp === 'puzzle';
    const maxBlocks = inPuzzleWorld ? 20 : 12;
    const existing = this.zones.filter((z0) => z0.ownerId === owner.id && z0.kind === 'rei_puzzle_block');
    if (existing.length >= maxBlocks) {
      const oldest = existing[0];
      const idx = this.zones.indexOf(oldest);
      if (idx >= 0) this.zones.splice(idx, 1);
    }
    const pt = this.findSafePoint(x, z, 0.55);
    const hasMagicBlock =
      owner.imaginationReleased &&
      ((owner.reiActiveApp === 'rpg' && owner.reiSubApp === 'puzzle') ||
        (owner.reiActiveApp === 'puzzle' && owner.reiSubApp === 'rpg'));
    this.zones.push({
      id: `zone_${this.nextEntityId++}`,
      ownerId: owner.id,
      kind: 'rei_puzzle_block',
      x: pt.x,
      z: pt.z,
      dirX: 0,
      dirZ: 1,
      radius: 0.9,
      life: 15.0,
      maxLife: 15.0,
      tickTimer: 0,
      phase: 0,
      color: REI_PUZZLE_COLOR_HEX[color],
      reiPuzzleColor: color,
      reiMagicEnhanced: hasMagicBlock,
      reiSubProc: isSubProc,
    });
    // Event-driven 3-match chain check (max 5 chains, 45 dmg cap/target, no infinite chains!)
    this.resolveReiPuzzleChains(owner, color);
  }

  private resolveReiPuzzleChains(owner: FighterState, triggerColor?: ReiPuzzleColor, forcedBonusChain = 0): void {
    const batchId = `rei_pchain_${this.nextAttackId++}`;
    let chainCount = forcedBonusChain;
    const maxChains = 5;

    for (let step = 0; step < maxChains; step++) {
      const blocks = this.zones.filter((z) => z.ownerId === owner.id && z.kind === 'rei_puzzle_block');
      const colorsToCheck = step === 0 && triggerColor ? [triggerColor] : REI_PUZZLE_COLORS;
      let matchedGroup: ZoneEntity[] | null = null;

      for (const col of colorsToCheck) {
        const same = blocks.filter((b) => b.reiPuzzleColor === col);
        if (same.length < 3) continue;
        // BFS connected component within 3.2m adjacency
        const visited = new Set<string>();
        for (const seed of same) {
          if (visited.has(seed.id)) continue;
          const comp: ZoneEntity[] = [];
          const queue: ZoneEntity[] = [seed];
          visited.add(seed.id);
          while (queue.length > 0) {
            const cur = queue.shift()!;
            comp.push(cur);
            for (const other of same) {
              if (visited.has(other.id)) continue;
              if (Math.hypot(other.x - cur.x, other.z - cur.z) <= 3.4) {
                visited.add(other.id);
                queue.push(other);
              }
            }
          }
          if (comp.length >= 3) {
            matchedGroup = comp;
            break;
          }
        }
        if (matchedGroup) break;
      }

      if (!matchedGroup) break;
      chainCount++;
      const chainDmg = chainCount === 1 ? 14 : chainCount === 2 ? 18 : 22;
      const removeIds = new Set(matchedGroup.map((b) => b.id));
      this.zones = this.zones.filter((z) => !removeIds.has(z.id));

      let cx = 0;
      let cz = 0;
      let anyMagic = false;
      for (const b of matchedGroup) {
        cx += b.x;
        cz += b.z;
        if (b.reiMagicEnhanced) anyMagic = true;
      }
      cx /= matchedGroup.length;
      cz /= matchedGroup.length;
      const blastRad = anyMagic ? 3.5 : 2.9;

      this.emit('slash', {
        x: cx,
        z: cz,
        angle: 0,
        radius: blastRad,
        arc: Math.PI * 2,
        color: matchedGroup[0].color,
        weaponId: 'phone',
        isHeavy: chainCount >= 2,
      });

      for (const other of this.fighters) {
        if (!other.alive || other.id === owner.id || other.team === owner.team) continue;
        const d = Math.hypot(other.x - cx, other.z - cz);
        if (d <= blastRad + other.radius) {
          const capKey = `${batchId}_${other.id}`;
          const used = this.reiBatchDamage.get(capKey) ?? 0;
          const remain = Math.max(0, 45 - used);
          if (remain <= 0) continue;
          const deal = Math.min(chainDmg + (anyMagic ? 3 : 0), remain);
          this.reiBatchDamage.set(capKey, used + deal);
          const dl = d || 1;
          this.applyDamage(other, owner, deal, ((other.x - cx) / dl) * 8.5, ((other.z - cz) / dl) * 8.5, matchedGroup[0].color, chainCount >= 2, {
            attackId: `${batchId}_c${chainCount}_${other.id}`,
            hitStopTier: chainCount >= 2 ? 'normal' : 'light',
          });
          if (anyMagic) {
            other.slowTimer = Math.max(other.slowTimer, 1.5);
            other.slowFactor = Math.min(other.slowFactor, 0.78);
          }
        }
      }

      // PUZZLE + PLATFORMER: chain explosion boosts REI's jump!
      if (
        owner.imaginationReleased &&
        ((owner.reiActiveApp === 'puzzle' && owner.reiSubApp === 'platformer') ||
          (owner.reiActiveApp === 'platformer' && owner.reiSubApp === 'puzzle'))
      ) {
        owner.reiPuzzleJumpBoostTimer = 4.0;
        if (owner.y <= 0.1) owner.vy = Math.max(owner.vy, 10.0);
      }
    }
  }

  private handleReiPuzzleSwap(f: FighterState, idxA: number, idxB: number): void {
    if (idxA < 0 || idxB < 0 || idxA >= f.reiPuzzleBoard.length || idxB >= f.reiPuzzleBoard.length || idxA === idxB) return;
    const tmp = f.reiPuzzleBoard[idxA];
    f.reiPuzzleBoard[idxA] = f.reiPuzzleBoard[idxB];
    f.reiPuzzleBoard[idxB] = tmp;

    // Check for 3+ contiguous matching colors in the mini puzzle bar
    let matchedColor: ReiPuzzleColor | null = null;
    for (let i = 0; i <= f.reiPuzzleBoard.length - 3; i++) {
      const c = f.reiPuzzleBoard[i];
      if (f.reiPuzzleBoard[i + 1] === c && f.reiPuzzleBoard[i + 2] === c) {
        matchedColor = c;
        break;
      }
    }
    if (!matchedColor) return;

    f.reiPuzzleUiOpen = false;
    // Detonate all battlefield blocks of matchedColor (and trigger chain!)
    const matchingBlocks = this.zones.filter(
      (z) => z.ownerId === f.id && z.kind === 'rei_puzzle_block' && z.reiPuzzleColor === matchedColor
    );
    const batchId = `rei_pui_${this.nextAttackId++}`;
    if (matchingBlocks.length > 0) {
      const ids = new Set(matchingBlocks.map((b) => b.id));
      this.zones = this.zones.filter((z) => !ids.has(z.id));
      for (let bi = 0; bi < matchingBlocks.length; bi++) {
        const b = matchingBlocks[bi];
        const dmg = bi === 0 ? 14 : bi === 1 ? 18 : 22;
        this.emit('slash', {
          x: b.x,
          z: b.z,
          angle: 0,
          radius: 3.1,
          arc: Math.PI * 2,
          color: b.color,
          weaponId: 'phone',
          isHeavy: true,
        });
        for (const other of this.fighters) {
          if (!other.alive || other.id === f.id || other.team === f.team) continue;
          const d = Math.hypot(other.x - b.x, other.z - b.z);
          if (d <= 3.1 + other.radius) {
            const capKey = `${batchId}_${other.id}`;
            const used = this.reiBatchDamage.get(capKey) ?? 0;
            const remain = Math.max(0, 45 - used);
            if (remain <= 0) continue;
            const deal = Math.min(dmg, remain);
            this.reiBatchDamage.set(capKey, used + deal);
            this.applyDamage(other, f, deal, 0, 0, b.color, true, {
              attackId: `${batchId}_${bi}_${other.id}`,
              hitStopTier: 'normal',
            });
          }
        }
      }
    } else {
      // If no blocks of that color on field yet, detonate an immediate 1-chain puzzle burst ahead of REI
      const tx = this.clampArena(f.x + f.facingX * 4.5);
      const tz = this.clampArena(f.z + f.facingZ * 4.5);
      const colHex = REI_PUZZLE_COLOR_HEX[matchedColor];
      this.emit('slash', { x: tx, z: tz, angle: 0, radius: 3.0, arc: Math.PI * 2, color: colHex, weaponId: 'phone', isHeavy: true });
      for (const other of this.fighters) {
        if (!other.alive || other.id === f.id || other.team === f.team) continue;
        if (Math.hypot(other.x - tx, other.z - tz) <= 3.0 + other.radius) {
          this.applyDamage(other, f, 14, 0, 0, colHex, false, { attackId: `${batchId}_fb_${other.id}`, hitStopTier: 'normal' });
        }
      }
    }
    this.resolveReiPuzzleChains(f, undefined, 1);
  }

  private detonateReiAreaMagic(z: ZoneEntity): void {
    const owner = this.fighters.find((ft) => ft.id === z.ownerId) ?? null;
    if (!owner) return;
    const dmg = z.reiBurstDamage ?? 28;
    const atkId = z.reiSubProc ? `rei_sub_am_${this.nextAttackId++}` : `rei_am_${this.nextAttackId++}`;
    this.emit('slash', { x: z.x, z: z.z, angle: 0, radius: z.radius, arc: Math.PI * 2, color: z.color, weaponId: 'phone', isHeavy: !z.reiSubProc });
    for (const other of this.fighters) {
      if (!other.alive || other.id === owner.id || other.team === owner.team) continue;
      const d = Math.hypot(other.x - z.x, other.z - z.z);
      if (d <= z.radius + other.radius) {
        const dl = d || 1;
        this.applyDamage(other, owner, dmg, ((other.x - z.x) / dl) * 9.0, ((other.z - z.z) / dl) * 9.0, z.color, !z.reiSubProc, {
          attackId: atkId,
          hitStopTier: z.reiSubProc ? 'light' : 'heavy',
          noUltCharge: Boolean(z.reiSubProc),
        });
      }
    }
  }

  private detonateReiBlockDrop(z: ZoneEntity): void {
    const owner = this.fighters.find((ft) => ft.id === z.ownerId) ?? null;
    if (!owner) return;
    const dmg = z.reiBurstDamage ?? 24;
    const atkId = z.reiSubProc ? `rei_sub_bd_${this.nextAttackId++}` : `rei_bd_${this.nextAttackId++}`;
    this.emit('slash', { x: z.x, z: z.z, angle: 0, radius: z.radius, arc: Math.PI * 2, color: z.color, weaponId: 'phone', isHeavy: true });
    for (const other of this.fighters) {
      if (!other.alive || other.id === owner.id || other.team === owner.team) continue;
      const d = Math.hypot(other.x - z.x, other.z - z.z);
      if (d <= z.radius + other.radius) {
        const dl = d || 1;
        this.applyDamage(other, owner, dmg, ((other.x - z.x) / dl) * 10.0, ((other.z - z.z) / dl) * 10.0, z.color, true, {
          attackId: atkId,
          hitStopTier: 'normal',
          noUltCharge: Boolean(z.reiSubProc),
        });
      }
    }
    if (owner.alive) {
      this.spawnReiPuzzleBlock(owner, z.x, z.z, z.reiPuzzleColor ?? 'yellow', Boolean(z.reiSubProc));
    }
  }

  private detonateReiRhythmWave(z: ZoneEntity): void {
    const owner = this.fighters.find((ft) => ft.id === z.ownerId) ?? null;
    if (!owner) return;
    const dmg = z.reiBurstDamage ?? 8;
    this.triggerReiBeatShockwave(owner, z.x, z.z, dmg, z.radius, true);
  }

  private triggerReiBeatShockwave(
    owner: FighterState,
    x: number,
    z: number,
    damage: number,
    radius: number,
    isSubOrWorld: boolean
  ): void {
    const atkId = isSubOrWorld ? `rei_rwave_${this.nextAttackId++}` : `s1_rei_beat_${this.nextAttackId++}`;
    this.emit('slash', {
      x,
      z,
      angle: 0,
      radius,
      arc: Math.PI * 2,
      color: 0xf472b6,
      weaponId: 'phone',
      isHeavy: !isSubOrWorld,
    });
    for (const other of this.fighters) {
      if (!other.alive || other.id === owner.id || other.team === owner.team) continue;
      const d = Math.hypot(other.x - x, other.z - z);
      if (d <= radius + other.radius) {
        const dl = d || 1;
        this.applyDamage(
          other,
          owner,
          damage,
          ((other.x - x) / dl) * (isSubOrWorld ? 6.0 : 11.5),
          ((other.z - z) / dl) * (isSubOrWorld ? 6.0 : 11.5),
          0xf472b6,
          !isSubOrWorld,
          {
            attackId: atkId,
            hitStopTier: isSubOrWorld ? 'light' : 'heavy',
            noUltCharge: isSubOrWorld,
          }
        );
      }
    }
  }

  private detonateReiBomb(owner: FighterState | null, x: number, z: number): void {
    const atkId = `s2_rei_bomb_${this.nextAttackId++}`;
    this.emit('slash', { x, z, angle: 0, radius: 3.0, arc: Math.PI * 2, color: 0xf97316, weaponId: 'phone', isHeavy: true });
    for (const other of this.fighters) {
      if (!other.alive || (owner && (other.id === owner.id || other.team === owner.team))) continue;
      const d = Math.hypot(other.x - x, other.z - z);
      if (d <= 3.0 + other.radius) {
        const dl = d || 1;
        this.applyDamage(other, owner, 28, ((other.x - x) / dl) * 13.0, ((other.z - z) / dl) * 13.0, 0xf97316, true, {
          attackId: atkId,
          hitStopTier: 'heavy',
        });
      }
    }
  }

  private onReiLanded(f: FighterState): void {
    // PLATFORMER Charge Attack: GROUND POUND 3m slam (max 22 dmg — PLATFORMER lower attack power weakness)
    if (f.reiGroundPoundTimer > 0) {
      f.reiGroundPoundTimer = 0;
      const dmg = f.reiGroundPoundEnhanced ? 22 : 18;
      const rad = f.reiGroundPoundEnhanced ? 3.5 : 3.0;
      f.reiGroundPoundEnhanced = false;
      const atkId = `rei_gp_${this.nextAttackId++}`;
      this.emit('slash', { x: f.x, z: f.z, angle: 0, radius: rad, arc: Math.PI * 2, color: 0x34d399, weaponId: 'phone', isHeavy: true });
      this.cameraShake = Math.max(this.cameraShake, 0.32);
      for (const other of this.fighters) {
        if (!other.alive || other.id === f.id || other.team === f.team) continue;
        const d = Math.hypot(other.x - f.x, other.z - f.z);
        if (d <= rad + other.radius) {
          const dl = d || 1;
          this.applyDamage(other, f, dmg, ((other.x - f.x) / dl) * 13.0, ((other.z - f.z) / dl) * 13.0, 0x34d399, true, {
            attackId: atkId,
            hitStopTier: 'heavy',
          });
        }
      }
    }
    // DEBUG MODE PLATFORMER + RHYTHM: beat-timed landing emits shockwave
    if (f.imaginationReleased && f.reiSubApp) {
      const hasPlat = f.reiActiveApp === 'platformer' || f.reiSubApp === 'platformer';
      const hasRhy = f.reiActiveApp === 'rhythm' || f.reiSubApp === 'rhythm';
      if (hasPlat && hasRhy && evaluateReiRhythmTiming(this.elapsed) !== 'MISS') {
        this.triggerReiBeatShockwave(f, f.x, f.z, 10, 3.0, true);
      }
    }
  }

  /**
   * DEBUG MODE — LIMIT BREAK: executes the Sub-App synergy effect for all 15 unique app pairs.
   * Strictly capped at <=50% original power and tagged with reiSubProc=true to prevent recursion/infinite combos.
   */
  private applyReiDebugSubAttack(
    f: FighterState,
    main: ReiGameApp,
    sub: ReiGameApp,
    baseAngle: number,
    hitOrPerfect: boolean
  ): void {
    if (main === sub) return;
    const subId = `rei_sub_${this.nextAttackId++}`;
    const has = (a: ReiGameApp, b: ReiGameApp): boolean => (main === a && sub === b) || (main === b && sub === a);

    if (has('action', 'shooting')) {
      // ACTION + SHOOTING: slash also fires a 50%-power digital bullet (6 dmg)
      this.spawnProjectile(f, 'digital', f.facingX, f.facingZ, 26.0, 0.3, 6, 3.0, 0.55, false, true, 0x22d3ee, subId, false, 0, {
        noUltCharge: true,
        reiSubProc: true,
      });
    } else if (has('action', 'rpg')) {
      // ACTION + RPG: magic-infused blade adds magic energy slash wave (7 dmg)
      this.spawnProjectile(f, 'rei_magic_bolt', f.facingX, f.facingZ, 20.0, 0.45, 7, 3.5, 0.35, true, true, 0xa78bfa, subId, false, 0, {
        noUltCharge: true,
        reiSubProc: true,
      });
    } else if (has('action', 'puzzle')) {
      // ACTION + PUZZLE: spawn puzzle block at slash impact point
      if (hitOrPerfect) {
        const col = REI_PUZZLE_COLORS[f.reiPuzzleColorIdx % 4];
        f.reiPuzzleColorIdx = (f.reiPuzzleColorIdx + 1) % 4;
        this.spawnReiPuzzleBlock(f, f.x + f.facingX * 2.8, f.z + f.facingZ * 2.8, col, true);
      }
    } else if (has('action', 'platformer')) {
      // ACTION + PLATFORMER: aerial hop + agile slash
      if (f.y <= 0.1) f.vy = Math.max(f.vy, 7.2);
    } else if (has('action', 'rhythm')) {
      // ACTION + RHYTHM: beat-timed slash emits 8-dmg follow-up shockwave
      if (evaluateReiRhythmTiming(this.elapsed) !== 'MISS') {
        this.triggerReiBeatShockwave(f, f.x + f.facingX * 2.0, f.z + f.facingZ * 2.0, 8, 2.8, true);
      }
    } else if (has('shooting', 'rhythm')) {
      // SHOOTING + RHYTHM: PERFECT timing fires an extra digital shot (6 dmg)
      if (evaluateReiRhythmTiming(this.elapsed) === 'PERFECT') {
        const a = baseAngle + 0.14;
        this.spawnProjectile(f, 'digital', Math.cos(a), Math.sin(a), 27.0, 0.3, 6, 3.0, 0.55, false, true, 0xfacc15, subId, false, 0, {
          noUltCharge: true,
          reiSubProc: true,
        });
      }
    } else if (has('puzzle', 'rhythm')) {
      // PUZZLE + RHYTHM: successful rhythm input assists puzzle chain resolution
      if (evaluateReiRhythmTiming(this.elapsed) !== 'MISS') {
        this.resolveReiPuzzleChains(f);
      }
    }
    // Note: SHOOTING+RPG & SHOOTING+PUZZLE trigger on projectile hit in updateProjectiles;
    // SHOOTING+PLATFORMER boosts air shot speed & mobility;
    // RPG+PUZZLE imbues puzzle blocks with magic slow/bonus;
    // RPG+PLATFORMER grants magic shield on jump pad use;
    // RPG+RHYTHM boosts magic damage on PERFECT timing;
    // PUZZLE+PLATFORMER boosts jump on puzzle chain;
    // PLATFORMER+RHYTHM triggers shockwave on beat-timed jump/landing.
  }

  private triggerShigurePassive(f: FighterState): void {
    if (f.characterId !== 'shigure' || f.passiveProcCooldown > 0) return;
    f.passiveProcCooldown = 0.5;
    f.passiveBuffTimer = 2.0;
    f.hp = Math.min(f.maxHp, f.hp + (hasSoul(f,'shiheal')?18:14));
    const rippleId = `shigure_pass_${this.nextAttackId++}`;
    this.emit('slash', {
      x: f.x,
      z: f.z,
      angle: 0,
      radius: 4.2,
      arc: Math.PI * 2,
      color: 0x60a5fa,
      weaponId: 'umbrella',
      isHeavy: false,
    });
    for (const other of this.fighters) {
      if (!other.alive || other.id === f.id) continue;
      const dx = other.x - f.x;
      const dz = other.z - f.z;
      const dist = Math.hypot(dx, dz);
      if (dist <= 4.2 + other.radius) {
        const nx = dist > 0.01 ? dx / dist : f.facingX;
        const nz = dist > 0.01 ? dz / dist : f.facingZ;
        this.applyDamage(other, f, 10, nx * 9, nz * 9, 0x60a5fa, false, {
          attackId: rippleId,
          hitStopTier: 'light',
        });
      }
    }
  }

  private triggerSignalPassive(f: FighterState): void {
    if (f.characterId !== 'signal' || f.passiveProcCooldown > 0) return;
    f.passiveProcCooldown = 1.2;
    f.passiveBuffTimer = Math.max(f.passiveBuffTimer, hasSoul(f,'sigpass')?5:3.5);
    f.skill1Cooldown = Math.max(0, f.skill1Cooldown - 0.8);
    f.skill2Cooldown = Math.max(0, f.skill2Cooldown - 0.8);
  }

  private isNearOwnPaintCreation(f: FighterState): boolean {
    const rad = 6.5;
    for (const z of this.zones) {
      if (z.ownerId === f.id && (z.kind === 'paint_puddle' || z.kind === 'paint_world')) {
        if (Math.hypot(f.x - z.x, f.z - z.z) <= z.radius + 2.5) return true;
      }
    }
    for (const w of this.walls) {
      if (w.ownerId === f.id && Math.hypot(f.x - w.x, f.z - w.z) <= rad) return true;
    }
    for (const s of this.summons) {
      if (s.ownerId === f.id && Math.hypot(f.x - s.x, f.z - s.z) <= rad) return true;
    }
    return false;
  }

  private emitCustomBanter(
    f: FighterState,
    dreamerLine: string,
    soulLine: string,
    color: string,
    force = false
  ): void {
    if (!force && this.quoteCooldown > 0) return;
    this.quoteCooldown = 3.2;
    const cDef = CHARACTERS[f.characterId];
    const w = WEAPONS[f.weaponId];
    this.emit('quote', {
      fighterId: f.id,
      dreamerName: cDef.name,
      dreamerLine,
      soulName: f.characterId === 'null' ? '' : `魂・${w.soul.name}`,
      soulLine,
      text: soulLine || dreamerLine,
      color,
    });
  }

  private emitBanter(
    f: FighterState,
    category: 'start' | 'skill' | 'release' | 'ult' | 'ko' | 'defeated' | 'respawn',
    force = false,
    preferredIdx?: number
  ): void {
    if (!force && this.quoteCooldown > 0) return;
    const cDef = CHARACTERS[f.characterId];
    const w = WEAPONS[f.weaponId];
    const list = cDef.banter[category];
    if (!list || list.length === 0) return;
    this.quoteCooldown = 3.6;
    const idx =
      preferredIdx !== undefined
        ? preferredIdx % list.length
        : Math.floor(Math.random() * list.length);
    const ex = list[idx];
    this.emit('quote', {
      fighterId: f.id,
      dreamerName: cDef.name,
      dreamerLine: ex.dreamerLine,
      soulName: f.characterId === 'null' ? '' : `魂・${w.soul.name}`,
      soulLine: ex.soulLine,
      text: ex.soulLine || ex.dreamerLine,
      color: cDef.color,
    });
  }

  private emitQuote(f: FighterState, text: string, force = false): void {
    if (!force && this.quoteCooldown > 0) return;
    this.quoteCooldown = 3.2;
    const cDef = CHARACTERS[f.characterId];
    const w = WEAPONS[f.weaponId];
    this.emit('quote', {
      fighterId: f.id,
      dreamerName: cDef.name,
      dreamerLine: f.characterId === 'null' ? text : '',
      soulName: f.characterId === 'null' ? '' : `魂・${w.soul.name}`,
      soulLine: f.characterId === 'null' ? '' : text,
      text,
      color: cDef.color,
    });
  }

  private isPointOnTrack(x: number, z: number): boolean {
    for (const t of this.tracks) {
      const dx = x - t.x;
      const dz = z - t.z;
      const along = dx * t.dirX + dz * t.dirZ;
      const perp = Math.abs(-dx * t.dirZ + dz * t.dirX);
      if (Math.abs(along) <= t.length * 0.5 && perp <= t.width * 0.65) {
        return true;
      }
    }
    return false;
  }

  // Approximate local visual movement only; the server remains authoritative.
  public getOnlineMoveSpeed(f: FighterState):number {
    let speed=BASE_MOVE_SPEED*WEAPONS[f.weaponId].combat.moveSpeedMult*(isMeleeArchetype(f.characterId)?MELEE_SPEED_MULT:1);
    if(f.isCharging)speed*=.62;
    if(f.characterId==='volt'){if(f.voltOverdrive>0)speed*=1.25;if(f.voltHold>=.28&&!f.imaginationReleased)speed*=.55;}
    if(f.slowTimer>0)speed*=Math.max(.5,f.slowFactor);
    if(f.speedBuffTimer>0)speed*=1.25;
    if(f.characterId==='cattia'&&f.cattiaInSecondCat)speed*=1.2;
    return speed * (f.escapeTimer >= ESCAPE_WARNING ? .8 : 1);
  }
  private resolveFighterCollisions(f: FighterState, flying = false): void {
    const limit = ARENA_HALF_SIZE - f.radius;
    f.x = Math.max(-limit, Math.min(limit, f.x));
    f.z = Math.max(-limit, Math.min(limit, f.z));

    const inEditorCut = this.isPointInEditorCut(f.x, f.z);

    // Static obstacles (AABB vs circle; NULL Wing flight can clear low/mid obstacles; EDITOR CUT temporarily makes walls passable)
    if (!inEditorCut) {
      for (const ob of this.getStaticObstacles()) {
        if (flying && ob.kind !== 'building') continue;
        const halfW = ob.w * 0.5;
        const halfD = ob.d * 0.5;
        const closestX = Math.max(ob.x - halfW, Math.min(f.x, ob.x + halfW));
        const closestZ = Math.max(ob.z - halfD, Math.min(f.z, ob.z + halfD));
        const dx = f.x - closestX;
        const dz = f.z - closestZ;
        const distSq = dx * dx + dz * dz;
        if (distSq < f.radius * f.radius) {
          const dist = Math.sqrt(distSq);
          if (dist > 0.0001) {
            const push = f.radius - dist;
            f.x += (dx / dist) * push;
            f.z += (dz / dist) * push;
          } else {
            f.x += f.radius;
          }
        }
      }
    }

    // Dynamic painted walls & desktop windows (NULL Wing flight can fly over walls!)
    if (!flying && !inEditorCut) {
      for (const w of this.walls) {
        const cos = Math.cos(-w.angle);
        const sin = Math.sin(-w.angle);
        const lx = (f.x - w.x) * cos - (f.z - w.z) * sin;
        const lz = (f.x - w.x) * sin + (f.z - w.z) * cos;
        const cx = Math.max(-w.width * 0.5, Math.min(lx, w.width * 0.5));
        const cz = Math.max(-w.depth * 0.5, Math.min(lz, w.depth * 0.5));
        const dx = lx - cx;
        const dz = lz - cz;
        const dSq = dx * dx + dz * dz;
        if (dSq < f.radius * f.radius) {
          const d = Math.sqrt(dSq) || 0.001;
          const push = f.radius - d;
          const plx = (dx / d) * push;
          const plz = (dz / d) * push;
          const wCos = Math.cos(w.angle);
          const wSin = Math.sin(w.angle);
          f.x += plx * wCos - plz * wSin;
          f.z += plx * wSin + plz * wCos;
        }
      }
    }
  }

  private resolveFighterSeparation(): void {
    for (let i = 0; i < this.fighters.length; i++) {
      const a = this.fighters[i];
      if (!a.alive) continue;
      for (let j = i + 1; j < this.fighters.length; j++) {
        const b = this.fighters[j];
        if (!b.alive) continue;
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const minDist = a.radius + b.radius;
        const dSq = dx * dx + dz * dz;
        if (dSq < minDist * minDist && dSq > 0.0001) {
          const d = Math.sqrt(dSq);
          const overlap = (minDist - d) * 0.5;
          const nx = dx / d;
          const nz = dz / d;
          a.x -= nx * overlap;
          a.z -= nz * overlap;
          b.x += nx * overlap;
          b.z += nz * overlap;
        }
      }
    }
  }

  private awardEditorEngagement(f: FighterState, likes: number, comments: number): void {
    if (f.characterId !== 'editor') return;
    const mult = f.editorInStudio ? 1.5 : 1.0;
    if (likes > 0) {
      f.editorLikes = Math.min(30, Math.round((f.editorLikes + likes * mult) * 10) / 10);
    }
    if (comments > 0) {
      f.editorComments = Math.min(20, Math.round((f.editorComments + comments * mult * (hasSoul(f,'edcomment')?1.5:1)) * 10) / 10);
    }
  }

  private isPointInEditorCut(x: number, z: number): boolean {
    for (const zone of this.zones) {
      if (zone.kind !== 'editor_cut_zone') continue;
      const hw = (zone.width ?? 3.4) * 0.5;
      const hd = (zone.depth ?? 5.0) * 0.5;
      const angle = Math.atan2(zone.dirX, zone.dirZ);
      const cos = Math.cos(-angle);
      const sin = Math.sin(-angle);
      const rx = x - zone.x;
      const rz = z - zone.z;
      const lx = rx * cos - rz * sin;
      const lz = rx * sin + rz * cos;
      if (Math.abs(lx) <= hw && Math.abs(lz) <= hd) {
        return true;
      }
    }
    return false;
  }

  private pushFightersOutOfRestoredCut(zone: ZoneEntity): void {
    for (const f of this.fighters) {
      if (!f.alive) continue;
      if (Math.hypot(f.x - zone.x, f.z - zone.z) <= 4.5 && this.pointHitsStaticObstacle(f.x, f.z, f.radius)) {
        const safe = this.findSafePoint(f.x, f.z, f.radius);
        f.x = safe.x;
        f.z = safe.z;
      }
    }
  }

  private pointHitsAnyEnemyWall(x: number, z: number, r: number, ownerId: string): boolean {
    for (const w of this.walls) {
      if (w.ownerId === ownerId) continue;
      if (this.pointHitsWall(x, z, r, w)) return true;
    }
    return false;
  }

  private pointHitsStaticObstacle(x: number, z: number, r: number): boolean {
    for (const ob of this.getStaticObstacles()) {
      if (
        x >= ob.x - ob.w * 0.5 - r &&
        x <= ob.x + ob.w * 0.5 + r &&
        z >= ob.z - ob.d * 0.5 - r &&
        z <= ob.z + ob.d * 0.5 + r
      ) {
        return true;
      }
    }
    return false;
  }

  private resolveStaticObstacles(x: number, z: number, r: number): { x: number; z: number } {
    let rx = x;
    let rz = z;
    for (const ob of this.getStaticObstacles()) {
      const halfW = ob.w * 0.5 + r;
      const halfD = ob.d * 0.5 + r;
      const dx = rx - ob.x;
      const dz = rz - ob.z;
      if (Math.abs(dx) < halfW && Math.abs(dz) < halfD) {
        const penX = halfW - Math.abs(dx);
        const penZ = halfD - Math.abs(dz);
        if (penX < penZ) {
          rx += dx >= 0 ? penX : -penX;
        } else {
          rz += dz >= 0 ? penZ : -penZ;
        }
      }
    }
    return { x: this.clampArena(rx), z: this.clampArena(rz) };
  }

  private pointHitsWall(x: number, z: number, r: number, w: WallEntity): boolean {
    const cos = Math.cos(-w.angle);
    const sin = Math.sin(-w.angle);
    const lx = (x - w.x) * cos - (z - w.z) * sin;
    const lz = (x - w.x) * sin + (z - w.z) * cos;
    return Math.abs(lx) <= w.width * 0.5 + r && Math.abs(lz) <= w.depth * 0.5 + r;
  }

  public getConstBlockCount(ownerId: string): number {
    let c = 0;
    for (const w of this.walls) {
      if (w.ownerId === ownerId && w.isConstBlock) c++;
    }
    return c;
  }

  private trimConstBlocks(owner: FighterState, maxBlocks: number): void {
    const owned = this.walls
      .filter((w) => w.ownerId === owner.id && w.isConstBlock)
      .sort((a, b) => (a.createdAt ?? 0) - (b.createdAt ?? 0));
    while (owned.length > maxBlocks) {
      const oldest = owned.shift()!;
      const idx = this.walls.indexOf(oldest);
      if (idx >= 0) this.walls.splice(idx, 1);
    }
  }

  private isSafeConstBlockSpot(x: number, z: number): boolean {
    if (Math.abs(x) > ARENA_HALF_SIZE - 2.2 || Math.abs(z) > ARENA_HALF_SIZE - 2.2) return false;
    // Never block spawn points
    for (const sp of this.getSpawnPoints()) {
      if (Math.hypot(x - sp.x, z - sp.z) < 3.0) return false;
    }
    // Never place directly on top of any fighter (prevents trapping)
    for (const ft of this.fighters) {
      if (!ft.alive) continue;
      if (Math.hypot(x - ft.x, z - ft.z) < ft.radius + 1.15) return false;
    }
    // Never overlap static obstacles
    if (this.pointHitsStaticObstacle(x, z, 0.72)) return false;
    return true;
  }

  private placeConstBlocks(f: FighterState, count: number): void {
    const maxBlocks = f.imaginationReleased ? 12 : 6;
    const perpX = -f.facingZ;
    const perpZ = f.facingX;
    const placeDist =
      f.autoAimTargetDist !== null
        ? Math.max(2.0, Math.min(5.2, f.autoAimTargetDist - 1.4))
        : 4.2;
    const baseX = this.clampArena(f.x + f.facingX * placeDist);
    const baseZ = this.clampArena(f.z + f.facingZ * placeDist);
    const angle = Math.atan2(f.facingX, f.facingZ);
    const creativeMult = f.imaginationReleased ? 1.2 : 1.0;
    const sandboxMult = f.resonanceKind === 'sandbox_game' && f.resonanceBuffTimer > 0 ? 1.25 : 1.0;

    for (let i = 0; i < count; i++) {
      const offset = (i - 1) * 1.45;
      const bx = this.clampArena(baseX + perpX * offset);
      const bz = this.clampArena(baseZ + perpZ * offset);
      if (!this.isSafeConstBlockSpot(bx, bz)) continue;

      // Passive 「構造強化」: count adjacent own blocks within 3.2m (max +30%, no infinite stacking!)
      let adjCount = 0;
      for (const w of this.walls) {
        if (w.ownerId === f.id && w.isConstBlock && Math.hypot(w.x - bx, w.z - bz) <= 3.2) {
          adjCount++;
        }
      }
      const structBonusPct = Math.min(hasSoul(f,'conadj')?40:30, adjCount * (hasSoul(f,'conadj')?14:10));
      const blockHp = Math.round(55 * (1 + structBonusPct / 100) * creativeMult * sandboxMult);
      this.walls.push({
        id: `wall_${this.nextEntityId++}`,
        ownerId: f.id,
        x: bx,
        z: bz,
        angle,
        width: 1.35,
        depth: 1.35,
        hp: blockHp,
        maxHp: blockHp,
        life: 24.0,
        maxLife: 24.0,
        color: i === 1 ? 0xfacc15 : 0xf97316,
        isConstBlock: true,
        createdAt: this.elapsed + i * 0.001,
        structBonusPct,
      });
    }
    this.trimConstBlocks(f, maxBlocks);
    this.tryTriggerSpecialResonance(f);
  }

  private executeConstBuildChoice(f: FighterState, choice: ConstBuildOption): void {
    f.constMenuTimer = 0;
    if (f.skill2Cooldown > 0 || f.constTitanTimer > 0) return;
    const needed = choice === 'jumppad' || hasSoul(f,'conbuild') ? 2 : 3;
    const owned = this.walls
      .filter((w) => w.ownerId === f.id && w.isConstBlock)
      .sort((a, b) => (a.createdAt ?? 0) - (b.createdAt ?? 0));
    const cost = getEffectiveImagCost(f, WEAPONS.blocks.combat.skill2Imagination);
    if (owned.length < needed || f.imagination < cost) return;

    // Consume oldest blocks & deduct imagination + start 15s CD only upon actual build!
    const consumed = owned.slice(0, needed);
    let cx = 0;
    let cz = 0;
    for (const b of consumed) {
      cx += b.x;
      cz += b.z;
      const idx = this.walls.indexOf(b);
      if (idx >= 0) this.walls.splice(idx, 1);
    }
    cx = this.clampArena(cx / consumed.length);
    cz = this.clampArena(cz / consumed.length);

    f.imagination = Math.max(0, f.imagination - cost);
    f.skill2Cooldown = Math.max(MIN_SKILL_COOLDOWN, WEAPONS.blocks.combat.skill2Cooldown);
    f.skillGlowTimer = 0.85;
    const creativeMult = f.imaginationReleased ? 1.2 : 1.0;
    const sandboxMult = f.resonanceKind === 'sandbox_game' && f.resonanceBuffTimer > 0 ? 1.25 : 1.0;

    if (choice === 'turret') {
      // 砲台 (Turret): 3 blocks, cap 2 active turrets
      const ownTurrets = this.summons.filter((s) => s.ownerId === f.id && s.kind === 'const_turret');
      if (ownTurrets.length >= 2) {
        const oi = this.summons.indexOf(ownTurrets[0]);
        if (oi >= 0) this.summons.splice(oi, 1);
      }
      const hp = Math.round(95 * creativeMult * sandboxMult);
      this.summons.push({
        id: `sum_${this.nextEntityId++}`,
        ownerId: f.id,
        kind: 'const_turret',
        x: cx,
        z: cz,
        vx: 0,
        vz: 0,
        facingX: f.facingX,
        facingZ: f.facingZ,
        radius: 0.9,
        hp,
        maxHp: hp,
        life: hasSoul(f,'conturret')?18:14,
        maxLife: hasSoul(f,'conturret')?18:14,
        color: 0xf97316,
        attackCooldown: 0.5,
        telegraphTimer: 0,
      });
    } else if (choice === 'jumppad') {
      // ジャンプ台 (Jump Pad): 2 blocks, cap 2 active
      const ownPads = this.jumpPads.filter((jp) => jp.ownerId === f.id && jp.isConstJumpPad);
      if (ownPads.length >= 2) {
        const oi = this.jumpPads.indexOf(ownPads[0]);
        if (oi >= 0) this.jumpPads.splice(oi, 1);
      }
      this.jumpPads.push({
        id: `pad_${this.nextEntityId++}`,
        ownerId: f.id,
        x: cx,
        z: cz,
        radius: 1.5,
        life: 16.0,
        maxLife: 16.0,
        isConstJumpPad: true,
      });
    } else {
      // 防御シェルター (Defense Shelter): 3 blocks, reduces ally damage inside by 25% for 10s
      this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'const_shelter'));
      this.zones.push({
        id: `zone_${this.nextEntityId++}`,
        ownerId: f.id,
        kind: 'const_shelter',
        x: cx,
        z: cz,
        dirX: 0,
        dirZ: 1,
        radius: 3.6,
        life: 10.0,
        maxLife: 10.0,
        tickTimer: 0,
        phase: 0,
        color: 0xfacc15,
      });
    }
    this.emit('creative_sfx', { kind: 'block_build', isPlayer: f.isPlayer });
  }

  private tryTriggerSpecialResonance(f: FighterState): void {
    if (f.resonanceGauge < 60 || f.resonanceBuffTimer > 0) return;
    const pairs: Array<{
      a: CharacterId;
      b: CharacterId;
      kind: SpecialResonanceKind;
      title: string;
      subtitle: string;
      color: string;
      procs: number;
    }> = [
      { a: 'animation', b: 'editor', kind: 'god_mad', title: '神作画MAD', subtitle: 'ANIMATION × EDITOR — 手描き×編集連携！', color: '#facc15', procs: 6 },
      { a: 'musician', b: 'editor', kind: 'music_video', title: 'ミュージックビデオ', subtitle: 'MUSICIAN × EDITOR — リズム×動画投稿連携！', color: '#22d3ee', procs: 6 },
      { a: 'construction', b: 'programmer', kind: 'sandbox_game', title: 'サンドボックスゲーム', subtitle: 'CONSTRUCTION × PROGRAMMER — 建築×ギミック連動！', color: '#f97316', procs: 4 },
      { a: 'animation', b: 'musician', kind: 'opening_op', title: 'オープニング映像', subtitle: 'ANIMATION × MUSICIAN — 音楽同期コンボ！', color: '#facc15', procs: 6 },
      { a: 'construction', b: 'cattia', kind: 'cat_tower', title: 'キャットタワー', subtitle: 'CONSTRUCTION × CATTIA — ブロック飛びかかり連携！', color: '#93c5fd', procs: 4 },
      // TIME & STRIKE UPDATE Special Resonances (extensible table for future characters!)
      { a: 'bowler', b: 'chronos', kind: 'time_strike', title: '時間差ストライク', subtitle: 'BOWLER × CHRONOS — TIME STRIKE 時間差連撃！', color: '#f97316', procs: 4 },
      { a: 'bowler', b: 'click', kind: 'curve_edit', title: '軌道編集', subtitle: 'BOWLER × CLICK — カーソル軌道リダイレクト！', color: '#22d3ee', procs: 4 },
      { a: 'bowler', b: 'editor', kind: 'hyper_bowling', title: '1024倍速ボウリング', subtitle: 'BOWLER × EDITOR — 超高速ボウリング球発射！', color: '#a855f7', procs: 4 },
      { a: 'bowler', b: 'construction', kind: 'custom_alley', title: '自作ボウリング場', subtitle: 'BOWLER × CONSTRUCTION — ブロック反射レーン！', color: '#f97316', procs: 5 },
      { a: 'chronos', b: 'editor', kind: 'timeline_edit', title: '時間軸編集', subtitle: 'CHRONOS × EDITOR — タイムライン同期斬撃！', color: '#eab308', procs: 4 },
      { a: 'chronos', b: 'animation', kind: 'frame_stop', title: 'フレーム停止', subtitle: 'CHRONOS × ANIMATION — 時間停止×残像コンボ！', color: '#facc15', procs: 4 },
      { a: 'chronos', b: 'musician', kind: 'time_rhythm', title: '時間とリズム', subtitle: 'CHRONOS × MUSICIAN — リズム時間差衝撃波！', color: '#eab308', procs: 4 },
    ];
    for (const pair of pairs) {
      if (f.characterId !== pair.a && f.characterId !== pair.b) continue;
      const otherChar = f.characterId === pair.a ? pair.b : pair.a;
      const ally = this.fighters.find(
        (ft) => ft.alive && ft.id !== f.id && ft.team === f.team && ft.characterId === otherChar
      );
      if (!ally) continue;
      if (pair.kind === 'cat_tower' && this.getConstBlockCount(f.characterId === 'construction' ? f.id : ally.id) <= 0) {
        continue;
      }

      f.resonanceGauge = 0;
      ally.resonanceGauge = 0;
      f.resonanceKind = pair.kind;
      ally.resonanceKind = pair.kind;
      f.resonanceBuffTimer = 10.0;
      ally.resonanceBuffTimer = 10.0;
      f.resonanceProcCd = 0;
      ally.resonanceProcCd = 0;
      f.resonanceProcsLeft = pair.procs;
      ally.resonanceProcsLeft = pair.procs;

      // Immediate one-shot resonance perk (strictly capped, non-stacking!)
      if (pair.kind === 'music_video') {
        const ed = f.characterId === 'editor' ? f : ally;
        this.awardEditorEngagement(ed, 4, 2);
        ed.editorResLikesLeft = Math.min(6, ed.editorResLikesLeft + 4);
      } else if (pair.kind === 'sandbox_game') {
        const con = f.characterId === 'construction' ? f : ally;
        const blocks = this.walls.filter((w) => w.ownerId === con.id && w.isConstBlock).slice(0, 2);
        for (const b of blocks) {
          this.itemBoxes.push({
            id: `box_${this.nextEntityId++}`,
            ownerId: f.id,
            x: this.clampArena(b.x + 1.2),
            z: this.clampArena(b.z + 1.2),
            radius: 0.9,
            effect: 'speed',
            life: 10.0,
            maxLife: 10.0,
          });
        }
      } else if (pair.kind === 'time_strike') {
        // BOWLER × CHRONOS: freeze active BOWLER balls for 1.1s then resume at +25% speed & damage (no extra ball spam!)
        const bowler = f.characterId === 'bowler' ? f : ally;
        for (const p of this.projectiles) {
          if (p.ownerId === bowler.id && (p.kind === 'bowling_ball' || p.kind === 'bowling_curve' || p.kind === 'bowling_giant')) {
            if (!p.timeFrozenTimer || p.timeFrozenTimer <= 0) {
              p.frozenVx = p.vx * 1.25;
              p.frozenVz = p.vz * 1.25;
              p.vx = 0;
              p.vz = 0;
              p.damage = Math.round(p.damage * 1.2);
              p.timeFrozenTimer = 1.1;
            }
          }
        }
      } else if (pair.kind === 'curve_edit') {
        // BOWLER × CLICK: redirect active BOWLER balls toward nearest enemy!
        const bowler = f.characterId === 'bowler' ? f : ally;
        for (const p of this.projectiles) {
          if (p.ownerId === bowler.id && (p.kind === 'bowling_ball' || p.kind === 'bowling_curve')) {
            const target = this.findAutoAimTarget(bowler, 'normal');
            if (target) {
              const spd = Math.hypot(p.vx, p.vz) || 14;
              const dx = target.x - p.x;
              const dz = target.z - p.z;
              const len = Math.hypot(dx, dz) || 1;
              p.vx = (dx / len) * spd * 1.15;
              p.vz = (dz / len) * spd * 1.15;
            }
          }
        }
      } else if (pair.kind === 'hyper_bowling') {
        // BOWLER × EDITOR: fire 1 high-speed special bowling ball (capped to 1!)
        const bowler = f.characterId === 'bowler' ? f : ally;
        this.spawnProjectile(
          bowler,
          'bowling_giant',
          bowler.facingX,
          bowler.facingZ,
          28.0,
          0.92,
          30,
          14.0,
          1.2,
          true,
          false,
          0xa855f7,
          `res_hbowl_${this.nextAttackId++}`,
          false,
          0,
          { maxPierceHits: 3, pierceDmgDecay: 0.85, noUltCharge: true, spinAngle: 0 }
        );
      } else if (pair.kind === 'custom_alley') {
        // BOWLER × CONSTRUCTION: grant existing BOWLER balls +2 wall/block bounces
        const bowler = f.characterId === 'bowler' ? f : ally;
        for (const p of this.projectiles) {
          if (p.ownerId === bowler.id && (p.kind === 'bowling_ball' || p.kind === 'bowling_curve')) {
            p.bouncesLeft = Math.min(2, (p.bouncesLeft ?? 0) + 2);
            p.wallBounceable = true;
          }
        }
      } else if (pair.kind === 'timeline_edit' || pair.kind === 'frame_stop' || pair.kind === 'time_rhythm') {
        // CHRONOS × EDITOR / ANIMATION / MUSICIAN: delayed golden shockwave around CHRONOS
        const chr = f.characterId === 'chronos' ? f : ally;
        this.triggerChronosMidnightBell(chr, `res_chr_${this.nextAttackId++}`, true);
      }

      this.emit('special_resonance', {
        kind: pair.kind,
        title: pair.title,
        subtitle: pair.subtitle,
        color: pair.color,
        isPlayerInvolved: f.isPlayer || ally.isPlayer,
      });
      return;
    }
  }

  public getBowlerPinCount(ownerId: string): number {
    let count = 0;
    for (const s of this.summons) {
      if (s.ownerId === ownerId && s.kind === 'bowling_pin' && s.hp > 0) count++;
    }
    return count;
  }

  public getChronosRewindSample(f: FighterState, seconds=4): { t: number; x: number; z: number; hp: number; slowTimer: number; stunTimer: number } | null {
    if (!f.chronosHistory?.length) return seconds>=6?f.chronosPreviewLong:f.chronosPreview;
    const targetTime = this.elapsed - seconds;
    let best = f.chronosHistory[0];
    for (const sample of f.chronosHistory) {
      if (sample.t <= targetTime) best = sample;
      else break;
    }
    return best;
  }

  private registerBowlerFrameThrow(f: FighterState): void {
    f.bowlerFrameThrow = Math.min(2, f.bowlerFrameThrow + 1);
  }

  private spawnBowlerPins(f: FighterState): void {
    // Max 1 set active at a time: clear previous set & reset frame counters
    this.summons = this.summons.filter((s) => !(s.ownerId === f.id && s.kind === 'bowling_pin'));
    f.bowlerFrameThrow = 0;
    f.bowlerPinsKnockedThisFrame = 0;

    const dist = this.resolveCastDist(f, 5.2, 3.0, 9.0);
    const apexX = this.clampArena(f.x + f.facingX * dist);
    const apexZ = this.clampArena(f.z + f.facingZ * dist);
    const fwdX = f.facingX;
    const fwdZ = f.facingZ;
    const rightX = -fwdZ;
    const rightZ = fwdX;

    // 10 pins in standard 1-2-3-4 bowling triangle; gently nudged away from characters so nobody gets trapped!
    const rowSpacing = hasSoul(f,'bowlpins')?.78:.92;
    const colSpacing = hasSoul(f,'bowlpins')?.74:.88;
    let idx = 0;
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col <= row; col++) {
        const lat = (col - row * 0.5) * colSpacing;
        let px = this.clampArena(apexX + fwdX * (row * rowSpacing) + rightX * lat);
        let pz = this.clampArena(apexZ + fwdZ * (row * rowSpacing) + rightZ * lat);
        // Avoid overlapping fighters or static obstacles
        for (const ft of this.fighters) {
          if (!ft.alive) continue;
          const dx = px - ft.x;
          const dz = pz - ft.z;
          const d = Math.hypot(dx, dz);
          if (d < ft.radius + 0.65) {
            const len = d || 1;
            px = this.clampArena(ft.x + (dx / len) * (ft.radius + 0.72));
            pz = this.clampArena(ft.z + (dz / len) * (ft.radius + 0.72));
          }
        }
        this.summons.push({
          id: `pin_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: 'bowling_pin',
          x: px,
          z: pz,
          vx: 0,
          vz: 0,
          facingX: -fwdX,
          facingZ: -fwdZ,
          radius: 0.36,
          hp: 32,
          maxHp: 32,
          life: 15.0,
          maxLife: 15.0,
          color: 0xffffff,
          attackCooldown: 0,
          telegraphTimer: 0,
          pinIndex: idx++,
        });
      }
    }
  }

  private triggerBowlerPinChain(owner: FighterState, hitPin: SummonEntity, ball: ProjectileEntity): void {
    // Lightweight chain knock-down (capped depth & capped total damage per enemy, no heavy rigid bodies!)
    const hitPins: SummonEntity[] = [];
    const queue: Array<{ pin: SummonEntity; depth: number }> = [{ pin: hitPin, depth: 0 }];
    const visited = new Set<string>([hitPin.id]);

    while (queue.length > 0 && hitPins.length < 10) {
      const cur = queue.shift()!;
      hitPins.push(cur.pin);
      if (cur.depth >= 3) continue; // cap chain depth to 3
      const chainRadius = ball.kind === 'bowling_giant' ? 2.6 : (this.fighters.some(f=>f.id===ball.ownerId&&hasSoul(f,'bowlchain'))?2.3:1.95);
      for (const s of this.summons) {
        if (s.kind !== 'bowling_pin' || s.ownerId !== owner.id || s.hp <= 0 || visited.has(s.id)) continue;
        if (Math.hypot(s.x - cur.pin.x, s.z - cur.pin.z) <= chainRadius) {
          visited.add(s.id);
          queue.push({ pin: s, depth: cur.depth + 1 });
        }
      }
    }

    // Remove knocked pins and compute centroid for tiered AoE attack
    let cx = 0;
    let cz = 0;
    for (const pin of hitPins) {
      pin.hp = 0;
      pin.life = 0;
      cx += pin.x;
      cz += pin.z;
    }
    const knockedNow = hitPins.length;
    if (knockedNow === 0) return;
    cx /= knockedNow;
    cz /= knockedNow;
    this.summons = this.summons.filter((s) => !(s.kind === 'bowling_pin' && s.hp <= 0));

    // Tiered chain attack performance based on pins knocked (1-3 small, 4-6 wide, 7-9 strong KB, 10 Strike/Spare)
    const aoeRadius = knockedNow >= 7 ? 4.8 : knockedNow >= 4 ? 3.8 : 2.6;
    const aoeDmg = Math.min(36, 10 + knockedNow * 2.5); // capped damage!
    const aoeKb = knockedNow >= 7 ? 15.5 : knockedNow >= 4 ? 10.5 : 6.0;
    const chainAtkId = `pinchain_${this.nextAttackId++}`;
    this.emit('slash', {
      x: cx,
      z: cz,
      angle: 0,
      radius: aoeRadius,
      arc: Math.PI * 2,
      color: knockedNow >= 7 ? 0xfacc15 : 0xf97316,
      weaponId: 'bowling',
      isHeavy: knockedNow >= 4,
    });
    for (const enemy of this.fighters) {
      if (!enemy.alive || enemy.id === owner.id || enemy.team === owner.team) continue;
      const dx = enemy.x - cx;
      const dz = enemy.z - cz;
      const d = Math.hypot(dx, dz);
      if (d <= aoeRadius + enemy.radius) {
        const len = d || 1;
        this.applyDamage(enemy, owner, Math.round(aoeDmg), (dx / len) * aoeKb, (dz / len) * aoeKb, 0xf97316, knockedNow >= 4, {
          attackId: chainAtkId,
          hitStopTier: knockedNow >= 7 ? 'heavy' : 'normal',
          noUltCharge: ball.isBowlerUltBall,
        });
      }
    }
    this.emit('time_strike_sfx', { kind: 'pin_crash', count: knockedNow, isPlayer: owner.isPlayer });

    // Passive 「STRIKE & SPARE」 scoring (excludes Ultimate balls & enemy-destroyed pins!)
    if (!ball.isBowlerUltBall) {
      owner.bowlerPinsKnockedThisFrame = Math.min(10, owner.bowlerPinsKnockedThisFrame + knockedNow);
      const remaining = this.getBowlerPinCount(owner.id);
      if (remaining === 0 && owner.bowlerPinsKnockedThisFrame >= 10) {
        if (owner.bowlerFrameThrow <= 1) {
          // STRIKE!
          owner.bowlerStrikeStreak = Math.min(3, owner.bowlerStrikeStreak + 1);
          if (owner.bowlerStrikeStreak >= 3) {
            owner.bowlerNextBonus = 'turkey';
            owner.bowlerBannerText = 'TURKEY!!';
            owner.bowlerBannerTimer = 2.4;
            this.emit('bowler_banner', {
              text: 'TURKEY!!',
              sub: '3連続ストライク — 次通常球が巨大化！',
              color: '#facc15',
              isPlayer: owner.isPlayer,
            });
            this.emit('time_strike_sfx', { kind: 'turkey', isPlayer: owner.isPlayer });
            if (owner.isPlayer) {
              this.emitCustomBanter(owner, '「3連続ストライク！！」', '「その調子だ！」', '#facc15', true);
            }
          } else {
            owner.bowlerNextBonus = 'strike';
            owner.bowlerBannerText = 'STRIKE!!';
            owner.bowlerBannerTimer = 2.0;
            this.emit('bowler_banner', {
              text: 'STRIKE!!',
              sub: '次の通常攻撃ダメージ +30%',
              color: '#ef4444',
              isPlayer: owner.isPlayer,
            });
            this.emit('time_strike_sfx', { kind: 'strike', isPlayer: owner.isPlayer });
            if (owner.isPlayer) {
              this.emitCustomBanter(owner, '「よっしゃあ！！」', '「今のは完璧だ！」', '#ef4444', true);
            }
          }
        } else {
          // SPARE!
          owner.bowlerStrikeStreak = 0;
          owner.imagination = Math.min(owner.maxImagination, owner.imagination + 15);
          owner.bowlerBannerText = 'SPARE!';
          owner.bowlerBannerTimer = 1.8;
          this.emit('bowler_banner', {
            text: 'SPARE!',
            sub: '空想力 +15 回復',
            color: '#f97316',
            isPlayer: owner.isPlayer,
          });
          this.emit('time_strike_sfx', { kind: 'strike', isPlayer: owner.isPlayer });
        }
        owner.bowlerFrameThrow = 0;
        owner.bowlerPinsKnockedThisFrame = 0;
      } else if (owner.bowlerFrameThrow >= 2) {
        // OPEN FRAME: 2nd throw didn't clear all 10
        owner.bowlerStrikeStreak = 0;
        owner.bowlerBannerText = 'OPEN FRAME';
        owner.bowlerBannerTimer = 1.4;
      }
    }
  }

  private triggerChronosMidnightBell(f: FighterState, attackId: string, isResonance = false): void {
    const chargedBell=f.chronosClockHours>=12;
    if (!isResonance) {
      f.chronosClockHours = Math.max(0,f.chronosClockHours-(f.chronosClockHours>=12?12:bellRequirement(f)));
    }
    this.zones.push({
      id: `zone_${this.nextEntityId++}`,
      ownerId: f.id,
      kind: 'chronos_midnight_bell',
      x: f.x,
      z: f.z,
      dirX: f.facingX,
      dirZ: f.facingZ,
      radius: 4.8,
      life: 0.65,
      maxLife: 0.65,
      tickTimer: 0,
      phase: 0,
      color: 0xeab308,
    });
    const bellAtkId = `${attackId}_bell`;
    for (const enemy of this.fighters) {
      if (!enemy.alive || enemy.id === f.id || enemy.team === f.team) continue;
      const dx = enemy.x - f.x;
      const dz = enemy.z - f.z;
      const d = Math.hypot(dx, dz);
      if (d <= 4.8 + enemy.radius) {
        const len = d || 1;
        this.applyDamage(enemy, f, chargedBell?18:10, (dx / len) * 9.0, (dz / len) * 9.0, 0xfacc15, true, {
          attackId: bellAtkId,
          hitStopTier: 'heavy',
          noUltCharge: isResonance,
        });
        enemy.slowTimer = Math.max(enemy.slowTimer, 1.8);
        enemy.slowFactor = Math.min(enemy.slowFactor, 0.72);
      }
    }
    this.emit('time_strike_sfx', { kind: 'midnight_bell', isPlayer: f.isPlayer });
  }

  public getCattiaFeintProjectile(f: FighterState): ProjectileEntity | null {
    if (f.characterId !== 'cattia' || f.cattiaFeintRecastTimer <= 0 || !f.cattiaFeintProjId) return null;
    const p = this.projectiles.find((pr) => pr.id === f.cattiaFeintProjId && pr.ownerId === f.id && pr.kind === 'cat_feint');
    return p ?? null;
  }

  public canRecastCattiaFeint(f: FighterState): boolean {
    return this.getCattiaFeintProjectile(f) !== null;
  }

  private addCattiaBond(f: FighterState, amount: number, customWord?: string): void {
    if (f.characterId !== 'cattia' || !f.alive || amount <= 0) return;
    const prev = f.cattiaBondGauge;
    f.cattiaBondGauge = Math.min(100, prev + amount*(hasSoul(f,'catbond')?1.2:1));
    if (prev < 100 && f.cattiaBondGauge >= 100) {
      f.cattiaMood = 'fierce';
      f.cattiaSoulWord = 'きずなMAX！いっしょにいこう♪';
      f.cattiaSoulWordTimer = 2.2;
      f.skillGlowTimer = Math.max(f.skillGlowTimer, 0.5);
      if (f.isPlayer) this.emit('cattia_sfx', { kind: 'meow', pitch: 1.45, isPlayer: true });
    } else if (customWord) {
      f.cattiaSoulWord = customWord;
      f.cattiaSoulWordTimer = 1.4;
    }
  }

  private addAquariumFish(f: FighterState, amount: number): void {
    if (f.characterId !== 'aquarium' || !f.alive || amount <= 0) return;
    if (f.aquariumFishGainCd > 0) return;
    const maxStacks = f.imaginationReleased ? 12 : 8;
    if (f.aquariumFishStacks >= maxStacks) return;
    f.aquariumFishStacks = Math.min(maxStacks, f.aquariumFishStacks + amount);
    f.aquariumFishGainCd = 0.5;
  }

  private executeCattiaFeintLeap(f: FighterState, feintProj: ProjectileEntity): void {
    const w = WEAPONS[f.weaponId];
    const startX = f.x;
    const startZ = f.z;
    const rawDx = feintProj.x - startX;
    const rawDz = feintProj.z - startZ;
    const rawDist = Math.hypot(rawDx, rawDz);
    const dirX = rawDist > 0.05 ? rawDx / rawDist : f.facingX;
    const dirZ = rawDist > 0.05 ? rawDz / rawDist : f.facingZ;

    // Wall- and stage-bounds-safe destination resolution
    let dest = this.findSafePoint(feintProj.x, feintProj.z, f.radius);
    if (this.pointHitsAnyEnemyWall(dest.x, dest.z, f.radius * 0.92, f.id)) {
      for (let t = 0.9; t >= 0.0; t -= 0.1) {
        const cx = startX + (dest.x - startX) * t;
        const cz = startZ + (dest.z - startZ) * t;
        if (
          !this.pointHitsAnyEnemyWall(cx, cz, f.radius * 0.92, f.id) &&
          (this.isPointInEditorCut(cx, cz) || !this.pointHitsStaticObstacle(cx, cz, f.radius * 0.92))
        ) {
          dest = this.findSafePoint(cx, cz, f.radius);
          break;
        }
      }
    }

    // Consume active phantom and start normal Skill 1 cooldown (never allow spamming the phantom)
    const pIdx = this.projectiles.indexOf(feintProj);
    if (pIdx >= 0) this.projectiles.splice(pIdx, 1);
    f.cattiaFeintRecastTimer = 0;
    f.cattiaFeintProjId = null;
    f.skill1PendingCd = false;
    f.skill1Cooldown = Math.max(MIN_SKILL_COOLDOWN, w.combat.skill1Cooldown);

    // Emit departure trail, leap to phantom position, and resolve collisions cleanly
    this.emit('dash', { fighterId: f.id, x: startX, z: startZ, dirX, dirZ, color: 0x93c5fd });
    f.x = dest.x;
    f.z = dest.z;
    this.resolveFighterCollisions(f, false);
    if (rawDist > 0.15) {
      f.facingX = dirX;
      f.facingZ = dirZ;
    }
    f.vx = dirX * 5.0;
    f.vz = dirZ * 5.0;
    f.vy = Math.max(f.vy, 5.2);
    f.invulnTimer = Math.max(f.invulnTimer, 0.15);
    f.isCharging = false;
    f.chargeTimer = 0;
    f.skillGlowTimer = Math.max(f.skillGlowTimer, 0.65);

    // Immediately after leaping, next normal attack starts from the 3rd hit (lunging double-claw strike)
    f.cattiaComboStep = 2;
    f.cattiaComboResetTimer = 2.6;
    f.cattiaSoulWord = 'とびつくよっ！';
    f.cattiaSoulWordTimer = 1.6;

    this.emit('dash', { fighterId: f.id, x: f.x, z: f.z, dirX, dirZ, color: 0xfef3c7 });
    this.emit('cattia_sfx', { kind: 'meow', pitch: 1.4, isPlayer: f.isPlayer });
  }

  public isSkill1Active(f: FighterState): boolean {
    if (f.weaponId === 'umbrella') return f.parryTimer > 0;
    if (f.weaponId === 'enigma') return f.unknownCannonTimer > 0;
    if (f.weaponId === 'eraser') return f.nullShieldTimer > 0;
    if (f.weaponId === 'mouse') return f.clickMenuTimer > 0;
    if (f.weaponId === 'catheadband') return this.canRecastCattiaFeint(f);
    if (f.weaponId === 'kineticsneaker') return f.striderOverboostTimer > 0;
    if (f.weaponId === 'chalk') return f.chalkDrawMode === 'line';
    return false;
  }

  public isSkill2Active(f: FighterState): boolean {
    if (f.weaponId === 'railway') return f.rideTimer > 0;
    if (f.weaponId === 'enigma') return f.unknownSeparatedTimer > 0 || f.unknownRushTimer > 0;
    if (f.weaponId === 'eraser') return f.nullWingTimer > 0;
    if (f.weaponId === 'laptop') return f.progOptimizeTimer > 0;
    if (f.weaponId === 'glasses') return f.editorHyperTimer > 0;
    if (f.weaponId === 'catheadband') return this.zones.some((z) => z.ownerId === f.id && z.kind === 'cattia_purr_zone');
    if (f.weaponId === 'headphones') return f.musicBpmTimer > 0;
    if (f.weaponId === 'blocks') return f.constTitanShieldTimer > 0;
    if (f.weaponId === 'kineticsneaker') return f.striderWallKickTimer > 0;
    if (f.weaponId === 'drinkbottle') return f.drinkerDrinkMotionTimer > 0;
    if (f.weaponId === 'chalk') return f.chalkDrawMode === 'shape';
    return false;
  }

  public isUltActive(f: FighterState): boolean {
    if (f.weaponId === 'phone') return f.reiGameWorldTimer > 0;
    if (f.weaponId === 'enigma') return f.unknownPossessedTimer > 0;
    if (f.weaponId === 'eraser') return f.nullUltComboTimer > 0;
    if (f.weaponId === 'mouse') return f.clickTaskTimer > 0;
    if (f.weaponId === 'laptop') return this.zones.some((z) => z.ownerId === f.id && z.kind === 'prog_game_world');
    if (f.weaponId === 'glasses') return f.editorUploadLikesLeft > 0 || f.editorUploadCommentsLeft > 0;
    if (f.weaponId === 'catheadband') return this.summons.some((s) => s.ownerId === f.id && s.kind === 'cattia_giant_cat');
    if (f.weaponId === 'flipbook') return f.animOverdriveTimer > 0;
    if (f.weaponId === 'headphones') return f.musicClimaxTimer > 0;
    if (f.weaponId === 'blocks') return f.constTitanTimer > 0;
    if (f.weaponId === 'bowling') return f.bowlerUltTimer > 0;
    if (f.weaponId === 'pocketwatch') return this.zones.some((z) => z.ownerId === f.id && z.kind === 'chronos_clock_break');
    if (f.weaponId === 'kineticsneaker') return f.striderFullThrottleTimer > 0 || f.striderUltCharging;
    if (f.weaponId === 'drinkbottle') return f.drinkerRocketTimer > 0;
    if (f.weaponId === 'chalk') return f.chalkDrawMode === 'ult' || f.chalkUltQueue.length > 0;
    if (f.weaponId === 'flipphone') return f.renGroupCallTimer > 0;
    if (f.weaponId === 'stellarlantern') return f.lbUltChoiceOpen || f.lbUltSaveWorldTelegraph > 0;
    if(f.characterId==='broom')return this.zones.some(z=>z.ownerId===f.id&&z.kind==='broom_tornado'&&z.life>0);
    if(f.characterId==='bug')return f.bugUltTimer>0;
    if(f.characterId==='volt')return f.voltOverdrive>0;
    return false;
  }

  public canUseSkill1(f: FighterState): boolean {
    if (!f.alive) return false;
    if (f.chronosTimeStopTimer > 0 || f.stunTimer > 0 || f.sealSkillTimer > 0 || f.universalParryRecoveryTimer > 0 || f.universalParryTimer > 0) return false;
    if(this.canRecastCattiaFeint(f)||this.canRecastAsterOrb(f)) return true;
    // CLICK Skill 1 Context Menu / CHEMIST / CHALK draw mode / LIGHTBEARER lantern recall can be triggered anytime
    if (f.weaponId === 'mouse' && f.clickMenuTimer > 0) return true;
    if (f.weaponId === 'chemkit' && f.chemMenuTimer > 0) return true;
    if (f.weaponId === 'chalk' && f.chalkDrawMode === 'line') return true;
    if (f.weaponId === 'stellarlantern' && f.lbLanternDeployed && !f.lbLanternRecalling) return true;
    if (f.skill1PendingCd || this.isSkill1Active(f) || f.skill1Cooldown > 0) return false;
    if(f.characterId==='patch'&&(f.patchPoints<15||!this.patchAlly(f,8)))return false;
    if(f.characterId==='bug'&&f.bugGauge<15)return false;
    if(f.characterId==='volt'&&f.voltLock>0)return false;
    if (f.characterId === 'lightbearer') {
      if (f.lbLanternBroken || f.lbLanternRecalling) return false;
      if (!(this.sandboxInfinite && f.isPlayer) && f.lbLuminance < 20) return false;
    }
    if (f.characterId === 'rei' && f.reiBattery < REI_BATTERY_COST_SKILL1) return false;
    if (f.characterId === 'chalk' && !f.chalkInBlackboardWorld && f.chalkAmount < (hasSoul(f,'chalkregen')?10:15)) return false;
    if (f.characterId === 'unknown' && f.unknownSeparatedTimer > 0) return false;
    if (f.characterId === 'duelist' && f.duelistHand.length >= 5) return false;
    if (f.characterId === 'editor' && f.editorGlassesLostTimer > 0) return false;
    if (f.characterId === 'construction' && f.constTitanTimer > 0 && f.crusherMachineStopTimer > 0) return false;
    const cost = f.characterId==='mousetrap'&&f.mousetrapSelectedTrap==='dummy'?3:getEffectiveImagCost(f, WEAPONS[f.weaponId].combat.skill1Imagination);
    return f.imagination >= cost;
  }

  public canUseSkill2(f: FighterState): boolean {
    if (!f.alive) return false;
    if (f.chronosTimeStopTimer > 0 || f.stunTimer > 0 || f.sealSkillTimer > 0 || f.universalParryRecoveryTimer > 0 || f.universalParryTimer > 0) return false;
    if (f.weaponId === 'chalk' && f.chalkDrawMode === 'shape') return true;
    if (f.skill2PendingCd || this.isSkill2Active(f) || f.skill2Cooldown > 0) return false;
    if (f.characterId === 'lightbearer' && (f.lbLanternBroken || (!(this.sandboxInfinite && f.isPlayer) && f.lbLuminance < 20))) return false;
    if(f.characterId==='collector'&&f.collectorCaps<2)return false;
    if(f.characterId==='patch'&&f.patchPoints<20)return false;
    if(f.characterId==='bug'&&(f.bugGauge<20||f.bugDup>0))return false;
    if (f.characterId === 'volt' && (f.voltEnergy < (hasSoul(f,'voltlink')?6:8) || f.voltLinks.length > 0)) return false;
    if (f.characterId === 'rei' && (f.reiInventory.length === 0 || f.reiBattery < REI_BATTERY_COST_ITEM)) return false;
    if (f.characterId === 'chalk' && !f.chalkInBlackboardWorld && f.chalkAmount < 12) return false;
    if (f.characterId === 'ren' && f.renAddressBook.length === 0) return false;
    if (f.characterId === 'unknown' && f.unknownSeparatedTimer > 0) return false;
    if (f.characterId === 'editor' && f.editorGlassesLostTimer > 0) return false;
    if (f.characterId === 'construction' && f.constTitanTimer > 0 && f.crusherMachineStopTimer > 0) return false;
    if (f.characterId === 'mirror' && this.findBestMirrorClone(f) === null) return false;
    if (f.characterId === 'strider' && !this.isNearWallForWallKick(f, hasSoul(f,'strwall')?3.2:2.5)) return false;
    if (f.characterId === 'drinker') {
      const stockCost = f.drinkerActiveMix ? 2 : 1;
      if (f.drinkerStock < stockCost || f.drinkerDrinkMotionTimer > 0) return false;
    }
    // CONSTRUCTION & CHALK can always open/close their menu/draw mode when off CD
    if (f.characterId === 'construction' && f.constTitanTimer <= 0) return true;
    if (f.characterId === 'chalk') return true;
    const isUnknownPos = f.characterId === 'unknown' && f.unknownPossessedTimer > 0;
    const cost = isUnknownPos ? 20 : getEffectiveImagCost(f, WEAPONS[f.weaponId].combat.skill2Imagination);
    return f.imagination >= cost;
  }

  public canUseUlt(f: FighterState): boolean {
    if (!f.alive) return false;
    if (f.chronosTimeStopTimer > 0 || f.stunTimer > 0 || f.universalParryRecoveryTimer > 0 || f.universalParryTimer > 0) return false;
    if (f.weaponId === 'mouse' && f.clickTaskTimer > 0) return true;
    if (f.ultPendingCd || this.isUltActive(f) || f.ultCooldown > 0) return false;
    if (f.ultGauge < 100) return false;
    if (f.characterId === 'rei' && f.reiBattery < REI_BATTERY_COST_ULT) return false;
    if (f.characterId === 'unknown' && (f.unknownSeparatedTimer > 0 || f.unknownPossessedTimer > 0)) return false;
    if (f.characterId === 'editor' && f.editorGlassesLostTimer > 0) return false;
    return true;
  }

  public hasResonancePartner(f: FighterState): boolean {
    const partnerMap: Partial<Record<CharacterId, CharacterId[]>> = {
      programmer: ['editor', 'construction'],
      editor: ['programmer', 'animation', 'musician', 'bowler', 'chronos'],
      animation: ['editor', 'musician', 'chronos'],
      musician: ['editor', 'animation', 'chronos'],
      construction: ['programmer', 'cattia', 'bowler'],
      cattia: ['construction'],
      click: ['bowler'],
      bowler: ['chronos', 'click', 'editor', 'construction'],
      chronos: ['bowler', 'editor', 'animation', 'musician'],
    };
    const targets = partnerMap[f.characterId];
    if (!targets) return false;
    return this.fighters.some((other) => other.id !== f.id && other.team === f.team && targets.includes(other.characterId));
  }

  public getActiveResonanceForTeam(team: number): ZoneEntity | null {
    for (const z of this.zones) {
      if (z.kind === 'prog_game_world' && z.resonanceActive) {
        const owner = this.fighters.find((f) => f.id === z.ownerId);
        if (owner && owner.team === team) return z;
      }
    }
    return null;
  }

  private advanceCrusherAnalysis(crusher: FighterState, targetId: string): number {
    if (crusher.crusherAnalysisTargetId === targetId) {
      crusher.crusherAnalysisStacks = Math.min(4, crusher.crusherAnalysisStacks + 1);
    } else {
      crusher.crusherAnalysisTargetId = targetId;
      crusher.crusherAnalysisStacks = hasSoul(crusher,'cranalysis')?2:1;
    }
    return crusher.crusherAnalysisStacks * 0.125; // max 4 * 0.125 = 0.50 (50% armor/DR ignore)
  }

  private onCrusherPartDestroyed(crusher: FighterState, healHp: number, healImag: number): void {
    if (crusher.characterId !== 'crusher' || !crusher.alive) return;
    if (!crusher.imaginationReleased) {if(hasSoul(crusher,'crsalvage'))crusher.imagination=Math.min(crusher.maxImagination,crusher.imagination+5);return;}
    // 「巨大解体工場」: absorb destroyed parts to heal HP & Imagination
    crusher.hp = Math.min(crusher.maxHp, crusher.hp + healHp);
    crusher.imagination = Math.min(crusher.maxImagination, crusher.imagination + healImag);
    this.emit('pickup', { x: crusher.x, z: crusher.z, effect: 'heal' });
  }

  private damageWallByAttacker(wall: WallEntity, attacker: FighterState | null, dmg: number): void {
    if (wall.hp <= 0) return;
    if (attacker && attacker.characterId === 'crusher') {
      this.advanceCrusherAnalysis(attacker, wall.id);
    }
    wall.hp -= dmg;
    if (wall.hp <= 0 && attacker && attacker.characterId === 'crusher') {
      this.onCrusherPartDestroyed(attacker, wall.isDesktopWindow ? 14 : 10, wall.isDesktopWindow ? 18 : 14);
    }
  }

  private damageTitanPart(titan: FighterState, attacker: FighterState | null, partDmg: number): void {
    if (titan.characterId !== 'construction' || titan.constTitanTimer <= 0 || partDmg <= 0) return;
    const order: TitanPartKey[] = ['armor', 'rightArm', 'leftArm', 'legs', 'core'];
    const unbroken = order.filter((k) => !titan.constTitanParts[k].broken);
    if (unbroken.length === 0) return;
    // Target the lowest-HP unbroken part (simulates targeting weakened joints/armor)
    unbroken.sort((a, b) => titan.constTitanParts[a].hp - titan.constTitanParts[b].hp);
    const key = unbroken[0];
    const part = titan.constTitanParts[key];
    part.hp = Math.max(0, part.hp - partDmg);
    if (part.hp <= 0 && !part.broken) {
      part.broken = true;
      part.repairTimer = 6.0; // auto-repairs after 6s (or immediately via Skill 2) so never permanent!
      if (key === 'core') {
        // Core destroyed: reduces remaining robot duration by 5 seconds!
        titan.constTitanTimer = Math.max(0.1, titan.constTitanTimer - 5.0);
      }
      this.emit('hit', {
        x: titan.x,
        y: 1.8,
        z: titan.z,
        damage: partDmg,
        color: 0xef4444,
        isHeavy: true,
        targetId: titan.id,
        attackerId: attacker?.id ?? '',
      });
      if (attacker && attacker.characterId === 'crusher') {
        this.onCrusherPartDestroyed(attacker, 16, 20);
        this.emitCrusherRivalBanter(attacker, titan, 'break');
      }
    }
  }

  private damageCrusherDeployablesInArc(attacker: FighterState, range: number, arcRad: number, dmg: number): void {
    const faceAngle = Math.atan2(attacker.facingZ, attacker.facingX);
    for (let i = this.jumpPads.length - 1; i >= 0; i--) {
      const jp = this.jumpPads[i];
      if (jp.ownerId === attacker.id) continue;
      const jpOwner = this.fighters.find((ft) => ft.id === jp.ownerId);
      if (jpOwner && jpOwner.team === attacker.team) continue;
      const dx = jp.x - attacker.x;
      const dz = jp.z - attacker.z;
      const d = Math.hypot(dx, dz);
      if (d <= range + jp.radius) {
        let diff = Math.atan2(dz, dx) - faceAngle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        if (Math.abs(diff) <= arcRad * 0.5) {
          this.jumpPads.splice(i, 1);
          this.onCrusherPartDestroyed(attacker, 10, 14);
        }
      }
    }
    for (let i = this.zones.length - 1; i >= 0; i--) {
      const z = this.zones[i];
      if (z.kind !== 'const_shelter' || z.ownerId === attacker.id) continue;
      const zOwner = this.fighters.find((ft) => ft.id === z.ownerId);
      if (zOwner && zOwner.team === attacker.team) continue;
      if (Math.hypot(z.x - attacker.x, z.z - attacker.z) <= range + z.radius * 0.7) {
        z.life -= Math.max(2.0, dmg * 0.06);
        if (z.life <= 0) {
          this.zones.splice(i, 1);
          this.onCrusherPartDestroyed(attacker, 14, 18);
        }
      }
    }
  }

  private damageCrusherDeployablesAt(attacker: FighterState, x: number, z: number, rad: number, dmg: number): void {
    for (let i = this.jumpPads.length - 1; i >= 0; i--) {
      const jp = this.jumpPads[i];
      if (jp.ownerId === attacker.id) continue;
      const jpOwner = this.fighters.find((ft) => ft.id === jp.ownerId);
      if (jpOwner && jpOwner.team === attacker.team) continue;
      if (Math.hypot(jp.x - x, jp.z - z) <= rad + jp.radius) {
        this.jumpPads.splice(i, 1);
        this.onCrusherPartDestroyed(attacker, 10, 14);
      }
    }
    for (let i = this.zones.length - 1; i >= 0; i--) {
      const zn = this.zones[i];
      if (zn.kind !== 'const_shelter' || zn.ownerId === attacker.id) continue;
      const zOwner = this.fighters.find((ft) => ft.id === zn.ownerId);
      if (zOwner && zOwner.team === attacker.team) continue;
      if (Math.hypot(zn.x - x, zn.z - z) <= rad + zn.radius * 0.7) {
        zn.life -= Math.max(3.5, dmg * 0.08);
        if (zn.life <= 0) {
          this.zones.splice(i, 1);
          this.onCrusherPartDestroyed(attacker, 14, 18);
        }
      }
    }
  }

  private emitCrusherRivalBanter(crusher: FighterState, builder: FighterState, phase: 'titan' | 'break'): void {
    if (!crusher.isPlayer && !builder.isPlayer) return;
    if (crusher.crusherRivalBanterCd > 0) return;
    crusher.crusherRivalBanterCd = 14.0;
    this.quoteCooldown = 4.2;
    if (phase === 'titan') {
      this.emit('quote', {
        fighterId: crusher.id,
        dreamerName: 'CONSTRUCTION × CRUSHER',
        dreamerLine: '「今度のロボットは絶対に壊れないぞ！」 ／ 「じゃあ分解して確かめよう！」',
        soulName: '魂・タテル × 魂・カイ',
        soulLine: '「やめろおおお！！」 ／ 「まずは関節の構造から調べるか。」',
        text: '「じゃあ分解して確かめよう！」',
        color: '#facc15',
      });
    } else {
      this.emit('quote', {
        fighterId: crusher.id,
        dreamerName: 'CRUSHER',
        dreamerLine: '「関節パーツ分解完了！ 組み立て直せるかな？」',
        soulName: '魂・タテル × 魂・カイ',
        soulLine: '「やめろおおお！！」 ／ 「まずは関節の構造から調べるか。」',
        text: '「まずは関節の構造から調べるか。」',
        color: '#facc15',
      });
    }
  }

  private getChemColor(kind: ChemReagentKind): number {
    return kind === 'red' ? 0xef4444 : kind === 'blue' ? 0x22d3ee : 0x84cc16;
  }

  private spawnChemTrace(owner: FighterState, x: number, z: number, kind: ChemReagentKind, baseRad = 1.75): void {
    const cx = this.clampArena(x);
    const cz = this.clampArena(z);
    const ownTraces = this.zones.filter((zn) => zn.ownerId === owner.id && zn.kind === 'chem_trace');
    // Throwing the same reagent type onto an existing trace upgrades it (Lv.1 -> Lv.2 -> Lv.3) instead of placing a new one!
    const existing = ownTraces.find(
      (zn) => (zn.chemKind ?? 'red') === kind && Math.hypot(zn.x - cx, zn.z - cz) <= zn.radius + 1.15
    );
    if (existing) {
      const nextLv = Math.min(3, (existing.chemLevel ?? 1) + (hasSoul(owner,'chemlevel')?2:1));
      existing.chemLevel = nextLv;
      existing.life = 20.0;
      existing.maxLife = 20.0;
      const labMult = owner.chemInLab || owner.imaginationReleased ? 1.3 : 1.0;
      existing.radius = Math.min(3.8, (baseRad + (nextLv - 1) * 0.4) * labMult);
      return;
    }
    if (ownTraces.length >= (hasSoul(owner,'chemcap')?8:6)) {
      const oldest = ownTraces[0];
      const idx = this.zones.indexOf(oldest);
      if (idx >= 0) this.zones.splice(idx, 1);
    }
    const rad = (owner.chemInLab || owner.imaginationReleased ? baseRad * 1.3 : baseRad);
    this.zones.push({
      id: `zone_${this.nextEntityId++}`,
      ownerId: owner.id,
      kind: 'chem_trace',
      chemKind: kind,
      chemLevel: 1,
      x: cx,
      z: cz,
      dirX: 0,
      dirZ: 1,
      radius: rad,
      life: 20.0,
      maxLife: 20.0,
      tickTimer: 0,
      phase: 0,
      color: this.getChemColor(kind),
    });
  }

  private handleChemMixChoice(f: FighterState, reagent: ChemReagentKind): void {
    const need = f.imaginationReleased ? 3 : 2;
    f.chemMixBuffer.push(reagent);
    f.chemMenuTimer = 4.5;
    if (f.chemMixBuffer.length >= need) {
      const w = WEAPONS.chemkit;
      f.chemFormula = [...f.chemMixBuffer.slice(0, need)];
      f.chemMixBuffer = [];
      f.chemMenuTimer = 0;
      f.imagination = Math.max(0, f.imagination - getEffectiveImagCost(f, w.combat.skill1Imagination));
      f.skill1Cooldown = Math.max(MIN_SKILL_COOLDOWN, w.combat.skill1Cooldown);
      f.skillGlowTimer = 0.75;
      this.emit('skill', {
        fighterId: f.id,
        weaponId: 'chemkit',
        slot: 1,
        x: f.x,
        z: f.z,
        color: this.getChemColor(reagent),
      });
      if (f.isPlayer) this.emitBanter(f, 'skill', false, 0);
    }
  }

  private executeChemReaction(f: FighterState, attackId: string): void {
    const formula: ChemReagentKind[] = f.chemFormula.length > 0 ? [...f.chemFormula] : ['red'];
    f.chemFormula = [];

    const countR = formula.filter((r) => r === 'red').length;
    const countB = formula.filter((r) => r === 'blue').length;
    const countG = formula.filter((r) => r === 'green').length;
    const isTriple = formula.length >= 3;
    const tripleMult = isTriple ? 1.35 : 1.0;

    const dist = this.resolveCastDist(f, 6.2, 1.5, 9.5);
    const tx = this.clampArena(f.x + f.facingX * dist);
    const tz = this.clampArena(f.z + f.facingZ * dist);
    const rad = (isTriple ? 5 : 4.1)+(hasSoul(f,'chemrad')?.6:0);

    const col =
      countR > 0 && countB > 0 && countG > 0
        ? 0xec4899
        : countR > 0 && countB > 0
          ? 0xc084fc
          : countR >= countB && countR >= countG
            ? 0xef4444
            : countB >= countG
              ? 0x22d3ee
              : 0x84cc16;

    this.zones.push({
      id: `zone_${this.nextEntityId++}`,
      ownerId: f.id,
      kind: 'chem_reaction',
      chemKind: countR >= countB && countR >= countG ? 'red' : countB >= countG ? 'blue' : 'green',
      x: tx,
      z: tz,
      dirX: f.facingX,
      dirZ: f.facingZ,
      radius: rad,
      life: 0.75,
      maxLife: 0.75,
      tickTimer: 0,
      phase: 0,
      color: col,
    });

    // Leave a residual trace of the dominant reagent for Chain Reaction!
    const domKind: ChemReagentKind = countR >= countB && countR >= countG ? 'red' : countB >= countG ? 'blue' : 'green';
    this.spawnChemTrace(f, tx, tz, domKind, isTriple ? 2.4 : 1.9);

    // Damage & debuff enemies in reaction radius
    let dmg = 0;
    let kb = 8.0;
    let slowDur = 0;
    let slowFac = 0.7;
    let stunDur = 0;
    let healHp = 0;
    let healImag = 0;
    let speedBuff = 0;

    if (countR >= 2 && countB === 0 && countG === 0) {
      // 大爆発 (Red x2 or x3)
      dmg = Math.round(44 * tripleMult);
      kb = 15.0;
    } else if (countB >= 2 && countR === 0 && countG === 0) {
      // 絶対零度 (Blue x2 or x3)
      dmg = Math.round(26 * tripleMult);
      kb = 6.0;
      slowDur = 3.5;
      slowFac = 0.45;
      stunDur = isTriple ? 0.9 : 0.6;
    } else if (countG >= 2 && countR === 0 && countB === 0) {
      // 超再生 (Green x2 or x3)
      healHp = Math.round(38 * tripleMult);
      healImag = Math.round(15 * tripleMult);
      dmg = isTriple ? 18 : 0;
    } else if (countR > 0 && countB > 0 && countG > 0) {
      // トリニティ合成 (Red + Blue + Green!)
      dmg = 46;
      kb = 14.5;
      slowDur = 3.0;
      slowFac = 0.6;
      healHp = 32;
      healImag = 18;
      speedBuff = 3.0;
    } else if (countR > 0 && countB > 0) {
      // 蒸気爆発 (Red + Blue)
      dmg = Math.round(34 * tripleMult);
      kb = 12.5;
      slowDur = 2.5;
      slowFac = 0.65;
    } else if (countR > 0 && countG > 0) {
      // 活性燃焼 (Red + Green)
      dmg = Math.round(32 * tripleMult);
      kb = 10.0;
      healHp = Math.round(18 * tripleMult);
      speedBuff = 3.0;
    } else if (countB > 0 && countG > 0) {
      // 冷却再生 (Blue + Green)
      dmg = Math.round(22 * tripleMult);
      kb = 7.0;
      slowDur = 2.5;
      slowFac = 0.65;
      healHp = Math.round(22 * tripleMult);
    } else {
      // Unmixed fallback (single red reaction)
      dmg = 22;
      kb = 8.5;
    }

    for (const other of this.fighters) {
      if (!other.alive) continue;
      const dx = other.x - tx;
      const dz = other.z - tz;
      const d = Math.hypot(dx, dz);
      const inRange = d <= rad + other.radius;
      if (other.team === f.team) {
        if ((other.id === f.id || inRange) && healHp > 0) {
          other.hp = Math.min(other.maxHp, other.hp + healHp);
          if (healImag > 0 && other.id === f.id) {
            other.imagination = Math.min(other.maxImagination, other.imagination + healImag);
          }
          if (speedBuff > 0) {
            other.speedBuffTimer = Math.max(other.speedBuffTimer, speedBuff);
          }
        }
      } else if (inRange && dmg > 0) {
        const len = d || 1;
        const landed = this.applyDamage(other, f, dmg, (dx / len) * kb, (dz / len) * kb, col, true, {
          attackId,
          hitStopTier: isTriple ? 'ult' : 'heavy',
        });
        if (landed) {
          if (slowDur > 0) {
            other.slowTimer = Math.max(other.slowTimer, slowDur);
            other.slowFactor = Math.min(other.slowFactor, slowFac);
          }
          if (stunDur > 0 && other.stunImmunityTimer <= 0) {
            other.stunTimer = Math.max(other.stunTimer, stunDur);
            other.stunImmunityTimer = 2.5;
          }
        }
      }
    }
    // Skill 2 「化学反応」 also detonates existing reagent traces within reaction range with level scaling!
    const nearbyTraces = this.zones.filter(
      (zn) => zn.ownerId === f.id && zn.kind === 'chem_trace' && Math.hypot(zn.x - tx, zn.z - tz) <= rad + 2.0
    );
    if (nearbyTraces.length > 0) {
      const detIds = new Set(nearbyTraces.map((zn) => zn.id));
      this.zones = this.zones.filter((zn) => !detIds.has(zn.id));
      for (const tr of nearbyTraces) {
        this.detonateChemTrace(f, tr.x, tr.z, tr.chemKind ?? 'red', tr.chemLevel ?? 1);
      }
    }
    // Faster Skill 2 reaction rotation while inside Dream Lab
    if (f.chemInLab || f.imaginationReleased) {
      f.skill2Cooldown = Math.max(MIN_SKILL_COOLDOWN, f.skill2Cooldown * 0.8);
    }
    this.cameraShake = Math.max(this.cameraShake, isTriple ? 0.42 : 0.25);
  }

  private detonateChemTrace(owner: FighterState, x: number, z: number, kind: ChemReagentKind, level = 1): void {
    const lv = Math.max(1, Math.min(3, level));
    const lvMult = lv === 3 ? 1.75 : lv === 2 ? 1.35 : 1.0;
    const col = this.getChemColor(kind);
    const rad = (4.0 + (lv - 1) * 0.65) * (owner.chemInLab || owner.imaginationReleased ? 1.15 : 1.0);
    const atkId = `cchain_${this.nextAttackId++}`;
    this.zones.push({
      id: `zone_${this.nextEntityId++}`,
      ownerId: owner.id,
      kind: 'chem_reaction',
      chemKind: kind,
      x,
      z,
      dirX: 0,
      dirZ: 1,
      radius: rad,
      life: 0.55,
      maxLife: 0.55,
      tickTimer: 0,
      phase: 0,
      color: col,
    });
    for (const ft of this.fighters) {
      if (!ft.alive) continue;
      const dx = ft.x - x;
      const dz = ft.z - z;
      const d = Math.hypot(dx, dz);
      if (d > rad + ft.radius) continue;
      if (ft.team === owner.team) {
        if (kind === 'green') {
          ft.hp = Math.min(ft.maxHp, ft.hp + Math.round(16 * lvMult));
        }
      } else {
        const len = d || 1;
        const baseDetDmg = kind === 'red' ? 34 : kind === 'blue' ? 24 : 18;
        const detDmg = Math.round(baseDetDmg * lvMult);
        const landed = this.applyDamage(ft, owner, detDmg, (dx / len) * (11.5 + lv * 1.5), (dz / len) * (11.5 + lv * 1.5), col, true, {
          attackId: atkId,
          hitStopTier: lv >= 3 ? 'ult' : 'heavy',
          noUltCharge: true,
        });
        if (landed && kind === 'blue') {
          ft.slowTimer = Math.max(ft.slowTimer, 2.0 + lv * 0.6);
          ft.slowFactor = Math.min(ft.slowFactor, lv === 3 ? 0.45 : lv === 2 ? 0.55 : 0.65);
        }
      }
    }
    this.cameraShake = Math.max(this.cameraShake, 0.24 + lv * 0.06);
  }

  // ===================== MOUSETRAP HELPERS =====================
  private grantMousetrapMindStack(owner: FighterState): void {
    // Passive 「いたずら成功」: recover Imagination (+12) and boost speed & mindgame stacks
    owner.mousetrapMindStacks = Math.min(4, owner.mousetrapMindStacks + 1);
    owner.mousetrapMindDecayTimer = 6.0;
    owner.imagination = Math.min(owner.maxImagination, owner.imagination + 12);
    owner.speedBuffTimer = Math.max(owner.speedBuffTimer, 2.5);
  }

  private fireMousetrapZoneEffect(owner: FighterState, z: ZoneEntity, primaryTarget?: FighterState): void {
    const mindMult = 1 + owner.mousetrapMindStacks * 0.06;
    const atkId = `mtrap_${z.id}_${this.nextAttackId++}`;
    if(z.kind==='mousetrap_dummy')return;
    if(z.kind==='mousetrap_suction'){for(const t of this.fighters)if(t.alive&&t.team!==owner.team&&Math.hypot(t.x-z.x,t.z-z.z)<=4+t.radius)this.startSmoothPull(t,z.x,z.z,{duration:1.2,immunityDuration:2.5});this.emit('slash',{x:z.x,z:z.z,angle:0,radius:4,arc:Math.PI*2,color:0xa855f7,weaponId:owner.weaponId,isHeavy:false});return;}
    if(z.kind==='mousetrap_wire'){if(primaryTarget&&this.applyDamage(primaryTarget,owner,8,0,0,0xfb7185,false,{attackId:atkId,hitStopTier:'light'})&&primaryTarget.stunImmunityTimer<=0){primaryTarget.stunTimer=Math.max(primaryTarget.stunTimer,.8);primaryTarget.stunImmunityTimer=3.2;}this.emit('slash',{x:z.x,z:z.z,angle:0,radius:2,arc:Math.PI*2,color:0xfb7185,weaponId:owner.weaponId,isHeavy:false});return;}
    if (z.kind === 'mousetrap_snare') {
      if (primaryTarget) {
        const landed = this.applyDamage(primaryTarget, owner, Math.round(20 * mindMult), 0, 0, 0xf59e0b, true, {
          attackId: atkId,
          hitStopTier: 'normal',
        });
        if (landed && primaryTarget.stunImmunityTimer <= 0) {
          primaryTarget.stunTimer = Math.max(primaryTarget.stunTimer, 1.15);
          primaryTarget.stunImmunityTimer = 3.2;
        }
      }
    } else if (z.kind === 'mousetrap_pitfall') {
      this.emit('slash', { x: z.x, z: z.z, angle: 0, radius: z.radius + 0.6, arc: Math.PI * 2, color: 0x3f3f46, weaponId: 'toymousetrap', isHeavy: false });
      for (const ft of this.fighters) {
        if (!ft.alive || ft.id === owner.id || ft.team === owner.team) continue;
        if (Math.hypot(ft.x - z.x, ft.z - z.z) <= z.radius + 0.6 + ft.radius) {
          const landed = this.applyDamage(ft, owner, Math.round(16 * mindMult), 0, 0, 0x3f3f46, true, {
            attackId: atkId,
            hitStopTier: 'normal',
          });
          if (landed) {
            ft.slowTimer = Math.max(ft.slowTimer, 2.4);
            ft.slowFactor = Math.min(ft.slowFactor, 0.50);
          }
        }
      }
    } else if (z.kind === 'mousetrap_spring') {
      this.emit('slash', { x: z.x, z: z.z, angle: 0, radius: z.radius + 0.8, arc: Math.PI * 2, color: 0xa855f7, weaponId: 'toymousetrap', isHeavy: true });
      for (const ft of this.fighters) {
        if (!ft.alive || ft.id === owner.id || ft.team === owner.team) continue;
        const dist = Math.hypot(ft.x - z.x, ft.z - z.z);
        if (dist <= z.radius + 0.8 + ft.radius) {
          const len = dist || 1;
          this.applyDamage(ft, owner, Math.round(14 * mindMult), ((ft.x - z.x) / len) * 17.5, ((ft.z - z.z) / len) * 17.5, 0xa855f7, true, {
            attackId: atkId,
            hitStopTier: 'normal',
          });
        }
      }
    } else if (z.kind === 'mousetrap_bomb_box') {
      const blastRad = 3.6;
      this.emit('slash', { x: z.x, z: z.z, angle: 0, radius: blastRad, arc: Math.PI * 2, color: 0xef4444, weaponId: 'toymousetrap', isHeavy: true });
      for (const ft of this.fighters) {
        if (!ft.alive || ft.id === owner.id || ft.team === owner.team) continue;
        const dist = Math.hypot(ft.x - z.x, ft.z - z.z);
        if (dist <= blastRad + ft.radius) {
          const len = dist || 1;
          this.applyDamage(ft, owner, Math.round(24 * mindMult), ((ft.x - z.x) / len) * 13.5, ((ft.z - z.z) / len) * 13.5, 0xef4444, true, {
            attackId: atkId,
            hitStopTier: 'heavy',
          });
        }
      }
      this.cameraShake = Math.max(this.cameraShake, 0.28);
    } else if (z.kind === 'mousetrap_fake_heal') {
      const blastRad = 3.2;
      this.emit('slash', { x: z.x, z: z.z, angle: 0, radius: blastRad, arc: Math.PI * 2, color: 0xf97316, weaponId: 'toymousetrap', isHeavy: true });
      for (const ft of this.fighters) {
        if (!ft.alive || ft.id === owner.id || ft.team === owner.team) continue;
        const dist = Math.hypot(ft.x - z.x, ft.z - z.z);
        if (dist <= blastRad + ft.radius) {
          const len = dist || 1;
          this.applyDamage(ft, owner, Math.round(20 * mindMult), ((ft.x - z.x) / len) * 13.0, ((ft.z - z.z) / len) * 13.0, 0xf97316, true, {
            attackId: atkId,
            hitStopTier: 'heavy',
          });
        }
      }
    }
  }

  private explodeMousetrapDecoy(owner: FighterState, s: SummonEntity): void {
    const atkId = `decoy_${this.nextAttackId++}`;
    this.emit('slash', { x: s.x, z: s.z, angle: 0, radius: 3.6, arc: Math.PI * 2, color: 0xa855f7, weaponId: 'toymousetrap', isHeavy: true });
    const mindMult = 1 + owner.mousetrapMindStacks * 0.06;
    for (const ft of this.fighters) {
      if (!ft.alive || ft.id === owner.id || ft.team === owner.team) continue;
      const dx = ft.x - s.x;
      const dz = ft.z - s.z;
      const d = Math.hypot(dx, dz);
      if (d <= 3.6 + ft.radius) {
        const len = d || 1;
        this.applyDamage(ft, owner, Math.round(26 * mindMult), (dx / len) * 14.0, (dz / len) * 14.0, 0xa855f7, true, {
          attackId: atkId,
          hitStopTier: 'heavy',
        });
      }
    }
    // Skill 2 「おとり」 also triggers nearby traps around the decoy!
    const nearTrapRadius = owner.imaginationReleased ? 9.5 : 6.5;
    let activated=0;
    for (let i = this.zones.length - 1; i >= 0; i--) {
      const z = this.zones[i];
      if (
        z.ownerId === owner.id &&
        (this.isMouseTrap(z) && z.kind !== 'mousetrap_dummy') &&
        activated<2 && Math.hypot(z.x - s.x, z.z - s.z) <= nearTrapRadius
      ) {
        this.fireMousetrapZoneEffect(owner, z);
        activated++;this.zones.splice(i, 1);
      }
    }
    this.grantMousetrapMindStack(owner);
    this.cameraShake = Math.max(this.cameraShake, 0.3);
    if (s.trapLinked || owner.mousetrapChainActiveTimer > 0) {
      this.triggerMousetrapChain(owner, s.x, s.z);
    }
  }

  private triggerMousetrapChain(owner: FighterState, originX?: number, originZ?: number): void {
    const chainRange = owner.imaginationReleased ? 12.5 : 8.5;
    const ox = originX ?? owner.x;
    const oz = originZ ?? owner.z;
    const candidates: Array<{ x: number; z: number; kind: string; dist: number }> = [];
    for (let i = this.zones.length - 1; i >= 0; i--) {
      const z = this.zones[i];
      if (
        z.ownerId === owner.id &&
        (this.isMouseTrap(z) && z.kind !== 'mousetrap_dummy')
      ) {
        const d = Math.hypot(z.x - ox, z.z - oz);
        if (d <= chainRange || z.trapLinked) {
          candidates.push({ x: z.x, z: z.z, kind: z.kind, dist: d });
          this.zones.splice(i, 1);
        }
      }
    }
    for (let i = this.summons.length - 1; i >= 0; i--) {
      const s = this.summons[i];
      if (s.ownerId === owner.id && s.kind === 'mousetrap_decoy') {
        const d = Math.hypot(s.x - ox, s.z - oz);
        if (d <= chainRange || s.trapLinked) {
          candidates.push({ x: s.x, z: s.z, kind: 'decoy', dist: d });
          this.summons.splice(i, 1);
        }
      }
    }
    // Order nearest-first and cap at 8 nodes to prevent infinite loops!
    candidates.sort((a, b) => a.dist - b.dist);
    const capped = candidates.slice(0, 10);
    if (capped.length > 0) {
      owner.mousetrapChainQueue = capped.map((c, idx) => ({ x: c.x, z: c.z, kind: c.kind, step: idx }));
      owner.mousetrapChainTimer = 0.08;
    }
    owner.mousetrapChainActiveTimer = 0;
  }

  private detonateMousetrapChainNode(owner: FighterState, x: number, z: number, step = 0): void {
    const atkId = `mtchain_${this.nextAttackId++}`;
    const escalate = 1 + Math.min(0.6, step * 0.15); // Escalating damage per chain step (capped at 1.6x)
    const rad = owner.imaginationReleased ? 4.2 : 3.8;
    this.emit('slash', { x, z, angle: 0, radius: rad, arc: Math.PI * 2, color: 0xf97316, weaponId: 'toymousetrap', isHeavy: true });
    for (const ft of this.fighters) {
      if (!ft.alive || ft.id === owner.id || ft.team === owner.team) continue;
      const dx = ft.x - x;
      const dz = ft.z - z;
      const d = Math.hypot(dx, dz);
      if (d <= rad + ft.radius) {
        const dealt = owner.mousetrapChainHits[ft.id] ?? 0;
        const capRemain = Math.max(0, 68 - dealt);
        if (capRemain <= 0) continue;
        const dmg = Math.min(Math.round(18 * escalate), capRemain);
        owner.mousetrapChainHits[ft.id] = dealt + dmg;
        const len = d || 1;
        this.applyDamage(ft, owner, dmg, (dx / len) * 11.0, (dz / len) * 11.0, 0xf97316, true, {
          attackId: atkId,
          hitStopTier: 'normal',
          noUltCharge: true,
        });
      }
    }
    this.cameraShake = Math.max(this.cameraShake, 0.25);
  }

  private spawnMousetrapPrankGimmick(owner: FighterState, gimmick: MousetrapGimmickKind, fx?: number, fz?: number): void {
    const kind =
      gimmick === 'pitfall' ? 'mousetrap_pitfall' : gimmick === 'spring' ? 'mousetrap_spring' : 'mousetrap_fake_heal';
    const maxTraps = owner.imaginationReleased ? 10 : 6;
    const ownTraps = this.zones.filter(
      (z) =>
        z.ownerId === owner.id &&
        (this.isMouseTrap(z) && z.kind !== 'mousetrap_dummy')
    );
    if (ownTraps.length >= maxTraps) {
      const oi = this.zones.indexOf(ownTraps[0]);
      if (oi >= 0) this.zones.splice(oi, 1);
    }
    const tx = this.clampArena(fx ?? owner.x + owner.facingX * 3.6);
    const tz = this.clampArena(fz ?? owner.z + owner.facingZ * 3.6);
    this.zones.push({
      id: `zone_${this.nextEntityId++}`,
      ownerId: owner.id,
      kind,
      x: tx,
      z: tz,
      dirX: owner.facingX,
      dirZ: owner.facingZ,
      radius: 1.75,
      life: 16.0,
      maxLife: 16.0,
      tickTimer: 0,
      phase: 0,
      color: gimmick === 'spring' ? 0xa855f7 : gimmick === 'fake_heal' ? 0x22c55e : 0x1c1917,
      trapArmedTimer: 0.2,
      trapLinked: owner.mousetrapChainActiveTimer > 0,
    });
    owner.mousetrapGimmickCd = 2.0;
  }

  // ===================== SWITCH HELPERS =====================
  private isSwitchTriggerDevice(kind: SwitchDeviceKind): boolean {
    return kind === 'sensor' || kind === 'timer' || kind === 'button';
  }

  private getSwitchDeviceColor(kind: SwitchDeviceKind): number {
    switch (kind) {
      case 'bomb':
        return 0xef4444;
      case 'spring':
        return 0xf59e0b;
      case 'laser':
        return 0x22d3ee;
      case 'emp':
        return 0xa855f7;
      case 'sensor':
        return 0x10b981;
      case 'timer':
        return 0x3b82f6;
      case 'button':
        return 0xf43f5e;
    }
  }

  /** Cycle-checked directed wire toggle between two SWITCH devices (forbids infinite loops!). */
  private toggleSwitchWire(owner: FighterState, fromId: string, toId: string): void {
    if (fromId === toId) return;
    const from = this.zones.find((z) => z.id === fromId && z.ownerId === owner.id && z.kind === 'switch_device');
    const to = this.zones.find((z) => z.id === toId && z.ownerId === owner.id && z.kind === 'switch_device');
    if (!from || !to) return;
    if (!from.switchTargets) from.switchTargets = [];
    const existingIdx = from.switchTargets.indexOf(toId);
    if (existingIdx >= 0) {
      from.switchTargets.splice(existingIdx, 1);
      return;
    }
    // Cycle detection BFS: ensure `to` cannot already reach `from`
    const visited = new Set<string>();
    const queue = [toId];
    while (queue.length > 0) {
      const curId = queue.shift()!;
      if (curId === fromId) return; // Would form a cycle — rejected!
      if (visited.has(curId)) continue;
      visited.add(curId);
      const cur = this.zones.find((z) => z.id === curId && z.ownerId === owner.id && z.kind === 'switch_device');
      if (cur?.switchTargets) {
        for (const nxt of cur.switchTargets) {
          if (!visited.has(nxt)) queue.push(nxt);
        }
      }
    }
    from.switchTargets.push(toId);
    from.switchLinked = true;
    to.switchLinked = true;
  }

  /** Passive 「からくり回路網」: auto-link newly placed device to nearby own devices (cycle-safe). */
  private autoLinkSwitchDevice(owner: FighterState, newDev: ZoneEntity): void {
    const isNewTrigger = this.isSwitchTriggerDevice(newDev.switchDeviceKind ?? 'bomb');
    const ownDevs = this.zones.filter(
      (z) => z.ownerId === owner.id && z.kind === 'switch_device' && z.id !== newDev.id
    );
    const linkRange = (owner.imaginationReleased ? 14 : 11.5)+(hasSoul(owner,'swlink')?2.5:0);
    for (const other of ownDevs) {
      const dist = Math.hypot(other.x - newDev.x, other.z - newDev.z);
      if (dist > linkRange) continue;
      const isOtherTrigger = this.isSwitchTriggerDevice(other.switchDeviceKind ?? 'bomb');
      if (isNewTrigger && !isOtherTrigger) {
        if (!newDev.switchTargets?.includes(other.id)) {
          this.toggleSwitchWire(owner, newDev.id, other.id);
        }
      } else if (!isNewTrigger && isOtherTrigger) {
        if (!other.switchTargets?.includes(newDev.id)) {
          this.toggleSwitchWire(owner, other.id, newDev.id);
        }
      } else if (!isNewTrigger && !isOtherTrigger && dist <= 9.5) {
        // Chain-link nearby actuators so triggering one cascades across the trap cluster
        if (!other.switchTargets?.includes(newDev.id) && !newDev.switchTargets?.includes(other.id)) {
          this.toggleSwitchWire(owner, other.id, newDev.id);
        }
      }
    }
  }

  private fireSwitchTriggerNode(owner: FighterState, trigger: ZoneEntity, powerMult: number): void {
    const gate: SwitchLogicGate = owner.imaginationReleased ? owner.switchLogicGate : 'OR';
    if (gate === 'DELAY') {
      trigger.switchDelayPending = 1.1;
      trigger.switchDelayPower = powerMult * 1.15;
      return;
    }
    if (gate === 'AND') {
      // AND gate: requires either >=2 trigger devices active or an enemy near any device
      const triggers = this.zones.filter(
        (z) => z.ownerId === owner.id && z.kind === 'switch_device' && this.isSwitchTriggerDevice(z.switchDeviceKind ?? 'bomb')
      );
      if (triggers.length >= 2) {
        const activeCount = triggers.filter(
          (t) => t.id === trigger.id || t.switchSensorActive || (t.switchRetriggerCd && t.switchRetriggerCd > 0)
        ).length;
        if (activeCount < 2) return;
      }
    }
    this.propagateSwitchSignal(owner, trigger, powerMult, new Set<string>([trigger.id]), 0);
  }

  /** Event-driven signal propagation with visited set & depth cap (zero per-frame recalculation, no cycles). */
  private propagateSwitchSignal(
    owner: FighterState,
    source: ZoneEntity,
    powerMult: number,
    visited: Set<string>,
    depth: number
  ): void {
    if (depth >= 8) return;
    const targets = source.switchTargets ?? [];
    let activatedCount = 0;
    if (targets.length > 0) {
      for (const tid of targets) {
        if (visited.has(tid)) continue;
        visited.add(tid);
        const target = this.zones.find((z) => z.id === tid && z.ownerId === owner.id && z.kind === 'switch_device');
        if (!target) continue;
        if (this.isSwitchTriggerDevice(target.switchDeviceKind ?? 'bomb')) {
          this.propagateSwitchSignal(owner, target, powerMult, visited, depth + 1);
        } else if (this.activateSwitchDevice(owner, target, powerMult, false)) {
          activatedCount++;
          if (target.switchTargets && target.switchTargets.length > 0) {
            this.propagateSwitchSignal(owner, target, powerMult, visited, depth + 1);
          }
        }
      }
    } else {
      // Fallback: if trigger has no explicit wires yet, fire nearest actuator within 8m
      const nearAct = this.zones.find(
        (z) =>
          z.ownerId === owner.id &&
          z.kind === 'switch_device' &&
          !this.isSwitchTriggerDevice(z.switchDeviceKind ?? 'bomb') &&
          Math.hypot(z.x - source.x, z.z - source.z) <= 8.5
      );
      if (nearAct && this.activateSwitchDevice(owner, nearAct, powerMult, false)) {
        activatedCount++;
      }
    }
    if (activatedCount > 0) {
      owner.imagination = Math.min(owner.maxImagination, owner.imagination + Math.min(18, activatedCount * 6));
      owner.speedBuffTimer = Math.max(owner.speedBuffTimer, 2.0);
    }
  }

  private triggerAllSwitchDevices(owner: FighterState, powerMult = 1.0, ignoreCd = false): void {
    let activatedCount = 0;
    for (const z of this.zones) {
      if (
        z.ownerId === owner.id &&
        z.kind === 'switch_device' &&
        !this.isSwitchTriggerDevice(z.switchDeviceKind ?? 'bomb') &&
        (z.switchLinked || ignoreCd)
      ) {
        if (this.activateSwitchDevice(owner, z, powerMult, ignoreCd)) {
          activatedCount++;
        }
      }
    }
    if (activatedCount > 0) {
      owner.imagination = Math.min(owner.maxImagination, owner.imagination + Math.min(18, activatedCount * 6));
      owner.speedBuffTimer = Math.max(owner.speedBuffTimer, 2.0);
    }
  }

  private activateSwitchDevice(owner: FighterState, z: ZoneEntity, powerMult = 1.0, ignoreCd = false): boolean {
    if (!ignoreCd && z.switchRetriggerCd && z.switchRetriggerCd > 0) return false;
    const kind = z.switchDeviceKind ?? 'bomb';
    if (this.isSwitchTriggerDevice(kind)) return false;
    z.switchRetriggerCd = owner.imaginationReleased ? 1.4 : 2.2;
    const atkId = `swdev_${this.nextAttackId++}`;
    if (kind === 'laser') {
      this.spawnProjectile(
        owner,
        'switch_laser',
        z.dirX,
        z.dirZ,
        28.0,
        0.48,
        Math.round(22 * powerMult),
        6.0,
        0.42,
        true,
        true,
        0x22d3ee,
        atkId,
        false,
        0,
        { maxPierceHits: 3 }
      );
      const lastP = this.projectiles[this.projectiles.length - 1];
      if (lastP) {
        lastP.x = z.x;
        lastP.z = z.z;
      }
      return true;
    }
    const rad = kind === 'bomb' ? 3.5 : kind === 'emp' ? 3.2 : 2.8;
    const col = kind === 'bomb' ? 0xef4444 : kind === 'emp' ? 0xa855f7 : 0xf59e0b;
    this.emit('slash', { x: z.x, z: z.z, angle: 0, radius: rad, arc: Math.PI * 2, color: col, weaponId: 'redbutton', isHeavy: true });
    for (const ft of this.fighters) {
      if (!ft.alive) continue;
      const dx = ft.x - z.x;
      const dz = ft.z - z.z;
      const d = Math.hypot(dx, dz);
      if (d > rad + ft.radius) continue;
      if (ft.team === owner.team) {
        if (kind === 'spring') ft.speedBuffTimer = Math.max(ft.speedBuffTimer, 2.0);
        continue;
      }
      const len = d || 1;
      if (kind === 'bomb') {
        this.applyDamage(ft, owner, Math.round(26 * powerMult), (dx / len) * 13.5, (dz / len) * 13.5, col, true, {
          attackId: atkId,
          hitStopTier: 'heavy',
        });
      } else if (kind === 'spring') {
        this.applyDamage(ft, owner, Math.round(14 * powerMult), (dx / len) * 17.0, (dz / len) * 17.0, col, true, {
          attackId: atkId,
          hitStopTier: 'normal',
        });
      } else if (kind === 'emp') {
        const landed = this.applyDamage(ft, owner, Math.round(16 * powerMult), 0, 0, col, true, {
          attackId: atkId,
          hitStopTier: 'normal',
        });
        if (landed && ft.stunImmunityTimer <= 0) {
          ft.stunTimer = Math.max(ft.stunTimer, 1.1);
          ft.stunImmunityTimer = 3.2;
        }
      }
    }
    return true;
  }

  // ===================== SLIME HELPERS =====================
  private applySlimeStickyStack(target: FighterState, amount = 1): void {
    target.slimeStickyStacks = Math.min(3, target.slimeStickyStacks + amount);
    target.slimeStickyTimer = 5.0;
  }

  /**
   * Sub-stepped wall- and obstacle-safe displacement used by both smooth pull and
   * smooth knockback so fighters slide cleanly along corners and never clip walls or leave the arena.
   */
  private stepFighterSafely(
    f: FighterState,
    stepDx: number,
    stepDz: number
  ): { hitX: boolean; hitZ: boolean; blocked: boolean } {
    const stepDist = Math.hypot(stepDx, stepDz);
    if (stepDist < 1e-6) return { hitX: false, hitZ: false, blocked: false };
    const subSteps = Math.max(1, Math.min(8, Math.ceil(stepDist / 0.25)));
    const subDx = stepDx / subSteps;
    const subDz = stepDz / subSteps;
    let hitX = false;
    let hitZ = false;
    let blocked = false;
    const limit = ARENA_HALF_SIZE - f.radius;

    for (let si = 0; si < subSteps; si++) {
      const rawNx = f.x + subDx;
      const rawNz = f.z + subDz;
      if (Math.abs(rawNx) > limit) hitX = true;
      if (Math.abs(rawNz) > limit) hitZ = true;
      const nx = Math.max(-limit, Math.min(limit, rawNx));
      const nz = Math.max(-limit, Math.min(limit, rawNz));
      const inCut = this.isPointInEditorCut(nx, nz);
      const hitObs =
        !inCut &&
        (this.pointHitsStaticObstacle(nx, nz, f.radius * 0.9) ||
          this.pointHitsAnyEnemyWall(nx, nz, f.radius * 0.9, f.id));
      if (hitObs) {
        const tryX = Math.max(-limit, Math.min(limit, f.x + subDx));
        const tryZ = Math.max(-limit, Math.min(limit, f.z + subDz));
        const xOk =
          Math.abs(subDx) > 0.001 &&
          !this.pointHitsStaticObstacle(tryX, f.z, f.radius * 0.9) &&
          !this.pointHitsAnyEnemyWall(tryX, f.z, f.radius * 0.9, f.id);
        const zOk =
          Math.abs(subDz) > 0.001 &&
          !this.pointHitsStaticObstacle(f.x, tryZ, f.radius * 0.9) &&
          !this.pointHitsAnyEnemyWall(f.x, tryZ, f.radius * 0.9, f.id);
        if (xOk) {
          f.x = tryX;
          hitZ = true;
        } else if (zOk) {
          f.z = tryZ;
          hitX = true;
        } else {
          hitX = true;
          hitZ = true;
          blocked = true;
          break;
        }
      } else {
        f.x = nx;
        f.z = nz;
      }
    }
    return { hitX, hitZ, blocked };
  }

  /**
   * Applies smooth velocity-based knockback on a dedicated velocity channel (kbVx/kbVz)
   * that glides and decelerates smoothly over fixed 60Hz ticks with wall-safe sub-stepping.
   */
  private applySmoothKnockback(
    target: FighterState,
    kbX: number,
    kbZ: number,
    opts?: { applyResist?: boolean }
  ): void {
    if (!target.alive) return;
    if (target.rideTimer > 0 || target.nullWingTimer > 0 || target.clickShieldTimer > 0) return;
    const rawMag = Math.hypot(kbX, kbZ);
    if (rawMag <= 0.1) return;

    let kbMult = 1.0;
    if (opts?.applyResist !== false) {
      if (isMeleeArchetype(target.characterId)) kbMult *= MELEE_KB_RESIST_MULT;
      if (target.characterId === 'rei' && target.reiActiveApp === 'shooting') kbMult *= 1.35;
      if (target.constTitanTimer > 0) kbMult *= 0.45;
      if (rawMag > 0.5) {
        const diminish = Math.max(0.4, 1.0 - target.kbRecentHits * 0.2);
        kbMult *= diminish;
        target.kbRecentHits = Math.min(4, target.kbRecentHits + 1);
        target.kbDiminishTimer = 1.5;
      }
    }

    target.kbVx += kbX * kbMult;
    target.kbVz += kbZ * kbMult;
    const maxKbSpeed = 26.0;
    const newSpeed = Math.hypot(target.kbVx, target.kbVz);
    if (newSpeed > maxKbSpeed) {
      const s = maxKbSpeed / newSpeed;
      target.kbVx *= s;
      target.kbVz *= s;
    }
  }

  /**
   * Starts a unified smooth forced-pull toward (goalX, goalZ) over fixed 60Hz ticks
   * instead of teleporting the target in a single frame. Respects invulnerability,
   * position-control immunity, and BLOCK TITAN resistance, with per-frame wall collision.
   */
  private startSmoothPull(
    target: FighterState,
    goalX: number,
    goalZ: number,
    opts?: {
      duration?: number;
      ignoreTitan?: boolean;
      ignorePositionControlImmunity?: boolean;
      immunityDuration?: number;
      afterHit?: boolean;
    }
  ): boolean {
    if (!target.alive) return false;
    if (
      (!opts?.afterHit && target.invulnTimer > 0) ||
      target.rideTimer > 0 ||
      target.nullWingTimer > 0 ||
      target.clickShieldTimer > 0
    ) {
      return false;
    }
    if (!opts?.ignoreTitan && target.constTitanTimer > 0) return false;
    if (!opts?.ignorePositionControlImmunity && target.positionControlImmunityTimer > 0) return false;

    const clampedX = this.clampArena(goalX);
    const clampedZ = this.clampArena(goalZ);
    const dist = Math.hypot(clampedX - target.x, clampedZ - target.z);
    if (dist < 0.08) return false;

    const duration = opts?.duration ?? Math.max(0.22, Math.min(0.45, 0.18 + dist * 0.022));
    target.pullStartX = target.x;
    target.pullStartZ = target.z;
    target.pullGoalX = clampedX;
    target.pullGoalZ = clampedZ;
    target.pullDuration = duration;
    target.pullTimer = duration;
    target.pullLastT = 0;
    target.isCharging = false;
    target.chargeTimer = 0;
    target.vx = 0;
    target.vz = 0;
    target.kbVx = 0;
    target.kbVz = 0;
    if (opts?.immunityDuration && opts.immunityDuration > 0) {
      target.positionControlImmunityTimer = Math.max(target.positionControlImmunityTimer, opts.immunityDuration);
    }
    return true;
  }

  private pullFighterSafely(target: FighterState, goalX: number, goalZ: number, duration?: number): void {
    this.startSmoothPull(target, goalX, goalZ, { duration, afterHit: true });
  }

  // ===================== CARD MAKER HELPERS =====================
  private getCardElementColor(el: CardElementKind): number {
    if (el === 'fire') return 0xef4444;
    if (el === 'water') return 0x38bdf8;
    if (el === 'electric') return 0xfacc15;
    if (el === 'ice') return 0x67e8f9;
    return 0x6366f1;
  }

  private cycleCardDraftField(f: FighterState, field: 'method' | 'element' | 'effect' | 'secondaryEffect' | 'trigger'): void {
    if (field === 'method') {
      const list: CardMethodKind[] = ['line', 'homing', 'aoe', 'trap'];
      f.cardDraftMethod = list[(list.indexOf(f.cardDraftMethod) + 1) % list.length];
    } else if (field === 'element') {
      const list: CardElementKind[] = ['fire', 'water', 'electric', 'ice', 'none'];
      f.cardDraftElement = list[(list.indexOf(f.cardDraftElement) + 1) % list.length];
    } else if (field === 'effect') {
      const list: CardEffectKind[] = ['heal', 'slow', 'pull', 'knockback'];
      f.cardDraftEffect = list[(list.indexOf(f.cardDraftEffect) + 1) % list.length];
    } else if (field === 'secondaryEffect') {
      const list: Array<CardEffectKind | null> = [null, 'heal', 'slow', 'pull', 'knockback'];
      const curIdx = list.indexOf(f.cardDraftSecondaryEffect);
      f.cardDraftSecondaryEffect = list[(curIdx + 1) % list.length];
    } else {
      const list: CardTriggerKind[] = ['instant', 'delay', 'proximity'];
      f.cardDraftTrigger = list[(list.indexOf(f.cardDraftTrigger) + 1) % list.length];
    }
  }

  private buildCraftedCardObject(
    f: FighterState,
    method: CardMethodKind,
    element: CardElementKind,
    effect: CardEffectKind,
    trigger: CardTriggerKind,
    customName?: string,
    secondaryEffect?: CardEffectKind | null
  ): CraftedCardDef {
    const studioBonus = f.imaginationReleased || f.cardInStudio;
    return validateAndNormalizeCard(
      {
        id: `card_${this.nextEntityId++}`,
        name: customName || undefined,
        author: f.name,
        method,
        element,
        effect,
        secondaryEffect: studioBonus ? (secondaryEffect ?? undefined) : undefined,
        trigger,
        isStudioSpecial: studioBonus,
      },
      f.cardCraftPoints
    );
  }

  private craftCustomCard(f: FighterState): void {
    const studioBonus = f.imaginationReleased || f.cardInStudio;
    const secEff = studioBonus ? f.cardDraftSecondaryEffect : null;
    const bal = calculateCardBalance(
      f.cardDraftMethod,
      f.cardDraftElement,
      f.cardDraftEffect,
      f.cardDraftTrigger,
      secEff,
      f.cardCraftPoints,
      studioBonus
    );
    const card = this.buildCraftedCardObject(
      f,
      f.cardDraftMethod,
      f.cardDraftElement,
      f.cardDraftEffect,
      f.cardDraftTrigger,
      f.cardDraftName,
      secEff
    );
    // Hybrid crafting: in-match crafting writes to the 1 temporary instant slot (never overwrites saved pre-made cards!)
    f.cardTempSlot = card;
    f.cardActiveIdx = -1;
    f.cardCraftPoints = Math.max(0, f.cardCraftPoints - Math.min(f.cardCraftPoints, Math.round(bal.craftPoints * (hasSoul(f,'cardcraft')?.30:.45))));
    this.emit('card_crafted', { fighterId: f.id, isPlayer: f.isPlayer, card });
  }

  private castCraftedCard(f: FighterState, card: CraftedCardDef, attackId: string, isUltPack: boolean): void {
    const col = this.getCardElementColor(card.element);
    const secondaryEffect: CardEffectKind | undefined =
      card.secondaryEffect ??
      (card.isStudioSpecial ? (card.effect === 'heal' ? 'slow' : 'heal') : undefined);
    if (card.method === 'trap' || card.trigger === 'proximity') {
      const dist = this.resolveCastDist(f, 5.2, 1.5, 8.0);
      this.zones.push({
        id: `zone_${this.nextEntityId++}`,
        ownerId: f.id,
        kind: 'card_trap',
        cardDef: card,
        x: this.clampArena(f.x + f.facingX * dist),
        z: this.clampArena(f.z + f.facingZ * dist),
        dirX: f.facingX,
        dirZ: f.facingZ,
        radius: 2.1,
        life: 14.0,
        maxLife: 14.0,
        tickTimer: 0,
        phase: 0,
        color: col,
        trapArmedTimer: 0.35,
      });
      return;
    }
    if (card.method === 'aoe' || card.trigger === 'delay') {
      const dist = this.resolveCastDist(f, 5.6, 1.5, 8.5);
      const tx = this.clampArena(f.x + f.facingX * dist);
      const tz = this.clampArena(f.z + f.facingZ * dist);
      if (card.trigger === 'delay') {
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: 'card_delay_aoe',
          cardDef: card,
          x: tx,
          z: tz,
          dirX: f.facingX,
          dirZ: f.facingZ,
          radius: 3.6,
          life: 1.0,
          maxLife: 1.0,
          tickTimer: 0,
          phase: 0,
          color: col,
        });
      } else {
        this.detonateCraftedCardAoE(f, card, tx, tz, attackId, isUltPack);
      }
      return;
    }
    this.spawnProjectile(
      f,
      'card_custom',
      f.facingX,
      f.facingZ,
      card.method === 'homing' ? 18.0 : 23.0,
      0.50,
      card.power,
      card.effect === 'knockback' ? 12.0 : 6.0,
      0.72,
      false,
      true,
      col,
      attackId,
      false,
      0,
      {
        homing: card.method === 'homing',
        noUltCharge: isUltPack,
        cardElement: card.element,
        cardEffect: card.effect,
        cardSecondaryEffect: secondaryEffect,
      }
    );
  }

  private detonateCraftedCardAoE(owner: FighterState, card: CraftedCardDef, x: number, z: number, attackId: string, noUlt = false): void {
    const col = this.getCardElementColor(card.element);
    const rad = 3.6;
    this.emit('slash', { x, z, angle: 0, radius: rad, arc: Math.PI * 2, color: col, weaponId: 'blankcards', isHeavy: true });
    const secEff = card.secondaryEffect ?? (card.isStudioSpecial ? (card.effect === 'slow' ? 'knockback' : 'slow') : undefined);
    if (card.effect === 'heal' || secEff === 'heal') {
      owner.hp = Math.min(owner.maxHp, owner.hp + 10);
    }
    for (const ft of this.fighters) {
      if (!ft.alive || ft.id === owner.id || ft.team === owner.team) continue;
      const dx = ft.x - x;
      const dz = ft.z - z;
      const d = Math.hypot(dx, dz);
      if (d <= rad + ft.radius) {
        const len = d || 1;
        const kb = card.effect === 'knockback' || secEff === 'knockback' ? 13.5 : 6.0;
        const landed = this.applyDamage(ft, owner, card.power, (dx / len) * kb, (dz / len) * kb, col, true, {
          attackId,
          hitStopTier: 'normal',
          noUltCharge: noUlt,
        });
        if (landed) {
          this.applyCardEffectOnHit(owner, ft, card.effect);
          if (secEff) {
            this.applyCardEffectOnHit(owner, ft, secEff);
          }
        }
      }
    }
  }

  private applyCardEffectOnHit(owner: FighterState, target: FighterState, eff: CardEffectKind): void {
    if (eff === 'heal') {
      owner.hp = Math.min(owner.maxHp, owner.hp + 10);
    } else if (eff === 'slow') {
      target.slowTimer = Math.max(target.slowTimer, 2.0);
      target.slowFactor = Math.min(target.slowFactor, 0.65);
    } else if (eff === 'pull' && target.positionControlImmunityTimer <= 0 && target.constTitanTimer <= 0) {
      const goalX = this.clampArena(owner.x + owner.facingX * 2.4);
      const goalZ = this.clampArena(owner.z + owner.facingZ * 2.4);
      this.pullFighterSafely(target, goalX, goalZ);
      target.positionControlImmunityTimer = 1.6;
    } else if (eff === 'knockback') {
      const dx = target.x - owner.x;
      const dz = target.z - owner.z;
      const d = Math.hypot(dx, dz) || 1;
      this.applySmoothKnockback(target, (dx / d) * 10.0, (dz / d) * 10.0, { applyResist: true });
    }
  }

  // ===================== DUELIST HELPERS =====================
  private shuffleDeckEntries(entries: DuelistDeckCardEntry[]): DuelistDeckCardEntry[] {
    const copy = entries.map((e) => (e.kind === 'monster' ? { ...e } : { ...e, card: { ...e.card } }));
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  private buildInitialDuelistState(isPlayer: boolean): {
    duelistDeckTemplate: DuelistDeckCardEntry[];
    duelistDeck: DuelistDeckCardEntry[];
    duelistHand: DuelistDeckCardEntry[];
    duelistSelectedHandIdx: number;
    duelistLegendKind: DuelistLegendKind;
  } {
    const cfg = isPlayer ? sanitizeDuelistDeck(this.playerDuelistDeck) : createDefaultDuelistDeck();
    const deck = this.shuffleDeckEntries(cfg.cards);
    const hand: DuelistDeckCardEntry[] = [];
    for (let i = 0; i < 3 && deck.length > 0; i++) {
      hand.push(deck.pop()!);
    }
    return {
      duelistDeckTemplate: cfg.cards,
      duelistDeck: deck,
      duelistHand: hand,
      duelistSelectedHandIdx: 0,
      duelistLegendKind: cfg.legend,
    };
  }

  private drawDuelistCard(f: FighterState, count = 1): void {
    for (let i = 0; i < count; i++) {
      if (f.duelistHand.length >= 5) break; // Strict max hand 5
      if (f.duelistDeck.length === 0) {
        const tpl = f.duelistDeckTemplate.length === 16 ? f.duelistDeckTemplate : createDefaultDuelistDeck().cards;
        f.duelistDeck = this.shuffleDeckEntries(tpl);
      }
      const drawn = f.duelistDeck.pop();
      if (drawn) f.duelistHand.push(drawn);
    }
  }

  /** Returns the first available Fusion recipe matching 2 active summons owned by f. */
  public findAvailableDuelistFusion(f: FighterState): { recipe: (typeof DUELIST_FUSION_RECIPES)[number]; a: SummonEntity; b: SummonEntity } | null {
    const mons = this.summons.filter((s) => s.ownerId === f.id && s.kind === 'duel_monster' && !s.duelFusionKind);
    for (const recipe of DUELIST_FUSION_RECIPES) {
      const [m1, m2] = recipe.ingredients;
      const a = mons.find((s) => s.duelCardKind === m1);
      const b = mons.find((s) => s.duelCardKind === m2 && s.id !== a?.id);
      if (a && b) return { recipe, a, b };
    }
    return null;
  }

  private tryDuelistFusionSummon(f: FighterState): boolean {
    if (!f.imaginationReleased && !f.duelistInField) return false;
    const match = this.findAvailableDuelistFusion(f);
    if (!match) return false;
    const { recipe, a, b } = match;
    const fx = (a.x + b.x) * 0.5;
    const fz = (a.z + b.z) * 0.5;
    this.summons = this.summons.filter((s) => s.id !== a.id && s.id !== b.id);
    this.summons.push({
      id: `sum_${this.nextEntityId++}`,
      ownerId: f.id,
      kind: 'duel_monster',
      duelCardKind: recipe.ingredients[1],
      duelFusionKind: recipe.kind,
      duelEvolved: true,
      x: this.clampArena(fx),
      z: this.clampArena(fz),
      vx: 0,
      vz: 0,
      facingX: f.facingX,
      facingZ: f.facingZ,
      radius: 1.08,
      hp: recipe.hp,
      maxHp: recipe.hp,
      life: 18.0,
      maxLife: 18.0,
      color: recipe.color,
      attackCooldown: 0.35,
      telegraphTimer: 0,
    });
    this.emit('slash', { x: fx, z: fz, angle: 0, radius: 3.4, arc: Math.PI * 2, color: recipe.color, weaponId: 'deckcase', isHeavy: true });
    return true;
  }

  private tryDuelistEvolutionSummon(f: FighterState): boolean {
    if (!f.imaginationReleased && !f.duelistInField) return false;
    if (f.duelistMana < (hasSoul(f,'duevolve')?1:2)) return false;
    const target = this.summons.find((s) => s.ownerId === f.id && s.kind === 'duel_monster' && !s.duelEvolved && !s.duelFusionKind);
    if (!target) return false;
    f.duelistMana = Math.max(0, f.duelistMana - (hasSoul(f,'duevolve')?1:2));
    target.duelEvolved = true;
    target.maxHp = Math.round(target.maxHp * 1.45);
    target.hp = Math.min(target.maxHp, target.hp + Math.round(target.maxHp * 0.45));
    target.life = Math.min(target.maxLife, target.life + 6.0);
    target.radius = Math.min(1.1, target.radius * 1.18);
    this.emit('slash', { x: target.x, z: target.z, angle: 0, radius: 2.8, arc: Math.PI * 2, color: 0x38bdf8, weaponId: 'deckcase', isHeavy: true });
    return true;
  }

  private executeDuelistSummon(f: FighterState): void {
    if (f.duelistHand.length === 0) {
      this.drawDuelistCard(f, 1);
      if (f.duelistHand.length === 0) return;
    }
    let idx = Math.max(0, Math.min(f.duelistHand.length - 1, f.duelistSelectedHandIdx));
    let entry = f.duelistHand[idx];
    let cost = getDeckEntryCost(entry);
    if (f.duelistMana < cost) {
      const altIdx = f.duelistHand.findIndex((e) => getDeckEntryCost(e) <= f.duelistMana);
      if (altIdx >= 0) {
        idx = altIdx;
        entry = f.duelistHand[idx];
        cost = getDeckEntryCost(entry);
      } else {
        return; // Not enough mana for any card in hand
      }
    }
    f.duelistMana = Math.max(0, f.duelistMana - cost);
    f.duelistHand.splice(idx, 1);
    if (f.duelistHand.length < 2) this.drawDuelistCard(f, 1);

    // If it's a CARD MAKER custom Spell Card, cast it directly!
    if (entry.kind === 'spell') {
      const validated = validateAndNormalizeCard(entry.card);
      this.castCraftedCard(f, validated, `duelspell_${this.nextAttackId++}`, false);
      return;
    }

    const kind = entry.monster;
    const existing = this.summons.filter((s) => s.ownerId === f.id && s.kind === 'duel_monster');
    const maxMons = f.imaginationReleased || f.duelistInField ? 6 : 4;

    // During DUEL FIELD, if summoning the same monster type already on field, trigger Evolution Summon!
    if (f.imaginationReleased || f.duelistInField) {
      const sameMon = existing.find((s) => s.duelCardKind === kind && !s.duelEvolved && !s.duelFusionKind);
      if (sameMon) {
        sameMon.duelEvolved = true;
        sameMon.maxHp = Math.round(sameMon.maxHp * 1.45);
        sameMon.hp = sameMon.maxHp;
        sameMon.life = sameMon.maxLife;
        sameMon.radius = Math.min(1.1, sameMon.radius * 1.18);
        this.emit('slash', { x: sameMon.x, z: sameMon.z, angle: 0, radius: 2.8, arc: Math.PI * 2, color: 0x38bdf8, weaponId: 'deckcase', isHeavy: true });
        return;
      }
    }

    if (existing.length >= maxMons) {
      const oi = this.summons.indexOf(existing[0]);
      if (oi >= 0) this.summons.splice(oi, 1);
    }

    const meta = DUELIST_MONSTER_META[kind];
    const dist = this.resolveCastDist(f, 4.0, 1.5, 6.5);
    this.summons.push({
      id: `sum_${this.nextEntityId++}`,
      ownerId: f.id,
      kind: 'duel_monster',
      duelCardKind: kind,
      duelEvolved: false,
      duelMimicRevealed: false,
      x: this.clampArena(f.x + f.facingX * dist),
      z: this.clampArena(f.z + f.facingZ * dist),
      vx: 0,
      vz: 0,
      facingX: f.facingX,
      facingZ: f.facingZ,
      radius: kind === 'dragon' || kind === 'golem' ? 0.95 : 0.72,
      hp: meta.hp,
      maxHp: meta.hp,
      life: 16.0,
      maxLife: 16.0,
      color: meta.color,
      attackCooldown: 0.4,
      telegraphTimer: 0,
    });
  }

  // ===================== STRIDER HELPERS =====================
  public isNearWallForWallKick(f: FighterState, range = 2.5): boolean {
    const edgeLimit = ARENA_HALF_SIZE - f.radius - range;
    if (Math.abs(f.x) >= edgeLimit || Math.abs(f.z) >= edgeLimit) return true;
    if (!this.isPointInEditorCut(f.x, f.z)) {
      if (this.pointHitsStaticObstacle(f.x, f.z, f.radius + range)) return true;
      for (const w of this.walls) {
        if (this.pointHitsWall(f.x, f.z, f.radius + range, w)) return true;
      }
    }
    return false;
  }

  /** Estimates inward surface normal when (nx, nz) collides with arena edge, static obstacle, or wall. */
  private computeWallCollisionNormal(f: FighterState, nx: number, nz: number): { nx: number; nz: number } | null {
    const limit = ARENA_HALF_SIZE - f.radius;
    if (nx > limit) return { nx: -1, nz: 0 };
    if (nx < -limit) return { nx: 1, nz: 0 };
    if (nz > limit) return { nx: 0, nz: -1 };
    if (nz < -limit) return { nx: 0, nz: 1 };

    if (!this.isPointInEditorCut(nx, nz)) {
      for (const ob of this.getStaticObstacles()) {
        const halfW = ob.w * 0.5;
        const halfD = ob.d * 0.5;
        const cx = Math.max(ob.x - halfW, Math.min(nx, ob.x + halfW));
        const cz = Math.max(ob.z - halfD, Math.min(nz, ob.z + halfD));
        const dx = nx - cx;
        const dz = nz - cz;
        const dSq = dx * dx + dz * dz;
        if (dSq < (f.radius * 0.92) * (f.radius * 0.92)) {
          const d = Math.sqrt(dSq);
          if (d > 0.001) return { nx: dx / d, nz: dz / d };
          const relX = nx - ob.x;
          const relZ = nz - ob.z;
          if (Math.abs(relX) / halfW > Math.abs(relZ) / halfD) {
            return { nx: relX >= 0 ? 1 : -1, nz: 0 };
          }
          return { nx: 0, nz: relZ >= 0 ? 1 : -1 };
        }
      }
      for (const w of this.walls) {
        if (w.ownerId === f.id) continue;
        if (this.pointHitsWall(nx, nz, f.radius * 0.92, w)) {
          const dx = nx - w.x;
          const dz = nz - w.z;
          const d = Math.hypot(dx, dz) || 1;
          return { nx: dx / d, nz: dz / d };
        }
      }
    }
    return null;
  }

  private launchStriderFullThrottle(f: FighterState): void {
    const w = WEAPONS[f.weaponId];
    const chargeRatio = Math.max(0, Math.min(1, f.striderUltChargeTimer / 2.5));
    const maxDur = f.striderInOverdriveRoad ? 7.5 : 5.5;
    const duration = 2.0 + chargeRatio * (maxDur - 2.0);
    const speedMult = 2.2 + chargeRatio * 0.9; // 2.2x .. 3.1x

    f.striderUltCharging = false;
    f.striderUltChargeTimer = 0;
    f.ultGauge = 0;
    f.ultPendingCd = true;
    f.ultCooldown = 0;
    f.striderFullThrottleTimer = duration;
    f.striderFullThrottleMaxTimer = duration;
    f.striderFullThrottleDirX = f.facingX;
    f.striderFullThrottleDirZ = f.facingZ;
    f.striderFullThrottleSpeedMult = speedMult;
    f.striderFullThrottleTickTimer = 0.5;
    f.striderCarriedIds = [];
    f.striderSpeedMeter = 100;
    f.skillGlowTimer = 2.0;
    f.invulnTimer = Math.max(f.invulnTimer, 0.35);
    f.combatLockTimer = Math.max(f.combatLockTimer, 3.0);
    this.cameraShake = Math.max(this.cameraShake, 0.55);

    this.emit('ult', {
      fighterName: f.name,
      soulName: w.soul.name,
      ultName: w.combat.ultName,
      weaponName: w.name,
      color: w.color,
      isPlayer: f.isPlayer,
      x: f.x,
      z: f.z,
    });
    if (f.isPlayer) {
      this.emitBanter(f, 'ult', true);
    }
  }

  private finishStriderFullThrottle(f: FighterState, crashedHeadOn: boolean): void {
    const dirX = f.striderFullThrottleDirX;
    const dirZ = f.striderFullThrottleDirZ;
    const roadKbMult = f.striderInOverdriveRoad ? 1.15 : 1.0;
    const finishAtkId = `sft_end_${this.nextAttackId++}`;

    for (const cid of f.striderCarriedIds) {
      const target = this.fighters.find((ft) => ft.id === cid && ft.alive);
      if (!target) continue;
      this.applyDamage(
        target,
        f,
        16,
        dirX * 19.0 * roadKbMult,
        dirZ * 19.0 * roadKbMult,
        0xf97316,
        true,
        {
          attackId: finishAtkId,
          hitStopTier: 'heavy',
          noUltCharge: true,
        }
      );
    }

    this.emit('slash', {
      x: f.x + dirX * 1.1,
      z: f.z + dirZ * 1.1,
      angle: Math.atan2(dirZ, dirX),
      radius: crashedHeadOn ? 3.8 : 3.2,
      arc: Math.PI * 2,
      color: crashedHeadOn ? 0xf97316 : 0x06b6d4,
      weaponId: 'kineticsneaker',
      isHeavy: true,
    });
    this.cameraShake = Math.max(this.cameraShake, crashedHeadOn ? 0.55 : 0.32);

    f.striderCarriedIds = [];
    f.striderFullThrottleTimer = 0;
    f.striderFullThrottleMaxTimer = 0;
    f.ultPendingCd = false;
    f.ultCooldown = getWeaponUltCooldown('kineticsneaker');
    f.vx = 0;
    f.vz = 0;
    if (crashedHeadOn) {
      f.attackRecoveryTimer = Math.max(f.attackRecoveryTimer, 0.35);
    }
  }

  private stepStriderFullThrottle(f: FighterState, inp: FighterInput, dt: number): void {
    const wDef = WEAPONS[f.weaponId];
    f.striderFullThrottleTimer = Math.max(0, f.striderFullThrottleTimer - dt);

    // Smooth steering via WASD / left stick (speed-dependent turn radius, never snaps 180°)
    const mLen = Math.hypot(inp.moveX, inp.moveZ);
    if (mLen > 0.15) {
      const desX = inp.moveX / mLen;
      const desZ = inp.moveZ / mLen;
      const curA = Math.atan2(f.striderFullThrottleDirZ, f.striderFullThrottleDirX);
      const desA = Math.atan2(desZ, desX);
      let diff = desA - curA;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      // Faster speed = wider turning radius; OVERDRIVE ROAD improves turn agility
      const speedNorm = Math.max(0, Math.min(1, (f.striderFullThrottleSpeedMult - 2.2) / 0.9));
      const maxTurnRate = (2.8 - speedNorm * 1.05) * (f.striderInOverdriveRoad ? 1.35 : 1.0);
      const stepTurn = Math.max(-maxTurnRate * dt, Math.min(maxTurnRate * dt, diff));
      const nextA = curA + stepTurn;
      f.striderFullThrottleDirX = Math.cos(nextA);
      f.striderFullThrottleDirZ = Math.sin(nextA);
    }

    f.facingX = f.striderFullThrottleDirX;
    f.facingZ = f.striderFullThrottleDirZ;

    const baseNormalSpeed = BASE_MOVE_SPEED * wDef.combat.moveSpeedMult * MELEE_SPEED_MULT;
    const roadMult = f.striderInOverdriveRoad ? 1.10 : 1.0;
    const rushSpeed = Math.min(baseNormalSpeed * 3.4, baseNormalSpeed * f.striderFullThrottleSpeedMult * roadMult);
    const totalDx = f.striderFullThrottleDirX * rushSpeed * dt;
    const totalDz = f.striderFullThrottleDirZ * rushSpeed * dt;

    const subSteps = Math.max(2, Math.min(8, Math.ceil(Math.hypot(totalDx, totalDz) / 0.25)));
    const subDx = totalDx / subSteps;
    const subDz = totalDz / subSteps;
    let crashedHeadOn = false;

    for (let s = 0; s < subSteps; s++) {
      const nx = f.x + subDx;
      const nz = f.z + subDz;
      const wallNorm = this.computeWallCollisionNormal(f, nx, nz);
      if (wallNorm) {
        const dot = f.striderFullThrottleDirX * wallNorm.nx + f.striderFullThrottleDirZ * wallNorm.nz;
        if (dot < -0.58) {
          // Head-on wall collision ends FULL THROTTLE!
          crashedHeadOn = true;
          break;
        } else {
          // Shallow angle: slide smoothly along wall tangent!
          const tx = f.striderFullThrottleDirX - dot * wallNorm.nx;
          const tz = f.striderFullThrottleDirZ - dot * wallNorm.nz;
          const tLen = Math.hypot(tx, tz);
          if (tLen > 0.05) {
            f.striderFullThrottleDirX = tx / tLen;
            f.striderFullThrottleDirZ = tz / tLen;
            f.facingX = f.striderFullThrottleDirX;
            f.facingZ = f.striderFullThrottleDirZ;
            this.stepFighterSafely(f, f.striderFullThrottleDirX * (rushSpeed * dt / subSteps), f.striderFullThrottleDirZ * (rushSpeed * dt / subSteps));
          }
        }
      } else {
        f.x = this.clampArena(nx);
        f.z = this.clampArena(nz);
      }
    }

    // Check large enemy summons (cannot be swept: collision dmg + slow STRIDER)
    for (let si = this.summons.length - 1; si >= 0; si--) {
      const sm = this.summons[si];
      if (sm.ownerId === f.id) continue;
      const sOwner = this.fighters.find((ft) => ft.id === sm.ownerId);
      if (sOwner && sOwner.team === f.team) continue;
      const isLargeSummon =
        sm.kind === 'duel_legend' ||
        sm.kind === 'cattia_giant_cat' ||
        (sm.kind === 'duel_monster' && (sm.duelCardKind === 'dragon' || sm.duelCardKind === 'golem' || sm.duelFusionKind === 'guardian_titan'));
      if (isLargeSummon && Math.hypot(sm.x - f.x, sm.z - f.z) <= f.radius + sm.radius + 0.65) {
        sm.hp -= 24 * dt * 2.5;
        f.striderFullThrottleSpeedMult = Math.max(1.55, f.striderFullThrottleSpeedMult * 0.92);
        if (sm.hp <= 0) this.summons.splice(si, 1);
      }
    }

    // Sweep & carry enemies in front (BLOCK TITAN cannot be swept: collision damage + self slow!)
    for (const other of this.fighters) {
      if (!other.alive || other.id === f.id || other.team === f.team) continue;
      if (Math.hypot(other.x - f.x, other.z - f.z) <= f.radius + other.radius + 0.95) {
        if (other.constTitanTimer > 0) {
          // Giant robot: cannot sweep, deals collision damage & slows STRIDER
          const colAtkId = `sft_titan_${f.id}_${Math.floor(this.elapsed * 2)}`;
          const landed = this.applyDamage(
            other,
            f,
            24,
            f.striderFullThrottleDirX * 8.0,
            f.striderFullThrottleDirZ * 8.0,
            0xf97316,
            true,
            { attackId: colAtkId, hitStopTier: 'normal', noUltCharge: true }
          );
          if (landed) {
            f.striderFullThrottleSpeedMult = Math.max(1.5, f.striderFullThrottleSpeedMult * 0.72);
            this.cameraShake = Math.max(this.cameraShake, 0.25);
          }
          continue;
        }
        if (
          !f.striderCarriedIds.includes(other.id) &&
          other.invulnTimer <= 0 &&
          other.rideTimer <= 0 &&
          other.nullWingTimer <= 0 &&
          other.clickShieldTimer <= 0
        ) {
          const hitAtkId = `sft_init_${f.id}_${other.id}_${Math.floor(f.striderFullThrottleMaxTimer * 10)}`;
          const landed = this.applyDamage(other, f, 22, 0, 0, 0x06b6d4, true, {
            attackId: hitAtkId,
            hitStopTier: 'light',
            noUltCharge: true,
          });
          if (landed) {
            f.striderCarriedIds.push(other.id);
          }
        }
      }
    }

    // Periodic carry damage every 0.5s (3 dmg) & smooth wall-safe front positioning of carried enemies
    f.striderFullThrottleTickTimer -= dt;
    const doTickDmg = f.striderFullThrottleTickTimer <= 0;
    if (doTickDmg) f.striderFullThrottleTickTimer = 0.5;

    const tickAtkId = `sft_tick_${f.id}_${Math.floor(this.elapsed * 4)}`;
    const stillCarried: string[] = [];
    for (let idx = 0; idx < f.striderCarriedIds.length; idx++) {
      const cid = f.striderCarriedIds[idx];
      const target = this.fighters.find((ft) => ft.id === cid && ft.alive);
      if (!target || target.constTitanTimer > 0 || target.rideTimer > 0 || target.nullWingTimer > 0) continue;
      const sideOffset = (idx % 2 === 0 ? 1 : -1) * Math.floor((idx + 1) / 2) * 0.55;
      const goalX = this.clampArena(
        f.x + f.striderFullThrottleDirX * (f.radius + target.radius + 0.35) - f.striderFullThrottleDirZ * sideOffset
      );
      const goalZ = this.clampArena(
        f.z + f.striderFullThrottleDirZ * (f.radius + target.radius + 0.35) + f.striderFullThrottleDirX * sideOffset
      );
      const pullRatio = Math.min(1, 22.0 * dt);
      this.stepFighterSafely(target, (goalX - target.x) * pullRatio, (goalZ - target.z) * pullRatio);
      target.vx = 0;
      target.vz = 0;
      target.kbVx = 0;
      target.kbVz = 0;
      if (doTickDmg) {
        target.invulnTimer = 0; // allow periodic 0.5s 3-dmg ticks while carried
        this.applyDamage(target, f, 3, 0, 0, 0x06b6d4, false, {
          attackId: tickAtkId,
          hitStopTier: 'light',
          noUltCharge: true,
          unparryable: true,
        });
      }
      if (target.alive) stillCarried.push(cid);
    }
    f.striderCarriedIds = stillCarried;

    f.vx = f.striderFullThrottleDirX * rushSpeed;
    f.vz = f.striderFullThrottleDirZ * rushSpeed;
    this.resolveFighterCollisions(f, false);

    if (crashedHeadOn || f.striderFullThrottleTimer <= 0) {
      this.finishStriderFullThrottle(f, crashedHeadOn);
    }
  }

  private stepStriderOverboost(f: FighterState, dt: number): void {
    const wDef = WEAPONS[f.weaponId];
    f.striderOverboostTimer = Math.max(0, f.striderOverboostTimer - dt);
    f.facingX = f.striderOverboostDirX;
    f.facingZ = f.striderOverboostDirZ;

    const baseNormalSpeed = BASE_MOVE_SPEED * wDef.combat.moveSpeedMult * MELEE_SPEED_MULT;
    const boostSpeed = baseNormalSpeed * 2.65;
    const step = this.stepFighterSafely(f, f.striderOverboostDirX * boostSpeed * dt, f.striderOverboostDirZ * boostSpeed * dt);

    const speedBonus = Math.round((f.striderSpeedMeter / 100) * 6);
    const roadKbMult = f.striderInOverdriveRoad ? 1.15 : 1.0;
    for (const other of this.fighters) {
      if (!other.alive || other.id === f.id || other.team === f.team) continue;
      if (f.striderOverboostHitIds.has(other.id)) continue;
      if (Math.hypot(other.x - f.x, other.z - f.z) <= f.radius + other.radius + 0.85) {
        f.striderOverboostHitIds.add(other.id);
        this.applyDamage(
          other,
          f,
          26 + speedBonus,
          f.striderOverboostDirX * 16.5 * roadKbMult,
          f.striderOverboostDirZ * 16.5 * roadKbMult,
          0x06b6d4,
          true,
          {
            attackId: `sobst_${f.id}_${other.id}_${Math.floor(this.elapsed * 2)}`,
            hitStopTier: 'heavy',
            isMelee: true,
          }
        );
      }
    }

    f.vx = f.striderOverboostDirX * boostSpeed * 0.4;
    f.vz = f.striderOverboostDirZ * boostSpeed * 0.4;
    this.resolveFighterCollisions(f, false);

    if (step.blocked || step.hitX || step.hitZ || f.striderOverboostTimer <= 0) {
      f.striderOverboostTimer = 0;
      f.vx = 0;
      f.vz = 0;
      this.emit('slash', {
        x: f.x,
        z: f.z,
        angle: Math.atan2(f.striderOverboostDirZ, f.striderOverboostDirX),
        radius: 2.6,
        arc: Math.PI * 1.4,
        color: 0x06b6d4,
        weaponId: 'kineticsneaker',
        isHeavy: false,
      });
    }
  }

  private stepStriderWallKick(f: FighterState, inp: FighterInput, dt: number): void {
    const wDef = WEAPONS[f.weaponId];
    f.striderWallKickTimer = Math.max(0, f.striderWallKickTimer - dt);

    // Slight smooth steering during 0.6s moderate wall-kick boost (pure mobility, NO damage to enemies)
    const mLen = Math.hypot(inp.moveX, inp.moveZ);
    if (mLen > 0.2) {
      const curA = Math.atan2(f.striderWallKickDirZ, f.striderWallKickDirX);
      const desA = Math.atan2(inp.moveZ / mLen, inp.moveX / mLen);
      let diff = desA - curA;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      const nextA = curA + Math.max(-2.2 * dt, Math.min(2.2 * dt, diff));
      f.striderWallKickDirX = Math.cos(nextA);
      f.striderWallKickDirZ = Math.sin(nextA);
    }
    f.facingX = f.striderWallKickDirX;
    f.facingZ = f.striderWallKickDirZ;

    // Moderate 2.0x normal move speed (capped, smooth taper in final 0.18s; deals no damage)
    const baseNormalSpeed = BASE_MOVE_SPEED * wDef.combat.moveSpeedMult * MELEE_SPEED_MULT;
    const taper = f.striderWallKickTimer < 0.18 ? 0.55 + (f.striderWallKickTimer / 0.18) * 0.45 : 1.0;
    const kickSpeed = baseNormalSpeed * 2.0 * taper;
    const step = this.stepFighterSafely(f, f.striderWallKickDirX * kickSpeed * dt, f.striderWallKickDirZ * kickSpeed * dt);

    // Integrate vertical arc from the wall kick hop
    if (f.y > 0 || f.vy !== 0) {
      f.y += f.vy * dt;
      f.vy -= GRAVITY * dt;
      if (f.y <= 0) {
        f.y = 0;
        f.vy = 0;
      }
    }

    f.vx = f.striderWallKickDirX * kickSpeed * 0.5;
    f.vz = f.striderWallKickDirZ * kickSpeed * 0.5;
    this.resolveFighterCollisions(f, false);

    if (step.blocked || f.striderWallKickTimer <= 0) {
      f.striderWallKickTimer = 0;
    }
  }

  private stepStriderDropKick(f: FighterState, dt: number): void {
    f.striderDropKickTimer = Math.max(0, f.striderDropKickTimer - dt);
    f.facingX = f.striderDropKickDirX;
    f.facingZ = f.striderDropKickDirZ;

    const lungeSpeed = 19.5;
    const step = this.stepFighterSafely(f, f.striderDropKickDirX * lungeSpeed * dt, f.striderDropKickDirZ * lungeSpeed * dt);

    if (f.y > 0 || f.vy !== 0) {
      f.y += f.vy * dt;
      f.vy -= GRAVITY * dt;
      if (f.y <= 0) {
        f.y = 0;
        f.vy = 0;
      }
    }

    const speedBonus = Math.round((f.striderSpeedMeter / 100) * 6);
    const roadKbMult = f.striderInOverdriveRoad ? 1.15 : 1.0;
    for (const other of this.fighters) {
      if (!other.alive || other.id === f.id || other.team === f.team) continue;
      if (f.striderDropKickHitIds.has(other.id)) continue;
      if (Math.hypot(other.x - f.x, other.z - f.z) <= f.radius + other.radius + 1.05) {
        f.striderDropKickHitIds.add(other.id);
        this.applyDamage(
          other,
          f,
          26 + speedBonus,
          f.striderDropKickDirX * 19.5 * roadKbMult,
          f.striderDropKickDirZ * 19.5 * roadKbMult,
          0xf97316,
          true,
          {
            attackId: `sdk_${f.id}_${other.id}_${Math.floor(this.elapsed * 2)}`,
            hitStopTier: 'heavy',
            isMelee: true,
          }
        );
      }
    }

    f.vx = f.striderDropKickDirX * lungeSpeed * 0.25;
    f.vz = f.striderDropKickDirZ * lungeSpeed * 0.25;
    this.resolveFighterCollisions(f, false);

    if (step.blocked || f.striderDropKickTimer <= 0) {
      f.striderDropKickTimer = 0;
      f.attackRecoveryTimer = Math.max(f.attackRecoveryTimer, 0.30); // short landing recovery
      this.emit('slash', {
        x: f.x + f.striderDropKickDirX * 0.9,
        z: f.z + f.striderDropKickDirZ * 0.9,
        angle: Math.atan2(f.striderDropKickDirZ, f.striderDropKickDirX),
        radius: 2.9,
        arc: Math.PI * 1.3,
        color: 0xf97316,
        weaponId: 'kineticsneaker',
        isHeavy: true,
      });
    }
  }

  private cycleDrinkerDrink(f: FighterState): void {
    f.drinkerActiveDrink = getNextDrink(f.drinkerActiveDrink);
    f.drinkerActiveMix = null;
    const def = BASE_DRINKS[f.drinkerActiveDrink];
    f.drinkerActiveColorHex = def.colorHex;
    f.skill1Cooldown = 0.3;
    f.skillGlowTimer = 0.35;
    this.emit('skill', { fighterId: f.id, weaponId: 'drinkbottle', slot: 1, x: f.x, z: f.z, color: def.colorHex });
  }

  private applyDrinkerDrinkEffect(f: FighterState, drinkA: DrinkKind, drinkB: DrinkKind | null): void {
    if (!f.alive) return;
    const prof = resolveDrinkProfile(drinkA, drinkB);
    // Instant HP heal (ORANGE or mix containing ORANGE) — capped at maxHp, never overwrites duration buff if buffDuration === 0
    if (prof.instantHeal > 0) {
      f.hp = Math.min(f.maxHp, f.hp + prof.instantHeal);
    }
    // Duration buff — only 1 duration buff active at a time (new duration buff replaces old one)
    if (prof.buffDuration > 0) {
      f.drinkerBuffTimer = prof.buffDuration;
      f.drinkerBuffMaxTimer = prof.buffDuration+(prof.isMix&&hasSoul(f,'drmix')?2:0);
      if(prof.isMix&&hasSoul(f,'drmix'))f.drinkerBuffTimer=f.drinkerBuffMaxTimer;
      f.drinkerBuffLabel = prof.isMix ? prof.name : prof.jpName;
      f.drinkerBuffIcon = prof.icon;
      f.drinkerBuffColor = prof.color;
      f.drinkerBuffAtkMult = 1.0 + prof.atkBuffPct;
      f.drinkerBuffSpeedMult = 1.0 + prof.speedBuffPct;
      f.drinkerBuffDrMult = Math.max(0.65, 1.0 - prof.damageReducePct);
      f.drinkerBuffCdRateMult = 1.0 + prof.skillCdRatePct;
      f.drinkerBuffJumpBoost = prof.jumpBoost;
    }
    f.skillGlowTimer = 0.65;
    this.emit('slash', {
      x: f.x,
      z: f.z,
      angle: 0,
      radius: 2.0,
      arc: Math.PI * 2,
      color: prof.colorHex,
      weaponId: 'drinkbottle',
      isHeavy: false,
    });
  }

  private stepDrinkerSodaRocket(f: FighterState, inp: FighterInput, dt: number): void {
    f.drinkerRocketTimer = Math.max(0, f.drinkerRocketTimer - dt);

    // Tick per-target contact & rear-spray hit cooldowns
    for (const k of Object.keys(f.drinkerRocketContactCds)) {
      f.drinkerRocketContactCds[k] -= dt;
      if (f.drinkerRocketContactCds[k] <= 0) delete f.drinkerRocketContactCds[k];
    }
    for (const k of Object.keys(f.drinkerRocketSprayCds)) {
      f.drinkerRocketSprayCds[k] -= dt;
      if (f.drinkerRocketSprayCds[k] <= 0) delete f.drinkerRocketSprayCds[k];
    }

    // Smooth steering with WASD / left stick
    const mLen = Math.hypot(inp.moveX, inp.moveZ);
    if (mLen > 0.15) {
      const curA = Math.atan2(f.drinkerRocketDirZ, f.drinkerRocketDirX);
      const desA = Math.atan2(inp.moveZ, inp.moveX);
      let diff = desA - curA;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      const maxTurn = 3.2 * dt;
      const nextA = curA + Math.max(-maxTurn, Math.min(maxTurn, diff));
      f.drinkerRocketDirX = Math.cos(nextA);
      f.drinkerRocketDirZ = Math.sin(nextA);
    }
    f.facingX = f.drinkerRocketDirX;
    f.facingZ = f.drinkerRocketDirZ;

    // 2.5x normal move speed, wall-safe sub-stepped movement (NEVER passes through walls!)
    const baseNormalSpeed = BASE_MOVE_SPEED * WEAPONS.drinkbottle.combat.moveSpeedMult;
    const rocketSpeed = baseNormalSpeed * 2.5;
    const subSteps = 3;
    let crashedHeadOn = false;
    for (let s = 0; s < subSteps; s++) {
      const nx = f.x + (f.drinkerRocketDirX * rocketSpeed * dt) / subSteps;
      const nz = f.z + (f.drinkerRocketDirZ * rocketSpeed * dt) / subSteps;
      const wallNorm = this.computeWallCollisionNormal(f, nx, nz);
      if (wallNorm) {
        const dot = f.drinkerRocketDirX * wallNorm.nx + f.drinkerRocketDirZ * wallNorm.nz;
        if (dot < -0.72) {
          crashedHeadOn = true;
          break;
        } else {
          const tx = f.drinkerRocketDirX - dot * wallNorm.nx;
          const tz = f.drinkerRocketDirZ - dot * wallNorm.nz;
          const tLen = Math.hypot(tx, tz);
          if (tLen > 0.08) {
            f.drinkerRocketDirX = tx / tLen;
            f.drinkerRocketDirZ = tz / tLen;
            f.facingX = f.drinkerRocketDirX;
            f.facingZ = f.drinkerRocketDirZ;
            this.stepFighterSafely(f, (f.drinkerRocketDirX * rocketSpeed * dt) / subSteps, (f.drinkerRocketDirZ * rocketSpeed * dt) / subSteps);
          }
        }
      } else {
        f.x = this.clampArena(nx);
        f.z = this.clampArena(nz);
      }
    }

    // Contact damage (18 DMG, per-target 0.75s CD, NO carrying enemies!)
    for (const other of this.fighters) {
      if (!other.alive || other.id === f.id || other.team === f.team) continue;
      if ((f.drinkerRocketContactCds[other.id] ?? 0) > 0) continue;
      const dist = Math.hypot(other.x - f.x, other.z - f.z);
      if (dist <= f.radius + other.radius + 0.55) {
        f.drinkerRocketContactCds[other.id] = 0.75;
        const kdx = (other.x - f.x) / (dist || 1);
        const kdz = (other.z - f.z) / (dist || 1);
        this.applyDamage(other, f, 18, kdx * 11.5, kdz * 11.5, 0x38bdf8, true, {
          attackId: `srk_hit_${f.id}_${other.id}_${Math.floor(this.elapsed * 2)}`,
          hitStopTier: 'normal',
          isMelee: true,
        });
      }
    }

    // Rear carbonated spray: continuously knocks back enemies behind the giant bottle (with per-target CD)
    f.drinkerRocketSprayTimer -= dt;
    if (f.drinkerRocketSprayTimer <= 0) {
      f.drinkerRocketSprayTimer = 0.15;
      const backX = -f.drinkerRocketDirX;
      const backZ = -f.drinkerRocketDirZ;
      for (const other of this.fighters) {
        if (!other.alive || other.id === f.id || other.team === f.team) continue;
        if ((f.drinkerRocketSprayCds[other.id] ?? 0) > 0) continue;
        const dx = other.x - f.x;
        const dz = other.z - f.z;
        const dist = Math.hypot(dx, dz);
        if (dist >= 1.0 && dist <= 4.8) {
          const dot = (dx / dist) * backX + (dz / dist) * backZ;
          if (dot >= 0.45) {
            f.drinkerRocketSprayCds[other.id] = 0.55;
            this.applyDamage(other, f, 4, backX * 8.5, backZ * 8.5, 0xe0f2fe, false, {
              attackId: `srk_spr_${f.id}_${other.id}_${Math.floor(this.elapsed * 2)}`,
              hitStopTier: 'light',
              isMelee: false,
            });
          }
        }
      }
    }

    f.vx = f.drinkerRocketDirX * rocketSpeed;
    f.vz = f.drinkerRocketDirZ * rocketSpeed;
    this.resolveFighterCollisions(f, false);

    if (crashedHeadOn || f.drinkerRocketTimer <= 0) {
      this.dismountAndLaunchSodaRocket(f);
    }
  }

  private dismountAndLaunchSodaRocket(f: FighterState): void {
    const dirX = f.drinkerRocketDirX || f.facingX;
    const dirZ = f.drinkerRocketDirZ || f.facingZ;
    f.drinkerRocketTimer = 0;
    f.ultPendingCd = false;
    f.ultCooldown = getWeaponUltCooldown('drinkbottle'); // 38s
    f.vy = Math.max(f.vy, 4.4); // safe dismount hop
    f.vx = -dirX * 3.5;
    f.vz = -dirZ * 3.5;

    this.spawnProjectile(
      f,
      'soda_rocket_giant',
      dirX,
      dirZ,
      24.0,
      1.05,
      36,
      15.0,
      0.85,
      false,
      false,
      f.drinkerActiveColorHex || 0x38bdf8,
      `srk_launch_${this.nextAttackId++}`,
      true,
      0,
      { deflectable: false, noUltCharge: true }
    );
    this.emit('dash', { fighterId: f.id, x: f.x, z: f.z, dirX, dirZ, color: 0x38bdf8 });
  }

  private detonateSodaRocketBottle(owner: FighterState | null, x: number, z: number): void {
    const expId = `srk_exp_${this.nextAttackId++}`;
    const radius = 4.5;
    const col = owner?.drinkerActiveColorHex || 0x38bdf8;
    this.cameraShake = Math.max(this.cameraShake, 0.65);
    this.emit('slash', {
      x,
      z,
      angle: 0,
      radius,
      arc: Math.PI * 2,
      color: col,
      weaponId: 'drinkbottle',
      isHeavy: true,
    });
    for (const other of this.fighters) {
      if (!other.alive) continue;
      if (owner && (other.id === owner.id || other.team === owner.team)) continue;
      const dist = Math.hypot(other.x - x, other.z - z);
      if (dist <= radius + other.radius) {
        const dx = (other.x - x) / (dist || 1);
        const dz = (other.z - z) / (dist || 1);
        this.applyDamage(other, owner, 36, dx * 15.0, dz * 15.0, col, true, {
          attackId: expId,
          hitStopTier: 'ult',
          unparryable: true,
          isMelee: false,
          noUltCharge: true,
        });
      }
    }
  }

  // =========================================================================
  // CHALK & REN Combat Helpers
  // =========================================================================

  public getChalkActiveLineCount(ownerId: string): number {
    return this.zones.filter((z) => z.ownerId === ownerId && z.kind === 'chalk_line').length;
  }

  public getChalkActiveShapeCount(ownerId: string): number {
    const zoneShapes = this.zones.filter(
      (z) =>
        z.ownerId === ownerId &&
        (z.kind === 'chalk_circle' ||
          z.kind === 'chalk_triangle' ||
          z.kind === 'chalk_arrow' ||
          z.kind === 'chalk_star' ||
          z.kind === 'chalk_cross' ||
          z.kind === 'chalk_spike_prison' ||
          z.kind === 'chalk_blast_guide' ||
          z.kind === 'chalk_siege_blast' ||
          z.kind === 'chalk_destroy_wall_aura')
    ).length;
    const wallSets = Math.ceil(this.walls.filter((w) => w.ownerId === ownerId && w.isChalkWall).length / 4);
    return zoneShapes + wallSets;
  }

  private canChalkAct(f: FighterState, allowSealed = false): boolean {
    return (
      f.alive &&
      f.stunTimer <= 0 &&
      f.chronosTimeStopTimer <= 0 &&
      (allowSealed || f.sealSkillTimer <= 0) &&
      f.universalParryTimer <= 0 &&
      f.universalParryRecoveryTimer <= 0
    );
  }

  private isValidChalkPosition(f: FighterState, x: number, z: number, maxRange: number, clearance = 0.45): boolean {
    if (!Number.isFinite(x) || !Number.isFinite(z)) return false;
    if (Math.hypot(x - f.x, z - f.z) > maxRange) return false;
    if (Math.abs(x) > ARENA_HALF_SIZE - 1.5 || Math.abs(z) > ARENA_HALF_SIZE - 1.5) return false;
    if (this.pointHitsStaticObstacle(x, z, clearance)) return false;
    return true;
  }

  private clampChalkPositionToSafeRange(
    f: FighterState,
    x: number,
    z: number,
    maxRange: number,
    clearance = 0.5
  ): { x: number; z: number } {
    let tx = Number.isFinite(x) ? x : f.x + f.facingX * 4.0;
    let tz = Number.isFinite(z) ? z : f.z + f.facingZ * 4.0;
    const dx = tx - f.x;
    const dz = tz - f.z;
    const dist = Math.hypot(dx, dz);
    if (dist > maxRange && dist > 1e-4) {
      tx = f.x + (dx / dist) * maxRange;
      tz = f.z + (dz / dist) * maxRange;
    }
    return this.findSafePoint(tx, tz, clearance);
  }

  /** Skill 1 Short Press: Instantly draw a frontal No-Entry Line and push back approaching enemies! */
  private executeChalkInstantLine(f:FighterState):boolean{
    if(!this.canChalkAct(f)||f.skill1Cooldown>0)return false;const cost=f.chalkInBlackboardWorld?0:hasSoul(f,'chalkregen')?10:15;if(f.chalkAmount<cost)return false;
    f.chalkAmount-=cost;f.skill1Cooldown=f.chalkInBlackboardWorld?2.8:4;f.chalkDrawMode='none';f.attackAnimTimer=.25;f.skillGlowTimer=.55;
    const id=`chalk_qline_${this.nextAttackId++}`,fx=f.facingX,fz=f.facingZ;
    // Shared attack ID means overlapping segments cannot multiply damage.
    for(let i=-2;i<=2;i++){const origin={x:f.x-fz*i*1.35,z:f.z+fx*i*1.35};if(this.pointHitsStaticObstacle(origin.x,origin.z,.5))continue;this.spawnProjectile(f,'chalk_slash',fx,fz,20,.65,20,8,.5,false,true,0xffffff,id,false,0,{},origin);}
    this.emit('skill',{fighterId:f.id,weaponId:'chalk',slot:1,x:f.x,z:f.z,color:0xffffff});return true;
  }

  /** Skill 2 Short Press: Instantly materialize the selected Sketchbook shape (100% power, saved size & angle, no composite) */
  private executeChalkNotebookInstant(f: FighterState, aimDist?: number): boolean {
    if (!this.canChalkAct(f) || f.skill2Cooldown > 0) return false;
    const slotIdx = Math.max(0, Math.min(f.chalkNotebook.length - 1, f.chalkActiveSlot));
    const entry = f.chalkNotebook[slotIdx];
    if (!entry) return false;
    const dist = Math.max(1.8, Math.min(10.0, Number.isFinite(aimDist) ? Number(aimDist) : 4.8));
    const target=this.fourTarget(f,hasSoul(f,'chalkaim')?14:12,true);
    const rawTx = target?target.x+target.vx*.2:f.x+f.facingX*dist;
    const rawTz = target?target.z+target.vz*.2:f.z+f.facingZ*dist;
    const safe = this.findSafePoint(rawTx, rawTz, 0.55);
    if (!this.isValidChalkPosition(f, safe.x, safe.z, hasSoul(f,'chalkaim')?14:12, 0.35)) return false;
    // Use saved orientation angle (or facing direction for arrow if angle is 0)
    const dirX = Math.cos(entry.angle);
    const dirZ = Math.sin(entry.angle);
    return this.commitChalkShape(
      f,
      {
        shape: entry.shape,
        x: safe.x,
        z: safe.z,
        radius: entry.radius,
        dirX: entry.shape === 'arrow' ? (Math.hypot(dirX, dirZ) > 0.1 ? dirX : f.facingX) : f.facingX,
        dirZ: entry.shape === 'arrow' ? (Math.hypot(dirX, dirZ) > 0.1 ? dirZ : f.facingZ) : f.facingZ,
        isFreehand: false,
        composite: null,
      },
      false,
      true
    );
  }

  private commitChalkLine(f: FighterState, rawPoints: Array<{ x: number; z: number }>, bypassModeCheck = false): boolean {
    if (!this.canChalkAct(f) || f.skill1Cooldown > 0) {
      f.chalkDrawMode = 'none';
      return false;
    }
    if (!bypassModeCheck && f.chalkDrawMode !== 'line') {
      return false;
    }
    const chalkCost = f.chalkInBlackboardWorld ? 0 : hasSoul(f,'chalkregen')?10:15;
    if (f.chalkAmount < chalkCost) {
      f.chalkDrawMode = 'none';
      return false;
    }
    // Validate raw points are within drawing range, arena bounds, and outside static walls
    const CHALK_MAX_DRAW_RANGE = 12.0;
    for (const p of rawPoints) {
      if (!this.isValidChalkPosition(f, p.x, p.z, CHALK_MAX_DRAW_RANGE, 0.35)) {
        f.chalkDrawMode = 'none';
        return false;
      }
    }
    const simplified = simplifyChalkLine(
      rawPoints.map((p) => ({ x: this.clampArena(p.x), z: this.clampArena(p.z) })),
      12.0
    );
    let totalLen = 0;
    for (let i = 1; i < simplified.length; i++) {
      totalLen += Math.hypot(simplified[i].x - simplified[i - 1].x, simplified[i].z - simplified[i - 1].z);
    }
    if (simplified.length < 2 || totalLen < 0.7) {
      // Recognition/draw too short -> cancel without consuming chalk or CD!
      f.chalkDrawMode = 'none';
      return false;
    }
    f.chalkAmount = Math.max(0, f.chalkAmount - chalkCost);
    f.skill1Cooldown = f.chalkInBlackboardWorld ? 2.8 : 4.0;
    f.chalkDrawMode = 'none';
    f.attackAnimTimer = 0.25;
    f.skillGlowTimer = 0.55;

    // Enforce max active lines (3 normally, 5 in BLACKBOARD WORLD)
    const maxLines = f.chalkInBlackboardWorld ? 5 : 3;
    const existingLines = this.zones.filter((z) => z.ownerId === f.id && z.kind === 'chalk_line');
    while (existingLines.length >= maxLines) {
      const oldest = existingLines.shift();
      if (oldest) this.zones = this.zones.filter((z) => z.id !== oldest.id);
    }

    const mid = simplified[Math.floor(simplified.length * 0.5)];
    f.chalkBoardDrawTimer = Math.max(f.chalkBoardDrawTimer, 0.7);
    f.chalkBoardTargetX = mid.x;
    f.chalkBoardTargetZ = mid.z;

    this.zones.push({
      id: `zone_${this.nextEntityId++}`,
      ownerId: f.id,
      kind: 'chalk_line',
      x: mid.x,
      z: mid.z,
      dirX: 0,
      dirZ: 1,
      radius: Math.max(1.5, totalLen * 0.5),
      life: 10.0,
      maxLife: 10.0,
      tickTimer: 0,
      phase: 0,
      color: 0xffffff,
      chalkPoints: simplified,
      chalkHp: 45,
      chalkMaxHp: 45,
      chalkDamageScale: 1.0,
      chalkHitCooldowns: {},
    });
    const lineId=`chalk_free_${this.nextAttackId++}`;for(const e of this.fighters){if(!e.alive||e.team===f.team)continue;for(let i=1;i<simplified.length;i++){const a=simplified[i-1],b=simplified[i],dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((e.x-a.x)*dx+(e.z-a.z)*dz)/(dx*dx+dz*dz||1)));if(Math.hypot(e.x-a.x-t*dx,e.z-a.z-t*dz)<=e.radius+.5){this.applyDamage(e,f,12,0,0,0xffffff,false,{attackId:lineId,isChalkShape:true});break;}}}
    this.emit('skill', { fighterId: f.id, weaponId: 'chalk', slot: 1, x: mid.x, z: mid.z, color: 0xffffff });
    if (f.isPlayer && Math.random() < 0.6) this.emitBanter(f, 'skill', false, 0);
    return true;
  }

  private zoneKindToChalkShape(kind: ZoneEntity['kind']): ChalkShapeKind | null {
    if (kind === 'chalk_circle') return 'circle';
    if (kind === 'chalk_triangle') return 'triangle';
    if (kind === 'chalk_arrow') return 'arrow';
    if (kind === 'chalk_star') return 'star';
    if (kind === 'chalk_cross') return 'cross';
    return null;
  }

  private spawnChalkComposite(
    f: FighterState,
    comp: ChalkCompositeKind,
    cx: number,
    cz: number,
    r: number,
    dx: number,
    dz: number
  ): void {
    const enhanced = f.chalkInBlackboardWorld;
    // Freehand base 125% power, +20% enhanced in BLACKBOARD WORLD
    const dmgScale = enhanced ? 1.50 : 1.25;
    const radMult = enhanced ? 1.15 : 1.0;
    const meta = CHALK_COMPOSITES[comp];

    f.chalkBoardDrawTimer = Math.max(f.chalkBoardDrawTimer, 0.85);
    f.chalkBoardTargetX = cx;
    f.chalkBoardTargetZ = cz;

    switch (comp) {
      case 'spike_prison': {
        // トゲの牢獄 (Circle + Triangle): traps enemies + erupts spikes twice inside
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: 'chalk_spike_prison',
          x: cx,
          z: cz,
          dirX: dx,
          dirZ: dz,
          radius: Math.min(3.8, Math.max(2.4, r) * radMult),
          life: 2.2,
          maxLife: 2.2,
          tickTimer: 0,
          phase: 0,
          color: meta.colorHex,
          chalkHp: enhanced ? 70 : 55,
          chalkMaxHp: enhanced ? 70 : 55,
          chalkDamageScale: dmgScale,
          chalkCompositeKind: 'spike_prison',
          chalkPulseCount: 0,
          chalkEnhanced: enhanced,
        });
        break;
      }
      case 'blast_guide': {
        // 爆発誘導 (Arrow + Star): launches enemies along arrow into a linked explosion point!
        const guideDist = enhanced ? 6.2 : 5.5;
        const targetSafe = this.findSafePoint(cx + dx * guideDist, cz + dz * guideDist, 0.5);
        const tx = targetSafe.x;
        const tz = targetSafe.z;
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: 'chalk_blast_guide',
          x: cx,
          z: cz,
          dirX: dx,
          dirZ: dz,
          radius: Math.min(2.8, Math.max(2.0, r * 0.85) * radMult),
          life: 5.5,
          maxLife: 5.5,
          tickTimer: 0,
          telegraphTimer: 2.0,
          phase: 0,
          color: meta.colorHex,
          chalkDamageScale: dmgScale,
          chalkCompositeKind: 'blast_guide',
          chalkTargetX: tx,
          chalkTargetZ: tz,
          chalkTriggered: false,
          chalkEnhanced: enhanced,
        });
        break;
      }
      case 'destroy_wall': {
        // 破壊防壁 (Square + Cross): fortified walls + immediate & periodic anti-deployable shockwaves!
        const existingWalls = this.walls.filter((w) => w.ownerId === f.id && w.isChalkWall);
        const maxWalls = enhanced ? 16 : 8;
        while (existingWalls.length > maxWalls - 4) {
          const old = existingWalls.shift();
          if (old) this.walls = this.walls.filter((w) => w.id !== old.id);
        }
        const half = Math.min(2.6, Math.max(1.6, r * 0.85) * radMult);
        const sideLen = half * 2.0;
        const wallHp = enhanced ? 85 : 65;
        const sides = [
          { x: cx, z: cz - half, angle: 0 },
          { x: cx, z: cz + half, angle: 0 },
          { x: cx - half, z: cz, angle: Math.PI * 0.5 },
          { x: cx + half, z: cz, angle: Math.PI * 0.5 },
        ];
        for (const s of sides) {
          if (Math.abs(s.x) > ARENA_HALF_SIZE - 1.5 || Math.abs(s.z) > ARENA_HALF_SIZE - 1.5) continue;
          if (this.pointHitsStaticObstacle(s.x, s.z, 0.3)) continue;
          this.walls.push({
            id: `wall_${this.nextEntityId++}`,
            ownerId: f.id,
            x: s.x,
            z: s.z,
            angle: s.angle,
            width: sideLen,
            depth: 0.42,
            hp: wallHp,
            maxHp: wallHp,
            life: 10.0,
            maxLife: 10.0,
            color: 0xf87171,
            isChalkWall: true,
            isChalkDestroyWall: true,
          });
        }
        const auraRad = Math.min(4.6, (half + 1.8) * radMult);
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: 'chalk_destroy_wall_aura',
          x: cx,
          z: cz,
          dirX: 0,
          dirZ: 1,
          radius: auraRad,
          life: 10.0,
          maxLife: 10.0,
          tickTimer: 0,
          phase: 0,
          color: meta.colorHex,
          chalkDamageScale: dmgScale,
          chalkCompositeKind: 'destroy_wall',
          chalkEnhanced: enhanced,
        });
        // Immediate anti-deployable + light enemy pulse
        this.damageEnemyDeployablesInRadius(f, cx, cz, auraRad, Math.round(55 * dmgScale));
        const atkId = `chalk_dwall_${this.nextAttackId++}`;
        for (const other of this.fighters) {
          if (!other.alive || other.id === f.id || other.team === f.team) continue;
          const dist = Math.hypot(other.x - cx, other.z - cz);
          if (dist <= auraRad + other.radius) {
            this.applyDamage(other, f, Math.round(16 * dmgScale), 0, 0, 0xf87171, false, {
              attackId: atkId,
              hitStopTier: 'light',
              isChalkShape: true,
            });
          }
        }
        break;
      }
      case 'siege_blast': {
        // 包囲爆発 (Circle + Star): traps inside + 3 staggered time-delay explosions!
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: 'chalk_siege_blast',
          x: cx,
          z: cz,
          dirX: dx,
          dirZ: dz,
          radius: Math.min(4.0, Math.max(2.7, r) * radMult),
          life: 2.2,
          maxLife: 2.2,
          tickTimer: 0,
          phase: 0,
          color: meta.colorHex,
          chalkHp: enhanced ? 65 : 50,
          chalkMaxHp: enhanced ? 65 : 50,
          chalkDamageScale: dmgScale,
          chalkCompositeKind: 'siege_blast',
          chalkPulseCount: 0,
          chalkEnhanced: enhanced,
        });
        break;
      }
    }

    if (f.isPlayer) {
      this.emitCustomBanter(f, `「複合図形——『${meta.jpName}』！！」`, '「見事な重ね描きだ！」', meta.color, false);
    }
    this.emit('skill', { fighterId: f.id, weaponId: 'chalk', slot: 2, x: cx, z: cz, color: meta.colorHex });
  }

  private commitChalkShape(
    f: FighterState,
    spec: {
      shape: ChalkShapeKind;
      x: number;
      z: number;
      radius: number;
      dirX: number;
      dirZ: number;
      isFreehand?: boolean;
      composite?: ChalkCompositeKind | null;
      compositeBaseShape?: ChalkShapeKind | null;
    },
    fromUlt: boolean,
    bypassModeCheck = false
  ): boolean {
    if (!this.canChalkAct(f, fromUlt)) {
      if (!fromUlt) f.chalkDrawMode = 'none';
      return false;
    }
    if (!fromUlt && !bypassModeCheck && f.chalkDrawMode !== 'shape') {
      return false;
    }
    if (!fromUlt && f.skill2Cooldown > 0) {
      f.chalkDrawMode = 'none';
      return false;
    }
    const meta = CHALK_SHAPES[spec.shape];
    if (!meta) {
      if (!fromUlt) f.chalkDrawMode = 'none';
      return false;
    }

    const CHALK_MAX_DRAW_RANGE = fromUlt?15:hasSoul(f,'chalkaim')?14:12;
    let cx = spec.x;
    let cz = spec.z;
    if (fromUlt) {
      const safe = this.clampChalkPositionToSafeRange(f, spec.x, spec.z, CHALK_MAX_DRAW_RANGE, 0.5);
      cx = safe.x;
      cz = safe.z;
    } else {
      if (!this.isValidChalkPosition(f, spec.x, spec.z, CHALK_MAX_DRAW_RANGE, 0.45)) {
        f.chalkDrawMode = 'none';
        return false;
      }
    }

    const isFreehand = !fromUlt && !bypassModeCheck && Boolean(spec.isFreehand) && f.chalkDrawMode === 'shape';
    const r = Math.max(1.2, Math.min(isFreehand ? 3.8 : 3.5, spec.radius || 2.0))*(f.chalkInBlackboardWorld?1.2:1)*(hasSoul(f,'chalksize')?1.18:1);
    const dl = Math.hypot(spec.dirX, spec.dirZ) || 1;
    const dx = (spec.dirX || f.facingX) / dl;
    const dz = (spec.dirZ || f.facingZ) / dl;

    // Server-side Composite Shape validation (ONLY enabled in Freehand Drawing Mode; never blindly trust client spec.composite!)
    let compositeToTrigger: ChalkCompositeKind | null = null;
    let consumedZoneId: string | null = null;
    if (isFreehand) {
      // 1. Check overlap with own existing active chalk shape zones on the battlefield
      for (const z of this.zones) {
        if (z.ownerId !== f.id) continue;
        const zShape = this.zoneKindToChalkShape(z.kind);
        if (!zShape) continue;
        const comp = resolveChalkComposite(spec.shape, zShape);
        if (comp && Math.hypot(z.x - cx, z.z - cz) <= z.radius + r + 1.2) {
          compositeToTrigger = comp;
          consumedZoneId = z.id;
          break;
        }
      }
      // 2. Also check overlap with own chalk square walls for Square + Cross -> 破壊防壁
      if (!compositeToTrigger && spec.shape === 'cross') {
        const nearWall = this.walls.find((w) => w.ownerId === f.id && w.isChalkWall && Math.hypot(w.x - cx, w.z - cz) <= r + 2.4);
        if (nearWall) {
          compositeToTrigger = 'destroy_wall';
        }
      }
      // 3. Validate 2-layer freehand composite only if a valid compositeBaseShape pairs with spec.shape
      if (!compositeToTrigger && spec.compositeBaseShape && CHALK_SHAPES[spec.compositeBaseShape]) {
        const resolved = resolveChalkComposite(spec.compositeBaseShape, spec.shape);
        if (resolved && (!spec.composite || spec.composite === resolved)) {
          compositeToTrigger = resolved;
        }
      }
    }

    const baseCost = compositeToTrigger ? CHALK_COMPOSITES[compositeToTrigger].cost : meta.cost;
    // Freehand drawing gets 80% chalk cost (20% discount); BLACKBOARD WORLD & Ult cost 0!
    const chalkCost = fromUlt || f.chalkInBlackboardWorld ? 0 : isFreehand ? Math.round(baseCost * 0.8) : baseCost;
    if (f.chalkAmount < chalkCost) {
      f.chalkDrawMode = 'none';
      return false;
    }

    // Power scaling: Freehand = 125%, Saved Sketchbook = 100%, Ult = 85%
    const dmgScale = fromUlt ? 1.0 : isFreehand ? 1.25 : 1.0;

    // Enforce total active chalk shapes limit (5 normally, 10 in BLACKBOARD WORLD!)
    const maxShapes = f.chalkInBlackboardWorld ? 10 : 5;
    if (consumedZoneId) {
      this.zones = this.zones.filter((z) => z.id !== consumedZoneId);
    }
    const activeChalkZones = this.zones.filter(
      (z) =>
        z.ownerId === f.id &&
        (z.kind === 'chalk_circle' ||
          z.kind === 'chalk_triangle' ||
          z.kind === 'chalk_arrow' ||
          z.kind === 'chalk_star' ||
          z.kind === 'chalk_cross' ||
          z.kind === 'chalk_spike_prison' ||
          z.kind === 'chalk_blast_guide' ||
          z.kind === 'chalk_siege_blast' ||
          z.kind === 'chalk_destroy_wall_aura')
    );
    while (activeChalkZones.length >= maxShapes) {
      const oldest = activeChalkZones.shift();
      if (oldest) this.zones = this.zones.filter((z) => z.id !== oldest.id);
    }

    f.chalkAmount = Math.max(0, f.chalkAmount - chalkCost);
    if (!fromUlt) {
      // BLACKBOARD WORLD enables rapid consecutive activation of saved Sketchbook shapes!
      f.skill2Cooldown = f.chalkInBlackboardWorld ? (isFreehand ? 1.5 : 0.75) : 3.2;
      f.chalkDrawMode = 'none';
    }
    f.attackAnimTimer = 0.25;
    f.skillGlowTimer = 0.6;
    f.chalkBoardDrawTimer = Math.max(f.chalkBoardDrawTimer, 0.55);
    f.chalkBoardTargetX = cx;
    f.chalkBoardTargetZ = cz;

    if (compositeToTrigger) {
      this.spawnChalkComposite(f, compositeToTrigger, cx, cz, r, dx, dz);
      return true;
    }

    switch (spec.shape) {
      case 'circle': {
        for(const e of this.fighters){if(e.alive&&e.team!==f.team&&Math.hypot(e.x-cx,e.z-cz)<=r+e.radius)this.startSmoothPull(e,cx,cz,{duration:.3,immunityDuration:.8});}
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: 'chalk_circle',
          x: cx,
          z: cz,
          dirX: 0,
          dirZ: 1,
          radius: Math.min(isFreehand ? 3.5 : 3.0, Math.max(1.5, r)),
          life: 2.0,
          maxLife: 2.0,
          tickTimer: 0,
          phase: 0,
          color: 0xffffff,
          chalkHp: 40,
          chalkMaxHp: 40,
          chalkDamageScale: dmgScale,
        });
        break;
      }
      case 'triangle': {
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: 'chalk_triangle',
          x: cx,
          z: cz,
          dirX: dx,
          dirZ: dz,
          radius: Math.min(isFreehand ? 3.2 : 2.8, Math.max(1.8, r)),
          life: 0.95,
          maxLife: 0.95,
          tickTimer: 0,
          telegraphTimer: 0.25,
          phase: 0,
          color: 0xfef08a,
          chalkDamageScale: dmgScale,
          chalkTriggered: false,
        });
        break;
      }
      case 'square': {
        for(const e of this.fighters){if(!e.alive||e.team===f.team)continue;const dx=e.x-cx,dz=e.z-cz,d=Math.hypot(dx,dz);if(d<=r+e.radius)this.applySmoothKnockback(e,dx/(d||1)*7,dz/(d||1)*7,{applyResist:true});}
        // Generate defensive chalk walls on the 4 sides of the square (HP 45, duration 10s, cap 8 / 16 in BLACKBOARD WORLD)
        const existingWalls = this.walls.filter((w) => w.ownerId === f.id && w.isChalkWall);
        const maxWalls = f.chalkInBlackboardWorld ? 16 : 8;
        while (existingWalls.length > maxWalls - 4) {
          const old = existingWalls.shift();
          if (old) this.walls = this.walls.filter((w) => w.id !== old.id);
        }
        const half = Math.min(2.6, Math.max(1.5, r * 0.85));
        const sideLen = half * 2.0;
        const sides = [
          { x: cx, z: cz - half, angle: 0 },
          { x: cx, z: cz + half, angle: 0 },
          { x: cx - half, z: cz, angle: Math.PI * 0.5 },
          { x: cx + half, z: cz, angle: Math.PI * 0.5 },
        ];
        for (const s of sides) {
          if (Math.abs(s.x) > ARENA_HALF_SIZE - 1.5 || Math.abs(s.z) > ARENA_HALF_SIZE - 1.5) continue;
          if (this.pointHitsStaticObstacle(s.x, s.z, 0.3)) continue;
          this.walls.push({
            id: `wall_${this.nextEntityId++}`,
            ownerId: f.id,
            x: s.x,
            z: s.z,
            angle: s.angle,
            width: sideLen,
            depth: 0.36,
            hp: 45,
            maxHp: 45,
            life: 10.0,
            maxLife: 10.0,
            color: 0x86efac,
            isChalkWall: true,
          });
        }
        break;
      }
      case 'arrow': {
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: 'chalk_arrow',
          x: cx,
          z: cz,
          dirX: dx,
          dirZ: dz,
          radius: Math.min(2.4, Math.max(1.6, r * 0.85)),
          life: 8.0,
          maxLife: 8.0,
          tickTimer: 0,
          phase: 0,
          color: 0x7dd3fc,
          chalkDamageScale: dmgScale,
        });
        break;
      }
      case 'star': {
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: 'chalk_star',
          x: cx,
          z: cz,
          dirX: 0,
          dirZ: 1,
          radius: Math.min(isFreehand ? 4.0 : 3.5, Math.max(2.4, r)),
          life: 1.25,
          maxLife: 1.25,
          tickTimer: 0,
          telegraphTimer: 0.4,
          phase: 0,
          color: 0xfde047,
          chalkDamageScale: dmgScale,
          chalkTriggered: false,
        });
        break;
      }
      case 'cross': {
        // CROSS: heavy 40 DMG to enemy deployables, 12 DMG to enemy fighters!
        const crossRad = Math.min(3.2, Math.max(2.2, r));
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: 'chalk_cross',
          x: cx,
          z: cz,
          dirX: 0,
          dirZ: 1,
          radius: crossRad,
          life: 0.65,
          maxLife: 0.65,
          tickTimer: 0,
          phase: 0,
          color: 0xfca5a5,
          chalkDamageScale: dmgScale,
        });
        this.damageEnemyDeployablesInRadius(f, cx, cz, crossRad, Math.round(40 * dmgScale));
        const atkId = `chalk_cross_${this.nextAttackId++}`;
        for (const other of this.fighters) {
          if (!other.alive || other.id === f.id || other.team === f.team) continue;
          const dist = Math.hypot(other.x - cx, other.z - cz);
          if (dist <= crossRad + other.radius) {
            const amount=fromUlt?Math.min(Math.round(20*dmgScale),75-(f.chalkUltHits[other.id]||0)):Math.round(20*dmgScale);
            if(amount>0&&this.applyDamage(other, f, amount, 0, 0, 0xfca5a5, false, {
              attackId: atkId,
              hitStopTier: 'light',
              isChalkShape: true,
            })&&fromUlt)f.chalkUltHits[other.id]=(f.chalkUltHits[other.id]||0)+amount;
          }
        }
        break;
      }
    }

    this.emit('skill', { fighterId: f.id, weaponId: 'chalk', slot: 2, x: cx, z: cz, color: meta.colorHex });
    if (!fromUlt && f.isPlayer && Math.random() < 0.6) this.emitBanter(f, 'skill', false, 1);
    return true;
  }

  /** Deals durability-based damage to enemy deployables (walls, turrets/summons, traps, switch devices, slime traps, enemy chalk shapes) */
  private damageEnemyDeployablesInRadius(attacker: FighterState, cx: number, cz: number, radius: number, dmg: number): void {
    // 1. Enemy Walls (CONSTRUCTION blocks, CHALK walls, desktop windows)
    for (let i = this.walls.length - 1; i >= 0; i--) {
      const w = this.walls[i];
      if (w.ownerId === attacker.id) continue;
      const wOwner = this.fighters.find((ft) => ft.id === w.ownerId);
      if (wOwner && wOwner.team === attacker.team) continue;
      if (Math.hypot(w.x - cx, w.z - cz) <= radius + Math.max(w.width, w.depth) * 0.5) {
        this.damageWallByAttacker(w, attacker, dmg);
      }
    }
    // 2. Enemy Summons (CONSTRUCTION turrets, MOUSETRAP decoys, etc.)
    for (let i = this.summons.length - 1; i >= 0; i--) {
      const s = this.summons[i];
      if (s.ownerId === attacker.id) continue;
      const sOwner = this.fighters.find((ft) => ft.id === s.ownerId);
      if (sOwner && sOwner.team === attacker.team) continue;
      if (Math.hypot(s.x - cx, s.z - cz) <= radius + s.radius) {
        this.damageSummon(s, attacker, dmg, 0xf8fafc, true);
      }
    }
    // 3. Enemy Traps, Devices & Enemy CHALK Shapes (durability-based!)
    for (let i = this.zones.length - 1; i >= 0; i--) {
      const z = this.zones[i];
      if (z.ownerId === attacker.id) continue;
      const zOwner = this.fighters.find((ft) => ft.id === z.ownerId);
      if (zOwner && zOwner.team === attacker.team) continue;
      const isDeployableZone =
        this.isMouseTrap(z) ||
        z.kind === 'switch_device' ||
        z.kind === 'slime_trap' ||
        z.kind === 'card_trap' ||
        z.kind === 'chalk_line' ||
        z.kind === 'chalk_circle' ||
        z.kind === 'chalk_arrow' ||
        z.kind === 'chalk_triangle' ||
        z.kind === 'chalk_star';
      if (!isDeployableZone) continue;
      if (Math.hypot(z.x - cx, z.z - cz) <= radius + z.radius) {
        if (z.chalkHp === undefined) {
          z.chalkHp = 35;
          z.chalkMaxHp = 35;
        }
        z.chalkHp -= dmg;
        if (z.chalkHp <= 0) {
          if (z.kind === 'chalk_circle') {
            for (const ft of this.fighters) {
              if (ft.chalkCircleRootId === z.id) {
                ft.chalkCircleRootId = null;
                ft.chalkCircleRootTimer = 0;
              }
            }
          }
          this.zones.splice(i, 1);
        }
      }
    }
  }

  public registerRenContact(ren: FighterState, targetId: string): void {
    if (ren.characterId !== 'ren' || targetId === ren.id) return;
    if (ren.renAddressBook.includes(targetId)) return;
    if (ren.renAddressBook.length >= 7) return;
    ren.renAddressBook.push(targetId);
    if (!ren.renSelectedTargetId) {
      ren.renSelectedTargetId = targetId;
    }
  }

  private executeRenSend(f: FighterState, targetId: string | null): boolean {
    if (
      !f.alive ||
      f.stunTimer > 0 ||
      f.chronosTimeStopTimer > 0 ||
      f.sealSkillTimer > 0 ||
      f.universalParryTimer > 0 ||
      f.universalParryRecoveryTimer > 0 ||
      f.skill2Cooldown > 0
    ) {
      return false;
    }
    const maxRange = (f.renInConnectedWorld ? 24 : 18)+(hasSoul(f,'rensend')?3:0);
    const candId = targetId ?? f.renSelectedTargetId ?? f.renAddressBook[0] ?? null;
    if (!candId || !f.renAddressBook.includes(candId)) return false;
    const target = this.fighters.find((ft) => ft.id === candId && ft.alive);
    if (!target || Math.hypot(target.x - f.x, target.z - f.z) > maxRange) return false;

    const cost = getEffectiveImagCost(f, WEAPONS.flipphone.combat.skill2Imagination);
    if (f.imagination < cost) return false;
    f.imagination = Math.max(0, f.imagination - cost);
    f.skill2Cooldown = 7.0;
    f.skillGlowTimer = 0.7;
    f.attackAnimTimer = 0.28;

    const isAlly = target.team === f.team;
    const power = isAlly ? ((f.renInConnectedWorld ? 28 : 20)+(hasSoul(f,'renheal')?6:0)) : f.renInConnectedWorld ? 25 : 22;
    const dx = target.x - f.x;
    const dz = target.z - f.z;
    const dl = Math.hypot(dx, dz) || 1;
    const attackId = `s2_send_${this.nextAttackId++}`;

    this.spawnProjectile(
      f,
      'ren_send_mail',
      dx / dl,
      dz / dl,
      26.0,
      0.52,
      power,
      isAlly ? 0 : 7.5,
      1.6,
      false,
      false,
      isAlly ? 0x84cc16 : 0xe11d48,
      attackId,
      true,
      0,
      {
        homing: true,
        renTargetId: target.id,
        renIsHeal: isAlly,
        renIgnoreWalls: true,
      }
    );
    this.emit('skill', { fighterId: f.id, weaponId: 'flipphone', slot: 2, x: f.x, z: f.z, color: isAlly ? 0x84cc16 : 0xe11d48 });
    if (f.isPlayer && Math.random() < 0.65) this.emitBanter(f, 'skill', false, 1);
    return true;
  }

  private executeRenCrosstalk(f: FighterState, requestedIds: string[]): boolean {
    if (
      !f.alive ||
      f.stunTimer > 0 ||
      f.chronosTimeStopTimer > 0 ||
      f.sealSkillTimer > 0 ||
      f.universalParryTimer > 0 ||
      f.universalParryRecoveryTimer > 0 ||
      f.skill2Cooldown > 0
    ) {
      return false;
    }
    const maxRange = f.renInConnectedWorld ? 24.0 : 18.0;
    const maxTargets = f.renInConnectedWorld ? 3 : hasSoul(f,'rencross')?2:1; // CONNECTED WORLD upgrades to 大混線 (up to 3 enemies!)

    const candidateIds = requestedIds.length > 0 ? requestedIds : f.renSelectedTargetId ? [f.renSelectedTargetId] : [];
    const targets: FighterState[] = [];
    for (const cid of candidateIds) {
      if (targets.length >= maxTargets) break;
      if (!f.renAddressBook.includes(cid)) continue;
      const t = this.fighters.find((ft) => ft.id === cid && ft.alive && ft.id !== f.id && ft.team !== f.team);
      if (t && Math.hypot(t.x - f.x, t.z - f.z) <= maxRange && !targets.includes(t)) {
        targets.push(t);
      }
    }
    // In 大混線 (CONNECTED WORLD), fill up to 3 registered enemies within range automatically!
    if (targets.length < maxTargets) {
      for (const cid of f.renAddressBook) {
        if (targets.length >= maxTargets) break;
        const t = this.fighters.find((ft) => ft.id === cid && ft.alive && ft.id !== f.id && ft.team !== f.team);
        if (t && Math.hypot(t.x - f.x, t.z - f.z) <= maxRange && !targets.includes(t)) {
          targets.push(t);
        }
      }
    }
    // No valid enemy target -> do NOT consume cooldown or imagination!
    if (targets.length === 0) return false;

    const cost = getEffectiveImagCost(f, WEAPONS.flipphone.combat.skill2Imagination);
    if (f.imagination < cost) return false;
    f.imagination = Math.max(0, f.imagination - cost);
    f.skill2Cooldown = 12.0; // Shared cooldown with SEND
    f.skillGlowTimer = 0.85;
    f.attackAnimTimer = 0.32;

    const atkId = `s2_xtalk_${this.nextAttackId++}`;
    const groupId = f.renInConnectedWorld && targets.length >= 2 ? `xtalk_grp_${this.nextAttackId++}` : null;

    for (const t of targets) {
      const landed = this.applyDamage(t, f, 15, 0, 0, 0xe11d48, true, {
        attackId: atkId,
        hitStopTier: 'normal',
      });
      if (landed && t.alive && t.renCrosstalkRootImmunity <= 0) {
        t.renCrosstalkRootTimer = 2.0; // exact 2s root (movement & dash locked, attack/parry/non-move skills allowed!)
        t.renCrosstalkGroupId = groupId;
        t.renCrosstalkOwnerId = f.id;
      }
      this.emit('slash', {
        x: t.x,
        z: t.z,
        angle: 0,
        radius: 1.85,
        arc: Math.PI * 2,
        color: 0xe11d48,
        weaponId: 'flipphone',
        isHeavy: true,
      });
    }

    this.emit('skill', { fighterId: f.id, weaponId: 'flipphone', slot: 2, x: f.x, z: f.z, color: 0xe11d48 });
    if (f.isPlayer && Math.random() < 0.7) this.emitBanter(f, 'skill', false, 2);
    return true;
  }

  // ==================== LIGHTBEARER (DREAMER-30) SYSTEMS ====================

  private isMouseTrap(z:ZoneEntity):boolean{return z.kind.startsWith('mousetrap_')&&z.kind!=='mousetrap_house';}
  private newSpecialZone(f:FighterState,kind:ZoneEntity['kind'],x:number,z:number,radius:number,life:number,color:number,phase=0):void{this.zones.push({id:`zone_${this.nextEntityId++}`,ownerId:f.id,kind,x,z,dirX:f.facingX,dirZ:f.facingZ,radius,life,maxLife:life,tickTimer:0,phase,color});}
  private patchStatus(t:FighterState):boolean{return t.slowTimer>0||t.stunTimer>0||t.slimeStickyStacks>0||t.sealAttackTimer>0||t.sealSkillTimer>0||t.sealDashTimer>0||t.bugHitboxTimer>0||t.patchNerf>0;}
  private patchAlly(f:FighterState,r:number):FighterState|undefined{return this.fighters.filter(t=>t.alive&&t.team===f.team&&Math.hypot(t.x-f.x,t.z-f.z)<=r&&this.patchStatus(t)).sort((a,b)=>Math.hypot(a.x-f.x,a.z-f.z)-Math.hypot(b.x-f.x,b.z-f.z))[0];}
  private patchEnemy(f:FighterState,r:number):FighterState|undefined{return this.fighters.filter(t=>{const dx=t.x-f.x,dz=t.z-f.z,d=Math.hypot(dx,dz);return t.alive&&t.team!==f.team&&d<=r&&(d<.1||(dx*f.facingX+dz*f.facingZ)/d>.55)&&this.voltVisible(f,t);}).sort((a,b)=>Math.hypot(a.x-f.x,a.z-f.z)-Math.hypot(b.x-f.x,b.z-f.z))[0];}
  private asterOrb(f:FighterState):ProjectileEntity|undefined{
    return f.characterId==='aster'&&f.asterOrbId?this.projectiles.find(p=>p.id===f.asterOrbId&&p.ownerId===f.id&&p.kind==='aster_orb'&&p.life>0):undefined;
  }
  public canRecastAsterOrb(f:FighterState):boolean{
    return !!(f.alive&&f.characterId==='aster'&&f.chronosTimeStopTimer<=0&&f.stunTimer<=0&&f.sealSkillTimer<=0&&f.universalParryRecoveryTimer<=0&&f.universalParryTimer<=0&&this.asterOrb(f));
  }
  private asterUpdateOrb(f:FighterState):void{
    const orb=this.asterOrb(f);f.asterOrbTimer=orb?.life??0;if(!orb)f.asterOrbId=null;
  }
  private asterShot(f:FighterState,charged:boolean,id:string,mult:number):void{
    const speed=(charged?24:26)*(hasSoul(f,'asterspeed')?1.12:1)*(f.imaginationReleased?1.1:1),orbit=charged&&hasMastery(f,1);
    this.spawnProjectile(f,charged?'aster_charge':'aster_star',f.facingX,f.facingZ,speed,charged?.55:.34,Math.round((charged?(orbit?18:24):11)*mult),charged?6:3,(charged?16:14)/speed,false,true,0xb8a8ff,id,false,0,{deflectable:true,...charged?{curveAccel:.12}:{}});
    if(orbit){const angle=Math.atan2(f.facingZ,f.facingX);for(const offset of [-.15,0,.15])this.spawnProjectile(f,'aster_orbit',Math.cos(angle+offset),Math.sin(angle+offset),speed*.94,.23,6,1,16/speed,false,true,0xffcf66,id+'_satellite',false,0,{deflectable:true,curveAccel:.12});}
  }
  private asterZone(f:FighterState,kind:ZoneEntity['kind'],x:number,z:number,dx:number,dz:number,radius:number,life:number,id:string,damage:number,width=2.2,phase=0,color=0xb8a8ff):void{
    this.zones.push({id:'zone_'+this.nextEntityId++,ownerId:f.id,kind,x,z,dirX:dx,dirZ:dz,radius,life,maxLife:life,tickTimer:0,phase,color,asterAttackId:id,asterDamage:damage,asterWidth:width});
  }
  private asterStarShot(f:FighterState):void{
    if(hasMastery(f,0)&&f.fourHold1>=.45){
      f.skill1Cooldown=9;const id='aster_blaster_'+this.nextAttackId++;
      for(let i=0;i<3;i++)this.asterZone(f,'aster_blaster_wave',f.x,f.z,f.facingX,f.facingZ,1,.06+i*.36,id+'_'+i,5,2.2,i);
      this.asterZone(f,'aster_beam',f.x+f.facingX*7,f.z+f.facingZ*7,f.facingX,f.facingZ,7,1.20,id+'_beam',15,2.4);
      return;
    }
    const speed=10.5*(f.imaginationReleased?1.10:1);
    const life=1.5+(hasSoul(f,'asterlife')?.3:0)+(f.imaginationReleased?.3:0);
    this.spawnProjectile(f,'aster_orb',f.facingX,f.facingZ,speed,.64,10,1,life,true,true,0xffcf66,'aster_q_'+this.nextAttackId++,false,0,{deflectable:false});
    const orb=this.projectiles[this.projectiles.length-1];f.asterOrbId=orb.id;f.asterOrbTimer=orb.life;
  }
  private asterSplit(f:FighterState):void{
    const orb=this.asterOrb(f);if(!orb)return;const angle=Math.atan2(orb.vz,orb.vx),id=orb.attackId+'_split',origin={x:orb.x,z:orb.z};
    this.projectiles=this.projectiles.filter(p=>p.id!==orb.id);f.asterOrbId=null;f.asterOrbTimer=0;
    for(const side of [-1,1])for(let i=0;i<4;i++){const a=angle+side*(Math.PI/2+(i-1.5)*.18);
      this.spawnProjectile(f,'aster_split',Math.cos(a),Math.sin(a),24,.34,8,2,.50,false,true,0xffcf66,id,false,0,{deflectable:true},origin);
    }
    this.emit('reflect',{x:origin.x,z:origin.z,color:0xffcf66});
  }
  private asterShock(f:FighterState):void{
    const id='aster_e_'+this.nextAttackId++;
    if(hasMastery(f,2)&&f.fourHold2>=.45){
      f.skill2Cooldown=9;f.asterSlicerTimer=1.12;
      for(let i=0;i<4;i++)this.asterZone(f,'aster_slicer',f.x,f.z,f.facingX,f.facingZ,i===3?5.5:4.1,.08+i*.27,id+'_'+i,i===3?11:6,2.2,i,0xffcf66);
      return;
    }
    const empowered=f.asterWish>=15;if(empowered)f.asterWish-=15;
    const radius=1.85+(empowered?.35:0)+(hasSoul(f,'asterwidth')?.25:0)+(f.imaginationReleased?.25:0);
    // Three equally spaced points, each struck during each of the three waves.
    const path=this.clipLightbearerPathPreview(f.x,f.z,[{x:f.x+f.facingX*9,z:f.z+f.facingZ*9}],9,f.id);
    const end=path.points[path.points.length-1],maxDist=end?Math.hypot(end.x-f.x,end.z-f.z):0;
    for(let wave=0;wave<3;wave++)for(let i=1;i<=3;i++){
      const d=i*3;if(d>maxDist+.15)continue;
      this.asterZone(f,'aster_lightning',f.x+f.facingX*d,f.z+f.facingZ*d,f.facingX,f.facingZ,radius,.18+wave*.32,id+'_'+wave,7,2.2,i,0xa6d8ff);
    }
    // Close-range fallback if a wall prevents all three distant strikes.
    if(maxDist<2.85)this.asterZone(f,'aster_lightning',f.x,f.z,f.facingX,f.facingZ,1.8,.18,id+'_fallback',7,2.2,0,0xa6d8ff);
  }
  private asterLine(f:FighterState,kind:'aster_ult_line',ax:number,az:number,bx:number,bz:number,life:number,id:string,damage:number,width:number):boolean{
    const dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz);if(len<1||len>18)return false;
    this.asterZone(f,kind,(ax+bx)/2,(az+bz)/2,dx/len,dz/len,len/2,life,id,damage,width);return true;
  }
  private asterUlt(f:FighterState):void{
    const d=this.resolveCastDist(f,8,2,12),pt=this.findSafePoint(this.clampArena(f.x+f.facingX*d),this.clampArena(f.z+f.facingZ*d),.4);
    const id='aster_r_'+this.nextAttackId++,mastered=hasMastery(f,3),angle=Math.atan2(f.facingZ,f.facingX);
    for(let i=0;i<3;i++){const a=angle+i*Math.PI/3,dx=Math.cos(a)*5,dz=Math.sin(a)*5;this.asterLine(f,'aster_ult_line',pt.x-dx,pt.z-dz,pt.x+dx,pt.z+dz,.25+i*.40,id+'_'+i,mastered?10:14,2.5);}
    if(mastered)this.asterZone(f,'aster_final',pt.x,pt.z,0,1,3.5,1.65,id+'_final',12,2.2,0,0xffcf66);
  }
  private asterResolve(f:FighterState,z:ZoneEntity):void{
    if(z.asterDamage===undefined||!z.asterAttackId)return;
    if(z.kind==='aster_blaster_wave'){
      const angle=Math.atan2(z.dirZ,z.dirX);
      // 3 directions x 4 parallel projectiles. A shared ID caps a volley at one hit per enemy.
      for(const lane of [-1,0,1])for(let j=0;j<4;j++){
        const a=angle+lane*.27,dx=Math.cos(a),dz=Math.sin(a),offset=(j-1.5)*.23;
        this.spawnProjectile(f,'aster_blaster',dx,dz,23+j*.8,.27,z.asterDamage,0,.62,false,true,0xb8a8ff,z.asterAttackId,false,0,{deflectable:true},{x:f.x-dz*offset,z:f.z+dx*offset});
      }
      this.emit('reflect',{x:f.x,z:f.z,color:z.color});return;
    }
    if(z.kind==='aster_slicer'){
      const a=Math.atan2(z.dirZ,z.dirX)+(z.phase===0?-.22:z.phase===1?.22:0),arc=z.phase===3?.62:2.35;
      const ux=Math.cos(a),uz=Math.sin(a);f.attackAnimTimer=Math.max(f.attackAnimTimer,.18);
      this.emit('slash',{x:f.x,z:f.z,angle:a,radius:z.radius,arc,color:z.color,weaponId:f.weaponId,isHeavy:z.phase===3});
      for(const t of this.fighters){
        if(!t.alive||t.team===f.team)continue;const dx=t.x-f.x,dz=t.z-f.z,d=Math.hypot(dx,dz);
        if(d>z.radius+t.radius||d>.05&&(dx*ux+dz*uz)/d<Math.cos(arc/2)||!this.voltVisible(f,t))continue;
        const kb=z.phase===3?7:0;
        this.applyDamage(t,f,z.asterDamage,ux*kb,uz*kb,z.color,z.phase===3,{attackId:z.asterAttackId,isMelee:true,hitStopTier:'light'});
      }return;
    }
    const ult=z.kind==='aster_ult_line'||z.kind==='aster_final',circle=z.kind==='aster_final'||z.kind==='aster_lightning';
    this.emit('reflect',{x:z.x,z:z.z,color:z.color});
    if(z.kind==='aster_beam')this.emit('slash',{x:z.x-z.dirX*z.radius,z:z.z-z.dirZ*z.radius,angle:Math.atan2(z.dirZ,z.dirX),radius:z.radius*2,arc:.17,color:z.color,weaponId:f.weaponId,isHeavy:true});
    for(const t of this.fighters){
      if(!t.alive||t.team===f.team)continue;
      const dx=t.x-z.x,dz=t.z-z.z,along=dx*z.dirX+dz*z.dirZ,perp=dx*z.dirZ-dz*z.dirX;
      if(circle?Math.hypot(dx,dz)>z.radius+t.radius:Math.abs(along)>z.radius+t.radius||Math.abs(perp)>(z.asterWidth??2.2)*.5+t.radius)continue;
      if(this.pointHitsStaticObstacle(t.x,t.z,.15)||(z.kind==='aster_beam'&&!this.voltVisible(f,t)))continue;
      this.applyDamage(t,f,z.asterDamage,0,0,z.color,false,{attackId:z.asterAttackId,noUltCharge:ult,hitStopTier:'light'});
    }
  }
  private collectorCap(f:FighterState):number{return (f.imaginationReleased?8:6)+(hasSoul(f,'collectstock')?1:0);}
  private collectorShot(f:FighterState,charged:boolean,id:string,mult:number):void{
    const spent=charged?Math.min(2,f.collectorCaps):0;f.collectorCaps-=spent;
    const colors=[0xfbbf24,0x2dd4bf,0x60a5fa,0xf472b6,0xa3e635,0xfb923c];
    const speed=charged?25:23,r=charged?.54+spent*.06:.33;
    this.spawnProjectile(f,'collector_cap',f.facingX,f.facingZ,speed,r,Math.max(1,Math.round((charged?22+spent*3:12)*mult)),charged?7:3,(charged?16:14)/speed,false,true,colors[f.collectorCaps%colors.length],id,false,0,{deflectable:true});
  }
  private collectorToss(f:FighterState,id:string):void{
    const coin=f.collectorCoin%3;f.collectorCoin=(coin+1)%3;
    const speed=25*(hasSoul(f,'collectcoin')?1.2:1), colors=[0xe2e8f0,0xb8b6a6,0xfbbf24];
    this.spawnProjectile(f,'collector_coin',f.facingX,f.facingZ,speed,.42,16,5,(16+(f.imaginationReleased?2:0))/speed,coin===1,true,colors[coin],id,false,0,coin===0?{bouncesLeft:1,wallBounceable:true}:{...coin===1?{maxPierceHits:2,pierceDmgDecay:.8}:{slowDuration:1.4,slowFactor:.8}});
  }
  private collectorCase(f:FighterState):void{
    if(f.collectorCaps<2)return;
    const x=this.clampArena(f.x+f.facingX*3.2),z=this.clampArena(f.z+f.facingZ*3.2);
    const safe=this.findSafePoint(x,z,.9);
    if(Math.hypot(safe.x-f.x,safe.z-f.z)<1.8){f.skill2Cooldown=0;f.imagination=Math.min(f.maxImagination,f.imagination+getEffectiveImagCost(f,WEAPONS.capcase.combat.skill2Imagination));return;}
    f.collectorCaps-=2;
    this.walls=this.walls.filter(w=>!(w.ownerId===f.id&&w.id.startsWith('collectcase_')));
    const hp=hasSoul(f,'collectcase')?55:45;
    this.walls.push({id:'collectcase_'+this.nextEntityId++,ownerId:f.id,x:safe.x,z:safe.z,angle:Math.atan2(f.facingX,f.facingZ),width:3.6,depth:.7,hp,maxHp:hp,life:5,maxLife:5,color:0xfbbf24});
    this.emit('reflect',{x:safe.x,z:safe.z,color:0xfbbf24});
  }
  private collectorUlt(f:FighterState,id:string):void{
    const damage=Math.min(42,26+f.collectorCaps*2);f.collectorCaps=0;
    const count=hasSoul(f,'collectult')?9:7,a=Math.atan2(f.facingZ,f.facingX);
    for(let i=0;i<count;i++){const q=a+(i-(count-1)/2)*.17;this.spawnProjectile(f,'collector_coin',Math.cos(q),Math.sin(q),24,.55,damage,9,18/24,false,true,[0xfbbf24,0xcbd5e1,0x2dd4bf][i%3],id,false,0,{noUltCharge:true,deflectable:true});}
  }
  private resonanceBugClean(f:FighterState,t:FighterState):void{
    const source=this.fighters.find(v=>v.id===t.lastHitBy&&v.characterId==='bug'&&v.team!==f.team);
    if(source)this.triggerSoulResonance(f,source,'counter',['その異常判定は俺の仕様だったんだ！','異常状態を解除。味方のデータは守ったよ。']);
  }
  private triggerSoulResonance(f:FighterState,t:FighterState,trigger:ResonanceTrigger,override?:[string,string]):boolean{
    if(this.mode==='sandbox'||!f||!t||f.id===t.id||!(f.isPlayer||t.isPlayer))return false;
    const pair=findSoulResonance(f.characterId,t.characterId);
    if(!pair||(!override&&trigger==='counter'&&!pair.counter))return false;
    if(trigger!=='counter'&&this.soulResonanceCooldown>0)return false;
    const key=[f.id,t.id].sort().join('|')+'|'+trigger;
    if(this.soulResonanceSeen.has(key))return false;
    const a=f.characterId===pair.a?f:t,b=a===f?t:f, lines=override??pair[trigger];
    if(!lines)return false;
    this.soulResonanceSeen.add(key);this.soulResonanceCooldown=8;this.quoteCooldown=Math.max(this.quoteCooldown,4.2);
    this.emit('soul_resonance',{fighterIds:[a.id,b.id],title:pair.title,trigger,x:(a.x+b.x)/2,z:(a.z+b.z)/2,color:parseInt(pair.color.slice(1),16),quote:{fighterId:a.id,dreamerName:CHARACTERS[a.characterId].name,dreamerLine:'「'+lines[0]+'」',soulName:CHARACTERS[b.characterId].name,soulLine:'「'+lines[1]+'」',text:lines[1],color:pair.color}});
    return true;
  }
  private pollSoulResonance():void{
    if(this.elapsed<3||this.soulResonanceCooldown>0)return;
    for(let i=0;i<this.fighters.length;i++){const a=this.fighters[i];if(!a.alive)continue;
      for(let j=i+1;j<this.fighters.length;j++){const b=this.fighters[j];if(!b.alive||Math.hypot(a.x-b.x,a.z-b.z)>8)continue;
        if(this.triggerSoulResonance(a,b,a.team===b.team?'ally':'enemy'))return;
      }
    }
  }
  private patchClean(t:FighterState,all:boolean):boolean{let n=0;const keys=['stunTimer','sealAttackTimer','sealSkillTimer','sealDashTimer','slimeStickyStacks','slowTimer','bugHitboxTimer','patchNerf'] as const;for(const k of keys){if(t[k]<=0)continue;t[k]=0;n++;if(k==='slimeStickyStacks')t.slimeStickyTimer=0;if(k==='slowTimer')t.slowFactor=1;if(!all)break;}return n>0;}
  private fourTarget(f:FighterState,range:number,front=false):FighterState|null{let best:FighterState|null=null,dist=range;for(const e of this.fighters){if(!e.alive||e.team===f.team)continue;const dx=e.x-f.x,dz=e.z-f.z,d=Math.hypot(dx,dz);if(d>dist||(front&&(dx*f.facingX+dz*f.facingZ)/(d||1)<.55))continue;let blocked=false;for(let t=.5;t<d;t+=.5)if(this.pointHitsStaticObstacle(f.x+dx*t/(d||1),f.z+dz*t/(d||1),.1)||this.pointHitsAnyEnemyWall(f.x+dx*t/(d||1),f.z+dz*t/(d||1),.1,f.id)){blocked=true;break;}if(!blocked){dist=d;best=e;}}return best;}
  private musicBeatCombo(f:FighterState,rating:MusicBeatRating):void{if(f.musicFever>0)return;if(rating==='PERFECT'||rating==='GOOD'){const goal=hasSoul(f,'musicrhythm')?16:20;f.musicCombo=Math.min(goal,f.musicCombo+1);if(f.musicCombo===goal){f.musicFever=hasSoul(f,'musicencore')?8:6;f.musicCombo=0;}}}
  private broomClean(f:FighterState,r:number,cap:number):number{let n=0;const cleanable=new Set(['paint_puddle','chem_trace','chem_reaction','slime_trap','chalk_dust_cloud','road_line']);for(let i=this.zones.length-1;i>=0&&n<cap;i--){const z=this.zones[i];const owner=this.fighters.find(t=>t.id===z.ownerId);if(!owner||owner.team===f.team||z.life<=0||!cleanable.has(z.kind)||Math.hypot(z.x-f.x,z.z-f.z)>r)continue;this.zones.splice(i,1);n++;this.triggerSoulResonance(f,owner,'counter');f.dustGauge=Math.min(100,f.dustGauge+(hasSoul(f,'broomdust')?20:15));if(hasSoul(f,'broomenergy'))f.imagination=Math.min(f.maxImagination,f.imagination+4);if(f.imaginationReleased)f.imagination=Math.min(f.maxImagination,f.imagination+6);this.newSpecialZone(f,'patch_scan',z.x,z.z,1,.25,0x34d399);}return n;}
  private updatePatchBroom(f:FighterState,dt:number):void{f.patchGuard=Math.max(0,f.patchGuard-dt);f.patchNerf=Math.max(0,f.patchNerf-dt);if(f.characterId==='broom'&&f.imaginationReleased)this.broomClean(f,2.5,1);if(f.characterId==='patch'){if(f.imaginationReleased)f.patchPoints=Math.min(100,f.patchPoints+4*dt);for(const t of this.fighters){if(!t.alive||t.team===f.team||Math.hypot(t.x-f.x,t.z-f.z)>(f.imaginationReleased?18:12)||(!this.patchStatus(t)&&t.skillGlowTimer<=0))continue;if((f.patchScanTimes[t.id]??-100)>this.elapsed-3)continue;f.patchScanTimes[t.id]=this.elapsed;f.patchPoints=Math.min(100,f.patchPoints+(hasSoul(f,'patchscan')?10:8));if(f.imaginationReleased)this.newSpecialZone(f,'patch_scan',t.x,t.z,2,.7,0x38bdf8);}}}
  private bugCap(f:FighterState):number {return f.imaginationReleased?150:100;}
  private bugSafe(f:FighterState,x:number,z:number):boolean {return this.clampArena(x)===x&&this.clampArena(z)===z&&!this.pointHitsStaticObstacle(x,z,f.radius+.04)&&!this.walls.some(w=>this.pointHitsWall(x,z,f.radius+.04,w));}
  public bugClipPreview(f:FighterState,dx:number,dz:number):{x:number;z:number} {
    const len=Math.hypot(dx,dz)||1;dx/=len;dz/=len;const max=(f.imaginationReleased?10:7)+(hasSoul(f,'bugclip')?2:0);let end={x:f.x,z:f.z};let entered=-1;let thick=0;let crossed=false;
    for(let d=.08;d<=max+.001;d+=.08){const x=f.x+dx*d,z=f.z+dz*d;if(this.clampArena(x)!==x||this.clampArena(z)!==z||this.walls.some(w=>this.pointHitsWall(x,z,f.radius+.04,w)))break;
      const block=this.pointHitsStaticObstacle(x,z,f.radius+.04);if(block){if(crossed)break;if(entered<0){entered=d;thick=0;}if(this.pointHitsStaticObstacle(x,z,0))thick+=.08;if(thick>2.5+.001||d-entered>2.5+2*(f.radius+.04)+.16)break;continue;}
      if(entered>=0){crossed=true;entered=-1;}end={x,z};}
    return end;
  }
  private bugClip(f:FighterState):void {if(f.renCrosstalkRootTimer>0)return;const sx=f.x,sz=f.z,end=this.bugClipPreview(f,f.facingX,f.facingZ);const dx=end.x-sx,dz=end.z-sz,d=Math.hypot(dx,dz);if(d<.12)return;if(f.patchNerf>0){const patch=this.fighters.find(t=>t.characterId==='patch'&&t.team!==f.team&&Math.hypot(t.x-f.x,t.z-f.z)<=12);if(patch){f.patchNerf=Math.max(0,f.patchNerf-1);this.triggerSoulResonance(f,patch,'counter',['パッチの制限、少しだけ抜けたぞ！','一時的な回避ね。次の修正点に記録した。']);}}f.bugGauge-=15;f.skill1Cooldown=7;const id='bugclip_'+this.nextAttackId++;for(const t of this.fighters){if(!t.alive||t.team===f.team)continue;const u=Math.max(0,Math.min(1,((t.x-sx)*dx+(t.z-sz)*dz)/(d*d)));if(Math.hypot(t.x-sx-u*dx,t.z-sz-u*dz)<=.8+t.radius)this.applyDamage(t,f,14,0,0,0xa855f7,false,{attackId:id,hitStopTier:'light'});}f.x=end.x;f.z=end.z;f.vx=0;f.vz=0;this.emit('dash',{fighterId:f.id,x:sx,z:sz,dirX:f.facingX,dirZ:f.facingZ,color:0xa855f7});if(f.isPlayer)this.emitBanter(f,'skill',false,0);}
  private bugShot(f:FighterState,charged:boolean,id:string,fatigue:number):void {const ratio=charged?Math.max(.2,Math.min(1,f.chargeTimer/1.4)):1;const radius=charged?.36*(1+ratio*(f.imaginationReleased?2:1.5)):.36*(f.bugGauge>=50?1.2:1);const dmg=Math.max(1,Math.round((charged?12+16*ratio:12)*fatigue));const count=Math.max(1,Math.min((f.imaginationReleased?7:5)+(hasSoul(f,'bugcopy')?1:0),f.bugDup));f.bugDup=0;const angle=Math.atan2(f.facingZ,f.facingX);for(let i=0;i<count;i++){const offset=i===0?0:Math.ceil(i/2)*(i%2?1:-1)*.13;const a=angle+offset;this.spawnProjectile(f,charged?'digital_burst':'digital',Math.cos(a),Math.sin(a),24,radius,i===0?dmg:Math.max(1,Math.round(dmg*.45)),4,(charged?16:14)/24,false,true,i===0?0xa855f7:0xa3e635,i===0?id:id+'_copy',false,0,{bugPrimary:i===0,bugCharged:charged,bugEcho:!charged&&(f.bugGauge>=(hasSoul(f,'bugerror')?15:25)||f.imaginationReleased),deflectable:true});}}
  private bugZone(f:FighterState,kind:'bug_warning'|'bug_echo'|'bug_anchor',x:number,z:number,radius:number,life:number,phase:number):void{this.zones.push({id:'bugz_'+this.nextEntityId++,ownerId:f.id,kind,x,z,radius,life,maxLife:life,dirX:1,dirZ:0,tickTimer:0,phase,color:kind==='bug_warning'?0xe879f9:kind==='bug_anchor'?0x67e8f9:0xa3e635});}
  private updateBug(f:FighterState,dt:number):void{f.bugGauge=Math.min(this.bugCap(f),f.bugGauge+(f.imaginationReleased?5*dt:0));f.passiveReady=f.bugGauge>=100;f.bugAnchorTimer=f.imaginationReleased?Math.max(0,f.bugAnchorTimer-dt):0;if(f.bugAnchorTimer<=0&&this.zones.some(z=>z.ownerId===f.id&&z.kind==='bug_anchor'))this.zones=this.zones.filter(z=>z.ownerId!==f.id||z.kind!=='bug_anchor');if(f.bugUltTimer<=0)return;f.bugUltTimer=Math.max(0,f.bugUltTimer-dt);f.bugUltTick-=dt;if(f.bugUltTick<=0&&f.bugUltTimer>.49){f.bugUltTick+=1;const wave=Math.floor(6-f.bugUltTimer);const n=Math.min(9,f.bugUltCount);for(let i=0;i<n;i++){const a=(i*2.399963+wave*1.37+f.bugUltSerial*.71),r=i===0?0:Math.sqrt(i/n)*10.4;const x=this.clampArena(f.bugUltX+Math.cos(a)*r),z=this.clampArena(f.bugUltZ+Math.sin(a)*r);if(Math.hypot(x-f.bugUltX,z-f.bugUltZ)<=10.4&&!this.pointHitsStaticObstacle(x,z,.3))this.bugZone(f,'bug_warning',x,z,1.6,.5,f.bugUltSerial);}}}
  private voltCap(f:FighterState):number {return f.imaginationReleased||f.voltOverdrive>0?200:100;}
  private voltVisible(f:FighterState,t:FighterState):boolean {const d=Math.hypot(t.x-f.x,t.z-f.z); return !this.clipLightbearerPathPreview(f.x,f.z,[{x:t.x,z:t.z}],d,f.id).hitWall;}
  private voltShock(f:FighterState,t:FighterState,damage:number,label:string):void {
    this.applyDamage(t,f,damage,0,0,0xfacc15,false,{attackId:`volt_${label}_${this.nextAttackId++}`,hitStopTier:'light',noRelay:true});
  }
  private voltConnect(f:FighterState):void {
    const targets=this.fighters.filter(t=>t.alive&&t.id!==f.id&&Math.hypot(t.x-f.x,t.z-f.z)<=12&&this.voltVisible(f,t)).map(t=>({t,score:((t.x-f.x)*f.facingX+(t.z-f.z)*f.facingZ)/Math.max(.1,Math.hypot(t.x-f.x,t.z-f.z))})).filter(v=>v.score>0.45 && (v.t.team===f.team || v.t.invulnTimer<=0)).sort((a,b)=>{
      const da=Math.hypot(a.t.x-f.x,a.t.z-f.z), db=Math.hypot(b.t.x-f.x,b.t.z-f.z);
      // Aim distance is only a preference; targets still require server-validated range and angle.
      const aimDist=f.autoAimTargetDist;
      const rank=(score:number,d:number)=>score-(aimDist!==null?Math.min(12,Math.abs(d-aimDist))*0.08:0);
      return rank(b.score,db)-rank(a.score,da)||da-db;
    });
    if(!targets.length)return;
    f.voltLinks=targets.slice(0,f.imaginationReleased?3:1).map(v=>v.t.id); f.voltLinkTime=4;f.voltLinkTick=0;f.skill2Cooldown=9;if(f.isPlayer){const t=targets[0].t;if(t.team===f.team&&t.characterId==='rei')this.emitCustomBanter(f,'「REI、バッテリーは俺に任せろ。好きなゲームを続けていいぞ！」','「ピコにも伝えとけ！ ただし充電しながら無茶なデバッグはするなよ！」','#facc15',false);else this.emitBanter(f,'skill',false,t.team===f.team?0:3);}
  }
  private updateVolt(f:FighterState,inp:FighterInput,dt:number):void {
    if(f.voltOverdrive>0){f.voltOverdrive=Math.max(0,f.voltOverdrive-dt);if(f.voltOverdrive===0){const dmg=Math.round(12+f.voltEnergy*.12);this.performMeleeArc(f,5,Math.PI*2,dmg,10,0xfacc15,true);f.voltEnergy=0;f.voltLock=hasSoul(f,'voltlock')?2:3;}}
    f.voltLock=Math.max(0,f.voltLock-dt); const cap=this.voltCap(f);f.voltEnergy=Math.min(cap,f.voltEnergy);
    const blocked=f.stunTimer>0||f.chronosTimeStopTimer>0||f.sealSkillTimer>0||f.universalParryTimer>0||f.universalParryRecoveryTimer>0;
    if(f.voltLock<=0){f.voltEnergy=Math.min(cap,f.voltEnergy+(Math.hypot(inp.moveX,inp.moveZ)>.1&&!blocked?2:0)*dt+(f.imaginationReleased?5*dt:0));}
    if(blocked&&f.voltHold>0){f.voltHold=0;f.skill1Cooldown=Math.max(f.skill1Cooldown,7);}
    if(!blocked&&f.voltHold===0&&(inp.skill1Pressed||inp.skill1Held)&&this.canUseSkill1(f)&&f.voltLock<=0){f.voltHold=.001;f.isCharging=false;f.chargeTimer=0;}
    if(f.voltHold>0&&!blocked){
      if(inp.skill1Held){f.voltHold+=dt;if(f.voltHold>=.28&&f.voltHold-dt<.28&&f.isPlayer)this.emitBanter(f,'skill',false,1);if(f.voltHold>=.28&&f.voltLock<=0)f.voltEnergy=Math.min(cap,f.voltEnergy+(hasSoul(f,'voltcharge')?32:25)*dt);if(f.voltHold>=3){f.voltHold=0;f.skill1Cooldown=7;}}
      else {if(f.voltHold<.28&&f.voltEnergy>=(hasSoul(f,'voltdash')?10:15)&&f.voltLock<=0){f.voltEnergy-=hasSoul(f,'voltdash')?10:15;const aim=Math.hypot(inp.aimX,inp.aimZ);if(aim>.1){f.facingX=inp.aimX/aim;f.facingZ=inp.aimZ/aim;}const sx=f.x,sz=f.z;const path=this.clipLightbearerPathPreview(sx,sz,[{x:sx+f.facingX*6,z:sz+f.facingZ*6}],6,f.id);const end=path.points[path.points.length-1];
          for(const t of this.fighters){if(!t.alive||t.team===f.team||!this.voltVisible(f,t))continue;const dx=end.x-sx,dz=end.z-sz;const u=Math.max(0,Math.min(1,((t.x-sx)*dx+(t.z-sz)*dz)/Math.max(.001,dx*dx+dz*dz)));if(Math.hypot(t.x-sx-u*dx,t.z-sz-u*dz)<1.4+t.radius)this.voltShock(f,t,f.voltOverdrive>0?23:20,'dash');}
          f.x=end.x;f.z=end.z;this.resolveFighterCollisions(f);if(f.isPlayer)this.emitBanter(f,'skill',false,2);this.emit('dash',{fighterId:f.id,x:sx,z:sz,dirX:f.facingX,dirZ:f.facingZ,color:0xfacc15});}
        f.voltHold=0;f.skill1Cooldown=7;}
    }
    if(blocked){f.voltLinks=[];f.voltLinkTime=0;}
    if(f.voltLinkTime>0){f.voltLinkTime=Math.max(0,f.voltLinkTime-dt);f.voltLinks=f.voltLinks.slice(0,f.imaginationReleased?3:1).filter(id=>{const t=this.fighters.find(v=>v.id===id);return !!t&&t.alive&&Math.hypot(t.x-f.x,t.z-f.z)<=12&&this.voltVisible(f,t);});f.voltLinkTick-=dt;
      if(f.voltLinkTick<=0){f.voltLinkTick+=1;for(const id of f.voltLinks.slice()){if(f.voltEnergy<(hasSoul(f,'voltlink')?6:8)){f.voltLinks=[];break;}const t=this.fighters.find(v=>v.id===id)!;f.voltEnergy-=hasSoul(f,'voltlink')?6:8;
        if(t.team!==f.team)this.voltShock(f,t,f.voltOverdrive>0?9:7,'link');
        else if(t.characterId==='rei')t.reiBattery=Math.min(100,t.reiBattery+12);
        else if(t.characterId==='lightbearer')t.lbLuminance=Math.min(100,t.lbLuminance+12);
        else if(t.characterId==='ren'){t.skill1Cooldown=Math.max(0,t.skill1Cooldown-1);t.skill2Cooldown=Math.max(0,t.skill2Cooldown-1);}
        else if(t.characterId==='construction'&&t.constTitanTimer>0)t.constTitanHp=Math.min(90,t.constTitanHp+8);
        else if(t.characterId==='switch'){for(const z of this.zones)if(z.ownerId===t.id&&z.kind==='switch_device'){z.life=Math.min(z.maxLife,z.life+1);z.switchRetriggerCd=Math.max(0,(z.switchRetriggerCd??0)-.5);}t.imagination=Math.min(t.maxImagination,t.imagination+6);}
        else t.imagination=Math.min(t.maxImagination,t.imagination+8);
      }}
    }
    if(f.voltLinkTime<=0||blocked){f.voltLinks=[];f.voltLinkTime=0;}
    f.passiveReady=f.voltEnergy>=100;
  }

  private emitLightbearerMetaLine(f: FighterState, line: string, force = false): void {
    if (!f.isPlayer) return;
    if (!force && f.lbMetaQuoteCd > 0) return;
    f.lbMetaQuoteCd = force ? 2.8 : 6.0;
    this.emit('quote', {
      fighterId: f.id,
      dreamerName: 'LIGHTBEARER',
      dreamerLine: line,
      soulName: 'ソル',
      soulLine: f.lbAstraGuidanceMsg || '「僕の声が聞こえる？ なら、きっと大丈夫。」',
      text: line,
      color: '#ffd84d',
    });
  }

  private updateLightbearer(f: FighterState, rawInp: FighterInput, dt: number): void {
    f.lbInLastSun = f.imaginationReleased;
    f.lbGuardCooldown = Math.max(0, f.lbGuardCooldown - dt);
    if (f.lbMetaQuoteCd > 0) f.lbMetaQuoteCd = Math.max(0, f.lbMetaQuoteCd - dt);
    if (f.lbAstraGuidanceTimer > 0) {
      f.lbAstraGuidanceTimer = Math.max(0, f.lbAstraGuidanceTimer - dt);
      if (f.lbAstraGuidanceTimer <= 0) f.lbAstraGuidanceMsg = '';
    }
    if (f.lbTrailBuffTimer > 0) f.lbTrailBuffTimer = Math.max(0, f.lbTrailBuffTimer - dt);
    if (f.lbUltReturnHomeDoorTimer > 0) f.lbUltReturnHomeDoorTimer = Math.max(0, f.lbUltReturnHomeDoorTimer - dt);

    // Decay trap reveal timers across zones
    for (const z of this.zones) {
      if (z.lbRevealedTimer && z.lbRevealedTimer > 0 && z.lbRevealedBy === f.id) {
        z.lbRevealedTimer = Math.max(0, z.lbRevealedTimer - dt);
      }
    }

    // 1. Passive Luminance regen: +3%/s normally, +6%/s during THE LAST SUN
    const lumRegen = f.lbInLastSun ? (hasSoul(f,'lblum')?8:6) : 3;
    if (!f.lbLanternBroken) {
      f.lbLuminance = Math.min(100, f.lbLuminance + lumRegen * dt);
    } else {
      f.lbLuminance = Math.min(100, f.lbLuminance + 1.5 * dt);
    }
    if (this.sandboxInfinite && f.isPlayer) {
      f.lbLuminance = 100;
    }

    // 2. Keep THE LAST SUN zone centered on LIGHTBEARER + periodic light shockwave every 2.5s
    if (f.lbInLastSun) {
      const sunZone = this.zones.find((z) => z.ownerId === f.id && z.kind === 'lb_last_sun');
      if (sunZone) {
        sunZone.x = f.x;
        sunZone.z = f.z;
      }
      f.lbReleasePulseTimer -= dt;
      if (f.lbReleasePulseTimer <= 0) {
        f.lbReleasePulseTimer = 2.5;
        const pulseX = f.lbLanternDeployed ? f.lbLanternX : f.x;
        const pulseZ = f.lbLanternDeployed ? f.lbLanternZ : f.z;
        const pulseR = 5.5;
        const atkId = `lb_sunpulse_${this.nextAttackId++}`;
        this.emit('slash', {
          x: pulseX,
          z: pulseZ,
          angle: 0,
          radius: pulseR,
          arc: Math.PI * 2,
          color: 0xffd84d,
          weaponId: 'stellarlantern',
          isHeavy: false,
        });
        for (const other of this.fighters) {
          if (!other.alive || other.id === f.id || other.team === f.team) continue;
          const dx = other.x - pulseX;
          const dz = other.z - pulseZ;
          const d = Math.hypot(dx, dz);
          if (d <= pulseR + other.radius) {
            const dl = d || 1;
            this.applyDamage(other, f, 14, (dx / dl) * 7.5, (dz / dl) * 7.5, 0xffd84d, false, {
              attackId: atkId,
              hitStopTier: 'light',
              noUltCharge: true,
            });
          }
        }
      }
    }

    // 3. Broken lantern restoration (10s natural timer + Astra spawns collectible Light Shards)
    if (f.lbLanternBroken) {
      f.lbLanternRestoreTimer = Math.max(0, f.lbLanternRestoreTimer - dt);
      const myShards = this.zones.filter((z) => z.ownerId === f.id && z.kind === 'lb_light_shard');
      if (myShards.length < 3 && f.lbLanternRestoreTimer > 1.2 && Math.random() < dt * 0.65) {
        const ang = Math.random() * Math.PI * 2;
        const dist = 3.2 + Math.random() * 4.5;
        const pt = this.resolveStaticObstacles(
          this.clampArena(f.x + Math.cos(ang) * dist),
          this.clampArena(f.z + Math.sin(ang) * dist),
          0.7
        );
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: 'lb_light_shard',
          x: this.clampArena(pt.x),
          z: this.clampArena(pt.z),
          dirX: 0,
          dirZ: 1,
          radius: 1.0,
          life: 10.0,
          maxLife: 10.0,
          tickTimer: 0,
          phase: Math.random() * Math.PI * 2,
          color: 0xffd84d,
        });
      }
      // Check shard collection
      for (let i = this.zones.length - 1; i >= 0; i--) {
        const z = this.zones[i];
        if (z.ownerId === f.id && z.kind === 'lb_light_shard') {
          if (Math.hypot(f.x - z.x, f.z - z.z) <= f.radius + z.radius + 0.45) {
            this.zones.splice(i, 1);
            f.lbShardsCollected++;
            f.lbLanternRestoreTimer = Math.max(0, f.lbLanternRestoreTimer - 2.2);
            f.lbLuminance = Math.min(100, f.lbLuminance + 8);
            this.emit('pickup', { x: z.x, z: z.z, effect: 'speed' });
            f.lbAstraGuidanceMsg = `光のかけら回収！復元まであと${f.lbLanternRestoreTimer.toFixed(1)}秒`;
            f.lbAstraGuidanceTimer = 2.0;
          }
        }
      }
      if (f.lbLanternRestoreTimer <= 0) {
        f.lbLanternBroken = false;
        f.lbLanternHp = f.lbLanternMaxHp;
        f.lbShardsCollected = 0;
        this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'lb_light_shard'));
        f.lbAstraGuidanceMsg = '大きな黄色い電球が復元されたよ！';
        f.lbAstraGuidanceTimer = 3.0;
        this.emit('lb_sfx', { fighterId: f.id, kind: 'chime', isPlayer: f.isPlayer });
        this.emitLightbearerMetaLine(f, LIGHTBEARER_META_LINES.lanternRestored, true);
        if (f.isPlayer) {
          this.emit('little_light_quest', { fighterId: f.id, quest: 'restoreLantern', amount: 1 });
        }
      }
    }

    // 4. Deployed Stellar Lantern smooth recall & Light Aura tick (heal allies 3/s up to 24, damage enemies 4/s, reveal traps)
    if (f.lbLanternRecalling) {
      f.lbLanternRecallProgress = Math.min(1, f.lbLanternRecallProgress + dt * 2.8);
      const t = 1 - Math.pow(1 - f.lbLanternRecallProgress, 2);
      f.lbLanternX = f.lbLanternRecallStartX + (f.x - f.lbLanternRecallStartX) * t;
      f.lbLanternZ = f.lbLanternRecallStartZ + (f.z - f.lbLanternRecallStartZ) * t;
      if (f.lbLanternRecallProgress >= 1) {
        f.lbLanternRecalling = false;
        f.lbLanternDeployed = false;
        f.lbLanternDeployTimer = 0;
      }
    } else if (f.lbLanternDeployed && !f.lbLanternBroken) {
      f.lbLanternDeployTimer -= dt;
      const auraRadius = f.lbInLastSun ? 7.5 : 5.0;
      const auraZone = this.zones.find((z) => z.ownerId === f.id && z.kind === 'lb_light_aura');
      if (auraZone) {
        auraZone.x = f.lbLanternX;
        auraZone.z = f.lbLanternZ;
        auraZone.radius = auraRadius;
        auraZone.life = Math.max(0.05, f.lbLanternDeployTimer);
      }

      f.lbLanternAuraTickTimer -= dt;
      if (f.lbLanternAuraTickTimer <= 0) {
        f.lbLanternAuraTickTimer = 1.0;
        const lumMult = 0.85 + 0.30 * (f.lbLuminance / 100);
        const relMult = f.lbInLastSun ? 1.2 : 1.0;
        const healAmt = Math.max(2, Math.round(3 * lumMult));
        const enemyDmg = Math.max(3, Math.round(4 * lumMult * relMult));

        for (const ft of this.fighters) {
          if (!ft.alive) continue;
          const d = Math.hypot(ft.x - f.lbLanternX, ft.z - f.lbLanternZ);
          if (d > auraRadius + ft.radius) continue;
          if (ft.id === f.id || ft.team === f.team) {
            // Heal self/ally up to 24 HP cap per deploy (no infinite healing!)
            const given = f.lbLanternAuraHealGiven[ft.id] ?? 0;
            if (given < 24 && ft.hp < ft.maxHp) {
              const allowed = Math.min(healAmt, 24 - given, ft.maxHp - ft.hp);
              if (allowed > 0) {
                ft.hp = Math.min(ft.maxHp, ft.hp + allowed);
                f.lbLanternAuraHealGiven[ft.id] = given + allowed;
                if (f.isPlayer) {
                  this.emit('little_light_quest', { fighterId: f.id, quest: 'auraHeal100', amount: Math.round(allowed) });
                }
              }
            }
            // Mitigate sight-impairing stealth/dust debuffs inside the warm light
            if (ft.chalkStealthTimer > 0) ft.chalkStealthTimer = Math.max(0, ft.chalkStealthTimer - 0.5);
          } else {
            // Damage enemy once per second (never every frame!)
            this.applyDamage(ft, f, enemyDmg, 0, 0, 0xffd84d, false, {
              attackId: `lb_aura_${Math.floor(this.elapsed * 2)}_${ft.id}`,
              hitStopTier: 'light',
              unparryable: true,
              noUltCharge: false,
            });
          }
        }
        // Reveal hidden enemy traps/deployables inside the Light Aura
        this.revealTrapsAlongPoints(f, [{ x: f.lbLanternX, z: f.lbLanternZ }], auraRadius, 2.5);
      }

      if (f.lbLanternDeployTimer <= 0) {
        // Auto smooth recall when 12s deploy expires
        f.lbLanternRecalling = true;
        f.lbLanternRecallStartX = f.lbLanternX;
        f.lbLanternRecallStartZ = f.lbLanternZ;
        f.lbLanternRecallProgress = 0;
        this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'lb_light_aura'));
      }
    } else {
      f.lbLanternX = f.x;
      f.lbLanternZ = f.z;
    }

    // 5. ONE CHOICE non-blocking choice window & SAVE THE WORLD 0.8s telegraph
    if (f.lbUltChoiceOpen) {
      f.lbUltChoiceTimer -= dt;
      if (rawInp.lightbearerUltChoice) {
        this.resolveLightbearerUltChoice(f, rawInp.lightbearerUltChoice);
      } else if (f.lbUltChoiceTimer <= 0) {
        // Expired without choice -> cancel & refund CD/ultGauge
        f.lbUltChoiceOpen = false;
        f.lbUltChoiceTimer = 0;
      }
    }

    if (f.lbUltSaveWorldTelegraph > 0) {
      f.lbUltSaveWorldTelegraph = Math.max(0, f.lbUltSaveWorldTelegraph - dt);
      const tZone = this.zones.find((z) => z.ownerId === f.id && z.kind === 'lb_save_world_telegraph');
      if (tZone) {
        tZone.x = f.x;
        tZone.z = f.z;
      }
      if (f.lbUltSaveWorldTelegraph <= 0) {
        this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'lb_save_world_telegraph'));
        this.triggerSaveWorldBurst(f);
      }
    }

    // 7. Meta-dialogue triggers (strictly in-game, throttled so never consecutive)
    const isMoving = Math.hypot(rawInp.moveX, rawInp.moveZ) > 0.12 || Math.hypot(f.vx, f.vz) > 0.4 || f.attackAnimTimer > 0;
    if (isMoving) {
      f.lbIdleTimer = 0;
    } else {
      f.lbIdleTimer += dt;
      if (f.isPlayer && f.lbIdleTimer >= 12.0 && f.lbMetaQuoteCd <= 0) {
        f.lbIdleTimer = 0;
        this.emitLightbearerMetaLine(f, LIGHTBEARER_META_LINES.idle, false);
      }
    }
    if (f.isPlayer && !f.lbLowHpQuoted && f.hp > 0 && f.hp <= f.maxHp * 0.35) {
      f.lbLowHpQuoted = true;
      this.emitLightbearerMetaLine(f, LIGHTBEARER_META_LINES.lowHp, false);
    }

    f.passiveReady = !f.lbLanternBroken && f.lbLuminance >= 20;
  }

  private triggerLightbearerGuard(f: FighterState): void {
    if (!f.alive || f.lbLanternBroken || f.lbLanternDeployed || f.lbLanternRecalling || f.lbGuardCooldown > 0 || f.lbLuminance < (hasSoul(f,'lbguard')?7:10)) return;
    // Commit cost and cooldown before counter damage, so simultaneous hits cannot duplicate the pulse.
    f.lbGuardCooldown = 5;
    f.lbLuminance = Math.max(0, f.lbLuminance - (hasSoul(f,'lbguard')?7:10));
    const attackId = `lb_guard_${this.nextAttackId++}`;
    this.emit('slash', { x: f.x, z: f.z, angle: 0, radius: 3.5, arc: Math.PI * 2, color: 0xffd84d, weaponId: f.weaponId, isHeavy: false });
    for (const t of this.fighters) {
      if (!t.alive || t.id === f.id || t.team === f.team) continue;
      const dx = t.x - f.x, dz = t.z - f.z, d = Math.hypot(dx, dz);
      if (d > 3.5 + t.radius || !this.voltVisible(f, t)) continue;
      const nx = d > 0.01 ? dx / d : f.facingX, nz = d > 0.01 ? dz / d : f.facingZ;
      // Velocity-based knockback; existing wall collision and resistance still apply.
      this.applyDamage(t, f, 10, nx * 26, nz * 26, 0xffd84d, false, { attackId, hitStopTier: 'light', noUltCharge: true });
    }
  }

  private damageLightbearerLantern(f: FighterState, dmg: number): void {
    if (f.lbLanternBroken || dmg <= 0) return;
    f.lbLanternHp = Math.max(0, f.lbLanternHp - dmg);
    this.emit('hit', {
      x: f.lbLanternDeployed ? f.lbLanternX : f.x,
      y: 0.9,
      z: f.lbLanternDeployed ? f.lbLanternZ : f.z,
      damage: dmg,
      color: 0xffd84d,
      isHeavy: false,
      targetId: f.id,
      attackerId: '',
    });
    if (f.lbLanternHp <= 0) {
      f.lbLanternBroken = true;
      f.lbLanternRestoreTimer = hasSoul(f,'lbrestore')?8:10;
      f.lbShardsCollected = 0;
      f.lbLanternDeployed = false;
      f.lbLanternRecalling = false;
      this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'lb_light_aura'));
      f.lbAstraGuidanceMsg = '電球が壊れた！光のかけらを集めて復元しよう！';
      f.lbAstraGuidanceTimer = 4.5;
      this.emit('lb_sfx', { fighterId: f.id, kind: 'break', isPlayer: f.isPlayer });
      this.emitLightbearerMetaLine(f, LIGHTBEARER_META_LINES.lanternBroken, true);
      // Spawn 2 initial light shards around LIGHTBEARER
      for (let i = 0; i < 2; i++) {
        const ang = i * Math.PI + Math.random() * 1.1;
        const pt = this.resolveStaticObstacles(
          this.clampArena(f.x + Math.cos(ang) * 4.0),
          this.clampArena(f.z + Math.sin(ang) * 4.0),
          0.7
        );
        this.zones.push({
          id: `zone_${this.nextEntityId++}`,
          ownerId: f.id,
          kind: 'lb_light_shard',
          x: this.clampArena(pt.x),
          z: this.clampArena(pt.z),
          dirX: 0,
          dirZ: 1,
          radius: 1.0,
          life: 10.0,
          maxLife: 10.0,
          tickTimer: 0,
          phase: i * 1.6,
          color: 0xffd84d,
        });
      }
    }
  }

  public clipLightbearerPathPreview(
    startX: number,
    startZ: number,
    rawPoints: Array<{ x: number; z: number }>,
    maxLength: number,
    ownerId: string
  ): { points: Array<{ x: number; z: number }>; totalLen: number; hitWall: boolean } {
    const limit = ARENA_HALF_SIZE - 0.85;
    const clampedStartX = Math.max(-limit, Math.min(limit, startX));
    const clampedStartZ = Math.max(-limit, Math.min(limit, startZ));
    const out: Array<{ x: number; z: number }> = [{ x: clampedStartX, z: clampedStartZ }];
    let totalLen = 0;
    let hitWall = false;
    let cx = clampedStartX;
    let cz = clampedStartZ;
    const marchStep = 0.25;

    for (let i = 0; i < Math.min(rawPoints.length, 64); i++) {
      const target = rawPoints[i];
      if (!target || !Number.isFinite(target.x) || !Number.isFinite(target.z)) continue;
      const segDx = target.x - cx;
      const segDz = target.z - cz;
      const segLen = Math.hypot(segDx, segDz);
      if (segLen < 0.08 || !Number.isFinite(segLen)) continue;

      const ux = segDx / segLen;
      const uz = segDz / segLen;
      let walked = 0;
      let lastAddedX = cx;
      let lastAddedZ = cz;

      while (walked < segLen && totalLen < maxLength) {
        const step = Math.min(marchStep, segLen - walked, maxLength - totalLen);
        if (step <= 0.001) break;
        const nx = cx + ux * step;
        const nz = cz + uz * step;
        if (
          Math.abs(nx) > limit ||
          Math.abs(nz) > limit ||
          (!this.isPointInEditorCut(nx, nz) &&
            (this.pointHitsStaticObstacle(nx, nz, 0.36) || this.pointHitsAnyEnemyWall(nx, nz, 0.36, ownerId)))
        ) {
          hitWall = true;
          break;
        }
        cx = nx;
        cz = nz;
        walked += step;
        totalLen += step;
      }

      if (Math.hypot(cx - lastAddedX, cz - lastAddedZ) > 0.0001) {
        out.push({ x: cx, z: cz });
      }
      if (hitWall || totalLen >= maxLength - 0.01) break;
    }

    return { points: out, totalLen, hitWall };
  }

  private buildValidatedGuidingLightPath(
    f: FighterState,
    rawPoints: Array<{ x: number; z: number }> | null | undefined,
    maxLen: number
  ): { points: Array<{ x: number; z: number }>; totalLen: number; hitWall: boolean } {
    if (Array.isArray(rawPoints) && rawPoints.length > 0) {
      // Never replace a blocked custom path with an unrelated straight shot.
      return this.clipLightbearerPathPreview(f.x, f.z, rawPoints, maxLen, f.id);
    }
    // Short press / fallback: straight line in facing direction clipped at walls up to maxLen
    const dirL = Math.hypot(f.facingX, f.facingZ) || 1;
    const dx = f.facingX / dirL;
    const dz = f.facingZ / dirL;
    const straightTarget = [{ x: f.x + dx * maxLen, z: f.z + dz * maxLen }];
    const straight = this.clipLightbearerPathPreview(f.x, f.z, straightTarget, maxLen, f.id);
    // A wall immediately in front of the caster produces a local impact, not a fabricated point beyond the wall.
    return straight;
  }

  private guidingLightHasClearRay(ax: number, az: number, bx: number, bz: number, ownerId: string): boolean {
    const length = Math.hypot(bx - ax, bz - az);
    if (!Number.isFinite(length)) return false;
    const count = Math.max(1, Math.ceil(length / 0.18));
    for (let i = 1; i <= count; i++) {
      const x = ax + (bx - ax) * i / count;
      const z = az + (bz - az) * i / count;
      if (!this.isPointInEditorCut(x, z) &&
          (this.pointHitsStaticObstacle(x, z, 0.02) || this.pointHitsAnyEnemyWall(x, z, 0.02, ownerId))) return false;
    }
    return true;
  }

  private samplePolylineAtDist(pts: Array<{ x: number; z: number }>, dist: number): { x: number; z: number } {
    if (pts.length === 0) return { x: 0, z: 0 };
    if (pts.length === 1 || dist <= 0) return { x: pts[0].x, z: pts[0].z };
    let acc = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1];
      const b = pts[i];
      const seg = Math.hypot(b.x - a.x, b.z - a.z);
      if (seg <= 0.0001) continue;
      if (acc + seg >= dist) {
        const t = (dist - acc) / seg;
        return { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t };
      }
      acc += seg;
    }
    const last = pts[pts.length - 1];
    return { x: last.x, z: last.z };
  }

  private pointToSegmentDist(
    px: number,
    pz: number,
    ax: number,
    az: number,
    bx: number,
    bz: number
  ): number {
    const abx = bx - ax;
    const abz = bz - az;
    const abLenSq = abx * abx + abz * abz;
    if (abLenSq <= 0.00001) return Math.hypot(px - ax, pz - az);
    const t = Math.max(0, Math.min(1, ((px - ax) * abx + (pz - az) * abz) / abLenSq));
    const cx = ax + abx * t;
    const cz = az + abz * t;
    return Math.hypot(px - cx, pz - cz);
  }

  private triggerLightbearerLanternComboShockwave(owner: FighterState, zoneId: string): void {
    const lx = owner.lbLanternX;
    const lz = owner.lbLanternZ;
    const waveRadius = owner.lbInLastSun ? 5.2 : 4.2;
    const atkId = `lb_lantern_combo_${zoneId}`;
    this.emit('slash', {
      x: lx,
      z: lz,
      angle: 0,
      radius: waveRadius,
      arc: Math.PI * 2,
      color: 0xfff3a1,
      weaponId: 'stellarlantern',
      isHeavy: true,
    });
    this.emit('lb_sfx', { fighterId: owner.id, kind: 'chime', isPlayer: owner.isPlayer });
    this.cameraShake = Math.max(this.cameraShake, 0.28);
    owner.lbAstraGuidanceMsg = '電球共鳴！追加の光の衝撃波が発生！';
    owner.lbAstraGuidanceTimer = 2.8;
    for (const other of this.fighters) {
      if (!other.alive || other.id === owner.id || other.team === owner.team) continue;
      const dx = other.x - lx;
      const dz = other.z - lz;
      const d = Math.hypot(dx, dz);
      if (d <= waveRadius + other.radius && this.guidingLightHasClearRay(lx, lz, other.x, other.z, owner.id)) {
        const len = d || 1;
        this.applyDamage(other, owner, 20, (dx / len) * 11.5, (dz / len) * 11.5, 0xfff3a1, true, {
          attackId: atkId,
          hitStopTier: 'heavy',
          isMelee: false,
        });
      }
    }
  }

  private revealTrapsAlongPoints(
    f: FighterState,
    points: Array<{ x: number; z: number }>,
    radius: number,
    duration: number
  ): number {
    const trapKinds = new Set<ZoneEntity['kind']>([
      'mousetrap_snare',
      'mousetrap_pitfall',
      'mousetrap_spring',
      'mousetrap_bomb_box',
      'mousetrap_fake_heal', 'mousetrap_suction','mousetrap_wire','mousetrap_dummy',
      'switch_device',
      'switch_big_button',
      'slime_trap',
      'chalk_line',
      'chalk_circle',
      'chalk_triangle',
      'chalk_arrow',
      'chalk_star',
      'chalk_cross',
      'chalk_spike_prison',
      'chalk_blast_guide',
      'chalk_siege_blast',
      'chem_trace',
      'card_trap',
    ]);
    let newlyRevealed = 0;
    for (const z of this.zones) {
      if (!trapKinds.has(z.kind)) continue;
      if (z.ownerId === f.id) continue;
      const zOwner = this.fighters.find((ft) => ft.id === z.ownerId);
      if (zOwner && zOwner.team === f.team) continue;
      let near = false;
      for (const pt of points) {
        if (Math.hypot(z.x - pt.x, z.z - pt.z) <= radius + z.radius) {
          near = true;
          break;
        }
      }
      if (near) {
        const wasRevealed = (z.lbRevealedTimer ?? 0) > 0;
        z.lbRevealedTimer = Math.max(z.lbRevealedTimer ?? 0, duration);
        z.lbRevealedBy = f.id;
        if (!wasRevealed) newlyRevealed++;
      }
    }
    if (newlyRevealed > 0 && f.isPlayer) {
      this.emit('little_light_quest', { fighterId: f.id, quest: 'revealTraps10', amount: newlyRevealed });
    }
    return newlyRevealed;
  }

  private resolveLightbearerUltChoice(f: FighterState, choice: LightbearerUltChoice): void {
    f.lbUltChoiceOpen = false;
    f.lbUltChoiceTimer = 0;
    if (choice === 'cancel') {
      // Cancel refunds CD & ultGauge completely!
      f.lbAstraGuidanceMsg = '選択をキャンセルしたよ（クールダウン未消費）';
      f.lbAstraGuidanceTimer = 2.0;
      return;
    }
    if (f.stunTimer > 0 || f.chronosTimeStopTimer > 0) return;

    const w = WEAPONS[f.weaponId];
    f.ultGauge = 0;
    f.ultPendingCd = false;
    f.ultCooldown = 45.0; // Shared 45s cooldown for both choices!
    f.skillGlowTimer = 2.0;
    f.combatLockTimer = Math.max(f.combatLockTimer, 2.5);
    this.cameraShake = Math.max(this.cameraShake, 0.75);

    if (choice === 'save_world') {
      // Choice 1: 「世界を照らす — SAVE THE WORLD」 (0.8s telegraph, 8m radius, 45 base dmg, ally 30 / self 15 heal scaled by luminance, consumes luminance -> 0%)
      f.lbUltSaveWorldTelegraph = 0.8;
      f.lbUltSaveWorldLuminance = Math.max(15, f.lbLuminance);
      this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'lb_save_world_telegraph'));
      this.zones.push({
        id: `zone_${this.nextEntityId++}`,
        ownerId: f.id,
        kind: 'lb_save_world_telegraph',
        x: f.x,
        z: f.z,
        dirX: 0,
        dirZ: 1,
        radius: 8.0,
        life: 0.85,
        maxLife: 0.85,
        tickTimer: 0,
        phase: 0,
        color: 0xffd84d,
      });
      this.emit('ult', {
        fighterName: f.name,
        soulName: w.soul.name,
        ultName: '世界を照らす — SAVE THE WORLD',
        weaponName: w.name,
        color: w.color,
        isPlayer: f.isPlayer,
        x: f.x,
        z: f.z,
      });
      this.emitLightbearerMetaLine(f, LIGHTBEARER_META_LINES.saveWorld, true);
      this.emit('lb_sfx', { fighterId: f.id, kind: 'chime', isPlayer: f.isPlayer });
    } else if (choice === 'return_home') {
      // Choice 2: 「家に帰る — RETURN HOME」 (glowing door -> safe valid map spot, heal 45 HP, restore lantern HP 60 & luminance 100%, +2s speed boost, no enemy dmg!)
      const originX = f.x;
      const originZ = f.z;
      const spawns = this.getSpawnPoints();
      let bestPt = spawns[0];
      let bestMinEnemyDist = -1;
      for (const sp of spawns) {
        if (this.pointHitsStaticObstacle(sp.x, sp.z, f.radius + 0.4)) continue;
        let minEnemyDist = 999;
        for (const other of this.fighters) {
          if (!other.alive || other.id === f.id || other.team === f.team) continue;
          const d = Math.hypot(other.x - sp.x, other.z - sp.z);
          if (d < minEnemyDist) minEnemyDist = d;
        }
        if (minEnemyDist > bestMinEnemyDist) {
          bestMinEnemyDist = minEnemyDist;
          bestPt = sp;
        }
      }
      const safeDst = this.resolveStaticObstacles(this.clampArena(bestPt.x), this.clampArena(bestPt.z), f.radius + 0.2);

      // Spawn glowing door VFX at origin & destination
      this.zones.push({
        id: `zone_${this.nextEntityId++}`,
        ownerId: f.id,
        kind: 'lb_home_door',
        x: originX,
        z: originZ,
        dirX: f.facingX,
        dirZ: f.facingZ,
        radius: 1.8,
        life: 1.5,
        maxLife: 1.5,
        tickTimer: 0,
        phase: 0,
        color: 0xffd84d,
      });

      f.x = this.clampArena(safeDst.x);
      f.z = this.clampArena(safeDst.z);
      f.vx = 0;
      f.vz = 0;
      f.hp = Math.min(f.maxHp, f.hp + 45);
      f.lbLanternHp = f.lbLanternMaxHp;
      f.lbLanternBroken = false;
      f.lbLanternRestoreTimer = 0;
      f.lbLanternDeployed = false;
      f.lbLanternRecalling = false;
      f.lbLanternX = f.x;
      f.lbLanternZ = f.z;
      f.lbLuminance = 100;
      f.lbShardsCollected = 0;
      f.speedBuffTimer = Math.max(f.speedBuffTimer, 2.0);
      f.invulnTimer = Math.max(f.invulnTimer, 0.8);
      f.lbUltReturnHomeDoorTimer = 1.2;
      f.lbUltReturnHomeDoorX = f.x;
      f.lbUltReturnHomeDoorZ = f.z;
      this.zones = this.zones.filter((z) => !(z.ownerId === f.id && (z.kind === 'lb_light_aura' || z.kind === 'lb_light_shard')));
      this.zones.push({
        id: `zone_${this.nextEntityId++}`,
        ownerId: f.id,
        kind: 'lb_home_door',
        x: f.x,
        z: f.z,
        dirX: f.facingX,
        dirZ: f.facingZ,
        radius: 1.8,
        life: 1.5,
        maxLife: 1.5,
        tickTimer: 0,
        phase: 0,
        color: 0xffd84d,
      });

      this.emit('ult', {
        fighterName: f.name,
        soulName: w.soul.name,
        ultName: '家に帰る — RETURN HOME',
        weaponName: w.name,
        color: w.color,
        isPlayer: f.isPlayer,
        x: f.x,
        z: f.z,
      });
      this.emitLightbearerMetaLine(f, LIGHTBEARER_META_LINES.returnHome, true);
      this.emit('lb_sfx', { fighterId: f.id, kind: 'door', isPlayer: f.isPlayer });
      if (f.isPlayer) {
        this.emit('little_light_quest', { fighterId: f.id, quest: 'useReturnHome', amount: 1 });
      }
    }
  }

  private triggerSaveWorldBurst(f: FighterState): void {
    const lumRatio = Math.max(0.2, Math.min(1.0, f.lbUltSaveWorldLuminance / 100));
    const scale = 0.45 + 0.55 * lumRatio; // 100% luminance = full 1.0x power
    const dmg = Math.max(18, Math.round(45 * scale * (f.lbInLastSun ? 1.2 : 1.0)));
    const allyHeal = Math.max(12, Math.round(30 * scale));
    const selfHeal = Math.max(6, Math.round(15 * scale));
    const waveRadius = 8.0;

    // Consumes all luminance (0%), lantern itself is NOT broken!
    if (!(this.sandboxInfinite && f.isPlayer)) {
      f.lbLuminance = 0;
    }

    const ultAtkId = `lb_saveworld_${this.nextAttackId++}`;
    this.cameraShake = Math.max(this.cameraShake, 0.9);
    this.emit('slash', {
      x: f.x,
      z: f.z,
      angle: 0,
      radius: waveRadius,
      arc: Math.PI * 2,
      color: 0xffd84d,
      weaponId: 'stellarlantern',
      isHeavy: true,
    });
    this.emit('lb_sfx', { fighterId: f.id, kind: 'chime', isPlayer: f.isPlayer });

    // Self heal (capped at maxHp)
    f.hp = Math.min(f.maxHp, f.hp + selfHeal);

    for (const other of this.fighters) {
      if (!other.alive || other.id === f.id) continue;
      const dx = other.x - f.x;
      const dz = other.z - f.z;
      const d = Math.hypot(dx, dz);
      if (d > waveRadius + other.radius) continue;
      if (other.team === f.team) {
        other.hp = Math.min(other.maxHp, other.hp + allyHeal);
      } else {
        const dl = d || 1;
        this.applyDamage(other, f, dmg, (dx / dl) * 14.0, (dz / dl) * 14.0, 0xffd84d, true, {
          attackId: ultAtkId,
          hitStopTier: 'ult',
          unparryable: true,
          noUltCharge: true,
        });
      }
    }
    if (f.isPlayer) {
      this.emit('little_light_quest', { fighterId: f.id, quest: 'useSaveWorld', amount: 1 });
    }
  }

  private clampArena(v: number): number {
    return Math.max(-ARENA_HALF_SIZE + 1.5, Math.min(ARENA_HALF_SIZE - 1.5, v));
  }
}
