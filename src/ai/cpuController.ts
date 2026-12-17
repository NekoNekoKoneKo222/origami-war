import { hasSoul } from '../data/soulCustomize';
import { ChalkShapeKind, ChalkUltQueuedShape, CpuDifficulty, FighterInput, FighterState, ReiGameApp } from '../types';
import { BattleSimulation } from '../sim/simulation';
import { WEAPONS } from '../data/weapons';
import { evaluateReiRhythmTiming, pickDefaultReiSubApp } from '../data/reiGames';
import { CITY_CROSSING_OBSTACLES } from '../data/mapCityCrossing';

interface CpuBrainMemory {
  strafeSign: number;
  strafeTimer: number;
  decisionTimer: number;
  targetId: string | null;
  wantCharge: boolean;
  switchTimer: number;
  lastX: number;
  lastZ: number;
  stuckTimer: number;
}

const DIFF_CONFIG: Record<CpuDifficulty, { reaction: number; skillRate: number; dodgeRate: number; aimJitter: number }> = {
  easy: { reaction: 0.45, skillRate: 0.25, dodgeRate: 0.18, aimJitter: 0.26 },
  normal: { reaction: 0.24, skillRate: 0.52, dodgeRate: 0.42, aimJitter: 0.13 },
  hard: { reaction: 0.14, skillRate: 0.78, dodgeRate: 0.68, aimJitter: 0.06 },
  expert: { reaction: 0.07, skillRate: 0.94, dodgeRate: 0.88, aimJitter: 0.02 },
};

export class CpuController {
  private memory = new Map<string, CpuBrainMemory>();
  public difficulty: CpuDifficulty = 'normal';

  public reset(): void {
    this.memory.clear();
  }

  public computeInput(sim: BattleSimulation, f: FighterState, dt: number): FighterInput {
    const out: FighterInput = {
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

    if (!f.alive) return out;
    if (f.cpuBehavior === 'passive') return out;
    if(sim.canSoulShift(f)&&sim.fighters.some(t=>t.alive&&t.team!==f.team&&Math.hypot(t.x-f.x,t.z-f.z)<(f.characterId==='chronos'?6:9)))out.soulShiftPressed=true;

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
      } else {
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
    let target: { x: number; z: number; vx?: number; vz?: number; constTitanTimer?: number } | null = null;
    let bestScore = Infinity;
    for (const other of sim.fighters) {
      if (!other.alive || other.id === f.id || other.team === f.team) continue;
      const dist = Math.hypot(other.x - f.x, other.z - f.z);
      const hpWeight = (other.hp / other.maxHp) * 5;
      const score = dist + hpWeight;
      if (score < bestScore) {
        bestScore = score;
        target = other;
      }
    }
    for (const s of sim.summons) {
      if (s.kind !== 'unknown_soul' || s.ownerId === f.id || s.hp <= 0) continue;
      const sOwner = sim.fighters.find((ft) => ft.id === s.ownerId);
      if (sOwner && sOwner.team === f.team) continue;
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
        if (z.kind !== 'prog_game_world') return false;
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
    } else if (f.characterId === 'programmer' && f.ultGauge >= 100) {
      const hasAllyEditor = sim.fighters.some((ft) => ft.alive && ft.team === f.team && ft.characterId === 'editor');
      const hasActiveWorld = sim.zones.some((z) => z.ownerId === f.id && z.kind === 'prog_game_world');
      if (hasAllyEditor && !hasActiveWorld && target && Math.hypot(target.x - f.x, target.z - f.z) < 15.0) {
        out.ultPressed = true;
      }
    }

    if (!target) return out;

    const dx = target.x - f.x;
    const dz = target.z - f.z;
    const dist = Math.hypot(dx, dz) || 0.001;
    const dirX = dx / dist;
    const dirZ = dz / dist;

    // Aim with difficulty-based precision (TAIL FEINT decoy briefly disrupts enemy auto-aim)
    const targetStealthed = 'chalkStealthTimer' in target && Number(target.chalkStealthTimer) > 0;
    const decoyJitter =
      f.cattiaDecoyTimer > 0
        ? Math.sin(sim.elapsed * 19.0 + f.z) * 0.72
        : targetStealthed
          ? Math.sin(sim.elapsed * 11.0 + target.x) * 0.55
          : 0;
    const jitter = Math.sin(sim.elapsed * 3.7 + f.x) * cfg.aimJitter + decoyJitter;
    const baseAng = Math.atan2(dirZ, dirX) + jitter;
    out.aimX = Math.cos(baseAng);
    out.aimZ = Math.sin(baseAng);

    const wDef = WEAPONS[f.weaponId];
    const pref = wDef.combat.preferredRange;
    const lowHp = f.hp < f.maxHp * 0.28;

    // Movement: approach, kite/retreat, or strafe (skipped entirely for stationary_attack CPUs)
    if (!isStationary) {
      let moveX = 0;
      let moveZ = 0;
      if (lowHp && dist < 11 && pref>5 && f.escapeTimer<8) {
        // Tactical retreat when low HP
        moveX -= dirX * 0.9;
        moveZ -= dirZ * 0.9;
      } else if (dist > pref + (pref<=5?.25:1.5)) {
        moveX += dirX;
        moveZ += dirZ;
      } else if (dist < pref - 2.4 && pref > 6) {
        moveX -= dirX * 0.7;
        moveZ -= dirZ * 0.7;
      }

      // Strafe perpendicular to target
      moveX += -dirZ * mem.strafeSign * 0.65;
      moveZ += dirX * mem.strafeSign * 0.65;

      // Obstacle avoidance steering with tangential slide so CPUs smoothly detour around cover
      for (const ob of sim.getStaticObstacles()) {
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
      if (Math.abs(f.x) > 25) moveX -= Math.sign(f.x) * 1.2;
      if (Math.abs(f.z) > 25) moveZ -= Math.sign(f.z) * 1.2;

      const mLen = Math.hypot(moveX, moveZ);
      if (mLen > 0.01) {
        out.moveX = moveX / mLen;
        out.moveZ = moveZ / mLen;
      }
    }

    if(f.characterId==='patch'||f.characterId==='broom'){
      const patch=f.characterId==='patch';if(f.isCharging){out.attackHeld=f.chargeTimer<1.21;return out;}
      if(f.imagination>=95&&!f.imaginationReleased&&f.releaseCooldown<=0){out.releaseTogglePressed=true;return out;}
      if(sim.canUseUlt(f)&&(patch?(f.hp<f.maxHp*.6||sim.fighters.some(t=>t.alive&&t.team===f.team&&Math.hypot(t.x-f.x,t.z-f.z)<8&&(t.slowTimer>0||t.stunTimer>0))):dist<6&&f.dustGauge>=30)){out.ultPressed=true;return out;}
      if(sim.canUseSkill1(f)&&(patch||sim.zones.some(z=>['paint_puddle','chem_trace','chem_reaction','slime_trap','chalk_dust_cloud','road_line'].includes(z.kind)&&Math.hypot(z.x-f.x,z.z-f.z)<5&&sim.fighters.some(t=>t.id===z.ownerId&&t.team!==f.team)))){out.skill1Pressed=true;return out;}
      if(sim.canUseSkill2(f)&&(patch?dist<12:dist>3.5&&dist<7)){out.skill2Pressed=true;return out;}
      if(patch?dist<14:dist<4.25){out.attackHeld=!f.wasAttackHeld&&f.attackCooldown<=0;}else if(!patch&&dist<13&&f.dustGauge>=15)out.attackHeld=true;return out;
    }
    if(f.characterId==='aster'){
      if(f.isCharging){out.attackHeld=f.chargeTimer<1.26;return out;}
      if(f.imagination>=95&&!f.imaginationReleased&&f.releaseCooldown<=0){out.releaseTogglePressed=true;return out;}
      if(sim.canUseUlt(f)&&dist<12){out.aimTargetDist=Math.max(2,dist);out.ultPressed=true;return out;}
      if(sim.canRecastAsterOrb(f)){
        const orb=sim.projectiles.find(p=>p.id===f.asterOrbId);
        if(orb&&Math.abs((target.x-orb.x)*dirX+(target.z-orb.z)*dirZ)<1.6){out.skill1Pressed=true;return out;}
      }
      if(sim.canUseSkill2(f)&&dist<11){out.skill2Pressed=true;return out;}
      if(!f.asterOrbId&&sim.canUseSkill1(f)&&dist<14){out.skill1Pressed=true;return out;}
      if(dist<14&&f.attackCooldown<=0)out.attackHeld=!f.wasAttackHeld;
      return out;
    }
    if(f.characterId==='collector'){
      if(f.isCharging){out.attackHeld=f.chargeTimer<1.26;return out;}
      if(f.imagination>=95&&!f.imaginationReleased&&f.releaseCooldown<=0){out.releaseTogglePressed=true;return out;}
      if(sim.canUseUlt(f)&&dist<13){out.ultPressed=true;return out;}
      if(sim.canUseSkill2(f)&&f.collectorCaps>=2&&dist>4&&dist<8&&f.hp<f.maxHp*.55){out.skill2Pressed=true;return out;}
      if(sim.canUseSkill1(f)&&dist<15){out.skill1Pressed=true;return out;}
      if(dist<14&&f.attackCooldown<=0)out.attackHeld=f.collectorCaps>=4||!f.wasAttackHeld;
      return out;
    }
    if(f.characterId==='bug') {
      if(f.isCharging){out.attackHeld=f.chargeTimer<1.41;return out;}
      if(f.imagination>=95&&!f.imaginationReleased&&f.releaseCooldown<=0){out.releaseTogglePressed=true;return out;}
      if(sim.canUseUlt(f)&&dist<11&&f.bugGauge>=40){out.ultPressed=true;return out;}
      if(f.imaginationReleased&&f.bugAnchorTimer>0&&dist<3&&Math.hypot(f.bugAnchorX-f.x,f.bugAnchorZ-f.z)>2){out.dashPressed=true;return out;}
      if(f.imaginationReleased&&f.bugAnchorTimer<=0&&dist<3&&f.dashCooldown<=0){out.dashPressed=true;return out;}
      if(sim.canUseSkill1(f)&&dist>3&&dist<8&&f.bugGauge>=15){const end=sim.bugClipPreview(f,out.aimX,out.aimZ);if(Math.hypot(end.x-f.x,end.z-f.z)>3){out.skill1Pressed=true;return out;}}
      if(sim.canUseSkill2(f)&&dist<14&&f.bugGauge>=40){out.skill2Pressed=true;return out;}
      if(dist<14&&f.attackCooldown<=0){if(f.wasAttackHeld)out.attackHeld=false;else out.attackHeld=true;}
      if(dist>=7&&dist<16&&f.bugDup>0&&f.imagination>=8)out.attackHeld=true;
      return out;
    }
    if(f.characterId==='volt') {
      if(f.voltHold>0){out.skill1Held=f.voltHold<2.9&&f.voltEnergy< (f.imaginationReleased?195:95);return out;}
      if(f.isCharging){out.attackHeld=f.chargeTimer<1.52;return out;}
      if(f.imagination>=95&&!f.imaginationReleased&&f.releaseCooldown<=0){out.releaseTogglePressed=true;return out;}
      if(sim.canUseUlt(f)&&dist<9){out.ultPressed=true;return out;}
      if(f.voltEnergy<40&&sim.canUseSkill1(f)&&dist>5){out.skill1Held=true;out.skill1Pressed=true;return out;}
      const ally=sim.fighters.find(t=>t.alive&&t.id!==f.id&&t.team===f.team&&Math.hypot(t.x-f.x,t.z-f.z)<11&&((t.characterId==='rei'&&t.reiBattery<70)||(t.characterId==='lightbearer'&&t.lbLuminance<70)||(t.characterId==='construction'&&t.constTitanTimer>0&&t.constTitanHp<65)||(t.characterId==='ren'&&t.skill1Cooldown>2)||(t.characterId==='switch'&&t.imagination<65)));
      if(sim.canUseSkill2(f)&&f.voltEnergy>=32&&(ally||dist<10)){if(ally){const d=Math.hypot(ally.x-f.x,ally.z-f.z)||1;out.aimX=(ally.x-f.x)/d;out.aimZ=(ally.z-f.z)/d;}out.skill2Pressed=true;return out;}
      if(sim.canUseSkill1(f)&&f.voltEnergy>=15&&dist>3.5&&dist<7){out.skill1Pressed=true;return out;}
      if(dist<3.8)out.attackHeld=f.attackCooldown<=0&&!f.wasAttackHeld;
      else if(dist<17&&f.voltEnergy>=35&&f.attackCooldown<=0&&f.imagination>=8)out.attackHeld=true;
      return out;
    }
    // Incoming projectile dodge / guard / universal parry check (imperfect timing by design)
    let incomingThreat = false;
    let incomingUnparryable = false;
    for (const p of sim.projectiles) {
      if (p.ownerId === f.id) continue;
      const pd = Math.hypot(p.x - f.x, p.z - f.z);
      if (pd < 5.8) {
        const dot = (f.x - p.x) * p.vx + (f.z - p.z) * p.vz;
        if (dot > 0) {
          incomingThreat = true;
          if (p.unparryable) incomingUnparryable = true;
          break;
        }
      }
    }

    if (!isStationary && incomingThreat && Math.random() < cfg.dodgeRate * dt * 8) {
      if (
        !incomingUnparryable &&
        f.universalParryCooldown <= 0 &&
        Math.random() < (this.difficulty === 'expert' ? 0.42 : this.difficulty === 'hard' ? 0.30 : 0.18)
      ) {
        out.parryPressed = true;
      } else if (f.weaponId === 'umbrella' && f.skill1Cooldown <= 0 && f.imagination >= wDef.combat.skill1Imagination) {
        out.skill1Pressed = true;
      } else if (f.dashCooldown <= 0) {
        out.dashPressed = true;
      }
    }

    // Combat decisions
    if (mem.decisionTimer <= 0) {
      mem.decisionTimer = cfg.reaction;

      // CLICK Task Manager & Right-Click Context Menu immediate AI choices
      if (f.characterId === 'click' && f.clickTaskTimer > 0) {
        const hasEnemyNormalSummon = sim.summons.some(
          (s) => s.ownerId !== f.id && s.kind !== 'cattia_giant_cat' && !s.isUltClone && s.hp > 0
        );
        if (hasEnemyNormalSummon) out.clickTaskChoice = 'summon';
        else if (dist < 5.5) out.clickTaskChoice = 'attack';
        else if (Math.random() < 0.5) out.clickTaskChoice = 'skill';
        else out.clickTaskChoice = 'dash';
        return out;
      }
      if (f.characterId === 'click' && f.clickMenuTimer > 0) {
        if (f.clickMenuContext === 'enemy') {
          if (f.clickClipboard.length === 0) out.clickMenuChoice = 'copy_enemy';
          else if (Math.random() < 0.5) out.clickMenuChoice = 'cut';
          else out.clickMenuChoice = 'drag';
        } else if (f.clickMenuContext === 'self') {
          if (lowHp || incomingThreat) out.clickMenuChoice = 'protect';
          else if (f.imagination < 45) out.clickMenuChoice = 'refresh';
          else out.clickMenuChoice = 'undo';
        } else {
          if (f.clickClipboard.length > 0 && Math.random() < 0.5) out.clickMenuChoice = 'paste_terrain';
          else out.clickMenuChoice = 'copy_terrain';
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
      } else if (f.characterId === 'unknown') {
        // UNKNOWN AI: DREAM LEAK when enemy is within 4.5m and soul is in body; turn off if enemy leaves
        if (
          f.unknownSeparatedTimer <= 0 &&
          !f.imaginationReleased &&
          f.releaseCooldown <= 0 &&
          f.imagination >= 45 &&
          dist < 4.5 &&
          Math.random() < cfg.skillRate * 0.55
        ) {
          out.releaseTogglePressed = true;
          return out;
        } else if (f.imaginationReleased && (f.imagination < 12 || dist > 8.5)) {
          out.releaseTogglePressed = true;
          return out;
        }
      } else {
        // Situational Imagination Release toggle for other characters
        if (!f.imaginationReleased && f.releaseCooldown <= 0 && f.imagination >= 55 && dist < pref + 5.5) {
          if (Math.random() < cfg.skillRate * 0.32) {
            out.releaseTogglePressed = true;
            return out;
          }
        } else if (f.imaginationReleased && (f.imagination < 14 || dist > 18)) {
          out.releaseTogglePressed = true;
          return out;
        }
      }

      // Ultimate when ready & in range
      if (
        f.ultGauge >= 100 &&
        dist < 13.5 &&
        !(f.characterId === 'unknown' && (f.unknownSeparatedTimer > 0 || f.unknownPossessedTimer > 0)) &&
        Math.random() < cfg.skillRate
      ) {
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
        } else if (!sep) {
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
      } else if (f.characterId === 'null') {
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
      } else if (f.characterId === 'mirror') {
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
      } else if (f.characterId === 'click') {
        // CLICK AI: Context Menu (S1), Ctrl+V Paste (S2), Desktop World 2.0 Taskbar Apps
        if (f.imaginationReleased && f.clickDesktopAppCd <= 0 && Math.random() < cfg.skillRate * 0.45) {
          if (incomingThreat || lowHp) out.clickDesktopApp = 'firewall';
          else if (f.imagination < 45) out.clickDesktopApp = 'recovery';
          else if (dist < 8.5) out.clickDesktopApp = Math.random() < 0.5 ? 'error' : 'terminal';
          else out.clickDesktopApp = 'recycle';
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
      } else if (f.characterId === 'programmer') {
        // NORMAL PROGRAMMER AI:
        // 1. Evaluate CHAOS/QUALITY balance and enemy density
        const costMult = f.progChaos >= 80 ? 1.2 : f.progChaos <= 20 ? 0.8 : 1.0;
        const s1Cost = Math.round(wDef.combat.skill1Imagination * costMult);
        const s2Cost = Math.round(wDef.combat.skill2Imagination * costMult);
        const hasOwnBugZone = sim.zones.some((z) => z.ownerId === f.id && z.kind === 'bug_space');
        const disadvantaged = lowHp || f.slowTimer > 0 || dist < 4.8 || (f.progChaos >= 80 && f.imagination < 45);

        // Use OPTIMIZE when disadvantaged, slowed, or needing imagination recovery from own bug zone
        if (
          f.skill2Cooldown <= 0 &&
          f.imagination >= s2Cost &&
          (disadvantaged || (hasOwnBugZone && f.imagination < 35)) &&
          Math.random() < cfg.skillRate * 0.72
        ) {
          out.skill2Pressed = true;
          return out;
        }
        // Place BUG IMPLEMENT toward enemy cluster or target at mid-range
        if (
          f.skill1Cooldown <= 0 &&
          f.imagination >= s1Cost &&
          dist < 11.5 &&
          f.progChaos < 90 &&
          Math.random() < cfg.skillRate * 0.68
        ) {
          // Aim toward densest nearby enemy cluster if multiple enemies exist
          let cx = target.x;
          let cz = target.z;
          let clusterCount = 1;
          for (const other of sim.fighters) {
            if (!other.alive || other.id === f.id) continue;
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
      } else if (f.characterId === 'editor') {
        // EDITOR AI: retrieve dropped glasses first, use CUT on escape paths, 1024x into enemies, UPLOAD when stacked
        if (!isStationary && f.editorGlassesLostTimer > 0) {
          const gdx = f.editorGlassesX - f.x;
          const gdz = f.editorGlassesZ - f.z;
          const gd = Math.hypot(gdx, gdz) || 1;
          out.moveX = gdx / gd;
          out.moveZ = gdz / gd;
          if (gd > 3.5 && f.dashCooldown <= 0) out.dashPressed = true;
          return out;
        }
        if (
          !isStationary &&
          f.skill2Cooldown <= 0 &&
          f.imagination >= wDef.combat.skill2Imagination &&
          dist >= 3.2 &&
          dist <= 11.5 &&
          Math.random() < cfg.skillRate * 0.68
        ) {
          out.skill2Pressed = true;
          return out;
        }
        if (
          f.skill1Cooldown <= 0 &&
          f.imagination >= wDef.combat.skill1Imagination &&
          dist >= 3.0 &&
          dist <= 9.5 &&
          Math.random() < cfg.skillRate * 0.62
        ) {
          out.skill1Pressed = true;
          return out;
        }
      } else if (f.characterId === 'cattia') {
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
        if (
          sim.canUseSkill2(f) &&
          (f.hp < f.maxHp * 0.72 || incomingThreat) &&
          Math.random() < cfg.skillRate * 0.75
        ) {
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
      } else if (f.characterId === 'animation') {
        // ANIMATION AI: Skill 1 blink-in at 3.5..7m, Skill 2 loop replay after recording normal attack
        if (!isStationary && sim.canUseSkill1(f) && dist >= 3.2 && dist <= 7.2 && Math.random() < cfg.skillRate * 0.68) {
          out.skill1Pressed = true;
          return out;
        }
        if (sim.canUseSkill2(f) && f.animHasRecordedAttack && dist <= 4.8 && Math.random() < cfg.skillRate * 0.6) {
          out.skill2Pressed = true;
          return out;
        }
      } else if (f.characterId === 'musician') {
        // MUSICIAN AI: BASS BOOST against incoming projectiles or close enemies, BPM CHANGE for tempo control
        if (sim.canUseSkill1(f) && (incomingThreat || dist <= 10) && Math.random() < cfg.skillRate * 0.7) {
          out.skill1Pressed = true;
          return out;
        }
        if (sim.canUseSkill2(f) && dist <= 13.0 && Math.random() < cfg.skillRate * 0.52) {
          out.skill2Pressed = true;
          return out;
        }
      } else if (f.characterId === 'construction') {
        // CONSTRUCTION AI: pick build option when menu open, place blocks, assemble turret/shelter, use TITAN skills
        if (f.constMenuTimer > 0) {
          const blocks = sim.getConstBlockCount(f.id);
          if (blocks >= (hasSoul(f,'conbuild')?2:3)) out.constBuildChoice = lowHp ? 'shelter' : 'turret';
          else if (blocks >= 2) out.constBuildChoice = 'jumppad';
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
        } else {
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
      } else if (f.characterId === 'bowler') {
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
      } else if (f.characterId === 'chronos') {
        // CHRONOS AI: approach with clock hands, use TIME STOP on nearby/clustered enemies, REWIND after heavy damage (avoiding unsafe spots)
        const rewindSample = sim.getChronosRewindSample(f);
        if (
          sim.canUseSkill2(f) &&
          rewindSample &&
          rewindSample.hp - f.hp >= 18 &&
          f.hp < f.maxHp * 0.68 &&
          Math.random() < cfg.skillRate * 0.78
        ) {
          out.skill2Pressed = true;
          return out;
        }
        if (sim.canUseSkill1(f) && dist <= 8.5 && Math.random() < cfg.skillRate * 0.68) {
          out.skill1Pressed = true;
          return out;
        }
      } else if (f.characterId === 'aquarium') {
        // AQUARIUM AI: build fish stacks, deploy Water Stream (S2), release Fish School / Sky Aquarium creatures (S1)
        if (f.imaginationReleased && f.aquariumFishStacks >= 2) {
          if (incomingThreat && f.aquariumFishStacks >= 3) out.aquariumCreatureChoice = 'ray';
          else if (f.aquariumFishStacks >= 4 && dist <= 11.5) out.aquariumCreatureChoice = 'shark';
          else if (dist < 6.5 && f.aquariumFishStacks >= 2) out.aquariumCreatureChoice = 'jellyfish';
          else out.aquariumCreatureChoice = 'goldfish';
        }
        if (sim.canUseSkill2(f) && dist <= 15.0 && Math.random() < cfg.skillRate * 0.6) {
          out.skill2Pressed = true;
          return out;
        }
        if (sim.canUseSkill1(f) && (f.aquariumFishStacks >= 2 || dist <= 11.5) && Math.random() < cfg.skillRate * 0.72) {
          out.skill1Pressed = true;
          return out;
        }
      } else if (f.characterId === 'crusher') {
        // CRUSHER AI: prioritize BLOCK TITAN & enemy structures (blocks, turrets, windows), use 分解(S1), 緊急停止(S2), 装甲破壊(Charge), 完全解体(Ult)
        const titanEnemy = sim.fighters.find(
          (ft) => ft.alive && ft.id !== f.id && ft.team !== f.team && ft.characterId === 'construction' && ft.constTitanTimer > 0
        );
        const enemyStruct =
          sim.walls.find((w) => {
            if (w.ownerId === f.id || w.hp <= 0) return false;
            const wOwner = sim.fighters.find((ft) => ft.id === w.ownerId);
            return (!wOwner || wOwner.team !== f.team) && Math.hypot(w.x - f.x, w.z - f.z) <= 8.5;
          }) ??
          sim.summons.find((s) => {
            if (s.ownerId === f.id || s.hp <= 0) return false;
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
        } else if (enemyStruct) {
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
      } else if (f.characterId === 'chemist') {
        // CHEMIST AI: mix 2 (or 3 in Dream Lab) reagents via Skill 1, cast Chemical Reaction (S2), scatter traces with normal/charge
        if (f.chemMenuTimer > 0) {
          const step = f.chemMixBuffer.length;
          if (f.imaginationReleased) {
            // In 空想研究室: mix Red + Blue + Green Trinity synthesis!
            out.chemMixChoice = step === 0 ? 'red' : step === 1 ? 'blue' : 'green';
          } else if (lowHp) {
            out.chemMixChoice = step === 0 ? 'green' : 'blue';
          } else if (dist < 6.0) {
            out.chemMixChoice = step === 0 ? 'red' : 'blue';
          } else {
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
      } else if (f.characterId === 'mousetrap') {
        if(f.mtSkillHold>0){out.skill2Held=f.mtSkillHold<.5;return out;}
        if(f.mtUltHold>0){out.ultHeld=f.mtUltHold<.5;return out;}
        if(lowHp&&sim.canUseSkill2(f)&&sim.summons.some(t=>t.ownerId===f.id&&t.kind==='mousetrap_decoy'&&Math.hypot(t.x-f.x,t.z-f.z)<15)){out.skill2Held=true;return out;}
        if(sim.canUseUlt(f)&&sim.zones.filter(z=>z.ownerId===f.id&&z.kind.startsWith('mousetrap_')&&z.kind!=='mousetrap_dummy').length>=3){out.ultHeld=true;return out;}
        // MOUSETRAP AI: predict enemy path, rotate all 4 trap types (+fake_heal in Release), deploy decoy when pressured
        if (target) {
          const predX = target.x + (target.vx ?? 0) * 0.45 - f.x;
          const predZ = target.z + (target.vz ?? 0) * 0.45 - f.z;
          const plen = Math.hypot(predX, predZ) || 1;
          out.aimX = predX / plen;
          out.aimZ = predZ / plen;
        }
        if (f.imaginationReleased && f.mousetrapGimmickCd <= 0 && Math.random() < 0.25) {
          const gimmicks: Array<'pitfall' | 'spring' | 'fake_heal'> = ['pitfall', 'spring', 'fake_heal'];
          out.mousetrapGimmickChoice = gimmicks[Math.floor(Math.random() * gimmicks.length)];
        }
        if (sim.canUseSkill1(f) && dist <= 9.0 && Math.random() < cfg.skillRate * 0.76) {
          const trapTypes = ['suction','snare','bomb_box','spring','wire','pitfall','fake_heal','dummy'] as const;
          const ownTrapCount = sim.zones.filter((z) => z.ownerId === f.id && z.kind.startsWith('mousetrap_')).length;
          out.mousetrapTrapChoice = trapTypes[ownTrapCount % trapTypes.length];
          out.skill1Pressed = true;
          return out;
        }
        if (sim.canUseSkill2(f) && (dist <= 6.8 || lowHp) && Math.random() < cfg.skillRate * 0.70) {
          out.skill2Pressed = true;
          return out;
        }
      } else if (f.characterId === 'switch') {
        // SWITCH AI: build compact smart circuit (sensor/timer + bomb/emp/laser), wire & pulse with S2
        const ownDevs = sim.zones.filter((z) => z.ownerId === f.id && z.kind === 'switch_device');
        const hasTrigger = ownDevs.some(
          (z) => z.switchDeviceKind === 'sensor' || z.switchDeviceKind === 'timer' || z.switchDeviceKind === 'button'
        );
        const actuators = ownDevs.filter(
          (z) => z.switchDeviceKind !== 'sensor' && z.switchDeviceKind !== 'timer' && z.switchDeviceKind !== 'button'
        );
        if (f.imaginationReleased && Math.random() < 0.08) {
          const gates: Array<'OR' | 'AND' | 'NOT' | 'DELAY'> = ['OR', 'AND', 'NOT', 'DELAY'];
          out.switchLogicGateChoice = gates[Math.floor(Math.random() * gates.length)];
        }
        if (actuators.length >= 2 && sim.canUseSkill2(f) && dist <= 12.0 && Math.random() < cfg.skillRate * 0.78) {
          out.skill2Pressed = true;
          return out;
        }
        if (sim.canUseSkill1(f) && dist <= 9.5 && Math.random() < cfg.skillRate * 0.76) {
          if (!hasTrigger && actuators.length >= 1) {
            out.switchDeviceChoice = Math.random() < 0.6 ? 'sensor' : 'timer';
          } else {
            const devs: Array<'bomb' | 'emp' | 'laser' | 'spring'> = ['bomb', 'emp', 'laser', 'spring'];
            out.switchDeviceChoice = devs[actuators.length % devs.length];
          }
          out.skill1Pressed = true;
          return out;
        }
      } else if (f.characterId === 'slime') {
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
      } else if (f.characterId === 'card_maker') {
        // CARD MAKER AI: craft situation-aware cards (heal when low HP, homing when far, aoe+kb when close) and cast!
        if (f.cardDeck.length < 3 && sim.canUseSkill1(f) && Math.random() < cfg.skillRate * 0.75) {
          const desiredMethod = dist > 8.5 ? 'homing' : dist < 4.8 ? 'aoe' : 'line';
          const desiredEffect = lowHp ? 'heal' : dist < 5.0 ? 'knockback' : 'slow';
          const elems: Array<'fire' | 'water' | 'electric' | 'ice' | 'none'> = ['fire', 'electric', 'ice', 'water'];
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
      } else if (f.characterId === 'duelist') {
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
            if (f.duelistMana < cost) continue;
            let sc = cost;
            if (lowHp && entry.kind === 'monster' && entry.monster === 'healer') sc += 6;
            if (target && (target.constTitanTimer ?? 0) > 0 && entry.kind === 'monster' && entry.monster === 'mech_knight') sc += 6;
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
      } else if (f.characterId === 'strider') {
        // STRIDER AI: build SPEED METER by sprinting, WALL KICK off nearby walls, OVERBOOST straight rush, and charge FULL THROTTLE!
        if (f.striderUltCharging) {
          // Hold charge for ~1.2s..2.0s then release toward target
          out.ultHeld = f.striderUltChargeTimer < (f.striderInOverdriveRoad ? 1.8 : 1.35) && dist < 18;
          return out;
        }
        if (sim.canUseUlt(f) && !isStationary && dist >= 4.0 && dist <= 16.0 && Math.random() < cfg.skillRate * 0.55) {
          out.ultHeld = true;
          return out;
        }
        if (!isStationary && f.striderWallKickReady && sim.canUseSkill2(f) && dist >= 3.5 && Math.random() < cfg.skillRate * 0.72) {
          out.skill2Pressed = true;
          return out;
        }
        if (!isStationary && sim.canUseSkill1(f) && dist >= 3.5 && dist <= 11.5 && Math.random() < cfg.skillRate * 0.65) {
          out.skill1Pressed = true;
          return out;
        }
      } else if (f.characterId === 'drinker') {
        // DRINKER AI: situational drink switching, DRINK TIME buffs, SODA ROCKET steering & launch, and DRINK FACTORY mixes!
        if (f.drinkerRocketTimer > 0) {
          // Steer rocket toward target; dismount & launch giant bottle if lined up close or < 0.7s left!
          out.moveX = dx / (dist || 1);
          out.moveZ = dz / (dist || 1);
          if (dist < 6.5 && f.drinkerRocketTimer < 4.5 && Math.random() < 0.32) {
            out.ultPressed = true;
          }
          return out;
        }
        const hpRatio = f.hp / Math.max(1, f.maxHp);
        const enemyObj = sim.fighters.find((e) => e.alive && e.team !== f.team && Math.hypot(e.x - target.x, e.z - target.z) < 2.0);
        const enemyCharging = Boolean(enemyObj && (enemyObj.isCharging || enemyObj.ultGauge >= 90));
        const nearWall = sim.isNearWallForWallKick(f, 3.5);
        if (f.drinkerInFactory && !f.drinkerActiveMix && f.drinkerStock >= 2) {
          // Create situational Mix Drink during DRINK FACTORY!
          if (hpRatio < 0.55) out.drinkerSelectMix = ['orange', 'milk']; // FRUIT MILK
          else if (dist < 6.0) out.drinkerSelectMix = ['cola', 'soda']; // OVER SODA
          else if (nearWall) out.drinkerSelectMix = ['cola', 'melon']; // JUMP COLA
          else out.drinkerSelectMix = ['soda', 'grape']; // SPEED SQUASH
        } else if (!f.drinkerInFactory && Math.random() < 0.35) {
          // Choose best base drink for current combat situation
          let desired: import('../types').DrinkKind = 'cola';
          if (hpRatio < 0.52) desired = 'orange';
          else if (enemyCharging && dist < 8.5) desired = 'milk';
          else if (dist < 5.8) desired = 'cola';
          else if (dist > 11.0) desired = 'soda';
          else if (nearWall) desired = 'melon';
          else if (f.skill2Cooldown > 1.5) desired = 'grape';
          else desired = Math.random() < 0.5 ? 'cola' : 'grape';
          if (f.drinkerActiveDrink !== desired) {
            out.drinkerSelectDrink = desired;
          }
        }
        // Drink when stock allows and either low HP (Orange/Fruit Milk) or no active duration buff
        const stockCost = f.drinkerActiveMix ? 2 : 1;
        const wantDrink = hpRatio < 0.58 || f.drinkerBuffTimer <= 0.5;
        if (wantDrink && f.drinkerStock >= stockCost && sim.canUseSkill2(f) && Math.random() < cfg.skillRate * 0.72) {
          out.skill2Pressed = true;
          return out;
        }
        // Activate SODA ROCKET when Ult is ready at good engagement distance
        if (!isStationary && sim.canUseUlt(f) && dist >= 4.5 && dist <= 15.0 && Math.random() < cfg.skillRate * 0.55) {
          out.ultPressed = true;
          return out;
        }
      } else if (f.characterId === 'chalk') {
        // CHALK AI (Reworked): Uses Sketchbook instant-cast, S1 instant pushback line, and Freehand Composite Shapes!
        const tx = target.x;
        const tz = target.z;
        const dirNormX = dx / (dist || 1);
        const dirNormZ = dz / (dist || 1);

        // If Ult Blackboard is open, commit a 5-shape Sketchbook combo around the target!
        if (f.chalkDrawMode === 'ult') {
          const nb = f.chalkNotebook;
          const picks: ChalkUltQueuedShape[] = [];
          const order: ChalkShapeKind[] = ['circle', 'triangle', 'star', 'arrow', 'cross'];
          for (const want of order) {
            const found = nb.find((e) => e.shape === want) ?? nb[picks.length % nb.length];
            if (!found) continue;
            picks.push({
              shape: found.shape,
              x: found.shape === 'arrow' ? f.x + dirNormX * 2.4 : tx,
              z: found.shape === 'arrow' ? f.z + dirNormZ * 2.4 : tz,
              radius: found.radius,
              dirX: dirNormX,
              dirZ: dirNormZ,
            });
          }
          out.chalkUltCommit = picks.slice(0, 5);
          return out;
        }

        if (sim.canUseUlt(f) && dist <= 13.0 && Math.random() < cfg.skillRate * 0.5) {
          out.ultPressed = true;
          return out;
        }

        const freeChalk = f.chalkInBlackboardWorld;
        // Continue holding Skill 2 while entering freehand draw mode
        if (f.chalkS2HoldTimer > 0 && f.chalkDrawMode !== 'shape') {
          out.skill2Held = true;
          return out;
        }
        // If already in freehand shape draw mode, commit a valid freehand/composite shape within 12m range
        if (f.chalkDrawMode === 'shape') {
          const clampDist = Math.min(10.5, dist);
          const sx = f.x + dirNormX * clampDist;
          const sz = f.z + dirNormZ * clampDist;
          const enemyDep =
            sim.walls.find((w) => w.ownerId !== f.id && Math.hypot(w.x - f.x, w.z - f.z) < 9.5) ??
            sim.summons.find((s) => s.ownerId !== f.id && Math.hypot(s.x - f.x, s.z - f.z) < 9.5);
          if (enemyDep && (freeChalk || f.chalkAmount >= 26)) {
            out.chalkCommitShape = {
              shape: 'cross',
              x: enemyDep.x,
              z: enemyDep.z,
              radius: 2.4,
              dirX: dirNormX,
              dirZ: dirNormZ,
              isFreehand: true,
              composite: 'destroy_wall',
              compositeBaseShape: 'square',
            };
          } else if (dist < 6.5 && (freeChalk || f.chalkAmount >= 32)) {
            const useSpike = Math.random() < 0.55;
            out.chalkCommitShape = {
              shape: 'circle',
              x: sx,
              z: sz,
              radius: 2.7,
              dirX: dirNormX,
              dirZ: dirNormZ,
              isFreehand: true,
              composite: useSpike ? 'spike_prison' : 'siege_blast',
              compositeBaseShape: useSpike ? 'triangle' : 'star',
            };
          } else if (dist >= 5.0 && dist <= 9.5 && (freeChalk || f.chalkAmount >= 30)) {
            out.chalkCommitShape = {
              shape: 'arrow',
              x: sx,
              z: sz,
              radius: 2.1,
              dirX: dirNormX,
              dirZ: dirNormZ,
              isFreehand: true,
              composite: 'blast_guide',
              compositeBaseShape: 'star',
            };
          } else {
            out.chalkCommitShape = {
              shape: Math.random() < 0.5 ? 'star' : 'triangle',
              x: sx,
              z: sz,
              radius: 2.8,
              dirX: dirNormX,
              dirZ: dirNormZ,
              isFreehand: true,
            };
          }
          return out;
        }

        // 1. Check nearby enemy deployables -> Sketchbook CROSS or hold S2 for Composite 破壊防壁
        const enemyDeployable =
          sim.walls.find((w) => w.ownerId !== f.id && Math.hypot(w.x - f.x, w.z - f.z) < 9.5) ??
          sim.summons.find((s) => s.ownerId !== f.id && Math.hypot(s.x - f.x, s.z - f.z) < 9.5);
        if (enemyDeployable && f.skill2Cooldown <= 0 && (freeChalk || f.chalkAmount >= 26) && Math.random() < cfg.skillRate * 0.65) {
          if (Math.random() < 0.45) {
            out.skill2Held = true;
          } else {
            const crossIdx = f.chalkNotebook.findIndex((e) => e.shape === 'cross');
            out.chalkSelectSlot = crossIdx >= 0 ? crossIdx : 0;
            out.aimTargetDist = Math.min(9.5, Math.hypot(enemyDeployable.x - f.x, enemyDeployable.z - f.z));
            out.skill2Pressed = true;
          }
          return out;
        }

        // 2. Short-press Skill 1 instant frontal No-Entry Line when enemy approaches closely!
        if (f.skill1Cooldown <= 0 && (freeChalk || f.chalkAmount >= (hasSoul(f,'chalkregen')?10:15)) && dist <= 10 && Math.random() < cfg.skillRate * 0.55) {
          out.skill1Pressed = true;
          return out;
        }

        // 3. Skill 2: Mix of Sketchbook instant-cast and Freehand Composite Shapes!
        if (f.skill2Cooldown <= 0 && Math.random() < cfg.skillRate * 0.68) {
          const targetObj = sim.fighters.find((e) => e.alive && e.team !== f.team && Math.hypot(e.x - tx, e.z - tz) < 2.4);
          const targetTrapped = Boolean(targetObj && targetObj.chalkCircleRootTimer > 0);
          if (targetTrapped && (freeChalk || f.chalkAmount >= 24)) {
            out.skill2Held = true;
            return out;
          } else if (dist < 6.5 && (freeChalk || f.chalkAmount >= 32) && Math.random() < 0.35) {
            out.skill2Held = true;
            return out;
          } else if (dist >= 5.0 && dist <= 9.5 && (freeChalk || f.chalkAmount >= 30) && Math.random() < 0.25) {
            out.skill2Held = true;
            return out;
          } else if (f.hp / Math.max(1, f.maxHp) < 0.45 && dist > 6.5 && (freeChalk || f.chalkAmount >= 25)) {
            const sqIdx = f.chalkNotebook.findIndex((e) => e.shape === 'square');
            if (sqIdx >= 0) {
              out.chalkSelectSlot = sqIdx;
              out.aimTargetDist = 2.4;
              out.skill2Pressed = true;
              return out;
            }
          } else if (dist <= 9.5 && (freeChalk || f.chalkAmount >= 20)) {
            // Instant Sketchbook cast (select Circle when close, Triangle/Star at mid range)
            const wantShape: ChalkShapeKind = dist < 5.5 ? 'circle' : f.chalkAmount >= 35 && Math.random() < 0.4 ? 'star' : 'triangle';
            const idx = f.chalkNotebook.findIndex((e) => e.shape === wantShape);
            out.chalkSelectSlot = idx >= 0 ? idx : 0;
            out.aimTargetDist = Math.min(9.5, dist);
            out.skill2Pressed = true;
            return out;
          }
        }
      } else if (f.characterId === 'ren') {
        // REN AI: registers contacts, connects with Skill 1, heals injured allies with SEND, roots threats with CROSSTALK, chains GROUP CALL!
        const maxRange = (f.renInConnectedWorld ? 24 : 18)+(hasSoul(f,'rensend')?3:0);
        // 1. Skill 1 CONNECTION arrow to lock homing & register contact
        if (sim.canUseSkill1(f) && dist <= 14.5 && (!f.renConnectionTargetId || f.renConnectionTimer < 1.5) && Math.random() < cfg.skillRate * 0.65) {
          out.skill1Pressed = true;
          return out;
        }
        // 2. Ult GROUP CALL when 2+ registered enemies are in range (or 1v1 finisher)
        const regEnemiesInRange = f.renAddressBook
          .map((id) => sim.fighters.find((ft) => ft.id === id))
          .filter((ft): ft is FighterState => Boolean(ft && ft.alive && ft.team !== f.team && Math.hypot(ft.x - f.x, ft.z - f.z) <= maxRange));
        if (sim.canUseUlt(f) && (regEnemiesInRange.length >= 2 || (regEnemiesInRange.length === 1 && regEnemiesInRange[0].hp <= 65)) && Math.random() < cfg.skillRate * 0.55) {
          out.ultPressed = true;
          return out;
        }
        // 3. Skill 2: Heal injured ally via SEND, or CROSSTALK to root nearby enemy, or SEND to finish/poke enemy!
        if (f.skill2Cooldown <= 0 && f.renAddressBook.length > 0 && Math.random() < cfg.skillRate * 0.65) {
          const injuredAlly = f.renAddressBook
            .map((id) => sim.fighters.find((ft) => ft.id === id))
            .find((ft): ft is FighterState => Boolean(ft && ft.alive && ft.team === f.team && ft.hp / Math.max(1, ft.maxHp) < 0.65 && Math.hypot(ft.x - f.x, ft.z - f.z) <= maxRange));
          if (injuredAlly) {
            out.renSelectTargetId = injuredAlly.id;
            out.renSendTargetId = injuredAlly.id;
            return out;
          }
          if (regEnemiesInRange.length > 0) {
            const closeEnemy = regEnemiesInRange.find((e) => Math.hypot(e.x - f.x, e.z - f.z) < 8.5 && e.renCrosstalkRootImmunity <= 0);
            if (closeEnemy || (f.renInConnectedWorld && regEnemiesInRange.length >= 2)) {
              const ids = f.renInConnectedWorld
                ? regEnemiesInRange.slice(0, 3).map((e) => e.id)
                : [closeEnemy ? closeEnemy.id : regEnemiesInRange[0].id];
              out.renSelectTargetId = ids[0];
              out.renCrosstalkTargetIds = ids;
              return out;
            }
            const pokeTarget = regEnemiesInRange[0];
            out.renSelectTargetId = pokeTarget.id;
            out.renSendTargetId = pokeTarget.id;
            return out;
          }
        }
      } else if (f.characterId === 'lightbearer') {
        // LIGHTBEARER CPU AI: manages lantern durability & luminance, deploys near injured allies, recalls threatened lantern, uses Guiding Voice near traps, smartly picks ONE CHOICE!
        const hpRatio = f.hp / Math.max(1, f.maxHp);
        const nearbyEnemies = sim.fighters.filter(
          (e) => e.alive && e.id !== f.id && e.team !== f.team && Math.hypot(e.x - f.x, e.z - f.z) <= 8.5
        );
        const injuredAllies = sim.fighters.filter(
          (a) => a.alive && a.id !== f.id && a.team === f.team && a.hp / Math.max(1, a.maxHp) < 0.72 && Math.hypot(a.x - f.x, a.z - f.z) <= 10.0
        );

        // 0. If ONE CHOICE prompt is open, decide immediately based on battlefield state
        if (f.lbUltChoiceOpen) {
          if (hpRatio < 0.48 || f.lbLanternBroken || f.lbLanternHp < 22) {
            out.lightbearerUltChoice = 'return_home';
          } else if ((nearbyEnemies.length >= 2 || injuredAllies.length >= 1 || dist <= 7.5) && f.lbLuminance >= 40) {
            out.lightbearerUltChoice = 'save_world';
          } else if (hpRatio < 0.72) {
            out.lightbearerUltChoice = 'return_home';
          } else {
            out.lightbearerUltChoice = 'save_world';
          }
          return out;
        }

        // 1. Collect nearby Light Shards when lantern is broken
        if (f.lbLanternBroken) {
          let bestShard: { x: number; z: number } | null = null;
          let bestSd = 999;
          for (const z of sim.zones) {
            if (z.kind === 'lb_light_shard' && z.ownerId === f.id) {
              const d = Math.hypot(z.x - f.x, z.z - f.z);
              if (d < bestSd) {
                bestSd = d;
                bestShard = z;
              }
            }
          }
          if (bestShard && bestSd > 0.4) {
            out.moveX = (bestShard.x - f.x) / bestSd;
            out.moveZ = (bestShard.z - f.z) / bestSd;
          }
        }

        // 2. Recall deployed lantern if it is being threatened/low HP
        if (f.lbLanternDeployed && !f.lbLanternRecalling) {
          const enemyNearLantern = sim.fighters.some(
            (e) => e.alive && e.team !== f.team && Math.hypot(e.x - f.lbLanternX, e.z - f.lbLanternZ) <= 3.6
          );
          if ((f.lbLanternHp <= 26 || (enemyNearLantern && f.lbLanternHp <= 42)) && Math.random() < 0.35) {
            out.skill1Pressed = true;
            return out;
          }
        }

        // 3. Open ONE CHOICE ultimate when ready
        if (sim.canUseUlt(f) && (hpRatio < 0.45 || f.lbLanternBroken || nearbyEnemies.length >= 2 || injuredAllies.length >= 1 || (dist <= 7.5 && f.lbLuminance >= 60)) && Math.random() < cfg.skillRate * 0.55) {
          out.ultPressed = true;
          return out;
        }

        // At close range retain the bulb and use the quick defensive sweep rather than deploy it.
        if (dist <= 3 && !f.lbLanternBroken && !f.lbLanternDeployed && !f.lbLanternRecalling && !f.isCharging) {
          mem.wantCharge = false;
          out.attackHeld = f.attackCooldown <= 0 && !f.wasAttackHeld && f.imagination >= wDef.combat.normalImagination;
          return out;
        }

        // 4. Skill 1: Deploy Stellar Lantern near injured ally or tactical fight spot
        if (!f.lbLanternDeployed && !f.lbLanternBroken && sim.canUseSkill1(f) && f.lbLuminance >= 25 && Math.random() < cfg.skillRate * 0.55) {
          const healTarget = injuredAllies[0] ?? (hpRatio < 0.72 ? f : null);
          if (healTarget) {
            const dx = healTarget.x - f.x;
            const dz = healTarget.z - f.z;
            const dl = Math.hypot(dx, dz);
            if (dl > 0.5) {
              out.aimX = dx / dl;
              out.aimZ = dz / dl;
              out.aimTargetDist = Math.min(8.0, dl);
            } else {
              out.aimTargetDist = 2.0;
            }
            out.skill1Pressed = true;
            return out;
          } else if (dist <= 9.5) {
            out.aimTargetDist = Math.min(8.0, Math.max(2.5, dist * 0.75));
            out.skill1Pressed = true;
            return out;
          }
        }

        // 5. Skill 2: 「世界の案内人 — GUIDING LIGHT」 (straight-line, curved multi-target/obstacle path, or lantern-combo path)
        if (sim.canUseSkill2(f) && f.lbLuminance >= 20 && Math.random() < cfg.skillRate * 0.65) {
          const maxLen = f.lbInLastSun || f.imaginationReleased ? 22.0 : 15.0;
          // 5a. Lantern combo path: route through own deployed lantern toward an enemy to trigger bonus shockwave!
          if (f.lbLanternDeployed && !f.lbLanternBroken && !f.lbLanternRecalling) {
            const dToLantern = Math.hypot(f.lbLanternX - f.x, f.lbLanternZ - f.z);
            const enemyNearOrBeyond = sim.fighters.find(
              (e) =>
                e.alive &&
                e.id !== f.id &&
                e.team !== f.team &&
                Math.hypot(e.x - f.lbLanternX, e.z - f.lbLanternZ) <= 9.5
            );
            if (enemyNearOrBeyond && dToLantern <= maxLen - 1.5) {
              const remLen = Math.max(1.5, maxLen - dToLantern);
              const edx = enemyNearOrBeyond.x - f.lbLanternX;
              const edz = enemyNearOrBeyond.z - f.lbLanternZ;
              const ed = Math.hypot(edx, edz) || 1;
              const ext = Math.min(remLen, ed + 1.2);
              const endX = f.lbLanternX + (edx / ed) * ext;
              const endZ = f.lbLanternZ + (edz / ed) * ext;
              const comboClipped = sim.clipLightbearerPathPreview(
                f.x,
                f.z,
                [
                  { x: f.lbLanternX, z: f.lbLanternZ },
                  { x: endX, z: endZ },
                ],
                maxLen,
                f.id
              );
              if (comboClipped.points.length >= 2 && comboClipped.totalLen >= dToLantern - 0.8) {
                out.lbGuidingLightPath = comboClipped.points;
                out.skill2Pressed = true;
                return out;
              }
            }
          }

          // 5b. Multi-enemy curved path or obstacle-curving path
          const enemiesInRange = sim.fighters.filter(
            (e) => e.alive && e.id !== f.id && e.team !== f.team && Math.hypot(e.x - f.x, e.z - f.z) <= maxLen - 0.5
          );
          if (enemiesInRange.length >= 2) {
            enemiesInRange.sort((a, b) => Math.hypot(a.x - f.x, a.z - f.z) - Math.hypot(b.x - f.x, b.z - f.z));
            const e1 = enemiesInRange[0];
            const e2 = enemiesInRange[1];
            const curveLen = Math.hypot(e1.x - f.x, e1.z - f.z) + Math.hypot(e2.x - e1.x, e2.z - e1.z);
            if (curveLen <= maxLen + 1.5) {
              const curveClipped = sim.clipLightbearerPathPreview(
                f.x,
                f.z,
                [
                  { x: e1.x, z: e1.z },
                  { x: e2.x, z: e2.z },
                ],
                maxLen,
                f.id
              );
              if (curveClipped.points.length >= 2 && curveClipped.totalLen >= 3.0) {
                out.lbGuidingLightPath = curveClipped.points;
                out.skill2Pressed = true;
                return out;
              }
            }
          }

          // 5c. Straight-line attack or side-curved flank toward primary target
          if (dist <= maxLen + 1.5) {
            const directClipped = sim.clipLightbearerPathPreview(
              f.x,
              f.z,
              [{ x: target.x, z: target.z }],
              maxLen,
              f.id
            );
            const endPt = directClipped.points[directClipped.points.length - 1];
            const reachesTarget = endPt && Math.hypot(endPt.x - target.x, endPt.z - target.z) <= 2.4;
            if (reachesTarget) {
              // Aim the endpoint at the target so the explosion actually lands there.
              out.lbGuidingLightPath = directClipped.points;
              out.skill2Pressed = true;
              return out;
            }
            // Try curving around blocking obstacle (left or right arc)
            const tdx = target.x - f.x;
            const tdz = target.z - f.z;
            const td = Math.hypot(tdx, tdz) || 1;
            const px = -tdz / td;
            const pz = tdx / td;
            const midX = (f.x + target.x) * 0.5;
            const midZ = (f.z + target.z) * 0.5;
            for (const side of [1, -1]) {
              const arcClipped = sim.clipLightbearerPathPreview(
                f.x,
                f.z,
                [
                  { x: midX + px * 3.4 * side, z: midZ + pz * 3.4 * side },
                  { x: target.x, z: target.z },
                ],
                maxLen,
                f.id
              );
              const arcEnd = arcClipped.points[arcClipped.points.length - 1];
              if (arcEnd && Math.hypot(arcEnd.x - target.x, arcEnd.z - target.z) <= 2.6) {
                out.lbGuidingLightPath = arcClipped.points;
                out.skill2Pressed = true;
                return out;
              }
            }
          }
        }

        // 6. Focus on normal shots when luminance is low (conserve luminance)
        if (f.lbLuminance < 22) {
          out.attackHeld = dist <= 12.8;
          return out;
        }
      } else if (f.characterId === 'rei') {
        // REI GAME SYSTEM 2.0 CPU AI: smart 6-app switching, inventory use, difficulty-scaled rhythm timing, DEBUG MODE sub-app
        const hpRatio = f.hp / Math.max(1, f.maxHp);
        const nearbyEnemies = sim.fighters.filter(
          (e) => e.alive && e.id !== f.id && e.team !== f.team && Math.hypot(e.x - f.x, e.z - f.z) <= 8.5
        ).length;

        // 1. Smart app switching (respects 2s switch CD + mem.switchTimer so CPU never spams switches!)
        if (f.reiAppSwitchCd <= 0 && mem.switchTimer <= 0 && Math.random() < cfg.skillRate * 0.45) {
          let desiredApp: ReiGameApp = f.reiActiveApp;
          if (hpRatio < 0.48 && f.reiShieldTimer <= 0) {
            desiredApp = 'rpg';
          } else if (nearbyEnemies >= 2) {
            desiredApp = 'puzzle';
          } else if (dist < 4.8) {
            desiredApp = 'action';
          } else if (dist > 11.5) {
            desiredApp = 'shooting';
          } else if (dist > 8.5 && hpRatio < 0.65) {
            desiredApp = 'platformer';
          } else if (f.reiComboCount >= 3 && dist <= 9.5) {
            desiredApp = 'rhythm';
          } else {
            desiredApp = dist < 7.0 ? 'action' : 'shooting';
          }
          if (desiredApp !== f.reiActiveApp) {
            out.reiSelectApp = desiredApp;
            mem.switchTimer = 3.8;
            return out;
          }
        }

        // 2. DEBUG MODE sub-app synergy
        if (f.imaginationReleased && (!f.reiSubApp || f.reiSubApp === f.reiActiveApp)) {
          out.reiSelectSubApp = pickDefaultReiSubApp(f.reiActiveApp);
        }

        // 3. Smart Inventory Item usage (respects 5s shared CD)
        if (f.skill2Cooldown <= 0 && f.reiInventory.length > 0 && Math.random() < cfg.skillRate * 0.65) {
          let useIdx = -1;
          if (hpRatio < 0.68) useIdx = f.reiInventory.indexOf('heal_potion');
          if (useIdx < 0 && hpRatio < 0.72 && f.reiShieldTimer <= 0) useIdx = f.reiInventory.indexOf('shield');
          if (useIdx < 0 && dist <= 9.5) useIdx = f.reiInventory.indexOf('bomb');
          if (useIdx < 0 && dist <= 8.0 && f.reiPowerItemTimer <= 0) useIdx = f.reiInventory.indexOf('power_up');
          if (useIdx < 0 && f.skill1Cooldown >= 3.5) useIdx = f.reiInventory.indexOf('ct_recovery');
          if (useIdx < 0 && f.reiSpeedItemTimer <= 0) useIdx = f.reiInventory.indexOf('speed_boots');
          if (useIdx >= 0) {
            out.reiUseItemSlot = useIdx;
            return out;
          }
        }

        // 4. App Special Attack (Skill 1 short press) — RHYTHM waits for beat based on difficulty!
        if (sim.canUseSkill1(f) && Math.random() < cfg.skillRate * 0.55) {
          if (f.reiActiveApp === 'rhythm') {
            const rating = evaluateReiRhythmTiming(sim.elapsed);
            const accTarget = this.difficulty === 'expert' ? 0.92 : this.difficulty === 'hard' ? 0.8 : this.difficulty === 'normal' ? 0.62 : 0.42;
            if (dist <= 5.2 && (rating === 'PERFECT' || (rating === 'GOOD' && Math.random() < accTarget) || Math.random() < (1 - accTarget) * 0.25)) {
              out.skill1Pressed = true;
              return out;
            }
          } else if (f.reiActiveApp === 'rpg') {
            if (f.reiShieldTimer <= 0 && (hpRatio < 0.78 || dist < 6.5)) {
              out.skill1Pressed = true;
              return out;
            }
          } else if (dist <= 11.0) {
            out.skill1Pressed = true;
            return out;
          }
        }
      } else if (f.imagination >= 30 && Math.random() < cfg.skillRate * 0.45) {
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
    const isConstTitan = f.characterId === 'construction' && f.constTitanTimer > 0;
    const effectiveRange =
      f.characterId === 'null'
        ? (f.nullForm === 'shot' ? 12.5 : f.nullForm === 'blade' ? 4.4 : 3.4)
        : isConstTitan
          ? 6.6
          : pref + 2.8;
    const minImag = isConstTitan
      ? wDef.combat.chargeImagination
      : f.characterId === 'unknown' && f.unknownPossessedTimer > 0
        ? 3
        : wDef.combat.normalImagination;
    if (isConstTitan) {
      if (f.isCharging) {
        // Hold until full charge completes, then release to unleash Titan punch
        out.attackHeld = f.chargeTimer < wDef.combat.chargeTime + 0.06;
        mem.wantCharge = out.attackHeld;
      } else if (dist <= effectiveRange && f.imagination >= minImag && f.attackCooldown <= 0) {
        out.attackHeld = true;
        mem.wantCharge = true;
      }
    } else if (dist <= effectiveRange && f.imagination >= minImag) {
      if (mem.wantCharge) {
        out.attackHeld = f.chargeTimer < wDef.combat.chargeTime + 0.05;
        if (!out.attackHeld) mem.wantCharge = false;
      } else {
        out.attackHeld = f.attackCooldown <= 0 && !f.wasAttackHeld;
      }
    }

    return out;
  }
}
