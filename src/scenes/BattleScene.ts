import { touchKeys, consumeTouchPress } from '../platform';
import Phaser from 'phaser';
import type {
  FighterDef,
  FighterHudSnapshot,
  GameMode,
  GameSettings,
  MatchConfig,
  MatchResult,
  SkillDef,
  SkillSlot,
  StageDef,
} from '../types';
import { AI_BOSS_FIGHTER, INITIAL_FIGHTERS, INITIAL_STAGES, cloneFighter } from '../data/roster';
import { FighterEntity, InputState, createEmptyInput } from '../combat/FighterEntity';
import { CpuController } from '../combat/CpuController';
import type { AudioManager } from '../audio';

interface RuntimePlatform {
  baseX: number;
  baseY: number;
  x: number;
  y: number;
  width: number;
  height: number;
  passThrough: boolean;
  moving?: { axis: 'x' | 'y'; range: number; speed: number };
  breakable?: boolean;
  brokenTimer: number;
  conveyorSpeed?: number;
  tempLife?: number;
  sprite?: Phaser.GameObjects.Image;
  gfx?: Phaser.GameObjects.Graphics;
}

interface ProjectileEntity {
  id: number;
  ownerSlot: number;
  team: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  skill: SkillDef;
  life: number;
  kind: 'projectile' | 'summon' | 'time_bomb' | 'trap' | 'clone';
  gfx: Phaser.GameObjects.Graphics;
  hitIds: Set<number>;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: number;
  size: number;
  life: number;
  maxLife: number;
}

export interface BattleCallbacks {
  onHudUpdate: (
    hud: FighterHudSnapshot[],
    timeRemaining: number,
    mode: GameMode,
    icOpponentSkills: Array<{ ownerName: string; skill: SkillDef }>
  ) => void;
  onMatchEnd: (result: MatchResult) => void;
  onTutorialAction: (action: 'move' | 'jump' | 'attack' | 'special' | 'shield') => void;
  onBanner: (text: string, color?: string) => void;
}

export class BattleScene extends Phaser.Scene {
  public net?: import('../net/multiplayer').MultiplayerClient;
  private netTick=0;
  private lastSnapshot:any=null;
  private remoteVfx?: Phaser.GameObjects.Graphics;
  private local(f:FighterEntity) { return !f.isCpu && (!this.net?.online || f.slotIndex===this.net.slot); }
  private packState() {
    const keys=['x','y','vx','vy','facing','damage','stocks','eliminated','action','skillFrame','invincibilityFrames','hitFlashFrames','counterWindow','reflectWindow','absorbWindow','transformTimer','shieldHp','cooldowns','icTokens','aerialHitsLanded','comboHitsLanded','justGuardedTimer','kos','damageDealt','onGround'];
    return {time:this.timeRemaining,elapsed:this.matchElapsed,fighters:this.fighters.map(f=>({...Object.fromEntries(keys.map(k=>[k,(f as any)[k]])),activeSkill:f.activeSkill,activeHitbox:f.activeHitbox?{...f.activeHitbox,hitIds:[]}:null})),projectiles:this.projectiles.map(p=>({x:p.x,y:p.y,radius:p.radius,color:p.skill.effectColor})),platforms:this.platforms.map(p=>({x:p.x,y:p.y,width:p.width,height:p.height,brokenTimer:p.brokenTimer,tempLife:p.tempLife}))};
  }
  private applyRemote(dt:number) {
    const n=this.net!;n.send({type:'input',input:this.readPlayerInput()});
    const snap=n.snapshot;if(!snap)return;
    if(snap!==this.lastSnapshot){this.lastSnapshot=snap;this.timeRemaining=snap.time;this.matchElapsed=snap.elapsed;
      for(let i=0;i<this.fighters.length;i++){const f=this.fighters[i],v=snap.fighters[i];if(!v)continue;const {x,y,...rest}=v;Object.assign(f,rest);if(Math.hypot(f.x-x,f.y-y)>180){f.x=x;f.y=y;}}
      for(let i=0;i<this.platforms.length;i++){const v=snap.platforms[i];if(v)Object.assign(this.platforms[i],v);}
      this.pushHud();
    }
    for(let i=0;i<this.fighters.length;i++){const f=this.fighters[i],v=snap.fighters[i];if(v){f.x+=(v.x-f.x)*.55;f.y+=(v.y-f.y)*.55;f.syncVisuals(false);}}
    this.renderStage();this.remoteVfx??=this.add.graphics().setDepth(55);this.remoteVfx.clear();
    for(const p of snap.projectiles||[]){this.remoteVfx.fillStyle(parseInt(p.color.slice(1),16)||0xffffff,.9);this.remoteVfx.fillCircle(p.x,p.y,p.radius);}
    for(const p of snap.platforms.slice(this.platforms.length)){if(p.tempLife){this.remoteVfx.fillStyle(0xffd43b,.8);this.remoteVfx.fillRect(p.x-p.width/2,p.y-p.height/2,p.width,p.height);}}
    this.updateCamera(dt);
  }

  private audio!: AudioManager;
  private callbacks!: BattleCallbacks;
  private settings!: GameSettings;

  private fighters: FighterEntity[] = [];
  private cpuControllers = new Map<number, CpuController>();
  private platforms: RuntimePlatform[] = [];
  private projectiles: ProjectileEntity[] = [];
  private sparks: SparkParticle[] = [];

  private bgImage?: Phaser.GameObjects.Image;
  private stageGfx!: Phaser.GameObjects.Graphics;
  private vfxGfx!: Phaser.GameObjects.Graphics;

  private currentStage: StageDef = INITIAL_STAGES[0];
  private matchConfig: MatchConfig | null = null;
  public isAttractMode = true;
  public isPaused = false;
  public matchEnded = false;

  public timeRemaining = 180;
  private matchElapsed = 0;
  private simAccum = 0;
  private hitstopFrames = 0;
  private slowMoTimer = 0;
  private shakeTimer = 0;
  private shakeIntensity = 0;
  private hudThrottle = 0;
  private nextProjId = 1;

  // Input keys
  private keys: Record<string, Phaser.Input.Keyboard.Key> = {};
  private prevInputState = { jump: false, attack: false, special: false, shield: false };

  // Roster lookup
  private getAllFighters: () => FighterDef[] = () => INITIAL_FIGHTERS;
  private getAllStages: () => StageDef[] = () => INITIAL_STAGES;

  constructor() {
    super({ key: 'BattleScene' });
  }

  public bindExternal(
    audio: AudioManager,
    settings: GameSettings,
    callbacks: BattleCallbacks,
    getAllFighters: () => FighterDef[],
    getAllStages: () => StageDef[]
  ): void {
    this.audio = audio;
    this.settings = settings;
    this.callbacks = callbacks;
    this.getAllFighters = getAllFighters;
    this.getAllStages = getAllStages;
  }

  public updateSettings(settings: GameSettings): void {
    this.settings = settings;
  }

  public preload(): void {
    this.load.image('neon_arena_bg', 'assets/backgrounds/neon_arena_bg.png');
    this.load.image('platform_neon', 'assets/sprites/platform_neon.png');
    this.load.image('fighter_blade', 'assets/sprites/fighter_blade.png');
    this.load.image('fighter_volt', 'assets/sprites/fighter_volt.png');
    this.load.image('fighter_gravity', 'assets/sprites/fighter_gravity.png');
    this.load.image('fighter_paper', 'assets/sprites/fighter_paper.png');
    this.load.image('fighter_traffic', 'assets/sprites/fighter_traffic.png');
    this.load.image('fighter_glitch', 'assets/sprites/fighter_glitch.png');
    this.load.image('fighter_toy', 'assets/sprites/fighter_toy.png');
    this.load.image('fighter_water', 'assets/sprites/fighter_water.png');
    this.load.image('boss_overlord', 'assets/sprites/boss_overlord.png');
  }

  public create(): void {
    this.cameras.main.setBackgroundColor('#070918');

    this.bgImage = this.add.image(640, 360, 'neon_arena_bg');
    this.bgImage.setDisplaySize(1480, 840);
    this.bgImage.setDepth(0);
    this.bgImage.setScrollFactor(0.18);

    this.stageGfx = this.add.graphics().setDepth(8);
    this.vfxGfx = this.add.graphics().setDepth(60);

    // Setup keyboard bindings
    if (this.input.keyboard) {
      const codes = Phaser.Input.Keyboard.KeyCodes;
      this.keys = {
        A: this.input.keyboard.addKey(codes.A, false),
        D: this.input.keyboard.addKey(codes.D, false),
        W: this.input.keyboard.addKey(codes.W, false),
        S: this.input.keyboard.addKey(codes.S, false),
        J: this.input.keyboard.addKey(codes.J, false),
        K: this.input.keyboard.addKey(codes.K, false),
        L: this.input.keyboard.addKey(codes.L, false),
        SHIFT: this.input.keyboard.addKey(codes.SHIFT, false),
        LEFT: this.input.keyboard.addKey(codes.LEFT, false),
        RIGHT: this.input.keyboard.addKey(codes.RIGHT, false),
        UP: this.input.keyboard.addKey(codes.UP, false),
        DOWN: this.input.keyboard.addKey(codes.DOWN, false),
        SPACE: this.input.keyboard.addKey(codes.SPACE, false),
      };
    }

    this.startAttractDemo();
  }

  public startAttractDemo(): void {
    this.remoteVfx?.clear();
    this.isAttractMode = true;
    this.isPaused = false;
    this.matchEnded = false;
    const demoConfig: MatchConfig = {
      mode: 'cpu',
      stocks: 99,
      timeLimitSec: 300,
      stageId: 'neon_skydeck',
      hazardsEnabled: true,
      slots: [
        { slotIndex: 0, fighterId: 'blade', isCpu: true, cpuLevel: 2, team: 0, label: 'CPU 1' },
        { slotIndex: 1, fighterId: 'traffic', isCpu: true, cpuLevel: 2, team: 0, label: 'CPU 2' },
      ],
    };
    this.loadMatch(demoConfig, true);
  }

  public startMatch(config: MatchConfig): void {
    this.isAttractMode = false;
    this.isPaused = false;
    this.matchEnded = false;
    this.loadMatch(config, false);
  }

  private clearEntities(): void {
    for (const f of this.fighters) f.destroy();
    this.fighters = [];
    this.cpuControllers.clear();

    for (const p of this.platforms) {
      p.sprite?.destroy();
      p.gfx?.destroy();
    }
    this.platforms = [];

    for (const pr of this.projectiles) pr.gfx.destroy();
    this.projectiles = [];
    this.sparks = [];
  }

  private loadMatch(config: MatchConfig, attract: boolean): void {
    this.clearEntities();
    this.remoteVfx?.clear();this.lastSnapshot=null;this.netTick=0;
    this.matchConfig = config;
    this.timeRemaining = config.timeLimitSec;
    this.matchElapsed = 0;
    this.hitstopFrames = 0;
    this.slowMoTimer = 0;
    this.shakeTimer = 0;

    const stages = this.getAllStages();
    this.currentStage = stages.find((s) => s.id === config.stageId) || INITIAL_STAGES[0];

    if (this.bgImage) {
      this.bgImage.setTint(this.currentStage.bgTint);
    }

    // Build platforms
    for (const pd of this.currentStage.platforms) {
      const rp: RuntimePlatform = {
        baseX: pd.x,
        baseY: pd.y,
        x: pd.x,
        y: pd.y,
        width: pd.width,
        height: pd.height,
        passThrough: pd.passThrough,
        moving: pd.moving,
        breakable: pd.breakable,
        brokenTimer: 0,
        conveyorSpeed: pd.conveyorSpeed,
      };
      if (!pd.passThrough) {
        const img = this.add.image(pd.x, pd.y + 12, 'platform_neon');
        img.setDisplaySize(pd.width + 24, 96);
        img.setDepth(10);
        rp.sprite = img;
      } else {
        rp.gfx = this.add.graphics().setDepth(11);
      }
      this.platforms.push(rp);
    }

    // Spawn fighters
    const roster = [...(this.net?.online ? this.net.roster : []), ...this.getAllFighters(), AI_BOSS_FIGHTER];
    const spawns = this.currentStage.spawnPoints;

    for (let i = 0; i < config.slots.length; i++) {
      const slot = config.slots[i];
      const baseDef = roster.find((f) => f.id === slot.fighterId) || INITIAL_FIGHTERS[i % INITIAL_FIGHTERS.length];
      const def = cloneFighter(baseDef);

      // Infinite Creation mode: everyone starts with uniform balanced base stats!
      if (config.mode === 'infinite_creation' && !def.isBoss) {
        def.stats = {
          moveSpeed: 360,
          weight: 1.0,
          jumpForce: 600,
          attackRange: 1.02,
          knockbackPower: 1.0,
        };
      }

      const sp = spawns[i % spawns.length];
      const stocks = def.isBoss ? Math.max(4, config.stocks + 2) : config.stocks;
      const entity = new FighterEntity(
        this,
        slot.slotIndex,
        slot.label,
        def,
        sp.x,
        sp.y,
        stocks,
        slot.isCpu,
        slot.cpuLevel,
        slot.team
      );
      if (config.mode === 'infinite_creation') {
        // Give 1 starter forge token in Infinite Creation so player can test immediately or earn more on KO
        entity.icTokens = 1;
      }
      this.fighters.push(entity);
      if (slot.isCpu) {
        this.cpuControllers.set(slot.slotIndex, new CpuController());
      }
    }

    if (!attract && this.callbacks) {
      this.callbacks.onBanner('FIGHT! 戦闘開始！', '#00f0ff');
      this.pushHud();
    }
  }

  public equipCustomSkillToPlayer(skill: SkillDef, slot: SkillSlot): void {
    const p1 = this.fighters.find((f) => this.local(f));
    if (!p1) return;
    p1.def.moveset[slot] = { ...skill, slot };
    p1.customSkillsOwned.push({ ...skill, slot });
    if (p1.icTokens > 0) p1.icTokens--;
    this.audio?.playSfx('special', 1.25);
    this.callbacks?.onBanner(`新必殺技「${skill.name}」を装備！`, '#ffd43b');
    this.pushHud();
  }

  public getPlayerEntity(): FighterEntity | null {
    return this.fighters.find((f) => this.local(f)) || this.fighters[0] || null;
  }

  public getDebugState() {
    const p1 = this.getPlayerEntity();
    return {
      mode: this.matchConfig?.mode ?? 'cpu',
      score: p1 ? p1.kos * 100 + Math.round(p1.damageDealt) : 0,
      lives: p1 ? p1.stocks : 0,
      damage: p1 ? Math.round(p1.damage) : 0,
      timeRemaining: Math.ceil(this.timeRemaining),
      player: p1
        ? {
            x: Math.round(p1.x),
            y: Math.round(p1.y),
            vx: Math.round(p1.vx),
            vy: Math.round(p1.vy),
            action: p1.action,
          }
        : null,
      fightersCount: this.fighters.length,
    };
  }

  public sim(seconds: number): void {
    const dt = 1 / 60;
    const steps = Math.max(1, Math.round(seconds / dt));
    for (let i = 0; i < steps; i++) {
      this.stepFixed(dt);
    }
  }

  public update(_time: number, delta: number): void {
    if (this.isPaused) return;
    const clampedDt = Math.min(delta / 1000, 0.05);
    const timeScale = this.slowMoTimer > 0 ? 0.28 : 1.0;
    if (this.slowMoTimer > 0) this.slowMoTimer -= clampedDt;

    this.simAccum += clampedDt * timeScale;
    const fixedDt = 1 / 60;
    let guard = 0;
    while (this.simAccum >= fixedDt && guard < 4) {
      this.stepFixed(fixedDt);
      this.simAccum -= fixedDt;
      guard++;
    }
  }

  private readPlayerInput(): InputState {
    const inp = createEmptyInput();
    // Avoid stealing keys while user is typing in an input/textarea (e.g. Infinite Creation drawer)
    const activeTag = document.activeElement?.tagName;
    if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') {
      return inp;
    }

    inp.left = Boolean(this.keys.A?.isDown || this.keys.LEFT?.isDown);
    inp.right = Boolean(this.keys.D?.isDown || this.keys.RIGHT?.isDown);
    inp.up = Boolean(this.keys.W?.isDown || this.keys.UP?.isDown);
    inp.down = Boolean(this.keys.S?.isDown || this.keys.DOWN?.isDown);
    inp.dashHeld = Boolean(this.keys.SHIFT?.isDown);
    inp.shieldHeld = Boolean(this.keys.L?.isDown);

    let jumpDown = Boolean(this.keys.W?.isDown || this.keys.UP?.isDown || this.keys.SPACE?.isDown);
    let atkDown = Boolean(this.keys.J?.isDown);
    let spDown = Boolean(this.keys.K?.isDown);
    let shDown = Boolean(this.keys.L?.isDown);

    inp.left ||= touchKeys.has('A');inp.right ||= touchKeys.has('D');inp.up ||= touchKeys.has('W');inp.down ||= touchKeys.has('S');inp.dashHeld ||= touchKeys.has('SHIFT');inp.shieldHeld ||= touchKeys.has('L');jumpDown ||= touchKeys.has('SPACE');atkDown ||= touchKeys.has('J');spDown ||= touchKeys.has('K');shDown ||= touchKeys.has('L');
    // Hardware Gamepad support (navigator.getGamepads)
    try {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads && pads[0];
      if (pad) {
        if (pad.axes[0] < -0.35 || pad.buttons[14]?.pressed) inp.left = true;
        if (pad.axes[0] > 0.35 || pad.buttons[15]?.pressed) inp.right = true;
        if (pad.axes[1] < -0.35 || pad.buttons[12]?.pressed) inp.up = true;
        if (pad.axes[1] > 0.35 || pad.buttons[13]?.pressed) inp.down = true;
        if (pad.buttons[0]?.pressed || pad.buttons[3]?.pressed) jumpDown = true;
        if (pad.buttons[2]?.pressed) atkDown = true;
        if (pad.buttons[1]?.pressed) spDown = true;
        if (pad.buttons[4]?.pressed || pad.buttons[5]?.pressed) {
          shDown = true;
          inp.shieldHeld = true;
        }
        if (pad.buttons[6]?.pressed || pad.buttons[7]?.pressed) inp.dashHeld = true;
      }
    } catch {
      // ignore gamepad permission issues
    }

    inp.jumpPressed = consumeTouchPress('SPACE') || (jumpDown && !this.prevInputState.jump);
    inp.attackPressed = consumeTouchPress('J') || (atkDown && !this.prevInputState.attack);
    inp.specialPressed = consumeTouchPress('K') || (spDown && !this.prevInputState.special);
    inp.shieldPressed = consumeTouchPress('L') || (shDown && !this.prevInputState.shield);

    this.prevInputState.jump = jumpDown;
    this.prevInputState.attack = atkDown;
    this.prevInputState.special = spDown;
    this.prevInputState.shield = shDown;

    return inp;
  }

  private stepFixed(dt: number): void {
    if(this.net?.online && !this.net.host && !this.isAttractMode){this.applyRemote(dt);return;}
    if (this.hitstopFrames > 0) {
      this.hitstopFrames--;
      this.renderVfx(dt);
      return;
    }

    this.matchElapsed += dt;
    if (!this.isAttractMode && !this.matchEnded && this.matchConfig && this.matchConfig.mode !== 'training' && this.matchConfig.mode !== 'sandbox') {
      this.timeRemaining = Math.max(0, this.timeRemaining - dt);
      if (this.timeRemaining <= 0) {
        this.finishMatchByTime();
      }
    }

    // Update moving / breakable / temp platforms
    for (let i = this.platforms.length - 1; i >= 0; i--) {
      const p = this.platforms[i];
      if (p.moving) {
        const off = Math.sin(this.matchElapsed * p.moving.speed) * p.moving.range;
        if (p.moving.axis === 'x') p.x = p.baseX + off;
        else p.y = p.baseY + off;
      }
      if (p.brokenTimer > 0) {
        p.brokenTimer = Math.max(0, p.brokenTimer - dt);
      }
      if (p.tempLife !== undefined) {
        p.tempLife -= dt;
        if (p.tempLife <= 0) {
          p.gfx?.destroy();
          this.platforms.splice(i, 1);
        }
      }
    }

    // Step each fighter
    const p1Input = !this.isAttractMode ? this.readPlayerInput() : createEmptyInput();
    for (const f of this.fighters) {
      if (f.eliminated) continue;
      f.tickTimers(dt);
      const inp = f.isCpu
        ? this.cpuControllers.get(f.slotIndex)?.computeInput(f, this.fighters, dt) ?? createEmptyInput()
        : this.local(f) ? p1Input : this.net?.takeInput(f.slotIndex) ?? createEmptyInput();

      if (this.local(f) && !this.isAttractMode) {
        if (inp.left || inp.right) this.callbacks?.onTutorialAction('move');
        if (inp.jumpPressed) this.callbacks?.onTutorialAction('jump');
        if (inp.attackPressed) this.callbacks?.onTutorialAction('attack');
        if (inp.specialPressed) this.callbacks?.onTutorialAction('special');
        if (inp.shieldHeld || inp.shieldPressed) this.callbacks?.onTutorialAction('shield');
      }

      this.updateFighter(f, inp, dt);
    }

    // Step projectiles / summons / bombs / traps / clones
    this.updateProjectiles(dt);

    // Resolve melee hitbox collisions
    this.resolveMeleeHits();

    // Draw stage, platforms, gimmicks, fighter visuals, and sparks
    this.renderStage();
    for (const f of this.fighters) {
      f.syncVisuals(this.settings?.showHitboxes ?? false);
    }
    this.renderVfx(dt);
    this.updateCamera(dt);

    if(this.net?.online && this.net.host && ++this.netTick%3===0) this.net.send({type:"state",snapshot:this.packState()});
    // Throttled HUD update (~15 Hz)
    this.hudThrottle += dt;
    if (!this.isAttractMode && this.hudThrottle >= 0.066) {
      this.hudThrottle = 0;
      this.pushHud();
    }
  }

  private updateFighter(f: FighterEntity, inp: InputState, dt: number): void {
    const speedMult = (f.transformTimer > 0 ? 1.15 : 1.0) * (f.weaponMode === 0 ? 1.06 : 0.94);
    const moveSpeed = f.def.stats.moveSpeed * speedMult * (inp.dashHeld ? 1.32 : 1.0);

    // Ledge grab state
    if (f.action === 'ledge') {
      f.vx = 0;
      f.vy = 0;
      f.actionTimer--;
      if (inp.jumpPressed || inp.up || inp.attackPressed || inp.left || inp.right || f.actionTimer <= 0) {
        f.action = 'jump';
        f.vy = -f.def.stats.jumpForce * 0.95;
        f.vx = (f.x < 640 ? 1 : -1) * 230;
        f.invincibilityFrames = 14;
        f.ledgeCooldown = 0.7;
        f.jumpsLeft = 1;
        f.upSpecialUsed = false;
        this.audio?.playSfx('jump', 1.15);
      }
      return;
    }

    // Hitstun state
    if (f.action === 'hitstun') {
      f.hitstunFrames--;
      // Directional Influence (DI)
      if (inp.left) f.vx -= 220 * dt;
      if (inp.right) f.vx += 220 * dt;

      // High-knockback afterimages!
      if (this.settings?.quality !== 'low' && Math.hypot(f.vx, f.vy) > 420 && f.hitstunFrames % 3 === 0) {
        this.spawnAfterimage(f);
      }

      if (f.hitstunFrames <= 0) {
        f.action = f.onGround ? 'idle' : 'fall';
      }
    } else if (f.action === 'dodge') {
      f.actionTimer--;
      if (f.actionTimer <= 0) {
        f.action = f.onGround ? 'idle' : 'fall';
      }
    } else if (f.action === 'attack' && f.activeSkill) {
      f.skillFrame++;
      const sk = f.activeSkill;
      const start = sk.startupFrames;
      const end = start + sk.activeFrames;
      const total = end + sk.recoveryFrames;

      if (f.skillFrame === start) {
        this.triggerSkillExecution(f, sk);
      }

      if (f.skillFrame >= start && f.skillFrame < end) {
        if (f.activeHitbox) {
          const reach = Math.min(sk.range * f.def.stats.attackRange * 0.65, 95);
          f.activeHitbox.x = f.x + f.facing * reach;
          f.activeHitbox.y = f.y - f.height * 0.52;
        }
      } else {
        f.activeHitbox = null;
      }

      // Slight air drift during aerials
      if (!f.onGround) {
        if (inp.left) f.vx = Math.max(f.vx - 600 * dt, -moveSpeed * 0.75);
        if (inp.right) f.vx = Math.min(f.vx + 600 * dt, moveSpeed * 0.75);
      } else {
        f.vx *= 0.84;
      }

      if (f.skillFrame >= total) {
        f.activeSkill = null;
        f.activeHitbox = null;
        f.action = f.onGround ? 'idle' : 'fall';
      }
    } else {
      // Neutral / controllable states
      if (inp.shieldHeld && f.onGround && f.shieldBrokenFrames <= 0) {
        // Dodge Roll if pressing left/right + shield
        if ((inp.left || inp.right) && (inp.shieldPressed || f.action === 'shield')) {
          f.action = 'dodge';
          f.actionTimer = 18;
          f.invincibilityFrames = 11;
          f.facing = inp.right ? 1 : -1;
          f.vx = f.facing * 430;
          this.audio?.playSfx('dash', 1.1);
        } else {
          f.action = 'shield';
          f.vx *= 0.75;
          f.shieldHp = Math.max(0, f.shieldHp - dt * 26);
          if (f.shieldHp <= 0) {
            f.shieldBrokenFrames = 90;
            f.hitstunFrames = 75;
            f.action = 'hitstun';
            this.spawnSparks(f.x, f.y - 40, 0x00f0ff, 14);
          }
        }
      } else if (inp.shieldPressed && !f.onGround) {
        // Air dodge
        f.action = 'dodge';
        f.actionTimer = 20;
        f.invincibilityFrames = 11;
        f.vx = (inp.right ? 1 : inp.left ? -1 : 0) * 320;
        f.vy = -120;
        this.audio?.playSfx('dash', 1.2);
      } else {
        // Movement
        if (inp.left) {
          f.facing = -1;
          f.vx = Phaser.Math.Linear(f.vx, -moveSpeed, f.onGround ? 0.34 : 0.16);
        } else if (inp.right) {
          f.facing = 1;
          f.vx = Phaser.Math.Linear(f.vx, moveSpeed, f.onGround ? 0.34 : 0.16);
        } else {
          f.vx *= f.onGround ? 0.74 : 0.94;
          if (Math.abs(f.vx) < 8) f.vx = 0;
        }

        // Drop through pass-through platform
        if (inp.down && f.onGround) {
          f.dropThroughTimer = 0.24;
          f.onGround = false;
          f.y += 4;
        }

        // Jump / Double Jump
        if (inp.jumpPressed && f.jumpsLeft > 0) {
          f.vy = -f.def.stats.jumpForce;
          f.onGround = false;
          f.jumpsLeft--;
          f.action = 'jump';
          this.audio?.playSfx('jump', f.jumpsLeft === 0 ? 1.2 : 1.0);
          this.spawnSparks(f.x, f.y, 0x00f0ff, 5);
        }

        // Attacks (J)
        if (inp.attackPressed) {
          let chosen: SkillDef;
          if (!f.onGround) {
            chosen = f.def.moveset.aerial;
          } else if (inp.dashHeld && Math.abs(f.vx) > 120) {
            chosen = f.def.moveset.dash;
            f.vx = f.facing * moveSpeed * 1.15;
          } else if (inp.left || inp.right) {
            chosen = f.def.moveset.heavy;
          } else {
            chosen = f.def.moveset.normal;
          }
          this.beginSkill(f, chosen);
        } else if (inp.specialPressed) {
          // 4 Specials (K + direction)
          let slotKey: 'neutralSpecial' | 'sideSpecial' | 'upSpecial' | 'downSpecial' = 'neutralSpecial';
          if (inp.up) slotKey = 'upSpecial';
          else if (inp.down) slotKey = 'downSpecial';
          else if (inp.left || inp.right) slotKey = 'sideSpecial';

          const chosen = f.def.moveset[slotKey];
          if (slotKey === 'upSpecial' && f.upSpecialUsed) {
            // already used up-special until landing
          } else if (f.cooldowns[slotKey] > 0) {
            // on cooldown
          } else if (!f.checkCondition(chosen.condition)) {
            if (!f.isCpu) {
              this.callbacks?.onBanner(`発動条件未達成: ${chosen.condition.labelJp}`, '#ff9f1c');
            }
          } else {
            f.cooldowns[slotKey] = chosen.cooldownSec;
            if (slotKey === 'upSpecial') f.upSpecialUsed = true;
            this.beginSkill(f, chosen);
          }
        } else {
          f.action = f.onGround ? (Math.abs(f.vx) > 25 ? 'run' : 'idle') : f.vy < 0 ? 'jump' : 'fall';
        }
      }
    }

    // Apply gravity + stage gimmicks
    let gravity = 1480;
    if (f.floatTimer > 0) gravity *= 0.35;
    if (inp.down && !f.onGround && f.vy > 0) gravity *= 1.45; // fast fall

    if (this.matchConfig?.hazardsEnabled !== false) {
      for (const g of this.currentStage.gimmicks) {
        const inZone =
          Math.abs(f.x - g.x) <= g.width * 0.5 + f.halfW &&
          f.y >= g.y - g.height * 0.5 &&
          f.y - f.height <= g.y + g.height * 0.5;
        if (!inZone) continue;

        if (g.type === 'trampoline' && f.vy >= 0) {
          f.vy = -g.power;
          f.onGround = false;
          f.jumpsLeft = 2;
          f.upSpecialUsed = false;
          this.audio?.playSfx('jump', 1.35);
          this.spawnSparks(g.x, g.y, 0x2ee67b, 8);
        } else if (g.type === 'gravity_zone') {
          gravity *= g.power;
        } else if (g.type === 'wind') {
          f.vx += g.power * dt * 3.5;
        } else if (g.type === 'water') {
          gravity *= 0.45;
          f.vx *= 0.92;
          f.vy *= 0.92;
        } else if (g.type === 'warp_gate' && f.warpCooldown <= 0 && g.targetX !== undefined && g.targetY !== undefined) {
          f.x = g.targetX;
          f.y = g.targetY;
          f.warpCooldown = 1.6;
          this.audio?.playSfx('special', 1.3);
          this.spawnSparks(f.x, f.y - 36, 0xb967ff, 12);
        }
      }
    }

    f.vy = Math.min(920, f.vy + gravity * dt);
    const prevY = f.y;
    f.x += f.vx * dt;
    f.y += f.vy * dt;

    // Platform collisions & Ledge Grab
    f.onGround = false;
    for (const p of this.platforms) {
      if (p.brokenTimer > 0) continue;
      const top = p.y - p.height * 0.5;
      const left = p.x - p.width * 0.5;
      const right = p.x + p.width * 0.5;

      const withinX = f.x + f.halfW * 0.7 > left && f.x - f.halfW * 0.7 < right;
      const crossedTop = prevY <= top + 10 && f.y >= top;

      if (withinX && crossedTop && f.vy >= 0) {
        if (p.passThrough && f.dropThroughTimer > 0) continue;
        f.y = top;
        f.vy = 0;
        f.onGround = true;
        f.jumpsLeft = 2;
        f.upSpecialUsed = false;
        if (p.conveyorSpeed && this.matchConfig?.hazardsEnabled !== false) {
          f.x += p.conveyorSpeed * dt;
        }
        if (p.breakable && f.action === 'hitstun') {
          p.brokenTimer = 4.0;
          this.spawnSparks(p.x, p.y, 0xff9f1c, 12);
        }
      }

      // Ledge grab check on solid main platform edges!
      if (!p.passThrough && !f.onGround && f.vy > 0 && f.ledgeCooldown <= 0 && f.action !== 'hitstun') {
        const nearLeftLedge = Math.abs(f.x - left) < 26 && Math.abs(f.y - (top + 28)) < 32;
        const nearRightLedge = Math.abs(f.x - right) < 26 && Math.abs(f.y - (top + 28)) < 32;
        if (nearLeftLedge || nearRightLedge) {
          f.action = 'ledge';
          f.actionTimer = 75;
          f.x = nearLeftLedge ? left - 10 : right + 10;
          f.y = top + 34;
          f.vx = 0;
          f.vy = 0;
          f.facing = nearLeftLedge ? 1 : -1;
          f.invincibilityFrames = 24;
          this.spawnSparks(f.x, top, 0x00f0ff, 6);
          break;
        }
      }
    }

    // Blast Zone KO Check!
    const bz = this.currentStage.blastZones;
    if (f.x < bz.left || f.x > bz.right || f.y < bz.top || f.y > bz.bottom) {
      this.handleKO(f);
    }
  }

  private beginSkill(f: FighterEntity, skill: SkillDef): void {
    f.action = 'attack';
    f.activeSkill = skill;
    f.skillFrame = 0;
    f.activeHitbox = null;
    if (skill.invincibilityFrames > 0) {
      f.invincibilityFrames = Math.max(f.invincibilityFrames, skill.invincibilityFrames);
    }
    if (skill.slot === 'upSpecial') {
      f.vy = -f.def.stats.jumpForce * 1.12;
      f.vx = f.facing * 170;
      f.onGround = false;
    }
  }

  private triggerSkillExecution(f: FighterEntity, sk: SkillDef): void {
    const colorNum = parseInt(sk.effectColor.replace('#', ''), 16) || 0x00f0ff;

    if (sk.selfDamage && sk.selfDamage > 0) {
      f.damage = Math.min(999, f.damage + sk.selfDamage);
    }

    // Reset condition counter if it was a conditional skill
    if (sk.condition.type === 'aerial_hits') f.aerialHitsLanded = 0;
    if (sk.condition.type === 'after_guard') f.justGuardedTimer = 0;

    switch (sk.abilityType) {
      case 'projectile':
      case 'summon': {
        this.audio?.playSfx('special', sk.abilityType === 'summon' ? 0.85 : 1.05);
        const speed = sk.projectileSpeed ?? 620;
        const proj: ProjectileEntity = {
          id: this.nextProjId++,
          ownerSlot: f.slotIndex,
          team: f.team,
          x: f.x + f.facing * 42,
          y: f.y - f.height * 0.5,
          vx: f.facing * speed,
          vy: 0,
          radius: sk.abilityType === 'summon' ? 38 : 18,
          skill: sk,
          life: sk.abilityType === 'summon' ? 1.5 : 1.3,
          kind: sk.abilityType,
          gfx: this.add.graphics().setDepth(35),
          hitIds: new Set(),
        };
        this.projectiles.push(proj);
        break;
      }

      case 'time_bomb': {
        this.audio?.playSfx('special', 1.1);
        const bomb: ProjectileEntity = {
          id: this.nextProjId++,
          ownerSlot: f.slotIndex,
          team: f.team,
          x: f.x + f.facing * 32,
          y: f.y - f.height * 0.6,
          vx: f.facing * 260,
          vy: -260,
          radius: 16,
          skill: sk,
          life: 1.6,
          kind: 'time_bomb',
          gfx: this.add.graphics().setDepth(35),
          hitIds: new Set(),
        };
        this.projectiles.push(bomb);
        break;
      }

      case 'trap': {
        this.audio?.playSfx('special', 0.95);
        const trap: ProjectileEntity = {
          id: this.nextProjId++,
          ownerSlot: f.slotIndex,
          team: f.team,
          x: f.x + f.facing * 36,
          y: f.y - 6,
          vx: 0,
          vy: 0,
          radius: 26,
          skill: sk,
          life: 8.0,
          kind: 'trap',
          gfx: this.add.graphics().setDepth(32),
          hitIds: new Set(),
        };
        this.projectiles.push(trap);
        break;
      }

      case 'clone': {
        this.audio?.playSfx('special', 1.25);
        const clone: ProjectileEntity = {
          id: this.nextProjId++,
          ownerSlot: f.slotIndex,
          team: f.team,
          x: f.x + f.facing * 45,
          y: f.y - f.height * 0.5,
          vx: f.facing * 310,
          vy: 0,
          radius: 28,
          skill: sk,
          life: 3.5,
          kind: 'clone',
          gfx: this.add.graphics().setDepth(34),
          hitIds: new Set(),
        };
        this.projectiles.push(clone);
        break;
      }

      case 'teleport': {
        this.audio?.playSfx('dash', 1.35);
        this.spawnSparks(f.x, f.y - 36, colorNum, 10);
        if (sk.slot === 'upSpecial') {
          f.y -= 135;
          f.x += f.facing * 45;
          f.vy = -180;
        } else {
          f.x += f.facing * Math.min(sk.range, 160);
        }
        this.spawnSparks(f.x, f.y - 36, colorNum, 12);
        f.activeHitbox = { x: f.x, y: f.y - 36, radius: 52, skill: sk, hitIds: new Set() };
        break;
      }

      case 'counter':
        this.audio?.playSfx('shield', 1.2);
        f.counterWindow = 0.42;
        break;

      case 'reflect':
        this.audio?.playSfx('shield', 1.35);
        f.reflectWindow = 0.42;
        f.activeHitbox = { x: f.x + f.facing * 32, y: f.y - 38, radius: 44, skill: sk, hitIds: new Set() };
        break;

      case 'absorb':
        this.audio?.playSfx('shield', 0.85);
        f.absorbWindow = 0.48;
        break;

      case 'terrain': {
        this.audio?.playSfx('special', 1.1);
        const tempPlat: RuntimePlatform = {
          baseX: f.x,
          baseY: f.y + 12,
          x: f.x,
          y: f.y + 12,
          width: 135,
          height: 16,
          passThrough: true,
          brokenTimer: 0,
          tempLife: 6.0,
          gfx: this.add.graphics().setDepth(12),
        };
        this.platforms.push(tempPlat);
        this.spawnSparks(f.x, f.y + 12, colorNum, 10);
        break;
      }

      case 'weapon_switch':
        this.audio?.playSfx('special', 1.3);
        f.weaponMode = f.weaponMode === 0 ? 1 : 0;
        this.spawnSparks(f.x, f.y - 38, colorNum, 12);
        if (!f.isCpu) {
          this.callbacks?.onBanner(f.weaponMode === 1 ? 'パワーモード切替！' : 'スピードモード切替！', sk.effectColor);
        }
        break;

      case 'transform':
        this.audio?.playSfx('special', 1.4);
        f.transformTimer = 6.5;
        this.spawnSparks(f.x, f.y - 38, colorNum, 16);
        f.activeHitbox = { x: f.x, y: f.y - 38, radius: 66, skill: sk, hitIds: new Set() };
        break;

      case 'float':
        this.audio?.playSfx('jump', 1.25);
        f.floatTimer = 1.6;
        f.vy = Math.min(f.vy, -360);
        f.vx = f.facing * 320;
        f.activeHitbox = { x: f.x + f.facing * 34, y: f.y - 38, radius: 48, skill: sk, hitIds: new Set() };
        break;

      case 'gravity':
        this.audio?.playSfx('special', 0.8);
        this.spawnSparks(f.x + f.facing * 40, f.y - 38, colorNum, 14);
        f.activeHitbox = { x: f.x + f.facing * 45, y: f.y - 38, radius: 74, skill: sk, hitIds: new Set() };
        break;

      case 'combo_burst':
      case 'conditional_buff':
      case 'self_damage':
      case 'melee':
      default: {
        this.audio?.playSfx(sk.damage >= 14 ? 'hit_heavy' : 'dash', 1.15);
        if (sk.abilityType === 'combo_burst') {
          f.vx = f.facing * 460;
        }
        const radius = Math.max(36, Math.min(72, sk.range * f.def.stats.attackRange * 0.56));
        f.activeHitbox = {
          x: f.x + f.facing * Math.min(sk.range * 0.55, 76),
          y: f.y - f.height * 0.52,
          radius,
          skill: sk,
          hitIds: new Set(),
        };
        break;
      }
    }
  }

  private resolveMeleeHits(): void {
    for (const attacker of this.fighters) {
      if (attacker.eliminated || !attacker.activeHitbox) continue;
      const hb = attacker.activeHitbox;

      for (const victim of this.fighters) {
        if (victim === attacker || victim.eliminated) continue;
        if (attacker.team > 0 && attacker.team === victim.team) continue;
        if (hb.hitIds.has(victim.slotIndex)) continue;

        const dist = Math.hypot(victim.x - hb.x, victim.y - victim.height * 0.5 - hb.y);
        if (dist <= hb.radius + victim.halfW) {
          hb.hitIds.add(victim.slotIndex);
          this.applyHit(attacker, victim, hb.skill, attacker.facing);
        }
      }
    }
  }

  private updateProjectiles(dt: number): void {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.life -= dt;

      if (pr.kind === 'time_bomb') {
        pr.vy += 860 * dt;
        pr.x += pr.vx * dt;
        pr.y += pr.vy * dt;
        // Bounce on main platform
        const mainP = this.platforms[0];
        if (mainP && pr.y > mainP.y - mainP.height * 0.5 - 10 && Math.abs(pr.x - mainP.x) < mainP.width * 0.5) {
          pr.y = mainP.y - mainP.height * 0.5 - 10;
          pr.vy *= -0.45;
          pr.vx *= 0.72;
        }
        if (pr.life <= 0) {
          // Detonate AoE!
          this.audio?.playSfx('hit_heavy', 0.9);
          this.spawnSparks(pr.x, pr.y, 0xff595e, 18);
          this.triggerShake(0.18, 7);
          const owner = this.fighters.find((f) => f.slotIndex === pr.ownerSlot) || null;
          for (const v of this.fighters) {
            if (v.eliminated) continue;
            if (owner && owner.slotIndex === v.slotIndex) continue;
            if (pr.team > 0 && pr.team === v.team) continue;
            if (Math.hypot(v.x - pr.x, v.y - 36 - pr.y) < 115) {
              this.applyHit(owner, v, pr.skill, v.x >= pr.x ? 1 : -1);
            }
          }
          pr.gfx.destroy();
          this.projectiles.splice(i, 1);
          continue;
        }
      } else if (pr.kind === 'clone') {
        // Clone chases nearest enemy
        const target = this.fighters.find((f) => !f.eliminated && f.slotIndex !== pr.ownerSlot && (pr.team === 0 || f.team !== pr.team));
        if (target) {
          const dx = target.x - pr.x;
          const dy = target.y - 36 - pr.y;
          const len = Math.max(1, Math.hypot(dx, dy));
          pr.vx = (dx / len) * 280;
          pr.vy = (dy / len) * 240;
        }
        pr.x += pr.vx * dt;
        pr.y += pr.vy * dt;
      } else {
        pr.x += pr.vx * dt;
        pr.y += pr.vy * dt;
      }

      // Check hits on fighters
      let consumed = false;
      for (const v of this.fighters) {
        if (v.eliminated || v.slotIndex === pr.ownerSlot) continue;
        if (pr.team > 0 && pr.team === v.team) continue;
        if (pr.hitIds.has(v.slotIndex)) continue;

        const d = Math.hypot(v.x - pr.x, v.y - v.height * 0.5 - pr.y);
        if (d <= pr.radius + v.halfW) {
          // Reflect check!
          if (v.reflectWindow > 0 && pr.kind !== 'trap') {
            pr.ownerSlot = v.slotIndex;
            pr.team = v.team;
            pr.vx = -pr.vx * 1.35;
            pr.life = Math.max(pr.life, 1.0);
            pr.hitIds.clear();
            this.audio?.playSfx('shield', 1.45);
            this.spawnSparks(pr.x, pr.y, 0xffd43b, 10);
            break;
          }
          // Absorb check!
          if (v.absorbWindow > 0) {
            v.damage = Math.max(0, v.damage - pr.skill.damage);
            this.audio?.playSfx('shield', 0.8);
            this.spawnSparks(pr.x, pr.y, 0xb967ff, 12);
            consumed = true;
            break;
          }

          pr.hitIds.add(v.slotIndex);
          const owner = this.fighters.find((f) => f.slotIndex === pr.ownerSlot) || null;
          this.applyHit(owner, v, pr.skill, pr.vx >= 0 ? 1 : -1);
          if (pr.kind === 'projectile' || pr.kind === 'trap') {
            consumed = true;
            break;
          }
        }
      }

      // Render projectile / summon train / trap / bomb / clone
      pr.gfx.clear();
      const col = parseInt(pr.skill.effectColor.replace('#', ''), 16) || 0x00f0ff;
      if (pr.kind === 'summon') {
        // Pixel Express Train visual!
        const dir = pr.vx >= 0 ? 1 : -1;
        pr.gfx.fillStyle(0x1e264d, 0.95);
        pr.gfx.fillRect(pr.x - 58, pr.y - 24, 116, 44);
        pr.gfx.lineStyle(3, col, 1);
        pr.gfx.strokeRect(pr.x - 58, pr.y - 24, 116, 44);
        pr.gfx.fillStyle(0x00f0ff, 0.9);
        pr.gfx.fillRect(pr.x - 42, pr.y - 14, 24, 14);
        pr.gfx.fillRect(pr.x - 10, pr.y - 14, 24, 14);
        pr.gfx.fillRect(pr.x + 22, pr.y - 14, 24, 14);
        pr.gfx.fillStyle(0xffd43b, 1);
        pr.gfx.fillCircle(pr.x + dir * 56, pr.y + 4, 7);
      } else if (pr.kind === 'time_bomb') {
        const blink = Math.floor(pr.life * 10) % 2 === 0;
        pr.gfx.fillStyle(blink ? 0xff3b5c : 0x22263d, 1);
        pr.gfx.fillCircle(pr.x, pr.y, 14);
        pr.gfx.lineStyle(2, 0xffd43b, 1);
        pr.gfx.strokeCircle(pr.x, pr.y, 14);
      } else if (pr.kind === 'trap') {
        pr.gfx.fillStyle(col, 0.35);
        pr.gfx.fillRect(pr.x - 22, pr.y - 6, 44, 10);
        pr.gfx.lineStyle(2, col, 1);
        pr.gfx.strokeRect(pr.x - 22, pr.y - 6, 44, 10);
      } else if (pr.kind === 'clone') {
        pr.gfx.fillStyle(col, 0.45);
        pr.gfx.fillRect(pr.x - 16, pr.y - 30, 32, 58);
        pr.gfx.lineStyle(2, 0xffffff, 0.9);
        pr.gfx.strokeRect(pr.x - 16, pr.y - 30, 32, 58);
      } else {
        pr.gfx.fillStyle(col, 0.92);
        pr.gfx.fillCircle(pr.x, pr.y, pr.radius);
        pr.gfx.lineStyle(2, 0xffffff, 0.95);
        pr.gfx.strokeCircle(pr.x, pr.y, pr.radius * 0.65);
      }

      if (consumed || pr.life <= 0 || pr.x < -200 || pr.x > 1480) {
        pr.gfx.destroy();
        this.projectiles.splice(i, 1);
      }
    }
  }

  private applyHit(attacker: FighterEntity | null, victim: FighterEntity, skill: SkillDef, dir: 1 | -1): void {
    if (victim.invincibilityFrames > 0) return;

    // Counter check!
    if (victim.counterWindow > 0 && attacker) {
      victim.counterWindow = 0;
      victim.invincibilityFrames = 14;
      this.audio?.playSfx('hit_heavy', 1.3);
      this.spawnSparks(victim.x, victim.y - 38, 0xff2a85, 16);
      const counterSkill: SkillDef = {
        ...skill,
        damage: Math.min(28, Math.round(skill.damage * 1.35)),
        knockback: Math.min(540, Math.round(skill.knockback * 1.25)),
      };
      this.applyHit(victim, attacker, counterSkill, victim.x < attacker.x ? 1 : -1);
      return;
    }

    // Absorb check!
    if (victim.absorbWindow > 0) {
      victim.absorbWindow = 0;
      victim.damage = Math.max(0, victim.damage - Math.round(skill.damage * 0.8));
      this.audio?.playSfx('shield', 0.85);
      this.spawnSparks(victim.x, victim.y - 38, 0xb967ff, 12);
      return;
    }

    // Shield block check!
    if (victim.action === 'shield') {
      victim.shieldHp = Math.max(0, victim.shieldHp - skill.damage * 1.9);
      victim.vx = dir * 180;
      victim.justGuardedTimer = 1.6; // Enables "ガード直後のみ" skills!
      this.audio?.playSfx('shield', 1.0);
      this.spawnSparks(victim.x, victim.y - 38, 0x00f0ff, 8);
      return;
    }

    // Calculate Damage & Percentage-Scaled Knockback!
    const powerMult =
      (attacker ? attacker.def.stats.knockbackPower : 1.0) *
      (attacker && attacker.transformTimer > 0 ? 1.18 : 1.0) *
      (attacker && attacker.weaponMode === 1 ? 1.15 : 1.0);

    const dmg = Math.max(1, Math.round(skill.damage * (attacker && attacker.transformTimer > 0 ? 1.15 : 1.0)));
    victim.damage = Math.min(999, victim.damage + dmg);
    victim.lastHitBySlot = attacker ? attacker.slotIndex : null;
    victim.lastHitTimer = 6.0;
    victim.hitFlashFrames = 6;

    if (attacker) {
      attacker.damageDealt += dmg;
      attacker.comboHitsLanded++;
      attacker.comboResetTimer = 2.6;
      if (skill.slot === 'aerial') {
        attacker.aerialHitsLanded++;
      }
    }

    // Core Platform Fighter Knockback Scaling Formula:
    // Higher % = exponentially stronger launch, mitigated by defender's weight.
    const kbForce =
      ((skill.knockback * 0.58 + victim.damage * 3.9 * (skill.knockback / 340)) * powerMult) /
      victim.def.stats.weight;

    const angleRad = Phaser.Math.DegToRad(skill.knockbackAngle);
    victim.vx = Math.cos(angleRad) * kbForce * dir;
    victim.vy = Math.sin(angleRad) * kbForce;
    victim.onGround = false;
    victim.action = 'hitstun';
    victim.activeHitbox = null;
    victim.activeSkill = null;
    victim.hitstunFrames = Math.min(58, Math.max(10, Math.round(kbForce / 19)));

    const isHeavy = dmg >= 14 || kbForce >= 540;
    this.audio?.playSfx(isHeavy ? 'hit_heavy' : 'hit_light', isHeavy ? 0.92 : 1.08);
    const col = parseInt(skill.effectColor.replace('#', ''), 16) || 0x00f0ff;
    this.spawnSparks(victim.x, victim.y - 36, col, isHeavy ? 16 : 8);

    if (isHeavy) {
      this.hitstopFrames = 5;
      this.triggerShake(0.16, 6);
    }

    // Dramatic slow-motion on likely finishing blow (last stock & lethal launch)!
    if (!this.isAttractMode && victim.stocks <= 1 && kbForce >= 640 && victim.damage >= 95) {
      this.slowMoTimer = 0.65;
      this.triggerShake(0.28, 9);
    }
  }

  private handleKO(victim: FighterEntity): void {
    this.audio?.playSfx('ko', 1.0);
    this.triggerShake(0.26, 10);

    // KO blast beam sparks at edge
    const sx = Phaser.Math.Clamp(victim.x, 40, 1240);
    const sy = Phaser.Math.Clamp(victim.y, 40, 680);
    this.spawnSparks(sx, sy, 0xff2a85, 24);
    this.spawnSparks(sx, sy, 0xffd43b, 16);

    // Credit KO to last attacker
    if (victim.lastHitBySlot !== null) {
      const killer = this.fighters.find((f) => f.slotIndex === victim.lastHitBySlot);
      if (killer) {
        killer.kos++;
        if (this.matchConfig?.mode === 'infinite_creation') {
          killer.icTokens++;
          if (!killer.isCpu) {
            this.callbacks?.onBanner('KO達成！新必殺技の作成権を獲得！', '#ffd43b');
          }
        }
      }
    }

    // In Training / Sandbox / Attract, infinite respawn
    if (this.isAttractMode || this.matchConfig?.mode === 'training' || this.matchConfig?.mode === 'sandbox') {
      this.respawnFighter(victim);
      return;
    }

    victim.stocks = Math.max(0, victim.stocks - 1);
    if (victim.stocks <= 0) {
      victim.eliminated = true;
      this.checkVictory();
    } else {
      this.respawnFighter(victim);
    }
    this.pushHud();
  }

  private respawnFighter(f: FighterEntity): void {
    const sp = this.currentStage.spawnPoints[f.slotIndex % this.currentStage.spawnPoints.length];
    f.x = sp.x;
    f.y = sp.y - 90;
    f.vx = 0;
    f.vy = 0;
    f.damage = 0;
    f.action = 'fall';
    f.activeHitbox = null;
    f.activeSkill = null;
    f.invincibilityFrames = 90;
    f.jumpsLeft = 2;
    f.upSpecialUsed = false;
    f.shieldHp = 100;
  }

  private checkVictory(): void {
    if (this.matchEnded || this.isAttractMode || !this.matchConfig) return;
    const alive = this.fighters.filter((f) => !f.eliminated);

    const isTeamMode = this.matchConfig.mode === 'team' || this.matchConfig.mode === 'boss_raid';
    if (isTeamMode) {
      const aliveTeams = new Set(alive.map((f) => f.team));
      if (aliveTeams.size <= 1) {
        const winTeam = alive[0]?.team ?? 1;
        this.concludeMatch(
          winTeam === 1 ? 'チームBLUE (プレイヤー側)' : this.matchConfig.mode === 'boss_raid' ? 'AIボス OVERLORD-X' : 'チームRED',
          alive[0]?.def.name ?? '-',
          winTeam === 1
        );
      }
    } else if (alive.length <= 1) {
      const winner = alive[0] || this.fighters[0];
      this.concludeMatch(winner.label, winner.def.name, this.local(winner));
    }
  }

  private finishMatchByTime(): void {
    if (this.matchEnded) return;
    const sorted = [...this.fighters].sort((a, b) => b.stocks - a.stocks || a.damage - b.damage);
    const winner = sorted[0];
    this.concludeMatch(winner.label, winner.def.name, this.local(winner));
  }

  private concludeMatch(winnerLabel: string, winnerFighterName: string, playerWon: boolean): void {
    this.matchEnded = true;
    this.slowMoTimer = 0.5;
    const p1 = this.getPlayerEntity();
    const result: MatchResult = {
      mode: this.matchConfig?.mode ?? 'cpu',
      winnerLabel,
      winnerFighterName,
      playerWon,
      koCount: p1?.kos ?? 0,
      durationSec: Math.round(this.matchElapsed),
      standings: [...this.fighters]
        .sort((a, b) => b.stocks - a.stocks || b.kos - a.kos || a.damage - b.damage)
        .map((f) => ({
          label: f.label,
          fighterName: f.def.name,
          stocksLeft: f.stocks,
          kos: f.kos,
          damageDealt: Math.round(f.damageDealt),
        })),
    };
    this.callbacks?.onMatchEnd(result);
  }

  private spawnSparks(x: number, y: number, color: number, count: number): void {
    const mult = this.settings?.quality === 'low' ? 0.5 : 1.0;
    const n = Math.max(3, Math.round(count * mult));
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 90 + Math.random() * 280;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        color,
        size: 3 + Math.random() * 4,
        life: 0.24 + Math.random() * 0.22,
        maxLife: 0.46,
      });
    }
  }

  private spawnAfterimage(f: FighterEntity): void {
    const ghost = this.add.sprite(f.x, f.y, f.sprite.texture.key);
    ghost.setOrigin(0.5, 1.0);
    ghost.setScale(f.def.spriteScale);
    ghost.setFlipX(f.facing === -1);
    ghost.setTint(0xff2a85).setTintMode(Phaser.TintModes.FILL);
    ghost.setAlpha(0.45);
    ghost.setDepth(18);
    this.tweens.add({
      targets: ghost,
      alpha: 0,
      duration: 220,
      onComplete: () => ghost.destroy(),
    });
  }

  private triggerShake(duration: number, intensity: number): void {
    this.shakeTimer = Math.max(this.shakeTimer, duration);
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
  }

  private renderStage(): void {
    this.stageGfx.clear();

    // Floating platforms
    for (const p of this.platforms) {
      if (p.sprite) {
        p.sprite.setPosition(p.x, p.y + 12);
        p.sprite.setVisible(p.brokenTimer <= 0);
      }
      if (p.gfx) {
        p.gfx.clear();
        if (p.brokenTimer > 0) continue;
        const col = p.tempLife !== undefined ? 0xffd43b : p.breakable ? 0xff9f1c : this.currentStage.gridColor;
        p.gfx.fillStyle(0x111936, 0.92);
        p.gfx.fillRect(p.x - p.width * 0.5, p.y - p.height * 0.5, p.width, p.height);
        p.gfx.lineStyle(2.5, col, 1);
        p.gfx.strokeRect(p.x - p.width * 0.5, p.y - p.height * 0.5, p.width, p.height);
        p.gfx.fillStyle(col, 0.85);
        p.gfx.fillRect(p.x - p.width * 0.5 + 3, p.y - p.height * 0.5, p.width - 6, 4);
      }
    }

    // Stage Gimmicks
    if (this.matchConfig?.hazardsEnabled !== false) {
      for (const g of this.currentStage.gimmicks) {
        if (g.type === 'trampoline') {
          this.stageGfx.fillStyle(0x2ee67b, 0.85);
          this.stageGfx.fillRect(g.x - g.width * 0.5, g.y - g.height * 0.5, g.width, g.height);
          this.stageGfx.lineStyle(2, 0xffffff, 0.9);
          this.stageGfx.strokeRect(g.x - g.width * 0.5, g.y - g.height * 0.5, g.width, g.height);
        } else if (g.type === 'gravity_zone') {
          this.stageGfx.fillStyle(0xb967ff, 0.14);
          this.stageGfx.fillRect(g.x - g.width * 0.5, g.y - g.height * 0.5, g.width, g.height);
          this.stageGfx.lineStyle(2, 0xb967ff, 0.55);
          this.stageGfx.strokeRect(g.x - g.width * 0.5, g.y - g.height * 0.5, g.width, g.height);
        } else if (g.type === 'wind') {
          this.stageGfx.fillStyle(0x00f0ff, 0.1);
          this.stageGfx.fillRect(g.x - g.width * 0.5, g.y - g.height * 0.5, g.width, g.height);
          const off = (this.matchElapsed * 220) % 80;
          this.stageGfx.lineStyle(2, 0x00f0ff, 0.5);
          for (let lx = g.x - g.width * 0.45 + off; lx < g.x + g.width * 0.45; lx += 80) {
            this.stageGfx.lineBetween(lx, g.y, lx + 32, g.y);
          }
        } else if (g.type === 'water') {
          this.stageGfx.fillStyle(0x00bbf9, 0.28);
          this.stageGfx.fillRect(g.x - g.width * 0.5, g.y - g.height * 0.5, g.width, g.height);
        } else if (g.type === 'warp_gate') {
          this.stageGfx.fillStyle(0xb967ff, 0.35);
          this.stageGfx.fillEllipse(g.x, g.y, g.width, g.height);
          this.stageGfx.lineStyle(2.5, 0x00f0ff, 0.95);
          this.stageGfx.strokeEllipse(g.x, g.y, g.width, g.height);
        }
      }
    }
  }

  private renderVfx(dt: number): void {
    this.vfxGfx.clear();
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life -= dt;
      if (s.life <= 0) {
        this.sparks.splice(i, 1);
        continue;
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= 0.94;
      s.vy *= 0.94;
      const alpha = Math.max(0, s.life / s.maxLife);
      this.vfxGfx.fillStyle(s.color, alpha);
      this.vfxGfx.fillRect(s.x - s.size * 0.5, s.y - s.size * 0.5, s.size, s.size);
    }
  }

  private updateCamera(dt: number): void {
    const cam = this.cameras.main;
    const alive = this.fighters.filter((f) => !f.eliminated);
    let targetX = 640;
    let targetY = 435;
    let targetZoom = 1.0;

    if (alive.length > 0) {
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (const f of alive) {
        minX = Math.min(minX, f.x);
        maxX = Math.max(maxX, f.x);
        minY = Math.min(minY, f.y - 40);
        maxY = Math.max(maxY, f.y - 40);
      }
      targetX = Phaser.Math.Clamp((minX + maxX) * 0.5, 480, 800);
      targetY = Phaser.Math.Clamp((minY + maxY) * 0.5 + 32, 330, 485);
      const spanX = Math.max(360, maxX - minX + 340);
      const spanY = Math.max(240, maxY - minY + 260);
      const zX = cam.width / spanX;
      const zY = cam.height / spanY;
      targetZoom = Phaser.Math.Clamp(Math.min(zX, zY), 0.72, 1.18);
    }

    const baseZoom = Math.min(cam.width / 1280, cam.height / 720);
    const finalZoom = Phaser.Math.Clamp(targetZoom * Math.max(0.75, baseZoom / 0.9), 0.55, 1.25);

    cam.setZoom(Phaser.Math.Linear(cam.zoom, finalZoom, Math.min(1, dt * 6)));
    let shakeX = 0, shakeY = 0;
    if (this.shakeTimer > 0) {
      this.shakeTimer -= dt;
      shakeX = (Math.random() - 0.5) * this.shakeIntensity * 2;
      shakeY = (Math.random() - 0.5) * this.shakeIntensity * 2;
    }
    cam.centerOn(
      Phaser.Math.Linear(cam.scrollX + cam.width * 0.5, targetX, Math.min(1, dt * 6)) + shakeX,
      Phaser.Math.Linear(cam.scrollY + cam.height * 0.5, targetY, Math.min(1, dt * 6)) + shakeY
    );
  }

  private pushHud(): void {
    if (!this.callbacks || !this.matchConfig) return;
    const snapshots: FighterHudSnapshot[] = this.fighters.map((f) => ({
      slotIndex: f.slotIndex,
      name: f.def.name,
      label: f.label,
      accentColor: f.def.accentColor,
      damage: Math.round(f.damage),
      stocks: f.stocks,
      maxStocks: f.maxStocks,
      team: f.team,
      isPlayer: this.local(f),
      isBoss: Boolean(f.def.isBoss),
      eliminated: f.eliminated,
      cooldowns: {
        neutral: Math.round(f.cooldowns.neutralSpecial * 10) / 10,
        side: Math.round(f.cooldowns.sideSpecial * 10) / 10,
        up: Math.round(f.cooldowns.upSpecial * 10) / 10,
        down: Math.round(f.cooldowns.downSpecial * 10) / 10,
      },
      condReady: f.getReadyConditionLabel(),
      icTokens: f.icTokens,
    }));

    const oppSkills: Array<{ ownerName: string; skill: SkillDef }> = [];
    if (this.matchConfig.mode === 'infinite_creation') {
      for (const f of this.fighters) {
        if (!f.isCpu) continue;
        oppSkills.push({ ownerName: f.def.name, skill: f.def.moveset.neutralSpecial });
        oppSkills.push({ ownerName: f.def.name, skill: f.def.moveset.downSpecial });
      }
    }

    this.callbacks.onHudUpdate(snapshots, this.timeRemaining, this.matchConfig.mode, oppSkills);
  }
}
