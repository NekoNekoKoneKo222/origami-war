"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CpuBrain = void 0;
const weapons_1 = require("../data/weapons");
class CpuBrain {
    strafeDir = new Map();
    thinkTimers = new Map();
    reset() {
        this.strafeDir.clear();
        this.thinkTimers.clear();
    }
    computeInput(sim, f, difficulty, dt) {
        const inp = {
            moveX: 0,
            moveZ: 0,
            aimX: Math.sin(f.facing),
            aimZ: Math.cos(f.facing),
            aimDist: 6,
            aimingNormal: false,
            aimingSuper: false,
            fireNormal: false,
            fireSuper: false,
            fireSpecial: false,
            triggerRelease: false,
        };
        if (!f.alive || f.petrifyTimer > 0)
            return inp;
        const w = weapons_1.WEAPONS[f.weaponId];
        let t = (this.thinkTimers.get(f.id) ?? 0) - dt;
        if (t <= 0) {
            t = 0.9 + Math.random() * 1.1;
            this.strafeDir.set(f.id, Math.random() < 0.5 ? -1 : 1);
        }
        this.thinkTimers.set(f.id, t);
        const strafe = this.strafeDir.get(f.id) ?? 1;
        // Trigger Mythic Release eagerly when ready
        if (f.resonanceGauge >= 100 && f.releaseTimer <= 0) {
            inp.triggerRelease = true;
        }
        // 1. Check shrinking zone in LAST LEGEND
        if (sim.modeId === 'last_legend') {
            const distCenter = Math.hypot(f.x, f.z);
            if (distCenter > sim.zoneRadius - 3.0) {
                const ang = Math.atan2(-f.x, -f.z);
                inp.moveX = Math.sin(ang);
                inp.moveZ = Math.cos(ang);
                return inp;
            }
        }
        // 2. Find nearest visible enemy
        let targetEnemy = null;
        let bestEnemyDist = Infinity;
        for (const other of sim.fighters) {
            if (!other.alive || other.id === f.id)
                continue;
            if (sim.isSameTeam(f, other))
                continue;
            if (!sim.canSeeFighter(f, other))
                continue;
            const d = Math.hypot(other.x - f.x, other.z - f.z);
            if (d < bestEnemyDist) {
                bestEnemyDist = d;
                targetEnemy = other;
            }
        }
        // 3. Mode-specific objective vector
        let goalX = 0;
        let goalZ = 0;
        let hasGoal = false;
        if (sim.modeId === 'legend_ball' && sim.ball) {
            if (f.carryingBall) {
                // Run toward enemy goal! Team 0 scores at +halfWidth, Team 1 at -halfWidth
                const enemyGoalX = f.team === 0 ? sim.map.halfWidth - 1.5 : -sim.map.halfWidth + 1.5;
                goalX = enemyGoalX;
                goalZ = 0;
                hasGoal = true;
                const dGoal = Math.hypot(enemyGoalX - f.x, -f.z);
                if (dGoal < 10.5) {
                    const dx = enemyGoalX - f.x;
                    const dz = -f.z;
                    const len = Math.max(0.001, Math.hypot(dx, dz));
                    inp.aimX = dx / len;
                    inp.aimZ = dz / len;
                    inp.aimDist = dGoal;
                    if (f.superGauge >= 100)
                        inp.fireSuper = true;
                    else if (f.ammo >= 1)
                        inp.fireNormal = true;
                }
            }
            else {
                goalX = sim.ball.x;
                goalZ = sim.ball.z;
                hasGoal = true;
            }
        }
        else if (sim.modeId === 'crystal_hunt') {
            // If carrying many crystals and low HP, fall back toward own side
            if (f.crystals >= 5 && f.hp < f.maxHp * 0.5) {
                goalX = f.team === 0 ? -sim.map.halfWidth * 0.65 : sim.map.halfWidth * 0.65;
                goalZ = 0;
                hasGoal = true;
            }
            else if (sim.pickups.length > 0) {
                let bestP = sim.pickups[0];
                let bestPd = Infinity;
                for (const p of sim.pickups) {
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
                    if (dCore < w.normalRange + 1.5) {
                        const dx = enemyCore.x - f.x;
                        const dz = enemyCore.z - f.z;
                        const len = Math.max(0.001, Math.hypot(dx, dz));
                        inp.aimX = dx / len;
                        inp.aimZ = dz / len;
                        inp.aimDist = dCore;
                        if (f.superGauge >= 100)
                            inp.fireSuper = true;
                        else if (f.ammo >= 1 && f.attackCooldown <= 0)
                            inp.fireNormal = true;
                    }
                }
            }
        }
        else if (sim.modeId === 'last_legend' && sim.pickups.length > 0) {
            let bestP = sim.pickups[0];
            let bestPd = Infinity;
            for (const p of sim.pickups) {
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
        // 4. Combat positioning & firing
        const isMelee = w.normalAimShape === 'self_circle' ||
            (w.normalProjSpeed === 0 && w.normalAimShape === 'cone');
        const desiredRange = isMelee
            ? Math.max(1.8, w.normalRange * 0.72)
            : Math.max(2.8, w.normalRange * 0.78);
        const fireProb = difficulty === 'hard' ? 0.92 : difficulty === 'normal' ? 0.65 : 0.35;
        const aimSpread = difficulty === 'hard' ? 0.04 : difficulty === 'normal' ? 0.14 : 0.28;
        if (targetEnemy && !f.carryingBall) {
            const dx = targetEnemy.x - f.x;
            const dz = targetEnemy.z - f.z;
            const dist = Math.max(0.001, Math.hypot(dx, dz));
            const nx = dx / dist;
            const nz = dz / dist;
            // Apply slight aim inaccuracy on easy/normal
            const baseAng = Math.atan2(nx, nz) + (Math.random() - 0.5) * aimSpread;
            inp.aimX = Math.sin(baseAng);
            inp.aimZ = Math.cos(baseAng);
            inp.aimDist = Math.min(w.superRange, dist);
            // Retreat if very low HP
            if (f.hp < f.maxHp * 0.26 && difficulty !== 'easy') {
                inp.moveX = -nx + -nz * strafe * 0.4;
                inp.moveZ = -nz + nx * strafe * 0.4;
            }
            else if (hasGoal && dist > desiredRange + 3.5) {
                const gdx = goalX - f.x;
                const gdz = goalZ - f.z;
                const glen = Math.max(0.001, Math.hypot(gdx, gdz));
                inp.moveX = gdx / glen;
                inp.moveZ = gdz / glen;
            }
            else if (dist > desiredRange) {
                inp.moveX = nx * 0.88 - nz * strafe * 0.32;
                inp.moveZ = nz * 0.88 + nx * strafe * 0.32;
            }
            else if (!isMelee && dist < desiredRange * 0.55) {
                inp.moveX = -nx * 0.7 - nz * strafe * 0.6;
                inp.moveZ = -nz * 0.7 + nx * strafe * 0.6;
            }
            else {
                inp.moveX = -nz * strafe;
                inp.moveZ = nx * strafe;
            }
            if (f.superGauge >= 100 && dist <= w.superRange * 0.95 && Math.random() < fireProb) {
                inp.fireSuper = true;
            }
            else if (f.specialCooldown <= 0 && dist <= Math.max(w.normalRange * 1.15, 5.5) && Math.random() < 0.08) {
                inp.fireSpecial = true;
            }
            else if (f.ammo >= 1 && f.attackCooldown <= 0 && dist <= w.normalRange * 1.02 && Math.random() < fireProb) {
                inp.fireNormal = true;
            }
        }
        else if (hasGoal) {
            const gdx = goalX - f.x;
            const gdz = goalZ - f.z;
            const glen = Math.max(0.001, Math.hypot(gdx, gdz));
            inp.moveX = gdx / glen;
            inp.moveZ = gdz / glen;
        }
        else {
            // Roam toward center with slight strafe
            const cdx = -f.x + strafe * 4;
            const cdz = -f.z;
            const clen = Math.max(0.001, Math.hypot(cdx, cdz));
            inp.moveX = cdx / clen;
            inp.moveZ = cdz / clen;
        }
        // 5. Simple obstacle avoidance (if tile directly ahead blocks us, steer sideways)
        const probeX = f.x + inp.moveX * 1.6;
        const probeZ = f.z + inp.moveZ * 1.6;
        if (sim.isBlocked(probeX, probeZ, f.radius, false)) {
            const ox = inp.moveX;
            const oz = inp.moveZ;
            inp.moveX = -oz * strafe;
            inp.moveZ = ox * strafe;
        }
        const mlen = Math.hypot(inp.moveX, inp.moveZ);
        if (mlen > 1) {
            inp.moveX /= mlen;
            inp.moveZ /= mlen;
        }
        return inp;
    }
}
exports.CpuBrain = CpuBrain;
