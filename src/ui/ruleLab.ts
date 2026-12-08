import type { StageId, StructuredRule } from '../types';
import type { ReplayRecorder, ViolationClip } from '../game/replayRecorder';
import { COLOR_PALETTE, createStageBlueprint, WORLD_HEIGHT, WORLD_WIDTH } from '../shared/stageData';

export type ConfidenceLevel = 'unknown' | 'investigating' | 'likely' | 'confirmed';

export interface RuleLabPage {
  ruleId: number;
  confidence: ConfidenceLevel;
  notes: string;
  hypotheses: string[];
}

const CONF_META: Record<ConfidenceLevel, { label: string; cls: string }> = {
  unknown: { label: '不明', cls: 'conf-unknown' },
  investigating: { label: '調査中', cls: 'conf-investigating' },
  likely: { label: 'ほぼ確定', cls: 'conf-likely' },
  confirmed: { label: '確定', cls: 'conf-confirmed' },
};

const CONF_ORDER: ConfidenceLevel[] = ['unknown', 'investigating', 'likely', 'confirmed'];

export class RuleLabController {
  public pages: Record<number, RuleLabPage> = {};
  public activeRuleId = 1;
  public isOpen = false;
  public currentStageId: StageId = 'sky_athletic';

  private recorder: ReplayRecorder;
  private container: HTMLElement;
  private onClose?: () => void;

  // Lightweight replay state
  private activeClipIndex = 0;
  private playhead = 0; // frame index (float)
  private playing = false;
  private playbackSpeed = 1.0;
  private rafId: number | null = null;
  private lastRafTime = 0;

  constructor(recorder: ReplayRecorder, container: HTMLElement, onClose?: () => void) {
    this.recorder = recorder;
    this.container = container;
    this.onClose = onClose;
    this.resetAll();
    this.render();
  }

  public resetAll(): void {
    for (let i = 1; i <= 10; i++) {
      this.pages[i] = {
        ruleId: i,
        confidence: 'unknown',
        notes: '',
        hypotheses: [],
      };
    }
    this.activeRuleId = 1;
    this.activeClipIndex = 0;
    this.playhead = 0;
    this.playing = false;
  }

  public open(ruleId?: number): void {
    if (ruleId && ruleId >= 1 && ruleId <= 10) {
      this.activeRuleId = ruleId;
      this.activeClipIndex = 0;
      this.playhead = 0;
      this.playing = false;
    }
    this.isOpen = true;
    this.container.classList.remove('hidden');
    this.render();
    this.startReplayLoop();
  }

  public close(): void {
    this.isOpen = false;
    this.playing = false;
    this.container.classList.add('hidden');
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.onClose?.();
  }

  public notifyNewViolation(ruleNumbers: number[]): void {
    if (!this.isOpen) return;
    if (ruleNumbers.includes(this.activeRuleId)) {
      this.activeClipIndex = 0;
      this.playhead = 0;
      this.render();
    } else {
      // Update tab badges without disturbing active text inputs
      this.updateTabBadgesOnly();
    }
  }

  private updateTabBadgesOnly(): void {
    for (let i = 1; i <= 10; i++) {
      const btn = this.container.querySelector<HTMLElement>(`.rl-tab[data-rule="${i}"]`);
      if (!btn) continue;
      const cnt = this.recorder.clipsByRule.get(i)?.length ?? 0;
      btn.classList.toggle('has-viol', cnt > 0);
    }
  }

  private getActiveClip(): ViolationClip | null {
    const clips = this.recorder.clipsByRule.get(this.activeRuleId) ?? [];
    if (clips.length === 0) return null;
    const idx = Math.max(0, Math.min(clips.length - 1, this.activeClipIndex));
    return clips[idx];
  }

  private startReplayLoop(): void {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    this.lastRafTime = performance.now();
    const tick = (now: number) => {
      if (!this.isOpen) return;
      const dt = Math.min((now - this.lastRafTime) / 1000, 0.1);
      this.lastRafTime = now;

      const clip = this.getActiveClip();
      if (clip && clip.frames.length > 0) {
        if (this.playing) {
          this.playhead += dt * 15 * this.playbackSpeed;
          if (this.playhead >= clip.frames.length - 1) {
            this.playhead = clip.frames.length - 1;
            this.playing = false;
          }
          const slider = this.container.querySelector<HTMLInputElement>('#rl-seek');
          if (slider) slider.value = String(Math.round(this.playhead));
        }
        this.drawReplayFrame(clip, Math.round(this.playhead));
      }
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private drawReplayFrame(clip: ViolationClip, frameIdx: number): void {
    const canvas = this.container.querySelector<HTMLCanvasElement>('#rl-replay-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const sx = w / WORLD_WIDTH;
    const sy = h / WORLD_HEIGHT;

    // Bright sky backdrop
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(0, 0, w, h);

    // Draw simplified stage platforms for spatial context
    const bp = createStageBlueprint(this.currentStageId);
    for (const pl of bp.platforms) {
      const css = COLOR_PALETTE[pl.color]?.css ?? '#64748b';
      ctx.fillStyle = css;
      ctx.fillRect(pl.x * sx, pl.y * sy, Math.max(2, pl.w * sx), Math.max(2, pl.h * sy));
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 0.8;
      ctx.strokeRect(pl.x * sx, pl.y * sy, Math.max(2, pl.w * sx), Math.max(2, pl.h * sy));
    }

    const idx = Math.max(0, Math.min(clip.frames.length - 1, frameIdx));
    const frame = clip.frames[idx];
    if (!frame) return;

    // Draw 5-second motion trail up to current frame
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= idx; i++) {
      const f = clip.frames[i];
      if (i === 0) ctx.moveTo(f.x * sx, (f.y - 20) * sy);
      else ctx.lineTo(f.x * sx, (f.y - 20) * sy);
    }
    ctx.stroke();

    // Nearby players
    for (const np of frame.nearbyPlayers) {
      ctx.fillStyle = '#6366f1';
      ctx.beginPath();
      ctx.arc(np.x * sx, (np.y - 22) * sy, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Violator marker + facing arrow
    const px = frame.x * sx;
    const py = (frame.y - 22) * sy;
    ctx.fillStyle = '#fef08a';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px, py, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + frame.facing * 9, py);
    ctx.stroke();

    // Violation marker at end of clip
    const isViolationMoment = idx >= clip.frames.length - 2;
    if (isViolationMoment) {
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(clip.x * sx, clip.y * sy, 11, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#dc2626';
      ctx.font = 'bold 11px "Space Mono", monospace';
      ctx.fillText(`💥 RULE ${String(clip.ruleNumber).padStart(2, '0')}`, Math.max(4, Math.min(w - 86, clip.x * sx - 32)), Math.max(14, clip.y * sy - 14));
    }

    // Update live frame telemetry bar
    const infoEl = this.container.querySelector('#rl-frame-info');
    if (infoEl) {
      const colLabel = COLOR_PALETTE[frame.floorColor]?.label ?? '標準';
      const acts: string[] = [];
      if (!frame.onGround) acts.push('空中');
      if (frame.dashing) acts.push('ダッシュ');
      if (frame.crouching) acts.push('しゃがみ');
      if (frame.onLadder) acts.push('はしご');
      if (frame.onIce) acts.push('氷');
      if (acts.length === 0) acts.push('地上');
      infoEl.textContent = `t=${frame.t.toFixed(1)}s | 床:${colLabel} | ${acts.join('・')} | 連続J:${frame.consecutiveJumps} | コイン:${frame.coins}`;
    }
  }

  public render(): void {
    const page = this.pages[this.activeRuleId];
    const clips = this.recorder.clipsByRule.get(this.activeRuleId) ?? [];
    const stats = this.recorder.analyzeRuleObservations(this.activeRuleId);
    const activeClip = this.getActiveClip();
    const maxFrame = activeClip ? Math.max(0, activeClip.frames.length - 1) : 0;

    this.container.innerHTML = `
      <div class="rl-header">
        <div>
          <h3>📓 RULE LAB (個人推理ノート)</h3>
          <div class="rl-sub">試合は一時停止しません・他プレイヤーには非公開</div>
        </div>
        <button class="nr-btn-sm" id="rl-close">✕ 閉じる</button>
      </div>

      <div class="rl-tabs">
        ${Array.from({ length: 10 }, (_, i) => {
          const n = i + 1;
          const cnt = this.recorder.clipsByRule.get(n)?.length ?? 0;
          const active = n === this.activeRuleId ? 'active' : '';
          const hasV = cnt > 0 ? 'has-viol' : '';
          return `<button class="rl-tab ${active} ${hasV}" data-rule="${n}">${String(n).padStart(2, '0')}</button>`;
        }).join('')}
      </div>

      <div class="rl-body">
        <div class="rl-page-head">
          <div class="rl-rule-title">RULE ${String(page.ruleId).padStart(2, '0')} <span class="rl-viol-badge">違反 ${clips.length}回</span></div>
          <div class="rl-conf-group">
            ${CONF_ORDER.map(
              (c) => `<button class="rl-conf-btn ${CONF_META[c].cls} ${page.confidence === c ? 'active' : ''}" data-conf="${c}">${CONF_META[c].label}</button>`
            ).join('')}
          </div>
        </div>

        <div class="rl-section">
          <div class="rl-sec-title">💡 仮説リスト（複数追加OK）</div>
          <div class="rl-hyp-list">
            ${
              page.hypotheses.length === 0
                ? `<div class="rl-empty">まだ仮説がありません</div>`
                : page.hypotheses
                    .map(
                      (h, idx) => `
                  <div class="rl-hyp-row">
                    <input class="rl-hyp-edit" data-hidx="${idx}" type="text" value="${this.escapeHtml(h)}" />
                    <button class="rl-del-btn" data-hdel="${idx}">✕</button>
                  </div>`
                    )
                    .join('')
            }
          </div>
          <div class="rl-hyp-add-row">
            <input id="rl-hyp-new" type="text" placeholder="仮説を入力（例：赤い床を踏むとアウト？）" />
            <button class="nr-btn-sm nr-btn-accent" id="rl-hyp-add">追加</button>
          </div>
        </div>

        <div class="rl-section">
          <div class="rl-sec-title">📝 自由メモ</div>
          <textarea id="rl-notes" rows="2" placeholder="気づいたことを自由にメモ…">${this.escapeHtml(page.notes)}</textarea>
        </div>

        <div class="rl-section">
          <div class="rl-sec-title">📊 自動観測まとめ（観測データのみ）</div>
          ${
            stats.length === 0
              ? `<div class="rl-empty">この番号の違反が記録されると傾向が表示されます</div>`
              : `<div class="rl-stats-grid">
                  ${stats
                    .map(
                      (s) => `<span class="rl-stat-chip">${s.label}：<b>${s.count}/${s.total}回</b></span>`
                    )
                    .join('')}
                </div>`
          }
        </div>

        <div class="rl-section">
          <div class="rl-sec-title">📜 違反履歴（この番号）</div>
          ${
            clips.length === 0
              ? `<div class="rl-empty">まだ違反は発生していません</div>`
              : `<div class="rl-hist-list">
                  ${clips
                    .slice(0, 5)
                    .map(
                      (c) => `<div class="rl-hist-item"><b>${c.matchTime.toFixed(1)}秒</b> — ${this.escapeHtml(c.playerName)}</div>`
                    )
                    .join('')}
                </div>`
          }
        </div>

        <div class="rl-section">
          <div class="rl-sec-title">🎞 違反直前5秒リプレイ</div>
          ${
            !activeClip
              ? `<div class="rl-empty">リプレイ記録はまだありません</div>`
              : `
                <div class="rl-clip-picker">
                  ${clips
                    .slice(0, 5)
                    .map(
                      (c, idx) => `<button class="rl-clip-btn ${idx === this.activeClipIndex ? 'active' : ''}" data-cidx="${idx}">#${idx + 1} ${this.escapeHtml(c.playerName)} (${c.matchTime.toFixed(0)}s)</button>`
                    )
                    .join('')}
                </div>
                <canvas id="rl-replay-canvas" width="320" height="170"></canvas>
                <div class="rl-frame-info" id="rl-frame-info"></div>
                <div class="rl-replay-controls">
                  <button class="rl-ctrl-btn" id="rl-play">▶</button>
                  <button class="rl-ctrl-btn" id="rl-pause">⏸</button>
                  <button class="rl-ctrl-btn ${this.playbackSpeed === 0.5 ? 'active' : ''}" id="rl-half">0.5x</button>
                  <button class="rl-ctrl-btn ${this.playbackSpeed === 0.25 ? 'active' : ''}" id="rl-quarter">0.25x</button>
                  <button class="rl-ctrl-btn" id="rl-step-back">⏮</button>
                  <button class="rl-ctrl-btn" id="rl-step-fwd">⏭</button>
                  <input id="rl-seek" type="range" min="0" max="${maxFrame}" value="${Math.min(maxFrame, Math.round(this.playhead))}" />
                </div>
              `
          }
        </div>
      </div>
    `;

    this.bindRenderedEvents(activeClip);
    if (activeClip) {
      this.drawReplayFrame(activeClip, Math.min(maxFrame, Math.round(this.playhead)));
    }
  }

  private bindRenderedEvents(activeClip: ViolationClip | null): void {
    const page = this.pages[this.activeRuleId];

    this.container.querySelector('#rl-close')?.addEventListener('click', () => this.close());

    this.container.querySelectorAll<HTMLButtonElement>('.rl-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeRuleId = Number(btn.dataset.rule);
        this.activeClipIndex = 0;
        this.playhead = 0;
        this.playing = false;
        this.render();
      });
    });

    this.container.querySelectorAll<HTMLButtonElement>('.rl-conf-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        page.confidence = btn.dataset.conf as ConfidenceLevel;
        this.render();
      });
    });

    const addHyp = () => {
      const inp = this.container.querySelector<HTMLInputElement>('#rl-hyp-new');
      const val = inp?.value.trim() ?? '';
      if (!val) return;
      page.hypotheses.push(val);
      this.render();
    };
    this.container.querySelector('#rl-hyp-add')?.addEventListener('click', addHyp);
    this.container.querySelector('#rl-hyp-new')?.addEventListener('keydown', (e) => {
      if ((e as KeyboardEvent).key === 'Enter') addHyp();
    });

    this.container.querySelectorAll<HTMLInputElement>('.rl-hyp-edit').forEach((inp) => {
      inp.addEventListener('input', () => {
        const idx = Number(inp.dataset.hidx);
        page.hypotheses[idx] = inp.value;
      });
    });
    this.container.querySelectorAll<HTMLButtonElement>('[data-hdel]').forEach((btn) => {
      btn.addEventListener('click', () => {
        page.hypotheses.splice(Number(btn.dataset.hdel), 1);
        this.render();
      });
    });

    this.container.querySelector<HTMLTextAreaElement>('#rl-notes')?.addEventListener('input', (e) => {
      page.notes = (e.target as HTMLTextAreaElement).value;
    });

    // Clip switcher & Replay controls
    this.container.querySelectorAll<HTMLButtonElement>('.rl-clip-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeClipIndex = Number(btn.dataset.cidx);
        this.playhead = 0;
        this.playing = true;
        this.render();
      });
    });

    if (activeClip) {
      const maxFrame = Math.max(0, activeClip.frames.length - 1);
      this.container.querySelector('#rl-play')?.addEventListener('click', () => {
        if (this.playhead >= maxFrame) this.playhead = 0;
        this.playbackSpeed = 1.0;
        this.playing = true;
      });
      this.container.querySelector('#rl-pause')?.addEventListener('click', () => {
        this.playing = false;
      });
      this.container.querySelector('#rl-half')?.addEventListener('click', () => {
        this.playbackSpeed = 0.5;
        this.playing = true;
        this.render();
      });
      this.container.querySelector('#rl-quarter')?.addEventListener('click', () => {
        this.playbackSpeed = 0.25;
        this.playing = true;
        this.render();
      });
      this.container.querySelector('#rl-step-back')?.addEventListener('click', () => {
        this.playing = false;
        this.playhead = Math.max(0, Math.round(this.playhead) - 1);
        const slider = this.container.querySelector<HTMLInputElement>('#rl-seek');
        if (slider) slider.value = String(this.playhead);
        this.drawReplayFrame(activeClip, this.playhead);
      });
      this.container.querySelector('#rl-step-fwd')?.addEventListener('click', () => {
        this.playing = false;
        this.playhead = Math.min(maxFrame, Math.round(this.playhead) + 1);
        const slider = this.container.querySelector<HTMLInputElement>('#rl-seek');
        if (slider) slider.value = String(this.playhead);
        this.drawReplayFrame(activeClip, this.playhead);
      });
      this.container.querySelector<HTMLInputElement>('#rl-seek')?.addEventListener('input', (e) => {
        this.playing = false;
        this.playhead = Number((e.target as HTMLInputElement).value);
        this.drawReplayFrame(activeClip, this.playhead);
      });
    }
  }

  public getCombinedHypothesisText(ruleId: number): string {
    const p = this.pages[ruleId];
    if (!p) return '';
    return [...p.hypotheses, p.notes].map((s) => s.trim()).filter(Boolean).join(' / ');
  }

  public evaluateMatches(rules: StructuredRule[]): { hits: number; matchedIds: Set<number> } {
    const keywords = [
      '赤', '青', '黄', '緑', '紫', '白', '黒', 'ジャンプ', 'ダッシュ', '空中',
      '追い越', 'コイン', '偶数', '奇数', '頭上', '静止', '止ま', '壁', 'ワープ',
      '氷', 'しゃが', 'はしご', 'トランポリン', '連続', '同じ色',
    ];
    const matchedIds = new Set<number>();
    for (const r of rules) {
      const combined = this.getCombinedHypothesisText(r.id);
      if (combined.length < 2) continue;
      for (const kw of keywords) {
        if (r.originalText.includes(kw) && combined.includes(kw)) {
          matchedIds.add(r.id);
          break;
        }
      }
    }
    return { hits: matchedIds.size, matchedIds };
  }

  private escapeHtml(s: string): string {
    return s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}
