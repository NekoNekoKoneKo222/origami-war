import { FighterEntity, InputState, createEmptyInput } from './FighterEntity';

/**
 * Smart 2D platform fighter CPU controller:
 * - Recovers cleanly to the center platform when knocked off-stage (double jump + up-special).
 * - Picks nearest valid opponent (respecting teams in Team Battle / Boss Raid).
 * - Spaces normal, heavy, aerial, dash, and special attacks, plus shields/dodges incoming attacks.
 */
export class CpuController {
  private decisionCooldown = 0;
  private desiredStrafe: -1 | 0 | 1 = 0;

  public computeInput(self: FighterEntity, allFighters: FighterEntity[], dt: number): InputState {
    const inp = createEmptyInput();
    if (self.eliminated) return inp;

    this.decisionCooldown -= dt;

    // 1. Priority: Stage Recovery if off-stage!
    const stageLeft = 320;
    const stageRight = 960;
    const offStage = self.x < stageLeft || self.x > stageRight || self.y > 555;
    if (offStage) {
      if (self.x < 640) inp.right = true;
      else inp.left = true;

      if (self.y > 490 && self.vy > 40) {
        if (self.jumpsLeft > 0) {
          inp.jumpPressed = true;
          inp.up = true;
        } else if (!self.upSpecialUsed) {
          inp.up = true;
          inp.specialPressed = true;
        }
      }
      return inp;
    }

    // 2. Find nearest living opponent
    let target: FighterEntity | null = null;
    let bestDist = Infinity;
    for (const f of allFighters) {
      if (f === self || f.eliminated) continue;
      if (self.team > 0 && f.team === self.team) continue;
      const d = Math.hypot(f.x - self.x, f.y - self.y);
      if (d < bestDist) {
        bestDist = d;
        target = f;
      }
    }

    if (!target) return inp;

    const dx = target.x - self.x;
    const dy = target.y - self.y;
    const absDx = Math.abs(dx);
    const aggro = 0.45 + self.cpuLevel * 0.2; // lvl 1..3

    // 3. Defensive reaction if target is actively attacking nearby
    if (target.action === 'attack' && absDx < 110 && Math.abs(dy) < 75) {
      if (Math.random() < 0.25 * aggro) {
        inp.shieldHeld = true;
        if (Math.random() < 0.35) {
          inp.shieldPressed = true;
          if (dx > 0) inp.left = true;
          else inp.right = true;
        }
        return inp;
      }
    }

    // 4. Movement & platform chasing
    if (this.decisionCooldown <= 0) {
      this.decisionCooldown = 0.14 + Math.random() * 0.16;
      if (absDx > 82) {
        this.desiredStrafe = dx > 0 ? 1 : -1;
      } else if (absDx < 38) {
        this.desiredStrafe = dx > 0 ? -1 : 1;
      } else {
        this.desiredStrafe = 0;
      }
    }

    if (this.desiredStrafe < 0) inp.left = true;
    else if (this.desiredStrafe > 0) inp.right = true;

    if (absDx > 165 && self.onGround) {
      inp.dashHeld = true;
    }

    // Jump up to target on higher platform
    if (dy < -75 && self.onGround && Math.random() < 0.16) {
      inp.jumpPressed = true;
      inp.up = true;
    }
    // Drop down to lower platform
    if (dy > 85 && self.onGround && self.y < 510 && Math.random() < 0.1) {
      inp.down = true;
    }

    // 5. Offensive decisions
    if (self.action === 'idle' || self.action === 'run' || self.action === 'jump' || self.action === 'fall') {
      const roll = Math.random();
      if (absDx < 95 && Math.abs(dy) < 75 && roll < 0.08 * aggro) {
        // Close range attack
        if (dx > 0) inp.right = true;
        else inp.left = true;

        if (target.damage >= 85 && roll < 0.035 * aggro) {
          // Go for Heavy / Strong KO blow!
          inp.attackPressed = true;
        } else if (roll < 0.025 * aggro) {
          inp.down = true;
          inp.specialPressed = true;
        } else {
          inp.left = false;
          inp.right = false;
          inp.attackPressed = true;
        }
      } else if (absDx >= 115 && absDx < 360 && Math.abs(dy) < 90 && roll < 0.03 * aggro) {
        // Mid/long range special (projectile / summon / dash burst)
        if (dx > 0) inp.right = true;
        else inp.left = true;
        inp.specialPressed = true;
      }
    }

    return inp;
  }
}
