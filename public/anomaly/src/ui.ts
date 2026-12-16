import { ACHIEVEMENTS, ANOMALIES, ANOMALY_MAP, DISASTERS, MAP_INFO } from './data/anomalies';
import { AWAKENING_MAP, getAwakeningCompletionPercent } from './data/awakenings';
import {
  FUSIONS,
  getMasteryLevel,
  getTodayDateKey,
  MASTERY_MILESTONES,
  SUPPORT_ITEMS,
  SUPPORT_MAP,
} from './data/evolution';
import { isTouchDevice } from './platform';
import type {
  BathChoiceState,
  DiceHudStatus,
  DisasterId,
  FighterSnapshot,
  GameMode,
  MapId,
  MiniEventId,
  RoomConfig,
  SaveData,
  ScreenState,
  SupportId,
} from './types';

export type ModalTab =
  | null
  | 'PLAY'
  | 'ANOMALY'
  | 'CODEX'
  | 'RESEARCH_LOG'
  | 'SUPPORT'
  | 'RENTAL'
  | 'ACHIEVEMENTS'
  | 'MASTERY'
  | 'RANKING'
  | 'SETTINGS'
  | 'ROOM';

export interface UiCallbacks {
  onStartMatch: (mode: GameMode, mapId: MapId) => void;
  onOnline: (action: "create"|"join",code:string)=>void;
  onReturnToLobby: () => void;
  onLobbyInteract: () => void;
  onSelectAnomaly: (id: string) => void;
  onSelectSupport: (id: SupportId) => void;
  onRentAnomaly: (id: string) => void;
  onToggleAwakenedForm: (id: string, enabled: boolean) => void;
  onUpdateSettings: () => void;
  onTriggerDisaster: (id: DisasterId) => void;
  onChooseBathTemp: (index: 0 | 1) => void;
  onSpawnWaterPuddle: () => void;
  onTouchInput: (patch: Partial<TouchOutput>) => void;
  onTouchLookDelta: (dx: number, dy: number) => void;
  onClickSfx: () => void;
}

export interface TouchOutput {
  moveX: number;
  moveZ: number;
  jump: boolean;
  dash: boolean;
  ukemi: boolean;
  attack: boolean;
  ability: boolean;
  qSkill: boolean;
}

export class TerminalUI {
  private readonly root: HTMLElement;
  private readonly save: SaveData;
  private readonly room: RoomConfig;
  private readonly cb: UiCallbacks;

  public screen: ScreenState = 'playing';
  public inLobby = true;
  public activeModal: ModalTab = null;
  public anomalySubTab: 'LOADOUT' | 'AWAKENING' = 'LOADOUT';
  public selectedAwakeningId = 'A-001';
  public previewLockedAwakening = false;
  public scoreboardOpen = false;

  private lobbyHudEl!: HTMLElement;
  private lobbyInteractBtnEl!: HTMLButtonElement;
  private hudEl!: HTMLElement;
  private modalEl!: HTMLElement;
  private scoreboardEl!: HTMLElement;
  private touchEl!: HTMLElement;
  private crosshairEl!: HTMLElement;
  private killfeedEl!: HTMLElement;
  private trainingBarEl!: HTMLElement;
  private diceHudPanelEl!: HTMLElement;
  private diceRollCalloutEl!: HTMLElement;
  private bathChoiceBarEl!: HTMLElement;

  private hpFillEl!: HTMLElement;
  private hpTextEl!: HTMLElement;
  private kbTextEl!: HTMLElement;
  private anomalyBadgeEl!: HTMLElement;
  private qCdEl!: HTMLElement;
  private abilityCdEl!: HTMLElement;
  private dashCdEl!: HTMLElement;
  private touchAbilityBtnEl!: HTMLElement;
  private touchQBtnEl!: HTMLElement;
  private bossBarEl!: HTMLElement;
  private bossFillEl!: HTMLElement;
  private bossMetaEl!: HTMLElement;
  private modeTextEl!: HTMLElement;
  private koTextEl!: HTMLElement;
  private streakTextEl!: HTMLElement;
  private aliveTextEl!: HTMLElement;
  private disasterBannerEl!: HTMLElement;
  private awakenedBannerEl!: HTMLElement;
  private toastBannerEl!: HTMLElement;

  private toastTimer = 0;
  private awakenedBannerTimer = 0;
  private diceCalloutTimer = 0;
  public touchActive = false;

  constructor(root: HTMLElement, save: SaveData, room: RoomConfig, cb: UiCallbacks) {
    this.root = root;
    this.save = save;
    this.room = room;
    this.cb = cb;
    this.touchActive = isTouchDevice();
    this.selectedAwakeningId = save.equippedAnomaly;
    this.buildDom();
    this.renderVisibility();
  }

  private buildDom(): void {
    this.root.innerHTML = `
      <div id="lobby-hud">
        <div class="lobby-top">
          <div class="lobby-status-card">
            <div class="mono" style="font-size:10px; letter-spacing:0.18em; color:var(--red);">CONTAINMENT LOBBY // EVOLUTION</div>
            <div id="lobby-equipped-name" style="font-size:16px; font-weight:700; color:var(--white);"></div>
            <div id="lobby-equipped-meta" class="mono" style="font-size:11px; color:var(--text-sub);"></div>
            <div style="display:flex; gap:10px; flex-wrap:wrap; font-size:11px; color:var(--text-sub); margin-top:2px;" class="mono">
              <span id="lobby-map-badge" style="color:#ff8a92;"></span>
              <span id="lobby-unlock-count"></span>
              <span id="lobby-awk-count"></span>
              <span id="lobby-support-badge" style="color:#38bdf8;"></span>
            </div>
          </div>
          <div class="lobby-quick-nav">
            <button class="term-btn primary" data-modal="ROOM">オンライン対戦</button>
            <button class="term-btn" data-modal="PLAY">出撃設定</button>
            <button class="term-btn primary" data-modal="ANOMALY" data-subtab="LOADOUT">装備選択</button>
            <button class="term-btn" data-modal="ANOMALY" data-subtab="AWAKENING" style="border-color:#9b4dff;">異常覚醒</button>
            <button class="term-btn" data-modal="RESEARCH_LOG" style="border-color:#c084fc;">研究ログ</button>
            <button class="term-btn" data-modal="SUPPORT" style="border-color:#38bdf8;">補助装備</button>
            <button class="term-btn" data-modal="RENTAL" style="border-color:#fbbf24;">レンタル</button>
            <button class="term-btn" data-modal="MASTERY">マスタリー</button>
            <button class="term-btn" data-modal="CODEX">図鑑</button>
            <button class="term-btn" data-modal="SETTINGS">設定</button>
          </div>
        </div>

        <div class="lobby-bottom-wrap">
          <button class="term-btn primary hidden" id="lobby-interact-btn"></button>
          <div class="lobby-bottom-bar">
            <span id="lobby-controls-hint" class="mono" style="font-size:11px; color:var(--text-sub);"></span>
            <span id="lobby-player-title" class="mono" style="font-size:11px; color:var(--white);"></span>
          </div>
        </div>
      </div>

      <div class="hud-center-alerts">
        <div id="hud-boss-bar" class="hidden" style="width:100%; background:rgba(12,8,20,0.92); border:1px solid #a855f7; border-left:5px solid #e9d5ff; padding:8px 14px; box-shadow:0 0 26px rgba(168,85,247,0.5);">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:5px;">
            <span style="font-size:14px; font-weight:700; color:#ffffff; letter-spacing:0.08em;">虚無の守護者 // THE VOID WARDEN</span>
            <span id="hud-boss-meta" class="mono" style="font-size:12px; color:#d8b4fe;">PHASE 1 // 600/600</span>
          </div>
          <div class="hp-bar-track" style="height:10px; border-color:rgba(168,85,247,0.6);">
            <div id="hud-boss-fill" class="hp-bar-fill" style="width:100%; background:linear-gradient(90deg, #7e22ce 0%, #c084fc 60%, #ffffff 100%);"></div>
          </div>
        </div>
        <div id="hud-awakened-banner" class="hidden" style="width:100%; background:linear-gradient(90deg, rgba(16,18,24,0.96), rgba(180,18,32,0.94), rgba(16,18,24,0.96)); border:2px solid #ffffff; padding:12px 20px; text-align:center; box-shadow:0 0 36px rgba(230,36,47,0.85);">
          <div class="mono" style="font-size:12px; letter-spacing:0.28em; color:#ffd6d9;">CRITICAL EVOLUTION</div>
          <div style="font-size:24px; font-weight:700; letter-spacing:0.14em; color:#ffffff;">ANOMALY AWAKENED</div>
          <div id="hud-awakened-sub" style="font-size:13px; color:#f0f4f8; margin-top:4px;"></div>
        </div>
        <div id="dice-roll-callout" class="hidden"></div>
        <div id="bath-choice-bar" class="hidden"></div>
        <div id="hud-disaster" class="disaster-banner hidden"></div>
        <div id="hud-toast" class="toast-banner hidden"></div>
      </div>

      <div id="dice-hud-panel" class="hidden"></div>
      <div id="crosshair" class="hidden"></div>
      <div id="killfeed" class="hidden"></div>

      <div id="battle-hud" class="hidden">
        <div class="hud-top">
          <div class="hud-stat-box">
            <div>
              <div class="hud-metric-label">MODE</div>
              <div class="hud-metric-val" id="hud-mode" style="font-size:14px;">FREE BATTLE</div>
            </div>
            <div>
              <div class="hud-metric-label">KO</div>
              <div class="hud-metric-val" id="hud-ko" style="color:var(--red);">0</div>
            </div>
            <div>
              <div class="hud-metric-label">STREAK</div>
              <div class="hud-metric-val" id="hud-streak">0</div>
            </div>
            <div>
              <div class="hud-metric-label">ACTIVE</div>
              <div class="hud-metric-val" id="hud-alive">10</div>
            </div>
          </div>
          <div class="hud-top-right">
            <button class="term-btn" id="hud-btn-anomaly" style="padding:6px 12px; font-size:12px;">異常物品 / 覚醒</button>
            <button class="term-btn" id="hud-btn-score" style="padding:6px 12px; font-size:12px;">戦況 [TAB]</button>
            <button class="term-btn primary" id="hud-btn-menu" style="padding:6px 12px; font-size:12px;">ロビーへ戻る</button>
          </div>
        </div>

        <div class="hud-bottom">
          <div class="hud-combat-dock">
            <div class="hp-row">
              <span class="mono" style="font-size:12px; color:var(--text-sub); min-width:74px;" id="hud-hp-text">HP 100/100</span>
              <div class="hp-bar-track"><div class="hp-bar-fill" id="hud-hp-fill" style="width:100%;"></div></div>
              <span class="mono" style="font-size:12px; color:#ffb84d; min-width:84px; text-align:right;" id="hud-kb-text">吹飛率 100%</span>
            </div>
            <div class="dock-meta-row">
              <div id="hud-anomaly-badge" style="font-size:14px; font-weight:700;"></div>
              <div style="display:flex; gap:6px; flex-wrap:wrap;">
                <div class="cd-pill ready hidden" id="hud-q-cd">スキル [Q]: READY</div>
                <div class="cd-pill ready" id="hud-ability-cd">能力 [E]: READY</div>
                <div class="cd-pill ready" id="hud-dash-cd">疾走 [SHIFT]: READY</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div id="training-bar" class="training-bar hidden">
        <div class="term-panel" style="padding:8px 10px; display:flex; flex-direction:column; gap:6px; max-width:210px;">
          <div class="mono" style="font-size:11px; color:var(--red);">TRAINING TERMINAL</div>
          <div style="font-size:10px; color:var(--text-sub);">※ 覚醒クエスト進行不可</div>
          <button class="term-btn" id="tr-btn-swap" style="min-height:32px; padding:4px 10px; font-size:12px;">異常物品 / 覚醒切替</button>
          <button class="term-btn" id="tr-btn-disaster" style="min-height:32px; padding:4px 10px; font-size:12px;">異常災害テスト発動</button>
          <button class="term-btn" id="tr-btn-puddle" style="min-height:32px; padding:4px 10px; font-size:12px; border-color:#38bdf8;">水たまり生成 (融合)</button>
        </div>
      </div>

      <div id="touch-controls" class="hidden">
        <div class="touch-joystick-zone" id="touch-joy">
          <div class="touch-joystick-knob" id="touch-joy-knob"></div>
        </div>
        <div class="touch-look-zone" id="touch-look"></div>
        <div class="touch-buttons-cluster">
          <button class="touch-action-btn accent-purple hidden" id="tbtn-q">スキル\n[Q]</button>
          <button class="touch-action-btn" id="tbtn-ukemi">受け身</button>
          <button class="touch-action-btn" id="tbtn-jump">跳躍</button>
          <button class="touch-action-btn" id="tbtn-ability">能力\n[E]</button>
          <button class="touch-action-btn" id="tbtn-dash">疾走</button>
          <button class="touch-action-btn primary" id="tbtn-attack">通常\n攻撃</button>
        </div>
      </div>

      <div id="scoreboard-overlay" class="modal-backdrop hidden" style="pointer-events:none;">
        <div class="term-panel modal-window" style="max-width:780px;">
          <div class="modal-header">
            <div class="modal-title"><span class="accent-bar"></span>戦況スコアボード</div>
            <span class="mono" style="font-size:12px; color:var(--text-sub);">TABキーで切替</span>
          </div>
          <div class="modal-body" id="scoreboard-body"></div>
        </div>
      </div>

      <div id="modal-container" class="modal-backdrop hidden"></div>
    `;

    this.lobbyHudEl = this.root.querySelector('#lobby-hud')!;
    this.lobbyInteractBtnEl = this.root.querySelector('#lobby-interact-btn') as HTMLButtonElement;
    this.hudEl = this.root.querySelector('#battle-hud')!;
    this.modalEl = this.root.querySelector('#modal-container')!;
    this.scoreboardEl = this.root.querySelector('#scoreboard-overlay')!;
    this.touchEl = this.root.querySelector('#touch-controls')!;
    this.crosshairEl = this.root.querySelector('#crosshair')!;
    this.killfeedEl = this.root.querySelector('#killfeed')!;
    this.trainingBarEl = this.root.querySelector('#training-bar')!;
    this.diceHudPanelEl = this.root.querySelector('#dice-hud-panel')!;
    this.diceRollCalloutEl = this.root.querySelector('#dice-roll-callout')!;
    this.bathChoiceBarEl = this.root.querySelector('#bath-choice-bar')!;

    this.hpFillEl = this.root.querySelector('#hud-hp-fill')!;
    this.hpTextEl = this.root.querySelector('#hud-hp-text')!;
    this.kbTextEl = this.root.querySelector('#hud-kb-text')!;
    this.anomalyBadgeEl = this.root.querySelector('#hud-anomaly-badge')!;
    this.qCdEl = this.root.querySelector('#hud-q-cd')!;
    this.abilityCdEl = this.root.querySelector('#hud-ability-cd')!;
    this.dashCdEl = this.root.querySelector('#hud-dash-cd')!;
    this.touchAbilityBtnEl = this.root.querySelector('#tbtn-ability')!;
    this.touchQBtnEl = this.root.querySelector('#tbtn-q')!;
    this.bossBarEl = this.root.querySelector('#hud-boss-bar')!;
    this.bossFillEl = this.root.querySelector('#hud-boss-fill')!;
    this.bossMetaEl = this.root.querySelector('#hud-boss-meta')!;
    this.modeTextEl = this.root.querySelector('#hud-mode')!;
    this.koTextEl = this.root.querySelector('#hud-ko')!;
    this.streakTextEl = this.root.querySelector('#hud-streak')!;
    this.aliveTextEl = this.root.querySelector('#hud-alive')!;
    this.disasterBannerEl = this.root.querySelector('#hud-disaster')!;
    this.awakenedBannerEl = this.root.querySelector('#hud-awakened-banner')!;
    this.toastBannerEl = this.root.querySelector('#hud-toast')!;

    this.root.querySelectorAll<HTMLButtonElement>('[data-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.cb.onClickSfx();
        const sub = btn.dataset.subtab as 'LOADOUT' | 'AWAKENING' | undefined;
        if (sub) this.anomalySubTab = sub;
        this.openModal(btn.dataset.modal as ModalTab);
      });
    });

    this.lobbyInteractBtnEl.addEventListener('click', () => {
      this.cb.onClickSfx();
      this.cb.onLobbyInteract();
    });

    this.root.querySelector('#hud-btn-anomaly')!.addEventListener('click', () => {
      this.cb.onClickSfx();
      this.openModal('ANOMALY');
    });
    this.root.querySelector('#hud-btn-score')!.addEventListener('click', () => {
      this.cb.onClickSfx();
      this.scoreboardOpen = !this.scoreboardOpen;
      this.scoreboardEl.classList.toggle('hidden', !this.scoreboardOpen);
    });
    this.root.querySelector('#hud-btn-menu')!.addEventListener('click', () => {
      this.cb.onClickSfx();
      this.cb.onReturnToLobby();
    });

    this.root.querySelector('#tr-btn-swap')!.addEventListener('click', () => {
      this.cb.onClickSfx();
      this.openModal('ANOMALY');
    });
    this.root.querySelector('#tr-btn-disaster')!.addEventListener('click', () => {
      this.cb.onClickSfx();
      const pick = DISASTERS[Math.floor(Math.random() * DISASTERS.length)];
      this.cb.onTriggerDisaster(pick.id);
    });
    this.root.querySelector('#tr-btn-puddle')!.addEventListener('click', () => {
      this.cb.onClickSfx();
      this.cb.onSpawnWaterPuddle();
    });

    this.setupTouchHandlers();
    this.refreshTitleCard();
  }

  private setupTouchHandlers(): void {
    // Robust iPad / iOS Safari anti-zoom & anti-selection guards
    document.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('dblclick', (e) => e.preventDefault());
    document.addEventListener('selectstart', (e) => {
      const target = e.target as HTMLElement | null;
      if (target && target.tagName === 'INPUT') return;
      e.preventDefault();
    });
    const preventGesture = (e: Event) => e.preventDefault();
    document.addEventListener('gesturestart', preventGesture, { passive: false });
    document.addEventListener('gesturechange', preventGesture, { passive: false });
    document.addEventListener('gestureend', preventGesture, { passive: false });

    document.addEventListener(
      'touchstart',
      (e: TouchEvent) => {
        if (!this.touchActive) {
          this.touchActive = true;
          this.renderVisibility();
        }
        if (e.touches.length > 1) {
          e.preventDefault();
        }
      },
      { passive: false }
    );
    document.addEventListener(
      'touchmove',
      (e: TouchEvent) => {
        if (e.touches.length > 1) {
          e.preventDefault();
        }
      },
      { passive: false }
    );

    let lastTouchEnd = 0;
    document.addEventListener(
      'touchend',
      (e: TouchEvent) => {
        const now = Date.now();
        const target = e.target as HTMLElement | null;
        const inModalScroll = Boolean(target?.closest('.modal-body'));
        if (!inModalScroll && now - lastTouchEnd <= 350) {
          e.preventDefault();
        }
        lastTouchEnd = now;
      },
      { passive: false }
    );

    const joyZone = this.root.querySelector('#touch-joy') as HTMLElement;
    const joyKnob = this.root.querySelector('#touch-joy-knob') as HTMLElement;
    let joyPointerId: number | null = null;
    const maxR = 44;

    const updateJoy = (clientX: number, clientY: number) => {
      const rect = joyZone.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
      this.cb.onTouchInput({ moveX: dx / maxR, moveZ: -dy / maxR });
    };

    joyZone.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.touchActive = true;
      joyPointerId = e.pointerId;
      try { joyZone.setPointerCapture(e.pointerId); } catch { /* synthetic pointer */ }
      updateJoy(e.clientX, e.clientY);
    });
    joyZone.addEventListener('pointermove', (e) => {
      if (e.pointerId !== joyPointerId) return;
      e.preventDefault();
      updateJoy(e.clientX, e.clientY);
    });
    const resetJoy = (e: PointerEvent) => {
      if (e.pointerId !== joyPointerId) return;
      joyPointerId = null;
      joyKnob.style.transform = 'translate(0px, 0px)';
      this.cb.onTouchInput({ moveX: 0, moveZ: 0 });
    };
    joyZone.addEventListener('pointerup', resetJoy);
    joyZone.addEventListener('pointercancel', resetJoy);

    const lookZone = this.root.querySelector('#touch-look') as HTMLElement;
    let lookPointerId: number | null = null;
    let lastX = 0;
    let lastY = 0;
    lookZone.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.touchActive = true;
      lookPointerId = e.pointerId;
      lastX = e.clientX;
      lastY = e.clientY;
      try { lookZone.setPointerCapture(e.pointerId); } catch { /* synthetic pointer */ }
    });
    lookZone.addEventListener('pointermove', (e) => {
      if (e.pointerId !== lookPointerId) return;
      e.preventDefault();
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      this.cb.onTouchLookDelta(dx, dy);
    });
    const endLook = (e: PointerEvent) => {
      if (e.pointerId === lookPointerId) lookPointerId = null;
    };
    lookZone.addEventListener('pointerup', endLook);
    lookZone.addEventListener('pointercancel', endLook);

    const bindBtn = (id: string, key: keyof TouchOutput) => {
      const btn = this.root.querySelector(id) as HTMLElement;
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        this.cb.onTouchInput({ [key]: true });
      });
      const up = (e: PointerEvent) => {
        e.preventDefault();
        this.cb.onTouchInput({ [key]: false });
      };
      btn.addEventListener('pointerup', up);
      btn.addEventListener('pointercancel', up);
    };
    bindBtn('#tbtn-attack', 'attack');
    bindBtn('#tbtn-ability', 'ability');
    bindBtn('#tbtn-q', 'qSkill');
    bindBtn('#tbtn-jump', 'jump');
    bindBtn('#tbtn-dash', 'dash');
    bindBtn('#tbtn-ukemi', 'ukemi');
  }

  public setScreen(screen: ScreenState): void {
    this.screen = screen;
    if (screen === 'playing') {
      this.activeModal = null;
      this.scoreboardOpen = false;
    }
    this.refreshTitleCard();
    this.renderVisibility();
  }

  public setLobbyMode(inLobby: boolean): void {
    this.inLobby = inLobby;
    this.screen = 'playing';
    this.activeModal = null;
    this.scoreboardOpen = false;
    if (!inLobby) {
      this.setLobbyPrompt(null);
    }
    this.refreshTitleCard();
    this.renderVisibility();
  }

  public setLobbyPrompt(label: string | null, accentHex = '#e6242f'): void {
    if (!label || !this.inLobby) {
      this.lobbyInteractBtnEl.classList.add('hidden');
      return;
    }
    this.lobbyInteractBtnEl.textContent = label;
    this.lobbyInteractBtnEl.style.borderColor = accentHex;
    this.lobbyInteractBtnEl.style.background = accentHex === '#b366ff'
      ? 'rgba(155, 77, 255, 0.88)'
      : 'var(--red)';
    this.lobbyInteractBtnEl.classList.remove('hidden');
  }

  public refreshTitleCard(): void {
    const def = ANOMALY_MAP[this.save.equippedAnomaly] || ANOMALIES[0];
    const isAwk = this.save.awakenedAnomalies.includes(def.id) && Boolean(this.save.awakenedFormEnabled[def.id]);
    const awk = AWAKENING_MAP[def.id];
    const nameEl = this.root.querySelector('#lobby-equipped-name');
    const metaEl = this.root.querySelector('#lobby-equipped-meta');
    const mapEl = this.root.querySelector('#lobby-map-badge');
    const titleEl = this.root.querySelector('#lobby-player-title');
    const unlockEl = this.root.querySelector('#lobby-unlock-count');
    const awkEl = this.root.querySelector('#lobby-awk-count');
    const hintEl = this.root.querySelector('#lobby-controls-hint');

    if (nameEl) {
      nameEl.textContent = isAwk && awk ? `${def.code} [覚醒] ${awk.awakenedName}` : `${def.code} ${def.name}`;
    }
    if (metaEl) {
      metaEl.textContent = isAwk && awk
        ? `覚醒能力: ${awk.awakenedAbilityName}`
        : `危険度: ${def.risk} // 能力: ${def.abilityName}`;
    }
    if (mapEl) {
      const mInfo = MAP_INFO[this.room.mapId];
      mapEl.textContent = `出撃MAP: ${mInfo.code.split('//')[1]?.trim() ?? mInfo.name}`;
    }
    if (titleEl) titleEl.textContent = `称号: ${this.save.equippedTitle} // 累計KO: ${this.save.totalKills}`;
    if (unlockEl) unlockEl.textContent = `解放: ${this.save.unlockedAnomalies.length}/${ANOMALIES.length}`;
    if (awkEl) awkEl.textContent = `覚醒: ${this.save.awakenedAnomalies.length}/${ANOMALIES.length}`;
    const supEl = this.root.querySelector('#lobby-support-badge');
    if (supEl) {
      const sDef = SUPPORT_MAP[this.save.equippedSupport] ?? SUPPORT_ITEMS[0];
      supEl.textContent = `補助: ${sDef.name}`;
    }
    if (hintEl) {
      hintEl.textContent = this.touchActive
        ? '左スティック移動 / 右ドラッグ視点 / 外周ポッドに近づいて装備 / 奥のゲートから出撃'
        : 'WASD移動 / ドラッグ視点 / Space跳躍 / Shift疾走 / 外周ポッドで装備 / 端末前で[E] / 奥のゲートで出撃';
    }
  }

  public renderVisibility(): void {
    const isPlaying = this.screen === 'playing';
    const isBattle = isPlaying && !this.inLobby;
    const hasModal = this.activeModal !== null;
    this.lobbyHudEl.classList.toggle('hidden', !isPlaying || !this.inLobby || hasModal);
    this.hudEl.classList.toggle('hidden', !isBattle || hasModal);
    this.crosshairEl.classList.toggle('hidden', !isBattle || hasModal);
    this.killfeedEl.classList.toggle('hidden', !isBattle || hasModal);
    this.trainingBarEl.classList.toggle('hidden', !isBattle || this.room.mode !== 'TRAINING' || hasModal);
    this.touchEl.classList.toggle('hidden', !isPlaying || !this.touchActive || hasModal);
    this.modalEl.classList.toggle('hidden', !hasModal);
    this.scoreboardEl.classList.toggle('hidden', !isBattle || !this.scoreboardOpen || hasModal);
    if (!isBattle || hasModal) {
      this.diceHudPanelEl.classList.add('hidden');
      this.bathChoiceBarEl.classList.add('hidden');
    }
  }

  public openModal(tab: ModalTab): void {
    this.activeModal = tab;
    if (tab === null) {
      this.modalEl.innerHTML = '';
      this.renderVisibility();
      return;
    }
    if (tab === 'ANOMALY') {
      this.selectedAwakeningId = this.save.equippedAnomaly;
    }
    this.renderModalContent(tab);
    this.renderVisibility();
  }

  private renderModalContent(tab: Exclude<ModalTab, null>): void {
    const titles: Record<Exclude<ModalTab, null>, string> = {
      PLAY: '出撃設定 // モード & マップ選択',
      ANOMALY: '異常物品 & 異常覚醒 // LOADOUT & AWAKENING',
      CODEX: '異常物品収容図鑑 // ANOMALY CODEX',
      RESEARCH_LOG: '異常研究ログ // ANOMALY RESEARCH LOG',
      SUPPORT: '補助異常物品 // SUPPORT ANOMALIES',
      RENTAL: '異常物品レンタル // DAILY RENTAL (5分)',
      ACHIEVEMENTS: '収容実績 & 称号 // ACHIEVEMENTS',
      MASTERY: '異常物品マスタリー // MASTERY LV.100',
      RANKING: '研究施設ランキング // RANKING',
      SETTINGS: 'システム端末設定 // SETTINGS',
      ROOM: 'オンラインルーム // ONLINE BATTLE',
    };

    let bodyHtml = '';

    if (tab === 'PLAY') {
      const modes: Array<{ id: GameMode; label: string; desc: string }> = [
        { id: 'FREE_BATTLE', label: 'FREE BATTLE (メイン)', desc: '時間制限なし・無限リスポーン・異常災害あり。覚醒クエスト進行対象。' },
        { id: 'TRAINING', label: 'TRAINING (検証用)', desc: '異常物品・相互作用・異常災害を自由に検証。覚醒クエストは進行しません。' },
      ];
      const maps: MapId[] = ['CONTAINMENT_FACILITY', 'VOID_ISLANDS', 'REVERSE_CITY'];
      bodyHtml = `
        <div style="display:grid; gap:16px;">
          <div>
            <div class="hud-metric-label" style="margin-bottom:8px;">GAME MODE (ローカルCPU対戦)</div>
            <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(260px,1fr)); gap:10px;">
              ${modes.map((m) => `
                <div class="anomaly-card ${this.room.mode === m.id ? 'selected' : ''}" data-pick-mode="${m.id}">
                  <div style="font-size:16px; font-weight:700;">${m.label}</div>
                  <div style="font-size:12px; color:var(--text-sub);">${m.desc}</div>
                </div>
              `).join('')}
            </div>
          </div>
          <div>
            <div class="hud-metric-label" style="margin-bottom:8px;">ARENA MAP</div>
            <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); gap:10px;">
              ${maps.map((mid) => `
                <div class="anomaly-card ${this.room.mapId === mid ? 'selected' : ''}" data-pick-map="${mid}">
                  <div class="mono" style="font-size:11px; color:var(--red);">${MAP_INFO[mid].code}</div>
                  <div style="font-size:16px; font-weight:700;">${MAP_INFO[mid].name}</div>
                  <div style="font-size:12px; color:var(--text-sub);">${MAP_INFO[mid].desc}</div>
                </div>
              `).join('')}
            </div>
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; border-top:1px solid var(--border-dim); padding-top:12px;">
            <div class="mono" style="font-size:12px; color:var(--text-sub);">
              ローカルCPU対戦枠: 最大${this.save.settings.maxPlayers}名 / CPU補充: ${this.save.settings.cpuFill ? 'ON' : 'OFF'}
            </div>
            <button class="term-btn primary" id="modal-launch-match">この設定で出撃する</button>
          </div>
        </div>
      `;
    } else if (tab === 'ANOMALY') {
      const subBar = `
        <div style="display:flex; gap:8px; margin-bottom:14px; border-bottom:1px solid var(--border-dim); padding-bottom:10px;">
          <button class="term-btn ${this.anomalySubTab === 'LOADOUT' ? 'primary' : ''}" id="subtab-loadout">通常一覧 / LOADOUT</button>
          <button class="term-btn ${this.anomalySubTab === 'AWAKENING' ? 'primary' : ''}" id="subtab-awakening">AWAKENING // 異常覚醒</button>
        </div>
      `;

      if (this.anomalySubTab === 'LOADOUT') {
        bodyHtml = subBar + `
          <div style="margin-bottom:10px; font-size:12px; color:var(--text-sub);">
            装備したい異常物品を選択してください（通常20種＋隠し5種）。覚醒済みの異常物品は AWAKENING タブで通常形態・覚醒形態を切替できます。
          </div>
          <div class="anomaly-grid">
            ${ANOMALIES.map((a) => {
              const unlocked = this.save.unlockedAnomalies.includes(a.id);
              const awakened = this.save.awakenedAnomalies.includes(a.id);
              const awkActive = awakened && Boolean(this.save.awakenedFormEnabled[a.id]);
              const awkDef = AWAKENING_MAP[a.id];
              const selected = this.save.equippedAnomaly === a.id;
              const title = unlocked ? (awkActive && awkDef ? `[覚醒] ${awkDef.awakenedName}` : a.name) : 'UNKNOWN';
              const desc = unlocked
                ? (awkActive && awkDef ? `${awkDef.awakenedAbilityName}：${awkDef.awakenedAbilityDesc}` : `${a.abilityName}：${a.abilityDesc}`)
                : `未発見の異常物品 // 解放条件：${a.unlockDesc}`;
              return `
                <div class="anomaly-card ${selected ? 'selected' : ''} ${unlocked ? '' : 'locked'}" data-equip="${unlocked ? a.id : ''}">
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                    <span class="mono" style="font-size:11px; color:var(--text-sub);">${a.code} ${awakened ? '// AWAKENED' : ''}</span>
                    <span class="risk-tag risk-${unlocked ? a.risk : 'UNKNOWN'}">${unlocked ? a.risk : 'UNKNOWN'}</span>
                  </div>
                  <div style="font-size:16px; font-weight:700; color:${awkActive ? '#ff5b64' : 'var(--white)'};">${title}</div>
                  <div style="font-size:12px; color:var(--text-sub); line-height:1.45;">${desc}</div>
                  ${unlocked ? `<div class="mono" style="font-size:11px; color:#d0d8e2; margin-top:auto;">覚醒達成率: ${getAwakeningCompletionPercent(a.id, this.save)}%</div>` : ''}
                </div>
              `;
            }).join('')}
          </div>
        `;
      } else {
        // AWAKENING TAB
        const curA = ANOMALY_MAP[this.selectedAwakeningId] || ANOMALIES[0];
        const unlocked = this.save.unlockedAnomalies.includes(curA.id);
        const awakened = this.save.awakenedAnomalies.includes(curA.id);
        const awkEnabled = awakened && Boolean(this.save.awakenedFormEnabled[curA.id]);
        const awkDef = AWAKENING_MAP[curA.id];
        const pct = getAwakeningCompletionPercent(curA.id, this.save);

        bodyHtml = subBar + `
          <div style="font-size:11px; color:var(--text-sub); margin-bottom:10px;" class="mono">
            ※ 覚醒クエストは FREE BATTLE（ローカルCPU対戦）で進行します。TRAINING では進行しません。異常物品の解放条件と覚醒クエストは別管理です。
          </div>
          <div style="display:grid; grid-template-columns:minmax(220px, 270px) 1fr; gap:14px;">
            <div style="display:flex; flex-direction:column; gap:6px; max-height:460px; overflow-y:auto; padding-right:4px;">
              ${ANOMALIES.map((a) => {
                const isUnl = this.save.unlockedAnomalies.includes(a.id);
                const isAwk = this.save.awakenedAnomalies.includes(a.id);
                const p = getAwakeningCompletionPercent(a.id, this.save);
                return `
                  <button class="term-btn ${this.selectedAwakeningId === a.id ? 'active' : ''}" data-awk-pick="${a.id}" style="justify-content:space-between; width:100%; padding:8px 10px; font-size:12px;">
                    <span>${a.code} ${isUnl ? a.name : 'UNKNOWN'}</span>
                    <span class="mono" style="color:${isAwk ? '#ff4752' : 'var(--text-sub)'};">${isAwk ? '覚醒済' : `${p}%`}</span>
                  </button>
                `;
              }).join('')}
            </div>

            <div class="anomaly-card" style="gap:12px;">
              ${!unlocked ? `
                <div style="font-size:18px; font-weight:700;">${curA.code} // UNKNOWN</div>
                <div style="font-size:13px; color:var(--text-sub);">この隠し異常物品は未解放です。まず本体を解放してください。</div>
                <div class="anomaly-card" style="border-left:3px solid #e280ff;">
                  <div class="mono" style="font-size:11px; color:#e280ff;">異常物品 解放条件</div>
                  <div style="font-size:13px;">${curA.unlockDesc}</div>
                </div>
              ` : `
                <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:10px;">
                  <div>
                    <div class="mono" style="font-size:11px; color:var(--red);">${curA.code} ${curA.name} -> AWAKENING</div>
                    <div style="font-size:22px; font-weight:700; color:${awkDef.auraHex};">${awkDef.awakenedName}</div>
                  </div>
                  <div style="display:flex; gap:8px; flex-wrap:wrap;">
                    ${awakened ? `
                      <button class="term-btn ${!awkEnabled ? 'active' : ''}" id="awk-form-normal">通常形態</button>
                      <button class="term-btn ${awkEnabled ? 'primary' : ''}" id="awk-form-awakened">覚醒形態</button>
                    ` : `
                      <button class="term-btn ${this.previewLockedAwakening ? 'active' : ''}" id="awk-preview-btn">
                        ${this.previewLockedAwakening ? 'プレビュー表示中' : '覚醒プレビュー'}
                      </button>
                    `}
                  </div>
                </div>

                <div>
                  <div style="display:flex; justify-content:space-between; font-size:12px; margin-bottom:4px;" class="mono">
                    <span>覚醒達成率</span>
                    <span style="color:${awakened ? '#ff4752' : 'var(--white)'};">${pct}% ${awakened ? '// AWAKENED' : ''}</span>
                  </div>
                  <div class="hp-bar-track" style="height:10px;">
                    <div class="hp-bar-fill" style="width:${pct}%; background:${awkDef.auraHex};"></div>
                  </div>
                </div>

                <div class="anomaly-card" style="border-left:3px solid ${awkDef.auraHex}; background:rgba(255,255,255,0.03);">
                  <div class="mono" style="font-size:11px; color:${awkDef.auraHex};">
                    ${awakened || this.previewLockedAwakening ? `覚醒固有能力 // ${awkDef.awakenedAbilityName} (CT ${awkDef.cooldown}s)` : '覚醒固有能力 (プレビューボタンで確認可能)'}
                  </div>
                  <div style="font-size:13px; line-height:1.5;">
                    ${awakened || this.previewLockedAwakening ? awkDef.awakenedAbilityDesc : '全覚醒クエスト達成で新たな戦闘スタイルが解放されます。'}
                  </div>
                  ${awakened || this.previewLockedAwakening ? `<div style="font-size:11px; color:var(--text-sub); margin-top:4px;">覚醒外見: ${awkDef.appearanceDesc}</div>` : ''}
                </div>

                <div>
                  <div class="hud-metric-label" style="margin-bottom:6px;">AWAKENING QUESTS (全達成で永続解放)</div>
                  <div style="display:grid; gap:8px;">
                    ${awkDef.quests.map((q) => {
                      const cur = Math.min(q.target, this.save.questProgress[q.id] ?? 0);
                      const done = awakened || cur >= q.target;
                      return `
                        <div style="background:rgba(12,15,20,0.75); border:1px solid ${done ? 'var(--red)' : 'var(--border-dim)'}; padding:8px 10px;">
                          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                            <span style="font-size:13px;"><span class="risk-tag risk-IRREGULAR" style="margin-right:6px;">${q.category}</span>${q.label}</span>
                            <span class="mono" style="font-size:12px; color:${done ? '#ff5b64' : 'var(--text-sub)'};">${done ? '[達成済]' : `${cur} / ${q.target}`}</span>
                          </div>
                        </div>
                      `;
                    }).join('')}
                  </div>
                </div>
              `}
            </div>
          </div>
        `;
      }
    } else if (tab === 'CODEX') {
      bodyHtml = `
        <div style="margin-bottom:10px; font-size:12px; color:var(--text-sub);">
          収容確認済み: ${this.save.unlockedAnomalies.length} / ${ANOMALIES.length} // 覚醒済み: ${this.save.awakenedAnomalies.length} / ${ANOMALIES.length}
        </div>
        <div class="anomaly-grid">
          ${ANOMALIES.map((a) => {
            const unlocked = this.save.unlockedAnomalies.includes(a.id);
            const awakened = this.save.awakenedAnomalies.includes(a.id);
            const awk = AWAKENING_MAP[a.id];
            return `
              <div class="anomaly-card ${unlocked ? '' : 'locked'}">
                <div style="display:flex; justify-content:space-between;">
                  <span class="mono" style="font-size:11px; color:var(--red);">${a.code}</span>
                  <span class="risk-tag risk-${unlocked ? a.risk : 'UNKNOWN'}">${unlocked ? a.risk : 'UNKNOWN'}</span>
                </div>
                <div style="font-size:16px; font-weight:700;">${unlocked ? a.name : 'UNKNOWN'}</div>
                ${unlocked ? `
                  <div style="font-size:12px; color:var(--text-main);">${a.description}</div>
                  <div style="font-size:11px; color:var(--text-sub);">外見: ${a.appearance}</div>
                  <div style="font-size:11px; color:var(--text-sub);">通常: ${a.normalAttackName} / 能力: ${a.abilityName}</div>
                  <div style="font-size:11px; color:#ffb84d;">副作用: ${a.demerit}</div>
                  ${awakened && awk ? `<div style="font-size:11px; color:${awk.auraHex}; border-top:1px solid var(--border-dim); padding-top:4px;">覚醒形態: ${awk.awakenedName} (${awk.awakenedAbilityName})</div>` : ''}
                ` : `
                  <div style="font-size:12px; color:var(--text-sub);">データ未解析。特定の異常条件を満たすことで収容記録が解放されます。</div>
                  <div style="font-size:11px; color:#e280ff;">解放条件: ${a.unlockDesc}</div>
                `}
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else if (tab === 'RESEARCH_LOG') {
      const discovered = this.save.discoveredFusions;
      bodyHtml = `
        <div style="margin-bottom:12px; font-size:12px; color:var(--text-sub);" class="mono">
          異常融合 発見記録: ${discovered.length} / ${FUSIONS.length} // 組み合わせによる異常現象を永続記録します。
        </div>
        <div style="display:grid; gap:10px;">
          ${FUSIONS.map((f) => {
            const found = discovered.includes(f.id);
            return `
              <div class="anomaly-card ${found ? 'selected' : 'locked'}" style="border-left:4px solid ${found ? '#c084fc' : 'var(--border-dim)'};">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                  <span class="mono" style="font-size:11px; color:${found ? '#c084fc' : 'var(--text-sub)'};">${f.code} // ${found ? 'DISCOVERED' : 'UNDISCOVERED'}</span>
                  <span class="mono" style="font-size:11px; color:var(--text-sub);">${found ? f.formula : '??? × ???'}</span>
                </div>
                <div style="font-size:16px; font-weight:700; color:${found ? '#ffffff' : 'var(--text-sub)'};">${found ? f.name : '未発見の異常融合'}</div>
                <div style="font-size:12px; color:var(--text-main); line-height:1.45;">${found ? f.effectDesc : `研究ヒント: ${f.hint}`}</div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else if (tab === 'SUPPORT') {
      bodyHtml = `
        <div style="margin-bottom:12px; font-size:12px; color:var(--text-sub);">
          補助異常物品を1つ装備できます（全6種）。戦場での生存・復帰・索敵・研究効率を補助します。
        </div>
        <div class="anomaly-grid">
          ${SUPPORT_ITEMS.map((s) => {
            const equipped = this.save.equippedSupport === s.id;
            return `
              <div class="anomaly-card ${equipped ? 'selected' : ''}" data-pick-support="${s.id}">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                  <span class="mono" style="font-size:11px; color:#38bdf8;">${s.code}</span>
                  <span class="mono" style="font-size:11px; color:${equipped ? '#34d399' : 'var(--text-sub)'};">${equipped ? '[装備中]' : '選択可'}</span>
                </div>
                <div style="font-size:16px; font-weight:700;">${s.name}</div>
                <div style="font-size:12px; color:var(--text-main);">${s.desc}</div>
                <div class="mono" style="font-size:11px; color:var(--text-sub); margin-top:auto;">${s.detail}</div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else if (tab === 'RENTAL') {
      const today = getTodayDateKey();
      const activeRental = this.save.rental.dateKey === today && this.save.rental.anomalyId ? this.save.rental : null;
      const rentable = ANOMALIES.filter((a) => !a.isHidden);
      bodyHtml = `
        <div class="anomaly-card" style="margin-bottom:12px; border-left:3px solid #fbbf24;">
          <div style="font-size:14px; font-weight:700;">異常物品デイリーレンタル（1日1種・5分間）</div>
          <div style="font-size:12px; color:var(--text-sub); line-height:1.5;">
            通常異常物品を1日1種、戦場滞在時間5分間（300秒）レンタル試用できます。ロビー待機中は時間が減少しません。隠し異常物品はレンタル対象外です。
          </div>
          <div class="mono" style="font-size:12px; color:#fbbf24; margin-top:4px;">
            ${
              activeRental
                ? `本日のレンタル: ${ANOMALY_MAP[activeRental.anomalyId!]?.name ?? activeRental.anomalyId} // 残り戦場時間 ${Math.ceil(activeRental.remainingSec)}秒`
                : '本日のレンタル枠: 利用可能 (0/1)'
            }
          </div>
        </div>
        <div class="anomaly-grid">
          ${rentable.map((a) => {
            const isRented = activeRental?.anomalyId === a.id && activeRental.remainingSec > 0;
            const disabled = Boolean(activeRental);
            return `
              <div class="anomaly-card ${isRented ? 'selected' : ''}">
                <div style="display:flex; justify-content:space-between;">
                  <span class="mono" style="font-size:11px; color:var(--text-sub);">${a.code}</span>
                  <span class="risk-tag risk-${a.risk}">${a.risk}</span>
                </div>
                <div style="font-size:15px; font-weight:700;">${a.name}</div>
                <div style="font-size:11px; color:var(--text-sub);">${a.abilityName}</div>
                <button class="term-btn ${isRented ? 'primary' : ''}" data-rent-id="${a.id}" ${disabled && !isRented ? 'disabled style="opacity:0.45; cursor:not-allowed;"' : ''} style="margin-top:auto; min-height:32px; font-size:12px;">
                  ${isRented ? 'レンタル装備中' : disabled ? '本日枠使用済' : '5分間レンタル'}
                </button>
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else if (tab === 'ACHIEVEMENTS') {
      bodyHtml = `
        <div style="display:grid; gap:10px;">
          ${ACHIEVEMENTS.map((ac) => {
            const done = this.save.achievements.includes(ac.id);
            const activeTitle = this.save.equippedTitle === ac.rewardTitle;
            return `
              <div class="anomaly-card ${done ? 'selected' : 'locked'}" style="flex-direction:row; justify-content:space-between; align-items:center;">
                <div>
                  <div style="font-size:15px; font-weight:700;">${ac.title} ${done ? '[達成済]' : '[未達成]'}</div>
                  <div style="font-size:12px; color:var(--text-sub);">${ac.description} // 報酬称号: ${ac.rewardTitle}</div>
                </div>
                ${done ? `<button class="term-btn ${activeTitle ? 'primary' : ''}" data-set-title="${ac.rewardTitle}">${activeTitle ? '装備中' : '称号を装備'}</button>` : ''}
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else if (tab === 'MASTERY') {
      bodyHtml = `
        <div class="anomaly-card" style="margin-bottom:12px; border-left:3px solid #34d399;">
          <div style="font-size:13px; font-weight:700;">異常物品マスタリー（全物品 LV.100対応 / ステータス強化なし）</div>
          <div class="mono" style="font-size:11px; color:var(--text-sub); margin-top:4px;">
            マイルストーン報酬: ${MASTERY_MILESTONES.map((m) => `LV.${m.level}[${m.rewardName}]`).join(' / ')}
          </div>
        </div>
        <table class="term-table">
          <thead><tr><th>管理番号</th><th>名称</th><th>使用</th><th>撃破</th><th>覚醒</th><th>マスタリー</th><th>到達報酬</th></tr></thead>
          <tbody>
            ${ANOMALIES.filter((a) => this.save.unlockedAnomalies.includes(a.id)).map((a) => {
              const uses = this.save.anomalyUses[a.id] ?? 0;
              const kills = this.save.anomalyKills[a.id] ?? 0;
              const xp = this.save.anomalyXp[a.id] ?? (uses * 10 + kills * 25);
              const { level, currentXp, nextXp } = getMasteryLevel(xp);
              const isAwk = this.save.awakenedAnomalies.includes(a.id);
              const unlockedRewards = MASTERY_MILESTONES.filter((m) => level >= m.level).map((m) => `LV.${m.level}`).join(', ') || '-';
              return `<tr>
                <td class="mono">${a.code}</td>
                <td>${a.name}</td>
                <td class="mono">${uses}</td>
                <td class="mono">${kills}</td>
                <td class="mono" style="color:${isAwk ? '#ff4752' : 'var(--text-sub)'};">${isAwk ? 'AWAKENED' : `${getAwakeningCompletionPercent(a.id, this.save)}%`}</td>
                <td class="mono" style="color:#34d399;">LV.${level} (${level < 100 ? `${currentXp}/${nextXp}` : 'MAX'})</td>
                <td class="mono" style="font-size:11px; color:var(--text-sub);">${unlockedRewards}</td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      `;
    } else if (tab === 'RANKING') {
      const rows = [
        { name: 'YOU // 研究員01', kills: this.save.totalKills, awakened: this.save.awakenedAnomalies.length, title: this.save.equippedTitle, isPlayer: true },
        { name: 'CPU-主任Z', kills: 48, awakened: 6, title: '臨界制御者', isPlayer: false },
        { name: 'CPU-研究員K', kills: 32, awakened: 4, title: '現象解析者', isPlayer: false },
        { name: 'CPU-収容員S', kills: 20, awakened: 2, title: '収容実務者', isPlayer: false },
        { name: 'CPU-観測員R', kills: 12, awakened: 1, title: '覚醒適合者', isPlayer: false },
      ].sort((a, b) => b.kills - a.kills);
      bodyHtml = `
        <div style="margin-bottom:10px; font-size:12px; color:var(--text-sub);">
          施設内ローカル戦績ランキング（累計撃破数・異常覚醒数基準）
        </div>
        <table class="term-table">
          <thead><tr><th>順位</th><th>戦闘員</th><th>称号</th><th>累計撃破数</th><th>異常覚醒数</th></tr></thead>
          <tbody>
            ${rows.map((r, i) => `
              <tr style="${r.isPlayer ? 'background:rgba(230,36,47,0.16); font-weight:700;' : ''}">
                <td class="mono">#${i + 1}</td>
                <td>${r.name}</td>
                <td>${r.title}</td>
                <td class="mono" style="color:var(--red);">${r.kills}</td>
                <td class="mono">${r.awakened} / ${ANOMALIES.length}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    } else if (tab === 'SETTINGS') {
      const s = this.save.settings;
      bodyHtml = `
        <div style="display:grid; gap:14px; max-width:600px;">
          <div class="anomaly-card" style="flex-direction:row; justify-content:space-between; align-items:center; border-left:3px solid #38bdf8;">
            <div>
              <div>仮想スティック / タッチ操作 (iPad・タブレット対応)</div>
              <div style="font-size:11px; color:var(--text-sub);">iPadやタッチ端末で仮想ジョイスティックとスキルボタンを表示します</div>
            </div>
            <button class="term-btn ${this.touchActive ? 'primary' : ''}" id="set-touch-toggle">${this.touchActive ? 'ON' : 'OFF'}</button>
          </div>
          <div class="anomaly-card">
            <div style="display:flex; justify-content:space-between;">
              <span>描画品質 (1:軽量 〜 5:最高 / iPad最適化対応)</span>
              <strong class="mono" id="set-qual-val">LEVEL ${s.quality}</strong>
            </div>
            <input type="range" id="set-qual" min="1" max="5" step="1" value="${s.quality}" />
          </div>
          <div class="anomaly-card">
            <div style="display:flex; justify-content:space-between;">
              <span>BGM音量</span>
              <strong class="mono" id="set-bgm-val">${Math.round(s.bgmVolume * 100)}%</strong>
            </div>
            <input type="range" id="set-bgm" min="0" max="100" step="5" value="${Math.round(s.bgmVolume * 100)}" />
          </div>
          <div class="anomaly-card">
            <div style="display:flex; justify-content:space-between;">
              <span>効果音 (SFX) 音量</span>
              <strong class="mono" id="set-sfx-val">${Math.round(s.sfxVolume * 100)}%</strong>
            </div>
            <input type="range" id="set-sfx" min="0" max="100" step="5" value="${Math.round(s.sfxVolume * 100)}" />
          </div>
          <div class="anomaly-card" style="flex-direction:row; justify-content:space-between; align-items:center;">
            <div>
              <div>ローカルCPU自動補充</div>
              <div style="font-size:11px; color:var(--text-sub);">OFFにすると単独状態になります</div>
            </div>
            <button class="term-btn ${s.cpuFill ? 'primary' : ''}" id="set-cpu-toggle">${s.cpuFill ? 'ON' : 'OFF'}</button>
          </div>
          <div class="anomaly-card">
            <div style="display:flex; justify-content:space-between;">
              <span>ローカル最大参加人数 (2 〜 16人)</span>
              <strong class="mono" id="set-maxp-val">${s.maxPlayers}名</strong>
            </div>
            <input type="range" id="set-maxp" min="2" max="16" step="1" value="${s.maxPlayers}" />
          </div>
        </div>
      `;
    } else if (tab === 'ROOM') {
      bodyHtml = `
        <div style="display:grid; gap:14px; max-width:640px;">
          <div class="anomaly-card" style="border-left:3px solid var(--red);">
            <div style="font-size:14px; font-weight:700;">ローカルCPU対戦 / オンラインマルチプレイの区分</div>
            <div style="font-size:12px; color:var(--text-sub); line-height:1.5;">
              オンライン：別端末とルームコードで接続。最大16人、CPU補充は設定に従います。オンラインの撃破・覚醒進捗はローカル保存に反映しません。
            </div>
          </div>
          <div class="anomaly-card">
            <div class="hud-metric-label">ONLINE ROOM</div>
            <div style="display:flex; flex-wrap:wrap; gap:10px; align-items:center; margin-top:6px;">
              <button class="term-btn primary" id="room-create-btn">オンラインルーム作成</button>
              <input id="room-code-input" placeholder="8桁ルームコード" maxlength="8" autocomplete="off" style="background:#0c0f14;color:#fff;border:1px solid var(--border-strong);padding:8px 12px;width:160px;" />
              <button class="term-btn primary" id="room-join-btn">参加</button>
              <button class="term-btn" id="room-start-btn">ローカルCPU対戦</button>
            </div>
            <div style="margin-top:8px">マップ・人数・CPU補充は出撃設定／設定で変更できます。作成後はHUDにルームコードを表示します。</div>
          </div>
        </div>
      `;
    }

    const quickTabs: Array<{ id: Exclude<ModalTab, null>; label: string }> = [
      { id: 'ROOM', label: 'オンライン' },
      { id: 'PLAY', label: '出撃' },
      { id: 'ANOMALY', label: '装備/覚醒' },
      { id: 'RESEARCH_LOG', label: '研究ログ' },
      { id: 'SUPPORT', label: '補助装備' },
      { id: 'RENTAL', label: 'レンタル' },
      { id: 'MASTERY', label: 'マスタリー' },
      { id: 'CODEX', label: '図鑑' },
      { id: 'ACHIEVEMENTS', label: '実績' },
      { id: 'SETTINGS', label: '設定' },
    ];

    this.modalEl.innerHTML = `
      <div class="term-panel modal-window">
        <div class="modal-header">
          <div class="modal-title"><span class="accent-bar"></span>${titles[tab]}</div>
          <button class="term-btn" id="modal-close-btn" style="min-height:34px; padding:6px 14px;">閉じる [ESC]</button>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:6px; padding:8px 18px; border-bottom:1px solid var(--border-dim); background:rgba(0,0,0,0.22);">
          ${quickTabs.map((qt) => `
            <button class="term-btn ${tab === qt.id ? 'active' : ''}" data-switch-tab="${qt.id}" style="min-height:30px; padding:4px 10px; font-size:12px;">${qt.label}</button>
          `).join('')}
        </div>
        <div class="modal-body">${bodyHtml}</div>
      </div>
    `;

    this.modalEl.querySelector('#modal-close-btn')!.addEventListener('click', () => {
      this.cb.onClickSfx();
      this.openModal(null);
    });
    this.modalEl.querySelectorAll<HTMLButtonElement>('[data-switch-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.cb.onClickSfx();
        this.openModal(btn.dataset.switchTab as ModalTab);
      });
    });

    if (tab === 'PLAY') {
      this.modalEl.querySelectorAll<HTMLElement>('[data-pick-mode]').forEach((el) => {
        el.addEventListener('click', () => {
          this.cb.onClickSfx();
          this.room.mode = el.dataset.pickMode as GameMode;
          this.renderModalContent('PLAY');
        });
      });
      this.modalEl.querySelectorAll<HTMLElement>('[data-pick-map]').forEach((el) => {
        el.addEventListener('click', () => {
          this.cb.onClickSfx();
          this.room.mapId = el.dataset.pickMap as MapId;
          this.renderModalContent('PLAY');
        });
      });
      this.modalEl.querySelector('#modal-launch-match')!.addEventListener('click', () => {
        this.cb.onClickSfx();
        this.cb.onStartMatch(this.room.mode, this.room.mapId);
      });
    } else if (tab === 'ANOMALY') {
      this.modalEl.querySelector('#subtab-loadout')?.addEventListener('click', () => {
        this.cb.onClickSfx();
        this.anomalySubTab = 'LOADOUT';
        this.renderModalContent('ANOMALY');
      });
      this.modalEl.querySelector('#subtab-awakening')?.addEventListener('click', () => {
        this.cb.onClickSfx();
        this.anomalySubTab = 'AWAKENING';
        this.renderModalContent('ANOMALY');
      });
      this.modalEl.querySelectorAll<HTMLElement>('[data-equip]').forEach((el) => {
        const id = el.dataset.equip;
        if (!id) return;
        el.addEventListener('click', () => {
          this.cb.onClickSfx();
          this.selectedAwakeningId = id;
          this.cb.onSelectAnomaly(id);
          this.refreshTitleCard();
          this.renderModalContent('ANOMALY');
        });
      });
      this.modalEl.querySelectorAll<HTMLElement>('[data-awk-pick]').forEach((el) => {
        el.addEventListener('click', () => {
          this.cb.onClickSfx();
          this.selectedAwakeningId = el.dataset.awkPick!;
          this.previewLockedAwakening = false;
          this.renderModalContent('ANOMALY');
        });
      });
      this.modalEl.querySelector('#awk-form-normal')?.addEventListener('click', () => {
        this.cb.onClickSfx();
        this.cb.onToggleAwakenedForm(this.selectedAwakeningId, false);
        this.refreshTitleCard();
        this.renderModalContent('ANOMALY');
      });
      this.modalEl.querySelector('#awk-form-awakened')?.addEventListener('click', () => {
        this.cb.onClickSfx();
        this.cb.onToggleAwakenedForm(this.selectedAwakeningId, true);
        this.refreshTitleCard();
        this.renderModalContent('ANOMALY');
      });
      this.modalEl.querySelector('#awk-preview-btn')?.addEventListener('click', () => {
        this.cb.onClickSfx();
        this.previewLockedAwakening = !this.previewLockedAwakening;
        this.renderModalContent('ANOMALY');
      });
    } else if (tab === 'SUPPORT') {
      this.modalEl.querySelectorAll<HTMLElement>('[data-pick-support]').forEach((el) => {
        el.addEventListener('click', () => {
          this.cb.onClickSfx();
          this.cb.onSelectSupport(el.dataset.pickSupport as SupportId);
          this.refreshTitleCard();
          this.renderModalContent('SUPPORT');
        });
      });
    } else if (tab === 'RENTAL') {
      this.modalEl.querySelectorAll<HTMLButtonElement>('[data-rent-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (btn.disabled) return;
          this.cb.onClickSfx();
          this.cb.onRentAnomaly(btn.dataset.rentId!);
          this.refreshTitleCard();
          this.renderModalContent('RENTAL');
        });
      });
    } else if (tab === 'ACHIEVEMENTS') {
      this.modalEl.querySelectorAll<HTMLElement>('[data-set-title]').forEach((el) => {
        el.addEventListener('click', () => {
          this.cb.onClickSfx();
          this.save.equippedTitle = el.dataset.setTitle!;
          this.cb.onUpdateSettings();
          this.refreshTitleCard();
          this.renderModalContent('ACHIEVEMENTS');
        });
      });
    } else if (tab === 'SETTINGS') {
      const touchBtn = this.modalEl.querySelector('#set-touch-toggle') as HTMLButtonElement;
      touchBtn?.addEventListener('click', () => {
        this.cb.onClickSfx();
        this.touchActive = !this.touchActive;
        this.renderVisibility();
        this.refreshTitleCard();
        this.renderModalContent('SETTINGS');
      });

      const qualInput = this.modalEl.querySelector('#set-qual') as HTMLInputElement;
      const bgmInput = this.modalEl.querySelector('#set-bgm') as HTMLInputElement;
      const sfxInput = this.modalEl.querySelector('#set-sfx') as HTMLInputElement;
      const maxpInput = this.modalEl.querySelector('#set-maxp') as HTMLInputElement;
      const cpuBtn = this.modalEl.querySelector('#set-cpu-toggle') as HTMLButtonElement;

      qualInput.addEventListener('input', () => {
        this.save.settings.quality = Number(qualInput.value);
        this.modalEl.querySelector('#set-qual-val')!.textContent = `LEVEL ${this.save.settings.quality}`;
        this.cb.onUpdateSettings();
      });
      bgmInput.addEventListener('input', () => {
        this.save.settings.bgmVolume = Number(bgmInput.value) / 100;
        this.modalEl.querySelector('#set-bgm-val')!.textContent = `${bgmInput.value}%`;
        this.cb.onUpdateSettings();
      });
      sfxInput.addEventListener('input', () => {
        this.save.settings.sfxVolume = Number(sfxInput.value) / 100;
        this.modalEl.querySelector('#set-sfx-val')!.textContent = `${sfxInput.value}%`;
        this.cb.onUpdateSettings();
      });
      maxpInput.addEventListener('input', () => {
        this.save.settings.maxPlayers = Number(maxpInput.value);
        this.room.maxPlayers = this.save.settings.maxPlayers;
        this.modalEl.querySelector('#set-maxp-val')!.textContent = `${this.save.settings.maxPlayers}名`;
        this.cb.onUpdateSettings();
      });
      cpuBtn.addEventListener('click', () => {
        this.cb.onClickSfx();
        this.save.settings.cpuFill = !this.save.settings.cpuFill;
        this.room.cpuFill = this.save.settings.cpuFill;
        this.cb.onUpdateSettings();
        this.renderModalContent('SETTINGS');
      });
    } else if (tab === 'ROOM') {
      const input = this.modalEl.querySelector('#room-code-input') as HTMLInputElement;
      this.modalEl.querySelector('#room-create-btn')!.addEventListener('click',()=>{this.cb.onClickSfx();this.cb.onOnline('create','');});
      this.modalEl.querySelector('#room-join-btn')!.addEventListener('click',()=>{this.cb.onClickSfx();this.cb.onOnline('join',input.value.trim().toUpperCase());});
      this.modalEl.querySelector('#room-start-btn')!.addEventListener('click',()=>{this.cb.onClickSfx();this.cb.onStartMatch('FREE_BATTLE',this.room.mapId);});
    }
  }

  public showToast(msg: string, duration = 3.2): void {
    this.toastBannerEl.textContent = msg;
    this.toastBannerEl.classList.remove('hidden');
    this.toastTimer = duration;
  }

  public showAwakenedBanner(awakenedName: string, abilityName: string): void {
    const sub = this.root.querySelector('#hud-awakened-sub');
    if (sub) sub.textContent = `${awakenedName} // 覚醒能力「${abilityName}」解放`;
    this.awakenedBannerEl.classList.remove('hidden');
    this.awakenedBannerTimer = 4.2;
  }

  public showDiceRollCallout(
    roll: number,
    isAwakened: boolean,
    label: string,
    tier: 'crit' | 'fumble' | 'good' | 'bad' | 'neutral'
  ): void {
    const form = isAwakened ? '1D100' : '1D6';
    const header =
      tier === 'crit'
        ? 'CRITICAL 100 // 大成功「運命の祝福」'
        : tier === 'fumble'
          ? 'FUMBLE // 大失敗'
          : `DESTINY DICE // ${form} 抽選結果`;
    const numColor = tier === 'crit' ? '#facc15' : tier === 'fumble' || tier === 'bad' ? '#ff4752' : '#ffffff';
    this.diceRollCalloutEl.className = tier === 'crit' ? 'tier-crit' : tier === 'fumble' ? 'tier-fumble' : '';
    this.diceRollCalloutEl.innerHTML = `
      <div class="mono" style="font-size:11px; letter-spacing:0.2em; color:#e9d5ff;">${header}</div>
      <div class="mono" style="font-size:34px; font-weight:700; color:${numColor}; line-height:1.1; margin:2px 0;">${roll}</div>
      <div style="font-size:14px; font-weight:700; color:#ffffff;">${label}</div>
    `;
    this.diceRollCalloutEl.classList.remove('hidden');
    this.diceCalloutTimer = tier === 'crit' || tier === 'fumble' ? 3.8 : 2.6;
  }

  public addKillfeed(line: string): void {
    const item = document.createElement('div');
    item.className = 'killfeed-item';
    item.textContent = line;
    this.killfeedEl.prepend(item);
    while (this.killfeedEl.children.length > 5) {
      this.killfeedEl.lastElementChild?.remove();
    }
    setTimeout(() => item.remove(), 5500);
  }

  private lastBathChoiceSig = '';

  public updateHud(
    dt: number,
    data: {
      mode: GameMode;
      hp: number;
      maxHp: number;
      damageTaken: number;
      anomalyId: string;
      isAwakened: boolean;
      abilityCd: number;
      qCd: number;
      starShotTimer: number;
      dashCd: number;
      kills: number;
      streakKills: number;
      activeCount: number;
      activeDisaster: DisasterId | null;
      disasterTimer: number;
      activeMiniEvent: MiniEventId | null;
      diceHud: DiceHudStatus | null;
      bathChoice: BathChoiceState | null;
      boss: { active: boolean; hp: number; maxHp: number; phase: number } | null;
      board: FighterSnapshot[];
    }
  ): void {
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) this.toastBannerEl.classList.add('hidden');
    }
    if (this.awakenedBannerTimer > 0) {
      this.awakenedBannerTimer -= dt;
      if (this.awakenedBannerTimer <= 0) this.awakenedBannerEl.classList.add('hidden');
    }
    if (this.diceCalloutTimer > 0) {
      this.diceCalloutTimer -= dt;
      if (this.diceCalloutTimer <= 0) this.diceRollCalloutEl.classList.add('hidden');
    }

    if (data.boss && data.boss.active && !this.inLobby) {
      this.bossBarEl.classList.remove('hidden');
      const bpct = Math.max(0, Math.min(100, (data.boss.hp / Math.max(1, data.boss.maxHp)) * 100));
      this.bossFillEl.style.width = `${bpct}%`;
      this.bossMetaEl.textContent = `PHASE ${data.boss.phase} // ${Math.round(data.boss.hp)}/${data.boss.maxHp}`;
    } else {
      this.bossBarEl.classList.add('hidden');
    }

    if (this.screen !== 'playing' || this.inLobby) {
      this.diceHudPanelEl.classList.add('hidden');
      this.bathChoiceBarEl.classList.add('hidden');
      return;
    }

    const pct = Math.max(0, Math.min(100, (data.hp / Math.max(1, data.maxHp)) * 100));
    this.hpFillEl.style.width = `${pct}%`;
    this.hpTextEl.textContent = `HP ${Math.round(data.hp)}/${data.maxHp}`;
    const kbPct = Math.round(100 + data.damageTaken * 1.35);
    this.kbTextEl.textContent = `吹飛率 ${kbPct}%`;

    const def = ANOMALY_MAP[data.anomalyId] || ANOMALIES[0];
    const awk = AWAKENING_MAP[data.anomalyId];
    if (data.isAwakened && awk) {
      this.anomalyBadgeEl.innerHTML = `<span class="mono" style="color:${awk.auraHex};">[覚醒] ${def.code}</span> ${awk.awakenedName} <span class="risk-tag risk-CRITICAL">AWAKENED</span>`;
    } else {
      this.anomalyBadgeEl.innerHTML = `<span class="mono" style="color:var(--red);">${def.code}</span> ${def.name} <span class="risk-tag risk-${def.risk}">${def.risk}</span>`;
    }

    // Q-skill anomalies: A-X06 (咆哮のナイフ), A-021 (運命のサイコロ), A-X07 (お風呂の温度は1D100度)
    const isKnife = data.anomalyId === 'A-X06';
    const isDice = data.anomalyId === 'A-021';
    const isBath = data.anomalyId === 'A-X07';
    const hasQ = isKnife || isDice || isBath;

    this.qCdEl.classList.toggle('hidden', !hasQ);
    this.touchQBtnEl.classList.toggle('hidden', !hasQ);
    if (hasQ) {
      const qLabel = isKnife
        ? 'Xスラッシュ'
        : isDice
          ? (data.isAwakened ? '運命抽選1D100' : '抽選1D6')
          : (data.isAwakened ? '温泉ガチャ' : '浴槽召喚');
      const touchQLabel = isKnife ? 'X斬撃\n[Q]' : isDice ? (data.isAwakened ? '1D100\n[Q]' : '抽選\n[Q]') : '浴槽\n[Q]';
      this.touchQBtnEl.textContent = data.qCd > 0.05 ? `${touchQLabel}\n${data.qCd.toFixed(0)}s` : touchQLabel;
      if (data.qCd > 0.05) {
        this.qCdEl.textContent = `${qLabel} [Q]: ${data.qCd.toFixed(1)}s`;
        this.qCdEl.classList.remove('ready');
      } else {
        this.qCdEl.textContent = `${qLabel} [Q]: READY`;
        this.qCdEl.classList.add('ready');
      }
    }

    if (isKnife && data.isAwakened && data.starShotTimer > 0.05) {
      this.abilityCdEl.textContent = `CRYSTAL BURST [E]: ${data.starShotTimer.toFixed(1)}s`;
      this.abilityCdEl.classList.add('ready');
      this.abilityCdEl.style.borderColor = '#ffffff';
      this.abilityCdEl.style.background = 'rgba(168, 85, 247, 0.55)';
      this.touchAbilityBtnEl.textContent = `CRYSTAL\n${data.starShotTimer.toFixed(1)}s`;
    } else {
      this.abilityCdEl.style.borderColor = '';
      this.abilityCdEl.style.background = '';
      const eLabel = isKnife ? 'スターショット' : isDice ? (data.isAwakened ? '運命投擲' : '投擲') : isBath ? 'お湯ぶちまけ' : '能力';
      const touchELabel = isKnife ? 'スター\n[E]' : isDice ? '投擲\n[E]' : isBath ? 'お湯\n[E]' : '能力\n[E]';
      this.touchAbilityBtnEl.textContent = data.abilityCd > 0.05 ? `${touchELabel}\n${data.abilityCd.toFixed(0)}s` : touchELabel;
      if (data.abilityCd > 0.05) {
        this.abilityCdEl.textContent = `${eLabel} [E]: ${data.abilityCd.toFixed(1)}s`;
        this.abilityCdEl.classList.remove('ready');
      } else {
        this.abilityCdEl.textContent = `${eLabel} [E]: READY`;
        this.abilityCdEl.classList.add('ready');
      }
    }

    if (data.dashCd > 0.05) {
      this.dashCdEl.textContent = `疾走 [SHIFT]: ${data.dashCd.toFixed(1)}s`;
      this.dashCdEl.classList.remove('ready');
    } else {
      this.dashCdEl.textContent = `疾走 [SHIFT]: READY`;
      this.dashCdEl.classList.add('ready');
    }

    // Dedicated Destiny Dice HUD Panel (when A-021 equipped & no modal)
    if (data.diceHud && this.activeModal === null) {
      this.diceHudPanelEl.classList.remove('hidden');
      const diceAwkPct = getAwakeningCompletionPercent('A-021', this.save);
      const diceAwk = AWAKENING_MAP['A-021'];
      const qSummary = diceAwk
        ? diceAwk.quests
            .map((q, idx) => {
              const cur = Math.min(q.target, this.save.questProgress[q.id] ?? 0);
              return `Q${idx + 1}:${cur}/${q.target}`;
            })
            .join(' ')
        : '';
      const buffsHtml =
        data.diceHud.buffs.length > 0
          ? data.diceHud.buffs
              .map(
                (b) =>
                  `<div class="mono" style="font-size:11px; color:${b.positive ? '#34d399' : '#ff4752'};">${b.label} (${b.remaining.toFixed(1)}s)</div>`
              )
              .join('')
          : `<div class="mono" style="font-size:11px; color:var(--text-sub);">発動中効果: なし</div>`;

      this.diceHudPanelEl.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span class="mono" style="font-size:11px; color:#c084fc; font-weight:700;">DESTINY DICE // ${data.diceHud.form}</span>
          <span class="mono" style="font-size:10px; color:var(--text-sub);">覚醒 ${diceAwkPct}%</span>
        </div>
        <div style="font-size:12px; color:#ffffff;">
          最終出目: <strong class="mono" style="color:#facc15;">${data.diceHud.lastRoll ?? '-'}</strong>
          <span style="font-size:11px; color:var(--text-sub);">${data.diceHud.lastRollLabel || '未抽選'}</span>
        </div>
        ${buffsHtml}
        <div class="mono" style="font-size:10px; color:var(--text-sub); border-top:1px solid var(--border-dim); padding-top:4px;">
          Q:${data.diceHud.qCd > 0.05 ? `${data.diceHud.qCd.toFixed(1)}s` : 'READY'} / E:${data.diceHud.eCd > 0.05 ? `${data.diceHud.eCd.toFixed(1)}s` : 'READY'}
        </div>
        <div class="mono" style="font-size:9px; color:#a5b4fc; line-height:1.35;">${qSummary}</div>
      `;
    } else {
      this.diceHudPanelEl.classList.add('hidden');
    }

    // Awakened 温泉ガチャ 2-roll temperature selector
    if (data.bathChoice && data.bathChoice.active && this.activeModal === null) {
      const sig = `${data.bathChoice.tempA}_${data.bathChoice.tempB}`;
      this.bathChoiceBarEl.classList.remove('hidden');
      if (this.lastBathChoiceSig !== sig) {
        this.lastBathChoiceSig = sig;
        this.bathChoiceBarEl.innerHTML = `
          <div class="mono" style="font-size:11px; color:#38bdf8; letter-spacing:0.12em;">温泉ガチャ // 使用する水温を選択 (${Math.ceil(data.bathChoice.remaining)}s)</div>
          <div style="display:flex; gap:10px;">
            <button class="term-btn primary" id="bath-pick-0">[1] ${data.bathChoice.tempA}℃</button>
            <button class="term-btn primary" id="bath-pick-1">[2] ${data.bathChoice.tempB}℃</button>
          </div>
        `;
        this.bathChoiceBarEl.querySelector('#bath-pick-0')?.addEventListener('click', () => {
          this.cb.onClickSfx();
          this.cb.onChooseBathTemp(0);
        });
        this.bathChoiceBarEl.querySelector('#bath-pick-1')?.addEventListener('click', () => {
          this.cb.onClickSfx();
          this.cb.onChooseBathTemp(1);
        });
      }
    } else {
      this.lastBathChoiceSig = '';
      this.bathChoiceBarEl.classList.add('hidden');
    }

    this.modeTextEl.textContent = data.mode.replace('_', ' ');
    this.koTextEl.textContent = String(data.kills);
    this.streakTextEl.textContent = String(data.streakKills);
    this.aliveTextEl.textContent = String(data.activeCount);

    if (data.activeDisaster) {
      const dis = DISASTERS.find((d) => d.id === data.activeDisaster);
      this.disasterBannerEl.classList.remove('hidden');
      this.disasterBannerEl.innerHTML = `
        <div>
          <div class="mono" style="font-size:11px; letter-spacing:0.14em;">WARNING // ${dis?.code ?? ''}</div>
          <div style="font-size:15px; font-weight:700;">${dis?.name ?? data.activeDisaster} — ${dis?.description ?? ''}</div>
        </div>
        <div class="mono" style="font-size:18px; font-weight:700;">${Math.ceil(data.disasterTimer)}s</div>
      `;
    } else {
      this.disasterBannerEl.classList.add('hidden');
    }

    if (this.scoreboardOpen) {
      const body = this.root.querySelector('#scoreboard-body');
      if (body) {
        body.innerHTML = `
          <table class="term-table">
            <thead><tr><th>#</th><th>戦闘員</th><th>賞金首</th><th>異常物品</th><th>HP</th><th>KO</th><th>被撃破</th></tr></thead>
            <tbody>
              ${data.board.map((b, i) => `
                <tr style="${b.isPlayer ? 'background:rgba(230,36,47,0.2); font-weight:700;' : ''}">
                  <td class="mono">${i + 1}</td>
                  <td>${b.name}</td>
                  <td class="mono" style="color:#ffd60a;">${b.bountyRank ?? '-'}</td>
                  <td>${b.isAwakened ? `[覚醒] ${AWAKENING_MAP[b.anomalyId]?.awakenedName ?? b.anomalyId}` : (ANOMALY_MAP[b.anomalyId]?.name ?? b.anomalyId)}</td>
                  <td class="mono">${b.alive ? `${b.hp}/${b.maxHp}` : 'RESPAWN'}</td>
                  <td class="mono" style="color:var(--red);">${b.kills}</td>
                  <td class="mono">${b.deaths}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        `;
      }
    }
  }
}
