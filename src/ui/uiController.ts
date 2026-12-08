import type {
  GameMode,
  ScreenState,
  StageId,
  StructuredRule,
  ViolationEvent,
  WorldSnapshot,
} from '../types';
import type { ClientNet } from '../net/clientNet';
import { STAGE_CATALOG } from '../shared/stageData';
import { Platform } from '../platform';
import { soundManager } from '../audio/soundManager';
import { ReplayRecorder } from '../game/replayRecorder';
import { RuleLabController } from './ruleLab';

export class UIController {
  private net: ClientNet;
  private root: HTMLElement;
  public recorder: ReplayRecorder;
  public ruleLab!: RuleLabController;

  public screen: ScreenState = 'title';
  public selectedMode: GameMode = 'CLASSIC';
  public nickname = 'P1';
  public roomCode = 'POP01';

  // Free-text 10-rule slots (RULE 01..10)
  public ruleInputs: string[] = Array.from({ length: 3 }, () => '');
  public validatedRules: Array<StructuredRule | null> = Array.from({ length: 3 }, () => null);
  public ruleStatuses: Array<{ ok: boolean; msg: string; summary?: string }> = Array.from(
    { length: 3 },
    () => ({ ok: false, msg: '' })
  );
  private focusedRuleSlot = 0;

  private titleEl!: HTMLElement;
  private lobbyBarEl!: HTMLElement;
  private lobbyWidgetsEl!: HTMLElement;
  private stagePreviewEl!: HTMLElement;
  private hudEl!: HTMLElement;
  private rankListEl!: HTMLElement;
  private editorEl!: HTMLElement;
  private ruleLabEl!: HTMLElement;
  private gameoverEl!: HTMLElement;
  private violationBannerEl!: HTMLElement;
  private toastEl!: HTMLElement;

  private bannerTimeout: number | null = null;
  private toastTimeout: number | null = null;
  private lastGameoverShown = false;
  private seenRound = 0;
  private stagePreviewOpen = false;

  constructor(net: ClientNet, root: HTMLElement, recorder: ReplayRecorder) {
    this.net = net;
    this.root = root;
    this.recorder = recorder;
    this.roomCode = net.roomCode;
    this.buildDom();
    this.hydrateSavedProfile();
  }

  private async hydrateSavedProfile(): Promise<void> {
    const saved = await Platform.loadData<{ nickname?: string }>('profile', {});
    if (saved?.nickname) {
      this.nickname = saved.nickname;
      const inp = this.titleEl.querySelector<HTMLInputElement>('#nr-nickname');
      if (inp) inp.value = this.nickname;
    }
  }

  private buildDom(): void {
    this.root.innerHTML = '';

    // 1. PLAYABLE LOBBY COMPACT TOP BAR
    this.lobbyBarEl = document.createElement('div');
    this.lobbyBarEl.className = 'nr-lobby-bar hidden';
    this.lobbyBarEl.innerHTML = `
      <div class="nr-lb-left">
        <span class="nr-lb-room" id="lb-room-code">ROOM : ${this.roomCode}</span>
        <button class="nr-lb-btn" id="lb-copy-invite" title="招待URLをコピー">🔗 招待</button>
      </div>
      <div class="nr-lb-center">
        <button class="nr-lb-btn" id="lb-stage-btn">🗺 ステージ</button>
        <button class="nr-lb-btn" id="lb-pub-btn">🌐 公開</button>
        <button class="nr-lb-btn" id="lb-cpu-btn">🤖 CPU:ON</button>
        <button class="nr-lb-btn nr-lb-rule-btn" id="lb-rule-btn">✏ ルール作成 (0/3)</button>
        <button class="nr-lb-btn nr-lb-ready-btn" id="lb-ready-btn">✓ 準備OK</button>
        <button class="nr-lb-btn nr-lb-start-btn" id="lb-start-btn">▶ 試合開始</button>
      </div>
      <div class="nr-lb-right">
        <span class="nr-lb-players" id="lb-player-count">4 / 8 PLAYERS</span>
      </div>
    `;
    this.root.appendChild(this.lobbyBarEl);

    // 1b. NON-BLOCKING LOBBY MINI-WIDGETS (Left PLAYERS list + Top-Right RULES READY badge)
    this.lobbyWidgetsEl = document.createElement('div');
    this.lobbyWidgetsEl.className = 'nr-lobby-widgets hidden';
    this.lobbyWidgetsEl.innerHTML = `
      <div class="nr-lw-players" id="lw-players-box"></div>
      <div class="nr-lw-status" id="lw-status-box">RULES READY 0 / 3</div>
    `;
    this.root.appendChild(this.lobbyWidgetsEl);

    // 1c. STAGE SELECT MINI-POPOVER
    this.stagePreviewEl = document.createElement('div');
    this.stagePreviewEl.className = 'nr-stage-popover hidden';
    this.stagePreviewEl.innerHTML = `
      <div class="nr-sp-head">
        <span>🗺 ステージ選択</span>
        <button class="nr-btn-xs-light" id="sp-close">✕</button>
      </div>
      <div class="nr-sp-list">
        ${STAGE_CATALOG.map(
          (st) => `
          <button class="nr-sp-card" data-stage="${st.id}">
            <div class="nr-sp-dot" style="background:${st.badgeColor}"></div>
            <div>
              <div class="nr-sp-name">${st.name}</div>
              <div class="nr-sp-sub">${st.subtitle}</div>
            </div>
          </button>`
        ).join('')}
      </div>
    `;
    this.root.appendChild(this.stagePreviewEl);

    // 2. IN-GAME TOP HUD (NO RULES logo, Timer, RULE 01-10, Violations, RULE LAB button)
    this.hudEl = document.createElement('div');
    this.hudEl.className = 'nr-hud hidden';
    this.hudEl.innerHTML = `
      <div class="nr-hud-left">
        <div class="nr-hud-logo">NO RULES</div>
        <div class="nr-timer" id="nr-timer">01:00</div><div id="nr-round-label" style="font-weight:bold">ROUND 1/5</div>
        <div class="nr-viol-pill" id="nr-viol-pill">違反 ×0</div>
      </div>
      <div class="nr-rule-strip" id="nr-rule-strip">
        ${Array.from({ length: 3 }, (_, i) => {
          const n = i + 1;
          const pad = String(n).padStart(2, '0');
          return `<button class="nr-rule-chip" data-rule="${n}" title="RULE ${pad} をRULE LABで開く">${pad}</button>`;
        }).join('')}
      </div>
      <div class="nr-hud-right">
        <button class="nr-btn-sm nr-btn-memo" id="nr-btn-notebook">📓 RULE LAB</button>
        <button class="nr-btn-sm" id="nr-btn-mute" title="音量">🔊</button>
        <button class="nr-btn-sm" id="nr-btn-lobby" title="ロビーへ">🏠</button>
      </div>
    `;
    this.root.appendChild(this.hudEl);

    // 2b. COMPACT LEFT LIVE RANK LIST (non-blocking)
    this.rankListEl = document.createElement('div');
    this.rankListEl.className = 'nr-live-rank hidden';
    this.root.appendChild(this.rankListEl);

    // 3. CENTER VIOLATION BANNER (ONLY rule number: ▲ RULE 04)
    this.violationBannerEl = document.createElement('div');
    this.violationBannerEl.className = 'nr-violation-banner hidden';
    this.root.appendChild(this.violationBannerEl);

    // 3b. TOAST NOTIFICATION
    this.toastEl = document.createElement('div');
    this.toastEl.className = 'nr-toast hidden';
    this.root.appendChild(this.toastEl);

    // 4. BRIGHT CARTOON TITLE / ROOM ENTRY OVERLAY
    this.titleEl = document.createElement('div');
    this.titleEl.className = 'nr-overlay';
    this.titleEl.innerHTML = `
      <div class="nr-title-card">
        <h1 class="nr-title-logo">NO RULES</h1>
        <p class="nr-title-sub">― ルールのないアスレチック ―</p>
        <p class="nr-tagline">3個の隠しルールを推理しながらゴールを目指せ！</p>

        <div class="nr-lobby-inputs">
          <label class="nr-field">
            <span>なまえ</span>
            <input id="nr-nickname" type="text" maxlength="12" value="${this.nickname}" />
          </label>
          <label class="nr-field">
            <span>ルームコード</span>
            <input id="nr-roomcode" type="text" maxlength="10" value="${this.roomCode}" />
          </label>
        </div>

        <div class="nr-cta-row">
          <button class="nr-btn-primary" id="nr-enter-lobby" aria-label="Start Play ロビーに入る">▶ ロビーに入る</button>
          <button class="nr-btn-sunny" id="nr-quick-start">⚡ すぐ試合開始</button>
          <button class="nr-btn-secondary" id="nr-quick-match">🌐 クイックマッチ</button>
        </div>

        <div class="nr-controls-hint">
          <span><b>A / D</b> 移動</span>
          <span><b>Space</b> ジャンプ / 壁キック</span>
          <span><b>Shift</b> ダッシュ</span>
          <span><b>S</b> しゃがむ</span>
          <span><b>Tab</b> RULE LAB</span>
        </div>
      </div>
    `;
    this.root.appendChild(this.titleEl);

    // 5. FREE-TEXT 10-RULE CREATION MODAL (2-column: Left inputs + Right Live Preview & Waiting Players)
    this.editorEl = document.createElement('div');
    this.editorEl.className = 'nr-overlay hidden';
    this.editorEl.innerHTML = `
      <div class="nr-modal nr-editor-modal">
        <div class="nr-modal-header">
          <div>
            <h2>✏ 隠しルール作成（RULE 01〜03）</h2>
            <p class="nr-muted">自由な日本語で3個のルールを入力。AI審査で判定可能性をチェックします。</p>
          </div>
          <button class="nr-btn-sm" id="nr-editor-back">← ロビーへ</button>
        </div>
        <div class="nr-editor-grid">
          <div class="nr-editor-slots" id="nr-editor-slots"></div>
          <div class="nr-editor-side">
            <div class="nr-side-card">
              <div class="nr-side-title">🔍 ライブプレビュー</div>
              <div class="nr-side-body" id="nr-editor-preview">左のルール欄を選んで「AI審査」を押すと判定ロジックを確認できます。</div>
            </div>
            <div class="nr-side-card">
              <div class="nr-side-title">🎮 ロビー待機中</div>
              <div class="nr-side-body" id="nr-editor-waiting"></div>
            </div>
          </div>
        </div>
        <div class="nr-modal-footer">
          <span class="nr-editor-count" id="nr-editor-count">審査通過：0 / 3</span>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="nr-btn-secondary" id="nr-rule-clear">🗑 全消去</button>
            <button class="nr-btn-sunny" id="nr-rule-autofill">🎲 自動生成</button>
            <button class="nr-btn-primary" id="nr-rule-launch">▶ ルール確定・開始</button>
          </div>
        </div>
      </div>
    `;
    this.root.appendChild(this.editorEl);

    // 6. FULL RULE LAB SLIDE-OVER (NON-BLOCKING)
    this.ruleLabEl = document.createElement('div');
    this.ruleLabEl.className = 'rl-panel hidden';
    this.root.appendChild(this.ruleLabEl);
    this.ruleLab = new RuleLabController(this.recorder, this.ruleLabEl, () => {
      if (this.screen === 'playing' || this.screen === 'lobby') {
        Platform.setTouchControls(true);
      }
    });

    // 7. POST-GAME RULE EXPOSED (Podium, Awards, Top 5 Violated, 10 Rule Cards)
    this.gameoverEl = document.createElement('div');
    this.gameoverEl.className = 'nr-overlay hidden';
    this.gameoverEl.innerHTML = `<div class="nr-modal nr-result-modal" id="nr-result-body"></div>`;
    this.root.appendChild(this.gameoverEl);

    this.bindEvents();
  }

  private bindEvents(): void {
    const readInputs = () => {
      const nickEl = this.titleEl.querySelector<HTMLInputElement>('#nr-nickname');
      const roomEl = this.titleEl.querySelector<HTMLInputElement>('#nr-roomcode');
      this.nickname = (nickEl?.value.trim() || 'P1').slice(0, 12);
      this.roomCode = (roomEl?.value.trim().toUpperCase() || 'POP01').slice(0, 10);
      Platform.saveData('profile', { nickname: this.nickname });
    };

    this.titleEl.querySelector('#nr-enter-lobby')?.addEventListener('click', () => {
      soundManager.unlock();
      soundManager.play('click');
      readInputs();
      this.net.tryConnectOnline(this.roomCode, this.nickname).catch(() => {});
      this.enterLobby();
    });

    this.titleEl.querySelector('#nr-quick-start')?.addEventListener('click', () => {
      soundManager.unlock();
      soundManager.play('click');
      readInputs();
      this.startMatchNow();
    });

    this.titleEl.querySelector('#nr-quick-match')?.addEventListener('click', () => {
      soundManager.unlock();
      soundManager.play('click');
      readInputs();
      this.net.tryConnectOnline('QUICK', this.nickname).catch(() => {});
      this.enterLobby();
      this.showToast('クイックマッチのロビーに参加しました！');
    });

    // Lobby Top Bar
    this.lobbyBarEl.querySelector('#lb-copy-invite')?.addEventListener('click', () => {
      soundManager.play('click');
      const url = `${window.location.origin}${window.location.pathname}?room=${encodeURIComponent(this.net.roomCode)}`;
      navigator.clipboard?.writeText(url).catch(() => {});
      this.showToast(`招待URLをコピーしました！ (ROOM: ${this.net.roomCode})`);
    });

    this.lobbyBarEl.querySelector('#lb-stage-btn')?.addEventListener('click', () => {
      soundManager.play('click');
      this.stagePreviewOpen = !this.stagePreviewOpen;
      this.stagePreviewEl.classList.toggle('hidden', !this.stagePreviewOpen);
    });

    this.stagePreviewEl.querySelector('#sp-close')?.addEventListener('click', () => {
      this.stagePreviewOpen = false;
      this.stagePreviewEl.classList.add('hidden');
    });

    this.stagePreviewEl.querySelectorAll<HTMLButtonElement>('.nr-sp-card').forEach((card) => {
      card.addEventListener('click', () => {
        soundManager.play('click');
        const stId = card.dataset.stage as StageId;
        this.net.updateRoomSettings({ stageId: stId });
        this.stagePreviewOpen = false;
        this.stagePreviewEl.classList.add('hidden');
        const meta = STAGE_CATALOG.find((s) => s.id === stId);
        if (meta) this.showToast(`ステージを「${meta.name}」に変更しました`);
      });
    });

    this.lobbyBarEl.querySelector('#lb-pub-btn')?.addEventListener('click', () => {
      soundManager.play('click');
      this.net.updateRoomSettings({ isPublic: !this.net.latestSnapshot.isPublic });
    });

    this.lobbyBarEl.querySelector('#lb-cpu-btn')?.addEventListener('click', () => {
      soundManager.play('click');
      this.net.updateRoomSettings({ cpuEnabled: !this.net.latestSnapshot.cpuEnabled });
    });

    this.lobbyBarEl.querySelector('#lb-rule-btn')?.addEventListener('click', () => {
      soundManager.play('click');
      this.openRuleEditor();
    });

    this.lobbyBarEl.querySelector('#lb-ready-btn')?.addEventListener('click', () => {
      soundManager.play('click');
      this.net.toggleReady();
    });

    this.lobbyBarEl.querySelector('#lb-start-btn')?.addEventListener('click', () => {
      soundManager.play('click');
      const readyRules = this.validatedRules.filter((r): r is StructuredRule => r !== null);
      this.startMatchNow(readyRules.length === 3 ? readyRules : undefined);
    });

    // In-game HUD
    this.hudEl.querySelector('#nr-btn-notebook')?.addEventListener('click', () => {
      soundManager.play('click');
      this.toggleNotebook();
    });
    this.hudEl.querySelectorAll<HTMLButtonElement>('.nr-rule-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        soundManager.play('click');
        const rId = Number(chip.dataset.rule);
        this.ruleLab.open(rId);
        Platform.setTouchControls(false);
      });
    });
    this.hudEl.querySelector('#nr-btn-mute')?.addEventListener('click', (e) => {
      const muted = soundManager.toggleMute();
      (e.currentTarget as HTMLElement).textContent = muted ? '🔇' : '🔊';
    });
    this.hudEl.querySelector('#nr-btn-lobby')?.addEventListener('click', () => {
      soundManager.play('click');
      this.returnToLobby();
    });

    // Rule Editor
    this.editorEl.querySelector('#nr-editor-back')?.addEventListener('click', () => {
      soundManager.play('click');
      this.enterLobby();
    });

    this.editorEl.querySelector('#nr-rule-clear')?.addEventListener('click', () => {
      soundManager.play('click');
      this.ruleInputs = Array.from({ length: 3 }, () => '');
      this.validatedRules = Array.from({ length: 3 }, () => null);
      this.ruleStatuses = Array.from({ length: 3 }, () => ({ ok: false, msg: '' }));
      this.syncRuleProgressToRoom();
      this.renderRuleEditorSlots();
    });

    this.editorEl.querySelector('#nr-rule-autofill')?.addEventListener('click', async () => {
      soundManager.play('click');
      const round = this.net.latestSnapshot.roundNumber;
      const generated = await this.net.generateRulesWithServerOrLocal(this.nickname);
      if (round !== this.net.latestSnapshot.roundNumber || this.net.latestSnapshot.phase === 'playing') return;
      let genIdx = 0;
      for (let i = 0; i < 3; i++) {
        if (!this.validatedRules[i]) {
          while (
            genIdx < generated.length &&
            this.validatedRules.some((r) => r && r.originalText === generated[genIdx].originalText)
          ) {
            genIdx++;
          }
          if (genIdx < generated.length) {
            const r = { ...generated[genIdx], id: i + 1 };
            this.validatedRules[i] = r;
            this.ruleInputs[i] = r.originalText;
            this.ruleStatuses[i] = { ok: true, msg: 'OK', summary: r.originalText };
            genIdx++;
          }
        }
      }
      this.syncRuleProgressToRoom();
      this.renderRuleEditorSlots();
    });

    this.editorEl.querySelector('#nr-rule-launch')?.addEventListener('click', async () => {
      soundManager.play('click');
      const round = this.net.latestSnapshot.roundNumber;
      for (let i = 0; i < 3; i++) {
        if (this.ruleInputs[i].trim() && !this.validatedRules[i]) {
          await this.validateSingleRuleSlot(i);
        }
      }
      if (round !== this.net.latestSnapshot.roundNumber || this.net.latestSnapshot.phase === 'playing') return;
      const validList = this.validatedRules.filter((r): r is StructuredRule => r !== null);
      if (validList.length < 3) {
        this.showToast(`あと ${3 - validList.length} 個のルールを入力（または自動生成）してください！`);
        this.renderRuleEditorSlots();
        return;
      }
      this.startMatchNow(validList.map((r, idx) => ({ ...r, id: idx + 1 })));
    });
  }

  private renderRuleEditorSlots(): void {
    const container = this.editorEl.querySelector('#nr-editor-slots');
    if (!container) return;

    container.innerHTML = Array.from({ length: 3 }, (_, i) => {
      const pad = String(i + 1).padStart(2, '0');
      const st = this.ruleStatuses[i];
      const statusCls = st.msg ? (st.ok ? 'ok' : 'err') : '';
      return `
        <div class="nr-slot-row ${i === this.focusedRuleSlot ? 'focused' : ''}">
          <span class="nr-rule-badge">RULE ${pad}</span>
          <input class="nr-slot-input" data-slot="${i}" type="text"
            value="${this.escapeHtml(this.ruleInputs[i])}"
            placeholder="例：赤い床を踏んではいけない / 3回連続ジャンプ禁止" />
          <button class="nr-btn-xs-check" data-check="${i}">AI審査</button>
          <span class="nr-slot-status ${statusCls}">${this.escapeHtml(st.msg)}</span>
        </div>
      `;
    }).join('');

    container.querySelectorAll<HTMLInputElement>('.nr-slot-input').forEach((inp) => {
      inp.addEventListener('focus', () => {
        this.focusedRuleSlot = Number(inp.dataset.slot);
        this.updateEditorPreview();
      });
      inp.addEventListener('input', () => {
        const idx = Number(inp.dataset.slot);
        this.ruleInputs[idx] = inp.value;
        this.validatedRules[idx] = null;
        this.ruleStatuses[idx] = { ok: false, msg: '' };
        this.syncRuleProgressToRoom();
        this.updateEditorPreview();
      });
      inp.addEventListener('keydown', (e) => {
        if ((e as KeyboardEvent).key === 'Enter') {
          this.validateSingleRuleSlot(Number(inp.dataset.slot));
        }
      });
    });

    container.querySelectorAll<HTMLButtonElement>('[data-check]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.check);
        this.focusedRuleSlot = idx;
        this.validateSingleRuleSlot(idx);
      });
    });

    const validCount = this.validatedRules.filter(Boolean).length;
    const cntEl = this.editorEl.querySelector('#nr-editor-count');
    if (cntEl) cntEl.textContent = `審査通過：${validCount} / 3`;
    this.updateEditorPreview();
  }

  private updateEditorPreview(): void {
    const prevEl = this.editorEl.querySelector('#nr-editor-preview');
    if (prevEl) {
      const i = this.focusedRuleSlot;
      const pad = String(i + 1).padStart(2, '0');
      const r = this.validatedRules[i];
      const st = this.ruleStatuses[i];
      if (r) {
        prevEl.innerHTML = `<div class="nr-prev-ok"><b>RULE ${pad} 審査OK</b><br>${this.escapeHtml(st.summary || r.originalText)}</div>`;
      } else if (st.msg) {
        prevEl.innerHTML = `<div class="nr-prev-err"><b>RULE ${pad} 要修正</b><br>${this.escapeHtml(st.msg)}</div>`;
      } else {
        prevEl.textContent = `RULE ${pad} を入力して「AI審査」を押してください。`;
      }
    }

    const waitEl = this.editorEl.querySelector('#nr-editor-waiting');
    if (waitEl) {
      const players = this.net.latestSnapshot.players;
      waitEl.innerHTML = players
        .map((p) => `<span class="nr-wait-chip">${this.escapeHtml(p.name)}</span>`)
        .join('');
    }
  }

  private async validateSingleRuleSlot(idx: number): Promise<void> {
    const text = (this.ruleInputs[idx] ?? '').trim();
    if (!text) {
      this.validatedRules[idx] = null;
      this.ruleStatuses[idx] = { ok: false, msg: '要修正: 入力してください' };
      this.syncRuleProgressToRoom();
      this.renderRuleEditorSlots();
      return;
    }

    const others = this.validatedRules.filter(
      (r, i): r is StructuredRule => r !== null && i !== idx
    );
    const round = this.net.latestSnapshot.roundNumber;
    const res = await this.net.parseRuleWithServerOrLocal(text, others);
    if (round !== this.net.latestSnapshot.roundNumber || this.net.latestSnapshot.phase === 'playing' || this.ruleInputs[idx]?.trim() !== text) return;
    if (!res.valid || !res.rule) {
      this.validatedRules[idx] = null;
      this.ruleStatuses[idx] = {
        ok: false,
        msg: res.reason || '要修正：別の表現に言い換えてください。',
      };
    } else {
      this.validatedRules[idx] = {
        id: idx + 1,
        authorName: this.nickname,
        ...res.rule,
      };
      this.ruleStatuses[idx] = {
        ok: true,
        msg: 'OK',
        summary: res.normalizedSummary || text,
      };
    }
    this.syncRuleProgressToRoom();
    this.renderRuleEditorSlots();
  }

  private syncRuleProgressToRoom(): void {
    const count = this.validatedRules.filter(Boolean).length;
    this.net.setRuleProgress(count);
  }

  public enterLobby(): void {
    this.screen = 'lobby';
    this.lastGameoverShown = false;
    this.ruleLab.close();
    this.titleEl.classList.add('hidden');
    this.editorEl.classList.add('hidden');
    this.hudEl.classList.add('hidden');
    this.rankListEl.classList.add('hidden');
    this.gameoverEl.classList.add('hidden');
    this.violationBannerEl.classList.add('hidden');
    this.lobbyBarEl.classList.remove('hidden');
    this.lobbyWidgetsEl.classList.remove('hidden');
    Platform.setTouchControls(true);
  }

  public returnToLobby(): void {
    if (this.net.latestSnapshot.roundNumber > 0 && !this.net.latestSnapshot.seriesFinished) {
      this.showToast('5回戦終了まで試合は続きます');
      return;
    }
    if (this.net.isOnline && this.net.latestSnapshot.hostId !== this.net.localPlayerId) {
      this.showToast('ホストの操作を待ってください');
      return;
    }
    this.net.returnToLobby();
    this.enterLobby();
  }

  public openRuleEditor(): void {
    const snap = this.net.latestSnapshot;
    if (snap.ruleMakerId !== this.net.localPlayerId || !['lobby','rule_editor'].includes(snap.phase)) {
      this.showToast('ルール作成者ではありません');
      return;
    }
    this.screen = 'rule_editor';
    this.titleEl.classList.add('hidden');
    this.stagePreviewEl.classList.add('hidden');
    this.stagePreviewOpen = false;
    this.editorEl.classList.remove('hidden');
    this.renderRuleEditorSlots();
    Platform.setTouchControls(false);
  }

  public startMatchNow(rules?: StructuredRule[]): void {
    const snap = this.net.latestSnapshot;
    if (snap.phase === 'playing' || (snap.phase === 'gameover' && !snap.seriesFinished)) return;
    if (snap.phase === 'rule_editor' && (snap.ruleMakerId !== this.net.localPlayerId || rules?.length !== 3)) return;
    if (snap.phase !== 'rule_editor' && snap.hostId !== this.net.localPlayerId) {
      this.showToast('ホストだけが試合を開始できます');
      return;
    }
    if (this.screen === 'title') this.enterLobby();
    this.net.startMatch('RULE_MASTER', rules, this.nickname, this.roomCode, snap.stageId);
  }

  private showPlaying(): void {
    this.screen = 'playing';
    this.lastGameoverShown = false;
    this.ruleLab.close();
    this.titleEl.classList.add('hidden');
    this.lobbyBarEl.classList.add('hidden');
    this.lobbyWidgetsEl.classList.add('hidden');
    this.stagePreviewEl.classList.add('hidden');
    this.editorEl.classList.add('hidden');
    this.gameoverEl.classList.add('hidden');
    this.hudEl.classList.remove('hidden');
    this.rankListEl.classList.remove('hidden');
    Platform.setTouchControls(this.net.latestSnapshot.ruleMakerId !== this.net.localPlayerId);
  }

  public toggleNotebook(force?: boolean): void {
    if (this.screen !== 'playing' && this.screen !== 'gameover') return;
    const wantOpen = force !== undefined ? force : !this.ruleLab.isOpen;
    if (wantOpen) {
      this.ruleLab.open();
      Platform.setTouchControls(false);
    } else {
      this.ruleLab.close();
    }
  }

  public showToast(msg: string): void {
    this.toastEl.textContent = msg;
    this.toastEl.classList.remove('hidden');
    if (this.toastTimeout !== null) window.clearTimeout(this.toastTimeout);
    this.toastTimeout = window.setTimeout(() => {
      this.toastEl.classList.add('hidden');
    }, 2600);
  }

  public onViolation(ev: ViolationEvent): void {
    this.recorder.captureViolation(ev, this.net.latestSnapshot);
    this.ruleLab.notifyNewViolation(ev.ruleNumbers);

    for (const num of ev.ruleNumbers) {
      const chip = this.hudEl.querySelector<HTMLElement>(`.nr-rule-chip[data-rule="${num}"]`);
      if (chip) {
        chip.classList.remove('flash');
        void chip.offsetWidth;
        chip.classList.add('flash');
      }
    }

    // Center comical banner: ONLY rule number (▲ RULE 04)!
    const ruleStr = ev.ruleNumbers
      .map((n) => `▲ RULE ${String(n).padStart(2, '0')}`)
      .join(' & ');
    this.violationBannerEl.innerHTML = `
      <div class="nr-vb-code">${ruleStr}</div>
      <div class="nr-vb-who">${this.escapeHtml(ev.playerName)}</div>
    `;
    this.violationBannerEl.classList.remove('hidden');
    if (this.bannerTimeout !== null) window.clearTimeout(this.bannerTimeout);
    this.bannerTimeout = window.setTimeout(() => {
      this.violationBannerEl.classList.add('hidden');
    }, 1600);
  }

  public updateFromSnapshot(snap: WorldSnapshot): void {
    this.ruleLab.currentStageId = snap.stageId;
    if (snap.phase === 'playing') {
      this.recorder.recordSnapshot(snap);
    }

    if (this.screen !== 'title' && snap.roundNumber !== this.seenRound) {
      this.seenRound = snap.roundNumber;
      this.enterLobby();
      this.recorder.reset();
      this.ruleLab.resetAll();
      this.ruleInputs = Array.from({length:3}, () => '');
      this.validatedRules = Array.from({length:3}, () => null);
      this.ruleStatuses = Array.from({length:3}, () => ({ok:false,msg:''}));
      this.focusedRuleSlot = 0;
    }
    if (this.screen !== 'title' && snap.phase === 'rule_editor' && snap.ruleMakerId === this.net.localPlayerId && this.screen !== 'rule_editor') {
      this.openRuleEditor();
    }
    if (this.screen !== 'title' && snap.phase === 'playing' && this.screen !== 'playing') this.showPlaying();
    if (this.screen !== 'title' && snap.phase === 'lobby' && this.screen === 'gameover') this.enterLobby();

    // Update Lobby Top Bar & Mini-Widgets
    if (this.screen === 'lobby' || this.screen === 'rule_editor') {
      const roomEl = this.lobbyBarEl.querySelector('#lb-room-code');
      if (roomEl) roomEl.textContent = `ROOM : ${snap.roomCode}`;
      const cntEl = this.lobbyBarEl.querySelector('#lb-player-count');
      if (cntEl) cntEl.textContent = `${snap.players.length} / 8 PLAYERS`;
      const pubEl = this.lobbyBarEl.querySelector('#lb-pub-btn');
      if (pubEl) pubEl.textContent = snap.isPublic ? '🌐 公開' : '🔒 非公開';
      const cpuEl = this.lobbyBarEl.querySelector('#lb-cpu-btn');
      if (cpuEl) cpuEl.textContent = snap.cpuEnabled ? '🤖 CPU:ON' : '🤖 CPU:OFF';
      const ruleBtn = this.lobbyBarEl.querySelector('#lb-rule-btn');
      if (ruleBtn) {
        ruleBtn.textContent = `✏ ルール作成 (${snap.ruleProgressCount}/3)`;
        (ruleBtn as HTMLButtonElement).disabled = snap.ruleMakerId !== this.net.localPlayerId;
      }
      const startBtn = this.lobbyBarEl.querySelector<HTMLButtonElement>('#lb-start-btn');
      if (startBtn) startBtn.disabled = snap.phase !== 'lobby' || snap.hostId !== this.net.localPlayerId;
      const readyBtn = this.lobbyBarEl.querySelector('#lb-ready-btn');
      if (readyBtn) {
        const amReady = snap.readyPlayerIds.includes(this.net.localPlayerId);
        readyBtn.classList.toggle('is-ready', amReady);
        readyBtn.textContent = amReady ? '✓ 準備完了' : '準備OK';
      }
      const stMeta = STAGE_CATALOG.find((s) => s.id === snap.stageId);
      const stBtn = this.lobbyBarEl.querySelector('#lb-stage-btn');
      if (stBtn && stMeta) stBtn.textContent = `🗺 ${stMeta.name}`;

      // Left PLAYERS mini-list & Right RULES READY badge
      const playersBox = this.lobbyWidgetsEl.querySelector('#lw-players-box');
      if (playersBox) {
        playersBox.innerHTML =
          `<div class="nr-lw-title">PLAYERS</div>` +
          snap.players
            .slice(0, 8)
            .map((p) => {
              const rdy = snap.readyPlayerIds.includes(p.id) ? '✓' : '…';
              return `<div class="nr-lw-row"><span>${this.escapeHtml(p.name)}</span><b>${rdy}</b></div>`;
            })
            .join('');
      }
      const statusBox = this.lobbyWidgetsEl.querySelector('#lw-status-box');
      if (statusBox) {
        const maker = snap.players.find(p => p.id === snap.ruleMakerId);
        statusBox.textContent = `ROUND ${Math.max(1,snap.roundNumber)}/5 • 作成者 ${maker?.name ?? 'AI'} • ${snap.ruleProgressCount}/3${snap.phase === 'rule_editor' ? ' • 残り' + Math.ceil(snap.draftRemaining) + '秒' : ''}`;
      }

      this.stagePreviewEl.querySelectorAll<HTMLElement>('.nr-sp-card').forEach((c) => {
        c.classList.toggle('active', c.dataset.stage === snap.stageId);
      });
    }

    // Update In-Game HUD & Left Live Rank List
    if (this.screen === 'rule_editor') {
      const heading = this.editorEl.querySelector('h2');
      if (heading) heading.textContent = `✏ ROUND ${Math.max(1,snap.roundNumber)}/5 ・3ルール${snap.phase === 'rule_editor' ? ' ・残り' + Math.ceil(snap.draftRemaining) + '秒' : ''}`;
    }
    if (this.screen === 'playing') {
      const sec = Math.ceil(snap.timeRemaining);
      const mm = String(Math.floor(sec / 60)).padStart(2, '0');
      const ss = String(sec % 60).padStart(2, '0');
      const timerEl = this.hudEl.querySelector('#nr-timer');
      if (timerEl) timerEl.textContent = `${mm}:${ss}`;
      const roundEl = this.hudEl.querySelector('#nr-round-label');
      if (roundEl) roundEl.textContent = `ROUND ${snap.roundNumber}/5${snap.ruleMakerId === this.net.localPlayerId ? '・観戦中' : ''}`;

      const me = snap.players.find((p) => p.id === this.net.localPlayerId);
      const violEl = this.hudEl.querySelector('#nr-viol-pill');
      if (violEl && me) violEl.textContent = `違反 ×${me.violations}｜${snap.scores[me.id] ?? 0} PT`;

      for (let i = 1; i <= 3; i++) {
        const chip = this.hudEl.querySelector<HTMLElement>(`.nr-rule-chip[data-rule="${i}"]`);
        if (chip) {
          chip.classList.toggle('triggered', (snap.ruleViolationCounts[i] ?? 0) > 0);
        }
      }

      // Live rank list (top 4)
      const ranked = [...snap.players]
        .filter((p) => !p.isSpectator)
        .sort((a, b) => {
          if (a.finished && !b.finished) return -1;
          if (!a.finished && b.finished) return 1;
          return b.x - a.x;
        })
        .slice(0, 4);
      this.rankListEl.innerHTML = ranked
        .map(
          (p, idx) =>
            `<div class="nr-lr-row ${p.id === this.net.localPlayerId ? 'me' : ''}"><span>${idx + 1}</span><span>${this.escapeHtml(p.name)} · ${snap.scores[p.id] ?? 0} PT</span></div>`
        )
        .join('');

      if (snap.phase === 'gameover' && !this.lastGameoverShown) {
        this.lastGameoverShown = true;
        this.showGameOver(snap);
      }
    }
  }

  private showGameOver(snap: WorldSnapshot): void {
    this.screen = 'gameover';
    this.rankListEl.classList.add('hidden');
    this.gameoverEl.classList.remove('hidden');
    Platform.setTouchControls(false);

    const ranked = [...snap.players]
      .filter((p) => snap.seriesFinished || !p.isSpectator)
      .sort((a, b) => {
        if (snap.seriesFinished) return (snap.scores[b.id] ?? 0) - (snap.scores[a.id] ?? 0);
        if (a.finished && !b.finished) return -1;
        if (!a.finished && b.finished) return 1;
        if (a.finished && b.finished) return (a.finishTime ?? 999) - (b.finishTime ?? 999);
        if (a.eliminated !== b.eliminated) return a.eliminated ? 1 : -1;
        return b.x - a.x;
      });

    const rules = snap.revealedRules ?? [];
    const { hits, matchedIds } = this.ruleLab.evaluateMatches(rules);
    const accuracyPct = rules.length > 0 ? Math.round((hits / rules.length) * 100) : 0;

    // Awards
    const mostViolPlayer = [...ranked].sort((a, b) => b.violations - a.violations)[0];
    const fastestPlayer = snap.players.find(p => p.id === snap.roundWinnerId);
    const top5Rules = rules
      .map((r) => ({ rule: r, count: snap.ruleViolationCounts[r.id] ?? 0 }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
    const topTrickRule = top5Rules[0];

    const podiumOrder = [1, 0, 2, 3].filter((idx) => idx < ranked.length);
    const podiumHeights = [100, 74, 58, 44];

    const ruleCardsHtml = rules
      .map((r) => {
        const hyp = this.ruleLab.getCombinedHypothesisText(r.id);
        const matched = matchedIds.has(r.id);
        const cnt = snap.ruleViolationCounts[r.id] ?? 0;
        return `
          <div class="nr-exposed-row ${matched ? 'hit' : ''}">
            <div class="nr-exposed-num">RULE ${String(r.id).padStart(2, '0')}</div>
            <div class="nr-exposed-main">
              <div class="nr-exposed-text">${this.escapeHtml(r.originalText)}</div>
              <div class="nr-exposed-note">あなたの仮説: ${hyp ? this.escapeHtml(hyp) : '（未記入）'} ${matched ? '✅ 的中!' : ''}</div>
            </div>
            <div class="nr-exposed-cnt">違反 ${cnt}回</div>
          </div>`;
      })
      .join('');

    const body = this.gameoverEl.querySelector('#nr-result-body')!;
    body.innerHTML = `
      <div class="nr-modal-header">
        <div>
          <h2>${snap.seriesFinished ? '🏆 全5回戦終了' : '🔓 ROUND ' + snap.roundNumber + '/5 終了'} — 全3ルール公開！</h2>
          <p>${snap.roundWinnerId ? this.escapeHtml(snap.players.find(p=>p.id===snap.roundWinnerId)?.name ?? 'Player') + ' +1 PT' : 'ゴールなし・得点なし'}</p>
          <p>${snap.seriesFinished ? '優勝：' + [...snap.players].filter(p => (snap.scores[p.id] ?? 0) === Math.max(...snap.players.map(p => snap.scores[p.id] ?? 0))).map(p=>this.escapeHtml(p.name)).join(' / ') : '次のルール作成者に交代します（自動進行）'}</p>
          <p>累計：${[...snap.players].sort((a,b)=>(snap.scores[b.id]??0)-(snap.scores[a.id]??0)).map(p=>this.escapeHtml(p.name)+' '+(snap.scores[p.id]??0)+'PT').join(' ｜ ')}</p>
          <p class="nr-muted">推理的中率 <b>${accuracyPct}%</b> (${hits}/${rules.length})</p>
        </div>
        <div class="nr-hit-badge">的中 ${accuracyPct}%</div>
      </div>

      <div class="nr-podium">
        ${podiumOrder
          .map((rankIdx) => {
            const p = ranked[rankIdx];
            const h = podiumHeights[rankIdx] ?? 44;
            return `
              <div class="nr-podium-col rank-${rankIdx + 1}">
                <div class="nr-pod-name">${this.escapeHtml(p.name)}</div>
                <div class="nr-pod-bar" style="height:${h}px"><span>${rankIdx + 1}位</span></div>
              </div>`;
          })
          .join('')}
      </div>

      <div class="nr-awards-grid">
        <div class="nr-award-card"><span>🕵️ 名探偵賞</span><b>${this.escapeHtml(this.nickname)} (${accuracyPct}%)</b></div>
        <div class="nr-award-card"><span>⚡ 最速ランナー</span><b>${this.escapeHtml(fastestPlayer?.name ?? '—')}</b></div>
        <div class="nr-award-card"><span>💥 最多違反賞</span><b>${this.escapeHtml(mostViolPlayer?.name ?? '—')} (${mostViolPlayer?.violations ?? 0}回)</b></div>
        <div class="nr-award-card"><span>🎭 最強トラップ</span><b>RULE ${String(topTrickRule?.rule.id ?? 1).padStart(2, '0')} (${topTrickRule?.count ?? 0}回)</b></div>
      </div>

      <div class="nr-top5-box">
        <div class="nr-top5-title">🔥 違反数 TOP 5 ルール</div>
        <div class="nr-top5-row">
          ${top5Rules
            .map(
              (item) => `<span class="nr-top5-chip">RULE ${String(item.rule.id).padStart(2, '0')} (${item.count}回)</span>`
            )
            .join('')}
        </div>
      </div>

      <div class="nr-exposed-list">${ruleCardsHtml}</div>

      <div class="nr-modal-footer">
        <button class="nr-btn-secondary" id="nr-res-lab">📓 RULE LABを見る</button>
        ${snap.seriesFinished ? `<button class="nr-btn-secondary" id="nr-res-lobby">🏠 ロビーへ戻る</button><button class="nr-btn-primary" id="nr-res-replay">▶ もう一度</button>` : `<span>次のラウンドへ自動で進みます</span>`}
      </div>
    `;

    body.querySelector('#nr-res-lab')?.addEventListener('click', () => {
      soundManager.play('click');
      this.ruleLab.open();
    });
    body.querySelector('#nr-res-lobby')?.addEventListener('click', () => {
      soundManager.play('click');
      this.returnToLobby();
    });
    body.querySelector('#nr-res-replay')?.addEventListener('click', () => {
      soundManager.play('click');
      this.startMatchNow();
    });
  }

  private escapeHtml(s: string): string {
    return s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}
