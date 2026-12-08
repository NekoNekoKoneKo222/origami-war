import type {
  FloorColor,
  GameMode,
  PartyPartPlacement,
  PlayerInputState,
  PlayerSimState,
  StageId,
  StructuredRule,
  ViolationEvent,
  WorldSnapshot,
} from '../types';
import {
  createLobbyBlueprint,
  createStageBlueprint,
  StageBlueprint,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from './stageData';
import { evaluateRulesForPlayer, RuleActionContext } from './ruleEngine';
import { generateBalancedRuleSet } from './ruleParser';

const GRAVITY = 1520;
const FALL_GRAVITY_MULT = 1.24;
const MOVE_SPEED = 295;
const DASH_SPEED = 590;
const JUMP_VEL = -605;
const WALL_KICK_VX = 365;
const WALL_KICK_VY = -560;
const LADDER_SPEED = 235;
const PLAYER_W = 34;
const PLAYER_H = 54;
const CROUCH_H = 34;
const MATCH_DURATION_SEC = 60;
const MAX_ROUNDS = 5;
const DRAFT_SECONDS = 15;
const RESULT_SECONDS = 2;
const GRACE_DURATION = 1.35; // Prevents infinite violation loops after respawn

export const PLAYER_COLORS = [
  0xffffff, // P1 Natural Shiba Orange (un-tinted)
  0x60a5fa, // P2 Sky Pup
  0xf472b6, // P3 Peach Pup
  0x4ade80, // P4 Mint Pup
  0xc084fc, // P5 Berry Pup
  0xfacc15, // P6 Sunny Pup
  0xfb7185, // P7 Coral Pup
  0x2dd4bf, // P8 Aqua Pup
];

const BOT_NAMES = ['ポンタ', 'コロ', 'モモ', 'タマ', 'クロ', 'ポチ', 'ハナ'];

export interface SimCallbacks {
  onViolation?: (ev: ViolationEvent) => void;
  onCheckpoint?: (playerId: string, cpId: number) => void;
  onCoin?: (playerId: string, coinId: number) => void;
  onBounce?: (playerId: string) => void;
  onWarp?: (playerId: string) => void;
  onGoal?: (playerId: string) => void;
  onJump?: (playerId: string) => void;
  onDash?: (playerId: string) => void;
}

export class GameSimulation {
  public stage: StageBlueprint;
  public stageId: StageId = 'sky_athletic';
  public mode: GameMode = 'CLASSIC';
  public phase: 'lobby' | 'rule_editor' | 'playing' | 'gameover' = 'lobby';
  public roomCode = 'POP01';
  public isOnline = false;
  public isPublic = true;
  public cpuEnabled = true;
  public hostId = '';
  public ruleMakerId = '';
  public roundNumber = 0;
  public scores: Record<string, number> = Object.create(null);
  public roundWinnerId: string | null = null;
  public seriesFinished = false;
  public draftRemaining = 0;
  private resultRemaining = 0;
  private makerTurns: Record<string, number> = Object.create(null);
  public ruleProgressCount = 0;
  public readyPlayerIds = new Set<string>();
  public partyPlacements: PartyPartPlacement[] = [];

  public tick = 0;
  public simTime = 0;
  public timeRemaining = MATCH_DURATION_SEC;
  public players: PlayerSimState[] = [];
  public rules: StructuredRule[] = [];
  public recentViolations: ViolationEvent[] = [];
  public ruleViolationCounts: Record<number, number> = {};
  private violationSeq = 1;
  private inputs = new Map<string, PlayerInputState>();
  private callbacks: SimCallbacks;

  constructor(callbacks: SimCallbacks = {}) {
    this.callbacks = callbacks;
    this.stage = createLobbyBlueprint();
    this.rules = generateBalancedRuleSet('ルールメーカー');
    this.ruleProgressCount = 0;
    this.resetViolationCounts();
  }

  private resetViolationCounts(): void {
    this.ruleViolationCounts = {};
    for (let i = 1; i <= 3; i++) {
      this.ruleViolationCounts[i] = 0;
    }
  }

  public addPlayer(id: string, name: string, isBot = false, isSpectator = false): PlayerSimState {
    const existing = this.players.find((p) => p.id === id);
    if (existing) {
      existing.name = name;
      existing.isSpectator = isSpectator;
      return existing;
    }
    if (this.players.length >= 8) {
      // Remove a bot to make room for a human player
      const botIdx = this.players.findIndex((p) => p.isBot);
      if (botIdx !== -1 && !isBot) {
        this.players.splice(botIdx, 1);
      }
    }
    if (!isBot && !this.hostId) {
      this.hostId = id;
      this.ruleMakerId = id;
    }
    const idx = this.players.length % PLAYER_COLORS.length;
    const spawn = this.stage.startSpawn;
    const offsetX = (idx % 4) * 58;
    const p: PlayerSimState = {
      id,
      name,
      isBot,
      isSpectator,
      colorHex: PLAYER_COLORS[idx],
      x: spawn.x + offsetX,
      y: spawn.y,
      vx: 0,
      vy: 0,
      w: PLAYER_W,
      h: PLAYER_H,
      facing: 1,
      onGround: false,
      onWall: 0,
      onLadder: false,
      onIce: false,
      crouching: false,
      dashing: false,
      dashTimer: 0,
      dashCooldown: 0,
      coyoteTimer: 0,
      jumpBufferTimer: 0,
      wallKickLockTimer: 0,
      graceTimer: GRACE_DURATION,
      respawnFlashTimer: 0,
      checkpointId: 0,
      checkpointX: spawn.x + offsetX,
      checkpointY: spawn.y,
      coins: 0,
      collectedCoinIds: [],
      violations: 0,
      eliminated: false,
      finished: false,
      finishTime: null,
      currentFloorColor: 'neutral',
      lastNonNeutralColor: 'neutral',
      consecutiveJumps: 0,
      airInitialDir: 0,
      idleTime: 0,
      timeSinceJump: 99,
      warpCooldown: 0,
      botRoute: idx % 3,
      botJumpTimer: 0.4 + idx * 0.25,
      botPauseTimer: 0,
    };
    this.players.push(p);
    this.scores[id] ??= 0;
    if (isBot) {
      this.readyPlayerIds.add(id);
    }
    return p;
  }

  public removePlayer(id: string): void {
    this.players = this.players.filter((p) => p.id !== id);
    this.inputs.delete(id);
    this.readyPlayerIds.delete(id);
    if (this.ruleMakerId === id && this.phase === 'rule_editor') {
      this.draftRemaining = 0;
    }
    if (this.hostId === id) {
      const nextHuman = this.players.find((p) => !p.isBot);
      this.hostId = nextHuman?.id ?? '';
      if (this.ruleMakerId === id && this.roundNumber === 0) {
        this.ruleMakerId = this.hostId;
      }
    }
  }

  public fillBots(targetTotal = 4): void {
    this.players = this.players.filter((p) => !p.isBot);
    if (!this.cpuEnabled) return;
    let botIdx = 0;
    const capped = Math.min(8, targetTotal);
    while (this.players.length < capped && botIdx < BOT_NAMES.length) {
      this.addPlayer(`bot_${botIdx + 1}`, BOT_NAMES[botIdx], true, false);
      botIdx++;
    }
  }

  public updateRoomSettings(opts: {
    stageId?: StageId;
    isPublic?: boolean;
    cpuEnabled?: boolean;
    mode?: GameMode;
  }): void {
    if (opts.stageId) this.stageId = opts.stageId;
    if (typeof opts.isPublic === 'boolean') this.isPublic = opts.isPublic;
    if (typeof opts.cpuEnabled === 'boolean') {
      this.cpuEnabled = opts.cpuEnabled;
      this.fillBots(4);
    }
    if (opts.mode) this.mode = opts.mode;
  }

  public toggleReady(playerId: string): void {
    if (this.readyPlayerIds.has(playerId)) {
      this.readyPlayerIds.delete(playerId);
    } else {
      this.readyPlayerIds.add(playerId);
    }
  }

  public setRuleProgress(count: number): void {
    this.ruleProgressCount = Math.max(0, Math.min(3, Math.round(count)));
  }

  public setRules(rules: StructuredRule[]): void {
    this.rules = rules.slice(0, 3).map((r, i) => ({ ...r, id: i + 1 }));
    this.ruleProgressCount = this.rules.length;
  }

  public returnToLobby(): void {
    this.stage = createLobbyBlueprint();
    this.phase = 'lobby';
    this.recentViolations = [];
    const spawn = this.stage.startSpawn;
    this.players.forEach((p, idx) => {
      const offsetX = (idx % 4) * 65;
      p.x = spawn.x + offsetX;
      p.y = spawn.y;
      p.vx = 0;
      p.vy = 0;
      p.h = PLAYER_H;
      p.facing = 1;
      p.isSpectator = false;
      p.eliminated = false;
      p.finished = false;
      p.finishTime = null;
      p.violations = 0;
      p.coins = 0;
      p.collectedCoinIds = [];
      p.checkpointId = 0;
      p.checkpointX = spawn.x + offsetX;
      p.checkpointY = spawn.y;
      p.graceTimer = GRACE_DURATION;
    });
  }

  public requestStart(playerId: string, customRules?: StructuredRule[], stageId?: StageId): boolean {
    if (this.phase === 'playing') return false;
    if (this.phase === 'rule_editor') {
      if (playerId !== this.ruleMakerId || customRules?.length !== 3) return false;
      this.launchRound(customRules);
      return true;
    }
    if (this.phase === 'gameover' && !this.seriesFinished) return false;
    if (playerId !== this.hostId) return false;
    if (stageId) this.stageId = stageId;
    this.scores = Object.create(null);
    this.makerTurns = Object.create(null);
    for (const player of this.players) this.scores[player.id] = 0;
    this.roundNumber = 0;
    this.seriesFinished = false;
    this.prepareRound();
    if (this.phase === 'rule_editor' && playerId === this.ruleMakerId && customRules?.length === 3) {
      this.launchRound(customRules);
    }
    return true;
  }

  private prepareRound(): void {
    const previousMaker = this.roundNumber ? this.ruleMakerId : '';
    this.roundNumber++;
    this.roundWinnerId = null;
    this.returnToLobby();
    this.timeRemaining = MATCH_DURATION_SEC - (this.roundNumber > 1 ? RESULT_SECONDS : 0);
    this.rules = [];
    this.ruleProgressCount = 0;
    this.recentViolations = [];
    this.resetViolationCounts();
    const candidates = this.players.filter(p => p.id !== previousMaker);
    const humans = candidates.filter(p => !p.isBot);
    const pool = humans.length ? humans : candidates;
    pool.sort((a,b) => (this.makerTurns[a.id] ?? 0) - (this.makerTurns[b.id] ?? 0));
    // With only one player, AI writes the rules so the player can actually race.
    const maker = this.players.length > 1 ? pool[0] : undefined;
    this.ruleMakerId = maker?.id ?? '';
    if (maker) this.makerTurns[maker.id] = (this.makerTurns[maker.id] ?? 0) + 1;
    this.phase = 'rule_editor';
    this.draftRemaining = Math.min(DRAFT_SECONDS, this.timeRemaining);
    if (!maker || maker.isBot) this.launchRound(generateBalancedRuleSet(maker?.name ?? 'AI'));
  }

  private launchRound(rules: StructuredRule[]): void {
    const remaining = this.timeRemaining;
    const maker = this.players.find(p => p.id === this.ruleMakerId);
    this.startMatch('RULE_MASTER', rules.map(r => ({ ...r, authorName: maker?.name ?? 'AI' })), this.stageId);
    this.timeRemaining = remaining;
    this.draftRemaining = 0;
    for (const p of this.players) p.isSpectator = p.id === this.ruleMakerId;
  }

  private finishRound(winnerId: string | null): void {
    if (this.phase !== 'playing') return;
    this.roundWinnerId = winnerId;
    if (winnerId) this.scores[winnerId] = (this.scores[winnerId] ?? 0) + 1;
    this.phase = 'gameover';
    this.seriesFinished = this.roundNumber >= MAX_ROUNDS;
    this.resultRemaining = RESULT_SECONDS;
  }

  public startMatch(
    mode: GameMode,
    customRules?: StructuredRule[],
    stageId?: StageId,
    partyPlacements?: PartyPartPlacement[]
  ): void {
    this.mode = mode;
    if (stageId) this.stageId = stageId;
    this.partyPlacements = partyPlacements ? [...partyPlacements] : [];
    this.stage = createStageBlueprint(this.stageId, this.partyPlacements);
    this.tick = 0;
    this.simTime = 0;
    this.timeRemaining = MATCH_DURATION_SEC;
    this.recentViolations = [];
    this.resetViolationCounts();

    if (customRules && customRules.length > 0) {
      this.setRules(customRules);
    } else if (this.rules.length < 3) {
      this.setRules(generateBalancedRuleSet('ルールメーカー'));
    }

    const spawn = this.stage.startSpawn;
    this.players.forEach((p, idx) => {
      const offsetX = (idx % 4) * 32;
      p.x = spawn.x + offsetX;
      p.y = spawn.y;
      p.vx = 0;
      p.vy = 0;
      p.h = PLAYER_H;
      p.facing = 1;
      p.onGround = false;
      p.onWall = 0;
      p.onLadder = false;
      p.onIce = false;
      p.crouching = false;
      p.dashing = false;
      p.dashTimer = 0;
      p.dashCooldown = 0;
      p.coyoteTimer = 0;
      p.jumpBufferTimer = 0;
      p.wallKickLockTimer = 0;
      p.graceTimer = GRACE_DURATION;
      p.respawnFlashTimer = 0;
      p.checkpointId = 0;
      p.checkpointX = spawn.x + offsetX;
      p.checkpointY = spawn.y;
      p.coins = 0;
      p.collectedCoinIds = [];
      p.violations = 0;
      p.eliminated = false;
      p.finished = false;
      p.finishTime = null;
      p.currentFloorColor = 'neutral';
      p.lastNonNeutralColor = 'neutral';
      p.consecutiveJumps = 0;
      p.airInitialDir = 0;
      p.idleTime = 0;
      p.timeSinceJump = 99;
      p.warpCooldown = 0;
    });

    this.phase = 'playing';
  }

  public setInput(playerId: string, input: PlayerInputState): void {
    this.inputs.set(playerId, { ...input });
  }

  public step(dt: number): void {
    const clampedDt = Math.min(dt, 0.05);
    this.tick++;
    this.simTime += clampedDt;

    if (this.phase === 'gameover') {
      if (!this.seriesFinished && this.roundNumber > 0) {
        this.resultRemaining -= clampedDt;
        if (this.resultRemaining <= 0) this.prepareRound();
      }
      return;
    }
    if (this.phase === 'rule_editor') {
      this.timeRemaining = Math.max(0, this.timeRemaining - clampedDt);
      this.draftRemaining = Math.max(0, this.draftRemaining - clampedDt);
      if (this.draftRemaining <= 0) {
        if (!this.players.some(p => p.id === this.ruleMakerId)) this.ruleMakerId = '';
        this.launchRound(generateBalancedRuleSet('AI'));
      }
      return;
    }
    this.updateStageGimmicks(clampedDt);

    if (this.phase === 'playing') {
      this.timeRemaining = Math.max(0, this.timeRemaining - clampedDt);
      if (this.timeRemaining <= 0) {
        this.finishRound(null);
        return;
      }
    }

    const prevXMap = new Map<string, number>();
    for (const p of this.players) {
      prevXMap.set(p.id, p.x);
    }

    for (const p of this.players) {
      if (p.isSpectator || p.eliminated || p.finished) continue;
      const input = p.isBot ? this.computeBotInput(p, clampedDt) : this.getPlayerInput(p.id);
      this.stepPlayer(p, input, clampedDt, prevXMap);
      if (this.phase === 'gameover') break;
    }

    for (const inp of this.inputs.values()) {
      inp.jumpJustPressed = false;
      inp.dashJustPressed = false;
    }

    const now = this.simTime;
    this.recentViolations = this.recentViolations.filter((v) => now - v.timestamp < 4.0);

  }

  private getPlayerInput(playerId: string): PlayerInputState {
    return (
      this.inputs.get(playerId) ?? {
        left: false,
        right: false,
        up: false,
        down: false,
        jump: false,
        jumpJustPressed: false,
        dash: false,
        dashJustPressed: false,
        crouch: false,
      }
    );
  }

  private updateStageGimmicks(dt: number): void {
    // 1. Platforms
    for (const plat of this.stage.platforms) {
      plat.prevX = plat.currX;
      plat.prevY = plat.currY;

      if (plat.kind === 'moving') {
        const phase = (plat.phase ?? 0) + this.simTime * (plat.moveSpeed ?? 1.4);
        const offset = Math.sin(phase) * (plat.moveRange ?? 70);
        if (plat.moveAxis === 'y') {
          plat.currY = plat.y + offset;
        } else {
          plat.currX = plat.x + offset;
        }
      } else if (plat.kind === 'disappearing') {
        const cycle = (this.simTime + (plat.phase ?? 0)) % 4.2;
        plat.active = cycle < 2.75;
      } else if (plat.kind === 'rotating') {
        plat.angle = Math.sin(this.simTime * (plat.moveSpeed ?? 1.4)) * 0.34;
      } else if (plat.kind === 'falling') {
        if (plat.fallState === 'shaking') {
          plat.fallTimer = (plat.fallTimer ?? 0) + dt;
          if (plat.fallTimer >= 0.52) {
            plat.fallState = 'fallen';
            plat.active = false;
            plat.fallTimer = 0;
          }
        } else if (plat.fallState === 'fallen') {
          plat.fallTimer = (plat.fallTimer ?? 0) + dt;
          if (plat.fallTimer >= 2.8) {
            plat.fallState = 'idle';
            plat.active = true;
            plat.fallTimer = 0;
          }
        }
      }
    }

    // 2. Spinning Saws
    for (const saw of this.stage.saws) {
      saw.angle += dt * 7.5;
      if (saw.moveRange && saw.moveSpeed) {
        const offset = Math.sin((saw.phase ?? 0) + this.simTime * saw.moveSpeed) * saw.moveRange;
        if (saw.moveAxis === 'y') {
          saw.currX = saw.x;
          saw.currY = saw.y + offset;
        } else {
          saw.currX = saw.x + offset;
          saw.currY = saw.y;
        }
      } else {
        saw.currX = saw.x;
        saw.currY = saw.y;
      }
    }

    // 3. Switches & Doors
    for (const sw of this.stage.switches) {
      let isPressed = false;
      for (const p of this.players) {
        if (p.isSpectator || p.eliminated) continue;
        if (
          p.x + p.w / 2 > sw.x &&
          p.x - p.w / 2 < sw.x + sw.w &&
          p.y >= sw.y - 6 &&
          p.y <= sw.y + sw.h + 12
        ) {
          isPressed = true;
          break;
        }
      }
      if (!isPressed) {
        for (const c of this.stage.crates) {
          if (
            c.x + c.w > sw.x &&
            c.x < sw.x + sw.w &&
            c.y + c.h >= sw.y - 4 &&
            c.y <= sw.y + sw.h + 10
          ) {
            isPressed = true;
            break;
          }
        }
      }
      sw.pressed = isPressed;
      for (const plat of this.stage.platforms) {
        if (plat.kind === 'door' && plat.doorId === sw.doorId) {
          plat.active = !sw.pressed;
        }
      }
    }

    // 4. Pushable Crates
    for (const c of this.stage.crates) {
      c.vy += GRAVITY * dt;
      c.vx *= 0.84;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.x = Math.max(10, Math.min(WORLD_WIDTH - c.w - 10, c.x));
      for (const plat of this.stage.platforms) {
        if (!plat.active || plat.kind === 'one_way_wall' || plat.kind === 'door') continue;
        if (
          c.x + c.w > plat.currX &&
          c.x < plat.currX + plat.w &&
          c.y + c.h >= plat.currY &&
          c.y + c.h - c.vy * dt <= plat.currY + 14
        ) {
          c.y = plat.currY - c.h;
          c.vy = 0;
          if (plat.kind === 'conveyor') {
            c.x += (plat.conveyorSpeed ?? 120) * dt;
          }
        }
      }
      if (c.y > WORLD_HEIGHT + 80) {
        c.x = c.spawnX;
        c.y = c.spawnY;
        c.vx = 0;
        c.vy = 0;
      }
    }

    // 5. Lasers
    for (const l of this.stage.lasers) {
      const t = (this.simTime + l.phase) % l.period;
      l.active = t < l.onDuration;
      l.warning = !l.active && t > l.period - 0.65;
    }

    // 6. Trampoline bounce animation decay
    for (const tr of this.stage.trampolines) {
      if (tr.bounceAnim > 0) {
        tr.bounceAnim = Math.max(0, tr.bounceAnim - dt * 4.5);
      }
    }
  }

  private stepPlayer(
    p: PlayerSimState,
    inp: PlayerInputState,
    dt: number,
    prevXMap: Map<string, number>
  ): void {
    const ctx: RuleActionContext = {};

    p.graceTimer = Math.max(0, p.graceTimer - dt);
    p.respawnFlashTimer = Math.max(0, p.respawnFlashTimer - dt);
    p.dashCooldown = Math.max(0, p.dashCooldown - dt);
    p.wallKickLockTimer = Math.max(0, p.wallKickLockTimer - dt);
    p.warpCooldown = Math.max(0, p.warpCooldown - dt);
    p.timeSinceJump += dt;

    if (inp.jumpJustPressed) {
      p.jumpBufferTimer = 0.15;
    } else {
      p.jumpBufferTimer = Math.max(0, p.jumpBufferTimer - dt);
    }

    // Ladder detection
    const overlappingLadder = this.stage.ladders.find(
      (l) =>
        p.x > l.x - 6 &&
        p.x < l.x + l.w + 6 &&
        p.y > l.y + 4 &&
        p.y - p.h < l.y + l.h
    );

    if (overlappingLadder && (inp.up || (inp.down && !p.onGround))) {
      p.onLadder = true;
      p.dashing = false;
    } else if (!overlappingLadder) {
      p.onLadder = false;
    }

    // Crouch
    p.crouching = p.onGround && inp.crouch && !p.onLadder;
    p.h = p.crouching ? CROUCH_H : PLAYER_H;

    // Horizontal input
    const moveDir = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
    if (moveDir !== 0 && p.wallKickLockTimer <= 0) {
      const prevFacing = p.facing;
      p.facing = moveDir > 0 ? 1 : -1;
      if (!p.onGround && !p.onLadder) {
        if (p.airInitialDir === 0) {
          p.airInitialDir = p.facing;
        } else if (p.airInitialDir !== p.facing && prevFacing !== p.facing) {
          ctx.justChangedAirDir = true;
        }
      }
    }

    // Dash trigger
    if (inp.dashJustPressed && p.dashCooldown <= 0 && !p.onLadder) {
      p.dashing = true;
      p.dashTimer = 0.16;
      p.dashCooldown = 0.44;
      p.vx = p.facing * DASH_SPEED;
      p.vy = Math.min(p.vy, 0);
      ctx.justDashed = true;
      this.callbacks.onDash?.(p.id);
    }

    if (p.dashing) {
      p.dashTimer -= dt;
      if (p.dashTimer <= 0) {
        p.dashing = false;
        p.vx *= 0.68;
      }
    }

    // Movement & Gravity
    if (p.onLadder) {
      p.vx = moveDir * MOVE_SPEED * 0.65;
      p.vy = ((inp.down ? 1 : 0) - (inp.up ? 1 : 0)) * LADDER_SPEED;
      if (p.jumpBufferTimer > 0) {
        p.onLadder = false;
        p.vy = JUMP_VEL * 0.9;
        p.jumpBufferTimer = 0;
        p.timeSinceJump = 0;
        p.consecutiveJumps++;
        ctx.justJumped = true;
        this.callbacks.onJump?.(p.id);
      }
    } else if (!p.dashing) {
      if (p.wallKickLockTimer <= 0) {
        const targetVx = p.crouching ? moveDir * MOVE_SPEED * 0.42 : moveDir * MOVE_SPEED;
        const accel = p.onIce ? 3.5 : p.onGround ? 24 : 15;
        p.vx += (targetVx - p.vx) * Math.min(1, accel * dt);
      }

      // Variable jump height (short hop when releasing jump early!)
      if (!inp.jump && p.vy < -220) {
        p.vy *= 0.78;
      }

      const grav = p.vy > 0 ? GRAVITY * FALL_GRAVITY_MULT : GRAVITY;
      p.vy += grav * dt;

      if (p.onWall !== 0 && p.vy > 130) {
        p.vy = 130; // Crisp wall slide
      }
      if (p.vy > 860) p.vy = 860;
    }

    // Coyote timer
    if (p.onGround) {
      p.coyoteTimer = 0.13;
    } else {
      p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
    }

    // Jump / Wall-Kick
    if (p.jumpBufferTimer > 0 && !p.onLadder) {
      if (p.coyoteTimer > 0) {
        p.vy = JUMP_VEL;
        p.onGround = false;
        p.coyoteTimer = 0;
        p.jumpBufferTimer = 0;
        p.timeSinceJump = 0;
        p.airInitialDir = moveDir !== 0 ? (moveDir > 0 ? 1 : -1) : 0;
        p.consecutiveJumps++;
        ctx.justJumped = true;
        this.callbacks.onJump?.(p.id);
      } else if (p.onWall !== 0) {
        p.vy = WALL_KICK_VY;
        p.vx = -p.onWall * WALL_KICK_VX;
        p.facing = p.onWall === 1 ? -1 : 1;
        p.wallKickLockTimer = 0.11;
        p.jumpBufferTimer = 0;
        p.timeSinceJump = 0;
        p.airInitialDir = p.facing;
        p.consecutiveJumps++;
        ctx.justJumped = true;
        ctx.justWallKicked = true;
        this.callbacks.onJump?.(p.id);
      }
    }

    // Integrate X
    const prevX = p.x;
    const prevY = p.y;
    const wasOnGround = p.onGround;
    p.x += p.vx * dt;
    p.x = Math.max(PLAYER_W / 2, Math.min(WORLD_WIDTH - PLAYER_W / 2, p.x));
    p.onWall = 0;

    // Horizontal platform/wall collisions
    for (const plat of this.stage.platforms) {
      if (!plat.active) continue;
      const pLeft = p.x - p.w / 2;
      const pRight = p.x + p.w / 2;
      const pTop = p.y - p.h;
      const pBot = p.y;

      if (pBot > plat.currY + 8 && pTop < plat.currY + plat.h - 4) {
        if (plat.kind === 'one_way_wall') {
          if (
            plat.oneWayDir === 1 &&
            p.vx < 0 &&
            prevX - p.w / 2 >= plat.currX + plat.w - 6 &&
            pLeft < plat.currX + plat.w
          ) {
            p.x = plat.currX + plat.w + p.w / 2;
            p.vx = 0;
          } else if (
            plat.oneWayDir === -1 &&
            p.vx > 0 &&
            prevX + p.w / 2 <= plat.currX + 6 &&
            pRight > plat.currX
          ) {
            p.x = plat.currX - p.w / 2;
            p.vx = 0;
          }
          continue;
        }

        if (pRight > plat.currX && pLeft < plat.currX + plat.w) {
          if (prevX <= plat.currX) {
            p.x = plat.currX - p.w / 2;
            p.vx = 0;
            if (!p.onGround) p.onWall = 1;
          } else if (prevX >= plat.currX + plat.w) {
            p.x = plat.currX + plat.w + p.w / 2;
            p.vx = 0;
            if (!p.onGround) p.onWall = -1;
          }
        }
      }
    }

    // Pushable crates interaction
    for (const c of this.stage.crates) {
      const pLeft = p.x - p.w / 2;
      const pRight = p.x + p.w / 2;
      const pTop = p.y - p.h;
      const pBot = p.y;
      if (pRight > c.x && pLeft < c.x + c.w && pBot > c.y + 8 && pTop < c.y + c.h) {
        if (prevX < c.x) {
          c.vx = Math.max(c.vx, 150);
          p.x = c.x - p.w / 2;
        } else if (prevX > c.x + c.w) {
          c.vx = Math.min(c.vx, -150);
          p.x = c.x + c.w + p.w / 2;
        }
      }
    }

    // Integrate Y & platform landing
    p.y += p.vy * dt;
    p.onGround = false;
    p.onIce = false;
    let landedColor: FloorColor | null = null;

    for (const plat of this.stage.platforms) {
      if (!plat.active || plat.kind === 'one_way_wall') continue;
      const pLeft = p.x - p.w / 2 + 3;
      const pRight = p.x + p.w / 2 - 3;

      if (pRight > plat.currX && pLeft < plat.currX + plat.w) {
        const surfaceY =
          plat.kind === 'rotating'
            ? plat.currY + (p.x - (plat.currX + plat.w / 2)) * Math.tan(plat.angle)
            : plat.currY;

        if (p.vy >= 0 && prevY <= surfaceY + 14 && p.y >= surfaceY) {
          p.y = surfaceY;
          p.vy = 0;
          p.onGround = true;
          p.airInitialDir = 0;
          p.currentFloorColor = plat.color;
          landedColor = plat.color;

          if (plat.kind === 'moving') {
            p.x += plat.currX - plat.prevX;
            p.y += plat.currY - plat.prevY;
          } else if (plat.kind === 'conveyor') {
            p.x += (plat.conveyorSpeed ?? 120) * dt;
          } else if (plat.kind === 'rotating') {
            p.x += Math.sin(plat.angle) * 210 * dt;
          } else if (plat.kind === 'ice') {
            p.onIce = true;
          } else if (plat.kind === 'falling' && plat.fallState === 'idle') {
            plat.fallState = 'shaking';
            plat.fallTimer = 0;
          }
        } else if (
          p.vy < 0 &&
          prevY - p.h >= plat.currY + plat.h - 12 &&
          p.y - p.h < plat.currY + plat.h
        ) {
          p.y = plat.currY + plat.h + p.h;
          p.vy = 0;
        }
      }
    }

    // Standing on pushable crates
    for (const c of this.stage.crates) {
      if (
        p.vy >= 0 &&
        p.x + p.w / 2 > c.x + 2 &&
        p.x - p.w / 2 < c.x + c.w - 2 &&
        prevY <= c.y + 12 &&
        p.y >= c.y
      ) {
        p.y = c.y;
        p.vy = 0;
        p.onGround = true;
        p.currentFloorColor = 'neutral';
      }
    }

    if (p.onGround && !wasOnGround && landedColor) {
      ctx.justLandedColor = landedColor;
      ctx.previousNonNeutralColor = p.lastNonNeutralColor;
      if (landedColor !== 'neutral') {
        p.lastNonNeutralColor = landedColor;
      }
    }
    if (p.onGround && p.timeSinceJump > 0.72) {
      p.consecutiveJumps = 0;
    }

    // Idle tracking
    const movedDist = Math.hypot(p.x - prevX, p.y - prevY);
    if (movedDist < 0.7 && p.onGround) {
      p.idleTime += dt;
    } else {
      p.idleTime = 0;
    }

    // Trampolines
    for (const tr of this.stage.trampolines) {
      if (
        p.x + p.w / 2 > tr.x &&
        p.x - p.w / 2 < tr.x + tr.w &&
        p.y >= tr.y &&
        p.y <= tr.y + tr.h + 10 &&
        p.vy >= -40
      ) {
        p.vy = -tr.power;
        p.onGround = false;
        tr.bounceAnim = 1;
        ctx.justUsedTrampoline = true;
        this.callbacks.onBounce?.(p.id);
      }
    }

    // Warp Portals
    if (p.warpCooldown <= 0) {
      for (const w of this.stage.warps) {
        if (Math.hypot(p.x - w.x, p.y - p.h / 2 - w.y) < 30) {
          p.x = w.targetX;
          p.y = w.targetY;
          p.vy = -140;
          p.warpCooldown = 1.4;
          ctx.justWarped = true;
          this.callbacks.onWarp?.(p.id);
          break;
        }
      }
    }

    // Coins
    for (const coin of this.stage.coins) {
      if (p.collectedCoinIds.includes(coin.id)) continue;
      if (Math.hypot(p.x - coin.x, p.y - p.h / 2 - coin.y) < coin.r + 20) {
        p.collectedCoinIds.push(coin.id);
        p.coins++;
        ctx.justCollectedCoin = true;
        this.callbacks.onCoin?.(p.id, coin.id);
      }
    }

    // Checkpoints
    for (const cp of this.stage.checkpoints) {
      if (cp.id > p.checkpointId && Math.hypot(p.x - cp.x, p.y - cp.y) < 48) {
        p.checkpointId = cp.id;
        p.checkpointX = cp.x;
        p.checkpointY = cp.y - 4;
        this.callbacks.onCheckpoint?.(p.id, cp.id);
      }
    }

    // Overtake check
    const myPrevX = prevXMap.get(p.id) ?? prevX;
    for (const other of this.players) {
      if (other.id === p.id || other.isSpectator || other.eliminated || other.finished) continue;
      const otherPrevX = prevXMap.get(other.id) ?? other.x;
      if (Math.abs(p.y - other.y) < 95 && myPrevX < otherPrevX - 4 && p.x > other.x + 4) {
        ctx.justOvertakenPlayer = true;
        break;
      }
    }

    // Physical hazards (pitfall, spikes, spinning saws, active lasers)
    let hitHazard = p.y > WORLD_HEIGHT + 45;
    if (!hitHazard) {
      for (const sp of this.stage.spikes) {
        if (
          p.x + p.w / 2 > sp.x + 4 &&
          p.x - p.w / 2 < sp.x + sp.w - 4 &&
          p.y > sp.y + 4 &&
          p.y - p.h < sp.y + sp.h
        ) {
          hitHazard = true;
          break;
        }
      }
    }
    if (!hitHazard) {
      for (const saw of this.stage.saws) {
        const cx = Math.max(p.x - p.w / 2, Math.min(saw.currX, p.x + p.w / 2));
        const cy = Math.max(p.y - p.h, Math.min(saw.currY, p.y));
        if (Math.hypot(saw.currX - cx, saw.currY - cy) < saw.r - 3) {
          hitHazard = true;
          break;
        }
      }
    }
    if (!hitHazard) {
      for (const l of this.stage.lasers) {
        if (!l.active) continue;
        const minX = Math.min(l.x1, l.x2) - 6;
        const maxX = Math.max(l.x1, l.x2) + 6;
        const minY = Math.min(l.y1, l.y2);
        const maxY = Math.max(l.y1, l.y2);
        if (
          p.x + p.w / 2 > minX &&
          p.x - p.w / 2 < maxX &&
          p.y > minY &&
          p.y - p.h < maxY
        ) {
          hitHazard = true;
          break;
        }
      }
    }

    if (hitHazard) {
      this.respawnPlayer(p);
      return;
    }

    // === HIDDEN RULE EVALUATION (ONLY during live 'playing' phase — NEVER in lobby!) ===
    if (this.phase === 'playing') {
      const violated = evaluateRulesForPlayer(p, this.players, this.rules, ctx);
      if (violated.length > 0) {
        this.triggerViolation(p, violated);
        return;
      }
    }

    // Goal check
    const g = this.stage.goal;
    if (
      this.phase === 'playing' &&
      p.x + p.w / 2 > g.x &&
      p.x - p.w / 2 < g.x + g.w &&
      p.y > g.y &&
      p.y - p.h < g.y + g.h
    ) {
      p.finished = true;
      p.finishTime = MATCH_DURATION_SEC - this.timeRemaining;
      p.vx = 0;
      p.vy = 0;
      this.callbacks.onGoal?.(p.id);
      this.finishRound(p.id);
    }
  }

  private triggerViolation(p: PlayerSimState, ruleNumbers: number[]): void {
    p.violations++;
    for (const num of ruleNumbers) {
      this.ruleViolationCounts[num] = (this.ruleViolationCounts[num] ?? 0) + 1;
    }

    const ev: ViolationEvent = {
      id: this.violationSeq++,
      playerId: p.id,
      playerName: p.name,
      ruleNumbers,
      x: p.x,
      y: p.y - p.h / 2,
      timestamp: this.simTime,
    };
    this.recentViolations.push(ev);
    this.callbacks.onViolation?.(ev);

    if (this.mode === 'SURVIVAL' && p.violations >= 3) {
      p.eliminated = true;
      p.vx = 0;
      p.vy = 0;
    } else {
      this.respawnPlayer(p);
    }
  }

  private respawnPlayer(p: PlayerSimState): void {
    p.x = p.checkpointX;
    p.y = p.checkpointY;
    p.vx = 0;
    p.vy = 0;
    p.dashing = false;
    p.onLadder = false;
    p.graceTimer = GRACE_DURATION;
    p.respawnFlashTimer = 0.7;
    p.idleTime = 0;
    p.consecutiveJumps = 0;
    p.airInitialDir = 0;
    p.timeSinceJump = 99;
    p.currentFloorColor = 'neutral';
    p.lastNonNeutralColor = 'neutral';
  }

  private computeBotInput(p: PlayerSimState, dt: number): PlayerInputState {
    const inp: PlayerInputState = {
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

    p.botJumpTimer -= dt;

    if (this.phase !== 'playing') {
      // Playful Practice Area roaming in Lobby!
      const patrolMin = 380;
      const patrolMax = 1210;
      if (p.x < patrolMin) p.botRoute = 1;
      else if (p.x > patrolMax) p.botRoute = 0;

      if (p.botRoute === 1) inp.right = true;
      else inp.left = true;

      if (p.botJumpTimer <= 0 && (p.onGround || p.onWall !== 0)) {
        inp.jump = true;
        inp.jumpJustPressed = true;
        p.botJumpTimer = 0.85 + Math.random() * 1.1;
      }
      if (p.dashCooldown <= 0 && Math.random() < 0.008) {
        inp.dash = true;
        inp.dashJustPressed = true;
      }
      return inp;
    }

    // Active race toward Goal
    const targetX = this.stage.goal.x + 30;
    if (p.x < targetX - 10) inp.right = true;
    else inp.left = true;

    const nearLadder = this.stage.ladders.find(
      (l) => Math.abs(p.x - (l.x + l.w / 2)) < 28 && p.y > l.y + 12 && p.y <= l.y + l.h + 15
    );
    if (nearLadder && (p.botRoute === 2 || p.x > 1310)) {
      inp.up = true;
      inp.right = false;
    }

    if (p.botJumpTimer <= 0 && (p.onGround || p.onWall !== 0)) {
      inp.jump = true;
      inp.jumpJustPressed = true;
      p.botJumpTimer = 0.65 + Math.random() * 0.6;
    }

    if (p.dashCooldown <= 0 && Math.random() < 0.015) {
      inp.dash = true;
      inp.dashJustPressed = true;
    }

    return inp;
  }

  public getSnapshot(forPlayerId?: string): WorldSnapshot {
    const canSeeRules = this.phase === 'gameover' || Boolean(forPlayerId && forPlayerId === this.ruleMakerId);

    return {
      tick: this.tick,
      timeRemaining: this.timeRemaining,
      matchDuration: MATCH_DURATION_SEC,
      mode: this.mode,
      phase: this.phase,
      stageId: this.stageId,
      roomCode: this.roomCode,
      isOnline: this.isOnline,
      isPublic: this.isPublic,
      cpuEnabled: this.cpuEnabled,
      hostId: this.hostId,
      ruleMakerId: this.ruleMakerId,
      roundNumber: this.roundNumber,
      scores: { ...this.scores },
      roundWinnerId: this.roundWinnerId,
      seriesFinished: this.seriesFinished,
      draftRemaining: this.draftRemaining,
      ruleCount: this.rules.length,
      ruleProgressCount: this.ruleProgressCount,
      readyPlayerIds: Array.from(this.readyPlayerIds),
      partyPlacements: [...this.partyPlacements],
      players: this.players.map((p) => ({
        ...p,
        collectedCoinIds: [...p.collectedCoinIds],
      })),
      platforms: this.stage.platforms.map((pl) => ({
        id: pl.id,
        currX: pl.currX,
        currY: pl.currY,
        angle: pl.angle,
        active: pl.active,
        fallState: pl.fallState,
      })),
      saws: this.stage.saws.map((s) => ({
        id: s.id,
        currX: s.currX,
        currY: s.currY,
        angle: s.angle,
      })),
      lasers: this.stage.lasers.map((l) => ({
        id: l.id,
        active: l.active,
        warning: l.warning,
      })),
      switches: this.stage.switches.map((s) => ({
        id: s.id,
        pressed: s.pressed,
      })),
      crates: this.stage.crates.map((c) => ({
        id: c.id,
        x: c.x,
        y: c.y,
      })),
      trampolines: this.stage.trampolines.map((t) => ({
        id: t.id,
        bounceAnim: t.bounceAnim,
      })),
      recentViolations: [...this.recentViolations],
      ruleViolationCounts: { ...this.ruleViolationCounts },
      revealedRules: canSeeRules ? this.rules.map((r) => ({ ...r })) : null,
    };
  }
}
