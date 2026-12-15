"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CombatSim = void 0;
const weapons_1 = require("../data/weapons");
const maps_1 = require("../data/maps");
const modes_1 = require("../data/modes");
const cpuBrain_1 = require("../ai/cpuBrain");
const spatialGrid_1 = require("./spatialGrid");
const networkAdapter_1 = require("../net/networkAdapter");
const CPU_NAMES = [
    'アレス', 'セレーネ', 'カイン', 'フレイヤ', 'ライデン', 'ヴァルキリー', 'ロキ', 'アルテミス', 'ジーク',
];
const MAX_VFX_DECORATIVE = 64;
const MAX_POPUPS_DECORATIVE = 36;
class CombatSim {
    config;
    localPlayerId = "player";
    online = false;
    winnerId = null;
    map;
    mode;
    modeId;
    tiles = [];
    fighters = [];
    projectiles = [];
    zones = [];
    clones = [];
    pickups = [];
    cores = [];
    ball = null;
    popups = [];
    vfx = [];
    killFeed = [];
    timeRemaining = 180;
    elapsed = 0;
    tickCount = 0;
    terrainVersion = 0;
    finished = false;
    result = null;
    // Performance instrumentation (ms per tick)
    lastSimMs = 0;
    lastAiMs = 0;
    // Mode trackers
    teamScore = [0, 0];
    crystalHoldTeam = -1;
    crystalHoldTimer = 0;
    crystalSpawnTimer = 2.0;
    zoneRadius = 32;
    roundNumber = 1;
    roundResetTimer = 0;
    lavaEventTimer = 6.0;
    bannerText = '';
    bannerTimer = 0;
    // Spatial partitioning & scratch query buffers (zero per-query allocation)
    fighterGrid = new spatialGrid_1.SpatialGrid(4.5);
    cloneGrid = new spatialGrid_1.SpatialGrid(4.5);
    tileGrid = new spatialGrid_1.TileSpatialGrid(4.5);
    scratchFighters = [];
    scratchClones = [];
    scratchTiles = [];
    // Reusable object pools (separate gameplay vs decorative)
    projPool = [];
    vfxPool = [];
    popupPool = [];
    rng = new networkAdapter_1.SeededRng();
    idSeq = 1;
    cpu = new cpuBrain_1.CpuBrain();
    onSfx;
    playerSkin = 'default';
    constructor(config, playerSkin, onSfx, seed) {
        this.config = config;
        this.playerSkin = playerSkin;
        this.onSfx = onSfx;
        this.modeId = config.modeId;
        this.mode = modes_1.MODES[config.modeId];
        this.map = maps_1.MAPS[config.mapId];
        this.rng.reseed(seed ?? (Date.now() ^ 0x9e3779b9));
        this.initMatch();
    }
    rand() {
        return this.rng.next();
    }
    nextId(prefix) {
        return `${prefix}_${this.idSeq++}`;
    }
    releaseProj(p) {
        p.hitIds.length = 0;
        if (p.returnHitIds)
            p.returnHitIds.length = 0;
        p.returnDamage = undefined;
        p.petrifyAdd = undefined;
        p.slowAdd = undefined;
        p.fearAdd = undefined;
        p.poisonDps = undefined;
        p.poisonDur = undefined;
        p.burnDps = undefined;
        p.burnDur = undefined;
        p.chainCount = undefined;
        p.curveSide = undefined;
        p.healAllies = undefined;
        p.lobRadius = undefined;
        p.lobZoneKind = undefined;
        p.pullStrength = undefined;
        p.knockback = undefined;
        p.fromRelease = false;
        p.prophecyMark = false;
        p.recognitionMark = false;
        p.mazeMark = false;
        p.isMeteor = false;
        p.isFake = false;
        p.curseAdd = false;
        p.attackBatchId = undefined;
        p.triggersCannotClose = false;
        p.returning = false;
        p.curveDx = 0;
        p.curveDz = 0;
        p.curvePerpX = 0;
        p.curvePerpZ = 0;
        p.curveAmp = 0;
        if (this.projPool.length < 256)
            this.projPool.push(p);
    }
    releaseVfx(v) {
        if (this.vfxPool.length < 128)
            this.vfxPool.push(v);
    }
    releasePopup(pop) {
        if (this.popupPool.length < 64)
            this.popupPool.push(pop);
    }
    initMatch() {
        this.tiles = this.map.tiles.map((t, i) => ({
            ...t,
            id: `tile_${i}`,
            destroyed: false,
        }));
        this.tileGrid.rebuild(this.tiles);
        this.terrainVersion++;
        while (this.projectiles.length > 0)
            this.releaseProj(this.projectiles.pop());
        while (this.vfx.length > 0)
            this.releaseVfx(this.vfx.pop());
        while (this.popups.length > 0)
            this.releasePopup(this.popups.pop());
        this.fighters = [];
        this.zones = [];
        this.clones = [];
        this.pickups = [];
        this.cores = [];
        this.ball = null;
        this.killFeed = [];
        this.cpu.reset();
        this.timeRemaining = this.mode.maxTimeSec;
        this.elapsed = 0;
        this.tickCount = 0;
        this.finished = false;
        this.result = null;
        this.teamScore = [0, 0];
        this.crystalHoldTeam = -1;
        this.crystalHoldTimer = 0;
        this.crystalSpawnTimer = 2.0;
        this.zoneRadius = Math.hypot(this.map.halfWidth, this.map.halfDepth) + 2;
        this.roundNumber = 1;
        this.roundResetTimer = 0;
        this.lavaEventTimer = 6.0;
        // Spawn fighters
        if (this.modeId === 'training') {
            // Training Ground: Player + Stationary Dummy + Moving Dummy
            this.fighters.push(this.createFighter(true, 0, this.config.playerWeapon, -10, 0, 'あなた'));
            const staticDummy = this.createFighter(false, 1, 'oni', 4, -4.5, '静止ダミー');
            staticDummy.isDummy = 'static';
            staticDummy.dummyBaseX = 4;
            staticDummy.dummyBaseZ = -4.5;
            staticDummy.maxHp = 15000;
            staticDummy.hp = 15000;
            staticDummy.invulnTimer = 0;
            const movingDummy = this.createFighter(false, 1, 'thunderbird', 9, 0, '移動ダミー');
            movingDummy.isDummy = 'moving';
            movingDummy.dummyBaseX = 9;
            movingDummy.dummyBaseZ = 0;
            movingDummy.maxHp = 15000;
            movingDummy.hp = 15000;
            movingDummy.invulnTimer = 0;
            this.fighters.push(staticDummy, movingDummy);
        }
        else if (this.mode.teamCount === 0) {
            // Solo Battle Royale (LAST LEGEND)
            const count = Math.max(2, Math.min(10, this.config.playerCount || this.mode.playersPerTeam));
            for (let i = 0; i < count; i++) {
                const ang = (i / count) * Math.PI * 2;
                const r = Math.min(this.map.halfWidth, this.map.halfDepth) * 0.72;
                const sx = Math.cos(ang) * r;
                const sz = Math.sin(ang) * r;
                const isPlayer = i === 0;
                const weaponId = isPlayer
                    ? this.config.playerWeapon
                    : weapons_1.WEAPON_LIST[(i * 3 + 1) % weapons_1.WEAPON_LIST.length];
                this.fighters.push(this.createFighter(isPlayer, i, weaponId, sx, sz, isPlayer ? 'あなた' : CPU_NAMES[i % CPU_NAMES.length]));
            }
            // Spawn initial power shards around arena
            for (let i = 0; i < 6; i++) {
                const ang = (i / 6) * Math.PI * 2 + 0.3;
                this.pickups.push({
                    id: this.nextId('shard'),
                    kind: 'power_shard',
                    x: Math.cos(ang) * 9.5,
                    z: Math.sin(ang) * 7.5,
                    bobPhase: i,
                });
            }
        }
        else {
            const perTeam = this.mode.playersPerTeam;
            const total = this.config.cpuFill ? perTeam * 2 : 2;
            const actualPerTeam = Math.max(1, Math.floor(total / 2));
            for (let team = 0; team < 2; team++) {
                for (let slot = 0; slot < actualPerTeam; slot++) {
                    const isPlayer = team === 0 && slot === 0;
                    const pos = this.getTeamSpawn(team, slot, actualPerTeam);
                    const weaponId = isPlayer
                        ? this.config.playerWeapon
                        : weapons_1.WEAPON_LIST[(team * 3 + slot * 2 + 1) % weapons_1.WEAPON_LIST.length];
                    const name = isPlayer ? 'あなた' : `${team === 0 ? '味方' : '敵'}${CPU_NAMES[(team * 4 + slot) % CPU_NAMES.length]}`;
                    this.fighters.push(this.createFighter(isPlayer, team, weaponId, pos.x, pos.z, name));
                }
            }
        }
        // Mode-specific entities
        if (this.modeId === 'soul_break') {
            this.cores = [
                { team: 0, x: -this.map.halfWidth + 4.5, z: 0, hp: 55000, maxHp: 55000, radius: 1.5, hitFlash: 0 },
                { team: 1, x: this.map.halfWidth - 4.5, z: 0, hp: 55000, maxHp: 55000, radius: 1.5, hitFlash: 0 },
            ];
        }
        else if (this.modeId === 'legend_ball') {
            this.resetBall();
        }
        this.showBanner(`${this.mode.nameJa} 開始！`, 2.2);
    }
    configureOnlineRoster(players, cpuFill) {
        this.online = true;
        const full = this.fighters.slice();
        const used = new Set();
        const humans = [];
        for (let i = 0; i < players.length; i++) {
            const team = this.mode.teamCount === 0 ? i : i % 2;
            const slot = full.find(f => f.team === team && !used.has(f.id));
            if (!slot)
                throw new Error('No available slot');
            used.add(slot.id);
            const f = this.createFighter(i === 0, team, players[i].weaponId, slot.x, slot.z, `P${i + 1}`);
            f.id = players[i].id;
            humans.push(f);
        }
        this.localPlayerId = humans[0].id;
        this.fighters = [...humans, ...(cpuFill ? full.filter(f => !used.has(f.id)) : [])];
        for (const f of this.fighters)
            if (!humans.includes(f))
                f.name = `CPU ${f.name}`;
        this.config.cpuFill = cpuFill;
        this.config.playerCount = this.fighters.length;
        // Spread solo entrants evenly, avoiding scenery and other spawn points.
        if (this.mode.teamCount === 0) {
            const placed = [];
            for (let i = 0; i < this.fighters.length; i++) {
                const f = this.fighters[i];
                const a = i / this.fighters.length * Math.PI * 2;
                const r = Math.min(this.map.halfWidth, this.map.halfDepth) * 0.72;
                let found = false;
                for (const offset of [0, .12, -.12, .24, -.24, .36, -.36, .48, -.48, .6, -.6]) {
                    for (const rr of [r, r + 2, r - 2, r + 4, r - 4]) {
                        const x = Math.cos(a + offset) * rr, z = Math.sin(a + offset) * rr;
                        if (!this.isBlocked(x, z, f.radius, false) && placed.every(p => Math.hypot(p.x - x, p.z - z) > 2.0)) {
                            f.x = x;
                            f.z = z;
                            found = true;
                            break;
                        }
                    }
                    if (found)
                        break;
                }
                if (!found) {
                    for (let x = -this.map.halfWidth + 2; x < this.map.halfWidth - 1 && !found; x += 2)
                        for (let z = -this.map.halfDepth + 2; z < this.map.halfDepth - 1; z += 2) {
                            if (!this.isBlocked(x, z, f.radius, false) && placed.every(p => Math.hypot(p.x - x, p.z - z) > 2)) {
                                f.x = x;
                                f.z = z;
                                found = true;
                                break;
                            }
                        }
                }
                placed.push(f);
            }
        }
        else {
            for (const team of [0, 1]) {
                const members = this.fighters.filter(f => f.team === team);
                members.forEach((f, i) => { const pos = this.getTeamSpawn(team, i, members.length); f.x = pos.x; f.z = pos.z; });
            }
        }
    }
    getTeamSpawn(team, slot, perTeam) {
        const x = team === 0 ? -this.map.halfWidth + 3.2 : this.map.halfWidth - 3.2;
        const spread = perTeam === 1 ? 0 : (slot - (perTeam - 1) / 2) * 5.0;
        return { x, z: spread };
    }
    createFighter(isPlayer, team, weaponId, x, z, name) {
        const w = weapons_1.WEAPONS[weaponId];
        return {
            id: isPlayer ? 'player' : this.nextId('cpu'),
            name,
            isPlayer,
            team,
            weaponId,
            skin: isPlayer ? this.playerSkin : 'default',
            x,
            y: 0,
            z,
            prevX: x,
            prevY: 0,
            prevZ: z,
            prevFacing: team === 0 ? Math.PI / 2 : -Math.PI / 2,
            vx: 0,
            vz: 0,
            facing: team === 0 ? Math.PI / 2 : -Math.PI / 2,
            radius: 0.72,
            hp: w.maxHp,
            maxHp: w.maxHp,
            shield: 0,
            maxShield: 0,
            ammo: w.maxAmmo,
            maxAmmo: w.maxAmmo,
            reloadTimer: 0,
            attackCooldown: 0,
            specialCooldown: 0,
            superGauge: 0,
            resonanceGauge: 0,
            releaseTimer: 0,
            noCombatTimer: 0,
            alive: true,
            respawnTimer: 0,
            invulnTimer: 1.0,
            slowTimer: 0,
            fearTimer: 0,
            fearFromX: 0,
            fearFromZ: 0,
            specialSealTimer: 0,
            noRegenTimer: 0,
            petrifyGauge: 0,
            petrifyTimer: 0,
            petrifyImmunity: 0,
            speedBoostTimer: 0,
            poisonTimer: 0,
            poisonDps: 0,
            poisonOwnerId: null,
            burnTimer: 0,
            burnDps: 0,
            burnOwnerId: null,
            damageReduceTimer: 0,
            disguiseTimer: 0,
            copiedWeaponId: null,
            copyTimer: 0,
            formState: 0,
            comboCounter: 0,
            heatStacks: 0,
            chargeMeters: 0,
            rebirthUsed: false,
            hydraRegenUsed: false,
            prophecyMonth: 1,
            prophecyHits: 0,
            fastProphecyReady: false,
            prophecyMarkTimer: 0,
            prophecyMarkOwnerId: null,
            watcherTimer: 0,
            watcherReady: false,
            releasePulseTimer: 0,
            recognitionMarks: 0,
            recognitionOwnerId: null,
            recognitionTimer: 0,
            noExitHits: 0,
            wallPassReady: false,
            wallPassSpeedTimer: 0,
            mazeMarkTimer: 0,
            mazeMarkOwnerId: null,
            dangerSignalHits: 0,
            dangerSignalReady: false,
            lastDangerBatchId: 0,
            curseStage: 0,
            curseOwnerId: null,
            curseTimer: 0,
            lastCurseBatchId: 0,
            cannotCloseReady: false,
            stillTimer: 0,
            totalStillSec: 0,
            moaiStatueTimer: 0,
            inBush: false,
            revealedTimer: 0,
            animState: 'idle',
            animTimer: 0,
            hitFlash: 0,
            pendingMeleeHits: [],
            pendingShots: [],
            dashTimer: 0,
            dashVx: 0,
            dashVz: 0,
            dashDamage: 0,
            dashHitIds: [],
            dashIgnoresWater: false,
            dashBreaksWalls: false,
            crystals: 0,
            powerShards: 0,
            carryingBall: false,
            kills: 0,
            deaths: 0,
            damageDealt: 0,
            kbVx: 0,
            kbVz: 0,
            burstWindowTimer: 0,
            burstDmgAccum: 0,
            damageFlashTimer: 0,
            lastHitFromX: 0,
            lastHitFromZ: 0,
            lastHitDirTimer: 0,
            lastHitAttackerName: '',
            lastHitSourceJa: '',
            lastHitDmg: 0,
            koBannerTimer: 0,
            aimingKind: 'none',
            aimDirX: 1,
            aimDirZ: 0,
            aimDist: w.normalRange,
        };
    }
    syncOnlineTerrain(destroyed, tempTiles, version) {
        if (this.terrainVersion === version && this.onlineTerrainSynced)
            return;
        const ids = new Set(destroyed);
        this.tiles = this.tiles.filter(t => !t.isTempWall);
        for (const t of this.tiles)
            t.destroyed = ids.has(t.id);
        this.tiles.push(...tempTiles);
        this.tileGrid.rebuild(this.tiles);
        this.terrainVersion = version;
        this.onlineTerrainSynced = true;
    }
    onlineTerrainSynced = false;
    getPlayer() {
        return this.fighters.find(f => f.id === this.localPlayerId) ?? this.fighters[0];
    }
    isSameTeam(a, b) {
        if (this.mode.teamCount === 0)
            return a.id === b.id;
        return a.team === b.team;
    }
    canSeeFighter(observer, target) {
        if (!target.alive)
            return false;
        if (this.isSameTeam(observer, target))
            return true;
        const dist = Math.hypot(observer.x - target.x, observer.z - target.z);
        if (target.disguiseTimer > 0 && dist >= 3.2)
            return false;
        if (!target.inBush || target.revealedTimer > 0)
            return true;
        return dist < 3.4;
    }
    findNearestVisibleEnemy(f, maxRange = 20) {
        let best = null;
        let bestD = maxRange;
        const nearby = this.fighterGrid.queryRadius(f.x, f.z, maxRange, this.scratchFighters);
        const list = this.online ? this.fighters : nearby.length > 0 ? nearby : this.fighters;
        for (let i = 0; i < list.length; i++) {
            const other = list[i];
            if (!other.alive || other.id === f.id || this.isSameTeam(f, other))
                continue;
            // MOAI 「ただの石像です」 is excluded from auto-aim / CPU auto-targeting
            if (other.moaiStatueTimer > 0)
                continue;
            if (!this.canSeeFighter(f, other))
                continue;
            const d = Math.hypot(other.x - f.x, other.z - f.z);
            if (d < bestD) {
                bestD = d;
                best = other;
            }
        }
        return best;
    }
    showBanner(text, duration = 2.0) {
        this.bannerText = text;
        this.bannerTimer = duration;
    }
    addKillFeed(text, color = '#ffe599') {
        this.killFeed.unshift({ id: this.idSeq++, text, color, life: 4.5 });
        if (this.killFeed.length > 4)
            this.killFeed.pop();
    }
    addPopup(x, y, z, text, color, big = false) {
        if (this.popups.length >= MAX_POPUPS_DECORATIVE) {
            const old = this.popups.shift();
            if (old)
                this.releasePopup(old);
        }
        const pop = this.popupPool.pop();
        if (pop) {
            pop.id = this.idSeq++;
            pop.x = x;
            pop.y = y;
            pop.z = z;
            pop.text = text;
            pop.color = color;
            pop.life = 0.85;
            pop.maxLife = 0.85;
            pop.big = big;
            this.popups.push(pop);
        }
        else {
            this.popups.push({ id: this.idSeq++, x, y, z, text, color, life: 0.85, maxLife: 0.85, big });
        }
    }
    addVfx(x, y, z, color, radius, kind, maxLife = 0.35, angle = 0) {
        if (this.vfx.length >= MAX_VFX_DECORATIVE) {
            const old = this.vfx.shift();
            if (old)
                this.releaseVfx(old);
        }
        const v = this.vfxPool.pop();
        if (v) {
            v.id = this.idSeq++;
            v.x = x;
            v.y = y;
            v.z = z;
            v.color = color;
            v.radius = radius;
            v.kind = kind;
            v.angle = angle;
            v.life = maxLife;
            v.maxLife = maxLife;
            this.vfx.push(v);
        }
        else {
            this.vfx.push({ id: this.idSeq++, x, y, z, color, radius, kind, angle, life: maxLife, maxLife });
        }
    }
    isBlocked(x, z, r, ignoreWater, fighter) {
        if (Math.abs(x) > this.map.halfWidth - r || Math.abs(z) > this.map.halfDepth - r)
            return true;
        const nearby = this.tileGrid.queryAabb(x - r, x + r, z - r, z + r, this.scratchTiles);
        for (let i = 0; i < nearby.length; i++) {
            const t = nearby[i];
            if (t.destroyed)
                continue;
            // NO EXIT owner can freely pass through their own LEVEL 0 yellow maze walls
            if (fighter && t.tempWallKind === 'yellow' && t.tempOwnerId === fighter.id)
                continue;
            if (t.kind === 'wall' || t.kind === 'destructible' || (t.kind === 'water' && !ignoreWater)) {
                const hw = t.w * 0.5 + r;
                const hd = t.d * 0.5 + r;
                if (Math.abs(x - t.x) < hw && Math.abs(z - t.z) < hd)
                    return true;
            }
        }
        return false;
    }
    hasLineOfSight(ax, az, bx, bz) {
        const minX = Math.min(ax, bx);
        const maxX = Math.max(ax, bx);
        const minZ = Math.min(az, bz);
        const maxZ = Math.max(az, bz);
        const nearby = this.tileGrid.queryAabb(minX, maxX, minZ, maxZ, this.scratchTiles);
        for (let i = 0; i < nearby.length; i++) {
            const t = nearby[i];
            if (t.destroyed || (t.kind !== 'wall' && t.kind !== 'destructible'))
                continue;
            if ((0, spatialGrid_1.segmentIntersectsAabb)(ax, az, bx, bz, t.x - t.w * 0.5, t.x + t.w * 0.5, t.z - t.d * 0.5, t.z + t.d * 0.5) >= 0) {
                return false;
            }
        }
        return true;
    }
    /**
     * Returns clipped distance along ray (ox,oz) + dir*d up to maxDist against wall/destructible tiles and arena bounds.
     * Used by aim telegraph so wall-blocked shots visually terminate at the wall.
     */
    raycastWallDist(ox, oz, dirX, dirZ, maxDist) {
        let bestT = 1.0;
        const ex = ox + dirX * maxDist;
        const ez = oz + dirZ * maxDist;
        // Arena boundary clamp
        const hw = this.map.halfWidth - 0.2;
        const hd = this.map.halfDepth - 0.2;
        if (Math.abs(dirX) > 1e-6) {
            const bx = dirX > 0 ? hw : -hw;
            const tx = (bx - ox) / (dirX * maxDist);
            if (tx >= 0 && tx < bestT)
                bestT = tx;
        }
        if (Math.abs(dirZ) > 1e-6) {
            const bz = dirZ > 0 ? hd : -hd;
            const tz = (bz - oz) / (dirZ * maxDist);
            if (tz >= 0 && tz < bestT)
                bestT = tz;
        }
        const nearby = this.tileGrid.queryAabb(Math.min(ox, ex), Math.max(ox, ex), Math.min(oz, ez), Math.max(oz, ez), this.scratchTiles);
        for (let i = 0; i < nearby.length; i++) {
            const t = nearby[i];
            if (t.destroyed || (t.kind !== 'wall' && t.kind !== 'destructible'))
                continue;
            const hitT = (0, spatialGrid_1.segmentIntersectsAabb)(ox, oz, ex, ez, t.x - t.w * 0.5, t.x + t.w * 0.5, t.z - t.d * 0.5, t.z + t.d * 0.5);
            if (hitT >= 0 && hitT < bestT)
                bestT = hitT;
        }
        return Math.max(0.6, bestT * maxDist);
    }
    /**
     * Moves a fighter incrementally along a pull vector, stopping cleanly before any wall or boundary
     * so Kraken / Jormungandr / Mimic pulls never clip enemies into or through walls.
     */
    pullFighterSafely(target, toX, toZ, pullDist) {
        const px = toX - target.x;
        const pz = toZ - target.z;
        const plen = Math.hypot(px, pz);
        if (plen < 0.05)
            return;
        const actualDist = Math.min(pullDist, Math.max(0, plen - 1.1));
        if (actualDist <= 0.02)
            return;
        const steps = Math.max(2, Math.ceil(actualDist / 0.45));
        const stepX = (px / plen) * (actualDist / steps);
        const stepZ = (pz / plen) * (actualDist / steps);
        for (let s = 0; s < steps; s++) {
            const nx = target.x + stepX;
            const nz = target.z + stepZ;
            if (this.isBlocked(nx, nz, target.radius, false, target))
                break;
            target.x = nx;
            target.z = nz;
        }
    }
    applyFear(target, fromX, fromZ, duration) {
        if (!target.alive || target.invulnTimer > 0)
            return;
        target.fearTimer = Math.max(target.fearTimer, duration);
        target.fearFromX = fromX;
        target.fearFromZ = fromZ;
        this.addPopup(target.x, 2.35, target.z, '恐怖！', '#c084fc', true);
    }
    /**
     * Spawns a temporary destructible wall incrementally in the spatial grid
     * without rebuilding the map, pushing any overlapping fighter safely clear.
     */
    spawnTempRockWall(x, z, w = 2.6, d = 1.6, life = 5.0) {
        this.spawnTempWall(x, z, w, d, 1.8, 3200, life, 'rock', undefined, 4);
    }
    spawnTempWall(x, z, w, d, h, hp, life, wallKind, ownerId, maxPerKind = 6) {
        const cx = Math.max(-this.map.halfWidth + Math.max(1.2, w * 0.5), Math.min(this.map.halfWidth - Math.max(1.2, w * 0.5), x));
        const cz = Math.max(-this.map.halfDepth + Math.max(1.2, d * 0.5), Math.min(this.map.halfDepth - Math.max(1.2, d * 0.5), z));
        if (maxPerKind > 0) {
            let count = 0;
            for (let i = 0; i < this.tiles.length; i++) {
                const t = this.tiles[i];
                if (t.isTempWall && !t.destroyed && (t.tempWallKind ?? 'rock') === wallKind && (!ownerId || t.tempOwnerId === ownerId)) {
                    count++;
                }
            }
            if (count >= maxPerKind) {
                const oldest = this.tiles.find((t) => t.isTempWall && !t.destroyed && (t.tempWallKind ?? 'rock') === wallKind && (!ownerId || t.tempOwnerId === ownerId));
                if (oldest) {
                    oldest.destroyed = true;
                    this.tileGrid.removeTile(oldest);
                }
            }
        }
        const tile = {
            id: this.nextId(wallKind),
            kind: 'destructible',
            x: cx,
            z: cz,
            w,
            d,
            h,
            hp,
            maxHp: hp,
            destroyed: false,
            isTempWall: true,
            tempLife: life,
            tempWallKind: wallKind,
            tempOwnerId: ownerId,
        };
        this.tiles.push(tile);
        this.tileGrid.addTile(tile);
        this.terrainVersion++;
        // Push any fighter overlapping the newly spawned wall safely outside (skip NO EXIT owner for yellow walls)
        for (let i = 0; i < this.fighters.length; i++) {
            const f = this.fighters[i];
            if (!f.alive)
                continue;
            if (wallKind === 'yellow' && f.id === ownerId)
                continue;
            const hw = w * 0.5 + f.radius + 0.15;
            const hd = d * 0.5 + f.radius + 0.15;
            if (Math.abs(f.x - cx) < hw && Math.abs(f.z - cz) < hd) {
                const dx = f.x - cx;
                const dz = f.z - cz;
                const pushX = hw - Math.abs(dx);
                const pushZ = hd - Math.abs(dz);
                if (pushX < pushZ) {
                    f.x = cx + (dx >= 0 ? hw : -hw);
                }
                else {
                    f.z = cz + (dz >= 0 ? hd : -hd);
                }
                f.x = Math.max(-this.map.halfWidth + f.radius, Math.min(this.map.halfWidth - f.radius, f.x));
                f.z = Math.max(-this.map.halfDepth + f.radius, Math.min(this.map.halfDepth - f.radius, f.z));
            }
        }
    }
    applyRedRoomCurse(target, owner, batchId) {
        if (!target.alive || !owner)
            return;
        if (batchId > 0 && target.lastCurseBatchId === batchId)
            return;
        if (batchId > 0)
            target.lastCurseBatchId = batchId;
        if (target.curseOwnerId !== owner.id) {
            target.curseOwnerId = owner.id;
            target.curseStage = 1;
        }
        else {
            target.curseStage += 1;
        }
        target.curseTimer = 12.0;
        const rel = owner.releaseTimer > 0;
        const threshold = rel ? 3 : 4;
        if (target.curseStage >= threshold) {
            target.curseStage = 0;
            target.curseTimer = 0;
            target.curseOwnerId = null;
            const bonus = (rel ? 3000 : 2400) * this.getDamageMult(owner);
            this.damageFighter(target, owner, bonus, false, true);
            target.slowTimer = Math.max(target.slowTimer, 2.0);
            target.noRegenTimer = Math.max(target.noRegenTimer, 4.0);
            this.addVfx(target.x, 0.9, target.z, 0xef4444, 3.2, 'explosion', 0.45);
            this.addPopup(target.x, 2.5, target.z, 'あなたは赤い部屋が好きですか？', '#ff4d4d', true);
            if (rel) {
                // Spawn small 3s Red Room at completion point (capped at 2 active per owner to prevent infinite chains)
                this.trimOwnerZones(owner.id, 'mini_red_room', 1);
                this.zones.push({
                    id: this.nextId('zone'),
                    ownerId: owner.id,
                    team: owner.team,
                    kind: 'mini_red_room',
                    x: target.x,
                    z: target.z,
                    radius: 2.6,
                    life: 3.0,
                    maxLife: 3.0,
                    tickTimer: 1.0,
                    damage: 400,
                    color: 0xef4444,
                    curseTickCount: 0,
                });
            }
        }
        else {
            const lines = ['', 'あなたは　好きですか？', 'あなたは赤い　好きですか？', 'あなたは赤い部屋　好きですか？'];
            this.addPopup(target.x, 2.35, target.z, lines[target.curseStage] || 'あなたは　好きですか？', '#fca5a5');
        }
    }
    performDeadFreqWave(owner, angle, range, halfAngle, damage, superGain, slowDur, batchId, bothWays, color) {
        const angles = bothWays ? [angle, angle + Math.PI] : [angle];
        let hitAny = false;
        const nearby = this.fighterGrid.queryRadius(owner.x, owner.z, range + 1.5, this.scratchFighters);
        for (let ai = 0; ai < angles.length; ai++) {
            const a = angles[ai];
            const dxA = Math.sin(a);
            const dzA = Math.cos(a);
            this.addVfx(owner.x + dxA * Math.min(3.0, range * 0.4), 0.85, owner.z + dzA * Math.min(3.0, range * 0.4), color, range * 0.65, 'slash', 0.22, a);
            for (let i = 0; i < nearby.length; i++) {
                const target = nearby[i];
                if (!target.alive || target.id === owner.id || this.isSameTeam(owner, target))
                    continue;
                const dx = target.x - owner.x;
                const dz = target.z - owner.z;
                const d = Math.hypot(dx, dz);
                if (d > range + target.radius)
                    continue;
                const dot = (dx * dxA + dz * dzA) / Math.max(0.001, d);
                if (d < 1.1 || Math.acos(Math.max(-1, Math.min(1, dot))) <= halfAngle) {
                    // Wall-blocked sonic wave
                    if (!this.hasLineOfSight(owner.x, owner.z, target.x, target.z))
                        continue;
                    this.damageFighter(target, owner, damage, true, false);
                    if (slowDur > 0)
                        target.slowTimer = Math.max(target.slowTimer, slowDur);
                    hitAny = true;
                }
            }
            this.damageCoresInRadius(owner, owner.x + dxA * (range * 0.5), owner.z + dzA * (range * 0.5), range * 0.55, damage);
        }
        if (hitAny) {
            if (superGain > 0)
                owner.superGauge = Math.min(100, owner.superGauge + superGain);
            if (owner.weaponId === 'dead_frequency' && batchId > 0 && owner.lastDangerBatchId !== batchId && !owner.dangerSignalReady) {
                owner.lastDangerBatchId = batchId;
                const need = owner.releaseTimer > 0 ? 3 : 6;
                owner.dangerSignalHits = Math.min(need, owner.dangerSignalHits + 1);
                if (owner.dangerSignalHits >= need) {
                    owner.dangerSignalReady = true;
                    this.addPopup(owner.x, 2.4, owner.z, 'DANGER SIGNAL MAX!', '#fb923c', true);
                }
            }
        }
    }
    /**
     * NO EXIT Super: LEVEL 0 — 10x10 tile (15m x 15m) yellow maze lasting 10s, HP 3500,
     * max 1 active domain per owner, guaranteed >= 2 wide exits, owner passes freely.
     */
    spawnLevel0Maze(owner, rawX, rawZ) {
        // Remove any existing LEVEL 0 domain owned by this fighter (max 1 domain at a time)
        for (let i = this.tiles.length - 1; i >= 0; i--) {
            const t = this.tiles[i];
            if (t.isTempWall && t.tempWallKind === 'yellow' && t.tempOwnerId === owner.id) {
                t.destroyed = true;
                this.tileGrid.removeTile(t);
                this.tiles.splice(i, 1);
            }
        }
        this.terrainVersion++;
        const halfSpan = 5.0 * weapons_1.TILE_UNIT; // 7.5m => 15m x 15m (10x10 tiles)
        const cx = Math.max(-this.map.halfWidth + halfSpan + 1.0, Math.min(this.map.halfWidth - halfSpan - 1.0, rawX));
        const cz = Math.max(-this.map.halfDepth + halfSpan + 1.0, Math.min(this.map.halfDepth - halfSpan - 1.0, rawZ));
        const wallThick = 1.1;
        const segLen = 5.0; // Leaves a generous 5.0m wide exit in the center of North & South AND East & West!
        // Outer perimeter with 4 clear exits (at least 2 guaranteed even near arena edges)
        const segments = [
            // North wall (left & right halves, center exit)
            [cx - halfSpan + segLen * 0.5, cz - halfSpan, segLen, wallThick],
            [cx + halfSpan - segLen * 0.5, cz - halfSpan, segLen, wallThick],
            // South wall (left & right halves, center exit)
            [cx - halfSpan + segLen * 0.5, cz + halfSpan, segLen, wallThick],
            [cx + halfSpan - segLen * 0.5, cz + halfSpan, segLen, wallThick],
            // West wall (top & bottom halves, center exit)
            [cx - halfSpan, cz - halfSpan + segLen * 0.5, wallThick, segLen],
            [cx - halfSpan, cz + halfSpan - segLen * 0.5, wallThick, segLen],
            // East wall (top & bottom halves, center exit)
            [cx + halfSpan, cz - halfSpan + segLen * 0.5, wallThick, segLen],
            [cx + halfSpan, cz + halfSpan - segLen * 0.5, wallThick, segLen],
            // Interior labyrinth baffles (creating corridors without sealing any exit)
            [cx - 2.6, cz - 2.2, 3.4, wallThick],
            [cx + 2.6, cz + 2.2, 3.4, wallThick],
            [cx + 2.6, cz - 2.4, wallThick, 3.2],
            [cx - 2.6, cz + 2.4, wallThick, 3.2],
        ];
        for (let i = 0; i < segments.length; i++) {
            const [sx, sz, sw, sd] = segments[i];
            this.spawnTempWall(sx, sz, sw, sd, 2.2, 3500, 10.0, 'yellow', owner.id, 0);
        }
    }
    /**
     * NO EXIT passive / release wall pass: phases through walls up to 3 tiles (4.5m) thick,
     * strictly guaranteeing a safe unblocked exit inside arena bounds.
     */
    tryNoExitWallPass(f, moveX, moveZ) {
        const len = Math.hypot(moveX, moveZ);
        if (len < 0.05)
            return false;
        const dx = moveX / len;
        const dz = moveZ / len;
        const maxThick = 3.0 * weapons_1.TILE_UNIT + f.radius * 2 + 0.4; // up to 3 tiles thick + clearance
        for (let d = 0.8; d <= maxThick; d += 0.45) {
            const tx = f.x + dx * d;
            const tz = f.z + dz * d;
            if (!this.isBlocked(tx, tz, f.radius, false, f)) {
                // Ensure we actually crossed a barrier (not starting point)
                if (d >= 1.1) {
                    this.addVfx(f.x, 0.8, f.z, 0xfef08a, 1.8, 'ring', 0.25);
                    f.x = tx;
                    f.z = tz;
                    f.prevX = tx;
                    f.prevZ = tz;
                    if (f.releaseTimer <= 0) {
                        f.wallPassReady = false;
                        f.noExitHits = 0;
                    }
                    f.wallPassSpeedTimer = Math.max(f.wallPassSpeedTimer, 1.5);
                    this.addVfx(tx, 0.8, tz, 0xeab308, 2.0, 'ring', 0.3);
                    this.addPopup(tx, 2.2, tz, '壁透過！', '#fef08a');
                    return true;
                }
            }
        }
        return false;
    }
    /**
     * NO EXIT 0.35s delayed spatial corridor attack: width 1.5 tiles (2.25m),
     * clipped by walls, pierces enemies, applies maze mark, counts toward 4-hit wall-pass.
     */
    executeNoExitSpatialStrike(owner, dirX, dirZ, range, width, damage, superGain, color) {
        const clippedDist = this.raycastWallDist(owner.x, owner.z, dirX, dirZ, range);
        const ex = owner.x + dirX * clippedDist;
        const ez = owner.z + dirZ * clippedDist;
        const halfW = width * 0.5;
        const ang = Math.atan2(dirX, dirZ);
        // Visual corridor flashes along the beam
        const steps = Math.max(2, Math.round(clippedDist / 2.4));
        for (let s = 1; s <= steps; s++) {
            const t = s / steps;
            this.addVfx(owner.x + dirX * clippedDist * t, 0.65, owner.z + dirZ * clippedDist * t, color, halfW * 1.15, 'slash', 0.24, ang);
        }
        let hitAny = false;
        const minX = Math.min(owner.x, ex) - halfW - 1.2;
        const maxX = Math.max(owner.x, ex) + halfW + 1.2;
        const minZ = Math.min(owner.z, ez) - halfW - 1.2;
        const maxZ = Math.max(owner.z, ez) + halfW + 1.2;
        const nearby = this.fighterGrid.queryAabb(minX, maxX, minZ, maxZ, this.scratchFighters);
        for (let i = 0; i < nearby.length; i++) {
            const target = nearby[i];
            if (!target.alive || target.id === owner.id || this.isSameTeam(owner, target))
                continue;
            if ((0, spatialGrid_1.segmentIntersectsCircle)(owner.x, owner.z, ex, ez, target.x, target.z, halfW + target.radius)) {
                this.damageFighter(target, owner, damage, true, false);
                target.mazeMarkTimer = 6.0;
                target.mazeMarkOwnerId = owner.id;
                hitAny = true;
                if (owner.weaponId === 'no_exit' && !owner.wallPassReady) {
                    owner.noExitHits = Math.min(4, owner.noExitHits + 1);
                    if (owner.noExitHits >= 4) {
                        owner.wallPassReady = true;
                        this.addPopup(owner.x, 2.4, owner.z, '壁通過可能！', '#fef08a', true);
                    }
                }
            }
        }
        // Damage destructible tiles at the stopping point
        const nearTiles = this.tileGrid.queryAabb(ex - 1.6, ex + 1.6, ez - 1.6, ez + 1.6, this.scratchTiles);
        for (let i = 0; i < nearTiles.length; i++) {
            const t = nearTiles[i];
            if (t.destroyed || t.kind !== 'destructible')
                continue;
            if (t.tempWallKind === 'yellow' && t.tempOwnerId === owner.id)
                continue;
            if (Math.hypot(t.x - ex, t.z - ez) <= halfW + Math.max(t.w, t.d) * 0.5) {
                this.damageDestructible(t, damage, owner);
            }
        }
        this.damageCoresInRadius(owner, (owner.x + ex) * 0.5, (owner.z + ez) * 0.5, clippedDist * 0.5 + halfW, damage);
        if (hitAny && superGain > 0) {
            owner.superGauge = Math.min(100, owner.superGauge + superGain);
        }
    }
    buildNetworkSnapshot() {
        let winnerTeam = null;
        if (this.finished && this.result && !this.result.draw) {
            winnerTeam = this.result.victory ? 0 : 1;
        }
        return {
            tick: this.tickCount,
            timeRemaining: this.timeRemaining,
            teamScore: [this.teamScore[0], this.teamScore[1]],
            finished: this.finished,
            winnerTeam,
            fighters: this.fighters.map((f) => ({
                id: f.id,
                team: f.team,
                weaponId: f.weaponId,
                x: f.x,
                z: f.z,
                vx: f.vx,
                vz: f.vz,
                facing: f.facing,
                hp: f.hp,
                maxHp: f.maxHp,
                shield: f.shield,
                ammo: f.ammo,
                superGauge: f.superGauge,
                resonanceGauge: f.resonanceGauge,
                releaseTimer: f.releaseTimer,
                alive: f.alive,
                statuses: {
                    slow: f.slowTimer,
                    petrify: f.petrifyTimer,
                    poison: f.poisonTimer,
                    burn: f.burnTimer,
                    disguise: f.disguiseTimer,
                },
            })),
            summonCount: this.clones.length,
            trapCount: this.zones.length,
            skillEvents: [],
            terrainChanges: [],
        };
    }
    step(dt, playerInput, humanInputs) {
        if (this.finished)
            return;
        const t0 = performance.now();
        this.tickCount++;
        this.elapsed += dt;
        this.timeRemaining = Math.max(0, this.timeRemaining - dt);
        if (this.bannerTimer > 0)
            this.bannerTimer = Math.max(0, this.bannerTimer - dt);
        // Save previous positions for smooth 60FPS render interpolation
        for (let i = 0; i < this.fighters.length; i++) {
            const f = this.fighters[i];
            f.prevX = f.x;
            f.prevY = f.y;
            f.prevZ = f.z;
            f.prevFacing = f.facing;
        }
        for (let i = 0; i < this.projectiles.length; i++) {
            const p = this.projectiles[i];
            p.prevX = p.x;
            p.prevY = p.y;
            p.prevZ = p.z;
        }
        for (let i = 0; i < this.clones.length; i++) {
            const cl = this.clones[i];
            cl.prevX = cl.x;
            cl.prevZ = cl.z;
        }
        if (this.ball) {
            this.ball.prevX = this.ball.x;
            this.ball.prevZ = this.ball.z;
        }
        // Expire temporary Behemoth rock walls incrementally
        for (let i = this.tiles.length - 1; i >= 0; i--) {
            const tile = this.tiles[i];
            if (tile.isTempWall) {
                if (tile.destroyed || (tile.tempLife !== undefined && (tile.tempLife -= dt) <= 0)) {
                    tile.destroyed = true;
                    this.tileGrid.removeTile(tile);
                    this.tiles.splice(i, 1);
                    this.terrainVersion++;
                }
            }
        }
        // Round transition delay (Knockout / Duel)
        if (this.roundResetTimer > 0) {
            this.roundResetTimer -= dt;
            if (this.roundResetTimer <= 0) {
                this.startNextRound();
            }
            this.updateTransientFx(dt);
            this.lastSimMs = performance.now() - t0;
            this.lastAiMs = 0;
            return;
        }
        // Rebuild dynamic spatial grids once per 30Hz tick
        this.fighterGrid.clear();
        for (let i = 0; i < this.fighters.length; i++) {
            if (this.fighters[i].alive)
                this.fighterGrid.insert(this.fighters[i], 0.2);
        }
        this.cloneGrid.clear();
        for (let i = 0; i < this.clones.length; i++) {
            this.cloneGrid.insert(this.clones[i], 0.8);
        }
        // Step fighters & measure CPU AI time separately
        let aiMs = 0;
        for (let i = 0; i < this.fighters.length; i++) {
            const f = this.fighters[i];
            let inp;
            if (humanInputs?.has(f.id)) {
                inp = humanInputs.get(f.id);
            }
            else if (f.isPlayer) {
                inp = playerInput;
            }
            else {
                const aiStart = performance.now();
                inp = this.cpu.computeInput(this, f, this.config.difficulty, dt);
                aiMs += performance.now() - aiStart;
            }
            this.stepFighter(f, inp, dt);
        }
        this.lastAiMs = aiMs;
        // Step clones
        this.stepClones(dt);
        // Step projectiles (with CCD + spatial queries)
        this.stepProjectiles(dt);
        // Step ground zones
        this.stepZones(dt);
        // Map gimmicks (Volcanic Ruins eruptions)
        if (this.map.id === 'volcanic_ruins') {
            this.stepVolcanicGimmick(dt);
        }
        // Mode objectives
        this.stepModeObjectives(dt);
        // Transient VFX & popups
        this.updateTransientFx(dt);
        // Time expiration check
        if (this.timeRemaining <= 0 && !this.finished) {
            this.finishByTimeout();
        }
        this.lastSimMs = performance.now() - t0;
    }
    stepFighter(f, inp, dt) {
        const w = weapons_1.WEAPONS[f.weaponId];
        // Respawn countdown
        if (!f.alive) {
            if (f.damageFlashTimer > 0)
                f.damageFlashTimer = Math.max(0, f.damageFlashTimer - dt);
            if (f.lastHitDirTimer > 0)
                f.lastHitDirTimer = Math.max(0, f.lastHitDirTimer - dt);
            if (f.koBannerTimer > 0)
                f.koBannerTimer = Math.max(0, f.koBannerTimer - dt);
            if (this.mode.respawnSec > 0) {
                f.respawnTimer -= dt;
                if (f.respawnTimer <= 0) {
                    this.respawnFighter(f);
                }
            }
            return;
        }
        // Training dummies patrol / stand still without attacking
        if (f.isDummy) {
            f.noCombatTimer += dt;
            if (f.hitFlash > 0)
                f.hitFlash = Math.max(0, f.hitFlash - dt);
            if (f.slowTimer > 0)
                f.slowTimer = Math.max(0, f.slowTimer - dt);
            if (f.fearTimer > 0)
                f.fearTimer = Math.max(0, f.fearTimer - dt);
            if (f.petrifyTimer > 0)
                f.petrifyTimer = Math.max(0, f.petrifyTimer - dt);
            if (f.prophecyMarkTimer > 0) {
                f.prophecyMarkTimer = Math.max(0, f.prophecyMarkTimer - dt);
                if (f.prophecyMarkTimer <= 0)
                    f.prophecyMarkOwnerId = null;
            }
            if (f.recognitionTimer > 0) {
                f.recognitionTimer = Math.max(0, f.recognitionTimer - dt);
                if (f.recognitionTimer <= 0) {
                    f.recognitionMarks = 0;
                    f.recognitionOwnerId = null;
                }
            }
            if (f.mazeMarkTimer > 0) {
                f.mazeMarkTimer = Math.max(0, f.mazeMarkTimer - dt);
                if (f.mazeMarkTimer <= 0)
                    f.mazeMarkOwnerId = null;
            }
            if (f.noRegenTimer > 0)
                f.noRegenTimer = Math.max(0, f.noRegenTimer - dt);
            if (f.curseTimer > 0) {
                f.curseTimer = Math.max(0, f.curseTimer - dt);
                if (f.curseTimer <= 0) {
                    f.curseStage = 0;
                    f.curseOwnerId = null;
                }
            }
            if (f.poisonTimer > 0) {
                f.poisonTimer = Math.max(0, f.poisonTimer - dt);
                this.damageFighter(f, this.getPlayer(), f.poisonDps * dt, false, false, true);
            }
            if (f.burnTimer > 0) {
                f.burnTimer = Math.max(0, f.burnTimer - dt);
                this.damageFighter(f, this.getPlayer(), f.burnDps * dt, false, false, true);
            }
            if (f.noCombatTimer >= 4.0 && f.noRegenTimer <= 0 && f.hp < f.maxHp) {
                f.hp = Math.min(f.maxHp, f.hp + f.maxHp * 0.35 * dt);
            }
            if (f.isDummy === 'moving' && f.petrifyTimer <= 0) {
                const targetZ = (f.dummyBaseZ ?? 0) + Math.sin(this.elapsed * 1.5) * 6.5;
                const dz = targetZ - f.z;
                f.z += dz * Math.min(1, dt * 4);
                f.facing = dz >= 0 ? 0 : Math.PI;
                f.animState = 'run';
            }
            else {
                f.animState = 'idle';
            }
            return;
        }
        // Cooldowns & timers
        if (f.attackCooldown > 0)
            f.attackCooldown = Math.max(0, f.attackCooldown - dt);
        if (f.specialCooldown > 0)
            f.specialCooldown = Math.max(0, f.specialCooldown - dt);
        if (f.invulnTimer > 0)
            f.invulnTimer = Math.max(0, f.invulnTimer - dt);
        if (f.slowTimer > 0)
            f.slowTimer = Math.max(0, f.slowTimer - dt);
        if (f.fearTimer > 0)
            f.fearTimer = Math.max(0, f.fearTimer - dt);
        if (f.specialSealTimer > 0)
            f.specialSealTimer = Math.max(0, f.specialSealTimer - dt);
        if (f.noRegenTimer > 0)
            f.noRegenTimer = Math.max(0, f.noRegenTimer - dt);
        if (f.moaiStatueTimer > 0)
            f.moaiStatueTimer = Math.max(0, f.moaiStatueTimer - dt);
        if (f.speedBoostTimer > 0)
            f.speedBoostTimer = Math.max(0, f.speedBoostTimer - dt);
        if (f.wallPassSpeedTimer > 0)
            f.wallPassSpeedTimer = Math.max(0, f.wallPassSpeedTimer - dt);
        if (f.revealedTimer > 0)
            f.revealedTimer = Math.max(0, f.revealedTimer - dt);
        if (f.hitFlash > 0)
            f.hitFlash = Math.max(0, f.hitFlash - dt);
        if (f.damageFlashTimer > 0)
            f.damageFlashTimer = Math.max(0, f.damageFlashTimer - dt);
        if (f.lastHitDirTimer > 0)
            f.lastHitDirTimer = Math.max(0, f.lastHitDirTimer - dt);
        if (f.koBannerTimer > 0)
            f.koBannerTimer = Math.max(0, f.koBannerTimer - dt);
        if (f.burstWindowTimer > 0) {
            f.burstWindowTimer = Math.max(0, f.burstWindowTimer - dt);
            if (f.burstWindowTimer <= 0)
                f.burstDmgAccum = 0;
        }
        if (f.animTimer > 0)
            f.animTimer = Math.max(0, f.animTimer - dt);
        if (f.petrifyImmunity > 0)
            f.petrifyImmunity = Math.max(0, f.petrifyImmunity - dt);
        if (f.damageReduceTimer > 0)
            f.damageReduceTimer = Math.max(0, f.damageReduceTimer - dt);
        if (f.disguiseTimer > 0)
            f.disguiseTimer = Math.max(0, f.disguiseTimer - dt);
        if (f.prophecyMarkTimer > 0) {
            f.prophecyMarkTimer = Math.max(0, f.prophecyMarkTimer - dt);
            if (f.prophecyMarkTimer <= 0)
                f.prophecyMarkOwnerId = null;
        }
        if (f.recognitionTimer > 0) {
            f.recognitionTimer = Math.max(0, f.recognitionTimer - dt);
            if (f.recognitionTimer <= 0) {
                f.recognitionMarks = 0;
                f.recognitionOwnerId = null;
            }
        }
        if (f.mazeMarkTimer > 0) {
            f.mazeMarkTimer = Math.max(0, f.mazeMarkTimer - dt);
            if (f.mazeMarkTimer <= 0)
                f.mazeMarkOwnerId = null;
        }
        if (f.curseTimer > 0) {
            f.curseTimer = Math.max(0, f.curseTimer - dt);
            if (f.curseTimer <= 0) {
                f.curseStage = 0;
                f.curseOwnerId = null;
            }
        }
        if (f.copyTimer && f.copyTimer > 0) {
            f.copyTimer = Math.max(0, f.copyTimer - dt);
            if (f.copyTimer <= 0) {
                f.copiedWeaponId = null;
            }
        }
        if (f.petrifyGauge > 0 && f.petrifyTimer <= 0) {
            f.petrifyGauge = Math.max(0, f.petrifyGauge - 12 * dt);
        }
        // WHITE EYES WATCHER passive: observe near enemy for 2s without attacking
        if (f.weaponId === 'white_eyes' && !f.watcherReady) {
            const nearEnemy = this.findNearestVisibleEnemy(f, 5.0 * weapons_1.TILE_UNIT);
            if (nearEnemy) {
                f.watcherTimer = Math.min(2.0, f.watcherTimer + dt);
                if (f.watcherTimer >= 2.0) {
                    f.watcherReady = true;
                    this.addPopup(f.x, 2.35, f.z, '観察完了！', '#f8fafc', true);
                }
            }
            else if (f.watcherTimer > 0) {
                f.watcherTimer = Math.max(0, f.watcherTimer - dt * 0.5);
            }
        }
        // Poison / Burn DoTs
        if (f.poisonTimer > 0) {
            f.poisonTimer = Math.max(0, f.poisonTimer - dt);
            const owner = f.poisonOwnerId ? this.fighters.find((x) => x.id === f.poisonOwnerId) ?? null : null;
            this.damageFighter(f, owner, f.poisonDps * dt, false, false, true);
        }
        if (f.burnTimer > 0) {
            f.burnTimer = Math.max(0, f.burnTimer - dt);
            const owner = f.burnOwnerId ? this.fighters.find((x) => x.id === f.burnOwnerId) ?? null : null;
            this.damageFighter(f, owner, f.burnDps * dt, false, false, true);
        }
        // Process queued multi-hit melee swings (Phoenix 950x2, Cerberus 800x3, etc.)
        if (f.pendingMeleeHits.length > 0 && f.petrifyTimer <= 0) {
            for (let i = f.pendingMeleeHits.length - 1; i >= 0; i--) {
                const hit = f.pendingMeleeHits[i];
                hit.delay -= dt;
                if (hit.delay <= 0) {
                    this.performConeHit(f, hit.angle, hit.range, hit.halfAngle, hit.damage, hit.superGain, hit.knockback);
                    const dirX = Math.sin(hit.angle);
                    const dirZ = Math.cos(hit.angle);
                    const isCircle = hit.halfAngle >= Math.PI;
                    this.addVfx(f.x + (isCircle ? 0 : dirX * Math.min(2.0, hit.range * 0.45)), 0.8, f.z + (isCircle ? 0 : dirZ * Math.min(2.0, hit.range * 0.45)), hit.vfxColor, isCircle ? hit.range : hit.range * 0.72, hit.vfxKind, 0.2, hit.angle);
                    f.pendingMeleeHits.splice(i, 1);
                }
            }
        }
        // Process queued delayed shots (OBSERVER ZERO, NO EXIT, DEAD FREQUENCY, RED ROOM, CANNOT CLOSE)
        if (f.pendingShots.length > 0 && f.petrifyTimer <= 0) {
            for (let i = f.pendingShots.length - 1; i >= 0; i--) {
                const s = f.pendingShots[i];
                s.delay -= dt;
                if (s.delay <= 0) {
                    if (s.kind === 'observer_shot') {
                        this.spawnProj(f, 'normal', s.dirX, s.dirZ, weapons_1.WEAPONS.observer_zero.normalProjSpeed, s.range, 0.68, s.damage, false, false, s.color, 0.95, s.superGain, 0, { recognitionMark: true });
                    }
                    else if (s.kind === 'no_exit_beam') {
                        this.executeNoExitSpatialStrike(f, s.dirX, s.dirZ, s.range, s.width, s.damage, s.superGain, s.color);
                    }
                    else if (s.kind === 'dead_freq_wave') {
                        this.performDeadFreqWave(f, s.angle ?? f.facing, s.range, s.halfAngle ?? 0.742, s.damage, s.superGain, 0, s.batchId ?? 0, Boolean(s.bothWays), s.color);
                    }
                    else if (s.kind === 'red_room_shot') {
                        this.spawnProj(f, 'normal', s.dirX, s.dirZ, weapons_1.WEAPONS.red_room.normalProjSpeed, s.range, 0.72, s.damage, false, false, s.color, 0.95, s.superGain, 0, { curseAdd: true, attackBatchId: s.batchId });
                    }
                    else if (s.kind === 'cannot_close_followup' && s.targetId) {
                        const target = this.fighters.find((x) => x.id === s.targetId && x.alive);
                        if (target) {
                            this.damageFighter(target, f, s.damage, false, false);
                            this.applyRedRoomCurse(target, f, 0);
                            this.addVfx(target.x, 0.9, target.z, 0xef4444, 2.2, 'explosion', 0.3);
                        }
                    }
                    f.pendingShots.splice(i, 1);
                }
            }
        }
        // Mythic Release countdown
        const wasReleased = f.releaseTimer > 0;
        if (f.releaseTimer > 0) {
            f.releaseTimer = Math.max(0, f.releaseTimer - dt);
            // Leviathan release passively leaves water road behind (capped per owner)
            if (f.weaponId === 'leviathan' && this.rand() < dt * 2.5) {
                this.trimOwnerZones(f.id, 'water_road', 5);
                this.zones.push({
                    id: this.nextId('zone'),
                    ownerId: f.id,
                    team: f.team,
                    kind: 'water_road',
                    x: f.x,
                    z: f.z,
                    radius: 2.3,
                    life: 4.0,
                    maxLife: 4.0,
                    tickTimer: 0,
                    damage: 0,
                    color: 0x1a8cff,
                });
            }
            // Kraken release lashes nearby enemies automatically
            if (f.weaponId === 'kraken' && this.rand() < dt * 1.25) {
                const near = this.findNearestVisibleEnemy(f, 4.4);
                if (near) {
                    this.damageFighter(near, f, 550, false, false);
                    near.slowTimer = Math.max(near.slowTimer, 0.9);
                    this.addVfx(near.x, 0.5, near.z, 0x19d4c6, 1.5, 'ring', 0.25);
                }
            }
            // WHITE EYES release: every 3s, 30% power pursuit phantom strike
            if (f.weaponId === 'white_eyes') {
                f.releasePulseTimer -= dt;
                if (f.releasePulseTimer <= 0) {
                    f.releasePulseTimer = 3.0;
                    const near = this.findNearestVisibleEnemy(f, 10.5);
                    if (near) {
                        const pDmg = Math.round(weapons_1.WEAPONS.white_eyes.normalDamage * 0.3 * this.getDamageMult(f));
                        this.damageFighter(near, f, pDmg, false, false);
                        this.addVfx(near.x, 0.8, near.z, 0xf8fafc, 2.4, 'slash', 0.28, Math.atan2(near.x - f.x, near.z - f.z));
                        this.addPopup(near.x, 2.2, near.z, '追撃幻影!', '#e2e8f0');
                    }
                }
            }
            // OBSERVER ZERO release: every 2.5s, shadow extra attack on highest marked enemy
            if (f.weaponId === 'observer_zero') {
                f.releasePulseTimer -= dt;
                if (f.releasePulseTimer <= 0) {
                    f.releasePulseTimer = 2.5;
                    let bestTarget = null;
                    let bestMarks = 0;
                    for (let ei = 0; ei < this.fighters.length; ei++) {
                        const o = this.fighters[ei];
                        if (!o.alive || o.id === f.id || this.isSameTeam(f, o))
                            continue;
                        if (o.recognitionOwnerId === f.id && o.recognitionMarks > bestMarks && Math.hypot(o.x - f.x, o.z - f.z) <= 13.0) {
                            bestMarks = o.recognitionMarks;
                            bestTarget = o;
                        }
                    }
                    if (bestTarget) {
                        this.damageFighter(bestTarget, f, 850 * this.getDamageMult(f), false, false);
                        this.addVfx(bestTarget.x, 0.9, bestTarget.z, 0x38bdf8, 2.2, 'explosion', 0.28);
                    }
                }
            }
            // NO EXIT release: every 4s, summon maze_entity (HP 1500, contact 1600, life 5s, max 2)
            if (f.weaponId === 'no_exit') {
                f.releasePulseTimer -= dt;
                if (f.releasePulseTimer <= 0) {
                    f.releasePulseTimer = 4.0;
                    const ownedEntities = this.clones.filter((c) => c.ownerId === f.id && c.kind === 'maze_entity');
                    if (ownedEntities.length >= 2) {
                        const idx = this.clones.indexOf(ownedEntities[0]);
                        if (idx >= 0)
                            this.clones.splice(idx, 1);
                    }
                    const sx = Math.max(-this.map.halfWidth + 1.5, Math.min(this.map.halfWidth - 1.5, f.x + Math.sin(f.facing) * 1.6));
                    const sz = Math.max(-this.map.halfDepth + 1.5, Math.min(this.map.halfDepth - 1.5, f.z + Math.cos(f.facing) * 1.6));
                    this.clones.push({
                        id: this.nextId('clone'),
                        ownerId: f.id,
                        team: f.team,
                        kind: 'maze_entity',
                        x: sx,
                        z: sz,
                        prevX: sx,
                        prevZ: sz,
                        facing: f.facing,
                        hp: 1500,
                        maxHp: 1500,
                        life: 5.0,
                        fireTimer: 0.2,
                        color: 0xfef08a,
                        splitCount: 0,
                    });
                    this.addVfx(sx, 0.7, sz, 0xeab308, 2.0, 'ring', 0.3);
                }
            }
        }
        // MOAI MEGA MOAI ends -> revert maxAmmo back to 2
        if (wasReleased && f.releaseTimer <= 0 && f.weaponId === 'moai') {
            f.maxAmmo = weapons_1.WEAPONS.moai.maxAmmo; // 2
            f.ammo = Math.min(f.maxAmmo, f.ammo);
        }
        // Ammo auto-reload (reloadTime = seconds per 1 ammo slot; paused mid-swing & speed-capped so no infinite rapid-fire)
        if (f.ammo < f.maxAmmo) {
            if (f.attackCooldown <= 0) {
                let reloadSpeed = 1.0;
                if (f.releaseTimer > 0) {
                    if (f.weaponId === 'no_exit')
                        reloadSpeed = 1.25;
                    else if (f.weaponId === 'dead_frequency')
                        reloadSpeed = 1.8 / 1.4;
                    else if (f.weaponId === 'red_room')
                        reloadSpeed = 1.6 / 1.3;
                    else if (f.weaponId === 'moai')
                        reloadSpeed = 2.2 / 1.7;
                    else
                        reloadSpeed = 1.2;
                }
                reloadSpeed = Math.min(1.35, reloadSpeed);
                f.reloadTimer += dt * reloadSpeed;
                if (f.reloadTimer >= w.reloadTime) {
                    f.reloadTimer -= w.reloadTime;
                    f.ammo = Math.min(f.maxAmmo, f.ammo + 1);
                }
            }
        }
        else {
            f.reloadTimer = 0;
        }
        // Natural HP Regeneration when out of combat for 3.5s (blocked by RED ROOM noRegenTimer)
        f.noCombatTimer += dt;
        if (f.noCombatTimer >= 4.0 && f.heatStacks > 0) {
            f.heatStacks = Math.max(0, f.heatStacks - dt * 1.2);
        }
        if (f.noCombatTimer >= 3.5 && f.noRegenTimer <= 0 && f.hp < f.maxHp) {
            const healAmt = f.maxHp * 0.1 * dt;
            f.hp = Math.min(f.maxHp, f.hp + healAmt);
        }
        // Genbu TORTOISE AEGIS passive: regenerates up to 1200 shield out of combat
        if (f.weaponId === 'genbu' && f.noCombatTimer >= 3.5 && f.shield < 1200) {
            f.maxShield = Math.max(f.maxShield, 1200);
            f.shield = Math.min(1200, f.shield + 280 * dt);
        }
        // Petrified freeze check
        if (f.petrifyTimer > 0) {
            f.petrifyTimer = Math.max(0, f.petrifyTimer - dt);
            f.vx = 0;
            f.vz = 0;
            if (f.petrifyTimer <= 0) {
                f.petrifyImmunity = 6.0; // prevent permanent stunlock
            }
            return;
        }
        // MOAI 「ただの石像です」 statue disguise: immobile, cannot attack, still counts toward stationary passive
        if (f.moaiStatueTimer > 0) {
            f.vx = 0;
            f.vz = 0;
            f.aimingKind = 'none';
            f.animState = 'idle';
            f.totalStillSec += dt;
            if (f.weaponId === 'moai')
                f.stillTimer = Math.min(5.0, f.stillTimer + dt);
            return;
        }
        // Store live aim preview for renderer
        f.aimingKind = inp.aimingSuper ? 'super' : inp.aimingNormal ? 'normal' : 'none';
        f.aimDirX = inp.aimX;
        f.aimDirZ = inp.aimZ;
        f.aimDist = inp.aimDist;
        // Trigger Mythic Release (E)
        if (inp.triggerRelease && f.resonanceGauge >= 100 && f.releaseTimer <= 0) {
            f.resonanceGauge = 0;
            f.releaseTimer = 15.0;
            f.releasePulseTimer = 1.2;
            f.hp = Math.min(f.maxHp, f.hp + f.maxHp * 0.1);
            if (f.weaponId === 'moai') {
                f.maxAmmo = 3;
                f.ammo = Math.min(3, f.ammo + 1);
            }
            this.addVfx(f.x, 0.4, f.z, w.accentHex, 4.2, 'release', 0.65);
            const relLabel = f.weaponId === 'clock_1999'
                ? 'WORLD END 1999!'
                : f.weaponId === 'dead_frequency'
                    ? 'FINAL WARNING!'
                    : f.weaponId === 'red_room'
                        ? 'FINAL QUESTION!'
                        : f.weaponId === 'moai'
                            ? 'MEGA MOAI 🗿'
                            : '神獣解放！';
            this.addPopup(f.x, 2.5, f.z, relLabel, w.color, true);
            if (f.isPlayer)
                this.onSfx?.('release', f.weaponId);
        }
        // Movement & Dash (with substep CCD for fast dashes at 30Hz)
        let mx = 0;
        let mz = 0;
        let ignoreWater = false;
        const isDashing = f.dashTimer > 0;
        if (isDashing) {
            f.dashTimer = Math.max(0, f.dashTimer - dt);
            mx = f.dashVx;
            mz = f.dashVz;
            ignoreWater = f.dashIgnoresWater;
        }
        else {
            let speed = w.moveSpeed;
            if (f.releaseTimer > 0) {
                speed *= f.weaponId === 'phoenix' || f.weaponId === 'thunderbird' ? 1.24 : 1.12;
            }
            if (f.speedBoostTimer > 0)
                speed *= 1.3;
            if (f.wallPassSpeedTimer > 0)
                speed *= 1.25;
            if (f.slowTimer > 0)
                speed *= f.weaponId === 'behemoth' ? 0.85 : 0.7;
            if (this.isOnSpeedTile(f))
                speed *= 1.32;
            if (f.weaponId === 'leviathan' && this.isOnWaterRoad(f))
                speed *= 1.35;
            if (f.weaponId === 'fenrir') {
                const wounded = this.fighters.some((o) => o.alive && !this.isSameTeam(f, o) && o.hp <= o.maxHp * 0.5 && Math.hypot(o.x - f.x, o.z - f.z) < 11);
                if (wounded)
                    speed *= 1.15;
            }
            if (f.weaponId === 'observer_zero') {
                const tracking = this.fighters.some((o) => o.alive && !this.isSameTeam(f, o) && o.recognitionOwnerId === f.id && o.recognitionMarks > 0 && Math.hypot(o.x - f.x, o.z - f.z) < 14);
                if (tracking)
                    speed *= 1.1;
            }
            let moveInX = inp.moveX;
            let moveInZ = inp.moveZ;
            if (f.fearTimer > 0) {
                // Short flee drift away from fear source while preserving partial player control
                const fx = f.x - f.fearFromX;
                const fz = f.z - f.fearFromZ;
                const flen = Math.max(0.01, Math.hypot(fx, fz));
                moveInX = (fx / flen) * 0.65 + moveInX * 0.35;
                moveInZ = (fz / flen) * 0.65 + moveInZ * 0.35;
                speed *= 0.72;
            }
            const targetVx = moveInX * speed;
            const targetVz = moveInZ * speed;
            const accelBlend = 1 - Math.exp(-18 * dt);
            mx = f.vx + (targetVx - f.vx) * accelBlend;
            mz = f.vz + (targetVz - f.vz) * accelBlend;
            if (Math.abs(targetVx) < 0.01 && Math.abs(mx) < 0.08)
                mx = 0;
            if (Math.abs(targetVz) < 0.01 && Math.abs(mz) < 0.08)
                mz = 0;
        }
        // Add smooth decaying knockback velocity
        if (Math.abs(f.kbVx) > 0.05 || Math.abs(f.kbVz) > 0.05) {
            mx += f.kbVx;
            mz += f.kbVz;
            const kbDecay = Math.exp(-11 * dt);
            f.kbVx *= kbDecay;
            f.kbVz *= kbDecay;
            if (Math.hypot(f.kbVx, f.kbVz) < 0.08) {
                f.kbVx = 0;
                f.kbVz = 0;
            }
        }
        const oldX = f.x;
        const oldZ = f.z;
        const stepDist = Math.hypot(mx * dt, mz * dt);
        const subSteps = stepDist > 0.45 ? Math.min(4, Math.ceil(stepDist / 0.45)) : 1;
        const subDt = dt / subSteps;
        for (let s = 0; s < subSteps; s++) {
            const nx = f.x + mx * subDt;
            const nz = f.z + mz * subDt;
            if (isDashing && f.dashBreaksWalls) {
                this.breakWallsNear(nx, nz, 1.8);
            }
            const blockedX = this.isBlocked(nx, f.z, f.radius, ignoreWater, f);
            const blockedZ = this.isBlocked(f.x, nz, f.radius, ignoreWater, f);
            if (!blockedX)
                f.x = nx;
            if (!blockedZ)
                f.z = nz;
            if ((blockedX || blockedZ) &&
                !isDashing &&
                f.weaponId === 'no_exit' &&
                (f.wallPassReady || f.releaseTimer > 0) &&
                stepDist > 0.04) {
                if (this.tryNoExitWallPass(f, mx, mz))
                    break;
            }
        }
        // Continuous segment collision for dash damage so 30Hz dashes never tunnel past enemies
        if (isDashing && f.dashDamage > 0) {
            const minX = Math.min(oldX, f.x) - 2.2;
            const maxX = Math.max(oldX, f.x) + 2.2;
            const minZ = Math.min(oldZ, f.z) - 2.2;
            const maxZ = Math.max(oldZ, f.z) + 2.2;
            const nearby = this.fighterGrid.queryAabb(minX, maxX, minZ, maxZ, this.scratchFighters);
            for (let i = 0; i < nearby.length; i++) {
                const other = nearby[i];
                if (!other.alive || other.id === f.id || this.isSameTeam(f, other))
                    continue;
                if (f.dashHitIds.includes(other.id))
                    continue;
                if ((0, spatialGrid_1.segmentIntersectsCircle)(oldX, oldZ, f.x, f.z, other.x, other.z, f.radius + other.radius + 0.6)) {
                    f.dashHitIds.push(other.id);
                    this.damageFighter(other, f, f.dashDamage, false, true);
                }
            }
        }
        const movedDist = Math.hypot(f.x - oldX, f.z - oldZ);
        f.vx = (f.x - oldX) / Math.max(0.001, dt);
        f.vz = (f.z - oldZ) / Math.max(0.001, dt);
        // Stationary tracking (MOAI 「無言の圧力」 passive & 「動かざる者」 unlock achievement)
        if (movedDist < 0.015 && !isDashing) {
            f.totalStillSec += dt;
            if (f.weaponId === 'moai') {
                const prevFull = f.stillTimer >= 5.0;
                f.stillTimer = Math.min(5.0, f.stillTimer + dt);
                if (!prevFull && f.stillTimer >= 5.0) {
                    this.addPopup(f.x, 2.35, f.z, '🗿 完全石像', '#cbd5e1', true);
                }
            }
        }
        else if (movedDist >= 0.02) {
            f.stillTimer = 0;
        }
        // Thunderbird CHARGE passive
        if (f.weaponId === 'thunderbird' && movedDist > 0.001) {
            f.chargeMeters = Math.min(100, f.chargeMeters + movedDist * 8.5);
        }
        // Update facing
        if (inp.fireNormal || inp.fireSuper || inp.aimingNormal || inp.aimingSuper) {
            f.facing = Math.atan2(inp.aimX, inp.aimZ);
        }
        else if (movedDist > 0.01) {
            f.facing = Math.atan2(f.vx, f.vz);
        }
        // Animation state
        if (f.animTimer <= 0) {
            f.animState = movedDist > 0.02 ? 'run' : 'idle';
        }
        // Bush & Damage tile checks
        f.inBush = this.isInBush(f.x, f.z);
        if (this.isOnDamageTile(f.x, f.z)) {
            this.damageFighter(f, null, 700 * dt, false, false, true);
        }
        // Fire actions (restricted briefly while feared; special sealed by DEAD FREQUENCY)
        if (f.fearTimer <= 0) {
            if (inp.fireSuper && f.superGauge >= 100) {
                this.executeSuper(f, inp.aimX, inp.aimZ, inp.aimDist);
            }
            else if (inp.fireSpecial && f.specialCooldown <= 0 && f.specialSealTimer <= 0) {
                this.executeSpecial(f, inp.aimX, inp.aimZ);
            }
            else if (inp.fireNormal && f.ammo >= 1 && f.attackCooldown <= 0) {
                this.executeNormalAttack(f, inp.aimX, inp.aimZ, inp.aimDist);
            }
        }
    }
    getDamageMult(f) {
        let mult = 1.0 + f.powerShards * 0.1;
        if (f.weaponId === 'dragon')
            mult *= 1 + Math.floor(f.heatStacks) * 0.04;
        if (f.weaponId === 'oni' && f.hp <= f.maxHp * 0.5)
            mult *= 1.15;
        if (f.weaponId === 'byakko' && (f.inBush || f.speedBoostTimer > 0))
            mult *= 1.15;
        if (f.weaponId === 'mimic' && (f.disguiseTimer > 0 || f.inBush))
            mult *= 1.25;
        if (f.releaseTimer > 0)
            mult *= 1.15;
        return mult;
    }
    executeNormalAttack(f, dirX, dirZ, aimDist = 6) {
        // Strict shared ammo & cooldown gate for both player and CPU
        if (f.ammo < 1 || f.attackCooldown > 0)
            return;
        // If carrying Legend Ball, kick the ball instead!
        if (f.carryingBall && this.ball) {
            f.carryingBall = false;
            this.ball.carrierId = null;
            this.ball.vx = dirX * 22;
            this.ball.vz = dirZ * 22;
            this.ball.superKicked = false;
            f.ammo = Math.max(0, f.ammo - 1);
            f.attackCooldown = 0.25;
            if (f.isPlayer)
                this.onSfx?.('attack', f.weaponId);
            return;
        }
        // Tanuki reference-based copy (no weapon cloning, no recursion)
        const effectiveWeaponId = f.weaponId === 'tanuki' && f.copiedWeaponId && f.copiedWeaponId !== 'tanuki'
            ? f.copiedWeaponId
            : f.weaponId;
        const w = weapons_1.WEAPONS[effectiveWeaponId];
        f.ammo = Math.max(0, f.ammo - 1);
        f.attackCooldown = weapons_1.WEAPONS[f.weaponId].normalCooldown;
        f.noCombatTimer = 0;
        f.revealedTimer = 1.2;
        f.disguiseTimer = 0;
        f.animState = 'attack';
        f.animTimer = 0.24;
        f.facing = Math.atan2(dirX, dirZ);
        const rel = f.releaseTimer > 0;
        let dmg = w.normalDamage * this.getDamageMult(f);
        if (f.weaponId === 'thunderbird' && f.chargeMeters >= 100) {
            dmg += 650;
            f.chargeMeters = 0;
            this.addVfx(f.x, 0.8, f.z, 0x3bb7ff, 2.2, 'lightning', 0.28);
        }
        const baseAng = Math.atan2(dirX, dirZ);
        const superGain = 22 * this.mode.superMult;
        const effRange = (0, weapons_1.getEffectiveNormalRange)(effectiveWeaponId, rel);
        const effHalfAngle = (0, weapons_1.getEffectiveNormalHalfAngle)(effectiveWeaponId, rel);
        const lobDist = Math.min(effRange, Math.max(2.0, aimDist));
        if (f.isPlayer)
            this.onSfx?.('attack', effectiveWeaponId);
        switch (effectiveWeaponId) {
            case 'dragon': {
                this.performConeHit(f, baseAng, effRange, effHalfAngle, dmg, superGain, 0);
                this.addVfx(f.x + dirX * 2.2, 0.8, f.z + dirZ * 2.2, w.accentHex, effRange * 0.72, 'slash', 0.24, baseAng);
                if (rel) {
                    this.spawnProj(f, 'normal', dirX, dirZ, 22, 10.5, 1.2, dmg * 0.45, true, false, w.glowHex, 1.35, superGain * 0.35, 0);
                }
                break;
            }
            case 'phoenix': {
                this.performConeHit(f, baseAng, effRange, Math.PI * 2, dmg, superGain * 0.5, 0);
                this.addVfx(f.x, 0.75, f.z, w.glowHex, effRange, 'ring', 0.22);
                f.pendingMeleeHits.push({
                    delay: 0.1,
                    angle: baseAng,
                    range: effRange,
                    halfAngle: Math.PI * 2,
                    damage: dmg,
                    superGain: superGain * 0.5,
                    knockback: 0,
                    vfxKind: 'ring',
                    vfxColor: w.accentHex,
                });
                break;
            }
            case 'ninetails': {
                const count = rel ? 5 : 3;
                const orbDmg = rel ? dmg * 0.88 : dmg;
                for (let i = 0; i < count; i++) {
                    const spread = (i - (count - 1) / 2) * 0.16;
                    this.spawnProj(f, 'normal', Math.sin(baseAng + spread), Math.cos(baseAng + spread), w.normalProjSpeed, effRange, 0.55, orbDmg, false, false, w.glowHex, 0.9, superGain * (rel ? 0.22 : 0.36), 0);
                }
                break;
            }
            case 'kraken': {
                this.spawnProj(f, 'boomerang', dirX, dirZ, w.normalProjSpeed, effRange, rel ? 1.2 : 0.95, dmg * 0.62, true, false, w.accentHex, rel ? 1.4 : 1.15, superGain * 0.6, 0, { slowAdd: 0.8, returnDamage: dmg * 0.38 });
                break;
            }
            case 'cerberus': {
                this.performConeHit(f, baseAng, effRange, effHalfAngle, dmg, superGain * 0.36, 0);
                this.addVfx(f.x + dirX * 1.5, 0.9, f.z + dirZ * 1.5, w.accentHex, effRange * 0.7, 'slash', 0.16, baseAng);
                for (let h = 1; h <= 2; h++) {
                    f.pendingMeleeHits.push({
                        delay: h * 0.08,
                        angle: baseAng,
                        range: effRange,
                        halfAngle: effHalfAngle,
                        damage: dmg,
                        superGain: superGain * 0.32,
                        knockback: 0,
                        vfxKind: 'slash',
                        vfxColor: h === 2 ? w.glowHex : w.accentHex,
                    });
                }
                break;
            }
            case 'medusa': {
                const count = rel ? 3 : 1;
                for (let i = 0; i < count; i++) {
                    const spread = (i - (count - 1) / 2) * 0.16;
                    this.spawnProj(f, 'normal', Math.sin(baseAng + spread), Math.cos(baseAng + spread), w.normalProjSpeed, effRange, 0.55, dmg * (rel ? 0.72 : 1.0), false, false, w.glowHex, 0.9, superGain * (rel ? 0.45 : 1.0), 0, { petrifyAdd: rel ? 22 : 34 });
                }
                break;
            }
            case 'thunderbird': {
                this.spawnProj(f, 'normal', dirX, dirZ, w.normalProjSpeed, effRange, 0.72, dmg, true, false, w.glowHex, 1.1, superGain, 0, { chainCount: rel ? 1 : 0 });
                break;
            }
            case 'leviathan': {
                const cone = rel ? Math.PI * 2 : effHalfAngle;
                this.performConeHit(f, baseAng, effRange, cone, dmg, superGain, 0);
                this.addVfx(f.x + (rel ? 0 : dirX * 2.4), 0.7, f.z + (rel ? 0 : dirZ * 2.4), w.accentHex, effRange * 0.78, rel ? 'ring' : 'slash', 0.25, baseAng);
                break;
            }
            // ==================== v1.1 NIGHT PARADE ====================
            case 'yamata': {
                const r = effRange + (rel ? 0.8 : 0);
                this.performConeHit(f, baseAng, r, effHalfAngle, dmg, superGain * 0.5, 0);
                this.addVfx(f.x + dirX * 1.9, 0.8, f.z + dirZ * 1.9, w.accentHex, r * 0.7, 'slash', 0.2, baseAng);
                f.pendingMeleeHits.push({
                    delay: 0.11,
                    angle: baseAng,
                    range: r,
                    halfAngle: effHalfAngle,
                    damage: dmg,
                    superGain: superGain * 0.5,
                    knockback: 0,
                    vfxKind: 'slash',
                    vfxColor: w.glowHex,
                });
                // Apply poison on hit to enemies in range
                for (const t of this.fighters) {
                    if (!t.alive || t.id === f.id || this.isSameTeam(f, t))
                        continue;
                    if (Math.hypot(t.x - f.x, t.z - f.z) <= r + t.radius) {
                        t.poisonTimer = Math.max(t.poisonTimer, 2.0);
                        t.poisonDps = Math.max(t.poisonDps, rel ? 340 : 220);
                        t.poisonOwnerId = f.id;
                    }
                }
                break;
            }
            case 'yatagarasu': {
                f.comboCounter = (f.comboCounter + 1) % 3;
                const solar = f.comboCounter === 0;
                for (let i = 0; i < 3; i++) {
                    const spread = (i - 1) * 0.12;
                    this.spawnProj(f, 'normal', Math.sin(baseAng + spread), Math.cos(baseAng + spread), w.normalProjSpeed, effRange, 0.52, dmg, rel, false, solar ? 0xffc94d : 0x3b4259, 0.85, superGain * 0.36, 0, solar ? { burnDps: 240, burnDur: 2.0 } : undefined);
                }
                break;
            }
            case 'tengu': {
                this.spawnProj(f, 'normal', dirX, dirZ, w.normalProjSpeed, effRange, rel ? 1.5 : 1.15, dmg, rel, false, w.glowHex, rel ? 1.45 : 1.15, superGain, 0, { knockback: 2.8 });
                break;
            }
            case 'nue': {
                if (f.formState === 1) {
                    // Tiger-Serpent melee form: 1150x2
                    const mDmg = 1150 * this.getDamageMult(f);
                    const mRange = 4.8 + (rel ? 0.8 : 0);
                    this.performConeHit(f, baseAng, mRange, 0.8, mDmg, superGain * 0.5, 0);
                    this.addVfx(f.x + dirX * 1.8, 0.8, f.z + dirZ * 1.8, w.glowHex, mRange * 0.72, 'slash', 0.2, baseAng);
                    f.pendingMeleeHits.push({
                        delay: 0.1,
                        angle: baseAng,
                        range: mRange,
                        halfAngle: 0.8,
                        damage: mDmg,
                        superGain: superGain * 0.5,
                        knockback: 0,
                        vfxKind: 'slash',
                        vfxColor: w.accentHex,
                    });
                }
                else {
                    // Lightning ranged form: 2000
                    this.spawnProj(f, 'normal', dirX, dirZ, w.normalProjSpeed, effRange, 0.68, dmg, false, false, w.glowHex, 1.0, superGain, 0, { chainCount: rel ? 2 : 0 });
                }
                break;
            }
            case 'oni': {
                const r = effRange + (rel ? 0.9 : 0);
                this.performConeHit(f, baseAng, r, effHalfAngle, dmg, superGain, rel ? 4.2 : 1.8);
                this.addVfx(f.x + dirX * 1.9, 0.7, f.z + dirZ * 1.9, w.accentHex, r * 0.78, 'explosion', 0.26);
                break;
            }
            case 'yukionna': {
                const count = rel ? 3 : 1;
                for (let i = 0; i < count; i++) {
                    const spread = (i - (count - 1) / 2) * 0.14;
                    this.spawnProj(f, 'normal', Math.sin(baseAng + spread), Math.cos(baseAng + spread), w.normalProjSpeed, effRange, 0.65, dmg * (rel ? 0.7 : 1.0), false, false, w.glowHex, 0.95, superGain * (rel ? 0.45 : 1.0), 0, { slowAdd: 1.2 });
                }
                break;
            }
            case 'kamaitachi': {
                const r = effRange + (rel ? 0.8 : 0);
                this.performConeHit(f, baseAng, r, effHalfAngle, dmg, superGain * 0.36, 0);
                this.addVfx(f.x + dirX * 1.4, 0.8, f.z + dirZ * 1.4, w.glowHex, r * 0.7, 'slash', 0.16, baseAng);
                for (let h = 1; h <= 2; h++) {
                    f.pendingMeleeHits.push({
                        delay: h * 0.075,
                        angle: baseAng,
                        range: r,
                        halfAngle: effHalfAngle,
                        damage: dmg,
                        superGain: superGain * 0.32,
                        knockback: 0,
                        vfxKind: 'slash',
                        vfxColor: h === 2 ? w.glowHex : w.accentHex,
                    });
                }
                break;
            }
            case 'kappa': {
                this.spawnProj(f, 'lob', dirX, dirZ, w.normalProjSpeed, lobDist, 2.1, dmg, false, false, w.glowHex, 1.0, superGain, 0, {
                    lobRadius: rel ? 2.7 : 2.1,
                    healAllies: rel ? 850 : 650,
                });
                break;
            }
            case 'baku': {
                this.spawnProj(f, 'lob', dirX, dirZ, w.normalProjSpeed, lobDist, 2.3, dmg, false, false, w.glowHex, 1.05, superGain, 0, {
                    lobRadius: rel ? 2.9 : 2.3,
                    slowAdd: 0.8,
                    lobZoneKind: rel ? 'dream_mist' : undefined,
                });
                break;
            }
            case 'tsuchigumo': {
                this.spawnProj(f, 'normal', dirX, dirZ, w.normalProjSpeed, effRange, 0.65, dmg, rel, false, w.glowHex, 0.95, superGain, 0, { slowAdd: 1.1 });
                break;
            }
            case 'byakko': {
                const r = effRange + (rel ? 0.8 : 0);
                this.performConeHit(f, baseAng, r, effHalfAngle, dmg, superGain * 0.5, 0);
                this.addVfx(f.x + dirX * 1.6, 0.8, f.z + dirZ * 1.6, w.glowHex, r * 0.7, 'slash', 0.18, baseAng);
                f.pendingMeleeHits.push({
                    delay: 0.09,
                    angle: baseAng,
                    range: r,
                    halfAngle: effHalfAngle,
                    damage: dmg,
                    superGain: superGain * 0.5,
                    knockback: 0,
                    vfxKind: 'slash',
                    vfxColor: w.accentHex,
                });
                break;
            }
            case 'genbu': {
                const r = effRange + (rel ? 0.8 : 0);
                this.performConeHit(f, baseAng, r, effHalfAngle, dmg, superGain, rel ? 3.5 : 1.2);
                this.addVfx(f.x + dirX * 1.7, 0.7, f.z + dirZ * 1.7, w.glowHex, r * 0.75, 'ring', 0.24);
                break;
            }
            // ==================== v1.2 BEYOND THE LEGENDS ====================
            case 'fenrir': {
                const r = effRange + (rel ? 0.8 : 0);
                this.performConeHit(f, baseAng, r, effHalfAngle, dmg, superGain * 0.5, 0);
                this.addVfx(f.x + dirX * 1.5, 0.8, f.z + dirZ * 1.5, w.glowHex, r * 0.7, 'slash', 0.18, baseAng);
                f.pendingMeleeHits.push({
                    delay: 0.09,
                    angle: baseAng,
                    range: r,
                    halfAngle: effHalfAngle,
                    damage: dmg,
                    superGain: superGain * 0.5,
                    knockback: 0,
                    vfxKind: 'slash',
                    vfxColor: w.accentHex,
                });
                if (rel)
                    f.hp = Math.min(f.maxHp, f.hp + 300);
                break;
            }
            case 'raiju': {
                this.spawnProj(f, 'normal', dirX, dirZ, w.normalProjSpeed * (rel ? 1.15 : 1.0), effRange, 0.7, dmg, false, false, w.glowHex, 1.05, superGain, 0, {
                    chainCount: rel ? 4 : 2,
                });
                break;
            }
            case 'mimic': {
                const r = effRange + (rel ? 0.9 : 0);
                this.performConeHit(f, baseAng, r, effHalfAngle, dmg, superGain, 1.5);
                this.addVfx(f.x + dirX * 1.6, 0.8, f.z + dirZ * 1.6, w.glowHex, r * 0.75, 'explosion', 0.24);
                break;
            }
            case 'hydra': {
                this.spawnProj(f, 'normal', dirX, dirZ, w.normalProjSpeed, effRange, 0.75, dmg, false, false, w.glowHex, 1.0, superGain, 0, {
                    poisonDps: rel ? 350 : 230,
                    poisonDur: 2.5,
                });
                break;
            }
            case 'suzaku': {
                this.spawnProj(f, 'normal', dirX, dirZ, w.normalProjSpeed, effRange, 0.6, dmg, rel, false, w.glowHex, 0.95, superGain, 0, {
                    burnDps: rel ? 340 : 220,
                    burnDur: 2.0,
                });
                break;
            }
            case 'nekomata': {
                // Twin curved spirit bells arcing left and right around cover!
                this.spawnProj(f, 'curve', dirX, dirZ, w.normalProjSpeed, effRange, 0.65, dmg, rel, false, w.glowHex, 0.92, superGain * 0.5, 0, { curveSide: 1 });
                this.spawnProj(f, 'curve', dirX, dirZ, w.normalProjSpeed, effRange, 0.65, dmg, rel, false, w.accentHex, 0.92, superGain * 0.5, 0, { curveSide: -1 });
                break;
            }
            case 'behemoth': {
                const r = effRange + (rel ? 1.1 : 0);
                this.performConeHit(f, baseAng, r, effHalfAngle, dmg, superGain, 2.5);
                this.addVfx(f.x + dirX * 2.0, 0.6, f.z + dirZ * 2.0, w.glowHex, r * 0.8, 'explosion', 0.28);
                break;
            }
            case 'tanuki': {
                const r = effRange + (rel ? 0.9 : 0);
                this.performConeHit(f, baseAng, r, effHalfAngle, dmg, superGain, 2.0);
                this.addVfx(f.x + dirX * 1.8, 0.7, f.z + dirZ * 1.8, w.glowHex, r * 0.75, 'slash', 0.24, baseAng);
                break;
            }
            case 'zashiki': {
                const count = rel ? 3 : 1;
                for (let i = 0; i < count; i++) {
                    const spread = (i - (count - 1) / 2) * 0.16;
                    this.spawnProj(f, 'normal', Math.sin(baseAng + spread), Math.cos(baseAng + spread), w.normalProjSpeed, effRange, 0.75, dmg * (rel ? 0.72 : 1.0), rel, false, w.glowHex, 0.95, superGain * (rel ? 0.45 : 1.0), 0, {
                        healAllies: rel ? 700 : 550,
                    });
                }
                break;
            }
            case 'jormungandr': {
                // Perimeter surround ring at target point that constricts inward!
                const tx = Math.max(-this.map.halfWidth + 1, Math.min(this.map.halfWidth - 1, f.x + dirX * lobDist));
                const tz = Math.max(-this.map.halfDepth + 1, Math.min(this.map.halfDepth - 1, f.z + dirZ * lobDist));
                const rad = rel ? 3.2 : 2.6;
                this.addVfx(tx, 0.4, tz, w.glowHex, rad, 'ring', 0.4);
                let hitAny = false;
                for (const other of this.fighters) {
                    if (!other.alive || other.id === f.id || this.isSameTeam(f, other))
                        continue;
                    if (Math.hypot(other.x - tx, other.z - tz) <= rad + other.radius) {
                        this.damageFighter(other, f, dmg, true, false);
                        hitAny = true;
                        // Pull safely toward ring center without clipping through walls
                        this.pullFighterSafely(other, tx, tz, 1.1);
                    }
                }
                this.damageCoresInRadius(f, tx, tz, rad, dmg);
                if (hitAny) {
                    f.superGauge = Math.min(100, f.superGauge + superGain);
                    f.maxShield = Math.max(f.maxShield, 1000);
                    f.shield = Math.min(1500, f.shield + 500);
                }
                break;
            }
            // ==================== URBAN LEGENDS / ANOMALY & PROPHECY ARMS ====================
            case 'clock_1999': {
                const effMonth = rel ? 7 : f.prophecyMonth;
                const monthSteps = Math.max(0, effMonth - 1);
                const baseDmg = rel ? 2999 : 1999 + monthSteps * 100;
                const clockDmg = baseDmg * this.getDamageMult(f);
                const rad = (1.8 + monthSteps * 0.15) * weapons_1.TILE_UNIT;
                const delay = f.fastProphecyReady ? 0.35 : 0.7;
                f.fastProphecyReady = false;
                const tx = Math.max(-this.map.halfWidth + 1, Math.min(this.map.halfWidth - 1, f.x + dirX * lobDist));
                const tz = Math.max(-this.map.halfDepth + 1, Math.min(this.map.halfDepth - 1, f.z + dirZ * lobDist));
                const actualDist = Math.max(0.5, Math.hypot(tx - f.x, tz - f.z));
                const speedForDelay = Math.max(1, (actualDist - 0.4) / delay);
                // Pre-impact landing warning circle (always visible before clock/meteor impact)
                this.zones.push({
                    id: this.nextId('zone'),
                    ownerId: f.id,
                    team: f.team,
                    kind: 'prophecy_warn',
                    x: tx,
                    z: tz,
                    radius: rad,
                    life: delay,
                    maxLife: delay,
                    tickTimer: 99,
                    damage: 0,
                    color: rel ? 0xff4512 : 0xfbbf24,
                });
                this.spawnProj(f, 'lob', dirX, dirZ, speedForDelay, actualDist, rad, clockDmg, false, false, rel ? 0xff3b14 : w.glowHex, rel ? 1.45 : 1.1, superGain, 0, {
                    lobRadius: rad,
                    prophecyMark: true,
                    isMeteor: rel,
                });
                break;
            }
            case 'white_eyes': {
                const wasWatcher = f.watcherReady;
                f.watcherTimer = 0;
                f.watcherReady = false;
                const slashDmg = (wasWatcher ? 3200 : w.normalDamage) * this.getDamageMult(f);
                if (wasWatcher) {
                    this.blinkStep(f, dirX, dirZ, 2.2, false);
                    this.addVfx(f.x, 0.9, f.z, 0xf8fafc, 2.4, 'ring', 0.28);
                    this.addPopup(f.x, 2.3, f.z, 'WATCHER 奇襲!', '#f8fafc', true);
                }
                const r = effRange; // 3.2 tiles normal, 4.5 tiles in release
                const halfCone = 0.873; // 100 degrees total arc
                this.performConeHit(f, baseAng, r, halfCone, slashDmg, superGain, 0);
                this.addVfx(f.x + dirX * Math.min(2.2, r * 0.45), 0.85, f.z + dirZ * Math.min(2.2, r * 0.45), wasWatcher ? 0xf8fafc : w.glowHex, r * 0.78, 'slash', 0.22, baseAng);
                if (wasWatcher) {
                    const nearby = this.fighterGrid.queryRadius(f.x, f.z, r + 1.4, this.scratchFighters);
                    for (let i = 0; i < nearby.length; i++) {
                        const target = nearby[i];
                        if (!target.alive || target.id === f.id || this.isSameTeam(f, target))
                            continue;
                        const dx = target.x - f.x;
                        const dz = target.z - f.z;
                        const d = Math.hypot(dx, dz);
                        if (d <= r + target.radius) {
                            const dot = (dx * dirX + dz * dirZ) / Math.max(0.001, d);
                            if (d < 1.1 || Math.acos(Math.max(-1, Math.min(1, dot))) <= halfCone) {
                                this.applyFear(target, f.x, f.z, 0.5);
                            }
                        }
                    }
                }
                // During Release: instantly destroy destructible walls in slash range
                if (rel) {
                    const nearTiles = this.tileGrid.queryAabb(f.x - r - 2, f.x + r + 2, f.z - r - 2, f.z + r + 2, this.scratchTiles);
                    for (let i = 0; i < nearTiles.length; i++) {
                        const tile = nearTiles[i];
                        if (tile.destroyed || tile.kind !== 'destructible')
                            continue;
                        if (Math.hypot(tile.x - f.x, tile.z - f.z) <= r + Math.max(tile.w, tile.d) * 0.5) {
                            this.damageDestructible(tile, 999999, f);
                        }
                    }
                }
                break;
            }
            case 'observer_zero': {
                const shotDmg = rel ? 1500 * this.getDamageMult(f) : dmg;
                this.spawnProj(f, 'normal', dirX, dirZ, w.normalProjSpeed, effRange, 0.68, shotDmg, false, false, w.glowHex, 0.95, rel ? superGain * 0.55 : superGain, 0, { recognitionMark: true });
                if (rel) {
                    f.pendingShots.push({
                        delay: 0.11,
                        kind: 'observer_shot',
                        dirX,
                        dirZ,
                        range: effRange,
                        width: 0.68,
                        damage: shotDmg,
                        superGain: superGain * 0.55,
                        color: 0x38bdf8,
                        fromRelease: true,
                    });
                }
                break;
            }
            case 'no_exit': {
                const strikeDmg = (rel ? 1450 : 2100) * this.getDamageMult(f);
                const width = 1.5 * weapons_1.TILE_UNIT; // 2.25m
                // Subtle immediate telegraph flash before 0.35s spatial detonation
                this.addVfx(f.x + dirX * 2.0, 0.5, f.z + dirZ * 2.0, w.glowHex, 1.4, 'ring', 0.32);
                f.pendingShots.push({
                    delay: 0.35,
                    kind: 'no_exit_beam',
                    dirX,
                    dirZ,
                    range: effRange,
                    width,
                    damage: strikeDmg,
                    superGain: rel ? superGain * 0.55 : superGain,
                    color: w.glowHex,
                    fromRelease: rel,
                });
                if (rel) {
                    f.pendingShots.push({
                        delay: 0.52,
                        kind: 'no_exit_beam',
                        dirX,
                        dirZ,
                        range: effRange,
                        width,
                        damage: strikeDmg,
                        superGain: superGain * 0.55,
                        color: w.accentHex,
                        fromRelease: true,
                    });
                }
                break;
            }
            case 'dead_frequency': {
                const batchId = this.idSeq++;
                if (f.dangerSignalReady) {
                    f.dangerSignalReady = false;
                    f.dangerSignalHits = 0;
                    const enhDmg = 2940 * this.getDamageMult(f);
                    this.performDeadFreqWave(f, baseAng, effRange, 1.047, enhDmg, superGain, 2.0, 0, rel, 0xff6b00);
                    this.addPopup(f.x, 2.35, f.z, 'DANGER SIGNAL!', '#fb923c', true);
                }
                else {
                    const waveDmg = (rel ? 850 : 700) * this.getDamageMult(f);
                    this.performDeadFreqWave(f, baseAng, effRange, 0.742, waveDmg, superGain * 0.36, 0, batchId, rel, w.glowHex);
                    for (let h = 1; h <= 2; h++) {
                        f.pendingShots.push({
                            delay: h * 0.09,
                            kind: 'dead_freq_wave',
                            dirX,
                            dirZ,
                            range: effRange,
                            width: 0.742,
                            damage: waveDmg,
                            superGain: superGain * 0.32,
                            color: h === 2 ? w.accentHex : w.glowHex,
                            fromRelease: rel,
                            angle: baseAng,
                            halfAngle: 0.742,
                            bothWays: rel,
                            batchId,
                        });
                    }
                }
                break;
            }
            case 'red_room': {
                const cannotClose = f.cannotCloseReady;
                f.cannotCloseReady = false;
                const batchId = this.idSeq++;
                const shotDmg = (rel ? 850 : 1800) * this.getDamageMult(f);
                this.spawnProj(f, 'normal', dirX, dirZ, w.normalProjSpeed, effRange, 0.72, shotDmg, false, false, w.glowHex, 1.0, rel ? superGain * 0.36 : superGain, 0, { curseAdd: true, attackBatchId: batchId, triggersCannotClose: cannotClose });
                if (rel) {
                    for (let h = 1; h <= 2; h++) {
                        f.pendingShots.push({
                            delay: h * 0.08,
                            kind: 'red_room_shot',
                            dirX,
                            dirZ,
                            range: effRange,
                            width: 0.72,
                            damage: shotDmg,
                            superGain: superGain * 0.32,
                            color: h === 2 ? 0xef4444 : w.glowHex,
                            fromRelease: true,
                            batchId,
                        });
                    }
                }
                break;
            }
            case 'moai': {
                const wasFullStatue = f.stillTimer >= 5.0;
                f.stillTimer = 0;
                const baseMoaiDmg = wasFullStatue ? 4200 : rel ? 3800 : 3000;
                const moaiDmg = baseMoaiDmg * this.getDamageMult(f);
                const r = effRange; // 3.0 tiles normal, 4.5 tiles in MEGA MOAI
                const halfCone = 0.96; // 110 deg total arc
                this.performConeHit(f, baseAng, r, halfCone, moaiDmg, superGain, 4.3); // ~1 tile pushback
                this.addVfx(f.x + dirX * Math.min(2.2, r * 0.48), 0.75, f.z + dirZ * Math.min(2.2, r * 0.48), wasFullStatue ? 0xf8fafc : w.glowHex, r * 0.8, 'explosion', 0.28);
                this.addPopup(f.x, 2.25, f.z, '🗿', '#cbd5e1', wasFullStatue);
                // MEGA MOAI: spawn small Moai statue (max 3) behind hit enemies
                if (rel) {
                    const nearby = this.fighterGrid.queryRadius(f.x, f.z, r + 1.5, this.scratchFighters);
                    for (let i = 0; i < nearby.length; i++) {
                        const target = nearby[i];
                        if (!target.alive || target.id === f.id || this.isSameTeam(f, target))
                            continue;
                        const dx = target.x - f.x;
                        const dz = target.z - f.z;
                        const d = Math.hypot(dx, dz);
                        if (d <= r + target.radius) {
                            const dot = (dx * dirX + dz * dirZ) / Math.max(0.001, d);
                            if (d < 1.1 || Math.acos(Math.max(-1, Math.min(1, dot))) <= halfCone) {
                                const bx = target.x + (dx / Math.max(0.01, d)) * 1.8;
                                const bz = target.z + (dz / Math.max(0.01, d)) * 1.8;
                                this.spawnTempWall(bx, bz, 1.5, 1.5, 1.8, 2400, 6.0, 'moai', f.id, 3);
                            }
                        }
                    }
                }
                break;
            }
        }
    }
    executeSuper(f, dirX, dirZ, aimDist) {
        const w = weapons_1.WEAPONS[f.weaponId];
        // Legend Ball super kick!
        if (f.carryingBall && this.ball) {
            f.carryingBall = false;
            f.superGauge = 0;
            this.ball.carrierId = null;
            this.ball.vx = dirX * 34;
            this.ball.vz = dirZ * 34;
            this.ball.superKicked = true;
            this.addVfx(f.x, 0.7, f.z, 0xffcc22, 2.8, 'explosion', 0.35);
            if (f.isPlayer)
                this.onSfx?.('super', f.weaponId);
            return;
        }
        f.superGauge = 0;
        f.noCombatTimer = 0;
        f.revealedTimer = 1.6;
        f.disguiseTimer = 0;
        f.animState = 'super';
        f.animTimer = 0.4;
        f.facing = Math.atan2(dirX, dirZ);
        const rel = f.releaseTimer > 0;
        const dmg = w.superDamage * this.getDamageMult(f);
        const resGain = 34 * this.mode.resonanceMult;
        if (f.isPlayer)
            this.onSfx?.('super', f.weaponId);
        this.addPopup(f.x, 2.3, f.z, w.superNameJa, w.color, true);
        const dist = Math.min(w.superRange, Math.max(2.5, aimDist));
        const tx = Math.max(-this.map.halfWidth + 1, Math.min(this.map.halfWidth - 1, f.x + dirX * dist));
        const tz = Math.max(-this.map.halfDepth + 1, Math.min(this.map.halfDepth - 1, f.z + dirZ * dist));
        switch (f.weaponId) {
            case 'dragon':
                this.spawnProj(f, 'super', dirX, dirZ, 24, w.superRange, rel ? 2.8 : 2.2, dmg, true, true, 0xff3b14, rel ? 2.5 : 2.0, 0, resGain, { knockback: 5.0 });
                break;
            case 'phoenix':
                f.dashTimer = 0.34;
                f.dashVx = dirX * 26;
                f.dashVz = dirZ * 26;
                f.dashDamage = dmg * 0.35;
                f.dashHitIds = [];
                f.dashIgnoresWater = true;
                f.dashBreaksWalls = false;
                this.zones.push({
                    id: this.nextId('zone'),
                    ownerId: f.id,
                    team: f.team,
                    kind: 'flame_rain',
                    x: tx,
                    z: tz,
                    radius: rel ? 4.0 : 3.0,
                    life: 2.0,
                    maxLife: 2.0,
                    tickTimer: 0.1,
                    damage: dmg * 0.22,
                    color: 0xff8811,
                });
                break;
            case 'ninetails': {
                const cloneCount = rel ? 2 : 1;
                this.trimOwnerClones(f.id, 2 - cloneCount);
                for (let c = 0; c < cloneCount; c++) {
                    const cx = f.x + dirX * 1.8 + (c - (cloneCount - 1) / 2) * 1.6;
                    const cz = f.z + dirZ * 1.8;
                    this.clones.push({
                        id: this.nextId('clone'),
                        ownerId: f.id,
                        team: f.team,
                        kind: 'mirage',
                        x: cx,
                        z: cz,
                        prevX: cx,
                        prevZ: cz,
                        facing: f.facing,
                        hp: 2600,
                        maxHp: 2600,
                        life: 9.0,
                        fireTimer: 0.5,
                        color: w.accentHex,
                        splitCount: 0,
                    });
                }
                const baseAng = Math.atan2(dirX, dirZ);
                for (let i = -2; i <= 2; i++) {
                    const a = baseAng + i * 0.14;
                    this.spawnProj(f, 'super', Math.sin(a), Math.cos(a), 23, w.superRange, 0.85, dmg * 0.24, false, false, 0xd480ff, 1.25, 0, resGain * 0.35);
                }
                break;
            }
            case 'kraken':
                this.breakWallsNear(tx, tz, w.superRadius);
                this.addVfx(tx, 0.4, tz, 0x19d4c6, w.superRadius, 'explosion', 0.55);
                for (const other of this.fighters) {
                    if (!other.alive || other.id === f.id || this.isSameTeam(f, other))
                        continue;
                    const d = Math.hypot(other.x - tx, other.z - tz);
                    if (d <= w.superRadius + other.radius) {
                        this.damageFighter(other, f, dmg, false, true);
                        other.slowTimer = Math.max(other.slowTimer, 1.8);
                        this.pullFighterSafely(other, f.x, f.z, 3.4);
                    }
                }
                this.damageCoresInRadius(f, tx, tz, w.superRadius, dmg);
                break;
            case 'cerberus':
                f.dashTimer = 0.36;
                f.dashVx = dirX * 25;
                f.dashVz = dirZ * 25;
                f.dashDamage = dmg * 0.25;
                f.dashHitIds = [];
                f.dashIgnoresWater = false;
                f.dashBreaksWalls = true;
                this.spawnProj(f, 'super', dirX, dirZ, 25, w.superRange, 2.0, dmg * 0.75, true, true, 0xff2b52, 1.9, 0, resGain, { knockback: 5.5 });
                break;
            case 'medusa':
                this.spawnProj(f, 'beam', dirX, dirZ, 38, w.superRange, rel ? 2.2 : 1.5, dmg, true, false, 0x2be36d, rel ? 2.2 : 1.6, 0, resGain, { petrifyAdd: 75 });
                break;
            case 'thunderbird':
                this.zones.push({
                    id: this.nextId('zone'),
                    ownerId: f.id,
                    team: f.team,
                    kind: 'thunder_storm',
                    x: tx,
                    z: tz,
                    radius: rel ? 4.3 : w.superRadius,
                    life: 2.2,
                    maxLife: 2.2,
                    tickTimer: 0.05,
                    damage: dmg * 0.25,
                    color: 0x3bb7ff,
                });
                break;
            case 'leviathan':
                this.spawnProj(f, 'super', dirX, dirZ, 20, w.superRange, rel ? 3.4 : 2.7, dmg, true, true, 0x2088ff, rel ? 2.6 : 2.1, 0, resGain, { knockback: 6.0 });
                break;
            // ==================== v1.1 NIGHT PARADE SUPERS ====================
            case 'yamata':
                this.spawnProj(f, 'super', dirX, dirZ, 23, w.superRange, rel ? 2.9 : 2.4, dmg, true, true, w.accentHex, 2.2, 0, resGain, { poisonDps: 360, poisonDur: 3.0, knockback: 4.5 });
                break;
            case 'yatagarasu':
                f.dashTimer = 0.34;
                f.dashVx = dirX * 28;
                f.dashVz = dirZ * 28;
                f.dashDamage = dmg * 0.4;
                f.dashHitIds = [];
                f.dashIgnoresWater = true;
                f.dashBreaksWalls = false;
                this.addVfx(tx, 0.6, tz, 0xffc94d, w.superRadius, 'explosion', 0.45);
                for (const other of this.fighters) {
                    if (!other.alive || other.id === f.id || this.isSameTeam(f, other))
                        continue;
                    if (Math.hypot(other.x - tx, other.z - tz) <= w.superRadius + other.radius) {
                        this.damageFighter(other, f, dmg * 0.6, false, true);
                        other.burnTimer = Math.max(other.burnTimer, 2.5);
                        other.burnDps = Math.max(other.burnDps, 260);
                        other.burnOwnerId = f.id;
                    }
                }
                break;
            case 'tengu':
                this.spawnProj(f, 'super', dirX, dirZ, 22, w.superRange, rel ? 3.1 : 2.6, dmg, true, true, w.glowHex, 2.2, 0, resGain, { knockback: 8.0 });
                break;
            case 'nue':
                this.zones.push({
                    id: this.nextId('zone'),
                    ownerId: f.id,
                    team: f.team,
                    kind: 'thunder_storm',
                    x: tx,
                    z: tz,
                    radius: rel ? 4.0 : w.superRadius,
                    life: 2.0,
                    maxLife: 2.0,
                    tickTimer: 0.08,
                    damage: dmg * 0.28,
                    color: w.glowHex,
                });
                break;
            case 'oni':
                this.spawnProj(f, 'super', dirX, dirZ, 20, w.superRange, rel ? 3.2 : 2.8, dmg, true, true, w.accentHex, 2.4, 0, resGain, { knockback: 7.0 });
                break;
            case 'yukionna':
                this.zones.push({
                    id: this.nextId('zone'),
                    ownerId: f.id,
                    team: f.team,
                    kind: 'blizzard',
                    x: tx,
                    z: tz,
                    radius: rel ? 4.5 : w.superRadius,
                    life: 3.2,
                    maxLife: 3.2,
                    tickTimer: 0.1,
                    damage: dmg * 0.22,
                    color: w.glowHex,
                });
                break;
            case 'kamaitachi':
                f.dashTimer = 0.34;
                f.dashVx = dirX * 29;
                f.dashVz = dirZ * 29;
                f.dashDamage = dmg * 0.55;
                f.dashHitIds = [];
                f.dashIgnoresWater = false;
                f.dashBreaksWalls = false;
                this.spawnProj(f, 'super', dirX, dirZ, 29, w.superRange, 2.2, dmg * 0.45, true, false, w.glowHex, 1.8, 0, resGain);
                break;
            case 'kappa':
                this.spawnProj(f, 'lob', dirX, dirZ, 18, dist, w.superRadius, dmg, false, false, w.glowHex, 1.5, 0, resGain, {
                    lobRadius: w.superRadius,
                    healAllies: 1200,
                    lobZoneKind: 'fortune_shrine',
                });
                break;
            case 'baku':
                this.zones.push({
                    id: this.nextId('zone'),
                    ownerId: f.id,
                    team: f.team,
                    kind: 'dream_mist',
                    x: tx,
                    z: tz,
                    radius: rel ? 4.5 : w.superRadius,
                    life: 3.5,
                    maxLife: 3.5,
                    tickTimer: 0.15,
                    damage: dmg * 0.2,
                    color: w.accentHex,
                });
                break;
            case 'tsuchigumo':
                this.trimOwnerClones(f.id, 0);
                for (let c = 0; c < 2; c++) {
                    const sx = tx + (c === 0 ? -1.2 : 1.2);
                    this.clones.push({
                        id: this.nextId('clone'),
                        ownerId: f.id,
                        team: f.team,
                        kind: 'spider',
                        x: sx,
                        z: tz,
                        prevX: sx,
                        prevZ: tz,
                        facing: f.facing,
                        hp: 2000,
                        maxHp: 2000,
                        life: 8.5,
                        fireTimer: 0.3,
                        color: w.accentHex,
                        splitCount: 0,
                    });
                }
                this.addVfx(tx, 0.5, tz, w.glowHex, w.superRadius, 'explosion', 0.45);
                for (const other of this.fighters) {
                    if (!other.alive || other.id === f.id || this.isSameTeam(f, other))
                        continue;
                    if (Math.hypot(other.x - tx, other.z - tz) <= w.superRadius + other.radius) {
                        this.damageFighter(other, f, dmg * 0.65, false, true);
                        other.slowTimer = Math.max(other.slowTimer, 1.8);
                    }
                }
                break;
            case 'byakko':
                f.dashTimer = 0.35;
                f.dashVx = dirX * 27;
                f.dashVz = dirZ * 27;
                f.dashDamage = dmg * 0.45;
                f.dashHitIds = [];
                f.dashIgnoresWater = false;
                f.dashBreaksWalls = true;
                this.spawnProj(f, 'super', dirX, dirZ, 27, w.superRange, 2.2, dmg * 0.55, true, true, w.glowHex, 1.9, 0, resGain, { knockback: 5.0 });
                break;
            case 'genbu':
                f.maxShield = Math.max(f.maxShield, 2600);
                f.shield = Math.min(2600, f.shield + 2600);
                this.breakWallsNear(f.x, f.z, w.superRadius);
                this.addVfx(f.x, 0.6, f.z, w.glowHex, w.superRadius, 'explosion', 0.5);
                for (const other of this.fighters) {
                    if (!other.alive || other.id === f.id || this.isSameTeam(f, other))
                        continue;
                    if (Math.hypot(other.x - f.x, other.z - f.z) <= w.superRadius + other.radius) {
                        this.damageFighter(other, f, dmg, false, true);
                        this.applyKnockback(other, other.x - f.x, other.z - f.z, 6.0);
                    }
                }
                this.damageCoresInRadius(f, f.x, f.z, w.superRadius, dmg);
                break;
            // ==================== v1.2 BEYOND THE LEGENDS SUPERS ====================
            case 'fenrir':
                f.dashTimer = 0.35;
                f.dashVx = dirX * 27;
                f.dashVz = dirZ * 27;
                f.dashDamage = dmg * 0.45;
                f.dashHitIds = [];
                f.dashIgnoresWater = false;
                f.dashBreaksWalls = true;
                this.spawnProj(f, 'super', dirX, dirZ, 27, w.superRange, 2.5, dmg * 0.55, true, true, w.glowHex, 2.0, 0, resGain, { slowAdd: 1.6 });
                break;
            case 'raiju':
                this.zones.push({
                    id: this.nextId('zone'),
                    ownerId: f.id,
                    team: f.team,
                    kind: 'thunder_storm',
                    x: tx,
                    z: tz,
                    radius: rel ? 4.2 : w.superRadius,
                    life: 2.2,
                    maxLife: 2.2,
                    tickTimer: 0.08,
                    damage: dmg * 0.26,
                    color: w.glowHex,
                });
                break;
            case 'mimic': {
                const ang = Math.atan2(dirX, dirZ);
                this.addVfx(f.x + dirX * 2.5, 0.7, f.z + dirZ * 2.5, w.glowHex, 4.2, 'explosion', 0.45);
                for (const other of this.fighters) {
                    if (!other.alive || other.id === f.id || this.isSameTeam(f, other))
                        continue;
                    const dx = other.x - f.x;
                    const dz = other.z - f.z;
                    const d = Math.hypot(dx, dz);
                    if (d <= w.superRange + other.radius) {
                        const dot = (dx * Math.sin(ang) + dz * Math.cos(ang)) / Math.max(0.001, d);
                        if (d < 1.5 || Math.acos(Math.max(-1, Math.min(1, dot))) <= 0.85) {
                            this.damageFighter(other, f, dmg, false, true);
                            f.hp = Math.min(f.maxHp, f.hp + 700);
                            this.pullFighterSafely(other, f.x, f.z, 2.6);
                        }
                    }
                }
                break;
            }
            case 'hydra':
                this.trimOwnerClones(f.id, 1);
                this.clones.push({
                    id: this.nextId('clone'),
                    ownerId: f.id,
                    team: f.team,
                    kind: 'hydra_head',
                    x: tx,
                    z: tz,
                    prevX: tx,
                    prevZ: tz,
                    facing: f.facing,
                    hp: rel ? 3800 : 3000,
                    maxHp: rel ? 3800 : 3000,
                    life: 11.0,
                    fireTimer: 0.4,
                    color: w.accentHex,
                    splitCount: 0,
                });
                this.addVfx(tx, 0.5, tz, w.glowHex, w.superRadius, 'explosion', 0.45);
                for (const other of this.fighters) {
                    if (!other.alive || other.id === f.id || this.isSameTeam(f, other))
                        continue;
                    if (Math.hypot(other.x - tx, other.z - tz) <= w.superRadius + other.radius) {
                        this.damageFighter(other, f, dmg * 0.65, false, true);
                        other.poisonTimer = Math.max(other.poisonTimer, 2.5);
                        other.poisonDps = Math.max(other.poisonDps, 260);
                        other.poisonOwnerId = f.id;
                    }
                }
                break;
            case 'suzaku':
                this.spawnProj(f, 'beam', dirX, dirZ, 40, w.superRange, rel ? 2.2 : 1.7, dmg, true, false, w.glowHex, 2.0, 0, resGain, { burnDps: 360, burnDur: 3.0 });
                break;
            case 'nekomata':
                for (let i = 0; i < 3; i++) {
                    const rOff = w.superRange * (0.7 + i * 0.15);
                    this.spawnProj(f, 'curve', dirX, dirZ, 21, rOff, 0.85, dmg * 0.22, true, false, w.glowHex, 1.1, 0, resGain * 0.2, { curveSide: 1 });
                    this.spawnProj(f, 'curve', dirX, dirZ, 21, rOff, 0.85, dmg * 0.22, true, false, w.accentHex, 1.1, 0, resGain * 0.2, { curveSide: -1 });
                }
                break;
            case 'behemoth':
                this.breakWallsNear(f.x, f.z, w.superRadius);
                this.addVfx(f.x, 0.5, f.z, w.glowHex, w.superRadius, 'explosion', 0.55);
                for (const other of this.fighters) {
                    if (!other.alive || other.id === f.id || this.isSameTeam(f, other))
                        continue;
                    if (Math.hypot(other.x - f.x, other.z - f.z) <= w.superRadius + other.radius) {
                        this.damageFighter(other, f, dmg, false, true);
                        this.applyKnockback(other, other.x - f.x, other.z - f.z, 7.0);
                    }
                }
                this.damageCoresInRadius(f, f.x, f.z, w.superRadius, dmg);
                break;
            case 'tanuki':
                this.trimOwnerClones(f.id, 0);
                for (let c = 0; c < 2; c++) {
                    const dx = f.x + (c === 0 ? -1.8 : 1.8);
                    this.clones.push({
                        id: this.nextId('clone'),
                        ownerId: f.id,
                        team: f.team,
                        kind: 'tanuki_decoy',
                        x: dx,
                        z: f.z,
                        prevX: dx,
                        prevZ: f.z,
                        facing: f.facing,
                        hp: 1800,
                        maxHp: 1800,
                        life: 7.0,
                        fireTimer: 99,
                        color: w.accentHex,
                        splitCount: 0,
                    });
                }
                this.breakWallsNear(f.x, f.z, w.superRadius);
                this.addVfx(f.x, 0.6, f.z, w.glowHex, w.superRadius, 'explosion', 0.5);
                for (const other of this.fighters) {
                    if (!other.alive || other.id === f.id || this.isSameTeam(f, other))
                        continue;
                    if (Math.hypot(other.x - f.x, other.z - f.z) <= w.superRadius + other.radius) {
                        this.damageFighter(other, f, dmg, false, true);
                        this.applyKnockback(other, other.x - f.x, other.z - f.z, 5.5);
                    }
                }
                break;
            case 'zashiki':
                this.zones.push({
                    id: this.nextId('zone'),
                    ownerId: f.id,
                    team: f.team,
                    kind: 'fortune_shrine',
                    x: tx,
                    z: tz,
                    radius: rel ? 4.8 : w.superRadius,
                    life: 4.5,
                    maxLife: 4.5,
                    tickTimer: 0.1,
                    damage: 0,
                    heal: 460,
                    color: w.glowHex,
                });
                this.addVfx(tx, 0.5, tz, w.glowHex, w.superRadius, 'heal', 0.5);
                break;
            case 'jormungandr':
                this.breakWallsNear(tx, tz, w.superRadius);
                this.zones.push({
                    id: this.nextId('zone'),
                    ownerId: f.id,
                    team: f.team,
                    kind: 'serpent_ring',
                    x: tx,
                    z: tz,
                    radius: rel ? 5.0 : w.superRadius,
                    life: 2.6,
                    maxLife: 2.6,
                    tickTimer: 0.1,
                    damage: dmg * 0.28,
                    color: w.glowHex,
                });
                break;
            // ==================== URBAN LEGENDS SUPERS ====================
            case 'clock_1999': {
                const isJuly = f.prophecyMonth >= 7 || rel;
                const rad = (isJuly ? 4.5 : 3.0) * weapons_1.TILE_UNIT;
                const delay = isJuly ? 1.5 : 1.0;
                const superDmg = (isJuly ? 4999 : 3000) * this.getDamageMult(f);
                const fearDur = isJuly ? 1.0 : 0.5;
                this.zones.push({
                    id: this.nextId('zone'),
                    ownerId: f.id,
                    team: f.team,
                    kind: 'terror_warn',
                    x: tx,
                    z: tz,
                    radius: rad,
                    life: delay,
                    maxLife: delay,
                    tickTimer: 99,
                    damage: superDmg,
                    color: isJuly ? 0xff1e42 : 0xe11d48,
                    breaksWalls: isJuly,
                    fearDur,
                    isSuperHit: true,
                });
                this.addVfx(tx, 0.5, tz, isJuly ? 0xff1e42 : 0xfbbf24, rad * 0.7, 'ring', 0.4);
                if (isJuly && !rel) {
                    f.prophecyMonth = 1;
                    f.prophecyHits = 0;
                    this.addPopup(f.x, 2.5, f.z, '7月発動 → 1月回帰', '#fbbf24', true);
                }
                break;
            }
            case 'white_eyes': {
                // UNKNOWN STRUCTURE: spawn 3 black destructible walls (HP 3000, 8s) perpendicular to aim
                const perpX = -dirZ;
                const perpZ = dirX;
                for (let k = -1; k <= 1; k++) {
                    const wx = tx + perpX * (k * 2.1);
                    const wz = tz + perpZ * (k * 2.1);
                    this.spawnTempWall(wx, wz, 1.8, 1.6, 2.1, 3000, 8.0, 'black', f.id, 6);
                }
                this.addVfx(tx, 0.7, tz, 0xf8fafc, 3.2, 'ring', 0.4);
                break;
            }
            case 'observer_zero': {
                // Find visible enemy within superRange (12m) with highest recognitionMarks (tie-break nearest)
                let best = null;
                let bestMarks = -1;
                let bestDist = w.superRange + 0.5;
                for (let ei = 0; ei < this.fighters.length; ei++) {
                    const o = this.fighters[ei];
                    if (!o.alive || o.id === f.id || this.isSameTeam(f, o))
                        continue;
                    if (!this.canSeeFighter(f, o))
                        continue;
                    const d = Math.hypot(o.x - f.x, o.z - f.z);
                    if (d > w.superRange)
                        continue;
                    const marks = o.recognitionOwnerId === f.id ? o.recognitionMarks : 0;
                    if (marks > bestMarks || (marks === bestMarks && d < bestDist)) {
                        bestMarks = marks;
                        bestDist = d;
                        best = o;
                    }
                }
                if (best) {
                    const dx = best.x - f.x;
                    const dz = best.z - f.z;
                    const d = Math.max(0.01, Math.hypot(dx, dz));
                    const steps = 4;
                    for (let s = 1; s <= steps; s++) {
                        this.addVfx(f.x + (dx * s) / steps, 0.9, f.z + (dz * s) / steps, 0x38bdf8, 1.6, 'ring', 0.3);
                    }
                    this.damageFighter(best, f, dmg, false, true);
                    this.applyFear(best, f.x, f.z, 0.8);
                    this.addVfx(best.x, 1.0, best.z, 0xe0f2fe, 3.2, 'explosion', 0.45);
                    if (f.releaseTimer <= 0) {
                        f.resonanceGauge = Math.min(100, f.resonanceGauge + resGain);
                    }
                    // Release bonus shadow strike on target
                    if (rel) {
                        this.damageFighter(best, f, 900 * this.getDamageMult(f), false, true);
                        this.addVfx(best.x, 0.8, best.z, 0x38bdf8, 2.6, 'slash', 0.3, Math.atan2(dx, dz));
                    }
                }
                else {
                    // Fallback shadow wave if no enemy in range
                    this.spawnProj(f, 'super', dirX, dirZ, 30, w.superRange, 1.8, dmg * 0.75, false, false, 0x38bdf8, 1.6, 0, resGain, { fearAdd: 0.8 });
                }
                break;
            }
            case 'no_exit': {
                // LEVEL 0: 10x10 tile yellow maze for 10s, HP 3500, initial 1600 damage
                const halfSpan = 5.0 * weapons_1.TILE_UNIT;
                this.spawnLevel0Maze(f, tx, tz);
                this.addVfx(tx, 0.5, tz, 0xfef08a, halfSpan, 'ring', 0.55);
                for (let ei = 0; ei < this.fighters.length; ei++) {
                    const other = this.fighters[ei];
                    if (!other.alive || other.id === f.id || this.isSameTeam(f, other))
                        continue;
                    if (Math.abs(other.x - tx) <= halfSpan + other.radius && Math.abs(other.z - tz) <= halfSpan + other.radius) {
                        this.damageFighter(other, f, dmg, false, true);
                        other.mazeMarkTimer = 6.0;
                        other.mazeMarkOwnerId = f.id;
                    }
                }
                this.damageCoresInRadius(f, tx, tz, halfSpan, dmg);
                break;
            }
            case 'dead_frequency': {
                // EMERGENCY BROADCAST: summon 1 broadcast tower (HP 4800, 8s, radius 5 tiles / 6.5 in release, 1100 dmg & 0.5s special seal every 2s)
                for (let ci = this.clones.length - 1; ci >= 0; ci--) {
                    if (this.clones[ci].ownerId === f.id && this.clones[ci].kind === 'broadcast_tower') {
                        this.clones.splice(ci, 1);
                    }
                }
                const towerRad = (rel ? 6.5 : 5.0) * weapons_1.TILE_UNIT;
                this.clones.push({
                    id: this.nextId('clone'),
                    ownerId: f.id,
                    team: f.team,
                    kind: 'broadcast_tower',
                    x: tx,
                    z: tz,
                    prevX: tx,
                    prevZ: tz,
                    facing: f.facing,
                    hp: 4800,
                    maxHp: 4800,
                    life: 8.0,
                    fireTimer: 0.4,
                    color: w.glowHex,
                    splitCount: 0,
                    radius: towerRad,
                    tracksEnemy: rel,
                });
                this.addVfx(tx, 0.6, tz, w.glowHex, towerRad * 0.6, 'ring', 0.45);
                break;
            }
            case 'red_room': {
                // THE RED ROOM: 8x8 tile (radius 4 tiles = 6m) red room for 8s, 400/s dmg, +1 curse every 2s, max 1 room, free exit
                this.trimOwnerZones(f.id, 'red_room_zone', 0);
                this.zones.push({
                    id: this.nextId('zone'),
                    ownerId: f.id,
                    team: f.team,
                    kind: 'red_room_zone',
                    x: tx,
                    z: tz,
                    radius: 4.0 * weapons_1.TILE_UNIT,
                    life: 8.0,
                    maxLife: 8.0,
                    tickTimer: 0.5,
                    damage: 400,
                    color: 0xef4444,
                    curseTickCount: 0,
                });
                this.addVfx(tx, 0.4, tz, 0xef4444, 4.0 * weapons_1.TILE_UNIT, 'ring', 0.5);
                break;
            }
            case 'moai': {
                // MOAI INVASION: drop 5 Moai statues in a horizontal line (2600 dmg once per enemy, HP 4000 each, 10s, neutral walls, never seals exits)
                const perpX = -dirZ;
                const perpZ = dirX;
                const hitOnce = new Set();
                const dropDmg = 2600 * this.getDamageMult(f);
                for (let k = -2; k <= 2; k++) {
                    const mx = tx + perpX * (k * 2.0);
                    const mz = tz + perpZ * (k * 2.0);
                    // Clamp inside arena leaving >= 2.2m walkway margin around arena edges so exits are never completely sealed
                    if (Math.abs(mx) > this.map.halfWidth - 2.4 || Math.abs(mz) > this.map.halfDepth - 2.4)
                        continue;
                    this.spawnTempWall(mx, mz, 1.5, 1.5, 2.2, 4000, 10.0, 'moai', undefined, 0);
                    this.addVfx(mx, 0.6, mz, 0xcbd5e1, 2.2, 'explosion', 0.4);
                    const nearby = this.fighterGrid.queryRadius(mx, mz, 2.6, this.scratchFighters);
                    for (let i = 0; i < nearby.length; i++) {
                        const other = nearby[i];
                        if (!other.alive || other.id === f.id || this.isSameTeam(f, other) || hitOnce.has(other.id))
                            continue;
                        if (Math.hypot(other.x - mx, other.z - mz) <= 1.9 + other.radius) {
                            hitOnce.add(other.id);
                            this.damageFighter(other, f, dropDmg, false, true);
                        }
                    }
                }
                this.damageCoresInRadius(f, tx, tz, 4.5, dropDmg);
                this.addPopup(tx, 2.5, tz, '🗿🗿🗿🗿🗿', '#cbd5e1', true);
                break;
            }
        }
    }
    trimOwnerClones(ownerId, maxKeep) {
        const owned = this.clones.filter((c) => c.ownerId === ownerId);
        while (owned.length > Math.max(0, maxKeep)) {
            const oldest = owned.shift();
            const idx = this.clones.indexOf(oldest);
            if (idx >= 0)
                this.clones.splice(idx, 1);
        }
    }
    trimOwnerZones(ownerId, kind, maxKeep) {
        const owned = this.zones.filter((z) => z.ownerId === ownerId && z.kind === kind);
        while (owned.length > Math.max(0, maxKeep)) {
            const oldest = owned.shift();
            const idx = this.zones.indexOf(oldest);
            if (idx >= 0)
                this.zones.splice(idx, 1);
        }
    }
    executeSpecial(f, dirX, dirZ) {
        const w = weapons_1.WEAPONS[f.weaponId];
        f.specialCooldown = w.specialCooldown;
        f.noCombatTimer = 0;
        f.revealedTimer = 1.2;
        if (f.isPlayer)
            this.onSfx?.('special', f.weaponId);
        switch (f.weaponId) {
            case 'dragon':
                this.performConeHit(f, Math.atan2(dirX, dirZ), 5.25, 0.9, 1800 * this.getDamageMult(f), 16, 5.0);
                this.addVfx(f.x + dirX * 2.4, 0.7, f.z + dirZ * 2.4, 0xff5522, 3.6, 'slash', 0.3, Math.atan2(dirX, dirZ));
                break;
            case 'phoenix': {
                const heal = Math.round(f.maxHp * 0.2);
                f.hp = Math.min(f.maxHp, f.hp + heal);
                this.addVfx(f.x, 0.6, f.z, 0xffaa22, 3.75, 'heal', 0.45);
                this.addPopup(f.x, 2.1, f.z, `+${heal}`, '#6bff8e');
                for (const other of this.fighters) {
                    if (!other.alive || other.id === f.id || this.isSameTeam(f, other))
                        continue;
                    const d = Math.hypot(other.x - f.x, other.z - f.z);
                    if (d < 3.75 + other.radius) {
                        this.damageFighter(other, f, 1200 * this.getDamageMult(f), false, false);
                        this.applyKnockback(other, other.x - f.x, other.z - f.z, 4.5);
                    }
                }
                break;
            }
            case 'ninetails': {
                const myClone = this.clones.find((c) => c.ownerId === f.id);
                if (myClone) {
                    const tx = myClone.x;
                    const tz = myClone.z;
                    myClone.x = f.x;
                    myClone.z = f.z;
                    myClone.prevX = myClone.x;
                    myClone.prevZ = myClone.z;
                    f.x = tx;
                    f.z = tz;
                    f.prevX = f.x;
                    f.prevZ = f.z;
                    this.addVfx(f.x, 0.8, f.z, 0xb86bff, 2.2, 'ring', 0.35);
                }
                else {
                    this.trimOwnerClones(f.id, 1);
                    this.clones.push({
                        id: this.nextId('clone'),
                        ownerId: f.id,
                        team: f.team,
                        kind: 'mirage',
                        x: f.x,
                        z: f.z,
                        prevX: f.x,
                        prevZ: f.z,
                        facing: f.facing,
                        hp: 2000,
                        maxHp: 2000,
                        life: 7.0,
                        fireTimer: 0.7,
                        color: w.accentHex,
                        splitCount: 0,
                    });
                    this.blinkStep(f, dirX, dirZ, 4.5, false);
                    this.addVfx(f.x, 0.8, f.z, 0xb86bff, 2.0, 'ring', 0.35);
                }
                break;
            }
            case 'kraken':
                this.trimOwnerZones(f.id, 'deep_trap', 1);
                this.zones.push({
                    id: this.nextId('zone'),
                    ownerId: f.id,
                    team: f.team,
                    kind: 'deep_trap',
                    x: f.x + dirX * 2.2,
                    z: f.z + dirZ * 2.2,
                    radius: 2.5,
                    life: 10.0,
                    maxLife: 10.0,
                    tickTimer: 0,
                    damage: 1800 * this.getDamageMult(f),
                    color: 0x19d4c6,
                });
                break;
            case 'cerberus':
                f.speedBoostTimer = Math.max(f.speedBoostTimer, 2.2);
                this.performConeHit(f, Math.atan2(dirX, dirZ), 4.0, 0.85, 1800 * this.getDamageMult(f), 16, 2.5);
                this.addVfx(f.x + dirX * 1.8, 0.8, f.z + dirZ * 1.8, 0xff2b52, 2.8, 'explosion', 0.28);
                break;
            case 'medusa':
                this.zones.push({
                    id: this.nextId('zone'),
                    ownerId: f.id,
                    team: f.team,
                    kind: 'stone_field',
                    x: f.x + dirX * 4.0,
                    z: f.z + dirZ * 4.0,
                    radius: 3.2,
                    life: 4.5,
                    maxLife: 4.5,
                    tickTimer: 0.1,
                    damage: 350,
                    color: 0x2be36d,
                });
                break;
            case 'thunderbird': {
                const stepDist = 6.0;
                const steps = 6;
                for (let s = 1; s <= steps; s++) {
                    const nx = f.x + dirX * (stepDist / steps);
                    const nz = f.z + dirZ * (stepDist / steps);
                    if (this.isBlocked(nx, nz, f.radius, true))
                        break;
                    f.x = nx;
                    f.z = nz;
                }
                f.speedBoostTimer = Math.max(f.speedBoostTimer, 1.6);
                this.addVfx(f.x, 0.8, f.z, 0x3bb7ff, 2.6, 'lightning', 0.32);
                for (const other of this.fighters) {
                    if (!other.alive || other.id === f.id || this.isSameTeam(f, other))
                        continue;
                    if (Math.hypot(other.x - f.x, other.z - f.z) < 3.2 + other.radius) {
                        this.damageFighter(other, f, 1300 * this.getDamageMult(f), false, false);
                    }
                }
                break;
            }
            case 'leviathan':
                for (let i = 0; i < 3; i++) {
                    this.zones.push({
                        id: this.nextId('zone'),
                        ownerId: f.id,
                        team: f.team,
                        kind: 'water_road',
                        x: f.x + dirX * (i * 2.6),
                        z: f.z + dirZ * (i * 2.6),
                        radius: 2.4,
                        life: 7.0,
                        maxLife: 7.0,
                        tickTimer: 0,
                        damage: 0,
                        color: 0x2088ff,
                    });
                }
                break;
            // ==================== v1.1 NIGHT PARADE SPECIALS ====================
            case 'yamata': {
                this.blinkStep(f, dirX, dirZ, 4.5, false);
                this.performConeHit(f, Math.atan2(dirX, dirZ), 5.0, 0.9, 1500 * this.getDamageMult(f), 14, 2.0);
                this.addVfx(f.x, 0.8, f.z, w.accentHex, 3.2, 'ring', 0.3);
                break;
            }
            case 'yatagarasu': {
                this.blinkStep(f, dirX, dirZ, 5.2, true);
                f.speedBoostTimer = Math.max(f.speedBoostTimer, 1.6);
                this.addVfx(f.x, 0.8, f.z, w.glowHex, 2.5, 'ring', 0.3);
                for (const other of this.fighters) {
                    if (!other.alive || other.id === f.id || this.isSameTeam(f, other))
                        continue;
                    if (Math.hypot(other.x - f.x, other.z - f.z) < 3.2 + other.radius) {
                        this.damageFighter(other, f, 1100 * this.getDamageMult(f), false, false);
                        other.slowTimer = Math.max(other.slowTimer, 1.3);
                    }
                }
                break;
            }
            case 'tengu': {
                f.speedBoostTimer = Math.max(f.speedBoostTimer, 2.2);
                this.addVfx(f.x, 0.7, f.z, w.glowHex, 4.2, 'ring', 0.35);
                for (const other of this.fighters) {
                    if (!other.alive || other.id === f.id || this.isSameTeam(f, other))
                        continue;
                    if (Math.hypot(other.x - f.x, other.z - f.z) < 4.2 + other.radius) {
                        this.damageFighter(other, f, 1200 * this.getDamageMult(f), false, false);
                        this.applyKnockback(other, other.x - f.x, other.z - f.z, 6.0);
                    }
                }
                break;
            }
            case 'nue': {
                f.formState = f.formState === 0 ? 1 : 0;
                f.speedBoostTimer = Math.max(f.speedBoostTimer, 1.5);
                f.maxShield = Math.max(f.maxShield, 900);
                f.shield = Math.min(1800, f.shield + 900);
                this.addVfx(f.x, 0.8, f.z, w.glowHex, 2.8, 'release', 0.35);
                this.addPopup(f.x, 2.3, f.z, f.formState === 1 ? '虎蛇形態！' : '雷獣形態！', w.color, true);
                break;
            }
            case 'oni': {
                f.maxShield = Math.max(f.maxShield, 1600);
                f.shield = Math.min(2400, f.shield + 1600);
                f.damageReduceTimer = Math.max(f.damageReduceTimer, 3.0);
                this.addVfx(f.x, 0.7, f.z, w.accentHex, 3.2, 'ring', 0.4);
                this.addPopup(f.x, 2.2, f.z, '剛体 +1600', '#66e0ff');
                break;
            }
            case 'yukionna': {
                f.maxShield = Math.max(f.maxShield, 1100);
                f.shield = Math.min(1600, f.shield + 1100);
                this.addVfx(f.x, 0.7, f.z, w.glowHex, 4.0, 'ring', 0.4);
                for (const other of this.fighters) {
                    if (!other.alive || other.id === f.id || this.isSameTeam(f, other))
                        continue;
                    if (Math.hypot(other.x - f.x, other.z - f.z) < 4.0 + other.radius) {
                        this.damageFighter(other, f, 1000 * this.getDamageMult(f), false, false);
                        other.slowTimer = Math.max(other.slowTimer, 1.8);
                    }
                }
                break;
            }
            case 'kamaitachi': {
                this.blinkStep(f, dirX, dirZ, 4.8, false);
                f.ammo = Math.min(f.maxAmmo, f.ammo + 1);
                f.speedBoostTimer = Math.max(f.speedBoostTimer, 1.5);
                this.addVfx(f.x, 0.8, f.z, w.glowHex, 2.4, 'slash', 0.25, Math.atan2(dirX, dirZ));
                break;
            }
            case 'kappa': {
                f.maxShield = Math.max(f.maxShield, 1200);
                f.shield = Math.min(1800, f.shield + 1200);
                this.addVfx(f.x, 0.7, f.z, w.glowHex, 3.8, 'heal', 0.4);
                for (const other of this.fighters) {
                    if (!other.alive || other.id === f.id || this.isSameTeam(f, other))
                        continue;
                    if (Math.hypot(other.x - f.x, other.z - f.z) < 3.8 + other.radius) {
                        this.damageFighter(other, f, 900 * this.getDamageMult(f), false, false);
                        this.applyKnockback(other, other.x - f.x, other.z - f.z, 4.5);
                    }
                }
                break;
            }
            case 'baku': {
                this.zones.push({
                    id: this.nextId('zone'),
                    ownerId: f.id,
                    team: f.team,
                    kind: 'dream_mist',
                    x: f.x,
                    z: f.z,
                    radius: 3.6,
                    life: 4.0,
                    maxLife: 4.0,
                    tickTimer: 0.15,
                    damage: 360,
                    color: w.accentHex,
                });
                break;
            }
            case 'tsuchigumo': {
                this.trimOwnerZones(f.id, 'web_snare', 1);
                this.zones.push({
                    id: this.nextId('zone'),
                    ownerId: f.id,
                    team: f.team,
                    kind: 'web_snare',
                    x: f.x + dirX * 2.4,
                    z: f.z + dirZ * 2.4,
                    radius: 2.6,
                    life: 10.0,
                    maxLife: 10.0,
                    tickTimer: 0,
                    damage: 1500 * this.getDamageMult(f),
                    color: w.accentHex,
                });
                break;
            }
            case 'byakko': {
                this.blinkStep(f, dirX, dirZ, 5.0, false);
                f.speedBoostTimer = Math.max(f.speedBoostTimer, 2.0);
                this.performConeHit(f, Math.atan2(dirX, dirZ), 4.2, 0.85, 1600 * this.getDamageMult(f), 14, 2.0);
                this.addVfx(f.x + dirX * 1.4, 0.8, f.z + dirZ * 1.4, w.glowHex, 3.0, 'slash', 0.28, Math.atan2(dirX, dirZ));
                break;
            }
            case 'genbu': {
                f.maxShield = Math.max(f.maxShield, 1500);
                f.shield = Math.min(2600, f.shield + 1500);
                f.damageReduceTimer = Math.max(f.damageReduceTimer, 2.8);
                this.addVfx(f.x, 0.7, f.z, w.glowHex, 3.2, 'ring', 0.4);
                this.addPopup(f.x, 2.2, f.z, '甲羅盾 +1500', '#66e0ff');
                break;
            }
            // ==================== v1.2 BEYOND THE LEGENDS SPECIALS ====================
            case 'fenrir': {
                f.disguiseTimer = 2.5;
                f.speedBoostTimer = Math.max(f.speedBoostTimer, 2.5);
                this.addVfx(f.x, 0.7, f.z, w.glowHex, 2.5, 'ring', 0.35);
                this.addPopup(f.x, 2.2, f.z, '隠密加速！', w.color);
                break;
            }
            case 'raiju': {
                this.blinkStep(f, dirX, dirZ, 5.5, false);
                this.addVfx(f.x, 0.8, f.z, w.glowHex, 3.2, 'lightning', 0.32);
                for (const other of this.fighters) {
                    if (!other.alive || other.id === f.id || this.isSameTeam(f, other))
                        continue;
                    if (Math.hypot(other.x - f.x, other.z - f.z) < 3.4 + other.radius) {
                        this.damageFighter(other, f, 1250 * this.getDamageMult(f), false, false);
                    }
                }
                break;
            }
            case 'mimic': {
                f.disguiseTimer = 4.0;
                this.addVfx(f.x, 0.7, f.z, w.glowHex, 2.4, 'ring', 0.35);
                this.addPopup(f.x, 2.2, f.z, '宝箱擬態！', w.color);
                break;
            }
            case 'hydra': {
                this.zones.push({
                    id: this.nextId('zone'),
                    ownerId: f.id,
                    team: f.team,
                    kind: 'venom_pool',
                    x: f.x + dirX * 2.4,
                    z: f.z + dirZ * 2.4,
                    radius: 3.3,
                    life: 4.5,
                    maxLife: 4.5,
                    tickTimer: 0.15,
                    damage: 420,
                    color: w.accentHex,
                });
                break;
            }
            case 'suzaku': {
                const ox = f.x;
                const oz = f.z;
                this.blinkStep(f, -dirX, -dirZ, 5.2, true);
                this.addVfx(ox, 0.7, oz, w.glowHex, 3.5, 'explosion', 0.4);
                for (const other of this.fighters) {
                    if (!other.alive || other.id === f.id || this.isSameTeam(f, other))
                        continue;
                    if (Math.hypot(other.x - ox, other.z - oz) < 3.5 + other.radius) {
                        this.damageFighter(other, f, 1300 * this.getDamageMult(f), false, false);
                        other.burnTimer = Math.max(other.burnTimer, 2.0);
                        other.burnDps = Math.max(other.burnDps, 240);
                        other.burnOwnerId = f.id;
                    }
                }
                break;
            }
            case 'nekomata': {
                this.blinkStep(f, dirX, dirZ, 4.6, false);
                f.speedBoostTimer = Math.max(f.speedBoostTimer, 1.8);
                this.addVfx(f.x, 0.7, f.z, w.glowHex, 3.2, 'ring', 0.32);
                for (const other of this.fighters) {
                    if (!other.alive || other.id === f.id || this.isSameTeam(f, other))
                        continue;
                    if (Math.hypot(other.x - f.x, other.z - f.z) < 3.5 + other.radius) {
                        this.damageFighter(other, f, 1000 * this.getDamageMult(f), false, false);
                        other.slowTimer = Math.max(other.slowTimer, 1.5);
                    }
                }
                break;
            }
            case 'behemoth': {
                f.maxShield = Math.max(f.maxShield, 1800);
                f.shield = Math.min(2600, f.shield + 1800);
                // Spawn a temporary destructible rock wall ahead without rebuilding the map
                this.spawnTempRockWall(f.x + dirX * 2.8, f.z + dirZ * 2.8, 2.6, 1.6, 5.5);
                this.addVfx(f.x, 0.6, f.z, w.glowHex, 4.0, 'explosion', 0.4);
                for (const other of this.fighters) {
                    if (!other.alive || other.id === f.id || this.isSameTeam(f, other))
                        continue;
                    if (Math.hypot(other.x - f.x, other.z - f.z) < 4.0 + other.radius) {
                        this.damageFighter(other, f, 1200 * this.getDamageMult(f), false, false);
                        this.applyKnockback(other, other.x - f.x, other.z - f.z, 4.0);
                    }
                }
                break;
            }
            case 'tanuki': {
                this.trimOwnerClones(f.id, 1);
                this.clones.push({
                    id: this.nextId('clone'),
                    ownerId: f.id,
                    team: f.team,
                    kind: 'tanuki_decoy',
                    x: f.x,
                    z: f.z,
                    prevX: f.x,
                    prevZ: f.z,
                    facing: f.facing,
                    hp: 1800,
                    maxHp: 1800,
                    life: 6.5,
                    fireTimer: 99,
                    color: w.accentHex,
                    splitCount: 0,
                });
                // Copy nearest visible non-Tanuki enemy's normal attack by reference (no deep clone, no recursion)
                const copyTarget = this.findNearestVisibleEnemy(f, 14);
                if (copyTarget && copyTarget.weaponId !== 'tanuki') {
                    f.copiedWeaponId = copyTarget.weaponId;
                    f.copyTimer = 6.0;
                }
                this.blinkStep(f, dirX, dirZ, 4.5, false);
                f.disguiseTimer = 3.5;
                f.speedBoostTimer = Math.max(f.speedBoostTimer, 1.5);
                this.addVfx(f.x, 0.7, f.z, w.glowHex, 2.2, 'ring', 0.35);
                this.addPopup(f.x, 2.2, f.z, f.copiedWeaponId ? `変化: ${weapons_1.WEAPONS[f.copiedWeaponId].code}` : '木の葉擬態！', w.color);
                break;
            }
            case 'zashiki': {
                this.addVfx(f.x, 0.6, f.z, w.glowHex, 5.5, 'heal', 0.45);
                for (const ally of this.fighters) {
                    if (!ally.alive || !this.isSameTeam(f, ally))
                        continue;
                    if (Math.hypot(ally.x - f.x, ally.z - f.z) <= 5.5) {
                        ally.maxShield = Math.max(ally.maxShield, 1200);
                        ally.shield = Math.min(2000, ally.shield + 1200);
                        ally.speedBoostTimer = Math.max(ally.speedBoostTimer, 2.0);
                        this.addPopup(ally.x, 2.1, ally.z, '福盾 +1200', '#66e0ff');
                    }
                }
                break;
            }
            case 'jormungandr': {
                this.addVfx(f.x, 0.6, f.z, w.glowHex, 4.4, 'ring', 0.4);
                for (const other of this.fighters) {
                    if (!other.alive || other.id === f.id || this.isSameTeam(f, other))
                        continue;
                    if (Math.hypot(other.x - f.x, other.z - f.z) < 4.4 + other.radius) {
                        this.damageFighter(other, f, 1400 * this.getDamageMult(f), false, false);
                        other.slowTimer = Math.max(other.slowTimer, 1.6);
                        other.poisonTimer = Math.max(other.poisonTimer, 2.5);
                        other.poisonDps = Math.max(other.poisonDps, 260);
                        other.poisonOwnerId = f.id;
                    }
                }
                break;
            }
            // ==================== URBAN LEGENDS SPECIALS ====================
            case 'clock_1999': {
                // 予言改変: +1 month, +1 ammo, halve next normal attack detonation delay
                f.prophecyMonth = Math.min(7, f.prophecyMonth + 1);
                f.ammo = Math.min(f.maxAmmo, f.ammo + 1);
                f.fastProphecyReady = true;
                this.addVfx(f.x, 0.8, f.z, w.glowHex, 3.0, 'release', 0.4);
                this.addPopup(f.x, 2.35, f.z, `予言改変: ${f.prophecyMonth}月!`, w.color, true);
                break;
            }
            case 'white_eyes': {
                // SIGHTING: 5-tile blink + 3s phantom at original position; CT halved in Release
                if (f.releaseTimer > 0) {
                    f.specialCooldown = w.specialCooldown * 0.5;
                }
                const ox = f.x;
                const oz = f.z;
                this.clones.push({
                    id: this.nextId('clone'),
                    ownerId: f.id,
                    team: f.team,
                    kind: 'white_phantom',
                    x: ox,
                    z: oz,
                    prevX: ox,
                    prevZ: oz,
                    facing: f.facing,
                    hp: 1800,
                    maxHp: 1800,
                    life: 3.0,
                    fireTimer: 99,
                    color: 0xf8fafc,
                    splitCount: 0,
                });
                this.blinkStep(f, dirX, dirZ, 5.0 * weapons_1.TILE_UNIT, false);
                this.addVfx(ox, 0.8, oz, 0xf8fafc, 2.2, 'ring', 0.35);
                this.addVfx(f.x, 0.8, f.z, 0xf8fafc, 2.4, 'ring', 0.35);
                this.addPopup(f.x, 2.2, f.z, 'SIGHTING!', '#f8fafc');
                break;
            }
            case 'observer_zero': {
                // PHASE FADE: 2s semi-transparent + 2s speed boost
                f.disguiseTimer = Math.max(f.disguiseTimer, 2.0);
                f.speedBoostTimer = Math.max(f.speedBoostTimer, 2.0);
                this.addVfx(f.x, 0.8, f.z, 0x38bdf8, 2.6, 'ring', 0.35);
                this.addPopup(f.x, 2.2, f.z, '透過加速！', '#38bdf8');
                break;
            }
            case 'no_exit': {
                // FALSE EXIT: place door within 7 tiles for 6s; re-input teleports to door & explodes for 1200 dmg (max 2 doors in Release)
                const rel = f.releaseTimer > 0;
                const myDoors = this.clones.filter((c) => c.ownerId === f.id && c.kind === 'maze_door');
                if (myDoors.length > 0) {
                    const targetDoor = myDoors[0];
                    const ox = f.x;
                    const oz = f.z;
                    f.x = targetDoor.x;
                    f.z = targetDoor.z;
                    f.prevX = f.x;
                    f.prevZ = f.z;
                    // Remove & explode target door for 1200 damage
                    const idx = this.clones.indexOf(targetDoor);
                    if (idx >= 0)
                        this.clones.splice(idx, 1);
                    this.explodeClone(targetDoor);
                    this.addVfx(f.x, 0.9, f.z, 0xfef08a, 2.8, 'ring', 0.35);
                    this.addPopup(f.x, 2.3, f.z, '扉転移！', '#fef08a', true);
                    // In Release (max 2 doors), leave a return door at origin if under cap; otherwise full 16s CT
                    if (rel && myDoors.length < 2) {
                        this.clones.push({
                            id: this.nextId('clone'),
                            ownerId: f.id,
                            team: f.team,
                            kind: 'maze_door',
                            x: ox,
                            z: oz,
                            prevX: ox,
                            prevZ: oz,
                            facing: f.facing,
                            hp: 2000,
                            maxHp: 2000,
                            life: 6.0,
                            fireTimer: 99,
                            color: 0xeab308,
                            splitCount: 0,
                        });
                        f.specialCooldown = 0.4;
                    }
                    else {
                        f.specialCooldown = w.specialCooldown;
                    }
                }
                else {
                    const maxDist = 7.0 * weapons_1.TILE_UNIT; // 10.5m
                    const placeDist = Math.min(maxDist, Math.max(2.5, f.aimDist || maxDist * 0.7));
                    let dx = Math.max(-this.map.halfWidth + 1.4, Math.min(this.map.halfWidth - 1.4, f.x + dirX * placeDist));
                    let dz = Math.max(-this.map.halfDepth + 1.4, Math.min(this.map.halfDepth - 1.4, f.z + dirZ * placeDist));
                    // Ensure placed door is at an unblocked position
                    if (this.isBlocked(dx, dz, f.radius, false, f)) {
                        const safeDist = Math.max(1.2, this.raycastWallDist(f.x, f.z, dirX, dirZ, placeDist) - 0.8);
                        dx = f.x + dirX * safeDist;
                        dz = f.z + dirZ * safeDist;
                    }
                    this.clones.push({
                        id: this.nextId('clone'),
                        ownerId: f.id,
                        team: f.team,
                        kind: 'maze_door',
                        x: dx,
                        z: dz,
                        prevX: dx,
                        prevZ: dz,
                        facing: f.facing,
                        hp: 2000,
                        maxHp: 2000,
                        life: 6.0,
                        fireTimer: 99,
                        color: 0xeab308,
                        splitCount: 0,
                    });
                    this.addVfx(dx, 0.7, dz, 0xfef08a, 2.2, 'ring', 0.35);
                    this.addPopup(dx, 2.1, dz, '扉設置 (再入力で転移)', '#fef08a');
                    // Short re-input debounce so player can press Q again to teleport!
                    f.specialCooldown = 0.35;
                }
                break;
            }
            case 'dead_frequency': {
                // FALSE MESSAGE: place speaker within 7 tiles for 4s, emits fake noisy shots/audio, 1000 dmg on expire
                const maxDist = 7.0 * weapons_1.TILE_UNIT;
                const placeDist = Math.min(maxDist, Math.max(2.2, f.aimDist || maxDist * 0.7));
                const sx = Math.max(-this.map.halfWidth + 1.4, Math.min(this.map.halfWidth - 1.4, f.x + dirX * placeDist));
                const sz = Math.max(-this.map.halfDepth + 1.4, Math.min(this.map.halfDepth - 1.4, f.z + dirZ * placeDist));
                this.clones.push({
                    id: this.nextId('clone'),
                    ownerId: f.id,
                    team: f.team,
                    kind: 'false_speaker',
                    x: sx,
                    z: sz,
                    prevX: sx,
                    prevZ: sz,
                    facing: f.facing,
                    hp: 1800,
                    maxHp: 1800,
                    life: 4.0,
                    fireTimer: 0.4,
                    color: 0xfdba74,
                    splitCount: 0,
                });
                this.addVfx(sx, 0.7, sz, 0xfb923c, 2.2, 'ring', 0.35);
                this.addPopup(sx, 2.1, sz, 'FALSE MESSAGE!', '#fb923c');
                break;
            }
            case 'red_room': {
                // CANNOT CLOSE: next normal attack hit triggers 0.8s delayed 900 dmg + curse +1 (missed = wasted)
                f.cannotCloseReady = true;
                this.addVfx(f.x, 0.8, f.z, 0xef4444, 2.4, 'ring', 0.35);
                this.addPopup(f.x, 2.25, f.z, 'CANNOT CLOSE 待機', '#fca5a5');
                break;
            }
            case 'moai': {
                // ただの石像です: 3s disguise as statue (hidden name/HP, no auto-aim, 60% DR, immobile)
                f.moaiStatueTimer = 3.0;
                this.addVfx(f.x, 0.8, f.z, 0xcbd5e1, 2.6, 'ring', 0.4);
                this.addPopup(f.x, 2.25, f.z, '🗿', '#cbd5e1', true);
                break;
            }
        }
    }
    blinkStep(f, dirX, dirZ, dist, ignoreWater) {
        const steps = 6;
        for (let s = 1; s <= steps; s++) {
            const nx = f.x + dirX * (dist / steps);
            const nz = f.z + dirZ * (dist / steps);
            if (this.isBlocked(nx, nz, f.radius, ignoreWater))
                break;
            f.x = nx;
            f.z = nz;
        }
        f.prevX = f.x;
        f.prevZ = f.z;
    }
    performConeHit(attacker, angle, range, halfCone, damage, superGain, knockback) {
        const dirX = Math.sin(angle);
        const dirZ = Math.cos(angle);
        let hitAny = false;
        const nearbyFighters = this.fighterGrid.queryRadius(attacker.x, attacker.z, range + 1.5, this.scratchFighters);
        for (let i = 0; i < nearbyFighters.length; i++) {
            const target = nearbyFighters[i];
            if (!target.alive || target.id === attacker.id || this.isSameTeam(attacker, target))
                continue;
            const dx = target.x - attacker.x;
            const dz = target.z - attacker.z;
            const d = Math.hypot(dx, dz);
            if (d > range + target.radius)
                continue;
            const dot = (dx * dirX + dz * dirZ) / Math.max(0.001, d);
            if (halfCone >= Math.PI || d < 1.1 || Math.acos(Math.max(-1, Math.min(1, dot))) <= halfCone) {
                this.damageFighter(target, attacker, damage, true, false);
                if (knockback > 0)
                    this.applyKnockback(target, dx, dz, knockback);
                hitAny = true;
            }
        }
        // Also damage destructible crates and enemy cores
        const nearbyTiles = this.tileGrid.queryAabb(attacker.x - range - 2, attacker.x + range + 2, attacker.z - range - 2, attacker.z + range + 2, this.scratchTiles);
        for (let i = 0; i < nearbyTiles.length; i++) {
            const tile = nearbyTiles[i];
            if (tile.destroyed || tile.kind !== 'destructible')
                continue;
            const d = Math.hypot(tile.x - attacker.x, tile.z - attacker.z);
            if (d <= range + tile.w * 0.5) {
                this.damageDestructible(tile, damage, attacker);
            }
        }
        this.damageCoresInRadius(attacker, attacker.x + dirX * (range * 0.55), attacker.z + dirZ * (range * 0.55), range * 0.65, damage);
        if (hitAny && superGain > 0) {
            attacker.superGauge = Math.min(100, attacker.superGauge + superGain);
            if (attacker.weaponId === 'dragon')
                attacker.heatStacks = Math.min(5, attacker.heatStacks + 1);
        }
    }
    spawnProj(owner, kind, dirX, dirZ, speed, range, radius, damage, pierce, breaksWalls, color, scale, superCharge, resonanceCharge, extras) {
        const startOffset = kind === 'lob' ? 0.4 : 0.9;
        const travelDist = Math.max(0.5, range - startOffset);
        const maxLife = Math.max(0.15, travelDist / Math.max(1, speed));
        const sx = owner.x + dirX * startOffset;
        const sz = owner.z + dirZ * startOffset;
        const tx = owner.x + dirX * range;
        const tz = owner.z + dirZ * range;
        // Precompute Nekomata curve vectors once on spawn (zero Math.hypot per tick)
        let curveDx = 0;
        let curveDz = 0;
        let curvePerpX = 0;
        let curvePerpZ = 0;
        let curveAmp = 0;
        if (kind === 'curve') {
            curveDx = tx - owner.x;
            curveDz = tz - owner.z;
            const dist = Math.max(0.01, Math.hypot(curveDx, curveDz));
            const side = extras?.curveSide ?? 1;
            curvePerpX = (-curveDz / dist) * side;
            curvePerpZ = (curveDx / dist) * side;
            curveAmp = dist * 0.28;
        }
        const pooled = this.projPool.pop();
        const p = pooled ?? {
            id: '',
            ownerId: '',
            team: 0,
            weaponId: owner.weaponId,
            kind,
            x: 0,
            y: 0.9,
            z: 0,
            prevX: 0,
            prevY: 0.9,
            prevZ: 0,
            vx: 0,
            vz: 0,
            startX: 0,
            startZ: 0,
            targetX: 0,
            targetZ: 0,
            radius: 0.5,
            damage: 0,
            life: 0,
            maxLife: 1,
            pierce: false,
            breaksWalls: false,
            returning: false,
            hitIds: [],
            returnHitIds: [],
            color: 0xffffff,
            scale: 1,
            superCharge: 0,
            resonanceCharge: 0,
        };
        p.id = this.nextId('proj');
        p.ownerId = owner.id;
        p.team = owner.team;
        p.weaponId = owner.weaponId;
        p.kind = kind;
        p.x = sx;
        p.y = 0.9;
        p.z = sz;
        p.prevX = sx;
        p.prevY = 0.9;
        p.prevZ = sz;
        p.vx = dirX * speed;
        p.vz = dirZ * speed;
        p.startX = owner.x;
        p.startZ = owner.z;
        p.targetX = tx;
        p.targetZ = tz;
        p.curveDx = curveDx;
        p.curveDz = curveDz;
        p.curvePerpX = curvePerpX;
        p.curvePerpZ = curvePerpZ;
        p.curveAmp = curveAmp;
        p.radius = radius;
        p.damage = damage;
        p.life = maxLife;
        p.maxLife = maxLife;
        p.pierce = pierce;
        p.breaksWalls = breaksWalls;
        p.returning = false;
        p.hitIds.length = 0;
        if (p.returnHitIds)
            p.returnHitIds.length = 0;
        else
            p.returnHitIds = [];
        p.color = color;
        p.scale = scale;
        p.superCharge = superCharge;
        p.resonanceCharge = resonanceCharge;
        p.fromRelease = owner.releaseTimer > 0;
        p.returnDamage = extras?.returnDamage;
        p.petrifyAdd = extras?.petrifyAdd;
        p.slowAdd = extras?.slowAdd;
        p.fearAdd = extras?.fearAdd;
        p.poisonDps = extras?.poisonDps;
        p.poisonDur = extras?.poisonDur;
        p.burnDps = extras?.burnDps;
        p.burnDur = extras?.burnDur;
        p.chainCount = extras?.chainCount;
        p.curveSide = extras?.curveSide;
        p.healAllies = extras?.healAllies;
        p.lobRadius = extras?.lobRadius;
        p.lobZoneKind = extras?.lobZoneKind;
        p.knockback = extras?.knockback;
        p.prophecyMark = extras?.prophecyMark;
        p.recognitionMark = extras?.recognitionMark;
        p.mazeMark = extras?.mazeMark;
        p.isMeteor = extras?.isMeteor;
        p.isFake = extras?.isFake;
        p.curseAdd = extras?.curseAdd;
        p.attackBatchId = extras?.attackBatchId;
        p.triggersCannotClose = extras?.triggersCannotClose;
        this.projectiles.push(p);
    }
    stepProjectiles(dt) {
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const p = this.projectiles[i];
            p.life -= dt;
            // Lobbed parabolic projectiles (fly over walls and detonate on landing!)
            if (p.kind === 'lob') {
                const prog = Math.max(0, Math.min(1, 1 - p.life / p.maxLife));
                p.x = p.startX + (p.targetX - p.startX) * prog;
                p.z = p.startZ + (p.targetZ - p.startZ) * prog;
                p.y = p.isMeteor ? (1 - prog) * 14.0 + 0.5 : 0.5 + Math.sin(prog * Math.PI) * 4.2;
                if (p.life <= 0) {
                    const owner = this.fighters.find((f) => f.id === p.ownerId) ?? null;
                    const rad = p.lobRadius ?? p.radius;
                    this.addVfx(p.targetX, 0.4, p.targetZ, p.color, rad, 'explosion', 0.45);
                    if (p.breaksWalls)
                        this.breakWallsNear(p.targetX, p.targetZ, rad);
                    let hitEnemyCount = 0;
                    const nearby = this.fighterGrid.queryRadius(p.targetX, p.targetZ, rad + 1.0, this.scratchFighters);
                    for (let ti = 0; ti < nearby.length; ti++) {
                        const target = nearby[ti];
                        if (!target.alive)
                            continue;
                        const d = Math.hypot(target.x - p.targetX, target.z - p.targetZ);
                        if (d > rad + target.radius)
                            continue;
                        if (owner && this.isSameTeam(owner, target)) {
                            if (p.healAllies && target.hp < target.maxHp) {
                                const h = Math.round(p.healAllies);
                                target.hp = Math.min(target.maxHp, target.hp + h);
                                this.addPopup(target.x, 2.0, target.z, `+${h}`, '#6bff8e');
                            }
                            continue;
                        }
                        const hadProphecyMark = target.prophecyMarkTimer > 0 && target.prophecyMarkOwnerId === owner?.id;
                        const isSuper = p.resonanceCharge > 0;
                        this.damageFighter(target, owner, p.damage, !isSuper, isSuper);
                        hitEnemyCount++;
                        if (owner) {
                            if (p.superCharge > 0)
                                owner.superGauge = Math.min(100, owner.superGauge + p.superCharge);
                            if (p.resonanceCharge > 0 && owner.releaseTimer <= 0) {
                                owner.resonanceGauge = Math.min(100, owner.resonanceGauge + p.resonanceCharge);
                            }
                            if (p.prophecyMark) {
                                target.prophecyMarkTimer = 6.0;
                                target.prophecyMarkOwnerId = owner.id;
                                // Release WORLD END 1999: small meteor follow-up on prophecy-marked target (with warning!)
                                if (p.isMeteor && hadProphecyMark) {
                                    this.zones.push({
                                        id: this.nextId('zone'),
                                        ownerId: owner.id,
                                        team: owner.team,
                                        kind: 'meteor_warn',
                                        x: target.x,
                                        z: target.z,
                                        radius: 2.1,
                                        life: 0.45,
                                        maxLife: 0.45,
                                        tickTimer: 99,
                                        damage: 900 * this.getDamageMult(owner),
                                        color: 0xff5722,
                                        isSuperHit: false,
                                    });
                                }
                            }
                        }
                        if (p.slowAdd)
                            target.slowTimer = Math.max(target.slowTimer, p.slowAdd);
                        if (p.poisonDps && p.poisonDur) {
                            target.poisonTimer = Math.max(target.poisonTimer, p.poisonDur);
                            target.poisonDps = Math.max(target.poisonDps, p.poisonDps);
                            target.poisonOwnerId = owner?.id ?? null;
                        }
                    }
                    // 1999 passive: every 2 hits advances month 1 -> 7
                    if (owner && p.prophecyMark && hitEnemyCount > 0 && owner.weaponId === 'clock_1999' && owner.releaseTimer <= 0) {
                        owner.prophecyHits += hitEnemyCount;
                        while (owner.prophecyHits >= 2 && owner.prophecyMonth < 7) {
                            owner.prophecyHits -= 2;
                            owner.prophecyMonth = Math.min(7, owner.prophecyMonth + 1);
                            this.addPopup(owner.x, 2.4, owner.z, owner.prophecyMonth >= 7 ? '7月到達！必殺技強化！' : `予言進行: ${owner.prophecyMonth}月`, '#fbbf24', owner.prophecyMonth >= 7);
                        }
                    }
                    this.damageCoresInRadius(owner, p.targetX, p.targetZ, rad, p.damage);
                    if (p.lobZoneKind) {
                        this.zones.push({
                            id: this.nextId('zone'),
                            ownerId: p.ownerId,
                            team: p.team,
                            kind: p.lobZoneKind,
                            x: p.targetX,
                            z: p.targetZ,
                            radius: rad,
                            life: 3.5,
                            maxLife: 3.5,
                            tickTimer: 0.25,
                            damage: p.damage * 0.22,
                            heal: p.healAllies ? p.healAllies * 0.5 : 0,
                            color: p.color,
                        });
                    }
                    this.projectiles.splice(i, 1);
                    this.releaseProj(p);
                }
                continue;
            }
            // Curved projectiles (NEKOMATA) using precomputed perpendicular & amplitude
            if (p.kind === 'curve') {
                const prog = Math.max(0, Math.min(1, 1 - p.life / p.maxLife));
                const bend = Math.sin(prog * Math.PI) * (p.curveAmp ?? 0);
                p.x = p.startX + (p.curveDx ?? 0) * prog + (p.curvePerpX ?? 0) * bend;
                p.z = p.startZ + (p.curveDz ?? 0) * prog + (p.curvePerpZ ?? 0) * bend;
            }
            else {
                if (p.kind === 'boomerang' && p.life <= 0 && !p.returning) {
                    p.returning = true;
                    p.life = p.maxLife * 1.15;
                }
                if (p.returning) {
                    const owner = this.fighters.find((f) => f.id === p.ownerId);
                    if (!owner || !owner.alive) {
                        this.projectiles.splice(i, 1);
                        this.releaseProj(p);
                        continue;
                    }
                    const dx = owner.x - p.x;
                    const dz = owner.z - p.z;
                    const d = Math.hypot(dx, dz);
                    if (d < 1.2) {
                        this.projectiles.splice(i, 1);
                        this.releaseProj(p);
                        continue;
                    }
                    const spd = Math.hypot(p.vx, p.vz) || 20;
                    p.vx = (dx / d) * spd;
                    p.vz = (dz / d) * spd;
                }
                p.x += p.vx * dt;
                p.z += p.vz * dt;
            }
            // Arena bounds
            if (Math.abs(p.x) > this.map.halfWidth || Math.abs(p.z) > this.map.halfDepth || p.life <= 0) {
                this.projectiles.splice(i, 1);
                this.releaseProj(p);
                continue;
            }
            const segMinX = Math.min(p.prevX, p.x) - p.radius - 0.8;
            const segMaxX = Math.max(p.prevX, p.x) + p.radius + 0.8;
            const segMinZ = Math.min(p.prevZ, p.z) - p.radius - 0.8;
            const segMaxZ = Math.max(p.prevZ, p.z) + p.radius + 0.8;
            // Continuous Tile collisions (spatial query + segment-vs-AABB so fast beams/shots never tunnel at 30Hz)
            let hitWall = false;
            const nearTiles = this.tileGrid.queryAabb(segMinX, segMaxX, segMinZ, segMaxZ, this.scratchTiles);
            for (let ti = 0; ti < nearTiles.length; ti++) {
                const tile = nearTiles[ti];
                if (tile.destroyed)
                    continue;
                if (tile.kind === 'wall' || tile.kind === 'destructible') {
                    const pad = p.radius * 0.5;
                    const hitT = (0, spatialGrid_1.segmentIntersectsAabb)(p.prevX, p.prevZ, p.x, p.z, tile.x - tile.w * 0.5 - pad, tile.x + tile.w * 0.5 + pad, tile.z - tile.d * 0.5 - pad, tile.z + tile.d * 0.5 + pad);
                    if (hitT >= 0) {
                        if (p.isFake) {
                            hitWall = true;
                        }
                        else if (p.breaksWalls) {
                            tile.destroyed = true;
                            this.tileGrid.removeTile(tile);
                            this.terrainVersion++;
                            this.addVfx(tile.x, 0.8, tile.z, 0xffaa44, 2.4, 'wall_break', 0.45);
                            this.onSfx?.('wall_break');
                        }
                        else if (tile.kind === 'destructible') {
                            const owner = this.fighters.find((f) => f.id === p.ownerId) ?? null;
                            this.damageDestructible(tile, p.damage, owner);
                            if (!p.pierce)
                                hitWall = true;
                        }
                        else if (!p.pierce) {
                            hitWall = true;
                        }
                    }
                }
            }
            if (hitWall) {
                this.addVfx(p.x, 0.8, p.z, p.color, p.isFake ? 0.7 : 1.1, 'ring', 0.2);
                this.projectiles.splice(i, 1);
                this.releaseProj(p);
                continue;
            }
            // Continuous Fighter hits (spatial query + segment-vs-circle)
            const owner = this.fighters.find((f) => f.id === p.ownerId) ?? null;
            let remove = false;
            const nearFighters = this.fighterGrid.queryAabb(segMinX, segMaxX, segMinZ, segMaxZ, this.scratchFighters);
            for (let fi = 0; fi < nearFighters.length; fi++) {
                const target = nearFighters[fi];
                if (!target.alive || target.id === p.ownerId)
                    continue;
                if (owner && this.isSameTeam(owner, target)) {
                    if (!p.isFake &&
                        p.healAllies &&
                        !p.hitIds.includes(target.id) &&
                        (0, spatialGrid_1.segmentIntersectsCircle)(p.prevX, p.prevZ, p.x, p.z, target.x, target.z, p.radius + target.radius)) {
                        p.hitIds.push(target.id);
                        const h = Math.round(p.healAllies);
                        target.hp = Math.min(target.maxHp, target.hp + h);
                        this.addPopup(target.x, 2.0, target.z, `+${h}`, '#6bff8e');
                    }
                    continue;
                }
                const checkList = p.returning ? (p.returnHitIds ?? (p.returnHitIds = [])) : p.hitIds;
                if (checkList.includes(target.id))
                    continue;
                if ((0, spatialGrid_1.segmentIntersectsCircle)(p.prevX, p.prevZ, p.x, p.z, target.x, target.z, p.radius + target.radius)) {
                    checkList.push(target.id);
                    if (p.isFake) {
                        // FALSE MESSAGE fake bullet: harmless static flicker, identifiable by noise
                        this.addVfx(p.x, 0.9, p.z, 0x94a3b8, 0.9, 'ring', 0.18);
                        remove = true;
                        break;
                    }
                    const isSuper = p.kind === 'super' || p.kind === 'beam';
                    const hitDmg = p.returning && p.hitIds.includes(target.id) && p.returnDamage !== undefined
                        ? p.returnDamage
                        : p.damage;
                    this.damageFighter(target, owner, hitDmg, !isSuper, isSuper);
                    if (owner) {
                        if (p.superCharge > 0)
                            owner.superGauge = Math.min(100, owner.superGauge + (p.returning ? p.superCharge * 0.65 : p.superCharge));
                        if (p.resonanceCharge > 0 && owner.releaseTimer <= 0) {
                            owner.resonanceGauge = Math.min(100, owner.resonanceGauge + p.resonanceCharge);
                        }
                        if (p.recognitionMark) {
                            const maxMarks = owner.releaseTimer > 0 ? 5 : 3;
                            if (target.recognitionOwnerId !== owner.id) {
                                target.recognitionOwnerId = owner.id;
                                target.recognitionMarks = 1;
                            }
                            else {
                                target.recognitionMarks = Math.min(maxMarks, target.recognitionMarks + 1);
                            }
                            target.recognitionTimer = 8.0;
                        }
                        if (p.curseAdd) {
                            this.applyRedRoomCurse(target, owner, p.attackBatchId ?? 0);
                        }
                        if (p.triggersCannotClose) {
                            owner.pendingShots.push({
                                delay: 0.8,
                                kind: 'cannot_close_followup',
                                dirX: 0,
                                dirZ: 0,
                                range: 0,
                                width: 0,
                                damage: 900 * this.getDamageMult(owner),
                                superGain: 0,
                                color: 0xef4444,
                                fromRelease: false,
                                targetId: target.id,
                            });
                        }
                    }
                    if (p.fearAdd) {
                        this.applyFear(target, owner ? owner.x : p.x, owner ? owner.z : p.z, p.fearAdd);
                    }
                    if (p.slowAdd)
                        target.slowTimer = Math.max(target.slowTimer, p.slowAdd);
                    if (p.poisonDps && p.poisonDur) {
                        target.poisonTimer = Math.max(target.poisonTimer, p.poisonDur);
                        target.poisonDps = Math.max(target.poisonDps, p.poisonDps);
                        target.poisonOwnerId = owner?.id ?? null;
                    }
                    if (p.burnDps && p.burnDur) {
                        target.burnTimer = Math.max(target.burnTimer, p.burnDur);
                        target.burnDps = Math.max(target.burnDps, p.burnDps);
                        target.burnOwnerId = owner?.id ?? null;
                    }
                    if (p.chainCount && p.chainCount > 0 && owner) {
                        this.triggerChainLightning(owner, target, p.chainCount, Math.round(hitDmg * 0.45), p.color);
                    }
                    if (p.petrifyAdd && target.petrifyImmunity <= 0 && target.petrifyTimer <= 0) {
                        target.petrifyGauge = Math.min(100, target.petrifyGauge + p.petrifyAdd);
                        if (target.petrifyGauge >= 100) {
                            target.petrifyGauge = 0;
                            target.petrifyTimer = 0.8;
                            this.addPopup(target.x, 2.3, target.z, '石化！', '#66ff99', true);
                            this.onSfx?.('petrify');
                        }
                    }
                    if (p.knockback) {
                        this.applyKnockback(target, p.vx, p.vz, p.knockback);
                    }
                    if (!p.pierce) {
                        remove = true;
                        break;
                    }
                }
            }
            // Hit clones (spatial query + CCD)
            if (!p.isFake) {
                const nearClones = this.cloneGrid.queryAabb(segMinX, segMaxX, segMinZ, segMaxZ, this.scratchClones);
                for (let ci = 0; ci < nearClones.length; ci++) {
                    const cl = nearClones[ci];
                    if (cl.team === p.team || cl.hp <= 0)
                        continue;
                    if ((0, spatialGrid_1.segmentIntersectsCircle)(p.prevX, p.prevZ, p.x, p.z, cl.x, cl.z, p.radius + 0.8)) {
                        cl.hp -= p.damage;
                        if (cl.hp <= 0) {
                            const idx = this.clones.indexOf(cl);
                            if (idx >= 0)
                                this.clones.splice(idx, 1);
                            this.explodeClone(cl);
                        }
                        if (!p.pierce)
                            remove = true;
                        break;
                    }
                }
                // Hit enemy team cores (SOUL BREAK)
                for (let ci = 0; ci < this.cores.length; ci++) {
                    const core = this.cores[ci];
                    if (core.team === p.team || core.hp <= 0)
                        continue;
                    if ((0, spatialGrid_1.segmentIntersectsCircle)(p.prevX, p.prevZ, p.x, p.z, core.x, core.z, p.radius + core.radius)) {
                        this.damageCore(core, p.damage, owner);
                        if (!p.pierce) {
                            remove = true;
                            break;
                        }
                    }
                }
            }
            if (remove) {
                this.projectiles.splice(i, 1);
                this.releaseProj(p);
            }
        }
    }
    triggerChainLightning(owner, from, chains, dmg, color) {
        const visited = new Set([from.id]);
        let curX = from.x;
        let curZ = from.z;
        for (let c = 0; c < chains; c++) {
            let best = null;
            let bestD = 5.2;
            for (const other of this.fighters) {
                if (!other.alive || other.id === owner.id || this.isSameTeam(owner, other))
                    continue;
                if (visited.has(other.id))
                    continue;
                const d = Math.hypot(other.x - curX, other.z - curZ);
                if (d < bestD) {
                    bestD = d;
                    best = other;
                }
            }
            if (!best)
                break;
            visited.add(best.id);
            this.damageFighter(best, owner, dmg, false, false);
            this.addVfx(best.x, 1.0, best.z, color, 1.8, 'lightning', 0.25);
            curX = best.x;
            curZ = best.z;
        }
    }
    stepClones(dt) {
        for (let i = this.clones.length - 1; i >= 0; i--) {
            const cl = this.clones[i];
            cl.life -= dt;
            if (cl.life <= 0 || cl.hp <= 0) {
                this.explodeClone(cl);
                // If a NO EXIT door expired naturally, put special on cooldown if not already cooling down
                if (cl.kind === 'maze_door') {
                    const owner = this.fighters.find((f) => f.id === cl.ownerId);
                    if (owner && owner.specialCooldown < 1.0) {
                        owner.specialCooldown = weapons_1.WEAPONS.no_exit.specialCooldown;
                    }
                }
                this.clones.splice(i, 1);
                continue;
            }
            const owner = this.fighters.find((f) => f.id === cl.ownerId);
            if (!owner)
                continue;
            if (cl.kind === 'white_phantom' || cl.kind === 'maze_door')
                continue;
            // DEAD FREQUENCY: EMERGENCY BROADCAST tower (pulses every 2s, 1100 dmg + 0.5s special seal; slow tracks in Release)
            if (cl.kind === 'broadcast_tower') {
                const trackTarget = cl.tracksEnemy ? this.findNearestVisibleEnemy(owner, 18) : null;
                if (cl.tracksEnemy && trackTarget) {
                    const dx = trackTarget.x - cl.x;
                    const dz = trackTarget.z - cl.z;
                    const d = Math.max(0.01, Math.hypot(dx, dz));
                    cl.facing = Math.atan2(dx, dz);
                    if (d > 2.2) {
                        const nx = cl.x + (dx / d) * 2.6 * dt;
                        const nz = cl.z + (dz / d) * 2.6 * dt;
                        if (!this.isBlocked(nx, nz, 0.7, false)) {
                            cl.x = nx;
                            cl.z = nz;
                        }
                    }
                }
                cl.fireTimer -= dt;
                if (cl.fireTimer <= 0) {
                    cl.fireTimer = 2.0;
                    const rad = cl.radius ?? 7.5;
                    const dmg = 1100 * this.getDamageMult(owner);
                    this.addVfx(cl.x, 0.6, cl.z, 0xd97706, rad, 'ring', 0.45);
                    this.onSfx?.('attack', 'dead_frequency');
                    const nearby = this.fighterGrid.queryRadius(cl.x, cl.z, rad + 1.0, this.scratchFighters);
                    for (let ti = 0; ti < nearby.length; ti++) {
                        const target = nearby[ti];
                        if (!target.alive || this.isSameTeam(owner, target))
                            continue;
                        if (Math.hypot(target.x - cl.x, target.z - cl.z) <= rad + target.radius) {
                            this.damageFighter(target, owner, dmg, false, true);
                            target.specialSealTimer = Math.max(target.specialSealTimer, 0.5);
                            this.addPopup(target.x, 2.3, target.z, '特殊封印', '#f59e0b');
                        }
                    }
                    this.damageCoresInRadius(owner, cl.x, cl.z, rad, dmg);
                }
                continue;
            }
            // DEAD FREQUENCY: FALSE MESSAGE speaker (emits harmless noisy decoy bullets & fake sounds)
            if (cl.kind === 'false_speaker') {
                cl.fireTimer -= dt;
                if (cl.fireTimer <= 0) {
                    cl.fireTimer = 0.85;
                    const target = this.findNearestVisibleEnemy(owner, 14);
                    let dirX = Math.sin(cl.facing);
                    let dirZ = Math.cos(cl.facing);
                    if (target) {
                        const dx = target.x - cl.x;
                        const dz = target.z - cl.z;
                        const d = Math.max(0.01, Math.hypot(dx, dz));
                        dirX = dx / d;
                        dirZ = dz / d;
                        cl.facing = Math.atan2(dirX, dirZ);
                    }
                    else {
                        cl.facing += 1.1;
                        dirX = Math.sin(cl.facing);
                        dirZ = Math.cos(cl.facing);
                    }
                    this.spawnProj(owner, 'normal', dirX, dirZ, 20, 9.5, 0.48, 0, false, false, 0x94a3b8, 0.85, 0, 0, {
                        isFake: true,
                    });
                    const fp = this.projectiles[this.projectiles.length - 1];
                    if (fp) {
                        fp.x = cl.x + dirX * 0.7;
                        fp.z = cl.z + dirZ * 0.7;
                        fp.prevX = fp.x;
                        fp.prevZ = fp.z;
                        fp.startX = cl.x;
                        fp.startZ = cl.z;
                    }
                    this.addVfx(cl.x, 0.8, cl.z, 0x94a3b8, 1.4, 'ring', 0.22);
                    if (owner.isPlayer)
                        this.onSfx?.('special', 'dead_frequency');
                }
                continue;
            }
            // NO EXIT maze_entity prioritizes maze-marked enemies
            let enemy = null;
            if (cl.kind === 'maze_entity') {
                let bestD = 18;
                for (let ei = 0; ei < this.fighters.length; ei++) {
                    const o = this.fighters[ei];
                    if (!o.alive || o.id === owner.id || this.isSameTeam(owner, o))
                        continue;
                    if (o.mazeMarkTimer > 0 && o.mazeMarkOwnerId === owner.id) {
                        const d = Math.hypot(o.x - cl.x, o.z - cl.z);
                        if (d < bestD) {
                            bestD = d;
                            enemy = o;
                        }
                    }
                }
            }
            if (!enemy)
                enemy = this.findNearestVisibleEnemy(owner, 14);
            if (enemy) {
                const dx = enemy.x - cl.x;
                const dz = enemy.z - cl.z;
                const d = Math.max(0.01, Math.hypot(dx, dz));
                cl.facing = Math.atan2(dx, dz);
                if (cl.kind === 'maze_entity') {
                    const spd = 8.4;
                    const nx = cl.x + (dx / d) * spd * dt;
                    const nz = cl.z + (dz / d) * spd * dt;
                    if (!this.isBlocked(nx, nz, 0.5, false, owner)) {
                        cl.x = nx;
                        cl.z = nz;
                    }
                    if (d <= 1.25 + enemy.radius) {
                        this.damageFighter(enemy, owner, 1600 * this.getDamageMult(owner), false, false);
                        this.addVfx(cl.x, 0.8, cl.z, 0xfef08a, 2.4, 'explosion', 0.35);
                        cl.life = 0;
                        this.clones.splice(i, 1);
                        continue;
                    }
                }
                else if (cl.kind === 'spider') {
                    if (d > 1.3) {
                        const nx = cl.x + (dx / d) * 7.2 * dt;
                        const nz = cl.z + (dz / d) * 7.2 * dt;
                        if (!this.isBlocked(nx, nz, 0.5, false)) {
                            cl.x = nx;
                            cl.z = nz;
                        }
                    }
                    else {
                        cl.fireTimer -= dt;
                        if (cl.fireTimer <= 0) {
                            cl.fireTimer = 0.85;
                            this.damageFighter(enemy, owner, 550, false, false);
                            enemy.slowTimer = Math.max(enemy.slowTimer, 0.8);
                        }
                    }
                }
                else if (cl.kind === 'hydra_head') {
                    cl.fireTimer -= dt;
                    if (cl.fireTimer <= 0 && d < 11) {
                        cl.fireTimer = 1.1;
                        this.spawnProj(owner, 'normal', dx / d, dz / d, 20, 11, 0.55, 650, false, false, 0x35d674, 0.85, 5, 0, { poisonDps: 200, poisonDur: 2.0 });
                    }
                }
                else {
                    // mirage / tanuki_decoy
                    if (d > 5.5 && cl.kind === 'mirage') {
                        const nx = cl.x + (dx / d) * 5.2 * dt;
                        const nz = cl.z + (dz / d) * 5.2 * dt;
                        if (!this.isBlocked(nx, nz, 0.6, false)) {
                            cl.x = nx;
                            cl.z = nz;
                        }
                    }
                    cl.fireTimer -= dt;
                    if (cl.fireTimer <= 0 && cl.kind === 'mirage') {
                        cl.fireTimer = 1.2;
                        this.spawnProj(owner, 'normal', dx / d, dz / d, 19, 10, 0.5, 550, false, false, 0xd480ff, 0.8, 5, 0);
                    }
                }
            }
        }
    }
    explodeClone(cl) {
        const owner = this.fighters.find((f) => f.id === cl.ownerId) ?? null;
        if (cl.kind === 'white_phantom' || cl.kind === 'maze_entity' || cl.kind === 'broadcast_tower') {
            this.addVfx(cl.x, 0.7, cl.z, cl.color, cl.kind === 'broadcast_tower' ? 3.2 : 2.2, 'ring', 0.35);
            return;
        }
        const explodeDmg = cl.kind === 'maze_door'
            ? 1200 * (owner ? this.getDamageMult(owner) : 1)
            : cl.kind === 'false_speaker'
                ? 1000 * (owner ? this.getDamageMult(owner) : 1)
                : 900;
        const explodeRad = cl.kind === 'maze_door' || cl.kind === 'false_speaker' ? 3.5 : 3.2;
        this.addVfx(cl.x, 0.7, cl.z, cl.color, explodeRad, 'explosion', 0.4);
        const nearby = this.fighterGrid.queryRadius(cl.x, cl.z, explodeRad + 0.6, this.scratchFighters);
        for (let i = 0; i < nearby.length; i++) {
            const f = nearby[i];
            if (!f.alive || (owner && this.isSameTeam(owner, f)))
                continue;
            if (Math.hypot(f.x - cl.x, f.z - cl.z) < explodeRad) {
                this.damageFighter(f, owner, explodeDmg, false, false);
            }
        }
        // Hydra head splits at most once (splitCount === 0 -> 1) and never exceeds 2 total heads per owner
        if (cl.kind === 'hydra_head' && cl.splitCount < 1 && owner && owner.alive) {
            const ownedHeads = this.clones.filter((c) => c.ownerId === owner.id && c.kind === 'hydra_head').length;
            if (ownedHeads < 2) {
                const sx = Math.max(-this.map.halfWidth + 1.5, Math.min(this.map.halfWidth - 1.5, cl.x + 1.1));
                const sz = Math.max(-this.map.halfDepth + 1.5, Math.min(this.map.halfDepth - 1.5, cl.z));
                this.clones.push({
                    id: this.nextId('clone'),
                    ownerId: owner.id,
                    team: owner.team,
                    kind: 'hydra_head',
                    x: sx,
                    z: sz,
                    prevX: sx,
                    prevZ: sz,
                    facing: cl.facing,
                    hp: Math.round(cl.maxHp * 0.55),
                    maxHp: Math.round(cl.maxHp * 0.55),
                    life: 5.5,
                    fireTimer: 0.5,
                    color: cl.color,
                    splitCount: cl.splitCount + 1,
                });
            }
        }
    }
    stepZones(dt) {
        for (let i = this.zones.length - 1; i >= 0; i--) {
            const z = this.zones[i];
            z.life -= dt;
            if (z.life <= 0) {
                if (z.kind === 'lava_warning') {
                    this.zones.push({
                        id: this.nextId('zone'),
                        ownerId: 'env',
                        team: -1,
                        kind: 'lava_erupt',
                        x: z.x,
                        z: z.z,
                        radius: z.radius,
                        life: 0.7,
                        maxLife: 0.7,
                        tickTimer: 0,
                        damage: 1800,
                        color: 0xff4512,
                    });
                    this.addVfx(z.x, 0.4, z.z, 0xff4512, z.radius, 'explosion', 0.5);
                }
                else if (z.kind === 'terror_warn' || z.kind === 'meteor_warn') {
                    const owner = this.fighters.find((f) => f.id === z.ownerId) ?? null;
                    if (z.breaksWalls)
                        this.breakWallsNear(z.x, z.z, z.radius);
                    this.addVfx(z.x, 0.5, z.z, z.color, z.radius, 'explosion', 0.55);
                    const nearby = this.fighterGrid.queryRadius(z.x, z.z, z.radius + 1.2, this.scratchFighters);
                    for (let ti = 0; ti < nearby.length; ti++) {
                        const target = nearby[ti];
                        if (!target.alive || (owner && this.isSameTeam(owner, target)))
                            continue;
                        if (Math.hypot(target.x - z.x, target.z - z.z) <= z.radius + target.radius) {
                            this.damageFighter(target, owner, z.damage, false, Boolean(z.isSuperHit));
                            if (z.fearDur && z.fearDur > 0) {
                                this.applyFear(target, z.x, z.z, z.fearDur);
                            }
                        }
                    }
                    this.damageCoresInRadius(owner, z.x, z.z, z.radius, z.damage);
                }
                this.zones.splice(i, 1);
                continue;
            }
            if (z.kind === 'water_road' ||
                z.kind === 'lava_warning' ||
                z.kind === 'prophecy_warn' ||
                z.kind === 'terror_warn' ||
                z.kind === 'meteor_warn') {
                continue;
            }
            z.tickTimer -= dt;
            if (z.tickTimer <= 0) {
                z.tickTimer =
                    z.kind === 'deep_trap' || z.kind === 'web_snare'
                        ? 0.2
                        : z.kind === 'red_room_zone' || z.kind === 'mini_red_room'
                            ? 1.0
                            : 0.5;
                const owner = this.fighters.find((f) => f.id === z.ownerId) ?? null;
                if (z.kind === 'red_room_zone' || z.kind === 'mini_red_room') {
                    z.curseTickCount = (z.curseTickCount ?? 0) + 1;
                }
                for (const f of this.fighters) {
                    if (!f.alive)
                        continue;
                    const inRad = Math.hypot(f.x - z.x, f.z - z.z) <= z.radius + f.radius;
                    if (!inRad)
                        continue;
                    if (z.kind === 'fortune_shrine') {
                        if (owner && this.isSameTeam(owner, f)) {
                            const h = Math.round(z.heal ?? 420);
                            f.hp = Math.min(f.maxHp, f.hp + h);
                            f.speedBoostTimer = Math.max(f.speedBoostTimer, 0.8);
                            this.addPopup(f.x, 2.0, f.z, `+${h}`, '#6bff8e');
                        }
                        continue;
                    }
                    if (owner && this.isSameTeam(owner, f))
                        continue;
                    if (z.kind === 'deep_trap' || z.kind === 'web_snare') {
                        this.damageFighter(f, owner, z.damage, false, false);
                        f.slowTimer = Math.max(f.slowTimer, 1.8);
                        this.addVfx(z.x, 0.5, z.z, z.color, z.radius, 'explosion', 0.35);
                        z.life = 0; // trap triggers once
                        break;
                    }
                    else if (z.kind === 'red_room_zone' || z.kind === 'mini_red_room') {
                        const roomDmg = z.damage * (owner ? this.getDamageMult(owner) : 1);
                        this.damageFighter(f, owner, roomDmg, false, z.kind === 'red_room_zone', true);
                        if (owner && (z.curseTickCount ?? 0) % 2 === 0) {
                            this.applyRedRoomCurse(f, owner, 0);
                        }
                    }
                    else if (z.kind === 'stone_field') {
                        this.damageFighter(f, owner, z.damage, false, false);
                        f.slowTimer = Math.max(f.slowTimer, 0.7);
                        if (f.petrifyImmunity <= 0 && f.petrifyTimer <= 0) {
                            f.petrifyGauge = Math.min(100, f.petrifyGauge + 20);
                            if (f.petrifyGauge >= 100) {
                                f.petrifyGauge = 0;
                                f.petrifyTimer = 0.8;
                                this.addPopup(f.x, 2.3, f.z, '石化！', '#66ff99', true);
                            }
                        }
                    }
                    else if (z.kind === 'blizzard' || z.kind === 'dream_mist' || z.kind === 'venom_pool') {
                        this.damageFighter(f, owner, z.damage, false, z.kind === 'blizzard');
                        if (z.kind === 'blizzard' || z.kind === 'dream_mist') {
                            f.slowTimer = Math.max(f.slowTimer, 0.9);
                        }
                        if (z.kind === 'dream_mist' && owner) {
                            f.superGauge = Math.max(0, f.superGauge - 4);
                            owner.hp = Math.min(owner.maxHp, owner.hp + Math.round(z.damage * 0.25));
                        }
                    }
                    else if (z.kind === 'serpent_ring') {
                        this.damageFighter(f, owner, z.damage, false, true);
                        this.pullFighterSafely(f, z.x, z.z, 1.1);
                    }
                    else if (z.kind === 'thunder_storm' || z.kind === 'flame_rain') {
                        this.damageFighter(f, owner, z.damage, false, true);
                        if (owner && owner.releaseTimer <= 0) {
                            owner.resonanceGauge = Math.min(100, owner.resonanceGauge + 10 * this.mode.resonanceMult);
                        }
                        this.addVfx(f.x, 1.0, f.z, z.color, 1.8, z.kind === 'thunder_storm' ? 'lightning' : 'explosion', 0.25);
                    }
                    else if (z.kind === 'lava_erupt') {
                        this.damageFighter(f, null, z.damage, false, false);
                        z.tickTimer = 1.0;
                    }
                }
                if (z.kind === 'thunder_storm' || z.kind === 'flame_rain' || z.kind === 'blizzard' || z.kind === 'serpent_ring' || z.kind === 'red_room_zone') {
                    this.damageCoresInRadius(owner, z.x, z.z, z.radius, z.damage);
                }
            }
        }
    }
    stepVolcanicGimmick(dt) {
        this.lavaEventTimer -= dt;
        if (this.lavaEventTimer <= 0) {
            this.lavaEventTimer = 7.5;
            const rx = (Math.random() - 0.5) * (this.map.halfWidth * 1.3);
            const rz = (Math.random() - 0.5) * (this.map.halfDepth * 1.3);
            this.zones.push({
                id: this.nextId('lava'),
                ownerId: 'env',
                team: -1,
                kind: 'lava_warning',
                x: rx,
                z: rz,
                radius: 3.4,
                life: 1.6,
                maxLife: 1.6,
                tickTimer: 0,
                damage: 0,
                color: 0xff3300,
            });
        }
    }
    damageFighter(target, attacker, amount, isNormalHit, isSuperHit, isTick = false) {
        if (!target.alive || target.invulnTimer > 0)
            return;
        // Global damage relief (0.72x) so battles have clear counterplay and avoid sudden 1-2 shot KOs
        let scaled = amount * 0.72;
        // OBSERVER ZERO passive: +15% damage against enemy with max recognition marks
        if (attacker && attacker.weaponId === 'observer_zero' && target.recognitionOwnerId === attacker.id) {
            const maxMarks = attacker.releaseTimer > 0 ? 5 : 3;
            if (target.recognitionMarks >= maxMarks) {
                scaled *= 1.15;
            }
        }
        // Non-stacking damage reduction: always take the single highest DR source
        let bestDr = target.damageReduceTimer > 0 ? 0.35 : 0;
        if (target.weaponId === 'moai') {
            if (target.moaiStatueTimer > 0)
                bestDr = Math.max(bestDr, 0.6);
            if (target.stillTimer >= 1.0)
                bestDr = Math.max(bestDr, Math.min(0.5, Math.floor(target.stillTimer) * 0.1));
            if (target.releaseTimer > 0)
                bestDr = Math.max(bestDr, 0.25);
        }
        if (bestDr > 0)
            scaled *= 1 - bestDr;
        // Anti-instant-burst protection: soften stacked multi-hits exceeding 32% maxHp within 0.45s
        if (!target.isDummy) {
            if (target.burstWindowTimer <= 0) {
                target.burstDmgAccum = 0;
                target.burstWindowTimer = 0.45;
            }
            const burstCap = target.maxHp * 0.32;
            if (target.burstDmgAccum + scaled > burstCap) {
                const room = Math.max(0, burstCap - target.burstDmgAccum);
                const excess = scaled - room;
                scaled = room + excess * 0.55;
            }
            target.burstDmgAccum += scaled;
        }
        const dmg = Math.max(1, Math.round(scaled));
        // Absorb with shield first
        let remaining = dmg;
        if (target.shield > 0) {
            const absorbed = Math.min(target.shield, remaining);
            target.shield -= absorbed;
            remaining -= absorbed;
        }
        target.hp -= remaining;
        target.noCombatTimer = 0;
        target.hitFlash = 0.14;
        target.revealedTimer = 1.0;
        target.disguiseTimer = 0;
        // Record hit telemetry for damage vignette, hit direction arrow, and KO cause banner
        if (!isTick || dmg >= 120) {
            const flashBoost = Math.min(0.48, 0.18 + (dmg / Math.max(1, target.maxHp)) * 1.1);
            target.damageFlashTimer = Math.max(target.damageFlashTimer, flashBoost);
        }
        if (attacker) {
            target.lastHitFromX = attacker.x;
            target.lastHitFromZ = attacker.z;
            target.lastHitDirTimer = 1.1;
            target.lastHitAttackerName = attacker.name;
            const wName = weapons_1.WEAPONS[attacker.weaponId].nameJa;
            target.lastHitSourceJa = isSuperHit
                ? `${wName}（必殺技）`
                : isNormalHit
                    ? `${wName}（通常攻撃）`
                    : isTick
                        ? `${wName}（継続ダメージ）`
                        : `${wName}（スキル/効果）`;
            target.lastHitDmg = dmg;
        }
        else {
            target.lastHitAttackerName = this.modeId === 'last_legend' ? '毒霧ゾーン' : 'ステージ地形';
            target.lastHitSourceJa = '環境ダメージ';
            target.lastHitDmg = dmg;
        }
        if (attacker) {
            attacker.damageDealt += dmg;
            if (isSuperHit && attacker.releaseTimer <= 0) {
                attacker.resonanceGauge = Math.min(100, attacker.resonanceGauge + 12 * this.mode.resonanceMult);
            }
            if (!isTick && (attacker.isPlayer || target.isPlayer)) {
                this.onSfx?.('hit');
            }
        }
        if (!isTick || Math.random() < 0.25) {
            this.addPopup(target.x, 2.0, target.z, `-${dmg}`, target.isPlayer ? '#ff5c5c' : '#ffe36e');
        }
        if (target.hp > 0 && target.weaponId === 'hydra' && !target.hydraRegenUsed && target.hp <= target.maxHp * 0.5) {
            target.hydraRegenUsed = true;
            const heal = Math.round(target.maxHp * 0.12);
            target.hp = Math.min(target.maxHp, target.hp + heal);
            this.addVfx(target.x, 0.7, target.z, 0x22c55e, 2.8, 'heal', 0.4);
            this.addPopup(target.x, 2.3, target.z, `再生 +${heal}`, '#6bff8e');
        }
        if (target.hp <= 0) {
            // Training dummies auto-reset instead of dying permanently
            if (target.isDummy) {
                target.hp = target.maxHp;
                this.addPopup(target.x, 2.5, target.z, 'DUMMY RESET', '#66e0ff', true);
                return;
            }
            // Phoenix REBIRTH passive!
            if (target.weaponId === 'phoenix' && !target.rebirthUsed) {
                target.rebirthUsed = true;
                target.hp = Math.round(target.maxHp * 0.25);
                target.invulnTimer = 1.0;
                this.addVfx(target.x, 0.8, target.z, 0xffaa22, 3.8, 'release', 0.6);
                this.addPopup(target.x, 2.5, target.z, '不死鳥復活！', '#ffaa22', true);
                if (target.isPlayer)
                    this.onSfx?.('release', 'phoenix');
                return;
            }
            target.hp = 0;
            target.shield = 0;
            target.alive = false;
            target.deaths += 1;
            target.respawnTimer = this.mode.respawnSec;
            target.koBannerTimer = Math.max(this.mode.respawnSec, 3.8);
            target.damageFlashTimer = 0.55;
            target.animState = 'ko';
            target.releaseTimer = 0;
            target.pendingMeleeHits = [];
            target.pendingShots = [];
            target.heatStacks = 0;
            // Drop carried Legend Ball
            if (target.carryingBall && this.ball) {
                target.carryingBall = false;
                this.ball.carrierId = null;
            }
            // Drop carried crystals (CRYSTAL HUNT)
            if (this.modeId === 'crystal_hunt' && target.crystals > 0) {
                const dropCount = target.crystals;
                target.crystals = 0;
                for (let c = 0; c < dropCount; c++) {
                    const a = (c / Math.max(1, dropCount)) * Math.PI * 2;
                    this.pickups.push({
                        id: this.nextId('crys'),
                        kind: 'crystal',
                        x: Math.max(-this.map.halfWidth + 2, Math.min(this.map.halfWidth - 2, target.x + Math.cos(a) * 1.4)),
                        z: Math.max(-this.map.halfDepth + 2, Math.min(this.map.halfDepth - 2, target.z + Math.sin(a) * 1.4)),
                        bobPhase: c,
                    });
                }
            }
            // Drop power shards (LAST LEGEND)
            if (this.modeId === 'last_legend') {
                const dropCount = Math.min(4, 1 + Math.floor(target.powerShards / 2));
                for (let c = 0; c < dropCount; c++) {
                    this.pickups.push({
                        id: this.nextId('shard'),
                        kind: 'power_shard',
                        x: target.x + (Math.random() - 0.5) * 2.0,
                        z: target.z + (Math.random() - 0.5) * 2.0,
                        bobPhase: c,
                    });
                }
            }
            if (attacker) {
                attacker.kills += 1;
                if (this.modeId === 'mythic_chaos') {
                    this.teamScore[attacker.team] += 1;
                }
                this.addKillFeed(`${attacker.name} が ${target.name} を撃破！`, attacker.team === 0 ? '#66e0ff' : '#ff7b7b');
            }
            else {
                this.addKillFeed(`${target.name} が戦闘不能になった！`, '#ffaa66');
            }
            this.addVfx(target.x, 1.0, target.z, 0xff5533, 2.8, 'explosion', 0.45);
            if (target.isPlayer || attacker?.isPlayer)
                this.onSfx?.('ko');
        }
    }
    damageDestructible(tile, dmg, attacker) {
        if (tile.destroyed || tile.kind !== 'destructible')
            return;
        tile.hp = (tile.hp ?? 5000) - dmg;
        if (tile.hp <= 0) {
            tile.destroyed = true;
            this.tileGrid.removeTile(tile);
            this.terrainVersion++;
            this.addVfx(tile.x, 0.8, tile.z, tile.tempWallKind === 'black' ? 0xf8fafc : 0xffcc66, 2.2, 'wall_break', 0.4);
            this.onSfx?.('wall_break');
            // WHITE EYES UNKNOWN STRUCTURE: self-destroying own black wall shatters for 1200 AoE shrapnel damage!
            if (tile.tempWallKind === 'black' && attacker && tile.tempOwnerId === attacker.id) {
                const shrapnelRad = 3.6;
                const shrapnelDmg = 1200 * this.getDamageMult(attacker);
                this.addVfx(tile.x, 0.9, tile.z, 0xf8fafc, shrapnelRad, 'explosion', 0.42);
                this.addPopup(tile.x, 2.2, tile.z, '黒壁破片 1200!', '#f8fafc', true);
                const nearby = this.fighterGrid.queryRadius(tile.x, tile.z, shrapnelRad + 1.0, this.scratchFighters);
                for (let i = 0; i < nearby.length; i++) {
                    const other = nearby[i];
                    if (!other.alive || other.id === attacker.id || this.isSameTeam(attacker, other))
                        continue;
                    if (Math.hypot(other.x - tile.x, other.z - tile.z) <= shrapnelRad + other.radius) {
                        this.damageFighter(other, attacker, shrapnelDmg, false, true);
                    }
                }
                this.damageCoresInRadius(attacker, tile.x, tile.z, shrapnelRad, shrapnelDmg);
            }
            if (this.modeId === 'last_legend' && !tile.isTempWall) {
                this.pickups.push({
                    id: this.nextId('shard'),
                    kind: 'power_shard',
                    x: tile.x,
                    z: tile.z,
                    bobPhase: 0,
                });
            }
            if (attacker)
                attacker.superGauge = Math.min(100, attacker.superGauge + 8);
        }
    }
    breakWallsNear(x, z, radius) {
        const nearTiles = this.tileGrid.queryAabb(x - radius - 3, x + radius + 3, z - radius - 3, z + radius + 3, this.scratchTiles);
        for (let i = 0; i < nearTiles.length; i++) {
            const tile = nearTiles[i];
            if (tile.destroyed)
                continue;
            if (tile.kind === 'wall' || tile.kind === 'destructible') {
                if (Math.hypot(tile.x - x, tile.z - z) <= radius + Math.max(tile.w, tile.d) * 0.5) {
                    tile.destroyed = true;
                    this.tileGrid.removeTile(tile);
                    this.terrainVersion++;
                    this.addVfx(tile.x, 0.8, tile.z, 0xffaa44, 2.4, 'wall_break', 0.45);
                    this.onSfx?.('wall_break');
                }
            }
        }
    }
    damageCore(core, dmg, attacker) {
        if (core.hp <= 0)
            return;
        core.hp = Math.max(0, core.hp - Math.round(dmg));
        core.hitFlash = 0.16;
        this.addPopup(core.x, 2.6, core.z, `-${Math.round(dmg)}`, '#66e0ff');
        if (attacker) {
            attacker.damageDealt += Math.round(dmg);
            attacker.superGauge = Math.min(100, attacker.superGauge + 8 * this.mode.superMult);
        }
        if (core.hp <= 0) {
            const winnerTeam = core.team === 0 ? 1 : 0;
            this.finishMatch(winnerTeam === 0, false, winnerTeam === 0 ? '敵の神獣核を破壊した！' : '味方の神獣核が破壊された…');
        }
    }
    damageCoresInRadius(attacker, x, z, radius, dmg) {
        for (const core of this.cores) {
            if (attacker && core.team === attacker.team)
                continue;
            if (Math.hypot(core.x - x, core.z - z) <= radius + core.radius) {
                this.damageCore(core, dmg, attacker);
            }
        }
    }
    applyKnockback(target, dx, dz, force) {
        // MOAI passive (5s stationary), MEGA MOAI release, and statue disguise grant knockback immunity
        if (target.weaponId === 'moai' &&
            (target.stillTimer >= 5.0 || target.releaseTimer > 0 || target.moaiStatueTimer > 0)) {
            return;
        }
        const len = Math.max(0.01, Math.hypot(dx, dz));
        // Smooth decaying knockback velocity (integrated in stepFighter instead of jarring teleport)
        const impulse = Math.min(18, force * 3.8);
        target.kbVx += (dx / len) * impulse;
        target.kbVz += (dz / len) * impulse;
    }
    respawnFighter(f) {
        const teamMembers = this.fighters.filter((x) => x.team === f.team);
        const slot = Math.max(0, teamMembers.indexOf(f));
        const pos = this.getTeamSpawn(f.team, slot, teamMembers.length);
        f.x = pos.x;
        f.z = pos.z;
        f.prevX = pos.x;
        f.prevZ = pos.z;
        f.prevFacing = f.facing;
        f.hp = f.maxHp;
        f.shield = 0;
        f.maxAmmo = weapons_1.WEAPONS[f.weaponId].maxAmmo;
        f.ammo = f.maxAmmo;
        f.alive = true;
        f.invulnTimer = 2.0;
        f.petrifyGauge = 0;
        f.petrifyTimer = 0;
        f.slowTimer = 0;
        f.fearTimer = 0;
        f.poisonTimer = 0;
        f.burnTimer = 0;
        f.copiedWeaponId = null;
        f.copyTimer = 0;
        f.hydraRegenUsed = false;
        f.prophecyMonth = 1;
        f.prophecyHits = 0;
        f.fastProphecyReady = false;
        f.prophecyMarkTimer = 0;
        f.prophecyMarkOwnerId = null;
        f.watcherTimer = 0;
        f.watcherReady = false;
        f.releasePulseTimer = 0;
        f.recognitionMarks = 0;
        f.recognitionOwnerId = null;
        f.recognitionTimer = 0;
        f.noExitHits = 0;
        f.wallPassReady = false;
        f.wallPassSpeedTimer = 0;
        f.mazeMarkTimer = 0;
        f.mazeMarkOwnerId = null;
        f.specialSealTimer = 0;
        f.noRegenTimer = 0;
        f.dangerSignalHits = 0;
        f.dangerSignalReady = false;
        f.curseStage = 0;
        f.curseOwnerId = null;
        f.curseTimer = 0;
        f.cannotCloseReady = false;
        f.stillTimer = 0;
        f.moaiStatueTimer = 0;
        f.kbVx = 0;
        f.kbVz = 0;
        f.burstWindowTimer = 0;
        f.burstDmgAccum = 0;
        f.damageFlashTimer = 0;
        f.lastHitDirTimer = 0;
        f.koBannerTimer = 0;
        f.pendingMeleeHits = [];
        f.pendingShots = [];
        f.animState = 'idle';
    }
    stepModeObjectives(dt) {
        // Pickup collection (crystals & power shards)
        for (let i = this.pickups.length - 1; i >= 0; i--) {
            const p = this.pickups[i];
            p.bobPhase += dt * 3;
            for (const f of this.fighters) {
                if (!f.alive)
                    continue;
                if (Math.hypot(f.x - p.x, f.z - p.z) < f.radius + 0.9) {
                    if (p.kind === 'crystal') {
                        f.crystals += 1;
                        this.addPopup(f.x, 2.2, f.z, '+1 クリスタル', '#d880ff');
                    }
                    else {
                        f.powerShards += 1;
                        f.maxHp += 650;
                        f.hp = Math.min(f.maxHp, f.hp + 1000);
                        this.addPopup(f.x, 2.2, f.z, 'パワーUP!', '#66ffaa');
                    }
                    if (f.isPlayer)
                        this.onSfx?.('pickup');
                    this.pickups.splice(i, 1);
                    break;
                }
            }
        }
        // Core hitflash decay
        for (const c of this.cores) {
            if (c.hitFlash > 0)
                c.hitFlash = Math.max(0, c.hitFlash - dt);
        }
        switch (this.modeId) {
            case 'crystal_hunt': {
                this.crystalSpawnTimer -= dt;
                if (this.crystalSpawnTimer <= 0 && this.pickups.length < 10) {
                    this.crystalSpawnTimer = 6.5;
                    const a = Math.random() * Math.PI * 2;
                    this.pickups.push({
                        id: this.nextId('crys'),
                        kind: 'crystal',
                        x: Math.cos(a) * 1.8,
                        z: Math.sin(a) * 1.8,
                        bobPhase: 0,
                    });
                }
                const t0 = this.getTeamCrystals(0);
                const t1 = this.getTeamCrystals(1);
                this.teamScore = [t0, t1];
                const leader = t0 >= 12 && t0 > t1 ? 0 : t1 >= 12 && t1 > t0 ? 1 : -1;
                if (leader !== -1) {
                    if (this.crystalHoldTeam !== leader) {
                        this.crystalHoldTeam = leader;
                        this.crystalHoldTimer = 16.0;
                        this.showBanner(leader === 0 ? '味方カウントダウン開始！16秒守り切れ！' : '敵チームが12個達成！奪い返せ！', 2.4);
                    }
                    else {
                        this.crystalHoldTimer -= dt;
                        if (this.crystalHoldTimer <= 0) {
                            this.finishMatch(leader === 0, false, leader === 0 ? 'クリスタル防衛成功！' : '敵チームにクリスタルを防衛された…');
                        }
                    }
                }
                else {
                    this.crystalHoldTeam = -1;
                    this.crystalHoldTimer = 0;
                }
                break;
            }
            case 'last_legend': {
                const minR = 4.5;
                this.zoneRadius = Math.max(minR, this.zoneRadius - dt * 0.17);
                for (const f of this.fighters) {
                    if (!f.alive)
                        continue;
                    if (Math.hypot(f.x, f.z) > this.zoneRadius) {
                        this.damageFighter(f, null, 520 * dt, false, false, true);
                    }
                }
                const aliveList = this.fighters.filter((f) => f.alive);
                if (!this.online && !this.getPlayer().alive) {
                    this.finishMatch(false, false, `最終順位 ${aliveList.length + 1}位`);
                }
                else if (aliveList.length <= 1) {
                    this.winnerId = aliveList[0]?.id ?? null;
                    this.finishMatch(this.winnerId === this.getPlayer().id, aliveList.length === 0, '最後の伝説が決定！');
                }
                break;
            }
            case 'legend_ball': {
                this.stepLegendBall(dt);
                break;
            }
            case 'knockout':
            case 'duel': {
                const a0 = this.fighters.filter((f) => f.team === 0 && f.alive).length;
                const a1 = this.fighters.filter((f) => f.team === 1 && f.alive).length;
                if (a0 === 0 || a1 === 0) {
                    const roundWinner = a1 === 0 ? 0 : 1;
                    this.teamScore[roundWinner] += 1;
                    if (this.teamScore[roundWinner] >= 2) {
                        this.finishMatch(roundWinner === 0, false, roundWinner === 0 ? '2ラウンド先取で勝利！' : '敵チームに2ラウンド先取された…');
                    }
                    else {
                        this.showBanner(roundWinner === 0 ? `ラウンド ${this.roundNumber} 勝利！` : `ラウンド ${this.roundNumber} 敗北…`, 2.0);
                        this.roundResetTimer = 2.0;
                    }
                }
                break;
            }
            case 'mythic_chaos': {
                if (this.teamScore[0] >= 20 || this.teamScore[1] >= 20) {
                    const win = this.teamScore[0] >= 20;
                    this.finishMatch(win, false, win ? '20KO達成で勝利！' : '敵チームが20KOを達成した…');
                }
                break;
            }
        }
    }
    stepLegendBall(dt) {
        const b = this.ball;
        if (!b)
            return;
        if (b.carrierId) {
            const carrier = this.fighters.find((f) => f.id === b.carrierId && f.alive);
            if (!carrier) {
                b.carrierId = null;
            }
            else {
                b.x = carrier.x + Math.sin(carrier.facing) * 0.9;
                b.z = carrier.z + Math.cos(carrier.facing) * 0.9;
                b.vx = 0;
                b.vz = 0;
            }
        }
        else {
            b.x += b.vx * dt;
            b.z += b.vz * dt;
            b.vx *= Math.pow(0.18, dt);
            b.vz *= Math.pow(0.18, dt);
            if (b.superKicked && Math.hypot(b.vx, b.vz) > 8) {
                this.breakWallsNear(b.x, b.z, 1.3);
            }
            // Bounce off top/bottom walls
            if (Math.abs(b.z) > this.map.halfDepth - 0.6) {
                b.z = Math.sign(b.z) * (this.map.halfDepth - 0.6);
                b.vz *= -0.75;
            }
            // Check goal nets (centered at z in [-5, 5] at +-halfWidth)
            if (Math.abs(b.x) > this.map.halfWidth - 0.8) {
                if (Math.abs(b.z) < 5.2) {
                    const scoringTeam = b.x > 0 ? 0 : 1;
                    this.teamScore[scoringTeam] += 1;
                    this.onSfx?.('goal');
                    if (this.teamScore[scoringTeam] >= 3) {
                        this.finishMatch(scoringTeam === 0, false, scoringTeam === 0 ? '3ゴール先取で勝利！' : '敵チームに3ゴール許した…');
                    }
                    else {
                        this.showBanner(scoringTeam === 0 ? 'GOAL!! 味方チーム得点！' : '敵チーム得点…！', 2.2);
                        this.resetBall();
                    }
                    return;
                }
                else {
                    b.x = Math.sign(b.x) * (this.map.halfWidth - 0.8);
                    b.vx *= -0.75;
                }
            }
            // Pickup by fighter
            for (const f of this.fighters) {
                if (!f.alive)
                    continue;
                if (Math.hypot(f.x - b.x, f.z - b.z) < f.radius + 0.75) {
                    b.carrierId = f.id;
                    b.lastTouchTeam = f.team;
                    f.carryingBall = true;
                    break;
                }
            }
        }
    }
    resetBall() {
        for (const f of this.fighters)
            f.carryingBall = false;
        this.ball = { x: 0, y: 0.48, z: 0, prevX: 0, prevZ: 0, vx: 0, vz: 0, carrierId: null, lastTouchTeam: -1, superKicked: false };
    }
    startNextRound() {
        this.roundNumber += 1;
        while (this.projectiles.length > 0)
            this.releaseProj(this.projectiles.pop());
        this.zones = [];
        this.clones = [];
        for (const f of this.fighters) {
            this.respawnFighter(f);
        }
        this.showBanner(`ラウンド ${this.roundNumber} 開始！`, 1.8);
    }
    getTeamCrystals(team) {
        let sum = 0;
        for (const f of this.fighters) {
            if (f.team === team && f.alive)
                sum += f.crystals;
        }
        return sum;
    }
    isInBush(x, z) {
        const near = this.tileGrid.queryAabb(x - 0.5, x + 0.5, z - 0.5, z + 0.5, this.scratchTiles);
        for (let i = 0; i < near.length; i++) {
            const t = near[i];
            if (t.destroyed || t.kind !== 'bush')
                continue;
            if (Math.abs(x - t.x) < t.w * 0.5 && Math.abs(z - t.z) < t.d * 0.5)
                return true;
        }
        return false;
    }
    isOnDamageTile(x, z) {
        const near = this.tileGrid.queryAabb(x - 0.5, x + 0.5, z - 0.5, z + 0.5, this.scratchTiles);
        for (let i = 0; i < near.length; i++) {
            const t = near[i];
            if (t.destroyed || t.kind !== 'damage')
                continue;
            if (Math.abs(x - t.x) < t.w * 0.5 && Math.abs(z - t.z) < t.d * 0.5)
                return true;
        }
        return false;
    }
    isOnSpeedTile(f) {
        const near = this.tileGrid.queryAabb(f.x - 0.5, f.x + 0.5, f.z - 0.5, f.z + 0.5, this.scratchTiles);
        for (let i = 0; i < near.length; i++) {
            const t = near[i];
            if (t.destroyed || t.kind !== 'speed')
                continue;
            if (Math.abs(f.x - t.x) < t.w * 0.5 && Math.abs(f.z - t.z) < t.d * 0.5)
                return true;
        }
        return false;
    }
    isOnWaterRoad(f) {
        for (let i = 0; i < this.zones.length; i++) {
            const z = this.zones[i];
            if (z.kind !== 'water_road')
                continue;
            if (Math.hypot(f.x - z.x, f.z - z.z) <= z.radius)
                return true;
        }
        return false;
    }
    updateTransientFx(dt) {
        for (let i = this.popups.length - 1; i >= 0; i--) {
            const pop = this.popups[i];
            pop.life -= dt;
            pop.y += dt * 1.4;
            if (pop.life <= 0) {
                this.popups.splice(i, 1);
                this.releasePopup(pop);
            }
        }
        for (let i = this.vfx.length - 1; i >= 0; i--) {
            const v = this.vfx[i];
            v.life -= dt;
            if (v.life <= 0) {
                this.vfx.splice(i, 1);
                this.releaseVfx(v);
            }
        }
        for (let i = this.killFeed.length - 1; i >= 0; i--) {
            this.killFeed[i].life -= dt;
            if (this.killFeed[i].life <= 0)
                this.killFeed.splice(i, 1);
        }
    }
    finishByTimeout() {
        if (this.modeId === 'soul_break' && this.cores.length === 2) {
            const p0 = this.cores[0].hp;
            const p1 = this.cores[1].hp;
            if (p0 === p1)
                this.finishMatch(false, true, 'タイムアップ — 引き分け！');
            else
                this.finishMatch(p0 > p1, false, p0 > p1 ? 'タイムアップ — 神獣核HP優勢で勝利！' : 'タイムアップ — 神獣核HP劣勢で敗北…');
            return;
        }
        if (this.mode.teamCount === 0) {
            const p = this.getPlayer();
            const sorted = [...this.fighters].sort((a, b) => Number(b.alive) - Number(a.alive) || b.kills - a.kills || b.damageDealt - a.damageDealt);
            const rank = Math.max(1, sorted.findIndex((f) => f.id === p.id) + 1);
            this.winnerId = sorted[0].id;
            this.finishMatch(sorted[0].id === p.id, false, `タイムアップ！（最終順位 ${rank}位）`, rank);
            return;
        }
        if (this.teamScore[0] === this.teamScore[1]) {
            this.finishMatch(false, true, 'タイムアップ — 引き分け！');
        }
        else {
            this.finishMatch(this.teamScore[0] > this.teamScore[1], false, this.teamScore[0] > this.teamScore[1] ? 'タイムアップ — スコア優勢で勝利！' : 'タイムアップ — スコア劣勢で敗北…');
        }
    }
    finishMatch(victory, draw, reasonJa, explicitPlayerRank) {
        if (this.finished)
            return;
        this.finished = true;
        const p = this.getPlayer();
        const ranking = [...this.fighters]
            .sort((a, b) => {
            if (this.mode.teamCount === 0) {
                return Number(b.alive) - Number(a.alive) || b.kills - a.kills || b.damageDealt - a.damageDealt;
            }
            return b.kills - a.kills || b.damageDealt - a.damageDealt;
        })
            .map((f) => ({
            name: f.name,
            team: f.team,
            weaponId: f.weaponId,
            kills: f.kills,
            damage: f.damageDealt,
            isPlayer: f.isPlayer,
        }));
        const computedRank = Math.max(1, ranking.findIndex((row) => row.isPlayer) + 1);
        const playerRank = explicitPlayerRank ?? computedRank;
        // Shards are awarded ONLY when finishing 5th place or higher (1st..5th)
        const shardEligible = playerRank <= 5;
        const shardsEarned = shardEligible ? (victory ? 65 : draw ? 40 : 30) + p.kills * 12 : 0;
        const masteryXpEarned = (victory ? 70 : 40) + p.kills * 18 + Math.floor(p.damageDealt / 1800);
        const unlockedMoaiAchievement = victory && !draw && p.kills >= 1 && p.totalStillSec >= 60 && p.damageDealt > 0;
        this.result = {
            victory,
            draw,
            reasonJa,
            modeId: this.modeId,
            mapId: this.map.id,
            playerWeapon: p.weaponId,
            kills: p.kills,
            deaths: p.deaths,
            damageDealt: p.damageDealt,
            playerRank,
            shardEligible,
            shardsEarned,
            masteryXpEarned,
            newMasteryLevel: 1,
            ranking,
            totalStillSec: Math.round(p.totalStillSec),
            unlockedMoaiAchievement,
        };
    }
}
exports.CombatSim = CombatSim;
