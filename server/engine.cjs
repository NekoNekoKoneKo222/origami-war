
const externals={};
const modules={
"server/engine-entry.ts":function(module,exports,require){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createDefaultDuelistDeck = exports.sanitizeDuelistDeck = exports.validateAndNormalizeCard = exports.CITY_CROSSING_SPAWNS = exports.CHARACTERS = exports.CpuController = exports.FIXED_DT = exports.BattleSimulation = void 0;
var simulation_1 = require("src/sim/simulation.ts");
Object.defineProperty(exports, "BattleSimulation", { enumerable: true, get: function () { return simulation_1.BattleSimulation; } });
Object.defineProperty(exports, "FIXED_DT", { enumerable: true, get: function () { return simulation_1.FIXED_DT; } });
var cpuController_1 = require("src/ai/cpuController.ts");
Object.defineProperty(exports, "CpuController", { enumerable: true, get: function () { return cpuController_1.CpuController; } });
var characters_1 = require("src/data/characters.ts");
Object.defineProperty(exports, "CHARACTERS", { enumerable: true, get: function () { return characters_1.CHARACTERS; } });
var mapCityCrossing_1 = require("src/data/mapCityCrossing.ts");
Object.defineProperty(exports, "CITY_CROSSING_SPAWNS", { enumerable: true, get: function () { return mapCityCrossing_1.CITY_CROSSING_SPAWNS; } });
var cardAndDeckSystem_1 = require("src/data/cardAndDeckSystem.ts");
Object.defineProperty(exports, "validateAndNormalizeCard", { enumerable: true, get: function () { return cardAndDeckSystem_1.validateAndNormalizeCard; } });
Object.defineProperty(exports, "sanitizeDuelistDeck", { enumerable: true, get: function () { return cardAndDeckSystem_1.sanitizeDuelistDeck; } });
Object.defineProperty(exports, "createDefaultDuelistDeck", { enumerable: true, get: function () { return cardAndDeckSystem_1.createDefaultDuelistDeck; } });

},
"src/sim/simulation.ts":function(module,exports,require){
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BattleSimulation = exports.MAX_SANDBOX_CPUS = exports.UNIVERSAL_PARRY_STAGGER = exports.UNIVERSAL_PARRY_REWARD = exports.UNIVERSAL_PARRY_FAIL_COST = exports.UNIVERSAL_PARRY_RECOVERY = exports.UNIVERSAL_PARRY_COOLDOWN = exports.UNIVERSAL_PARRY_WINDOW = exports.DEFLECT_INTERNAL_COOLDOWN = exports.MELEE_KB_RESIST_MULT = exports.MELEE_DASH_MULT = exports.MELEE_SPEED_MULT = exports.MELEE_HP_MULT = exports.RANGED_POST_ATTACK_SLOW_SEC = exports.RANGED_ATTACK_SLOW_MULT = exports.RANGED_NORMAL_RANGE_MULT = exports.RANGED_NORMAL_SPEED_MULT = exports.RANGED_NORMAL_DMG_MULT = exports.COMMON_FATIGUE_RECOVERY_RATE = exports.COMMON_FATIGUE_RECOVERY_DELAY = exports.COMMON_FATIGUE_MULT = exports.MIN_SLOW_SPEED_MULT = exports.MAX_MOVE_SPEED_BUFF_MULT = exports.MAX_EDITOR_ATTACK_SPEED_MULT = exports.MAX_STANDARD_ATTACK_SPEED_MULT = exports.EDITOR_MIN_ATTACK_INTERVAL = exports.MIN_ATTACK_INTERVAL_FLOOR = exports.BASE_ATTACK_INTERVAL = exports.EDITOR_PITCH_SPEEDS = exports.NULL_FATIGUE_MULT = exports.MIN_ULT_COOLDOWN = exports.MIN_SKILL_COOLDOWN = exports.RELEASE_COOLDOWN = exports.RELEASE_MAX_DURATION = exports.RELEASE_DRAIN_PER_SEC = exports.RELEASE_ACTIVATION_COST = exports.RELEASE_MIN_IMAG = exports.RESPAWN_TIME = exports.MATCH_DURATION = exports.FIXED_DT = void 0;
exports.getWeaponUltCooldown = getWeaponUltCooldown;
exports.getNullFatigueMultiplier = getNullFatigueMultiplier;
exports.getProgBalanceMode = getProgBalanceMode;
exports.getProgImagCost = getProgImagCost;
exports.getEditorPitchMultiplier = getEditorPitchMultiplier;
exports.getAnimFrameTier = getAnimFrameTier;
exports.getAnimImagCost = getAnimImagCost;
exports.getConstImagCost = getConstImagCost;
exports.getEffectiveImagCost = getEffectiveImagCost;
exports.getMusicBeatPhase = getMusicBeatPhase;
exports.evaluateMusicBeat = evaluateMusicBeat;
exports.createFreshTitanParts = createFreshTitanParts;
exports.isMeleeArchetype = isMeleeArchetype;
exports.isRangedNormalAttack = isRangedNormalAttack;
exports.getFighterCombatArchetype = getFighterCombatArchetype;
exports.getCommonFatigueMultiplier = getCommonFatigueMultiplier;
exports.getOptimalRangeMultiplier = getOptimalRangeMultiplier;
exports.computeNormalAttackInterval = computeNormalAttackInterval;
const eventemitter3_1 = __importDefault(require("eventemitter3"));
const weapons_1 = require("src/data/weapons.ts");
const characters_1 = require("src/data/characters.ts");
const mapCityCrossing_1 = require("src/data/mapCityCrossing.ts");
const cardAndDeckSystem_1 = require("src/data/cardAndDeckSystem.ts");
exports.FIXED_DT = 1 / 60;
exports.MATCH_DURATION = 300; // 5 minutes
exports.RESPAWN_TIME = 5.0; // 5-second lightweight respawn
const BASE_MOVE_SPEED = 9.2;
const DASH_SPEED = 24.5;
const DASH_DURATION = 0.19;
const DASH_COOLDOWN = 1.6;
const GRAVITY = 28.0;
// Imagination Release (空想解放) constants
exports.RELEASE_MIN_IMAG = 30;
exports.RELEASE_ACTIVATION_COST = 15;
exports.RELEASE_DRAIN_PER_SEC = 5;
exports.RELEASE_MAX_DURATION = 12.0;
exports.RELEASE_COOLDOWN = 20.0;
exports.MIN_SKILL_COOLDOWN = 10.0;
exports.MIN_ULT_COOLDOWN = 30.0;
function getWeaponUltCooldown(wid) {
    const custom = weapons_1.WEAPONS[wid].combat.ultCooldown;
    if (custom !== undefined)
        return Math.max(exports.MIN_ULT_COOLDOWN, custom);
    // Stronger domain/summon/possession ults = 35s, high-impact line/storm ults = 32s, combo ult = 30s
    if (wid === 'eraser')
        return 30.0;
    if (wid === 'umbrella' || wid === 'railway')
        return 32.0;
    return 35.0;
}
// NULL Imagination Fatigue multipliers (1st: 100%, 2nd: 85%, 3rd: 65%, 4th: 40%, 5th+: 20%)
exports.NULL_FATIGUE_MULT = [1.0, 0.85, 0.65, 0.4, 0.2];
function getNullFatigueMultiplier(uses) {
    const idx = Math.min(4, Math.max(0, Math.floor(uses)));
    return exports.NULL_FATIGUE_MULT[idx];
}
// NORMAL PROGRAMMER CHAOS & QUALITY balance helpers
function getProgBalanceMode(chaos) {
    if (chaos >= 80)
        return 'CHAOS';
    if (chaos <= 20)
        return 'QUALITY';
    return 'BALANCED';
}
function getProgImagCost(f, baseCost) {
    if (f.characterId !== 'programmer')
        return baseCost;
    const mode = getProgBalanceMode(f.progChaos);
    if (mode === 'CHAOS')
        return Math.round(baseCost * 1.2);
    if (mode === 'QUALITY')
        return Math.max(1, Math.round(baseCost * 0.8));
    return baseCost;
}
// EDITOR PITCH UP playback speed tiers (1.0 -> 1.15 -> 1.3 -> 1.5 -> max 2.0x)
exports.EDITOR_PITCH_SPEEDS = [1.0, 1.15, 1.3, 1.5, 2.0];
function getEditorPitchMultiplier(step) {
    return exports.EDITOR_PITCH_SPEEDS[Math.min(4, Math.max(0, Math.floor(step)))];
}
exports.BASE_ATTACK_INTERVAL = {
    fast_melee: 0.45,
    normal_melee: 0.65,
    heavy_melee: 0.95,
    mid_range: 0.85,
    ranged: 1.10,
    sniper: 1.50,
    aoe: 1.25,
};
exports.MIN_ATTACK_INTERVAL_FLOOR = {
    fast_melee: 0.26,
    normal_melee: 0.42,
    heavy_melee: 0.65,
    mid_range: 0.58,
    ranged: 0.75,
    sniper: 1.05,
    aoe: 0.85,
};
exports.EDITOR_MIN_ATTACK_INTERVAL = 0.22;
exports.MAX_STANDARD_ATTACK_SPEED_MULT = 1.5;
exports.MAX_EDITOR_ATTACK_SPEED_MULT = 2.0;
exports.MAX_MOVE_SPEED_BUFF_MULT = 1.45;
exports.MIN_SLOW_SPEED_MULT = 0.5;
// Common Normal-Attack Imagination Fatigue (1st:100%, 2nd:100%, 3rd:90%, 4th:80%, 5th+:70%)
exports.COMMON_FATIGUE_MULT = [1.0, 1.0, 0.9, 0.8, 0.7];
exports.COMMON_FATIGUE_RECOVERY_DELAY = 2.0;
exports.COMMON_FATIGUE_RECOVERY_RATE = 1.25;
// Ranged normal attack adjustments (rebalanced so ranged and melee are both strong)
exports.RANGED_NORMAL_DMG_MULT = 1.0;
exports.RANGED_NORMAL_SPEED_MULT = 1.0;
exports.RANGED_NORMAL_RANGE_MULT = 1.0;
exports.RANGED_ATTACK_SLOW_MULT = 0.85;
exports.RANGED_POST_ATTACK_SLOW_SEC = 0.15;
// Melee archetype buffs & Imagination Deflect (空想弾き)
exports.MELEE_HP_MULT = 1.15;
exports.MELEE_SPEED_MULT = 1.1;
exports.MELEE_DASH_MULT = 1.2;
exports.MELEE_KB_RESIST_MULT = 0.8;
exports.DEFLECT_INTERNAL_COOLDOWN = 1.5;
function getAnimFrameTier(gauge) {
    if (gauge >= 75)
        return 60;
    if (gauge >= 35)
        return 24;
    return 12;
}
function getAnimImagCost(f, baseCost) {
    if (f.characterId !== 'animation')
        return baseCost;
    const tier = getAnimFrameTier(f.animFrameGauge);
    if (tier === 12)
        return Math.max(1, Math.round(baseCost * 0.8));
    if (tier === 60)
        return Math.round(baseCost * 1.25);
    return baseCost;
}
function getConstImagCost(f, baseCost) {
    if (f.characterId !== 'construction')
        return baseCost;
    return f.imaginationReleased ? Math.max(1, Math.round(baseCost * 0.7)) : baseCost;
}
function getEffectiveImagCost(f, baseCost) {
    if (f.characterId === 'programmer')
        return getProgImagCost(f, baseCost);
    if (f.characterId === 'animation')
        return getAnimImagCost(f, baseCost);
    if (f.characterId === 'construction')
        return getConstImagCost(f, baseCost);
    return baseCost;
}
function getMusicBeatPhase(elapsed, bpm) {
    return (elapsed * (bpm / 60)) % 1.0;
}
function evaluateMusicBeat(elapsed, bpm, widened) {
    const phase = getMusicBeatPhase(elapsed, bpm);
    const dist = Math.min(phase, 1.0 - phase);
    const perfectWin = widened ? 0.2 : 0.12;
    const goodWin = widened ? 0.34 : 0.24;
    if (dist <= perfectWin)
        return { rating: 'PERFECT', mult: 1.2 };
    if (dist <= goodWin)
        return { rating: 'GOOD', mult: 1.1 };
    return { rating: 'NORMAL', mult: 1.0 };
}
function createFreshTitanParts() {
    return {
        rightArm: { hp: 50, maxHp: 50, broken: false, repairTimer: 0 },
        leftArm: { hp: 50, maxHp: 50, broken: false, repairTimer: 0 },
        legs: { hp: 50, maxHp: 50, broken: false, repairTimer: 0 },
        armor: { hp: 55, maxHp: 55, broken: false, repairTimer: 0 },
        core: { hp: 65, maxHp: 65, broken: false, repairTimer: 0 },
    };
}
function isMeleeArchetype(charId) {
    return (charId === 'shigure' ||
        charId === 'signal' ||
        charId === 'unknown' ||
        charId === 'editor' ||
        charId === 'cattia' ||
        charId === 'animation' ||
        charId === 'construction' ||
        charId === 'chronos' ||
        charId === 'crusher' ||
        charId === 'slime');
}
function isRangedNormalAttack(f) {
    if (f.characterId === 'null')
        return f.nullForm === 'shot';
    return (f.characterId === 'rei' ||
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
        f.characterId === 'duelist');
}
function getFighterCombatArchetype(f) {
    switch (f.characterId) {
        case 'cattia':
        case 'editor':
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
            return 'mid_range';
        case 'rail':
        case 'mirror':
        case 'programmer':
            return 'ranged';
    }
}
function getCommonFatigueMultiplier(stacks) {
    const idx = Math.min(4, Math.max(0, Math.floor(stacks)));
    return exports.COMMON_FATIGUE_MULT[idx];
}
function getOptimalRangeMultiplier(travelDist) {
    if (travelDist <= 2.0)
        return 0.88;
    if (travelDist >= 4.0)
        return 1.0;
    return 0.88 + ((travelDist - 2.0) / 2.0) * 0.12;
}
function computeNormalAttackInterval(f, postComboBonus = 0) {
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
    if (f.characterId === 'mousetrap' ||
        f.characterId === 'switch' ||
        f.characterId === 'slime' ||
        f.characterId === 'card_maker' ||
        f.characterId === 'duelist') {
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
        const domBoost = f.chronosInTimeDominion ? 1.25 : 1.0;
        const optMult = f.progOptimizeTimer > 0 ? 1.25 : f.progAllyOptimizeTimer > 0 ? 1.125 : 1.0;
        const domSlow = f.chronosSlowedByDominion ? 0.85 : 1.0;
        const spdMult = Math.min(exports.MAX_STANDARD_ATTACK_SPEED_MULT, domBoost * optMult) * domSlow;
        const floor = f.chronosHandStep === 0 ? 0.68 : f.chronosHandStep === 1 ? 0.48 : 0.34;
        return Math.max(floor, (handBase + postComboBonus) / spdMult);
    }
    const arch = getFighterCombatArchetype(f);
    const base = exports.BASE_ATTACK_INTERVAL[arch] + postComboBonus;
    const optMult = f.progOptimizeTimer > 0 ? 1.25 : f.progAllyOptimizeTimer > 0 ? 1.125 : 1.0;
    const domSlow = (f.chronosSlowedByDominion ? 0.85 : 1.0) * (f.slimeAtkSlowTimer > 0 ? 0.72 : 1.0);
    let totalSpdMult = optMult;
    let floor = exports.MIN_ATTACK_INTERVAL_FLOOR[arch];
    if (f.characterId === 'editor') {
        const pitchMult = getEditorPitchMultiplier(f.editorPitchStep);
        const studioMult = f.editorInStudio ? 1.15 : 1.0;
        totalSpdMult = Math.min(exports.MAX_EDITOR_ATTACK_SPEED_MULT, pitchMult * studioMult * optMult);
        floor = exports.EDITOR_MIN_ATTACK_INTERVAL;
    }
    else if (f.characterId === 'animation') {
        const tier = getAnimFrameTier(f.animFrameGauge);
        const tierSpd = tier === 12 ? 0.85 : tier === 60 ? 1.22 : 1.0;
        totalSpdMult = Math.min(exports.MAX_STANDARD_ATTACK_SPEED_MULT, totalSpdMult * tierSpd);
    }
    else if (f.characterId === 'musician') {
        const bpmSpd = f.musicBpm === 180 ? 1.2 : 1.0;
        totalSpdMult = Math.min(exports.MAX_STANDARD_ATTACK_SPEED_MULT, totalSpdMult * bpmSpd);
    }
    else {
        totalSpdMult = Math.min(exports.MAX_STANDARD_ATTACK_SPEED_MULT, totalSpdMult);
    }
    return Math.max(floor, base / (totalSpdMult * domSlow));
}
// Universal Parry Shield constants
exports.UNIVERSAL_PARRY_WINDOW = 0.2;
exports.UNIVERSAL_PARRY_COOLDOWN = 4.0;
exports.UNIVERSAL_PARRY_RECOVERY = 0.5;
exports.UNIVERSAL_PARRY_FAIL_COST = 15;
exports.UNIVERSAL_PARRY_REWARD = 10;
exports.UNIVERSAL_PARRY_STAGGER = 0.6;
// Per-character Hit-Stop durations
const HIT_STOP_DURATIONS = {
    light: 0.025,
    normal: 0.045,
    heavy: 0.08,
    parry: 0.1,
    ult: 0.12,
};
exports.MAX_SANDBOX_CPUS = 10;
const CPU_BEHAVIOR_BADGE = {
    passive: '攻撃なし',
    stationary_attack: '移動なし',
    mobile_attack: '移動攻撃',
};
class BattleSimulation extends eventemitter3_1.default {
    mode = 'soul_battle';
    timeRemaining = exports.MATCH_DURATION;
    elapsed = 0;
    finished = false;
    cameraShake = 0;
    sandboxInfinite = false;
    sandboxSettings = {
        infiniteImagination: true,
        noCooldowns: false,
        playerInvincible: false,
        autoRespawnCpu: true,
    };
    playerDuelistDeck = (0, cardAndDeckSystem_1.createDefaultDuelistDeck)();
    playerSavedCards = [];
    setPlayerLoadoutConfig(deck, savedCards) {
        this.playerDuelistDeck = (0, cardAndDeckSystem_1.sanitizeDuelistDeck)(deck);
        this.playerSavedCards = savedCards.slice(0, 20).map((c) => (0, cardAndDeckSystem_1.validateAndNormalizeCard)(c));
    }
    fighters = [];
    projectiles = [];
    walls = [];
    summons = [];
    itemBoxes = [];
    jumpPads = [];
    tracks = [];
    zones = [];
    killFeed = [];
    nextEntityId = 1;
    nextAttackId = 1;
    nextFeedId = 1;
    quoteCooldown = 0;
    reset(mode, playerCharId = 'rei') {
        this.mode = mode;
        this.sandboxSettings = {
            infiniteImagination: true,
            noCooldowns: false,
            playerInvincible: false,
            autoRespawnCpu: true,
        };
        this.sandboxInfinite = mode === 'sandbox' && this.sandboxSettings.infiniteImagination;
        this.timeRemaining = mode === 'sandbox' ? 999 : exports.MATCH_DURATION;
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
        const totalFighters = mode === 'duel' ? 2 : mode === 'sandbox' ? 4 : 8;
        const isTeamMode = mode === 'team_battle';
        // Player fighter (index 0, team 0)
        const pSpawn = mapCityCrossing_1.CITY_CROSSING_SPAWNS[0];
        const pDef = characters_1.CHARACTERS[playerCharId];
        this.fighters.push(this.createFighter('player', pDef.name, playerCharId, true, pSpawn.x, pSpawn.z, 0, 'mobile_attack'));
        // Pair resonance-compatible allies on Team 0 in TEAM BATTLE & SANDBOX
        const resonanceDefaultPartner = {
            programmer: 'editor',
            editor: 'programmer',
            animation: 'musician',
            musician: 'animation',
            construction: 'cattia',
            cattia: 'construction',
        };
        const partnerChar = isTeamMode || mode === 'sandbox' ? (resonanceDefaultPartner[playerCharId] ?? null) : null;
        const otherChars = characters_1.CHARACTER_LIST.filter((id) => id !== playerCharId && id !== partnerChar);
        if (mode === 'sandbox') {
            // Spawn 1 of each sandbox CPU role by default (Passive Dummy, Stationary Attacker, Mobile Attacker)
            const defaultRoles = [
                { behavior: 'passive', ox: 0, oz: -6.0, cid: otherChars[0] ?? 'shigure' },
                { behavior: 'stationary_attack', ox: 6.5, oz: -7.5, cid: otherChars[1] ?? 'signal' },
                { behavior: 'mobile_attack', ox: -7.5, oz: -10.0, cid: otherChars[2] ?? 'iroha' },
            ];
            for (const spec of defaultRoles) {
                const sx = this.clampArena(pSpawn.x + spec.ox);
                const sz = this.clampArena(pSpawn.z + spec.oz);
                const cDef = characters_1.CHARACTERS[spec.cid];
                const cpuFighter = this.createFighter(`cpu_${this.nextEntityId++}`, `${cDef.name} [${CPU_BEHAVIOR_BADGE[spec.behavior]}]`, spec.cid, false, sx, sz, 1, spec.behavior);
                cpuFighter.sandboxHomeX = sx;
                cpuFighter.sandboxHomeZ = sz;
                this.fighters.push(cpuFighter);
            }
            // Keep optional resonance ally partner on team 0 if applicable
            if (partnerChar) {
                const cDef = characters_1.CHARACTERS[partnerChar];
                const sx = this.clampArena(pSpawn.x + 2.8);
                const sz = this.clampArena(pSpawn.z - 1.5);
                const allyFighter = this.createFighter(`cpu_${this.nextEntityId++}`, `${cDef.name} [味方]`, partnerChar, false, sx, sz, 0, 'mobile_attack');
                allyFighter.ultGauge = 100;
                allyFighter.resonanceGauge = 100;
                this.fighters.push(allyFighter);
            }
        }
        else {
            const cpuPool = partnerChar
                ? [partnerChar, ...otherChars, playerCharId]
                : [...otherChars, playerCharId, ...otherChars];
            const usedCounts = new Map([[playerCharId, 1]]);
            for (let i = 1; i < totalFighters; i++) {
                const sp = mapCityCrossing_1.CITY_CROSSING_SPAWNS[i % mapCityCrossing_1.CITY_CROSSING_SPAWNS.length];
                const cid = cpuPool[(i - 1) % cpuPool.length];
                const count = (usedCounts.get(cid) ?? 0) + 1;
                usedCounts.set(cid, count);
                const cDef = characters_1.CHARACTERS[cid];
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
            const rival = player.characterId === 'crusher'
                ? this.fighters.find((ft) => ft.characterId === 'construction')
                : player.characterId === 'construction'
                    ? this.fighters.find((ft) => ft.characterId === 'crusher')
                    : null;
            if (rival) {
                const crusherF = player.characterId === 'crusher' ? player : rival;
                const builderF = player.characterId === 'construction' ? player : rival;
                this.emitCrusherRivalBanter(crusherF, builderF, 'titan');
            }
            else {
                this.emitBanter(player, 'start', true);
            }
        }
    }
    setSandboxSettings(partial) {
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
    fillSandboxUlt() {
        if (this.mode !== 'sandbox')
            return;
        const p = this.getPlayer();
        if (!p)
            return;
        p.ultGauge = 100;
        p.ultCooldown = 0;
        p.resonanceGauge = 100;
        if (p.alive) {
            p.hp = p.maxHp;
            p.imagination = p.maxImagination;
            this.emit('pickup', { x: p.x, z: p.z, effect: 'speed' });
        }
    }
    getSandboxCpuCount() {
        let count = 0;
        for (const f of this.fighters) {
            if (!f.isPlayer)
                count++;
        }
        return count;
    }
    findSandboxSpawnPos() {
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
                for (const ob of mapCityCrossing_1.CITY_CROSSING_OBSTACLES) {
                    if (Math.abs(cx - ob.x) < ob.w * 0.5 + 1.2 && Math.abs(cz - ob.z) < ob.d * 0.5 + 1.2) {
                        blocked = true;
                        break;
                    }
                }
                if (blocked)
                    continue;
                for (const other of this.fighters) {
                    if (!other.alive)
                        continue;
                    if (Math.hypot(cx - other.x, cz - other.z) < 2.2) {
                        blocked = true;
                        break;
                    }
                }
                if (!blocked)
                    return { x: cx, z: cz };
            }
        }
        const fallback = mapCityCrossing_1.CITY_CROSSING_SPAWNS[this.nextEntityId % mapCityCrossing_1.CITY_CROSSING_SPAWNS.length];
        return { x: fallback.x, z: fallback.z };
    }
    spawnSandboxCpu(behavior, charChoice = 'random') {
        if (this.mode !== 'sandbox')
            return null;
        if (this.getSandboxCpuCount() >= exports.MAX_SANDBOX_CPUS)
            return null;
        const cid = charChoice === 'random'
            ? characters_1.CHARACTER_LIST[Math.floor(Math.random() * characters_1.CHARACTER_LIST.length)]
            : charChoice;
        const cDef = characters_1.CHARACTERS[cid];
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
    removeSandboxCpu(id) {
        if (this.mode !== 'sandbox')
            return false;
        const idx = this.fighters.findIndex((f) => f.id === id && !f.isPlayer);
        if (idx < 0)
            return false;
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
    clearSandboxCpus() {
        if (this.mode !== 'sandbox')
            return;
        const removedIds = new Set();
        this.fighters = this.fighters.filter((f) => {
            if (f.isPlayer)
                return true;
            removedIds.add(f.id);
            return false;
        });
        if (removedIds.size === 0)
            return;
        this.projectiles = this.projectiles.filter((p) => !removedIds.has(p.ownerId));
        this.walls = this.walls.filter((w) => !removedIds.has(w.ownerId));
        this.summons = this.summons.filter((s) => !removedIds.has(s.ownerId));
        this.itemBoxes = this.itemBoxes.filter((b) => !removedIds.has(b.ownerId));
        this.jumpPads = this.jumpPads.filter((j) => !removedIds.has(j.ownerId));
        this.tracks = this.tracks.filter((t) => !removedIds.has(t.ownerId));
        this.zones = this.zones.filter((z) => !removedIds.has(z.ownerId));
    }
    createFighter(id, name, characterId, isPlayer, x, z, teamOverride, cpuBehavior = 'mobile_attack') {
        const cDef = characters_1.CHARACTERS[characterId];
        const weapons = [...cDef.weapons];
        const baseMaxHp = isMeleeArchetype(characterId) ? Math.round(120 * exports.MELEE_HP_MULT) : 120;
        return {
            id,
            name,
            characterId,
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
            musicBpm: 120,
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
            constTitanMaxHp: 180,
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
            chronosClockHours: 0,
            chronosHistory: [],
            chronosHistoryTimer: 0,
            chronosTimeStopTimer: 0,
            chronosTimeStopImmunity: 0,
            chronosInTimeDominion: false,
            chronosSlowedByDominion: false,
            chronosAfterimageTimer: 0,
            chronosAfterimageX: 0,
            chronosAfterimageZ: 0,
            aquariumFishStacks: 0,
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
            cardDeck: isPlayer ? this.playerSavedCards.slice(0, 3).map((c) => ({ ...c })) : [],
            cardActiveIdx: 0,
            cardPackQueue: [],
            cardPackTimer: 0,
            cardInStudio: false,
            duelistMana: 5,
            ...this.buildInitialDuelistState(isPlayer),
            duelistInField: false,
            resonanceKind: null,
            resonanceBuffTimer: 0,
            resonanceProcCd: 0,
            resonanceProcsLeft: 0,
            hitStopTimer: 0,
            lastHitStopAttackId: '',
            recentHitAttackIds: new Map(),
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
    getPlayer() {
        return this.fighters[0];
    }
    /**
     * Finds the nearest valid hostile target within action-appropriate range for Quick-Fire Auto-Aim.
     * Excludes allies (same team), KO'd fighters, and invincible targets (invulnTimer > 0).
     */
    findAutoAimTarget(shooter, action = 'normal') {
        if (!shooter || !shooter.alive)
            return null;
        const maxRange = this.getAutoAimRange(shooter, action);
        let bestScore = maxRange;
        let best = null;
        for (const other of this.fighters) {
            if (other.id === shooter.id || !other.alive || other.team === shooter.team)
                continue;
            if (other.invulnTimer > 0)
                continue;
            const dx = other.x - shooter.x;
            const dz = other.z - shooter.z;
            const dist = Math.hypot(dx, dz);
            if (dist <= 0.05 || dist > maxRange)
                continue;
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
        // Also allow targeting hostile summons (unknown_soul gets normal priority; other summons slight penalty so fighters win ties)
        for (const s of this.summons) {
            if (s.hp <= 0 || s.ownerId === shooter.id)
                continue;
            if (s.kind !== 'unknown_soul' &&
                s.kind !== 'paint_creature' &&
                s.kind !== 'mirror_clone' &&
                s.kind !== 'prog_cpu' &&
                s.kind !== 'const_turret') {
                continue;
            }
            const owner = this.fighters.find((ft) => ft.id === s.ownerId);
            if (owner && owner.team === shooter.team)
                continue;
            const dx = s.x - shooter.x;
            const dz = s.z - shooter.z;
            const dist = Math.hypot(dx, dz);
            if (dist <= 0.05 || dist > maxRange)
                continue;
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
    getAutoAimRange(f, action) {
        const wid = f.weaponId;
        if (action === 'normal' || action === 'charge') {
            if (wid === 'mouse')
                return 11.5;
            if (wid === 'railway' || wid === 'handmirror' || wid === 'laptop')
                return 24.0;
            if (wid === 'phone' || wid === 'paintbrush' || wid === 'headphones')
                return 21.5;
            if (wid === 'eraser')
                return f.nullForm === 'shot' ? 21.0 : 12.0;
            if (wid === 'umbrella' && f.imaginationReleased)
                return 15.0;
            if (wid === 'catheadband' && (action === 'charge' || f.cattiaPounceReadyTimer > 0))
                return 13.5;
            return 12.0;
        }
        if (action === 'skill1') {
            if (wid === 'enigma' || wid === 'railway')
                return 24.0;
            if (wid === 'laptop' || wid === 'mouse' || wid === 'glasses' || wid === 'stopsign' || wid === 'blocks')
                return 15.0;
            return 16.0;
        }
        if (action === 'skill2') {
            if (wid === 'stopsign' || wid === 'railway')
                return 25.0;
            return 18.0;
        }
        // ult
        if (wid === 'railway')
            return 28.0;
        return 20.0;
    }
    resolveCastDist(f, defaultDist, minDist, maxDist) {
        if (f.autoAimTargetDist !== null && Number.isFinite(f.autoAimTargetDist)) {
            return Math.max(minDist, Math.min(maxDist, f.autoAimTargetDist));
        }
        return defaultDist;
    }
    getRankings() {
        return [...this.fighters].sort((a, b) => {
            if (b.kos !== a.kos)
                return b.kos - a.kos;
            if (a.deaths !== b.deaths)
                return a.deaths - b.deaths;
            return b.damageDealt - a.damageDealt;
        });
    }
    step(dt, inputs) {
        if (this.finished)
            return;
        this.cameraShake = Math.max(0, this.cameraShake - dt * 3.2);
        this.quoteCooldown = Math.max(0, this.quoteCooldown - dt);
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
            if (owner.alive &&
                owner.characterId === 'unknown' &&
                owner.imaginationReleased &&
                owner.unknownSeparatedTimer <= 0) {
                for (const other of this.fighters) {
                    if (!other.alive || other.id === owner.id)
                        continue;
                    if (Math.hypot(other.x - owner.x, other.z - owner.z) <= 4.0) {
                        other.inDreamLeakZone = true;
                    }
                }
            }
        }
        // Update fighters
        for (const f of this.fighters) {
            const inp = inputs.get(f.id) ?? this.emptyInput(f);
            this.updateFighter(f, inp, dt);
        }
        // In SANDBOX with autoRespawnCpu OFF, remove defeated CPUs cleanly after a short KO fade
        if (this.mode === 'sandbox' && !this.sandboxSettings.autoRespawnCpu) {
            const removedIds = new Set();
            this.fighters = this.fighters.filter((f) => {
                if (f.isPlayer || f.alive || f.respawnTimer > exports.RESPAWN_TIME - 0.85)
                    return true;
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
        // Trim old kill feed entries (> 6s)
        this.killFeed = this.killFeed.filter((k) => this.elapsed - k.time < 6.5);
    }
    emptyInput(f) {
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
    applyCharacterHitStop(f, tier, attackId) {
        if (!f.alive)
            return;
        if (attackId && f.lastHitStopAttackId === attackId)
            return;
        f.lastHitStopAttackId = attackId;
        const dur = HIT_STOP_DURATIONS[tier];
        // Never naively add/stack durations; take max so multi-hits never cause permanent freezes
        f.hitStopTimer = Math.max(f.hitStopTimer, dur);
    }
    deactivateRelease(f, emitQuoteFlag = true) {
        if (!f.imaginationReleased)
            return;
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
                f.characterId === 'duelist'
                ? 25.0
                : exports.RELEASE_COOLDOWN;
        // Clean up character-specific release zones/walls
        if (f.characterId === 'unknown') {
            this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'dream_leak'));
        }
        else if (f.characterId === 'click') {
            this.zones = this.zones.filter((z) => !(z.ownerId === f.id && (z.kind === 'desktop_world' || z.kind === 'click_error_exe')));
            this.walls = this.walls.filter((w) => !(w.ownerId === f.id && w.isDesktopWindow));
            if (f.clickClipboard.length > 3) {
                f.clickClipboard.length = 3;
            }
            f.clickActiveSlot = Math.min(f.clickActiveSlot, 2);
        }
        else if (f.characterId === 'editor') {
            this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'editor_studio'));
            f.editorInStudio = false;
        }
        else if (f.characterId === 'cattia') {
            this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'cattia_second_cat'));
            f.cattiaInSecondCat = false;
        }
        else if (f.characterId === 'animation') {
            this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'anim_world'));
        }
        else if (f.characterId === 'musician') {
            this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'music_stage'));
            f.musicInLiveStage = false;
        }
        else if (f.characterId === 'construction') {
            // Creative Mode ends: remove oldest excess blocks beyond normal max (6)
            this.trimConstBlocks(f, 6);
        }
        else if (f.characterId === 'bowler') {
            this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'bowler_my_lane'));
            f.bowlerInMyLane = false;
        }
        else if (f.characterId === 'chronos') {
            this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'chronos_time_dominion'));
            f.chronosInTimeDominion = false;
        }
        else if (f.characterId === 'aquarium') {
            // SKY AQUARIUM ends: 25s CT, clean up domain & Release summons, cap fish stacks back to 5
            f.releaseCooldown = 25.0;
            this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'aquarium_sky'));
            this.summons = this.summons.filter((s) => !(s.ownerId === f.id && s.isReleaseSummon));
            f.aquariumFishStacks = Math.min(5, f.aquariumFishStacks);
            f.aquariumInSky = false;
            f.aquariumSkyTickTimer = 0;
        }
        else if (f.characterId === 'crusher') {
            // 巨大解体工場 ends: 25s CT & remove factory domain
            f.releaseCooldown = 25.0;
            this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'crusher_factory'));
            f.crusherInFactory = false;
        }
        else if (f.characterId === 'chemist') {
            // 空想研究室 ends: 25s CT & remove lab domain
            f.releaseCooldown = 25.0;
            this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'chem_lab'));
            f.chemInLab = false;
        }
        else if (f.characterId === 'mousetrap') {
            // いたずら屋敷 ends: 25s CT & remove house domain + prank gimmicks
            f.releaseCooldown = 25.0;
            this.zones = this.zones.filter((z) => !(z.ownerId === f.id &&
                (z.kind === 'mousetrap_house' ||
                    z.kind === 'mousetrap_pitfall' ||
                    z.kind === 'mousetrap_spring' ||
                    z.kind === 'mousetrap_fake_heal')));
            f.mousetrapInHouse = false;
        }
        else if (f.characterId === 'switch') {
            // からくり実験室 ends: 25s CT & remove lab domain
            f.releaseCooldown = 25.0;
            this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'switch_lab'));
            f.switchInLab = false;
        }
        else if (f.characterId === 'slime') {
            // スライムプール ends: 25s CT & remove pool domain
            f.releaseCooldown = 25.0;
            this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'slime_pool'));
            f.slimeInPool = false;
        }
        else if (f.characterId === 'card_maker') {
            // カード開発室 ends: 25s CT & remove studio domain
            f.releaseCooldown = 25.0;
            this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'card_studio'));
            f.cardInStudio = false;
        }
        else if (f.characterId === 'duelist') {
            // DUEL FIELD ends: 25s CT & remove duel field domain
            f.releaseCooldown = 25.0;
            this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'duel_field'));
            f.duelistInField = false;
        }
        const w = weapons_1.WEAPONS[f.weaponId];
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
    addUltGauge(f, amount) {
        // UNKNOWN cannot recharge ult gauge while POSSESSED (BODY HIJACK) is active
        if (f.characterId === 'unknown' && f.unknownPossessedTimer > 0)
            return;
        f.ultGauge = Math.min(100, f.ultGauge + amount);
    }
    updateFighter(f, rawInp, dt) {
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
                if (Math.hypot(f.x - z.x, f.z - z.z) <= z.radius)
                    f.bowlerInMyLane = true;
            }
            else if (z.kind === 'chronos_time_dominion') {
                const d = Math.hypot(f.x - z.x, f.z - z.z);
                if (d <= z.radius) {
                    if (z.ownerId === f.id) {
                        f.chronosInTimeDominion = true;
                    }
                    else {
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
            if (f.bowlerBannerTimer <= 0)
                f.bowlerBannerText = '';
        }
        // CHRONOS fixed-length ring buffer (stores position, HP, status only at ~15Hz for 3.6s -> max 56 entries)
        if (f.characterId === 'chronos') {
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
                while (f.chronosHistory.length > 56) {
                    f.chronosHistory.shift();
                }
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
            if (f.kbDiminishTimer <= 0)
                f.kbRecentHits = 0;
        }
        // Common normal-attack Imagination Fatigue gradual recovery after 2.0s without normal attacking
        f.normalFatigueIdleTimer += dt;
        if (f.normalFatigueIdleTimer >= exports.COMMON_FATIGUE_RECOVERY_DELAY && f.normalFatigueStacks > 0) {
            f.normalFatigueStacks = Math.max(0, f.normalFatigueStacks - dt * exports.COMMON_FATIGUE_RECOVERY_RATE);
        }
        if (f.recentHitAttackIds.size > 24) {
            for (const [aid, ts] of f.recentHitAttackIds) {
                if (this.elapsed - ts > 4.0)
                    f.recentHitAttackIds.delete(aid);
            }
        }
        f.dashCooldown = Math.max(0, f.dashCooldown - dt * cdAccel);
        if (!f.skill1PendingCd) {
            f.skill1Cooldown = Math.max(0, f.skill1Cooldown - dt * cdAccel);
        }
        if (!f.skill2PendingCd && !(f.characterId === 'unknown' && f.unknownSeparatedTimer > 0)) {
            // OPTIMIZE itself is explicitly excluded from self cooldown acceleration
            const s2Accel = f.characterId === 'programmer' ? studioAccel : cdAccel;
            f.skill2Cooldown = Math.max(0, f.skill2Cooldown - dt * s2Accel);
        }
        if (!f.ultPendingCd) {
            f.ultCooldown = Math.max(0, f.ultCooldown - dt);
        }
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
        if (f.bugHitboxTimer <= 0)
            f.bugHitboxMult = 1.0;
        f.bugGhostTimer = Math.max(0, f.bugGhostTimer - dt);
        f.progHitQuoteCooldown = Math.max(0, f.progHitQuoteCooldown - dt);
        f.editorGlassesDropCd = Math.max(0, f.editorGlassesDropCd - dt);
        f.editorLowHpQuoteCd = Math.max(0, f.editorLowHpQuoteCd - dt);
        f.cattiaDecoyTimer = Math.max(0, f.cattiaDecoyTimer - dt);
        f.cattiaPurrBuffTimer = Math.max(0, f.cattiaPurrBuffTimer - dt);
        if (f.cattiaPurrBuffTimer <= 0)
            f.cattiaPurrDrMult = 1.0;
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
                if (f.cattiaComboResetTimer <= 0)
                    f.cattiaComboStep = 0;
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
            if (f.cattiaSoulWordTimer <= 0)
                f.cattiaSoulWord = '';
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
                if (!other.alive || other.id === f.id || other.team === f.team)
                    continue;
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
                if (f.isPlayer)
                    this.emit('cattia_sfx', { kind: 'meow', pitch: 1.35, isPlayer: true });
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
            }
            else {
                f.cattiaAffectionTimer = 0;
            }
            // Update expressive cat soul mood
            if (f.cattiaBehindAlertTimer > 0)
                f.cattiaMood = 'alert';
            else if (this.isSkill2Active(f))
                f.cattiaMood = 'purr';
            else if (this.isUltActive(f))
                f.cattiaMood = 'fierce';
            else if (f.cattiaAffectionTimer >= 4.0 || f.cattiaInSecondCat)
                f.cattiaMood = 'happy';
            else
                f.cattiaMood = 'idle';
        }
        // ANIMATION timers & Passive 「作画枚数」 (12/24/60コマ)
        if (f.characterId === 'animation') {
            if (f.animComboResetTimer > 0) {
                f.animComboResetTimer = Math.max(0, f.animComboResetTimer - dt);
                if (f.animComboResetTimer <= 0)
                    f.animComboStep = 0;
            }
            f.animWordCd = Math.max(0, f.animWordCd - dt);
            f.animSquashTimer = Math.max(0, f.animSquashTimer - dt);
            if (f.animOverdriveTimer > 0) {
                f.animOverdriveTimer = Math.max(0, f.animOverdriveTimer - dt);
            }
            // Out of combat decay (does NOT alter render FPS or simulation speed)
            if (f.combatLockTimer <= 0) {
                f.animFrameGauge = Math.max(0, f.animFrameGauge - dt * 8.0);
            }
            f.passiveReady = getAnimFrameTier(f.animFrameGauge) === 60 || f.animOverdriveTimer > 0;
        }
        // MUSICIAN timers, BPM CHANGE, CLIMAX rhythmic shockwaves, and LIVE STAGE check
        if (f.characterId === 'musician') {
            f.musicLastRatingTimer = Math.max(0, f.musicLastRatingTimer - dt);
            if (f.musicLastRatingTimer <= 0)
                f.musicLastRating = '';
            if (f.musicBpmTimer > 0) {
                f.musicBpmTimer = Math.max(0, f.musicBpmTimer - dt);
                if (f.musicBpmTimer <= 0) {
                    f.musicBpm = 120;
                }
            }
            // Tick per-target CLIMAX hit limiters
            for (const tid of Object.keys(f.musicClimaxHitTimers)) {
                f.musicClimaxHitTimers[tid] = Math.max(0, f.musicClimaxHitTimers[tid] - dt);
                if (f.musicClimaxHitTimers[tid] <= 0)
                    delete f.musicClimaxHitTimers[tid];
            }
            if (f.musicClimaxTimer > 0) {
                f.musicClimaxTimer = Math.max(0, f.musicClimaxTimer - dt);
                const beatInterval = (60 / f.musicBpm) * 2.0; // every 2 beats
                f.musicClimaxBeatTimer -= dt;
                if (f.musicClimaxBeatTimer <= 0.35 && f.musicClimaxTelegraph <= 0) {
                    f.musicClimaxTelegraph = 0.35;
                    this.zones.push({
                        id: `zone_${this.nextEntityId++}`,
                        ownerId: f.id,
                        kind: 'music_climax_ring',
                        x: f.x,
                        z: f.z,
                        dirX: 0,
                        dirZ: 1,
                        radius: 6.2,
                        life: 0.38,
                        maxLife: 0.38,
                        tickTimer: 0,
                        phase: 0,
                        color: 0x22d3ee,
                    });
                }
                if (f.musicClimaxBeatTimer <= 0) {
                    f.musicClimaxBeatTimer = Math.max(0.65, beatInterval);
                    f.musicClimaxTelegraph = 0;
                    const pulseId = `climax_${this.nextAttackId++}`;
                    this.emit('slash', {
                        x: f.x,
                        z: f.z,
                        angle: 0,
                        radius: 6.2,
                        arc: Math.PI * 2,
                        color: 0xa855f7,
                        weaponId: 'headphones',
                        isHeavy: true,
                    });
                    this.emit('creative_sfx', { kind: 'bass_boost', isPlayer: f.isPlayer });
                    for (const other of this.fighters) {
                        if (!other.alive || other.id === f.id || other.team === f.team)
                            continue;
                        if ((f.musicClimaxHitTimers[other.id] ?? 0) > 0)
                            continue;
                        const dx = other.x - f.x;
                        const dz = other.z - f.z;
                        const d = Math.hypot(dx, dz);
                        if (d <= 6.2 + other.radius) {
                            const len = d || 1;
                            f.musicClimaxHitTimers[other.id] = 0.85; // prevent multi-hit spam
                            this.applyDamage(other, f, 16, (dx / len) * 9.0, (dz / len) * 9.0, 0x22d3ee, true, {
                                attackId: pulseId,
                                hitStopTier: 'light',
                                noUltCharge: true,
                            });
                        }
                    }
                }
            }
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
                for (const key of ['rightArm', 'leftArm', 'legs', 'armor', 'core']) {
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
                    const next = f.chemChainQueue.shift();
                    f.chemChainTimer = 0.18;
                    this.detonateChemTrace(f, next.x, next.z, next.kind);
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
            if (f.slimeStickyTimer <= 0)
                f.slimeStickyStacks = 0;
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
            if (rawInp.mousetrapTrapChoice) {
                if (rawInp.mousetrapTrapChoice === 'fake_heal' && !f.imaginationReleased) {
                    f.mousetrapSelectedTrap = 'snare';
                }
                else {
                    f.mousetrapSelectedTrap = rawInp.mousetrapTrapChoice;
                }
            }
            if (!f.imaginationReleased && f.mousetrapSelectedTrap === 'fake_heal') {
                f.mousetrapSelectedTrap = 'snare';
            }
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
                    const next = f.mousetrapChainQueue.shift();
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
                    const enemyNearSelf = this.fighters.some((e) => e.alive && e.id !== f.id && e.team !== f.team && Math.hypot(e.x - f.x, e.z - f.z) <= 3.5);
                    if (!enemyNearSelf) {
                        this.triggerAllSwitchDevices(f, 0.92);
                    }
                }
            }
            f.passiveReady =
                f.switchInLab ||
                    this.zones.some((z) => z.ownerId === f.id && z.kind === 'switch_device' && (z.switchLinked || (z.switchTargets && z.switchTargets.length > 0)));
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
        // CARD MAKER update: draft editor patches, field cycling, crafting, saved card loading, booster pack queue
        if (f.characterId === 'card_maker') {
            if (rawInp.cardDraftPatch) {
                const p = rawInp.cardDraftPatch;
                if (p.name !== undefined)
                    f.cardDraftName = p.name.slice(0, 18);
                if (p.method)
                    f.cardDraftMethod = p.method;
                if (p.element)
                    f.cardDraftElement = p.element;
                if (p.effect)
                    f.cardDraftEffect = p.effect;
                if (p.secondaryEffect !== undefined) {
                    f.cardDraftSecondaryEffect = f.imaginationReleased || f.cardInStudio ? p.secondaryEffect : null;
                }
                if (p.trigger)
                    f.cardDraftTrigger = p.trigger;
            }
            if (rawInp.cardCycleField) {
                this.cycleCardDraftField(f, rawInp.cardCycleField);
            }
            if (rawInp.cardLoadSaved) {
                const clean = (0, cardAndDeckSystem_1.validateAndNormalizeCard)(rawInp.cardLoadSaved);
                if (f.cardDeck.length >= 5)
                    f.cardDeck.shift();
                f.cardDeck.push(clean);
                f.cardActiveIdx = f.cardDeck.length - 1;
            }
            if (rawInp.cardCraftNow && f.alive) {
                this.craftCustomCard(f);
            }
            if (rawInp.cardSelectIdx !== undefined && rawInp.cardSelectIdx >= 0 && rawInp.cardSelectIdx < f.cardDeck.length) {
                f.cardActiveIdx = rawInp.cardSelectIdx;
            }
            if (f.cardPackQueue.length > 0) {
                f.cardPackTimer -= dt;
                if (f.cardPackTimer <= 0) {
                    const card = f.cardPackQueue.shift();
                    f.cardPackTimer = 0.34;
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
            if (f.crusherRivalBanterCd > 0)
                f.crusherRivalBanterCd = Math.max(0, f.crusherRivalBanterCd - dt);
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
                    });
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
            if (rawInp.duelistSelectHandIdx !== undefined &&
                rawInp.duelistSelectHandIdx >= 0 &&
                rawInp.duelistSelectHandIdx < f.duelistHand.length) {
                f.duelistSelectedHandIdx = rawInp.duelistSelectHandIdx;
            }
            if (f.duelistSelectedHandIdx >= f.duelistHand.length) {
                f.duelistSelectedHandIdx = Math.max(0, f.duelistHand.length - 1);
            }
            if (f.alive && (f.imaginationReleased || f.duelistInField)) {
                if (rawInp.duelistFusePressed) {
                    this.tryDuelistFusionSummon(f);
                }
                else if (rawInp.duelistEvolvePressed) {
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
                    if (!w.isConstBlock)
                        return false;
                    const bOwner = this.fighters.find((ft) => ft.id === w.ownerId);
                    return Boolean(bOwner && bOwner.team === f.team && Math.hypot(w.x - f.x, w.z - f.z) <= 8.5);
                });
                if (nearBlock) {
                    let target = null;
                    let bestD = 9.0;
                    for (const other of this.fighters) {
                        if (!other.alive || other.team === f.team)
                            continue;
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
        if (f.lastHitTimer <= 0)
            f.lastHitBy = null;
        // UNKNOWN state timers tick in world time
        if (f.characterId === 'unknown') {
            if (f.unknownComboResetTimer > 0) {
                f.unknownComboResetTimer = Math.max(0, f.unknownComboResetTimer - dt);
                if (f.unknownComboResetTimer <= 0)
                    f.unknownComboStep = 0;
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
            if (f.unknownSeparatedTimer > 0)
                f.unknownState = 'SEPARATED';
            else if (f.unknownPossessedTimer > 0)
                f.unknownState = 'POSSESSED';
            else if (f.imaginationReleased)
                f.unknownState = 'DREAM_LEAK';
            else
                f.unknownState = 'NORMAL';
        }
        // NULL fatigue gradual recovery for unused abilities (switching never resets instantly!)
        if (f.characterId === 'null') {
            f.nullManifestTimer = Math.max(0, f.nullManifestTimer - dt);
            if (f.nullManifestTimer <= 0)
                f.nullManifestKind = 'none';
            if (f.nullShieldTimer > 0) {
                f.nullShieldTimer = Math.max(0, f.nullShieldTimer - dt);
                if (f.nullShieldTimer <= 0)
                    f.nullShieldHp = 0;
            }
            const keys = ['blade', 'shot', 'fist', 'shield', 'wing'];
            for (const k of keys) {
                if (f.nullFatigueDelay[k] > 0) {
                    f.nullFatigueDelay[k] = Math.max(0, f.nullFatigueDelay[k] - dt);
                }
                else if (f.nullFatigue[k] > 0) {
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
                if (f.clickShieldTimer <= 0)
                    f.clickShieldHp = 0;
            }
            f.clickDesktopAppCd = Math.max(0, f.clickDesktopAppCd - dt);
            for (const k of Object.keys(f.clickDoubleClickCd)) {
                f.clickDoubleClickCd[k] -= dt;
                if (f.clickDoubleClickCd[k] <= 0)
                    delete f.clickDoubleClickCd[k];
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
                }
                else {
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
                }
                else {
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
            if (f.imaginationReleased && f.aquariumInSky) {
                f.aquariumSkyTickTimer += dt;
                if (f.aquariumSkyTickTimer >= 2.0) {
                    f.aquariumSkyTickTimer = 0;
                    if (f.aquariumFishStacks < 8) {
                        f.aquariumFishStacks = Math.min(8, f.aquariumFishStacks + 1);
                    }
                }
            }
            else {
                f.aquariumSkyTickTimer = 0;
            }
        }
        // Per-character Hit-Stop: pause ONLY this fighter's movement & attack animation while buffering inputs
        if (f.hitStopTimer > 0) {
            f.hitStopTimer = Math.max(0, f.hitStopTimer - dt);
            if (rawInp.dashPressed)
                f.bufferedDash = true;
            if (rawInp.skill1Pressed)
                f.bufferedSkill1 = true;
            if (rawInp.skill2Pressed)
                f.bufferedSkill2 = true;
            if (rawInp.ultPressed)
                f.bufferedUlt = true;
            if (rawInp.parryPressed)
                f.bufferedParry = true;
            if (rawInp.releaseTogglePressed)
                f.bufferedRelease = true;
            if (rawInp.switchSlot >= 0)
                f.bufferedSwitchSlot = rawInp.switchSlot;
            return;
        }
        // Merge buffered inputs smoothly once hit-stop ends
        const inp = {
            ...rawInp,
            dashPressed: rawInp.dashPressed || f.bufferedDash,
            skill1Pressed: rawInp.skill1Pressed || f.bufferedSkill1,
            skill2Pressed: rawInp.skill2Pressed || f.bufferedSkill2,
            ultPressed: rawInp.ultPressed || f.bufferedUlt,
            parryPressed: rawInp.parryPressed || f.bufferedParry,
            releaseTogglePressed: rawInp.releaseTogglePressed || f.bufferedRelease,
            switchSlot: rawInp.switchSlot >= 0 ? rawInp.switchSlot : f.bufferedSwitchSlot,
        };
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
        f.slowTimer = Math.max(0, f.slowTimer - dt);
        if (f.slowTimer <= 0)
            f.slowFactor = 0.55;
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
                    f.imagination = Math.max(0, f.imagination - exports.UNIVERSAL_PARRY_FAIL_COST);
                    f.universalParryRecoveryTimer = exports.UNIVERSAL_PARRY_RECOVERY;
                    this.emit('parry_fail', {
                        fighterId: f.id,
                        x: f.x,
                        z: f.z,
                        color: weapons_1.WEAPONS[f.weaponId].colorHex,
                    });
                }
                f.universalParryTriggered = false;
            }
        }
        // Start cooldown strictly AFTER continuous/duration skills finish (prevents overlap & spam)
        const wDefCurr = weapons_1.WEAPONS[f.weaponId];
        if (f.skill1PendingCd && !this.isSkill1Active(f)) {
            f.skill1PendingCd = false;
            f.skill1Cooldown = Math.max(exports.MIN_SKILL_COOLDOWN, wDefCurr.combat.skill1Cooldown);
        }
        if (f.skill2PendingCd && !this.isSkill2Active(f)) {
            f.skill2PendingCd = false;
            const baseS2 = f.characterId === 'unknown' && f.unknownPossessedTimer > 0
                ? 16.5
                : wDefCurr.combat.skill2Cooldown;
            f.skill2Cooldown = Math.max(exports.MIN_SKILL_COOLDOWN, baseS2);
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
        if (f.weapons.length > 1 &&
            inp.switchSlot >= 0 &&
            inp.switchSlot < f.weapons.length &&
            inp.switchSlot !== f.activeSlot &&
            f.switchCooldown <= 0 &&
            f.stunTimer <= 0) {
            f.activeSlot = inp.switchSlot;
            f.weaponId = f.weapons[inp.switchSlot];
            f.switchCooldown = 0.65;
            f.isCharging = false;
            f.chargeTimer = 0;
            f.skillGlowTimer = 0.4;
            this.emit('switch', { fighterId: f.id, weaponId: f.weaponId });
        }
        const wDef = weapons_1.WEAPONS[f.weaponId];
        // Imagination Release (空想解放) Toggle — OR NULL's 空想転換 (F button replacement)
        if (inp.releaseTogglePressed && f.stunTimer <= 0) {
            if (f.characterId === 'null') {
                // NULL Special: 空想転換 (BLADE -> SHOT -> FIST, 1s cooldown, does NOT reset fatigue)
                if (f.releaseCooldown <= 0) {
                    const order = ['blade', 'shot', 'fist'];
                    const nextIdx = (order.indexOf(f.nullForm) + 1) % order.length;
                    f.nullForm = order[nextIdx];
                    f.releaseCooldown = 1.0;
                    f.skillGlowTimer = 0.35;
                    this.emit('switch', { fighterId: f.id, weaponId: f.weaponId });
                    if (f.isPlayer && Math.random() < 0.45) {
                        this.emitCustomBanter(f, '「同じことばっかり考えてられないんだよ。」', '', '#e2e8f0', false);
                    }
                }
            }
            else if (f.characterId === 'unknown' && f.unknownSeparatedTimer > 0) {
                // UNKNOWN cannot activate DREAM LEAK while soul is separated
            }
            else if (f.characterId === 'editor' && f.editorGlassesLostTimer > 0) {
                // EDITOR cannot open MY STUDIO while glasses are lost
            }
            else if (f.imaginationReleased) {
                this.deactivateRelease(f, true);
            }
            else if (f.releaseCooldown <= 0 &&
                f.imagination >=
                    (f.characterId === 'bowler' ||
                        f.characterId === 'chronos' ||
                        f.characterId === 'crusher' ||
                        f.characterId === 'chemist' ||
                        f.characterId === 'mousetrap' ||
                        f.characterId === 'switch' ||
                        f.characterId === 'slime' ||
                        f.characterId === 'card_maker' ||
                        f.characterId === 'duelist'
                        ? 15
                        : exports.RELEASE_MIN_IMAG)) {
                if (!(this.sandboxInfinite && f.isPlayer)) {
                    const actCost = f.characterId === 'bowler' ||
                        f.characterId === 'chronos' ||
                        f.characterId === 'crusher' ||
                        f.characterId === 'chemist' ||
                        f.characterId === 'mousetrap' ||
                        f.characterId === 'switch' ||
                        f.characterId === 'slime' ||
                        f.characterId === 'card_maker' ||
                        f.characterId === 'duelist'
                        ? 15
                        : exports.RELEASE_ACTIVATION_COST;
                    f.imagination = Math.max(0, f.imagination - actCost);
                }
                f.imaginationReleased = true;
                f.releaseTimer = exports.RELEASE_MAX_DURATION;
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
                        life: exports.RELEASE_MAX_DURATION,
                        maxLife: exports.RELEASE_MAX_DURATION,
                        tickTimer: 0,
                        phase: 0,
                        color: 0x991b1b,
                    });
                }
                else if (f.characterId === 'click') {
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
                }
                else if (f.characterId === 'programmer') {
                    // VERSION UPDATE v2.0.0: emit non-blocking update toast & enhance active GAME START domain
                    this.emit('prog_update_toast', { fighterId: f.id, isPlayer: f.isPlayer });
                    for (const gz of this.zones) {
                        if (gz.ownerId === f.id && gz.kind === 'prog_game_world') {
                            gz.enhancedV2 = true;
                        }
                    }
                }
                else if (f.characterId === 'editor') {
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
                        life: exports.RELEASE_MAX_DURATION,
                        maxLife: exports.RELEASE_MAX_DURATION,
                        tickTimer: 0,
                        phase: 0,
                        color: 0xa855f7,
                    });
                    f.editorInStudio = true;
                }
                else if (f.characterId === 'cattia') {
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
                        life: exports.RELEASE_MAX_DURATION,
                        maxLife: exports.RELEASE_MAX_DURATION,
                        tickTimer: 0,
                        phase: 0,
                        color: 0x93c5fd,
                    });
                    f.cattiaInSecondCat = true;
                    f.cattiaMood = 'happy';
                    f.cattiaSoulWord = 'ここ、すき♪';
                    f.cattiaSoulWordTimer = 2.4;
                    if (f.isPlayer)
                        this.emit('cattia_sfx', { kind: 'meow', pitch: 1.15, isPlayer: true });
                }
                else if (f.characterId === 'animation') {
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
                        life: exports.RELEASE_MAX_DURATION,
                        maxLife: exports.RELEASE_MAX_DURATION,
                        tickTimer: 0,
                        phase: 0,
                        color: 0xfacc15,
                    });
                    this.tryTriggerSpecialResonance(f);
                }
                else if (f.characterId === 'musician') {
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
                        life: exports.RELEASE_MAX_DURATION,
                        maxLife: exports.RELEASE_MAX_DURATION,
                        tickTimer: 0,
                        phase: 0,
                        color: 0xa855f7,
                    });
                    f.musicInLiveStage = true;
                    this.tryTriggerSpecialResonance(f);
                }
                else if (f.characterId === 'construction') {
                    // クリエイティブモード (max 12s): max blocks 6->12, +20% structure HP, faster placement, lower build cost
                    for (const w of this.walls) {
                        if (w.ownerId === f.id && w.isConstBlock) {
                            w.maxHp = Math.round(w.maxHp * 1.2);
                            w.hp = Math.min(w.maxHp, Math.round(w.hp * 1.2));
                        }
                    }
                    this.tryTriggerSpecialResonance(f);
                }
                else if (f.characterId === 'bowler') {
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
                        life: exports.RELEASE_MAX_DURATION,
                        maxLife: exports.RELEASE_MAX_DURATION,
                        tickTimer: 0,
                        phase: 0,
                        color: 0xf97316,
                    });
                    f.bowlerInMyLane = true;
                    this.tryTriggerSpecialResonance(f);
                }
                else if (f.characterId === 'chronos') {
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
                        life: exports.RELEASE_MAX_DURATION,
                        maxLife: exports.RELEASE_MAX_DURATION,
                        tickTimer: 0,
                        phase: 0,
                        color: 0xeab308,
                    });
                    f.chronosInTimeDominion = true;
                    this.tryTriggerSpecialResonance(f);
                }
                else if (f.characterId === 'aquarium') {
                    // 空中水族館 — SKY AQUARIUM (8m radius, 15s duration, 25s CT after): max fish 5->8, +1 fish/2s, 6-creature selector
                    f.releaseTimer = 15.0;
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
                        radius: 8.0,
                        life: 15.0,
                        maxLife: 15.0,
                        tickTimer: 0,
                        phase: 0,
                        color: 0x38bdf8,
                    });
                    f.aquariumInSky = true;
                }
                else if (f.characterId === 'crusher') {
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
                        life: exports.RELEASE_MAX_DURATION,
                        maxLife: exports.RELEASE_MAX_DURATION,
                        tickTimer: 0,
                        phase: 0,
                        color: 0xfacc15,
                    });
                    f.crusherInFactory = true;
                }
                else if (f.characterId === 'chemist') {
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
                        life: exports.RELEASE_MAX_DURATION,
                        maxLife: exports.RELEASE_MAX_DURATION,
                        tickTimer: 0,
                        phase: 0,
                        color: 0x84cc16,
                    });
                    f.chemInLab = true;
                }
                else if (f.characterId === 'mousetrap') {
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
                        life: exports.RELEASE_MAX_DURATION,
                        maxLife: exports.RELEASE_MAX_DURATION,
                        tickTimer: 0,
                        phase: 0,
                        color: 0xa855f7,
                    });
                    f.mousetrapInHouse = true;
                    this.spawnMousetrapPrankGimmick(f, 'pitfall', f.x + 2.8, f.z);
                    this.spawnMousetrapPrankGimmick(f, 'spring', f.x - 2.6, f.z + 1.8);
                    this.spawnMousetrapPrankGimmick(f, 'fake_heal', f.x, f.z - 2.8);
                    f.mousetrapGimmickCd = 0;
                }
                else if (f.characterId === 'switch') {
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
                        life: exports.RELEASE_MAX_DURATION,
                        maxLife: exports.RELEASE_MAX_DURATION,
                        tickTimer: 0,
                        phase: 0,
                        color: 0x22d3ee,
                    });
                    f.switchInLab = true;
                    f.switchNotPulseTimer = 1.6;
                }
                else if (f.characterId === 'slime') {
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
                        life: exports.RELEASE_MAX_DURATION,
                        maxLife: exports.RELEASE_MAX_DURATION,
                        tickTimer: 0,
                        phase: 0,
                        color: 0x34d399,
                    });
                    f.slimeInPool = true;
                }
                else if (f.characterId === 'card_maker') {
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
                        life: exports.RELEASE_MAX_DURATION,
                        maxLife: exports.RELEASE_MAX_DURATION,
                        tickTimer: 0,
                        phase: 0,
                        color: 0x6366f1,
                    });
                    f.cardInStudio = true;
                }
                else if (f.characterId === 'duelist') {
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
                        life: exports.RELEASE_MAX_DURATION,
                        maxLife: exports.RELEASE_MAX_DURATION,
                        tickTimer: 0,
                        phase: 0,
                        color: 0xeab308,
                    });
                    f.duelistInField = true;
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
        }
        else if (f.characterId === 'rail') {
            if (onTrack) {
                f.passiveReady = true;
            }
            else if (f.passiveBuffTimer <= 0) {
                f.passiveReady = false;
            }
        }
        else if (f.characterId === 'unknown') {
            f.passiveReady = f.unknownState !== 'NORMAL';
        }
        else if (f.characterId === 'null') {
            const formKey = f.nullForm;
            f.passiveReady = getNullFatigueMultiplier(f.nullFatigue[formKey]) >= 0.85;
        }
        else if (f.characterId === 'programmer') {
            f.passiveReady = f.progChaos >= 80 || f.progChaos <= 20;
        }
        else if (f.characterId === 'editor') {
            f.passiveReady = f.editorGlassesLostTimer > 0 || f.editorInStudio;
        }
        else if (f.characterId === 'cattia') {
            f.passiveReady = f.cattiaBondGauge >= 100 || f.cattiaBehindAlertTimer > 0 || f.cattiaPounceReadyTimer > 0 || f.cattiaAffectionTimer >= 4.0 || f.cattiaInSecondCat;
        }
        else {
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
                const shotSpd = (qualityMode ? 29.5 : 25.0) * exports.RANGED_NORMAL_SPEED_MULT;
                const baseDmg = weapons_1.WEAPONS.laptop.combat.normalDamage;
                const shotDmg = Math.max(2, Math.round((isThird ? baseDmg + 3 : baseDmg) * (qualityMode ? 1.15 : 1.0) * exports.RANGED_NORMAL_DMG_MULT * fatMult));
                this.spawnProjectile(f, isThird ? 'code_pierce' : 'code_shot', f.progBurstDirX, f.progBurstDirZ, shotSpd, isThird ? 0.44 : 0.36, shotDmg, isThird ? 7.5 : 4.5, 0.78 * exports.RANGED_NORMAL_RANGE_MULT, isThird, true, isThird ? 0x38bdf8 : 0xa3e635, `${f.progBurstAttackId}_b${f.progBurstLeft}`, false, 0, { deflectable: !isThird, applyOptimalRange: true });
            }
        }
        // EDITOR sequential UPLOAD volley scheduler (fires likes & comments at safe intervals, never lag-spiking!)
        if (f.characterId === 'editor' && (f.editorUploadLikesLeft > 0 || f.editorUploadCommentsLeft > 0)) {
            f.editorUploadTimer -= dt;
            if (f.editorUploadTimer <= 0 && this.projectiles.length < 56) {
                f.editorUploadTimer = 0.085;
                // Alternate comments & likes for rich visual variety
                const fireComment = f.editorUploadCommentsLeft > 0 &&
                    (f.editorUploadLikesLeft <= 0 || (f.editorUploadLikesLeft + f.editorUploadCommentsLeft) % 2 === 0);
                // Find nearest enemy within 16m for aim direction
                let aimX = f.facingX;
                let aimZ = f.facingZ;
                let bestD = 16.0;
                for (const cand of this.fighters) {
                    if (!cand.alive || cand.id === f.id || cand.team === f.team)
                        continue;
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
                    this.spawnProjectile(f, 'comment_pierce', dx, dz, 26, 0.46, 13, 6.5, 0.9, true, true, 0xf8fafc, `eup_c_${this.nextAttackId++}`, false, 0, { noUltCharge: true });
                }
                else {
                    f.editorUploadLikesLeft--;
                    this.spawnProjectile(f, 'like_homing', dx, dz, 21, 0.36, 8, 4.0, 1.15, false, true, 0xef4444, `eup_l_${this.nextAttackId++}`, false, 0, { noUltCharge: true, homing: true });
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
                const fireComment = f.editorResCommentsLeft > 0 &&
                    (f.editorResLikesLeft <= 0 || (f.editorResLikesLeft + f.editorResCommentsLeft) % 2 === 0);
                let aimX = f.facingX;
                let aimZ = f.facingZ;
                let bestD = 18.0;
                for (const cand of this.fighters) {
                    if (!cand.alive || cand.id === f.id || cand.team === f.team)
                        continue;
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
                    this.spawnProjectile(f, 'comment_pierce', dx, dz, 26, 0.46, 12, 6.0, 0.9, true, true, 0xa3e635, `res_c_${this.nextAttackId++}`, false, 0, { noUltCharge: true });
                }
                else {
                    f.editorResLikesLeft--;
                    this.spawnProjectile(f, 'like_homing', dx, dz, 22, 0.36, 8, 4.0, 1.15, false, true, 0xc084fc, `res_l_${this.nextAttackId++}`, false, 0, { noUltCharge: true, homing: true });
                }
            }
        }
        // Imagination Release drain vs. Normal state natural imagination regeneration
        if (f.imaginationReleased) {
            f.releaseTimer -= dt;
            if (!(this.sandboxInfinite && f.isPlayer)) {
                // MY STUDIO restores +5/s while inside 5m radius (offsets drain while staying strictly capped at 12s!)
                const netDrain = f.characterId === 'editor' && f.editorInStudio ? exports.RELEASE_DRAIN_PER_SEC - 5 : exports.RELEASE_DRAIN_PER_SEC;
                f.imagination = Math.max(0, Math.min(f.maxImagination, f.imagination - netDrain * dt));
            }
            if (f.releaseTimer <= 0 || f.imagination <= 0) {
                this.deactivateRelease(f, true);
            }
        }
        else {
            const imagRegen = (f.attackingFlag || f.isCharging ? 6.5 : 15.5) *
                (inGameWorld ? 1.5 : 1.0) *
                (inIrohaAtelier ? 1.55 : 1.0);
            f.imagination = Math.min(f.maxImagination, f.imagination + imagRegen * dt);
        }
        // HP natural regen (paused during & right after attacking or taking damage)
        if (f.combatLockTimer <= 0 && f.hp < f.maxHp) {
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
                if (Math.abs(nx) > mapCityCrossing_1.ARENA_HALF_SIZE - f.radius || Math.abs(nz) > mapCityCrossing_1.ARENA_HALF_SIZE - f.radius) {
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
                    if (!other.alive || other.id === f.id || other.team === f.team)
                        continue;
                    const count = f.editorHyperHits[other.id] ?? 0;
                    if (count >= 5)
                        continue;
                    if ((f.editorHyperHitTimers[other.id] ?? 0) > 0)
                        continue;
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
                f.attackRecoveryTimer = 0.6; // 0.6s end-lag per spec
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
        }
        else if (f.rideTimer > 0) {
            f.rideTimer -= dt;
            const rideSpeed = f.imaginationReleased ? 25.5 : 22.0;
            f.vx = f.rideDirX * rideSpeed;
            f.vz = f.rideDirZ * rideSpeed;
            const rideAtkId = `ride_${f.id}_${Math.floor(this.elapsed * 3)}`;
            for (const other of this.fighters) {
                if (!other.alive || other.id === f.id)
                    continue;
                if (Math.hypot(other.x - f.x, other.z - f.z) < f.radius + other.radius + 0.7) {
                    this.applyDamage(other, f, 20, f.rideDirX * 16, f.rideDirZ * 16, wDef.colorHex, true, {
                        attackId: rideAtkId,
                        hitStopTier: 'heavy',
                    });
                }
            }
        }
        else if (f.unknownRushTimer > 0) {
            f.unknownRushTimer = Math.max(0, f.unknownRushTimer - dt);
            const rushSpeed = 25.5;
            f.vx = f.unknownRushDirX * rushSpeed;
            f.vz = f.unknownRushDirZ * rushSpeed;
            const rushAtkId = `urush_${f.id}_${Math.floor(this.elapsed * 4)}`;
            for (const other of this.fighters) {
                if (!other.alive || other.id === f.id)
                    continue;
                if (Math.hypot(other.x - f.x, other.z - f.z) < f.radius + other.radius + 0.85) {
                    this.applyDamage(other, f, 28, f.unknownRushDirX * 19, f.unknownRushDirZ * 19, 0xdc2626, true, {
                        attackId: rushAtkId,
                        hitStopTier: 'heavy',
                    });
                }
            }
        }
        else if (f.nullWingTimer > 0) {
            f.nullWingTimer = Math.max(0, f.nullWingTimer - dt);
            f.vx = f.nullWingDirX * f.nullWingSpeed;
            f.vz = f.nullWingDirZ * f.nullWingSpeed;
        }
        else if (f.dashTimer > 0) {
            f.dashTimer -= dt;
            let dashSpd = DASH_SPEED * (isMeleeArchetype(f.characterId) ? exports.MELEE_DASH_MULT : 1.0);
            if (f.characterId === 'unknown' && f.unknownPossessedTimer > 0)
                dashSpd *= 1.1;
            f.vx = f.dashDirX * dashSpd;
            f.vz = f.dashDirZ * dashSpd;
        }
        else if (f.chronosTimeStopTimer > 0) {
            // Frozen by CHRONOS TIME STOP: halts movement and attacks without freezing match timer or cooldowns
            f.vx = 0;
            f.vz = 0;
            f.isCharging = false;
            f.chargeTimer = 0;
        }
        else if (f.stunTimer > 0) {
            // Stunned: damp velocity only
            f.vx *= Math.pow(0.05, dt);
            f.vz *= Math.pow(0.05, dt);
            f.isCharging = false;
            f.chargeTimer = 0;
        }
        else {
            // Normal movement (CLICK's right-click menu does NOT block movement!)
            let mx = inp.moveX;
            let mz = inp.moveZ;
            const mLen = Math.hypot(mx, mz);
            if (mLen > 1) {
                mx /= mLen;
                mz /= mLen;
            }
            const isMeleeChar = isMeleeArchetype(f.characterId);
            const baseSpeed = BASE_MOVE_SPEED * wDef.combat.moveSpeedMult * (isMeleeChar ? exports.MELEE_SPEED_MULT : 1.0);
            // Compute positive speed buffs with global cap (MAX_MOVE_SPEED_BUFF_MULT = 1.45)
            let buffMult = 1.0;
            if (f.characterId === 'unknown' && f.unknownPossessedTimer > 0)
                buffMult *= 1.15;
            if (f.progOptimizeTimer > 0)
                buffMult *= 1.2;
            else if (f.progAllyOptimizeTimer > 0)
                buffMult *= 1.1;
            if (f.characterId === 'cattia' && f.cattiaInSecondCat)
                buffMult *= 1.2;
            if (f.characterId === 'bowler' && f.bowlerInMyLane)
                buffMult *= 1.15;
            if (f.characterId === 'chronos' && f.chronosInTimeDominion)
                buffMult *= 1.2;
            if (f.characterId === 'animation') {
                const tier = getAnimFrameTier(f.animFrameGauge);
                if (tier === 60)
                    buffMult *= 1.12;
                else if (tier === 12)
                    buffMult *= 0.97;
                if (f.animOverdriveTimer > 0)
                    buffMult *= 1.15;
            }
            if (f.characterId === 'musician' && f.musicBpm === 180)
                buffMult *= 1.15;
            // BLOCK TITAN broken legs: -40% movement speed until repaired
            if (f.characterId === 'construction' && f.constTitanTimer > 0 && f.constTitanParts.legs.broken) {
                buffMult *= 0.6;
            }
            // Ally inside MUSICIAN LIVE STAGE gains +10% move speed; AQUARIUM Water Stream gives +30% to self/allies & gentle push to enemies
            let streamPushX = 0;
            let streamPushZ = 0;
            for (const lz of this.zones) {
                if (lz.kind === 'music_stage') {
                    const zOwner = this.fighters.find((ft) => ft.id === lz.ownerId);
                    if ((!zOwner || zOwner.team === f.team) && Math.hypot(f.x - lz.x, f.z - lz.z) <= lz.radius) {
                        buffMult *= 1.1;
                    }
                }
                else if (lz.kind === 'aquarium_stream') {
                    const hw = (lz.width ?? 3.0) * 0.5 + f.radius * 0.5;
                    const hd = (lz.depth ?? 12.0) * 0.5 + f.radius * 0.5;
                    const relX = f.x - lz.x;
                    const relZ = f.z - lz.z;
                    const along = relX * lz.dirX + relZ * lz.dirZ;
                    const across = -lz.dirZ * relX + lz.dirX * relZ;
                    if (Math.abs(along) <= hd && Math.abs(across) <= hw) {
                        const zOwner = this.fighters.find((ft) => ft.id === lz.ownerId);
                        if (!zOwner || zOwner.id === f.id || zOwner.team === f.team) {
                            buffMult *= 1.3;
                        }
                        else {
                            // Gentle push along stream direction (walkable against, never pushes through walls due to resolveFighterCollisions)
                            streamPushX += lz.dirX * 3.6;
                            streamPushZ += lz.dirZ * 3.6;
                        }
                    }
                }
            }
            if (f.resonanceKind === 'opening_op' && f.resonanceBuffTimer > 0)
                buffMult *= 1.15;
            if (f.speedBuffTimer > 0 || inGameWorld)
                buffMult *= 1.25;
            if (onTrack)
                buffMult *= f.imaginationReleased && f.weaponId === 'railway' ? 1.42 : 1.28;
            else if (f.imaginationReleased && f.weaponId === 'railway')
                buffMult *= 1.15;
            if (f.characterId === 'rail' && !onTrack && f.passiveBuffTimer > 0) {
                buffMult *= 1.15;
            }
            if (f.slimeInPool)
                buffMult *= 1.28;
            buffMult = Math.min(exports.MAX_MOVE_SPEED_BUFF_MULT, buffMult);
            // Compute slows WITHOUT unlimited stacking: take the strongest active slow, floored at MIN_SLOW_SPEED_MULT (0.50)
            let slowMult = 1.0;
            if (f.isCharging)
                slowMult = Math.min(slowMult, 0.62);
            if (f.rangedAttackSlowTimer > 0)
                slowMult = Math.min(slowMult, exports.RANGED_ATTACK_SLOW_MULT);
            if (f.attackRecoveryTimer > 0)
                slowMult = Math.min(slowMult, isMeleeChar ? 0.88 : 0.72);
            if (f.universalParryRecoveryTimer > 0)
                slowMult = Math.min(slowMult, 0.45);
            if (f.universalParryTimer > 0)
                slowMult = Math.min(slowMult, 0.5);
            if (f.parryTimer > 0 || f.nullShieldTimer > 0)
                slowMult = Math.min(slowMult, 0.68);
            if (f.slowTimer > 0)
                slowMult = Math.min(slowMult, f.slowFactor);
            if (f.inDreamLeakZone)
                slowMult = Math.min(slowMult, 0.75);
            if (f.chronosSlowedByDominion)
                slowMult = Math.min(slowMult, 0.75);
            if (f.slimePoolSlowed)
                slowMult = Math.min(slowMult, 0.72);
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
            slowMult = Math.max(exports.MIN_SLOW_SPEED_MULT, slowMult);
            const speed = baseSpeed * buffMult * slowMult;
            const targetVx = mx * speed + streamPushX;
            const targetVz = mz * speed + streamPushZ;
            const accel = 16.0;
            f.vx += (targetVx - f.vx) * Math.min(1, accel * dt);
            f.vz += (targetVz - f.vz) * Math.min(1, accel * dt);
            const lockedByParryRecovery = f.universalParryRecoveryTimer > 0;
            const unknownPossessed = f.characterId === 'unknown' && f.unknownPossessedTimer > 0;
            // Universal Parry Shield (Right-click / dedicated button)
            if (!lockedByParryRecovery &&
                inp.parryPressed &&
                f.universalParryCooldown <= 0 &&
                f.universalParryTimer <= 0) {
                f.universalParryTimer = exports.UNIVERSAL_PARRY_WINDOW;
                f.universalParryCooldown = exports.UNIVERSAL_PARRY_COOLDOWN;
                f.universalParryTriggered = false;
                f.isCharging = false;
                f.chargeTimer = 0;
            }
            // Dash / Dodge (never resets nextAttackAllowedTime!; blocked by DASH.exe seal)
            else if (!lockedByParryRecovery && f.sealDashTimer <= 0 && inp.dashPressed && f.dashCooldown <= 0) {
                const dx = mLen > 0.1 ? mx / mLen : f.facingX;
                const dz = mLen > 0.1 ? mz / mLen : f.facingZ;
                f.dashDirX = dx;
                f.dashDirZ = dz;
                f.dashTimer = DASH_DURATION;
                f.dashCooldown = DASH_COOLDOWN;
                f.invulnTimer = Math.max(f.invulnTimer, 0.24);
                f.isCharging = false;
                f.chargeTimer = 0;
                if (f.characterId === 'rail') {
                    f.passiveBuffTimer = 2.2;
                    f.passiveReady = true;
                }
                else if (f.characterId === 'cattia') {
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
            // Ultimate (R)
            else if (inp.ultPressed && this.canUseUlt(f)) {
                this.executeUltimate(f);
            }
            // Skill 1 (Q)
            else if (inp.skill1Pressed && this.canUseSkill1(f)) {
                this.executeSkill1(f);
            }
            // Skill 2 (E)
            else if (inp.skill2Pressed && this.canUseSkill2(f)) {
                this.executeSkill2(f);
            }
            // Normal / Charge attack (Left Click / Hold; blocked by ATTACK.exe seal)
            else if (!lockedByParryRecovery && f.universalParryTimer <= 0 && f.sealAttackTimer <= 0) {
                this.handleNormalAndChargeAttack(f, inp.attackHeld, dt);
            }
        }
        // Integrate vertical jump physics (from GAME WORLD jump pads or NULL wing flight or Gravity Bug)
        if (f.y > 0 || f.vy !== 0) {
            f.y += f.vy * dt;
            f.vy -= GRAVITY * dt;
            if (f.y <= 0) {
                f.y = 0;
                f.vy = 0;
            }
        }
        // Integrate horizontal movement & collide with arena/obstacles/walls
        f.x += f.vx * dt;
        f.z += f.vz * dt;
        this.resolveFighterCollisions(f, f.nullWingTimer > 0);
    }
    handleNormalAndChargeAttack(f, attackHeld, dt) {
        const wDef = weapons_1.WEAPONS[f.weaponId];
        const isUnknownPossessed = f.characterId === 'unknown' && f.unknownPossessedTimer > 0;
        const normalCost = isUnknownPossessed ? 3 : getProgImagCost(f, wDef.combat.normalImagination);
        const chargeCost = isUnknownPossessed ? 12 : getProgImagCost(f, wDef.combat.chargeImagination);
        const canAttackNow = this.elapsed >= f.nextAttackAllowedTime;
        if (attackHeld) {
            if (!f.wasAttackHeld && canAttackNow) {
                f.isCharging = true;
                f.chargeTimer = 0;
            }
            else if (f.isCharging) {
                f.chargeTimer += dt;
            }
        }
        else if (f.wasAttackHeld && f.isCharging) {
            if (canAttackNow && f.chargeTimer >= wDef.combat.chargeTime && f.imagination >= chargeCost) {
                this.executeChargeAttack(f);
            }
            else if (canAttackNow && f.imagination >= normalCost) {
                this.executeNormalAttack(f);
            }
            f.isCharging = false;
            f.chargeTimer = 0;
        }
        if (attackHeld && !f.isCharging && canAttackNow && f.imagination >= normalCost) {
            f.isCharging = true;
            f.chargeTimer = 0;
        }
        f.wasAttackHeld = attackHeld;
    }
    executeNormalAttack(f) {
        // Hard server/simulation-side attack interval gate (cannot be bypassed by input spam, dash, skills, or FPS)
        if (this.elapsed < f.nextAttackAllowedTime)
            return;
        const w = weapons_1.WEAPONS[f.weaponId];
        const rel = f.imaginationReleased;
        const isUnknownPossessed = f.characterId === 'unknown' && f.unknownPossessedTimer > 0;
        const isPurePhysical = f.characterId === 'unknown' && !isUnknownPossessed;
        const usesCommonFatigue = !isPurePhysical && f.characterId !== 'null';
        const isRanged = isRangedNormalAttack(f);
        // Common Imagination Fatigue (100% -> 100% -> 90% -> 80% -> 70%, never applied to UNKNOWN pure physical or NULL)
        let fatigueMult = 1.0;
        if (usesCommonFatigue) {
            fatigueMult = getCommonFatigueMultiplier(f.normalFatigueStacks);
            f.normalFatigueStacks = Math.min(4, Math.floor(f.normalFatigueStacks) + 1);
            f.normalFatigueIdleTimer = 0;
        }
        const rangedDmgMult = isRanged ? exports.RANGED_NORMAL_DMG_MULT : 1.0;
        const rangedSpdMult = isRanged ? exports.RANGED_NORMAL_SPEED_MULT : 1.0;
        const rangedRangeMult = isRanged ? exports.RANGED_NORMAL_RANGE_MULT : 1.0;
        const totalDmgMult = fatigueMult * rangedDmgMult;
        // Determine combo finisher post-combo interval bonus for 3-hit melee combos
        let postComboBonus = 0;
        if (f.weaponId === 'enigma' && f.unknownComboStep % 3 === 2)
            postComboBonus = 0.1;
        else if (f.weaponId === 'glasses' && f.editorComboStep % 3 === 2)
            postComboBonus = 0.08;
        else if (f.weaponId === 'catheadband' && f.cattiaComboStep % 3 === 2)
            postComboBonus = 0.1;
        // Immediately set nextAttackAllowedTime on trigger (never wait for animation end!)
        const interval = computeNormalAttackInterval(f, postComboBonus);
        f.nextAttackAllowedTime = this.elapsed + interval;
        f.attackCooldown = interval;
        const normalImagCost = isUnknownPossessed ? 3 : getProgImagCost(f, w.combat.normalImagination);
        f.imagination = Math.max(0, f.imagination - normalImagCost);
        const optMult = f.progOptimizeTimer > 0 ? 1.25 : f.progAllyOptimizeTimer > 0 ? 1.125 : 1.0;
        const animSpd = f.characterId === 'editor'
            ? Math.min(exports.MAX_EDITOR_ATTACK_SPEED_MULT, getEditorPitchMultiplier(f.editorPitchStep) * (f.editorInStudio ? 1.15 : 1.0) * optMult)
            : Math.min(exports.MAX_STANDARD_ATTACK_SPEED_MULT, optMult);
        f.attackAnimTimer = Math.max(0.11, 0.22 / animSpd);
        f.attackRecoveryTimer = Math.max(0.06, (rel ? 0.18 : 0.13) / animSpd);
        if (isRanged) {
            // Ranged normal attacks apply -30% move speed during firing AND for 0.3s afterward
            f.rangedAttackSlowTimer = Math.max(f.rangedAttackSlowTimer, f.attackAnimTimer + exports.RANGED_POST_ATTACK_SLOW_SEC);
        }
        f.combatLockTimer = Math.max(f.combatLockTimer, 2.2);
        const attackId = `atk_${this.nextAttackId++}`;
        const baseAngle = Math.atan2(f.facingZ, f.facingX);
        // Record last normal attack for CLICK COPY (never copies Ults, Releases, Passives, or copied attacks)
        const projKindMap = {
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
            damage: w.combat.normalDamage,
            speed: isRanged ? 24 : 0,
            range: isRanged ? 15.0 : 4.0,
            kind: recKind,
            color: w.colorHex,
        };
        switch (f.weaponId) {
            case 'phone': {
                if (rel) {
                    // Released PHONE: 3-way multi-directional digital shots
                    const dmg = Math.max(2, Math.round(w.combat.normalDamage * 0.85 * totalDmgMult));
                    for (let bi = 0; bi < 3; bi++) {
                        const off = (bi - 1) * 0.18;
                        const a = baseAngle + off;
                        this.spawnProjectile(f, 'digital_burst', Math.cos(a), Math.sin(a), 25 * rangedSpdMult, 0.36, dmg, 5.0, 0.85 * rangedRangeMult, false, true, 0x7dd3fc, `${attackId}_${bi}`, false, 0, { deflectable: true, applyOptimalRange: true });
                    }
                }
                else {
                    const dmg = Math.max(2, Math.round(w.combat.normalDamage * totalDmgMult));
                    this.spawnProjectile(f, 'digital', f.facingX, f.facingZ, 24 * rangedSpdMult, 0.36, dmg, 5.5, 0.85 * rangedRangeMult, false, true, w.colorHex, attackId, false, 0, { deflectable: true, applyOptimalRange: true });
                }
                break;
            }
            case 'umbrella': {
                const dmg = Math.max(4, Math.round(w.combat.normalDamage * fatigueMult));
                this.applySafeForwardLunge(f, 0.42);
                this.performMeleeArc(f, 3.55, 1.45, dmg, 9.5, w.colorHex, false, attackId, 'normal', 0, false, true);
                if (rel) {
                    // Released UMBRELLA: adds a piercing water-pressure slash wave!
                    this.spawnProjectile(f, 'water_wave', f.facingX, f.facingZ, 22, 0.95, Math.max(4, Math.round(13 * fatigueMult)), 8.5, 0.52, true, true, 0x38bdf8, `${attackId}_w`, false, 0, { deflectable: false });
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
                }
                else {
                    // Normal STOP SIGN: heavy strike + brief slow
                    const dmg = Math.max(6, Math.round(w.combat.normalDamage * fatigueMult));
                    this.performMeleeArc(f, 4.2, 1.95, dmg, 14.5, w.colorHex, false, attackId, 'normal', 0.9, false, true);
                }
                break;
            }
            case 'paintbrush': {
                const dmg = Math.max(2, Math.round(w.combat.normalDamage * totalDmgMult));
                this.spawnProjectile(f, 'ink', f.facingX, f.facingZ, 21 * rangedSpdMult, 0.44, dmg, 6.0, 0.9 * rangedRangeMult, false, true, w.colorHex, attackId, false, 0, { deflectable: true, applyOptimalRange: true });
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
                const speed = (onTrack ? 28 : 20) * (railBoosted && !onTrack ? 1.2 : 1.0) * rangedSpdMult;
                const dmg = Math.max(3, Math.round((onTrack ? w.combat.normalDamage + 6 : w.combat.normalDamage) * (railBoosted && !onTrack ? 1.25 : 1.0) * totalDmgMult));
                const shotColor = railBoosted ? 0xfef08a : w.colorHex;
                if (railBoosted && !onTrack) {
                    f.passiveReady = false;
                    f.passiveBuffTimer = 0;
                }
                if (rel) {
                    // Released RAILWAY: summons a 3-car linked train consist!
                    for (let car = 0; car < 3; car++) {
                        this.spawnProjectile(f, 'train_mini', f.facingX, f.facingZ, speed + 3.5, 0.58, Math.max(2, Math.round(dmg * 0.72)), 9.5, 1.2 * rangedRangeMult, false, true, car === 0 ? 0xfde047 : shotColor, `${attackId}_c${car}`, false, car * 1.45, { deflectable: true, applyOptimalRange: true });
                    }
                }
                else {
                    this.spawnProjectile(f, 'train_mini', f.facingX, f.facingZ, speed, 0.55, dmg, 9.0, 1.15 * rangedRangeMult, false, true, shotColor, attackId, false, 0, { deflectable: true, applyOptimalRange: true });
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
                }
                else {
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
                }
                else if (f.nullForm === 'shot') {
                    const mult = this.consumeNullFatigue(f, 'shot');
                    f.nullManifestKind = 'shot';
                    f.nullManifestTimer = 0.36;
                    const dmg = Math.max(3, Math.round(16 * mult * rangedDmgMult));
                    const life = 0.85 * rangedRangeMult * (0.35 + 0.65 * mult);
                    this.spawnProjectile(f, 'null_shot', f.facingX, f.facingZ, 24 * rangedSpdMult, 0.44, dmg, 6.0, life, false, true, 0xf8fafc, attackId, false, 0, { cracked: mult <= 0.4, deflectable: true, applyOptimalRange: true });
                }
                else {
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
                const bounces = rel ? 3 : 2;
                const dmg = Math.max(3, Math.round(w.combat.normalDamage * totalDmgMult));
                this.spawnProjectile(f, 'prism_beam', f.facingX, f.facingZ, 28 * rangedSpdMult, 0.36, dmg, 5.5, 0.85 * rangedRangeMult, false, true, 0xe2e8f0, attackId, false, 0, { bouncesLeft: bounces, reflectedCloneIds: new Set(), isMimic: false, deflectable: true, applyOptimalRange: true });
                // Queue delayed mimic attack ONLY when clone's independent attackCooldown is ready (max 1 queued, no infinite replication!)
                const mimicDmg = Math.max(3, Math.round(dmg * 0.4));
                const mimicDelay = rel ? 0.18 : 0.34;
                for (const s of this.summons) {
                    if (s.ownerId === f.id && s.kind === 'mirror_clone' && !s.isUltClone) {
                        if (!s.mimicQueue)
                            s.mimicQueue = [];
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
                this.spawnProjectile(f, 'code_shot', f.facingX, f.facingZ, shotSpd, 0.36, shotDmg, 4.5, 0.78 * rangedRangeMult, false, true, 0xa3e635, `${attackId}_b2`, false, 0, { deflectable: true, applyOptimalRange: true });
                f.progBurstLeft = 2;
                f.progBurstTimer = 0.085;
                f.progBurstDirX = f.facingX;
                f.progBurstDirZ = f.facingZ;
                f.progBurstAttackId = attackId;
                if (f.isPlayer && Math.random() < 0.16) {
                    if (Math.random() < 0.5) {
                        this.emitCustomBanter(f, '「実行！」', '「テストした？」', '#a3e635', false);
                    }
                    else {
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
                const hitsLanded = this.performMeleeArc(f, range, arc, dmg, kb, step === 2 ? 0xf43f5e : 0xa855f7, step === 2, attackId, step === 2 ? 'normal' : 'light', 0, false, true);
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
                const hitsLanded = this.performMeleeArc(f, range, arc, dmg, kb, clawCol, step === 2, attackId, bondCoop ? 'heavy' : step === 2 ? 'normal' : 'light', 0, false, true);
                this.emit('cattia_sfx', { kind: 'scratch', step, isPlayer: f.isPlayer });
                if (bondCoop) {
                    // Passive 「猫との絆」 100% MAX: Luna joins in for a powerful cooperative cross-claw finisher + spirit claw wave!
                    f.cattiaMood = 'fierce';
                    f.cattiaSoulWord = 'いっしょににゃあっ！！';
                    f.cattiaSoulWordTimer = 2.2;
                    f.skillGlowTimer = Math.max(f.skillGlowTimer, 0.75);
                    if (f.isPlayer)
                        this.cameraShake = Math.max(this.cameraShake, 0.18);
                    this.performMeleeArc(f, range + 0.7, 2.4, Math.max(12, Math.round(24 * fatigueMult)), 12.5, 0xfef08a, true, `${attackId}_bond`, 'heavy', 0, false, false);
                    this.spawnProjectile(f, 'cat_claw_wave', f.facingX, f.facingZ, 25.0, 0.55, Math.max(8, Math.round(14 * fatigueMult)), 7.0, 0.48, true, true, 0xfef08a, `${attackId}_bondwave`, false);
                    this.emit('cattia_sfx', { kind: 'meow', pitch: 1.15, isPlayer: f.isPlayer });
                }
                else if (step === 2 && hitsLanded > 0) {
                    // 3-hit normal attack combo completion builds Bond with Luna
                    this.addCattiaBond(f, 25);
                }
                // Passive じゃれる (Playful): 3-hit combo success triggers bonus cat-paw follow-up (4s internal CD)
                if (!bondCoop && step === 2 && hitsLanded > 0 && f.cattiaPlayfulCd <= 0) {
                    f.cattiaPlayfulCd = 4.0;
                    f.cattiaSoulWord = 'じゃれちゃう♪';
                    f.cattiaSoulWordTimer = 1.4;
                    this.performMeleeArc(f, range + 0.4, 1.9, inDomain ? 12 : 8, 5.0, 0xe0f2fe, false, `${attackId}_play`, 'light', 0, false, false);
                }
                // SECOND CAT (空想解放) or NINE LIVES (必殺技): cat-claw wave gated by cattiaWaveCd (0.9s) to prevent infinite follow-up combos!
                const ultActive = this.isUltActive(f);
                if ((inDomain || ultActive) && f.cattiaWaveCd <= 0) {
                    f.cattiaWaveCd = 0.9;
                    const waveDmg = Math.max(3, Math.round(((ultActive ? 10 : 7) + (inDomain && ultActive ? 4 : 0)) * fatigueMult));
                    this.spawnProjectile(f, 'cat_claw_wave', f.facingX, f.facingZ, 23.0, 0.48, waveDmg, 4.5, 0.38, true, true, ultActive ? 0xfef3c7 : 0x93c5fd, `${attackId}_soul`, false, 0, { noUltCharge: true, deflectable: false });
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
                const hits = this.performMeleeArc(f, range, arc, dmg, kb, od ? 0xfef08a : 0xfacc15, step === 2 || od, attackId, step === 2 ? 'normal' : 'light', 0, false, true);
                this.emit('creative_sfx', { kind: 'anim_flip', isPlayer: f.isPlayer });
                // Passive 「作画枚数」: builds gauge on hit
                if (hits > 0) {
                    f.animFrameGauge = Math.min(100, f.animFrameGauge + 14);
                }
                // ANIMATION OVERDRIVE: hand-drawn follow-up VFX + light bonus slash
                if (od && hits > 0) {
                    this.performMeleeArc(f, range + 0.35, arc, Math.max(3, Math.round(dmg * 0.22)), 3.0, 0xffffff, false, `${attackId}_od`, 'light', 0, false, false);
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
                        this.performMeleeArc(f, range + 0.6, 2.2, f.resonanceKind === 'god_mad' ? 10 : 12, 5.5, f.resonanceKind === 'god_mad' ? 0xa855f7 : 0x22d3ee, true, `${attackId}_res`, 'light', 0, false, false);
                    }
                }
                break;
            }
            case 'headphones': {
                // MUSICIAN Normal Attack: 「NOTE」 — rhythm-judged note projectile (PERFECT 120%, GOOD 110%, NORMAL 100%)
                const beat = evaluateMusicBeat(this.elapsed, f.musicBpm, f.musicInLiveStage);
                f.musicLastRating = beat.rating;
                f.musicLastRatingTimer = 1.1;
                // Lightweight cap: max 10 active note projectiles per musician
                const ownNotes = this.projectiles.filter((p) => p.ownerId === f.id && p.kind === 'music_note');
                if (ownNotes.length >= 10) {
                    const oldestIdx = this.projectiles.indexOf(ownNotes[0]);
                    if (oldestIdx >= 0)
                        this.projectiles.splice(oldestIdx, 1);
                }
                const stageBonus = f.musicInLiveStage ? 1.1 : 1.0;
                const dmg = Math.max(5, Math.round(w.combat.normalDamage * beat.mult * stageBonus * exports.RANGED_NORMAL_DMG_MULT * fatigueMult));
                const col = beat.rating === 'PERFECT' ? 0x22d3ee : beat.rating === 'GOOD' ? 0xc084fc : 0xa855f7;
                this.spawnProjectile(f, 'music_note', f.facingX, f.facingZ, 23.5 * exports.RANGED_NORMAL_SPEED_MULT, 0.95 * exports.RANGED_NORMAL_RANGE_MULT, dmg, beat.rating === 'PERFECT' ? 7.5 : 4.5, beat.rating === 'PERFECT' ? 0.48 : 0.4, false, true, col, attackId, false, 0, { applyOptimalRange: true, beatRating: beat.rating });
                this.emit('creative_sfx', { kind: 'music_note', rating: beat.rating, isPlayer: f.isPlayer });
                break;
            }
            case 'blocks': {
                // CONSTRUCTION Normal Attack: 「BLOCK HAMMER」 (or Giant Block Fist in BLOCK TITAN; -50% dmg if rightArm broken)
                const inTitan = f.constTitanTimer > 0;
                const range = inTitan ? 5.4 : 4.2;
                const arc = inTitan ? 2.2 : 1.9;
                const baseDmg = inTitan ? (f.constTitanParts.rightArm.broken ? 16 : 32) : w.combat.normalDamage;
                const dmg = Math.max(6, Math.round(baseDmg * fatigueMult));
                const kb = inTitan ? 14.0 : 10.5;
                this.applySafeForwardLunge(f, inTitan ? 0.45 : 0.3);
                this.performMeleeArc(f, range, arc, dmg, kb, inTitan ? 0xfacc15 : 0xf97316, true, attackId, inTitan ? 'heavy' : 'normal', 0, false, true);
                this.emit('creative_sfx', { kind: 'block_place', isPlayer: f.isPlayer });
                break;
            }
            case 'bowling': {
                // BOWLER Normal Attack: 「ローリングボール — ROLLING BALL」
                // Strict 1.2s min interval shared between point-blank melee swing and rolling ball!
                const hasPointBlankEnemy = this.fighters.some((other) => other.alive && other.id !== f.id && other.team !== f.team && Math.hypot(other.x - f.x, other.z - f.z) <= 2.65);
                const isTurkey = f.bowlerNextBonus === 'turkey';
                const isStrike = f.bowlerNextBonus === 'strike';
                const inLane = f.bowlerInMyLane;
                const baseDmg = w.combat.normalDamage * (isTurkey ? 1.4 : isStrike ? 1.3 : 1.0) * (inLane ? 1.15 : 1.0);
                const finalDmg = Math.max(8, Math.round(baseDmg * fatigueMult));
                if (hasPointBlankEnemy && !isTurkey) {
                    // Point-blank melee bowling ball swing (shares the exact 1.2s interval!)
                    if (isStrike)
                        f.bowlerNextBonus = 'none';
                    this.performMeleeArc(f, 3.2, 1.85, finalDmg, 11.5, 0xef4444, true, attackId, 'heavy', 0, false, true);
                    this.emit('time_strike_sfx', { kind: 'bowling_roll', isPlayer: f.isPlayer });
                }
                else {
                    // Rolling bowling ball: slower than standard ranged, pierces up to 3 enemies (-20% dmg per pierce)
                    if (isTurkey) {
                        f.bowlerNextBonus = 'none';
                        f.bowlerStrikeStreak = 0;
                    }
                    else if (isStrike) {
                        f.bowlerNextBonus = 'none';
                    }
                    const hasPins = this.getBowlerPinCount(f.id) > 0;
                    if (hasPins) {
                        this.registerBowlerFrameThrow(f);
                    }
                    const speed = (isTurkey ? 15.0 : 13.5) * (inLane ? 1.3 : 1.0);
                    const radius = isTurkey ? 1.15 : 0.62;
                    const kb = isTurkey ? 15.5 : 9.0;
                    const bounces = inLane ? 2 : f.resonanceKind === 'custom_alley' && f.resonanceBuffTimer > 0 ? 2 : 0;
                    const col = isTurkey ? 0xfacc15 : isStrike ? 0xf97316 : 0xef4444;
                    this.spawnProjectile(f, isTurkey ? 'bowling_giant' : 'bowling_ball', f.facingX, f.facingZ, speed, radius, finalDmg, kb, 1.65, true, true, col, attackId, false, 0, {
                        maxPierceHits: 3,
                        pierceDmgDecay: 0.8,
                        bouncesLeft: bounces,
                        wallBounceable: bounces > 0,
                        isBowlerFrameThrow: hasPins,
                        isBowlerTurkey: isTurkey,
                        perEnemyHitCooldown: {},
                        spinAngle: 0,
                    });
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
                const midnightReady = f.chronosClockHours >= 12;
                const hitCount = this.performMeleeArc(f, range, arc, dmg, kb, midnightReady ? 0xfef08a : col, step === 0 || midnightReady, attackId, step === 0 || midnightReady ? 'heavy' : step === 1 ? 'normal' : 'light', 0, false, true);
                // Passive 「12時の鐘 — MIDNIGHT BELL」: +1 hour per normal attack that hits >=1 enemy (max +1 per attack)
                if (midnightReady) {
                    this.triggerChronosMidnightBell(f, attackId);
                }
                else if (hitCount > 0) {
                    f.chronosClockHours = Math.min(12, f.chronosClockHours + 1);
                    if (f.chronosClockHours >= 12 && f.isPlayer) {
                        this.emit('time_strike_sfx', { kind: 'midnight_bell', isPlayer: true });
                    }
                }
                this.emit('time_strike_sfx', { kind: 'clock_tick', handStep: step, isPlayer: f.isPlayer });
                f.chronosHandStep = ((step + 1) % 3);
                break;
            }
            case 'fishbowl': {
                // AQUARIUM Normal Attack: 「アクアショット」 — 11 dmg mid-range water projectile, 0.40s interval
                const dmg = Math.max(3, Math.round(w.combat.normalDamage * totalDmgMult));
                this.spawnProjectile(f, 'aqua_shot', f.facingX, f.facingZ, 22 * rangedSpdMult, 0.42, dmg, 5.0, 0.48 * rangedRangeMult, false, true, 0x38bdf8, attackId, false, 0, { deflectable: true, applyOptimalRange: true });
                break;
            }
            case 'toolbox': {
                // CRUSHER Normal Attack: 「巨大スパナ」 — heavy melee fan (0.95s), 2x dmg vs buildings/machines (walls, turrets, windows, BLOCK TITAN)
                const dmg = Math.max(6, Math.round(w.combat.normalDamage * fatigueMult));
                this.applySafeForwardLunge(f, 0.35);
                this.performMeleeArc(f, 4.3, 1.95, dmg, 11.0, 0xfacc15, true, attackId, 'heavy', 0, false, true);
                // Also damage enemy jumpPads and CONSTRUCTION shelters in melee fan!
                this.damageCrusherDeployablesInArc(f, 4.3, 1.95, Math.round(dmg * 2.0 * (f.imaginationReleased ? 1.35 : 1.0)));
                break;
            }
            case 'chemkit': {
                // CHEMIST Normal Attack: 「カラーフラスコ」 — colored mid-range reagent flask leaving a chem_trace puddle on impact!
                const palette = ['red', 'blue', 'green'];
                const chemKind = f.chemFormula[0] ?? palette[f.chemLastColorIdx % 3];
                f.chemLastColorIdx = (f.chemLastColorIdx + 1) % 3;
                const col = this.getChemColor(chemKind);
                const dmg = Math.max(4, Math.round(w.combat.normalDamage * totalDmgMult * (f.chemInLab ? 1.2 : 1.0)));
                this.spawnProjectile(f, 'chem_flask', f.facingX, f.facingZ, 21.5 * rangedSpdMult, 0.44, dmg, 4.5, 0.56 * rangedRangeMult, false, true, col, attackId, false, 0, { deflectable: true, applyOptimalRange: true, chemKind });
                break;
            }
            case 'toymousetrap': {
                // MOUSETRAP Normal Attack: 「ミニネズミ捕り投げ」
                const mindMult = 1 + f.mousetrapMindStacks * 0.06;
                const dmg = Math.max(4, Math.round(w.combat.normalDamage * totalDmgMult * mindMult));
                this.spawnProjectile(f, 'mousetrap_snap', f.facingX, f.facingZ, 21.5 * rangedSpdMult, 0.42, dmg, 4.5, 0.56 * rangedRangeMult, false, true, 0xf59e0b, attackId, false, 0, { deflectable: true, applyOptimalRange: true });
                break;
            }
            case 'redbutton': {
                // SWITCH Normal Attack: 「スイッチ弾」
                const dmg = Math.max(4, Math.round(w.combat.normalDamage * totalDmgMult));
                this.spawnProjectile(f, 'switch_bolt', f.facingX, f.facingZ, 22.0 * rangedSpdMult, 0.42, dmg, 4.5, 0.56 * rangedRangeMult, false, true, 0xef4444, attackId, false, 0, { deflectable: true, applyOptimalRange: true });
                // SWITCH AND-gate in からくり実験室: attacking while an enemy is near a linked device triggers overcharged pulse!
                if (f.imaginationReleased && f.switchLogicGate === 'AND') {
                    const enemyNearDev = this.zones.some((z) => z.ownerId === f.id &&
                        z.kind === 'switch_device' &&
                        z.switchLinked &&
                        this.fighters.some((e) => e.alive && e.team !== f.team && Math.hypot(e.x - z.x, e.z - z.z) <= z.radius + 1.8));
                    if (enemyNearDev)
                        this.triggerAllSwitchDevices(f, 1.35);
                }
                break;
            }
            case 'slimejar': {
                // SLIME Normal Attack: 「スライムスラップ」 — stretchy close-mid slime arm applying +1 粘着性!
                const dmg = Math.max(5, Math.round(w.combat.normalDamage * totalDmgMult));
                this.applySafeForwardLunge(f, 0.35);
                this.performMeleeArc(f, 4.8, 1.65, dmg, 5.5, 0x34d399, false, attackId, 'normal');
                for (const e of this.fighters) {
                    if (!e.alive || e.id === f.id || e.team === f.team)
                        continue;
                    if (e.recentHitAttackIds.has(attackId)) {
                        this.applySlimeStickyStack(e, 1);
                    }
                }
                break;
            }
            case 'blankcards': {
                // CARD MAKER Normal Attack: 「白紙カード投げ」 — grants 制作Pt on hit
                const dmg = Math.max(4, Math.round(w.combat.normalDamage * totalDmgMult));
                this.spawnProjectile(f, 'card_blank', f.facingX, f.facingZ, 22.5 * rangedSpdMult, 0.42, dmg, 4.2, 0.56 * rangedRangeMult, false, true, 0x6366f1, attackId, false, 0, { deflectable: true, applyOptimalRange: true });
                break;
            }
            case 'deckcase': {
                // DUELIST Normal Attack: 「カードエネルギー弾」
                const dmg = Math.max(4, Math.round(w.combat.normalDamage * totalDmgMult));
                this.spawnProjectile(f, 'duel_bolt', f.facingX, f.facingZ, 22.5 * rangedSpdMult, 0.42, dmg, 4.2, 0.56 * rangedRangeMult, false, true, 0xeab308, attackId, false, 0, { deflectable: true, applyOptimalRange: true });
                break;
            }
        }
    }
    executeChargeAttack(f) {
        if (this.elapsed < f.nextAttackAllowedTime)
            return;
        const w = weapons_1.WEAPONS[f.weaponId];
        const rel = f.imaginationReleased;
        const isRanged = isRangedNormalAttack(f);
        f.imagination = Math.max(0, f.imagination - getProgImagCost(f, w.combat.chargeImagination));
        const chargeInterval = computeNormalAttackInterval(f, rel ? 0.28 : 0.22);
        f.nextAttackAllowedTime = this.elapsed + chargeInterval;
        f.attackCooldown = chargeInterval;
        f.attackAnimTimer = 0.32;
        f.attackRecoveryTimer = rel ? 0.3 : 0.24;
        if (isRanged) {
            f.rangedAttackSlowTimer = Math.max(f.rangedAttackSlowTimer, f.attackAnimTimer + exports.RANGED_POST_ATTACK_SLOW_SEC);
        }
        f.skillGlowTimer = 0.45;
        f.combatLockTimer = Math.max(f.combatLockTimer, 2.5);
        const attackId = `chg_${this.nextAttackId++}`;
        const baseAngle = Math.atan2(f.facingZ, f.facingX);
        switch (f.weaponId) {
            case 'chemkit': {
                // CHEMIST Charge Attack: 「濃縮試薬」 — concentrated reagent orb bursting in 2.6m AoE + larger chem_trace
                const palette = ['red', 'blue', 'green'];
                const chemKind = f.chemFormula[0] ?? palette[f.chemLastColorIdx % 3];
                f.chemLastColorIdx = (f.chemLastColorIdx + 1) % 3;
                const col = this.getChemColor(chemKind);
                this.spawnProjectile(f, 'chem_heavy', f.facingX, f.facingZ, 18.5, 0.56, Math.round(w.combat.chargeDamage * (f.chemInLab ? 1.2 : 1.0)), 9.0, 0.58, false, true, col, attackId, false, 0, { deflectable: true, chemKind });
                break;
            }
            case 'toymousetrap': {
                // MOUSETRAP Charge Attack: 「ジャンボバネ捕り」 — heavy spring trap bursting in 2.2m AoE + slow
                const mindMult = 1 + f.mousetrapMindStacks * 0.06;
                this.spawnProjectile(f, 'mousetrap_heavy', f.facingX, f.facingZ, 19.0, 0.52, Math.round(w.combat.chargeDamage * mindMult), 9.0, 0.58, false, true, 0xf97316, attackId, false, 0, { deflectable: true, slowDuration: 1.2, slowFactor: 0.72 });
                break;
            }
            case 'redbutton': {
                // SWITCH Charge Attack: 「オーバーロードパルス」 — piercing cyan-red bolt that remotely triggers own devices it passes!
                this.spawnProjectile(f, 'switch_pulse', f.facingX, f.facingZ, 23.5, 0.54, w.combat.chargeDamage, 9.5, 0.58, true, true, 0x22d3ee, attackId, false, 0, { maxPierceHits: 2 });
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
                    if (!other.alive || other.id === f.id || other.team === f.team)
                        continue;
                    const dx = other.x - bx;
                    const dz = other.z - bz;
                    const d = Math.hypot(dx, dz);
                    if (d <= 3.2 + other.radius) {
                        const len = d || 1;
                        const landed = this.applyDamage(other, f, w.combat.chargeDamage, (dx / len) * 12.5, (dz / len) * 12.5, 0xf472b6, true, {
                            attackId,
                            hitStopTier: 'heavy',
                        });
                        if (landed)
                            this.applySlimeStickyStack(other, 1);
                    }
                }
                this.cameraShake = Math.max(this.cameraShake, 0.25);
                break;
            }
            case 'blankcards': {
                // CARD MAKER Charge Attack: 「試作品 — PROTOTYPE」 — unstable card orb with random element effect
                const elems = ['fire', 'water', 'electric', 'ice'];
                const el = elems[Math.floor(Math.random() * elems.length)];
                this.spawnProjectile(f, 'card_proto', f.facingX, f.facingZ, 20.0, 0.54, w.combat.chargeDamage, 9.0, 0.58, false, true, this.getCardElementColor(el), attackId, false, 0, { deflectable: true, cardElement: el, cardEffect: el === 'ice' ? 'slow' : 'knockback' });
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
                this.spawnProjectile(f, 'duel_sacrifice', f.facingX, f.facingZ, hasSac ? 25.0 : 21.0, hasSac ? 0.68 : 0.50, hasSac ? 36 : 22, hasSac ? 13.0 : 8.5, 0.60, hasSac, true, hasSac ? 0xdc2626 : 0xeab308, attackId, false, 0, { maxPierceHits: hasSac ? 3 : 1 });
                break;
            }
            case 'toolbox': {
                // CRUSHER Charge Attack: 「装甲破壊」 — giant drill thrust ignoring 50% enemy DR, 2x vs buildings/machines, high TITAN part dmg
                const structMult = f.imaginationReleased ? 2.7 : 2.0;
                this.spawnProjectile(f, 'crusher_drill', f.facingX, f.facingZ, 22.0, 0.92, w.combat.chargeDamage, 13.5, 0.34, true, false, 0xef4444, attackId, false, 0, { structDmgMult: structMult, armorPiercePct: 0.5, titanPartDmgMult: 1.8 });
                this.cameraShake = Math.max(this.cameraShake, 0.26);
                break;
            }
            case 'fishbowl': {
                // AQUARIUM Charge Attack: 「アクアバースト」 — 23 dmg water sphere bursting in 2.2m AoE (does NOT consume fish stacks)
                this.spawnProjectile(f, 'aqua_burst', f.facingX, f.facingZ, 18.5, 0.58, w.combat.chargeDamage, 9.5, 0.56, false, true, 0x38bdf8, attackId, false, 0, { deflectable: true });
                break;
            }
            case 'phone': {
                const offsets = rel ? [-0.32, -0.16, 0, 0.16, 0.32] : [-0.22, 0, 0.22];
                for (const offset of offsets) {
                    const a = baseAngle + offset;
                    this.spawnProjectile(f, 'digital_burst', Math.cos(a), Math.sin(a), 26, 0.44, w.combat.chargeDamage, 8.0, 0.9, true, true, 0x7dd3fc, attackId, false);
                }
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
                    this.spawnProjectile(f, 'ink', Math.cos(a), Math.sin(a), 20, 0.42, w.combat.chargeDamage, 6.5, 0.8, false, true, colors[i], attackId, false);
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
                this.spawnProjectile(f, 'train_express', f.facingX, f.facingZ, 28, 0.85, w.combat.chargeDamage, 14.0, 1.35, true, false, 0xfde047, attackId, false);
                break;
            }
            case 'enigma': {
                const possessed = f.unknownPossessedTimer > 0;
                if (possessed) {
                    f.imagination = Math.max(0, f.imagination - 12);
                    const nullMult = f.imaginationNullTimer > 0 ? 0.55 : 1.0;
                    this.performMeleeArc(f, 5.2, 2.4, Math.round(36 * nullMult), 22.0, 0xdc2626, true, attackId, 'heavy', 0, false);
                }
                else {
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
                }
                else if (f.nullForm === 'shot') {
                    const mult = this.consumeNullFatigue(f, 'shot');
                    f.nullManifestKind = 'shot';
                    f.nullManifestTimer = 0.45;
                    const life = 0.95 * (0.35 + 0.65 * mult);
                    this.spawnProjectile(f, 'null_shot', f.facingX, f.facingZ, 27, 0.62, Math.max(5, Math.round(26 * mult)), 10.0, life, true, true, 0xf8fafc, attackId, false, 0, { cracked: mult <= 0.4 });
                }
                else {
                    const mult = this.consumeNullFatigue(f, 'fist');
                    f.nullManifestKind = 'fist';
                    f.nullManifestTimer = 0.45;
                    this.performMeleeArc(f, 3.5, 1.6, Math.max(6, Math.round(34 * mult)), 19.0 * (0.5 + 0.5 * mult), 0xf8fafc, true, attackId, 'heavy');
                }
                break;
            }
            case 'handmirror': {
                const bounces = rel ? 3 : 2;
                this.spawnProjectile(f, 'prism_beam', f.facingX, f.facingZ, 30, 0.48, w.combat.chargeDamage, 9.0, 0.92, true, true, 0x38bdf8, attackId, false, 0, { bouncesLeft: bounces, reflectedCloneIds: new Set(), isMimic: false });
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
                    this.spawnProjectile(f, 'code_pierce', Math.cos(a), Math.sin(a), spd, 0.42, dmg, 7.5, 0.82, true, true, off === 0 ? 0x38bdf8 : 0xa3e635, attackId, false);
                }
                break;
            }
            case 'glasses': {
                const nullMult = f.imaginationNullTimer > 0 ? 0.55 : 1.0;
                const noGlasses = f.editorGlassesLostTimer > 0;
                const hits = this.performMeleeArc(f, noGlasses ? 2.6 : 4.9, 2.5, Math.max(6, Math.round(w.combat.chargeDamage * nullMult)), 14.5, 0xf43f5e, true, attackId, 'heavy');
                this.emit('editor_pitch_slash', { fighterId: f.id, isPlayer: f.isPlayer, pitchMult: 1.75 });
                if (hits > 0)
                    this.awardEditorEngagement(f, 1, 0);
                break;
            }
            case 'catheadband': {
                this.performMeleeArc(f, f.cattiaInSecondCat ? 4.8 : 4.3, 2.25, w.combat.chargeDamage, 12.0, 0x93c5fd, true, attackId, 'heavy');
                this.spawnProjectile(f, 'cat_claw_wave', f.facingX, f.facingZ, 24.0, 0.58, 14, 7.0, 0.42, true, true, 0xfef3c7, `${attackId}_w`, false);
                this.emit('cattia_sfx', { kind: 'scratch', step: 2, isPlayer: f.isPlayer });
                break;
            }
            case 'flipbook': {
                const od = f.animOverdriveTimer > 0;
                f.animSquashTimer = 0.34;
                const hits = this.performMeleeArc(f, 4.4 * (od ? 1.2 : 1.0), 2.25, Math.round(w.combat.chargeDamage * (od ? 1.2 : 1.0)), 13.0, 0xfacc15, true, attackId, 'heavy');
                if (hits > 0)
                    f.animFrameGauge = Math.min(100, f.animFrameGauge + 18);
                this.emit('creative_sfx', { kind: 'anim_flip', isPlayer: f.isPlayer });
                break;
            }
            case 'headphones': {
                const beat = evaluateMusicBeat(this.elapsed, f.musicBpm, f.musicInLiveStage);
                f.musicLastRating = beat.rating;
                f.musicLastRatingTimer = 1.1;
                const base = Math.atan2(f.facingZ, f.facingX);
                const dmg = Math.round((w.combat.chargeDamage * 0.55) * beat.mult);
                [-0.2, 0, 0.2].forEach((off, idx) => {
                    const a = base + off;
                    this.spawnProjectile(f, 'music_note', Math.cos(a), Math.sin(a), 24.0, 0.85, dmg, 6.5, 0.44, false, true, idx === 1 ? 0x22d3ee : 0xa855f7, `${attackId}_${idx}`, false, 0, { beatRating: beat.rating });
                });
                this.emit('creative_sfx', { kind: 'music_note', rating: beat.rating, isPlayer: f.isPlayer });
                break;
            }
            case 'blocks': {
                const inTitan = f.constTitanTimer > 0;
                this.performMeleeArc(f, inTitan ? 5.8 : 4.8, 2.35, inTitan ? 42 : w.combat.chargeDamage, 15.5, 0xf97316, true, attackId, 'heavy');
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
                }
                else if (isStrike) {
                    f.bowlerNextBonus = 'none';
                }
                const hasPins = this.getBowlerPinCount(f.id) > 0;
                if (hasPins)
                    this.registerBowlerFrameThrow(f);
                const speed = 15.0 * (inLane ? 1.3 : 1.0);
                const bounces = inLane ? 2 : f.resonanceKind === 'custom_alley' && f.resonanceBuffTimer > 0 ? 2 : 0;
                this.spawnProjectile(f, isTurkey ? 'bowling_giant' : 'bowling_ball', f.facingX, f.facingZ, speed, isTurkey ? 1.15 : 0.72, dmg, isTurkey ? 16.5 : 12.5, 1.75, true, true, isTurkey ? 0xfacc15 : 0xf97316, attackId, false, 0, {
                    maxPierceHits: 3,
                    pierceDmgDecay: 0.8,
                    bouncesLeft: bounces,
                    wallBounceable: bounces > 0,
                    isBowlerFrameThrow: hasPins,
                    isBowlerTurkey: isTurkey,
                    perEnemyHitCooldown: {},
                    spinAngle: 0,
                });
                this.emit('time_strike_sfx', { kind: 'bowling_roll', isPlayer: f.isPlayer });
                break;
            }
            case 'pocketwatch': {
                const step = f.chronosHandStep;
                const range = step === 0 ? 4.0 : step === 1 ? 4.8 : 5.6;
                const arc = step === 0 ? 1.9 : step === 1 ? 2.6 : 1.0;
                const midnightReady = f.chronosClockHours >= 12;
                const hitCount = this.performMeleeArc(f, range, arc, w.combat.chargeDamage, 13.0, 0xfacc15, true, attackId, 'heavy', 0, false, true);
                if (midnightReady) {
                    this.triggerChronosMidnightBell(f, attackId);
                }
                else if (hitCount > 0) {
                    f.chronosClockHours = Math.min(12, f.chronosClockHours + 1);
                }
                this.emit('time_strike_sfx', { kind: 'clock_tick', handStep: step, isPlayer: f.isPlayer });
                f.chronosHandStep = ((step + 1) % 3);
                break;
            }
        }
    }
    executeSkill1(f) {
        if (!this.canUseSkill1(f))
            return;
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
            }
            else {
                f.chemMenuTimer = 5.5;
                f.chemMixBuffer = [];
            }
            return;
        }
        const w = weapons_1.WEAPONS[f.weaponId];
        const rel = f.imaginationReleased;
        f.imagination = Math.max(0, f.imagination - getEffectiveImagCost(f, w.combat.skill1Imagination));
        // Duration skills lock via skill1PendingCd and start full CD after effect ends; instant skills lock CD immediately!
        const isDurationS1 = f.weaponId === 'umbrella' || f.weaponId === 'enigma' || f.weaponId === 'eraser' || f.weaponId === 'catheadband';
        if (isDurationS1) {
            f.skill1PendingCd = true;
            f.skill1Cooldown = 0;
        }
        else {
            f.skill1PendingCd = false;
            f.skill1Cooldown = Math.max(exports.MIN_SKILL_COOLDOWN, w.combat.skill1Cooldown);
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
            case 'phone': {
                // Game Sword Manifestation — released materializes wider dual-blade + energy wave!
                this.performMeleeArc(f, rel ? 6.4 : 5.4, rel ? 2.9 : 2.3, rel ? 34 : 30, 14.0, 0x38bdf8, true, attackId, 'heavy');
                if (rel) {
                    this.spawnProjectile(f, 'digital_burst', f.facingX, f.facingZ, 28, 0.85, 22, 12.0, 0.85, true, true, 0x38bdf8, attackId, false);
                }
                f.vx += f.facingX * 8;
                f.vz += f.facingZ * 8;
                break;
            }
            case 'umbrella': {
                // Open Umbrella Guard/Reflect Shield — longer-duration guard (distinct from Universal Parry)
                f.parryTimer = 1.55;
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
                const rad = rel ? 5.4 : 4.4;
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
                    if (!other.alive || other.id === f.id || other.team === f.team)
                        continue;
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
                // Paint a solid barrier wall in front (when auto-aiming, place cleanly between player and target)
                const wallDist = f.autoAimTargetDist !== null
                    ? Math.max(2.0, Math.min(5.5, f.autoAimTargetDist - 1.2))
                    : 3.8;
                const wx = this.clampArena(f.x + f.facingX * wallDist);
                const wz = this.clampArena(f.z + f.facingZ * wallDist);
                const angle = Math.atan2(f.facingX, f.facingZ);
                this.walls.push({
                    id: `wall_${this.nextEntityId++}`,
                    ownerId: f.id,
                    x: wx,
                    z: wz,
                    angle,
                    width: rel ? 6.0 : 4.8,
                    depth: 0.9,
                    hp: rel ? 95 : 75,
                    maxHp: rel ? 95 : 75,
                    life: 10.0,
                    maxLife: 10.0,
                    color: 0xc084fc,
                });
                break;
            }
            case 'railway': {
                // Place railway track segment forward (longer glowing track when released)
                const len = rel ? 16.0 : 11.0;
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
                if (this.tracks.length > 8)
                    this.tracks.shift();
                break;
            }
            case 'enigma': {
                // UNKNOWN Skill 1: 「空想上書き」 — Blue mini-cannon eroded by crimson-black soul -> piercing slow beam
                f.unknownCannonTimer = 0.28;
                f.unknownCannonDirX = f.facingX;
                f.unknownCannonDirZ = f.facingZ;
                f.unknownCannonEnhanced = f.unknownPossessedTimer > 0;
                if (f.isPlayer) {
                    if (f.unknownPossessedTimer > 0) {
                        this.emitCustomBanter(f, '', '「もっとぶっ壊せ！！上書きしてやるよ！！」', '#dc2626', true);
                    }
                    else {
                        this.emitCustomBanter(f, '「これくらいなら……」', '「そんな威力じゃ足りねぇよ！！」', '#3b82f6', true);
                    }
                }
                break;
            }
            case 'eraser': {
                // NULL Skill 1: 「空想盾」 — Frontal white shield (distinct from universal parry); timely guard emits shockwave
                const mult = this.consumeNullFatigue(f, 'shield');
                f.nullShieldMaxTimer = 1.6;
                f.nullShieldTimer = 1.6;
                f.nullShieldMaxHp = Math.max(14, Math.round(70 * mult));
                f.nullShieldHp = f.nullShieldMaxHp;
                f.nullManifestKind = 'shield';
                f.nullManifestTimer = 1.6;
                break;
            }
            case 'handmirror': {
                // MIRROR Skill 1: 「鏡像生成」 — Spawns 1 independent-HP mirror clone (8s) mimicking movement & normal attack
                const cloneDist = this.resolveCastDist(f, 5.8, 2.0, 7.5);
                const spawnPt = this.findSafePoint(f.x + f.facingX * cloneDist, f.z + f.facingZ * cloneDist, f.radius);
                // Replace oldest non-ult mirror clone if already active (clones never spawn clones)
                const existingIdx = this.summons.findIndex((s) => s.ownerId === f.id && s.kind === 'mirror_clone' && !s.isUltClone);
                if (existingIdx >= 0)
                    this.summons.splice(existingIdx, 1);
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
                    life: 8.0,
                    maxLife: 8.0,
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
                f.progChaos = Math.min(100, f.progChaos + 20);
                const mode = getProgBalanceMode(f.progChaos);
                const bugDist = this.resolveCastDist(f, 6.0, 1.5, 10.0);
                const bx = this.clampArena(f.x + f.facingX * bugDist);
                const bz = this.clampArena(f.z + f.facingZ * bugDist);
                // Cap max 2 simultaneous bug spaces per owner
                const myBugs = this.zones.filter((z) => z.ownerId === f.id && z.kind === 'bug_space');
                if (myBugs.length >= 2) {
                    const oldestIdx = this.zones.indexOf(myBugs[0]);
                    if (oldestIdx >= 0)
                        this.zones.splice(oldestIdx, 1);
                }
                this.zones.push({
                    id: `zone_${this.nextEntityId++}`,
                    ownerId: f.id,
                    kind: 'bug_space',
                    x: bx,
                    z: bz,
                    dirX: f.facingX,
                    dirZ: f.facingZ,
                    radius: 4.0,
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
                    if (idx >= 0)
                        this.zones.splice(idx, 1);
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
                    if (!s || s.ownerId === f.id)
                        continue;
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
                    life: 6.0,
                    maxLife: 6.0,
                    tickTimer: 0,
                    phase: overlapsStatic || overlapsEnemyWall ? 1 : 0,
                    color: 0xa855f7,
                });
                // Launch cut terrain slice or giant cut rock forward
                if (overlapsStatic || overlapsEnemyWall) {
                    this.spawnProjectile(f, 'cut_rock', f.facingX, f.facingZ, 20, 1.15, 30, 15.5, 0.95, true, false, 0xf43f5e, attackId, false, 0, undefined, { x: cx, z: cz });
                }
                else {
                    this.spawnProjectile(f, 'cut_ground', f.facingX, f.facingZ, 24, 0.85, 22, 11.0, 0.8, true, true, 0xa855f7, attackId, false, 0, undefined, { x: cx, z: cz });
                }
                break;
            }
            case 'catheadband': {
                // CATTIA Skill 1: 「しっぽフェイント — TAIL FEINT」 — 12m cat phantom dealing 15 dmg + 1.5s decoy, 2.0s recast to leap to phantom
                this.projectiles = this.projectiles.filter((pr) => !(pr.ownerId === f.id && pr.kind === 'cat_feint'));
                this.spawnProjectile(f, 'cat_feint', f.facingX, f.facingZ, 20.0, 0.65, 15, 6.5, 2.05, true, true, 0x93c5fd, attackId, false, 0, { maxPierceHits: 2, maxTravelDist: 12.0 });
                const spawnedFeint = this.projectiles[this.projectiles.length - 1];
                f.cattiaFeintProjId = spawnedFeint ? spawnedFeint.id : null;
                f.cattiaFeintRecastTimer = spawnedFeint ? 2.0 : 0;
                f.cattiaSoulWord = 'こっちだよ♪';
                f.cattiaSoulWordTimer = 1.8;
                this.emit('cattia_sfx', { kind: 'meow', pitch: 1.25, isPlayer: f.isPlayer });
                break;
            }
            case 'flipbook': {
                // ANIMATION Skill 1: 「中割り省略」 — instant blink up to 7m along aim direction with wall/stage collision, damaging enemies along path
                const startX = f.x;
                const startZ = f.z;
                const maxDist = 7.0;
                const steps = 20;
                let curX = startX;
                let curZ = startZ;
                for (let s = 1; s <= steps; s++) {
                    const nx = startX + f.facingX * ((maxDist * s) / steps);
                    const nz = startZ + f.facingZ * ((maxDist * s) / steps);
                    if (Math.abs(nx) > mapCityCrossing_1.ARENA_HALF_SIZE - f.radius || Math.abs(nz) > mapCityCrossing_1.ARENA_HALF_SIZE - f.radius)
                        break;
                    if (!this.isPointInEditorCut(nx, nz) &&
                        (this.pointHitsStaticObstacle(nx, nz, f.radius * 0.92) || this.pointHitsAnyEnemyWall(nx, nz, f.radius * 0.92, f.id))) {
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
                    if (!other.alive || other.id === f.id || other.team === f.team)
                        continue;
                    const t = segLenSq > 1e-4 ? Math.max(0, Math.min(1, ((other.x - startX) * segDx + (other.z - startZ) * segDz) / segLenSq)) : 0;
                    const px = startX + segDx * t;
                    const pz = startZ + segDz * t;
                    if (Math.hypot(other.x - px, other.z - pz) <= 1.45 + other.radius) {
                        if (this.applyDamage(other, f, dmg, f.facingX * 8.0, f.facingZ * 8.0, 0xfacc15, true, {
                            attackId,
                            hitStopTier: 'normal',
                            isMelee: true,
                        })) {
                            hits++;
                        }
                    }
                }
                f.x = curX;
                f.z = curZ;
                f.animSquashTimer = 0.25;
                if (hits > 0)
                    f.animFrameGauge = Math.min(100, f.animFrameGauge + 18);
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
                const range = 7.2;
                const arc = 1.75;
                this.performMeleeArc(f, range, arc, 22, 13.5, 0x22d3ee, true, attackId, 'normal', 0, false, false);
                // Destroy small enemy projectiles inside the forward fan cone
                const halfArc = arc * 0.52;
                for (let pi = this.projectiles.length - 1; pi >= 0; pi--) {
                    const p = this.projectiles[pi];
                    if (p.ownerId === f.id || p.unparryable || !p.reflectable)
                        continue;
                    const pOwner = this.fighters.find((ft) => ft.id === p.ownerId);
                    if (pOwner && pOwner.team === f.team)
                        continue;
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
                    // BLOCK TITAN Skill 1: Ground Slam Shockwave (radius 6.2m, 28 dmg — halved to 14 if leftArm broken)
                    const slamDmg = f.constTitanParts.leftArm.broken ? 14 : 28;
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
                        if (!other.alive || other.id === f.id || other.team === f.team)
                            continue;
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
                }
                else {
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
                if (hasPins)
                    this.registerBowlerFrameThrow(f);
                const bounces = inLane ? 2 : f.resonanceKind === 'custom_alley' && f.resonanceBuffTimer > 0 ? 2 : 0;
                // Start slightly angled opposite the curve so it arcs cleanly into the aimed corridor
                const baseAng = Math.atan2(f.facingZ, f.facingX) - spin * 0.42;
                this.spawnProjectile(f, 'bowling_curve', Math.cos(baseAng), Math.sin(baseAng), speed, 0.66, dmg, 12.5, 1.75, true, true, 0xf97316, attackId, false, 0, {
                    curveAccel: spin * 1.35, // angular velocity in rad/s!
                    maxPierceHits: 3,
                    pierceDmgDecay: 0.85,
                    bouncesLeft: bounces,
                    wallBounceable: bounces > 0,
                    isBowlerFrameThrow: hasPins,
                    perEnemyHitCooldown: {},
                    spinAngle: 0,
                });
                this.emit('time_strike_sfx', { kind: 'bowling_roll', isPlayer: f.isPlayer });
                this.tryTriggerSpecialResonance(f);
                break;
            }
            case 'pocketwatch': {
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
                // AQUARIUM Skill 1: 「魚群 — FISH SCHOOL」 (or Sky Aquarium 6-creature summoning during Release)
                const baseAng = Math.atan2(f.facingZ, f.facingX);
                if (f.imaginationReleased) {
                    const costs = {
                        goldfish: 1,
                        jellyfish: 2,
                        octopus: 3,
                        shark: 4,
                        dolphin: 2,
                        ray: 3,
                    };
                    const creature = f.aquariumCreature;
                    const cost = costs[creature];
                    if (f.aquariumFishStacks >= cost) {
                        f.aquariumFishStacks -= cost;
                        if (creature === 'goldfish') {
                            for (const off of [-0.18, 0.18]) {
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
                                    hp: 20,
                                    maxHp: 20,
                                    life: 4.0,
                                    maxLife: 4.0,
                                    color: 0xfb923c,
                                    attackCooldown: 0,
                                    telegraphTimer: 0,
                                    spawnX: sx,
                                    spawnZ: sz,
                                    isReleaseSummon: true,
                                });
                            }
                        }
                        else if (creature === 'jellyfish') {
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
                        }
                        else if (creature === 'octopus') {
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
                        }
                        else if (creature === 'shark') {
                            this.spawnProjectile(f, 'aqua_shark', f.facingX, f.facingZ, 27.0, 0.85, 34, 14.5, 0.55, true, false, 0x0284c7, attackId, false);
                        }
                        else if (creature === 'dolphin') {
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
                        }
                        else if (creature === 'ray') {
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
                const stacks = f.aquariumFishStacks;
                if (stacks <= 0) {
                    this.spawnProjectile(f, 'aqua_shot', f.facingX, f.facingZ, 23.0, 0.46, 12, 6.0, 0.52, false, true, 0x38bdf8, attackId, false, 0, { deflectable: true });
                }
                else {
                    f.aquariumFishStacks = 0;
                    for (let fi = 0; fi < stacks; fi++) {
                        const spread = stacks >= 5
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
                            hp: 20,
                            maxHp: 20,
                            life: 4.0,
                            maxLife: 4.0,
                            color: 0xfb923c,
                            attackCooldown: 0,
                            telegraphTimer: 0,
                            spawnX: sx,
                            spawnZ: sz,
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
                    if (!other.alive || other.id === f.id || other.team === f.team)
                        continue;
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
                            titanPartDmgMult: 2.2,
                        });
                        if (landed) {
                            if (isTitan) {
                                // Direct targeted joint/armor disassembly for high part break contribution!
                                this.damageTitanPart(other, f, Math.round(38 * facMult));
                            }
                            else {
                                // Non-robot enemies receive 防御力低下 (+25% damage taken for 5s)
                                other.crusherDefDownTimer = Math.max(other.crusherDefDownTimer, 5.0);
                            }
                        }
                    }
                }
                // Dismantle enemy walls, summons, jumpPads, and shelters in radius!
                const structDmg = Math.round(90 * facMult);
                for (const w of this.walls) {
                    if (w.ownerId === f.id || w.hp <= 0)
                        continue;
                    const wOwner = this.fighters.find((ft) => ft.id === w.ownerId);
                    if (wOwner && wOwner.team === f.team)
                        continue;
                    if (Math.hypot(w.x - tx, w.z - tz) <= rad + w.width * 0.45) {
                        this.damageWallByAttacker(w, f, structDmg);
                    }
                }
                for (let si = this.summons.length - 1; si >= 0; si--) {
                    const s = this.summons[si];
                    if (!s || s.ownerId === f.id)
                        continue;
                    const sOwner = this.fighters.find((ft) => ft.id === s.ownerId);
                    if (sOwner && sOwner.team === f.team)
                        continue;
                    if (Math.hypot(s.x - tx, s.z - tz) <= rad + s.radius) {
                        this.damageSummon(s, f, structDmg, 0xfacc15, true);
                    }
                }
                this.damageCrusherDeployablesAt(f, tx, tz, rad, structDmg);
                this.cameraShake = Math.max(this.cameraShake, 0.28);
                break;
            }
            case 'toymousetrap': {
                // MOUSETRAP Skill 1: 「仕掛け完了」 — selectable trap (snare/spring/bomb_box/pitfall, +fake_heal in Release), max 4 (8 in いたずら屋敷)
                const dist = this.resolveCastDist(f, 5.0, 1.5, 7.5);
                const tx = this.clampArena(f.x + f.facingX * dist);
                const tz = this.clampArena(f.z + f.facingZ * dist);
                const maxTraps = f.imaginationReleased ? 8 : 4;
                const ownTraps = this.zones.filter((z) => z.ownerId === f.id &&
                    (z.kind === 'mousetrap_snare' ||
                        z.kind === 'mousetrap_spring' ||
                        z.kind === 'mousetrap_bomb_box' ||
                        z.kind === 'mousetrap_pitfall' ||
                        z.kind === 'mousetrap_fake_heal'));
                if (ownTraps.length >= maxTraps) {
                    const oldest = ownTraps[0];
                    const oi = this.zones.indexOf(oldest);
                    if (oi >= 0)
                        this.zones.splice(oi, 1);
                }
                const sel = f.mousetrapSelectedTrap === 'fake_heal' && !f.imaginationReleased ? 'snare' : f.mousetrapSelectedTrap;
                const zoneKind = sel === 'spring'
                    ? 'mousetrap_spring'
                    : sel === 'bomb_box'
                        ? 'mousetrap_bomb_box'
                        : sel === 'pitfall'
                            ? 'mousetrap_pitfall'
                            : sel === 'fake_heal'
                                ? 'mousetrap_fake_heal'
                                : 'mousetrap_snare';
                const col = sel === 'spring'
                    ? 0xa855f7
                    : sel === 'bomb_box'
                        ? 0xef4444
                        : sel === 'pitfall'
                            ? 0x1c1917
                            : sel === 'fake_heal'
                                ? 0x22c55e
                                : 0xf59e0b;
                this.zones.push({
                    id: `zone_${this.nextEntityId++}`,
                    ownerId: f.id,
                    kind: zoneKind,
                    x: tx,
                    z: tz,
                    dirX: f.facingX,
                    dirZ: f.facingZ,
                    radius: sel === 'bomb_box' ? 2.1 : 1.75,
                    life: 20.0,
                    maxLife: 20.0,
                    tickTimer: 0,
                    phase: 0,
                    color: col,
                    trapArmedTimer: f.imaginationReleased ? 0.18 : 0.38,
                    trapLinked: f.mousetrapChainActiveTimer > 0,
                });
                // Faster trap placement during Release 「いたずら屋敷」
                if (f.imaginationReleased && f.skill1Cooldown > 0) {
                    f.skill1Cooldown = Math.max(2.2, f.skill1Cooldown * 0.65);
                }
                break;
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
                    if (oi >= 0)
                        this.zones.splice(oi, 1);
                    for (const d of ownDevs) {
                        if (d.switchTargets)
                            d.switchTargets = d.switchTargets.filter((tid) => tid !== removed.id);
                    }
                }
                const kind = f.switchSelectedDevice;
                const devCol = this.getSwitchDeviceColor(kind);
                const nodeNum = f.switchNextNodeNum++;
                const newZone = {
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
                    radius: kind === 'sensor' ? 3.4 : kind === 'bomb' ? 3.2 : kind === 'button' ? 1.8 : 2.6,
                    life: 28.0,
                    maxLife: 28.0,
                    tickTimer: 0,
                    phase: 0,
                    color: devCol,
                };
                this.zones.push(newZone);
                break;
            }
            case 'slimejar': {
                // SLIME Skill 1: 「粘着キャッチ」 (CD 11s, Imag 20) — stretchy slime arm up to 12m (15.5m in Slime Pool) pulling enemy safely!
                const maxDist = f.slimeInPool ? 15.5 : 12.0;
                const speed = 26.0;
                this.spawnProjectile(f, 'slime_grab', f.facingX, f.facingZ, speed, 0.56, 14, 0, maxDist / speed, false, true, 0x34d399, attackId, false, 0, { maxTravelDist: maxDist });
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
                    this.drawDuelistCard(f, 1);
                    f.duelistMana = Math.min(10, f.duelistMana + 1.5);
                }
                break;
            }
        }
    }
    executeSkill2(f) {
        if (!this.canUseSkill2(f))
            return;
        const w = weapons_1.WEAPONS[f.weaponId];
        const rel = f.imaginationReleased;
        // CONSTRUCTION Skill 2 「組み立て」 (normal mode): opening the build menu alone does NOT consume CD or imagination!
        if (f.weaponId === 'blocks' && f.constTitanTimer <= 0) {
            f.constMenuTimer = f.constMenuTimer > 0 ? 0 : 4.5;
            return;
        }
        const isUnknownPos = f.characterId === 'unknown' && f.unknownPossessedTimer > 0;
        const s2Cost = isUnknownPos ? 20 : getEffectiveImagCost(f, w.combat.skill2Imagination);
        f.imagination = Math.max(0, f.imagination - s2Cost);
        // Duration skills lock via skill2PendingCd and start full CD after effect ends; instant skills lock CD immediately!
        const isDurationS2 = f.weaponId === 'railway' ||
            f.weaponId === 'enigma' ||
            f.weaponId === 'eraser' ||
            f.weaponId === 'laptop' ||
            f.weaponId === 'glasses' ||
            f.weaponId === 'catheadband' ||
            f.weaponId === 'headphones' ||
            (f.weaponId === 'blocks' && f.constTitanTimer > 0);
        if (isDurationS2) {
            f.skill2PendingCd = true;
            f.skill2Cooldown = 0;
        }
        else {
            f.skill2PendingCd = false;
            f.skill2Cooldown = f.weaponId === 'mouse' ? w.combat.skill2Cooldown : Math.max(exports.MIN_SKILL_COOLDOWN, w.combat.skill2Cooldown);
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
            case 'phone': {
                // Summon Item Box (released drops 2 materialized game boxes side-by-side)
                const count = rel ? 2 : 1;
                for (let i = 0; i < count; i++) {
                    const lateral = count === 2 ? (i === 0 ? -1.1 : 1.1) : 0;
                    const bx = this.clampArena(f.x + f.facingX * 3.5 - f.facingZ * lateral);
                    const bz = this.clampArena(f.z + f.facingZ * 3.5 + f.facingX * lateral);
                    const roll = Math.random();
                    const effect = roll < 0.42 ? 'heal' : roll < 0.76 ? 'speed' : 'bomb';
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
                f.dashTimer = 0.32;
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
                this.spawnProjectile(f, 'car', f.facingX, f.facingZ, 30, 1.25, 34, 18.0, 1.4, true, false, 0xf43f5e, attackId, true);
                break;
            }
            case 'paintbrush': {
                // Summon autonomous painted creature(s) — released spawns 2 autonomous creatures!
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
                        hp: 40,
                        maxHp: 40,
                        life: rel ? 10.5 : 9.0,
                        maxLife: rel ? 10.5 : 9.0,
                        color: i === 0 ? 0xe879f9 : 0x38bdf8,
                        attackCooldown: 0,
                        telegraphTimer: 0,
                    });
                }
                break;
            }
            case 'railway': {
                // Ride train for high-speed dash!
                f.rideTimer = rel ? 0.8 : 0.65;
                f.rideDirX = f.facingX;
                f.rideDirZ = f.facingZ;
                f.invulnTimer = Math.max(f.invulnTimer, 0.4);
                break;
            }
            case 'enigma': {
                if (f.unknownPossessedTimer > 0) {
                    // POSSESSED Skill 2: 「破壊衝動突進」 — high-speed destructive crimson rush (starts 16.5s CD after rush ends)
                    f.unknownRushTimer = 0.42;
                    f.unknownRushDirX = f.facingX;
                    f.unknownRushDirZ = f.facingZ;
                    f.invulnTimer = Math.max(f.invulnTimer, 0.28);
                    this.emit('dash', { fighterId: f.id, x: f.x, z: f.z, dirX: f.facingX, dirZ: f.facingZ, color: 0xdc2626 });
                }
                else {
                    // NORMAL Skill 2: 「強制退去」 — eject soul (500 HP) for 10s autonomous combat.
                    // Locks S1/S2/Ult/Release and delays S2 cooldown until soul returns.
                    if (f.imaginationReleased) {
                        this.deactivateRelease(f, false);
                    }
                    f.skill2Cooldown = 0;
                    f.unknownSeparatedTimer = 10.0;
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
                        life: 10.0,
                        maxLife: 10.0,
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
                const dist = Math.max(2.5, 10.5 * 1.15 * mult);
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
                f.progChaos = Math.max(0, f.progChaos - 20);
                f.progOptimizeTimer = 8.0;
                // Cleanse partial slow effects
                f.slowTimer = 0;
                f.slowFactor = 0.55;
                // Clear own bug_space zones and restore +15 imagination (capped at maxImagination)
                const hadBugZone = this.zones.some((z) => z.ownerId === f.id && z.kind === 'bug_space');
                if (hadBugZone) {
                    this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'bug_space'));
                    f.imagination = Math.min(f.maxImagination, f.imagination + 15);
                }
                // During VERSION UPDATE: grant half-strength OPTIMIZE to nearby allies (within 8m)
                if (rel) {
                    for (const other of this.fighters) {
                        if (!other.alive || other.id === f.id || other.team !== f.team)
                            continue;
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
                    radius: 3.5,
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
                    life: 2.2,
                    maxLife: 2.2,
                    color: 0xfacc15,
                    attackCooldown: 0.25,
                    telegraphTimer: 0,
                    replayCountLeft: 3,
                    replayDmg: recDmg,
                    replayRange: recRange,
                    replayStep: f.animLastAttackStep,
                });
                this.emit('creative_sfx', { kind: 'anim_flip', isPlayer: f.isPlayer });
                break;
            }
            case 'headphones': {
                // MUSICIAN Skill 2: 「BPM CHANGE」 — switches personal tempo for 8s (120 -> 180 -> 90 -> 180)
                const nextBpm = f.musicBpm === 120 ? 180 : f.musicBpm === 180 ? 90 : 180;
                f.musicBpm = nextBpm;
                f.musicBpmTimer = 8.0;
                this.emit('creative_sfx', { kind: 'bpm_switch', bpm: nextBpm, isPlayer: f.isPlayer });
                break;
            }
            case 'blocks': {
                // BLOCK TITAN Skill 2: deploy 3s Block Shield + repair 1 broken part (or heal damaged parts) so breaks are never permanent!
                if (f.constTitanTimer > 0) {
                    f.constTitanShieldTimer = 3.0;
                    const brokenKeys = ['core', 'armor', 'legs', 'rightArm', 'leftArm'].filter((k) => f.constTitanParts[k].broken);
                    if (brokenKeys.length > 0) {
                        const fixKey = brokenKeys[0];
                        const pt = f.constTitanParts[fixKey];
                        pt.broken = false;
                        pt.hp = pt.maxHp;
                        pt.repairTimer = 0;
                    }
                    else {
                        for (const k of ['rightArm', 'leftArm', 'legs', 'armor', 'core']) {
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
                if (!f.alive)
                    break;
                const sample = this.getChronosRewindSample(f);
                f.chronosAfterimageX = f.x;
                f.chronosAfterimageZ = f.z;
                f.chronosAfterimageTimer = 1.4;
                if (sample) {
                    const hpLost = Math.max(0, sample.hp - f.hp);
                    if (hpLost > 0) {
                        f.hp = Math.min(f.maxHp, f.hp + Math.round(hpLost * 0.5));
                    }
                    // Safely place at 3s-ago position and push out of any obstacle/wall so no wall-clipping occurs!
                    f.x = this.clampArena(sample.x);
                    f.z = this.clampArena(sample.z);
                    f.vx = 0;
                    f.vz = 0;
                    this.resolveFighterCollisions(f, false);
                    // Clear recent debuffs
                    f.slowTimer = 0;
                    f.stunTimer = 0;
                    f.bugHitboxTimer = 0;
                    f.bugGhostTimer = 0;
                }
                this.emit('time_strike_sfx', { kind: 'rewind', isPlayer: f.isPlayer });
                break;
            }
            case 'fishbowl': {
                // AQUARIUM Skill 2: 「水流 — WATER STREAM」 (12m x 3m directional water stream for 6s)
                const sx = this.clampArena(f.x + f.facingX * 6.0);
                const sz = this.clampArena(f.z + f.facingZ * 6.0);
                this.zones.push({
                    id: `zone_${this.nextEntityId++}`,
                    ownerId: f.id,
                    kind: 'aquarium_stream',
                    x: sx,
                    z: sz,
                    dirX: f.facingX,
                    dirZ: f.facingZ,
                    radius: 6.5,
                    width: 3.0,
                    depth: 12.0,
                    life: 6.0,
                    maxLife: 6.0,
                    tickTimer: 0,
                    phase: 0,
                    color: 0x38bdf8,
                });
                break;
            }
            case 'toolbox': {
                // CRUSHER Skill 2: 「緊急停止」 (CD 14s, Imag 25)
                // Attaches an imaginary emergency-stop device: halts machine special attacks (BLOCK TITAN / turrets / windows) for 2s, or slows normal enemies
                this.spawnProjectile(f, 'crusher_stop_plug', f.facingX, f.facingZ, 24.0, 0.55, 20, 6.5, 0.64, false, true, 0xef4444, attackId, false, 0, { slowDuration: 2.5, slowFactor: 0.6, structDmgMult: 2.0 });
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
                if (ownDecoys.length >= 2) {
                    const oi = this.summons.indexOf(ownDecoys[0]);
                    if (oi >= 0)
                        this.summons.splice(oi, 1);
                }
                const tx = this.clampArena(f.x + f.facingX * 2.6);
                const tz = this.clampArena(f.z + f.facingZ * 2.6);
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
                    life: 12.0,
                    maxLife: 12.0,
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
                }
                else {
                    // Auto-wire any trigger devices without targets to all actuator devices (cycle-safe!)
                    const triggers = ownDevs.filter((d) => this.isSwitchTriggerDevice(d.switchDeviceKind ?? 'bomb'));
                    const actuators = ownDevs.filter((d) => !this.isSwitchTriggerDevice(d.switchDeviceKind ?? 'bomb'));
                    for (const tr of triggers) {
                        if (!tr.switchTargets || tr.switchTargets.length === 0) {
                            tr.switchTargets = actuators.map((a) => a.id);
                        }
                    }
                    for (const d of ownDevs) {
                        d.switchLinked = true;
                        d.originX = f.x;
                        d.originZ = f.z;
                    }
                }
                this.triggerAllSwitchDevices(f, 1.0);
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
                    if (oi >= 0)
                        this.zones.splice(oi, 1);
                }
                const enhanced = f.slimeInPool || f.imaginationReleased;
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
                    life: 18.0,
                    maxLife: 18.0,
                    tickTimer: 0,
                    phase: 0,
                    color: enhanced ? 0x10b981 : 0x34d399,
                    trapArmedTimer: 0.35,
                });
                break;
            }
            case 'blankcards': {
                // CARD MAKER Skill 2: 「カード発動」 (CD 10.5s, Imag 20) — casts selected crafted card (or starter card)
                const card = f.cardDeck[f.cardActiveIdx] ??
                    this.buildCraftedCardObject(f, f.cardDraftMethod, f.cardDraftElement, f.cardDraftEffect, f.cardDraftTrigger);
                this.castCraftedCard(f, card, attackId, false);
                break;
            }
            case 'deckcase': {
                // DUELIST Skill 2: 「召喚」 (CD 10.5s, Imag 18) — summons selected monster card from hand using Mana (Fusion/Evolution in DUEL FIELD!)
                this.executeDuelistSummon(f);
                break;
            }
        }
    }
    executeUltimate(f) {
        if (!this.canUseUlt(f))
            return;
        if (f.weaponId === 'mouse') {
            this.openClickTaskManager(f);
            return;
        }
        const w = weapons_1.WEAPONS[f.weaponId];
        f.ultGauge = 0;
        const isDurationUlt = f.weaponId === 'enigma' ||
            f.weaponId === 'eraser' ||
            f.weaponId === 'laptop' ||
            f.weaponId === 'glasses' ||
            f.weaponId === 'catheadband' ||
            f.weaponId === 'flipbook' ||
            f.weaponId === 'headphones' ||
            f.weaponId === 'blocks' ||
            f.weaponId === 'bowling' ||
            f.weaponId === 'pocketwatch';
        if (isDurationUlt) {
            f.ultPendingCd = true;
            f.ultCooldown = 0;
        }
        else {
            f.ultPendingCd = false;
            f.ultCooldown = getWeaponUltCooldown(f.weaponId);
        }
        f.skillGlowTimer = 2.0;
        f.invulnTimer = Math.max(f.invulnTimer, 0.8);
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
            case 'phone': {
                // GAME WORLD: arena domain + 4 jump pads + 4 item boxes
                this.zones.push({
                    id: `zone_${this.nextEntityId++}`,
                    ownerId: f.id,
                    kind: 'game_world',
                    x: f.x,
                    z: f.z,
                    dirX: 0,
                    dirZ: 1,
                    radius: 13.0,
                    life: 11.0,
                    maxLife: 11.0,
                    tickTimer: 0,
                    phase: 0,
                    color: 0x38bdf8,
                });
                for (let i = 0; i < 4; i++) {
                    const a = (i * Math.PI) / 2 + 0.4;
                    this.jumpPads.push({
                        id: `pad_${this.nextEntityId++}`,
                        ownerId: f.id,
                        x: this.clampArena(f.x + Math.cos(a) * 6.5),
                        z: this.clampArena(f.z + Math.sin(a) * 6.5),
                        radius: 1.4,
                        life: 11.0,
                        maxLife: 11.0,
                    });
                    const a2 = a + Math.PI / 4;
                    this.itemBoxes.push({
                        id: `box_${this.nextEntityId++}`,
                        ownerId: f.id,
                        x: this.clampArena(f.x + Math.cos(a2) * 8.5),
                        z: this.clampArena(f.z + Math.sin(a2) * 8.5),
                        radius: 1.0,
                        effect: i % 2 === 0 ? 'heal' : 'bomb',
                        life: 11.0,
                        maxLife: 11.0,
                    });
                }
                break;
            }
            case 'umbrella': {
                // Localized Downpour AoE (局地的な豪雨)
                const rainDist = this.resolveCastDist(f, 4.0, 1.0, 8.0);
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
                    if (!other.alive || other.id === f.id || other.team === f.team)
                        continue;
                    if (Math.hypot(other.x - f.x, other.z - f.z) <= 12.0) {
                        if (other.stunImmunityTimer <= 0) {
                            other.stunTimer = Math.max(other.stunTimer, 1.1);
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
                        hp: 65,
                        maxHp: 65,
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
                        hp: 45,
                        maxHp: 45,
                        life: 10.0,
                        maxLife: 10.0,
                        color: i === 0 ? 0xe879f9 : i === 1 ? 0x38bdf8 : 0xfbbf24,
                        attackCooldown: 0,
                        telegraphTimer: 0,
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
                    radius: 2.8,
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
                f.animOverdriveTimer = 20.0;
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
                f.musicClimaxTimer = 15.0;
                f.musicClimaxBeatTimer = 0.55;
                f.musicClimaxTelegraph = 0;
                f.musicClimaxHitTimers = {};
                this.tryTriggerSpecialResonance(f);
                break;
            }
            case 'blocks': {
                // CONSTRUCTION Ult: 「巨大建築 — BLOCK TITAN」 (20s rideable giant block robot, independent HP 180, 5 destructible/repairable parts)
                f.constMenuTimer = 0;
                f.constTitanTimer = 20.0;
                f.constTitanMaxHp = 180;
                f.constTitanHp = 180;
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
                // CHEMIST Ultimate: 「連鎖反応 — CHAIN REACTION」 (CD 35s) — sequentially detonates all own chem_trace zones across the arena!
                const ownTraces = this.zones.filter((z) => z.ownerId === f.id && z.kind === 'chem_trace');
                this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'chem_trace'));
                if (ownTraces.length > 0) {
                    f.chemChainQueue = ownTraces.slice(0, 8).map((z) => ({
                        x: z.x,
                        z: z.z,
                        kind: z.chemKind ?? 'red',
                    }));
                }
                else {
                    // If no traces on field yet, spawn 3 instant chain nodes ahead of CHEMIST!
                    const kinds = ['red', 'blue', 'green'];
                    f.chemChainQueue = [0, 1, 2].map((idx) => {
                        const ang = Math.atan2(f.facingZ, f.facingX) + (idx - 1) * 0.55;
                        const d = 4.2 + idx * 1.4;
                        return {
                            x: this.clampArena(f.x + Math.cos(ang) * d),
                            z: this.clampArena(f.z + Math.sin(ang) * d),
                            kind: kinds[idx],
                        };
                    });
                }
                f.chemChainTimer = 0.05;
                break;
            }
            case 'toymousetrap': {
                // MOUSETRAP Ultimate: 「連鎖トラップ — CHAIN TRAP」 (CD 35s) — links all active traps/decoys so 1 trigger cascades with escalating dmg!
                f.mousetrapChainActiveTimer = 12.0;
                f.mousetrapChainHits = {};
                const ownTrapZones = this.zones.filter((z) => z.ownerId === f.id &&
                    (z.kind === 'mousetrap_snare' ||
                        z.kind === 'mousetrap_pitfall' ||
                        z.kind === 'mousetrap_spring' ||
                        z.kind === 'mousetrap_bomb_box' ||
                        z.kind === 'mousetrap_fake_heal'));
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
                    this.triggerMousetrapChain(f, f.x + f.facingX * 4.8, f.z + f.facingZ * 4.8);
                }
                else {
                    for (const z of ownTrapZones)
                        z.trapLinked = true;
                    for (const s of ownDecoys)
                        s.trapLinked = true;
                    const trigZone = ownTrapZones.find((z) => this.fighters.some((e) => e.alive && e.team !== f.team && Math.hypot(e.x - z.x, e.z - z.z) <= z.radius + 2.4));
                    if (trigZone)
                        this.triggerMousetrapChain(f, trigZone.x, trigZone.z);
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
                    const extraKinds = ['bomb', 'emp'];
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
                // CARD MAKER Ultimate: 「新カードパック — BOOSTER PACK」 (CD 35s) — fires up to 5 crafted cards sequentially at 0.72x combo power!
                const pack = f.cardDeck.slice(0, 5).map((c) => ({
                    ...c,
                    power: Math.max(10, Math.round(c.power * 0.72)),
                }));
                const promoMethods = ['line', 'aoe', 'homing', 'line', 'aoe'];
                const promoElems = ['fire', 'ice', 'electric', 'water', 'fire'];
                const promoEffects = ['knockback', 'slow', 'pull', 'heal', 'knockback'];
                while (pack.length < 5) {
                    const idx = pack.length;
                    const base = this.buildCraftedCardObject(f, promoMethods[idx], promoElems[idx], promoEffects[idx], 'instant');
                    pack.push({ ...base, power: Math.max(10, Math.round(base.power * 0.72)) });
                }
                f.cardPackQueue = pack;
                f.cardPackTimer = 0.05;
                break;
            }
            case 'deckcase': {
                // DUELIST Ultimate: 「切り札召喚 — ACE SUMMON」 (CD 35s) — summons configured Legendary Trump Monster + restores +3 Mana!
                const dist = this.resolveCastDist(f, 4.5, 1.5, 6.5);
                const tx = this.clampArena(f.x + f.facingX * dist);
                const tz = this.clampArena(f.z + f.facingZ * dist);
                f.duelistMana = Math.min(10, f.duelistMana + 3.0);
                const legKind = f.duelistLegendKind ?? 'omega_dragon';
                const legMeta = cardAndDeckSystem_1.DUELIST_LEGEND_META[legKind];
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
                    life: 16.0,
                    maxLife: 16.0,
                    color: legMeta.color,
                    attackCooldown: 0.4,
                    telegraphTimer: 0,
                });
                break;
            }
        }
    }
    /**
     * Wall-safe forward lunge for melee normal attacks (strictly capped <= 0.5m, never clips obstacles/walls).
     */
    applySafeForwardLunge(f, rawDist) {
        const dist = Math.min(0.5, Math.max(0, rawDist));
        if (dist <= 0.001)
            return;
        const steps = 4;
        const step = dist / steps;
        for (let i = 0; i < steps; i++) {
            const nx = f.x + f.facingX * step;
            const nz = f.z + f.facingZ * step;
            if (Math.abs(nx) > mapCityCrossing_1.ARENA_HALF_SIZE - f.radius || Math.abs(nz) > mapCityCrossing_1.ARENA_HALF_SIZE - f.radius) {
                break;
            }
            if (!this.isPointInEditorCut(nx, nz) &&
                (this.pointHitsStaticObstacle(nx, nz, f.radius * 0.92) || this.pointHitsAnyEnemyWall(nx, nz, f.radius * 0.92, f.id))) {
                break;
            }
            f.x = nx;
            f.z = nz;
        }
    }
    performMeleeArc(attacker, range, arcRad, damage, knockback, color, isHeavy, attackId = `melee_${this.nextAttackId++}`, hitStopTier = isHeavy ? 'heavy' : 'normal', slowDuration = 0, isPurePhysical = false, canDeflect = false) {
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
                if (!p.deflectable || p.pierce || p.unparryable || p.ownerId === attacker.id)
                    continue;
                // Quick squared-distance pre-filter so we never run trig on distant projectiles
                const pdx = p.x - attacker.x;
                const pdz = p.z - attacker.z;
                const dSq = pdx * pdx + pdz * pdz;
                if (dSq > maxCheckDistSq)
                    continue;
                const pOwner = this.fighters.find((ft) => ft.id === p.ownerId);
                if (pOwner && pOwner.team === attacker.team)
                    continue;
                const pDist = Math.sqrt(dSq);
                if (pDist > range + p.radius)
                    continue;
                if (arcRad < Math.PI * 1.99 && pDist > 0.01) {
                    const toAng = Math.atan2(pdz, pdx);
                    let diff = toAng - faceAngle;
                    while (diff > Math.PI)
                        diff -= Math.PI * 2;
                    while (diff < -Math.PI)
                        diff += Math.PI * 2;
                    if (Math.abs(diff) > arcRad * 0.5)
                        continue;
                }
                // Destroy exactly 1 projectile and start 1.5s internal CD (distinct from Parry which reflects!)
                this.projectiles.splice(pi, 1);
                attacker.deflectCooldown = exports.DEFLECT_INTERNAL_COOLDOWN;
                this.emit('deflect', { fighterId: attacker.id, x: p.x, z: p.z, color });
                break;
            }
        }
        let hitsLanded = 0;
        for (const target of this.fighters) {
            if (!target.alive || target.id === attacker.id)
                continue;
            const dx = target.x - attacker.x;
            const dz = target.z - attacker.z;
            const dist = Math.hypot(dx, dz);
            if (dist > range + target.radius)
                continue;
            if (arcRad < Math.PI * 1.99 && dist > 0.01) {
                const toAngle = Math.atan2(dz, dx);
                let diff = toAngle - faceAngle;
                while (diff > Math.PI)
                    diff -= Math.PI * 2;
                while (diff < -Math.PI)
                    diff += Math.PI * 2;
                if (Math.abs(diff) > arcRad * 0.5)
                    continue;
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
            if (wall.ownerId === attacker.id)
                continue;
            if (Math.hypot(wall.x - attacker.x, wall.z - attacker.z) < range + wall.width * 0.4) {
                this.damageWallByAttacker(wall, attacker, Math.round(damage * crusherStructMult));
            }
        }
        // Also damage enemy mirror clones, paint creatures, turrets, and UNKNOWN separated souls
        for (let i = this.summons.length - 1; i >= 0; i--) {
            const s = this.summons[i];
            if (!s || s.ownerId === attacker.id)
                continue;
            if (Math.hypot(s.x - attacker.x, s.z - attacker.z) <= range + s.radius) {
                this.damageSummon(s, attacker, Math.round(damage * crusherStructMult), color, isHeavy);
            }
        }
        return hitsLanded;
    }
    spawnProjectile(owner, kind, dirX, dirZ, speed, radius, damage, knockback, life, pierce, reflectable, color, attackId = `proj_${this.nextAttackId++}`, unparryable = false, backOffset = 0, extra, originOverride) {
        const startOffset = owner.radius + radius + 0.15 - backOffset;
        const ox = originOverride ? originOverride.x + dirX * (radius + 0.35) : owner.x + dirX * startOffset;
        const oz = originOverride ? originOverride.z + dirZ * (radius + 0.35) : owner.z + dirZ * startOffset;
        const defaultDeflectable = !pierce &&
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
    isFrontalHit(defender, sourceX, sourceZ) {
        const dx = sourceX - defender.x;
        const dz = sourceZ - defender.z;
        const len = Math.hypot(dx, dz);
        if (len < 0.01)
            return true;
        const dot = (dx / len) * defender.facingX + (dz / len) * defender.facingZ;
        return dot > 0.1; // Blocks frontal hemisphere only; cannot parry from behind
    }
    emitUmbrellaReleasedShockwave(defender) {
        if (!defender.imaginationReleased || defender.weaponId !== 'umbrella')
            return;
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
            if (!other.alive || other.id === defender.id)
                continue;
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
    updateProjectiles(dt) {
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
                    if (p.perEnemyHitCooldown[key] <= 0)
                        delete p.perEnemyHitCooldown[key];
                }
            }
            p.life -= dt;
            if (p.life <= 0) {
                if (p.kind === 'chem_flask' || p.kind === 'chem_heavy') {
                    const chemOwner = this.fighters.find((ft) => ft.id === p.ownerId);
                    if (chemOwner && chemOwner.alive) {
                        this.spawnChemTrace(chemOwner, p.x, p.z, p.chemKind ?? 'red', p.kind === 'chem_heavy' ? 2.2 : 1.65);
                    }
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
                const ownerTeam = this.fighters.find((ft) => ft.id === p.ownerId)?.team;
                let bestT = null;
                let bestD = 14.0;
                for (const cand of this.fighters) {
                    if (!cand.alive || cand.id === p.ownerId || (ownerTeam !== undefined && cand.team === ownerTeam) || p.hitIds.has(cand.id))
                        continue;
                    const d = Math.hypot(cand.x - p.x, cand.z - p.z);
                    if (d < bestD && d > 0.1) {
                        bestD = d;
                        bestT = cand;
                    }
                }
                if (bestT) {
                    const spd = Math.hypot(p.vx, p.vz) || 20;
                    const curA = Math.atan2(p.vz, p.vx);
                    const desA = Math.atan2(bestT.z - p.z, bestT.x - p.x);
                    let diff = desA - curA;
                    while (diff > Math.PI)
                        diff -= Math.PI * 2;
                    while (diff < -Math.PI)
                        diff += Math.PI * 2;
                    const maxTurn = 6.2 * dt;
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
                    if (z.kind !== 'bowler_my_lane' || z.ownerId !== p.ownerId)
                        continue;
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
            if (p.kind === 'cat_feint' && (Math.abs(p.x) > mapCityCrossing_1.ARENA_HALF_SIZE - 0.85 || Math.abs(p.z) > mapCityCrossing_1.ARENA_HALF_SIZE - 0.85)) {
                p.x = this.clampArena(prevX);
                p.z = this.clampArena(prevZ);
                p.vx = 0;
                p.vz = 0;
                p.lingerStopped = true;
                continue;
            }
            if (p.kind !== 'giant_train' && p.kind !== 'aqua_whale' && (Math.abs(p.x) > mapCityCrossing_1.ARENA_HALF_SIZE + 1 || Math.abs(p.z) > mapCityCrossing_1.ARENA_HALF_SIZE + 1)) {
                this.projectiles.splice(i, 1);
                continue;
            }
            // Static obstacle collision (bowling balls stop on walls normally, or bounce if wallBounceable & bouncesLeft > 0)
            if (p.kind !== 'giant_train' && p.kind !== 'aqua_whale' && p.kind !== 'car' && p.kind !== 'cut_rock' && !p.isBowlerUltBall) {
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
                        if (hitX)
                            p.vx = -p.vx;
                        else
                            p.vz = -p.vz;
                        p.x = prevX;
                        p.z = prevZ;
                        p.hitIds.clear();
                        this.emit('reflect', { x: p.x, z: p.z, color: p.color });
                    }
                    else {
                        this.projectiles.splice(i, 1);
                        continue;
                    }
                }
            }
            // Painted wall & Desktop Window & CONSTRUCTION Block collision
            let destroyed = false;
            for (const wall of this.walls) {
                if (wall.ownerId === p.ownerId)
                    continue;
                if (this.pointHitsWall(p.x, p.z, p.radius, wall)) {
                    if (isBowlingBall && wall.isConstBlock && (p.bouncesLeft ?? 0) > 0) {
                        // BOWLER × CONSTRUCTION bounce!
                        p.bouncesLeft = (p.bouncesLeft ?? 1) - 1;
                        p.vx = -p.vx;
                        p.vz = -p.vz;
                        p.x = prevX;
                        p.z = prevZ;
                        p.hitIds.clear();
                        this.emit('reflect', { x: p.x, z: p.z, color: 0xf97316 });
                        break;
                    }
                    const pOwnerWall = this.fighters.find((ft) => ft.id === p.ownerId) ?? null;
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
            for (let si = this.summons.length - 1; si >= 0; si--) {
                const s = this.summons[si];
                if (!s)
                    continue;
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
                    }
                    else if (p.kind === 'prism_beam' &&
                        s.kind === 'mirror_clone' &&
                        s.ownerId === p.ownerId &&
                        (p.bouncesLeft ?? 0) > 0 &&
                        !(p.reflectedCloneIds && p.reflectedCloneIds.has(s.id))) {
                        // Reflect beam off dedicated Mirror Clone toward nearest enemy!
                        p.bouncesLeft = (p.bouncesLeft ?? 1) - 1;
                        if (!p.reflectedCloneIds)
                            p.reflectedCloneIds = new Set();
                        p.reflectedCloneIds.add(s.id);
                        const spd = Math.hypot(p.vx, p.vz) || 28;
                        let bestEnemy = null;
                        let bestDist = 999;
                        for (const cand of this.fighters) {
                            if (!cand.alive || cand.id === p.ownerId)
                                continue;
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
                        }
                        else {
                            p.vx = -p.vx;
                            p.vz = -p.vz;
                        }
                        p.x = s.x;
                        p.z = s.z;
                        p.life = Math.max(p.life, 0.72);
                        p.hitIds.clear();
                        this.emit('reflect', { x: s.x, z: s.z, color: 0x38bdf8 });
                        break;
                    }
                    else if (s.ownerId !== p.ownerId && !p.hitIds.has(s.id)) {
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
                if (!f.alive || f.id === p.ownerId || p.hitIds.has(f.id))
                    continue;
                const dist = Math.hypot(f.x - p.x, f.z - p.z);
                if (dist <= f.radius + p.radius) {
                    // 1. Universal Parry Shield (0.2s frontal parry, reflects reflectable projectiles toward attacker)
                    if (f.universalParryTimer > 0 && !p.unparryable && this.isFrontalHit(f, p.x, p.z)) {
                        if (!f.universalParryTriggered) {
                            f.universalParryTriggered = true;
                            f.imagination = Math.min(f.maxImagination, f.imagination + exports.UNIVERSAL_PARRY_REWARD);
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
                            }
                            else {
                                p.vx = -p.vx * 1.28;
                                p.vz = -p.vz * 1.28;
                            }
                            p.ownerId = f.id;
                            p.attackId = parryAtkId;
                            p.damage = Math.round(p.damage * 1.35);
                            p.life = Math.max(p.life, 0.9);
                            p.color = weapons_1.WEAPONS[f.weaponId].colorHex;
                            p.hitIds.clear();
                        }
                        else {
                            destroyed = true;
                        }
                        this.emit('parry_success', {
                            fighterId: f.id,
                            x: f.x,
                            z: f.z,
                            color: weapons_1.WEAPONS[f.weaponId].colorHex,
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
                    const isHeavy = p.kind === 'car' ||
                        p.kind === 'giant_train' ||
                        p.kind === 'train_express' ||
                        p.kind === 'unknown_beam' ||
                        p.kind === 'cut_rock' ||
                        p.kind === 'bowling_giant' ||
                        p.kind === 'bowling_curve' ||
                        p.kind === 'crusher_drill' ||
                        p.kind === 'crusher_demo_arm';
                    const hitStopTier = p.kind === 'giant_train' || p.kind === 'crusher_demo_arm' || p.isBowlerUltBall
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
                    }
                    else if (p.kind === 'crusher_drill' && targetIsTitan && p.structDmgMult) {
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
                                if (!near.alive || near.id === owner.id || near.team === owner.team || near.id === f.id)
                                    continue;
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
                        this.addAquariumFish(owner, 1);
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
                            if (!near.alive || near.id === p.ownerId || near.id === f.id || (owner && near.team === owner.team))
                                continue;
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
                    // CHEMIST Normal/Charge: leave colorful reagent trace on hit + 2.6m splash on Charge
                    if (owner && (p.kind === 'chem_flask' || p.kind === 'chem_heavy')) {
                        const cKind = p.chemKind ?? 'red';
                        this.spawnChemTrace(owner, p.x, p.z, cKind, p.kind === 'chem_heavy' ? 2.2 : 1.65);
                        if (p.kind === 'chem_heavy') {
                            this.emit('slash', {
                                x: p.x,
                                z: p.z,
                                angle: 0,
                                radius: 2.6,
                                arc: Math.PI * 2,
                                color: p.color,
                                weaponId: 'chemkit',
                                isHeavy: true,
                            });
                            for (const near of this.fighters) {
                                if (!near.alive || near.id === p.ownerId || near.id === f.id || near.team === owner.team)
                                    continue;
                                const nd = Math.hypot(near.x - p.x, near.z - p.z);
                                if (nd <= 2.6 + near.radius) {
                                    const nl = nd || 1;
                                    this.applyDamage(near, owner, Math.round(p.damage * 0.75), ((near.x - p.x) / nl) * 8.0, ((near.z - p.z) / nl) * 8.0, p.color, true, {
                                        attackId: `${p.attackId}_chem_aoe`,
                                        hitStopTier: 'normal',
                                    });
                                }
                            }
                        }
                    }
                    // MOUSETRAP Charge: 2.2m snappy AoE splash + slow
                    if (owner && p.kind === 'mousetrap_heavy') {
                        this.emit('slash', { x: p.x, z: p.z, angle: 0, radius: 2.2, arc: Math.PI * 2, color: 0xf97316, weaponId: 'toymousetrap', isHeavy: true });
                        for (const near of this.fighters) {
                            if (!near.alive || near.id === p.ownerId || near.id === f.id || near.team === owner.team)
                                continue;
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
                    // SLIME Skill 1 「粘着キャッチ」: wall-safe pull (giant robots receive slow + atk slow instead of full pull) + +16 bonus at 3 stacks!
                    if (landed && owner && p.kind === 'slime_grab') {
                        const wasMaxSticky = f.slimeStickyStacks >= 3;
                        this.applySlimeStickyStack(f, 1);
                        const isGiantRobot = f.constTitanTimer > 0;
                        if (isGiantRobot) {
                            // Giant robots are not fully pulled — apply strong slow + attack speed debuff instead
                            f.slowTimer = Math.max(f.slowTimer, 2.8);
                            f.slowFactor = Math.min(f.slowFactor, 0.58);
                            f.slimeAtkSlowTimer = Math.max(f.slimeAtkSlowTimer, 2.8);
                        }
                        else if (f.positionControlImmunityTimer <= 0) {
                            const goalX = this.clampArena(owner.x + owner.facingX * (owner.radius + f.radius + 0.85));
                            const goalZ = this.clampArena(owner.z + owner.facingZ * (owner.radius + f.radius + 0.85));
                            this.pullFighterSafely(f, goalX, goalZ);
                            f.positionControlImmunityTimer = 1.5;
                        }
                        if (wasMaxSticky) {
                            this.applyDamage(f, owner, 16, 0, 0, 0xf472b6, true, {
                                attackId: `${p.attackId}_sticky_bonus`,
                                hitStopTier: 'heavy',
                            });
                        }
                    }
                    // CARD MAKER Normal/Charge/Custom: grant 制作Pt on hit & apply custom card effects!
                    if (landed && owner && (p.kind === 'card_blank' || p.kind === 'card_proto' || p.kind === 'card_custom')) {
                        const ptGain = (p.kind === 'card_blank' ? 12 : 18) * (owner.cardInStudio ? 2 : 1);
                        owner.cardCraftPoints = Math.min(100, owner.cardCraftPoints + ptGain);
                        if (p.cardEffect)
                            this.applyCardEffectOnHit(owner, f, p.cardEffect);
                        if (p.cardSecondaryEffect)
                            this.applyCardEffectOnHit(owner, f, p.cardSecondaryEffect);
                    }
                    // NORMAL PROGRAMMER VERSION UPDATE: code projectiles split into 2 mini code shots on enemy hit (never re-split!)
                    if (landed &&
                        owner &&
                        owner.characterId === 'programmer' &&
                        owner.imaginationReleased &&
                        !p.isSplitChild &&
                        (p.kind === 'code_shot' || p.kind === 'code_pierce') &&
                        this.projectiles.length < 48) {
                        const baseAng = Math.atan2(p.vz, p.vx);
                        const splitDmg = Math.max(3, Math.round(p.damage * 0.55));
                        for (const off of [-0.55, 0.55]) {
                            const sa = baseAng + off;
                            const sdx = Math.cos(sa);
                            const sdz = Math.sin(sa);
                            this.spawnProjectile(owner, 'code_mini', sdx, sdz, 22, 0.28, splitDmg, 3.0, 0.42, false, true, 0x38bdf8, `${p.attackId}_sp`, false, 0, { isSplitChild: true }, { x: f.x, z: f.z });
                            const spawned = this.projectiles[this.projectiles.length - 1];
                            if (spawned)
                                spawned.hitIds.add(f.id);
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
    updateSummons(dt) {
        for (let i = this.summons.length - 1; i >= 0; i--) {
            const s = this.summons[i];
            s.life -= dt;
            s.attackCooldown = Math.max(0, s.attackCooldown - dt);
            s.telegraphTimer = Math.max(0, s.telegraphTimer - dt);
            const owner = this.fighters.find((f) => f.id === s.ownerId) ?? null;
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
                // MOUSETRAP Skill 2 「おとり」: explodes if damaged (hp < maxHp) or enemy steps directly on it near end!
                if (s.hp < s.maxHp) {
                    this.explodeMousetrapDecoy(owner, s);
                    this.summons.splice(i, 1);
                    continue;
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
                const isHealerType = (!isLegend && (kind === 'healer' || fusion === 'guardian_titan')) ||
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
                            if (!ally.alive || ally.team !== owner.team)
                                continue;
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
                    const victim = this.fighters.find((f) => f.alive && f.id !== owner.id && f.team !== owner.team && Math.hypot(f.x - s.x, f.z - s.z) <= 3.2 + f.radius);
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
                const isGuardType = (!isLegend && (kind === 'golem' || fusion === 'slime_golem' || fusion === 'guardian_titan')) ||
                    (isLegend && legendKind === 'aegis_titan');
                let nearest = null;
                let bestDist = 17.0;
                for (const f of this.fighters) {
                    if (!f.alive || f.id === owner.id || f.team === owner.team)
                        continue;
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
                    const isFlanker = (!isLegend && (kind === 'assassin' || fusion === 'shadow_mech')) ||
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
                    const isRangedMon = isLegend ||
                        kind === 'mage' ||
                        kind === 'dragon' ||
                        fusion === 'arcane_dragon';
                    const desiredDist = isRangedMon ? 6.5 : 1.65;
                    const spd = isLegend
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
                                this.spawnProjectile(owner, 'duel_monster_shot', Math.cos(baseA + off), Math.sin(baseA + off), 23.0, 0.48, 16, 7.0, 0.60, false, true, s.color, `dleg_${this.nextAttackId++}`, false, 0, { noUltCharge: true });
                                const lastP = this.projectiles[this.projectiles.length - 1];
                                if (lastP) {
                                    lastP.x = s.x + s.facingX * 0.9;
                                    lastP.z = s.z + s.facingZ * 0.9;
                                }
                            }
                        }
                        else if (isRangedMon) {
                            const isFireAoE = (isLegend && legendKind === 'omega_dragon') || kind === 'dragon' || fusion === 'arcane_dragon';
                            const dmg = Math.round((isLegend ? 24 : fusion === 'arcane_dragon' ? 22 : kind === 'dragon' ? 19 : 12) * evoMult);
                            this.spawnProjectile(owner, 'duel_monster_shot', s.facingX, s.facingZ, 21.0, isFireAoE ? 0.65 : 0.42, dmg, isFireAoE ? 9.5 : 5.0, 0.68, isFireAoE, true, s.color, `dmon_${this.nextAttackId++}`, false, 0, { noUltCharge: true, maxPierceHits: isFireAoE ? 3 : 1 });
                            const lastP = this.projectiles[this.projectiles.length - 1];
                            if (lastP) {
                                lastP.x = s.x + s.facingX * 0.9;
                                lastP.z = s.z + s.facingZ * 0.9;
                            }
                            if (isFireAoE && d <= 4.8) {
                                this.emit('slash', { x: nearest.x, z: nearest.z, angle: 0, radius: 3.4, arc: Math.PI * 2, color: s.color, weaponId: 'deckcase', isHeavy: true });
                            }
                        }
                        else {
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
                                    if (w.ownerId === owner.id)
                                        continue;
                                    if (Math.hypot(w.x - s.x, w.z - s.z) <= 3.6) {
                                        w.hp -= Math.round(28 * evoMult);
                                        if (w.hp <= 0)
                                            this.walls.splice(wi, 1);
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
                // AQUARIUM Fish School summon: gentle homing up to 12m, +40% speed inside Water Stream, blocked by walls, 7 dmg (NEVER grants fish stacks!)
                if (s.spawnX !== undefined && s.spawnZ !== undefined && Math.hypot(s.x - s.spawnX, s.z - s.spawnZ) > 12.0) {
                    this.summons.splice(i, 1);
                    continue;
                }
                let nearest = null;
                let bestDist = 12.0;
                for (const f of this.fighters) {
                    if (!f.alive || f.id === owner.id || f.team === owner.team)
                        continue;
                    const d = Math.hypot(f.x - s.x, f.z - s.z);
                    if (d < bestDist) {
                        bestDist = d;
                        nearest = f;
                    }
                }
                let spd = 12.2;
                // +40% move speed inside any AQUARIUM water stream
                for (const z of this.zones) {
                    if (z.kind !== 'aquarium_stream')
                        continue;
                    const relX = s.x - z.x;
                    const relZ = s.z - z.z;
                    const along = relX * z.dirX + relZ * z.dirZ;
                    const across = -z.dirZ * relX + z.dirX * relZ;
                    if (Math.abs(along) <= (z.depth ?? 12) * 0.5 && Math.abs(across) <= (z.width ?? 3) * 0.5) {
                        spd *= 1.4;
                        break;
                    }
                }
                if (nearest) {
                    const curA = Math.atan2(s.facingZ, s.facingX);
                    const desA = Math.atan2(nearest.z - s.z, nearest.x - s.x);
                    let diff = desA - curA;
                    while (diff > Math.PI)
                        diff -= Math.PI * 2;
                    while (diff < -Math.PI)
                        diff += Math.PI * 2;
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
                if (Math.abs(s.x) > mapCityCrossing_1.ARENA_HALF_SIZE - 0.5 ||
                    Math.abs(s.z) > mapCityCrossing_1.ARENA_HALF_SIZE - 0.5 ||
                    (!this.isPointInEditorCut(s.x, s.z) && this.pointHitsStaticObstacle(s.x, s.z, s.radius * 0.6)) ||
                    this.pointHitsAnyEnemyWall(s.x, s.z, s.radius * 0.6, owner.id)) {
                    this.summons.splice(i, 1);
                    continue;
                }
                // Hit check (7 dmg, no fish stack gain)
                let hitEnemy = false;
                for (const f of this.fighters) {
                    if (!f.alive || f.id === owner.id || f.team === owner.team)
                        continue;
                    if (Math.hypot(f.x - s.x, f.z - s.z) <= f.radius + s.radius + 0.12) {
                        this.applyDamage(f, owner, 7, s.facingX * 3.5, s.facingZ * 3.5, 0xfb923c, false, {
                            attackId: `afish_${s.id}`,
                            hitStopTier: 'light',
                            noUltCharge: false,
                        });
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
                    if (!f.alive || f.id === owner.id || f.team === owner.team)
                        continue;
                    if (Math.hypot(f.x - s.x, f.z - s.z) <= 3.5 + f.radius) {
                        f.slowTimer = Math.max(f.slowTimer, 0.45);
                        f.slowFactor = Math.min(f.slowFactor, 0.7);
                    }
                }
                continue;
            }
            if (s.kind === 'aquarium_octopus') {
                // Sky Aquarium OCTOPUS: pulls nearby enemies within 4.5m toward center + deals 12 dmg once
                if (s.attackCooldown <= 0) {
                    s.attackCooldown = 9.0;
                    for (const f of this.fighters) {
                        if (!f.alive || f.id === owner.id || f.team === owner.team)
                            continue;
                        const dx = s.x - f.x;
                        const dz = s.z - f.z;
                        const d = Math.hypot(dx, dz);
                        if (d <= 4.5 + f.radius && d > 0.2) {
                            const pull = Math.min(2.5, d - 0.6);
                            const safe = this.findSafePoint(f.x + (dx / d) * pull, f.z + (dz / d) * pull, f.radius);
                            f.x = safe.x;
                            f.z = safe.z;
                            this.resolveFighterCollisions(f, false);
                            this.applyDamage(f, owner, 12, (dx / d) * 4.5, (dz / d) * 4.5, 0xfb923c, false, {
                                attackId: `aoct_${s.id}`,
                                hitStopTier: 'normal',
                            });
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
                        if (!other.alive || other.id === owner.id || other.team === owner.team)
                            continue;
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
                let nearest = null;
                let bestDist = 13.5;
                for (const f of this.fighters) {
                    if (!f.alive || f.id === owner.id || f.team === owner.team)
                        continue;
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
                        this.spawnProjectile(owner, 'const_turret_shot', s.facingX, s.facingZ, 21.0, 0.75, 11, 4.0, 0.38, false, true, 0xfacc15, `turret_${s.id}_${this.nextAttackId++}`, false, 0, { noUltCharge: true }, { x: s.x, z: s.z });
                    }
                }
                continue;
            }
            if (s.kind === 'unknown_soul') {
                // Autonomous ejected Rogue Soul (10s): chases nearest enemy & strikes repeatedly without despawning
                let nearest = null;
                let bestDist = 999;
                for (const f of this.fighters) {
                    if (!f.alive || f.id === s.ownerId)
                        continue;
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
                    }
                    else {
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
                    let nearest = null;
                    let bestDist = 999;
                    for (const f of this.fighters) {
                        if (!f.alive || f.id === s.ownerId)
                            continue;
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
                        }
                        else {
                            s.vx = (-dz / len) * 2.8;
                            s.vz = (dx / len) * 2.8;
                        }
                        const nextPt = this.findSafePoint(s.x + s.vx * dt, s.z + s.vz * dt, s.radius);
                        s.x = nextPt.x;
                        s.z = nextPt.z;
                        if (s.attackCooldown <= 0 && s.telegraphTimer <= 0 && bestDist < 16) {
                            s.telegraphTimer = 0.35;
                            s.attackCooldown = 1.45;
                            if (!s.mimicQueue)
                                s.mimicQueue = [];
                            const ultCloneDmg = Math.max(3, Math.round(weapons_1.WEAPONS.handmirror.combat.normalDamage * 0.3));
                            s.mimicQueue.push({ delay: 0.35, dirX: dx / len, dirZ: dz / len, damage: ultCloneDmg });
                        }
                    }
                }
                else {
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
                            this.spawnProjectile(owner, 'prism_beam', shot.dirX, shot.dirZ, 26 * exports.RANGED_NORMAL_SPEED_MULT, 0.32, shot.damage, 4.0, 0.78 * exports.RANGED_NORMAL_RANGE_MULT, false, true, 0x38bdf8, `mclone_${s.id}_${Math.floor(this.elapsed * 10)}`, false, 0, { bouncesLeft: bounces, reflectedCloneIds: new Set([s.id]), isMimic: true, noUltCharge: true, deflectable: true, applyOptimalRange: true }, { x: s.x, z: s.z });
                        }
                    }
                }
                continue;
            }
            if (s.kind === 'prog_cpu') {
                // GAME START Ally Mini CPU: orbits/approaches nearest enemy & fires code_mini shots (noUltCharge)
                let nearest = null;
                let bestDist = 15.0;
                for (const f of this.fighters) {
                    if (!f.alive || f.id === s.ownerId || f.team === owner.team)
                        continue;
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
                    }
                    else {
                        s.vx = (-dz / len) * (spd * 0.55);
                        s.vz = (dx / len) * (spd * 0.55);
                    }
                    const nextPt = this.findSafePoint(s.x + s.vx * dt, s.z + s.vz * dt, s.radius);
                    s.x = nextPt.x;
                    s.z = nextPt.z;
                    if (s.attackCooldown <= 0 && this.projectiles.length < 48) {
                        s.attackCooldown = s.isGoldenCpu ? 0.85 : 1.25;
                        this.spawnProjectile(owner, 'code_mini', dx / len, dz / len, 21, 0.3, s.isGoldenCpu ? 10 : 7, 4.0, 0.7, false, true, s.isGoldenCpu ? 0xfbbf24 : 0xa3e635, `pcpu_${s.id}_${Math.floor(this.elapsed * 4)}`, false, 0, { isSplitChild: true, noUltCharge: true }, { x: s.x, z: s.z });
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
                }
                else {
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
                        if (!target.alive || target.id === owner.id || target.team === owner.team)
                            continue;
                        if ((s.dashCooldowns[target.id] ?? 0) > 0)
                            continue;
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
                let bestTarget = null;
                let bestDist = 11.5;
                for (const cand of this.fighters) {
                    if (!cand.alive || cand.id === owner.id || cand.team === owner.team)
                        continue;
                    if ((s.dashCooldowns[cand.id] ?? 0) > 0)
                        continue;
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
                }
                else {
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
            // Default: paint_creature chases nearest enemy and explodes on contact
            let nearest = null;
            let bestDist = 999;
            for (const f of this.fighters) {
                if (!f.alive || f.id === s.ownerId)
                    continue;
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
                const speed = 10.5;
                s.vx = (dx / len) * speed;
                s.vz = (dz / len) * speed;
                s.facingX = dx / len;
                s.facingZ = dz / len;
                s.x = this.clampArena(s.x + s.vx * dt);
                s.z = this.clampArena(s.z + s.vz * dt);
                if (bestDist <= s.radius + nearest.radius + 0.35) {
                    this.applyDamage(nearest, owner, 24, (dx / len) * 11, (dz / len) * 11, s.color, true, {
                        attackId: `sum_${s.id}`,
                        hitStopTier: 'normal',
                        isMelee: false,
                        noUltCharge: true,
                    });
                    this.summons.splice(i, 1);
                }
            }
        }
    }
    updateWalls(dt) {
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
                    let bestT = null;
                    let bestD = 12.0;
                    for (const cand of this.fighters) {
                        if (!cand.alive || cand.id === owner.id || cand.team === owner.team)
                            continue;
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
                        this.spawnProjectile(owner, 'click_dart', dx, dz, 24.0, 0.38, 10, 4.0, 0.7, false, true, 0xa3e635, `term_${this.nextAttackId++}`, false, 0, { isCopiedAttack: true, noUltCharge: true }, { x: w.x, z: w.z });
                    }
                }
                else if (w.desktopAppKind === 'recovery') {
                    // RECOVERY: heals self & allies' Imagination (+6/s within 4.5m)
                    for (const ally of this.fighters) {
                        if (!ally.alive || ally.team !== owner.team)
                            continue;
                        if (Math.hypot(ally.x - w.x, ally.z - w.z) <= 4.5) {
                            ally.imagination = Math.min(ally.maxImagination, ally.imagination + 6.0 * dt);
                        }
                    }
                }
                else if (w.desktopAppKind === 'portal' && w.portalPairId) {
                    // PORTAL: links 2 windows for teleport (1.5s per-fighter cooldown)
                    const partner = this.walls.find((pw) => pw.id === w.portalPairId && pw.hp > 0 && pw.life > 0);
                    if (partner) {
                        for (const ally of this.fighters) {
                            if (!ally.alive || ally.team !== owner.team || ally.portalTeleportCd > 0)
                                continue;
                            if (Math.hypot(ally.x - w.x, ally.z - w.z) <= 1.55) {
                                const dest = this.findSafePoint(partner.x + ally.facingX * 1.35, partner.z + ally.facingZ * 1.35, ally.radius);
                                ally.x = dest.x;
                                ally.z = dest.z;
                                ally.portalTeleportCd = 1.5;
                                this.emit('dash', { fighterId: ally.id, x: dest.x, z: dest.z, dirX: ally.facingX, dirZ: ally.facingZ, color: 0x38bdf8 });
                            }
                        }
                    }
                }
                else if (w.desktopAppKind === 'recycle') {
                    // RECYCLE BIN: absorbs enemy normal (non-ult, non-unparryable) projectiles within 2.8m
                    for (let pi = this.projectiles.length - 1; pi >= 0; pi--) {
                        const pr = this.projectiles[pi];
                        if (pr.ownerId === owner.id || pr.unparryable || pr.kind === 'giant_train' || pr.isBowlerUltBall)
                            continue;
                        const pOwner = this.fighters.find((ft) => ft.id === pr.ownerId);
                        if (pOwner && pOwner.team === owner.team)
                            continue;
                        if (Math.hypot(pr.x - w.x, pr.z - w.z) <= 2.8 + pr.radius) {
                            this.emit('reflect', { x: pr.x, z: pr.z, color: 0x22d3ee });
                            this.projectiles.splice(pi, 1);
                        }
                    }
                }
            }
        }
    }
    updateItemBoxes(dt) {
        for (let i = this.itemBoxes.length - 1; i >= 0; i--) {
            const b = this.itemBoxes[i];
            b.life -= dt;
            if (b.life <= 0) {
                this.itemBoxes.splice(i, 1);
                continue;
            }
            for (const f of this.fighters) {
                if (!f.alive)
                    continue;
                if (Math.hypot(f.x - b.x, f.z - b.z) <= f.radius + b.radius) {
                    if (b.effect === 'bomb' && f.id !== b.ownerId) {
                        const owner = this.fighters.find((o) => o.id === b.ownerId) ?? null;
                        this.applyDamage(f, owner, 26, (f.x - b.x) * 8, (f.z - b.z) * 8, 0xf97316, true, {
                            attackId: `bomb_${b.id}`,
                            hitStopTier: 'heavy',
                            isMelee: false,
                        });
                    }
                    else if (b.effect === 'heal') {
                        f.hp = Math.min(f.maxHp, f.hp + 30);
                        f.imagination = Math.min(f.maxImagination, f.imagination + 25);
                    }
                    else {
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
    updateJumpPads(dt) {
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
                if (!f.alive || f.y > 0.5)
                    continue;
                if (Math.hypot(f.x - p.x, f.z - p.z) <= p.radius) {
                    f.vy = 13.5 * launchMult;
                    f.vx += f.facingX * 10 * launchMult;
                    f.vz += f.facingZ * 10 * launchMult;
                    f.speedBuffTimer = Math.max(f.speedBuffTimer, 1.5);
                }
            }
        }
    }
    updateTracks(dt) {
        for (let i = this.tracks.length - 1; i >= 0; i--) {
            this.tracks[i].life -= dt;
            if (this.tracks[i].life <= 0)
                this.tracks.splice(i, 1);
        }
    }
    updateZones(dt) {
        for (let i = this.zones.length - 1; i >= 0; i--) {
            const z = this.zones[i];
            z.life -= dt;
            if (z.life <= 0) {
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
                        const proj = {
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
                            hitIds: new Set(),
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
                            hitIds: new Set(),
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
                            hitIds: new Set(),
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
            }
            else if (z.kind === 'crusher_factory') {
                if (!owner || !owner.alive || !owner.imaginationReleased) {
                    this.zones.splice(i, 1);
                    continue;
                }
                z.life = owner.releaseTimer;
                continue;
            }
            else if (z.kind === 'chem_lab') {
                if (!owner || !owner.alive || !owner.imaginationReleased) {
                    this.zones.splice(i, 1);
                    continue;
                }
                z.life = owner.releaseTimer;
                continue;
            }
            else if (z.kind === 'mousetrap_house' ||
                z.kind === 'switch_lab' ||
                z.kind === 'slime_pool' ||
                z.kind === 'card_studio' ||
                z.kind === 'duel_field') {
                if (!owner || !owner.alive || !owner.imaginationReleased) {
                    this.zones.splice(i, 1);
                    continue;
                }
                z.life = owner.releaseTimer;
                continue;
            }
            else if (z.kind === 'mousetrap_snare' ||
                z.kind === 'mousetrap_pitfall' ||
                z.kind === 'mousetrap_spring' ||
                z.kind === 'mousetrap_bomb_box' ||
                z.kind === 'mousetrap_fake_heal') {
                if (z.trapArmedTimer && z.trapArmedTimer > 0) {
                    z.trapArmedTimer = Math.max(0, z.trapArmedTimer - dt);
                    continue;
                }
                if (!owner)
                    continue;
                let triggered = false;
                for (const ft of this.fighters) {
                    if (!ft.alive || ft.id === owner.id)
                        continue;
                    const dist = Math.hypot(ft.x - z.x, ft.z - z.z);
                    if (dist > z.radius + ft.radius * 0.45)
                        continue;
                    if (ft.team === owner.team) {
                        if (z.kind === 'mousetrap_spring') {
                            ft.speedBuffTimer = Math.max(ft.speedBuffTimer, 1.8);
                        }
                        continue;
                    }
                    // Enemy triggered the trap!
                    triggered = true;
                    this.fireMousetrapZoneEffect(owner, z, ft);
                    this.grantMousetrapMindStack(owner);
                    break;
                }
                if (triggered) {
                    const wasLinked = Boolean(z.trapLinked) || owner.mousetrapChainActiveTimer > 0;
                    const zx = z.x;
                    const zz = z.z;
                    this.zones.splice(i, 1);
                    if (wasLinked)
                        this.triggerMousetrapChain(owner, zx, zz);
                }
                continue;
            }
            else if (z.kind === 'switch_device') {
                if (z.switchRetriggerCd && z.switchRetriggerCd > 0) {
                    z.switchRetriggerCd = Math.max(0, z.switchRetriggerCd - dt);
                }
                if (!owner)
                    continue;
                // Handle DELAY gate pending countdown (only ticks when an event scheduled it!)
                if (z.switchDelayPending && z.switchDelayPending > 0) {
                    z.switchDelayPending -= dt;
                    if (z.switchDelayPending <= 0) {
                        z.switchDelayPending = 0;
                        const pow = z.switchDelayPower ?? 1.0;
                        this.propagateSwitchSignal(owner, z, pow, new Set([z.id]), 0);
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
                    const enemyNear = this.fighters.some((ft) => ft.alive && ft.id !== owner.id && ft.team !== owner.team && Math.hypot(ft.x - z.x, ft.z - z.z) <= z.radius + ft.radius * 0.4);
                    const wasActive = Boolean(z.switchSensorActive);
                    z.switchSensorActive = enemyNear;
                    if (enemyNear && !wasActive && (!z.switchRetriggerCd || z.switchRetriggerCd <= 0)) {
                        z.switchRetriggerCd = owner.imaginationReleased ? 1.4 : 2.2;
                        this.fireSwitchTriggerNode(owner, z, 1.05);
                    }
                }
                else if (devKind === 'timer') {
                    z.switchTimerAccum = (z.switchTimerAccum ?? 0) + dt;
                    const period = owner.imaginationReleased ? 2.6 : 3.5;
                    if (z.switchTimerAccum >= period) {
                        z.switchTimerAccum = 0;
                        this.fireSwitchTriggerNode(owner, z, 1.0);
                    }
                }
                else if (devKind === 'button') {
                    if (!z.switchRetriggerCd || z.switchRetriggerCd <= 0) {
                        const pressed = this.fighters.some((ft) => ft.alive && Math.hypot(ft.x - z.x, ft.z - z.z) <= z.radius + ft.radius * 0.35);
                        if (pressed) {
                            z.switchRetriggerCd = owner.imaginationReleased ? 1.6 : 2.5;
                            this.fireSwitchTriggerNode(owner, z, 1.15);
                        }
                    }
                }
                else if (owner.imaginationReleased && owner.switchLogicGate === 'OR' && z.switchLinked && (!z.switchRetriggerCd || z.switchRetriggerCd <= 0)) {
                    // OR-gate during からくり実験室: enemy stepping on any linked actuator triggers linked devices!
                    const stepped = this.fighters.some((ft) => ft.alive && ft.team !== owner.team && Math.hypot(ft.x - z.x, ft.z - z.z) <= z.radius + ft.radius * 0.4);
                    if (stepped) {
                        this.triggerAllSwitchDevices(owner, 1.15);
                    }
                }
                continue;
            }
            else if (z.kind === 'switch_big_button') {
                if (z.trapArmedTimer && z.trapArmedTimer > 0) {
                    z.trapArmedTimer = Math.max(0, z.trapArmedTimer - dt);
                    continue;
                }
                if (!owner)
                    continue;
                // Anyone (self, ally, or enemy!) stepping on the Giant Red Button presses it!
                const pressed = this.fighters.some((ft) => ft.alive && Math.hypot(ft.x - z.x, ft.z - z.z) <= z.radius + ft.radius * 0.35);
                if (pressed) {
                    const atkId = `bigbtn_${this.nextAttackId++}`;
                    this.emit('slash', { x: z.x, z: z.z, angle: 0, radius: 4.8, arc: Math.PI * 2, color: 0xef4444, weaponId: 'redbutton', isHeavy: true });
                    for (const ft of this.fighters) {
                        if (!ft.alive || ft.id === owner.id || ft.team === owner.team)
                            continue;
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
            }
            else if (z.kind === 'slime_trap') {
                if (z.trapArmedTimer && z.trapArmedTimer > 0) {
                    z.trapArmedTimer = Math.max(0, z.trapArmedTimer - dt);
                    continue;
                }
                if (!owner)
                    continue;
                let sprung = false;
                for (const ft of this.fighters) {
                    if (!ft.alive || ft.id === owner.id || ft.team === owner.team)
                        continue;
                    if (Math.hypot(ft.x - z.x, ft.z - z.z) <= z.radius + ft.radius * 0.45) {
                        sprung = true;
                        const dmg = z.slimeEnhanced ? 20 : 14;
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
                if (sprung)
                    this.zones.splice(i, 1);
                continue;
            }
            else if (z.kind === 'slime_predation') {
                if (!owner)
                    continue;
                // Pull nearby enemies smoothly inward (wall-safe; reduced pull on giant robots), then burst!
                for (const ft of this.fighters) {
                    if (!ft.alive || ft.id === owner.id || ft.team === owner.team)
                        continue;
                    const dx = z.x - ft.x;
                    const dz = z.z - ft.z;
                    const d = Math.hypot(dx, dz);
                    if (d <= z.radius + ft.radius && d > 0.6) {
                        const pullSpd = ft.constTitanTimer > 0 ? 1.6 : 5.4;
                        const stepX = ft.x + (dx / d) * pullSpd * dt;
                        const stepZ = ft.z + (dz / d) * pullSpd * dt;
                        if (!this.pointHitsStaticObstacle(stepX, stepZ, ft.radius * 0.85)) {
                            ft.x = this.clampArena(stepX);
                            ft.z = this.clampArena(stepZ);
                        }
                    }
                }
                if (z.life <= dt * 1.5) {
                    const atkId = `pred_${this.nextAttackId++}`;
                    this.emit('slash', { x: z.x, z: z.z, angle: 0, radius: z.radius, arc: Math.PI * 2, color: 0xf472b6, weaponId: 'slimejar', isHeavy: true });
                    for (const ft of this.fighters) {
                        if (!ft.alive || ft.id === owner.id || ft.team === owner.team)
                            continue;
                        const dx = ft.x - z.x;
                        const dz = ft.z - z.z;
                        const d = Math.hypot(dx, dz);
                        if (d <= z.radius + ft.radius) {
                            const len = d || 1;
                            const landed = this.applyDamage(ft, owner, 34, (dx / len) * 14.0, (dz / len) * 14.0, 0xf472b6, true, {
                                attackId: atkId,
                                hitStopTier: 'ult',
                                noUltCharge: true,
                            });
                            if (landed)
                                this.applySlimeStickyStack(ft, 2);
                        }
                    }
                    this.cameraShake = Math.max(this.cameraShake, 0.5);
                    this.zones.splice(i, 1);
                }
                continue;
            }
            else if (z.kind === 'card_trap' || z.kind === 'card_delay_aoe') {
                if (!owner || !z.cardDef)
                    continue;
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
                const hitEnemy = this.fighters.some((ft) => ft.alive && ft.id !== owner.id && ft.team !== owner.team && Math.hypot(ft.x - z.x, ft.z - z.z) <= z.radius + ft.radius * 0.45);
                if (hitEnemy) {
                    this.detonateCraftedCardAoE(owner, z.cardDef, z.x, z.z, `ctrap_${this.nextAttackId++}`);
                    this.zones.splice(i, 1);
                }
                continue;
            }
            else if (z.kind === 'chem_trace') {
                z.tickTimer += dt;
                if (z.tickTimer >= 1.0 && owner) {
                    z.tickTimer = 0;
                    const kind = z.chemKind ?? 'red';
                    for (const ft of this.fighters) {
                        if (!ft.alive)
                            continue;
                        if (Math.hypot(ft.x - z.x, ft.z - z.z) > z.radius + ft.radius * 0.5)
                            continue;
                        if (kind === 'green') {
                            if (ft.team === owner.team) {
                                ft.hp = Math.min(ft.maxHp, ft.hp + 4);
                            }
                        }
                        else if (ft.id !== owner.id && ft.team !== owner.team) {
                            if (kind === 'red') {
                                this.applyDamage(ft, owner, 4, 0, 0, z.color, false, {
                                    attackId: `ctrace_${z.id}_${Math.floor(this.elapsed)}`,
                                    hitStopTier: 'light',
                                    noUltCharge: true,
                                });
                            }
                            else {
                                ft.slowTimer = Math.max(ft.slowTimer, 1.1);
                                ft.slowFactor = Math.min(ft.slowFactor, 0.78);
                            }
                        }
                    }
                }
                continue;
            }
            else if (z.kind === 'aquarium_stream' ||
                z.kind === 'aquarium_whale_telegraph' ||
                z.kind === 'crusher_disassemble' ||
                z.kind === 'crusher_ult_telegraph' ||
                z.kind === 'chem_reaction') {
                continue;
            }
            if (z.kind === 'bowler_my_lane') {
                if (!owner || !owner.alive || !owner.imaginationReleased) {
                    this.zones.splice(i, 1);
                    continue;
                }
                z.life = owner.releaseTimer;
                continue;
            }
            else if (z.kind === 'bowler_ult_lane') {
                continue;
            }
            else if (z.kind === 'chronos_time_dominion') {
                if (!owner || !owner.alive || !owner.imaginationReleased) {
                    this.zones.splice(i, 1);
                    continue;
                }
                z.life = owner.releaseTimer;
                z.phase += dt;
                continue;
            }
            else if (z.kind === 'chronos_midnight_bell') {
                z.phase += dt;
                continue;
            }
            else if (z.kind === 'chronos_time_stop') {
                // 0.5s telegraph -> triggers 2.0s local time freeze on enemies, enemy projectiles, and enemy summons
                if (z.telegraphTimer !== undefined && z.telegraphTimer > 0) {
                    z.telegraphTimer = Math.max(0, z.telegraphTimer - dt);
                }
                else if (!z.timeStopTriggered) {
                    z.timeStopTriggered = true;
                    const ownerTeam = owner?.team;
                    for (const target of this.fighters) {
                        if (!target.alive || target.id === z.ownerId || (ownerTeam !== undefined && target.team === ownerTeam))
                            continue;
                        if (target.chronosTimeStopImmunity > 0)
                            continue; // 4s immunity prevents chain-freeze!
                        if (Math.hypot(target.x - z.x, target.z - z.z) <= z.radius + target.radius) {
                            target.chronosTimeStopTimer = Math.max(target.chronosTimeStopTimer, 2.0);
                            target.vx = 0;
                            target.vz = 0;
                        }
                    }
                    // Freeze enemy normal projectiles (store velocity and resume after 2s)
                    for (const proj of this.projectiles) {
                        if (proj.ownerId === z.ownerId || proj.unparryable || proj.kind === 'giant_train')
                            continue;
                        const pOwner = this.fighters.find((ft) => ft.id === proj.ownerId);
                        if (pOwner && ownerTeam !== undefined && pOwner.team === ownerTeam)
                            continue;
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
                        if (s.ownerId === z.ownerId)
                            continue;
                        const sOwner = this.fighters.find((ft) => ft.id === s.ownerId);
                        if (sOwner && ownerTeam !== undefined && sOwner.team === ownerTeam)
                            continue;
                        if (Math.hypot(s.x - z.x, s.z - z.z) <= z.radius + s.radius) {
                            s.timeFrozenTimer = Math.max(s.timeFrozenTimer ?? 0, 2.0);
                        }
                    }
                    this.emit('time_strike_sfx', { kind: 'time_stop', isPlayer: Boolean(owner?.isPlayer) });
                }
                continue;
            }
            else if (z.kind === 'chronos_clock_break') {
                // Giant 6m rotating clock face: Hour (slow, high dmg, wide), Minute (med, KB), Second (fast, low dmg)
                z.hourAngle = (z.hourAngle ?? 0) + 0.65 * dt;
                z.minuteAngle = (z.minuteAngle ?? 0) + 1.45 * dt;
                z.secondAngle = (z.secondAngle ?? 0) + 2.85 * dt;
                if (!z.handHitCooldowns)
                    z.handHitCooldowns = {};
                for (const k of Object.keys(z.handHitCooldowns)) {
                    z.handHitCooldowns[k] -= dt;
                    if (z.handHitCooldowns[k] <= 0)
                        delete z.handHitCooldowns[k];
                }
                if (owner) {
                    const hands = [
                        { key: 'H', angle: z.hourAngle, len: 4.5, halfWidth: 0.95, dmg: 26, kb: 10.5, cd: 1.1, heavy: true },
                        { key: 'M', angle: z.minuteAngle, len: 5.5, halfWidth: 0.65, dmg: 16, kb: 13.5, cd: 0.75, heavy: false },
                        { key: 'S', angle: z.secondAngle, len: 6.0, halfWidth: 0.42, dmg: 8, kb: 3.5, cd: 0.45, heavy: false },
                    ];
                    for (const target of this.fighters) {
                        if (!target.alive || target.id === owner.id || target.team === owner.team)
                            continue;
                        const relX = target.x - z.x;
                        const relZ = target.z - z.z;
                        if (Math.hypot(relX, relZ) > z.radius + target.radius)
                            continue;
                        for (const h of hands) {
                            const cdKey = `${target.id}:${h.key}`;
                            if ((z.handHitCooldowns[cdKey] ?? 0) > 0)
                                continue;
                            const hx = Math.cos(h.angle);
                            const hz = Math.sin(h.angle);
                            const projDist = relX * hx + relZ * hz;
                            if (projDist < 0 || projDist > h.len + target.radius)
                                continue;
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
            }
            else if (z.kind === 'editor_dropped_glasses') {
                if (!owner || !owner.alive || owner.editorGlassesLostTimer <= 0) {
                    this.zones.splice(i, 1);
                    continue;
                }
                z.life = owner.editorGlassesLostTimer;
                continue;
            }
            else if (z.kind === 'editor_cut_zone') {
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
            }
            else if (z.kind === 'desktop_world') {
                if (!owner || !owner.alive || !owner.imaginationReleased) {
                    this.zones.splice(i, 1);
                    continue;
                }
                z.x = owner.x;
                z.z = owner.z;
                z.life = owner.releaseTimer;
                continue;
            }
            else if (z.kind === 'click_strike') {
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
                        if (!f.alive || f.id === z.ownerId)
                            continue;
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
                                if (prevTs !== undefined && this.elapsed - prevTs <= 0.8 && !onCd) {
                                    finalStrikeDmg += 6;
                                    doubleClickProcced = true;
                                    owner.clickDoubleClickCd[f.id] = 3.0;
                                    delete owner.clickDoubleClickHits[f.id];
                                }
                                else {
                                    owner.clickDoubleClickHits[f.id] = this.elapsed;
                                }
                            }
                            const landed = this.applyDamage(f, owner, finalStrikeDmg, (dx / len) * 6.5, (dz / len) * 6.5, doubleClickProcced ? 0xa3e635 : z.color, doubleClickProcced || z.phase > 0, {
                                attackId: strikeId,
                                hitStopTier: doubleClickProcced || z.phase > 0 ? 'normal' : 'light',
                            });
                            if (landed && doubleClickProcced) {
                                f.slowTimer = Math.max(f.slowTimer, 0.5);
                                f.slowFactor = Math.min(f.slowFactor, 0.7);
                            }
                        }
                    }
                    // Also damage enemy summons
                    for (let si = this.summons.length - 1; si >= 0; si--) {
                        const s = this.summons[si];
                        if (!s || s.ownerId === z.ownerId)
                            continue;
                        if (Math.hypot(s.x - z.x, s.z - z.z) <= z.radius + s.radius) {
                            this.damageSummon(s, owner, dmg, z.color, z.phase > 0);
                        }
                    }
                    this.zones.splice(i, 1);
                }
                continue;
            }
            else if (z.kind === 'click_select') {
                // CLICK Charge Attack: SELECT AREA (6m x 6m) -> deals 22 dmg & marks up to 3 enemies as Selected for 5s (cyan outline)
                if (z.life <= dt * 1.1) {
                    const hw = (z.width ?? 6.0) * 0.5;
                    const hd = (z.depth ?? 6.0) * 0.5;
                    const angle = Math.atan2(z.dirX, z.dirZ);
                    const cos = Math.cos(-angle);
                    const sin = Math.sin(-angle);
                    const selected = [];
                    for (const f of this.fighters) {
                        if (!f.alive || f.id === z.ownerId || (owner && f.team === owner.team))
                            continue;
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
                            target.clickSelectedTimer = 5.0;
                        }
                    }
                    this.zones.splice(i, 1);
                }
                continue;
            }
            else if (z.kind === 'click_error_exe') {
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
                        if (!f.alive || f.id === z.ownerId || (owner && f.team === owner.team))
                            continue;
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
            }
            else if (z.kind === 'click_task_telegraph') {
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
                            if (!s || s.ownerId === z.ownerId)
                                continue;
                            const sOwner = this.fighters.find((ft) => ft.id === s.ownerId);
                            if (owner && sOwner && sOwner.team === owner.team)
                                continue;
                            if (s.kind === 'cattia_giant_cat' || s.isUltClone)
                                continue;
                            if (Math.hypot(s.x - z.x, s.z - z.z) <= z.radius + s.radius + 2.5) {
                                this.emit('reflect', { x: s.x, z: s.z, color: 0x22d3ee });
                                this.summons.splice(si, 1);
                                erased++;
                            }
                        }
                    }
                    else {
                        const targets = [];
                        for (const f of this.fighters) {
                            if (!f.alive || f.id === z.ownerId || (owner && f.team === owner.team))
                                continue;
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
                                if (taskOpt === 'attack')
                                    target.sealAttackTimer = Math.max(target.sealAttackTimer, 2.0);
                                else if (taskOpt === 'skill')
                                    target.sealSkillTimer = Math.max(target.sealSkillTimer, 2.0);
                                else if (taskOpt === 'dash')
                                    target.sealDashTimer = Math.max(target.sealDashTimer, 2.0);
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
                    if (!f.alive || f.id === z.ownerId)
                        continue;
                    if (Math.hypot(f.x - z.x, f.z - z.z) <= z.radius) {
                        f.slowTimer = Math.max(f.slowTimer, 0.4);
                    }
                }
                if (z.tickTimer <= 0) {
                    z.tickTimer = 0.55;
                    const tickAtkId = `rain_${z.id}_${Math.floor(this.elapsed * 2)}`;
                    for (const f of this.fighters) {
                        if (!f.alive || f.id === z.ownerId)
                            continue;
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
                        if (!s || s.ownerId === z.ownerId || s.kind !== 'unknown_soul')
                            continue;
                        if (Math.hypot(s.x - z.x, s.z - z.z) <= z.radius + s.radius) {
                            this.damageSummon(s, owner, 9, 0x60a5fa, false);
                        }
                    }
                }
            }
            else if (z.kind === 'stop_field') {
                for (const f of this.fighters) {
                    if (!f.alive || f.id === z.ownerId)
                        continue;
                    if (Math.hypot(f.x - z.x, f.z - z.z) <= z.radius) {
                        f.slowTimer = Math.max(f.slowTimer, 0.45);
                        if (owner)
                            this.triggerSignalPassive(owner);
                    }
                }
            }
            else if (z.kind === 'paint_puddle') {
                z.tickTimer -= dt;
                for (const f of this.fighters) {
                    if (!f.alive || f.id === z.ownerId)
                        continue;
                    if (Math.hypot(f.x - z.x, f.z - z.z) <= z.radius) {
                        f.slowTimer = Math.max(f.slowTimer, 0.45);
                    }
                }
                if (z.tickTimer <= 0) {
                    z.tickTimer = 0.65;
                    const tickAtkId = `paint_${z.id}_${Math.floor(this.elapsed * 2)}`;
                    for (const f of this.fighters) {
                        if (!f.alive || f.id === z.ownerId)
                            continue;
                        if (Math.hypot(f.x - z.x, f.z - z.z) <= z.radius) {
                            this.applyDamage(f, owner, 6, 0, 0, z.color, false, {
                                attackId: tickAtkId,
                                hitStopTier: 'light',
                                unparryable: true,
                            });
                        }
                    }
                    for (let si = this.summons.length - 1; si >= 0; si--) {
                        const s = this.summons[si];
                        if (!s || s.ownerId === z.ownerId || s.kind !== 'unknown_soul')
                            continue;
                        if (Math.hypot(s.x - z.x, s.z - z.z) <= z.radius + s.radius) {
                            this.damageSummon(s, owner, 6, z.color, false);
                        }
                    }
                }
            }
            else if (z.kind === 'intersection') {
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
            }
            else if (z.kind === 'bug_space') {
                // NORMAL PROGRAMMER Skill 1: 4m abnormal game space (drifts toward nearest enemy during VERSION UPDATE)
                if (owner && owner.alive && owner.imaginationReleased) {
                    let nearest = null;
                    let bestD = 18.0;
                    for (const f of this.fighters) {
                        if (!f.alive || f.id === z.ownerId || f.team === owner.team)
                            continue;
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
                        if (!f.alive || f.id === z.ownerId || (owner && f.team === owner.team))
                            continue;
                        if (Math.hypot(f.x - z.x, f.z - z.z) <= z.radius + f.radius * 0.5) {
                            if (bugType === 0) {
                                // 1. 当たり判定バグ (Hitbox Bug): +15% dmg taken (non-stacking)
                                f.bugHitboxTimer = Math.max(f.bugHitboxTimer, 2.5);
                                f.bugHitboxMult = Math.max(f.bugHitboxMult, hitboxMult);
                            }
                            else if (bugType === 1) {
                                // 2. 移動バグ (Movement Bug): -30% move speed (non-stacking)
                                f.slowTimer = Math.max(f.slowTimer, 2.0);
                                f.slowFactor = Math.min(f.slowFactor, slowFac);
                            }
                            else if (bugType === 2) {
                                // 3. 座標バグ (Coordinate Bug): safe short-distance shift (never inside walls or out of bounds)
                                const ang = Math.random() * Math.PI * 2;
                                const shiftDist = isChaos ? 2.2 : isQuality ? 1.3 : 1.8;
                                const safe = this.findSafePoint(f.x + Math.cos(ang) * shiftDist, f.z + Math.sin(ang) * shiftDist, f.radius);
                                f.x = safe.x;
                                f.z = safe.z;
                            }
                            else if (bugType === 3) {
                                // 4. 描画バグ (Render Bug): fake visual afterimages without altering hitbox
                                f.bugGhostTimer = Math.max(f.bugGhostTimer, 2.2);
                            }
                            else {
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
            }
            else if (z.kind === 'prog_game_world') {
                // NORMAL PROGRAMMER Ult: 20s handmade chaotic game world with sequential capped gimmicks
                if (z.life <= dt * 1.1) {
                    this.cleanupProgGameWorld(z.id, owner, true);
                    this.zones.splice(i, 1);
                    continue;
                }
                // Special Resonance 「ゲーム実況 — LET'S PLAY」 trigger & live gimmick speed editing
                if (owner && owner.alive) {
                    if (!z.resonanceActive) {
                        const allyEditor = this.fighters.find((ed) => ed.alive &&
                            ed.id !== owner.id &&
                            ed.team === owner.team &&
                            ed.characterId === 'editor' &&
                            Math.hypot(ed.x - z.x, ed.z - z.z) <= z.radius);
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
                                this.emitCustomBanter(owner, '「新作ゲーム実況してくれ！」 ／ EDITOR「了解！ バグ集で投稿するね！」', '「普通に実況してくれ！！」', '#c084fc', true);
                            }
                        }
                    }
                    else {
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
                    }
                    else if (step === 1) {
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
                    }
                    else if (step === 2) {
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
                    }
                    else if (step === 3) {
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
                    }
                    else if (step === 4) {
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
                    }
                    else {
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
            }
            else if (z.kind === 'prog_fall_telegraph' || z.kind === 'prog_minigame_aoe') {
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
                        if (!f.alive || f.id === z.ownerId || (owner && f.team === owner.team))
                            continue;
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
            }
            else if (z.kind === 'cattia_purr_zone') {
                if (!owner || !owner.alive) {
                    this.zones.splice(i, 1);
                    continue;
                }
                // Comfort zone follows CATTIA gently (move & normal attack allowed!)
                z.x = owner.x;
                z.z = owner.z;
                for (const f of this.fighters) {
                    if (!f.alive)
                        continue;
                    const isSelf = f.id === owner.id;
                    const isAlly = !isSelf && f.team === owner.team;
                    if (!isSelf && !isAlly)
                        continue;
                    if (Math.hypot(f.x - z.x, f.z - z.z) <= z.radius) {
                        const healRate = isSelf ? 0.03 : 0.015;
                        f.hp = Math.min(f.maxHp, f.hp + f.maxHp * healRate * dt);
                        const dr = isSelf ? 0.85 : 0.925;
                        // Non-stacking: keep strongest DR without multiplying
                        f.cattiaPurrBuffTimer = Math.max(f.cattiaPurrBuffTimer, 0.25);
                        f.cattiaPurrDrMult = Math.min(f.cattiaPurrDrMult, dr);
                    }
                }
            }
            else if (z.kind === 'anim_world') {
                if (!owner || !owner.alive || !owner.imaginationReleased) {
                    this.zones.splice(i, 1);
                    continue;
                }
                z.x = owner.x;
                z.z = owner.z;
            }
            else if (z.kind === 'anim_sfx_word') {
                // Materialized comic sound-effect attack (「ドン！」「バキッ！」) triggers once after 0.12s
                if (z.phase === 0 && z.tickTimer <= 0) {
                    z.phase = 1;
                    const atkId = `animword_${z.id}`;
                    for (const f of this.fighters) {
                        if (!f.alive || f.id === z.ownerId || (owner && f.team === owner.team))
                            continue;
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
            }
            else if (z.kind === 'music_stage') {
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
                        if (!f.alive || f.id === z.ownerId || (owner && f.team === owner.team))
                            continue;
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
            }
        }
    }
    cleanupProgGameWorld(zoneId, owner, emitBanner) {
        const srcZone = this.zones.find((z) => z.id === zoneId) ?? null;
        if (emitBanner && srcZone?.resonanceActive && owner) {
            const resEditor = this.fighters.find((f) => f.id === srcZone.resonanceEditorId && f.alive) ??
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
    applyDamage(target, attacker, damage, kbX, kbZ, color, isHeavy, opts) {
        if (!target.alive)
            return false;
        if (target.invulnTimer > 0) {
            if (target.characterId === 'cattia' &&
                target.dashTimer > 0 &&
                attacker &&
                attacker.id !== target.id &&
                attacker.team !== target.team &&
                target.cattiaBondDodgeCd <= 0) {
                target.cattiaBondDodgeCd = 0.6;
                this.addCattiaBond(target, 20, 'ナイスかいひ♪');
            }
            return false;
        }
        // Team friendly-fire guard (TEAM BATTLE & SANDBOX ally partner)
        if (attacker && attacker.id !== target.id && attacker.team === target.team)
            return false;
        const attackId = opts?.attackId ?? `hit_${this.nextAttackId++}`;
        const prevHitTs = target.recentHitAttackIds.get(attackId);
        if (prevHitTs !== undefined && this.elapsed - prevHitTs < 1.5) {
            return false;
        }
        const unparryable = opts?.unparryable ?? false;
        const isMelee = opts?.isMelee ?? false;
        // 1. Universal Parry Shield (frontal only, cannot parry unparryable attacks)
        if (target.universalParryTimer > 0 &&
            !unparryable &&
            attacker &&
            attacker.id !== target.id &&
            this.isFrontalHit(target, attacker.x, attacker.z)) {
            if (!target.universalParryTriggered) {
                target.universalParryTriggered = true;
                target.imagination = Math.min(target.maxImagination, target.imagination + exports.UNIVERSAL_PARRY_REWARD);
            }
            if (isMelee) {
                attacker.stunTimer = Math.max(attacker.stunTimer, exports.UNIVERSAL_PARRY_STAGGER);
            }
            const parryId = `parry_${this.nextAttackId++}`;
            this.applyCharacterHitStop(target, 'parry', parryId);
            this.applyCharacterHitStop(attacker, 'parry', parryId);
            target.invulnTimer = Math.max(target.invulnTimer, 0.22);
            this.emit('parry_success', {
                fighterId: target.id,
                x: target.x,
                z: target.z,
                color: weapons_1.WEAPONS[target.weaponId].colorHex,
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
            attacker.vx += (dx / len) * 14;
            attacker.vz += (dz / len) * 14;
            target.invulnTimer = 0.25;
            this.emitUmbrellaReleasedShockwave(target);
            this.triggerShigurePassive(target);
            return false;
        }
        // 3. NULL Skill 1 「空想盾」 — frontal white shield absorbs damage; timely guard (first 0.45s) emits shockwave!
        if (target.characterId === 'null' &&
            target.nullShieldTimer > 0 &&
            target.nullShieldHp > 0 &&
            (!attacker || this.isFrontalHit(target, attacker.x, attacker.z))) {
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
                    if (!other.alive || other.id === target.id)
                        continue;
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
            if (target.clickShieldHp <= 0)
                target.clickShieldTimer = 0;
            if (damage <= 0) {
                this.emit('reflect', { x: target.x, z: target.z, color: 0x22d3ee });
                return false;
            }
        }
        // 5. CONSTRUCTION BLOCK TITAN Skill 2 frontal block shield
        if (target.characterId === 'construction' &&
            target.constTitanTimer > 0 &&
            target.constTitanShieldTimer > 0 &&
            (!attacker || this.isFrontalHit(target, attacker.x, attacker.z))) {
            this.emit('reflect', { x: target.x, z: target.z, color: 0xfacc15 });
            return false;
        }
        // SANDBOX Player Invincibility (checked after parry/shield so players can still practice parrying!)
        if (this.mode === 'sandbox' && this.sandboxSettings.playerInvincible && target.isPlayer) {
            return false;
        }
        // Damage modifiers split into Damage Reduction (drMult <= 1) and Vulnerability (vulnMult >= 1)
        let drMult = 1.0;
        if (target.characterId === 'signal' && target.passiveBuffTimer > 0)
            drMult *= 0.8;
        if (target.cattiaPurrBuffTimer > 0)
            drMult *= target.cattiaPurrDrMult;
        if (target.characterId === 'musician' && target.musicBpm === 90)
            drMult *= 0.9;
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
        if (target.chronosTimeStopTimer > 0)
            drMult *= 0.5;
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
                if (opts?.isMelee)
                    crusherBonusMult *= 2.0;
                if (attacker.imaginationReleased)
                    crusherBonusMult *= 1.35;
            }
        }
        const totalArmorPierce = Math.min(0.85, analysisPierce + (opts?.armorPiercePct ?? 0));
        const effectiveDr = 1.0 - (1.0 - drMult) * (1.0 - totalArmorPierce);
        let vulnMult = 1.0;
        if (target.characterId === 'unknown' && target.unknownPossessedTimer > 0)
            vulnMult *= 1.15;
        if (target.inDreamLeakZone)
            vulnMult *= 1.2;
        if (target.bugHitboxTimer > 0)
            vulnMult *= target.bugHitboxMult;
        if (target.crusherDefDownTimer > 0)
            vulnMult *= 1.25;
        if (targetIsTitan && target.constTitanParts.armor.broken)
            vulnMult *= 1.25;
        const finalDamage = Math.max(1, Math.round(damage * effectiveDr * vulnMult * crusherBonusMult));
        target.recentHitAttackIds.set(attackId, this.elapsed);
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
        }
        else {
            target.hp = Math.max(0, target.hp - finalDamage);
        }
        // Apply melee +20% knockback resistance & rapid-hit knockback diminishing returns (prevents permanent KB lock)
        let kbMult = isMeleeArchetype(target.characterId) ? exports.MELEE_KB_RESIST_MULT : 1.0;
        if (Math.hypot(kbX, kbZ) > 0.5) {
            const diminish = Math.max(0.4, 1.0 - target.kbRecentHits * 0.2);
            kbMult *= diminish;
            target.kbRecentHits = Math.min(4, target.kbRecentHits + 1);
            target.kbDiminishTimer = 1.5;
        }
        target.vx += kbX * kbMult;
        target.vz += kbZ * kbMult;
        target.flashTimer = 0.16;
        target.invulnTimer = isHeavy ? 0.26 : 0.14;
        target.combatLockTimer = Math.max(target.combatLockTimer, 3.0);
        this.addUltGauge(target, finalDamage * 0.45);
        if (target.characterId === 'programmer' &&
            target.isPlayer &&
            target.hp > 0 &&
            target.progHitQuoteCooldown <= 0 &&
            Math.random() < 0.35) {
            target.progHitQuoteCooldown = 7.0;
            this.emitCustomBanter(target, '「ラグいって！」', '「それは実力だ」', '#a3e635', false);
        }
        // EDITOR Passive: 「メガネが本体」 — heavy knockback drops glasses (20s internal CD, 5s auto-recall)
        const kbMag = Math.hypot(kbX, kbZ);
        if (target.characterId === 'editor' &&
            target.hp > 0 &&
            kbMag >= 13.0 &&
            target.editorGlassesLostTimer <= 0 &&
            target.editorGlassesDropCd <= 0) {
            const kbxN = kbX / (kbMag || 1);
            const kbzN = kbZ / (kbMag || 1);
            const dropPt = this.findSafePoint(target.x + kbxN * 3.2, target.z + kbzN * 3.2, 0.7);
            target.editorGlassesLostTimer = 5.0;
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
        }
        else if (target.characterId === 'editor' &&
            target.isPlayer &&
            target.hp > 0 &&
            target.hp / target.maxHp < 0.35 &&
            target.progHitQuoteCooldown <= 0) {
            target.progHitQuoteCooldown = 9.0;
            this.emitCustomBanter(target, '「ここカットできない？」', '「現実から逃げるな」', '#a855f7', false);
        }
        if (attacker && attacker.id !== target.id) {
            target.lastHitBy = attacker.id;
            target.lastHitTimer = 5.0;
            attacker.damageDealt += finalDamage;
            if (!opts?.noUltCharge && !attackId.startsWith('ult_')) {
                this.addUltGauge(attacker, finalDamage * 0.75);
            }
            attacker.combatLockTimer = Math.max(attacker.combatLockTimer, 2.0);
            if (attacker.characterId === 'rei' &&
                (attackId.startsWith('s1_') || attackId.startsWith('s2_') || attackId.startsWith('bomb_'))) {
                this.triggerReiPassive(attacker);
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
        }
        else if (target.isPlayer || attacker?.isPlayer) {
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
        if (target.hp <= 0) {
            this.handleKO(target, attacker);
        }
        return true;
    }
    handleKO(victim, killer) {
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
        victim.aquariumFishStacks = 0;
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
        this.projectiles = this.projectiles.filter((pr) => !(pr.ownerId === victim.id && pr.kind === 'cat_feint'));
        if (victim.characterId === 'cattia') {
            // Cat Clone Soul NEVER vanishes on KO — it snuggles beside CATTIA!
            victim.cattiaMood = 'snuggle';
            victim.cattiaSoulWord = 'そばにいるよ';
            victim.cattiaSoulWordTimer = 5.0;
        }
        // Resolve any active duration-skill pending cooldowns into full cooldowns on KO (never reset CD to 0!)
        const vw = weapons_1.WEAPONS[victim.weaponId];
        if (victim.skill1PendingCd) {
            victim.skill1PendingCd = false;
            victim.skill1Cooldown = Math.max(victim.skill1Cooldown, Math.max(exports.MIN_SKILL_COOLDOWN, vw.combat.skill1Cooldown));
        }
        if (victim.skill2PendingCd) {
            victim.skill2PendingCd = false;
            victim.skill2Cooldown = Math.max(victim.skill2Cooldown, Math.max(exports.MIN_SKILL_COOLDOWN, vw.combat.skill2Cooldown));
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
        this.summons = this.summons.filter((s) => !(s.ownerId === victim.id &&
            (s.kind === 'unknown_soul' ||
                s.kind === 'mirror_clone' ||
                s.kind === 'prog_cpu' ||
                s.kind === 'cattia_giant_cat' ||
                s.kind === 'aquarium_fish' ||
                s.kind === 'aquarium_jellyfish' ||
                s.kind === 'aquarium_octopus' ||
                s.kind === 'aquarium_ray')));
        this.zones = this.zones.filter((z) => !(z.ownerId === victim.id && (z.kind === 'cattia_purr_zone' || z.kind === 'cattia_second_cat' || z.kind === 'aquarium_sky')));
        this.walls = this.walls.filter((w) => !(w.ownerId === victim.id && (w.isDesktopWindow || w.isMovingPlatform)));
        this.zones = this.zones.filter((z) => !(z.ownerId === victim.id &&
            (z.kind === 'dream_leak' ||
                z.kind === 'desktop_world' ||
                z.kind === 'bug_space' ||
                z.kind === 'prog_game_world' ||
                z.kind === 'editor_studio' ||
                z.kind === 'editor_dropped_glasses')));
        victim.alive = false;
        victim.deaths++;
        victim.respawnTimer = exports.RESPAWN_TIME;
        victim.vx = 0;
        victim.vz = 0;
        victim.isCharging = false;
        victim.parryTimer = 0;
        victim.universalParryTimer = 0;
        victim.universalParryRecoveryTimer = 0;
        victim.hitStopTimer = 0;
        victim.rideTimer = 0;
        victim.animOverdriveTimer = 0;
        victim.musicClimaxTimer = 0;
        victim.musicBpmTimer = 0;
        victim.musicBpm = 120;
        victim.constMenuTimer = 0;
        victim.constTitanTimer = 0;
        victim.constTitanHp = 0;
        victim.constTitanShieldTimer = 0;
        const resolvedKiller = killer ?? (victim.lastHitBy ? this.fighters.find((f) => f.id === victim.lastHitBy) ?? null : null);
        const weaponId = resolvedKiller ? resolvedKiller.weaponId : victim.weaponId;
        const wDef = weapons_1.WEAPONS[weaponId];
        if (resolvedKiller && resolvedKiller.id !== victim.id) {
            resolvedKiller.kos++;
            this.addUltGauge(resolvedKiller, 18);
            if (resolvedKiller.characterId === 'rei') {
                this.triggerReiPassive(resolvedKiller);
            }
            if (resolvedKiller.characterId === 'editor') {
                const lowHpComeback = resolvedKiller.hp / resolvedKiller.maxHp < 0.4 ? 5 : 0;
                this.awardEditorEngagement(resolvedKiller, 5, lowHpComeback);
            }
            const resZone = this.getActiveResonanceForTeam(resolvedKiller.team);
            if (resZone) {
                resZone.resLikes = Math.min(16, (resZone.resLikes ?? 0) + 4);
                resZone.resComments = Math.min(10, (resZone.resComments ?? 0) + 3);
                const resEd = this.fighters.find((ft) => ft.id === resZone.resonanceEditorId && ft.alive);
                if (resEd)
                    this.awardEditorEngagement(resEd, 2, 1);
            }
        }
        const entry = {
            id: this.nextFeedId++,
            killerName: resolvedKiller ? resolvedKiller.name : '都市ギミック',
            victimName: victim.name,
            weaponName: wDef.name,
            color: wDef.color,
            time: this.elapsed,
        };
        this.killFeed.unshift(entry);
        if (this.killFeed.length > 5)
            this.killFeed.pop();
        this.emit('ko', { killer: resolvedKiller, victim, weaponId, entry });
        if (victim.isPlayer) {
            this.emitBanter(victim, 'defeated', true);
        }
        else if (resolvedKiller?.isPlayer) {
            this.emitBanter(resolvedKiller, 'ko', false);
        }
    }
    respawnFighter(f) {
        let spawnX = mapCityCrossing_1.CITY_CROSSING_SPAWNS[0].x;
        let spawnZ = mapCityCrossing_1.CITY_CROSSING_SPAWNS[0].z;
        if (this.mode === 'sandbox' &&
            !f.isPlayer &&
            f.cpuBehavior !== 'mobile_attack' &&
            f.sandboxHomeX !== undefined &&
            f.sandboxHomeZ !== undefined) {
            spawnX = f.sandboxHomeX;
            spawnZ = f.sandboxHomeZ;
        }
        else {
            let bestSpawn = mapCityCrossing_1.CITY_CROSSING_SPAWNS[0];
            let bestScore = -1;
            for (const sp of mapCityCrossing_1.CITY_CROSSING_SPAWNS) {
                let minDist = 999;
                for (const other of this.fighters) {
                    if (!other.alive || other.id === f.id)
                        continue;
                    const d = Math.hypot(other.x - sp.x, other.z - sp.z);
                    if (d < minDist)
                        minDist = d;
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
        f.x = spawnX;
        f.y = 0;
        f.z = spawnZ;
        f.vx = 0;
        f.vz = 0;
        f.vy = 0;
        f.hp = f.maxHp;
        f.imagination = f.maxImagination;
        f.invulnTimer = 2.0;
        f.stunTimer = 0;
        f.stunImmunityTimer = 0;
        f.positionControlImmunityTimer = 0;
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
            this.emitBanter(f, 'respawn', true);
        }
    }
    // ---- Character-specific helpers for UNKNOWN, NULL, MIRROR, CLICK ----
    returnUnknownSoul(f, reason) {
        this.summons = this.summons.filter((s) => !(s.ownerId === f.id && s.kind === 'unknown_soul'));
        f.unknownSeparatedTimer = 0;
        f.unknownState =
            f.unknownPossessedTimer > 0 ? 'POSSESSED' : f.imaginationReleased ? 'DREAM_LEAK' : 'NORMAL';
        // Skill 2 cooldown starts ONLY once the soul returns to UNKNOWN's body
        f.skill2PendingCd = false;
        f.skill2Cooldown = weapons_1.WEAPONS.enigma.combat.skill2Cooldown;
        if (reason !== 'ko') {
            this.emit('skill', { fighterId: f.id, weaponId: f.weaponId, slot: 2, x: f.x, z: f.z, color: 0x3b82f6 });
            if (f.isPlayer) {
                if (reason === 'defeated') {
                    this.emitCustomBanter(f, '「……戻ってきちゃった。」', '「チッ、押し戻されたか……！」', '#3b82f6', true);
                }
                else {
                    this.emitCustomBanter(f, '「なんで戻ってくるんだよ！！」', '', '#3b82f6', true);
                }
            }
        }
    }
    damageSummon(s, attacker, damage, color, isHeavy = false) {
        if (s.hp <= 0)
            return;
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
            }
            else {
                this.summons = this.summons.filter((item) => item.id !== s.id);
            }
        }
    }
    fireUnknownOverwriteBeam(f) {
        const enh = f.unknownCannonEnhanced;
        const dmg = enh ? 38 : 28;
        const rad = enh ? 1.1 : 0.85;
        const atkId = `ubeam_${this.nextAttackId++}`;
        this.spawnProjectile(f, 'unknown_beam', f.unknownCannonDirX, f.unknownCannonDirZ, 34, rad, dmg, enh ? 15.0 : 10.0, 0.68, true, false, enh ? 0xef4444 : 0x991b1b, atkId, false, 0, { slowDuration: 2.0, slowFactor: 0.7 } // 30% slow for 2s
        );
        this.cameraShake = Math.max(this.cameraShake, enh ? 0.42 : 0.24);
    }
    consumeNullFatigue(f, key) {
        const mult = getNullFatigueMultiplier(f.nullFatigue[key]);
        f.nullFatigue[key] = Math.min(5, f.nullFatigue[key] + 1);
        f.nullFatigueDelay[key] = 1.8;
        return mult;
    }
    updateNullUltCombo(f, dt) {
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
            }
            else if (step === 1) {
                // 2. 盾突進 (Shield Bash)
                f.nullManifestKind = 'shield';
                f.nullManifestTimer = 0.28;
                f.vx += f.facingX * 14;
                f.vz += f.facingZ * 14;
                this.performMeleeArc(f, 3.8, 1.8, 18, 12.0, 0xe2e8f0, true, atkId, 'normal');
            }
            else if (step === 2) {
                // 3. 弾 (3-Way White Shots)
                f.nullManifestKind = 'shot';
                f.nullManifestTimer = 0.28;
                const base = Math.atan2(f.facingZ, f.facingX);
                for (const off of [-0.18, 0, 0.18]) {
                    const a = base + off;
                    this.spawnProjectile(f, 'null_shot', Math.cos(a), Math.sin(a), 28, 0.48, 16, 7.0, 0.75, true, true, 0xf8fafc, atkId, false);
                }
            }
            else if (step === 3) {
                // 4. 翼移動攻撃 (Wing Lunge Strike)
                f.nullManifestKind = 'wing';
                f.nullManifestTimer = 0.28;
                f.vx += f.facingX * 18;
                f.vz += f.facingZ * 18;
                this.performMeleeArc(f, 4.4, 2.1, 20, 10.0, 0xf8fafc, true, atkId, 'normal');
            }
            else if (step === 4) {
                // 5. 巨大拳フィニッシュ (Giant Fist Finisher)
                f.nullManifestKind = 'fist';
                f.nullManifestTimer = 0.42;
                this.performMeleeArc(f, 5.2, 2.5, 34, 22.0, 0xffffff, true, atkId, 'ult');
                this.cameraShake = Math.max(this.cameraShake, 0.55);
            }
        }
    }
    findBestMirrorClone(owner) {
        let best = null;
        let bestScore = -Infinity;
        for (const s of this.summons) {
            if (s.ownerId !== owner.id || s.kind !== 'mirror_clone')
                continue;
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
    findDragTarget(owner, dirX, dirZ) {
        const cursorX = this.clampArena(owner.x + dirX * 6.5);
        const cursorZ = this.clampArena(owner.z + dirZ * 6.5);
        let best = null;
        let bestDist = 4.2;
        for (const other of this.fighters) {
            if (!other.alive || other.id === owner.id)
                continue;
            const dToOwner = Math.hypot(other.x - owner.x, other.z - owner.z);
            if (dToOwner > 10.5)
                continue;
            const dToCursor = Math.hypot(other.x - cursorX, other.z - cursorZ);
            if (dToCursor < bestDist) {
                bestDist = dToCursor;
                best = other;
            }
        }
        return best;
    }
    openClickContextMenu(f) {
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
        }
        else {
            // Check for nearby movable wall/window or static obstacle at cursor
            const wall = this.walls.find((w) => Math.hypot(w.x - cursorX, w.z - cursorZ) <= 3.6);
            const staticOb = mapCityCrossing_1.CITY_CROSSING_OBSTACLES.find((ob) => Math.hypot(ob.x - cursorX, ob.z - cursorZ) <= Math.max(ob.w, ob.d) * 0.5 + 2.4);
            if (wall) {
                f.clickMenuContext = 'terrain';
                f.clickMenuTargetId = wall.id;
                f.clickMenuTargetX = wall.x;
                f.clickMenuTargetZ = wall.z;
            }
            else if (staticOb) {
                f.clickMenuContext = 'terrain';
                f.clickMenuTargetId = `ob_${staticOb.id}`;
                f.clickMenuTargetX = staticOb.x;
                f.clickMenuTargetZ = staticOb.z;
            }
            else {
                f.clickMenuContext = 'self';
                f.clickMenuTargetId = f.id;
                f.clickMenuTargetX = f.x;
                f.clickMenuTargetZ = f.z;
            }
        }
        f.clickMenuTimer = 3.0;
    }
    addClickClipboardItem(f, item) {
        const maxSlots = f.imaginationReleased ? 5 : 3;
        if (f.clickClipboard.length >= maxSlots) {
            f.clickClipboard.shift();
        }
        f.clickClipboard.push(item);
        f.clickActiveSlot = Math.max(0, f.clickClipboard.length - 1);
    }
    executeClickMenuChoice(f, choice) {
        if (choice === 'cancel')
            return;
        const w = weapons_1.WEAPONS.mouse;
        const atkId = `cmenu_${this.nextAttackId++}`;
        // PASTE from terrain menu shares Skill 2 PASTE logic & CT directly!
        if (choice === 'paste_terrain') {
            if (this.canUseSkill2(f)) {
                this.executeSkill2(f);
            }
            return;
        }
        const cost = getEffectiveImagCost(f, w.combat.skill1Imagination);
        if (f.imagination < cost)
            return;
        f.imagination = Math.max(0, f.imagination - cost);
        f.skill1Cooldown = Math.max(exports.MIN_SKILL_COOLDOWN, w.combat.skill1Cooldown);
        f.skillGlowTimer = 0.75;
        this.emit('skill', { fighterId: f.id, weaponId: 'mouse', slot: 1, x: f.x, z: f.z, color: 0x22d3ee });
        if (choice === 'drag') {
            const target = this.fighters.find((ft) => ft.id === f.clickMenuTargetId && ft.alive && ft.team !== f.team) ??
                this.findDragTarget(f, f.facingX, f.facingZ);
            if (target && target.team !== f.team) {
                const immune = target.invulnTimer > 0 ||
                    target.rideTimer > 0 ||
                    target.nullWingTimer > 0 ||
                    target.clickShieldTimer > 0 ||
                    target.positionControlImmunityTimer > 0;
                if (!immune) {
                    target.positionControlImmunityTimer = 2.5;
                    const dx = f.x - target.x;
                    const dz = f.z - target.z;
                    const dist = Math.hypot(dx, dz) || 1;
                    const pullDist = Math.min(4.0, Math.max(0.8, dist - 1.4));
                    const rawX = target.x + (dx / dist) * pullDist;
                    const rawZ = target.z + (dz / dist) * pullDist;
                    const hitWall = this.pointHitsStaticObstacle(rawX, rawZ, target.radius) ||
                        this.pointHitsAnyEnemyWall(rawX, rawZ, target.radius, target.id) ||
                        Math.abs(rawX) > mapCityCrossing_1.ARENA_HALF_SIZE - target.radius ||
                        Math.abs(rawZ) > mapCityCrossing_1.ARENA_HALF_SIZE - target.radius;
                    const dest = this.findSafePoint(rawX, rawZ, target.radius);
                    target.x = dest.x;
                    target.z = dest.z;
                    const dmg = 10 + (hitWall ? 8 : 0);
                    this.applyDamage(target, f, dmg, (dx / dist) * 6, (dz / dist) * 6, hitWall ? 0xfacc15 : 0x22d3ee, hitWall, {
                        attackId: atkId,
                        hitStopTier: hitWall ? 'normal' : 'light',
                    });
                    this.emit('slash', {
                        x: dest.x,
                        z: dest.z,
                        angle: Math.atan2(dz, dx),
                        radius: 2.2,
                        arc: Math.PI * 2,
                        color: hitWall ? 0xfacc15 : 0xa3e635,
                        weaponId: 'mouse',
                        isHeavy: hitWall,
                    });
                }
            }
        }
        else if (choice === 'copy_enemy') {
            const target = this.fighters.find((ft) => ft.id === f.clickMenuTargetId && ft.alive && ft.team !== f.team) ??
                this.findDragTarget(f, f.facingX, f.facingZ);
            const src = target?.lastNormalAttack ?? f.lastNormalAttack;
            if (target && src) {
                const wDef = weapons_1.WEAPONS[src.weaponId];
                this.addClickClipboardItem(f, {
                    id: `clip_${this.nextEntityId++}`,
                    kind: 'attack',
                    name: `${wDef.enName} 60%`,
                    icon: src.kind === 'melee_arc' ? '⚔' : '⚡',
                    color: src.color,
                    sourceWeaponId: src.weaponId,
                    sourceCharId: src.charId,
                    attackDamage: Math.max(4, Math.round(src.damage * 0.6)),
                    attackSpeed: src.speed || 24,
                    attackRange: src.range || 14,
                    attackKind: src.kind,
                });
                this.emit('reflect', { x: target.x, z: target.z, color: 0x22d3ee });
            }
        }
        else if (choice === 'cut') {
            const target = this.fighters.find((ft) => ft.id === f.clickMenuTargetId && ft.alive && ft.team !== f.team) ??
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
        }
        else if (choice === 'undo') {
            // UNDO: return to safe position from ~2s ago (NO HP / energy / CT rewind)
            let sample = f.clickUndoHistory[0];
            const targetTime = this.elapsed - 2.0;
            for (const h of f.clickUndoHistory) {
                if (h.t <= targetTime)
                    sample = h;
            }
            if (sample) {
                const safe = this.findSafePoint(sample.x, sample.z, f.radius);
                this.emit('dash', { fighterId: f.id, x: f.x, z: f.z, dirX: f.facingX, dirZ: f.facingZ, color: 0x22d3ee });
                f.x = safe.x;
                f.z = safe.z;
                f.invulnTimer = Math.max(f.invulnTimer, 0.25);
                this.emit('dash', { fighterId: f.id, x: f.x, z: f.z, dirX: f.facingX, dirZ: f.facingZ, color: 0xa3e635 });
            }
        }
        else if (choice === 'protect') {
            // PROTECT: 20% max HP shield for 4s
            f.clickShieldTimer = 4.0;
            f.clickShieldHp = Math.max(20, Math.round(f.maxHp * 0.2));
            this.emit('reflect', { x: f.x, z: f.z, color: 0x22d3ee });
        }
        else if (choice === 'refresh') {
            // REFRESH: +15 Imagination, -2s Skill 2 CT
            f.imagination = Math.min(f.maxImagination, f.imagination + 15);
            f.skill2Cooldown = Math.max(0, f.skill2Cooldown - 2.0);
            this.emit('pickup', { x: f.x, z: f.z, effect: 'speed' });
        }
        else if (choice === 'copy_terrain') {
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
            }
            else {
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
        }
        else if (choice === 'move_terrain') {
            const wall = this.walls.find((wl) => wl.id === f.clickMenuTargetId) ??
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
    executeClickPaste(f, attackId) {
        const slotIdx = Math.min(f.clickActiveSlot, Math.max(0, f.clickClipboard.length - 1));
        const item = f.clickClipboard[slotIdx];
        if (!item) {
            // Empty clipboard: fire a crisp Giant Cursor Shot (18 dmg)
            this.spawnProjectile(f, 'click_heavy', f.facingX, f.facingZ, 24.0, 0.55, 18, 8.5, 0.75, false, true, 0x22d3ee, attackId, false, 0, { isCopiedAttack: true });
            return;
        }
        // Consume active clipboard slot
        f.clickClipboard.splice(slotIdx, 1);
        f.clickActiveSlot = Math.max(0, Math.min(f.clickActiveSlot, f.clickClipboard.length - 1));
        if (item.kind === 'attack') {
            const dmg = Math.max(4, item.attackDamage ?? 10);
            if (item.attackKind === 'melee_arc') {
                this.performMeleeArc(f, item.attackRange ?? 4.0, 1.9, dmg, 8.0, item.color, false, `${attackId}_paste`, 'normal');
            }
            else {
                const pKind = item.attackKind ?? 'click_dart';
                const spd = item.attackSpeed ?? 24;
                const life = Math.max(0.45, Math.min(0.9, (item.attackRange ?? 14) / Math.max(10, spd)));
                this.spawnProjectile(f, pKind, f.facingX, f.facingZ, spd, 0.44, dmg, 6.5, life, false, true, item.color, `${attackId}_paste`, false, 0, { isCopiedAttack: true });
            }
        }
        else if (item.kind === 'obstacle' || item.kind === 'window') {
            // Cap max 3 pasted objects at once
            const existingPasted = this.walls.filter((wl) => wl.ownerId === f.id && wl.isPastedObject);
            if (existingPasted.length >= 3) {
                const oldestIdx = this.walls.indexOf(existingPasted[0]);
                if (oldestIdx >= 0)
                    this.walls.splice(oldestIdx, 1);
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
                life: 8.0,
                maxLife: 8.0,
                color: item.color,
                isDesktopWindow: item.kind === 'window',
                isPastedObject: true,
                desktopAppKind: item.appKind,
            });
            this.emit('reflect', { x: safe.x, z: safe.z, color: item.color });
        }
    }
    launchClickDesktopApp(f, app) {
        if (!f.imaginationReleased || f.characterId !== 'click')
            return;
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
                if (!oldest)
                    break;
                this.walls.splice(this.walls.indexOf(oldest), 1);
            }
            const p1 = this.findSafePoint(f.x + f.facingX * 2.4, f.z + f.facingZ * 2.4, 0.8);
            const p2 = this.findSafePoint(f.x + f.facingX * 9.5, f.z + f.facingZ * 9.5, 0.8);
            const id1 = `wall_${this.nextEntityId++}`;
            const id2 = `wall_${this.nextEntityId++}`;
            const life = Math.max(2.0, f.releaseTimer);
            this.walls.push({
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
            }, {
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
            });
            this.emit('reflect', { x: p1.x, z: p1.z, color: 0x38bdf8 });
            return;
        }
        // Single-window apps: FIREWALL, TERMINAL, RECOVERY, RECYCLE BIN (max 4 windows total)
        if (curWindows.length >= 4) {
            const oldestIdx = this.walls.indexOf(curWindows[0]);
            if (oldestIdx >= 0)
                this.walls.splice(oldestIdx, 1);
        }
        const wx = this.clampArena(f.x + f.facingX * 4.5);
        const wz = this.clampArena(f.z + f.facingZ * 4.5);
        const safe = this.findSafePoint(wx, wz, 0.9);
        const colorMap = {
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
    openClickTaskManager(f) {
        if (f.clickTaskTimer > 0) {
            f.clickTaskTimer = 0;
            return;
        }
        const dist = this.resolveCastDist(f, 5.5, 1.0, 9.0);
        f.clickTaskCenterX = this.clampArena(f.x + f.facingX * dist);
        f.clickTaskCenterZ = this.clampArena(f.z + f.facingZ * dist);
        f.clickTaskTimer = 3.0;
    }
    executeClickTaskChoice(f, choice) {
        if (choice === 'cancel')
            return;
        const w = weapons_1.WEAPONS.mouse;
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
    spawnClickDesktopWindows(f, count) {
        const existing = this.walls.filter((w) => w.ownerId === f.id && w.isDesktopWindow).length;
        const toSpawn = Math.min(count, Math.max(0, 4 - existing));
        for (let i = 0; i < toSpawn; i++) {
            const lat = toSpawn === 2 ? (i === 0 ? -2.8 : 2.8) : 0;
            const wx = this.clampArena(f.x + f.facingX * 4.8 - f.facingZ * lat);
            const wz = this.clampArena(f.z + f.facingZ * 4.8 + f.facingX * lat);
            if (!this.isSafeDesktopWindowSpot(wx, wz, 3.6, f.id))
                continue;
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
    isSafeDesktopWindowSpot(x, z, width, ownerId) {
        // Disallow overlapping any fighter or completely enclosing an enemy
        for (const f of this.fighters) {
            if (!f.alive)
                continue;
            if (Math.hypot(f.x - x, f.z - z) < f.radius + width * 0.45)
                return false;
            // Prevent placing 3rd wall too tightly around an enemy already near 2 desktop windows
            if (f.id !== ownerId) {
                let nearWins = 0;
                for (const w of this.walls) {
                    if (w.isDesktopWindow && Math.hypot(f.x - w.x, f.z - w.z) < 3.6)
                        nearWins++;
                }
                if (nearWins >= 2 && Math.hypot(f.x - x, f.z - z) < 3.6)
                    return false;
            }
        }
        return true;
    }
    findSafePoint(tx, tz, radius) {
        let x = this.clampArena(tx);
        let z = this.clampArena(tz);
        for (let iter = 0; iter < 3; iter++) {
            for (const ob of mapCityCrossing_1.CITY_CROSSING_OBSTACLES) {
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
                    }
                    else {
                        x += radius + 0.2;
                    }
                }
            }
            x = this.clampArena(x);
            z = this.clampArena(z);
        }
        return { x, z };
    }
    triggerReiPassive(f) {
        if (f.characterId !== 'rei' || f.passiveProcCooldown > 0)
            return;
        f.passiveProcCooldown = 0.8;
        f.passiveBuffTimer = 3.0;
        f.speedBuffTimer = Math.max(f.speedBuffTimer, 3.0);
        f.imagination = Math.min(f.maxImagination, f.imagination + 12);
        f.skillGlowTimer = Math.max(f.skillGlowTimer, 0.35);
    }
    triggerShigurePassive(f) {
        if (f.characterId !== 'shigure' || f.passiveProcCooldown > 0)
            return;
        f.passiveProcCooldown = 0.5;
        f.passiveBuffTimer = 2.0;
        f.hp = Math.min(f.maxHp, f.hp + 14);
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
            if (!other.alive || other.id === f.id)
                continue;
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
    triggerSignalPassive(f) {
        if (f.characterId !== 'signal' || f.passiveProcCooldown > 0)
            return;
        f.passiveProcCooldown = 1.2;
        f.passiveBuffTimer = Math.max(f.passiveBuffTimer, 3.5);
        f.skill1Cooldown = Math.max(0, f.skill1Cooldown - 0.8);
        f.skill2Cooldown = Math.max(0, f.skill2Cooldown - 0.8);
    }
    isNearOwnPaintCreation(f) {
        const rad = 6.5;
        for (const z of this.zones) {
            if (z.ownerId === f.id && (z.kind === 'paint_puddle' || z.kind === 'paint_world')) {
                if (Math.hypot(f.x - z.x, f.z - z.z) <= z.radius + 2.5)
                    return true;
            }
        }
        for (const w of this.walls) {
            if (w.ownerId === f.id && Math.hypot(f.x - w.x, f.z - w.z) <= rad)
                return true;
        }
        for (const s of this.summons) {
            if (s.ownerId === f.id && Math.hypot(f.x - s.x, f.z - s.z) <= rad)
                return true;
        }
        return false;
    }
    emitCustomBanter(f, dreamerLine, soulLine, color, force = false) {
        if (!force && this.quoteCooldown > 0)
            return;
        this.quoteCooldown = 3.2;
        const cDef = characters_1.CHARACTERS[f.characterId];
        const w = weapons_1.WEAPONS[f.weaponId];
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
    emitBanter(f, category, force = false, preferredIdx) {
        if (!force && this.quoteCooldown > 0)
            return;
        const cDef = characters_1.CHARACTERS[f.characterId];
        const w = weapons_1.WEAPONS[f.weaponId];
        const list = cDef.banter[category];
        if (!list || list.length === 0)
            return;
        this.quoteCooldown = 3.6;
        const idx = preferredIdx !== undefined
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
    emitQuote(f, text, force = false) {
        if (!force && this.quoteCooldown > 0)
            return;
        this.quoteCooldown = 3.2;
        const cDef = characters_1.CHARACTERS[f.characterId];
        const w = weapons_1.WEAPONS[f.weaponId];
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
    isPointOnTrack(x, z) {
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
    getOnlineMoveSpeed(f) {
        let speed = BASE_MOVE_SPEED * weapons_1.WEAPONS[f.weaponId].combat.moveSpeedMult * (isMeleeArchetype(f.characterId) ? exports.MELEE_SPEED_MULT : 1);
        if (f.isCharging)
            speed *= .62;
        if (f.slowTimer > 0)
            speed *= Math.max(.5, f.slowFactor);
        if (f.speedBuffTimer > 0)
            speed *= 1.25;
        if (f.characterId === 'cattia' && f.cattiaInSecondCat)
            speed *= 1.2;
        return speed;
    }
    resolveFighterCollisions(f, flying = false) {
        const limit = mapCityCrossing_1.ARENA_HALF_SIZE - f.radius;
        f.x = Math.max(-limit, Math.min(limit, f.x));
        f.z = Math.max(-limit, Math.min(limit, f.z));
        const inEditorCut = this.isPointInEditorCut(f.x, f.z);
        // Static obstacles (AABB vs circle; NULL Wing flight can clear low/mid obstacles; EDITOR CUT temporarily makes walls passable)
        if (!inEditorCut) {
            for (const ob of mapCityCrossing_1.CITY_CROSSING_OBSTACLES) {
                if (flying && ob.kind !== 'building')
                    continue;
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
                    }
                    else {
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
    resolveFighterSeparation() {
        for (let i = 0; i < this.fighters.length; i++) {
            const a = this.fighters[i];
            if (!a.alive)
                continue;
            for (let j = i + 1; j < this.fighters.length; j++) {
                const b = this.fighters[j];
                if (!b.alive)
                    continue;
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
    awardEditorEngagement(f, likes, comments) {
        if (f.characterId !== 'editor')
            return;
        const mult = f.editorInStudio ? 1.5 : 1.0;
        if (likes > 0) {
            f.editorLikes = Math.min(30, Math.round((f.editorLikes + likes * mult) * 10) / 10);
        }
        if (comments > 0) {
            f.editorComments = Math.min(20, Math.round((f.editorComments + comments * mult) * 10) / 10);
        }
    }
    isPointInEditorCut(x, z) {
        for (const zone of this.zones) {
            if (zone.kind !== 'editor_cut_zone')
                continue;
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
    pushFightersOutOfRestoredCut(zone) {
        for (const f of this.fighters) {
            if (!f.alive)
                continue;
            if (Math.hypot(f.x - zone.x, f.z - zone.z) <= 4.5 && this.pointHitsStaticObstacle(f.x, f.z, f.radius)) {
                const safe = this.findSafePoint(f.x, f.z, f.radius);
                f.x = safe.x;
                f.z = safe.z;
            }
        }
    }
    pointHitsAnyEnemyWall(x, z, r, ownerId) {
        for (const w of this.walls) {
            if (w.ownerId === ownerId)
                continue;
            if (this.pointHitsWall(x, z, r, w))
                return true;
        }
        return false;
    }
    pointHitsStaticObstacle(x, z, r) {
        for (const ob of mapCityCrossing_1.CITY_CROSSING_OBSTACLES) {
            if (x >= ob.x - ob.w * 0.5 - r &&
                x <= ob.x + ob.w * 0.5 + r &&
                z >= ob.z - ob.d * 0.5 - r &&
                z <= ob.z + ob.d * 0.5 + r) {
                return true;
            }
        }
        return false;
    }
    resolveStaticObstacles(x, z, r) {
        let rx = x;
        let rz = z;
        for (const ob of mapCityCrossing_1.CITY_CROSSING_OBSTACLES) {
            const halfW = ob.w * 0.5 + r;
            const halfD = ob.d * 0.5 + r;
            const dx = rx - ob.x;
            const dz = rz - ob.z;
            if (Math.abs(dx) < halfW && Math.abs(dz) < halfD) {
                const penX = halfW - Math.abs(dx);
                const penZ = halfD - Math.abs(dz);
                if (penX < penZ) {
                    rx += dx >= 0 ? penX : -penX;
                }
                else {
                    rz += dz >= 0 ? penZ : -penZ;
                }
            }
        }
        return { x: this.clampArena(rx), z: this.clampArena(rz) };
    }
    pointHitsWall(x, z, r, w) {
        const cos = Math.cos(-w.angle);
        const sin = Math.sin(-w.angle);
        const lx = (x - w.x) * cos - (z - w.z) * sin;
        const lz = (x - w.x) * sin + (z - w.z) * cos;
        return Math.abs(lx) <= w.width * 0.5 + r && Math.abs(lz) <= w.depth * 0.5 + r;
    }
    getConstBlockCount(ownerId) {
        let c = 0;
        for (const w of this.walls) {
            if (w.ownerId === ownerId && w.isConstBlock)
                c++;
        }
        return c;
    }
    trimConstBlocks(owner, maxBlocks) {
        const owned = this.walls
            .filter((w) => w.ownerId === owner.id && w.isConstBlock)
            .sort((a, b) => (a.createdAt ?? 0) - (b.createdAt ?? 0));
        while (owned.length > maxBlocks) {
            const oldest = owned.shift();
            const idx = this.walls.indexOf(oldest);
            if (idx >= 0)
                this.walls.splice(idx, 1);
        }
    }
    isSafeConstBlockSpot(x, z) {
        if (Math.abs(x) > mapCityCrossing_1.ARENA_HALF_SIZE - 2.2 || Math.abs(z) > mapCityCrossing_1.ARENA_HALF_SIZE - 2.2)
            return false;
        // Never block spawn points
        for (const sp of mapCityCrossing_1.CITY_CROSSING_SPAWNS) {
            if (Math.hypot(x - sp.x, z - sp.z) < 3.0)
                return false;
        }
        // Never place directly on top of any fighter (prevents trapping)
        for (const ft of this.fighters) {
            if (!ft.alive)
                continue;
            if (Math.hypot(x - ft.x, z - ft.z) < ft.radius + 1.15)
                return false;
        }
        // Never overlap static obstacles
        if (this.pointHitsStaticObstacle(x, z, 0.72))
            return false;
        return true;
    }
    placeConstBlocks(f, count) {
        const maxBlocks = f.imaginationReleased ? 12 : 6;
        const perpX = -f.facingZ;
        const perpZ = f.facingX;
        const placeDist = f.autoAimTargetDist !== null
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
            if (!this.isSafeConstBlockSpot(bx, bz))
                continue;
            // Passive 「構造強化」: count adjacent own blocks within 3.2m (max +30%, no infinite stacking!)
            let adjCount = 0;
            for (const w of this.walls) {
                if (w.ownerId === f.id && w.isConstBlock && Math.hypot(w.x - bx, w.z - bz) <= 3.2) {
                    adjCount++;
                }
            }
            const structBonusPct = Math.min(30, adjCount * 10);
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
    executeConstBuildChoice(f, choice) {
        f.constMenuTimer = 0;
        if (f.skill2Cooldown > 0 || f.constTitanTimer > 0)
            return;
        const needed = choice === 'jumppad' ? 2 : 3;
        const owned = this.walls
            .filter((w) => w.ownerId === f.id && w.isConstBlock)
            .sort((a, b) => (a.createdAt ?? 0) - (b.createdAt ?? 0));
        const cost = getEffectiveImagCost(f, weapons_1.WEAPONS.blocks.combat.skill2Imagination);
        if (owned.length < needed || f.imagination < cost)
            return;
        // Consume oldest blocks & deduct imagination + start 15s CD only upon actual build!
        const consumed = owned.slice(0, needed);
        let cx = 0;
        let cz = 0;
        for (const b of consumed) {
            cx += b.x;
            cz += b.z;
            const idx = this.walls.indexOf(b);
            if (idx >= 0)
                this.walls.splice(idx, 1);
        }
        cx = this.clampArena(cx / consumed.length);
        cz = this.clampArena(cz / consumed.length);
        f.imagination = Math.max(0, f.imagination - cost);
        f.skill2Cooldown = Math.max(exports.MIN_SKILL_COOLDOWN, weapons_1.WEAPONS.blocks.combat.skill2Cooldown);
        f.skillGlowTimer = 0.85;
        const creativeMult = f.imaginationReleased ? 1.2 : 1.0;
        const sandboxMult = f.resonanceKind === 'sandbox_game' && f.resonanceBuffTimer > 0 ? 1.25 : 1.0;
        if (choice === 'turret') {
            // 砲台 (Turret): 3 blocks, cap 2 active turrets
            const ownTurrets = this.summons.filter((s) => s.ownerId === f.id && s.kind === 'const_turret');
            if (ownTurrets.length >= 2) {
                const oi = this.summons.indexOf(ownTurrets[0]);
                if (oi >= 0)
                    this.summons.splice(oi, 1);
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
                life: 14.0,
                maxLife: 14.0,
                color: 0xf97316,
                attackCooldown: 0.5,
                telegraphTimer: 0,
            });
        }
        else if (choice === 'jumppad') {
            // ジャンプ台 (Jump Pad): 2 blocks, cap 2 active
            const ownPads = this.jumpPads.filter((jp) => jp.ownerId === f.id && jp.isConstJumpPad);
            if (ownPads.length >= 2) {
                const oi = this.jumpPads.indexOf(ownPads[0]);
                if (oi >= 0)
                    this.jumpPads.splice(oi, 1);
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
        }
        else {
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
    tryTriggerSpecialResonance(f) {
        if (f.resonanceGauge < 60 || f.resonanceBuffTimer > 0)
            return;
        const pairs = [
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
            if (f.characterId !== pair.a && f.characterId !== pair.b)
                continue;
            const otherChar = f.characterId === pair.a ? pair.b : pair.a;
            const ally = this.fighters.find((ft) => ft.alive && ft.id !== f.id && ft.team === f.team && ft.characterId === otherChar);
            if (!ally)
                continue;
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
            }
            else if (pair.kind === 'sandbox_game') {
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
            }
            else if (pair.kind === 'time_strike') {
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
            }
            else if (pair.kind === 'curve_edit') {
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
            }
            else if (pair.kind === 'hyper_bowling') {
                // BOWLER × EDITOR: fire 1 high-speed special bowling ball (capped to 1!)
                const bowler = f.characterId === 'bowler' ? f : ally;
                this.spawnProjectile(bowler, 'bowling_giant', bowler.facingX, bowler.facingZ, 28.0, 0.92, 30, 14.0, 1.2, true, false, 0xa855f7, `res_hbowl_${this.nextAttackId++}`, false, 0, { maxPierceHits: 3, pierceDmgDecay: 0.85, noUltCharge: true, spinAngle: 0 });
            }
            else if (pair.kind === 'custom_alley') {
                // BOWLER × CONSTRUCTION: grant existing BOWLER balls +2 wall/block bounces
                const bowler = f.characterId === 'bowler' ? f : ally;
                for (const p of this.projectiles) {
                    if (p.ownerId === bowler.id && (p.kind === 'bowling_ball' || p.kind === 'bowling_curve')) {
                        p.bouncesLeft = Math.min(2, (p.bouncesLeft ?? 0) + 2);
                        p.wallBounceable = true;
                    }
                }
            }
            else if (pair.kind === 'timeline_edit' || pair.kind === 'frame_stop' || pair.kind === 'time_rhythm') {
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
    getBowlerPinCount(ownerId) {
        let count = 0;
        for (const s of this.summons) {
            if (s.ownerId === ownerId && s.kind === 'bowling_pin' && s.hp > 0)
                count++;
        }
        return count;
    }
    getChronosRewindSample(f) {
        if (f.chronosHistory.length === 0)
            return null;
        const targetTime = this.elapsed - 3.0;
        let best = f.chronosHistory[0];
        for (const sample of f.chronosHistory) {
            if (sample.t <= targetTime)
                best = sample;
            else
                break;
        }
        return best;
    }
    registerBowlerFrameThrow(f) {
        f.bowlerFrameThrow = Math.min(2, f.bowlerFrameThrow + 1);
    }
    spawnBowlerPins(f) {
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
        const rowSpacing = 0.92;
        const colSpacing = 0.88;
        let idx = 0;
        for (let row = 0; row < 4; row++) {
            for (let col = 0; col <= row; col++) {
                const lat = (col - row * 0.5) * colSpacing;
                let px = this.clampArena(apexX + fwdX * (row * rowSpacing) + rightX * lat);
                let pz = this.clampArena(apexZ + fwdZ * (row * rowSpacing) + rightZ * lat);
                // Avoid overlapping fighters or static obstacles
                for (const ft of this.fighters) {
                    if (!ft.alive)
                        continue;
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
    triggerBowlerPinChain(owner, hitPin, ball) {
        // Lightweight chain knock-down (capped depth & capped total damage per enemy, no heavy rigid bodies!)
        const hitPins = [];
        const queue = [{ pin: hitPin, depth: 0 }];
        const visited = new Set([hitPin.id]);
        while (queue.length > 0 && hitPins.length < 10) {
            const cur = queue.shift();
            hitPins.push(cur.pin);
            if (cur.depth >= 3)
                continue; // cap chain depth to 3
            const chainRadius = ball.kind === 'bowling_giant' ? 2.6 : 1.95;
            for (const s of this.summons) {
                if (s.kind !== 'bowling_pin' || s.ownerId !== owner.id || s.hp <= 0 || visited.has(s.id))
                    continue;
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
        if (knockedNow === 0)
            return;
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
            if (!enemy.alive || enemy.id === owner.id || enemy.team === owner.team)
                continue;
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
                    }
                    else {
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
                }
                else {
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
            }
            else if (owner.bowlerFrameThrow >= 2) {
                // OPEN FRAME: 2nd throw didn't clear all 10
                owner.bowlerStrikeStreak = 0;
                owner.bowlerBannerText = 'OPEN FRAME';
                owner.bowlerBannerTimer = 1.4;
            }
        }
    }
    triggerChronosMidnightBell(f, attackId, isResonance = false) {
        if (!isResonance) {
            f.chronosClockHours = 0;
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
            if (!enemy.alive || enemy.id === f.id || enemy.team === f.team)
                continue;
            const dx = enemy.x - f.x;
            const dz = enemy.z - f.z;
            const d = Math.hypot(dx, dz);
            if (d <= 4.8 + enemy.radius) {
                const len = d || 1;
                this.applyDamage(enemy, f, 22, (dx / len) * 9.0, (dz / len) * 9.0, 0xfacc15, true, {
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
    getCattiaFeintProjectile(f) {
        if (f.characterId !== 'cattia' || f.cattiaFeintRecastTimer <= 0 || !f.cattiaFeintProjId)
            return null;
        const p = this.projectiles.find((pr) => pr.id === f.cattiaFeintProjId && pr.ownerId === f.id && pr.kind === 'cat_feint');
        return p ?? null;
    }
    canRecastCattiaFeint(f) {
        return this.getCattiaFeintProjectile(f) !== null;
    }
    addCattiaBond(f, amount, customWord) {
        if (f.characterId !== 'cattia' || !f.alive || amount <= 0)
            return;
        const prev = f.cattiaBondGauge;
        f.cattiaBondGauge = Math.min(100, prev + amount);
        if (prev < 100 && f.cattiaBondGauge >= 100) {
            f.cattiaMood = 'fierce';
            f.cattiaSoulWord = 'きずなMAX！いっしょにいこう♪';
            f.cattiaSoulWordTimer = 2.2;
            f.skillGlowTimer = Math.max(f.skillGlowTimer, 0.5);
            if (f.isPlayer)
                this.emit('cattia_sfx', { kind: 'meow', pitch: 1.45, isPlayer: true });
        }
        else if (customWord) {
            f.cattiaSoulWord = customWord;
            f.cattiaSoulWordTimer = 1.4;
        }
    }
    addAquariumFish(f, amount) {
        if (f.characterId !== 'aquarium' || !f.alive || amount <= 0)
            return;
        if (f.aquariumFishGainCd > 0)
            return;
        const maxStacks = f.imaginationReleased ? 8 : 5;
        if (f.aquariumFishStacks >= maxStacks)
            return;
        f.aquariumFishStacks = Math.min(maxStacks, f.aquariumFishStacks + amount);
        f.aquariumFishGainCd = 1.0;
    }
    executeCattiaFeintLeap(f, feintProj) {
        const w = weapons_1.WEAPONS[f.weaponId];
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
                if (!this.pointHitsAnyEnemyWall(cx, cz, f.radius * 0.92, f.id) &&
                    (this.isPointInEditorCut(cx, cz) || !this.pointHitsStaticObstacle(cx, cz, f.radius * 0.92))) {
                    dest = this.findSafePoint(cx, cz, f.radius);
                    break;
                }
            }
        }
        // Consume active phantom and start normal Skill 1 cooldown (never allow spamming the phantom)
        const pIdx = this.projectiles.indexOf(feintProj);
        if (pIdx >= 0)
            this.projectiles.splice(pIdx, 1);
        f.cattiaFeintRecastTimer = 0;
        f.cattiaFeintProjId = null;
        f.skill1PendingCd = false;
        f.skill1Cooldown = Math.max(exports.MIN_SKILL_COOLDOWN, w.combat.skill1Cooldown);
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
    isSkill1Active(f) {
        if (f.weaponId === 'umbrella')
            return f.parryTimer > 0;
        if (f.weaponId === 'enigma')
            return f.unknownCannonTimer > 0;
        if (f.weaponId === 'eraser')
            return f.nullShieldTimer > 0;
        if (f.weaponId === 'mouse')
            return f.clickMenuTimer > 0;
        if (f.weaponId === 'catheadband')
            return this.canRecastCattiaFeint(f);
        return false;
    }
    isSkill2Active(f) {
        if (f.weaponId === 'railway')
            return f.rideTimer > 0;
        if (f.weaponId === 'enigma')
            return f.unknownSeparatedTimer > 0 || f.unknownRushTimer > 0;
        if (f.weaponId === 'eraser')
            return f.nullWingTimer > 0;
        if (f.weaponId === 'laptop')
            return f.progOptimizeTimer > 0;
        if (f.weaponId === 'glasses')
            return f.editorHyperTimer > 0;
        if (f.weaponId === 'catheadband')
            return this.zones.some((z) => z.ownerId === f.id && z.kind === 'cattia_purr_zone');
        if (f.weaponId === 'headphones')
            return f.musicBpmTimer > 0;
        if (f.weaponId === 'blocks')
            return f.constTitanShieldTimer > 0;
        return false;
    }
    isUltActive(f) {
        if (f.weaponId === 'enigma')
            return f.unknownPossessedTimer > 0;
        if (f.weaponId === 'eraser')
            return f.nullUltComboTimer > 0;
        if (f.weaponId === 'mouse')
            return f.clickTaskTimer > 0;
        if (f.weaponId === 'laptop')
            return this.zones.some((z) => z.ownerId === f.id && z.kind === 'prog_game_world');
        if (f.weaponId === 'glasses')
            return f.editorUploadLikesLeft > 0 || f.editorUploadCommentsLeft > 0;
        if (f.weaponId === 'catheadband')
            return this.summons.some((s) => s.ownerId === f.id && s.kind === 'cattia_giant_cat');
        if (f.weaponId === 'flipbook')
            return f.animOverdriveTimer > 0;
        if (f.weaponId === 'headphones')
            return f.musicClimaxTimer > 0;
        if (f.weaponId === 'blocks')
            return f.constTitanTimer > 0;
        if (f.weaponId === 'bowling')
            return f.bowlerUltTimer > 0;
        if (f.weaponId === 'pocketwatch')
            return this.zones.some((z) => z.ownerId === f.id && z.kind === 'chronos_clock_break');
        return false;
    }
    canUseSkill1(f) {
        if (!f.alive)
            return false;
        if (f.chronosTimeStopTimer > 0 || f.stunTimer > 0 || f.sealSkillTimer > 0 || f.universalParryRecoveryTimer > 0 || f.universalParryTimer > 0)
            return false;
        if (this.canRecastCattiaFeint(f))
            return true;
        // CLICK Skill 1 Context Menu can be toggled/closed while open
        if (f.weaponId === 'mouse' && f.clickMenuTimer > 0)
            return true;
        if (f.weaponId === 'chemkit' && f.chemMenuTimer > 0)
            return true;
        if (f.skill1PendingCd || this.isSkill1Active(f) || f.skill1Cooldown > 0)
            return false;
        if (f.characterId === 'unknown' && f.unknownSeparatedTimer > 0)
            return false;
        if (f.characterId === 'duelist' && f.duelistHand.length >= 5)
            return false;
        if (f.characterId === 'editor' && f.editorGlassesLostTimer > 0)
            return false;
        if (f.characterId === 'construction' && f.constTitanTimer > 0 && f.crusherMachineStopTimer > 0)
            return false;
        const cost = getEffectiveImagCost(f, weapons_1.WEAPONS[f.weaponId].combat.skill1Imagination);
        return f.imagination >= cost;
    }
    canUseSkill2(f) {
        if (!f.alive)
            return false;
        if (f.chronosTimeStopTimer > 0 || f.stunTimer > 0 || f.sealSkillTimer > 0 || f.universalParryRecoveryTimer > 0 || f.universalParryTimer > 0)
            return false;
        if (f.skill2PendingCd || this.isSkill2Active(f) || f.skill2Cooldown > 0)
            return false;
        if (f.characterId === 'unknown' && f.unknownSeparatedTimer > 0)
            return false;
        if (f.characterId === 'editor' && f.editorGlassesLostTimer > 0)
            return false;
        if (f.characterId === 'construction' && f.constTitanTimer > 0 && f.crusherMachineStopTimer > 0)
            return false;
        if (f.characterId === 'mirror' && this.findBestMirrorClone(f) === null)
            return false;
        // CONSTRUCTION can always open/close the build menu when off CD
        if (f.characterId === 'construction' && f.constTitanTimer <= 0)
            return true;
        const isUnknownPos = f.characterId === 'unknown' && f.unknownPossessedTimer > 0;
        const cost = isUnknownPos ? 20 : getEffectiveImagCost(f, weapons_1.WEAPONS[f.weaponId].combat.skill2Imagination);
        return f.imagination >= cost;
    }
    canUseUlt(f) {
        if (!f.alive)
            return false;
        if (f.chronosTimeStopTimer > 0 || f.stunTimer > 0 || f.universalParryRecoveryTimer > 0 || f.universalParryTimer > 0)
            return false;
        if (f.weaponId === 'mouse' && f.clickTaskTimer > 0)
            return true;
        if (f.ultPendingCd || this.isUltActive(f) || f.ultCooldown > 0)
            return false;
        if (f.ultGauge < 100)
            return false;
        if (f.characterId === 'unknown' && (f.unknownSeparatedTimer > 0 || f.unknownPossessedTimer > 0))
            return false;
        if (f.characterId === 'editor' && f.editorGlassesLostTimer > 0)
            return false;
        return true;
    }
    hasResonancePartner(f) {
        const partnerMap = {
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
        if (!targets)
            return false;
        return this.fighters.some((other) => other.id !== f.id && other.team === f.team && targets.includes(other.characterId));
    }
    getActiveResonanceForTeam(team) {
        for (const z of this.zones) {
            if (z.kind === 'prog_game_world' && z.resonanceActive) {
                const owner = this.fighters.find((f) => f.id === z.ownerId);
                if (owner && owner.team === team)
                    return z;
            }
        }
        return null;
    }
    advanceCrusherAnalysis(crusher, targetId) {
        if (crusher.crusherAnalysisTargetId === targetId) {
            crusher.crusherAnalysisStacks = Math.min(4, crusher.crusherAnalysisStacks + 1);
        }
        else {
            crusher.crusherAnalysisTargetId = targetId;
            crusher.crusherAnalysisStacks = 1;
        }
        return crusher.crusherAnalysisStacks * 0.125; // max 4 * 0.125 = 0.50 (50% armor/DR ignore)
    }
    onCrusherPartDestroyed(crusher, healHp, healImag) {
        if (crusher.characterId !== 'crusher' || !crusher.alive)
            return;
        if (!crusher.imaginationReleased)
            return;
        // 「巨大解体工場」: absorb destroyed parts to heal HP & Imagination
        crusher.hp = Math.min(crusher.maxHp, crusher.hp + healHp);
        crusher.imagination = Math.min(crusher.maxImagination, crusher.imagination + healImag);
        this.emit('pickup', { x: crusher.x, z: crusher.z, effect: 'heal' });
    }
    damageWallByAttacker(wall, attacker, dmg) {
        if (wall.hp <= 0)
            return;
        if (attacker && attacker.characterId === 'crusher') {
            this.advanceCrusherAnalysis(attacker, wall.id);
        }
        wall.hp -= dmg;
        if (wall.hp <= 0 && attacker && attacker.characterId === 'crusher') {
            this.onCrusherPartDestroyed(attacker, wall.isDesktopWindow ? 14 : 10, wall.isDesktopWindow ? 18 : 14);
        }
    }
    damageTitanPart(titan, attacker, partDmg) {
        if (titan.characterId !== 'construction' || titan.constTitanTimer <= 0 || partDmg <= 0)
            return;
        const order = ['armor', 'rightArm', 'leftArm', 'legs', 'core'];
        const unbroken = order.filter((k) => !titan.constTitanParts[k].broken);
        if (unbroken.length === 0)
            return;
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
    damageCrusherDeployablesInArc(attacker, range, arcRad, dmg) {
        const faceAngle = Math.atan2(attacker.facingZ, attacker.facingX);
        for (let i = this.jumpPads.length - 1; i >= 0; i--) {
            const jp = this.jumpPads[i];
            if (jp.ownerId === attacker.id)
                continue;
            const jpOwner = this.fighters.find((ft) => ft.id === jp.ownerId);
            if (jpOwner && jpOwner.team === attacker.team)
                continue;
            const dx = jp.x - attacker.x;
            const dz = jp.z - attacker.z;
            const d = Math.hypot(dx, dz);
            if (d <= range + jp.radius) {
                let diff = Math.atan2(dz, dx) - faceAngle;
                while (diff > Math.PI)
                    diff -= Math.PI * 2;
                while (diff < -Math.PI)
                    diff += Math.PI * 2;
                if (Math.abs(diff) <= arcRad * 0.5) {
                    this.jumpPads.splice(i, 1);
                    this.onCrusherPartDestroyed(attacker, 10, 14);
                }
            }
        }
        for (let i = this.zones.length - 1; i >= 0; i--) {
            const z = this.zones[i];
            if (z.kind !== 'const_shelter' || z.ownerId === attacker.id)
                continue;
            const zOwner = this.fighters.find((ft) => ft.id === z.ownerId);
            if (zOwner && zOwner.team === attacker.team)
                continue;
            if (Math.hypot(z.x - attacker.x, z.z - attacker.z) <= range + z.radius * 0.7) {
                z.life -= Math.max(2.0, dmg * 0.06);
                if (z.life <= 0) {
                    this.zones.splice(i, 1);
                    this.onCrusherPartDestroyed(attacker, 14, 18);
                }
            }
        }
    }
    damageCrusherDeployablesAt(attacker, x, z, rad, dmg) {
        for (let i = this.jumpPads.length - 1; i >= 0; i--) {
            const jp = this.jumpPads[i];
            if (jp.ownerId === attacker.id)
                continue;
            const jpOwner = this.fighters.find((ft) => ft.id === jp.ownerId);
            if (jpOwner && jpOwner.team === attacker.team)
                continue;
            if (Math.hypot(jp.x - x, jp.z - z) <= rad + jp.radius) {
                this.jumpPads.splice(i, 1);
                this.onCrusherPartDestroyed(attacker, 10, 14);
            }
        }
        for (let i = this.zones.length - 1; i >= 0; i--) {
            const zn = this.zones[i];
            if (zn.kind !== 'const_shelter' || zn.ownerId === attacker.id)
                continue;
            const zOwner = this.fighters.find((ft) => ft.id === zn.ownerId);
            if (zOwner && zOwner.team === attacker.team)
                continue;
            if (Math.hypot(zn.x - x, zn.z - z) <= rad + zn.radius * 0.7) {
                zn.life -= Math.max(3.5, dmg * 0.08);
                if (zn.life <= 0) {
                    this.zones.splice(i, 1);
                    this.onCrusherPartDestroyed(attacker, 14, 18);
                }
            }
        }
    }
    emitCrusherRivalBanter(crusher, builder, phase) {
        if (!crusher.isPlayer && !builder.isPlayer)
            return;
        if (crusher.crusherRivalBanterCd > 0)
            return;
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
        }
        else {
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
    getChemColor(kind) {
        return kind === 'red' ? 0xef4444 : kind === 'blue' ? 0x22d3ee : 0x84cc16;
    }
    spawnChemTrace(owner, x, z, kind, baseRad = 1.65) {
        const ownTraces = this.zones.filter((zn) => zn.ownerId === owner.id && zn.kind === 'chem_trace');
        if (ownTraces.length >= 8) {
            const oldest = ownTraces[0];
            const idx = this.zones.indexOf(oldest);
            if (idx >= 0)
                this.zones.splice(idx, 1);
        }
        const rad = owner.chemInLab ? baseRad * 1.2 : baseRad;
        this.zones.push({
            id: `zone_${this.nextEntityId++}`,
            ownerId: owner.id,
            kind: 'chem_trace',
            chemKind: kind,
            x: this.clampArena(x),
            z: this.clampArena(z),
            dirX: 0,
            dirZ: 1,
            radius: rad,
            life: 12.0,
            maxLife: 12.0,
            tickTimer: 0,
            phase: 0,
            color: this.getChemColor(kind),
        });
    }
    handleChemMixChoice(f, reagent) {
        const need = f.imaginationReleased ? 3 : 2;
        f.chemMixBuffer.push(reagent);
        f.chemMenuTimer = 4.5;
        if (f.chemMixBuffer.length >= need) {
            const w = weapons_1.WEAPONS.chemkit;
            f.chemFormula = [...f.chemMixBuffer.slice(0, need)];
            f.chemMixBuffer = [];
            f.chemMenuTimer = 0;
            f.imagination = Math.max(0, f.imagination - getEffectiveImagCost(f, w.combat.skill1Imagination));
            f.skill1Cooldown = Math.max(exports.MIN_SKILL_COOLDOWN, w.combat.skill1Cooldown);
            f.skillGlowTimer = 0.75;
            this.emit('skill', {
                fighterId: f.id,
                weaponId: 'chemkit',
                slot: 1,
                x: f.x,
                z: f.z,
                color: this.getChemColor(reagent),
            });
            if (f.isPlayer)
                this.emitBanter(f, 'skill', false, 0);
        }
    }
    executeChemReaction(f, attackId) {
        const formula = f.chemFormula.length > 0 ? [...f.chemFormula] : ['red'];
        f.chemFormula = [];
        const countR = formula.filter((r) => r === 'red').length;
        const countB = formula.filter((r) => r === 'blue').length;
        const countG = formula.filter((r) => r === 'green').length;
        const isTriple = formula.length >= 3;
        const tripleMult = isTriple ? 1.35 : 1.0;
        const dist = this.resolveCastDist(f, 6.2, 1.5, 9.5);
        const tx = this.clampArena(f.x + f.facingX * dist);
        const tz = this.clampArena(f.z + f.facingZ * dist);
        const rad = isTriple ? 5.0 : 4.1;
        const col = countR > 0 && countB > 0 && countG > 0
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
        const domKind = countR >= countB && countR >= countG ? 'red' : countB >= countG ? 'blue' : 'green';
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
        }
        else if (countB >= 2 && countR === 0 && countG === 0) {
            // 絶対零度 (Blue x2 or x3)
            dmg = Math.round(26 * tripleMult);
            kb = 6.0;
            slowDur = 3.5;
            slowFac = 0.45;
            stunDur = isTriple ? 0.9 : 0.6;
        }
        else if (countG >= 2 && countR === 0 && countB === 0) {
            // 超再生 (Green x2 or x3)
            healHp = Math.round(38 * tripleMult);
            healImag = Math.round(15 * tripleMult);
            dmg = isTriple ? 18 : 0;
        }
        else if (countR > 0 && countB > 0 && countG > 0) {
            // トリニティ合成 (Red + Blue + Green!)
            dmg = 46;
            kb = 14.5;
            slowDur = 3.0;
            slowFac = 0.6;
            healHp = 32;
            healImag = 18;
            speedBuff = 3.0;
        }
        else if (countR > 0 && countB > 0) {
            // 蒸気爆発 (Red + Blue)
            dmg = Math.round(34 * tripleMult);
            kb = 12.5;
            slowDur = 2.5;
            slowFac = 0.65;
        }
        else if (countR > 0 && countG > 0) {
            // 活性燃焼 (Red + Green)
            dmg = Math.round(32 * tripleMult);
            kb = 10.0;
            healHp = Math.round(18 * tripleMult);
            speedBuff = 3.0;
        }
        else if (countB > 0 && countG > 0) {
            // 冷却再生 (Blue + Green)
            dmg = Math.round(22 * tripleMult);
            kb = 7.0;
            slowDur = 2.5;
            slowFac = 0.65;
            healHp = Math.round(22 * tripleMult);
        }
        else {
            // Unmixed fallback (single red reaction)
            dmg = 22;
            kb = 8.5;
        }
        for (const other of this.fighters) {
            if (!other.alive)
                continue;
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
            }
            else if (inRange && dmg > 0) {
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
        this.cameraShake = Math.max(this.cameraShake, isTriple ? 0.42 : 0.25);
    }
    detonateChemTrace(owner, x, z, kind) {
        const col = this.getChemColor(kind);
        const rad = 4.2;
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
            if (!ft.alive)
                continue;
            const dx = ft.x - x;
            const dz = ft.z - z;
            const d = Math.hypot(dx, dz);
            if (d > rad + ft.radius)
                continue;
            if (ft.team === owner.team) {
                if (kind === 'green') {
                    ft.hp = Math.min(ft.maxHp, ft.hp + 18);
                }
            }
            else {
                const len = d || 1;
                const landed = this.applyDamage(ft, owner, 36, (dx / len) * 13.0, (dz / len) * 13.0, col, true, {
                    attackId: atkId,
                    hitStopTier: 'heavy',
                    noUltCharge: true,
                });
                if (landed && kind === 'blue') {
                    ft.slowTimer = Math.max(ft.slowTimer, 2.5);
                    ft.slowFactor = Math.min(ft.slowFactor, 0.6);
                }
            }
        }
        this.cameraShake = Math.max(this.cameraShake, 0.28);
    }
    // ===================== MOUSETRAP HELPERS =====================
    grantMousetrapMindStack(owner) {
        // Passive 「いたずら成功」: recover Imagination (+12) and boost speed & mindgame stacks
        owner.mousetrapMindStacks = Math.min(4, owner.mousetrapMindStacks + 1);
        owner.mousetrapMindDecayTimer = 6.0;
        owner.imagination = Math.min(owner.maxImagination, owner.imagination + 12);
        owner.speedBuffTimer = Math.max(owner.speedBuffTimer, 2.5);
    }
    fireMousetrapZoneEffect(owner, z, primaryTarget) {
        const mindMult = 1 + owner.mousetrapMindStacks * 0.06;
        const atkId = `mtrap_${z.id}_${this.nextAttackId++}`;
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
        }
        else if (z.kind === 'mousetrap_pitfall') {
            this.emit('slash', { x: z.x, z: z.z, angle: 0, radius: z.radius + 0.6, arc: Math.PI * 2, color: 0x3f3f46, weaponId: 'toymousetrap', isHeavy: false });
            for (const ft of this.fighters) {
                if (!ft.alive || ft.id === owner.id || ft.team === owner.team)
                    continue;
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
        }
        else if (z.kind === 'mousetrap_spring') {
            this.emit('slash', { x: z.x, z: z.z, angle: 0, radius: z.radius + 0.8, arc: Math.PI * 2, color: 0xa855f7, weaponId: 'toymousetrap', isHeavy: true });
            for (const ft of this.fighters) {
                if (!ft.alive || ft.id === owner.id || ft.team === owner.team)
                    continue;
                const dist = Math.hypot(ft.x - z.x, ft.z - z.z);
                if (dist <= z.radius + 0.8 + ft.radius) {
                    const len = dist || 1;
                    this.applyDamage(ft, owner, Math.round(14 * mindMult), ((ft.x - z.x) / len) * 17.5, ((ft.z - z.z) / len) * 17.5, 0xa855f7, true, {
                        attackId: atkId,
                        hitStopTier: 'normal',
                    });
                }
            }
        }
        else if (z.kind === 'mousetrap_bomb_box') {
            const blastRad = 3.6;
            this.emit('slash', { x: z.x, z: z.z, angle: 0, radius: blastRad, arc: Math.PI * 2, color: 0xef4444, weaponId: 'toymousetrap', isHeavy: true });
            for (const ft of this.fighters) {
                if (!ft.alive || ft.id === owner.id || ft.team === owner.team)
                    continue;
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
        }
        else if (z.kind === 'mousetrap_fake_heal') {
            const blastRad = 3.2;
            this.emit('slash', { x: z.x, z: z.z, angle: 0, radius: blastRad, arc: Math.PI * 2, color: 0xf97316, weaponId: 'toymousetrap', isHeavy: true });
            for (const ft of this.fighters) {
                if (!ft.alive || ft.id === owner.id || ft.team === owner.team)
                    continue;
                const dist = Math.hypot(ft.x - z.x, ft.z - z.z);
                if (dist <= blastRad + ft.radius) {
                    const len = dist || 1;
                    this.applyDamage(ft, owner, Math.round(24 * mindMult), ((ft.x - z.x) / len) * 13.0, ((ft.z - z.z) / len) * 13.0, 0xf97316, true, {
                        attackId: atkId,
                        hitStopTier: 'heavy',
                    });
                }
            }
        }
    }
    explodeMousetrapDecoy(owner, s) {
        const atkId = `decoy_${this.nextAttackId++}`;
        this.emit('slash', { x: s.x, z: s.z, angle: 0, radius: 3.6, arc: Math.PI * 2, color: 0xa855f7, weaponId: 'toymousetrap', isHeavy: true });
        const mindMult = 1 + owner.mousetrapMindStacks * 0.06;
        for (const ft of this.fighters) {
            if (!ft.alive || ft.id === owner.id || ft.team === owner.team)
                continue;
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
        for (let i = this.zones.length - 1; i >= 0; i--) {
            const z = this.zones[i];
            if (z.ownerId === owner.id &&
                (z.kind === 'mousetrap_snare' ||
                    z.kind === 'mousetrap_pitfall' ||
                    z.kind === 'mousetrap_spring' ||
                    z.kind === 'mousetrap_bomb_box' ||
                    z.kind === 'mousetrap_fake_heal') &&
                Math.hypot(z.x - s.x, z.z - s.z) <= nearTrapRadius) {
                this.fireMousetrapZoneEffect(owner, z);
                this.zones.splice(i, 1);
            }
        }
        this.grantMousetrapMindStack(owner);
        this.cameraShake = Math.max(this.cameraShake, 0.3);
        if (s.trapLinked || owner.mousetrapChainActiveTimer > 0) {
            this.triggerMousetrapChain(owner, s.x, s.z);
        }
    }
    triggerMousetrapChain(owner, originX, originZ) {
        const chainRange = owner.imaginationReleased ? 12.5 : 8.5;
        const ox = originX ?? owner.x;
        const oz = originZ ?? owner.z;
        const candidates = [];
        for (let i = this.zones.length - 1; i >= 0; i--) {
            const z = this.zones[i];
            if (z.ownerId === owner.id &&
                (z.kind === 'mousetrap_snare' ||
                    z.kind === 'mousetrap_pitfall' ||
                    z.kind === 'mousetrap_spring' ||
                    z.kind === 'mousetrap_bomb_box' ||
                    z.kind === 'mousetrap_fake_heal')) {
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
        const capped = candidates.slice(0, 8);
        if (capped.length > 0) {
            owner.mousetrapChainQueue = capped.map((c, idx) => ({ x: c.x, z: c.z, kind: c.kind, step: idx }));
            owner.mousetrapChainTimer = 0.08;
        }
        owner.mousetrapChainActiveTimer = 0;
    }
    detonateMousetrapChainNode(owner, x, z, step = 0) {
        const atkId = `mtchain_${this.nextAttackId++}`;
        const escalate = 1 + Math.min(0.6, step * 0.15); // Escalating damage per chain step (capped at 1.6x)
        const rad = owner.imaginationReleased ? 4.2 : 3.8;
        this.emit('slash', { x, z, angle: 0, radius: rad, arc: Math.PI * 2, color: 0xf97316, weaponId: 'toymousetrap', isHeavy: true });
        for (const ft of this.fighters) {
            if (!ft.alive || ft.id === owner.id || ft.team === owner.team)
                continue;
            const dx = ft.x - x;
            const dz = ft.z - z;
            const d = Math.hypot(dx, dz);
            if (d <= rad + ft.radius) {
                const dealt = owner.mousetrapChainHits[ft.id] ?? 0;
                const capRemain = Math.max(0, 68 - dealt);
                if (capRemain <= 0)
                    continue;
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
    spawnMousetrapPrankGimmick(owner, gimmick, fx, fz) {
        const kind = gimmick === 'pitfall' ? 'mousetrap_pitfall' : gimmick === 'spring' ? 'mousetrap_spring' : 'mousetrap_fake_heal';
        const maxTraps = owner.imaginationReleased ? 8 : 4;
        const ownTraps = this.zones.filter((z) => z.ownerId === owner.id &&
            (z.kind === 'mousetrap_snare' ||
                z.kind === 'mousetrap_pitfall' ||
                z.kind === 'mousetrap_spring' ||
                z.kind === 'mousetrap_bomb_box' ||
                z.kind === 'mousetrap_fake_heal'));
        if (ownTraps.length >= maxTraps) {
            const oi = this.zones.indexOf(ownTraps[0]);
            if (oi >= 0)
                this.zones.splice(oi, 1);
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
    isSwitchTriggerDevice(kind) {
        return kind === 'sensor' || kind === 'timer' || kind === 'button';
    }
    getSwitchDeviceColor(kind) {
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
    toggleSwitchWire(owner, fromId, toId) {
        if (fromId === toId)
            return;
        const from = this.zones.find((z) => z.id === fromId && z.ownerId === owner.id && z.kind === 'switch_device');
        const to = this.zones.find((z) => z.id === toId && z.ownerId === owner.id && z.kind === 'switch_device');
        if (!from || !to)
            return;
        if (!from.switchTargets)
            from.switchTargets = [];
        const existingIdx = from.switchTargets.indexOf(toId);
        if (existingIdx >= 0) {
            from.switchTargets.splice(existingIdx, 1);
            return;
        }
        // Cycle detection BFS: ensure `to` cannot already reach `from`
        const visited = new Set();
        const queue = [toId];
        while (queue.length > 0) {
            const curId = queue.shift();
            if (curId === fromId)
                return; // Would form a cycle — rejected!
            if (visited.has(curId))
                continue;
            visited.add(curId);
            const cur = this.zones.find((z) => z.id === curId && z.ownerId === owner.id && z.kind === 'switch_device');
            if (cur?.switchTargets) {
                for (const nxt of cur.switchTargets) {
                    if (!visited.has(nxt))
                        queue.push(nxt);
                }
            }
        }
        from.switchTargets.push(toId);
        from.switchLinked = true;
        to.switchLinked = true;
    }
    fireSwitchTriggerNode(owner, trigger, powerMult) {
        const gate = owner.imaginationReleased ? owner.switchLogicGate : 'OR';
        if (gate === 'DELAY') {
            trigger.switchDelayPending = 1.1;
            trigger.switchDelayPower = powerMult * 1.15;
            return;
        }
        if (gate === 'AND') {
            // AND gate: requires either >=2 trigger devices active or an enemy near any device
            const triggers = this.zones.filter((z) => z.ownerId === owner.id && z.kind === 'switch_device' && this.isSwitchTriggerDevice(z.switchDeviceKind ?? 'bomb'));
            if (triggers.length >= 2) {
                const activeCount = triggers.filter((t) => t.id === trigger.id || t.switchSensorActive || (t.switchRetriggerCd && t.switchRetriggerCd > 0)).length;
                if (activeCount < 2)
                    return;
            }
        }
        this.propagateSwitchSignal(owner, trigger, powerMult, new Set([trigger.id]), 0);
    }
    /** Event-driven signal propagation with visited set & depth cap (zero per-frame recalculation, no cycles). */
    propagateSwitchSignal(owner, source, powerMult, visited, depth) {
        if (depth >= 8)
            return;
        const targets = source.switchTargets ?? [];
        let activatedCount = 0;
        if (targets.length > 0) {
            for (const tid of targets) {
                if (visited.has(tid))
                    continue;
                visited.add(tid);
                const target = this.zones.find((z) => z.id === tid && z.ownerId === owner.id && z.kind === 'switch_device');
                if (!target)
                    continue;
                if (this.isSwitchTriggerDevice(target.switchDeviceKind ?? 'bomb')) {
                    this.propagateSwitchSignal(owner, target, powerMult, visited, depth + 1);
                }
                else if (this.activateSwitchDevice(owner, target, powerMult, false)) {
                    activatedCount++;
                    if (target.switchTargets && target.switchTargets.length > 0) {
                        this.propagateSwitchSignal(owner, target, powerMult, visited, depth + 1);
                    }
                }
            }
        }
        else {
            // Fallback: if trigger has no explicit wires yet, fire nearest actuator within 8m
            const nearAct = this.zones.find((z) => z.ownerId === owner.id &&
                z.kind === 'switch_device' &&
                !this.isSwitchTriggerDevice(z.switchDeviceKind ?? 'bomb') &&
                Math.hypot(z.x - source.x, z.z - source.z) <= 8.5);
            if (nearAct && this.activateSwitchDevice(owner, nearAct, powerMult, false)) {
                activatedCount++;
            }
        }
        if (activatedCount > 0) {
            owner.imagination = Math.min(owner.maxImagination, owner.imagination + Math.min(18, activatedCount * 6));
            owner.speedBuffTimer = Math.max(owner.speedBuffTimer, 2.0);
        }
    }
    triggerAllSwitchDevices(owner, powerMult = 1.0, ignoreCd = false) {
        let activatedCount = 0;
        for (const z of this.zones) {
            if (z.ownerId === owner.id &&
                z.kind === 'switch_device' &&
                !this.isSwitchTriggerDevice(z.switchDeviceKind ?? 'bomb') &&
                (z.switchLinked || ignoreCd)) {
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
    activateSwitchDevice(owner, z, powerMult = 1.0, ignoreCd = false) {
        if (!ignoreCd && z.switchRetriggerCd && z.switchRetriggerCd > 0)
            return false;
        const kind = z.switchDeviceKind ?? 'bomb';
        if (this.isSwitchTriggerDevice(kind))
            return false;
        z.switchRetriggerCd = owner.imaginationReleased ? 1.4 : 2.2;
        const atkId = `swdev_${this.nextAttackId++}`;
        if (kind === 'laser') {
            this.spawnProjectile(owner, 'switch_laser', z.dirX, z.dirZ, 28.0, 0.48, Math.round(22 * powerMult), 6.0, 0.42, true, true, 0x22d3ee, atkId, false, 0, { maxPierceHits: 3 });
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
            if (!ft.alive)
                continue;
            const dx = ft.x - z.x;
            const dz = ft.z - z.z;
            const d = Math.hypot(dx, dz);
            if (d > rad + ft.radius)
                continue;
            if (ft.team === owner.team) {
                if (kind === 'spring')
                    ft.speedBuffTimer = Math.max(ft.speedBuffTimer, 2.0);
                continue;
            }
            const len = d || 1;
            if (kind === 'bomb') {
                this.applyDamage(ft, owner, Math.round(26 * powerMult), (dx / len) * 13.5, (dz / len) * 13.5, col, true, {
                    attackId: atkId,
                    hitStopTier: 'heavy',
                });
            }
            else if (kind === 'spring') {
                this.applyDamage(ft, owner, Math.round(14 * powerMult), (dx / len) * 17.0, (dz / len) * 17.0, col, true, {
                    attackId: atkId,
                    hitStopTier: 'normal',
                });
            }
            else if (kind === 'emp') {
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
    applySlimeStickyStack(target, amount = 1) {
        target.slimeStickyStacks = Math.min(3, target.slimeStickyStacks + amount);
        target.slimeStickyTimer = 5.0;
    }
    pullFighterSafely(target, goalX, goalZ) {
        const steps = 10;
        const dx = (goalX - target.x) / steps;
        const dz = (goalZ - target.z) / steps;
        for (let i = 0; i < steps; i++) {
            const nx = this.clampArena(target.x + dx);
            const nz = this.clampArena(target.z + dz);
            if (this.pointHitsStaticObstacle(nx, nz, target.radius * 0.9) || this.pointHitsAnyEnemyWall(nx, nz, target.radius * 0.9, target.id)) {
                break;
            }
            target.x = nx;
            target.z = nz;
        }
    }
    // ===================== CARD MAKER HELPERS =====================
    getCardElementColor(el) {
        if (el === 'fire')
            return 0xef4444;
        if (el === 'water')
            return 0x38bdf8;
        if (el === 'electric')
            return 0xfacc15;
        if (el === 'ice')
            return 0x67e8f9;
        return 0x6366f1;
    }
    cycleCardDraftField(f, field) {
        if (field === 'method') {
            const list = ['line', 'homing', 'aoe', 'trap'];
            f.cardDraftMethod = list[(list.indexOf(f.cardDraftMethod) + 1) % list.length];
        }
        else if (field === 'element') {
            const list = ['fire', 'water', 'electric', 'ice', 'none'];
            f.cardDraftElement = list[(list.indexOf(f.cardDraftElement) + 1) % list.length];
        }
        else if (field === 'effect') {
            const list = ['heal', 'slow', 'pull', 'knockback'];
            f.cardDraftEffect = list[(list.indexOf(f.cardDraftEffect) + 1) % list.length];
        }
        else if (field === 'secondaryEffect') {
            const list = [null, 'heal', 'slow', 'pull', 'knockback'];
            const curIdx = list.indexOf(f.cardDraftSecondaryEffect);
            f.cardDraftSecondaryEffect = list[(curIdx + 1) % list.length];
        }
        else {
            const list = ['instant', 'delay', 'proximity'];
            f.cardDraftTrigger = list[(list.indexOf(f.cardDraftTrigger) + 1) % list.length];
        }
    }
    buildCraftedCardObject(f, method, element, effect, trigger, customName, secondaryEffect) {
        const studioBonus = f.imaginationReleased || f.cardInStudio;
        return (0, cardAndDeckSystem_1.validateAndNormalizeCard)({
            id: `card_${this.nextEntityId++}`,
            name: customName || undefined,
            author: f.name,
            method,
            element,
            effect,
            secondaryEffect: studioBonus ? (secondaryEffect ?? undefined) : undefined,
            trigger,
            isStudioSpecial: studioBonus,
        }, f.cardCraftPoints);
    }
    craftCustomCard(f) {
        const studioBonus = f.imaginationReleased || f.cardInStudio;
        const secEff = studioBonus ? f.cardDraftSecondaryEffect : null;
        const bal = (0, cardAndDeckSystem_1.calculateCardBalance)(f.cardDraftMethod, f.cardDraftElement, f.cardDraftEffect, f.cardDraftTrigger, secEff, f.cardCraftPoints, studioBonus);
        const card = this.buildCraftedCardObject(f, f.cardDraftMethod, f.cardDraftElement, f.cardDraftEffect, f.cardDraftTrigger, f.cardDraftName, secEff);
        if (f.cardDeck.length >= 5)
            f.cardDeck.shift();
        f.cardDeck.push(card);
        f.cardActiveIdx = f.cardDeck.length - 1;
        f.cardCraftPoints = Math.max(0, f.cardCraftPoints - Math.min(f.cardCraftPoints, Math.round(bal.craftPoints * 0.55)));
        this.emit('card_crafted', { fighterId: f.id, isPlayer: f.isPlayer, card });
    }
    castCraftedCard(f, card, attackId, isUltPack) {
        const col = this.getCardElementColor(card.element);
        const secondaryEffect = card.secondaryEffect ??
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
            }
            else {
                this.detonateCraftedCardAoE(f, card, tx, tz, attackId, isUltPack);
            }
            return;
        }
        this.spawnProjectile(f, 'card_custom', f.facingX, f.facingZ, card.method === 'homing' ? 18.0 : 23.0, 0.50, card.power, card.effect === 'knockback' ? 12.0 : 6.0, 0.72, false, true, col, attackId, false, 0, {
            homing: card.method === 'homing',
            noUltCharge: isUltPack,
            cardElement: card.element,
            cardEffect: card.effect,
            cardSecondaryEffect: secondaryEffect,
        });
    }
    detonateCraftedCardAoE(owner, card, x, z, attackId, noUlt = false) {
        const col = this.getCardElementColor(card.element);
        const rad = 3.6;
        this.emit('slash', { x, z, angle: 0, radius: rad, arc: Math.PI * 2, color: col, weaponId: 'blankcards', isHeavy: true });
        const secEff = card.secondaryEffect ?? (card.isStudioSpecial ? (card.effect === 'slow' ? 'knockback' : 'slow') : undefined);
        if (card.effect === 'heal' || secEff === 'heal') {
            owner.hp = Math.min(owner.maxHp, owner.hp + 10);
        }
        for (const ft of this.fighters) {
            if (!ft.alive || ft.id === owner.id || ft.team === owner.team)
                continue;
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
    applyCardEffectOnHit(owner, target, eff) {
        if (eff === 'heal') {
            owner.hp = Math.min(owner.maxHp, owner.hp + 10);
        }
        else if (eff === 'slow') {
            target.slowTimer = Math.max(target.slowTimer, 2.0);
            target.slowFactor = Math.min(target.slowFactor, 0.65);
        }
        else if (eff === 'pull' && target.positionControlImmunityTimer <= 0 && target.constTitanTimer <= 0) {
            const goalX = this.clampArena(owner.x + owner.facingX * 2.4);
            const goalZ = this.clampArena(owner.z + owner.facingZ * 2.4);
            this.pullFighterSafely(target, goalX, goalZ);
            target.positionControlImmunityTimer = 1.6;
        }
        else if (eff === 'knockback') {
            const dx = target.x - owner.x;
            const dz = target.z - owner.z;
            const d = Math.hypot(dx, dz) || 1;
            target.vx += (dx / d) * 10.0;
            target.vz += (dz / d) * 10.0;
        }
    }
    // ===================== DUELIST HELPERS =====================
    shuffleDeckEntries(entries) {
        const copy = entries.map((e) => (e.kind === 'monster' ? { ...e } : { ...e, card: { ...e.card } }));
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
    }
    buildInitialDuelistState(isPlayer) {
        const cfg = isPlayer ? (0, cardAndDeckSystem_1.sanitizeDuelistDeck)(this.playerDuelistDeck) : (0, cardAndDeckSystem_1.createDefaultDuelistDeck)();
        const deck = this.shuffleDeckEntries(cfg.cards);
        const hand = [];
        for (let i = 0; i < 3 && deck.length > 0; i++) {
            hand.push(deck.pop());
        }
        return {
            duelistDeckTemplate: cfg.cards,
            duelistDeck: deck,
            duelistHand: hand,
            duelistSelectedHandIdx: 0,
            duelistLegendKind: cfg.legend,
        };
    }
    drawDuelistCard(f, count = 1) {
        for (let i = 0; i < count; i++) {
            if (f.duelistHand.length >= 5)
                break; // Strict max hand 5
            if (f.duelistDeck.length === 0) {
                const tpl = f.duelistDeckTemplate.length === 16 ? f.duelistDeckTemplate : (0, cardAndDeckSystem_1.createDefaultDuelistDeck)().cards;
                f.duelistDeck = this.shuffleDeckEntries(tpl);
            }
            const drawn = f.duelistDeck.pop();
            if (drawn)
                f.duelistHand.push(drawn);
        }
    }
    /** Returns the first available Fusion recipe matching 2 active summons owned by f. */
    findAvailableDuelistFusion(f) {
        const mons = this.summons.filter((s) => s.ownerId === f.id && s.kind === 'duel_monster' && !s.duelFusionKind);
        for (const recipe of cardAndDeckSystem_1.DUELIST_FUSION_RECIPES) {
            const [m1, m2] = recipe.ingredients;
            const a = mons.find((s) => s.duelCardKind === m1);
            const b = mons.find((s) => s.duelCardKind === m2 && s.id !== a?.id);
            if (a && b)
                return { recipe, a, b };
        }
        return null;
    }
    tryDuelistFusionSummon(f) {
        if (!f.imaginationReleased && !f.duelistInField)
            return false;
        const match = this.findAvailableDuelistFusion(f);
        if (!match)
            return false;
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
    tryDuelistEvolutionSummon(f) {
        if (!f.imaginationReleased && !f.duelistInField)
            return false;
        if (f.duelistMana < 2)
            return false;
        const target = this.summons.find((s) => s.ownerId === f.id && s.kind === 'duel_monster' && !s.duelEvolved && !s.duelFusionKind);
        if (!target)
            return false;
        f.duelistMana = Math.max(0, f.duelistMana - 2);
        target.duelEvolved = true;
        target.maxHp = Math.round(target.maxHp * 1.45);
        target.hp = Math.min(target.maxHp, target.hp + Math.round(target.maxHp * 0.45));
        target.life = Math.min(target.maxLife, target.life + 6.0);
        target.radius = Math.min(1.1, target.radius * 1.18);
        this.emit('slash', { x: target.x, z: target.z, angle: 0, radius: 2.8, arc: Math.PI * 2, color: 0x38bdf8, weaponId: 'deckcase', isHeavy: true });
        return true;
    }
    executeDuelistSummon(f) {
        if (f.duelistHand.length === 0) {
            this.drawDuelistCard(f, 1);
            if (f.duelistHand.length === 0)
                return;
        }
        let idx = Math.max(0, Math.min(f.duelistHand.length - 1, f.duelistSelectedHandIdx));
        let entry = f.duelistHand[idx];
        let cost = (0, cardAndDeckSystem_1.getDeckEntryCost)(entry);
        if (f.duelistMana < cost) {
            const altIdx = f.duelistHand.findIndex((e) => (0, cardAndDeckSystem_1.getDeckEntryCost)(e) <= f.duelistMana);
            if (altIdx >= 0) {
                idx = altIdx;
                entry = f.duelistHand[idx];
                cost = (0, cardAndDeckSystem_1.getDeckEntryCost)(entry);
            }
            else {
                return; // Not enough mana for any card in hand
            }
        }
        f.duelistMana = Math.max(0, f.duelistMana - cost);
        f.duelistHand.splice(idx, 1);
        if (f.duelistHand.length < 2)
            this.drawDuelistCard(f, 1);
        // If it's a CARD MAKER custom Spell Card, cast it directly!
        if (entry.kind === 'spell') {
            const validated = (0, cardAndDeckSystem_1.validateAndNormalizeCard)(entry.card);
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
            if (oi >= 0)
                this.summons.splice(oi, 1);
        }
        const meta = cardAndDeckSystem_1.DUELIST_MONSTER_META[kind];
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
    clampArena(v) {
        return Math.max(-mapCityCrossing_1.ARENA_HALF_SIZE + 1.5, Math.min(mapCityCrossing_1.ARENA_HALF_SIZE - 1.5, v));
    }
}
exports.BattleSimulation = BattleSimulation;

},
"src/data/weapons.ts":function(module,exports,require){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WEAPONS = exports.WEAPON_LIST = void 0;
exports.WEAPON_LIST = ['phone', 'umbrella', 'stopsign', 'paintbrush', 'railway', 'enigma', 'eraser', 'handmirror', 'mouse', 'laptop', 'glasses', 'catheadband', 'flipbook', 'headphones', 'blocks', 'bowling', 'pocketwatch', 'fishbowl', 'toolbox', 'chemkit', 'toymousetrap', 'redbutton', 'slimejar', 'blankcards', 'deckcase'];
exports.WEAPONS = {
    phone: {
        id: 'phone',
        name: 'スマートフォン',
        enName: 'PHONE',
        role: '中距離・多機能',
        summary: 'デジタル弾で牽制し、光剣斬撃とアイテムボックスで柔軟に立ち回る万能型。',
        color: '#38bdf8',
        colorHex: 0x38bdf8,
        accentHex: 0x0ea5e9,
        modelPath: 'assets/models/weapon_phone.glb',
        soul: {
            id: 'soul_001',
            code: 'CLONE-001',
            name: 'ピコ',
            personality: '負けず嫌いでノリが良いゲーマー気質',
            hobby: 'レトロ＆アクションゲーム',
            favorite: 'コンボと隠しアイテム',
            dislike: '回線落ち・待ち時間',
            catchphrase: '「このステージ、俺がクリアしてやる！」',
            quotes: {
                start: ['「ロード完了！さあ始めようぜ！」', '「最適ルートで行くぞ！」'],
                skill: ['「ゲームブレード召喚！」', '「ガチャの時間だ！」'],
                ult: ['「GAME WORLD 展開！ルールは俺が決める！」'],
                ko: ['「ナイスKO！スコア更新だ！」', '「コンボ決まったな！」'],
                defeated: ['「うわっ、コンティニュー…5秒後な！」', '「次はパターン読んだぜ…」'],
                release: ['「空想解放！フル武装モード起動だ！」', '「オーバークロック完了、全部ぶっ放すぜ！」'],
                revert: ['「ふう、バッテリー節約モードに戻るか。」'],
            },
        },
        stats: { range: 4, power: 3, mobility: 4, control: 4 },
        combat: {
            preferredRange: 10.5,
            moveSpeedMult: 1.04,
            normalCooldown: 0.28,
            normalDamage: 12,
            normalImagination: 4,
            chargeTime: 0.55,
            chargeDamage: 14, // 3-way burst
            chargeImagination: 14,
            skill1Name: 'ゲームブレード',
            skill1Desc: 'ゲーム内の光剣を具現化し、前方を広範囲に斬り払う。',
            skill1Cooldown: 15.0,
            skill1Imagination: 22,
            skill2Name: 'アイテムボックス',
            skill2Desc: '回復・加速・爆弾の効果を持つボックスを戦場に召喚する。',
            skill2Cooldown: 18.0,
            skill2Imagination: 26,
            ultName: 'GAME WORLD',
            ultDesc: '周囲をゲーム空間へ書き換え、ジャンプ台とアイテムボックスを連続生成する。',
        },
    },
    umbrella: {
        id: 'umbrella',
        name: '傘',
        enName: 'UMBRELLA',
        role: '防御・反撃',
        summary: '敵の弾を跳ね返すパリィと水流ダッシュで懐へ飛び込むカウンター型。',
        color: '#60a5fa',
        colorHex: 0x60a5fa,
        accentHex: 0x2563eb,
        modelPath: 'assets/models/weapon_umbrella.glb',
        soul: {
            id: 'soul_002',
            code: 'CLONE-002',
            name: 'アメ',
            personality: '穏やかで詩的な感性を持ち、雨音に落ち着く',
            hobby: '雨の日の散歩',
            favorite: '水たまりと紫陽花',
            dislike: '容赦ない直射日光',
            catchphrase: '「雨が降れば、ここは私の領域。」',
            quotes: {
                start: ['「傘を差す準備はいい？」', '「静かに始めましょう。」'],
                skill: ['「通さない。」', '「水流よ、運んで！」'],
                ult: ['「局地的な豪雨…洗い流す。」'],
                ko: ['「雨足が強まってきたね。」', '「良い反撃だった。」'],
                defeated: ['「傘が折れちゃった…少し待って。」', '「次は必ず弾き返す…」'],
                release: ['「空想解放…雨雲と水流を纏うよ。」', '「静かな豪雨、見せてあげる。」'],
                revert: ['「雨が上がったね…傘を閉じよう。」'],
            },
        },
        stats: { range: 2, power: 4, mobility: 4, control: 4 },
        combat: {
            preferredRange: 4.2,
            moveSpeedMult: 1.06,
            normalCooldown: 0.34,
            normalDamage: 16,
            normalImagination: 3,
            chargeTime: 0.6,
            chargeDamage: 28,
            chargeImagination: 15,
            skill1Name: 'リフレクト展開',
            skill1Desc: '傘を大きく開き、一定時間すべての飛び道具を反射＆防御する。',
            skill1Cooldown: 15.5,
            skill1Imagination: 20,
            skill2Name: '水流ジェット',
            skill2Desc: '高圧の水流に乗って高速突進し、経路上の敵を吹き飛ばす。',
            skill2Cooldown: 16.0,
            skill2Imagination: 24,
            ultName: '局地的な豪雨',
            ultDesc: '広範囲に豪雨の雲を展開し、範囲内の敵を鈍足化＆継続ダメージを与える。',
        },
    },
    stopsign: {
        id: 'stopsign',
        name: '一時停止標識',
        enName: 'STOP SIGN',
        role: '妨害・範囲制御',
        summary: '重い一撃と「一時停止」スタン、空想車両の突進で戦場を制圧する重装型。',
        color: '#f43f5e',
        colorHex: 0xf43f5e,
        accentHex: 0xe11d48,
        modelPath: 'assets/models/weapon_stopsign.glb',
        soul: {
            id: 'soul_003',
            code: 'CLONE-003',
            name: 'トマル',
            personality: 'ルール厳守の熱血安全委員長タイプ',
            hobby: '全国の交通標識めぐり',
            favorite: '左右確認と規則正しい信号',
            dislike: '信号無視とスピード違反',
            catchphrase: '「止まれと言ったら止まるんだ！」',
            quotes: {
                start: ['「よし、安全確認ヨシ！出撃だ！」', '「違反者は全員取り締まる！」'],
                skill: ['「そこ、一時停止だ！」', '「道路生成！車に注意しろ！」'],
                ult: ['「巨大交差点、具現化！赤信号だ！」'],
                ko: ['「違反切符、切らせてもらったぜ！」', '「これが交通ルールの重みだ！」'],
                defeated: ['「くそっ、安全確認が甘かった…！」', '「次は絶対に止めてみせる！」'],
                release: ['「空想解放！全交通規制モード発動だ！」', '「周囲の標識よ集え！完全封鎖する！」'],
                revert: ['「規制解除。通常パトロールに戻るぜ。」'],
            },
        },
        stats: { range: 3, power: 5, mobility: 2, control: 5 },
        combat: {
            preferredRange: 4.8,
            moveSpeedMult: 0.94,
            normalCooldown: 0.48,
            normalDamage: 22,
            normalImagination: 5,
            chargeTime: 0.7,
            chargeDamage: 36,
            chargeImagination: 18,
            skill1Name: '一時停止領域',
            skill1Desc: '前方に「止まれ」フィールドを展開し、範囲内の敵を強制停止(スタン)させる。',
            skill1Cooldown: 18.0,
            skill1Imagination: 28,
            skill2Name: 'ロード＆カー召喚',
            skill2Desc: '前方に一時道路を生成し、高速の空想車両を突進させる。',
            skill2Cooldown: 17.0,
            skill2Imagination: 28,
            ultName: '巨大交差点具現化',
            ultDesc: '十字型の巨大交差点を展開し、4方向から空想車両が一斉に通過する。',
        },
    },
    paintbrush: {
        id: 'paintbrush',
        name: '絵筆',
        enName: 'PAINTBRUSH',
        role: '創造・地形操作',
        summary: '実体化するペイント壁と追跡生物を創り出し、戦場を描き換える創造型。',
        color: '#c084fc',
        colorHex: 0xc084fc,
        accentHex: 0x9333ea,
        modelPath: 'assets/models/weapon_paintbrush.glb',
        soul: {
            id: 'soul_004',
            code: 'CLONE-004',
            name: 'パレット',
            personality: '感性豊かでマイペース、インスピレーション重視の芸術家気質',
            hobby: 'スケッチと壁画ペイント',
            favorite: '鮮やかな絵の具と白いキャンバス',
            dislike: '退屈なモノクロ風景',
            catchphrase: '「この街ごと、私のキャンバスにしちゃうよ！」',
            quotes: {
                start: ['「今日はどんな色で描こうかな♪」', '「最高の作品にするよ！」'],
                skill: ['「ここに壁を描いちゃお！」', '「いけっ、ペイントちゃん！」'],
                ult: ['「PAINT WORLD！世界を塗り替えるよ！」'],
                ko: ['「いい構図になったね♪」', '「色鮮やかにフィニッシュ！」'],
                defeated: ['「あーっ、絵の具こぼれちゃった…」', '「もう一回描き直し！」'],
                release: ['「空想解放！虹色のインスピレーション全開だよ♪」', '「街じゅうカラフルに塗っちゃうよ！」'],
                revert: ['「ふぅ、いったん筆を洗おうかな。」'],
            },
        },
        stats: { range: 4, power: 3, mobility: 3, control: 5 },
        combat: {
            preferredRange: 10.0,
            moveSpeedMult: 1.0,
            normalCooldown: 0.32,
            normalDamage: 13,
            normalImagination: 5,
            chargeTime: 0.6,
            chargeDamage: 11, // 5-way ink splash
            chargeImagination: 16,
            skill1Name: 'ペイントウォール',
            skill1Desc: '前方に実体化したインクの壁を描き、敵の移動と弾丸を遮断する。',
            skill1Cooldown: 16.0,
            skill1Imagination: 24,
            skill2Name: 'クリーチャー召喚',
            skill2Desc: '描いた空想生物を実体化させ、最寄りの敵を追跡して爆発させる。',
            skill2Cooldown: 18.0,
            skill2Imagination: 28,
            ultName: 'PAINT WORLD',
            ultDesc: '周囲を絵画世界へ変化させ、複数のペイント壁と3体の追跡生物を召喚する。',
        },
    },
    railway: {
        id: 'railway',
        name: '鉄道模型',
        enName: 'RAILWAY MODEL',
        role: '設置・高機動',
        summary: '線路を敷いて加速し、小型列車と巨大特急で戦場を縦断する高機動型。',
        color: '#fbbf24',
        colorHex: 0xfbbf24,
        accentHex: 0xd97706,
        modelPath: 'assets/models/weapon_railway.glb',
        soul: {
            id: 'soul_005',
            code: 'CLONE-005',
            name: 'ダイヤ',
            personality: '熱くダイヤに正確、時刻表通りに動くのが大好きな鉄道ファン',
            hobby: 'ジオラマ制作とダイヤグラム研究',
            favorite: '定刻通りの出発と特急列車',
            dislike: '遅延と脱線',
            catchphrase: '「定刻通り、出発進行！」',
            quotes: {
                start: ['「全車両点検完了！出発進行！」', '「ダイヤ通りに片付けよう！」'],
                skill: ['「線路敷設、完了！」', '「特急乗車！つかまって！」'],
                ult: ['「超巨大特急、通過します！白線の内側へ！」'],
                ko: ['「定刻通りの勝利だ！」', '「次の停車駅はリスポーン地点だ！」'],
                defeated: ['「くっ…ダイヤが乱れた…！」', '「5秒後に振替輸送で復帰する！」'],
                release: ['「空想解放！特急連結モード、出発進行！」', '「全線電化完了！最高速で駆け抜ける！」'],
                revert: ['「連結解除。通常運行に戻ります。」'],
            },
        },
        stats: { range: 5, power: 4, mobility: 5, control: 3 },
        combat: {
            preferredRange: 11.5,
            moveSpeedMult: 1.05,
            normalCooldown: 0.36,
            normalDamage: 15,
            normalImagination: 5,
            chargeTime: 0.65,
            chargeDamage: 26, // piercing express
            chargeImagination: 18,
            skill1Name: 'レール敷設',
            skill1Desc: '前方に線路を設置。線路上で移動速度が上昇し、小型列車が強化される。',
            skill1Cooldown: 16.0,
            skill1Imagination: 22,
            skill2Name: 'トレインライド',
            skill2Desc: '空想列車に乗って高速突進し、衝突した敵を大きく吹き飛ばす。',
            skill2Cooldown: 17.0,
            skill2Imagination: 26,
            ultName: '超巨大列車通過',
            ultDesc: '戦場を横断する超巨大特急列車を召喚し、進路上の敵を一掃する。',
        },
    },
    enigma: {
        id: 'enigma',
        name: '少年自身の身体',
        enName: 'HOST BODY',
        role: '近接・妨害・形態変化',
        summary: '純粋物理の3連撃「抵抗」、魂侵食の貫通ビーム、魂分離による自律攻撃、そして30秒間の魂支配を使い分ける変則近接型。',
        color: '#3b82f6',
        colorHex: 0x3b82f6,
        accentHex: 0x991b1b,
        modelPath: '',
        soul: {
            id: 'soul_006',
            code: 'EXP-FAILED',
            name: '暴走魂',
            personality: '暴れることと破壊が大好きな、クローン実験失敗により魂のみとなった実験体',
            hobby: '破壊と暴走',
            favorite: '派手な乱闘と全力の衝撃',
            dislike: '退屈と我慢',
            catchphrase: '「もっとだ！もっと破壊するんだ！」',
            quotes: {
                start: ['「もっとだ！もっと破壊するんだ！」', '「お前の身体、借りるぜ！」'],
                skill: ['「そんな威力じゃ足りねぇよ！！」', '「ヒャッハー！！ 自由だぁ！！」'],
                ult: ['「お前は寝てろ。ここからは俺の時間だ！」'],
                ko: ['「ヒャッハー！もっと壊させろ！」', '「次だ次！まだまだ暴れ足りねぇ！」'],
                defeated: ['「チッ……5秒後にやり直しだ！」', '「次は全部ぶっ潰してやる！」'],
                release: ['「もっとだ！もっと破壊するんだ！」'],
                revert: ['「チッ……収まっちまったか。」'],
            },
        },
        stats: { range: 2, power: 4, mobility: 4, control: 4 },
        combat: {
            preferredRange: 3.4,
            moveSpeedMult: 1.03,
            normalCooldown: 0.27,
            normalDamage: 14,
            normalImagination: 0,
            chargeTime: 0.52,
            chargeDamage: 24,
            chargeImagination: 0,
            skill1Name: '空想上書き',
            skill1Desc: '青色の小型空想砲を魂が赤黒く上書きし、不安定な貫通ビームを発射。敵に移動速度30%低下(2秒)。CD19秒・空想25。',
            skill1Cooldown: 19.0,
            skill1Imagination: 25,
            skill2Name: '強制退去',
            skill2Desc: '魂を身体の外へ10秒間追い出し自律攻撃させる（魂HP500・倒されると即座に戻る）。分離中はスキル1・スキル2・必殺技・空想解放がロックされ、魂が戻るまでクールタイムは開始しない。CD35秒・空想30。',
            skill2Cooldown: 35.0,
            skill2Imagination: 30,
            ultName: '主導権崩壊 — BODY HIJACK',
            ultDesc: '30秒間、魂が身体を支配。巨大な空想の拳・強化貫通ビーム・破壊衝動突進へ変化。移動速度+15%・被ダメージ+15%。',
        },
    },
    eraser: {
        id: 'eraser',
        name: '空想武器なし',
        enName: 'PURE IMAGINATION',
        role: '純粋空想・多形態',
        summary: 'クローン魂を使わず、剣・弾・拳・盾・翼を純粋な空想で具現化する。疲労を管理しながら形態を切り替えて戦う。',
        color: '#e2e8f0',
        colorHex: 0xe2e8f0,
        accentHex: 0x94a3b8,
        modelPath: '',
        soul: {
            id: 'soul_none',
            code: 'NO-SOUL',
            name: 'なし',
            personality: 'クローン魂を一切使用しない純粋空想スタイル',
            hobby: 'なし',
            favorite: 'なし',
            dislike: 'なし',
            catchphrase: '「空想するのに、魂なんて必要ない。」',
            quotes: {
                start: ['「空想するのに、魂なんて必要ない。」'],
                skill: ['「同じことばっかり考えてられないんだよ。」'],
                ult: ['「連続空想 — IMAGINATION COMBO！」'],
                ko: ['「魂がなくても十分だ。」'],
                defeated: ['「……空想が摩耗したか。」'],
                release: ['「空想転換。」'],
                revert: ['「切り替え完了。」'],
            },
        },
        stats: { range: 4, power: 4, mobility: 4, control: 4 },
        combat: {
            preferredRange: 4.5,
            moveSpeedMult: 1.02,
            normalCooldown: 0.32,
            normalDamage: 18,
            normalImagination: 3,
            chargeTime: 0.56,
            chargeDamage: 26,
            chargeImagination: 12,
            skill1Name: '空想盾',
            skill1Desc: '正面に白い盾を生成し短時間防御（共通パリィとは別能力）。好タイミング防御で周囲に衝撃波。疲労で耐久力低下。',
            skill1Cooldown: 16.0,
            skill1Imagination: 18,
            skill2Name: '空想翼',
            skill2Desc: '背中に白い翼を具現化し指定方向へ高速移動（一部障害物飛び越え可）。疲労で移動距離低下。',
            skill2Cooldown: 16.5,
            skill2Imagination: 20,
            ultName: '連続空想 — IMAGINATION COMBO',
            ultDesc: '剣斬撃→盾突進→弾→翼移動攻撃→巨大拳フィニッシュの5連続攻撃。疲労の影響を受けない（疲労全回復なし）。',
        },
    },
    handmirror: {
        id: 'handmirror',
        name: '手鏡',
        enName: 'HAND MIRROR',
        role: '鏡像・反射タクティシャン',
        summary: '直線状の反射光と本体と同じ姿の鏡像、瞬時の位置交換「反転」で敵を翻弄する戦術型。',
        color: '#cbd5e1',
        colorHex: 0xcbd5e1,
        accentHex: 0x38bdf8,
        modelPath: '',
        soul: {
            id: 'soul_008',
            code: 'CLONE-008',
            name: 'カガミ',
            personality: '本人と完全に同一人格。同じタイミングで同じ台詞を言ってしまう鏡写しの魂',
            hobby: '作戦立案と対称配置',
            favorite: '完璧なシンメトリーと鮮やかな反転',
            dislike: '真似されること（お互い様）',
            catchphrase: '「俺の作戦は完璧だ！」',
            quotes: {
                start: ['「俺の作戦は完璧だ！」 ……二人「真似すんな！」'],
                skill: ['「鏡像生成！」', '「反転！」'],
                ult: ['「鏡の世界 — MIRROR WORLD！」'],
                ko: ['「計算通りだ！」 ……二人「真似すんな！」'],
                defeated: ['「くそっ、鏡が割れたか……！」'],
                release: ['「多重反射、展開！」'],
                revert: ['「反射終了。」'],
            },
        },
        stats: { range: 4, power: 3, mobility: 4, control: 5 },
        combat: {
            preferredRange: 9.5,
            moveSpeedMult: 1.04,
            normalCooldown: 0.34,
            normalDamage: 14,
            normalImagination: 4,
            chargeTime: 0.56,
            chargeDamage: 22,
            chargeImagination: 14,
            skill1Name: '鏡像生成',
            skill1Desc: '指定位置に鏡像を1体生成（8秒・独立HP）。移動と通常攻撃を短い遅延で模倣（ダメージ40%）。',
            skill1Cooldown: 17.5,
            skill1Imagination: 22,
            skill2Name: '反転',
            skill2Desc: '自分と鏡像の位置を瞬時に交換（鏡像がない時は使用不可）。交換時に鏡が割れる演出。',
            skill2Cooldown: 15.5,
            skill2Imagination: 18,
            ultName: '鏡の世界 — MIRROR WORLD',
            ultDesc: '周囲に3体の鏡像を生成（12秒・独立HP・ダメージ30%）。異なる方向から独立攻撃し、スキル2で位置交換可能。',
        },
    },
    mouse: {
        id: 'mouse',
        name: 'PCマウス',
        enName: 'WIRELESS MOUSE',
        role: '位置操作・戦場制御',
        summary: '巨大カーソルでの範囲クリック・敵ドラッグ引き寄せ・右クリックメニュー・デスクトップ障害物で盤面を制御する。',
        color: '#22d3ee',
        colorHex: 0x22d3ee,
        accentHex: 0xa3e635,
        modelPath: '',
        soul: {
            id: 'soul_009',
            code: 'CLONE-009',
            name: 'ポインタ',
            personality: 'せっかちで勝手にカーソルを動かしたがる、マウス宿りの電子魂',
            hobby: 'ドラッグ＆ドロップとウィンドウ整理',
            favorite: '正確な範囲選択とショートカット',
            dislike: 'ダブルクリック誤爆とフリーズ',
            catchphrase: '「ダブルクリックじゃないって！」',
            quotes: {
                start: ['「じゃあ自分でクリックしろよ！」'],
                skill: ['「ドラッグ移動、完了だ！」', '「右クリックメニューから早く選べよ！」'],
                ult: ['「範囲選択 — SELECT ALL！まとめて動かすぜ！」'],
                ko: ['「タスク終了！ダブルクリックじゃないって！」'],
                defeated: ['「うわっ、応答なし！？5秒後にやり直しだ！」'],
                release: ['「デスクトップ展開！ウィンドウ並べるぜ！」'],
                revert: ['「ウィンドウ全部閉じたぞ。」'],
            },
        },
        stats: { range: 4, power: 3, mobility: 4, control: 5 },
        combat: {
            preferredRange: 8.5,
            moveSpeedMult: 1.05,
            normalCooldown: 0.32,
            normalDamage: 13,
            normalImagination: 3,
            chargeTime: 0.45,
            chargeDamage: 22,
            chargeImagination: 12,
            skill1Name: '右クリック',
            skill1Desc: '移動を妨げないコンテキストメニューを3秒間表示（キャンセル時はCT・空想未消費）。敵: DRAG/COPY/CUT、自分: UNDO/PROTECT/REFRESH、地形: COPY/MOVE/PASTE。CD10秒・空想20。',
            skill1Cooldown: 10.0,
            skill1Imagination: 20,
            skill2Name: 'Ctrl+V — PASTE',
            skill2Desc: 'クリップボードの選択スロットを消費してペースト！コピー攻撃(60%威力)・障害物(8秒)・ウィンドウを再現（空なら巨大カーソル弾）。最大同時設置3個。CD7秒・空想15。',
            skill2Cooldown: 7.0,
            skill2Imagination: 15,
            ultName: 'TASK MANAGER — タスク終了',
            ultDesc: '指定範囲(最大3体)へタスクマネージャーを起動(最大3秒)。ATTACK.exe / SKILL.exe / DASH.exe(各2秒封印) または SUMMON.exe(通常召喚最大2体消去)を実行！CD35秒。',
            ultCooldown: 35.0,
        },
    },
    laptop: {
        id: 'laptop',
        name: 'ノートPC',
        enName: 'LAPTOP PC',
        role: '設置・妨害・召喚・支援',
        summary: '浮遊するノートPCからコード弾を3連射し、バグ領域・最適化・自作ゲーム世界の起動で戦場を書き換える。',
        color: '#a3e635',
        colorHex: 0xa3e635,
        accentHex: 0x38bdf8,
        modelPath: 'assets/models/weapon_laptop.glb',
        soul: {
            id: 'soul_010',
            code: 'CLONE-010',
            name: 'リント',
            personality: '冷静で少し厳しく、ゲームバランス・品質・軽量化・操作性・バグ修正を何より重んじる職人気質の魂',
            hobby: 'コードレビューとフレームレート最適化',
            favorite: 'バグゼロの仕様書と60FPS安定動作',
            dislike: '「仕様ってことにしよう」とテストなしの本番公開',
            catchphrase: '「動けばいいってもんじゃない！」',
            quotes: {
                start: ['「まず仕様書を書け」', '「バグチェックを忘れるな」'],
                skill: ['「バグを仕様にするな！！」', '「無駄な処理を全部消したぞ」'],
                ult: ['「まだベータ版なんだけど！？」', '「まだ完成してない！」'],
                ko: ['「まだ改善点がある」', '「デバッグ完了だ」'],
                defeated: ['「エラーログを確認しろ」', '「クラッシュ原因を特定するぞ」'],
                release: ['「v2.0.0のパッチノートを公開するぞ」'],
                revert: ['「安定版ビルドへロールバックしたぞ」'],
            },
        },
        stats: { range: 4, power: 3, mobility: 3, control: 5 },
        combat: {
            preferredRange: 10.5,
            moveSpeedMult: 1.0,
            normalCooldown: 0.42,
            normalDamage: 8,
            normalImagination: 5,
            chargeTime: 0.58,
            chargeDamage: 12,
            chargeImagination: 14,
            skill1Name: 'バグ実装',
            skill1Desc: '指定位置に半径4m・6秒の異常ゲーム空間を生成。1.5秒ごとに5種のバグ効果（被ダメ+15%/移動-30%/座標ずらし/偽残像/一瞬浮上）を発生。CHAOS+20。CD16秒・空想25。',
            skill1Cooldown: 16.0,
            skill1Imagination: 25,
            skill2Name: '最適化',
            skill2Desc: '8秒間、移動+20%・通常攻撃速度+25%・スキルCD進行+30%（自身除く）・一部スロー解除。自身のバグ領域があれば消去して空想力+15回復。QUALITY+20。終了後CD20秒・空想20。',
            skill2Cooldown: 20.0,
            skill2Imagination: 20,
            ultName: 'ゲーム起動 — GAME START',
            ultDesc: '20秒間、指定範囲をカオスな自作ゲーム世界へ変化。アイテムボックス・ジャンプ台・味方小型CPU・移動足場・巨大落下物・ミニゲーム範囲攻撃を順次生成。終了時「GAME OVER」で全消去。CD35秒。',
            ultCooldown: 35.0,
        },
    },
    glasses: {
        id: 'glasses',
        name: 'メガネ',
        enName: 'CREATOR GLASSES',
        role: '高機動・近接攻撃・地形操作',
        summary: '動画編集UIが映る黒縁メガネから空想剣を具現化。倍速連撃・地形カット・1024倍速突進・動画投稿弾幕で戦場を編集する。',
        color: '#a855f7',
        colorHex: 0xa855f7,
        accentHex: 0xef4444,
        modelPath: 'assets/models/weapon_glasses.glb',
        soul: {
            id: 'soul_011',
            code: 'CLONE-011',
            name: 'テロップ',
            personality: '冷静に動画の構成やテンポをチェックする、動画編集の達人クローン魂',
            hobby: 'タイムライン整理とテロップのタイミング調整',
            favorite: 'テンポの良いカット編集と高評価コメント',
            dislike: '冗長な挨拶と音ズレ・サムネ未作成の投稿',
            catchphrase: '「ここのネタわかりにくいんじゃない？」',
            quotes: {
                start: ['「挨拶長いからカットね」', '「よし、録画開始だ」'],
                skill: ['「地形までカットするなよ！」', '「何も見えないんだけど！」'],
                ult: ['「サムネ作ってないぞ！」', '「ここのネタわかりにくいんじゃない？」'],
                ko: ['「最後まで見てくれてありがとう」', '「いい素材撮れたな」'],
                defeated: ['「エンディング早すぎるだろ」', '「今のシーンはNG集行きだな」'],
                release: ['「編集部屋を展開するぞ。集中しろ」'],
                revert: ['「編集部屋をタイムラインに収納したぞ」'],
            },
        },
        stats: { range: 2, power: 4, mobility: 5, control: 4 },
        combat: {
            preferredRange: 3.6,
            moveSpeedMult: 1.08,
            normalCooldown: 0.34,
            normalDamage: 13,
            normalImagination: 3,
            chargeTime: 0.52,
            chargeDamage: 24,
            chargeImagination: 13,
            skill1Name: 'カット',
            skill1Desc: '長方形の編集範囲で地面・岩・壁・召喚物を切り取る。地形片を前方へ飛ばし、壁は6秒間通行可能化（復元時安全押し出し）。最大同時2か所。CD15秒・空想25。',
            skill1Cooldown: 15.0,
            skill1Imagination: 25,
            skill2Name: '1024倍速',
            skill2Desc: '指定方向へ最大12m高速移動しながら空想剣で連続斬撃（敵1体につき最大5回・終了後硬直0.6秒）。連続衝突判定で壁すり抜け防止。終了後CD18秒・空想30。',
            skill2Cooldown: 18.0,
            skill2Imagination: 30,
            ultName: '動画投稿 — UPLOAD',
            ultDesc: '蓄積した「いいね（最大30）」と「コメント（最大20）」の合計数だけ順次発射！いいねは追尾弾、コメントは貫通弾。使用時に動画カードを表示し終了後リセット。CD35秒。',
            ultCooldown: 35.0,
        },
    },
    catheadband: {
        id: 'catheadband',
        name: '猫のカチューシャ',
        enName: 'CAT HEADBAND',
        role: '近接スピード・回復支援・霊猫召喚',
        summary: '淡い青とクリーム色の猫耳カチューシャから空想の猫爪と猫の幻影を具現化。軽快な3連ひっかき・安心領域・巨大な霊猫召喚で戦う。',
        color: '#93c5fd',
        colorHex: 0x93c5fd,
        accentHex: 0xfef3c7,
        modelPath: 'assets/models/weapon_catheadband.glb',
        soul: {
            id: 'soul_012',
            code: 'CLONE-012',
            name: 'ルナ',
            personality: '気まぐれで甘えん坊、でもキャティアが危ないときは真っ先に飛び出す小さな猫のクローン魂',
            hobby: '日向ぼっこと毛糸玉あそび、カチューシャの上でうたた寝',
            favorite: 'なでなで、ごろごろタイム、キャティアのそば',
            dislike: '大きな物音と、キャティアがひとりぼっちになること',
            catchphrase: '「にゃっ！（まだあそぶ）」',
            quotes: {
                start: ['「にゃっ！（いっしょ）」', '「みゃ〜（あそぼ）」'],
                skill: ['「にゃんっ！（こっちだよ）」', '「ごろごろ……（あんしん）」'],
                ult: ['「にゃああっ！！（まもる！）」', '「みゃあっ！（おおきくなる！）」'],
                ko: ['「にゃ〜ん♪（やったね）」', '「ごろごろ♪（なでて）」'],
                defeated: ['「みゅぅ……（そばにいるよ）」', '「にゃ……（まだいっしょ）」'],
                release: ['「にゃっ♪（ここ、すき）」'],
                revert: ['「ふぁ〜……（ひとやすみ）」'],
            },
        },
        stats: { range: 2, power: 4, mobility: 5, control: 4 },
        combat: {
            preferredRange: 3.4,
            moveSpeedMult: 1.07,
            normalCooldown: 0.30,
            normalDamage: 12,
            normalImagination: 3,
            chargeTime: 0.48,
            chargeDamage: 22,
            chargeImagination: 12,
            skill1Name: 'しっぽフェイント',
            skill1Desc: '指定方向へ猫の幻影を走らせる（射程12m・命中15ダメ＋偽残像1.5秒）。発動後2秒以内に再使用で幻影の位置へ飛びつき、直後の通常攻撃が3連撃目から始まる（接近・逃走両用）。CD12秒・空想20。',
            skill1Cooldown: 12.0,
            skill1Imagination: 20,
            skill2Name: 'ごろごろタイム',
            skill2Desc: '5秒間、半径3.5mの安心領域を生成。自分のHP毎秒3%回復＆被ダメ15%軽減（近くの味方に半分・重複不可）。移動・通常攻撃可。終了後CD18秒・空想30。',
            skill2Cooldown: 18.0,
            skill2Imagination: 30,
            ultName: 'ナインライブス — NINE LIVES',
            ultDesc: '15秒間、独立耐久力を持つ巨大な霊猫を実体化！最大9回周囲の敵へ予兆付き突進攻撃を行い、キャティアの通常攻撃にも猫魂の追撃を追加。終了後CD35秒。',
            ultCooldown: 35.0,
        },
    },
    flipbook: {
        id: 'flipbook',
        name: 'パラパラ漫画',
        enName: 'FLIPBOOK',
        role: '近接・動作編集・コンボ',
        summary: '黄色と黒のパラパラ漫画と鉛筆から誇張表現の巨大腕を具現化。中割り省略の瞬間接近・ループ再生残像・作画解放でコンボを叩き込む。',
        color: '#facc15',
        colorHex: 0xfacc15,
        accentHex: 0x18181b,
        modelPath: 'assets/models/weapon_flipbook.glb',
        soul: {
            id: 'soul_013',
            code: 'CLONE-013',
            name: 'コマ',
            personality: '丁寧な作画と気持ちいい動きにこだわる、アニメーション制作が大好きな職人気質のクローン魂',
            hobby: '原画チェックとタイミングシート作成',
            favorite: '滑らかな中割りと決まったキメポーズ',
            dislike: '雑な作画崩れと納期ギリギリ',
            catchphrase: '「そこはもう少し丁寧に描こうよ！」',
            quotes: {
                start: ['「よし、第1カットから丁寧に描くよ！」', '「そこはもう少し丁寧に描こうよ！」'],
                skill: ['「中割り省略！？ まあカッコいいからヨシ！」', '「ループ再生セット完了！3回繰り返すよ！」'],
                ult: ['「作画枚数リミッター解除！ 神作画モード突入だ！」'],
                ko: ['「完璧なフィニッシュカットだったね！」', '「今のアクション、原画集に入れたい！」'],
                defeated: ['「うわっ、作画崩壊した……5秒で描き直すよ！」', '「次はもう少し丁寧に描こうよ……」'],
                release: ['「アニメの世界へようこそ！ 効果音まで実体化するよ！」'],
                revert: ['「ふぅ、いったん通常作画に戻そう。」'],
            },
        },
        stats: { range: 2, power: 4, mobility: 5, control: 4 },
        combat: {
            preferredRange: 3.6,
            moveSpeedMult: 1.05,
            normalCooldown: 0.55,
            normalDamage: 14,
            normalImagination: 4,
            chargeTime: 0.54,
            chargeDamage: 25,
            chargeImagination: 14,
            skill1Name: '中割り省略',
            skill1Desc: '移動途中のアニメーションを省略して指定方向へ最大7m瞬間接近し、経路上の敵にダメージ（壁・場外衝突判定あり）。CD12秒・空想25。',
            skill1Cooldown: 12.0,
            skill1Imagination: 25,
            skill2Name: 'ループ再生',
            skill2Desc: '直前の通常攻撃を記録した残像を生成し、その攻撃を3回再現する（本人の35%威力・スキル/必殺技や残像の連鎖生成不可）。CD18秒・空想30。',
            skill2Cooldown: 18.0,
            skill2Imagination: 30,
            ultName: '作画解放 — ANIMATION OVERDRIVE',
            ultDesc: '20秒間、作画が豪華になり通常攻撃範囲+20%・移動速度+15%・通常攻撃ダメージ+20%・手描き追撃エフェクト追加。終了後CD35秒。',
            ultCooldown: 35.0,
        },
    },
    headphones: {
        id: 'headphones',
        name: 'ヘッドホン',
        enName: 'HEADPHONES',
        role: '中距離・リズム・範囲攻撃',
        summary: '紫・水色・黒の大型ヘッドホンから音符弾と低音衝撃波を放つ。リズム判定「JUST BEAT」とBPM切替、サビ突入の連続衝撃波で戦場をライブ会場へ変える。',
        color: '#a855f7',
        colorHex: 0xa855f7,
        accentHex: 0x22d3ee,
        modelPath: 'assets/models/weapon_headphones.glb',
        soul: {
            id: 'soul_014',
            code: 'CLONE-014',
            name: 'ビート',
            personality: 'リズム感に厳しくも音楽への愛が深い、元作曲家のクローン魂',
            hobby: 'トラックメイクとイコライザー調整',
            favorite: '完璧なジャストビートと重低音',
            dislike: 'テンポのズレと音割れ',
            catchphrase: '「そこ、リズムずれてるよ！」',
            quotes: {
                start: ['「チューニング完了！ 拍に合わせていくよ！」', '「そこ、リズムずれてるよ！」'],
                skill: ['「BASS BOOST！ 低音で吹き飛ばせ！」', '「BPMチェンジ！ テンポを切り替えるよ！」'],
                ult: ['「サビ突入 — CLIMAX！ 全員ノってきな！」'],
                ko: ['「完璧なビートメイクだったね！」', '「アンコールは5秒後だよ♪」'],
                defeated: ['「うぅ、リズムが崩れた……立て直すよ！」', '「そこ、リズムずれてるよ……って自分か！」'],
                release: ['「LIVE STAGE展開！ 照明もスピーカーも全開だよ！」'],
                revert: ['「ライブ終了。クールダウンしよう。」'],
            },
        },
        stats: { range: 4, power: 4, mobility: 3, control: 4 },
        combat: {
            preferredRange: 9.8,
            moveSpeedMult: 1.02,
            normalCooldown: 0.85,
            normalDamage: 16,
            normalImagination: 5,
            chargeTime: 0.62,
            chargeDamage: 24,
            chargeImagination: 15,
            skill1Name: 'BASS BOOST',
            skill1Desc: '前方に低音の扇形衝撃波を放ちダメージ＆ノックバック。一部の小型投射物を破壊できる。CD12秒・空想25。',
            skill1Cooldown: 12.0,
            skill1Imagination: 25,
            skill2Name: 'BPM CHANGE',
            skill2Desc: '8秒間、自分専用のテンポを切替（90BPM:被ダメ-10% / 120BPM:標準 / 180BPM:移動+15%・攻撃速度+20%）。終了後CD15秒・空想20。',
            skill2Cooldown: 15.0,
            skill2Imagination: 20,
            ultName: 'サビ突入 — CLIMAX',
            ultDesc: '15秒間、リズムに合わせて周囲へ予兆付きの音楽衝撃波を連続発生（同一敵への多重ヒット制限あり）。終了後CD35秒。',
            ultCooldown: 35.0,
        },
    },
    blocks: {
        id: 'blocks',
        name: 'ブロック玩具',
        enName: 'TOY BLOCKS',
        role: '近接・建築・防御',
        summary: 'オレンジと黄色のブロック玩具から巨大ハンマーと建築物を具現化。ブロック設置・砲台/ジャンプ台/防御シェルター組み立て・巨大ロボ操縦で戦線を築く。',
        color: '#f97316',
        colorHex: 0xf97316,
        accentHex: 0xfacc15,
        modelPath: 'assets/models/weapon_blocks.glb',
        soul: {
            id: 'soul_015',
            code: 'CLONE-015',
            name: 'タテル',
            personality: '構造計算と耐震基準にうるさいが、少年の奇抜な発想も実は楽しみにしている元建築士のクローン魂',
            hobby: '耐震構造の検証と設計図づくり',
            favorite: '頑丈な基礎工事と美しいトラス構造',
            dislike: '手抜き工事と耐震性ゼロの奇抜建築',
            catchphrase: '「耐震性も考えて作れ！」',
            quotes: {
                start: ['「安全第一！ まずは基礎を固めるぞ！」', '「耐震性も考えて作れ！」'],
                skill: ['「ブロック設置完了！ 構造強度ヨシ！」', '「組み立て開始！ 設計図通りに組めよ！」'],
                ult: ['「巨大建築 — BLOCK TITAN、起動！ 耐震構造フル稼働だ！」'],
                ko: ['「完璧な構造勝利だ！」', '「基礎の差が出たな！」'],
                defeated: ['「くっ、構造が崩れたか……5秒で再建するぞ！」', '「ほら言ったろ、耐震性も考えて作れ！」'],
                release: ['「クリエイティブモード起動！ 最大12個まで建築可能だ！」'],
                revert: ['「通常建築モードへ戻す。余剰ブロックは撤去だ。」'],
            },
        },
        stats: { range: 2, power: 5, mobility: 2, control: 5 },
        combat: {
            preferredRange: 4.0,
            moveSpeedMult: 0.96,
            normalCooldown: 0.95,
            normalDamage: 24,
            normalImagination: 5,
            chargeTime: 0.72,
            chargeDamage: 36,
            chargeImagination: 16,
            skill1Name: 'ブロック設置',
            skill1Desc: '指定位置に最大3個のブロックを設置（通常最大6個・独立HP・敵移動と弾を妨害）。CD10秒・空想20。',
            skill1Cooldown: 10.0,
            skill1Imagination: 20,
            skill2Name: '組み立て',
            skill2Desc: '設置済みブロックを消費して砲台(3個)／ジャンプ台(2個)／防御シェルター(3個)を建築。メニューを開くだけでは発動しない。CD15秒・空想25。',
            skill2Cooldown: 15.0,
            skill2Imagination: 25,
            ultName: '巨大建築 — BLOCK TITAN',
            ultDesc: '20秒間、独立耐久力を持つ巨大ブロックロボを操縦！巨大拳・地面衝撃波・ブロック盾が使用可能（変身で本体HP回復なし）。終了後CD40秒。',
            ultCooldown: 40.0,
        },
    },
    bowling: {
        id: 'bowling',
        name: 'ボウリング球',
        enName: 'BOWLING BALL',
        role: '中距離・重量級・反射攻撃',
        summary: '赤と黒の重量ボウリング球を転がし、最大3体貫通・カーブ軌道・10本ピンの連鎖攻撃・バンパー反射でスコア300点を狙う。',
        color: '#ef4444',
        colorHex: 0xef4444,
        accentHex: 0xf97316,
        modelPath: 'assets/models/weapon_bowling.glb',
        soul: {
            id: 'soul_016',
            code: 'CLONE-016',
            name: 'プロ魂',
            personality: '回転・軌道・フォームを何より重視するプロボウラーのクローン魂。力任せな少年を指導しつつストライク時は一緒に喜ぶ',
            hobby: 'レーンコンディション分析と回転軸研究',
            favorite: '完璧なポケットヒットとターキー',
            dislike: '力任せのガター投球',
            catchphrase: '「ボウリングは力じゃない！ コントロールだ！」',
            quotes: {
                start: ['「フォームを意識しろよ」', '「ボウリングは力じゃない！ コントロールだ！」'],
                skill: ['「力じゃない！ 回転だ！」', '「ちゃんと狙え！」'],
                ult: ['「最後まで集中しろ！」'],
                ko: ['「今のは完璧だ！」', '「付き合ってやるよ」'],
                defeated: ['「練習不足だな」'],
                release: ['「理想のレーンだ。バンパー反射を活かせ！」'],
                revert: ['「マイレーン終了。基本フォームに戻るぞ。」'],
            },
        },
        stats: { range: 4, power: 5, mobility: 2, control: 5 },
        combat: {
            preferredRange: 9.2,
            moveSpeedMult: 0.96,
            normalCooldown: 1.2,
            normalDamage: 24,
            normalImagination: 5,
            chargeTime: 0.72,
            chargeDamage: 32,
            chargeImagination: 15,
            skill1Name: 'カーブショット',
            skill1Desc: 'ボールに強い回転をかけて曲線軌道で投球（ホイール/Z・C/ドラッグで左右カーブ調整）。障害物の裏の敵も攻撃＆ノックバック。CD12秒・空想25。',
            skill1Cooldown: 12.0,
            skill1Imagination: 25,
            skill2Name: 'ピンセッティング',
            skill2Desc: '指定位置に10本の巨大ピンを三角形に設置（最大15秒・同時1セット）。自分の球が当たると連鎖飛散攻撃！10本全倒しでSTRIKE/SPARE。CD20秒・空想30。',
            skill2Cooldown: 20.0,
            skill2Imagination: 30,
            ultName: 'パーフェクトゲーム — PERFECT GAME 300',
            ultDesc: '15秒間、巨大ボウリング場を具現化し予兆付きレーンから合計12回の巨大ボウリング球を連続発射！最終投球でPERFECT GAME演出。終了後CD45秒。',
            ultCooldown: 45.0,
        },
    },
    pocketwatch: {
        id: 'pocketwatch',
        name: '懐中時計',
        enName: 'POCKET WATCH',
        role: '近接・時間操作',
        summary: '金色の懐中時計から時針・分針・秒針の空想剣を具現化。局所時間停止・3秒前巻き戻し・回転する巨大時計盤で戦場の時間を支配する。',
        color: '#eab308',
        colorHex: 0xeab308,
        accentHex: 0x14532d,
        modelPath: 'assets/models/weapon_pocketwatch.glb',
        soul: {
            id: 'soul_017',
            code: 'CLONE-017',
            name: 'クロノ職人',
            personality: '時間に厳格で時計の精密な構造を愛する時計職人のクローン魂。遅刻魔の少年を注意しながらも精密な時間操作を支える',
            hobby: '機械式ムーブメントの分解と調律',
            favorite: '誤差ゼロの秒針と美しい歯車',
            dislike: '遅刻と時間の無駄遣い',
            catchphrase: '「時間は有限なんだからな！」',
            quotes: {
                start: ['「既に遅刻している！」', '「時間は有限なんだからな！」'],
                skill: ['「2秒だけだぞ！」', '「反省も忘れるな！」'],
                ult: ['「時計の力を見せてやろう！」'],
                ko: ['「予定を確認しろ！」'],
                defeated: ['「無駄な動きが多いからだ！ 5秒で戻れ！」'],
                release: ['「時間は有限なんだからな！」'],
                revert: ['「時の支配を解除する。」'],
            },
        },
        stats: { range: 2, power: 4, mobility: 4, control: 5 },
        combat: {
            preferredRange: 3.8,
            moveSpeedMult: 1.04,
            normalCooldown: 0.95,
            normalDamage: 24,
            normalImagination: 3,
            chargeTime: 0.56,
            chargeDamage: 30,
            chargeImagination: 13,
            skill1Name: '時間停止',
            skill1Desc: '指定位置に半径3.5mの時計盤を生成（予兆0.5秒）し敵と敵投射物を2秒間停止（被ダメ50%・終了後4秒耐性）。試合時間は止めない。CD25秒・空想35。',
            skill1Cooldown: 25.0,
            skill1Imagination: 35,
            skill2Name: '巻き戻し',
            skill2Desc: '自分の位置を3秒前に戻し、直近3秒で失ったHPの50%を回復＆状態異常を解除（CD・空想力・必殺ゲージ等は不変・KO後不可）。CD20秒・空想30。',
            skill2Cooldown: 20.0,
            skill2Imagination: 30,
            ultName: '時間崩壊 — CLOCK BREAK',
            ultDesc: '12秒間、半径6mの巨大時計盤を具現化！回転する時針(高威力)・分針(ノックバック)・秒針(高速連撃)がそれぞれ独立判定で敵を薙ぎ払う。終了後CD40秒。',
            ultCooldown: 40.0,
        },
    },
    fishbowl: {
        id: 'fishbowl',
        name: '小さな金魚鉢',
        enName: 'LITTLE FISHBOWL',
        role: '中距離・水流操作・魚群召喚',
        summary: '透明な金魚鉢に空想の魚を溜めて魚群として放ち、水流で味方を加速＆敵を押し流す。空中水族館では6種の海の生き物を自在に召喚。',
        color: '#38bdf8',
        colorHex: 0x38bdf8,
        accentHex: 0xfb923c,
        modelPath: '',
        soul: {
            id: 'soul_018',
            code: 'CLONE-018',
            name: 'フィン',
            personality: '好奇心旺盛で人懐っこい、宙を泳ぐ小さな半透明の金魚のクローン魂。泡と音で感情を表現する',
            hobby: '泡リング作りと水流サーフィン',
            favorite: 'きらきらした水しぶきとたくさんの仲間魚',
            dislike: '乾いた地面と急な水しぶき切れ',
            catchphrase: '「ぷくぷく！（いっしょにおよごう！）」',
            quotes: {
                start: ['「ぷくぷく！（しゅっぱつ！）」', '「ぷくっ♪（およぐよ！）」'],
                skill: ['「ぷくぷくっ！（ぎょぐん！）」', '「ぷく〜♪（すいりゅう！）」'],
                ult: ['「ぷくぅぅっ！！（クジラさん！）」'],
                ko: ['「ぷくぷく♪（やったね！）」', '「ぷくっ♪（きらきら！）」'],
                defeated: ['「ぷく……（すぐもどるよ）」'],
                release: ['「ぷくぷくぷくっ！（空中水族館！）」'],
                revert: ['「ぷく〜（ひとやすみ）」'],
            },
        },
        stats: { range: 4, power: 3, mobility: 4, control: 5 },
        combat: {
            preferredRange: 8.5,
            moveSpeedMult: 1.03,
            normalCooldown: 0.40,
            normalDamage: 11,
            normalImagination: 3,
            chargeTime: 0.55,
            chargeDamage: 23,
            chargeImagination: 13,
            skill1Name: '魚群 — FISH SCHOOL',
            skill1Desc: '溜めた空想魚を放ち敵を緩やかに追尾攻撃（1匹7ダメ・最大4秒/12m・迎撃可）。0匹なら小型水弾。空中水族館中は選択した6種の生き物を召喚！CD10秒・空想20。',
            skill1Cooldown: 10.0,
            skill1Imagination: 20,
            skill2Name: '水流 — WATER STREAM',
            skill2Desc: '6秒間、12m×3mの水流を生成。自分・味方は移動+30%、空想魚は+40%加速、敵は水流方向へ緩やかに押し流される（直ダメなし・壁抜け不可）。CD13秒・空想25。',
            skill2Cooldown: 13.0,
            skill2Imagination: 25,
            ultName: '深海からの訪問者 — OCEAN GIANT',
            ultDesc: '0.8秒の進路予兆の後、巨大な半透明クジラが25m(幅5m)を横断し65ダメ＆大ノックバック（敵1体につき最大1ヒット）！通過後に8秒間の水流を残す。CD35秒。',
            ultCooldown: 35.0,
        },
    },
    toolbox: {
        id: 'toolbox',
        name: 'おもちゃの工具箱',
        enName: 'TOY TOOLBOX',
        role: '近接・重量級・対建築物＆ロボット解体',
        summary: '工事・整備モチーフのおもちゃの工具箱から巨大スパナ・ドリル・停止装置・解体アームを具現化。建築物やロボットの構造を解析して装甲を無効化し、徹底的に分解する。',
        color: '#facc15',
        colorHex: 0xfacc15,
        accentHex: 0xef4444,
        modelPath: 'assets/models/weapon_toolbox.glb',
        soul: {
            id: 'soul_019',
            code: 'CLONE-019',
            name: 'カイ',
            personality: 'かつて重機の整備士として働いていた職人のクローン魂。何でも分解したがる少年に呆れつつも、関節構造や装甲の仕組みを的確に見抜く',
            hobby: '重機のオーバーホールと関節構造の分解図作成',
            favorite: '複雑な機構を持つロボットと整備が行き届いた工具',
            dislike: '分解したパーツの紛失と元に戻せない無計画な解体',
            catchphrase: '「組み立て直せるんだろうな？」',
            quotes: {
                start: ['「まずは関節の構造から調べるか。」', '「おい、組み立て直せるんだろうな？」'],
                skill: ['「そこが関節の止めピンだ！ 一気に外すぞ！」', '「緊急停止装置セット！ 2秒間、特殊機構を止めるぞ！」'],
                ult: ['「完全解体アーム起動！ 装甲ごと丸裸にしてやる！」'],
                ko: ['「綺麗に分解完了だな。……で、組み立て直せるんだろうな？」', '「構造が分かればどんな装甲も紙同然だ！」'],
                defeated: ['「おいおい、無茶な分解するからだ……5秒で立て直すぞ！」'],
                release: ['「巨大解体工場、稼働開始！ 部品を吸収して回復するぞ！」'],
                revert: ['「工場ライン停止。工具を箱に戻すぞ。」'],
            },
        },
        stats: { range: 2, power: 5, mobility: 2, control: 5 },
        combat: {
            preferredRange: 4.1,
            moveSpeedMult: 0.96,
            normalCooldown: 0.95,
            normalDamage: 24,
            normalImagination: 4,
            chargeTime: 0.65,
            chargeDamage: 32,
            chargeImagination: 15,
            skill1Name: '分解',
            skill1Desc: '指定地点のロボット関節や装甲を分解（BLOCK TITANの部位破壊に大きく寄与）。ロボット以外の敵には防御力低下（被ダメ+25%・5秒）を付与。CD12秒・空想25。',
            skill1Cooldown: 12.0,
            skill1Imagination: 25,
            skill2Name: '緊急停止',
            skill2Desc: '機械に空想の停止装置を取り付け、2秒間その特殊攻撃を停止させる（BLOCK TITAN・砲台・ウィンドウ等）。一般の敵には短時間の移動速度低下を付与。CD14秒・空想25。',
            skill2Cooldown: 14.0,
            skill2Imagination: 25,
            ultName: '完全解体 — FULL DISMANTLE',
            ultDesc: '巨大な解体アームを具現化し前方を挟み潰す！ロボット（BLOCK TITAN）には最大耐久力の35%相当の大ダメージ＋部位大損傷、一般の敵には広範囲ダメージ＆ノックバック。CD35秒。',
            ultCooldown: 35.0,
        },
    },
    chemkit: {
        id: 'chemkit',
        name: '子供用の実験キット',
        enName: 'KIDS SCIENCE KIT',
        role: '中距離・調合・設置/範囲反応',
        summary: '色鮮やかな空想薬品と試験管の実験キット。通常攻撃で薬品痕を残し、赤・青・緑の試薬を調合して爆発・冷却・回復・複合反応と広範囲の連鎖反応を引き起こす。',
        color: '#84cc16',
        colorHex: 0x84cc16,
        accentHex: 0x22d3ee,
        modelPath: 'assets/models/weapon_chemkit.glb',
        soul: {
            id: 'soul_020',
            code: 'CLONE-020',
            name: 'ラボ',
            personality: '慎重すぎて何でも確認したがる元研究者のクローン魂。興味のまま薬品を混ぜたがる少女を必死に止めつつ、的確な調合手順をアドバイスする',
            hobby: '安全マニュアルの熟読と実験ノートの整理',
            favorite: '正確な計量と再現性の高い化学反応',
            dislike: '説明書を読まない調合と予測不能な爆発',
            catchphrase: '「混ぜる前に説明書を読め！」',
            quotes: {
                start: ['「いいか、混ぜる前に説明書を読め！」', '「保護メガネよし、換気よし……慎重に行くぞ！」'],
                skill: ['「ちょっ、その組み合わせは危ないって！ ……でも効果抜群だ！」', '「化学反応発生！ 距離を取って観察しろ！」'],
                ult: ['「連鎖反応だと！？ 待て、安全マージンが——うわあああ！」'],
                ko: ['「実験成功……ふぅ、心臓に悪いな全く。」', '「データ記録完了！ 次も説明書通りに頼むぞ。」'],
                defeated: ['「だから混ぜる前に説明書を読めと言っただろ……5秒で再実験だ！」'],
                release: ['「空想研究室を展開！ 3種同時調合が可能だ、慎重にな！」'],
                revert: ['「研究室を撤収。試験管は全部洗浄したぞ。」'],
            },
        },
        stats: { range: 4, power: 4, mobility: 3, control: 5 },
        combat: {
            preferredRange: 9.5,
            moveSpeedMult: 1.02,
            normalCooldown: 0.55,
            normalDamage: 13,
            normalImagination: 4,
            chargeTime: 0.58,
            chargeDamage: 24,
            chargeImagination: 14,
            skill1Name: '調合',
            skill1Desc: '赤(燃焼/爆発)・青(冷却/スロー)・緑(回復/再生)から2種類を選んで調合（空想研究室中は3種類同時調合可！選択中も移動可能・キー1/2/3またはタップ）。CD10秒・空想15。',
            skill1Cooldown: 10.0,
            skill1Imagination: 15,
            skill2Name: '化学反応',
            skill2Desc: '調合した薬品の組み合わせに応じた反応を指定地点へ発動！大爆発・絶対零度・超再生・蒸気爆発・活性燃焼・冷却再生・3種トリニティ合成など多彩に変化。CD12秒・空想25。',
            skill2Cooldown: 12.0,
            skill2Imagination: 25,
            ultName: '連鎖反応 — CHAIN REACTION',
            ultDesc: '戦場に残った自分の薬品痕を次々と連鎖起爆！広範囲へ爆発ダメージ＆ノックバック（青痕はスロー・緑痕は味方回復も同時発動）。痕がない場合は周囲に3個生成して連鎖。CD35秒。',
            ultCooldown: 35.0,
        },
    },
    toymousetrap: {
        id: 'toymousetrap',
        name: 'おもちゃのネズミ捕り',
        enName: 'TOY MOUSETRAP',
        role: '罠設置・心理戦・中距離',
        summary: 'バネ仕掛けのおもちゃのネズミ捕りを飛ばし、拘束罠・爆発するおとり・連鎖トラップ・いたずら屋敷で相手の行動を読み切って翻弄する。',
        color: '#f59e0b',
        colorHex: 0xf59e0b,
        accentHex: 0xa855f7,
        modelPath: 'assets/models/weapon_toymousetrap.glb',
        soul: {
            id: 'soul_021',
            code: 'CLONE-021',
            name: 'トリック',
            personality: '罠を見破ることが得意な策士のクローン魂。少年が作った罠にわざと引っかかって改善点を教えている',
            hobby: 'トラップの解体検証とドッキリ企画のダメ出し',
            favorite: '見事な心理戦と予想外の裏かき',
            dislike: '読まれやすい単調な罠と工夫のない力押し',
            catchphrase: '「そんな簡単な罠に引っかかるかよ！」',
            quotes: {
                start: ['「そんな簡単な罠に引っかかるかよ！」', '「相手の動きを読んで、先回りで仕掛けるぞ！」'],
                skill: ['「仕掛け完了！ さあ、どっちへ逃げるかな？」', '「偽物のおとり設置！ 殴ったらドカンだぜ！」'],
                ult: ['「連鎖トラップ連結完了！ 1つ踏んだら全部ドミノ発動だ！」'],
                ko: ['「読み勝ちだぜ！ ……ま、俺なら見破ってたけどな！」', '「心理戦の完全勝利だな！」'],
                defeated: ['「うわっ、逆に裏をかかれたか……5秒で改良版を組むぞ！」'],
                release: ['「いたずら屋敷、開館！ 落とし穴もバネも偽回復も出し放題だ！」'],
                revert: ['「屋敷はお片付け。でも仕掛けた罠は油断すんなよ！」'],
            },
        },
        stats: { range: 4, power: 3, mobility: 4, control: 5 },
        combat: {
            preferredRange: 9.0,
            moveSpeedMult: 1.05,
            normalCooldown: 0.50,
            normalDamage: 13,
            normalImagination: 4,
            chargeTime: 0.55,
            chargeDamage: 24,
            chargeImagination: 14,
            skill1Name: '仕掛け完了',
            skill1Desc: 'ネズミ捕り(拘束)／バネ床(吹飛)／爆発箱(範囲)／落とし穴(移動妨害)から選んで設置（最大4個・いたずら屋敷中は8個＆偽回復も設置可）。CD11秒・空想20。',
            skill1Cooldown: 11.0,
            skill1Imagination: 20,
            skill2Name: 'おとり',
            skill2Desc: '自分に似た偽物を設置（最大2体）。敵が攻撃または接触すると爆発し、付近のトラップも連動発動する！CD12.5秒・空想22。',
            skill2Cooldown: 12.5,
            skill2Imagination: 22,
            ultName: '連鎖トラップ — CHAIN TRAP',
            ultDesc: '設置したトラップを接続！1つが発動すると接続された罠が順番に連鎖発動し、連鎖するほど威力が上昇（無限連鎖防止あり）。CD35秒。',
            ultCooldown: 35.0,
        },
    },
    redbutton: {
        id: 'redbutton',
        name: '赤い押しボタンスイッチ',
        enName: 'RED PUSH BUTTON',
        role: '装置設置・回路構築・条件発動',
        summary: '7種の装置（爆発・バネ床・レーザー・電磁拘束・センサー・タイマー・押しボタン）を設置して回路接続し、巨大赤ボタンと論理回路（AND/OR/NOT/DELAY）で制御する。',
        color: '#ef4444',
        colorHex: 0xef4444,
        accentHex: 0x22d3ee,
        modelPath: 'assets/models/weapon_redbutton.glb',
        soul: {
            id: 'soul_022',
            code: 'CLONE-022',
            name: 'リレー',
            personality: '元からくり技師から複製された職人気質のクローン魂。少年がすぐボタンを押したがるため、毎日新しい仕掛けを組み続けている',
            hobby: '精密からくり設計と配線レイアウトの最適化',
            favorite: '美しい並列回路と計画通りの連鎖起動',
            dislike: 'テスト前のフライング押下と無茶な過負荷',
            catchphrase: '「だから押すなって言っただろ！！」',
            quotes: {
                start: ['「だから押すなって言っただろ！！ ……まずは装置を配置しろ！」', '「回路チェック完了。設計通りに動かすぞ！」'],
                skill: ['「からくり装置設置よし！ 回路を繋いでから押せ！」', '「回路接続＆一斉通電！ ……おい、出力上げすぎだ！」'],
                ult: ['「巨大赤ボタン設置！ 絶対に押すなよ！？ ……ああっ、押しやがった！！」'],
                ko: ['「完璧な回路連動だ！ ……次はもう少し安全運転で頼む！」', '「からくり技師の設計を舐めるなよ！」'],
                defeated: ['「ヒューズが飛んだ！？ 5秒で再配線して復帰するぞ！」'],
                release: ['「からくり実験室展開！ AND・OR・NOT・DELAY論理回路で完全制御だ！」'],
                revert: ['「実験室の主電源を落としたぞ。通常回路に戻る。」'],
            },
        },
        stats: { range: 4, power: 4, mobility: 3, control: 5 },
        combat: {
            preferredRange: 9.5,
            moveSpeedMult: 1.03,
            normalCooldown: 0.48,
            normalDamage: 13,
            normalImagination: 4,
            chargeTime: 0.56,
            chargeDamage: 23,
            chargeImagination: 14,
            skill1Name: '装置設置',
            skill1Desc: '爆発・バネ床・レーザー・電磁拘束・敵接近センサー・タイマー・押しボタンの7種から選んで設置（最大6個/実験室8個）。CD10.5秒・空想20。',
            skill1Cooldown: 10.5,
            skill1Imagination: 20,
            skill2Name: '回路接続',
            skill2Desc: '設置した装置同士を色付きの回路ラインで接続し一斉起動！回路エディターでタップ接続も可能。CD11秒・空想18。',
            skill2Cooldown: 11.0,
            skill2Imagination: 18,
            ultName: '絶対に押すな！ — DO NOT PRESS!',
            ultDesc: '巨大な赤いボタンを設置！自分または敵が押すと大衝撃波と共に接続された全装置が一斉に強化発動！未押下時は一定時間後に消滅。CD35秒。',
            ultCooldown: 35.0,
        },
    },
    slimejar: {
        id: 'slimejar',
        name: '透明な容器に入ったスライム',
        enName: 'SLIME JAR',
        role: '近接・引き寄せ・拘束・トラップ',
        summary: 'ぷるぷるのミントスライムを自在に伸ばし、粘着スタック・最大12mの引き寄せ・べたべた拘束罠・巨大スライム捕食で敵を逃がさない。',
        color: '#34d399',
        colorHex: 0x34d399,
        accentHex: 0xf472b6,
        modelPath: 'assets/models/weapon_slimejar.glb',
        soul: {
            id: 'soul_023',
            code: 'CLONE-023',
            name: 'メルト',
            personality: 'スライム作りが好きだった人物から複製された甘えん坊のクローン魂。自由に形を変えられ、いつも少女の腕にむにゅっとくっついている',
            hobby: 'いろんな形への変身と、少女の腕にぴたっとくっつくこと',
            favorite: 'ぷにぷにの感触、透明な容器、なでなで',
            dislike: '乾燥しすぎることと、ひとりぼっちになること',
            catchphrase: '「むにゅ〜！（もっとくっつきたい！）」',
            quotes: {
                start: ['「むにゅ〜！（もっとくっつきたい！）」', '「ぷるんと準備オッケー！ びよーんと伸ばすよ！」'],
                skill: ['「粘着キャッチ！ 逃がさないよ〜！」', '「べたべたトラップ設置！ 1.5秒くっつけちゃうよ♪」'],
                ult: ['「スライム捕食〜！ みんなまとめて吸い込んで、パチンッ！」'],
                ko: ['「むにゅ〜♪ きれいにキャッチできたね！」', '「えへへ、もっとくっついてもいい？」'],
                defeated: ['「うにゅぅ……ばらばらになっちゃった……5秒で戻るよぉ！」'],
                release: ['「スライムプール展開！ ぷるぷるの沼でびよーんと伸びちゃうよ！」'],
                revert: ['「ふぅ、容器に戻ってひとやすみ♪」'],
            },
        },
        stats: { range: 3, power: 4, mobility: 4, control: 5 },
        combat: {
            preferredRange: 4.6,
            moveSpeedMult: 1.04,
            normalCooldown: 0.48,
            normalDamage: 15,
            normalImagination: 3,
            chargeTime: 0.58,
            chargeDamage: 28,
            chargeImagination: 14,
            skill1Name: '粘着キャッチ',
            skill1Desc: 'スライムの腕を最大12m（プール中15.5m）伸ばし壁すり抜けなしで引き寄せ！粘着MAX(3)に追加ダメ、巨大ロボには移動＆攻撃速度低下を付与。CD11秒・空想20。',
            skill1Cooldown: 11.0,
            skill1Imagination: 20,
            skill2Name: 'べたべたトラップ',
            skill2Desc: '地面にスライムの罠を設置（最大3個）。踏んだ敵を1.5秒間拘束！スライムプール中は範囲＆威力強化。CD11.5秒・空想22。',
            skill2Cooldown: 11.5,
            skill2Imagination: 22,
            ultName: 'PREDATION — スライム捕食',
            ultDesc: '巨大なスライムを召喚し周囲の敵を中心へ吸い寄せ、最後に弾けて範囲ダメージ＆粘着+2！CD35秒。',
            ultCooldown: 35.0,
        },
    },
    blankcards: {
        id: 'blankcards',
        name: '白紙のカードとペン',
        enName: 'BLANK CARDS & PEN',
        role: '自由な能力制作・カード発動',
        summary: '白紙のカードに攻撃方法・属性・追加効果・発動条件・名前を書き込んでオリジナルカードを制作・保存・共有し、新カードパックで連続コンボを放つ。',
        color: '#6366f1',
        colorHex: 0x6366f1,
        accentHex: 0xf59e0b,
        modelPath: 'assets/models/weapon_blankcards.glb',
        soul: {
            id: 'soul_024',
            code: 'CLONE-024',
            name: 'ルール',
            personality: '元カードゲーム開発者から複製された、ゲームバランスとテキストの正確さに厳しいクローン魂',
            hobby: 'カードコスト計算とエラッタ修正案の執筆',
            favorite: '美しいシナジーと健全なカードバランス',
            dislike: 'コスト1で攻撃力999のような壊れカードと禁止カード化',
            catchphrase: '「そのカード、強すぎるから修正しようか。」',
            quotes: {
                start: ['「そのカード、強すぎるから修正しようか。」', '「まずは制作ポイントを集めて設計図を固めろ！」'],
                skill: ['「オリジナルカード登録完了！ コストは自動で査定しておいたぞ！」', '「カード効果発動！ テキスト通りの完璧な処理だ！」'],
                ult: ['「新カードパック開封！ 最大5枚連続コンボで叩き込め！」'],
                ko: ['「環境トップの強さだな……あとで修正パッチを書くぞ。」', '「完璧なコンボ設計だ！」'],
                defeated: ['「調整不足だったか……5秒でバランス見直しだ！」'],
                release: ['「カード開発室オープン！ 追加効果2種類の特殊カードが作れるぞ！」'],
                revert: ['「開発室を閉鎖。作成したカードは大事に使えよ。」'],
            },
        },
        stats: { range: 4, power: 4, mobility: 3, control: 5 },
        combat: {
            preferredRange: 9.5,
            moveSpeedMult: 1.03,
            normalCooldown: 0.48,
            normalDamage: 13,
            normalImagination: 4,
            chargeTime: 0.56,
            chargeDamage: 25,
            chargeImagination: 14,
            skill1Name: 'オリジナルカード',
            skill1Desc: '攻撃方法×属性×追加効果×発動条件×名前を自由に組合わせてバランス査定済みカードを制作（最大5枚保持・保存＆コード共有対応）。CD10.5秒・空想18。',
            skill1Cooldown: 10.5,
            skill1Imagination: 18,
            skill2Name: 'カード発動',
            skill2Desc: '制作したカードを選択して発動する（最大5枚保持・開発室中は2重効果対応）。CD10.5秒・空想20。',
            skill2Cooldown: 10.5,
            skill2Imagination: 20,
            ultName: '新カードパック — BOOSTER PACK',
            ultDesc: '制作済みカードを最大5枚まで順番に連続発動！単発威力を抑え複数カードのコンボ重視で戦場を制圧。CD35秒。',
            ultCooldown: 35.0,
        },
    },
    deckcase: {
        id: 'deckcase',
        name: 'カードゲームのデッキケース',
        enName: 'DUEL DECK CASE',
        role: 'モンスター召喚・デッキ構築・マナ管理',
        summary: '自分だけの16枚デッキと最大10のマナを管理し、8種のモンスター・自作スペルカード・伝説の切り札・融合＆進化召喚で戦場を制圧する。',
        color: '#eab308',
        colorHex: 0xeab308,
        accentHex: 0xdc2626,
        modelPath: 'assets/models/weapon_deckcase.glb',
        soul: {
            id: 'soul_025',
            code: 'CLONE-025',
            name: 'ドロー',
            personality: 'どんな逆境でも次の1枚を信じ続ける、熱い闘志のカードバトラー魂',
            hobby: 'デッキシャッフルと逆転コンボの研究',
            favorite: '運命のトップドローと切り札の降臨',
            dislike: '諦めることと手札事故',
            catchphrase: '「まだ負けてない！ 次のドローがある！」',
            quotes: {
                start: ['「まだ負けてない！ 次のドローがある！」', '「デッキシャッフル完了！ 最高の初手を引くぜ！」'],
                skill: ['「ドロー！！ 運命の1枚が来たぜ！」', '「モンスター召喚！ マナの力を見せてやれ！」'],
                ult: ['「切り札召喚！！ 伝説級モンスター、今ここに降臨だ！」'],
                ko: ['「決まったぜ！ 俺たちのデッキの勝利だ！」', '「最高のトップドローだったな！」'],
                defeated: ['「まだ負けてない！ 次のドローがある！ 5秒後に逆転だ！」'],
                release: ['「DUEL FIELD展開！ 召喚上限6体＆融合・進化召喚解禁だ！」'],
                revert: ['「フィールド解除！ でも勝負はまだまだこれからだ！」'],
            },
        },
        stats: { range: 4, power: 4, mobility: 3, control: 5 },
        combat: {
            preferredRange: 9.5,
            moveSpeedMult: 1.03,
            normalCooldown: 0.48,
            normalDamage: 13,
            normalImagination: 4,
            chargeTime: 0.58,
            chargeDamage: 32,
            chargeImagination: 14,
            skill1Name: 'ドロー',
            skill1Desc: '16枚デッキからカードを1枚引く（最大手札5枚・手札上限時は発動不可）。CD10秒・空想14。',
            skill1Cooldown: 10.0,
            skill1Imagination: 14,
            skill2Name: '召喚',
            skill2Desc: '手札のモンスター（通常最大4体/DUEL FIELD6体）をマナ消費で召喚、または自作スペルカードを発動！CD10.5秒・空想18。',
            skill2Cooldown: 10.5,
            skill2Imagination: 18,
            ultName: '切り札召喚 — ACE SUMMON',
            ultDesc: 'デッキ構築時に設定した伝説級モンスター（終焉の魔竜／聖盾の巨神／幻影皇帝）を降臨させる！CD35秒。',
            ultCooldown: 35.0,
        },
    },
};

},
"src/data/characters.ts":function(module,exports,require){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CHARACTERS = exports.WEAPON_TO_CHARACTER = exports.CHARACTER_LIST = void 0;
exports.getCharacterPrimaryWeapon = getCharacterPrimaryWeapon;
exports.CHARACTER_LIST = ['rei', 'shigure', 'signal', 'iroha', 'rail', 'unknown', 'null', 'mirror', 'click', 'programmer', 'editor', 'cattia', 'animation', 'musician', 'construction', 'bowler', 'chronos', 'aquarium', 'crusher', 'chemist', 'mousetrap', 'switch', 'slime', 'card_maker', 'duelist'];
exports.WEAPON_TO_CHARACTER = {
    phone: 'rei',
    umbrella: 'shigure',
    stopsign: 'signal',
    paintbrush: 'iroha',
    railway: 'rail',
    enigma: 'unknown',
    eraser: 'null',
    handmirror: 'mirror',
    mouse: 'click',
    laptop: 'programmer',
    glasses: 'editor',
    catheadband: 'cattia',
    flipbook: 'animation',
    headphones: 'musician',
    blocks: 'construction',
    bowling: 'bowler',
    pocketwatch: 'chronos',
    fishbowl: 'aquarium',
    toolbox: 'crusher',
    chemkit: 'chemist',
    toymousetrap: 'mousetrap',
    redbutton: 'switch',
    slimejar: 'slime',
    blankcards: 'card_maker',
    deckcase: 'duelist',
};
exports.CHARACTERS = {
    rei: {
        id: 'rei',
        name: 'REI',
        jpName: 'レイ',
        codename: 'DREAMER-01',
        role: '多機能・中距離アタッカー',
        summary: 'クールで合理的な都市のゲーマー。デジタル弾・光剣・アイテム召喚を切り替え、隙のない中距離戦を組み立てる。',
        personality: '冷静沈着で効率主義。無駄な動きを嫌うが、熱い読み合いでは内心楽しんでいる。',
        affinityNote: 'ゲーム好きのクローン魂「ピコ」とはプレイスタイルの波長が抜群。クールなREIとハイテンションなピコの温度差が名コンビ。',
        color: '#38bdf8',
        colorHex: 0x38bdf8,
        accentHex: 0x0ea5e9,
        weapons: ['phone'],
        passive: {
            name: 'コンボクロック',
            shortTag: '加速',
            desc: 'スキル命中または敵KO時、空想力を12回復し3秒間移動速度が上昇する。',
        },
        normalDesc: 'デジタル弾を発射。空想解放時は3WAYデジタルバーストへ強化。',
        chargeDesc: '貫通する3WAY強化デジタル弾（解放時は5WAY）を放つ。',
        releaseDesc: 'ホログラム武装を展開し、通常弾3WAY化・光剣に斬撃波追加・アイテムボックス2個召喚。',
        appearance: {
            coatColor: 0x162038,
            accentColor: 0x38bdf8,
            secondaryColor: 0x0f172a,
            hairColor: 0x1e293b,
            scaleX: 1.0,
            scaleY: 1.0,
            scaleZ: 1.0,
            outfitStyle: 'tech_hoodie',
        },
        banter: {
            lobby: [
                {
                    dreamerLine: '「最小手数で終わらせる。準備はいいか、ピコ。」',
                    soulLine: '「おっ、RTAチャートで行く感じ？ノッてきたぜ！」',
                },
                {
                    dreamerLine: '「相手の動きはパターン化できる。焦るな。」',
                    soulLine: '「了解っ！でも隠しアイテム見つけたら寄り道させてな！」',
                },
                {
                    dreamerLine: '「スマホの充電は満タン。空想リンクも安定してる。」',
                    soulLine: '「よしっ、この街ステージ、俺たちでハイスコア更新だ！」',
                },
            ],
            start: [
                {
                    dreamerLine: '「戦闘ログ開始。最短ルートで制圧する。」',
                    soulLine: '「ロード完了！コンボ繋いでいこうぜ、REI！」',
                },
                {
                    dreamerLine: '「周囲の地形確認よし。行くぞ。」',
                    soulLine: '「開幕ダッシュ決めるぜ！俺の操作感、最高だろ？」',
                },
            ],
            skill: [
                {
                    dreamerLine: '「計算通り。ここで切る。」',
                    soulLine: '「ゲームブレード召喚！ヒット確認ヨシ！」',
                },
                {
                    dreamerLine: '「リソース投下。拾えるうちに拾え。」',
                    soulLine: '「アイテムボックス出現！当たりを引けよ〜！」',
                },
            ],
            release: [
                {
                    dreamerLine: '「リミッター解除。空想解放、起動。」',
                    soulLine: '「オーバークロック全開！3WAY弾幕ぶっ放すぜ！」',
                },
            ],
            ult: [
                {
                    dreamerLine: '「空間を上書きする——GAME WORLD。」',
                    soulLine: '「ルールは俺たちが決める！ボーナスステージ開始だ！」',
                },
            ],
            ko: [
                {
                    dreamerLine: '「ターゲット撃破。次へ移る。」',
                    soulLine: '「ナイスKO！コンボクロック加速中だぜ！」',
                },
            ],
            defeated: [
                {
                    dreamerLine: '「……読みを外したか。修正する。」',
                    soulLine: '「どんまいREI！5秒後にコンティニューだ！」',
                },
            ],
            respawn: [
                {
                    dreamerLine: '「再起動完了。敵の癖は把握した。」',
                    soulLine: '「リベンジマッチ開始！次はノーミスで行くぜ！」',
                },
            ],
        },
    },
    shigure: {
        id: 'shigure',
        name: 'SHIGURE',
        jpName: 'シグレ',
        codename: 'DREAMER-02',
        role: '防御・カウンターファイター',
        summary: '落ち着いた雨好きの守護者。傘の反射防御と水流突進で敵の攻勢を受け流し、的確な反撃で戦線を支える。',
        personality: '穏やかで思慮深く、仲間や街の静けさを守ることに誇りを持つ。雨音を聞くと集中力が高まる。',
        affinityNote: '雨好きのクローン魂「アメ」とは言葉少なに分かり合える静かな信頼関係。二人が揃うと乾いた街にも雨の気配が満ちる。',
        color: '#60a5fa',
        colorHex: 0x60a5fa,
        accentHex: 0x2563eb,
        weapons: ['umbrella'],
        passive: {
            name: '雨宿りの返礼',
            shortTag: '反撃回復',
            desc: 'パリィまたは傘防御の成功時、HPを14回復し周囲へ小ダメージ＆ノックバックの水波紋を放つ。',
        },
        normalDesc: '傘による鋭い近接連撃。空想解放時は貫通する高圧水流の斬撃波を追加。',
        chargeDesc: '周囲360度をなぎ払う大回転水流スラッシュ（解放時は水流波も発射）。',
        releaseDesc: '雨雲と水流を纏い、通常攻撃に水流波追加・防御成功時に大衝撃波を発生。',
        appearance: {
            coatColor: 0x1c3152,
            accentColor: 0x60a5fa,
            secondaryColor: 0x334155,
            hairColor: 0x94a3b8,
            scaleX: 0.98,
            scaleY: 1.04,
            scaleZ: 0.98,
            outfitStyle: 'rain_coat',
        },
        banter: {
            lobby: [
                {
                    dreamerLine: '「雲行きが少し変わってきたね。……落ち着く匂いだ。」',
                    soulLine: '「ふふ、シグレと一緒だと、晴れの日でも雨音が聞こえるみたい。」',
                },
                {
                    dreamerLine: '「慌てて攻める必要はない。相手の勢いを返せばいい。」',
                    soulLine: '「うん。水たまりみたいに、静かに受け止めて跳ね返そう。」',
                },
                {
                    dreamerLine: '「傘の調子はどうだい、アメ。」',
                    soulLine: '「ばっちりだよ。いつでも開ける準備はできてる。」',
                },
            ],
            start: [
                {
                    dreamerLine: '「静かに始めよう。傘はもう開いている。」',
                    soulLine: '「雨が降れば、ここは私たちの領域だね。」',
                },
                {
                    dreamerLine: '「無理はしない。流れを読んで返すだけだ。」',
                    soulLine: '「うん、シグレの背中と正面、どっちも守るよ。」',
                },
            ],
            skill: [
                {
                    dreamerLine: '「ここからは通さない。」',
                    soulLine: '「傘、全開！そのまま跳ね返してあげる。」',
                },
                {
                    dreamerLine: '「水流に乗る——一気に詰めるよ。」',
                    soulLine: '「しぶきを上げて、一気に駆け抜けよう！」',
                },
            ],
            release: [
                {
                    dreamerLine: '「空想解放。……雨雲を呼ぶよ、アメ。」',
                    soulLine: '「静かな豪雨、みんなに見せてあげようね。」',
                },
            ],
            ult: [
                {
                    dreamerLine: '「空を覆い、洗い流す——局地的な豪雨。」',
                    soulLine: '「傘のない人には、ちょっと冷たい雨になるよ。」',
                },
            ],
            ko: [
                {
                    dreamerLine: '「良い流れだった。少し休むといい。」',
                    soulLine: '「きれいな反撃だったね、シグレ。」',
                },
            ],
            defeated: [
                {
                    dreamerLine: '「……傘が押し切られたか。見事だ。」',
                    soulLine: '「大丈夫、すぐ乾くよ。5秒後にまた開こうね。」',
                },
            ],
            respawn: [
                {
                    dreamerLine: '「雨足が戻ってきた。仕切り直そう。」',
                    soulLine: '「おかえりシグレ。次は全部、弾き返そう。」',
                },
            ],
        },
    },
    signal: {
        id: 'signal',
        name: 'SIGNAL',
        jpName: 'シグナル',
        codename: 'DREAMER-03',
        role: '妨害・エリアコントロール',
        summary: '几帳面でルール重視の交通監視役。重い標識の一撃・一時停止スタン・空想車両の突進で戦場の流れを完全に制御する。',
        personality: '実直で責任感が強く、街の秩序と安全確認を何より重んじる。違反行動を見ると黙っていられない。',
        affinityNote: '交通標識好きのクローン魂「トマル」とは価値観が完全一致。二人で真面目に安全確認を始めてしまうこともしばしば。',
        color: '#f43f5e',
        colorHex: 0xf43f5e,
        accentHex: 0xe11d48,
        weapons: ['stopsign'],
        passive: {
            name: '安全規制プロトコル',
            shortTag: '規制強化',
            desc: '敵をスローまたはスタンにするたび、3.5秒間被ダメージを20%軽減しスキルCDを0.8秒短縮。',
        },
        normalDesc: '重い一時停止標識で敵を殴りつけ鈍足を付与。解放時は広範囲化＆一時停止領域を同時展開。',
        chargeDesc: '周囲を吹き飛ばし強い鈍足を与える重撃スマッシュ。',
        releaseDesc: '周囲に規制標識を展開し、通常・チャージの範囲拡大＆攻撃ごとに一時停止ゾーンを生成。',
        appearance: {
            coatColor: 0x3b1724,
            accentColor: 0xf43f5e,
            secondaryColor: 0xfacc15,
            hairColor: 0x334155,
            scaleX: 1.08,
            scaleY: 1.04,
            scaleZ: 1.08,
            outfitStyle: 'traffic_vest',
        },
        banter: {
            lobby: [
                {
                    dreamerLine: '「左右確認、標識の角度確認——異常なし。行くぞ、トマル。」',
                    soulLine: '「安全確認ヨシ！今日の交差点も完璧に規制してみせるぜ！」',
                },
                {
                    dreamerLine: '「無秩序な乱戦は危険だ。まずは速度を落とさせる。」',
                    soulLine: '「その通り！一時停止を守らない奴には厳正に対処だ！」',
                },
                {
                    dreamerLine: '「反射ベストの視認性も良好。秩序を保つのが私の務めだ。」',
                    soulLine: '「さすがシグナル！俺の魂も赤信号なみに燃えてきたぜ！」',
                },
            ],
            start: [
                {
                    dreamerLine: '「交通規制を開始する。違反者は停止せよ。」',
                    soulLine: '「止まれと言ったら止まるんだ！出撃だシグナル！」',
                },
                {
                    dreamerLine: '「交差点の安全は私が確保する。」',
                    soulLine: '「標識よし、信号よし！全力で取り締まるぜ！」',
                },
            ],
            skill: [
                {
                    dreamerLine: '「そこ、一時停止だ。」',
                    soulLine: '「停止線オーバー確認！強制ストップ発動だ！」',
                },
                {
                    dreamerLine: '「臨時車線を展開。車両に注意しろ。」',
                    soulLine: '「空想車両、発進！横断歩道の飛び出し厳禁だぜ！」',
                },
            ],
            release: [
                {
                    dreamerLine: '「これより全区域、緊急交通規制モードへ移行する。」',
                    soulLine: '「空想解放！周囲の標識よ集え、完全封鎖だ！」',
                },
            ],
            ult: [
                {
                    dreamerLine: '「全方向赤信号——巨大交差点、具現化！」',
                    soulLine: '「交通ルールの重み、しっかり味わってもらうぜ！」',
                },
            ],
            ko: [
                {
                    dreamerLine: '「違反行為を確認、制圧完了。」',
                    soulLine: '「違反切符、切らせてもらったぜ！完璧な取り締まりだ！」',
                },
            ],
            defeated: [
                {
                    dreamerLine: '「くっ……死角の確認が甘かったか……！」',
                    soulLine: '「シグナル、無理すんな！5秒後に再配置して取り返すぜ！」',
                },
            ],
            respawn: [
                {
                    dreamerLine: '「パトロール再開。次は見落とさない。」',
                    soulLine: '「安全確認よし！今度こそ全員止めてみせる！」',
                },
            ],
        },
    },
    iroha: {
        id: 'iroha',
        name: 'IROHA',
        jpName: 'イロハ',
        codename: 'DREAMER-04',
        role: '創造・地形操作テクニシャン',
        summary: '自由奔放なストリートペインター。実体化するペイント壁と追跡する空想生物を描き出し、戦場そのものをキャンバスへ変える。',
        personality: '好奇心旺盛で直感派。退屈な灰色の景色を鮮やかな色で塗り替えるのが大好き。',
        affinityNote: '絵を描くことが好きなクローン魂「パレット」とは感性が共鳴。二人で勝手に街の壁へ落書きを始めてSIGNALに怒られがち。',
        color: '#c084fc',
        colorHex: 0xc084fc,
        accentHex: 0x9333ea,
        weapons: ['paintbrush'],
        passive: {
            name: '彩りのアトリエ',
            shortTag: '領域回復',
            desc: '自身のペイント領域・ペイント壁・空想生物の近くにいる間、空想力自然回復が+55%上昇しHPも微回復。',
        },
        normalDesc: '鮮やかなインク弾を発射。空想解放時は着弾先付近に鈍足＆継続ダメージのペイント領域を生成。',
        chargeDesc: '5色の拡散インクスプラッシュを放つ（解放時は大きなペイント領域を生成）。',
        releaseDesc: '虹色のインスピレーションを展開し、攻撃でペイント領域生成・壁強化・空想生物を2体同時召喚。',
        appearance: {
            coatColor: 0x2e154c,
            accentColor: 0xc084fc,
            secondaryColor: 0xf472b6,
            hairColor: 0x4c1d95,
            scaleX: 0.94,
            scaleY: 0.94,
            scaleZ: 0.94,
            outfitStyle: 'painter_smock',
        },
        banter: {
            lobby: [
                {
                    dreamerLine: '「今日の交差点、ちょっとグレーすぎない？派手に塗っちゃおっか！」',
                    soulLine: '「賛成〜♪ まずは紫と水色でアクセント入れたいなっ。」',
                },
                {
                    dreamerLine: '「壁もモンスターも、描いたそばから動き出すのが最高だよね！」',
                    soulLine: '「イロハの筆さばき、ほんと自由で気持ちいいよ〜。」',
                },
                {
                    dreamerLine: '「パレット、絵の具の補充はオッケー？」',
                    soulLine: '「虹色フルセット準備完了！さあ、街ごとキャンバスにしちゃお！」',
                },
            ],
            start: [
                {
                    dreamerLine: '「よーし、最高の一枚を描き上げるよっ！」',
                    soulLine: '「どんな色から始めよっか？わくわくするね♪」',
                },
                {
                    dreamerLine: '「さあて、退屈なアスファルトを塗り替えよう！」',
                    soulLine: '「イロハ、思いっきり描いちゃっていいからね！」',
                },
            ],
            skill: [
                {
                    dreamerLine: '「ここに壁を描いちゃおっと！」',
                    soulLine: '「ぷるんと実体化！いい感じの構図だね♪」',
                },
                {
                    dreamerLine: '「いけっ、ペイントちゃん！あの子を追いかけな！」',
                    soulLine: '「元気いっぱいに飛び出したよ〜！カラフルにドカンとね！」',
                },
            ],
            release: [
                {
                    dreamerLine: '「ひらめき全開！空想解放、いっくよー！」',
                    soulLine: '「虹色のインスピレーション爆発っ！街じゅう塗っちゃお♪」',
                },
            ],
            ult: [
                {
                    dreamerLine: '「世界を私の色で染めるよ——PAINT WORLD！」',
                    soulLine: '「真っ白なキャンバスなんていらない！全部アートにしちゃお！」',
                },
            ],
            ko: [
                {
                    dreamerLine: '「はい完成！色鮮やかにフィニッシュ！」',
                    soulLine: '「すっごくいい構図だったよ、イロハ♪」',
                },
            ],
            defeated: [
                {
                    dreamerLine: '「あーっ、せっかく描いたのにこぼれちゃった……！」',
                    soulLine: '「だいじょうぶ、上から塗り直せば傑作になるよ！」',
                },
            ],
            respawn: [
                {
                    dreamerLine: '「よし、第2稿スタート！もっと派手に行くよ！」',
                    soulLine: '「筆はもう洗ったよ〜！次のキャンバスへ行こう！」',
                },
            ],
        },
    },
    rail: {
        id: 'rail',
        name: 'RAIL',
        jpName: 'レイル',
        codename: 'DREAMER-05',
        role: '設置・高機動スカウト',
        summary: '時刻表に厳しい鉄道マニアの青年。自ら線路を敷設して高速移動し、小型列車と超巨大特急で戦場を縦断する。',
        personality: '時間厳守・秒単位で行動する生真面目な青年。列車の話になると早口で熱くなる一面も。',
        affinityNote: '鉄道好きのクローン魂「ダイヤ」とは秒単位で息が合う。二人で「定刻通り」を連呼しながら戦場を爆走する。',
        color: '#fbbf24',
        colorHex: 0xfbbf24,
        accentHex: 0xd97706,
        weapons: ['railway'],
        passive: {
            name: '定刻オーバーラン',
            shortTag: '定刻加速',
            desc: '線路上またはダッシュ直後(2.2秒)は移動速度+15%＆次の通常攻撃が高速・高威力の強化弾になる。',
        },
        normalDesc: '小型列車を発射（線路上・パッシブ時は強化）。空想解放時は3両連結編成で連射。',
        chargeDesc: '敵を貫通する高速エクスプレス列車を一直線に発射。',
        releaseDesc: '全線電化＆連結モード起動。通常攻撃が3両連結列車になり、線路長とトレインライド速度が上昇。',
        appearance: {
            coatColor: 0x1e2238,
            accentColor: 0xfbbf24,
            secondaryColor: 0x78350f,
            hairColor: 0x1e1b4b,
            scaleX: 0.98,
            scaleY: 1.02,
            scaleZ: 0.98,
            outfitStyle: 'conductor_jacket',
        },
        banter: {
            lobby: [
                {
                    dreamerLine: '「出発まで残り3秒。遅延は一切認めないぞ、ダイヤ。」',
                    soulLine: '「了解！全車両点検完了、定刻通りに出発進行だ！」',
                },
                {
                    dreamerLine: '「線路さえ敷けば、この交差点の主導権はこちらのものだ。」',
                    soulLine: '「うおお、直通特急ルート開通だな！最高速で行こうぜレイル！」',
                },
                {
                    dreamerLine: '「懐中時計の誤差は0.0秒。完璧な運行計画だ。」',
                    soulLine: '「さすがレイル！俺のダイヤグラムも完璧に同期してるぜ！」',
                },
            ],
            start: [
                {
                    dreamerLine: '「定刻通り、発車する。遅れるなよ。」',
                    soulLine: '「出発進行！一番列車、ノンストップで駆け抜けるぜ！」',
                },
                {
                    dreamerLine: '「運行スケジュール開始。全線クリアだ。」',
                    soulLine: '「ダイヤ通りに片付けようぜ、レイル！」',
                },
            ],
            skill: [
                {
                    dreamerLine: '「ここに新設路線を敷く。」',
                    soulLine: '「線路敷設完了！加速区間に入るぞ！」',
                },
                {
                    dreamerLine: '「特急乗車。進路を空けろ！」',
                    soulLine: '「トレインライド発進！振り落とされるなよ！」',
                },
            ],
            release: [
                {
                    dreamerLine: '「全線電化・空想解放。特急連結モードへ切り替える。」',
                    soulLine: '「3両編成フルパワーだ！最高速でぶっちぎるぜ！」',
                },
            ],
            ult: [
                {
                    dreamerLine: '「白線の内側へお下がりください——超巨大列車通過！」',
                    soulLine: '「超巨大特急、定刻通り通過しまーす！」',
                },
            ],
            ko: [
                {
                    dreamerLine: '「予定時刻通り。次の区間へ進む。」',
                    soulLine: '「定刻通りの勝利だ！次の停車駅はリスポーン地点だぜ！」',
                },
            ],
            defeated: [
                {
                    dreamerLine: '「くっ……運行に乱れが生じた……！」',
                    soulLine: '「落ち着けレイル！5秒後に振替輸送で即復帰するぜ！」',
                },
            ],
            respawn: [
                {
                    dreamerLine: '「ダイヤ復旧。これより遅延を取り戻す。」',
                    soulLine: '「復帰完了！全力の回復運転、行くぞ！」',
                },
            ],
        },
    },
    unknown: {
        id: 'unknown',
        name: 'UNKNOWN',
        jpName: 'アンノウン',
        codename: 'DREAMER-06',
        role: '近接・妨害・形態変化',
        summary: '普通の少年と、暴れることが大好きな実験体の魂が一つの身体に同居する不安定な特殊存在。状況に応じて魂の分離・支配・漏出を切り替えて戦う。',
        personality: '少年は少し疲れた普通の少年で魂に出ていってほしいと願っているが、魂は破壊衝動のまま居座り続けている。',
        affinityNote: '本来の空想武器の適合条件を満たしていない不適合ペア。少年自身の身体を器とし、青色の空想エネルギーと赤黒い魂エネルギーが常にせめぎ合う。',
        color: '#3b82f6',
        colorHex: 0x3b82f6,
        accentHex: 0x991b1b,
        weapons: ['enigma'],
        passive: {
            name: '不適合',
            shortTag: '形態変化',
            desc: 'NORMAL／SEPARATED／POSSESSED／DREAM LEAKの4状態を切り替えて戦う。強制退去と魂支配は同時発生せず、空想漏出は魂が身体にいる時のみ発動可能。KO時は全特殊状態を解除。',
        },
        normalDesc: '【抵抗】空想を使わない純粋な物理3連撃（右拳→左拳→強打＆ノックバック）。空想消費0・空想無効化の影響を受けない。魂支配時は巨大な空想の拳による連撃へ変化。',
        chargeDesc: '【抵抗・強打】力を込めた物理強打（空想消費0）。魂支配時は巨大な空想の拳で広範囲を粉砕する。',
        releaseDesc: '【空想漏出 — DREAM LEAK】半径4mに赤黒い空想領域を生成し、範囲内の敵の被ダメージ+20%＆移動速度-25%（最大12秒・初回15＆毎秒5消費・魂分離中は使用不可）。',
        appearance: {
            coatColor: 0x334155,
            accentColor: 0x3b82f6,
            secondaryColor: 0x1e293b,
            hairColor: 0x1e293b,
            scaleX: 0.96,
            scaleY: 0.97,
            scaleZ: 0.96,
            outfitStyle: 'boy_hoodie',
        },
        banter: {
            lobby: [
                {
                    dreamerLine: '「……頼むから、いい加減僕の身体から出ていってよ。」',
                    soulLine: '「やーだね！お前の身体、暴れるのにちょうどいいんだよ！」',
                },
                {
                    dreamerLine: '「また赤黒いのが漏れてる……普通に過ごしたいだけなのに。」',
                    soulLine: '「もっとだ！もっと破壊するんだ！じっとしてられるかよ！」',
                },
                {
                    dreamerLine: '「空想武器の適合条件も満たしてないのに、なんで戦う羽目に……」',
                    soulLine: '「細かいことはどうでもいい！目の前の奴らを全部ぶっ飛ばそうぜ！」',
                },
            ],
            start: [
                {
                    dreamerLine: '「はぁ……なるべく巻き込まれたくないんだけど……」',
                    soulLine: '「ヒャッハー！始まったな！もっとだ！もっと破壊するんだ！」',
                },
                {
                    dreamerLine: '「勝手に身体を動かさないでくれよ……」',
                    soulLine: '「うるせぇ！お前がビビってる間に俺が暴れてやるよ！」',
                },
            ],
            skill: [
                {
                    dreamerLine: '「これくらいなら……」',
                    soulLine: '「そんな威力じゃ足りねぇよ！！」',
                },
                {
                    dreamerLine: '「やっと出ていった……」',
                    soulLine: '「ヒャッハー！！ 自由だぁ！！」',
                },
            ],
            release: [
                {
                    dreamerLine: '「抑えられない……！」',
                    soulLine: '「もっとだ！もっと破壊するんだ！」',
                },
            ],
            ult: [
                {
                    dreamerLine: '「っ……意識が……！」',
                    soulLine: '「お前は寝てろ。ここからは俺の時間だ！」',
                },
            ],
            ko: [
                {
                    dreamerLine: '「……やりすぎだよ、ほんとに。」',
                    soulLine: '「まだまだ足りねぇな！次だ次ぃ！！」',
                },
            ],
            defeated: [
                {
                    dreamerLine: '「うっ……だから無理だって言ったのに……」',
                    soulLine: '「チッ、調子に乗ったか……5秒後に倍返ししてやる！」',
                },
            ],
            respawn: [
                {
                    dreamerLine: '「……また始まるのか。気が重いよ。」',
                    soulLine: '「待たせたな！こっからが本番だ、全部ぶっ壊すぞ！」',
                },
            ],
        },
    },
    null: {
        id: 'null',
        name: 'NULL',
        jpName: 'ヌル',
        codename: 'DREAMER-07',
        role: '純粋空想・多形態アタッカー',
        summary: 'クローン魂を一切使わず、自分自身の純粋な空想だけで戦う孤高の使い手。剣・弾・拳・盾・翼を状況に応じて具現化するが、同じ空想を繰り返すと疲労する。',
        personality: '合理的でマイペース。魂に頼る戦いを嫌い、飽きっぽく常に違う発想へ切り替えながら戦う。',
        affinityNote: '空想武器・クローン魂は非所持。必要な瞬間にだけ純白の空想武装を生成する。疲労が溜まると生成物にひびが入る。',
        color: '#e2e8f0',
        colorHex: 0xe2e8f0,
        accentHex: 0x94a3b8,
        weapons: ['eraser'],
        passive: {
            name: '空想疲労',
            shortTag: '疲労管理',
            desc: 'BLADE／SHOT／FIST／SHIELD／WINGごとに独立した疲労を管理（100%→85%→65%→40%→20%）。未使用の能力は時間経過で回復（切り替え即回復は不可）。',
        },
        normalDesc: '【空想転換】FキーでBLADE(剣・近接扇形)→SHOT(弾・遠距離直線)→FIST(拳・短射程強打)を切替（CD1秒）。疲労で威力・射程が低下。',
        chargeDesc: '選択中の空想形態に応じた強化攻撃を放つ（疲労の影響を受ける）。',
        releaseDesc: '【空想転換（空想解放置換）】空想解放の代わりにBLADE→SHOT→FISTを切り替える（CD1秒）。未使用の空想を休ませて疲労を回復させる。',
        appearance: {
            coatColor: 0x0f172a,
            accentColor: 0xf8fafc,
            secondaryColor: 0xffffff,
            hairColor: 0xe2e8f0,
            scaleX: 0.96,
            scaleY: 1.02,
            scaleZ: 0.96,
            outfitStyle: 'void_coat',
        },
        banter: {
            lobby: [
                {
                    dreamerLine: '「空想するのに、魂なんて必要ない。」',
                    soulLine: '',
                },
                {
                    dreamerLine: '「同じことばっかり考えてられないんだよ。」',
                    soulLine: '',
                },
                {
                    dreamerLine: '「剣、弾、拳、盾、翼……必要な時に必要な形だけ出せばいい。」',
                    soulLine: '',
                },
            ],
            start: [
                {
                    dreamerLine: '「空想するのに、魂なんて必要ない。一人で行く。」',
                    soulLine: '',
                },
                {
                    dreamerLine: '「同じことばっかり考えてられないんだよ。次々切り替える。」',
                    soulLine: '',
                },
            ],
            skill: [
                {
                    dreamerLine: '「正面に空想盾——防いで返す。」',
                    soulLine: '',
                },
                {
                    dreamerLine: '「空想翼、展開。障害物ごと越えていく。」',
                    soulLine: '',
                },
            ],
            release: [
                {
                    dreamerLine: '「空想転換。同じ形は飽きた。」',
                    soulLine: '',
                },
            ],
            ult: [
                {
                    dreamerLine: '「全部まとめて具現化する——連続空想、IMAGINATION COMBO！」',
                    soulLine: '',
                },
            ],
            ko: [
                {
                    dreamerLine: '「魂がなくても、これで十分だ。」',
                    soulLine: '',
                },
            ],
            defeated: [
                {
                    dreamerLine: '「……空想が摩耗したか。少し頭を休める。」',
                    soulLine: '',
                },
            ],
            respawn: [
                {
                    dreamerLine: '「思考リセット完了。次は別の組み立てで行く。」',
                    soulLine: '',
                },
            ],
        },
    },
    mirror: {
        id: 'mirror',
        name: 'MIRROR',
        jpName: 'ミラー',
        codename: 'DREAMER-08',
        role: '鏡像・反射タクティシャン',
        summary: '銀・白・黒の左右対称な装いで手鏡を操る戦術家。本体と同じ姿の鏡像を生成して通常攻撃を模倣・反射させ、瞬時の位置交換で敵を翻弄する。',
        personality: '自信家で策略家。魂と完全に同じ思考回路を持ち、同じタイミングで同じことを言っては言い争う。',
        affinityNote: '手鏡に宿る魂「カガミ」とは完全に同一人格。息が合いすぎて同時に同じ台詞を発しては「真似すんな！」とツッコみ合う。',
        color: '#cbd5e1',
        colorHex: 0xcbd5e1,
        accentHex: 0x38bdf8,
        weapons: ['handmirror'],
        passive: {
            name: '同一人格',
            shortTag: '同期人格',
            desc: '本人と魂が同じタイミングで同じ台詞を発することがある（直接的な攻撃力増加なし）。鏡像との連携と位置交換で戦場を支配する。',
        },
        normalDesc: '【反射光】手鏡から直線状の光線を発射。専用の鏡像で光線を反射できる（通常の壁では反射しない・反射上限あり）。',
        chargeDesc: '【収束反射光】高出力の直線反射光線を放つ（鏡像で反射可能）。',
        releaseDesc: '【多重反射】通常攻撃の光線が鏡像で多重反射し、鏡像が本人の通常攻撃を同期模倣する（再帰複製なし・最大12秒）。',
        appearance: {
            coatColor: 0x1e293b,
            accentColor: 0xe2e8f0,
            secondaryColor: 0xffffff,
            hairColor: 0xf1f5f9,
            scaleX: 0.96,
            scaleY: 1.0,
            scaleZ: 0.96,
            outfitStyle: 'prism_cape',
        },
        banter: {
            lobby: [
                {
                    dreamerLine: '「俺の作戦は完璧だ！」',
                    soulLine: '「俺の作戦は完璧だ！」 ……二人「真似すんな！」',
                },
                {
                    dreamerLine: '「左右対称こそ至高の美しさだろ。」',
                    soulLine: '「左右対称こそ至高の美しさだろ。」 ……二人「ハモるな！」',
                },
                {
                    dreamerLine: '「どっちが本物か、相手には一生見抜けないさ。」',
                    soulLine: '「どっちが本物か、相手には一生見抜けないさ。」 ……二人「だから真似すんな！」',
                },
            ],
            start: [
                {
                    dreamerLine: '「俺の作戦は完璧だ！」',
                    soulLine: '「俺の作戦は完璧だ！」 ……二人「真似すんな！」',
                },
                {
                    dreamerLine: '「鏡像を置いて、一気に翻弄してやる。」',
                    soulLine: '「鏡像を置いて、一気に翻弄してやる。」 ……二人「被せるなよ！」',
                },
            ],
            skill: [
                {
                    dreamerLine: '「鏡像生成——そっちが本物に見えるだろ？」',
                    soulLine: '「鏡像生成——そっちが本物に見えるだろ？」 ……二人「真似すんな！」',
                },
                {
                    dreamerLine: '「反転！位置を入れ替える！」',
                    soulLine: '「反転！位置を入れ替える！」 ……二人「タイミングまで一緒かよ！」',
                },
            ],
            release: [
                {
                    dreamerLine: '「空想解放——多重反射、展開！」',
                    soulLine: '「空想解放——多重反射、展開！」 ……二人「真似すんな！」',
                },
            ],
            ult: [
                {
                    dreamerLine: '「鏡の世界 — MIRROR WORLD！」',
                    soulLine: '「鏡の世界 — MIRROR WORLD！」 ……二人「ここだけは揃ってもいいか！」',
                },
            ],
            ko: [
                {
                    dreamerLine: '「鏡の向こう側まで計算通りだ。」',
                    soulLine: '「鏡の向こう側まで計算通りだ。」 ……二人「真似すんな！」',
                },
            ],
            defeated: [
                {
                    dreamerLine: '「くそっ、鏡が割れたか……！」',
                    soulLine: '「くそっ、鏡が割れたか……！」 ……二人「今くらい黙ってろ！」',
                },
            ],
            respawn: [
                {
                    dreamerLine: '「鏡を貼り直した。仕切り直しだ。」',
                    soulLine: '「鏡を貼り直した。仕切り直しだ。」 ……二人「だから真似すんな！」',
                },
            ],
        },
    },
    click: {
        id: 'click',
        name: 'CLICK',
        jpName: 'クリック',
        codename: 'DREAMER-09',
        role: '中距離・コピー・位置操作・戦場制御',
        summary: 'ワイヤレスマウスで戦場そのものをUIのように操るテクニシャン。クリップボードによる攻撃・障害物コピー＆ペースト、右クリックメニュー、デスクトップ世界2.0、タスクマネージャーで盤面を完全制圧する。',
        personality: '手先が器用で合理的な操作オタク。魂が勝手にカーソルを動かすたびに言い合いになる。',
        affinityNote: 'ワイヤレスマウスに宿る魂「ポインタ」とは操作権を巡っていつも口喧嘩。とはいえ盤面制御のコンビネーションは抜群。',
        color: '#22d3ee',
        colorHex: 0x22d3ee,
        accentHex: 0xa3e635,
        weapons: ['mouse'],
        passive: {
            name: 'CLIPBOARD ＆ DOUBLE CLICK',
            shortTag: 'クリップボード',
            desc: '【CLIPBOARD】コピーした通常攻撃(60%威力)や障害物を最大3枠（解放中5枠）保存しCtrl+Vで再現。【DOUBLE CLICK】0.8秒以内に同敵へ2回命中で+6ダメ＆30%スロー(0.5秒・対象別CD3秒)。',
        },
        normalDesc: '【LEFT CLICK】射程8.5m・13ダメ・0.32秒間隔のクリック衝撃波。0.8秒以内に連続命中でDOUBLE CLICK発動！',
        chargeDesc: '【SELECT AREA】0.45秒チャージで最大6m×6mの選択範囲を展開し22ダメ＋最大3体を5秒間「選択中」にする。',
        releaseDesc: '【DESKTOP WORLD 2.0】15秒間クリップボード5枠拡張・最大4枚のウィンドウ＆タスクバー6種アプリ（FIREWALL/ERROR.EXE/TERMINAL/RECOVERY/PORTAL/RECYCLE BIN）を展開！',
        appearance: {
            coatColor: 0x0f172a,
            accentColor: 0x22d3ee,
            secondaryColor: 0xa3e635,
            hairColor: 0x1e293b,
            scaleX: 0.97,
            scaleY: 1.0,
            scaleZ: 0.97,
            outfitStyle: 'cursor_jacket',
        },
        banter: {
            lobby: [
                {
                    dreamerLine: '「勝手に操作すんな！」',
                    soulLine: '「じゃあ自分でクリックしろよ！ダブルクリックじゃないって！」',
                },
                {
                    dreamerLine: '「カーソル位置は俺が合わせる。勝手にドラッグするなよ。」',
                    soulLine: '「ほらほら、そこ引っ張れば一発だろ？ダブルクリックじゃないって！」',
                },
                {
                    dreamerLine: '「ウィンドウ配置も右クリックも、全部ショートカット通りに行く。」',
                    soulLine: '「了解っ！戦場まるごとデスクトップ化してやろうぜ！」',
                },
            ],
            start: [
                {
                    dreamerLine: '「勝手に操作すんな！……よし、カーソル接続完了。」',
                    soulLine: '「じゃあ自分でクリックしろよ！盤面コントロール開始だ！」',
                },
                {
                    dreamerLine: '「位置取りがすべてだ。敵の配置を崩す。」',
                    soulLine: '「ダブルクリックじゃないって！的確にドラッグしてやるぜ！」',
                },
            ],
            skill: [
                {
                    dreamerLine: '「そこ、ドラッグで動かす！」',
                    soulLine: '「はい選択完了！こっちへ引っ張るぜ！」',
                },
                {
                    dreamerLine: '「右クリックメニュー展開——即座に選ぶ！」',
                    soulLine: '「MOVEかPROTECTかATTACKか、早く決めろよ！」',
                },
            ],
            release: [
                {
                    dreamerLine: '「空想解放——デスクトップ展開！」',
                    soulLine: '「DESKTOP WORLD起動！ウィンドウ並べて封鎖するぜ！」',
                },
            ],
            ult: [
                {
                    dreamerLine: '「まとめて選択する——範囲選択、SELECT ALL！」',
                    soulLine: '「ダブルクリックじゃないって！一気にドラッグ移動だ！」',
                },
            ],
            ko: [
                {
                    dreamerLine: '「タスク完了。配置通りだ。」',
                    soulLine: '「ナイス操作！ほら、俺の言った通りだろ？」',
                },
            ],
            defeated: [
                {
                    dreamerLine: '「くっ、誤クリックしたか……！」',
                    soulLine: '「だからダブルクリックじゃないって！5秒後にやり直しだ！」',
                },
            ],
            respawn: [
                {
                    dreamerLine: '「カーソル再接続。次はミスらない。」',
                    soulLine: '「勝手に操作すんなって言うなよ、ちゃんと合わせるから！」',
                },
            ],
        },
    },
    programmer: {
        id: 'programmer',
        name: 'NORMAL PROGRAMMER',
        jpName: 'ノーマルプログラマー',
        codename: 'DREAMER-10',
        role: '設置・妨害・召喚・支援',
        summary: '混沌としたゲーム作りが大好きな中学生と、品質と軽量化を愛するクローン魂のコンビ。浮遊するノートPCでコード弾・バグ領域・最適化・自作ゲーム世界を現実で実行する。',
        personality: '自由奔放で楽しそうな中学生。面白さや新機能優先で突っ走るが、ゲーム作りへの情熱では厳格な魂と完全に意気投合している。',
        affinityNote: 'ノートPCに宿るメガネのクローン魂「リント」は品質・バランス・バグ修正重視。方向性は真逆でも「ゲームを作るのが大好き」という一点で最強のタッグ。',
        color: '#a3e635',
        colorHex: 0xa3e635,
        accentHex: 0x38bdf8,
        weapons: ['laptop'],
        passive: {
            name: 'CHAOS & QUALITY',
            shortTag: '品質均衡',
            desc: '合計100%の専用ゲージ（初期50:50）。スキル1でCHAOS+20、スキル2でQUALITY+20。CHAOS 80%以上でバグ強化＆空想消費増、QUALITY 80%以上で攻撃安定＆空想消費減＆バグ弱化。',
        },
        normalDesc: '【HELLO WORLD】ノートPCからコード弾を3連射（1,2発目は通常、3発目は敵を貫通）。命中時に文字・記号の断片が飛び散る。',
        chargeDesc: '【COMPILATION BURST】貫通する3WAYコード弾を一斉送信する。',
        releaseDesc: '【アップデート — VERSION UPDATE】v2.0.0通知を表示し12秒間強化。通常弾が命中時分裂（再分裂なし）・バグ領域が敵へ追尾移動・最適化を周囲の味方にも半分付与・必殺技に専用ギミック追加。',
        appearance: {
            coatColor: 0x111827,
            accentColor: 0xa3e635,
            secondaryColor: 0x38bdf8,
            hairColor: 0x1e293b,
            scaleX: 0.96,
            scaleY: 0.96,
            scaleZ: 0.96,
            outfitStyle: 'coder_hoodie',
        },
        banter: {
            lobby: [
                {
                    dreamerLine: '「カオスなゲーム作ろうぜ！」',
                    soulLine: '「まず仕様書を書け」',
                },
                {
                    dreamerLine: '「とりあえず動いた！」',
                    soulLine: '「動けばいいってもんじゃない！」',
                },
                {
                    dreamerLine: '「新機能10個くらいぶち込んでもいい？」',
                    soulLine: '「フレームレートとバランスを考えろ。……だが、面白い案なら通す」',
                },
            ],
            start: [
                {
                    dreamerLine: '「カオスなゲーム作ろうぜ！」',
                    soulLine: '「まず仕様書を書け」',
                },
                {
                    dreamerLine: '「ビルド通った！実戦テスト開始だ！」',
                    soulLine: '「テストなしで本番に出すなと言ったはずだ！」',
                },
            ],
            skill: [
                {
                    dreamerLine: '「仕様ってことにしよう！」',
                    soulLine: '「バグを仕様にするな！！」',
                },
                {
                    dreamerLine: '「えっ、面白いところまで消してない？」',
                    soulLine: '「無駄な処理を全部消したぞ」',
                },
            ],
            release: [
                {
                    dreamerLine: '「v2.0.0アップデート公開！新機能追加したよ！」',
                    soulLine: '「既知のバグが3件残ってるんだが……まあ、今だけ許可する」',
                },
            ],
            ult: [
                {
                    dreamerLine: '「新作公開！！ 俺の新作ゲーム、プレイしてくれ！」',
                    soulLine: '「まだ完成してない！まだベータ版なんだけど！？」',
                },
            ],
            ko: [
                {
                    dreamerLine: '「神ゲー完成！」',
                    soulLine: '「まだ改善点がある」',
                },
            ],
            defeated: [
                {
                    dreamerLine: '「クラッシュした……」',
                    soulLine: '「エラーログを確認しろ」',
                },
            ],
            respawn: [
                {
                    dreamerLine: '「再起動完了！ホットフィックス当てたよ！」',
                    soulLine: '「今度こそ再現手順を潰して戦うぞ」',
                },
            ],
        },
    },
    editor: {
        id: 'editor',
        name: 'EDITOR',
        jpName: 'エディター',
        codename: 'DREAMER-11',
        role: '高機動・近接攻撃・地形操作',
        summary: '黒縁メガネが本体の動画投稿者と、動画編集の達人クローン魂のコンビ。倍速の空想剣・地形カット・1024倍速突進・動画投稿弾幕で現実世界を編集して戦う。',
        personality: '明るくノリの良い動画投稿者。面白い企画と撮れ高が大好きだが、メガネが落ちると極端に目が悪くなる。',
        affinityNote: 'メガネに宿る紫の魂「テロップ」は構成と分かりやすさ重視。ボケる使用者へ「ここのネタわかりにくいんじゃない？」と冷静にツッコみつつ完璧に編集を仕上げる。',
        color: '#a855f7',
        colorHex: 0xa855f7,
        accentHex: 0xef4444,
        weapons: ['glasses'],
        passive: {
            name: 'メガネが本体',
            shortTag: '本体管理',
            desc: '大きなノックバックを受けるとメガネが地面に落ちることがある（内部CD20秒）。紛失中は通常射程低下・一部能力不可・照準精度低下。近づいて回収、または5秒後に魂が呼び戻す。',
        },
        normalDesc: '【ピッチ変更 — PITCH UP】空想剣で3連続近接斬撃。連続攻撃するほど速度＆攻撃音ピッチが上昇（1.0→1.15→1.3→1.5→最大2.0倍）。コンボ命中でいいね+1。',
        chargeDesc: '【タイムラインスラッシュ】広範囲の空想剣一閃を放つ。',
        releaseDesc: '【編集部屋 — MY STUDIO】半径5m・最大12秒の編集部屋を設置。領域内で空想力回復+5/s・通常攻撃速度+30%・CD進行+25%・いいね/コメント獲得1.5倍（敵も侵入可）。',
        appearance: {
            coatColor: 0x3b1254,
            accentColor: 0xef4444,
            secondaryColor: 0xf8fafc,
            hairColor: 0x1e293b,
            scaleX: 0.97,
            scaleY: 1.0,
            scaleZ: 0.97,
            outfitStyle: 'creator_casual',
        },
        banter: {
            lobby: [
                {
                    dreamerLine: '「はいどうも皆さんこんにちは！今日も撮れ高いくよー！」',
                    soulLine: '「挨拶長いからカットね。ここのネタわかりにくいんじゃない？」',
                },
                {
                    dreamerLine: '「メガネのレンズにタイムライン映るの、めっちゃ便利じゃない？」',
                    soulLine: '「落とすなよ。お前、本当にメガネが本体なんだからな」',
                },
                {
                    dreamerLine: '「1024倍速で駆け抜けたら神動画になるって！」',
                    soulLine: '「視聴者が追いつけないだろ……まあ、テロップでフォローしてやる」',
                },
            ],
            start: [
                {
                    dreamerLine: '「はいどうも皆さんこんにちは！」',
                    soulLine: '「挨拶長いからカットね」',
                },
                {
                    dreamerLine: '「カメラよし、編集ソフトよし！撮影スタート！」',
                    soulLine: '「ここのネタわかりにくいんじゃない？……ま、行き当たりばったりで行くか」',
                },
            ],
            skill: [
                {
                    dreamerLine: '「ここ尺長いからカットで！」',
                    soulLine: '「地形までカットするなよ！」',
                },
                {
                    dreamerLine: '「尺の都合で1024倍速です！」',
                    soulLine: '「何も見えないんだけど！」',
                },
            ],
            release: [
                {
                    dreamerLine: '「編集部屋、オープン！ここから本気編集いくよ！」',
                    soulLine: '「タイムライン同期完了。効率1.5倍で素材を稼ぐぞ」',
                },
            ],
            ult: [
                {
                    dreamerLine: '「投稿完了！ 高評価とコメントよろしく！」',
                    soulLine: '「サムネ作ってないぞ！ ここのネタわかりにくいんじゃない？」',
                },
            ],
            ko: [
                {
                    dreamerLine: '「チャンネル登録よろしく！」',
                    soulLine: '「最後まで見てくれてありがとう」',
                },
            ],
            defeated: [
                {
                    dreamerLine: '「今回はここまでです」',
                    soulLine: '「エンディング早すぎるだろ」',
                },
            ],
            respawn: [
                {
                    dreamerLine: '「Take 2 いきまーす！次はノーカットで決めるよ！」',
                    soulLine: '「さっきのミスは綺麗にカットしておいたぞ」',
                },
            ],
        },
    },
    cattia: {
        id: 'cattia',
        name: 'CATTIA',
        jpName: 'キャティア',
        codename: 'DREAMER-12',
        role: '近接スピード・回復支援・霊猫召喚',
        summary: '白と淡い青の装いに猫耳カチューシャを纏う少女と、小さな半透明の猫のクローン魂「ルナ」。猫爪3連撃・しっぽフェイント・ごろごろ安心領域・巨大霊猫ナインライブスで戦う。',
        personality: '優しくて少しおっとりしているが、猫魂のルナと息を合わせた瞬間の身のこなしはとても軽やか。',
        affinityNote: '半透明の猫魂「ルナ」は気まぐれに甘えたり警戒したりしながら、ピンチでもKO時でも必ずキャティアのそばに寄り添い続ける。',
        color: '#93c5fd',
        colorHex: 0x93c5fd,
        accentHex: 0xfef3c7,
        weapons: ['catheadband'],
        passive: {
            name: '猫との絆 ＆ ねこはきまぐれ',
            shortTag: '絆ゲージ',
            desc: '【猫との絆】3連撃成功・回避成功・スキル命中でルナとの絆ゲージが上昇。100%到達後の次の3連撃目でルナが合流する強力な連携攻撃を発動！【気まぐれ】背後警戒・非戦闘時空想回復・ダッシュ後飛びつき補助も健在。',
        },
        normalDesc: '「キャットラッシュ」空想の猫爪で3連続ひっかき（右→左→飛びかかり＋軽ノックバック）。コンボ途中でも回避可。',
        chargeDesc: '大きく踏み込んで両手の猫爪で交差斬りし、淡い青い猫爪波を飛ばす。',
        releaseDesc: '「第二の飼いねこ」半径5m・最大12秒の猫の心地いい領域（クッション・毛糸玉・鈴・キャットタワー・肉球床）を設置！敵移動-25%、自分移動+20%、通常攻撃に猫爪追加＆猫魂追撃強化。',
        appearance: {
            coatColor: 0xf8fafc,
            accentColor: 0x93c5fd,
            secondaryColor: 0xfef3c7,
            hairColor: 0xfef3c7,
            scaleX: 0.94,
            scaleY: 0.96,
            scaleZ: 0.94,
            outfitStyle: 'cat_casual',
        },
        banter: {
            lobby: [
                {
                    dreamerLine: '「ルナ、今日もいっしょに遊ぼうね。カチューシャ、ずれてないかな？」',
                    soulLine: '「にゃっ♪（まだあそぶ）」',
                },
                {
                    dreamerLine: '「無理しすぎちゃだめだよ。疲れたら、ごろごろタイムにしようね。」',
                    soulLine: '「ごろごろ……（あんしん）」',
                },
                {
                    dreamerLine: '「ふふ、しっぽがぴーんって立ってる。やる気満々だね！」',
                    soulLine: '「みゃっ！（いっしょ）」',
                },
            ],
            start: [
                {
                    dreamerLine: '「それじゃあ行こうね、ルナ！ 爪はちゃんとしまわずにねっ。」',
                    soulLine: '「にゃっ！（まだあそぶ）」',
                },
                {
                    dreamerLine: '「軽やかにいくよ！ 後ろはルナが見ててくれるから安心だね。」',
                    soulLine: '「みゃ〜（まかせて）」',
                },
            ],
            skill: [
                {
                    dreamerLine: '「こっちだよ〜！ しっぽフェイント！」',
                    soulLine: '「にゃんっ！（ひっかかった）」',
                },
                {
                    dreamerLine: '「ちょっとひと休み……ごろごろタイムだよ♪」',
                    soulLine: '「ごろごろ……（なでて）」',
                },
            ],
            release: [
                {
                    dreamerLine: '「ここが私たちの特等席——第二の飼いねこ、オープン♪」',
                    soulLine: '「にゃっ♪（ここ、すき）」',
                },
            ],
            ult: [
                {
                    dreamerLine: '「お願いルナ、大きな姿を見せて！ ナインライブス！！」',
                    soulLine: '「にゃああっ！！（まもる！）」',
                },
            ],
            ko: [
                {
                    dreamerLine: '「やったねルナ！ よしよし、よくがんばったね♪」',
                    soulLine: '「ごろごろ♪（なでて）」',
                },
            ],
            defeated: [
                {
                    dreamerLine: '「うぅ……ちょっと転んじゃった……ルナ、ありがとう、そばにいてくれて……」',
                    soulLine: '「みゅぅ……（そばにいるよ）」',
                },
            ],
            respawn: [
                {
                    dreamerLine: '「もう大丈夫！ ルナもずっと寄り添ってくれたから、また行けるよ！」',
                    soulLine: '「にゃっ！（まだあそぶ）」',
                },
            ],
        },
    },
    animation: {
        id: 'animation',
        name: 'ANIMATION',
        jpName: 'アニメーション',
        codename: 'DREAMER-13',
        role: '近接・動作編集・コンボ',
        summary: '落書きが好きな中学生と、アニメーション制作が大好きなクローン魂「コマ」のペア。誇張表現の巨大腕連撃・中割り省略の瞬間接近・ループ再生残像で手描きアクションを繰り広げる。',
        personality: '面白い動きや奇抜なポーズを考えるのが大好きな自由人。コマに「もっと丁寧に描こうよ」と注意されつつも息はぴったり。',
        affinityNote: '黄色と黒のカジュアル衣装のポケットに鉛筆とパラパラ漫画を常備。攻撃時に集中線やコマ番号・手描き残像が空間へ実体化する。',
        color: '#facc15',
        colorHex: 0xfacc15,
        accentHex: 0x18181b,
        weapons: ['flipbook'],
        passive: {
            name: '作画枚数',
            shortTag: '12/24/60コマ',
            desc: '攻撃命中で作画ゲージが上昇し、12コマ(低消費・低速)→24コマ(標準)→60コマ(高消費・攻撃速度＆移動上昇)の3段階が変化。非戦闘時に緩やかに減少（実FPSやシム速度は不変）。',
        },
        normalDesc: '【誇張表現】腕を漫画のように巨大化させ伸縮アニメーション付き3連続近接攻撃。3段目は踏み込み＋軽いノックバック。',
        chargeDesc: '【原画フルパワー】大きく腕を振りかぶる誇張強打で広範囲を吹き飛ばす。',
        releaseDesc: '【アニメの世界】最大12秒間、周囲を手描きアニメ空間へ変化。攻撃時に「ドン！」「バキッ！」等の文字が小型空想攻撃として実体化（内部CDあり・解除後CD25秒）。',
        appearance: {
            coatColor: 0x18181b,
            accentColor: 0xfacc15,
            secondaryColor: 0xfef08a,
            hairColor: 0x1e293b,
            scaleX: 0.96,
            scaleY: 0.97,
            scaleZ: 0.96,
            outfitStyle: 'animator_casual',
        },
        banter: {
            lobby: [
                {
                    dreamerLine: '「ねえコマ、次は腕を3倍くらいビヨーンって伸ばして殴ろうよ！」',
                    soulLine: '「そこはもう少し丁寧に描こうよ！ ……でも面白そうだから原画切っとくね。」',
                },
                {
                    dreamerLine: '「移動の中割りは全部カット！ 一瞬で詰めればカッコいいでしょ！」',
                    soulLine: '「アニメーター泣かせだなぁ……せめて残像くらいは綺麗に描かせてよ！」',
                },
                {
                    dreamerLine: '「パラパラ漫画のページ、まだまだ余ってるよ。描きまくろう！」',
                    soulLine: '「よしっ、60コマの神作画を目指して仕上げよう！」',
                },
            ],
            start: [
                {
                    dreamerLine: '「よーし、今日のバトルは派手なアクション回にしよう！」',
                    soulLine: '「そこはもう少し丁寧に描こうよ！ ……第1カット、スタート！」',
                },
                {
                    dreamerLine: '「鉛筆よし、パラパラ漫画よし！ 描いた通りに動くよ！」',
                    soulLine: '「作画枚数しっかり上げていこうね！」',
                },
            ],
            skill: [
                {
                    dreamerLine: '「途中のコマは全部省略っ！ 瞬間接近！」',
                    soulLine: '「中割り省略！？ まあカッコいいからヨシ！」',
                },
                {
                    dreamerLine: '「今の動き良かったでしょ？ 3回ループ再生しよ！」',
                    soulLine: '「残像のタイミング、きっちり合わせておくよ！」',
                },
            ],
            release: [
                {
                    dreamerLine: '「ここからは手描き空間！ 効果音も全部飛ばすよ！」',
                    soulLine: '「アニメの世界、展開！ ドンッもバキッも実体化だ！」',
                },
            ],
            ult: [
                {
                    dreamerLine: '「本気出すよコマ！ 作画解放 — ANIMATION OVERDRIVE！！」',
                    soulLine: '「リミッター解除！ 全力の手描きエフェクトで行くよ！」',
                },
            ],
            ko: [
                {
                    dreamerLine: '「やった！ 今のキメポーズ最高だったでしょ！」',
                    soulLine: '「完璧なフィニッシュカットだったね！」',
                },
            ],
            defeated: [
                {
                    dreamerLine: '「うわっ、線がぐちゃぐちゃになっちゃった……！」',
                    soulLine: '「そこはもう少し丁寧に描こうよ！ 5秒で描き直すからね！」',
                },
            ],
            respawn: [
                {
                    dreamerLine: '「リテイク完了！ 今度はもっと面白い動きで決めるよ！」',
                    soulLine: '「よし、第2テイク開始！ 作画は万全だよ！」',
                },
            ],
        },
    },
    musician: {
        id: 'musician',
        name: 'MUSICIAN',
        jpName: 'ミュージシャン',
        codename: 'DREAMER-14',
        role: '中距離・リズム・範囲攻撃',
        summary: '音楽を聴くことが大好きな少女と、作曲家だったクローン魂「ビート」のペア。リズム判定「JUST BEAT」で強化される音符弾と低音衝撃波、BPM切替、サビ突入で戦場をライブ会場へ変える。',
        personality: '音楽を聴くと自然に身体が揺れる明るい少女。好きなジャンルはビートと違うが、音楽そのものへの愛で深く通じ合っている。',
        affinityNote: '紫・水色・黒のストリート衣装と大型ヘッドホンがトレードマーク。攻撃時に音符・音声波形・イコライザーが空間へ浮かび上がる。',
        color: '#a855f7',
        colorHex: 0xa855f7,
        accentHex: 0x22d3ee,
        weapons: ['headphones'],
        passive: {
            name: 'JUST BEAT',
            shortTag: 'リズム判定',
            desc: 'HUDに視覚的リズムゲージを表示（無音でも判定可能）。拍に合わせて通常攻撃するとPERFECT(120%)／GOOD(110%)／NORMAL(100%)へ強化。外しても攻撃は正常に発動。',
        },
        normalDesc: '【NOTE】音符型の空想弾を発射（最低間隔0.85秒）。JUST BEATのリズム判定で威力が最大120%へ上昇。',
        chargeDesc: '【CHORD BURST】3連音符の和音バーストを前方へ拡散発射。',
        releaseDesc: '【LIVE STAGE】最大12秒間、周囲をライブ会場へ変化。PERFECT受付拡大・通常攻撃+10%・味方移動+10%・定期的な音楽衝撃波を発生（解除後CD25秒）。',
        appearance: {
            coatColor: 0x1e1b4b,
            accentColor: 0xa855f7,
            secondaryColor: 0x22d3ee,
            hairColor: 0x312e81,
            scaleX: 0.94,
            scaleY: 0.96,
            scaleZ: 0.94,
            outfitStyle: 'musician_street',
        },
        banter: {
            lobby: [
                {
                    dreamerLine: '「ねえビート、今日はこのプレイリストで行こうよ！ 絶対ノれるって！」',
                    soulLine: '「趣味は合わないけど良いビートだね。ほら、そこリズムずれてるよ！」',
                },
                {
                    dreamerLine: '「重低音マックスにして、敵の弾ごと吹き飛ばしちゃおう♪」',
                    soulLine: '「イコライザー調整は任せて。音割れしないギリギリまで上げるよ！」',
                },
                {
                    dreamerLine: '「ヘッドホンの音量オッケー！ さあライブ始めよっか！」',
                    soulLine: '「カウント入れるよ。ワン、ツー、スリー、フォー！」',
                },
            ],
            start: [
                {
                    dreamerLine: '「再生ボタン、オン♪ 最高のビートを聴かせてあげる！」',
                    soulLine: '「チューニング完了！ そこ、リズムずれてるよ！」',
                },
                {
                    dreamerLine: '「この交差点、今日だけのライブ会場にしちゃおう！」',
                    soulLine: '「拍を外さないでね。まずは120BPMから！」',
                },
            ],
            skill: [
                {
                    dreamerLine: '「重低音、ぶち上げるよ！ BASS BOOST！」',
                    soulLine: '「低音衝撃波、発射！ 小さい弾なら消せるよ！」',
                },
                {
                    dreamerLine: '「テンポ変えちゃおっか！ BPM CHANGE！」',
                    soulLine: '「リズム切り替え完了！ ちゃんとついてきてね！」',
                },
            ],
            release: [
                {
                    dreamerLine: '「照明オン！ スピーカー全開！ LIVE STAGE！！」',
                    soulLine: '「最高のステージだね！ PERFECT狙いやすいよ！」',
                },
            ],
            ult: [
                {
                    dreamerLine: '「ここからが一番盛り上がるよ——サビ突入、CLIMAX！！」',
                    soulLine: '「全パート最大出力！ リズムに合わせて衝撃波連打だ！」',
                },
            ],
            ko: [
                {
                    dreamerLine: '「イエーイ♪ 完璧なフィナーレだったね！」',
                    soulLine: '「今のタイミング、文句なしのPERFECTだよ！」',
                },
            ],
            defeated: [
                {
                    dreamerLine: '「あぅっ、ヘッドホンずれちゃった……！」',
                    soulLine: '「そこ、リズムずれてるよ！ 5秒後にアンコールで行こう！」',
                },
            ],
            respawn: [
                {
                    dreamerLine: '「次のトラック再生！ 今度は絶対ミスらないよ♪」',
                    soulLine: '「ビート再同期完了！ いくよ！」',
                },
            ],
        },
    },
    construction: {
        id: 'construction',
        name: 'CONSTRUCTION',
        jpName: 'コンストラクション',
        codename: 'DREAMER-15',
        role: '近接・建築・防御',
        summary: '建築ゲームが大好きな中学生と、元建築士のクローン魂「タテル」のペア。巨大ブロックハンマー・ブロック設置・砲台/ジャンプ台/防御シェルターの組み立て・巨大ブロックロボ操縦で戦場を要塞化する。',
        personality: '自由で奇抜な建築を思いつくのが大好きな少年。構造や安全性を重視するタテルと漫才のように言い合いながら最強の拠点を築く。',
        affinityNote: 'オレンジと黄色の作業服風衣装と腰のブロックポーチが特徴。ブロックを隣接させると構造強化で耐久力が最大+30%上昇する。',
        color: '#f97316',
        colorHex: 0xf97316,
        accentHex: 0xfacc15,
        weapons: ['blocks'],
        passive: {
            name: '構造強化',
            shortTag: '隣接強化+30%',
            desc: '隣接するブロックが多いほど建築物の耐久力が上昇（最大+30%・無限重複不可）。リスポーン封鎖・場外建築・完全閉じ込めは自動防止。',
        },
        normalDesc: '【BLOCK HAMMER】ブロックで構成された巨大ハンマーで前方を扇形に叩き潰す（最低間隔0.95秒・小ブロック飛散演出）。ロボ操縦時は巨大なブロックの拳へ変化。',
        chargeDesc: '【HEAVY DEMOLISH】力を込めた巨大ハンマー叩きつけで周囲を吹き飛ばす。',
        releaseDesc: '【クリエイティブモード】最大12秒間、最大ブロック設置数6→12個・建築物耐久+20%・設置速度上昇・空想消費軽減（スキル最低10秒CD維持・解除時超過分は古い順に消去・CD25秒）。',
        appearance: {
            coatColor: 0xea580c,
            accentColor: 0xfacc15,
            secondaryColor: 0x1e293b,
            hairColor: 0x334155,
            scaleX: 1.06,
            scaleY: 1.02,
            scaleZ: 1.06,
            outfitStyle: 'builder_workwear',
        },
        banter: {
            lobby: [
                {
                    dreamerLine: '「ねえタテル、ここに超巨大な空中タワー建てちゃおうよ！」',
                    soulLine: '「耐震性も考えて作れ！ まずは基礎のブロックを並べるぞ！」',
                },
                {
                    dreamerLine: '「砲台とジャンプ台を組み合わせたら絶対面白いって！」',
                    soulLine: '「ふむ……動線と構造強度を計算すれば、悪くない案だな。」',
                },
                {
                    dreamerLine: '「腰のポーチ、ブロック満タン！ どんどん組み立てようぜ！」',
                    soulLine: '「よし、安全確認ヨシ！ 現場へ出動だ！」',
                },
                {
                    dreamerLine: '「今度のロボットは絶対に壊れないぞ！（CRUSHER：『じゃあ分解して確かめよう！』）」',
                    soulLine: '「やめろおおお！！（カイ：『まずは関節の構造から調べるか。』）」',
                },
            ],
            start: [
                {
                    dreamerLine: '「建築バトル開始！ 俺のオリジナル要塞、見せてやるぜ！」',
                    soulLine: '「耐震性も考えて作れ！ まずは足場を固めるぞ！」',
                },
                {
                    dreamerLine: '「ハンマーよし、ブロックよし！ 好きに作り変えてやる！」',
                    soulLine: '「構造計算は俺に任せろ。しっかり組むぞ！」',
                },
            ],
            skill: [
                {
                    dreamerLine: '「ここへブロックをポンポンッと設置！」',
                    soulLine: '「よし、隣接ブロックで構造強化ヨシ！」',
                },
                {
                    dreamerLine: '「集めたブロックで一気に組み立てるぜ！」',
                    soulLine: '「設計図通りだな！ 耐震基準クリアだ！」',
                },
            ],
            release: [
                {
                    dreamerLine: '「材料無制限気分！ クリエイティブモード、オン！！」',
                    soulLine: '「最大12個まで展開可能だ！ 構造強化も忘れるなよ！」',
                },
            ],
            ult: [
                {
                    dreamerLine: '「全部合体だ！ 巨大建築 — BLOCK TITAN、出撃！！」',
                    soulLine: '「耐震構造フル稼働！ 行くぞ、巨大ブロックロボ！」',
                },
            ],
            ko: [
                {
                    dreamerLine: '「やったぜ！ 俺の建築センスの勝ちだな！」',
                    soulLine: '「基礎工事と耐震設計の勝利だ！」',
                },
            ],
            defeated: [
                {
                    dreamerLine: '「うわーっ、せっかく組んだのに崩れちゃった……！」',
                    soulLine: '「だから耐震性も考えて作れと言っただろ！ 5秒で建て直すぞ！」',
                },
            ],
            respawn: [
                {
                    dreamerLine: '「設計図アップデート完了！ 次はもっと頑丈に作るぜ！」',
                    soulLine: '「いい心がけだ。さあ現場復帰だ！」',
                },
            ],
        },
    },
    bowler: {
        id: 'bowler',
        name: 'BOWLER',
        jpName: 'ボウラー',
        codename: 'DREAMER-16',
        role: '中距離・重量級・反射攻撃',
        summary: 'ボウリングで高得点を狙う少年とプロボウラーのクローン魂。貫通する重量球、自在なカーブショット、10本ピンの連鎖攻撃、バンパー反射領域「MY LANE」で300点を目指す。',
        personality: '力任せに投げたがる熱血少年と、回転とコントロールを重視するプロ魂。ボウリング愛で意気投合する名コンビ。',
        affinityNote: '空想武器はボウリング球。オレンジ色の半透明の魂がフォームを指導し、ストライク時は一緒に喜び、ガター時は厳しくツッコむ。',
        color: '#ef4444',
        colorHex: 0xef4444,
        accentHex: 0xf97316,
        weapons: ['bowling'],
        passive: {
            name: 'STRIKE & SPARE',
            shortTag: 'スコア連動',
            desc: 'スキル2のピン10本を1投目で全倒し→STRIKE(次通常+30%)、2投目まで→SPARE(空想+15)。3連続ストライクでTURKEY(次通常球が巨大化＆範囲/ノックバック増・発動後リセット)。1フレーム最大2投・必殺技除外。',
        },
        normalDesc: '【ローリングボール】地面を転がる最大3体貫通球（命中ごと威力-20%・攻撃間隔1.2秒）。至近距離では球を直接振り回す近接攻撃へ変化（間隔共通）。',
        chargeDesc: '【パワーロール】回転と重みを乗せた強化ボウリング球を転がす（最大3体貫通・間隔1.2秒）。',
        releaseDesc: '【マイレーン — MY LANE】半径6mにバンパー付きネオンボウリング場を展開（最大12秒・初回15/毎秒5・CD25秒）。球速+30%・球威力+15%・移動+15%・バンパー最大2回反射。',
        appearance: {
            coatColor: 0x18181b,
            accentColor: 0xef4444,
            secondaryColor: 0xf97316,
            hairColor: 0x18181b,
            scaleX: 1.04,
            scaleY: 1.0,
            scaleZ: 1.04,
            outfitStyle: 'bowling_shirt',
        },
        banter: {
            lobby: [
                {
                    dreamerLine: '「全部まとめてストライクだ！」',
                    soulLine: '「ボウリングは力じゃない！ コントロールだ！」',
                },
                {
                    dreamerLine: '「思いっきり投げればピンなんて全部吹っ飛ぶって！」',
                    soulLine: '「フォームを意識しろよ。回転と軌道が命だ！」',
                },
            ],
            start: [
                {
                    dreamerLine: '「全部まとめてストライクだ！」',
                    soulLine: '「フォームを意識しろよ」',
                },
                {
                    dreamerLine: '「おりゃあ！ 300点叩き出してやるぜ！」',
                    soulLine: '「力みすぎだ！ ボウリングは力じゃない！ コントロールだ！」',
                },
            ],
            skill: [
                {
                    dreamerLine: '「全部倒せばいいんでしょ？」',
                    soulLine: '「力じゃない！ 回転だ！」',
                },
                {
                    dreamerLine: '「おりゃあ！ カーブかけて曲げてやる！」',
                    soulLine: '「ちゃんと狙え！」',
                },
            ],
            release: [
                {
                    dreamerLine: '「ここからは俺たちのマイレーンだ！」',
                    soulLine: '「バンパー反射まで計算して投げろ！」',
                },
            ],
            ult: [
                {
                    dreamerLine: '「目指すは300点だ！！」',
                    soulLine: '「最後まで集中しろ！」',
                },
            ],
            ko: [
                {
                    dreamerLine: '「よっしゃあ！！」',
                    soulLine: '「今のは完璧だ！」',
                },
                {
                    dreamerLine: '「もう1ゲーム！」',
                    soulLine: '「付き合ってやるよ」',
                },
            ],
            defeated: [
                {
                    dreamerLine: '「ガターだ……」',
                    soulLine: '「練習不足だな」',
                },
            ],
            respawn: [
                {
                    dreamerLine: '「次のフレームで取り返すぜ！」',
                    soulLine: '「落ち着いてアプローチから立て直せ。」',
                },
            ],
        },
    },
    chronos: {
        id: 'chronos',
        name: 'CHRONOS',
        jpName: 'クロノス',
        codename: 'DREAMER-17',
        role: '近接・時間操作',
        summary: '時計集めが好きな少年と時間に厳しい時計職人のクローン魂。時針・分針・秒針の3種空想剣、局所時間停止、3秒前巻き戻し、巨大時計盤「時間崩壊」で戦場の時を操る。',
        personality: '時間にルーズで遅刻しがちだが時計の構造を愛する少年と、秒単位の規律を重んじる落ち着いた時計職人の魂。',
        affinityNote: '空想武器は金色の懐中時計。金色の半透明の魂の周囲に歯車が浮遊し、時間操作時には背後に巨大な時計盤が具現化する。',
        color: '#eab308',
        colorHex: 0xeab308,
        accentHex: 0x14532d,
        weapons: ['pocketwatch'],
        passive: {
            name: '12時の鐘 — MIDNIGHT BELL',
            shortTag: '12時鐘',
            desc: '通常攻撃命中ごとに時計ゲージが1時間進行（1攻撃最大1回・最大12時間）。12時到達で次の通常攻撃に金色の鐘の衝撃波（追加範囲ダメージ＋短時間スロー）を発生し0へリセット。',
        },
        normalDesc: '【時針・分針・秒針】3種の時計の針を順番に空想剣として具現化。時針(0.95s・高威力強KB)→分針(0.65s・広扇形)→秒針(0.45s・高速突き)。',
        chargeDesc: '【クロノスラスト】現在の針に応じた強化一撃を放つ（12時の鐘と連動）。',
        releaseDesc: '【時の支配 — TIME DOMINION】半径5mに時計内部空間を展開（最大12秒・初回15/毎秒5・CD25秒）。自身は移動+20%・攻撃速度+25%・CD進行+30%(最低10秒維持)、敵は移動-25%・攻撃速度-15%。',
        appearance: {
            coatColor: 0x14532d,
            accentColor: 0xeab308,
            secondaryColor: 0x18181b,
            hairColor: 0x14291d,
            scaleX: 0.96,
            scaleY: 1.0,
            scaleZ: 0.96,
            outfitStyle: 'clockwork_coat',
        },
        banter: {
            lobby: [
                {
                    dreamerLine: '「まだ間に合うでしょ？」',
                    soulLine: '「既に遅刻している！ 時間は有限なんだからな！」',
                },
                {
                    dreamerLine: '「この懐中時計の歯車、ほんと綺麗だよね〜。」',
                    soulLine: '「眺めるのもいいが、まず集合時間を守れ！」',
                },
            ],
            start: [
                {
                    dreamerLine: '「まだ間に合うでしょ？」',
                    soulLine: '「既に遅刻している！」',
                },
                {
                    dreamerLine: '「時間の問題だね！」',
                    soulLine: '「無駄な動きが多い！」',
                },
            ],
            skill: [
                {
                    dreamerLine: '「ちょっと待ってて！」',
                    soulLine: '「2秒だけだぞ！」',
                },
                {
                    dreamerLine: '「やり直し！」',
                    soulLine: '「反省も忘れるな！」',
                },
            ],
            release: [
                {
                    dreamerLine: '「ここからは僕の時間だ！」',
                    soulLine: '「時間は有限なんだからな！」',
                },
            ],
            ult: [
                {
                    dreamerLine: '「時間を使いこなす！」',
                    soulLine: '「時計の力を見せてやろう！」',
                },
            ],
            ko: [
                {
                    dreamerLine: '「まだ時間あるし、もう一戦！」',
                    soulLine: '「予定を確認しろ！」',
                },
            ],
            defeated: [
                {
                    dreamerLine: '「うわっ、ちょっと今の巻き戻せないの……？」',
                    soulLine: '「時間は戻らない時もある！ 5秒後に立て直せ！」',
                },
            ],
            respawn: [
                {
                    dreamerLine: '「よし、今度こそオンタイムで行くよ！」',
                    soulLine: '「その言葉を信じて待つとしよう。」',
                },
            ],
        },
    },
    aquarium: {
        id: 'aquarium',
        name: 'AQUARIUM',
        jpName: 'アクアリウム',
        codename: 'DREAMER-18',
        role: '中距離・水流操作・魚群召喚',
        summary: '小さな金魚鉢を抱えた水色と白の少女と、宙を泳ぐ半透明の金魚魂「フィン」。金魚鉢に溜めた空想魚を魚群として放ち、水流制御と空中水族館・巨大クジラ召喚で戦場を海の底へ変える。',
        personality: '穏やかで澄んだ心の持ち主。魚たちと泳ぐ時間が大好きで、戦場でも水の流れのようにしなやかに立ち回る。',
        affinityNote: '半透明の小さな金魚魂「フィン」は泡と「ぷくぷく！」の音で気持ちを表現する相棒。金魚鉢の魚が増えるたびに嬉しそうに跳ねる。',
        color: '#38bdf8',
        colorHex: 0x38bdf8,
        accentHex: 0xfb923c,
        weapons: ['fishbowl'],
        passive: {
            name: '小さな水族館 — LITTLE AQUARIUM',
            shortTag: '空想魚スタック',
            desc: '通常攻撃・チャージ・スキル命中で金魚鉢に空想魚を+1追加（最大5匹・空中水族館中は8匹・獲得CD1秒・召喚魚の攻撃では増加しない・KOでリセット）。',
        },
        normalDesc: '「アクアショット」中距離の水弾を発射（11ダメ・0.40秒間隔）。命中で水しぶき＆空想魚+1。',
        chargeDesc: '「アクアバースト」0.55秒チャージで着弾時に半径2.2mへ破裂する水球を発射（23ダメ・魚スタック未消費）。',
        releaseDesc: '「空中水族館 — SKY AQUARIUM」15秒間・半径8mの空中水槽を展開！魚上限が8匹になり2秒ごとに+1匹増加。6種の海の生き物（金魚/クラゲ/タコ/サメ/イルカ/エイ）を選んで召喚可能！終了後CD25秒。',
        appearance: {
            coatColor: 0xe0f2fe,
            accentColor: 0x38bdf8,
            secondaryColor: 0xfb923c,
            hairColor: 0x38bdf8,
            scaleX: 0.94,
            scaleY: 0.96,
            scaleZ: 0.94,
            outfitStyle: 'aquarium_dress',
        },
        banter: {
            lobby: [
                {
                    dreamerLine: '「フィン、今日もお水きれいだよ。いっぱい泳ごうね。」',
                    soulLine: '「ぷくぷく！（わーい！）」',
                },
                {
                    dreamerLine: '「金魚鉢の中、まだ余裕があるね。みんなで魚群をつくろう。」',
                    soulLine: '「ぷくっ♪（いっしょにいくよ！）」',
                },
                {
                    dreamerLine: '「水の流れに乗れば、どんな場所でも私たちの水族館になるよ。」',
                    soulLine: '「ぷくぷく〜♪（きらきら！）」',
                },
            ],
            start: [
                {
                    dreamerLine: '「さあ、小さな水族館の開館だよ。行くよ、フィン！」',
                    soulLine: '「ぷくぷく！（しゅっぱつ！）」',
                },
                {
                    dreamerLine: '「優しい水流から始めるね。魚たちも準備オッケーだよ。」',
                    soulLine: '「ぷくっ！（まかせて！）」',
                },
            ],
            skill: [
                {
                    dreamerLine: '「みんな、いってらっしゃい！ 魚群発進！」',
                    soulLine: '「ぷくぷくっ！（すすめー！）」',
                },
                {
                    dreamerLine: '「ここに綺麗な水流を敷くね。」',
                    soulLine: '「ぷく〜♪（はやいよ！）」',
                },
            ],
            release: [
                {
                    dreamerLine: '「空を海に変えるよ——空中水族館、オープン！」',
                    soulLine: '「ぷくぷくぷくっ！！（おおきな水槽だー！）」',
                },
            ],
            ult: [
                {
                    dreamerLine: '「深海からの訪問者——お願い、クジラさん！」',
                    soulLine: '「ぷくぅぅっ！！（おおきいのきたー！！）」',
                },
            ],
            ko: [
                {
                    dreamerLine: '「きれいに泳ぎ切れたね、フィン♪」',
                    soulLine: '「ぷくぷく♪（やったね！）」',
                },
            ],
            defeated: [
                {
                    dreamerLine: '「あわわっ、金魚鉢のお水がこぼれちゃった……！」',
                    soulLine: '「ぷく……（だいじょうぶ、5びょうでくみなおそう）」',
                },
            ],
            respawn: [
                {
                    dreamerLine: '「お水入れ替え完了！ また一から泳ごうね、フィン。」',
                    soulLine: '「ぷくぷく！（げんきいっぱい！）」',
                },
            ],
        },
    },
    crusher: {
        id: 'crusher',
        name: 'CRUSHER',
        jpName: 'クラッシャー',
        codename: 'DREAMER-19',
        role: '近接・重量級・対建築物＆ロボット解体',
        summary: 'ブロックで建物を作るよりも完成した建物やロボットを分解することが大好きな少年と、元重機整備士のクローン魂「カイ」のペア。構造解析で装甲を無効化し、巨大スパナ・ドリル・緊急停止・巨大解体アームで敵機構を完全に解体する。',
        personality: '頑丈な建物やロボットを見ると思わず分解して確かめたくなる元気な少年。元重機整備士のカイに「組み立て直せるんだろうな？」とツッコまれながら、CONSTRUCTIONと建築vs解体のライバル対決を繰り広げる。',
        affinityNote: 'おもちゃの工具箱を携えた工事・整備モチーフのイエロー＆ブラック＆レッド装備。CONSTRUCTIONのBLOCK TITANに対して5部位破壊（右腕・左腕・脚部・装甲・コア）を最も効率よく狙える天敵。',
        color: '#facc15',
        colorHex: 0xfacc15,
        accentHex: 0xef4444,
        weapons: ['toolbox'],
        passive: {
            name: '構造解析',
            shortTag: '装甲無視 最大50%',
            desc: '同じ建築物・ロボット・敵を攻撃するたびに解析が進行（4段階で100%）。解析度に応じて最大50%の装甲（ダメージ軽減効果）を無視する。',
        },
        normalDesc: '【巨大スパナ】空想の巨大スパナで前方を扇形攻撃（間隔0.95秒）。建築物や機械（BLOCK TITAN・砲台・ウィンドウ等）に対して2倍ダメージ！',
        chargeDesc: '【装甲破壊】巨大なドリルで前方を貫通攻撃し、敵のダメージ軽減効果を50%無視（建築物・機械には2倍ダメージ＆部位大損傷）。',
        releaseDesc: '【巨大解体工場】周囲（半径6.5m）を解体工場に変化（初回15・毎秒5・最大12秒・解除後CD25秒）。敵の建築物・ロボットへの攻撃+35%強化＆破壊した部品を吸収してHPと空想力を回復！',
        appearance: {
            coatColor: 0x18181b,
            accentColor: 0xfacc15,
            secondaryColor: 0xef4444,
            hairColor: 0x18181b,
            scaleX: 1.07,
            scaleY: 1.02,
            scaleZ: 1.07,
            outfitStyle: 'demolition_gear',
        },
        banter: {
            lobby: [
                {
                    dreamerLine: '「CONSTRUCTION：『今度のロボットは絶対に壊れないぞ！』 → じゃあ分解して確かめよう！」',
                    soulLine: '「タテル：『やめろおおお！！』 → まずは関節の構造から調べるか。」',
                },
                {
                    dreamerLine: '「ねえカイ、あのロボットのネジ全部外したらどうなるかな！？」',
                    soulLine: '「おい、組み立て直せるんだろうな？ ……まずは構造解析からだ。」',
                },
                {
                    dreamerLine: '「おもちゃの工具箱、フル装備完了！ スパナもドリルもバッチリだぜ！」',
                    soulLine: '「重機整備の腕が鳴るな。装甲も関節も綺麗に分解してやるぞ！」',
                },
            ],
            start: [
                {
                    dreamerLine: '「よーし、分解スタート！ どんな頑丈なメカもバラバラにしてやるぜ！」',
                    soulLine: '「まずは関節の構造から調べるか。……組み立て直せるんだろうな？」',
                },
                {
                    dreamerLine: '「壊れないなら、分解して確かめよう！」',
                    soulLine: '「工具ヨシ、安全確認ヨシ！ 効率よく解体するぞ！」',
                },
            ],
            skill: [
                {
                    dreamerLine: '「ここの関節ボルト、外しちゃおっと！」',
                    soulLine: '「ピンポイント分解ヨシ！ 組み立て直せるんだろうな？」',
                },
                {
                    dreamerLine: '「はいストップ！ 緊急停止スイッチ、ポチッとな！」',
                    soulLine: '「制御回路を2秒間シャットダウンしたぞ！ 今がチャンスだ！」',
                },
            ],
            release: [
                {
                    dreamerLine: '「ここ一帯、俺たちの巨大解体工場にしちゃうぜ！！」',
                    soulLine: '「工場ライン稼働！ 破壊した部品を吸収してHPと空想力を回復するぞ！」',
                },
            ],
            ult: [
                {
                    dreamerLine: '「特大の解体アームで一気にバラすよ！ 完全解体！！」',
                    soulLine: '「重機アーム最大出力！ ロボットの耐久ごと丸裸にしてやる！」',
                },
            ],
            ko: [
                {
                    dreamerLine: '「やったー！ 綺麗に分解できたね、カイ！」',
                    soulLine: '「見事な分解作業だ……で、組み立て直せるんだろうな？」',
                },
            ],
            defeated: [
                {
                    dreamerLine: '「うわーっ、工具箱ひっくり返っちゃった……！」',
                    soulLine: '「無理にこじ開けるからだ！ 5秒で工具を拾い直すぞ！」',
                },
            ],
            respawn: [
                {
                    dreamerLine: '「工具チェック完了！ 次はもっと綺麗に分解するぜ！」',
                    soulLine: '「よし、まずは構造解析から仕切り直しだ！」',
                },
            ],
        },
    },
    chemist: {
        id: 'chemist',
        name: 'CHEMIST',
        jpName: 'ケミスト',
        codename: 'DREAMER-20',
        role: '中距離・調合・設置/範囲反応',
        summary: '科学実験が大好きな少女と、慎重すぎる元研究者のクローン魂「ラボ」のペア。色とりどりの薬品弾で薬品痕を残し、赤・青・緑の調合による多彩な化学反応と広範囲の連鎖反応で戦場を実験場に変える。',
        personality: '「混ぜたらどうなるんだろう？」と目を輝かせて試したがる好奇心旺盛な少女。安全マニュアルを離さない慎重派のラボと賑やかに掛け合いながら戦う。',
        affinityNote: '白衣風カジュアルにゴーグルとカラフルな試験管を携えたスタイル。薬品痕を戦場に散らしてから必殺技「連鎖反応」で一気に起爆する戦術が強力。',
        color: '#84cc16',
        colorHex: 0x84cc16,
        accentHex: 0x22d3ee,
        weapons: ['chemkit'],
        passive: {
            name: '薬品痕 — REAGENT TRACE',
            shortTag: '設置＆連鎖起爆',
            desc: '通常攻撃・チャージ攻撃の着弾地点に色付きの薬品痕（最大8個・12秒持続）を残す。薬品痕は色に応じた微効果を与え、必殺技「連鎖反応」の起爆点になる。',
        },
        normalDesc: '【カラーフラスコ】色のついた空想薬品を中距離へ投擲（間隔0.55秒・13ダメ）。着弾時に飛沫と小さな薬品痕を残す。',
        chargeDesc: '【濃縮試薬】着弾時に半径2.6mへ破裂し大きめの薬品痕を残す高濃度薬品球（24ダメ）。',
        releaseDesc: '【空想研究室 — DREAM LAB】周囲6.5mを空想研究室へ変化（初回15・毎秒5・最大12秒・解除後CD25秒）。3種類の薬品を同時に調合可能になり、より強力な3種複合反応と通常攻撃強化を発動！',
        appearance: {
            coatColor: 0xf8fafc,
            accentColor: 0x84cc16,
            secondaryColor: 0x22d3ee,
            hairColor: 0x1e293b,
            scaleX: 0.95,
            scaleY: 0.96,
            scaleZ: 0.95,
            outfitStyle: 'lab_coat',
        },
        banter: {
            lobby: [
                {
                    dreamerLine: '「ねえラボ、赤と青と緑を全部いっぺんに混ぜたらどうなると思う！？」',
                    soulLine: '「混ぜる前に説明書を読め！ まずは2種類ずつ安全に試すんだ！」',
                },
                {
                    dreamerLine: '「実験キットの試験管、ぜんぶキラキラしててきれいだよ〜！」',
                    soulLine: '「きれいだからって振るなよ！ ちゃんと蓋が閉まってるか確認しろ！」',
                },
                {
                    dreamerLine: '「今日の戦場は広いね！ 薬品痕をいっぱい並べて大実験しよう！」',
                    soulLine: '「はぁ……保護メガネだけは絶対にかけてくれよな。」',
                },
            ],
            start: [
                {
                    dreamerLine: '「実験開始ーっ！ まずはカラフルな試薬から投げてみよっと！」',
                    soulLine: '「混ぜる前に説明書を読め！ 慎重にデータを取るぞ！」',
                },
                {
                    dreamerLine: '「どんな化学反応が起きるか、わくわくするね！」',
                    soulLine: '「頼むから安全手順を守って戦ってくれ……！」',
                },
            ],
            skill: [
                {
                    dreamerLine: '「これとこれを混ぜて……っと！ わあ、泡立ってきたよ！」',
                    soulLine: '「混ぜる前に説明書を読め！ ……おっ、意外と安定してるな？」',
                },
                {
                    dreamerLine: '「特製ブレンド、いくよー！ 化学反応、ドカンッ！」',
                    soulLine: '「反応熱が想定以上だ！ すぐ距離を取れ！」',
                },
            ],
            release: [
                {
                    dreamerLine: '「3種類ぜんぶ混ぜちゃうよ！ 空想研究室、オープン！！」',
                    soulLine: '「3種同時調合だと！？ せめて分量を測ってからにしてくれ！」',
                },
            ],
            ult: [
                {
                    dreamerLine: '「並べた薬品痕、いっせいに起爆ーっ！ 連鎖反応！！」',
                    soulLine: '「ちょっ、全部まとめて反応させる気か！？ 伏せろおおお！！」',
                },
            ],
            ko: [
                {
                    dreamerLine: '「やったー！ 大実験、大成功だねラボ♪」',
                    soulLine: '「結果は完璧だが……頼むから次は説明書を読んでくれ。」',
                },
            ],
            defeated: [
                {
                    dreamerLine: '「あわわっ、フラスコ落としちゃった……！」',
                    soulLine: '「だから慎重に扱えと言っただろ！ 5秒後に仕切り直しだ！」',
                },
            ],
            respawn: [
                {
                    dreamerLine: '「新しい試験管セット完了！ 第2実験スタートだよ！」',
                    soulLine: '「今度こそマニュアル通りに進めるぞ！」',
                },
            ],
        },
    },
    mousetrap: {
        id: 'mousetrap',
        name: 'MOUSETRAP',
        jpName: 'マウストラップ',
        codename: 'DREAMER-21',
        role: '罠設置・心理戦・中距離',
        summary: 'いたずらが大好きで、友達を驚かせるために罠を作り続ける少年と、罠を見破るのが得意なクローン魂「トリック」のペア。拘束罠・爆発するおとり・連鎖トラップ・いたずら屋敷で相手の行動を読み切る心理戦ファイター。',
        personality: 'ニヤリと笑いながら次のいたずらを企む策士な少年。トリックがわざと罠に引っかかってくれるおかげで毎日どんどん改良されている。',
        affinityNote: 'アンバーとダークチャコールにネオンオレンジ＆パープルのアクセント。トリックの毒舌アドバイスと少年の奇抜な発想が噛み合うと誰も抜け出せない罠屋敷が完成する。',
        color: '#f59e0b',
        colorHex: 0xf59e0b,
        accentHex: 0xa855f7,
        weapons: ['toymousetrap'],
        passive: {
            name: 'いたずら成功 — PRANK SUCCESS',
            shortTag: '罠回復＆心理戦',
            desc: '敵が自身の罠・おとり・偽回復に引っかかるたび、空想力+12回復＆2.5秒加速し「心理戦スタック」（最大4・1層ごとに攻撃＆罠威力+6%）を獲得する。',
        },
        normalDesc: '【ミニネズミ捕り投げ】小型のネズミ捕りを投げて攻撃する（間隔0.50秒・13ダメ）。',
        chargeDesc: '【ジャンボバネ捕り】着弾時に半径2.2mへバネが弾け、ダメージ（24）と1.2秒スローを与える。',
        releaseDesc: '【いたずら屋敷 — PRANK HOUSE】周囲7mにいたずら屋敷を展開（初回15・毎秒5・最大12秒・解除後CD25秒）。罠上限8個・設置速度上昇・偽回復アイテム設置解禁・連鎖範囲拡大！',
        appearance: {
            coatColor: 0x1c1917,
            accentColor: 0xf59e0b,
            secondaryColor: 0xa855f7,
            hairColor: 0x292524,
            scaleX: 0.96,
            scaleY: 0.96,
            scaleZ: 0.96,
            outfitStyle: 'prankster_hoodie',
        },
        banter: {
            lobby: [
                {
                    dreamerLine: '「ねえトリック、新作のネズミ捕り試してみてよ！ 今回は絶対バレない自信あるんだ！」',
                    soulLine: '「そんな簡単な罠に引っかかるかよ！ ……ほら、バネの角度が3ミリ甘いんだよな。」',
                },
                {
                    dreamerLine: '「おとりの人形、僕にそっくりでしょ？ 殴ったらドカンって弾けるんだよ！」',
                    soulLine: '「はは、わざと引っかかってやったぜ。爆発のタイミングは合格点だ！」',
                },
                {
                    dreamerLine: '「相手がどっちに逃げるか……先読みして罠を置くのが最高に楽しいんだよね！」',
                    soulLine: '「読み合いで勝ってこそ本物のトリックスターだ。行くぞ！」',
                },
            ],
            start: [
                {
                    dreamerLine: '「よーし、どっきり大作戦スタート！ どこに逃げても罠だらけだよ！」',
                    soulLine: '「そんな簡単な罠に引っかかるかよ！ ……って言わせないくらい巧妙に仕掛けろよな！」',
                },
                {
                    dreamerLine: '「ほらほら、足元に気をつけないとパチンって挟まれちゃうよ〜？」',
                    soulLine: '「相手の癖を見抜くのが先決だ。心理戦、始めようぜ！」',
                },
            ],
            skill: [
                {
                    dreamerLine: '「仕掛け完了っと！ 絶対ここを通ると思ったんだよね！」',
                    soulLine: '「そんな簡単な罠に引っかかるかよ！ ……いや、意外と死角に置いたな？」',
                },
                {
                    dreamerLine: '「はい、おとり設置！ 本物はこっちでーす！」',
                    soulLine: '「偽物を殴ったらドカンだぜ！ 引っかかる顔が目に浮かぶな！」',
                },
            ],
            release: [
                {
                    dreamerLine: '「ようこそ、僕の『いたずら屋敷』へ！ 落とし穴も偽回復も全部入りだよ！」',
                    soulLine: '「おいおい、部屋ごと改造したのか！？ ま、罠だらけでワクワクしてきたぜ！」',
                },
            ],
            ult: [
                {
                    dreamerLine: '「全部の罠を繋げちゃうよ——『連鎖トラップ』、スイッチオン！！」',
                    soulLine: '「1つ踏んだら終わりだぜ！ ドミノ倒しみたいに全部まとめてパチンといこう！」',
                },
            ],
            ko: [
                {
                    dreamerLine: '「あははっ！ 見事に引っかかったね、大成功！」',
                    soulLine: '「見事な読み勝ちだ！ ……ま、俺なら見破ってたけどな！」',
                },
            ],
            defeated: [
                {
                    dreamerLine: '「うわっ、自分の罠より先にやられちゃった……！」',
                    soulLine: '「おいおい、警戒が甘すぎるぜ！ 5秒で改良版を組んでやり返そう！」',
                },
            ],
            respawn: [
                {
                    dreamerLine: '「さっきの反省を活かして、改良トラップいくよー！」',
                    soulLine: '「よし、次はもっとひねりの効いた罠で驚かせてやれ！」',
                },
            ],
        },
    },
    switch: {
        id: 'switch',
        name: 'SWITCH',
        jpName: 'スイッチ',
        codename: 'DREAMER-22',
        role: '装置設置・回路構築・条件発動',
        summary: '赤い押しボタンスイッチを愛する少年と、元からくり技師のクローン魂「リレー」のペア。7種の装置を設置して回路エディターで接続し、巨大赤ボタンと論理回路（AND/OR/NOT/DELAY）で戦場を巨大な仕掛け盤に変える。',
        personality: '「押すな」と言われるほど押したくなる好奇心旺盛な少年。リレーが苦労して組んだ精密からくりを笑顔で全起動させては怒られている。',
        affinityNote: 'クリムゾンレッド・白・メタリックシルバーに電撃シアン＆アンバーの回路発光。センサーやタイマーで条件発動する回路構築が持ち味。',
        color: '#ef4444',
        colorHex: 0xef4444,
        accentHex: 0x22d3ee,
        weapons: ['redbutton'],
        passive: {
            name: 'からくり回路網 — RELAY CIRCUIT',
            shortTag: '回路連動＆回復',
            desc: '最大6個（実験室中は8個）の装置を設置し回路接続で条件発動。回路経由で装置が発動するたび空想力+6回復＆2秒間移動速度+12%。',
        },
        normalDesc: '【スイッチ弾】小型のスイッチ型空想弾を中距離へ発射（間隔0.48秒・13ダメ）。',
        chargeDesc: '【オーバーロードパルス】貫通する高電圧パルス（23ダメ）。通過した自分の装置を遠隔起動する！',
        releaseDesc: '【からくり実験室 — CLOCKWORK LAB】周囲7mを論理回路フィールドへ変化（初回15・毎秒5・最大12秒・解除後CD25秒）。AND／OR／NOT／DELAY論理回路を切替可能＆装置上限8個！',
        appearance: {
            coatColor: 0xf8fafc,
            accentColor: 0xef4444,
            secondaryColor: 0x22d3ee,
            hairColor: 0x334155,
            scaleX: 0.97,
            scaleY: 0.98,
            scaleZ: 0.97,
            outfitStyle: 'gadget_vest',
        },
        banter: {
            lobby: [
                {
                    dreamerLine: '「リレー！ この新しい赤いボタン、押したらどうなるの！？ 押していい！？」',
                    soulLine: '「だから押すなって言っただろ！！ まだ安全リレーの調整中なんだよ！」',
                },
                {
                    dreamerLine: '「爆発装置とレーザーと電磁拘束、全部ひとつのスイッチに繋いじゃおうよ！」',
                    soulLine: '「無茶苦茶な並列回路組みやがって……しゃあない、配線の最適化は俺がやる！」',
                },
                {
                    dreamerLine: '「絶対に押すなって書かれたボタンが一番光ってるの、最高だよね！」',
                    soulLine: '「敵も味方もお前も、誰も彼も押しやがるから困るんだよ……」',
                },
            ],
            start: [
                {
                    dreamerLine: '「よーし、装置を並べてスイッチオン！ ぜんぶ同時に動かしてみよう！」',
                    soulLine: '「まずは回路設計から落ち着いて始めろ！ 勝手に押すなよ！」',
                },
                {
                    dreamerLine: '「今日のからくりもピカピカだね！ 早く押したいな〜！」',
                    soulLine: '「はぁ……だから押すなって言っただろ！ せめて敵が近づいてからにしろ！」',
                },
            ],
            skill: [
                {
                    dreamerLine: '「ここに装置をペタッと設置！ 次はどれにしようかな！」',
                    soulLine: '「設置角度よし！ ちゃんと回路を繋いでから起動しろよ！」',
                },
                {
                    dreamerLine: '「回路接続完了！ せーのっ、ポチッとな！！」',
                    soulLine: '「全装置一斉通電！？ だから押すなって言っただろ！！」',
                },
            ],
            release: [
                {
                    dreamerLine: '「ANDもORもNOTもDELAYも全部つなぐよ！ からくり実験室、起動！！」',
                    soulLine: '「論理回路フル稼働だ！ 条件が噛み合えば誰も止められんぞ！」',
                },
            ],
            ult: [
                {
                    dreamerLine: '「特大の赤いボタン、置いちゃった！ ……『絶対に押すな！』だよ！」',
                    soulLine: '「おい待て、自分で押す気か！？ だから押すなって言っただろおおお！！」',
                },
            ],
            ko: [
                {
                    dreamerLine: '「やったー！ 大爆発の大成功だね、リレー！」',
                    soulLine: '「威力は申し分ないが……少しは計画的に押してくれ！」',
                },
            ],
            defeated: [
                {
                    dreamerLine: '「うわーん、配線がショートしちゃった……！」',
                    soulLine: '「無茶な過負荷をかけるからだ！ 5秒でヒューズを交換して復帰するぞ！」',
                },
            ],
            respawn: [
                {
                    dreamerLine: '「電源復旧！ さあ、次のボタン押しに行こう！」',
                    soulLine: '「回路チェック完了だ。今度こそ完璧なタイミングで押せ！」',
                },
            ],
        },
    },
    slime: {
        id: 'slime',
        name: 'SLIME',
        jpName: 'スライム',
        codename: 'DREAMER-23',
        role: '近接・引き寄せ・拘束・トラップ',
        summary: '透明な容器に入ったスライムを大切にする少女と、自由に形を変えられる甘えん坊のクローン魂「メルト」のペア。粘着スタックで敵の足を奪い、最大12mの粘着キャッチとべたべたトラップ、巨大スライム捕食で逃がさない。',
        personality: '穏やかで優しい少女。いつも腕にむにゅっとくっついてくるメルトを可愛がっており、息の合った伸縮コンボで相手を包み込む。',
        affinityNote: '半透明のミント・ライムグリーンにパステルピンク＆シアンと透明ガラスの煌めき。罠を設置してから敵を引きずり込む戦術が極めて強力。',
        color: '#34d399',
        colorHex: 0x34d399,
        accentHex: 0xf472b6,
        weapons: ['slimejar'],
        passive: {
            name: '粘着性 — STICKINESS',
            shortTag: '粘着スロー(最大3)',
            desc: '攻撃命中ごとに敵へスライムが付着（最大3段階・5秒持続）。段階ごとに移動速度低下（-10%/-20%/-32%）。最大段階の敵に「粘着キャッチ」を当てると追加ダメージ！巨大ロボには移動＆攻撃速度低下を付与。',
        },
        normalDesc: '【スライムスラップ】スライムの腕をびよんと伸ばして前方を叩く近中距離攻撃（間隔0.48秒・15ダメ・粘着+1）。',
        chargeDesc: '【スライムハンマー】巨大なスライムハンマーを形成して地面に叩きつけ、周囲3.2mへ28ダメ＆ノックバック＋粘着+1。',
        releaseDesc: '【スライムプール — SLIME POOL】周囲7.2mを巨大なスライムの沼へ変化（初回15・毎秒5・最大12秒・解除後CD25秒）。自身移動+28%・敵移動-28%・粘着キャッチ射程15.5m・スライムの罠を強化！',
        appearance: {
            coatColor: 0xecfdf5,
            accentColor: 0x34d399,
            secondaryColor: 0xf472b6,
            hairColor: 0x34d399,
            scaleX: 0.95,
            scaleY: 0.96,
            scaleZ: 0.95,
            outfitStyle: 'slime_parka',
        },
        banter: {
            lobby: [
                {
                    dreamerLine: '「メルト、また腕にぴったりくっついてるよ？ ぷにぷにしてて気持ちいいね。」',
                    soulLine: '「むにゅ〜！（もっとくっつきたい！） 離れちゃやだよ〜！」',
                },
                {
                    dreamerLine: '「今日のスライム、透明感があってすっごくよく伸びそう！」',
                    soulLine: '「えへへ、12メートルくらいならびよーんと伸ばせるよ！ 任せて！」',
                },
                {
                    dreamerLine: '「べたべたにして動けなくしたら、優しく捕まえちゃおうね。」',
                    soulLine: '「むにゅ〜！ ぎゅーって引き寄せて、ハンマーでぽこんっだね！」',
                },
            ],
            start: [
                {
                    dreamerLine: '「容器のフタを開けるね。行こう、メルト！」',
                    soulLine: '「むにゅ〜！（もっとくっつきたい！） みんなまとめてくっつけちゃうよ〜！」',
                },
                {
                    dreamerLine: '「ぷにぷにだけど、逃がさないからね？」',
                    soulLine: '「びよーんと伸びる準備、ばっちりだよ！」',
                },
            ],
            skill: [
                {
                    dreamerLine: '「伸びて、メルト！ 粘着キャッチ！」',
                    soulLine: '「むにゅ〜！ つかまえたっ、こっちにおいで〜！」',
                },
                {
                    dreamerLine: '「足元にべたべたトラップ、ぺたっと置いておくね。」',
                    soulLine: '「踏んだら最後、1.5秒は動けないよ〜♪」',
                },
            ],
            release: [
                {
                    dreamerLine: '「あたり一面、メルトの海にしちゃおう——スライムプール！」',
                    soulLine: '「わーい！ ぷるぷるの沼だよ！ もっと遠くまで伸ばせちゃう！」',
                },
            ],
            ult: [
                {
                    dreamerLine: '「大きく膨らんで、ぜんぶ包み込もう——『スライム捕食』！」',
                    soulLine: '「むにゅにゅ〜っ！ 吸い込んで……せーのっ、パチンッ！！」',
                },
            ],
            ko: [
                {
                    dreamerLine: '「きれいに捕まえられたね、えらいよメルト♪」',
                    soulLine: '「むにゅ〜！（もっとくっつきたい！） なでなでして〜！」',
                },
            ],
            defeated: [
                {
                    dreamerLine: '「きゃっ、スライムが飛び散っちゃった……！」',
                    soulLine: '「うにゅぅ……5秒で元のかたちに集まり直すよぉ！」',
                },
            ],
            respawn: [
                {
                    dreamerLine: '「メルトも容器に戻ったね。もう一回いこう！」',
                    soulLine: '「ぷるんと復活！ 今度はもっとぴったりくっつくよ！」',
                },
            ],
        },
    },
    card_maker: {
        id: 'card_maker',
        name: 'CARD MAKER',
        jpName: 'カードメーカー',
        codename: 'DREAMER-24',
        role: '自由な能力制作・カード発動',
        summary: '白紙のカードとペンで自分だけの能力をデザインして戦うクリエイターと、元カードゲーム開発者のクローン魂「ルール」のペア。カード制作エディターでオリジナルカードを設計・保存・共有し、新カードパックで連続コンボを叩き込む。',
        personality: '「こんな最強カード思いついた！」と目を輝かせる自由奔放な発明家。バランス崩壊カードを量産してはルールに即座にナーフ修正されている。',
        affinityNote: 'インディゴ・クリーム・ゴールドインクのクリエイター装束。制作したカードは試合後も保存＆カードコードで共有でき、DUELISTのデッキにもスペルカードとして登録可能！',
        color: '#6366f1',
        colorHex: 0x6366f1,
        accentHex: 0xf59e0b,
        weapons: ['blankcards'],
        passive: {
            name: 'カード制作 — CARD CRAFT',
            shortTag: '制作Pt＆カード保存',
            desc: '敵への攻撃命中で制作ポイント（0〜100）を獲得。制作ポイントを消費してバランス自動査定済みのオリジナルカードを制作・保存・共有できる！',
        },
        normalDesc: '【白紙カード投げ】鋭い白紙のカードを中距離へ飛ばす（間隔0.48秒・13ダメ・制作Pt+12）。',
        chargeDesc: '【試作品 — PROTOTYPE】制作途中のカードから不安定な空想エネルギー（25ダメ＋ランダム属性効果）を放つ。',
        releaseDesc: '【カード開発室 — CARD STUDIO】周囲7mをカード開発室へ変化（初回15・毎秒5・最大12秒・解除後CD25秒）。追加効果を最大2種類まで組み合わせ可能＆制作ポイント獲得効率2倍！',
        appearance: {
            coatColor: 0x312e81,
            accentColor: 0x6366f1,
            secondaryColor: 0xf59e0b,
            hairColor: 0x1e1b4b,
            scaleX: 0.96,
            scaleY: 0.98,
            scaleZ: 0.96,
            outfitStyle: 'designer_apron',
        },
        banter: {
            lobby: [
                {
                    dreamerLine: '「ねえルール！ コスト1で攻撃力999のオリジナルカード描いたんだけど！」',
                    soulLine: '「そのカード、強すぎるから修正しようか。まずはコストとダメージを常識の範囲に収めろ！」',
                },
                {
                    dreamerLine: '「炎属性の追尾弾に引き寄せと回復を付けたら最強じゃない！？」',
                    soulLine: '「カード開発室なら複数効果も許してやる。……ちゃんとテストプレイしてからな！」',
                },
                {
                    dreamerLine: '「白紙のカードとペンさえあれば、どんな戦術だって描けるんだ！」',
                    soulLine: '「創造力は満点だ。バランス調整は俺が引き受けてやるよ。」',
                },
            ],
            start: [
                {
                    dreamerLine: '「新しいデッキコンセプト、実戦テスト開始だよ！」',
                    soulLine: '「そのカード、強すぎるから修正しようか。……まずは制作ポイントを集めろ！」',
                },
                {
                    dreamerLine: '「まずは白紙カードで相手を観察して、特効カードを作っちゃおう！」',
                    soulLine: '「よし、環境メタに合わせた構築を見せてみろ！」',
                },
            ],
            skill: [
                {
                    dreamerLine: '「オリジナルカード完成！ これぞ僕だけの最強デザイン！」',
                    soulLine: '「そのカード、強すぎるから修正しようか。……まあ、コスト相応に調整しておいたぞ！」',
                },
                {
                    dreamerLine: '「自作カード発動！ テキスト通りの効果、食らってみな！」',
                    soulLine: '「効果処理確認よし！ 綺麗にコンボが通ったな！」',
                },
            ],
            release: [
                {
                    dreamerLine: '「ここからは特別仕様——『カード開発室』オープン！！」',
                    soulLine: '「複数能力の特殊カード解禁だ！ ……大会では禁止カードになるぞこれ！」',
                },
            ],
            ult: [
                {
                    dreamerLine: '「ぜんぶ詰め込んだよ——『新カードパック』、開封スタート！！」',
                    soulLine: '「最大5枚連続コンボだと！？ 威力は調整しておいたが……派手でヨシ！」',
                },
            ],
            ko: [
                {
                    dreamerLine: '「やったー！ 新作カード、採用決定だねルール！」',
                    soulLine: '「強すぎたな……試合後に下方修正パッチを当てておくぞ。」',
                },
            ],
            defeated: [
                {
                    dreamerLine: '「うわーん、テストプレイでボツになっちゃった……！」',
                    soulLine: '「弱点が見つかって良かったじゃないか。5秒で上方修正して復帰するぞ！」',
                },
            ],
            respawn: [
                {
                    dreamerLine: '「ver.2.0のカード案できたよ！ さあリベンジ！」',
                    soulLine: '「調整完了だ。今度こそ完璧なバランスで押し切れ！」',
                },
            ],
        },
    },
    duelist: {
        id: 'duelist',
        name: 'DUELIST',
        jpName: 'デュエリスト',
        codename: 'DREAMER-25',
        role: 'モンスター召喚・デッキ構築・マナ管理',
        summary: '自分だけの16枚デッキ（最大2枚制限）と最大10のマナを操り、8種のモンスター・CARD MAKERのスペルカード・伝説の切り札を召喚するカードバトラーと、不屈のクローン魂「ドロー」のペア。DUEL FIELDで融合＆進化召喚を繰り出す。',
        personality: 'どんなピンチでも逆転のトップドローを信じ続ける熱いデュエリスト。モンスターたちを仲間として大切に扱う。',
        affinityNote: 'ロイヤルゴールド・ディープネイビー・クリムゾンのデュエリストコート。試合前のデッキ構築でCARD MAKERの自作カードをスペルカードとして組み込める！',
        color: '#eab308',
        colorHex: 0xeab308,
        accentHex: 0xdc2626,
        weapons: ['deckcase'],
        passive: {
            name: 'デッキ＆マナ — DECK & MANA',
            shortTag: 'マナ管理＆5枚手札',
            desc: '最大マナ10（時間経過回復）・最大手札5枚・16枚デッキ。通常時最大4体（DUEL FIELD中6体）までモンスターを召喚でき、スペルカードも発動可能！',
        },
        normalDesc: '【カードエネルギー弾】カードから小さな空想エネルギー弾を発射（間隔0.48秒・13ダメ）。',
        chargeDesc: '【生贄 — SACRIFICE】自分の召喚モンスター1体を消費して超強力な貫通空想弾（36ダメ＋マナ+2）を放つ！召喚物がいない時は通常のチャージ弾を発射。',
        releaseDesc: '【DUEL FIELD】周囲7.5mをカードゲームフィールドへ変化（初回15・毎秒5・最大12秒・解除後CD25秒）。マナ回復速度上昇・召喚上限6体・融合召喚＆進化召喚が解禁！',
        appearance: {
            coatColor: 0x1e1b4b,
            accentColor: 0xeab308,
            secondaryColor: 0xdc2626,
            hairColor: 0x0f172a,
            scaleX: 0.98,
            scaleY: 1.02,
            scaleZ: 0.98,
            outfitStyle: 'duelist_coat',
        },
        banter: {
            lobby: [
                {
                    dreamerLine: '「16枚のデッキ構築は完璧だ。マナの巡りも最高、行こうドロー！」',
                    soulLine: '「おう！ どんな逆境でも、俺たちのデッキは必ず応えてくれるぜ！」',
                },
                {
                    dreamerLine: '「スライムで盤面を繋いで、マナが溜まったらドラゴン召喚だ！」',
                    soulLine: '「ヒーラーやゴーレムも忘れんなよ！ 状況に応じた手札選びが勝負の鍵だ！」',
                },
                {
                    dreamerLine: '「切り札を引いた時の高揚感……これがカードバトルの醍醐味だよな！」',
                    soulLine: '「まだ負けてない！ 次のドローがある！ いつだって全力で行くぜ！」',
                },
            ],
            start: [
                {
                    dreamerLine: '「デュエル開始！ 手札よし、マナチャージ開始！」',
                    soulLine: '「さあ、最高の初手を決めてやろうぜ！」',
                },
                {
                    dreamerLine: '「俺のターンだ！ モンスターたち、力を貸してくれ！」',
                    soulLine: '「まだ負けてない！ 次のドローがある！ ガンガン展開しようぜ！」',
                },
            ],
            skill: [
                {
                    dreamerLine: '「俺のターン——ドロー！！ この1枚に賭ける！」',
                    soulLine: '「いい引きだ！ マナも乗ってきたぜ！」',
                },
                {
                    dreamerLine: '「マナ消費——モンスター召喚！ 戦場へ出ろ！」',
                    soulLine: '「ナイス盤面展開だ！ そのまま押し切れ！」',
                },
            ],
            release: [
                {
                    dreamerLine: '「フィールド魔法発動——『DUEL FIELD』展開！！」',
                    soulLine: '「マナ回復爆上がりだ！ 融合・進化召喚で一気に決めようぜ！」',
                },
            ],
            ult: [
                {
                    dreamerLine: '「これが俺のデッキの頂点——『切り札召喚』、降臨せよ！！」',
                    soulLine: '「伝説級モンスター降臨だ！！ 逆転の切り札、見せてやれ！」',
                },
            ],
            ko: [
                {
                    dreamerLine: '「チェックメイト！ 俺たちのデッキの勝利だ！」',
                    soulLine: '「完璧なプレイングだったぜ！ 次のマッチも勝とう！」',
                },
            ],
            defeated: [
                {
                    dreamerLine: '「くっ……ライフが尽きたか……！」',
                    soulLine: '「まだ負けてない！ 次のドローがある！ 5秒後に逆転だ！」',
                },
            ],
            respawn: [
                {
                    dreamerLine: '「デッキをシャッフルし直した！ ここから逆転劇の始まりだ！」',
                    soulLine: '「まだ負けてない！ 次のドローがある！ 行くぞ！」',
                },
            ],
        },
    },
};
function getCharacterPrimaryWeapon(charId) {
    return exports.CHARACTERS[charId].weapons[0];
}

},
"src/data/mapCityCrossing.ts":function(module,exports,require){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CITY_CROSSING_OBSTACLES = exports.CITY_CROSSING_SPAWNS = exports.ARENA_HALF_SIZE = void 0;
exports.ARENA_HALF_SIZE = 30; // 60x60 playable urban intersection
/**
 * CITY CROSSING — Stylized modern Japanese urban intersection
 * Central 4-way road (width 16 along X and Z), crosswalks around center,
 * 4 raised sidewalk plazas in the corners with low-poly buildings, vending machines,
 * planters, and traffic light poles.
 */
exports.CITY_CROSSING_SPAWNS = [
    { x: 0, z: 10 }, // Player spawn: south crosswalk looking north toward center intersection
    { x: 0, z: -12 },
    { x: 12, z: 0 },
    { x: -12, z: 0 },
    { x: 15, z: 15 },
    { x: -15, z: -15 },
    { x: 15, z: -15 },
    { x: -15, z: 15 },
];
exports.CITY_CROSSING_OBSTACLES = [
    // 4 Corner Low-Poly Urban Buildings (outer corners of sidewalks, leaving wide combat lanes)
    { id: 'bldg_nw', kind: 'building', x: -22.5, z: -22.5, w: 11, d: 11, h: 14, color: 0x262b3d, accentColor: 0x7c3aed },
    { id: 'bldg_ne', kind: 'building', x: 22.5, z: -22.5, w: 11, d: 11, h: 16, color: 0x22293b, accentColor: 0x38bdf8 },
    { id: 'bldg_sw', kind: 'building', x: -22.5, z: 22.5, w: 11, d: 11, h: 13, color: 0x282d40, accentColor: 0x6366f1 },
    { id: 'bldg_se', kind: 'building', x: 22.5, z: 22.5, w: 11, d: 11, h: 15, color: 0x242938, accentColor: 0xa855f7 },
    // Mid-sidewalk urban cover blocks (vending machines & concrete planters)
    { id: 'vend_nw', kind: 'vending', x: -13.5, z: -17.5, w: 2.2, d: 1.4, h: 2.8, color: 0xe2e8f0, accentColor: 0x38bdf8 },
    { id: 'vend_ne', kind: 'vending', x: 17.5, z: -13.5, w: 1.4, d: 2.2, h: 2.8, color: 0xe2e8f0, accentColor: 0xf43f5e },
    { id: 'vend_sw', kind: 'vending', x: -17.5, z: 13.5, w: 1.4, d: 2.2, h: 2.8, color: 0xe2e8f0, accentColor: 0xa855f7 },
    { id: 'vend_se', kind: 'vending', x: 13.5, z: 17.5, w: 2.2, d: 1.4, h: 2.8, color: 0xe2e8f0, accentColor: 0xfbbf24 },
    // Street planters providing tactical cover near intersection approaches
    { id: 'planter_nw', kind: 'planter', x: -12.0, z: -12.0, w: 3.0, d: 3.0, h: 1.3, color: 0x475569, accentColor: 0x34d399 },
    { id: 'planter_ne', kind: 'planter', x: 12.0, z: -12.0, w: 3.0, d: 3.0, h: 1.3, color: 0x475569, accentColor: 0x34d399 },
    { id: 'planter_sw', kind: 'planter', x: -12.0, z: 12.0, w: 3.0, d: 3.0, h: 1.3, color: 0x475569, accentColor: 0x34d399 },
    { id: 'planter_se', kind: 'planter', x: 12.0, z: 12.0, w: 3.0, d: 3.0, h: 1.3, color: 0x475569, accentColor: 0x34d399 },
    // 4 Traffic Light Poles at intersection corners
    { id: 'pole_nw', kind: 'traffic_pole', x: -9.2, z: -9.2, w: 0.7, d: 0.7, h: 6.2, color: 0x94a3b8, accentColor: 0xef4444 },
    { id: 'pole_ne', kind: 'traffic_pole', x: 9.2, z: -9.2, w: 0.7, d: 0.7, h: 6.2, color: 0x94a3b8, accentColor: 0x22c55e },
    { id: 'pole_sw', kind: 'traffic_pole', x: -9.2, z: 9.2, w: 0.7, d: 0.7, h: 6.2, color: 0x94a3b8, accentColor: 0x22c55e },
    { id: 'pole_se', kind: 'traffic_pole', x: 9.2, z: 9.2, w: 0.7, d: 0.7, h: 6.2, color: 0x94a3b8, accentColor: 0xef4444 },
    // Tactical urban road medians & crosswalk cover planters (break up 60m open sightlines & create melee approach routes)
    { id: 'planter_road_n', kind: 'planter', x: -3.2, z: -18.0, w: 3.0, d: 2.2, h: 1.4, color: 0x475569, accentColor: 0x34d399 },
    { id: 'planter_road_s', kind: 'planter', x: 3.2, z: 18.0, w: 3.0, d: 2.2, h: 1.4, color: 0x475569, accentColor: 0x34d399 },
    { id: 'planter_road_e', kind: 'planter', x: 18.0, z: -3.2, w: 2.2, d: 3.0, h: 1.4, color: 0x475569, accentColor: 0x34d399 },
    { id: 'planter_road_w', kind: 'planter', x: -18.0, z: 3.2, w: 2.2, d: 3.0, h: 1.4, color: 0x475569, accentColor: 0x34d399 },
    { id: 'planter_cross_nw', kind: 'planter', x: -5.2, z: -5.2, w: 2.4, d: 2.4, h: 1.35, color: 0x475569, accentColor: 0x38bdf8 },
    { id: 'planter_cross_se', kind: 'planter', x: 5.2, z: 5.2, w: 2.4, d: 2.4, h: 1.35, color: 0x475569, accentColor: 0xa855f7 },
];

},
"src/data/cardAndDeckSystem.ts":function(module,exports,require){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DUELIST_FUSION_RECIPES = exports.DUELIST_LEGEND_META = exports.DUELIST_LEGEND_LIST = exports.DUELIST_MONSTER_META = exports.DUELIST_MONSTER_LIST = exports.CARD_ELEMENT_CSS = exports.CARD_ELEMENT_HEX = exports.CARD_TRIGGER_LABELS = exports.CARD_EFFECT_LABELS = exports.CARD_ELEMENT_LABELS = exports.CARD_METHOD_LABELS = exports.CARD_TRIGGERS = exports.CARD_EFFECTS = exports.CARD_ELEMENTS = exports.CARD_METHODS = void 0;
exports.sanitizeCardText = sanitizeCardText;
exports.defaultCardName = defaultCardName;
exports.getCardArtIcon = getCardArtIcon;
exports.calculateCardBalance = calculateCardBalance;
exports.validateAndNormalizeCard = validateAndNormalizeCard;
exports.encodeCardCode = encodeCardCode;
exports.decodeCardCode = decodeCardCode;
exports.getDuelistFusionMeta = getDuelistFusionMeta;
exports.createDefaultDuelistDeck = createDefaultDuelistDeck;
exports.getDeckEntryKey = getDeckEntryKey;
exports.getDeckEntryCost = getDeckEntryCost;
exports.getDeckEntryName = getDeckEntryName;
exports.sanitizeDuelistDeck = sanitizeDuelistDeck;
exports.CARD_METHODS = ['line', 'homing', 'aoe', 'trap'];
exports.CARD_ELEMENTS = ['fire', 'water', 'electric', 'ice', 'none'];
exports.CARD_EFFECTS = ['heal', 'slow', 'pull', 'knockback'];
exports.CARD_TRIGGERS = ['instant', 'delay', 'proximity'];
exports.CARD_METHOD_LABELS = {
    line: '直線弾',
    homing: '追尾弾',
    aoe: '範囲攻撃',
    trap: 'トラップ',
};
exports.CARD_ELEMENT_LABELS = {
    fire: '炎',
    water: '水',
    electric: '電気',
    ice: '氷',
    none: '無属性',
};
exports.CARD_EFFECT_LABELS = {
    heal: '回復',
    slow: '減速',
    pull: '引き寄せ',
    knockback: 'ノックバック',
};
exports.CARD_TRIGGER_LABELS = {
    instant: '即時',
    delay: '時間差',
    proximity: '敵の接近',
};
exports.CARD_ELEMENT_HEX = {
    fire: 0xef4444,
    water: 0x38bdf8,
    electric: 0xfacc15,
    ice: 0x67e8f9,
    none: 0x818cf8,
};
exports.CARD_ELEMENT_CSS = {
    fire: '#ef4444',
    water: '#38bdf8',
    electric: '#facc15',
    ice: '#67e8f9',
    none: '#818cf8',
};
function sanitizeCardText(raw, maxLen, fallback) {
    const cleaned = String(raw ?? '')
        .replace(/[<>{}[\]`$\\]/g, '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, maxLen);
    return cleaned || fallback;
}
function defaultCardName(method, element, effect) {
    const eShort = {
        fire: '紅蓮',
        water: '蒼波',
        electric: '迅雷',
        ice: '氷結',
        none: '無色',
    };
    const mShort = {
        line: 'ショット',
        homing: 'チェイサー',
        aoe: 'バースト',
        trap: 'トラップ',
    };
    const fShort = {
        heal: '癒',
        slow: '縛',
        pull: '引',
        knockback: '衝',
    };
    return `${eShort[element]}${mShort[method]}・${fShort[effect]}`;
}
function getCardArtIcon(method, element) {
    const eIcon = {
        fire: '🔥',
        water: '💧',
        electric: '⚡',
        ice: '❄️',
        none: '✦',
    };
    const mIcon = {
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
function calculateCardBalance(method, element, effect, trigger, secondaryEffect, craftPointBonus = 0, isStudioSpecial = false) {
    const methodPower = {
        line: 20,
        homing: 17,
        aoe: 22,
        trap: 21,
    };
    const methodCost = {
        line: 1.5,
        homing: 2.2,
        aoe: 2.5,
        trap: 2.0,
    };
    const elemPower = {
        fire: 2,
        water: 1,
        electric: 1,
        ice: 0,
        none: 0,
    };
    const elemCost = {
        fire: 0.6,
        water: 0.4,
        electric: 0.5,
        ice: 0.5,
        none: 0.0,
    };
    const effectCost = {
        heal: 1.2,
        slow: 0.8,
        pull: 1.3,
        knockback: 0.8,
    };
    const triggerPower = {
        instant: 0,
        delay: 3,
        proximity: 2,
    };
    const triggerCost = {
        instant: 0.6,
        delay: 0.2,
        proximity: 0.3,
    };
    const hasSecond = Boolean(secondaryEffect && secondaryEffect !== effect && isStudioSpecial);
    const clampedBonus = Math.max(0, Math.min(6, Math.round((craftPointBonus / 100) * 6)));
    const rawPower = methodPower[method] +
        elemPower[element] +
        triggerPower[trigger] +
        clampedBonus +
        (hasSecond ? 2 : 0);
    // Strict anti-instant-kill cap [12..32]
    const power = Math.max(12, Math.min(32, Math.round(rawPower)));
    const rawCost = methodCost[method] +
        elemCost[element] +
        effectCost[effect] +
        triggerCost[trigger] +
        (hasSecond && secondaryEffect ? effectCost[secondaryEffect] + 0.6 : 0) +
        (power >= 26 ? 0.8 : 0);
    // Strict anti-zero-cost cap [2..7]
    const cost = Math.max(2, Math.min(7, Math.round(rawCost)));
    const craftPoints = Math.max(12, Math.min(45, Math.round(10 + cost * 4.5 + (hasSecond ? 6 : 0))));
    const healAmount = effect === 'heal' || (hasSecond && secondaryEffect === 'heal') ? Math.min(12, 8 + Math.floor(cost * 0.6)) : 0;
    return {
        power,
        cost,
        craftPoints,
        healAmount,
        valid: true,
        note: hasSecond ? '開発室2重効果・バランス検証済' : 'バランス検証済',
    };
}
function validateAndNormalizeCard(input, craftPointBonus = 0) {
    const method = exports.CARD_METHODS.includes(input.method)
        ? input.method
        : 'line';
    const element = exports.CARD_ELEMENTS.includes(input.element)
        ? input.element
        : 'none';
    const effect = exports.CARD_EFFECTS.includes(input.effect)
        ? input.effect
        : 'knockback';
    const trigger = exports.CARD_TRIGGERS.includes(input.trigger)
        ? input.trigger
        : 'instant';
    const isStudioSpecial = Boolean(input.isStudioSpecial);
    const rawSec = input.secondaryEffect;
    const secondaryEffect = isStudioSpecial && rawSec && exports.CARD_EFFECTS.includes(rawSec) && rawSec !== effect ? rawSec : undefined;
    const bal = calculateCardBalance(method, element, effect, trigger, secondaryEffect, craftPointBonus, isStudioSpecial);
    const name = sanitizeCardText(input.name ?? '', 18, defaultCardName(method, element, effect));
    const author = sanitizeCardText(input.author ?? '', 14, 'PLAYER');
    const id = sanitizeCardText(input.id ?? '', 32, `card_${Date.now().toString(36)}_${Math.floor(Math.random() * 9999)}`);
    const card = {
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
function fnv1a32(str) {
    let hash = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
        hash ^= str.charCodeAt(i);
        hash = Math.imul(hash, 0x01000193);
    }
    return ((hash >>> 0) % 0xffff).toString(36).toUpperCase().padStart(3, '0');
}
function toBase64Url(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    for (let i = 0; i < bytes.length; i++)
        bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function fromBase64Url(b64) {
    const padded = b64.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64.length + 3) % 4);
    const bin = atob(padded);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++)
        bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
}
/**
 * Encodes a CraftedCardDef as a safe, structured, checksummed Card Code (PV4-...).
 * Contains only declarative attributes — never executable code.
 */
function encodeCardCode(card) {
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
function decodeCardCode(rawCode) {
    try {
        const trimmed = String(rawCode ?? '').trim();
        if (!trimmed.startsWith('PV4-') || trimmed.length > 420)
            return null;
        const parts = trimmed.split('-');
        if (parts.length < 3)
            return null;
        const sig = parts[1];
        const encoded = parts.slice(2).join('-');
        if (fnv1a32(encoded) !== sig)
            return null;
        const parsed = JSON.parse(fromBase64Url(encoded));
        if (!parsed || typeof parsed !== 'object' || parsed.v !== 4)
            return null;
        return validateAndNormalizeCard({
            id: `imp_${Date.now().toString(36)}_${Math.floor(Math.random() * 999)}`,
            name: typeof parsed.n === 'string' ? parsed.n : undefined,
            author: typeof parsed.a === 'string' ? parsed.a : 'GUEST',
            method: parsed.m,
            element: parsed.e,
            effect: parsed.f,
            secondaryEffect: parsed.f2 ?? undefined,
            trigger: parsed.t,
            isStudioSpecial: parsed.s === 1,
        });
    }
    catch {
        return null;
    }
}
exports.DUELIST_MONSTER_LIST = [
    'slime',
    'mage',
    'healer',
    'mimic',
    'golem',
    'assassin',
    'mech_knight',
    'dragon',
];
exports.DUELIST_MONSTER_META = {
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
exports.DUELIST_LEGEND_LIST = ['omega_dragon', 'aegis_titan', 'phantom_emperor'];
exports.DUELIST_LEGEND_META = {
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
exports.DUELIST_FUSION_RECIPES = [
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
function getDuelistFusionMeta(kind) {
    return exports.DUELIST_FUSION_RECIPES.find((r) => r.kind === kind) ?? exports.DUELIST_FUSION_RECIPES[0];
}
function createDefaultDuelistDeck() {
    const cards = [];
    for (const m of exports.DUELIST_MONSTER_LIST) {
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
function getDeckEntryKey(entry) {
    return entry.kind === 'monster' ? `m:${entry.monster}` : `s:${entry.cardId}`;
}
function getDeckEntryCost(entry) {
    return entry.kind === 'monster' ? exports.DUELIST_MONSTER_META[entry.monster].cost : entry.card.cost;
}
function getDeckEntryName(entry) {
    return entry.kind === 'monster' ? exports.DUELIST_MONSTER_META[entry.monster].name : entry.card.name;
}
/**
 * Validates and normalizes a SavedDuelistDeck:
 * - Exactly 16 cards
 * - Max 2 copies of any card (monster or custom spell)
 * - Every embedded custom spell card is passed through validateAndNormalizeCard
 */
function sanitizeDuelistDeck(raw) {
    const def = createDefaultDuelistDeck();
    const id = sanitizeCardText(raw.id ?? '', 36, `deck_${Date.now().toString(36)}`);
    const name = sanitizeCardText(raw.name ?? '', 20, 'カスタムデッキ');
    const legend = exports.DUELIST_LEGEND_LIST.includes(raw.legend)
        ? raw.legend
        : 'omega_dragon';
    const counts = new Map();
    const validCards = [];
    if (Array.isArray(raw.cards)) {
        for (const c of raw.cards) {
            if (validCards.length >= 16)
                break;
            if (!c || typeof c !== 'object')
                continue;
            if (c.kind === 'monster' && exports.DUELIST_MONSTER_LIST.includes(c.monster)) {
                const key = `m:${c.monster}`;
                const cnt = counts.get(key) ?? 0;
                if (cnt < 2) {
                    counts.set(key, cnt + 1);
                    validCards.push({ kind: 'monster', monster: c.monster });
                }
            }
            else if (c.kind === 'spell' && c.card && typeof c.card === 'object') {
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
        if (validCards.length >= 16)
            break;
        const key = getDeckEntryKey(fallback);
        const cnt = counts.get(key) ?? 0;
        if (cnt < 2) {
            counts.set(key, cnt + 1);
            validCards.push(fallback);
        }
    }
    return { id, name, legend, cards: validCards };
}

},
"src/ai/cpuController.ts":function(module,exports,require){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CpuController = void 0;
const weapons_1 = require("src/data/weapons.ts");
const mapCityCrossing_1 = require("src/data/mapCityCrossing.ts");
const DIFF_CONFIG = {
    easy: { reaction: 0.45, skillRate: 0.25, dodgeRate: 0.18, aimJitter: 0.26 },
    normal: { reaction: 0.24, skillRate: 0.52, dodgeRate: 0.42, aimJitter: 0.13 },
    hard: { reaction: 0.14, skillRate: 0.78, dodgeRate: 0.68, aimJitter: 0.06 },
    expert: { reaction: 0.07, skillRate: 0.94, dodgeRate: 0.88, aimJitter: 0.02 },
};
class CpuController {
    memory = new Map();
    difficulty = 'normal';
    reset() {
        this.memory.clear();
    }
    computeInput(sim, f, dt) {
        const out = {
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
        };
        if (!f.alive)
            return out;
        if (f.cpuBehavior === 'passive')
            return out;
        const isStationary = f.cpuBehavior === 'stationary_attack';
        let mem = this.memory.get(f.id);
        if (!mem) {
            mem = {
                strafeSign: Math.random() < 0.5 ? 1 : -1,
                strafeTimer: 1.5 + Math.random() * 2,
                decisionTimer: Math.random() * 0.2,
                targetId: null,
                wantCharge: false,
                switchTimer: 9 + Math.random() * 10,
                lastX: f.x,
                lastZ: f.z,
                stuckTimer: 0,
            };
            this.memory.set(f.id, mem);
        }
        // Track stuck state so CPUs smoothly detour around cover (mobile CPUs only)
        if (!isStationary) {
            const movedDist = Math.hypot(f.x - mem.lastX, f.z - mem.lastZ);
            if (movedDist < 0.35 * dt) {
                mem.stuckTimer += dt;
                if (mem.stuckTimer > 0.45) {
                    mem.strafeSign = -mem.strafeSign;
                    mem.strafeTimer = 1.4;
                    mem.stuckTimer = 0;
                }
            }
            else {
                mem.stuckTimer = Math.max(0, mem.stuckTimer - dt * 2);
            }
        }
        mem.lastX = f.x;
        mem.lastZ = f.z;
        const cfg = DIFF_CONFIG[this.difficulty];
        mem.strafeTimer -= dt;
        mem.decisionTimer -= dt;
        mem.switchTimer -= dt;
        if (mem.strafeTimer <= 0) {
            mem.strafeSign = -mem.strafeSign;
            mem.strafeTimer = 1.2 + Math.random() * 2.2;
        }
        // Occasional tactical weapon switch (only for future multi-weapon characters)
        if (f.weapons.length > 1 && mem.switchTimer <= 0 && f.switchCooldown <= 0) {
            out.switchSlot = (f.activeSlot + 1) % f.weapons.length;
            mem.switchTimer = 12 + Math.random() * 12;
        }
        // Find best target (nearest alive enemy fighter, or a nearby enemy UNKNOWN separated soul)
        let target = null;
        let bestScore = Infinity;
        for (const other of sim.fighters) {
            if (!other.alive || other.id === f.id || other.team === f.team)
                continue;
            const dist = Math.hypot(other.x - f.x, other.z - f.z);
            const hpWeight = (other.hp / other.maxHp) * 5;
            const score = dist + hpWeight;
            if (score < bestScore) {
                bestScore = score;
                target = other;
            }
        }
        for (const s of sim.summons) {
            if (s.kind !== 'unknown_soul' || s.ownerId === f.id || s.hp <= 0)
                continue;
            const sOwner = sim.fighters.find((ft) => ft.id === s.ownerId);
            if (sOwner && sOwner.team === f.team)
                continue;
            const dist = Math.hypot(s.x - f.x, s.z - f.z);
            if (dist <= 10.5) {
                const score = dist + (s.hp / Math.max(1, s.maxHp)) * 3.5;
                if (score < bestScore) {
                    bestScore = score;
                    target = s;
                }
            }
        }
        // Special Resonance 「ゲーム実況 — LET'S PLAY」 ally CPU cooperation
        if (!isStationary && f.characterId === 'editor') {
            const allyGameWorld = sim.zones.find((z) => {
                if (z.kind !== 'prog_game_world')
                    return false;
                const zOwner = sim.fighters.find((ft) => ft.id === z.ownerId);
                return Boolean(zOwner && zOwner.team === f.team);
            });
            if (allyGameWorld) {
                const dZone = Math.hypot(allyGameWorld.x - f.x, allyGameWorld.z - f.z);
                if (dZone > allyGameWorld.radius * 0.72) {
                    out.moveX = (allyGameWorld.x - f.x) / (dZone || 1);
                    out.moveZ = (allyGameWorld.z - f.z) / (dZone || 1);
                    out.aimX = out.moveX;
                    out.aimZ = out.moveZ;
                    return out;
                }
            }
        }
        else if (f.characterId === 'programmer' && f.ultGauge >= 100) {
            const hasAllyEditor = sim.fighters.some((ft) => ft.alive && ft.team === f.team && ft.characterId === 'editor');
            const hasActiveWorld = sim.zones.some((z) => z.ownerId === f.id && z.kind === 'prog_game_world');
            if (hasAllyEditor && !hasActiveWorld && target && Math.hypot(target.x - f.x, target.z - f.z) < 15.0) {
                out.ultPressed = true;
            }
        }
        if (!target)
            return out;
        const dx = target.x - f.x;
        const dz = target.z - f.z;
        const dist = Math.hypot(dx, dz) || 0.001;
        const dirX = dx / dist;
        const dirZ = dz / dist;
        // Aim with difficulty-based precision (TAIL FEINT decoy briefly disrupts enemy auto-aim)
        const decoyJitter = f.cattiaDecoyTimer > 0 ? Math.sin(sim.elapsed * 19.0 + f.z) * 0.72 : 0;
        const jitter = Math.sin(sim.elapsed * 3.7 + f.x) * cfg.aimJitter + decoyJitter;
        const baseAng = Math.atan2(dirZ, dirX) + jitter;
        out.aimX = Math.cos(baseAng);
        out.aimZ = Math.sin(baseAng);
        const wDef = weapons_1.WEAPONS[f.weaponId];
        const pref = wDef.combat.preferredRange;
        const lowHp = f.hp < f.maxHp * 0.28;
        // Movement: approach, kite/retreat, or strafe (skipped entirely for stationary_attack CPUs)
        if (!isStationary) {
            let moveX = 0;
            let moveZ = 0;
            if (lowHp && dist < 11) {
                // Tactical retreat when low HP
                moveX -= dirX * 0.9;
                moveZ -= dirZ * 0.9;
            }
            else if (dist > pref + 1.5) {
                moveX += dirX;
                moveZ += dirZ;
            }
            else if (dist < pref - 2.4 && pref > 6) {
                moveX -= dirX * 0.7;
                moveZ -= dirZ * 0.7;
            }
            // Strafe perpendicular to target
            moveX += -dirZ * mem.strafeSign * 0.65;
            moveZ += dirX * mem.strafeSign * 0.65;
            // Obstacle avoidance steering with tangential slide so CPUs smoothly detour around cover planters
            for (const ob of mapCityCrossing_1.CITY_CROSSING_OBSTACLES) {
                const ox = f.x - ob.x;
                const oz = f.z - ob.z;
                const avoidR = Math.max(ob.w, ob.d) * 0.5 + 2.1;
                const od = Math.hypot(ox, oz);
                if (od < avoidR && od > 0.01) {
                    const push = (avoidR - od) / avoidR;
                    const nx = ox / od;
                    const nz = oz / od;
                    moveX += nx * push * 2.1 + -nz * mem.strafeSign * push * 1.1;
                    moveZ += nz * push * 2.1 + nx * mem.strafeSign * push * 1.1;
                }
            }
            // Keep away from arena edges
            if (Math.abs(f.x) > 25)
                moveX -= Math.sign(f.x) * 1.2;
            if (Math.abs(f.z) > 25)
                moveZ -= Math.sign(f.z) * 1.2;
            const mLen = Math.hypot(moveX, moveZ);
            if (mLen > 0.01) {
                out.moveX = moveX / mLen;
                out.moveZ = moveZ / mLen;
            }
        }
        // Incoming projectile dodge / guard / universal parry check (imperfect timing by design)
        let incomingThreat = false;
        let incomingUnparryable = false;
        for (const p of sim.projectiles) {
            if (p.ownerId === f.id)
                continue;
            const pd = Math.hypot(p.x - f.x, p.z - f.z);
            if (pd < 5.8) {
                const dot = (f.x - p.x) * p.vx + (f.z - p.z) * p.vz;
                if (dot > 0) {
                    incomingThreat = true;
                    if (p.unparryable)
                        incomingUnparryable = true;
                    break;
                }
            }
        }
        if (!isStationary && incomingThreat && Math.random() < cfg.dodgeRate * dt * 8) {
            if (!incomingUnparryable &&
                f.universalParryCooldown <= 0 &&
                Math.random() < (this.difficulty === 'expert' ? 0.42 : this.difficulty === 'hard' ? 0.30 : 0.18)) {
                out.parryPressed = true;
            }
            else if (f.weaponId === 'umbrella' && f.skill1Cooldown <= 0 && f.imagination >= wDef.combat.skill1Imagination) {
                out.skill1Pressed = true;
            }
            else if (f.dashCooldown <= 0) {
                out.dashPressed = true;
            }
        }
        // Combat decisions
        if (mem.decisionTimer <= 0) {
            mem.decisionTimer = cfg.reaction;
            // CLICK Task Manager & Right-Click Context Menu immediate AI choices
            if (f.characterId === 'click' && f.clickTaskTimer > 0) {
                const hasEnemyNormalSummon = sim.summons.some((s) => s.ownerId !== f.id && s.kind !== 'cattia_giant_cat' && !s.isUltClone && s.hp > 0);
                if (hasEnemyNormalSummon)
                    out.clickTaskChoice = 'summon';
                else if (dist < 5.5)
                    out.clickTaskChoice = 'attack';
                else if (Math.random() < 0.5)
                    out.clickTaskChoice = 'skill';
                else
                    out.clickTaskChoice = 'dash';
                return out;
            }
            if (f.characterId === 'click' && f.clickMenuTimer > 0) {
                if (f.clickMenuContext === 'enemy') {
                    if (f.clickClipboard.length === 0)
                        out.clickMenuChoice = 'copy_enemy';
                    else if (Math.random() < 0.5)
                        out.clickMenuChoice = 'cut';
                    else
                        out.clickMenuChoice = 'drag';
                }
                else if (f.clickMenuContext === 'self') {
                    if (lowHp || incomingThreat)
                        out.clickMenuChoice = 'protect';
                    else if (f.imagination < 45)
                        out.clickMenuChoice = 'refresh';
                    else
                        out.clickMenuChoice = 'undo';
                }
                else {
                    if (f.clickClipboard.length > 0 && Math.random() < 0.5)
                        out.clickMenuChoice = 'paste_terrain';
                    else
                        out.clickMenuChoice = 'copy_terrain';
                }
                return out;
            }
            // NULL AI: check fatigue and switch form via 空想転換 (F) instead of repeating fatigued attacks!
            if (f.characterId === 'null') {
                const curFatigue = f.nullFatigue[f.nullForm];
                if (f.releaseCooldown <= 0 && (curFatigue >= 2 || (f.nullForm === 'shot' && dist < 3.5) || (f.nullForm !== 'shot' && dist > 7.5))) {
                    out.releaseTogglePressed = true;
                    return out;
                }
            }
            else if (f.characterId === 'unknown') {
                // UNKNOWN AI: DREAM LEAK when enemy is within 4.5m and soul is in body; turn off if enemy leaves
                if (f.unknownSeparatedTimer <= 0 &&
                    !f.imaginationReleased &&
                    f.releaseCooldown <= 0 &&
                    f.imagination >= 45 &&
                    dist < 4.5 &&
                    Math.random() < cfg.skillRate * 0.55) {
                    out.releaseTogglePressed = true;
                    return out;
                }
                else if (f.imaginationReleased && (f.imagination < 12 || dist > 8.5)) {
                    out.releaseTogglePressed = true;
                    return out;
                }
            }
            else {
                // Situational Imagination Release toggle for other characters
                if (!f.imaginationReleased && f.releaseCooldown <= 0 && f.imagination >= 55 && dist < pref + 5.5) {
                    if (Math.random() < cfg.skillRate * 0.32) {
                        out.releaseTogglePressed = true;
                        return out;
                    }
                }
                else if (f.imaginationReleased && (f.imagination < 14 || dist > 18)) {
                    out.releaseTogglePressed = true;
                    return out;
                }
            }
            // Ultimate when ready & in range
            if (f.ultGauge >= 100 &&
                dist < 13.5 &&
                !(f.characterId === 'unknown' && (f.unknownSeparatedTimer > 0 || f.unknownPossessedTimer > 0)) &&
                Math.random() < cfg.skillRate) {
                out.ultPressed = true;
                return out;
            }
            // Skills based on character archetype
            if (f.characterId === 'unknown') {
                const sep = f.unknownSeparatedTimer > 0;
                const pos = f.unknownPossessedTimer > 0;
                if (pos) {
                    // POSSESSED: aggressive rush & enhanced overwrite beam
                    if (!isStationary && f.skill2Cooldown <= 0 && f.imagination >= 20 && dist > 4.2 && dist < 11.5 && Math.random() < cfg.skillRate * 0.72) {
                        out.skill2Pressed = true;
                        return out;
                    }
                    if (f.skill1Cooldown <= 0 && f.imagination >= wDef.combat.skill1Imagination && dist > 3.5 && dist < 16 && Math.random() < cfg.skillRate * 0.6) {
                        out.skill1Pressed = true;
                        return out;
                    }
                }
                else if (!sep) {
                    // NORMAL: eject soul for autonomous pressure, or fire Overwrite Beam at mid-range
                    if (f.skill2Cooldown <= 0 && f.imagination >= wDef.combat.skill2Imagination && dist < 11 && Math.random() < cfg.skillRate * 0.45) {
                        out.skill2Pressed = true;
                        return out;
                    }
                    if (f.skill1Cooldown <= 0 && f.imagination >= wDef.combat.skill1Imagination && dist > 4.0 && dist < 16 && Math.random() < cfg.skillRate * 0.55) {
                        out.skill1Pressed = true;
                        return out;
                    }
                }
            }
            else if (f.characterId === 'null') {
                // NULL AI: Shield against threats, Wing to close/escape when wing fatigue is low
                if ((incomingThreat || dist < 4.0) && f.skill1Cooldown <= 0 && f.imagination >= wDef.combat.skill1Imagination && f.nullFatigue.shield < 3 && Math.random() < cfg.skillRate * 0.62) {
                    out.skill1Pressed = true;
                    return out;
                }
                if (!isStationary && f.skill2Cooldown <= 0 && f.imagination >= wDef.combat.skill2Imagination && f.nullFatigue.wing < 3 && (dist > 6.5 || lowHp) && Math.random() < cfg.skillRate * 0.52) {
                    if (lowHp) {
                        out.aimX = -dirX;
                        out.aimZ = -dirZ;
                    }
                    out.skill2Pressed = true;
                    return out;
                }
            }
            else if (f.characterId === 'mirror') {
                // MIRROR AI: spawns Mirror Clone as decoy & swaps (反転) to dodge or ambush!
                const hasClone = sim.findBestMirrorClone(f) !== null;
                if (!hasClone && f.skill1Cooldown <= 0 && f.imagination >= wDef.combat.skill1Imagination && dist < 12 && Math.random() < cfg.skillRate * 0.72) {
                    out.skill1Pressed = true;
                    return out;
                }
                if (!isStationary && hasClone && f.skill2Cooldown <= 0 && f.imagination >= wDef.combat.skill2Imagination && (incomingThreat || lowHp || dist < 4.5) && Math.random() < cfg.skillRate * 0.65) {
                    out.skill2Pressed = true;
                    return out;
                }
            }
            else if (f.characterId === 'click') {
                // CLICK AI: Context Menu (S1), Ctrl+V Paste (S2), Desktop World 2.0 Taskbar Apps
                if (f.imaginationReleased && f.clickDesktopAppCd <= 0 && Math.random() < cfg.skillRate * 0.45) {
                    if (incomingThreat || lowHp)
                        out.clickDesktopApp = 'firewall';
                    else if (f.imagination < 45)
                        out.clickDesktopApp = 'recovery';
                    else if (dist < 8.5)
                        out.clickDesktopApp = Math.random() < 0.5 ? 'error' : 'terminal';
                    else
                        out.clickDesktopApp = 'recycle';
                    return out;
                }
                if (sim.canUseSkill2(f) && (f.clickClipboard.length > 0 || dist < 11.5) && Math.random() < cfg.skillRate * 0.65) {
                    out.skill2Pressed = true;
                    return out;
                }
                if (sim.canUseSkill1(f) && f.clickMenuTimer <= 0 && (dist < 9.5 || lowHp) && Math.random() < cfg.skillRate * 0.6) {
                    out.skill1Pressed = true;
                    return out;
                }
            }
            else if (f.characterId === 'programmer') {
                // NORMAL PROGRAMMER AI:
                // 1. Evaluate CHAOS/QUALITY balance and enemy density
                const costMult = f.progChaos >= 80 ? 1.2 : f.progChaos <= 20 ? 0.8 : 1.0;
                const s1Cost = Math.round(wDef.combat.skill1Imagination * costMult);
                const s2Cost = Math.round(wDef.combat.skill2Imagination * costMult);
                const hasOwnBugZone = sim.zones.some((z) => z.ownerId === f.id && z.kind === 'bug_space');
                const disadvantaged = lowHp || f.slowTimer > 0 || dist < 4.8 || (f.progChaos >= 80 && f.imagination < 45);
                // Use OPTIMIZE when disadvantaged, slowed, or needing imagination recovery from own bug zone
                if (f.skill2Cooldown <= 0 &&
                    f.imagination >= s2Cost &&
                    (disadvantaged || (hasOwnBugZone && f.imagination < 35)) &&
                    Math.random() < cfg.skillRate * 0.72) {
                    out.skill2Pressed = true;
                    return out;
                }
                // Place BUG IMPLEMENT toward enemy cluster or target at mid-range
                if (f.skill1Cooldown <= 0 &&
                    f.imagination >= s1Cost &&
                    dist < 11.5 &&
                    f.progChaos < 90 &&
                    Math.random() < cfg.skillRate * 0.68) {
                    // Aim toward densest nearby enemy cluster if multiple enemies exist
                    let cx = target.x;
                    let cz = target.z;
                    let clusterCount = 1;
                    for (const other of sim.fighters) {
                        if (!other.alive || other.id === f.id)
                            continue;
                        if (Math.hypot(other.x - target.x, other.z - target.z) <= 5.0) {
                            cx += other.x;
                            cz += other.z;
                            clusterCount++;
                        }
                    }
                    cx /= clusterCount;
                    cz /= clusterCount;
                    const cdx = cx - f.x;
                    const cdz = cz - f.z;
                    const cLen = Math.hypot(cdx, cdz) || 1;
                    out.aimX = cdx / cLen;
                    out.aimZ = cdz / cLen;
                    out.skill1Pressed = true;
                    return out;
                }
            }
            else if (f.characterId === 'editor') {
                // EDITOR AI: retrieve dropped glasses first, use CUT on escape paths, 1024x into enemies, UPLOAD when stacked
                if (!isStationary && f.editorGlassesLostTimer > 0) {
                    const gdx = f.editorGlassesX - f.x;
                    const gdz = f.editorGlassesZ - f.z;
                    const gd = Math.hypot(gdx, gdz) || 1;
                    out.moveX = gdx / gd;
                    out.moveZ = gdz / gd;
                    if (gd > 3.5 && f.dashCooldown <= 0)
                        out.dashPressed = true;
                    return out;
                }
                if (!isStationary &&
                    f.skill2Cooldown <= 0 &&
                    f.imagination >= wDef.combat.skill2Imagination &&
                    dist >= 3.2 &&
                    dist <= 11.5 &&
                    Math.random() < cfg.skillRate * 0.68) {
                    out.skill2Pressed = true;
                    return out;
                }
                if (f.skill1Cooldown <= 0 &&
                    f.imagination >= wDef.combat.skill1Imagination &&
                    dist >= 3.0 &&
                    dist <= 9.5 &&
                    Math.random() < cfg.skillRate * 0.62) {
                    out.skill1Pressed = true;
                    return out;
                }
            }
            else if (f.characterId === 'cattia') {
                // CATTIA AI: agile melee combos, 12m TAIL FEINT + 2s recast leap (approach or escape), PURR TIME when HP < 72%
                const feintProj = sim.getCattiaFeintProjectile(f);
                if (!isStationary && feintProj && sim.canUseSkill1(f)) {
                    const projDistToTarget = Math.hypot(feintProj.x - target.x, feintProj.z - target.z);
                    const wantEscapeLeap = lowHp && projDistToTarget > dist + 2.5;
                    const wantApproachLeap = !lowHp && (projDistToTarget < dist - 2.0 || (projDistToTarget <= 4.2 && dist > 3.2));
                    if ((wantEscapeLeap || wantApproachLeap) && Math.random() < cfg.skillRate * 0.85) {
                        out.skill1Pressed = true;
                        return out;
                    }
                }
                if (sim.canUseSkill2(f) &&
                    (f.hp < f.maxHp * 0.72 || incomingThreat) &&
                    Math.random() < cfg.skillRate * 0.75) {
                    out.skill2Pressed = true;
                    return out;
                }
                if (!feintProj && sim.canUseSkill1(f)) {
                    if (!isStationary && lowHp && dist < 5.5 && Math.random() < cfg.skillRate * 0.65) {
                        // Cast Tail Feint away from enemy to set up an escape leap!
                        out.aimX = -dirX;
                        out.aimZ = -dirZ;
                        out.skill1Pressed = true;
                        return out;
                    }
                    if (dist >= 3.2 && dist <= 11.8 && Math.random() < cfg.skillRate * 0.68) {
                        out.skill1Pressed = true;
                        return out;
                    }
                }
            }
            else if (f.characterId === 'animation') {
                // ANIMATION AI: Skill 1 blink-in at 3.5..7m, Skill 2 loop replay after recording normal attack
                if (!isStationary && sim.canUseSkill1(f) && dist >= 3.2 && dist <= 7.2 && Math.random() < cfg.skillRate * 0.68) {
                    out.skill1Pressed = true;
                    return out;
                }
                if (sim.canUseSkill2(f) && f.animHasRecordedAttack && dist <= 4.8 && Math.random() < cfg.skillRate * 0.6) {
                    out.skill2Pressed = true;
                    return out;
                }
            }
            else if (f.characterId === 'musician') {
                // MUSICIAN AI: BASS BOOST against incoming projectiles or close enemies, BPM CHANGE for tempo control
                if (sim.canUseSkill1(f) && (incomingThreat || dist <= 6.8) && Math.random() < cfg.skillRate * 0.7) {
                    out.skill1Pressed = true;
                    return out;
                }
                if (sim.canUseSkill2(f) && dist <= 13.0 && Math.random() < cfg.skillRate * 0.52) {
                    out.skill2Pressed = true;
                    return out;
                }
            }
            else if (f.characterId === 'construction') {
                // CONSTRUCTION AI: pick build option when menu open, place blocks, assemble turret/shelter, use TITAN skills
                if (f.constMenuTimer > 0) {
                    const blocks = sim.getConstBlockCount(f.id);
                    if (blocks >= 3)
                        out.constBuildChoice = lowHp ? 'shelter' : 'turret';
                    else if (blocks >= 2)
                        out.constBuildChoice = 'jumppad';
                    return out;
                }
                if (f.constTitanTimer > 0) {
                    if (sim.canUseSkill1(f) && dist <= 6.0 && Math.random() < cfg.skillRate * 0.75) {
                        out.skill1Pressed = true;
                        return out;
                    }
                    if (sim.canUseSkill2(f) && (incomingThreat || lowHp) && Math.random() < cfg.skillRate * 0.65) {
                        out.skill2Pressed = true;
                        return out;
                    }
                }
                else {
                    const blocks = sim.getConstBlockCount(f.id);
                    if (blocks >= 3 && f.skill2Cooldown <= 0 && f.imagination >= 25 && Math.random() < cfg.skillRate * 0.62) {
                        out.skill2Pressed = true;
                        return out;
                    }
                    if (sim.canUseSkill1(f) && blocks < (f.imaginationReleased ? 10 : 5) && dist <= 10.5 && Math.random() < cfg.skillRate * 0.68) {
                        out.skill1Pressed = true;
                        return out;
                    }
                }
            }
            else if (f.characterId === 'bowler') {
                // BOWLER AI: place pins in enemy path, aim at own pins to trigger chain, use Curve Shot around cover, bounce in MY LANE
                const pinCount = sim.getBowlerPinCount(f.id);
                if (pinCount === 0 && sim.canUseSkill2(f) && dist >= 4.0 && dist <= 10.5 && Math.random() < cfg.skillRate * 0.65) {
                    out.skill2Pressed = true;
                    return out;
                }
                if (pinCount > 0) {
                    // Aim toward own standing pins when enemy is near them!
                    const pin = sim.summons.find((s) => s.ownerId === f.id && s.kind === 'bowling_pin' && s.hp > 0);
                    if (pin && Math.hypot(pin.x - target.x, pin.z - target.z) <= 5.2) {
                        const pdx = pin.x - f.x;
                        const pdz = pin.z - f.z;
                        const pl = Math.hypot(pdx, pdz) || 1;
                        out.aimX = pdx / pl;
                        out.aimZ = pdz / pl;
                    }
                }
                if (sim.canUseSkill1(f) && dist >= 4.5 && dist <= 14.0 && Math.random() < cfg.skillRate * 0.62) {
                    out.curveSpin = mem.strafeSign * 0.65;
                    out.skill1Pressed = true;
                    return out;
                }
            }
            else if (f.characterId === 'chronos') {
                // CHRONOS AI: approach with clock hands, use TIME STOP on nearby/clustered enemies, REWIND after heavy damage (avoiding unsafe spots)
                const rewindSample = sim.getChronosRewindSample(f);
                if (sim.canUseSkill2(f) &&
                    rewindSample &&
                    rewindSample.hp - f.hp >= 28 &&
                    f.hp < f.maxHp * 0.68 &&
                    Math.random() < cfg.skillRate * 0.78) {
                    out.skill2Pressed = true;
                    return out;
                }
                if (sim.canUseSkill1(f) && dist <= 8.5 && Math.random() < cfg.skillRate * 0.68) {
                    out.skill1Pressed = true;
                    return out;
                }
            }
            else if (f.characterId === 'aquarium') {
                // AQUARIUM AI: build fish stacks, deploy Water Stream (S2), release Fish School / Sky Aquarium creatures (S1)
                if (f.imaginationReleased && f.aquariumFishStacks >= 2) {
                    if (incomingThreat && f.aquariumFishStacks >= 3)
                        out.aquariumCreatureChoice = 'ray';
                    else if (f.aquariumFishStacks >= 4 && dist <= 11.5)
                        out.aquariumCreatureChoice = 'shark';
                    else if (dist < 6.5 && f.aquariumFishStacks >= 2)
                        out.aquariumCreatureChoice = 'jellyfish';
                    else
                        out.aquariumCreatureChoice = 'goldfish';
                }
                if (sim.canUseSkill2(f) && dist >= 4.0 && dist <= 13.0 && Math.random() < cfg.skillRate * 0.6) {
                    out.skill2Pressed = true;
                    return out;
                }
                if (sim.canUseSkill1(f) && (f.aquariumFishStacks >= 2 || dist <= 11.5) && Math.random() < cfg.skillRate * 0.72) {
                    out.skill1Pressed = true;
                    return out;
                }
            }
            else if (f.characterId === 'crusher') {
                // CRUSHER AI: prioritize BLOCK TITAN & enemy structures (blocks, turrets, windows), use 分解(S1), 緊急停止(S2), 装甲破壊(Charge), 完全解体(Ult)
                const titanEnemy = sim.fighters.find((ft) => ft.alive && ft.id !== f.id && ft.team !== f.team && ft.characterId === 'construction' && ft.constTitanTimer > 0);
                const enemyStruct = sim.walls.find((w) => {
                    if (w.ownerId === f.id || w.hp <= 0)
                        return false;
                    const wOwner = sim.fighters.find((ft) => ft.id === w.ownerId);
                    return (!wOwner || wOwner.team !== f.team) && Math.hypot(w.x - f.x, w.z - f.z) <= 8.5;
                }) ??
                    sim.summons.find((s) => {
                        if (s.ownerId === f.id || s.hp <= 0)
                            return false;
                        const sOwner = sim.fighters.find((ft) => ft.id === s.ownerId);
                        return (!sOwner || sOwner.team !== f.team) && (s.kind === 'const_turret' || s.kind === 'bowling_pin') && Math.hypot(s.x - f.x, s.z - f.z) <= 8.5;
                    });
                if (titanEnemy && Math.hypot(titanEnemy.x - f.x, titanEnemy.z - f.z) <= 13.5) {
                    const tdx = titanEnemy.x - f.x;
                    const tdz = titanEnemy.z - f.z;
                    const td = Math.hypot(tdx, tdz) || 1;
                    out.aimX = tdx / td;
                    out.aimZ = tdz / td;
                    out.aimTargetDist = td;
                    if (sim.canUseSkill2(f) && td <= 13.5 && Math.random() < cfg.skillRate * 0.85) {
                        out.skill2Pressed = true;
                        return out;
                    }
                    if (sim.canUseSkill1(f) && td <= 8.5 && Math.random() < cfg.skillRate * 0.85) {
                        out.skill1Pressed = true;
                        return out;
                    }
                }
                else if (enemyStruct) {
                    const sdx = enemyStruct.x - f.x;
                    const sdz = enemyStruct.z - f.z;
                    const sd = Math.hypot(sdx, sdz) || 1;
                    out.aimX = sdx / sd;
                    out.aimZ = sdz / sd;
                    out.aimTargetDist = sd;
                    if (sim.canUseSkill1(f) && sd <= 8.2 && Math.random() < cfg.skillRate * 0.72) {
                        out.skill1Pressed = true;
                        return out;
                    }
                    if (sd <= 4.3) {
                        out.attackHeld = true;
                    }
                }
                if (sim.canUseSkill1(f) && dist <= 8.2 && Math.random() < cfg.skillRate * 0.68) {
                    out.skill1Pressed = true;
                    return out;
                }
                if (sim.canUseSkill2(f) && dist <= 13.5 && Math.random() < cfg.skillRate * 0.58) {
                    out.skill2Pressed = true;
                    return out;
                }
            }
            else if (f.characterId === 'chemist') {
                // CHEMIST AI: mix 2 (or 3 in Dream Lab) reagents via Skill 1, cast Chemical Reaction (S2), scatter traces with normal/charge
                if (f.chemMenuTimer > 0) {
                    const step = f.chemMixBuffer.length;
                    if (f.imaginationReleased) {
                        // In 空想研究室: mix Red + Blue + Green Trinity synthesis!
                        out.chemMixChoice = step === 0 ? 'red' : step === 1 ? 'blue' : 'green';
                    }
                    else if (lowHp) {
                        out.chemMixChoice = step === 0 ? 'green' : 'blue';
                    }
                    else if (dist < 6.0) {
                        out.chemMixChoice = step === 0 ? 'red' : 'blue';
                    }
                    else {
                        out.chemMixChoice = 'red';
                    }
                    return out;
                }
                const needCount = f.imaginationReleased ? 3 : 2;
                if (f.chemFormula.length >= 2 && sim.canUseSkill2(f) && (lowHp || dist <= 10.5) && Math.random() < cfg.skillRate * 0.78) {
                    out.skill2Pressed = true;
                    return out;
                }
                if (f.chemFormula.length < needCount && sim.canUseSkill1(f) && Math.random() < cfg.skillRate * 0.72) {
                    out.skill1Pressed = true;
                    return out;
                }
            }
            else if (f.characterId === 'mousetrap') {
                // MOUSETRAP AI: predict enemy path, rotate all 4 trap types (+fake_heal in Release), deploy decoy when pressured
                if (target) {
                    const predX = target.x + (target.vx ?? 0) * 0.45 - f.x;
                    const predZ = target.z + (target.vz ?? 0) * 0.45 - f.z;
                    const plen = Math.hypot(predX, predZ) || 1;
                    out.aimX = predX / plen;
                    out.aimZ = predZ / plen;
                }
                if (f.imaginationReleased && f.mousetrapGimmickCd <= 0 && Math.random() < 0.25) {
                    const gimmicks = ['pitfall', 'spring', 'fake_heal'];
                    out.mousetrapGimmickChoice = gimmicks[Math.floor(Math.random() * gimmicks.length)];
                }
                if (sim.canUseSkill1(f) && dist <= 9.0 && Math.random() < cfg.skillRate * 0.76) {
                    const trapTypes = f.imaginationReleased
                        ? ['snare', 'bomb_box', 'spring', 'pitfall', 'fake_heal']
                        : ['snare', 'bomb_box', 'spring', 'pitfall'];
                    const ownTrapCount = sim.zones.filter((z) => z.ownerId === f.id && z.kind.startsWith('mousetrap_')).length;
                    out.mousetrapTrapChoice = trapTypes[ownTrapCount % trapTypes.length];
                    out.skill1Pressed = true;
                    return out;
                }
                if (sim.canUseSkill2(f) && (dist <= 6.8 || lowHp) && Math.random() < cfg.skillRate * 0.70) {
                    out.skill2Pressed = true;
                    return out;
                }
            }
            else if (f.characterId === 'switch') {
                // SWITCH AI: build compact smart circuit (sensor/timer + bomb/emp/laser), wire & pulse with S2
                const ownDevs = sim.zones.filter((z) => z.ownerId === f.id && z.kind === 'switch_device');
                const hasTrigger = ownDevs.some((z) => z.switchDeviceKind === 'sensor' || z.switchDeviceKind === 'timer' || z.switchDeviceKind === 'button');
                const actuators = ownDevs.filter((z) => z.switchDeviceKind !== 'sensor' && z.switchDeviceKind !== 'timer' && z.switchDeviceKind !== 'button');
                if (f.imaginationReleased && Math.random() < 0.08) {
                    const gates = ['OR', 'AND', 'NOT', 'DELAY'];
                    out.switchLogicGateChoice = gates[Math.floor(Math.random() * gates.length)];
                }
                if (actuators.length >= 2 && sim.canUseSkill2(f) && dist <= 12.0 && Math.random() < cfg.skillRate * 0.78) {
                    out.skill2Pressed = true;
                    return out;
                }
                if (sim.canUseSkill1(f) && dist <= 9.5 && Math.random() < cfg.skillRate * 0.76) {
                    if (!hasTrigger && actuators.length >= 1) {
                        out.switchDeviceChoice = Math.random() < 0.6 ? 'sensor' : 'timer';
                    }
                    else {
                        const devs = ['bomb', 'emp', 'laser', 'spring'];
                        out.switchDeviceChoice = devs[actuators.length % devs.length];
                    }
                    out.skill1Pressed = true;
                    return out;
                }
            }
            else if (f.characterId === 'slime') {
                // SLIME AI: place sticky trap first (S2), then pull enemies into traps with Sticky Catch (S1)!
                const ownTraps = sim.zones.filter((z) => z.ownerId === f.id && z.kind === 'slime_trap');
                const grabRange = f.slimeInPool ? 15.0 : 11.8;
                if (ownTraps.length < 2 && sim.canUseSkill2(f) && dist <= 8.0 && Math.random() < cfg.skillRate * 0.74) {
                    out.skill2Pressed = true;
                    return out;
                }
                if (sim.canUseSkill1(f) && dist > 3.2 && dist <= grabRange && Math.random() < cfg.skillRate * 0.78) {
                    out.skill1Pressed = true;
                    return out;
                }
                if (sim.canUseSkill2(f) && dist <= 7.5 && Math.random() < cfg.skillRate * 0.65) {
                    out.skill2Pressed = true;
                    return out;
                }
            }
            else if (f.characterId === 'card_maker') {
                // CARD MAKER AI: craft situation-aware cards (heal when low HP, homing when far, aoe+kb when close) and cast!
                if (f.cardDeck.length < 3 && sim.canUseSkill1(f) && Math.random() < cfg.skillRate * 0.75) {
                    const desiredMethod = dist > 8.5 ? 'homing' : dist < 4.8 ? 'aoe' : 'line';
                    const desiredEffect = lowHp ? 'heal' : dist < 5.0 ? 'knockback' : 'slow';
                    const elems = ['fire', 'electric', 'ice', 'water'];
                    out.cardDraftPatch = {
                        method: desiredMethod,
                        element: elems[f.cardDeck.length % elems.length],
                        effect: desiredEffect,
                        secondaryEffect: f.imaginationReleased ? (lowHp ? 'knockback' : 'heal') : null,
                        trigger: 'instant',
                    };
                    out.skill1Pressed = true;
                    return out;
                }
                if (sim.canUseSkill2(f) && dist <= 11.5 && Math.random() < cfg.skillRate * 0.76) {
                    out.skill2Pressed = true;
                    return out;
                }
            }
            else if (f.characterId === 'duelist') {
                // DUELIST AI: manage 5-card hand & mana, fuse/evolve in DUEL FIELD, summon context-appropriate monsters!
                if ((f.imaginationReleased || f.duelistInField) && sim.findAvailableDuelistFusion(f)) {
                    out.duelistFusePressed = true;
                    return out;
                }
                if (f.duelistHand.length < 4 && sim.canUseSkill1(f) && Math.random() < cfg.skillRate * 0.72) {
                    out.skill1Pressed = true;
                    return out;
                }
                if (f.duelistMana >= 2 && f.duelistHand.length > 0 && sim.canUseSkill2(f) && Math.random() < cfg.skillRate * 0.78) {
                    // Pick best affordable card in hand
                    let bestIdx = -1;
                    let bestScore = -1;
                    for (let hi = 0; hi < f.duelistHand.length; hi++) {
                        const entry = f.duelistHand[hi];
                        const cost = entry.kind === 'spell' ? entry.card.cost : entry.monster === 'dragon' ? 7 : entry.monster === 'mech_knight' ? 5 : entry.monster === 'golem' || entry.monster === 'assassin' ? 4 : entry.monster === 'slime' ? 2 : 3;
                        if (f.duelistMana < cost)
                            continue;
                        let sc = cost;
                        if (lowHp && entry.kind === 'monster' && entry.monster === 'healer')
                            sc += 6;
                        if (target && (target.constTitanTimer ?? 0) > 0 && entry.kind === 'monster' && entry.monster === 'mech_knight')
                            sc += 6;
                        if (sc > bestScore) {
                            bestScore = sc;
                            bestIdx = hi;
                        }
                    }
                    if (bestIdx >= 0) {
                        out.duelistSelectHandIdx = bestIdx;
                        out.skill2Pressed = true;
                        return out;
                    }
                }
            }
            else if (f.imagination >= 30 && Math.random() < cfg.skillRate * 0.45) {
                if (f.skill1Cooldown <= 0 && dist < pref + 3.5) {
                    out.skill1Pressed = true;
                    return out;
                }
                const isMoveSkill2 = f.characterId === 'shigure' || f.characterId === 'rail';
                if (!(isStationary && isMoveSkill2) && f.skill2Cooldown <= 0 && dist < pref + 5.0) {
                    out.skill2Pressed = true;
                    return out;
                }
            }
            mem.wantCharge = f.imagination > 50 && Math.random() < 0.25;
        }
        // Normal / charge attack when in engagement range
        const effectiveRange = f.characterId === 'null' ? (f.nullForm === 'shot' ? 12.5 : f.nullForm === 'blade' ? 4.4 : 3.4) : pref + 2.8;
        const minImag = f.characterId === 'unknown' && f.unknownPossessedTimer > 0 ? 3 : wDef.combat.normalImagination;
        if (dist <= effectiveRange && f.imagination >= minImag) {
            if (mem.wantCharge) {
                out.attackHeld = f.chargeTimer < wDef.combat.chargeTime + 0.05;
                if (!out.attackHeld)
                    mem.wantCharge = false;
            }
            else {
                out.attackHeld = f.attackCooldown <= 0 && !f.wasAttackHeld;
            }
        }
        return out;
    }
}
exports.CpuController = CpuController;

},
"eventemitter3":function(module,exports,require){
'use strict';

var has = Object.prototype.hasOwnProperty
  , prefix = '~';

/**
 * Constructor to create a storage for our `EE` objects.
 * An `Events` instance is a plain object whose properties are event names.
 *
 * @constructor
 * @private
 */
function Events() {}

//
// We try to not inherit from `Object.prototype`. In some engines creating an
// instance in this way is faster than calling `Object.create(null)` directly.
// If `Object.create(null)` is not supported we prefix the event names with a
// character to make sure that the built-in object properties are not
// overridden or used as an attack vector.
//
if (Object.create) {
  Events.prototype = Object.create(null);

  //
  // This hack is needed because the `__proto__` property is still inherited in
  // some old browsers like Android 4, iPhone 5.1, Opera 11 and Safari 5.
  //
  if (!new Events().__proto__) prefix = false;
}

/**
 * Representation of a single event listener.
 *
 * @param {Function} fn The listener function.
 * @param {*} context The context to invoke the listener with.
 * @param {Boolean} [once=false] Specify if the listener is a one-time listener.
 * @constructor
 * @private
 */
function EE(fn, context, once) {
  this.fn = fn;
  this.context = context;
  this.once = once || false;
}

/**
 * Add a listener for a given event.
 *
 * @param {EventEmitter} emitter Reference to the `EventEmitter` instance.
 * @param {(String|Symbol)} event The event name.
 * @param {Function} fn The listener function.
 * @param {*} context The context to invoke the listener with.
 * @param {Boolean} once Specify if the listener is a one-time listener.
 * @returns {EventEmitter}
 * @private
 */
function addListener(emitter, event, fn, context, once) {
  if (typeof fn !== 'function') {
    throw new TypeError('The listener must be a function');
  }

  var listener = new EE(fn, context || emitter, once)
    , evt = prefix ? prefix + event : event;

  if (!emitter._events[evt]) emitter._events[evt] = listener, emitter._eventsCount++;
  else if (!emitter._events[evt].fn) emitter._events[evt].push(listener);
  else emitter._events[evt] = [emitter._events[evt], listener];

  return emitter;
}

/**
 * Clear event by name.
 *
 * @param {EventEmitter} emitter Reference to the `EventEmitter` instance.
 * @param {(String|Symbol)} evt The Event name.
 * @private
 */
function clearEvent(emitter, evt) {
  if (--emitter._eventsCount === 0) emitter._events = new Events();
  else delete emitter._events[evt];
}

/**
 * Minimal `EventEmitter` interface that is molded against the Node.js
 * `EventEmitter` interface.
 *
 * @constructor
 * @public
 */
function EventEmitter() {
  this._events = new Events();
  this._eventsCount = 0;
}

/**
 * Return an array listing the events for which the emitter has registered
 * listeners.
 *
 * @returns {Array}
 * @public
 */
EventEmitter.prototype.eventNames = function eventNames() {
  var names = []
    , events
    , name;

  if (this._eventsCount === 0) return names;

  for (name in (events = this._events)) {
    if (has.call(events, name)) names.push(prefix ? name.slice(1) : name);
  }

  if (Object.getOwnPropertySymbols) {
    return names.concat(Object.getOwnPropertySymbols(events));
  }

  return names;
};

/**
 * Return the listeners registered for a given event.
 *
 * @param {(String|Symbol)} event The event name.
 * @returns {Array} The registered listeners.
 * @public
 */
EventEmitter.prototype.listeners = function listeners(event) {
  var evt = prefix ? prefix + event : event
    , handlers = this._events[evt];

  if (!handlers) return [];
  if (handlers.fn) return [handlers.fn];

  for (var i = 0, l = handlers.length, ee = new Array(l); i < l; i++) {
    ee[i] = handlers[i].fn;
  }

  return ee;
};

/**
 * Return the number of listeners listening to a given event.
 *
 * @param {(String|Symbol)} event The event name.
 * @returns {Number} The number of listeners.
 * @public
 */
EventEmitter.prototype.listenerCount = function listenerCount(event) {
  var evt = prefix ? prefix + event : event
    , listeners = this._events[evt];

  if (!listeners) return 0;
  if (listeners.fn) return 1;
  return listeners.length;
};

/**
 * Calls each of the listeners registered for a given event.
 *
 * @param {(String|Symbol)} event The event name.
 * @returns {Boolean} `true` if the event had listeners, else `false`.
 * @public
 */
EventEmitter.prototype.emit = function emit(event, a1, a2, a3, a4, a5) {
  var evt = prefix ? prefix + event : event;

  if (!this._events[evt]) return false;

  var listeners = this._events[evt]
    , len = arguments.length
    , args
    , i;

  if (listeners.fn) {
    if (listeners.once) this.removeListener(event, listeners.fn, undefined, true);

    switch (len) {
      case 1: return listeners.fn.call(listeners.context), true;
      case 2: return listeners.fn.call(listeners.context, a1), true;
      case 3: return listeners.fn.call(listeners.context, a1, a2), true;
      case 4: return listeners.fn.call(listeners.context, a1, a2, a3), true;
      case 5: return listeners.fn.call(listeners.context, a1, a2, a3, a4), true;
      case 6: return listeners.fn.call(listeners.context, a1, a2, a3, a4, a5), true;
    }

    for (i = 1, args = new Array(len -1); i < len; i++) {
      args[i - 1] = arguments[i];
    }

    listeners.fn.apply(listeners.context, args);
  } else {
    var length = listeners.length
      , j;

    for (i = 0; i < length; i++) {
      if (listeners[i].once) this.removeListener(event, listeners[i].fn, undefined, true);

      switch (len) {
        case 1: listeners[i].fn.call(listeners[i].context); break;
        case 2: listeners[i].fn.call(listeners[i].context, a1); break;
        case 3: listeners[i].fn.call(listeners[i].context, a1, a2); break;
        case 4: listeners[i].fn.call(listeners[i].context, a1, a2, a3); break;
        default:
          if (!args) for (j = 1, args = new Array(len -1); j < len; j++) {
            args[j - 1] = arguments[j];
          }

          listeners[i].fn.apply(listeners[i].context, args);
      }
    }
  }

  return true;
};

/**
 * Add a listener for a given event.
 *
 * @param {(String|Symbol)} event The event name.
 * @param {Function} fn The listener function.
 * @param {*} [context=this] The context to invoke the listener with.
 * @returns {EventEmitter} `this`.
 * @public
 */
EventEmitter.prototype.on = function on(event, fn, context) {
  return addListener(this, event, fn, context, false);
};

/**
 * Add a one-time listener for a given event.
 *
 * @param {(String|Symbol)} event The event name.
 * @param {Function} fn The listener function.
 * @param {*} [context=this] The context to invoke the listener with.
 * @returns {EventEmitter} `this`.
 * @public
 */
EventEmitter.prototype.once = function once(event, fn, context) {
  return addListener(this, event, fn, context, true);
};

/**
 * Remove the listeners of a given event.
 *
 * @param {(String|Symbol)} event The event name.
 * @param {Function} fn Only remove the listeners that match this function.
 * @param {*} context Only remove the listeners that have this context.
 * @param {Boolean} once Only remove one-time listeners.
 * @returns {EventEmitter} `this`.
 * @public
 */
EventEmitter.prototype.removeListener = function removeListener(event, fn, context, once) {
  var evt = prefix ? prefix + event : event;

  if (!this._events[evt]) return this;
  if (!fn) {
    clearEvent(this, evt);
    return this;
  }

  var listeners = this._events[evt];

  if (listeners.fn) {
    if (
      listeners.fn === fn &&
      (!once || listeners.once) &&
      (!context || listeners.context === context)
    ) {
      clearEvent(this, evt);
    }
  } else {
    for (var i = 0, events = [], length = listeners.length; i < length; i++) {
      if (
        listeners[i].fn !== fn ||
        (once && !listeners[i].once) ||
        (context && listeners[i].context !== context)
      ) {
        events.push(listeners[i]);
      }
    }

    //
    // Reset the array, or remove it completely if we have no more listeners.
    //
    if (events.length) this._events[evt] = events.length === 1 ? events[0] : events;
    else clearEvent(this, evt);
  }

  return this;
};

/**
 * Remove all listeners, or those of the specified event.
 *
 * @param {(String|Symbol)} [event] The event name.
 * @returns {EventEmitter} `this`.
 * @public
 */
EventEmitter.prototype.removeAllListeners = function removeAllListeners(event) {
  var evt;

  if (event) {
    evt = prefix ? prefix + event : event;
    if (this._events[evt]) clearEvent(this, evt);
  } else {
    this._events = new Events();
    this._eventsCount = 0;
  }

  return this;
};

//
// Alias methods names because people roll like that.
//
EventEmitter.prototype.off = EventEmitter.prototype.removeListener;
EventEmitter.prototype.addListener = EventEmitter.prototype.on;

//
// Expose the prefix.
//
EventEmitter.prefixed = prefix;

//
// Allow `EventEmitter` to be imported as module namespace.
//
EventEmitter.EventEmitter = EventEmitter;

//
// Expose the module.
//
if ('undefined' !== typeof module) {
  module.exports = EventEmitter;
}

}
};
const cache=Object.create(null);function req(id){if(Object.hasOwn(externals,id))return externals[id];if(cache[id])return cache[id].exports;const m={exports:{}};cache[id]=m;modules[id](m,m.exports,req);return m.exports;}
module.exports=req("server/engine-entry.ts");
