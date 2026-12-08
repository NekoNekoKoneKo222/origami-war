import type { FloorColor, ViolationEvent, WorldSnapshot } from '../types';
import { COLOR_PALETTE } from '../shared/stageData';

export interface ReplayFrame {
  t: number; // match elapsed seconds
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  onGround: boolean;
  onWall: -1 | 0 | 1;
  onLadder: boolean;
  onIce: boolean;
  dashing: boolean;
  crouching: boolean;
  consecutiveJumps: number;
  floorColor: FloorColor;
  coins: number;
  idleTime: number;
  nearbyPlayers: Array<{ x: number; y: number; name: string }>;
}

export interface ViolationClip {
  id: number;
  ruleNumber: number;
  playerId: string;
  playerName: string;
  matchTime: number;
  x: number;
  y: number;
  frames: ReplayFrame[];
}

export interface ObservationStat {
  label: string;
  count: number;
  total: number;
}

const MAX_BUFFER_SECONDS = 5.2;
const SAMPLE_INTERVAL_TICKS = 2; // ~15Hz at 30Hz sim or ~30Hz at 60Hz local -> lightweight!
const MAX_CLIPS_PER_RULE = 10;

export class ReplayRecorder {
  private buffers = new Map<string, ReplayFrame[]>();
  public clipsByRule = new Map<number, ViolationClip[]>();
  private lastSampleTick = -1;

  constructor() {
    this.reset();
  }

  public reset(): void {
    this.buffers.clear();
    this.clipsByRule.clear();
    for (let i = 1; i <= 10; i++) {
      this.clipsByRule.set(i, []);
    }
    this.lastSampleTick = -1;
  }

  public recordSnapshot(snap: WorldSnapshot): void {
    if (snap.phase !== 'playing') return;
    if (snap.tick === this.lastSampleTick) return;
    if (this.lastSampleTick >= 0 && snap.tick - this.lastSampleTick < SAMPLE_INTERVAL_TICKS) {
      return;
    }
    this.lastSampleTick = snap.tick;

    const elapsed = snap.matchDuration - snap.timeRemaining;
    const activePlayers = snap.players.filter((p) => !p.isSpectator && !p.eliminated);

    for (const p of activePlayers) {
      let buf = this.buffers.get(p.id);
      if (!buf) {
        buf = [];
        this.buffers.set(p.id, buf);
      }

      const nearby: Array<{ x: number; y: number; name: string }> = [];
      for (const other of activePlayers) {
        if (other.id === p.id) continue;
        if (Math.hypot(other.x - p.x, other.y - p.y) < 160) {
          nearby.push({ x: other.x, y: other.y, name: other.name });
        }
      }

      buf.push({
        t: elapsed,
        x: p.x,
        y: p.y,
        vx: p.vx,
        vy: p.vy,
        facing: p.facing,
        onGround: p.onGround,
        onWall: p.onWall,
        onLadder: p.onLadder,
        onIce: p.onIce,
        dashing: p.dashing,
        crouching: p.crouching,
        consecutiveJumps: p.consecutiveJumps,
        floorColor: p.currentFloorColor,
        coins: p.coins,
        idleTime: p.idleTime,
        nearbyPlayers: nearby,
      });

      // Keep strictly last 5 seconds
      while (buf.length > 0 && elapsed - buf[0].t > MAX_BUFFER_SECONDS) {
        buf.shift();
      }
      if (buf.length > 160) {
        buf.splice(0, buf.length - 160);
      }
    }
  }

  public captureViolation(ev: ViolationEvent, snap: WorldSnapshot): void {
    const rawBuf = this.buffers.get(ev.playerId) ?? [];
    const frames = rawBuf.map((f) => ({
      ...f,
      nearbyPlayers: f.nearbyPlayers.map((np) => ({ ...np })),
    }));
    const matchTime = snap.matchDuration - snap.timeRemaining;

    for (const ruleNum of ev.ruleNumbers) {
      const list = this.clipsByRule.get(ruleNum) ?? [];
      list.unshift({
        id: ev.id,
        ruleNumber: ruleNum,
        playerId: ev.playerId,
        playerName: ev.playerName,
        matchTime,
        x: ev.x,
        y: ev.y,
        frames,
      });
      if (list.length > MAX_CLIPS_PER_RULE) list.pop();
      this.clipsByRule.set(ruleNum, list);
    }
  }

  /**
   * Pure observation-only statistical summary for a rule number.
   * NEVER peeks at or reveals actual hidden rules—computes strictly from recorded frames!
   */
  public analyzeRuleObservations(ruleNum: number): ObservationStat[] {
    const clips = this.clipsByRule.get(ruleNum) ?? [];
    if (clips.length === 0) return [];

    const total = clips.length;
    let airborne = 0;
    let dashing = 0;
    let crouching = 0;
    let onLadder = 0;
    let onIce = 0;
    let multiJump = 0;
    let airTurn = 0;
    let nearPlayer = 0;
    let evenCoins = 0;
    let oddCoins = 0;
    let idle = 0;
    const colorCounts = new Map<FloorColor, number>();

    for (const clip of clips) {
      const last = clip.frames[clip.frames.length - 1];
      if (!last) continue;

      if (!last.onGround) airborne++;
      if (last.dashing) dashing++;
      if (last.crouching) crouching++;
      if (last.onLadder) onLadder++;
      if (last.onIce) onIce++;
      if (last.consecutiveJumps >= 2) multiJump++;
      if (last.nearbyPlayers.length > 0) nearPlayer++;
      if (last.coins > 0 && last.coins % 2 === 0) evenCoins++;
      if (last.coins % 2 === 1) oddCoins++;
      if (last.idleTime >= 2.5) idle++;

      if (last.onGround && last.floorColor !== 'neutral') {
        colorCounts.set(last.floorColor, (colorCounts.get(last.floorColor) ?? 0) + 1);
      }

      // Check if player reversed horizontal direction while airborne in last 1.2s
      const recentAir = clip.frames.filter((f) => last.t - f.t < 1.2 && !f.onGround);
      let sawPos = false;
      let sawNeg = false;
      for (const f of recentAir) {
        if (f.vx > 30) sawPos = true;
        if (f.vx < -30) sawNeg = true;
      }
      if (sawPos && sawNeg) airTurn++;
    }

    const stats: ObservationStat[] = [];
    if (airborne > 0) stats.push({ label: '空中での違反', count: airborne, total });
    if (airTurn > 0) stats.push({ label: '空中で方向転換あり', count: airTurn, total });
    if (dashing > 0) stats.push({ label: 'ダッシュ中', count: dashing, total });
    if (multiJump > 0) stats.push({ label: '連続ジャンプ中', count: multiJump, total });
    if (crouching > 0) stats.push({ label: 'しゃがみ中', count: crouching, total });
    if (onLadder > 0) stats.push({ label: 'はしご中', count: onLadder, total });
    if (onIce > 0) stats.push({ label: '氷の床の上', count: onIce, total });
    if (nearPlayer > 0) stats.push({ label: '他プレイヤーの近く', count: nearPlayer, total });
    if (evenCoins > 0) stats.push({ label: 'コイン偶数枚所持', count: evenCoins, total });
    if (oddCoins > 0) stats.push({ label: 'コイン奇数枚所持', count: oddCoins, total });
    if (idle > 0) stats.push({ label: '直前に立ち止まり', count: idle, total });

    for (const [col, cnt] of colorCounts.entries()) {
      const label = COLOR_PALETTE[col]?.label ?? col;
      stats.push({ label: `${label}い床の上`, count: cnt, total });
    }

    stats.sort((a, b) => b.count - a.count);
    return stats.slice(0, 6);
  }
}
