import { drawFighterArt } from '../ai/pixelArt';
import Phaser from 'phaser';
import type { FighterDef, SkillCondition, SkillDef } from '../types';

export interface InputState {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  jumpPressed: boolean;
  attackPressed: boolean;
  specialPressed: boolean;
  shieldHeld: boolean;
  shieldPressed: boolean;
  dashHeld: boolean;
}

export function createEmptyInput(): InputState {
  return {
    left: false,
    right: false,
    up: false,
    down: false,
    jumpPressed: false,
    attackPressed: false,
    specialPressed: false,
    shieldHeld: false,
    shieldPressed: false,
    dashHeld: false,
  };
}

export type FighterAction =
  | 'idle'
  | 'run'
  | 'jump'
  | 'fall'
  | 'attack'
  | 'shield'
  | 'dodge'
  | 'hitstun'
  | 'ledge'
  | 'respawn';

export interface ActiveHitbox {
  x: number;
  y: number;
  radius: number;
  skill: SkillDef;
  hitIds: Set<number>;
}

export class FighterEntity {
  public readonly slotIndex: number;
  public readonly label: string;
  public readonly isCpu: boolean;
  public readonly cpuLevel: number;
  public readonly team: number;
  public def: FighterDef;

  // Physics
  public x: number;
  public y: number;
  public vx = 0;
  public vy = 0;
  public facing: 1 | -1 = 1;
  public readonly halfW = 24;
  public readonly height = 74;
  public onGround = false;
  public dropThroughTimer = 0;
  public jumpsLeft = 2;
  public upSpecialUsed = false;

  // Combat stats
  public damage = 0;
  public stocks: number;
  public maxStocks: number;
  public eliminated = false;
  public kos = 0;
  public damageDealt = 0;
  public lastHitBySlot: number | null = null;
  public lastHitTimer = 0;

  // Action & frame data
  public action: FighterAction = 'idle';
  public actionTimer = 0; // frames remaining
  public activeSkill: SkillDef | null = null;
  public skillFrame = 0;
  public activeHitbox: ActiveHitbox | null = null;
  public invincibilityFrames = 0;
  public hitstunFrames = 0;
  public shieldHp = 100;
  public shieldBrokenFrames = 0;
  public ledgeCooldown = 0;
  public warpCooldown = 0;

  // Special ability states
  public counterWindow = 0;
  public reflectWindow = 0;
  public absorbWindow = 0;
  public floatTimer = 0;
  public transformTimer = 0;
  public weaponMode: 0 | 1 = 0; // 0 = balanced/speed, 1 = power
  public cooldowns: Record<'neutralSpecial' | 'sideSpecial' | 'upSpecial' | 'downSpecial', number> = {
    neutralSpecial: 0,
    sideSpecial: 0,
    upSpecial: 0,
    downSpecial: 0,
  };

  // Real-time Condition Trackers!
  public aerialHitsLanded = 0;
  public comboHitsLanded = 0;
  public comboResetTimer = 0;
  public justGuardedTimer = 0;
  public icTokens = 0; // Infinite Creation tokens earned on KO
  public customSkillsOwned: SkillDef[] = [];

  // Visuals
  public sprite: Phaser.GameObjects.Sprite;
  public overlayGfx: Phaser.GameObjects.Graphics;
  public nameText: Phaser.GameObjects.Text;
  public hitFlashFrames = 0;
  private animPhase = 0;

  constructor(
    scene: Phaser.Scene,
    slotIndex: number,
    label: string,
    def: FighterDef,
    spawnX: number,
    spawnY: number,
    stocks: number,
    isCpu: boolean,
    cpuLevel: number,
    team: number
  ) {
    this.slotIndex = slotIndex;
    this.label = label;
    this.def = def;
    this.x = spawnX;
    this.y = spawnY;
    this.stocks = stocks;
    this.maxStocks = stocks;
    this.isCpu = isCpu;
    this.cpuLevel = cpuLevel;
    this.team = team;
    this.facing = spawnX > 640 ? -1 : 1;

    const art=drawFighterArt(def);
    const key=art?`generated_${def.id}_${slotIndex}`:def.spriteKey;
    if(art&&!scene.textures.exists(key))scene.textures.addCanvas(key,art);
    this.sprite = scene.add.sprite(spawnX, spawnY, key);
    if(art) { this.def.spriteScale=0.34; this.def.tintColor=undefined; }
    this.sprite.setOrigin(0.5, 1.0);
    this.sprite.setScale(def.spriteScale);
    if (def.tintColor !== undefined) {
      this.sprite.setTint(def.tintColor);
    }
    this.sprite.setDepth(20 + slotIndex);

    this.overlayGfx = scene.add.graphics();
    this.overlayGfx.setDepth(30 + slotIndex);

    const tagColor = isCpu ? (def.isBoss ? '#ff3b5c' : '#ffd43b') : '#00f0ff';
    this.nameText = scene.add.text(spawnX, spawnY - 88, `${label} ${def.name}`, {
      fontFamily: '"Silkscreen", "Hiragino Kaku Gothic ProN", sans-serif',
      fontSize: '11px',
      color: tagColor,
      stroke: '#050712',
      strokeThickness: 3,
    });
    this.nameText.setOrigin(0.5, 1);
    this.nameText.setDepth(45);
  }

  public checkCondition(cond: SkillCondition): boolean {
    switch (cond.type) {
      case 'none':
        return true;
      case 'aerial_hits':
        return this.aerialHitsLanded >= (cond.threshold ?? 3);
      case 'damage_gte':
        return this.damage >= (cond.threshold ?? 100);
      case 'after_guard':
        return this.justGuardedTimer > 0;
      case 'airborne':
        return !this.onGround;
      case 'low_stock':
        return this.stocks <= (cond.threshold ?? 1);
      case 'combo_gte':
        return this.comboHitsLanded >= (cond.threshold ?? 2);
      default:
        return true;
    }
  }

  public getReadyConditionLabel(): string | null {
    const specials = [
      this.def.moveset.neutralSpecial,
      this.def.moveset.sideSpecial,
      this.def.moveset.upSpecial,
      this.def.moveset.downSpecial,
    ];
    for (const sp of specials) {
      if (sp.condition.type !== 'none' && this.checkCondition(sp.condition)) {
        return `発動可: ${sp.name}`;
      }
    }
    return null;
  }

  public tickTimers(dt: number): void {
    this.animPhase += dt * 10;
    if (this.invincibilityFrames > 0) this.invincibilityFrames--;
    if (this.hitFlashFrames > 0) this.hitFlashFrames--;
    if (this.dropThroughTimer > 0) this.dropThroughTimer -= dt;
    if (this.ledgeCooldown > 0) this.ledgeCooldown -= dt;
    if (this.warpCooldown > 0) this.warpCooldown -= dt;
    if (this.lastHitTimer > 0) {
      this.lastHitTimer -= dt;
      if (this.lastHitTimer <= 0) this.lastHitBySlot = null;
    }
    if (this.comboResetTimer > 0) {
      this.comboResetTimer -= dt;
      if (this.comboResetTimer <= 0) this.comboHitsLanded = 0;
    }
    if (this.justGuardedTimer > 0) this.justGuardedTimer -= dt;
    if (this.counterWindow > 0) this.counterWindow -= dt;
    if (this.reflectWindow > 0) this.reflectWindow -= dt;
    if (this.absorbWindow > 0) this.absorbWindow -= dt;
    if (this.floatTimer > 0) this.floatTimer -= dt;
    if (this.transformTimer > 0) this.transformTimer -= dt;
    if (this.shieldBrokenFrames > 0) this.shieldBrokenFrames--;

    for (const key of ['neutralSpecial', 'sideSpecial', 'upSpecial', 'downSpecial'] as const) {
      if (this.cooldowns[key] > 0) {
        this.cooldowns[key] = Math.max(0, this.cooldowns[key] - dt);
      }
    }
    if (this.action !== 'shield' && this.shieldHp < 100) {
      this.shieldHp = Math.min(100, this.shieldHp + dt * 18);
    }
  }

  public syncVisuals(showHitboxes: boolean): void {
    if (this.eliminated) {
      this.sprite.setVisible(false);
      this.overlayGfx.clear();
      this.nameText.setVisible(false);
      return;
    }

    this.sprite.setVisible(true);
    this.nameText.setVisible(true);
    this.sprite.setPosition(this.x, this.y);
    this.sprite.setFlipX(this.facing === -1);

    // Subtle procedural animation squash/stretch & lunge without breaking pixel silhouette
    let scaleX = this.def.spriteScale;
    let scaleY = this.def.spriteScale;
    let angle = 0;

    if (this.transformTimer > 0) {
      scaleX *= 1.14;
      scaleY *= 1.14;
    }

    if (this.action === 'run') {
      const bob = Math.sin(this.animPhase * 1.4);
      scaleY *= 1 + bob * 0.04;
      angle = this.facing * 5 * bob;
    } else if (this.action === 'attack' && this.activeSkill) {
      const isActive =
        this.skillFrame >= this.activeSkill.startupFrames &&
        this.skillFrame <= this.activeSkill.startupFrames + this.activeSkill.activeFrames;
      if (isActive) {
        scaleX *= 1.12;
        scaleY *= 0.94;
        angle = this.facing * 9;
      } else {
        angle = -this.facing * 5;
      }
    } else if (this.action === 'hitstun') {
      angle = -this.facing * 18;
    } else if (this.action === 'dodge') {
      angle = this.facing * 24;
    }

    const m=this.activeSkill?.motion;
    if(this.action==='attack'&&Array.isArray(m)&&m.length===3){
      const sk=this.activeSkill!;const idx=this.skillFrame<sk.startupFrames?0:this.skillFrame<sk.startupFrames+sk.activeFrames?1:2;
      const pose=m[idx];const clamp=(v:number,lo:number,hi:number,d:number)=>Number.isFinite(v)?Math.max(lo,Math.min(hi,v)):d;
      if(pose){scaleX=this.def.spriteScale*clamp(pose.scaleX,.7,1.35,1);scaleY=this.def.spriteScale*clamp(pose.scaleY,.7,1.35,1);angle=this.facing*clamp(pose.angle,-45,45,0);this.sprite.setPosition(this.x+this.facing*clamp(pose.offsetX,-15,15,0),this.y+clamp(pose.offsetY,-15,15,0));}
    }
    this.sprite.setScale(scaleX, scaleY);
    this.sprite.setAngle(angle);

    // Hit flash (Phaser 4 Fill Tint mode)
    if (this.hitFlashFrames > 0) {
      this.sprite.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    } else if (this.invincibilityFrames > 0 && Math.floor(this.invincibilityFrames / 3) % 2 === 0) {
      this.sprite.setAlpha(0.5);
      if (this.def.tintColor !== undefined) {
        this.sprite.setTint(this.def.tintColor).setTintMode(Phaser.TintModes.MULTIPLY);
      } else {
        this.sprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
      }
    } else {
      this.sprite.setAlpha(this.action === 'dodge' ? 0.45 : 1);
      if (this.transformTimer > 0) {
        this.sprite.setTint(0x66ffff).setTintMode(Phaser.TintModes.MULTIPLY);
      } else if (this.def.tintColor !== undefined) {
        this.sprite.setTint(this.def.tintColor).setTintMode(Phaser.TintModes.MULTIPLY);
      } else {
        this.sprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
      }
    }

    this.nameText.setPosition(this.x, this.y - this.height - 16);

    // Draw shield, counter/reflect/absorb aura, danger aura (100%+), and attack arc
    this.overlayGfx.clear();

    // High damage danger aura (>= 100%)
    if (this.damage >= 100) {
      const pulse = 0.25 + 0.15 * Math.sin(this.animPhase * 2.2);
      this.overlayGfx.lineStyle(2, 0xff3b5c, pulse + 0.35);
      this.overlayGfx.strokeCircle(this.x, this.y - this.height * 0.5, 42 + Math.sin(this.animPhase * 2) * 3);
    }

    // Shield bubble
    if (this.action === 'shield') {
      const r = Math.max(16, 44 * (this.shieldHp / 100));
      this.overlayGfx.fillStyle(0x00f0ff, 0.22);
      this.overlayGfx.fillCircle(this.x, this.y - this.height * 0.5, r);
      this.overlayGfx.lineStyle(2.5, 0x00f0ff, 0.85);
      this.overlayGfx.strokeCircle(this.x, this.y - this.height * 0.5, r);
    }

    // Counter / Reflect / Absorb rings
    if (this.counterWindow > 0) {
      this.overlayGfx.lineStyle(3, 0xff2a85, 0.9);
      this.overlayGfx.strokeCircle(this.x, this.y - this.height * 0.5, 46);
    } else if (this.reflectWindow > 0) {
      this.overlayGfx.lineStyle(3, 0xffd43b, 0.9);
      this.overlayGfx.strokeRect(this.x - 36, this.y - this.height - 6, 72, this.height + 12);
    } else if (this.absorbWindow > 0) {
      this.overlayGfx.fillStyle(0xb967ff, 0.25);
      this.overlayGfx.fillCircle(this.x, this.y - this.height * 0.5, 48);
      this.overlayGfx.lineStyle(2.5, 0xb967ff, 0.95);
      this.overlayGfx.strokeCircle(this.x, this.y - this.height * 0.5, 48);
    }

    // Active melee attack slash visual
    if (this.activeHitbox) {
      const colorNum = parseInt(this.activeHitbox.skill.effectColor.replace('#', ''), 16) || 0x00f0ff;
      this.overlayGfx.fillStyle(colorNum, 0.28);
      this.overlayGfx.fillCircle(this.activeHitbox.x, this.activeHitbox.y, this.activeHitbox.radius);
      this.overlayGfx.lineStyle(3, colorNum, 0.92);
      this.overlayGfx.strokeCircle(this.activeHitbox.x, this.activeHitbox.y, this.activeHitbox.radius);
    }

    if (showHitboxes) {
      this.overlayGfx.lineStyle(1.5, 0x2ee67b, 0.9);
      this.overlayGfx.strokeRect(this.x - this.halfW, this.y - this.height, this.halfW * 2, this.height);
    }
  }

  public destroy(): void {
    const textureKey=this.sprite.texture.key;const textures=this.sprite.scene.textures;this.sprite.destroy();if(textureKey.startsWith("generated_"))textures.remove(textureKey);
    this.overlayGfx.destroy();
    this.nameText.destroy();
  }
}
