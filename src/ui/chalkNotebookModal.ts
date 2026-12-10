import { ChalkNotebookEntry, ChalkShapeKind, SaveData } from '../types';
import {
  CHALK_SHAPES,
  CHALK_SHAPE_LIST,
  createDefaultChalkNotebook,
  Point2D,
  recognizeChalkShape,
  sanitizeChalkNotebook,
} from '../sim/chalkShapes';

export class ChalkNotebookModal {
  private root: HTMLElement;
  private getSave: () => SaveData;
  private onSaveUpdated: (updated: SaveData) => void;

  private backdrop!: HTMLElement;
  private slotGridEl!: HTMLElement;
  private detailEl!: HTMLElement;
  private canvas!: HTMLCanvasElement;
  private statusEl!: HTMLElement;
  private sizeInput!: HTMLInputElement;
  private sizeValEl!: HTMLElement;
  private angleInput!: HTMLInputElement;
  private angleValEl!: HTMLElement;
  private shapeBtnsEl!: HTMLElement;

  private draft: ChalkNotebookEntry[] = createDefaultChalkNotebook();
  private activeIdx = 0;
  private strokes: Array<Array<{ x: number; y: number }>> = [];
  private pointerId: number | null = null;
  private recognizedHint = '';

  constructor(root: HTMLElement, getSave: () => SaveData, onSaveUpdated: (updated: SaveData) => void) {
    this.root = root;
    this.getSave = getSave;
    this.onSaveUpdated = onSaveUpdated;
    this.buildDOM();
    this.bindEvents();
  }

  private buildDOM(): void {
    const bd = document.createElement('div');
    bd.id = 'chalk-notebook-modal';
    bd.className = 'chalk-nb-backdrop';
    bd.style.display = 'none';
    bd.innerHTML = `
      <div class="chalk-nb-dialog" role="dialog" aria-label="CHALK 落書きノート">
        <div class="chalk-nb-header">
          <div class="chalk-nb-title">
            <span>📓 CHALK — 落書きノート</span>
            <span class="chalk-nb-count">6 / 6</span>
          </div>
          <button type="button" class="chalk-btn chalk-btn-cancel" data-nb-act="close">✕ 閉じる</button>
        </div>
        <div class="chalk-nb-body">
          <div class="chalk-nb-left">
            <div class="chalk-nb-section-label">保存スロット（タップで選択・試合に持ち込み）</div>
            <div class="chalk-nb-grid" id="chalk-nb-grid"></div>
            <div class="chalk-nb-detail" id="chalk-nb-detail"></div>
          </div>
          <div class="chalk-nb-right">
            <div class="chalk-nb-section-label">黒板パッドに自由に描いて登録（形・大きさ・向きを保存）</div>
            <canvas class="chalk-nb-canvas" width="320" height="200"></canvas>
            <div class="chalk-nb-status" id="chalk-nb-status">ドラッグ / 指で図形を描くと自動認識してスロットへ反映されます</div>
            <div class="chalk-nb-shape-row" id="chalk-nb-shape-row"></div>
            <div class="chalk-nb-sliders">
              <label class="chalk-nb-slider-row">
                <span>大きさ</span>
                <input type="range" id="chalk-nb-size" min="1.2" max="3.5" step="0.1" value="2.5">
                <span id="chalk-nb-size-val">2.5m</span>
              </label>
              <label class="chalk-nb-slider-row">
                <span>向き</span>
                <input type="range" id="chalk-nb-angle" min="0" max="355" step="5" value="0">
                <span id="chalk-nb-angle-val">0°</span>
              </label>
            </div>
            <div class="chalk-nb-footer-actions">
              <button type="button" class="chalk-btn" data-nb-act="clear-canvas">書き直す</button>
              <button type="button" class="chalk-btn" data-nb-act="reset-default">初期6種に戻す</button>
              <button type="button" class="chalk-btn chalk-btn-ok" data-nb-act="save-close">✓ 保存して閉じる</button>
            </div>
          </div>
        </div>
      </div>
    `;
    this.root.appendChild(bd);
    this.backdrop = bd;
    this.slotGridEl = bd.querySelector('#chalk-nb-grid') as HTMLElement;
    this.detailEl = bd.querySelector('#chalk-nb-detail') as HTMLElement;
    this.canvas = bd.querySelector('.chalk-nb-canvas') as HTMLCanvasElement;
    this.statusEl = bd.querySelector('#chalk-nb-status') as HTMLElement;
    this.sizeInput = bd.querySelector('#chalk-nb-size') as HTMLInputElement;
    this.sizeValEl = bd.querySelector('#chalk-nb-size-val') as HTMLElement;
    this.angleInput = bd.querySelector('#chalk-nb-angle') as HTMLInputElement;
    this.angleValEl = bd.querySelector('#chalk-nb-angle-val') as HTMLElement;
    this.shapeBtnsEl = bd.querySelector('#chalk-nb-shape-row') as HTMLElement;
  }

  public open(): void {
    const save = this.getSave();
    this.draft = sanitizeChalkNotebook(save.chalkNotebook).map((e) => ({ ...e }));
    this.activeIdx = Math.max(0, Math.min(5, this.activeIdx));
    this.strokes = [];
    this.recognizedHint = '';
    this.backdrop.style.display = 'flex';
    this.renderUI();
    this.renderCanvas();
  }

  public close(): void {
    this.backdrop.style.display = 'none';
    this.pointerId = null;
  }

  public isOpen(): boolean {
    return this.backdrop.style.display !== 'none';
  }

  private commitSave(): void {
    const save = this.getSave();
    const updated: SaveData = {
      ...save,
      chalkNotebook: sanitizeChalkNotebook(this.draft),
    };
    this.onSaveUpdated(updated);
  }

  private bindEvents(): void {
    this.backdrop.addEventListener('pointerdown', (e) => {
      if (e.target === this.backdrop) {
        this.commitSave();
        this.close();
      }
    });

    this.backdrop.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement | null)?.closest('button') as HTMLButtonElement | null;
      if (!btn) return;
      const act = btn.dataset.nbAct;
      const slotStr = btn.dataset.nbSlot;
      const shapeStr = btn.dataset.nbShape as ChalkShapeKind | undefined;

      if (slotStr !== undefined) {
        this.activeIdx = Math.max(0, Math.min(5, Number(slotStr)));
        this.strokes = [];
        this.recognizedHint = '';
        this.renderUI();
        this.renderCanvas();
        return;
      }
      if (shapeStr) {
        const cur = this.draft[this.activeIdx];
        if (cur) {
          cur.shape = shapeStr;
          this.recognizedHint = `${CHALK_SHAPES[shapeStr].icon}${CHALK_SHAPES[shapeStr].jpName} を選択しました`;
          this.commitSave();
          this.renderUI();
          this.renderCanvas();
        }
        return;
      }
      if (act === 'close' || act === 'save-close') {
        this.commitSave();
        this.close();
      } else if (act === 'clear-canvas') {
        this.strokes = [];
        this.recognizedHint = 'パッドをクリアしました';
        this.renderUI();
        this.renderCanvas();
      } else if (act === 'reset-default') {
        this.draft = createDefaultChalkNotebook();
        this.strokes = [];
        this.recognizedHint = '初期の6種類の図形セットに戻しました';
        this.commitSave();
        this.renderUI();
        this.renderCanvas();
      }
    });

    this.sizeInput.addEventListener('input', () => {
      const cur = this.draft[this.activeIdx];
      if (!cur) return;
      cur.radius = Math.max(1.2, Math.min(3.5, Number(this.sizeInput.value)));
      this.sizeValEl.textContent = `${cur.radius.toFixed(1)}m`;
      this.commitSave();
      this.renderUI();
      this.renderCanvas();
    });

    this.angleInput.addEventListener('input', () => {
      const cur = this.draft[this.activeIdx];
      if (!cur) return;
      const deg = Number(this.angleInput.value);
      cur.angle = (deg * Math.PI) / 180;
      this.angleValEl.textContent = `${deg}°`;
      this.commitSave();
      this.renderUI();
      this.renderCanvas();
    });

    const cv = this.canvas;
    const toLocal = (e: PointerEvent): { x: number; y: number } => {
      const rect = cv.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / Math.max(1, rect.width)) * cv.width,
        y: ((e.clientY - rect.top) / Math.max(1, rect.height)) * cv.height,
      };
    };

    cv.addEventListener('pointerdown', (e) => {
      if (this.pointerId !== null) return;
      e.preventDefault();
      e.stopPropagation();
      this.pointerId = e.pointerId;
      cv.setPointerCapture?.(e.pointerId);
      const pt = toLocal(e);
      if (this.strokes.length >= 2) this.strokes = [];
      this.strokes.push([pt]);
      this.renderCanvas();
    });

    cv.addEventListener('pointermove', (e) => {
      if (this.pointerId !== e.pointerId) return;
      e.preventDefault();
      const pt = toLocal(e);
      const cur = this.strokes[this.strokes.length - 1];
      if (!cur) return;
      const last = cur[cur.length - 1];
      if (!last || Math.hypot(pt.x - last.x, pt.y - last.y) >= 4) {
        cur.push(pt);
        this.renderCanvas();
      }
    });

    const finish = (e: PointerEvent): void => {
      if (this.pointerId !== e.pointerId) return;
      e.preventDefault();
      this.pointerId = null;
      // Convert pixel strokes into world-scale meters (320px ~ 6.4m) so recognizeChalkShape measures size accurately
      const worldStrokes: Point2D[][] = this.strokes.map((s) =>
        s.map((p) => ({
          x: (p.x - cv.width * 0.5) / 48,
          z: (p.y - cv.height * 0.5) / 48,
        }))
      );
      const res = recognizeChalkShape(worldStrokes);
      if (res.shape) {
        const cur = this.draft[this.activeIdx];
        if (cur) {
          cur.shape = res.shape;
          cur.radius = Math.max(1.2, Math.min(3.5, Math.round(res.radius * 10) / 10));
          cur.angle = Math.atan2(res.dirZ, res.dirX);
          const deg = Math.round((((cur.angle * 180) / Math.PI) % 360 + 360) % 360);
          this.recognizedHint = `✓ 認識＆登録：${CHALK_SHAPES[res.shape].icon}${CHALK_SHAPES[res.shape].jpName}（大きさ ${cur.radius.toFixed(1)}m / 向き ${deg}°）`;
          this.commitSave();
          this.renderUI();
          this.renderCanvas();
        }
      } else {
        this.recognizedHint = 'もう少し大きくはっきり描くか、下の図形ボタンで選べます';
        this.renderUI();
      }
    };

    cv.addEventListener('pointerup', finish);
    cv.addEventListener('pointercancel', finish);
  }

  private renderUI(): void {
    const cur = this.draft[this.activeIdx] ?? this.draft[0];
    this.slotGridEl.innerHTML = this.draft
      .map((entry, idx) => {
        const meta = CHALK_SHAPES[entry.shape];
        const sel = idx === this.activeIdx;
        const deg = Math.round((((entry.angle * 180) / Math.PI) % 360 + 360) % 360);
        return `
          <button type="button" class="chalk-nb-slot ${sel ? 'selected' : ''}" data-nb-slot="${idx}">
            <div class="chalk-nb-slot-num">${idx + 1}</div>
            <div class="chalk-nb-slot-icon" style="color:${meta.color}">${meta.icon}</div>
            <div class="chalk-nb-slot-name">${meta.jpName}</div>
            <div class="chalk-nb-slot-meta">${entry.radius.toFixed(1)}m・${deg}° / 消費${meta.cost}</div>
          </button>
        `;
      })
      .join('');

    if (cur) {
      const meta = CHALK_SHAPES[cur.shape];
      const deg = Math.round((((cur.angle * 180) / Math.PI) % 360 + 360) % 360);
      this.detailEl.innerHTML = `
        <div style="font-weight:800;font-size:14px;color:${meta.color}">${meta.icon} ${meta.jpName} — ${meta.shortDesc}</div>
        <div style="font-size:12px;color:#e2e8f0;margin-top:4px">
          チョーク消費：<b>${meta.cost}</b> ／ 大きさ：<b>${cur.radius.toFixed(1)}m</b> ／ 向き：<b>${deg}°</b>
        </div>
      `;
      this.sizeInput.value = String(cur.radius);
      this.sizeValEl.textContent = `${cur.radius.toFixed(1)}m`;
      this.angleInput.value = String(Math.round(deg / 5) * 5);
      this.angleValEl.textContent = `${deg}°`;
    }

    this.shapeBtnsEl.innerHTML = CHALK_SHAPE_LIST.map((sk) => {
      const m = CHALK_SHAPES[sk];
      const active = cur?.shape === sk;
      return `<button type="button" class="chalk-btn ${active ? 'chalk-btn-ok' : ''}" data-nb-shape="${sk}">${m.icon}${m.jpName}</button>`;
    }).join('');

    this.statusEl.textContent =
      this.recognizedHint || '黒板パッドに図形を描くと、形・大きさ・向きを自動認識して選択スロットへ保存します';
  }

  private renderCanvas(): void {
    const cv = this.canvas;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, cv.width, cv.height);

    // Subtle chalk grid
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    for (let x = 32; x < cv.width; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, cv.height);
      ctx.stroke();
    }
    for (let y = 32; y < cv.height; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(cv.width, y);
      ctx.stroke();
    }

    // Draw saved shape preview silhouette in center
    const cur = this.draft[this.activeIdx];
    if (cur) {
      const cx = cv.width * 0.5;
      const cy = cv.height * 0.5;
      const rPx = Math.max(24, Math.min(76, cur.radius * 22));
      const meta = CHALK_SHAPES[cur.shape];
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(cur.angle);
      ctx.strokeStyle = meta.color;
      ctx.globalAlpha = this.strokes.length > 0 ? 0.3 : 0.85;
      ctx.lineWidth = 3.5;
      ctx.setLineDash([6, 4]);
      if (cur.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, rPx, 0, Math.PI * 2);
        ctx.stroke();
      } else if (cur.shape === 'triangle') {
        ctx.beginPath();
        for (let i = 0; i < 3; i++) {
          const a = (i / 3) * Math.PI * 2 - Math.PI / 2;
          const x = Math.cos(a) * rPx;
          const y = Math.sin(a) * rPx;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
      } else if (cur.shape === 'square') {
        ctx.strokeRect(-rPx * 0.8, -rPx * 0.8, rPx * 1.6, rPx * 1.6);
      } else if (cur.shape === 'arrow') {
        ctx.beginPath();
        ctx.moveTo(-rPx * 0.85, 0);
        ctx.lineTo(rPx * 0.85, 0);
        ctx.lineTo(rPx * 0.35, -rPx * 0.45);
        ctx.moveTo(rPx * 0.85, 0);
        ctx.lineTo(rPx * 0.35, rPx * 0.45);
        ctx.stroke();
      } else if (cur.shape === 'star') {
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
          const rr = i % 2 === 0 ? rPx : rPx * 0.44;
          const x = Math.cos(a) * rr;
          const y = Math.sin(a) * rr;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
      } else if (cur.shape === 'cross') {
        const s = rPx * 0.72;
        ctx.beginPath();
        ctx.moveTo(-s, -s);
        ctx.lineTo(s, s);
        ctx.moveTo(s, -s);
        ctx.lineTo(-s, s);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Draw live user chalk strokes
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.shadowColor = 'rgba(255,255,255,0.6)';
    ctx.shadowBlur = 6;
    ctx.lineWidth = 4.5;
    for (const s of this.strokes) {
      if (s.length < 2) continue;
      ctx.beginPath();
      ctx.moveTo(s[0].x, s[0].y);
      for (let i = 1; i < s.length; i++) {
        ctx.lineTo(s[i].x, s[i].y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
}
