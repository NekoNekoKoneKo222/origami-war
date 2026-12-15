"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CombatSim = void 0;
const weapons_1 = require("../data/weapons");
const maps_1 = require("../data/maps");
const modes_1 = require("../data/modes");
const cpuBrain_1 = require("../ai/cpuBrain");
const CPU_NAMES = [
    'アレス', 'セレーネ', 'カイン', 'フレイヤ', 'ライデン', 'ヴァルキリー', 'ロキ', 'アルテミス', 'ジーク',
];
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
    finished = false;
    result = null;
    // Mode trackers
    teamScore = [0, 0]; // Goals in Legend Ball, Round wins in Knockout/Duel, KOs in Mythic Chaos
    crystalHoldTeam = -1;
    crystalHoldTimer = 0;
    crystalSpawnTimer = 2.0;
    zoneRadius = 32;
    roundNumber = 1;
    roundResetTimer = 0;
    lavaEventTimer = 6.0;
    bannerText = '';
    bannerTimer = 0;
    idSeq = 1;
    cpu = new cpuBrain_1.CpuBrain();
    onSfx;
    playerSkin = 'default';
    constructor(config, playerSkin, onSfx) {
        this.config = config;
        this.playerSkin = playerSkin;
        this.onSfx = onSfx;
        this.modeId = config.modeId;
        this.mode = modes_1.MODES[config.modeId];
        this.map = maps_1.MAPS[config.mapId];
        this.initMatch();
    }
    nextId(prefix) {
        return `${prefix}_${this.idSeq++}`;
    }
    initMatch() {
        this.tiles = this.map.tiles.map((t, i) => ({
            ...t,
            id: `tile_${i}`,
            destroyed: false,
        }));
        this.fighters = [];
        this.projectiles = [];
        this.zones = [];
        this.clones = [];
        this.pickups = [];
        this.cores = [];
        this.ball = null;
        this.popups = [];
        this.vfx = [];
        this.killFeed = [];
        this.cpu.reset();
        this.timeRemaining = this.mode.maxTimeSec;
        this.elapsed = 0;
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
            formState: 0,
            comboCounter: 0,
            heatStacks: 0,
            chargeMeters: 0,
            rebirthUsed: false,
            hydraRegenUsed: false,
            inBush: false,
            revealedTimer: 0,
            animState: 'idle',
            animTimer: 0,
            hitFlash: 0,
            pendingMeleeHits: [],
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
            aimingKind: 'none',
            aimDirX: 1,
            aimDirZ: 0,
            aimDist: w.normalRange,
        };
    }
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
        for (const other of this.fighters) {
            if (!other.alive || other.id === f.id || this.isSameTeam(f, other))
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
        if (this.popups.length > 32)
            this.popups.shift();
        this.popups.push({ id: this.idSeq++, x, y, z, text, color, life: 0.85, maxLife: 0.85, big });
    }
    addVfx(x, y, z, color, radius, kind, maxLife = 0.35, angle = 0) {
        if (this.vfx.length > 48)
            this.vfx.shift();
        this.vfx.push({ id: this.idSeq++, x, y, z, color, radius, kind, angle, life: maxLife, maxLife });
    }
    isBlocked(x, z, r, ignoreWater) {
        if (Math.abs(x) > this.map.halfWidth - r || Math.abs(z) > this.map.halfDepth - r)
            return true;
        for (const t of this.tiles) {
            if (t.destroyed)
                continue;
            if (t.kind === 'wall' || t.kind === 'destructible' || (t.kind === 'water' && !ignoreWater)) {
                const hw = t.w / 2 + r;
                const hd = t.d / 2 + r;
                if (Math.abs(x - t.x) < hw && Math.abs(z - t.z) < hd)
                    return true;
            }
        }
        return false;
    }
    step(dt, playerInput, humanInputs) {
        if (this.finished)
            return;
        this.elapsed += dt;
        this.timeRemaining = Math.max(0, this.timeRemaining - dt);
        if (this.bannerTimer > 0)
            this.bannerTimer = Math.max(0, this.bannerTimer - dt);
        // Round transition delay (Knockout / Duel)
        if (this.roundResetTimer > 0) {
            this.roundResetTimer -= dt;
            if (this.roundResetTimer <= 0) {
                this.startNextRound();
            }
            this.updateTransientFx(dt);
            return;
        }
        // Step fighters
        for (const f of this.fighters) {
            const inp = humanInputs?.get(f.id) ?? (f.isPlayer ? playerInput : this.cpu.computeInput(this, f, this.config.difficulty, dt));
            this.stepFighter(f, inp, dt);
        }
        // Step clones
        this.stepClones(dt);
        // Step projectiles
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
    }
    stepFighter(f, inp, dt) {
        const w = weapons_1.WEAPONS[f.weaponId];
        // Respawn countdown
        if (!f.alive) {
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
            if (f.petrifyTimer > 0)
                f.petrifyTimer = Math.max(0, f.petrifyTimer - dt);
            if (f.poisonTimer > 0) {
                f.poisonTimer = Math.max(0, f.poisonTimer - dt);
                this.damageFighter(f, this.getPlayer(), f.poisonDps * dt, false, false, true);
            }
            if (f.burnTimer > 0) {
                f.burnTimer = Math.max(0, f.burnTimer - dt);
                this.damageFighter(f, this.getPlayer(), f.burnDps * dt, false, false, true);
            }
            if (f.noCombatTimer >= 4.0 && f.hp < f.maxHp) {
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
        if (f.speedBoostTimer > 0)
            f.speedBoostTimer = Math.max(0, f.speedBoostTimer - dt);
        if (f.revealedTimer > 0)
            f.revealedTimer = Math.max(0, f.revealedTimer - dt);
        if (f.hitFlash > 0)
            f.hitFlash = Math.max(0, f.hitFlash - dt);
        if (f.animTimer > 0)
            f.animTimer = Math.max(0, f.animTimer - dt);
        if (f.petrifyImmunity > 0)
            f.petrifyImmunity = Math.max(0, f.petrifyImmunity - dt);
        if (f.damageReduceTimer > 0)
            f.damageReduceTimer = Math.max(0, f.damageReduceTimer - dt);
        if (f.disguiseTimer > 0)
            f.disguiseTimer = Math.max(0, f.disguiseTimer - dt);
        if (f.petrifyGauge > 0 && f.petrifyTimer <= 0) {
            f.petrifyGauge = Math.max(0, f.petrifyGauge - 12 * dt);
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
        // Mythic Release countdown
        if (f.releaseTimer > 0) {
            f.releaseTimer = Math.max(0, f.releaseTimer - dt);
            // Leviathan release passively leaves water road behind
            if (f.weaponId === 'leviathan' && Math.random() < dt * 2.5) {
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
            if (f.weaponId === 'kraken' && Math.random() < dt * 1.25) {
                const near = this.findNearestVisibleEnemy(f, 4.4);
                if (near) {
                    this.damageFighter(near, f, 550, false, false);
                    near.slowTimer = Math.max(near.slowTimer, 0.9);
                    this.addVfx(near.x, 0.5, near.z, 0x19d4c6, 1.5, 'ring', 0.25);
                }
            }
        }
        // Ammo auto-reload (reloadTime = seconds per 1 ammo slot)
        if (f.ammo < f.maxAmmo) {
            const reloadSpeed = f.releaseTimer > 0 ? 1.2 : 1.0;
            f.reloadTimer += dt * reloadSpeed;
            if (f.reloadTimer >= w.reloadTime) {
                f.reloadTimer -= w.reloadTime;
                f.ammo = Math.min(f.maxAmmo, f.ammo + 1);
            }
        }
        else {
            f.reloadTimer = 0;
        }
        // Natural HP Regeneration when out of combat for 3.5s (10%/s, prevents stall/excessive regen)
        f.noCombatTimer += dt;
        if (f.noCombatTimer >= 4.0 && f.heatStacks > 0) {
            f.heatStacks = Math.max(0, f.heatStacks - dt * 1.2);
        }
        if (f.noCombatTimer >= 3.5 && f.hp < f.maxHp) {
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
        // Store live aim preview for renderer
        f.aimingKind = inp.aimingSuper ? 'super' : inp.aimingNormal ? 'normal' : 'none';
        f.aimDirX = inp.aimX;
        f.aimDirZ = inp.aimZ;
        f.aimDist = inp.aimDist;
        // Trigger Mythic Release (E)
        if (inp.triggerRelease && f.resonanceGauge >= 100 && f.releaseTimer <= 0) {
            f.resonanceGauge = 0;
            f.releaseTimer = 15.0;
            f.hp = Math.min(f.maxHp, f.hp + f.maxHp * 0.1);
            this.addVfx(f.x, 0.4, f.z, w.accentHex, 4.2, 'release', 0.65);
            this.addPopup(f.x, 2.5, f.z, '神獣解放！', w.color, true);
            if (f.isPlayer)
                this.onSfx?.('release', f.weaponId);
        }
        // Movement & Dash
        let mx = 0;
        let mz = 0;
        let ignoreWater = false;
        if (f.dashTimer > 0) {
            f.dashTimer = Math.max(0, f.dashTimer - dt);
            mx = f.dashVx;
            mz = f.dashVz;
            ignoreWater = f.dashIgnoresWater;
            if (f.dashBreaksWalls) {
                this.breakWallsNear(f.x, f.z, 1.8);
            }
            // Check dash collision with enemies (hits each enemy at most ONCE per dash!)
            if (f.dashDamage > 0) {
                for (const other of this.fighters) {
                    if (!other.alive || other.id === f.id || this.isSameTeam(f, other))
                        continue;
                    if (f.dashHitIds.includes(other.id))
                        continue;
                    if (Math.hypot(other.x - f.x, other.z - f.z) < f.radius + other.radius + 0.6) {
                        f.dashHitIds.push(other.id);
                        this.damageFighter(other, f, f.dashDamage, false, true);
                    }
                }
            }
        }
        else {
            let speed = w.moveSpeed;
            if (f.releaseTimer > 0) {
                speed *= f.weaponId === 'phoenix' || f.weaponId === 'thunderbird' ? 1.24 : 1.12;
            }
            if (f.speedBoostTimer > 0)
                speed *= 1.3;
            if (f.slowTimer > 0)
                speed *= f.weaponId === 'behemoth' ? 0.85 : 0.64;
            if (this.isOnSpeedTile(f))
                speed *= 1.32;
            if (f.weaponId === 'leviathan' && this.isOnWaterRoad(f))
                speed *= 1.35;
            if (f.weaponId === 'fenrir') {
                const wounded = this.fighters.some((o) => o.alive && !this.isSameTeam(f, o) && o.hp <= o.maxHp * 0.5 && Math.hypot(o.x - f.x, o.z - f.z) < 11);
                if (wounded)
                    speed *= 1.15;
            }
            mx = inp.moveX * speed;
            mz = inp.moveZ * speed;
        }
        const oldX = f.x;
        const oldZ = f.z;
        const nx = f.x + mx * dt;
        const nz = f.z + mz * dt;
        if (!this.isBlocked(nx, f.z, f.radius, ignoreWater))
            f.x = nx;
        if (!this.isBlocked(f.x, nz, f.radius, ignoreWater))
            f.z = nz;
        const movedDist = Math.hypot(f.x - oldX, f.z - oldZ);
        f.vx = (f.x - oldX) / Math.max(0.001, dt);
        f.vz = (f.z - oldZ) / Math.max(0.001, dt);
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
        // Fire actions
        if (inp.fireSuper && f.superGauge >= 100) {
            this.executeSuper(f, inp.aimX, inp.aimZ, inp.aimDist);
        }
        else if (inp.fireSpecial && f.specialCooldown <= 0) {
            this.executeSpecial(f, inp.aimX, inp.aimZ);
        }
        else if (inp.fireNormal && f.ammo >= 1 && f.attackCooldown <= 0) {
            this.executeNormalAttack(f, inp.aimX, inp.aimZ, inp.aimDist);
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
        const w = weapons_1.WEAPONS[f.weaponId];
        f.ammo = Math.max(0, f.ammo - 1);
        f.attackCooldown = w.normalCooldown;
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
        const effRange = (0, weapons_1.getEffectiveNormalRange)(f.weaponId, rel);
        const effHalfAngle = (0, weapons_1.getEffectiveNormalHalfAngle)(f.weaponId, rel);
        const lobDist = Math.min(effRange, Math.max(2.0, aimDist));
        if (f.isPlayer)
            this.onSfx?.('attack', f.weaponId);
        switch (f.weaponId) {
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
                        // Pull slightly toward ring center
                        const px = tx - other.x;
                        const pz = tz - other.z;
                        const plen = Math.max(0.01, Math.hypot(px, pz));
                        const nx = other.x + (px / plen) * 1.1;
                        const nz = other.z + (pz / plen) * 1.1;
                        if (!this.isBlocked(nx, nz, other.radius, false)) {
                            other.x = nx;
                            other.z = nz;
                        }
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
                    this.clones.push({
                        id: this.nextId('clone'),
                        ownerId: f.id,
                        team: f.team,
                        kind: 'mirage',
                        x: f.x + dirX * 1.8 + (c - (cloneCount - 1) / 2) * 1.6,
                        z: f.z + dirZ * 1.8,
                        facing: f.facing,
                        hp: 2600,
                        maxHp: 2600,
                        life: 9.0,
                        fireTimer: 0.5,
                        color: w.accentHex,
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
                        const px = f.x - other.x;
                        const pz = f.z - other.z;
                        const plen = Math.max(0.01, Math.hypot(px, pz));
                        const nx = other.x + (px / plen) * 3.4;
                        const nz = other.z + (pz / plen) * 3.4;
                        if (!this.isBlocked(nx, nz, other.radius, false)) {
                            other.x = nx;
                            other.z = nz;
                        }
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
                    this.clones.push({
                        id: this.nextId('clone'),
                        ownerId: f.id,
                        team: f.team,
                        kind: 'spider',
                        x: tx + (c === 0 ? -1.2 : 1.2),
                        z: tz,
                        facing: f.facing,
                        hp: 2000,
                        maxHp: 2000,
                        life: 8.5,
                        fireTimer: 0.3,
                        color: w.accentHex,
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
                            const nx = other.x - (dx / Math.max(0.01, d)) * 2.6;
                            const nz = other.z - (dz / Math.max(0.01, d)) * 2.6;
                            if (!this.isBlocked(nx, nz, other.radius, false)) {
                                other.x = nx;
                                other.z = nz;
                            }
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
                    facing: f.facing,
                    hp: rel ? 3800 : 3000,
                    maxHp: rel ? 3800 : 3000,
                    life: 11.0,
                    fireTimer: 0.4,
                    color: w.accentHex,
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
                    this.clones.push({
                        id: this.nextId('clone'),
                        ownerId: f.id,
                        team: f.team,
                        kind: 'tanuki_decoy',
                        x: f.x + (c === 0 ? -1.8 : 1.8),
                        z: f.z,
                        facing: f.facing,
                        hp: 1800,
                        maxHp: 1800,
                        life: 7.0,
                        fireTimer: 99,
                        color: w.accentHex,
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
                    f.x = tx;
                    f.z = tz;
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
                        facing: f.facing,
                        hp: 2000,
                        maxHp: 2000,
                        life: 7.0,
                        fireTimer: 0.7,
                        color: w.accentHex,
                    });
                    const bx = f.x + dirX * 4.5;
                    const bz = f.z + dirZ * 4.5;
                    if (!this.isBlocked(bx, bz, f.radius, false)) {
                        f.x = bx;
                        f.z = bz;
                    }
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
                    facing: f.facing,
                    hp: 1800,
                    maxHp: 1800,
                    life: 6.5,
                    fireTimer: 99,
                    color: w.accentHex,
                });
                this.blinkStep(f, dirX, dirZ, 4.5, false);
                f.disguiseTimer = 3.5;
                f.speedBoostTimer = Math.max(f.speedBoostTimer, 1.5);
                this.addVfx(f.x, 0.7, f.z, w.glowHex, 2.2, 'ring', 0.35);
                this.addPopup(f.x, 2.2, f.z, '木の葉擬態！', w.color);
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
    }
    performConeHit(attacker, angle, range, halfCone, damage, superGain, knockback) {
        const dirX = Math.sin(angle);
        const dirZ = Math.cos(angle);
        let hitAny = false;
        for (const target of this.fighters) {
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
        for (const tile of this.tiles) {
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
        this.projectiles.push({
            id: this.nextId('proj'),
            ownerId: owner.id,
            team: owner.team,
            weaponId: owner.weaponId,
            kind,
            x: owner.x + dirX * startOffset,
            y: 0.9,
            z: owner.z + dirZ * startOffset,
            vx: dirX * speed,
            vz: dirZ * speed,
            startX: owner.x,
            startZ: owner.z,
            targetX: owner.x + dirX * range,
            targetZ: owner.z + dirZ * range,
            radius,
            damage,
            life: maxLife,
            maxLife,
            pierce,
            breaksWalls,
            returning: false,
            hitIds: [],
            returnHitIds: [],
            color,
            scale,
            superCharge,
            resonanceCharge,
            fromRelease: owner.releaseTimer > 0,
            ...extras,
        });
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
                p.y = 0.5 + Math.sin(prog * Math.PI) * 4.2;
                if (p.life <= 0) {
                    const owner = this.fighters.find((f) => f.id === p.ownerId) ?? null;
                    const rad = p.lobRadius ?? p.radius;
                    this.addVfx(p.targetX, 0.4, p.targetZ, p.color, rad, 'explosion', 0.4);
                    if (p.breaksWalls)
                        this.breakWallsNear(p.targetX, p.targetZ, rad);
                    for (const target of this.fighters) {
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
                        const isSuper = p.resonanceCharge > 0;
                        this.damageFighter(target, owner, p.damage, !isSuper, isSuper);
                        if (owner) {
                            if (p.superCharge > 0)
                                owner.superGauge = Math.min(100, owner.superGauge + p.superCharge);
                            if (p.resonanceCharge > 0 && owner.releaseTimer <= 0) {
                                owner.resonanceGauge = Math.min(100, owner.resonanceGauge + p.resonanceCharge);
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
                }
                continue;
            }
            // Curved projectiles (NEKOMATA)
            if (p.kind === 'curve') {
                const prog = Math.max(0, Math.min(1, 1 - p.life / p.maxLife));
                const dx = p.targetX - p.startX;
                const dz = p.targetZ - p.startZ;
                const dist = Math.max(0.01, Math.hypot(dx, dz));
                const perpX = (-dz / dist) * (p.curveSide ?? 1);
                const perpZ = (dx / dist) * (p.curveSide ?? 1);
                const bend = Math.sin(prog * Math.PI) * (dist * 0.28);
                p.x = p.startX + dx * prog + perpX * bend;
                p.z = p.startZ + dz * prog + perpZ * bend;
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
                        continue;
                    }
                    const dx = owner.x - p.x;
                    const dz = owner.z - p.z;
                    const d = Math.hypot(dx, dz);
                    if (d < 1.2) {
                        this.projectiles.splice(i, 1);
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
                continue;
            }
            // Tile collisions (water does NOT block projectiles!)
            let hitWall = false;
            for (const tile of this.tiles) {
                if (tile.destroyed)
                    continue;
                if (tile.kind === 'wall' || tile.kind === 'destructible') {
                    if (Math.abs(p.x - tile.x) < tile.w / 2 + p.radius * 0.5 && Math.abs(p.z - tile.z) < tile.d / 2 + p.radius * 0.5) {
                        if (p.breaksWalls) {
                            tile.destroyed = true;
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
                this.addVfx(p.x, 0.8, p.z, p.color, 1.1, 'ring', 0.2);
                this.projectiles.splice(i, 1);
                continue;
            }
            // Fighter hits
            const owner = this.fighters.find((f) => f.id === p.ownerId) ?? null;
            let remove = false;
            for (const target of this.fighters) {
                if (!target.alive || target.id === p.ownerId)
                    continue;
                if (owner && this.isSameTeam(owner, target)) {
                    if (p.healAllies && !p.hitIds.includes(target.id) && Math.hypot(target.x - p.x, target.z - p.z) <= p.radius + target.radius) {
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
                if (Math.hypot(target.x - p.x, target.z - p.z) <= p.radius + target.radius) {
                    checkList.push(target.id);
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
            // Hit clones (TRICKSTER passive explosion!)
            for (let ci = this.clones.length - 1; ci >= 0; ci--) {
                const cl = this.clones[ci];
                if (cl.team === p.team)
                    continue;
                if (Math.hypot(cl.x - p.x, cl.z - p.z) <= p.radius + 0.8) {
                    cl.hp -= p.damage;
                    if (cl.hp <= 0) {
                        this.explodeClone(cl);
                        this.clones.splice(ci, 1);
                    }
                    if (!p.pierce)
                        remove = true;
                    break;
                }
            }
            // Hit enemy team cores (SOUL BREAK)
            for (const core of this.cores) {
                if (core.team === p.team || core.hp <= 0)
                    continue;
                if (Math.hypot(core.x - p.x, core.z - p.z) <= p.radius + core.radius) {
                    this.damageCore(core, p.damage, owner);
                    if (!p.pierce) {
                        remove = true;
                        break;
                    }
                }
            }
            if (remove) {
                this.projectiles.splice(i, 1);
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
                this.clones.splice(i, 1);
                continue;
            }
            const owner = this.fighters.find((f) => f.id === cl.ownerId);
            if (!owner)
                continue;
            const enemy = this.findNearestVisibleEnemy(owner, 14);
            if (enemy) {
                const dx = enemy.x - cl.x;
                const dz = enemy.z - cl.z;
                const d = Math.max(0.01, Math.hypot(dx, dz));
                cl.facing = Math.atan2(dx, dz);
                if (cl.kind === 'spider') {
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
        this.addVfx(cl.x, 0.7, cl.z, cl.color, 3.0, 'explosion', 0.4);
        for (const f of this.fighters) {
            if (!f.alive || (owner && this.isSameTeam(owner, f)))
                continue;
            if (Math.hypot(f.x - cl.x, f.z - cl.z) < 3.2) {
                this.damageFighter(f, owner, 900, false, false);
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
                this.zones.splice(i, 1);
                continue;
            }
            if (z.kind === 'water_road' || z.kind === 'lava_warning')
                continue;
            z.tickTimer -= dt;
            if (z.tickTimer <= 0) {
                z.tickTimer = z.kind === 'deep_trap' || z.kind === 'web_snare' ? 0.2 : 0.5;
                const owner = this.fighters.find((f) => f.id === z.ownerId) ?? null;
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
                        const px = z.x - f.x;
                        const pz = z.z - f.z;
                        const plen = Math.max(0.01, Math.hypot(px, pz));
                        const nx = f.x + (px / plen) * 1.1;
                        const nz = f.z + (pz / plen) * 1.1;
                        if (!this.isBlocked(nx, nz, f.radius, false)) {
                            f.x = nx;
                            f.z = nz;
                        }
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
                if (z.kind === 'thunder_storm' || z.kind === 'flame_rain' || z.kind === 'blizzard' || z.kind === 'serpent_ring') {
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
    damageFighter(target, attacker, amount, _isNormalHit, isSuperHit, isTick = false) {
        if (!target.alive || target.invulnTimer > 0)
            return;
        let scaled = amount;
        if (target.damageReduceTimer > 0)
            scaled *= 0.65;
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
            target.animState = 'ko';
            target.releaseTimer = 0;
            target.pendingMeleeHits = [];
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
            this.addVfx(tile.x, 0.8, tile.z, 0xffcc66, 2.2, 'wall_break', 0.4);
            this.onSfx?.('wall_break');
            if (this.modeId === 'last_legend') {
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
        for (const tile of this.tiles) {
            if (tile.destroyed)
                continue;
            if (tile.kind === 'wall' || tile.kind === 'destructible') {
                if (Math.hypot(tile.x - x, tile.z - z) <= radius + Math.max(tile.w, tile.d) * 0.5) {
                    tile.destroyed = true;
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
        const len = Math.max(0.01, Math.hypot(dx, dz));
        const nx = target.x + (dx / len) * force * 0.35;
        const nz = target.z + (dz / len) * force * 0.35;
        if (!this.isBlocked(nx, nz, target.radius, false)) {
            target.x = nx;
            target.z = nz;
        }
    }
    respawnFighter(f) {
        const teamMembers = this.fighters.filter((x) => x.team === f.team);
        const slot = Math.max(0, teamMembers.indexOf(f));
        const pos = this.getTeamSpawn(f.team, slot, teamMembers.length);
        f.x = pos.x;
        f.z = pos.z;
        f.hp = f.maxHp;
        f.shield = 0;
        f.ammo = f.maxAmmo;
        f.alive = true;
        f.invulnTimer = 2.0;
        f.petrifyGauge = 0;
        f.petrifyTimer = 0;
        f.slowTimer = 0;
        f.poisonTimer = 0;
        f.burnTimer = 0;
        f.hydraRegenUsed = false;
        f.pendingMeleeHits = [];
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
                const leader = t0 >= 10 && t0 > t1 ? 0 : t1 >= 10 && t1 > t0 ? 1 : -1;
                if (leader !== -1) {
                    if (this.crystalHoldTeam !== leader) {
                        this.crystalHoldTeam = leader;
                        this.crystalHoldTimer = 15.0;
                        this.showBanner(leader === 0 ? '味方カウントダウン開始！15秒守り切れ！' : '敵チームが10個達成！奪い返せ！', 2.4);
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
                this.zoneRadius = Math.max(minR, this.zoneRadius - dt * 0.24);
                for (const f of this.fighters) {
                    if (!f.alive)
                        continue;
                    if (Math.hypot(f.x, f.z) > this.zoneRadius) {
                        this.damageFighter(f, null, 850 * dt, false, false, true);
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
                if (this.teamScore[0] >= 15 || this.teamScore[1] >= 15) {
                    const win = this.teamScore[0] >= 15;
                    this.finishMatch(win, false, win ? '15KO達成で勝利！' : '敵チームが15KOを達成した…');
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
                    if (this.teamScore[scoringTeam] >= 2) {
                        this.finishMatch(scoringTeam === 0, false, scoringTeam === 0 ? '2ゴール先取で勝利！' : '敵チームに2ゴール許した…');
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
        this.ball = { x: 0, y: 0.48, z: 0, vx: 0, vz: 0, carrierId: null, lastTouchTeam: -1, superKicked: false };
    }
    startNextRound() {
        this.roundNumber += 1;
        this.projectiles = [];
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
        for (const t of this.tiles) {
            if (t.destroyed || t.kind !== 'bush')
                continue;
            if (Math.abs(x - t.x) < t.w / 2 && Math.abs(z - t.z) < t.d / 2)
                return true;
        }
        return false;
    }
    isOnDamageTile(x, z) {
        for (const t of this.tiles) {
            if (t.destroyed || t.kind !== 'damage')
                continue;
            if (Math.abs(x - t.x) < t.w / 2 && Math.abs(z - t.z) < t.d / 2)
                return true;
        }
        return false;
    }
    isOnSpeedTile(f) {
        for (const t of this.tiles) {
            if (t.destroyed || t.kind !== 'speed')
                continue;
            if (Math.abs(f.x - t.x) < t.w / 2 && Math.abs(f.z - t.z) < t.d / 2)
                return true;
        }
        return false;
    }
    isOnWaterRoad(f) {
        for (const z of this.zones) {
            if (z.kind !== 'water_road')
                continue;
            if (Math.hypot(f.x - z.x, f.z - z.z) <= z.radius)
                return true;
        }
        return false;
    }
    updateTransientFx(dt) {
        for (let i = this.popups.length - 1; i >= 0; i--) {
            this.popups[i].life -= dt;
            this.popups[i].y += dt * 1.4;
            if (this.popups[i].life <= 0)
                this.popups.splice(i, 1);
        }
        for (let i = this.vfx.length - 1; i >= 0; i--) {
            this.vfx[i].life -= dt;
            if (this.vfx[i].life <= 0)
                this.vfx.splice(i, 1);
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
            const sorted = [...this.fighters].sort((a, b) => Number(b.alive) - Number(a.alive) || b.kills - a.kills);
            this.winnerId = sorted[0].id;
            this.finishMatch(sorted[0].id === p.id, false, 'タイムアップ！');
            return;
        }
        if (this.teamScore[0] === this.teamScore[1]) {
            this.finishMatch(false, true, 'タイムアップ — 引き分け！');
        }
        else {
            this.finishMatch(this.teamScore[0] > this.teamScore[1], false, this.teamScore[0] > this.teamScore[1] ? 'タイムアップ — スコア優勢で勝利！' : 'タイムアップ — スコア劣勢で敗北…');
        }
    }
    finishMatch(victory, draw, reasonJa) {
        if (this.finished)
            return;
        this.finished = true;
        const p = this.getPlayer();
        const shardsEarned = (victory ? 65 : draw ? 40 : 30) + p.kills * 12;
        const masteryXpEarned = (victory ? 70 : 40) + p.kills * 18 + Math.floor(p.damageDealt / 1800);
        const ranking = [...this.fighters]
            .sort((a, b) => b.kills - a.kills || b.damageDealt - a.damageDealt)
            .map((f) => ({
            name: f.name,
            team: f.team,
            weaponId: f.weaponId,
            kills: f.kills,
            damage: f.damageDealt,
            isPlayer: f.isPlayer,
        }));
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
            shardsEarned,
            masteryXpEarned,
            newMasteryLevel: 1,
            ranking,
        };
    }
}
exports.CombatSim = CombatSim;
