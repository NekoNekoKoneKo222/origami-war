import Phaser from 'phaser';
import type { PlayerInputState, PlayerSimState, ViolationEvent, WorldSnapshot } from '../types';
import {
  COLOR_PALETTE,
  createLobbyBlueprint,
  createStageBlueprint,
  StageBlueprint,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../shared/stageData';
import type { ClientNet } from '../net/clientNet';

interface PlayerVisual {
  sprite: Phaser.GameObjects.Sprite;
  nameText: Phaser.GameObjects.Text;
  badgeText: Phaser.GameObjects.Text;
  smoothX: number;
  smoothY: number;
  squashX: number;
  squashY: number;
  wasOnGround: boolean;
  wasDashing: boolean;
}

interface NumberFragment {
  textObj: Phaser.GameObjects.Text;
  vx: number;
  vy: number;
  vr: number;
  life: number;
  maxLife: number;
}

interface DustPuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: number;
  life: number;
  maxLife: number;
}

const IDLE_SCALE = 0.27; // 256px trimmed idle sprite -> ~69px tall
const RUN_SCALE = 0.34; // 512px padded spritesheet cell -> matches ~69px character height

export class GameScene extends Phaser.Scene {
  private net!: ClientNet;
  private onToggleNotebook?: () => void;
  private onSnapshotUpdate?: (snap: WorldSnapshot) => void;
  private onLobbyOpenRuleMaker?: () => void;
  private onLobbyClickStart?: () => void;

  private blueprint: StageBlueprint = createLobbyBlueprint();
  private currentBlueprintKey = '';

  private stageGraphics!: Phaser.GameObjects.Graphics;
  private fxGraphics!: Phaser.GameObjects.Graphics;
  private bgImage!: Phaser.GameObjects.Image;

  // Lobby world decorations & interactive labels
  private lobbyLayer!: Phaser.GameObjects.Container;
  private lobbyRuleProgressText?: Phaser.GameObjects.Text;

  private playerVisuals = new Map<string, PlayerVisual>();
  private coinSprites = new Map<number, Phaser.GameObjects.Image>();
  private checkpointSprites = new Map<number, Phaser.GameObjects.Sprite>();
  private trampolineSprites = new Map<string, Phaser.GameObjects.Image>();
  private crateSprites = new Map<string, Phaser.GameObjects.Image>();
  private goalSprite?: Phaser.GameObjects.Image;

  private keys!: {
    a: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
    w: Phaser.Input.Keyboard.Key;
    s: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    space: Phaser.Input.Keyboard.Key;
    shift: Phaser.Input.Keyboard.Key;
  };
  private prevJumpDown = false;
  private prevDashDown = false;
  private prevGamepadJump = false;
  private prevGamepadDash = false;

  private redFlashAlpha = 0;
  private numberFragments: NumberFragment[] = [];
  private dustPuffs: DustPuff[] = [];

  private isPaused = false;
  private isTypingInDom = false;
  private elapsed = 0;

  constructor() {
    super('GameScene');
  }

  public init(data: {
    net: ClientNet;
    onToggleNotebook?: () => void;
    onSnapshotUpdate?: (snap: WorldSnapshot) => void;
    onLobbyOpenRuleMaker?: () => void;
    onLobbyClickStart?: () => void;
  }): void {
    this.net = data.net;
    this.onToggleNotebook = data.onToggleNotebook;
    this.onSnapshotUpdate = data.onSnapshotUpdate;
    this.onLobbyOpenRuleMaker = data.onLobbyOpenRuleMaker;
    this.onLobbyClickStart = data.onLobbyClickStart;
    this.isPaused = false;
    this.redFlashAlpha = 0;
    this.numberFragments = [];
    this.dustPuffs = [];
    this.playerVisuals.clear();
    this.coinSprites.clear();
    this.checkpointSprites.clear();
    this.trampolineSprites.clear();
    this.crateSprites.clear();
    this.currentBlueprintKey = '';
  }

  public preload(): void {
    this.load.image('cartoon_bg', 'assets/backgrounds/cartoon_sky_bg.png');
    this.load.image('animal_idle', 'assets/sprites/animal_runner.png');
    this.load.spritesheet('animal_run', 'assets/sprites/animal_runner_run_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.image('goal_gate', 'assets/sprites/goal_gate.png');
    this.load.spritesheet('checkpoint', 'assets/sprites/checkpoint_beacon_2x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.image('lab_coin', 'assets/sprites/lab_coin.png');
    this.load.image('spring_pad', 'assets/sprites/spring_pad.png');
    this.load.image('lab_crate', 'assets/sprites/lab_crate.png');
  }

  public create(): void {
    // Bright cheerful sunny sky background
    this.bgImage = this.add.image(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, 'cartoon_bg');
    this.bgImage.setDisplaySize(WORLD_WIDTH, WORLD_HEIGHT);
    this.bgImage.setDepth(0);

    // Create animal runner animation once
    if (!this.anims.exists('animal_run_loop')) {
      this.anims.create({
        key: 'animal_run_loop',
        frames: this.anims.generateFrameNumbers('animal_run', { start: 0, end: 23 }),
        frameRate: 18,
        repeat: -1,
      });
    }

    this.stageGraphics = this.add.graphics();
    this.stageGraphics.setDepth(10);

    this.lobbyLayer = this.add.container(0, 0);
    this.lobbyLayer.setDepth(11);
    this.buildLobbyDecorations();

    this.fxGraphics = this.add.graphics();
    this.fxGraphics.setDepth(32);

    // Rebuild stage sprites for initial snapshot
    this.syncStageBlueprint(this.net.latestSnapshot);

    // Keyboard bindings (do not hijack DOM inputs)
    if (this.input.keyboard) {
      this.keys = {
        a: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A, false),
        d: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D, false),
        w: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W, false),
        s: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S, false),
        left: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT, false),
        right: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT, false),
        up: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP, false),
        down: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN, false),
        space: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE, false),
        shift: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT, false),
      };
    }

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      this.isTypingInDom = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
      if (e.key === 'Tab') {
        e.preventDefault();
        this.onToggleNotebook?.();
      }
    };
    const onFocusIn = (e: FocusEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      this.isTypingInDom = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
    };
    const onFocusOut = () => {
      this.isTypingInDom = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('focusin', onFocusIn);
    window.addEventListener('focusout', onFocusOut);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('focusin', onFocusIn);
      window.removeEventListener('focusout', onFocusOut);
      this.scale.off('resize', this.updateCameraFit, this);
    });

    this.scale.on('resize', this.updateCameraFit, this);
    this.updateCameraFit();
  }

  private buildLobbyDecorations(): void {
    this.lobbyLayer.removeAll(true);

    // 1. Ground slogan: "THERE ARE NO RULES."
    const slogan = this.add.text(WORLD_WIDTH / 2, 838, 'THERE ARE NO RULES.', {
      fontFamily: "'Chakra Petch', sans-serif",
      fontSize: '42px',
      fontStyle: 'bold',
      color: '#fffbeb',
      stroke: '#3f2e18',
      strokeThickness: 7,
      letterSpacing: 4,
    });
    slogan.setOrigin(0.5, 0.5);
    this.lobbyLayer.add(slogan);

    // 2. Left Side: RULE MAKER Building (interactive!)
    const rmHit = this.add
      .rectangle(165, 650, 220, 240, 0x000000, 0.001)
      .setInteractive({ useHandCursor: true });
    rmHit.on('pointerdown', () => this.onLobbyOpenRuleMaker?.());
    this.lobbyLayer.add(rmHit);

    const rmTitle = this.add.text(165, 588, 'RULE MAKER', {
      fontFamily: "'Chakra Petch', sans-serif",
      fontSize: '24px',
      fontStyle: 'bold',
      color: '#ffffff',
      stroke: '#1e293b',
      strokeThickness: 6,
    });
    rmTitle.setOrigin(0.5, 0.5);
    this.lobbyLayer.add(rmTitle);

    const rmSub = this.add.text(165, 618, 'ルール作成室', {
      fontFamily: "'Chakra Petch', 'Hiragino Kaku Gothic ProN', sans-serif",
      fontSize: '16px',
      fontStyle: 'bold',
      color: '#fef08a',
      stroke: '#1e293b',
      strokeThickness: 4,
    });
    rmSub.setOrigin(0.5, 0.5);
    this.lobbyLayer.add(rmSub);

    const rmProg = this.add.text(165, 668, '0 / 10', {
      fontFamily: "'Space Mono', monospace",
      fontSize: '32px',
      fontStyle: 'bold',
      color: '#0f172a',
      backgroundColor: '#fef08a',
      padding: { x: 14, y: 4 },
    });
    rmProg.setOrigin(0.5, 0.5);
    this.lobbyRuleProgressText = rmProg;
    this.lobbyLayer.add(rmProg);

    // 3. Center: PRACTICE AREA sign
    const practiceSign = this.add.text(800, 265, 'PRACTICE AREA  —  練習アスレチック', {
      fontFamily: "'Chakra Petch', 'Hiragino Kaku Gothic ProN', sans-serif",
      fontSize: '24px',
      fontStyle: 'bold',
      color: '#ffffff',
      backgroundColor: 'rgba(15, 23, 42, 0.72)',
      padding: { x: 18, y: 7 },
    });
    practiceSign.setOrigin(0.5, 0.5);
    this.lobbyLayer.add(practiceSign);

    // 4. Right Side: START Gate (interactive!)
    const startHit = this.add
      .rectangle(1445, 665, 190, 220, 0x000000, 0.001)
      .setInteractive({ useHandCursor: true });
    startHit.on('pointerdown', () => this.onLobbyClickStart?.());
    this.lobbyLayer.add(startHit);

    const startTitle = this.add.text(1445, 595, 'START', {
      fontFamily: "'Chakra Petch', sans-serif",
      fontSize: '36px',
      fontStyle: 'bold',
      color: '#fef08a',
      stroke: '#991b1b',
      strokeThickness: 7,
    });
    startTitle.setOrigin(0.5, 0.5);
    this.lobbyLayer.add(startTitle);

    const startSub = this.add.text(1445, 636, '試合開始ゲート', {
      fontFamily: "'Chakra Petch', 'Hiragino Kaku Gothic ProN', sans-serif",
      fontSize: '15px',
      fontStyle: 'bold',
      color: '#ffffff',
      stroke: '#1e293b',
      strokeThickness: 4,
    });
    startSub.setOrigin(0.5, 0.5);
    this.lobbyLayer.add(startSub);
  }

  private syncStageBlueprint(snap: WorldSnapshot): void {
    const isLobby = snap.phase === 'lobby' || snap.phase === 'rule_editor';
    const key = isLobby
      ? 'LOBBY'
      : `STAGE_${snap.stageId}_${snap.partyPlacements.map((p) => `${p.slotId}:${p.partType}`).join(',')}`;

    if (key === this.currentBlueprintKey) return;
    this.currentBlueprintKey = key;

    // Clear old stage sprites
    for (const sp of this.coinSprites.values()) sp.destroy();
    for (const sp of this.checkpointSprites.values()) sp.destroy();
    for (const sp of this.trampolineSprites.values()) sp.destroy();
    for (const sp of this.crateSprites.values()) sp.destroy();
    this.coinSprites.clear();
    this.checkpointSprites.clear();
    this.trampolineSprites.clear();
    this.crateSprites.clear();
    this.goalSprite?.destroy();
    this.goalSprite = undefined;

    this.blueprint = isLobby
      ? createLobbyBlueprint()
      : createStageBlueprint(snap.stageId, snap.partyPlacements);

    this.lobbyLayer.setVisible(isLobby);

    // Goal Gate (only in match stages; lobby draws its own START gate)
    if (!isLobby) {
      const g = this.blueprint.goal;
      this.goalSprite = this.add.image(g.x + g.w / 2, g.y + g.h, 'goal_gate');
      this.goalSprite.setOrigin(0.5, 1);
      this.goalSprite.setScale(0.35);
      this.goalSprite.setDepth(12);
    }

    // Checkpoints
    for (const cp of this.blueprint.checkpoints) {
      const sp = this.add.sprite(cp.x, cp.y, 'checkpoint', 0);
      sp.setOrigin(0.5, 1);
      sp.setScale(0.17);
      sp.setDepth(12);
      this.checkpointSprites.set(cp.id, sp);
    }

    // Trampolines
    for (const tr of this.blueprint.trampolines) {
      const sp = this.add.image(tr.x + tr.w / 2, tr.y + tr.h, 'spring_pad');
      sp.setOrigin(0.5, 1);
      sp.setScale(0.2);
      sp.setDepth(13);
      this.trampolineSprites.set(tr.id, sp);
    }

    // Pushable Crates
    for (const cr of this.blueprint.crates) {
      const sp = this.add.image(cr.x + cr.w / 2, cr.y + cr.h / 2, 'lab_crate');
      sp.setDisplaySize(cr.w, cr.h);
      sp.setDepth(14);
      this.crateSprites.set(cr.id, sp);
    }

    // Coins
    for (const coin of this.blueprint.coins) {
      const sp = this.add.image(coin.x, coin.y, 'lab_coin');
      sp.setScale(0.125);
      sp.setDepth(15);
      this.coinSprites.set(coin.id, sp);
    }
  }

  public setPaused(paused: boolean): void {
    this.isPaused = paused;
  }

  /**
   * Comical Failure Animation: dissolves the character into flying NUMBER FRAGMENTS
   * (e.g., "04", "07") plus bright cartoon smoke puffs!
   */
  public triggerViolationEffect(ev: ViolationEvent): void {
    const isLocal = ev.playerId === this.net.localPlayerId;
    if (isLocal) {
      this.redFlashAlpha = 0.32;
      this.cameras.main.shake(180, 0.007);
    }

    const nums = ev.ruleNumbers.map((n) => String(n).padStart(2, '0'));
    const count = 14;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = 95 + Math.random() * 195;
      const label = nums[i % nums.length];
      const txt = this.add.text(ev.x, ev.y, label, {
        fontFamily: "'Space Mono', monospace",
        fontSize: `${18 + Math.floor(Math.random() * 14)}px`,
        fontStyle: 'bold',
        color: i % 2 === 0 ? '#ffffff' : '#fef08a',
        stroke: '#dc2626',
        strokeThickness: 5,
      });
      txt.setOrigin(0.5, 0.5);
      txt.setDepth(35);
      this.numberFragments.push({
        textObj: txt,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 110,
        vr: (Math.random() - 0.5) * 8,
        life: 0.9 + Math.random() * 0.35,
        maxLife: 1.25,
      });
    }

    // Cartoon pop puffs
    for (let i = 0; i < 12; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 40 + Math.random() * 120;
      this.dustPuffs.push({
        x: ev.x,
        y: ev.y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s - 30,
        r: 8 + Math.random() * 10,
        color: i % 2 === 0 ? 0xffffff : 0xfca5a5,
        life: 0.55,
        maxLife: 0.55,
      });
    }
  }

  private spawnDust(x: number, y: number, color = 0xffffff, count = 4): void {
    for (let i = 0; i < count; i++) {
      this.dustPuffs.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y - 4,
        vx: (Math.random() - 0.5) * 85,
        vy: -25 - Math.random() * 55,
        r: 5 + Math.random() * 5,
        color,
        life: 0.34,
        maxLife: 0.34,
      });
    }
  }

  public stepDeterministic(seconds: number): void {
    const stepSize = 1 / 60;
    let remaining = seconds;
    while (remaining > 0.0001) {
      const dt = Math.min(stepSize, remaining);
      const snap = this.net.stepLocal(dt);
      this.onSnapshotUpdate?.(snap);
      remaining -= dt;
    }
    this.renderSnapshot(this.net.latestSnapshot, 0.016);
  }

  private updateCameraFit(): void {
    const cam = this.cameras.main;
    if (!cam) return;
    const vw = this.scale.width;
    const vh = this.scale.height;
    const topHudReserve = Math.min(50, vh * 0.09);
    const availH = Math.max(200, vh - topHudReserve);
    const zoom = Math.min(vw / WORLD_WIDTH, availH / WORLD_HEIGHT);
    cam.setZoom(zoom);
    cam.centerOn(WORLD_WIDTH / 2, WORLD_HEIGHT / 2 - (topHudReserve / 2) / zoom);
  }

  private readPlayerInput(): PlayerInputState {
    if (this.isTypingInDom || !this.keys) {
      return {
        left: false,
        right: false,
        up: false,
        down: false,
        jump: false,
        jumpJustPressed: false,
        dash: false,
        dashJustPressed: false,
        crouch: false,
      };
    }

    let left = this.keys.a.isDown || this.keys.left.isDown;
    let right = this.keys.d.isDown || this.keys.right.isDown;
    let up = this.keys.w.isDown || this.keys.up.isDown;
    let down = this.keys.s.isDown || this.keys.down.isDown;
    const jump = this.keys.space.isDown;
    const dash = this.keys.shift.isDown;

    let gpJump = false;
    let gpDash = false;
    try {
      const pads = navigator.getGamepads?.() ?? [];
      for (const pad of pads) {
        if (!pad) continue;
        if (pad.axes[0] < -0.35 || pad.buttons[14]?.pressed) left = true;
        if (pad.axes[0] > 0.35 || pad.buttons[15]?.pressed) right = true;
        if (pad.axes[1] < -0.35 || pad.buttons[12]?.pressed) up = true;
        if (pad.axes[1] > 0.35 || pad.buttons[13]?.pressed) down = true;
        if (pad.buttons[0]?.pressed) gpJump = true;
        if (pad.buttons[1]?.pressed || pad.buttons[2]?.pressed || pad.buttons[5]?.pressed) gpDash = true;
      }
    } catch {
      // Ignore
    }

    const jumpNow = jump || gpJump;
    const dashNow = dash || gpDash;
    const jumpJustPressed = (jump && !this.prevJumpDown) || (gpJump && !this.prevGamepadJump);
    const dashJustPressed = (dash && !this.prevDashDown) || (gpDash && !this.prevGamepadDash);

    this.prevJumpDown = jump;
    this.prevDashDown = dash;
    this.prevGamepadJump = gpJump;
    this.prevGamepadDash = gpDash;

    return {
      left,
      right,
      up,
      down,
      jump: jumpNow,
      jumpJustPressed,
      dash: dashNow,
      dashJustPressed,
      crouch: down,
    };
  }

  public update(_time: number, deltaMs: number): void {
    const dt = Math.min(deltaMs / 1000, 0.05);
    this.elapsed += dt;

    if (!this.isPaused) {
      const snapPhase = this.net.latestSnapshot.phase;
      if (snapPhase === 'playing' || snapPhase === 'lobby') {
        const inp = this.readPlayerInput();
        this.net.sendInput(inp);
      }
      const snap = this.net.stepLocal(dt);
      this.onSnapshotUpdate?.(snap);
    }

    this.renderSnapshot(this.net.latestSnapshot, dt);
  }

  private renderSnapshot(snap: WorldSnapshot, dt: number): void {
    this.syncStageBlueprint(snap);

    const g = this.stageGraphics;
    g.clear();

    // Cheerful warm cartoon sun in top-right sky
    const sunPulse = 1 + Math.sin(this.elapsed * 2.2) * 0.05;
    g.fillStyle(0xfef08a, 0.35);
    g.fillCircle(1455, 118, 64 * sunPulse);
    g.fillStyle(0xfde047, 1);
    g.fillCircle(1455, 118, 44);
    g.lineStyle(4, 0xf59e0b, 1);
    g.strokeCircle(1455, 118, 44);

    // Draw Lobby Buildings & Grass Ground if in Lobby
    if (this.blueprint.isLobby) {
      this.drawLobbyStructures(g, snap);
    }

    const platMap = new Map(snap.platforms.map((p) => [p.id, p]));
    const sawMap = new Map(snap.saws.map((s) => [s.id, s]));
    const laserMap = new Map(snap.lasers.map((l) => [l.id, l]));
    const swMap = new Map(snap.switches.map((s) => [s.id, s]));

    // 1. Moving platform rail tracks (behind platforms)
    for (const plat of this.blueprint.platforms) {
      if (plat.kind === 'moving' && plat.moveRange) {
        const cx = plat.x + plat.w / 2;
        const cy = plat.y + plat.h / 2;
        g.lineStyle(5, 0x334155, 0.45);
        if (plat.moveAxis === 'y') {
          g.lineBetween(cx, cy - plat.moveRange, cx, cy + plat.moveRange);
          g.fillStyle(0x475569, 0.8);
          g.fillCircle(cx, cy - plat.moveRange, 6);
          g.fillCircle(cx, cy + plat.moveRange, 6);
        } else {
          g.lineBetween(cx - plat.moveRange, cy, cx + plat.moveRange, cy);
          g.fillStyle(0x475569, 0.8);
          g.fillCircle(cx - plat.moveRange, cy, 6);
          g.fillCircle(cx + plat.moveRange, cy, 6);
        }
      }
    }

    // 2. Ladders
    for (const lad of this.blueprint.ladders) {
      g.lineStyle(5, 0x92400e, 1);
      g.lineBetween(lad.x + 5, lad.y, lad.x + 5, lad.y + lad.h);
      g.lineBetween(lad.x + lad.w - 5, lad.y, lad.x + lad.w - 5, lad.y + lad.h);
      g.lineStyle(4, 0xfbbf24, 1);
      for (let ry = lad.y + 14; ry < lad.y + lad.h; ry += 20) {
        g.lineBetween(lad.x + 5, ry, lad.x + lad.w - 5, ry);
      }
    }

    // 3. Platforms (bright cartoon style with crisp bold outlines!)
    for (const plat of this.blueprint.platforms) {
      if (plat.id === 'lobby_ground') continue; // Drawn as lush grass/earth in drawLobbyStructures

      const dyn = platMap.get(plat.id);
      const x = dyn ? dyn.currX : plat.x;
      const y = dyn ? dyn.currY : plat.y;
      const active = dyn ? dyn.active : plat.active;
      const angle = dyn ? dyn.angle : 0;
      const fallState = dyn ? dyn.fallState : 'idle';
      const pal = COLOR_PALETTE[plat.color];

      if (!active) {
        g.lineStyle(3, pal.fill, 0.38);
        g.strokeRoundedRect(x, y, plat.w, plat.h, 7);
        continue;
      }

      const shakeX = fallState === 'shaking' ? (Math.random() - 0.5) * 6 : 0;
      const drawX = x + shakeX;
      const drawY = y;

      if (plat.kind === 'one_way_wall') {
        g.fillStyle(0x38bdf8, 0.45);
        g.fillRoundedRect(drawX, drawY, plat.w, plat.h, 5);
        g.lineStyle(3, 0x0284c7, 1);
        g.strokeRoundedRect(drawX, drawY, plat.w, plat.h, 5);
        const midY = drawY + plat.h / 2;
        g.lineStyle(3.5, 0xffffff, 1);
        g.lineBetween(drawX + 4, midY - 10, drawX + plat.w - 3, midY);
        g.lineBetween(drawX + plat.w - 3, midY, drawX + 4, midY + 10);
        continue;
      }

      if (plat.kind === 'rotating') {
        const cx = drawX + plat.w / 2;
        const cy = drawY + plat.h / 2;
        const hw = plat.w / 2;
        const hh = plat.h / 2;
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        const pts = [
          new Phaser.Math.Vector2(cx + (-hw * cos - -hh * sin), cy + (-hw * sin + -hh * cos)),
          new Phaser.Math.Vector2(cx + (hw * cos - -hh * sin), cy + (hw * sin + -hh * cos)),
          new Phaser.Math.Vector2(cx + (hw * cos - hh * sin), cy + (hw * sin + hh * cos)),
          new Phaser.Math.Vector2(cx + (-hw * cos - hh * sin), cy + (-hw * sin + hh * cos)),
        ];
        g.fillStyle(pal.fill, 1);
        g.fillPoints(pts, true);
        g.lineStyle(3.5, 0x1e293b, 1);
        g.strokePoints(pts, true);
        g.fillStyle(0xfef08a, 1);
        g.fillCircle(cx, cy, 8);
        g.lineStyle(2.5, 0x1e293b, 1);
        g.strokeCircle(cx, cy, 8);
        continue;
      }

      // Soft drop shadow for pop cartoon depth
      g.fillStyle(0x0f172a, 0.18);
      g.fillRoundedRect(drawX + 3, drawY + 5, plat.w, plat.h, 7);

      // Platform fill
      let alpha = 1;
      if (plat.kind === 'disappearing') {
        const cycle = (this.elapsed + (plat.phase ?? 0)) % 4.2;
        if (cycle > 2.15 && cycle < 2.75) {
          alpha = Math.sin(this.elapsed * 32) > 0 ? 1 : 0.45;
        }
      }
      g.fillStyle(pal.fill, alpha);
      g.fillRoundedRect(drawX, drawY, plat.w, plat.h, 7);

      // Glossy cartoon top highlight
      g.fillStyle(0xffffff, plat.color === 'black' ? 0.18 : 0.38);
      g.fillRoundedRect(drawX + 4, drawY + 3, plat.w - 8, 6, 3);

      // Bold cartoon ink outline
      g.lineStyle(3.5, 0x1e293b, 1);
      g.strokeRoundedRect(drawX, drawY, plat.w, plat.h, 7);

      // Gimmick overlays
      if (plat.kind === 'conveyor') {
        const dir = (plat.conveyorSpeed ?? 120) >= 0 ? 1 : -1;
        const scroll = ((this.elapsed * 75 * dir) % 24 + 24) % 24;
        g.lineStyle(3, 0x1e293b, 0.85);
        for (let cx = drawX + 10 + scroll; cx < drawX + plat.w - 10; cx += 24) {
          g.lineBetween(cx - 5 * dir, drawY + 7, cx + 4 * dir, drawY + plat.h / 2);
          g.lineBetween(cx + 4 * dir, drawY + plat.h / 2, cx - 5 * dir, drawY + plat.h - 7);
        }
      } else if (plat.kind === 'ice') {
        g.fillStyle(0xbae6fd, 0.8);
        g.fillRoundedRect(drawX + 3, drawY + 2, plat.w - 6, 10, 4);
        g.lineStyle(2.5, 0xffffff, 0.95);
        g.lineBetween(drawX + 14, drawY + 15, drawX + 38, drawY + 7);
        g.lineBetween(drawX + 68, drawY + 16, drawX + 94, drawY + 7);
      } else if (plat.kind === 'moving') {
        g.fillStyle(0xffffff, 0.9);
        g.fillCircle(drawX + 12, drawY + plat.h / 2, 4.5);
        g.fillCircle(drawX + plat.w - 12, drawY + plat.h / 2, 4.5);
      } else if (plat.kind === 'falling') {
        g.lineStyle(2.5, 0x1e293b, 0.75);
        g.lineBetween(drawX + plat.w * 0.35, drawY + 2, drawX + plat.w * 0.42, drawY + plat.h - 2);
        g.lineBetween(drawX + plat.w * 0.65, drawY + 2, drawX + plat.w * 0.58, drawY + plat.h - 2);
      } else if (plat.kind === 'door') {
        g.lineStyle(3, 0xfef08a, 0.95);
        for (let dy = drawY + 12; dy < drawY + plat.h - 8; dy += 18) {
          g.lineBetween(drawX + 4, dy, drawX + plat.w - 4, dy + 8);
        }
      }
    }

    // Wall-kick chimney arrows
    if (!this.blueprint.isLobby) {
      g.lineStyle(3, 0xffffff, 0.55);
      for (let wy = 560; wy >= 420; wy -= 45) {
        g.lineBetween(1478, wy, 1492, wy - 14);
        g.lineBetween(1492, wy - 14, 1506, wy);
      }
    }

    // 4. Spinning Buzzsaws
    for (const saw of this.blueprint.saws) {
      const dyn = sawMap.get(saw.id);
      const sx = dyn ? dyn.currX : saw.x;
      const sy = dyn ? dyn.currY : saw.y;
      const ang = dyn ? dyn.angle : 0;

      // Track line
      if (saw.moveRange) {
        g.lineStyle(4, 0x334155, 0.4);
        if (saw.moveAxis === 'y') {
          g.lineBetween(saw.x, saw.y - saw.moveRange, saw.x, saw.y + saw.moveRange);
        } else {
          g.lineBetween(saw.x - saw.moveRange, saw.y, saw.x + saw.moveRange, saw.y);
        }
      }

      // Metallic saw teeth
      const teeth = 10;
      const pts: Phaser.Math.Vector2[] = [];
      for (let i = 0; i < teeth * 2; i++) {
        const a = ang + (i * Math.PI) / teeth;
        const rad = i % 2 === 0 ? saw.r + 5 : saw.r - 4;
        pts.push(new Phaser.Math.Vector2(sx + Math.cos(a) * rad, sy + Math.sin(a) * rad));
      }
      g.fillStyle(0xe2e8f0, 1);
      g.fillPoints(pts, true);
      g.lineStyle(3, 0x1e293b, 1);
      g.strokePoints(pts, true);

      // Red-orange hub
      g.fillStyle(0xef4444, 1);
      g.fillCircle(sx, sy, saw.r * 0.42);
      g.lineStyle(2.5, 0x1e293b, 1);
      g.strokeCircle(sx, sy, saw.r * 0.42);
    }

    // 5. Spikes
    for (const sp of this.blueprint.spikes) {
      const teeth = Math.max(3, Math.floor(sp.w / 15));
      const tw = sp.w / teeth;
      g.fillStyle(0xf1f5f9, 1);
      g.lineStyle(2.5, 0x1e293b, 1);
      for (let i = 0; i < teeth; i++) {
        const sx = sp.x + i * tw;
        g.fillTriangle(sx, sp.y + sp.h, sx + tw / 2, sp.y, sx + tw, sp.y + sp.h);
        g.strokeTriangle(sx, sp.y + sp.h, sx + tw / 2, sp.y, sx + tw, sp.y + sp.h);
      }
    }

    // 6. Lasers
    for (const l of this.blueprint.lasers) {
      const dyn = laserMap.get(l.id);
      const active = dyn ? dyn.active : l.active;
      const warning = dyn ? dyn.warning : l.warning;

      g.fillStyle(0x475569, 1);
      g.lineStyle(2.5, 0x0f172a, 1);
      g.fillCircle(l.x1, l.y1, 9);
      g.strokeCircle(l.x1, l.y1, 9);
      g.fillCircle(l.x2, l.y2, 9);
      g.strokeCircle(l.x2, l.y2, 9);

      if (active) {
        g.lineStyle(10, 0xef4444, 0.35);
        g.lineBetween(l.x1, l.y1, l.x2, l.y2);
        g.lineStyle(4.5, 0xff2a55, 1);
        g.lineBetween(l.x1, l.y1, l.x2, l.y2);
        g.lineStyle(1.5, 0xffffff, 0.95);
        g.lineBetween(l.x1, l.y1, l.x2, l.y2);
      } else if (warning) {
        const blink = Math.sin(this.elapsed * 28) > 0 ? 0.85 : 0.25;
        g.lineStyle(2.5, 0xf97316, blink);
        g.lineBetween(l.x1, l.y1, l.x2, l.y2);
      }
    }

    // 7. Warp Portals
    for (const w of this.blueprint.warps) {
      const pulse = 1 + Math.sin(this.elapsed * 5) * 0.12;
      g.fillStyle(w.colorHex, 0.28);
      g.fillCircle(w.x, w.y, 26 * pulse);
      g.lineStyle(4, w.colorHex, 1);
      g.strokeCircle(w.x, w.y, 20 * pulse);
      g.lineStyle(2.5, 0xffffff, 0.9);
      g.strokeCircle(w.x, w.y, 11);
      g.lineStyle(2.5, w.colorHex, 0.65);
      g.strokeCircle(w.targetX, w.targetY, 14);
    }

    // 8. Switches
    for (const sw of this.blueprint.switches) {
      const dyn = swMap.get(sw.id);
      const pressed = dyn ? dyn.pressed : sw.pressed;
      g.fillStyle(pressed ? 0x22c55e : 0xef4444, 1);
      g.lineStyle(2.5, 0x1e293b, 1);
      const h = pressed ? 5 : sw.h;
      g.fillRoundedRect(sw.x, sw.y + (sw.h - h), sw.w, h, 4);
      g.strokeRoundedRect(sw.x, sw.y + (sw.h - h), sw.w, h, 4);
    }

    // 9. Sync Trampolines, Crates, Checkpoints, Coins
    for (const tr of snap.trampolines) {
      const sp = this.trampolineSprites.get(tr.id);
      if (sp) {
        const stretch = 1 + tr.bounceAnim * 0.35;
        sp.setScale(0.2 / Math.sqrt(stretch), 0.2 * stretch);
      }
    }

    for (const cr of snap.crates) {
      const sp = this.crateSprites.get(cr.id);
      if (sp) sp.setPosition(cr.x + 20, cr.y + 20);
    }

    const localPlayer = snap.players.find((p) => p.id === this.net.localPlayerId);
    const activeCpId = localPlayer?.checkpointId ?? 0;
    for (const [cpId, sp] of this.checkpointSprites.entries()) {
      sp.setFrame(activeCpId >= cpId ? 1 : 0);
    }

    const collectedByLocal = new Set(localPlayer?.collectedCoinIds ?? []);
    for (const [coinId, sp] of this.coinSprites.entries()) {
      const visible = !collectedByLocal.has(coinId);
      sp.setVisible(visible);
      if (visible) {
        sp.setScale(0.125 * (0.85 + Math.abs(Math.cos(this.elapsed * 3.2 + coinId)) * 0.25), 0.125);
      }
    }

    // 10. Sync Cute Animal Players
    const activeIds = new Set<string>();
    snap.players.forEach((p, idx) => {
      if (p.isSpectator) return;
      activeIds.add(p.id);
      let vis = this.playerVisuals.get(p.id);
      if (!vis) {
        const sprite = this.add.sprite(p.x, p.y, 'animal_idle');
        sprite.setOrigin(0.5, 1);
        sprite.setScale(IDLE_SCALE);
        sprite.setDepth(20);
        if (p.colorHex !== 0xffffff) {
          sprite.setTint(p.colorHex);
        }

        const isMe = p.id === this.net.localPlayerId;
        const nameText = this.add.text(p.x, p.y - 72, p.name, {
          fontFamily: "'Chakra Petch', 'Hiragino Kaku Gothic ProN', sans-serif",
          fontSize: '14px',
          fontStyle: 'bold',
          color: isMe ? '#0f172a' : '#ffffff',
          backgroundColor: isMe ? '#fef08a' : 'rgba(15, 23, 42, 0.82)',
          padding: { x: 6, y: 2 },
        });
        nameText.setOrigin(0.5, 1);
        nameText.setDepth(24);

        const badgeText = this.add.text(p.x, p.y - 96, '', {
          fontFamily: "'Space Mono', monospace",
          fontSize: '14px',
          fontStyle: 'bold',
          color: '#ffffff',
          backgroundColor: '#dc2626',
          padding: { x: 6, y: 2 },
        });
        badgeText.setOrigin(0.5, 1);
        badgeText.setDepth(26);
        badgeText.setVisible(false);

        vis = {
          sprite,
          nameText,
          badgeText,
          smoothX: p.x,
          smoothY: p.y,
          squashX: 1,
          squashY: 1,
          wasOnGround: p.onGround,
          wasDashing: p.dashing,
        };
        this.playerVisuals.set(p.id, vis);
      }

      const dist = Math.hypot(p.x - vis.smoothX, p.y - vis.smoothY);
      if (dist > 140) {
        vis.smoothX = p.x;
        vis.smoothY = p.y;
      } else {
        const lerp = Math.min(1, dt * 24);
        vis.smoothX += (p.x - vis.smoothX) * lerp;
        vis.smoothY += (p.y - vis.smoothY) * lerp;
      }

      this.updatePlayerVisual(vis, p, idx, snap, dt);
    });

    for (const [pid, vis] of this.playerVisuals.entries()) {
      if (!activeIds.has(pid)) {
        vis.sprite.destroy();
        vis.nameText.destroy();
        vis.badgeText.destroy();
        this.playerVisuals.delete(pid);
      }
    }

    // 11. FX Layer: Dust puffs, Number Fragments & Flash
    const fx = this.fxGraphics;
    fx.clear();

    // Local player glowing highlight ring under feet
    if (localPlayer && !localPlayer.isSpectator && !localPlayer.eliminated) {
      const lvis = this.playerVisuals.get(localPlayer.id);
      if (lvis) {
        fx.lineStyle(3, 0x0ea5e9, 0.85);
        fx.strokeEllipse(lvis.smoothX, lvis.smoothY - 2, 46, 12);
      }
    }

    for (let i = this.dustPuffs.length - 1; i >= 0; i--) {
      const pt = this.dustPuffs[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) {
        this.dustPuffs.splice(i, 1);
        continue;
      }
      const a = Math.max(0, pt.life / pt.maxLife);
      fx.fillStyle(pt.color, a * 0.85);
      fx.fillCircle(pt.x, pt.y, pt.r * a);
    }

    for (let i = this.numberFragments.length - 1; i >= 0; i--) {
      const nf = this.numberFragments[i];
      nf.textObj.x += nf.vx * dt;
      nf.textObj.y += nf.vy * dt;
      nf.vy += 420 * dt;
      nf.textObj.rotation += nf.vr * dt;
      nf.life -= dt;
      if (nf.life <= 0) {
        nf.textObj.destroy();
        this.numberFragments.splice(i, 1);
        continue;
      }
      nf.textObj.setAlpha(Math.min(1, (nf.life / nf.maxLife) * 1.4));
    }

    if (this.redFlashAlpha > 0) {
      this.redFlashAlpha = Math.max(0, this.redFlashAlpha - dt * 1.5);
      fx.fillStyle(0xef4444, this.redFlashAlpha);
      fx.fillRect(-100, -100, WORLD_WIDTH + 200, WORLD_HEIGHT + 200);
    }
  }

  private drawLobbyStructures(g: Phaser.GameObjects.Graphics, snap: WorldSnapshot): void {
    // 1. Lush Cartoon Grass + Earth Ground (y: 775..900)
    g.fillStyle(0xb45309, 1);
    g.fillRect(0, 795, WORLD_WIDTH, 110);
    g.fillStyle(0x92400e, 1);
    g.fillRect(0, 868, WORLD_WIDTH, 36);
    // Grass top strip
    g.fillStyle(0x4ade80, 1);
    g.fillRect(0, 775, WORLD_WIDTH, 24);
    g.fillStyle(0x86efac, 0.8);
    g.fillRect(0, 775, WORLD_WIDTH, 8);
    g.lineStyle(4, 0x1e293b, 1);
    g.lineBetween(0, 775, WORLD_WIDTH, 775);

    // 2. Left Side: RULE MAKER Building (x: 55..275, y: 545..775)
    g.fillStyle(0x6366f1, 1);
    g.fillRoundedRect(55, 555, 220, 220, 14);
    g.lineStyle(4.5, 0x1e293b, 1);
    g.strokeRoundedRect(55, 555, 220, 220, 14);
    // Pitched cartoon roof
    g.fillStyle(0xf43f5e, 1);
    g.fillTriangle(35, 560, 165, 488, 295, 560);
    g.lineStyle(4.5, 0x1e293b, 1);
    g.strokeTriangle(35, 560, 165, 488, 295, 560);
    // Door
    g.fillStyle(0x1e293b, 0.85);
    g.fillRoundedRect(128, 705, 74, 70, 8);
    g.lineStyle(3, 0xfef08a, 1);
    g.strokeRoundedRect(128, 705, 74, 70, 8);

    // Update live rule progress facade text
    if (this.lobbyRuleProgressText) {
      this.lobbyRuleProgressText.setText(`${snap.ruleProgressCount} / 10`);
    }

    // 3. Right Side: START Gate (x: 1355..1535, y: 565..775)
    g.fillStyle(0xef4444, 1);
    g.fillRoundedRect(1360, 565, 24, 210, 6);
    g.fillRoundedRect(1506, 565, 24, 210, 6);
    g.fillStyle(0xf97316, 1);
    g.fillRoundedRect(1345, 558, 200, 95, 14);
    g.lineStyle(4.5, 0x1e293b, 1);
    g.strokeRoundedRect(1360, 565, 24, 210, 6);
    g.strokeRoundedRect(1506, 565, 24, 210, 6);
    g.strokeRoundedRect(1345, 558, 200, 95, 14);
    // Glowing archway interior
    const pulse = 0.28 + Math.sin(this.elapsed * 4) * 0.1;
    g.fillStyle(0xfef08a, pulse);
    g.fillRect(1386, 655, 118, 120);
  }

  private updatePlayerVisual(
    vis: PlayerVisual,
    p: PlayerSimState,
    idx: number,
    snap: WorldSnapshot,
    dt: number
  ): void {
    const sp = vis.sprite;
    sp.setPosition(vis.smoothX, vis.smoothY);
    sp.setFlipX(p.facing < 0);

    // Trigger comical squash & stretch on takeoff, landing, dash
    if (vis.wasOnGround && !p.onGround && p.vy < -100) {
      vis.squashX = 0.82;
      vis.squashY = 1.24;
      this.spawnDust(vis.smoothX, vis.smoothY, 0xffffff, 5);
    } else if (!vis.wasOnGround && p.onGround) {
      vis.squashX = 1.24;
      vis.squashY = 0.78;
      this.spawnDust(vis.smoothX, vis.smoothY, 0xe2e8f0, 4);
    }
    if (!vis.wasDashing && p.dashing) {
      vis.squashX = 1.3;
      vis.squashY = 0.8;
      this.spawnDust(vis.smoothX, vis.smoothY - 22, 0x38bdf8, 6);
    }
    vis.wasOnGround = p.onGround;
    vis.wasDashing = p.dashing;

    // Smoothly relax squash/stretch back to 1
    vis.squashX += (1 - vis.squashX) * Math.min(1, dt * 14);
    vis.squashY += (1 - vis.squashY) * Math.min(1, dt * 14);

    // Animation switching with matched scale (256px idle vs 512px run sheet!)
    const speed = Math.abs(p.vx);
    let baseScale = IDLE_SCALE;
    if (!p.onGround && !p.onLadder) {
      if (sp.anims.isPlaying) sp.anims.stop();
      sp.setTexture('animal_run', 6);
      baseScale = RUN_SCALE;
    } else if (speed > 26) {
      if (sp.anims.currentAnim?.key !== 'animal_run_loop') {
        sp.play('animal_run_loop', true);
      }
      sp.anims.timeScale = Phaser.Math.Clamp(speed / 230, 0.75, 1.55);
      baseScale = RUN_SCALE;
    } else {
      if (sp.anims.isPlaying) sp.anims.stop();
      sp.setTexture('animal_idle');
      baseScale = IDLE_SCALE;
    }

    const crouchMult = p.crouching ? 0.68 : 1;
    sp.setScale(baseScale * vis.squashX, baseScale * vis.squashY * crouchMult);
    sp.setRotation(p.dashing ? p.facing * 0.14 : (p.vx / 320) * 0.06);

    // Transparency states
    if (p.eliminated) {
      sp.setAlpha(0.28);
    } else if (p.finished) {
      sp.setAlpha(0.8);
    } else if (p.graceTimer > 0 && snap.phase === 'playing') {
      sp.setAlpha(0.55 + Math.sin(this.elapsed * 26) * 0.3);
    } else {
      sp.setAlpha(1);
    }

    // Overhead Nameplate (P1/P2 + name + ready/goal)
    const isReady = snap.phase === 'lobby' && snap.readyPlayerIds.includes(p.id);
    const statusSuffix =
      p.finished ? ' ★GOAL' : p.eliminated ? ' ✕脱落' : isReady ? ' ✓' : '';
    const pTag = `P${idx + 1}`;
    const prefix = p.isBot || p.name.startsWith(pTag) ? '' : `${pTag} `;
    vis.nameText.setPosition(vis.smoothX, vis.smoothY - (p.crouching ? 50 : 72));
    vis.nameText.setText(`${prefix}${p.name}${statusSuffix}`);

    // Recent Violation Tag (ONLY rule number!)
    const latestForPlayer = [...snap.recentViolations]
      .reverse()
      .find((v) => v.playerId === p.id);
    if (latestForPlayer && snap.phase === 'playing') {
      const nums = latestForPlayer.ruleNumbers
        .map((n) => `RULE ${String(n).padStart(2, '0')}`)
        .join(' & ');
      vis.badgeText.setText(nums);
      vis.badgeText.setPosition(vis.smoothX, vis.smoothY - 98);
      vis.badgeText.setVisible(true);
    } else {
      vis.badgeText.setVisible(false);
    }
  }
}
