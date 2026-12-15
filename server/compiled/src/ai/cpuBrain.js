"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CpuBrain = void 0;
const weapons_1 = require("../data/weapons");
class CpuBrain {
    mem = new Map();
    indexSeq = 0;
    reset() {
        this.mem.clear();
        this.indexSeq = 0;
    }
    getMem(f) {
        let m = this.mem.get(f.id);
        if (!m) {
            const idx = this.indexSeq++;
            m = {
                strafeDir: idx % 2 === 0 ? 1 : -1,
                strafeTimer: 0.9 + (idx % 5) * 0.2,
                // Stagger initial decision phase across CPUs so 9 CPUs don't think on the same tick
                decisionTimer: (idx % 5) * 0.034,
                cachedTargetId: null,
                cachedGoalX: 0,
                cachedGoalZ: 0,
                hasGoal: false,
                goalIsCore: false,
                detourAngle: 0,
                detourTimer: 0,
                lastTerrainVersion: -1,
                stuckCheckTimer: 0.45,
                lastCheckX: f.x,
                lastCheckZ: f.z,
                desiredMoveX: 0,
                desiredMoveZ: 0,
                desiredAimX: Math.sin(f.facing),
                desiredAimZ: Math.cos(f.facing),
                desiredAimDist: 6,
                wantNormal: false,
                wantSuper: false,
                wantSpecial: false,
                wantRelease: false,
                outInput: {
                    moveX: 0,
                    moveZ: 0,
                    aimX: 1,
                    aimZ: 0,
                    aimDist: 6,
                    aimingNormal: false,
                    aimingSuper: false,
                    fireNormal: false,
                    fireSuper: false,
                    fireSpecial: false,
                    triggerRelease: false,
                },
            };
            this.mem.set(f.id, m);
        }
        return m;
    }
    computeInput(sim, f, difficulty, dt) {
        const m = this.getMem(f);
        const inp = m.outInput;
        inp.moveX = 0;
        inp.moveZ = 0;
        inp.aimingNormal = false;
        inp.aimingSuper = false;
        inp.fireNormal = false;
        inp.fireSuper = false;
        inp.fireSpecial = false;
        inp.triggerRelease = false;
        if (!f.alive || f.petrifyTimer > 0)
            return inp;
        // 1. Staggered tactical decision pass (faster on normal/hard for responsive combat)
        m.strafeTimer -= dt;
        if (m.strafeTimer <= 0) {
            m.strafeTimer = 0.65 + sim.rand() * 0.85;
            m.strafeDir = sim.rand() < 0.5 ? -1 : 1;
        }
        m.decisionTimer -= dt;
        const terrainChanged = m.lastTerrainVersion !== sim.terrainVersion;
        if (m.decisionTimer <= 0 || terrainChanged) {
            const baseInterval = difficulty === 'hard' ? 0.09 : difficulty === 'normal' ? 0.12 : 0.155;
            m.decisionTimer = baseInterval + sim.rand() * 0.03;
            m.lastTerrainVersion = sim.terrainVersion;
            if (terrainChanged)
                m.detourTimer = 0;
            this.runTacticalDecision(sim, f, m, difficulty);
        }
        // 2. Per-tick (30Hz) smooth movement, active projectile dodging, wall avoidance & anti-stuck steering
        let mx = m.desiredMoveX;
        let mz = m.desiredMoveZ;
        // Active projectile dodge (perpendicular sidestep when an enemy shot threatens CPU)
        if (f.moaiStatueTimer <= 0 && f.fearTimer <= 0) {
            const dodgeWeight = difficulty === 'hard' ? 1.15 : difficulty === 'normal' ? 0.72 : 0.25;
            let dodgeX = 0;
            let dodgeZ = 0;
            for (let pi = 0; pi < sim.projectiles.length; pi++) {
                const p = sim.projectiles[pi];
                if (p.team === f.team || p.isFake || p.kind === 'lob')
                    continue;
                const relX = f.x - p.x;
                const relZ = f.z - p.z;
                const distSq = relX * relX + relZ * relZ;
                if (distSq > 100)
                    continue; // > 10m away
                const vSq = p.vx * p.vx + p.vz * p.vz;
                if (vSq < 4)
                    continue;
                const t = (relX * p.vx + relZ * p.vz) / vSq;
                if (t < 0 || t > 0.45)
                    continue;
                const closestX = p.x + p.vx * t;
                const closestZ = p.z + p.vz * t;
                const missX = f.x - closestX;
                const missZ = f.z - closestZ;
                const missD = Math.hypot(missX, missZ);
                const dangerRad = f.radius + p.radius + 0.85;
                if (missD < dangerRad) {
                    const pSpd = Math.sqrt(vSq);
                    // Choose perpendicular side away from projectile line
                    const perpX = -p.vz / pSpd;
                    const perpZ = p.vx / pSpd;
                    const side = missX * perpX + missZ * perpZ >= 0 ? 1 : -1;
                    const urgency = 1 - t / 0.45;
                    dodgeX += perpX * side * urgency;
                    dodgeZ += perpZ * side * urgency;
                }
            }
            if (Math.abs(dodgeX) > 0.01 || Math.abs(dodgeZ) > 0.01) {
                const dLen = Math.max(0.01, Math.hypot(dodgeX, dodgeZ));
                mx = mx * 0.45 + (dodgeX / dLen) * dodgeWeight;
                mz = mz * 0.45 + (dodgeZ / dLen) * dodgeWeight;
            }
        }
        // Shrinking zone emergency override in LAST LEGEND (checked every tick so CPU never lingers outside)
        if (sim.modeId === 'last_legend') {
            const distCenter = Math.hypot(f.x, f.z);
            if (distCenter > sim.zoneRadius - 3.2) {
                const inv = 1 / Math.max(0.01, distCenter);
                mx = -f.x * inv;
                mz = -f.z * inv;
            }
        }
        // Anti-wall-stuck detector
        m.stuckCheckTimer -= dt;
        if (m.stuckCheckTimer <= 0) {
            m.stuckCheckTimer = 0.36;
            const moved = Math.hypot(f.x - m.lastCheckX, f.z - m.lastCheckZ);
            const wantsMove = Math.hypot(mx, mz) > 0.2;
            if (wantsMove && moved < 0.32) {
                m.strafeDir = -m.strafeDir;
                m.detourAngle = m.strafeDir * 1.35;
                m.detourTimer = 0.55;
            }
            m.lastCheckX = f.x;
            m.lastCheckZ = f.z;
        }
        if (m.detourTimer > 0) {
            m.detourTimer -= dt;
            const c = Math.cos(m.detourAngle);
            const s = Math.sin(m.detourAngle);
            const rx = mx * c - mz * s;
            const rz = mx * s + mz * c;
            mx = rx;
            mz = rz;
        }
        // Local obstacle probe with 4 candidate fan angles so CPU slides cleanly around corners
        if (Math.abs(mx) > 0.05 || Math.abs(mz) > 0.05) {
            const probeDist = 1.65;
            if (sim.isBlocked(f.x + mx * probeDist, f.z + mz * probeDist, f.radius, false, f)) {
                const baseAng = Math.atan2(mx, mz);
                const side = m.strafeDir;
                const offsets = [side * 0.7, side * 1.3, -side * 0.7, -side * 1.3, Math.PI * 0.9];
                let found = false;
                for (let i = 0; i < offsets.length; i++) {
                    const a = baseAng + offsets[i];
                    const sx = Math.sin(a);
                    const sz = Math.cos(a);
                    if (!sim.isBlocked(f.x + sx * probeDist, f.z + sz * probeDist, f.radius, false, f)) {
                        mx = sx;
                        mz = sz;
                        m.detourAngle = offsets[i];
                        m.detourTimer = 0.3;
                        found = true;
                        break;
                    }
                }
                if (!found) {
                    mx = -mz * side;
                    mz = mx * side;
                }
            }
        }
        const mlen = Math.hypot(mx, mz);
        if (mlen > 1) {
            mx /= mlen;
            mz /= mlen;
        }
        inp.moveX = mx;
        inp.moveZ = mz;
        inp.aimX = m.desiredAimX;
        inp.aimZ = m.desiredAimZ;
        inp.aimDist = m.desiredAimDist;
        // Emit one-shot action flags requested by the latest decision
        if (m.wantRelease) {
            inp.triggerRelease = true;
            m.wantRelease = false;
        }
        if (m.wantSuper) {
            inp.fireSuper = true;
            m.wantSuper = false;
        }
        else if (m.wantSpecial) {
            inp.fireSpecial = true;
            m.wantSpecial = false;
        }
        else if (m.wantNormal) {
            inp.fireNormal = true;
            m.wantNormal = false;
        }
        return inp;
    }
    runTacticalDecision(sim, f, m, difficulty) {
        const w = weapons_1.WEAPONS[f.weaponId];
        const strafe = m.strafeDir;
        m.wantRelease = f.resonanceGauge >= 100 && f.releaseTimer <= 0;
        m.wantSuper = false;
        m.wantSpecial = false;
        m.wantNormal = false;
        // 1. Find nearest visible enemy (prioritizing nearby fighters via spatial query)
        const targetEnemy = sim.findNearestVisibleEnemy(f, 22);
        const bestEnemyDist = targetEnemy ? Math.hypot(targetEnemy.x - f.x, targetEnemy.z - f.z) : Infinity;
        m.cachedTargetId = targetEnemy ? targetEnemy.id : null;
        // 2. Support check (Zashiki / Kappa prioritize healing wounded allies)
        const isSupport = w.categories.includes('support');
        if (isSupport && sim.mode.teamCount > 0) {
            let woundedAlly = null;
            let lowestRatio = 0.72;
            for (let i = 0; i < sim.fighters.length; i++) {
                const ally = sim.fighters[i];
                if (!ally.alive || ally.id === f.id || !sim.isSameTeam(f, ally))
                    continue;
                const ratio = ally.hp / ally.maxHp;
                const d = Math.hypot(ally.x - f.x, ally.z - f.z);
                if (ratio < lowestRatio && d <= w.normalRange * 1.1) {
                    lowestRatio = ratio;
                    woundedAlly = ally;
                }
            }
            if (woundedAlly) {
                const dx = woundedAlly.x - f.x;
                const dz = woundedAlly.z - f.z;
                const d = Math.max(0.01, Math.hypot(dx, dz));
                m.desiredAimX = dx / d;
                m.desiredAimZ = dz / d;
                m.desiredAimDist = Math.min(w.normalRange, d);
                m.desiredMoveX = d > 4.5 ? dx / d : -dz / d * strafe;
                m.desiredMoveZ = d > 4.5 ? dz / d : dx / d * strafe;
                if (f.weaponId === 'zashiki' && f.specialCooldown <= 0 && d < 5.4) {
                    m.wantSpecial = true;
                }
                else if (f.superGauge >= 100 && d <= w.superRange) {
                    m.wantSuper = true;
                }
                else if (f.ammo >= 1 && f.attackCooldown <= 0 && d <= w.normalRange) {
                    m.wantNormal = true;
                }
                return;
            }
        }
        // 3. Mode-specific objective vector
        let goalX = 0;
        let goalZ = 0;
        let hasGoal = false;
        let goalIsCore = false;
        if (sim.modeId === 'legend_ball' && sim.ball) {
            if (f.carryingBall) {
                const enemyGoalX = f.team === 0 ? sim.map.halfWidth - 1.5 : -sim.map.halfWidth + 1.5;
                goalX = enemyGoalX;
                goalZ = 0;
                hasGoal = true;
                const dGoal = Math.hypot(enemyGoalX - f.x, -f.z);
                if (dGoal < 10.5) {
                    const dx = enemyGoalX - f.x;
                    const dz = -f.z;
                    const len = Math.max(0.001, Math.hypot(dx, dz));
                    m.desiredAimX = dx / len;
                    m.desiredAimZ = dz / len;
                    m.desiredAimDist = dGoal;
                    if (f.superGauge >= 100)
                        m.wantSuper = true;
                    else if (f.ammo >= 1)
                        m.wantNormal = true;
                }
            }
            else {
                goalX = sim.ball.x;
                goalZ = sim.ball.z;
                hasGoal = true;
            }
        }
        else if (sim.modeId === 'crystal_hunt') {
            if (f.crystals >= 5 && f.hp < f.maxHp * 0.5) {
                goalX = f.team === 0 ? -sim.map.halfWidth * 0.65 : sim.map.halfWidth * 0.65;
                goalZ = 0;
                hasGoal = true;
            }
            else if (sim.pickups.length > 0) {
                let bestP = sim.pickups[0];
                let bestPd = Infinity;
                for (let i = 0; i < sim.pickups.length; i++) {
                    const p = sim.pickups[i];
                    const d = Math.hypot(p.x - f.x, p.z - f.z);
                    if (d < bestPd) {
                        bestPd = d;
                        bestP = p;
                    }
                }
                goalX = bestP.x;
                goalZ = bestP.z;
                hasGoal = true;
            }
        }
        else if (sim.modeId === 'soul_break') {
            const enemyCore = sim.cores.find((c) => c.team !== f.team && c.hp > 0);
            if (enemyCore) {
                const dCore = Math.hypot(enemyCore.x - f.x, enemyCore.z - f.z);
                if (!targetEnemy || dCore < bestEnemyDist + 4) {
                    goalX = enemyCore.x;
                    goalZ = enemyCore.z;
                    hasGoal = true;
                    goalIsCore = true;
                    if (dCore < w.normalRange + 1.5) {
                        const dx = enemyCore.x - f.x;
                        const dz = enemyCore.z - f.z;
                        const len = Math.max(0.001, Math.hypot(dx, dz));
                        m.desiredAimX = dx / len;
                        m.desiredAimZ = dz / len;
                        m.desiredAimDist = dCore;
                        if (f.superGauge >= 100)
                            m.wantSuper = true;
                        else if (f.ammo >= 1 && f.attackCooldown <= 0)
                            m.wantNormal = true;
                    }
                }
            }
        }
        else if (sim.modeId === 'last_legend' && sim.pickups.length > 0) {
            let bestP = sim.pickups[0];
            let bestPd = Infinity;
            for (let i = 0; i < sim.pickups.length; i++) {
                const p = sim.pickups[i];
                const d = Math.hypot(p.x - f.x, p.z - f.z);
                if (d < bestPd) {
                    bestPd = d;
                    bestP = p;
                }
            }
            if (bestPd < 11) {
                goalX = bestP.x;
                goalZ = bestP.z;
                hasGoal = true;
            }
        }
        m.cachedGoalX = goalX;
        m.cachedGoalZ = goalZ;
        m.hasGoal = hasGoal;
        m.goalIsCore = goalIsCore;
        // 4. Role-based combat positioning & firing
        const isMelee = w.normalAimShape === 'self_circle' ||
            (w.normalProjSpeed === 0 && w.normalAimShape === 'cone');
        const isThrower = w.normalAimShape === 'parabola' ||
            w.normalAimShape === 'parabola_point' ||
            w.normalAimShape === 'ring_surround';
        const desiredRange = isMelee
            ? Math.max(1.8, w.normalRange * 0.72)
            : Math.max(3.8, w.normalRange * 0.84);
        const fireProb = difficulty === 'hard' ? 0.98 : difficulty === 'normal' ? 0.86 : 0.62;
        const superProb = difficulty === 'hard' ? 0.96 : difficulty === 'normal' ? 0.85 : 0.65;
        const specialProb = difficulty === 'hard' ? 0.72 : difficulty === 'normal' ? 0.52 : 0.32;
        const aimSpread = difficulty === 'hard' ? 0.025 : difficulty === 'normal' ? 0.08 : 0.17;
        const leadFactor = difficulty === 'hard' ? 0.88 : difficulty === 'normal' ? 0.52 : 0.18;
        // Trigger Mythic Release smartly when an enemy is nearby or HP is under pressure
        m.wantRelease =
            f.resonanceGauge >= 100 &&
                f.releaseTimer <= 0 &&
                ((targetEnemy !== null && bestEnemyDist <= 14.5) || f.hp < f.maxHp * 0.65);
        if (targetEnemy && !f.carryingBall) {
            const dx = targetEnemy.x - f.x;
            const dz = targetEnemy.z - f.z;
            const dist = Math.max(0.001, Math.hypot(dx, dz));
            const nx = dx / dist;
            const nz = dz / dist;
            // Velocity-based lead prediction for projectiles & lobbers
            let leadX = targetEnemy.x;
            let leadZ = targetEnemy.z;
            if (w.normalProjSpeed > 0) {
                const tFlight = Math.min(0.55, dist / w.normalProjSpeed);
                leadX += targetEnemy.vx * tFlight * leadFactor;
                leadZ += targetEnemy.vz * tFlight * leadFactor;
            }
            else if (isThrower) {
                leadX += targetEnemy.vx * 0.45 * leadFactor;
                leadZ += targetEnemy.vz * 0.45 * leadFactor;
            }
            const adx = leadX - f.x;
            const adz = leadZ - f.z;
            const baseAng = Math.atan2(adx, adz) + (sim.rand() - 0.5) * aimSpread;
            m.desiredAimX = Math.sin(baseAng);
            m.desiredAimZ = Math.cos(baseAng);
            m.desiredAimDist = Math.min(w.superRange, Math.hypot(adx, adz));
            // Smart HP-aware retreat & distance management (never stand still, avoid reckless low-HP charges)
            const lowHpThreshold = difficulty === 'hard' ? 0.34 : difficulty === 'normal' ? 0.28 : 0.18;
            if (f.hp < f.maxHp * lowHpThreshold) {
                // Kite backward while weaving laterally to regenerate HP
                m.desiredMoveX = -nx * 0.85 - nz * strafe * 0.55;
                m.desiredMoveZ = -nz * 0.85 + nx * strafe * 0.55;
            }
            else if (hasGoal && dist > desiredRange + 3.5) {
                const gdx = goalX - f.x;
                const gdz = goalZ - f.z;
                const glen = Math.max(0.001, Math.hypot(gdx, gdz));
                m.desiredMoveX = gdx / glen;
                m.desiredMoveZ = gdz / glen;
            }
            else if (dist > desiredRange) {
                // Flank diagonally to avoid linear shots while closing distance
                const flank = isMelee ? 0.52 : 0.36;
                m.desiredMoveX = nx * 0.84 - nz * strafe * flank;
                m.desiredMoveZ = nz * 0.84 + nx * strafe * flank;
            }
            else if (!isMelee && dist < desiredRange * 0.66) {
                // Ranged fighters actively kite back out of melee range
                m.desiredMoveX = -nx * 0.78 - nz * strafe * 0.62;
                m.desiredMoveZ = -nz * 0.78 + nx * strafe * 0.62;
            }
            else {
                // Active strafe-weaving at optimal distance
                m.desiredMoveX = -nz * strafe * 0.92 + nx * 0.14;
                m.desiredMoveZ = nx * strafe * 0.92 + nz * 0.14;
            }
            // Only fire when enemy is actually in range (and line-of-sight is clear for non-throwers)
            const hasLos = isThrower || isMelee || sim.hasLineOfSight(f.x, f.z, targetEnemy.x, targetEnemy.z);
            const isNoExit = f.weaponId === 'no_exit';
            const isClock1999 = f.weaponId === 'clock_1999';
            const isWhiteEyes = f.weaponId === 'white_eyes';
            const isObserver = f.weaponId === 'observer_zero';
            const isDeadFreq = f.weaponId === 'dead_frequency';
            const isRedRoom = f.weaponId === 'red_room';
            const isMoai = f.weaponId === 'moai';
            if (f.fearTimer > 0) {
                // Feared CPUs retreat briefly without firing
                m.desiredMoveX = -nx;
                m.desiredMoveZ = -nz;
            }
            else if (f.moaiStatueTimer > 0) {
                // Immobile statue disguise
                m.desiredMoveX = 0;
                m.desiredMoveZ = 0;
            }
            else if (f.superGauge >= 100 &&
                dist <= w.superRange * 0.98 &&
                (hasLos || w.superBreaksWalls || isClock1999 || isWhiteEyes || isObserver || isNoExit || isDeadFreq || isRedRoom || isMoai) &&
                sim.rand() < superProb) {
                m.wantSuper = true;
            }
            else if (f.specialCooldown <= 0 &&
                f.specialSealTimer <= 0 &&
                ((isClock1999 && (f.prophecyMonth < 7 || f.ammo <= 1)) ||
                    (isWhiteEyes && dist > 4.2 && dist <= 11.0) ||
                    (isObserver && dist <= 11.5) ||
                    (isNoExit && dist <= 11.0) ||
                    (isDeadFreq && dist <= 11.0) ||
                    (isRedRoom && !f.cannotCloseReady && dist <= w.normalRange) ||
                    (isMoai && f.hp < f.maxHp * 0.55) ||
                    (!isClock1999 && !isWhiteEyes && !isObserver && !isNoExit && !isDeadFreq && !isRedRoom && !isMoai && dist <= Math.max(w.normalRange * 1.15, 6.2))) &&
                sim.rand() < specialProb) {
                m.wantSpecial = true;
            }
            else if (f.ammo >= 1 && f.attackCooldown <= 0 && dist <= w.normalRange * 1.04 && (hasLos || isNoExit || isDeadFreq) && sim.rand() < fireProb) {
                m.wantNormal = true;
            }
        }
        else if (hasGoal) {
            const gdx = goalX - f.x;
            const gdz = goalZ - f.z;
            const glen = Math.max(0.001, Math.hypot(gdx, gdz));
            m.desiredMoveX = gdx / glen;
            m.desiredMoveZ = gdz / glen;
        }
        else {
            const cdx = -f.x + strafe * 5;
            const cdz = -f.z + strafe * 2.5;
            const clen = Math.max(0.001, Math.hypot(cdx, cdz));
            m.desiredMoveX = cdx / clen;
            m.desiredMoveZ = cdz / clen;
        }
    }
}
exports.CpuBrain = CpuBrain;
