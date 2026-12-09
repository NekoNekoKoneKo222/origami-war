
const externals={};
const modules={
"server/engine-entry.ts":function(module,exports,require){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CITY_CROSSING_SPAWNS = exports.CHARACTERS = exports.CpuController = exports.FIXED_DT = exports.BattleSimulation = void 0;
var simulation_1 = require("src/sim/simulation.ts");
Object.defineProperty(exports, "BattleSimulation", { enumerable: true, get: function () { return simulation_1.BattleSimulation; } });
Object.defineProperty(exports, "FIXED_DT", { enumerable: true, get: function () { return simulation_1.FIXED_DT; } });
var cpuController_1 = require("src/ai/cpuController.ts");
Object.defineProperty(exports, "CpuController", { enumerable: true, get: function () { return cpuController_1.CpuController; } });
var characters_1 = require("src/data/characters.ts");
Object.defineProperty(exports, "CHARACTERS", { enumerable: true, get: function () { return characters_1.CHARACTERS; } });
var mapCityCrossing_1 = require("src/data/mapCityCrossing.ts");
Object.defineProperty(exports, "CITY_CROSSING_SPAWNS", { enumerable: true, get: function () { return mapCityCrossing_1.CITY_CROSSING_SPAWNS; } });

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
exports.FIXED_DT = 1 / 60;
exports.MATCH_DURATION = 300;
exports.RESPAWN_TIME = 5.0;
const BASE_MOVE_SPEED = 9.2;
const DASH_SPEED = 24.5;
const DASH_DURATION = 0.19;
const DASH_COOLDOWN = 1.6;
const GRAVITY = 28.0;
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
    if (wid === 'eraser')
        return 30.0;
    if (wid === 'umbrella' || wid === 'railway')
        return 32.0;
    return 35.0;
}
exports.NULL_FATIGUE_MULT = [1.0, 0.85, 0.65, 0.4, 0.2];
function getNullFatigueMultiplier(uses) {
    const idx = Math.min(4, Math.max(0, Math.floor(uses)));
    return exports.NULL_FATIGUE_MULT[idx];
}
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
exports.COMMON_FATIGUE_MULT = [1.0, 1.0, 0.9, 0.8, 0.7];
exports.COMMON_FATIGUE_RECOVERY_DELAY = 2.0;
exports.COMMON_FATIGUE_RECOVERY_RATE = 1.25;
exports.RANGED_NORMAL_DMG_MULT = 1.0;
exports.RANGED_NORMAL_SPEED_MULT = 1.0;
exports.RANGED_NORMAL_RANGE_MULT = 1.0;
exports.RANGED_ATTACK_SLOW_MULT = 0.85;
exports.RANGED_POST_ATTACK_SLOW_SEC = 0.15;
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
        charId === 'crusher');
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
        f.characterId === 'chemist');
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
    if (f.characterId === 'click') {
        const optMult = f.progOptimizeTimer > 0 ? 1.25 : f.progAllyOptimizeTimer > 0 ? 1.125 : 1.0;
        const domSlow = f.chronosSlowedByDominion ? 0.85 : 1.0;
        return Math.max(0.24, (0.32 + postComboBonus) / (optMult * domSlow));
    }
    if (f.characterId === 'aquarium') {
        const optMult = f.progOptimizeTimer > 0 ? 1.25 : f.progAllyOptimizeTimer > 0 ? 1.125 : 1.0;
        const domSlow = f.chronosSlowedByDominion ? 0.85 : 1.0;
        return Math.max(0.28, (0.40 + postComboBonus) / (optMult * domSlow));
    }
    if (f.characterId === 'chemist') {
        const optMult = f.progOptimizeTimer > 0 ? 1.25 : f.progAllyOptimizeTimer > 0 ? 1.125 : 1.0;
        const domSlow = f.chronosSlowedByDominion ? 0.85 : 1.0;
        return Math.max(0.36, (0.55 + postComboBonus) / (optMult * domSlow));
    }
    if (f.characterId === 'bowler') {
        const dominionSlow = f.chronosSlowedByDominion ? 0.85 : 1.0;
        return Math.max(1.2, (1.2 + postComboBonus) / dominionSlow);
    }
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
    const domSlow = f.chronosSlowedByDominion ? 0.85 : 1.0;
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
exports.UNIVERSAL_PARRY_WINDOW = 0.2;
exports.UNIVERSAL_PARRY_COOLDOWN = 4.0;
exports.UNIVERSAL_PARRY_RECOVERY = 0.5;
exports.UNIVERSAL_PARRY_FAIL_COST = 15;
exports.UNIVERSAL_PARRY_REWARD = 10;
exports.UNIVERSAL_PARRY_STAGGER = 0.6;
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
        const pSpawn = mapCityCrossing_1.CITY_CROSSING_SPAWNS[0];
        const pDef = characters_1.CHARACTERS[playerCharId];
        this.fighters.push(this.createFighter('player', pDef.name, playerCharId, true, pSpawn.x, pSpawn.z, 0, 'mobile_attack'));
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
        this.elapsed += dt;
        if (this.mode !== 'sandbox') {
            this.timeRemaining = Math.max(0, this.timeRemaining - dt);
            if (this.timeRemaining <= 0) {
                this.finished = true;
                this.emit('gameover', { rankings: this.getRankings() });
                return;
            }
        }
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
        for (const f of this.fighters) {
            const inp = inputs.get(f.id) ?? this.emptyInput(f);
            this.updateFighter(f, inp, dt);
        }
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
        this.resolveFighterSeparation();
        this.updateProjectiles(dt);
        this.updateSummons(dt);
        this.updateWalls(dt);
        this.updateItemBoxes(dt);
        this.updateJumpPads(dt);
        this.updateTracks(dt);
        this.updateZones(dt);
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
                f.characterId === 'chemist'
                ? 25.0
                : exports.RELEASE_COOLDOWN;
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
            f.releaseCooldown = 25.0;
            this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'aquarium_sky'));
            this.summons = this.summons.filter((s) => !(s.ownerId === f.id && s.isReleaseSummon));
            f.aquariumFishStacks = Math.min(5, f.aquariumFishStacks);
            f.aquariumInSky = false;
            f.aquariumSkyTickTimer = 0;
        }
        else if (f.characterId === 'crusher') {
            f.releaseCooldown = 25.0;
            this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'crusher_factory'));
            f.crusherInFactory = false;
        }
        else if (f.characterId === 'chemist') {
            f.releaseCooldown = 25.0;
            this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'chem_lab'));
            f.chemInLab = false;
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
        if (f.characterId === 'bowler' && rawInp.curveSpin !== undefined) {
            f.bowlerCurveSpin = Math.max(-1, Math.min(1, rawInp.curveSpin));
        }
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
        if (f.chronosTimeStopTimer > 0) {
            f.chronosTimeStopTimer = Math.max(0, f.chronosTimeStopTimer - dt);
            if (f.chronosTimeStopTimer <= 0) {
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
        if (f.characterId === 'bowler' && f.bowlerUltTimer > 0) {
            f.bowlerUltTimer = Math.max(0, f.bowlerUltTimer - dt);
            if (f.bowlerUltThrowsLeft > 0) {
                f.bowlerUltThrowTimer -= dt;
                if (f.bowlerUltThrowTimer <= 0) {
                    f.bowlerUltThrowsLeft--;
                    f.bowlerUltThrowTimer = 1.15;
                    const throwNum = 12 - f.bowlerUltThrowsLeft;
                    const laneOffsets = [-4.2, -2.1, 0, 2.1, 4.2];
                    const laneIdx = (throwNum - 1) % laneOffsets.length;
                    const perpX = -f.bowlerUltDirZ;
                    const perpZ = f.bowlerUltDirX;
                    const lateral = laneOffsets[laneIdx];
                    const lx = this.clampArena(f.bowlerUltOriginX + perpX * lateral);
                    const lz = this.clampArena(f.bowlerUltOriginZ + perpZ * lateral);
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
        const optAccel = f.progOptimizeTimer > 0 ? 1.3 : f.progAllyOptimizeTimer > 0 ? 1.15 : 1.0;
        const studioAccel = f.editorInStudio ? 1.25 : 1.0;
        const dominionAccel = f.chronosInTimeDominion ? 1.3 : 1.0;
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
                    f.editorGlassesLostTimer = 0;
                    this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'editor_dropped_glasses'));
                    this.emit('pickup', { x: f.x, z: f.z, effect: 'speed' });
                }
            }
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
            f.cattiaInSecondCat = false;
            for (const z of this.zones) {
                if (z.ownerId === f.id && z.kind === 'cattia_second_cat' && Math.hypot(f.x - z.x, f.z - z.z) <= z.radius) {
                    f.cattiaInSecondCat = true;
                    break;
                }
            }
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
            if (f.combatLockTimer <= 0) {
                f.animFrameGauge = Math.max(0, f.animFrameGauge - dt * 8.0);
            }
            f.passiveReady = getAnimFrameTier(f.animFrameGauge) === 60 || f.animOverdriveTimer > 0;
        }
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
            for (const tid of Object.keys(f.musicClimaxHitTimers)) {
                f.musicClimaxHitTimers[tid] = Math.max(0, f.musicClimaxHitTimers[tid] - dt);
                if (f.musicClimaxHitTimers[tid] <= 0)
                    delete f.musicClimaxHitTimers[tid];
            }
            if (f.musicClimaxTimer > 0) {
                f.musicClimaxTimer = Math.max(0, f.musicClimaxTimer - dt);
                const beatInterval = (60 / f.musicBpm) * 2.0;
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
                            f.musicClimaxHitTimers[other.id] = 0.85;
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
        f.crusherDefDownTimer = Math.max(0, f.crusherDefDownTimer - dt);
        f.crusherMachineStopTimer = Math.max(0, f.crusherMachineStopTimer - dt);
        f.crusherRivalBanterCd = Math.max(0, f.crusherRivalBanterCd - dt);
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
        if (f.resonanceBuffTimer > 0) {
            f.resonanceBuffTimer = Math.max(0, f.resonanceBuffTimer - dt);
            f.resonanceProcCd = Math.max(0, f.resonanceProcCd - dt);
            if (f.resonanceKind === 'cat_tower' && f.characterId === 'cattia' && f.resonanceProcCd <= 0 && f.resonanceProcsLeft > 0) {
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
        if (f.characterId === 'unknown') {
            if (f.unknownComboResetTimer > 0) {
                f.unknownComboResetTimer = Math.max(0, f.unknownComboResetTimer - dt);
                if (f.unknownComboResetTimer <= 0)
                    f.unknownComboStep = 0;
            }
            if (f.unknownSeparatedTimer > 0) {
                f.unknownSeparatedTimer = Math.max(0, f.unknownSeparatedTimer - dt);
                if (f.unknownSeparatedTimer <= 0) {
                    this.returnUnknownSoul(f, 'timeout');
                }
            }
            if (f.unknownPossessedTimer > 0) {
                f.unknownPossessedTimer = Math.max(0, f.unknownPossessedTimer - dt);
                f.ultGauge = 0;
                if (f.unknownPossessedTimer <= 0) {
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
            if (f.unknownSeparatedTimer > 0)
                f.unknownState = 'SEPARATED';
            else if (f.unknownPossessedTimer > 0)
                f.unknownState = 'POSSESSED';
            else if (f.imaginationReleased)
                f.unknownState = 'DREAM_LEAK';
            else
                f.unknownState = 'NORMAL';
        }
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
            f.clickUndoSampleTimer += dt;
            if (f.clickUndoSampleTimer >= 0.15) {
                f.clickUndoSampleTimer = 0;
                f.clickUndoHistory.push({ t: this.elapsed, x: f.x, z: f.z });
                while (f.clickUndoHistory.length > 20 && this.elapsed - f.clickUndoHistory[0].t > 2.8) {
                    f.clickUndoHistory.shift();
                }
            }
            const maxSlots = f.imaginationReleased ? 5 : 3;
            if (rawInp.clickClipboardSelect !== undefined && rawInp.clickClipboardSelect >= 0 && rawInp.clickClipboardSelect < maxSlots) {
                f.clickActiveSlot = rawInp.clickClipboardSelect;
            }
            if (rawInp.clickDesktopApp && f.imaginationReleased && f.clickDesktopAppCd <= 0) {
                this.launchClickDesktopApp(f, rawInp.clickDesktopApp);
            }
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
        if (f.universalParryTimer > 0) {
            f.universalParryTimer -= dt;
            if (f.universalParryTimer <= 0) {
                f.universalParryTimer = 0;
                if (!f.universalParryTriggered) {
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
        if (inp.releaseTogglePressed && f.stunTimer <= 0) {
            if (f.characterId === 'null') {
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
            }
            else if (f.characterId === 'editor' && f.editorGlassesLostTimer > 0) {
            }
            else if (f.imaginationReleased) {
                this.deactivateRelease(f, true);
            }
            else if (f.releaseCooldown <= 0 &&
                f.imagination >= (f.characterId === 'bowler' || f.characterId === 'chronos' || f.characterId === 'crusher' || f.characterId === 'chemist' ? 15 : exports.RELEASE_MIN_IMAG)) {
                if (!(this.sandboxInfinite && f.isPlayer)) {
                    const actCost = f.characterId === 'bowler' || f.characterId === 'chronos' || f.characterId === 'crusher' || f.characterId === 'chemist' ? 15 : exports.RELEASE_ACTIVATION_COST;
                    f.imagination = Math.max(0, f.imagination - actCost);
                }
                f.imaginationReleased = true;
                f.releaseTimer = exports.RELEASE_MAX_DURATION;
                f.skillGlowTimer = 1.0;
                if (f.characterId === 'unknown') {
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
                    this.emit('prog_update_toast', { fighterId: f.id, isPlayer: f.isPlayer });
                    for (const gz of this.zones) {
                        if (gz.ownerId === f.id && gz.kind === 'prog_game_world') {
                            gz.enhancedV2 = true;
                        }
                    }
                }
                else if (f.characterId === 'editor') {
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
                    for (const w of this.walls) {
                        if (w.ownerId === f.id && w.isConstBlock) {
                            w.maxHp = Math.round(w.maxHp * 1.2);
                            w.hp = Math.min(w.maxHp, Math.round(w.hp * 1.2));
                        }
                    }
                    this.tryTriggerSpecialResonance(f);
                }
                else if (f.characterId === 'bowler') {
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
        let inGameWorld = false;
        for (const z of this.zones) {
            if ((z.kind === 'game_world' || z.kind === 'prog_game_world') && Math.hypot(f.x - z.x, f.z - z.z) <= z.radius) {
                inGameWorld = true;
                break;
            }
        }
        const onTrack = this.isPointOnTrack(f.x, f.z);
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
        if (f.characterId === 'editor' && (f.editorUploadLikesLeft > 0 || f.editorUploadCommentsLeft > 0)) {
            f.editorUploadTimer -= dt;
            if (f.editorUploadTimer <= 0 && this.projectiles.length < 56) {
                f.editorUploadTimer = 0.085;
                const fireComment = f.editorUploadCommentsLeft > 0 &&
                    (f.editorUploadLikesLeft <= 0 || (f.editorUploadLikesLeft + f.editorUploadCommentsLeft) % 2 === 0);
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
        if (f.imaginationReleased) {
            f.releaseTimer -= dt;
            if (!(this.sandboxInfinite && f.isPlayer)) {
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
        if (f.combatLockTimer <= 0 && f.hp < f.maxHp) {
            f.hp = Math.min(f.maxHp, f.hp + 7.5 * dt);
        }
        this.addUltGauge(f, dt * 1.4);
        f.autoAimTargetDist = inp.aimTargetDist ?? null;
        if (f.stunTimer <= 0) {
            const aimLen = Math.hypot(inp.aimX, inp.aimZ);
            if (aimLen > 0.05) {
                f.facingX = inp.aimX / aimLen;
                f.facingZ = inp.aimZ / aimLen;
            }
        }
        f.attackingFlag = f.attackAnimTimer > 0 || f.isCharging;
        if (f.editorHyperTimer > 0) {
            const prevTimer = f.editorHyperTimer;
            f.editorHyperTimer = Math.max(0, f.editorHyperTimer - dt);
            const stepDt = prevTimer - f.editorHyperTimer;
            const hyperSpeed = 40.0;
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
                        f.editorHyperHitTimers[other.id] = 0.05;
                        other.invulnTimer = 0;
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
                f.attackRecoveryTimer = 0.6;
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
            f.vx = 0;
            f.vz = 0;
            f.isCharging = false;
            f.chargeTimer = 0;
        }
        else if (f.stunTimer > 0) {
            f.vx *= Math.pow(0.05, dt);
            f.vz *= Math.pow(0.05, dt);
            f.isCharging = false;
            f.chargeTimer = 0;
        }
        else {
            let mx = inp.moveX;
            let mz = inp.moveZ;
            const mLen = Math.hypot(mx, mz);
            if (mLen > 1) {
                mx /= mLen;
                mz /= mLen;
            }
            const isMeleeChar = isMeleeArchetype(f.characterId);
            const baseSpeed = BASE_MOVE_SPEED * wDef.combat.moveSpeedMult * (isMeleeChar ? exports.MELEE_SPEED_MULT : 1.0);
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
            if (f.characterId === 'construction' && f.constTitanTimer > 0 && f.constTitanParts.legs.broken) {
                buffMult *= 0.6;
            }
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
            buffMult = Math.min(exports.MAX_MOVE_SPEED_BUFF_MULT, buffMult);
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
                        f.cattiaPounceReadyTimer = 1.25;
                        f.cattiaSoulWord = 'とびつく！';
                        f.cattiaSoulWordTimer = 1.0;
                    }
                }
                const dashCol = unknownPossessed ? 0x991b1b : wDef.colorHex;
                this.emit('dash', { fighterId: f.id, x: f.x, z: f.z, dirX: dx, dirZ: dz, color: dashCol });
            }
            else if (inp.ultPressed && this.canUseUlt(f)) {
                this.executeUltimate(f);
            }
            else if (inp.skill1Pressed && this.canUseSkill1(f)) {
                this.executeSkill1(f);
            }
            else if (inp.skill2Pressed && this.canUseSkill2(f)) {
                this.executeSkill2(f);
            }
            else if (!lockedByParryRecovery && f.universalParryTimer <= 0 && f.sealAttackTimer <= 0) {
                this.handleNormalAndChargeAttack(f, inp.attackHeld, dt);
            }
        }
        if (f.y > 0 || f.vy !== 0) {
            f.y += f.vy * dt;
            f.vy -= GRAVITY * dt;
            if (f.y <= 0) {
                f.y = 0;
                f.vy = 0;
            }
        }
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
        if (this.elapsed < f.nextAttackAllowedTime)
            return;
        const w = weapons_1.WEAPONS[f.weaponId];
        const rel = f.imaginationReleased;
        const isUnknownPossessed = f.characterId === 'unknown' && f.unknownPossessedTimer > 0;
        const isPurePhysical = f.characterId === 'unknown' && !isUnknownPossessed;
        const usesCommonFatigue = !isPurePhysical && f.characterId !== 'null';
        const isRanged = isRangedNormalAttack(f);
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
        let postComboBonus = 0;
        if (f.weaponId === 'enigma' && f.unknownComboStep % 3 === 2)
            postComboBonus = 0.1;
        else if (f.weaponId === 'glasses' && f.editorComboStep % 3 === 2)
            postComboBonus = 0.08;
        else if (f.weaponId === 'catheadband' && f.cattiaComboStep % 3 === 2)
            postComboBonus = 0.1;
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
            f.rangedAttackSlowTimer = Math.max(f.rangedAttackSlowTimer, f.attackAnimTimer + exports.RANGED_POST_ATTACK_SLOW_SEC);
        }
        f.combatLockTimer = Math.max(f.combatLockTimer, 2.2);
        const attackId = `atk_${this.nextAttackId++}`;
        const baseAngle = Math.atan2(f.facingZ, f.facingX);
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
                    this.spawnProjectile(f, 'water_wave', f.facingX, f.facingZ, 22, 0.95, Math.max(4, Math.round(13 * fatigueMult)), 8.5, 0.52, true, true, 0x38bdf8, `${attackId}_w`, false, 0, { deflectable: false });
                }
                break;
            }
            case 'stopsign': {
                this.applySafeForwardLunge(f, 0.38);
                if (rel) {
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
                    const dmg = Math.max(6, Math.round(w.combat.normalDamage * fatigueMult));
                    this.performMeleeArc(f, 4.2, 1.95, dmg, 14.5, w.colorHex, false, attackId, 'normal', 0.9, false, true);
                }
                break;
            }
            case 'paintbrush': {
                const dmg = Math.max(2, Math.round(w.combat.normalDamage * totalDmgMult));
                this.spawnProjectile(f, 'ink', f.facingX, f.facingZ, 21 * rangedSpdMult, 0.44, dmg, 6.0, 0.9 * rangedRangeMult, false, true, w.colorHex, attackId, false, 0, { deflectable: true, applyOptimalRange: true });
                if (rel) {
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
                const bounces = rel ? 3 : 2;
                const dmg = Math.max(3, Math.round(w.combat.normalDamage * totalDmgMult));
                this.spawnProjectile(f, 'prism_beam', f.facingX, f.facingZ, 28 * rangedSpdMult, 0.36, dmg, 5.5, 0.85 * rangedRangeMult, false, true, 0xe2e8f0, attackId, false, 0, { bouncesLeft: bounces, reflectedCloneIds: new Set(), isMimic: false, deflectable: true, applyOptimalRange: true });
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
                this.applySafeForwardLunge(f, step === 2 || pounceActive ? 0.5 : 0.38);
                const hitsLanded = this.performMeleeArc(f, range, arc, dmg, kb, clawCol, step === 2, attackId, bondCoop ? 'heavy' : step === 2 ? 'normal' : 'light', 0, false, true);
                this.emit('cattia_sfx', { kind: 'scratch', step, isPlayer: f.isPlayer });
                if (bondCoop) {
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
                    this.addCattiaBond(f, 25);
                }
                if (!bondCoop && step === 2 && hitsLanded > 0 && f.cattiaPlayfulCd <= 0) {
                    f.cattiaPlayfulCd = 4.0;
                    f.cattiaSoulWord = 'じゃれちゃう♪';
                    f.cattiaSoulWordTimer = 1.4;
                    this.performMeleeArc(f, range + 0.4, 1.9, inDomain ? 12 : 8, 5.0, 0xe0f2fe, false, `${attackId}_play`, 'light', 0, false, false);
                }
                const ultActive = this.isUltActive(f);
                if ((inDomain || ultActive) && f.cattiaWaveCd <= 0) {
                    f.cattiaWaveCd = 0.9;
                    const waveDmg = Math.max(3, Math.round(((ultActive ? 10 : 7) + (inDomain && ultActive ? 4 : 0)) * fatigueMult));
                    this.spawnProjectile(f, 'cat_claw_wave', f.facingX, f.facingZ, 23.0, 0.48, waveDmg, 4.5, 0.38, true, true, ultActive ? 0xfef3c7 : 0x93c5fd, `${attackId}_soul`, false, 0, { noUltCharge: true, deflectable: false });
                }
                break;
            }
            case 'flipbook': {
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
                this.applySafeForwardLunge(f, step === 2 ? 0.5 : 0.25);
                f.animLastAttackDirX = f.facingX;
                f.animLastAttackDirZ = f.facingZ;
                f.animLastAttackDmg = dmg;
                f.animLastAttackRange = range;
                f.animLastAttackStep = step;
                f.animHasRecordedAttack = true;
                const hits = this.performMeleeArc(f, range, arc, dmg, kb, od ? 0xfef08a : 0xfacc15, step === 2 || od, attackId, step === 2 ? 'normal' : 'light', 0, false, true);
                this.emit('creative_sfx', { kind: 'anim_flip', isPlayer: f.isPlayer });
                if (hits > 0) {
                    f.animFrameGauge = Math.min(100, f.animFrameGauge + 14);
                }
                if (od && hits > 0) {
                    this.performMeleeArc(f, range + 0.35, arc, Math.max(3, Math.round(dmg * 0.22)), 3.0, 0xffffff, false, `${attackId}_od`, 'light', 0, false, false);
                }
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
                const beat = evaluateMusicBeat(this.elapsed, f.musicBpm, f.musicInLiveStage);
                f.musicLastRating = beat.rating;
                f.musicLastRatingTimer = 1.1;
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
                const hasPointBlankEnemy = this.fighters.some((other) => other.alive && other.id !== f.id && other.team !== f.team && Math.hypot(other.x - f.x, other.z - f.z) <= 2.65);
                const isTurkey = f.bowlerNextBonus === 'turkey';
                const isStrike = f.bowlerNextBonus === 'strike';
                const inLane = f.bowlerInMyLane;
                const baseDmg = w.combat.normalDamage * (isTurkey ? 1.4 : isStrike ? 1.3 : 1.0) * (inLane ? 1.15 : 1.0);
                const finalDmg = Math.max(8, Math.round(baseDmg * fatigueMult));
                if (hasPointBlankEnemy && !isTurkey) {
                    if (isStrike)
                        f.bowlerNextBonus = 'none';
                    this.performMeleeArc(f, 3.2, 1.85, finalDmg, 11.5, 0xef4444, true, attackId, 'heavy', 0, false, true);
                    this.emit('time_strike_sfx', { kind: 'bowling_roll', isPlayer: f.isPlayer });
                }
                else {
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
                const dmg = Math.max(3, Math.round(w.combat.normalDamage * totalDmgMult));
                this.spawnProjectile(f, 'aqua_shot', f.facingX, f.facingZ, 22 * rangedSpdMult, 0.42, dmg, 5.0, 0.48 * rangedRangeMult, false, true, 0x38bdf8, attackId, false, 0, { deflectable: true, applyOptimalRange: true });
                break;
            }
            case 'toolbox': {
                const dmg = Math.max(6, Math.round(w.combat.normalDamage * fatigueMult));
                this.applySafeForwardLunge(f, 0.35);
                this.performMeleeArc(f, 4.3, 1.95, dmg, 11.0, 0xfacc15, true, attackId, 'heavy', 0, false, true);
                this.damageCrusherDeployablesInArc(f, 4.3, 1.95, Math.round(dmg * 2.0 * (f.imaginationReleased ? 1.35 : 1.0)));
                break;
            }
            case 'chemkit': {
                const palette = ['red', 'blue', 'green'];
                const chemKind = f.chemFormula[0] ?? palette[f.chemLastColorIdx % 3];
                f.chemLastColorIdx = (f.chemLastColorIdx + 1) % 3;
                const col = this.getChemColor(chemKind);
                const dmg = Math.max(4, Math.round(w.combat.normalDamage * totalDmgMult * (f.chemInLab ? 1.2 : 1.0)));
                this.spawnProjectile(f, 'chem_flask', f.facingX, f.facingZ, 21.5 * rangedSpdMult, 0.44, dmg, 4.5, 0.56 * rangedRangeMult, false, true, col, attackId, false, 0, { deflectable: true, applyOptimalRange: true, chemKind });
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
                const palette = ['red', 'blue', 'green'];
                const chemKind = f.chemFormula[0] ?? palette[f.chemLastColorIdx % 3];
                f.chemLastColorIdx = (f.chemLastColorIdx + 1) % 3;
                const col = this.getChemColor(chemKind);
                this.spawnProjectile(f, 'chem_heavy', f.facingX, f.facingZ, 18.5, 0.56, Math.round(w.combat.chargeDamage * (f.chemInLab ? 1.2 : 1.0)), 9.0, 0.58, false, true, col, attackId, false, 0, { deflectable: true, chemKind });
                break;
            }
            case 'toolbox': {
                const structMult = f.imaginationReleased ? 2.7 : 2.0;
                this.spawnProjectile(f, 'crusher_drill', f.facingX, f.facingZ, 22.0, 0.92, w.combat.chargeDamage, 13.5, 0.34, true, false, 0xef4444, attackId, false, 0, { structDmgMult: structMult, armorPiercePct: 0.5, titanPartDmgMult: 1.8 });
                this.cameraShake = Math.max(this.cameraShake, 0.26);
                break;
            }
            case 'fishbowl': {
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
                this.performMeleeArc(f, rel ? 6.4 : 5.4, rel ? 2.9 : 2.3, rel ? 34 : 30, 14.0, 0x38bdf8, true, attackId, 'heavy');
                if (rel) {
                    this.spawnProjectile(f, 'digital_burst', f.facingX, f.facingZ, 28, 0.85, 22, 12.0, 0.85, true, true, 0x38bdf8, attackId, false);
                }
                f.vx += f.facingX * 8;
                f.vz += f.facingZ * 8;
                break;
            }
            case 'umbrella': {
                f.parryTimer = 1.55;
                if (rel) {
                    this.performMeleeArc(f, 4.6, Math.PI * 2, 14, 15.0, 0x38bdf8, true, attackId, 'normal');
                }
                break;
            }
            case 'stopsign': {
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
                const cloneDist = this.resolveCastDist(f, 5.8, 2.0, 7.5);
                const spawnPt = this.findSafePoint(f.x + f.facingX * cloneDist, f.z + f.facingZ * cloneDist, f.radius);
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
                f.progChaos = Math.min(100, f.progChaos + 20);
                const mode = getProgBalanceMode(f.progChaos);
                const bugDist = this.resolveCastDist(f, 6.0, 1.5, 10.0);
                const bx = this.clampArena(f.x + f.facingX * bugDist);
                const bz = this.clampArena(f.z + f.facingZ * bugDist);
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
                const cutDist = this.resolveCastDist(f, 4.2, 1.5, 6.5);
                const cx = this.clampArena(f.x + f.facingX * cutDist);
                const cz = this.clampArena(f.z + f.facingZ * cutDist);
                const cutW = 3.4;
                const cutD = 5.0;
                const myCuts = this.zones.filter((z) => z.ownerId === f.id && z.kind === 'editor_cut_zone');
                if (myCuts.length >= 2) {
                    const oldest = myCuts[0];
                    const idx = this.zones.indexOf(oldest);
                    if (idx >= 0)
                        this.zones.splice(idx, 1);
                    this.pushFightersOutOfRestoredCut(oldest);
                }
                const overlapsStatic = this.pointHitsStaticObstacle(cx, cz, 2.1);
                let overlapsEnemyWall = false;
                for (const wl of this.walls) {
                    if (wl.ownerId !== f.id && Math.hypot(wl.x - cx, wl.z - cz) <= 3.4) {
                        wl.hp -= 55;
                        overlapsEnemyWall = true;
                    }
                }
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
                if (overlapsStatic || overlapsEnemyWall) {
                    this.spawnProjectile(f, 'cut_rock', f.facingX, f.facingZ, 20, 1.15, 30, 15.5, 0.95, true, false, 0xf43f5e, attackId, false, 0, undefined, { x: cx, z: cz });
                }
                else {
                    this.spawnProjectile(f, 'cut_ground', f.facingX, f.facingZ, 24, 0.85, 22, 11.0, 0.8, true, true, 0xa855f7, attackId, false, 0, undefined, { x: cx, z: cz });
                }
                break;
            }
            case 'catheadband': {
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
                const range = 7.2;
                const arc = 1.75;
                this.performMeleeArc(f, range, arc, 22, 13.5, 0x22d3ee, true, attackId, 'normal', 0, false, false);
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
                    this.placeConstBlocks(f, 3);
                    if (f.imaginationReleased) {
                        f.attackAnimTimer = 0.14;
                    }
                    this.emit('creative_sfx', { kind: 'block_place', isPlayer: f.isPlayer });
                }
                break;
            }
            case 'bowling': {
                const inLane = f.bowlerInMyLane;
                const spin = Math.abs(f.bowlerCurveSpin) < 0.08 ? 0.5 : f.bowlerCurveSpin;
                const speed = 15.0 * (inLane ? 1.3 : 1.0);
                const dmg = Math.round(28 * (inLane ? 1.15 : 1.0));
                const hasPins = this.getBowlerPinCount(f.id) > 0;
                if (hasPins)
                    this.registerBowlerFrameThrow(f);
                const bounces = inLane ? 2 : f.resonanceKind === 'custom_alley' && f.resonanceBuffTimer > 0 ? 2 : 0;
                const baseAng = Math.atan2(f.facingZ, f.facingX) - spin * 0.42;
                this.spawnProjectile(f, 'bowling_curve', Math.cos(baseAng), Math.sin(baseAng), speed, 0.66, dmg, 12.5, 1.75, true, true, 0xf97316, attackId, false, 0, {
                    curveAccel: spin * 1.35,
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
                    life: 2.5,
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
                                this.damageTitanPart(other, f, Math.round(38 * facMult));
                            }
                            else {
                                other.crusherDefDownTimer = Math.max(other.crusherDefDownTimer, 5.0);
                            }
                        }
                    }
                }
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
        }
    }
    executeSkill2(f) {
        if (!this.canUseSkill2(f))
            return;
        const w = weapons_1.WEAPONS[f.weaponId];
        const rel = f.imaginationReleased;
        if (f.weaponId === 'blocks' && f.constTitanTimer <= 0) {
            f.constMenuTimer = f.constMenuTimer > 0 ? 0 : 4.5;
            return;
        }
        const isUnknownPos = f.characterId === 'unknown' && f.unknownPossessedTimer > 0;
        const s2Cost = isUnknownPos ? 20 : getEffectiveImagCost(f, w.combat.skill2Imagination);
        f.imagination = Math.max(0, f.imagination - s2Cost);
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
                f.rideTimer = rel ? 0.8 : 0.65;
                f.rideDirX = f.facingX;
                f.rideDirZ = f.facingZ;
                f.invulnTimer = Math.max(f.invulnTimer, 0.4);
                break;
            }
            case 'enigma': {
                if (f.unknownPossessedTimer > 0) {
                    f.unknownRushTimer = 0.42;
                    f.unknownRushDirX = f.facingX;
                    f.unknownRushDirZ = f.facingZ;
                    f.invulnTimer = Math.max(f.invulnTimer, 0.28);
                    this.emit('dash', { fighterId: f.id, x: f.x, z: f.z, dirX: f.facingX, dirZ: f.facingZ, color: 0xdc2626 });
                }
                else {
                    if (f.imaginationReleased) {
                        this.deactivateRelease(f, false);
                    }
                    f.skill2Cooldown = 0;
                    f.unknownSeparatedTimer = 10.0;
                    f.unknownState = 'SEPARATED';
                    const sx = this.clampArena(f.x + f.facingX * 2.2);
                    const sz = this.clampArena(f.z + f.facingZ * 2.2);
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
                    this.emit('slash', { x: oldX, z: oldZ, angle: 0, radius: 2.2, arc: Math.PI * 2, color: 0xe2e8f0, weaponId: 'handmirror', isHeavy: false });
                    this.emit('slash', { x: f.x, z: f.z, angle: 0, radius: 2.2, arc: Math.PI * 2, color: 0x38bdf8, weaponId: 'handmirror', isHeavy: false });
                }
                break;
            }
            case 'mouse': {
                this.executeClickPaste(f, attackId);
                break;
            }
            case 'laptop': {
                f.progChaos = Math.max(0, f.progChaos - 20);
                f.progOptimizeTimer = 8.0;
                f.slowTimer = 0;
                f.slowFactor = 0.55;
                const hadBugZone = this.zones.some((z) => z.ownerId === f.id && z.kind === 'bug_space');
                if (hadBugZone) {
                    this.zones = this.zones.filter((z) => !(z.ownerId === f.id && z.kind === 'bug_space'));
                    f.imagination = Math.min(f.maxImagination, f.imagination + 15);
                }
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
                const recDmg = Math.max(3, Math.round((f.animHasRecordedAttack ? f.animLastAttackDmg : 14) * 0.35));
                const recRange = f.animHasRecordedAttack ? f.animLastAttackRange : 3.6;
                const recDirX = f.animHasRecordedAttack ? f.animLastAttackDirX : f.facingX;
                const recDirZ = f.animHasRecordedAttack ? f.animLastAttackDirZ : f.facingZ;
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
                const nextBpm = f.musicBpm === 120 ? 180 : f.musicBpm === 180 ? 90 : 180;
                f.musicBpm = nextBpm;
                f.musicBpmTimer = 8.0;
                this.emit('creative_sfx', { kind: 'bpm_switch', bpm: nextBpm, isPlayer: f.isPlayer });
                break;
            }
            case 'blocks': {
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
                this.spawnBowlerPins(f);
                this.emit('time_strike_sfx', { kind: 'pin_crash', count: 2, isPlayer: f.isPlayer });
                break;
            }
            case 'pocketwatch': {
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
                    f.x = this.clampArena(sample.x);
                    f.z = this.clampArena(sample.z);
                    f.vx = 0;
                    f.vz = 0;
                    this.resolveFighterCollisions(f, false);
                    f.slowTimer = 0;
                    f.stunTimer = 0;
                    f.bugHitboxTimer = 0;
                    f.bugGhostTimer = 0;
                }
                this.emit('time_strike_sfx', { kind: 'rewind', isPlayer: f.isPlayer });
                break;
            }
            case 'fishbowl': {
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
                this.spawnProjectile(f, 'crusher_stop_plug', f.facingX, f.facingZ, 24.0, 0.55, 20, 6.5, 0.64, false, true, 0xef4444, attackId, false, 0, { slowDuration: 2.5, slowFactor: 0.6, structDmgMult: 2.0 });
                break;
            }
            case 'chemkit': {
                this.executeChemReaction(f, attackId);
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
                f.nullUltComboTimer = 1.35;
                f.nullUltComboStep = 0;
                break;
            }
            case 'handmirror': {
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
                f.musicClimaxTimer = 15.0;
                f.musicClimaxBeatTimer = 0.55;
                f.musicClimaxTelegraph = 0;
                f.musicClimaxHitTimers = {};
                this.tryTriggerSpecialResonance(f);
                break;
            }
            case 'blocks': {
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
                const rivalCrusher = this.fighters.find((ft) => ft.alive && ft.characterId === 'crusher');
                if (rivalCrusher) {
                    this.emitCrusherRivalBanter(rivalCrusher, f, 'titan');
                }
                break;
            }
            case 'bowling': {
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
        }
    }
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
        if (canDeflect && attacker.deflectCooldown <= 0 && this.projectiles.length > 0) {
            const maxCheckDist = range + 1.1;
            const maxCheckDistSq = maxCheckDist * maxCheckDist;
            for (let pi = this.projectiles.length - 1; pi >= 0; pi--) {
                const p = this.projectiles[pi];
                if (!p.deflectable || p.pierce || p.unparryable || p.ownerId === attacker.id)
                    continue;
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
        const crusherStructMult = attacker.characterId === 'crusher' ? 2.0 * (attacker.imaginationReleased ? 1.35 : 1.0) : 1.0;
        for (const wall of this.walls) {
            if (wall.ownerId === attacker.id)
                continue;
            if (Math.hypot(wall.x - attacker.x, wall.z - attacker.z) < range + wall.width * 0.4) {
                this.damageWallByAttacker(wall, attacker, Math.round(damage * crusherStructMult));
            }
        }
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
        return dot > 0.1;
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
            let destroyed = false;
            for (const wall of this.walls) {
                if (wall.ownerId === p.ownerId)
                    continue;
                if (this.pointHitsWall(p.x, p.z, p.radius, wall)) {
                    if (isBowlingBall && wall.isConstBlock && (p.bouncesLeft ?? 0) > 0) {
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
                        this.triggerBowlerPinChain(projOwner, s, p);
                        continue;
                    }
                    else if (p.kind === 'prism_beam' &&
                        s.kind === 'mirror_clone' &&
                        s.ownerId === p.ownerId &&
                        (p.bouncesLeft ?? 0) > 0 &&
                        !(p.reflectedCloneIds && p.reflectedCloneIds.has(s.id))) {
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
            const owner = this.fighters.find((f) => f.id === p.ownerId) ?? null;
            for (const f of this.fighters) {
                if (!f.alive || f.id === p.ownerId || p.hitIds.has(f.id))
                    continue;
                const dist = Math.hypot(f.x - p.x, f.z - p.z);
                if (dist <= f.radius + p.radius) {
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
                    let projDmg = p.damage;
                    const targetIsTitan = f.characterId === 'construction' && f.constTitanTimer > 0;
                    if (p.kind === 'crusher_demo_arm' && targetIsTitan) {
                        projDmg = Math.round(f.constTitanMaxHp * 0.35);
                    }
                    else if (p.kind === 'crusher_drill' && targetIsTitan && p.structDmgMult) {
                        projDmg = Math.round(projDmg * p.structDmgMult);
                    }
                    if (p.applyOptimalRange && p.spawnX !== undefined && p.spawnZ !== undefined) {
                        const travelDist = Math.hypot(f.x - p.spawnX, f.z - p.spawnZ);
                        projDmg = Math.max(1, Math.round(projDmg * getOptimalRangeMultiplier(travelDist)));
                    }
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
                    if (landed && owner && owner.characterId === 'editor' && (p.kind === 'cut_ground' || p.kind === 'cut_rock')) {
                        this.awardEditorEngagement(owner, 0, 2);
                    }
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
                    if (landed && owner && owner.characterId === 'aquarium' && (p.kind === 'aqua_shot' || p.kind === 'aqua_burst' || p.kind === 'aqua_shark')) {
                        this.addAquariumFish(owner, 1);
                    }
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
                continue;
            }
            if (s.kind === 'aquarium_fish') {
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
                    const maxTurn = 3.2 * dt;
                    const newA = curA + Math.max(-maxTurn, Math.min(maxTurn, diff));
                    s.facingX = Math.cos(newA);
                    s.facingZ = Math.sin(newA);
                }
                s.vx = s.facingX * spd;
                s.vz = s.facingZ * spd;
                s.x += s.vx * dt;
                s.z += s.vz * dt;
                if (Math.abs(s.x) > mapCityCrossing_1.ARENA_HALF_SIZE - 0.5 ||
                    Math.abs(s.z) > mapCityCrossing_1.ARENA_HALF_SIZE - 0.5 ||
                    (!this.isPointInEditorCut(s.x, s.z) && this.pointHitsStaticObstacle(s.x, s.z, s.radius * 0.6)) ||
                    this.pointHitsAnyEnemyWall(s.x, s.z, s.radius * 0.6, owner.id)) {
                    this.summons.splice(i, 1);
                    continue;
                }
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
                s.x = this.clampArena(owner.x + owner.facingX * 2.1);
                s.z = this.clampArena(owner.z + owner.facingZ * 2.1);
                s.facingX = owner.facingX;
                s.facingZ = owner.facingZ;
                continue;
            }
            if (s.kind === 'anim_afterimage') {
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
                    s.vx = owner.vx * 0.85;
                    s.vz = owner.vz * 0.85;
                    const nextPt = this.findSafePoint(s.x + s.vx * dt, s.z + s.vz * dt, s.radius);
                    s.x = nextPt.x;
                    s.z = nextPt.z;
                    s.facingX = owner.facingX;
                    s.facingZ = owner.facingZ;
                }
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
                    for (const ally of this.fighters) {
                        if (!ally.alive || ally.team !== owner.team)
                            continue;
                        if (Math.hypot(ally.x - w.x, ally.z - w.z) <= 4.5) {
                            ally.imagination = Math.min(ally.maxImagination, ally.imagination + 6.0 * dt);
                        }
                    }
                }
                else if (w.desktopAppKind === 'portal' && w.portalPairId) {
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
                            continue;
                        if (Math.hypot(target.x - z.x, target.z - z.z) <= z.radius + target.radius) {
                            target.chronosTimeStopTimer = Math.max(target.chronosTimeStopTimer, 2.0);
                            target.vx = 0;
                            target.vz = 0;
                        }
                    }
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
                                target.sealImmunityTimer = 6.0;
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
                                f.bugHitboxTimer = Math.max(f.bugHitboxTimer, 2.5);
                                f.bugHitboxMult = Math.max(f.bugHitboxMult, hitboxMult);
                            }
                            else if (bugType === 1) {
                                f.slowTimer = Math.max(f.slowTimer, 2.0);
                                f.slowFactor = Math.min(f.slowFactor, slowFac);
                            }
                            else if (bugType === 2) {
                                const ang = Math.random() * Math.PI * 2;
                                const shiftDist = isChaos ? 2.2 : isQuality ? 1.3 : 1.8;
                                const safe = this.findSafePoint(f.x + Math.cos(ang) * shiftDist, f.z + Math.sin(ang) * shiftDist, f.radius);
                                f.x = safe.x;
                                f.z = safe.z;
                            }
                            else if (bugType === 3) {
                                f.bugGhostTimer = Math.max(f.bugGhostTimer, 2.2);
                            }
                            else {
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
                if (z.life <= dt * 1.1) {
                    this.cleanupProgGameWorld(z.id, owner, true);
                    this.zones.splice(i, 1);
                    continue;
                }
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
        if (attacker && attacker.id !== target.id && attacker.team === target.team)
            return false;
        const attackId = opts?.attackId ?? `hit_${this.nextAttackId++}`;
        const prevHitTs = target.recentHitAttackIds.get(attackId);
        if (prevHitTs !== undefined && this.elapsed - prevHitTs < 1.5) {
            return false;
        }
        const unparryable = opts?.unparryable ?? false;
        const isMelee = opts?.isMelee ?? false;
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
        if (target.characterId === 'construction' &&
            target.constTitanTimer > 0 &&
            target.constTitanShieldTimer > 0 &&
            (!attacker || this.isFrontalHit(target, attacker.x, attacker.z))) {
            this.emit('reflect', { x: target.x, z: target.z, color: 0xfacc15 });
            return false;
        }
        if (this.mode === 'sandbox' && this.sandboxSettings.playerInvincible && target.isPlayer) {
            return false;
        }
        let drMult = 1.0;
        if (target.characterId === 'signal' && target.passiveBuffTimer > 0)
            drMult *= 0.8;
        if (target.cattiaPurrBuffTimer > 0)
            drMult *= target.cattiaPurrDrMult;
        if (target.characterId === 'musician' && target.musicBpm === 90)
            drMult *= 0.9;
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
        const targetIsTitan = target.characterId === 'construction' && target.constTitanTimer > 0 && target.constTitanHp > 0;
        if (targetIsTitan && !target.constTitanParts.armor.broken) {
            drMult *= 0.85;
        }
        let analysisPierce = 0;
        let crusherBonusMult = 1.0;
        if (attacker && attacker.characterId === 'crusher') {
            analysisPierce = this.advanceCrusherAnalysis(attacker, target.id);
            if (targetIsTitan) {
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
        if (targetIsTitan) {
            target.constTitanHp = Math.max(0, target.constTitanHp - finalDamage);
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
        if (victim.imaginationReleased) {
            this.deactivateRelease(victim, false);
        }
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
        this.projectiles = this.projectiles.filter((pr) => !(pr.ownerId === victim.id && pr.kind === 'cat_feint'));
        if (victim.characterId === 'cattia') {
            victim.cattiaMood = 'snuggle';
            victim.cattiaSoulWord = 'そばにいるよ';
            victim.cattiaSoulWordTimer = 5.0;
        }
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
        for (const gz of this.zones.filter((z) => z.ownerId === victim.id && z.kind === 'prog_game_world')) {
            this.cleanupProgGameWorld(gz.id, victim, true);
        }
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
    returnUnknownSoul(f, reason) {
        this.summons = this.summons.filter((s) => !(s.ownerId === f.id && s.kind === 'unknown_soul'));
        f.unknownSeparatedTimer = 0;
        f.unknownState =
            f.unknownPossessedTimer > 0 ? 'POSSESSED' : f.imaginationReleased ? 'DREAM_LEAK' : 'NORMAL';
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
        this.spawnProjectile(f, 'unknown_beam', f.unknownCannonDirX, f.unknownCannonDirZ, 34, rad, dmg, enh ? 15.0 : 10.0, 0.68, true, false, enh ? 0xef4444 : 0x991b1b, atkId, false, 0, { slowDuration: 2.0, slowFactor: 0.7 });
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
                f.nullManifestKind = 'blade';
                f.nullManifestTimer = 0.28;
                this.performMeleeArc(f, 4.8, 2.3, 18, 8.0, 0xf8fafc, false, atkId, 'normal');
            }
            else if (step === 1) {
                f.nullManifestKind = 'shield';
                f.nullManifestTimer = 0.28;
                f.vx += f.facingX * 14;
                f.vz += f.facingZ * 14;
                this.performMeleeArc(f, 3.8, 1.8, 18, 12.0, 0xe2e8f0, true, atkId, 'normal');
            }
            else if (step === 2) {
                f.nullManifestKind = 'shot';
                f.nullManifestTimer = 0.28;
                const base = Math.atan2(f.facingZ, f.facingX);
                for (const off of [-0.18, 0, 0.18]) {
                    const a = base + off;
                    this.spawnProjectile(f, 'null_shot', Math.cos(a), Math.sin(a), 28, 0.48, 16, 7.0, 0.75, true, true, 0xf8fafc, atkId, false);
                }
            }
            else if (step === 3) {
                f.nullManifestKind = 'wing';
                f.nullManifestTimer = 0.28;
                f.vx += f.facingX * 18;
                f.vz += f.facingZ * 18;
                this.performMeleeArc(f, 4.4, 2.1, 20, 10.0, 0xf8fafc, true, atkId, 'normal');
            }
            else if (step === 4) {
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
            f.clickShieldTimer = 4.0;
            f.clickShieldHp = Math.max(20, Math.round(f.maxHp * 0.2));
            this.emit('reflect', { x: f.x, z: f.z, color: 0x22d3ee });
        }
        else if (choice === 'refresh') {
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
            this.spawnProjectile(f, 'click_heavy', f.facingX, f.facingZ, 24.0, 0.55, 18, 8.5, 0.75, false, true, 0x22d3ee, attackId, false, 0, { isCopiedAttack: true });
            return;
        }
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
        for (const f of this.fighters) {
            if (!f.alive)
                continue;
            if (Math.hypot(f.x - x, f.z - z) < f.radius + width * 0.45)
                return false;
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
        for (const sp of mapCityCrossing_1.CITY_CROSSING_SPAWNS) {
            if (Math.hypot(x - sp.x, z - sp.z) < 3.0)
                return false;
        }
        for (const ft of this.fighters) {
            if (!ft.alive)
                continue;
            if (Math.hypot(x - ft.x, z - ft.z) < ft.radius + 1.15)
                return false;
        }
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
                const bowler = f.characterId === 'bowler' ? f : ally;
                this.spawnProjectile(bowler, 'bowling_giant', bowler.facingX, bowler.facingZ, 28.0, 0.92, 30, 14.0, 1.2, true, false, 0xa855f7, `res_hbowl_${this.nextAttackId++}`, false, 0, { maxPierceHits: 3, pierceDmgDecay: 0.85, noUltCharge: true, spinAngle: 0 });
            }
            else if (pair.kind === 'custom_alley') {
                const bowler = f.characterId === 'bowler' ? f : ally;
                for (const p of this.projectiles) {
                    if (p.ownerId === bowler.id && (p.kind === 'bowling_ball' || p.kind === 'bowling_curve')) {
                        p.bouncesLeft = Math.min(2, (p.bouncesLeft ?? 0) + 2);
                        p.wallBounceable = true;
                    }
                }
            }
            else if (pair.kind === 'timeline_edit' || pair.kind === 'frame_stop' || pair.kind === 'time_rhythm') {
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
        const rowSpacing = 0.92;
        const colSpacing = 0.88;
        let idx = 0;
        for (let row = 0; row < 4; row++) {
            for (let col = 0; col <= row; col++) {
                const lat = (col - row * 0.5) * colSpacing;
                let px = this.clampArena(apexX + fwdX * (row * rowSpacing) + rightX * lat);
                let pz = this.clampArena(apexZ + fwdZ * (row * rowSpacing) + rightZ * lat);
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
        const hitPins = [];
        const queue = [{ pin: hitPin, depth: 0 }];
        const visited = new Set([hitPin.id]);
        while (queue.length > 0 && hitPins.length < 10) {
            const cur = queue.shift();
            hitPins.push(cur.pin);
            if (cur.depth >= 3)
                continue;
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
        const aoeRadius = knockedNow >= 7 ? 4.8 : knockedNow >= 4 ? 3.8 : 2.6;
        const aoeDmg = Math.min(36, 10 + knockedNow * 2.5);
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
        if (!ball.isBowlerUltBall) {
            owner.bowlerPinsKnockedThisFrame = Math.min(10, owner.bowlerPinsKnockedThisFrame + knockedNow);
            const remaining = this.getBowlerPinCount(owner.id);
            if (remaining === 0 && owner.bowlerPinsKnockedThisFrame >= 10) {
                if (owner.bowlerFrameThrow <= 1) {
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
        const pIdx = this.projectiles.indexOf(feintProj);
        if (pIdx >= 0)
            this.projectiles.splice(pIdx, 1);
        f.cattiaFeintRecastTimer = 0;
        f.cattiaFeintProjId = null;
        f.skill1PendingCd = false;
        f.skill1Cooldown = Math.max(exports.MIN_SKILL_COOLDOWN, w.combat.skill1Cooldown);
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
        if (f.weaponId === 'mouse' && f.clickMenuTimer > 0)
            return true;
        if (f.weaponId === 'chemkit' && f.chemMenuTimer > 0)
            return true;
        if (f.skill1PendingCd || this.isSkill1Active(f) || f.skill1Cooldown > 0)
            return false;
        if (f.characterId === 'unknown' && f.unknownSeparatedTimer > 0)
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
        return crusher.crusherAnalysisStacks * 0.125;
    }
    onCrusherPartDestroyed(crusher, healHp, healImag) {
        if (crusher.characterId !== 'crusher' || !crusher.alive)
            return;
        if (!crusher.imaginationReleased)
            return;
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
        unbroken.sort((a, b) => titan.constTitanParts[a].hp - titan.constTitanParts[b].hp);
        const key = unbroken[0];
        const part = titan.constTitanParts[key];
        part.hp = Math.max(0, part.hp - partDmg);
        if (part.hp <= 0 && !part.broken) {
            part.broken = true;
            part.repairTimer = 6.0;
            if (key === 'core') {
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
        const domKind = countR >= countB && countR >= countG ? 'red' : countB >= countG ? 'blue' : 'green';
        this.spawnChemTrace(f, tx, tz, domKind, isTriple ? 2.4 : 1.9);
        let dmg = 0;
        let kb = 8.0;
        let slowDur = 0;
        let slowFac = 0.7;
        let stunDur = 0;
        let healHp = 0;
        let healImag = 0;
        let speedBuff = 0;
        if (countR >= 2 && countB === 0 && countG === 0) {
            dmg = Math.round(44 * tripleMult);
            kb = 15.0;
        }
        else if (countB >= 2 && countR === 0 && countG === 0) {
            dmg = Math.round(26 * tripleMult);
            kb = 6.0;
            slowDur = 3.5;
            slowFac = 0.45;
            stunDur = isTriple ? 0.9 : 0.6;
        }
        else if (countG >= 2 && countR === 0 && countB === 0) {
            healHp = Math.round(38 * tripleMult);
            healImag = Math.round(15 * tripleMult);
            dmg = isTriple ? 18 : 0;
        }
        else if (countR > 0 && countB > 0 && countG > 0) {
            dmg = 46;
            kb = 14.5;
            slowDur = 3.0;
            slowFac = 0.6;
            healHp = 32;
            healImag = 18;
            speedBuff = 3.0;
        }
        else if (countR > 0 && countB > 0) {
            dmg = Math.round(34 * tripleMult);
            kb = 12.5;
            slowDur = 2.5;
            slowFac = 0.65;
        }
        else if (countR > 0 && countG > 0) {
            dmg = Math.round(32 * tripleMult);
            kb = 10.0;
            healHp = Math.round(18 * tripleMult);
            speedBuff = 3.0;
        }
        else if (countB > 0 && countG > 0) {
            dmg = Math.round(22 * tripleMult);
            kb = 7.0;
            slowDur = 2.5;
            slowFac = 0.65;
            healHp = Math.round(22 * tripleMult);
        }
        else {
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
    clampArena(v) {
        return Math.max(-mapCityCrossing_1.ARENA_HALF_SIZE + 1.5, Math.min(mapCityCrossing_1.ARENA_HALF_SIZE - 1.5, v));
    }
}
exports.BattleSimulation = BattleSimulation;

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

},
"src/data/weapons.ts":function(module,exports,require){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WEAPONS = exports.WEAPON_LIST = void 0;
exports.WEAPON_LIST = ['phone', 'umbrella', 'stopsign', 'paintbrush', 'railway', 'enigma', 'eraser', 'handmirror', 'mouse', 'laptop', 'glasses', 'catheadband', 'flipbook', 'headphones', 'blocks', 'bowling', 'pocketwatch', 'fishbowl', 'toolbox', 'chemkit'];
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
            chargeDamage: 14,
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
            chargeDamage: 11,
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
            chargeDamage: 26,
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
};

},
"src/data/characters.ts":function(module,exports,require){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CHARACTERS = exports.WEAPON_TO_CHARACTER = exports.CHARACTER_LIST = void 0;
exports.getCharacterPrimaryWeapon = getCharacterPrimaryWeapon;
exports.CHARACTER_LIST = ['rei', 'shigure', 'signal', 'iroha', 'rail', 'unknown', 'null', 'mirror', 'click', 'programmer', 'editor', 'cattia', 'animation', 'musician', 'construction', 'bowler', 'chronos', 'aquarium', 'crusher', 'chemist'];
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
};
function getCharacterPrimaryWeapon(charId) {
    return exports.CHARACTERS[charId].weapons[0];
}

},
"src/data/mapCityCrossing.ts":function(module,exports,require){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CITY_CROSSING_OBSTACLES = exports.CITY_CROSSING_SPAWNS = exports.ARENA_HALF_SIZE = void 0;
exports.ARENA_HALF_SIZE = 30;
exports.CITY_CROSSING_SPAWNS = [
    { x: 0, z: 10 },
    { x: 0, z: -12 },
    { x: 12, z: 0 },
    { x: -12, z: 0 },
    { x: 15, z: 15 },
    { x: -15, z: -15 },
    { x: 15, z: -15 },
    { x: -15, z: 15 },
];
exports.CITY_CROSSING_OBSTACLES = [
    { id: 'bldg_nw', kind: 'building', x: -22.5, z: -22.5, w: 11, d: 11, h: 14, color: 0x262b3d, accentColor: 0x7c3aed },
    { id: 'bldg_ne', kind: 'building', x: 22.5, z: -22.5, w: 11, d: 11, h: 16, color: 0x22293b, accentColor: 0x38bdf8 },
    { id: 'bldg_sw', kind: 'building', x: -22.5, z: 22.5, w: 11, d: 11, h: 13, color: 0x282d40, accentColor: 0x6366f1 },
    { id: 'bldg_se', kind: 'building', x: 22.5, z: 22.5, w: 11, d: 11, h: 15, color: 0x242938, accentColor: 0xa855f7 },
    { id: 'vend_nw', kind: 'vending', x: -13.5, z: -17.5, w: 2.2, d: 1.4, h: 2.8, color: 0xe2e8f0, accentColor: 0x38bdf8 },
    { id: 'vend_ne', kind: 'vending', x: 17.5, z: -13.5, w: 1.4, d: 2.2, h: 2.8, color: 0xe2e8f0, accentColor: 0xf43f5e },
    { id: 'vend_sw', kind: 'vending', x: -17.5, z: 13.5, w: 1.4, d: 2.2, h: 2.8, color: 0xe2e8f0, accentColor: 0xa855f7 },
    { id: 'vend_se', kind: 'vending', x: 13.5, z: 17.5, w: 2.2, d: 1.4, h: 2.8, color: 0xe2e8f0, accentColor: 0xfbbf24 },
    { id: 'planter_nw', kind: 'planter', x: -12.0, z: -12.0, w: 3.0, d: 3.0, h: 1.3, color: 0x475569, accentColor: 0x34d399 },
    { id: 'planter_ne', kind: 'planter', x: 12.0, z: -12.0, w: 3.0, d: 3.0, h: 1.3, color: 0x475569, accentColor: 0x34d399 },
    { id: 'planter_sw', kind: 'planter', x: -12.0, z: 12.0, w: 3.0, d: 3.0, h: 1.3, color: 0x475569, accentColor: 0x34d399 },
    { id: 'planter_se', kind: 'planter', x: 12.0, z: 12.0, w: 3.0, d: 3.0, h: 1.3, color: 0x475569, accentColor: 0x34d399 },
    { id: 'pole_nw', kind: 'traffic_pole', x: -9.2, z: -9.2, w: 0.7, d: 0.7, h: 6.2, color: 0x94a3b8, accentColor: 0xef4444 },
    { id: 'pole_ne', kind: 'traffic_pole', x: 9.2, z: -9.2, w: 0.7, d: 0.7, h: 6.2, color: 0x94a3b8, accentColor: 0x22c55e },
    { id: 'pole_sw', kind: 'traffic_pole', x: -9.2, z: 9.2, w: 0.7, d: 0.7, h: 6.2, color: 0x94a3b8, accentColor: 0x22c55e },
    { id: 'pole_se', kind: 'traffic_pole', x: 9.2, z: 9.2, w: 0.7, d: 0.7, h: 6.2, color: 0x94a3b8, accentColor: 0xef4444 },
    { id: 'planter_road_n', kind: 'planter', x: -3.2, z: -18.0, w: 3.0, d: 2.2, h: 1.4, color: 0x475569, accentColor: 0x34d399 },
    { id: 'planter_road_s', kind: 'planter', x: 3.2, z: 18.0, w: 3.0, d: 2.2, h: 1.4, color: 0x475569, accentColor: 0x34d399 },
    { id: 'planter_road_e', kind: 'planter', x: 18.0, z: -3.2, w: 2.2, d: 3.0, h: 1.4, color: 0x475569, accentColor: 0x34d399 },
    { id: 'planter_road_w', kind: 'planter', x: -18.0, z: 3.2, w: 2.2, d: 3.0, h: 1.4, color: 0x475569, accentColor: 0x34d399 },
    { id: 'planter_cross_nw', kind: 'planter', x: -5.2, z: -5.2, w: 2.4, d: 2.4, h: 1.35, color: 0x475569, accentColor: 0x38bdf8 },
    { id: 'planter_cross_se', kind: 'planter', x: 5.2, z: 5.2, w: 2.4, d: 2.4, h: 1.35, color: 0x475569, accentColor: 0xa855f7 },
];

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
        if (f.weapons.length > 1 && mem.switchTimer <= 0 && f.switchCooldown <= 0) {
            out.switchSlot = (f.activeSlot + 1) % f.weapons.length;
            mem.switchTimer = 12 + Math.random() * 12;
        }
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
        const decoyJitter = f.cattiaDecoyTimer > 0 ? Math.sin(sim.elapsed * 19.0 + f.z) * 0.72 : 0;
        const jitter = Math.sin(sim.elapsed * 3.7 + f.x) * cfg.aimJitter + decoyJitter;
        const baseAng = Math.atan2(dirZ, dirX) + jitter;
        out.aimX = Math.cos(baseAng);
        out.aimZ = Math.sin(baseAng);
        const wDef = weapons_1.WEAPONS[f.weaponId];
        const pref = wDef.combat.preferredRange;
        const lowHp = f.hp < f.maxHp * 0.28;
        if (!isStationary) {
            let moveX = 0;
            let moveZ = 0;
            if (lowHp && dist < 11) {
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
            moveX += -dirZ * mem.strafeSign * 0.65;
            moveZ += dirX * mem.strafeSign * 0.65;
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
        if (mem.decisionTimer <= 0) {
            mem.decisionTimer = cfg.reaction;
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
            if (f.characterId === 'null') {
                const curFatigue = f.nullFatigue[f.nullForm];
                if (f.releaseCooldown <= 0 && (curFatigue >= 2 || (f.nullForm === 'shot' && dist < 3.5) || (f.nullForm !== 'shot' && dist > 7.5))) {
                    out.releaseTogglePressed = true;
                    return out;
                }
            }
            else if (f.characterId === 'unknown') {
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
            if (f.ultGauge >= 100 &&
                dist < 13.5 &&
                !(f.characterId === 'unknown' && (f.unknownSeparatedTimer > 0 || f.unknownPossessedTimer > 0)) &&
                Math.random() < cfg.skillRate) {
                out.ultPressed = true;
                return out;
            }
            if (f.characterId === 'unknown') {
                const sep = f.unknownSeparatedTimer > 0;
                const pos = f.unknownPossessedTimer > 0;
                if (pos) {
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
                const costMult = f.progChaos >= 80 ? 1.2 : f.progChaos <= 20 ? 0.8 : 1.0;
                const s1Cost = Math.round(wDef.combat.skill1Imagination * costMult);
                const s2Cost = Math.round(wDef.combat.skill2Imagination * costMult);
                const hasOwnBugZone = sim.zones.some((z) => z.ownerId === f.id && z.kind === 'bug_space');
                const disadvantaged = lowHp || f.slowTimer > 0 || dist < 4.8 || (f.progChaos >= 80 && f.imagination < 45);
                if (f.skill2Cooldown <= 0 &&
                    f.imagination >= s2Cost &&
                    (disadvantaged || (hasOwnBugZone && f.imagination < 35)) &&
                    Math.random() < cfg.skillRate * 0.72) {
                    out.skill2Pressed = true;
                    return out;
                }
                if (f.skill1Cooldown <= 0 &&
                    f.imagination >= s1Cost &&
                    dist < 11.5 &&
                    f.progChaos < 90 &&
                    Math.random() < cfg.skillRate * 0.68) {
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
                const pinCount = sim.getBowlerPinCount(f.id);
                if (pinCount === 0 && sim.canUseSkill2(f) && dist >= 4.0 && dist <= 10.5 && Math.random() < cfg.skillRate * 0.65) {
                    out.skill2Pressed = true;
                    return out;
                }
                if (pinCount > 0) {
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
                if (f.chemMenuTimer > 0) {
                    const step = f.chemMixBuffer.length;
                    if (f.imaginationReleased) {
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

}
};
const cache=Object.create(null);function req(id){if(Object.hasOwn(externals,id))return externals[id];if(cache[id])return cache[id].exports;const m={exports:{}};cache[id]=m;modules[id](m,m.exports,req);return m.exports;}
module.exports=req("server/engine-entry.ts");
