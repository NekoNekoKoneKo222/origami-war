import {
  ABILITY_SPECS,
  AbilityId,
  COMBAT_MODE_LABELS,
  CPU_DIFFICULTY_LABELS,
  CombatModeId,
  CpuDifficulty,
  FOLD_TYPE_LABELS,
  FoldOperation,
  FoldType,
  GameSettings,
  MAP_LABELS,
  MapId,
  MatchConfig,
  OrigamiBlueprint,
  OrigamiSheet,
  PAPER_TYPES,
  PART_LABELS,
  PaperTypeId,
  PartCategoryId,
  RecognitionReport,
  ScreenId,
  VEHICLE_CLASS_LABELS,
} from '../types';
import { CombatHudSnapshot } from '../combat/combatEngine';
import { RoomState } from '../network';
import { EditorToolMode } from '../editor/workshopEngine';

const COLOR_PALETTE = [
  '#e54d42', '#f27d3b', '#f2a93b', '#f7d06b',
  '#5a8f49', '#2fa65a', '#1d9a8a', '#3488e8',
  '#2f80ed', '#5b5ce6', '#9b51e0', '#eb5794',
  '#f8f5ef', '#cbd2d9', '#6b7280', '#3a3026',
];

export interface AppController {
  getScreen(): ScreenId;
  setScreen(screen: ScreenId): void;
  getBlueprints(): OrigamiBlueprint[];
  getSelectedBlueprint(): OrigamiBlueprint;
  selectBlueprint(id: string): void;
  openInWorkshop(bp: OrigamiBlueprint): void;
  loadTemplateInWorkshop(bp: OrigamiBlueprint): void;
  startBlankBlueprint(): void;
  isSheetHidden(sheetId: string): boolean;
  toggleSheetVisibility(sheetId: string): void;
  getEditorBlueprint(): OrigamiBlueprint;
  getEditorReport(): RecognitionReport;
  getSelectedSheetId(): string;
  selectSheet(id: string): void;
  getSelectedFoldId(): string | null;
  selectFold(foldId: string | null): void;
  getEditorToolMode(): EditorToolMode;
  setEditorToolMode(mode: EditorToolMode): void;
  isSnapEnabled(): boolean;
  setSnapEnabled(enabled: boolean): void;
  getDefaultFoldOptions(): {
    foldType: FoldType;
    angle: number;
    side: 1 | -1;
    symmetric: boolean;
  };
  setDefaultFoldOptions(
    partial: Partial<{ foldType: FoldType; angle: number; side: 1 | -1; symmetric: boolean }>
  ): void;
  addPresetFold(p1: [number, number], p2: [number, number]): void;
  setCameraPreset(preset: 'iso' | 'top' | 'front' | 'side'): void;
  isGridVisible(): boolean;
  setGridVisible(visible: boolean): void;
  isFlatView(): boolean;
  setFlatTopView(flat: boolean): void;
  pushEditorHistorySnapshot(): void;
  updateSelectedFoldLive(partial: Partial<FoldOperation>): void;
  mutateEditor(mutator: (bp: OrigamiBlueprint) => void, recordHistory?: boolean): void;
  undoEditor(): void;
  redoEditor(): void;
  canUndo(): boolean;
  canRedo(): boolean;
  saveEditorBlueprint(): void;
  setTransformPreview(t: number): void;
  getTransformPreview(): number;
  getPendingFoldPoints(): Array<[number, number]>;
  clearPendingFoldPoints(): void;
  exportBlueprintCode(bp: OrigamiBlueprint): string;
  importBlueprintCode(code: string): boolean;
  deleteBlueprint(id: string): void;
  getSettings(): GameSettings;
  updateSettings(partial: Partial<GameSettings>): void;
  startMatch(config: MatchConfig): void;
  getRoom(): RoomState | null;
  createRoom(): void;
  joinRoom(code: string): void;
  updateRoom(mode: CombatModeId, map: MapId, diff: CpuDifficulty, cpu?: boolean): void;
  openLobby():void;
  networkStatus():string;
  triggerCombatAction(action: 'normal' | 'special' | 'dodge' | 'q' | 'e' | 'transform' | 'flight'): void;
  setCombatVirtualMove(x: number, z: number): void;
  showToast(msg: string): void;
  playUiClick(): void;
}

type LeftPanelTab = 'fold' | 'create' | 'parts' | 'paint';
type WorkflowStep = 1 | 2 | 3 | 4;

const PAPER_SWATCH_META: Array<{ id: PaperTypeId; short: string; bg: string }> = [
  { id: 'normal', short: 'ふつうの紙', bg: '#fffdf7' },
  { id: 'thick', short: '画用紙・厚紙', bg: '#f1e5ce' },
  { id: 'washi', short: '和紙', bg: '#f8efe0' },
  { id: 'tracing', short: 'トレーシング', bg: 'linear-gradient(135deg,#eef4f8,#ffffff)' },
  { id: 'foil', short: 'ホイル', bg: 'linear-gradient(135deg,#cbd5e1,#f8fafc,#94a3b8)' },
  { id: 'cardboard', short: 'ダンボール', bg: '#c89b6e' },
  { id: 'waterproof', short: '防水紙', bg: '#d9effc' },
  { id: 'newspaper', short: '新聞紙', bg: '#e2dfd7' },
];

export class AppUi {
  private root: HTMLElement;
  private ctrl: AppController;
  private toastTimer: number | null = null;

  // Workshop local UI state
  private leftCollapsed = false;
  private rightCollapsed = false;
  private leftTab: LeftPanelTab = 'fold';
  private workflowStep: WorkflowStep = 2;
  private showHelpGuide = false;

  // Quick match selection state
  private matchMode: CombatModeId = 'cpu';
  private matchMap: MapId = 'school_desk';
  private matchDiff: CpuDifficulty = 'normal';

  // HUD cached DOM refs for 60FPS lightweight updates without rebuilding DOM
  private hudNodes: {
    hpFill?: HTMLElement;
    hpText?: HTMLElement;
    enFill?: HTMLElement;
    timer?: HTMLElement;
    scoreBlue?: HTMLElement;
    scoreRed?: HTMLElement;
    modeSub?: HTMLElement;
    parts?: HTMLElement;
    roster?: HTMLElement;
    minimap?: HTMLElement;
    popups?: HTMLElement;
    killfeed?: HTMLElement;
    wetBadge?: HTMLElement;
    skillSlots?: Map<string, HTMLElement>;
    gameoverOverlay?: HTMLElement;
  } = {};

  constructor(root: HTMLElement, ctrl: AppController) {
    this.root = root;
    this.ctrl = ctrl;
    // Keep both panels visible on desktop; auto-collapse only on compact phone widths
    if (window.innerWidth < 760) {
      this.rightCollapsed = true;
    }
    if (window.innerWidth < 620) {
      this.leftCollapsed = true;
    }
  }

  public showToast(msg: string): void {
    const existing = document.querySelector('.toast-msg');
    if (existing) existing.remove();
    const el = document.createElement('div');
    el.className = 'toast-msg';
    el.textContent = msg;
    document.body.appendChild(el);
    if (this.toastTimer) window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => el.remove(), 2200);
  }

  public render(): void {
    const screen = this.ctrl.getScreen();
    this.root.innerHTML = '';
    this.hudNodes = {};

    if (screen === 'title') this.renderTitle();
    else if (screen === 'workshop') this.renderWorkshop();
    else if (screen === 'blueprints') this.renderBlueprints();
    else if (screen === 'quickmatch') this.renderQuickMatch();
    else if (screen === 'room') this.renderRoom();
    else if (screen === 'settings') this.renderSettings();
    else if (screen === 'playing' || screen === 'gameover') this.renderCombatHud();
  }

  private renderTitle(): void {
    const bp = this.ctrl.getSelectedBlueprint();
    const report = this.ctrl.getEditorReport();
    const wrap = document.createElement('div');
    wrap.className = 'menu-screen';

    wrap.innerHTML = `
      <div class="menu-left">
        <div class="title-banner">
          <div class="title-en">ORIGAMI WAR</div>
          <div class="title-jp">折紙大戦</div>
          <div class="title-sub">3D折り紙 × 形状認識 × アクション対戦</div>
        </div>
        <div class="menu-nav">
          <button class="paper-btn primary" data-action="quickmatch">⚔ クイックマッチ <span class="btn-badge">対戦</span></button>
          <button class="paper-btn teal" data-action="workshop">✂ 折り紙工房 <span class="btn-badge">3D制作</span></button>
          <button class="paper-btn gold" data-action="blueprints">📜 設計図一覧 <span class="btn-badge">${this.ctrl.getBlueprints().length}機</span></button>
          <button class="paper-btn blue" data-action="sandbox">🧪 実験場 <span class="btn-badge">テスト</span></button>
          <div class="btn-grid-2">
            <button class="paper-btn" data-action="create_room">🏠 ルーム作成</button>
            <button class="paper-btn" data-action="join_room">🔑 ルーム参加</button>
          </div>
          <button class="paper-btn" data-action="settings">⚙ 設定</button>
        </div>
      </div>

      <div class="menu-right">
        <div class="paper-panel-translucent preview-card">
          <div style="font-size:11px;font-weight:800;color:var(--ink-soft);">出撃中の折り紙機体</div>
          <h3>${this.esc(bp.name)}</h3>
          <div class="preview-meta">
            <span class="tag-chip accent">${VEHICLE_CLASS_LABELS[report.vehicleClass]}</span>
            <span class="tag-chip teal">コスト ${report.stats.designCost}/100</span>
            ${report.stats.canFly ? '<span class="tag-chip">飛行可</span>' : ''}
            ${report.stats.canTransform ? '<span class="tag-chip">変形可</span>' : ''}
          </div>
          <div class="stat-mini-grid">
            <div class="stat-mini-row"><span>最大HP</span><strong>${report.stats.maxHp}</strong></div>
            <div class="stat-mini-row"><span>攻撃力</span><strong>${report.stats.attack}</strong></div>
            <div class="stat-mini-row"><span>防御力</span><strong>${report.stats.defense}</strong></div>
            <div class="stat-mini-row"><span>移動速度</span><strong>${report.stats.moveSpeed}</strong></div>
            <div class="stat-mini-row"><span>飛行性能</span><strong>${report.stats.flightPower}</strong></div>
            <div class="stat-mini-row"><span>重量</span><strong>${report.stats.weight}</strong></div>
          </div>
          <div class="btn-grid-2" style="margin-top:10px;">
            <button class="paper-btn small teal" data-action="edit_selected">工房で改造</button>
            <button class="paper-btn small" data-action="cycle_bp">次の機体 ▶</button>
          </div>
        </div>
        <div class="paper-panel-translucent preview-card" style="font-size:11px;line-height:1.5;">
          <strong>操作ガイド:</strong> WASD移動 / マウス照準 / 左クリック通常攻撃 / 右クリック特殊攻撃 / Space回避 / Q・E能力 / R変形 / F飛行
        </div>
      </div>
    `;

    wrap.querySelector('[data-action="quickmatch"]')?.addEventListener('click', () => {
      this.ctrl.playUiClick();
      this.ctrl.setScreen('quickmatch');
    });
    wrap.querySelector('[data-action="workshop"]')?.addEventListener('click', () => {
      this.ctrl.playUiClick();
      this.ctrl.openInWorkshop(this.ctrl.getSelectedBlueprint());
    });
    wrap.querySelector('[data-action="blueprints"]')?.addEventListener('click', () => {
      this.ctrl.playUiClick();
      this.ctrl.setScreen('blueprints');
    });
    wrap.querySelector('[data-action="sandbox"]')?.addEventListener('click', () => {
      this.ctrl.playUiClick();
      this.ctrl.startMatch({
        mode: 'sandbox',
        map: 'craft_room',
        difficulty: 'normal',
        durationSec: 300,
      });
    });
    wrap.querySelector('[data-action="create_room"]')?.addEventListener('click', () => {
      this.ctrl.playUiClick();
      this.ctrl.createRoom();
      this.ctrl.setScreen('room');
    });
    wrap.querySelector('[data-action="join_room"]')?.addEventListener('click', () => {
      this.ctrl.playUiClick();
      this.ctrl.openLobby();
      this.ctrl.setScreen('room');
    });
    wrap.querySelector('[data-action="settings"]')?.addEventListener('click', () => {
      this.ctrl.playUiClick();
      this.ctrl.setScreen('settings');
    });
    wrap.querySelector('[data-action="edit_selected"]')?.addEventListener('click', () => {
      this.ctrl.playUiClick();
      this.ctrl.openInWorkshop(bp);
    });
    wrap.querySelector('[data-action="cycle_bp"]')?.addEventListener('click', () => {
      this.ctrl.playUiClick();
      const all = this.ctrl.getBlueprints();
      const idx = all.findIndex((b) => b.id === bp.id);
      const next = all[(idx + 1) % all.length];
      if (next) this.ctrl.selectBlueprint(next.id);
    });

    this.root.appendChild(wrap);
  }

  private getWorkshopHintText(): { badge: string; text: string; sub?: string } {
    const mode = this.ctrl.getEditorToolMode();
    const pending = this.ctrl.getPendingFoldPoints();
    const snap = this.ctrl.isSnapEnabled();
    const selectedFoldId = this.ctrl.getSelectedFoldId();

    if (mode === 'camera') {
      return {
        badge: '視点移動',
        text: 'ドラッグで視点回転・スクロール / ピンチで拡大縮小',
        sub: '折るには左下の「✂ 折る」または「② おる」を選択',
      };
    }

    if (mode === 'crease') {
      if (pending.length === 1) {
        return {
          badge: '2点目を指定',
          text: 'そのままドラッグして離す、またはもう1点をタップすると折れます！',
          sub: snap ? '🧲 スナップON（角・中央・45°）' : 'スナップOFF',
        };
      }
      if (selectedFoldId) {
        return {
          badge: '角度を調整',
          text: '下のスライダーや 45°/90°/180° で調整！ 紙の上をドラッグで新しい折り線も引けます',
          sub: '右ドラッグ / 2本指でまわす',
        };
      }
      return {
        badge: '② おる',
        text: '紙の上をドラッグ（または2点タップ）して折り線を引く → 引くとすぐ折れます！',
        sub: '右ドラッグ / 2本指でまわす',
      };
    }

    // mode === 'fold'
    if (selectedFoldId) {
      return {
        badge: '選択・調整中',
        text: '下のバーで折り角度や山/谷を変更！ 別の紙をクリックしてパーツ切替できます',
        sub: '緑の矢印が動く側です',
      };
    }
    return {
      badge: '③ くみたてる',
      text: '3Dの紙をクリックして選択、左パネルや右レイヤーでパーツ構成を調整できます',
      sub: '右ドラッグ / 2本指でまわす',
    };
  }

  public updateWorkshopHintOnly(): void {
    const el = this.root.querySelector('.workshop-hint-bar');
    if (!el) return;
    const info = this.getWorkshopHintText();
    el.innerHTML = `
      <span class="hint-badge">${this.esc(info.badge)}</span>
      <span class="hint-main">${this.esc(info.text)}</span>
      ${info.sub ? `<span class="hint-sub">${this.esc(info.sub)}</span>` : ''}
    `;
  }

  private renderFoldIconSvg(kind: 'mountain' | 'valley' | 'inside' | 'outside' | 'corner' | 'pleat' | 'cut' | 'erase'): string {
    switch (kind) {
      case 'mountain':
        return `<svg viewBox="0 0 48 34" class="fold-card-svg"><polygon points="4,28 24,8 44,28 38,30 24,16 10,30" fill="#f7d06b" stroke="#3a3026" stroke-width="2" stroke-linejoin="round"/><line x1="24" y1="6" x2="24" y2="30" stroke="#e54d42" stroke-width="2.2" stroke-dasharray="4 3"/></svg>`;
      case 'valley':
        return `<svg viewBox="0 0 48 34" class="fold-card-svg"><polygon points="4,8 24,26 44,8 44,20 24,31 4,20" fill="#93c5fd" stroke="#3a3026" stroke-width="2" stroke-linejoin="round"/><line x1="24" y1="6" x2="24" y2="31" stroke="#2f80ed" stroke-width="2.2" stroke-dasharray="4 3"/></svg>`;
      case 'inside':
        return `<svg viewBox="0 0 48 34" class="fold-card-svg"><polygon points="6,28 24,6 42,28" fill="#fca5a5" stroke="#3a3026" stroke-width="2" stroke-linejoin="round"/><polygon points="15,28 24,15 33,28" fill="#e54d42" stroke="#3a3026" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
      case 'outside':
        return `<svg viewBox="0 0 48 34" class="fold-card-svg"><polygon points="10,28 24,8 38,28" fill="#fde68a" stroke="#3a3026" stroke-width="2" stroke-linejoin="round"/><path d="M12,18 L4,12 M36,18 L44,12" stroke="#1d9a8a" stroke-width="2.5" stroke-linecap="round"/></svg>`;
      case 'corner':
        return `<svg viewBox="0 0 48 34" class="fold-card-svg"><polygon points="8,6 32,6 40,14 40,29 8,29" fill="#bbf7d0" stroke="#3a3026" stroke-width="2" stroke-linejoin="round"/><polygon points="32,6 40,14 32,14" fill="#2fa65a" stroke="#3a3026" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
      case 'pleat':
        return `<svg viewBox="0 0 48 34" class="fold-card-svg"><polyline points="4,26 14,10 24,24 34,10 44,26" fill="none" stroke="#3a3026" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><polyline points="4,26 14,10 24,24 34,10 44,26" fill="none" stroke="#f2a93b" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
      case 'cut':
        return `<svg viewBox="0 0 48 34" class="fold-card-svg"><line x1="8" y1="26" x2="40" y2="8" stroke="#e54d42" stroke-width="2.4" stroke-dasharray="4 3"/><circle cx="14" cy="24" r="4.5" fill="none" stroke="#3a3026" stroke-width="2"/><circle cx="22" cy="27" r="4.5" fill="none" stroke="#3a3026" stroke-width="2"/></svg>`;
      case 'erase':
        return `<svg viewBox="0 0 48 34" class="fold-card-svg"><rect x="11" y="11" width="26" height="14" rx="3" transform="rotate(-18 24 18)" fill="#f8b4b4" stroke="#3a3026" stroke-width="2"/><line x1="23" y1="9" x2="27" y2="25" stroke="#3a3026" stroke-width="2"/></svg>`;
    }
  }

  private renderWorkshop(): void {
    const bp = this.ctrl.getEditorBlueprint();
    const report = this.ctrl.getEditorReport();
    const sheetId = this.ctrl.getSelectedSheetId();
    const sheet = bp.sheets.find((s) => s.id === sheetId) ?? bp.sheets[0];
    const toolMode = this.ctrl.getEditorToolMode();
    const snapOn = this.ctrl.isSnapEnabled();
    const opts = this.ctrl.getDefaultFoldOptions();
    const selectedFoldId = this.ctrl.getSelectedFoldId();
    const selectedFold = selectedFoldId
      ? sheet.folds.find((f) => f.id === selectedFoldId) ?? null
      : null;
    const selectedFoldIdx = selectedFold ? sheet.folds.indexOf(selectedFold) : -1;
    const allBlueprints = this.ctrl.getBlueprints();

    const wrap = document.createElement('div');
    wrap.className = 'workshop-screen';

    // 1. TOP BAR: Left (戻る + 折り紙エディター), Center (①えらぶ→②おる→③くみたてる→④かざる), Right (▶試す / ? / 保存)
    const top = document.createElement('div');
    top.className = 'workshop-topbar';
    top.innerHTML = `
      <div class="workshop-topbar-group">
        <button class="paper-btn small" data-ws="back">◀ 戻る</button>
        <span class="workshop-title-badge">✂ 折り紙エディター</span>
        <input class="text-input workshop-name-input" data-ws="name" value="${this.esc(bp.name)}" placeholder="機体名" />
      </div>

      <div class="workflow-steps" role="tablist" aria-label="制作ステップ">
        <button class="workflow-pill ${this.workflowStep === 1 ? 'active' : ''}" data-step="1">① えらぶ</button>
        <span class="workflow-arrow">›</span>
        <button class="workflow-pill ${this.workflowStep === 2 ? 'active' : ''}" data-step="2">② おる</button>
        <span class="workflow-arrow">›</span>
        <button class="workflow-pill ${this.workflowStep === 3 ? 'active' : ''}" data-step="3">③ くみたてる</button>
        <span class="workflow-arrow">›</span>
        <button class="workflow-pill ${this.workflowStep === 4 ? 'active' : ''}" data-step="4">④ かざる</button>
      </div>

      <div class="workshop-topbar-group">
        <button class="paper-btn small ${this.leftCollapsed ? '' : 'active'}" data-ws="toggle_left" title="左パネル開閉">◀ ツール</button>
        <button class="paper-btn small ${this.rightCollapsed ? '' : 'active'}" data-ws="toggle_right" title="右パネル開閉">性能 ▶</button>
        <button class="paper-btn small primary" data-ws="test">▶ 試す</button>
        <button class="paper-btn small gold" data-ws="toggle_help" title="操作ガイドを開く">？</button>
        <button class="paper-btn small green" data-ws="save">💾 保存</button>
      </div>
    `;
    wrap.appendChild(top);

    const body = document.createElement('div');
    body.className = 'workshop-body';

    // 2. LEFT PANEL: 4 Mode Tabs (おる / つくる / パーツ / ペイント)
    const left = document.createElement('div');
    left.className = `paper-panel-translucent workshop-panel left ${this.leftCollapsed ? 'collapsed' : ''}`;
    left.innerHTML = `
      <div class="workshop-tabs-4">
        <button class="workshop-tab ${this.leftTab === 'fold' ? 'active' : ''}" data-tab="fold">おる</button>
        <button class="workshop-tab ${this.leftTab === 'create' ? 'active' : ''}" data-tab="create">つくる</button>
        <button class="workshop-tab ${this.leftTab === 'parts' ? 'active' : ''}" data-tab="parts">パーツ</button>
        <button class="workshop-tab ${this.leftTab === 'paint' ? 'active' : ''}" data-tab="paint">ペイント</button>
      </div>
      ${this.renderLeftTabContent(bp, sheet, opts, snapOn, selectedFoldId)}
    `;
    body.appendChild(left);

    // 3. CENTER 3D VIEWPORT OVERLAY
    const center = document.createElement('div');
    center.className = 'workshop-center-overlay';

    const centerTop = document.createElement('div');
    centerTop.className = 'workshop-center-top';

    const hintInfo = this.getWorkshopHintText();
    const hintBar = document.createElement('div');
    hintBar.className = 'workshop-hint-bar';
    hintBar.innerHTML = `
      <span class="hint-badge">${this.esc(hintInfo.badge)}</span>
      <span class="hint-main">${this.esc(hintInfo.text)}</span>
      ${hintInfo.sub ? `<span class="hint-sub">${this.esc(hintInfo.sub)}</span>` : ''}
    `;
    centerTop.appendChild(hintBar);

    const isFlat = this.ctrl.isFlatView();
    const gridOn = this.ctrl.isGridVisible();
    const viewBar = document.createElement('div');
    viewBar.className = 'paper-panel-translucent workshop-view-bar';
    viewBar.innerHTML = `
      <button class="paper-btn small ${isFlat ? 'teal' : ''}" data-ws="view_flat">🗺 上から(平面)</button>
      <button class="paper-btn small ${!isFlat ? 'teal' : ''}" data-ws="view_3d">🎲 3Dで見る</button>
      <button class="paper-btn small ${gridOn ? 'active' : ''}" data-ws="toggle_grid"># グリッド</button>
      <button class="paper-btn small ${opts.symmetric ? 'active' : ''}" data-ws="toggle_sym">🪞 左右対称</button>
      <button class="paper-btn small" data-ws="undo" title="もどす (Ctrl+Z)" ${this.ctrl.canUndo() ? '' : 'disabled'}>↩</button>
      <button class="paper-btn small" data-ws="redo" title="やりなおす (Ctrl+Y)" ${this.ctrl.canRedo() ? '' : 'disabled'}>↪</button>
    `;
    centerTop.appendChild(viewBar);
    center.appendChild(centerTop);

    const centerBottom = document.createElement('div');
    centerBottom.className = 'workshop-center-bottom';

    // Floating tactile Angle Control Bar when a fold is selected
    if (selectedFold) {
      const isCut = selectedFold.foldType === 'cut';
      const angleBar = document.createElement('div');
      angleBar.className = 'paper-panel-translucent workshop-angle-bar';
      angleBar.innerHTML = `
        <div class="angle-bar-head">
          <div class="angle-bar-title">
            <span class="tag-chip accent">折り目 #${selectedFoldIdx + 1}</span>
            <strong>${FOLD_TYPE_LABELS[selectedFold.foldType]}</strong>
            ${isCut ? '' : `<span class="angle-readout" data-ws="live_angle_val">${selectedFold.angle}°</span>`}
          </div>
          <div class="angle-bar-actions">
            <button class="paper-btn small ${selectedFold.foldType === 'mountain' ? 'primary' : ''}" data-live-ft="mountain">⛰ 山折り</button>
            <button class="paper-btn small ${selectedFold.foldType === 'valley' ? 'blue' : ''}" data-live-ft="valley">🏞 谷折り</button>
            <button class="paper-btn small" data-live-flip-side title="動く側を反転">⇄ 反転</button>
            <button class="paper-btn small ${selectedFold.symmetric ? 'active' : ''}" data-live-sym>🪞 対称</button>
            <button class="paper-btn small" data-live-delete title="削除">🗑</button>
            <button class="paper-btn small" data-live-close title="閉じる">✕</button>
          </div>
        </div>
        ${
          isCut
            ? `<div style="font-size:11px;color:var(--ink-soft);font-weight:700;">✂ 切断モード：矢印側の紙を切り落とします。「反転」で残す側を切替できます。</div>`
            : `
          <div class="angle-slider-wrap">
            <input type="range" min="0" max="180" value="${selectedFold.angle}" data-ws="live_angle_slider" />
            <div class="angle-presets">
              <button class="paper-btn small ${selectedFold.angle === 45 ? 'active' : ''}" data-live-preset="45">45°</button>
              <button class="paper-btn small ${selectedFold.angle === 90 ? 'active' : ''}" data-live-preset="90">90°</button>
              <button class="paper-btn small ${selectedFold.angle === 135 ? 'active' : ''}" data-live-preset="135">135°</button>
              <button class="paper-btn small ${selectedFold.angle === 180 ? 'active' : ''}" data-live-preset="180">180°</button>
            </div>
          </div>
          <div class="angle-bar-foot">
            <label class="hinge-check">
              <input type="checkbox" data-live-hinge ${selectedFold.isHinge ? 'checked' : ''} />
              <span>変形ヒンジ (Rキー変形)</span>
            </label>
            ${
              selectedFold.isHinge
                ? `<div class="alt-angle-inline">
                    <span>変形後: <strong data-ws="live_alt_val">${selectedFold.altAngle}°</strong></span>
                    <input type="range" min="0" max="180" value="${selectedFold.altAngle}" data-ws="live_alt_slider" />
                  </div>`
                : ''
            }
          </div>
        `
        }
      `;
      centerBottom.appendChild(angleBar);
    }

    // Bottom viewport row: Bottom-Left Camera Controls + Bottom-Center 素材(かみ) Swatch Bar
    const viewportControlsRow = document.createElement('div');
    viewportControlsRow.className = 'viewport-bottom-row';
    viewportControlsRow.innerHTML = `
      <div class="paper-panel-translucent cam-quick-cluster">
        <button class="paper-btn small ${toolMode === 'crease' ? 'teal' : ''}" data-tool="crease" title="紙の上をドラッグして折り線を引く">✂ 折る</button>
        <button class="paper-btn small ${toolMode === 'camera' ? 'teal' : ''}" data-tool="camera" title="ドラッグで視点を回転">🎥 視点</button>
        <button class="paper-btn small" data-cam="iso" title="視点をリセット">↺</button>
        <button class="paper-btn small" data-cam="top" title="真上から見る">上</button>
        <button class="paper-btn small" data-cam="front" title="正面から見る">正</button>
      </div>

      <div class="paper-panel-translucent material-swatch-bar">
        <span class="material-bar-label">素材 (かみ)</span>
        <div class="material-swatch-list">
          ${PAPER_SWATCH_META.map(
            (m) => `
            <button class="material-chip ${sheet.paperType === m.id ? 'selected' : ''}" data-mat-swatch="${m.id}" title="${PAPER_TYPES[m.id].label}：${PAPER_TYPES[m.id].desc}">
              <span class="material-dot" style="background:${m.bg};"></span>
              <span>${m.short}</span>
            </button>`
          ).join('')}
        </div>
      </div>
    `;
    centerBottom.appendChild(viewportControlsRow);
    center.appendChild(centerBottom);
    body.appendChild(center);

    // 4. RIGHT PANEL: 設計コスト XX/100 + Compact Stats + パーツ構成 (レイヤー)
    const right = document.createElement('div');
    right.className = `paper-panel-translucent workshop-panel right ${this.rightCollapsed ? 'collapsed' : ''}`;
    const costPct = Math.min(100, Math.max(2, report.stats.designCost));
    right.innerHTML = `
      <div class="panel-section">
        <div class="panel-section-title">
          <span>⚖ 設計コスト</span>
          <span class="tag-chip accent">${VEHICLE_CLASS_LABELS[report.vehicleClass]}</span>
        </div>
        <div class="cost-header-row" style="color:${report.stats.overCost ? '#c53030' : 'var(--ink)'};">
          <span>コスト使用量</span>
          <strong>${report.stats.designCost} / 100</strong>
        </div>
        <div class="stat-bar-track" style="height:10px;margin-bottom:8px;">
          <div class="stat-bar-fill" style="width:${costPct}%;background:${report.stats.overCost ? '#e54d42' : '#1d9a8a'};"></div>
        </div>
        ${report.warnings.map((w) => `<div class="warning-banner" style="margin-bottom:6px;">⚠ ${this.esc(w)}</div>`).join('')}

        ${this.renderStatBar('耐久力 (HP)', report.stats.maxHp, 340, '#2fa65a')}
        ${this.renderStatBar('攻撃力', report.stats.attack, 80, '#e54d42')}
        ${this.renderStatBar('機動性', report.stats.moveSpeed, 90, '#1d9a8a')}
        ${this.renderStatBar('飛行性能', report.stats.flightPower, 95, '#5b5ce6')}
        ${this.renderStatBar('防御力', report.stats.defense, 80, '#2f80ed')}
      </div>

      <div class="panel-section layer-panel-section">
        <div class="panel-section-title">
          <span>📚 パーツ構成 (レイヤー)</span>
          <span style="font-size:10px;color:var(--ink-soft);">${bp.sheets.length}/10</span>
        </div>
        <div class="layer-list">
          ${bp.sheets
            .map((s) => {
              const hidden = this.ctrl.isSheetHidden(s.id);
              const partInfo = report.parts.find((p) => p.sheetId === s.id);
              const roleLabel = partInfo ? PART_LABELS[partInfo.category] : 'パーツ';
              return `
                <div class="layer-row ${s.id === sheet.id ? 'selected' : ''} ${hidden ? 'is-hidden' : ''}" data-layer-select="${s.id}">
                  <button class="layer-eye-btn" data-layer-eye="${s.id}" title="${hidden ? '表示する' : '非表示にする'}">
                    ${hidden ? '🚫' : '👁'}
                  </button>
                  <span class="layer-color-dot" style="background:${s.color};"></span>
                  <div class="layer-name-col">
                    <div class="layer-name">${this.esc(s.name)}</div>
                    <div class="layer-sub">${roleLabel}・折り目${s.folds.length}</div>
                  </div>
                </div>`;
            })
            .join('')}
        </div>
        <div class="btn-grid-3" style="margin-top:6px;">
          <button class="paper-btn small teal" data-ws="add_square">＋ 追加</button>
          <button class="paper-btn small" data-ws="dup_sheet">複製</button>
          <button class="paper-btn small" data-ws="del_sheet" ${bp.sheets.length <= 1 ? 'disabled' : ''}>削除</button>
        </div>
      </div>
    `;
    body.appendChild(right);

    wrap.appendChild(body);

    // 5. BOTTOM BAR: テンプレート (はじめからつくる) + ＋ 自由につくる (まっさらから)
    const bottomBar = document.createElement('div');
    bottomBar.className = 'workshop-bottom-bar';
    bottomBar.innerHTML = `
      <div class="template-bar-label">テンプレート<br/><span>はじめからつくる</span></div>
      <div class="template-strip">
        ${allBlueprints
          .map((t) => {
            const shortName = t.name.replace(/\s*\([^)]*\)/g, '');
            const isCurrent = t.id === bp.id;
            const icon =
              t.id.includes('tank')
                ? '🛡'
                : t.id.includes('fighter')
                ? '✈'
                : t.id.includes('bomber')
                ? '💣'
                : t.id.includes('robot')
                ? '🤖'
                : t.id.includes('dragon')
                ? '🐉'
                : '📄';
            return `
              <button class="template-card ${isCurrent ? 'active' : ''}" data-load-template="${t.id}">
                <span class="template-icon">${icon}</span>
                <span class="template-name">${this.esc(shortName)}</span>
              </button>`;
          })
          .join('')}
        <button class="template-card blank-card" data-ws="new_blank">
          <span class="template-icon">＋</span>
          <span class="template-name">自由につくる<small>まっさらから</small></span>
        </button>
      </div>
      <button class="paper-btn small primary" style="white-space:nowrap;" data-ws="go_battle">⚔ バトルへ</button>
    `;
    wrap.appendChild(bottomBar);

    // 6. HELP / GESTURE GUIDE MODAL OVERLAY
    if (this.showHelpGuide) {
      wrap.appendChild(this.renderWorkshopHelpModal());
    }

    this.root.appendChild(wrap);
    this.bindWorkshopEvents(wrap, sheet, selectedFold, allBlueprints);
  }

  private renderLeftTabContent(
    bp: OrigamiBlueprint,
    sheet: OrigamiSheet,
    opts: { foldType: FoldType; angle: number; side: 1 | -1; symmetric: boolean },
    snapOn: boolean,
    selectedFoldId: string | null
  ): string {
    if (this.leftTab === 'create') {
      return `
        <div class="panel-section">
          <div class="panel-section-title"><span>📄 紙を追加する</span></div>
          <div class="btn-grid-2" style="margin-bottom:6px;">
            <button class="paper-btn small teal" data-ws="add_square">＋ 正方形</button>
            <button class="paper-btn small teal" data-ws="add_rect">＋ 長方形</button>
          </div>
          <button class="paper-btn small gold" style="width:100%;" data-ws="new_blank">✨ まっさらから作る</button>
        </div>

        <div class="panel-section">
          <div class="panel-section-title">
            <span>⚡ かんたん基本折り</span>
            <span style="font-size:10px;color:var(--ink-soft);">1タップで折れる</span>
          </div>
          <div class="btn-grid-2">
            <button class="paper-btn small" data-preset="center_v">縦に半分</button>
            <button class="paper-btn small" data-preset="center_h">横に半分</button>
            <button class="paper-btn small" data-preset="wing">翼折り</button>
            <button class="paper-btn small" data-preset="nose">先端折り</button>
            <button class="paper-btn small" data-preset="diag">対角線</button>
            <button class="paper-btn small" data-preset="side">側面折り</button>
          </div>
        </div>
      `;
    }

    if (this.leftTab === 'parts') {
      const report = this.ctrl.getEditorReport();
      const myPart = report.parts.find((p) => p.sheetId === sheet.id);
      return `
        <div class="panel-section">
          <div class="panel-section-title"><span>📐 サイズと配置位置</span></div>
          <div class="slider-row">
            <div class="slider-row-head"><span>幅 / 長さ</span><span>${sheet.width.toFixed(1)} × ${sheet.height.toFixed(1)}</span></div>
            <input type="range" min="0.4" max="3.5" step="0.1" value="${sheet.width}" data-ws="sheet_w" />
            <input type="range" min="0.4" max="3.5" step="0.1" value="${sheet.height}" data-ws="sheet_h" />
          </div>
          <div class="slider-row">
            <div class="slider-row-head"><span>位置 (X / Y / Z)</span><span>${sheet.offset.map((v) => v.toFixed(1)).join(', ')}</span></div>
            <input type="range" min="-1.8" max="1.8" step="0.1" value="${sheet.offset[0]}" data-ws="off_x" />
            <input type="range" min="0.0" max="1.8" step="0.1" value="${sheet.offset[1]}" data-ws="off_y" />
            <input type="range" min="-1.8" max="1.8" step="0.1" value="${sheet.offset[2]}" data-ws="off_z" />
          </div>
        </div>

        <div class="panel-section">
          <div class="panel-section-title"><span>🤖 パーツの役割</span></div>
          <select class="text-input" style="font-size:12px;" data-part-override="${sheet.id}">
            ${Object.entries(PART_LABELS)
              .map(([k, lbl]) => `<option value="${k}" ${(myPart?.category ?? 'body') === k ? 'selected' : ''}>${lbl}</option>`)
              .join('')}
          </select>
        </div>

        <div class="panel-section">
          <div class="panel-section-title"><span>🎮 戦闘アクション割り当て</span></div>
          ${this.renderAbilitySelect('通常攻撃 (左)', 'normal', bp.loadout.normal, 'normal')}
          ${this.renderAbilitySelect('特殊攻撃 (右)', 'special', bp.loadout.special, 'special')}
          ${this.renderAbilitySelect('能力1 (Q)', 'skillQ', bp.loadout.skillQ, 'skill')}
          ${this.renderAbilitySelect('能力2 (E)', 'skillE', bp.loadout.skillE, 'skill')}
        </div>
      `;
    }

    if (this.leftTab === 'paint') {
      return `
        <div class="panel-section">
          <div class="panel-section-title"><span>🎨 おりがみの色</span></div>
          <div class="color-swatches">
            ${COLOR_PALETTE.map(
              (hex) =>
                `<div class="color-swatch ${sheet.color.toLowerCase() === hex.toLowerCase() ? 'selected' : ''}" style="background:${hex};" data-color="${hex}"></div>`
            ).join('')}
          </div>
        </div>

        <div class="panel-section">
          <div class="panel-section-title"><span>📜 紙の素材</span></div>
          <select class="text-input" data-ws="paper_type">
            ${Object.values(PAPER_TYPES)
              .map(
                (pt) =>
                  `<option value="${pt.id}" ${sheet.paperType === pt.id ? 'selected' : ''}>${pt.label}（${pt.desc}）</option>`
              )
              .join('')}
          </select>
        </div>

        <div class="panel-section">
          <div class="panel-section-title"><span>🔄 変形プレビュー</span></div>
          <button class="paper-btn small gold" style="width:100%;" data-ws="preview_transform">
            変形テスト切替 (${Math.round(this.ctrl.getTransformPreview() * 100)}%)
          </button>
        </div>
      `;
    }

    // Default tab: 'fold' (おる) — Visual diagram cards matching creator's mockup!
    return `
      <div class="panel-section">
        <div class="panel-section-title"><span>折り方ツール</span></div>
        <div class="fold-tool-grid">
          <button class="fold-tool-card ${opts.foldType === 'mountain' ? 'active' : ''}" data-ft="mountain">
            ${this.renderFoldIconSvg('mountain')}
            <span>やまおり</span>
          </button>
          <button class="fold-tool-card ${opts.foldType === 'valley' ? 'active' : ''}" data-ft="valley">
            ${this.renderFoldIconSvg('valley')}
            <span>たにおり</span>
          </button>
          <button class="fold-tool-card ${opts.foldType === 'inside_reverse' ? 'active' : ''}" data-ft="inside_reverse">
            ${this.renderFoldIconSvg('inside')}
            <span>おりこむ</span>
          </button>
          <button class="fold-tool-card ${opts.foldType === 'outside_reverse' ? 'active' : ''}" data-ft="outside_reverse">
            ${this.renderFoldIconSvg('outside')}
            <span>ひろげる</span>
          </button>
          <button class="fold-tool-card" data-preset="corner_fold" title="角をワンタップで折る">
            ${this.renderFoldIconSvg('corner')}
            <span>かどをおる</span>
          </button>
          <button class="fold-tool-card ${opts.foldType === 'pleat' ? 'active' : ''}" data-ft="pleat">
            ${this.renderFoldIconSvg('pleat')}
            <span>たたむ</span>
          </button>
          <button class="fold-tool-card ${opts.foldType === 'cut' ? 'active' : ''}" data-ft="cut">
            ${this.renderFoldIconSvg('cut')}
            <span>カット</span>
          </button>
          <button class="fold-tool-card" data-ws="erase_fold" title="選択中の折り目（または最後の折り目）を消す">
            ${this.renderFoldIconSvg('erase')}
            <span>けす</span>
          </button>
        </div>

        <div class="btn-grid-2" style="margin-top:6px;">
          <button class="paper-btn small" data-ws="undo" ${this.ctrl.canUndo() ? '' : 'disabled'}>↩ もどす</button>
          <button class="paper-btn small" data-ws="redo" ${this.ctrl.canRedo() ? '' : 'disabled'}>↪ やりなおす</button>
        </div>
      </div>

      <div class="panel-section">
        <div class="panel-section-title">
          <span>📋 折り目リスト (${sheet.folds.length})</span>
          <span style="font-size:10px;color:var(--ink-soft);">押すと角度調整</span>
        </div>
        ${
          sheet.folds.length === 0
            ? '<div style="font-size:11px;color:var(--ink-soft);line-height:1.4;">紙の上をドラッグして折り線を引いてみよう！</div>'
            : sheet.folds
                .map(
                  (f, idx) => `
              <div class="fold-list-item ${f.id === selectedFoldId ? 'selected' : ''}" data-select-fold="${f.id}">
                <span class="fold-list-label">
                  <strong>#${idx + 1}</strong> ${FOLD_TYPE_LABELS[f.foldType]} ${f.foldType === 'cut' ? '' : `${f.angle}°`}${f.isHinge ? ' 🔄' : ''}
                </span>
                <button class="paper-btn small" data-del-fold="${f.id}" title="削除">✕</button>
              </div>`
                )
                .join('')
        }
      </div>
    `;
  }

  private renderWorkshopHelpModal(): HTMLElement {
    const modal = document.createElement('div');
    modal.className = 'modal-screen help-modal-backdrop';
    modal.innerHTML = `
      <div class="paper-panel modal-box help-modal-box">
        <div class="modal-header">
          <h2>📖 折り紙エディター 操作ガイド</h2>
          <button class="paper-btn small" data-help-close>✕ 閉じる</button>
        </div>
        <div class="modal-body">
          <div class="gesture-cards-row">
            <div class="gesture-card">
              <div class="gesture-icon">👆</div>
              <div class="gesture-title">ドラッグでパーツを動かす・折る</div>
              <div class="gesture-desc">紙の上をドラッグ（または2点タップ）で折り線を引いてすぐ折れます</div>
            </div>
            <div class="gesture-card">
              <div class="gesture-icon">🤏</div>
              <div class="gesture-title">ピンチで拡大・縮小</div>
              <div class="gesture-desc">PCはマウスホイール、iPadは2本指ピンチでズームできます</div>
            </div>
            <div class="gesture-card">
              <div class="gesture-icon">✌️</div>
              <div class="gesture-title">2本指でまわす</div>
              <div class="gesture-desc">PCは右ドラッグ、iPadは2本指（または「🎥 視点」ボタン）で回転</div>
            </div>
          </div>

          <div class="help-steps-grid">
            <div class="help-step-card">
              <div class="help-step-num">① えらぶ</div>
              <div class="help-step-title">テンプレートや紙を選ぶ</div>
              <div class="help-step-desc">下のテンプレートから選ぶか「＋ 自由につくる」でまっさらな紙からスタート！</div>
            </div>
            <div class="help-step-card">
              <div class="help-step-num">② おる</div>
              <div class="help-step-title">折り線を引いて角度調整</div>
              <div class="help-step-desc">左の「やまおり / たにおり」等を選び、紙の上をドラッグ！下のバーで角度を調整できます。</div>
            </div>
            <div class="help-step-card">
              <div class="help-step-num">③ くみたてる</div>
              <div class="help-step-title">パーツ追加・レイヤー整理</div>
              <div class="help-step-desc">右パネルでパーツを追加・複製・表示切替し、サイズや位置を組み上げます。</div>
            </div>
            <div class="help-step-card">
              <div class="help-step-num">④ かざる</div>
              <div class="help-step-title">素材・色を選んでテスト！</div>
              <div class="help-step-desc">下の「素材(かみ)」バーやペイントで仕上げたら、右上の「▶ 試す」ですぐ出撃！</div>
            </div>
          </div>

          <div style="display:flex;justify-content:center;margin-top:4px;">
            <button class="paper-btn primary" data-help-close>わかった！制作をはじめる</button>
          </div>
        </div>
      </div>
    `;

    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        this.showHelpGuide = false;
        this.render();
      }
    });
    modal.querySelectorAll('[data-help-close]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.ctrl.playUiClick();
        this.showHelpGuide = false;
        this.render();
      });
    });

    return modal;
  }

  private renderStatBar(label: string, val: number, max: number, color: string): string {
    const pct = Math.min(100, Math.max(2, Math.round((val / max) * 100)));
    return `
      <div class="stat-bar-row">
        <div class="stat-bar-head"><span>${label}</span><span>${val}</span></div>
        <div class="stat-bar-track"><div class="stat-bar-fill" style="width:${pct}%;background:${color};"></div></div>
      </div>
    `;
  }

  private renderAbilitySelect(
    label: string,
    slot: 'normal' | 'special' | 'skillQ' | 'skillE',
    current: AbilityId,
    filterType: 'normal' | 'special' | 'skill'
  ): string {
    const options = Object.values(ABILITY_SPECS).filter((a) => a.slotType === filterType);
    return `
      <div style="margin-bottom:5px;font-size:11px;">
        <div style="font-weight:700;margin-bottom:2px;">${label}</div>
        <select class="text-input" style="padding:3px 6px;font-size:11px;" data-ability-slot="${slot}">
          ${options.map((a) => `<option value="${a.id}" ${a.id === current ? 'selected' : ''}>${a.label}（${a.desc}）</option>`).join('')}
        </select>
      </div>
    `;
  }

  private bindWorkshopEvents(
    wrap: HTMLElement,
    sheet: OrigamiSheet,
    selectedFold: FoldOperation | null,
    allBlueprints: OrigamiBlueprint[]
  ): void {
    wrap.querySelector('[data-ws="back"]')?.addEventListener('click', () => {
      this.ctrl.playUiClick();
      this.showHelpGuide = false;
      this.ctrl.clearPendingFoldPoints();
      this.ctrl.setScreen('title');
    });
    wrap.querySelector('[data-ws="name"]')?.addEventListener('change', (e) => {
      const val = (e.target as HTMLInputElement).value.trim() || '無名の折り紙';
      this.ctrl.mutateEditor((bp) => {
        bp.name = val;
      });
    });
    wrap.querySelectorAll('[data-ws="undo"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.ctrl.playUiClick();
        this.ctrl.undoEditor();
      });
    });
    wrap.querySelectorAll('[data-ws="redo"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.ctrl.playUiClick();
        this.ctrl.redoEditor();
      });
    });

    // 4-Step Workflow Pills
    wrap.querySelectorAll('[data-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.ctrl.playUiClick();
        const step = Number(btn.getAttribute('data-step')) as WorkflowStep;
        this.workflowStep = step;
        if (step === 1) {
          this.leftTab = 'create';
          this.ctrl.setEditorToolMode('crease');
        } else if (step === 2) {
          this.leftTab = 'fold';
          this.ctrl.setEditorToolMode('crease');
        } else if (step === 3) {
          this.leftTab = 'parts';
          this.ctrl.setEditorToolMode('fold');
        } else if (step === 4) {
          this.leftTab = 'paint';
          this.ctrl.setEditorToolMode('camera');
        }
      });
    });

    // Mode switcher buttons
    wrap.querySelectorAll('[data-tool]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.ctrl.playUiClick();
        const m = btn.getAttribute('data-tool') as EditorToolMode;
        this.ctrl.setEditorToolMode(m);
      });
    });

    wrap.querySelector('[data-ws="toggle_help"]')?.addEventListener('click', () => {
      this.ctrl.playUiClick();
      this.showHelpGuide = !this.showHelpGuide;
      this.render();
    });
    wrap.querySelector('[data-ws="toggle_left"]')?.addEventListener('click', () => {
      this.ctrl.playUiClick();
      this.leftCollapsed = !this.leftCollapsed;
      this.render();
    });
    wrap.querySelector('[data-ws="toggle_right"]')?.addEventListener('click', () => {
      this.ctrl.playUiClick();
      this.rightCollapsed = !this.rightCollapsed;
      this.render();
    });
    wrap.querySelector('[data-ws="view_flat"]')?.addEventListener('click', () => {
      this.ctrl.playUiClick();
      this.ctrl.setFlatTopView(true);
    });
    wrap.querySelector('[data-ws="view_3d"]')?.addEventListener('click', () => {
      this.ctrl.playUiClick();
      this.ctrl.setFlatTopView(false);
    });
    wrap.querySelector('[data-ws="toggle_grid"]')?.addEventListener('click', () => {
      this.ctrl.playUiClick();
      this.ctrl.setGridVisible(!this.ctrl.isGridVisible());
    });
    wrap.querySelector('[data-ws="go_battle"]')?.addEventListener('click', () => {
      this.ctrl.playUiClick();
      this.ctrl.saveEditorBlueprint();
      this.ctrl.clearPendingFoldPoints();
      this.ctrl.setScreen('quickmatch');
    });
    wrap.querySelector('[data-ws="erase_fold"]')?.addEventListener('click', () => {
      this.ctrl.playUiClick();
      if (sheet.folds.length === 0) {
        this.showToast('消す折り目がありません');
        return;
      }
      const targetId = selectedFold?.id ?? sheet.folds[sheet.folds.length - 1].id;
      this.ctrl.mutateEditor((bp) => {
        const s = bp.sheets.find((x) => x.id === sheet.id);
        if (s) s.folds = s.folds.filter((f) => f.id !== targetId);
      });
    });
    wrap.querySelector('[data-ws="rotate_sheet_y"]')?.addEventListener('click', () => {
      this.ctrl.playUiClick();
      this.ctrl.mutateEditor((bp) => {
        const s = bp.sheets.find((x) => x.id === sheet.id);
        if (s) s.rotation[1] = Number(((s.rotation[1] + Math.PI / 4) % (Math.PI * 2)).toFixed(3));
      });
    });
    wrap.querySelector('[data-ws="center_sheet"]')?.addEventListener('click', () => {
      this.ctrl.playUiClick();
      this.ctrl.mutateEditor((bp) => {
        const s = bp.sheets.find((x) => x.id === sheet.id);
        if (s) s.offset = [0, 0.35, 0];
      });
    });
    wrap.querySelector('[data-ws="preview_transform"]')?.addEventListener('click', () => {
      this.ctrl.playUiClick();
      const next = this.ctrl.getTransformPreview() > 0.5 ? 0 : 1;
      this.ctrl.setTransformPreview(next);
      this.render();
    });
    wrap.querySelector('[data-ws="save"]')?.addEventListener('click', () => {
      this.ctrl.playUiClick();
      this.ctrl.saveEditorBlueprint();
    });
    wrap.querySelector('[data-ws="test"]')?.addEventListener('click', () => {
      this.ctrl.playUiClick();
      this.ctrl.saveEditorBlueprint();
      this.ctrl.clearPendingFoldPoints();
      this.ctrl.startMatch({
        mode: 'sandbox',
        map: 'craft_room',
        difficulty: 'normal',
        durationSec: 300,
      });
    });

    // Left panel 4 tabs
    wrap.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.ctrl.playUiClick();
        const t = btn.getAttribute('data-tab') as LeftPanelTab;
        this.leftTab = t;
        if (t === 'create') this.workflowStep = 1;
        else if (t === 'fold') {
          this.workflowStep = 2;
          if (this.ctrl.getEditorToolMode() === 'camera') this.ctrl.setEditorToolMode('crease');
        } else if (t === 'parts') this.workflowStep = 3;
        else if (t === 'paint') this.workflowStep = 4;
        this.render();
      });
    });

    // Camera presets
    wrap.querySelectorAll('[data-cam]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.ctrl.playUiClick();
        const preset = btn.getAttribute('data-cam') as 'iso' | 'top' | 'front' | 'side';
        this.ctrl.setCameraPreset(preset);
      });
    });

    // Bottom Material Swatch Bar
    wrap.querySelectorAll('[data-mat-swatch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.ctrl.playUiClick();
        const pt = btn.getAttribute('data-mat-swatch') as PaperTypeId;
        this.ctrl.mutateEditor((bp) => {
          const target = bp.sheets.find((s) => s.id === sheet.id);
          if (target) target.paperType = pt;
        });
      });
    });

    // Right Panel Layer List
    wrap.querySelectorAll('[data-layer-select]').forEach((row) => {
      row.addEventListener('click', (e) => {
        if ((e.target as HTMLElement).closest('[data-layer-eye]')) return;
        this.ctrl.playUiClick();
        const sid = row.getAttribute('data-layer-select')!;
        this.ctrl.selectSheet(sid);
      });
    });
    wrap.querySelectorAll('[data-layer-eye]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.ctrl.playUiClick();
        const sid = btn.getAttribute('data-layer-eye')!;
        this.ctrl.toggleSheetVisibility(sid);
      });
    });

    // Bottom Template Bar & Blank Creation
    wrap.querySelectorAll('[data-load-template]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.ctrl.playUiClick();
        const tid = btn.getAttribute('data-load-template')!;
        const found = allBlueprints.find((b) => b.id === tid);
        if (found) this.ctrl.loadTemplateInWorkshop(found);
      });
    });
    wrap.querySelectorAll('[data-ws="new_blank"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.ctrl.playUiClick();
        this.workflowStep = 2;
        this.leftTab = 'fold';
        this.ctrl.startBlankBlueprint();
      });
    });

    // Sheet add/dup/delete
    const addSheet = (w: number, h: number, label: string) => {
      this.ctrl.mutateEditor((bp) => {
        if (bp.sheets.length >= 10) {
          this.showToast('紙パーツは最大10枚までです');
          return;
        }
        const id = `sheet_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
        bp.sheets.push({
          id,
          name: `${label}${bp.sheets.length + 1}`,
          width: w,
          height: h,
          color: COLOR_PALETTE[bp.sheets.length % COLOR_PALETTE.length],
          paperType: 'normal',
          offset: [0, 0.35 + bp.sheets.length * 0.15, 0],
          rotation: [0, 0, 0],
          attachedTo: bp.sheets[0]?.id,
          folds: [],
        });
        this.ctrl.selectSheet(id);
      });
    };

    wrap.querySelectorAll('[data-ws="add_square"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.ctrl.playUiClick();
        addSheet(1.6, 1.6, '正方形パーツ');
      });
    });
    wrap.querySelectorAll('[data-ws="add_rect"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.ctrl.playUiClick();
        addSheet(2.2, 1.1, '長方形パーツ');
      });
    });
    wrap.querySelectorAll('[data-ws="dup_sheet"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.ctrl.playUiClick();
        this.ctrl.mutateEditor((bp) => {
          if (bp.sheets.length >= 10) return;
          const copy: OrigamiSheet = structuredClone(sheet);
          copy.id = `sheet_${Date.now()}`;
          copy.name = `${sheet.name} 複製`;
          copy.offset = [sheet.offset[0] + 0.3, sheet.offset[1] + 0.15, sheet.offset[2]];
          bp.sheets.push(copy);
          this.ctrl.selectSheet(copy.id);
        });
      });
    });
    wrap.querySelectorAll('[data-ws="del_sheet"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.ctrl.playUiClick();
        this.ctrl.mutateEditor((bp) => {
          if (bp.sheets.length <= 1) return;
          bp.sheets = bp.sheets.filter((s) => s.id !== sheet.id);
          this.ctrl.selectSheet(bp.sheets[0].id);
        });
      });
    });

    // Fold type visual cards & snap / sym toggles
    wrap.querySelectorAll('[data-ft]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.ctrl.playUiClick();
        const ft = btn.getAttribute('data-ft') as FoldType;
        this.ctrl.setDefaultFoldOptions({ foldType: ft });
        if (this.ctrl.getEditorToolMode() === 'camera') {
          this.ctrl.setEditorToolMode('crease');
        }
        if (selectedFold) {
          this.ctrl.mutateEditor((bp) => {
            const target = bp.sheets.find((s) => s.id === sheet.id);
            const f = target?.folds.find((x) => x.id === selectedFold.id);
            if (f) f.foldType = ft;
          });
        } else {
          this.render();
        }
      });
    });

    wrap.querySelector('[data-ws="toggle_snap"]')?.addEventListener('click', () => {
      this.ctrl.playUiClick();
      this.ctrl.setSnapEnabled(!this.ctrl.isSnapEnabled());
    });

    wrap.querySelector('[data-ws="toggle_sym"]')?.addEventListener('click', () => {
      this.ctrl.playUiClick();
      const cur = this.ctrl.getDefaultFoldOptions().symmetric;
      this.ctrl.setDefaultFoldOptions({ symmetric: !cur });
      this.render();
    });

    // One-tap preset creases (including かどをおる corner_fold)
    const presets: Record<string, [[number, number], [number, number]]> = {
      center_v: [[0, -0.5], [0, 0.5]],
      center_h: [[-0.5, 0], [0.5, 0]],
      wing: [[-0.22, -0.5], [-0.32, 0.5]],
      nose: [[-0.5, -0.28], [0.5, -0.28]],
      diag: [[-0.48, -0.48], [0.48, 0.48]],
      side: [[-0.34, -0.5], [-0.34, 0.5]],
      corner_fold: [[-0.5, -0.15], [-0.15, -0.5]],
    };
    wrap.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.ctrl.playUiClick();
        const key = btn.getAttribute('data-preset')!;
        const pair = presets[key];
        if (pair) {
          this.ctrl.addPresetFold(pair[0], pair[1]);
        }
      });
    });

    // Click fold in list to select & edit it
    wrap.querySelectorAll('[data-select-fold]').forEach((row) => {
      row.addEventListener('click', (e) => {
        if ((e.target as HTMLElement).closest('[data-del-fold]')) return;
        this.ctrl.playUiClick();
        const fid = row.getAttribute('data-select-fold')!;
        this.ctrl.selectFold(fid);
      });
    });

    wrap.querySelectorAll('[data-del-fold]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.ctrl.playUiClick();
        const fid = btn.getAttribute('data-del-fold')!;
        this.ctrl.mutateEditor((bp) => {
          const target = bp.sheets.find((s) => s.id === sheet.id);
          if (target) target.folds = target.folds.filter((f) => f.id !== fid);
        });
      });
    });

    // FLOATING ANGLE CONTROL BAR EVENTS
    if (selectedFold) {
      let sliderSnapshotTaken = false;
      const angleSlider = wrap.querySelector('[data-ws="live_angle_slider"]') as HTMLInputElement | null;
      const angleReadout = wrap.querySelector('[data-ws="live_angle_val"]');
      if (angleSlider) {
        angleSlider.addEventListener('pointerdown', () => {
          if (!sliderSnapshotTaken) {
            this.ctrl.pushEditorHistorySnapshot();
            sliderSnapshotTaken = true;
          }
        });
        angleSlider.addEventListener('input', () => {
          const val = Number(angleSlider.value);
          if (angleReadout) angleReadout.textContent = `${val}°`;
          this.ctrl.setDefaultFoldOptions({ angle: val });
          this.ctrl.updateSelectedFoldLive({ angle: val });
        });
        angleSlider.addEventListener('change', () => {
          sliderSnapshotTaken = false;
          this.render();
        });
      }

      wrap.querySelectorAll('[data-live-preset]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.ctrl.playUiClick();
          const deg = Number(btn.getAttribute('data-live-preset'));
          this.ctrl.setDefaultFoldOptions({ angle: deg });
          this.ctrl.mutateEditor((bp) => {
            const target = bp.sheets.find((s) => s.id === sheet.id);
            const f = target?.folds.find((x) => x.id === selectedFold.id);
            if (f) {
              f.angle = deg;
              if (!f.isHinge) f.altAngle = deg;
            }
          });
        });
      });

      wrap.querySelectorAll('[data-live-ft]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.ctrl.playUiClick();
          const ft = btn.getAttribute('data-live-ft') as FoldType;
          this.ctrl.setDefaultFoldOptions({ foldType: ft });
          this.ctrl.mutateEditor((bp) => {
            const target = bp.sheets.find((s) => s.id === sheet.id);
            const f = target?.folds.find((x) => x.id === selectedFold.id);
            if (f) f.foldType = ft;
          });
        });
      });

      wrap.querySelector('[data-live-flip-side]')?.addEventListener('click', () => {
        this.ctrl.playUiClick();
        this.ctrl.mutateEditor((bp) => {
          const target = bp.sheets.find((s) => s.id === sheet.id);
          const f = target?.folds.find((x) => x.id === selectedFold.id);
          if (f) f.side = f.side === 1 ? -1 : 1;
        });
      });

      wrap.querySelector('[data-live-sym]')?.addEventListener('click', () => {
        this.ctrl.playUiClick();
        this.ctrl.mutateEditor((bp) => {
          const target = bp.sheets.find((s) => s.id === sheet.id);
          const f = target?.folds.find((x) => x.id === selectedFold.id);
          if (f) f.symmetric = !f.symmetric;
        });
      });

      wrap.querySelector('[data-live-hinge]')?.addEventListener('change', (e) => {
        const checked = (e.target as HTMLInputElement).checked;
        this.ctrl.mutateEditor((bp) => {
          const target = bp.sheets.find((s) => s.id === sheet.id);
          const f = target?.folds.find((x) => x.id === selectedFold.id);
          if (f) {
            f.isHinge = checked;
            if (checked && f.altAngle === f.angle) {
              f.altAngle = f.angle > 45 ? 15 : 75;
            }
          }
        });
      });

      const altSlider = wrap.querySelector('[data-ws="live_alt_slider"]') as HTMLInputElement | null;
      const altVal = wrap.querySelector('[data-ws="live_alt_val"]');
      if (altSlider) {
        let altSnap = false;
        altSlider.addEventListener('pointerdown', () => {
          if (!altSnap) {
            this.ctrl.pushEditorHistorySnapshot();
            altSnap = true;
          }
        });
        altSlider.addEventListener('input', () => {
          const val = Number(altSlider.value);
          if (altVal) altVal.textContent = `${val}°`;
          this.ctrl.updateSelectedFoldLive({ altAngle: val });
        });
        altSlider.addEventListener('change', () => {
          altSnap = false;
          this.render();
        });
      }

      wrap.querySelector('[data-live-delete]')?.addEventListener('click', () => {
        this.ctrl.playUiClick();
        this.ctrl.mutateEditor((bp) => {
          const target = bp.sheets.find((s) => s.id === sheet.id);
          if (target) target.folds = target.folds.filter((f) => f.id !== selectedFold.id);
        });
      });

      wrap.querySelector('[data-live-close]')?.addEventListener('click', () => {
        this.ctrl.playUiClick();
        this.ctrl.selectFold(null);
      });
    }

    // Material & Color
    wrap.querySelector('[data-ws="paper_type"]')?.addEventListener('change', (e) => {
      const pt = (e.target as HTMLSelectElement).value as PaperTypeId;
      this.ctrl.mutateEditor((bp) => {
        const target = bp.sheets.find((s) => s.id === sheet.id);
        if (target) target.paperType = pt;
      });
    });

    wrap.querySelectorAll('[data-color]').forEach((el) => {
      el.addEventListener('click', () => {
        const hex = el.getAttribute('data-color')!;
        this.ctrl.mutateEditor((bp) => {
          const target = bp.sheets.find((s) => s.id === sheet.id);
          if (target) target.color = hex;
        });
      });
    });

    const bindNumSlider = (sel: string, setter: (s: OrigamiSheet, v: number) => void) => {
      wrap.querySelector(sel)?.addEventListener('change', (e) => {
        const v = Number((e.target as HTMLInputElement).value);
        this.ctrl.mutateEditor((bp) => {
          const target = bp.sheets.find((s) => s.id === sheet.id);
          if (target) setter(target, v);
        });
      });
    };
    bindNumSlider('[data-ws="sheet_w"]', (s, v) => (s.width = v));
    bindNumSlider('[data-ws="sheet_h"]', (s, v) => (s.height = v));
    bindNumSlider('[data-ws="off_x"]', (s, v) => (s.offset[0] = v));
    bindNumSlider('[data-ws="off_y"]', (s, v) => (s.offset[1] = v));
    bindNumSlider('[data-ws="off_z"]', (s, v) => (s.offset[2] = v));

    wrap.querySelectorAll('[data-part-override]').forEach((sel) => {
      sel.addEventListener('change', (e) => {
        const sid = sel.getAttribute('data-part-override')!;
        const cat = (e.target as HTMLSelectElement).value as PartCategoryId;
        this.ctrl.mutateEditor((bp) => {
          bp.partOverrides = { ...(bp.partOverrides ?? {}), [sid]: cat };
        });
      });
    });

    wrap.querySelectorAll('[data-ability-slot]').forEach((sel) => {
      sel.addEventListener('change', (e) => {
        const slot = sel.getAttribute('data-ability-slot') as 'normal' | 'special' | 'skillQ' | 'skillE';
        const val = (e.target as HTMLSelectElement).value as AbilityId;
        this.ctrl.mutateEditor((bp) => {
          bp.loadout[slot] = val;
        });
      });
    });
  }

  private renderBlueprints(): void {
    const all = this.ctrl.getBlueprints();
    const selectedId = this.ctrl.getSelectedBlueprint().id;
    const modal = document.createElement('div');
    modal.className = 'modal-screen';
    modal.innerHTML = `
      <div class="paper-panel modal-box">
        <div class="modal-header">
          <h2>📜 設計図一覧・共有コード</h2>
          <button class="paper-btn small" data-close>✕ 閉じる</button>
        </div>
        <div class="modal-body">
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <input class="text-input" style="flex:1;min-width:220px;" id="bp-import-input" placeholder="設計図コード (ORI1:...) を貼り付けてインポート" />
            <button class="paper-btn small teal" id="bp-import-btn">インポート</button>
          </div>
          <div class="card-grid">
            ${all
              .map(
                (bp) => `
              <div class="bp-card ${bp.id === selectedId ? 'selected' : ''}">
                <div class="bp-card-title">
                  <span>${this.esc(bp.name)}</span>
                  <span class="tag-chip">${bp.isStarter ? '初期設計図' : 'カスタム'}</span>
                </div>
                <div style="font-size:11px;color:var(--ink-soft);">
                  制作: ${this.esc(bp.author)} / 原作: ${this.esc(bp.originalAuthor)}<br/>
                  紙パーツ: ${bp.sheets.length}枚 / 折り目: ${bp.sheets.reduce((a, s) => a + s.folds.length, 0)}本
                </div>
                <div class="btn-grid-2" style="margin-top:auto;">
                  <button class="paper-btn small ${bp.id === selectedId ? 'green' : 'primary'}" data-bp-use="${bp.id}">
                    ${bp.id === selectedId ? '✓ 選択中' : '出撃に設定'}
                  </button>
                  <button class="paper-btn small teal" data-bp-edit="${bp.id}">工房で編集</button>
                  <button class="paper-btn small" data-bp-share="${bp.id}">コード出力</button>
                  ${
                    bp.isStarter
                      ? '<button class="paper-btn small" disabled>保護中</button>'
                      : `<button class="paper-btn small" data-bp-del="${bp.id}">削除</button>`
                  }
                </div>
              </div>`
              )
              .join('')}
          </div>
          <div id="bp-share-box" style="display:none;" class="panel-section">
            <div class="panel-section-title"><span>📋 設計図共有コード</span></div>
            <textarea class="text-input" id="bp-share-text" rows="3" readonly></textarea>
          </div>
        </div>
      </div>
    `;

    modal.querySelector('[data-close]')?.addEventListener('click', () => {
      this.ctrl.playUiClick();
      this.ctrl.setScreen('title');
    });
    modal.querySelector('#bp-import-btn')?.addEventListener('click', () => {
      const inp = modal.querySelector('#bp-import-input') as HTMLInputElement;
      if (this.ctrl.importBlueprintCode(inp.value)) {
        this.showToast('設計図をインポートしました！');
        this.render();
      } else {
        this.showToast('無効な設計図コードです');
      }
    });
    modal.querySelectorAll('[data-bp-use]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.ctrl.playUiClick();
        this.ctrl.selectBlueprint(btn.getAttribute('data-bp-use')!);
        this.render();
      });
    });
    modal.querySelectorAll('[data-bp-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.ctrl.playUiClick();
        const found = all.find((b) => b.id === btn.getAttribute('data-bp-edit'));
        if (found) this.ctrl.openInWorkshop(found);
      });
    });
    modal.querySelectorAll('[data-bp-share]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = all.find((b) => b.id === btn.getAttribute('data-bp-share'));
        if (!found) return;
        const code = this.ctrl.exportBlueprintCode(found);
        const box = modal.querySelector('#bp-share-box') as HTMLElement;
        const ta = modal.querySelector('#bp-share-text') as HTMLTextAreaElement;
        box.style.display = 'block';
        ta.value = code;
        ta.select();
        navigator.clipboard?.writeText(code).catch(() => {});
        this.showToast('設計図コードを出力しました（コピー可）');
      });
    });
    modal.querySelectorAll('[data-bp-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.ctrl.playUiClick();
        this.ctrl.deleteBlueprint(btn.getAttribute('data-bp-del')!);
        this.render();
      });
    });

    this.root.appendChild(modal);
  }

  private renderQuickMatch(): void {
    const modal = document.createElement('div');
    modal.className = 'modal-screen';
    modal.innerHTML = `
      <div class="paper-panel modal-box">
        <div class="modal-header">
          <h2>⚔ クイックマッチ・対戦設定</h2>
          <button class="paper-btn small" data-close>✕ 閉じる</button>
        </div>
        <div class="modal-body">
          <div class="panel-section">
            <div class="panel-section-title"><span>戦闘モードを選択</span></div>
            <div class="btn-grid-3">
              ${(Object.keys(COMBAT_MODE_LABELS) as CombatModeId[])
                .map(
                  (m) => `
                <button class="paper-btn small ${this.matchMode === m ? 'active' : ''}" data-mode="${m}">
                  <div><strong>${COMBAT_MODE_LABELS[m].name}</strong><div style="font-size:10px;font-weight:400;">${COMBAT_MODE_LABELS[m].desc}</div></div>
                </button>`
                )
                .join('')}
            </div>
          </div>

          <div class="panel-section">
            <div class="panel-section-title"><span>マップを選択</span></div>
            <div class="btn-grid-3">
              ${(Object.keys(MAP_LABELS) as MapId[])
                .map(
                  (mp) => `
                <button class="paper-btn small ${this.matchMap === mp ? 'active' : ''}" data-map="${mp}">
                  <div><strong>${MAP_LABELS[mp].name}</strong><div style="font-size:10px;font-weight:400;">${MAP_LABELS[mp].desc}</div></div>
                </button>`
                )
                .join('')}
            </div>
          </div>

          <div class="panel-section">
            <div class="panel-section-title"><span>CPUの強さ</span></div>
            <div class="btn-grid-3">
              ${(['easy', 'normal', 'hard'] as CpuDifficulty[])
                .map(
                  (d) =>
                    `<button class="paper-btn small ${this.matchDiff === d ? 'active' : ''}" data-diff="${d}">${CPU_DIFFICULTY_LABELS[d]}</button>`
                )
                .join('')}
            </div>
          </div>

          <button class="paper-btn blue" id="qm-online-btn">オンラインルームへ</button><button class="paper-btn primary" style="width:100%;font-size:18px;padding:13px;" id="qm-start-btn">
            🚀 CPU戦開始！（${this.esc(this.ctrl.getSelectedBlueprint().name)}）
          </button>
        </div>
      </div>
    `;

    modal.querySelector('[data-close]')?.addEventListener('click', () => {
      this.ctrl.playUiClick();
      this.ctrl.setScreen('title');
    });
    modal.querySelectorAll('[data-mode]').forEach((b) =>
      b.addEventListener('click', () => {
        this.matchMode = b.getAttribute('data-mode') as CombatModeId;
        this.render();
      })
    );
    modal.querySelectorAll('[data-map]').forEach((b) =>
      b.addEventListener('click', () => {
        this.matchMap = b.getAttribute('data-map') as MapId;
        this.render();
      })
    );
    modal.querySelectorAll('[data-diff]').forEach((b) =>
      b.addEventListener('click', () => {
        this.matchDiff = b.getAttribute('data-diff') as CpuDifficulty;
        this.render();
      })
    );
    modal.querySelector('#qm-online-btn')?.addEventListener('click',()=>{this.ctrl.openLobby();this.ctrl.setScreen('room');});
    modal.querySelector('#qm-start-btn')?.addEventListener('click', () => {
      this.ctrl.playUiClick();
      this.ctrl.startMatch({
        mode: this.matchMode,
        map: this.matchMap,
        difficulty: this.matchDiff,
        durationSec: 180,
      });
    });

    this.root.appendChild(modal);
  }

  private renderRoom(): void {
    const room = this.ctrl.getRoom();
    if (!room) {
      const modal=document.createElement('div');modal.className='modal-screen';
      modal.innerHTML=`<div class="paper-panel modal-box"><div class="modal-header"><h2>オンライン対戦</h2><button class="paper-btn small" data-close>✕ 戻る</button></div><div class="modal-body"><p>${this.esc(this.ctrl.networkStatus())}</p><input class="text-input" id="join-code" maxlength="6" placeholder="6文字のルームコード"><button class="paper-btn blue" id="join-now">ルーム参加</button><button class="paper-btn gold" id="new-now">ルーム作成</button><button class="paper-btn" id="offline-now">CPU戦（オフライン）</button></div></div>`;
      modal.querySelector('[data-close]')?.addEventListener('click',()=>this.ctrl.setScreen('title'));
      modal.querySelector('#join-now')?.addEventListener('click',()=>this.ctrl.joinRoom((modal.querySelector('#join-code') as HTMLInputElement).value));
      modal.querySelector('#new-now')?.addEventListener('click',()=>this.ctrl.createRoom());
      modal.querySelector('#offline-now')?.addEventListener('click',()=>this.ctrl.startMatch({mode:'cpu',map:'school_desk',difficulty:'normal',durationSec:180}));
      this.root.appendChild(modal);return;
    }
    const host=room.slots.some(s=>s.id===room.selfId&&s.isHost);
    const modal = document.createElement('div');
    modal.className = 'modal-screen';
    modal.innerHTML = `
      <div class="paper-panel modal-box">
        <div class="modal-header">
          <h2>🏠 プライベートルーム [${room.code}]</h2>
          <button class="paper-btn small" data-close>✕ 退出</button>
        </div>
        <div class="modal-body">
          <div style="font-size:12px;color:var(--ink-soft);">${this.esc(this.ctrl.networkStatus())} / ${this.esc(room.transportStatus)}</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <input class="text-input" style="width:180px;" id="room-join-code" placeholder="ルームコード入力" />
            <button class="paper-btn small blue" id="room-join-btn">別ルームへ参加</button>
            <button class="paper-btn small gold" id="room-new-btn">新しいルームを作成</button>
          </div>
          <div class="btn-grid-3">
            <select class="text-input" id="room-mode" ${host?'':'disabled'}>
              ${(['duel','team','royale','control'] as CombatModeId[])
                .map((m) => `<option value="${m}" ${room.mode === m ? 'selected' : ''}>${COMBAT_MODE_LABELS[m].name}</option>`)
                .join('')}
            </select>
            <select class="text-input" id="room-map" ${host?'':'disabled'}>
              ${(Object.keys(MAP_LABELS) as MapId[])
                .map((m) => `<option value="${m}" ${room.map === m ? 'selected' : ''}>${MAP_LABELS[m].name}</option>`)
                .join('')}
            </select>
            <select class="text-input" id="room-diff" ${host?'':'disabled'}>
              ${(['easy', 'normal', 'hard'] as CpuDifficulty[])
                .map((d) => `<option value="${d}" ${room.difficulty === d ? 'selected' : ''}>CPU: ${CPU_DIFFICULTY_LABELS[d]}</option>`)
                .join('')}
            </select>
          </div>
          <div class="panel-section">
            <div class="panel-section-title"><span>参加メンバー (${room.slots.length}/${room.maxPlayers})</span></div>
            <div class="btn-grid-2">
              ${room.slots
                .map(
                  (s) => `
                <div style="padding:6px 8px;border:1.5px solid var(--border);border-radius:8px;background:#fff;font-size:12px;display:flex;justify-content:space-between;">
                  <span><strong>${this.esc(s.name)}</strong> (${this.esc(s.blueprintName)})</span>
                  <span class="tag-chip ${s.team === 0 ? 'teal' : 'accent'}">${s.team === 0 ? '青チーム' : '赤チーム'}</span>
                </div>`
                )
                .join('')}
            </div>
          </div>
          <label><input type="checkbox" id="room-cpu" ${room.cpu?'checked':''} ${host?'':'disabled'}> CPUで空き枠を補充</label>
          <button class="paper-btn primary" style="width:100%;font-size:17px;padding:12px;" id="room-start-btn" ${host?'':'disabled'}>${host?'⚔ このルームで対戦開始！':'ホストの開始を待っています'}</button>
        </div>
      </div>
    `;

    modal.querySelector('[data-close]')?.addEventListener('click', () => {
      this.ctrl.playUiClick();
      this.ctrl.setScreen('title');
    });
    modal.querySelector('#room-join-btn')?.addEventListener('click', () => {
      const code = (modal.querySelector('#room-join-code') as HTMLInputElement).value;
      this.ctrl.joinRoom(code);
      this.render();
    });
    modal.querySelector('#room-new-btn')?.addEventListener('click', () => {
      this.ctrl.createRoom();
      this.render();
    });
    const syncRoom = () => {
      const m = (modal.querySelector('#room-mode') as HTMLSelectElement).value as CombatModeId;
      const mp = (modal.querySelector('#room-map') as HTMLSelectElement).value as MapId;
      const d = (modal.querySelector('#room-diff') as HTMLSelectElement).value as CpuDifficulty;
      this.ctrl.updateRoom(m, mp, d,(modal.querySelector('#room-cpu') as HTMLInputElement).checked);
      this.render();
    };
    modal.querySelector('#room-mode')?.addEventListener('change', syncRoom);
    modal.querySelector('#room-map')?.addEventListener('change', syncRoom);
    modal.querySelector('#room-diff')?.addEventListener('change', syncRoom);
    modal.querySelector('#room-cpu')?.addEventListener('change', syncRoom);
    modal.querySelector('#room-start-btn')?.addEventListener('click', () => {
      this.ctrl.playUiClick();
      this.ctrl.startMatch({
        mode: room.mode,
        map: room.map,
        difficulty: room.difficulty,
        durationSec: 180,
        roomCode: room.code,
      });
    });

    this.root.appendChild(modal);
  }

  private renderSettings(): void {
    const s = this.ctrl.getSettings();
    const modal = document.createElement('div');
    modal.className = 'modal-screen';
    modal.innerHTML = `
      <div class="paper-panel modal-box" style="max-width:520px;">
        <div class="modal-header">
          <h2>⚙ ゲーム設定</h2>
          <button class="paper-btn small" data-close>✕ 閉じる</button>
        </div>
        <div class="modal-body">
          <div class="panel-section">
            <div class="panel-section-title"><span>プレイヤー名</span></div>
            <input class="text-input" id="set-name" value="${this.esc(s.playerName)}" maxlength="16" />
          </div>
          <div class="panel-section">
            <div class="panel-section-title"><span>サウンド設定</span></div>
            <div class="slider-row">
              <div class="slider-row-head"><span>BGM音量</span><span>${Math.round(s.bgmVolume * 100)}%</span></div>
              <input type="range" min="0" max="1" step="0.05" value="${s.bgmVolume}" id="set-bgm" />
            </div>
            <div class="slider-row">
              <div class="slider-row-head"><span>効果音音量</span><span>${Math.round(s.sfxVolume * 100)}%</span></div>
              <input type="range" min="0" max="1" step="0.05" value="${s.sfxVolume}" id="set-sfx" />
            </div>
            <button class="paper-btn small ${s.muted ? 'primary' : ''}" id="set-mute">
              ${s.muted ? '🔇 ミュート中（解除する）' : '🔊 サウンドON（ミュートにする）'}
            </button>
          </div>
          <div class="panel-section">
            <div class="panel-section-title"><span>描画品質（iPad軽量化）</span></div>
            <div class="btn-grid-3">
              <button class="paper-btn small ${s.quality === 'auto' ? 'active' : ''}" data-qual="auto">自動調整</button>
              <button class="paper-btn small ${s.quality === 'high' ? 'active' : ''}" data-qual="high">高品質</button>
              <button class="paper-btn small ${s.quality === 'low' ? 'active' : ''}" data-qual="low">軽量優先</button>
            </div>
          </div>
        </div>
      </div>
    `;

    modal.querySelector('[data-close]')?.addEventListener('click', () => {
      this.ctrl.playUiClick();
      this.ctrl.setScreen('title');
    });
    modal.querySelector('#set-name')?.addEventListener('change', (e) => {
      this.ctrl.updateSettings({ playerName: (e.target as HTMLInputElement).value.trim() || 'オリガミ職人' });
    });
    modal.querySelector('#set-bgm')?.addEventListener('input', (e) => {
      this.ctrl.updateSettings({ bgmVolume: Number((e.target as HTMLInputElement).value) });
    });
    modal.querySelector('#set-sfx')?.addEventListener('input', (e) => {
      this.ctrl.updateSettings({ sfxVolume: Number((e.target as HTMLInputElement).value) });
    });
    modal.querySelector('#set-mute')?.addEventListener('click', () => {
      this.ctrl.updateSettings({ muted: !s.muted });
      this.render();
    });
    modal.querySelectorAll('[data-qual]').forEach((b) =>
      b.addEventListener('click', () => {
        this.ctrl.updateSettings({ quality: b.getAttribute('data-qual') as GameSettings['quality'] });
        this.render();
      })
    );

    this.root.appendChild(modal);
  }

  private renderCombatHud(): void {
    const hud = document.createElement('div');
    hud.className = 'combat-hud';
    hud.innerHTML = `
      <div class="hud-popups-layer" id="hud-popups"></div>

      <div class="hud-top">
        <div class="hud-top-left">
          <div class="hud-brand-card">
            <div class="hud-brand-title">ORIGAMI WAR <span>折り紙大戦</span></div>
            <div class="hud-roster" id="hud-roster"></div>
          </div>
        </div>

        <div class="hud-top-center">
          <div class="hud-scoreboard">
            <div class="score-side blue">
              <span class="score-team-lbl">BLUE</span>
              <strong id="hud-score-blue">0</strong>
            </div>
            <div class="score-center-col">
              <div class="score-timer-lbl">残り時間</div>
              <div id="hud-timer" class="score-timer-val">03:00</div>
              <div id="hud-mode-sub" class="score-mode-sub"></div><div id="net-status" style="font-size:11px;color:white;text-shadow:0 1px 3px #333">CPU / オフライン</div>
            </div>
            <div class="score-side red">
              <strong id="hud-score-red">0</strong>
              <span class="score-team-lbl">RED</span>
            </div>
          </div>
        </div>

        <div class="hud-top-right">
          <div class="hud-minimap" id="hud-minimap" title="ミニマップ"></div>
          <button class="paper-btn small hud-gear-btn" id="hud-exit-btn" title="メニュー / 設定へ">⚙</button>
        </div>
      </div>

      <div class="hud-killfeed" id="hud-killfeed"></div>

      <div class="hud-bottom-battle">
        <div class="hud-vstick-zone" id="hud-vstick" aria-label="移動スティック">
          <div class="vstick-base">
            <div class="vstick-knob" id="hud-vstick-knob"></div>
          </div>
        </div>

        <div class="hud-center-status">
          <div class="hud-pill hud-status-card">
            <div class="hud-hp-header">
              <span id="hud-hp-text">HP -- / --</span>
              <span id="hud-wet-badge" class="hud-wet-badge" style="display:none;">💧 水濡れ</span>
            </div>
            <div class="hud-hp-bar"><div class="hud-hp-fill" id="hud-hp-fill"></div></div>
            <div class="hud-energy-bar"><div class="hud-energy-fill" id="hud-en-fill"></div></div>
            <div class="hud-parts-strip" id="hud-parts"></div>
          </div>
        </div>

        <div class="hud-action-pad">
          <button class="action-btn attack" data-act="normal">
            <span class="act-lbl">攻撃</span>
            <span class="act-sub">左 / J</span>
          </button>
          <button class="action-btn special" data-act="special">
            <span class="act-lbl">特殊</span>
            <span class="act-sub">右 / K</span>
          </button>
          <button class="action-btn dodge" data-act="dodge">
            <span class="act-lbl">回避</span>
            <span class="act-sub">Space</span>
          </button>
          <button class="action-btn boost" data-act="q">
            <span class="act-lbl">ブースト</span>
            <span class="act-sub">Q</span>
          </button>
          <button class="action-btn transform" data-act="transform">
            <span class="act-lbl">変形</span>
            <span class="act-sub">R</span>
          </button>
          <button class="action-btn flight" data-act="flight">
            <span class="act-lbl">飛行</span>
            <span class="act-sub">F</span>
          </button>
        </div>
      </div>

      <div id="hud-gameover" class="modal-screen" style="display:none;">
        <div class="paper-panel modal-box" style="max-width:440px;text-align:center;">
          <div class="modal-header" style="justify-content:center;"><h2 id="go-title">試合終了</h2></div>
          <div class="modal-body">
            <div id="go-desc" style="font-size:16px;font-weight:800;"></div>
            <div class="btn-grid-2">
              <button class="paper-btn primary" id="go-rematch">もう一戦！</button>
              <button class="paper-btn" id="go-menu">メニューへ戻る</button>
            </div>
          </div>
        </div>
      </div>
    `;

    hud.querySelector('#hud-exit-btn')?.addEventListener('click', () => {
      this.ctrl.playUiClick();
      this.ctrl.setCombatVirtualMove(0, 0);
      this.ctrl.setScreen('title');
    });

    // Virtual Joystick for iPad / Touch
    const vstick = hud.querySelector('#hud-vstick') as HTMLElement | null;
    const knob = hud.querySelector('#hud-vstick-knob') as HTMLElement | null;
    if (vstick && knob) {
      let stickPointerId: number | null = null;
      const maxR = 36;
      const updateStick = (clientX: number, clientY: number) => {
        const rect = vstick.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.5;
        let dx = clientX - cx;
        let dy = clientY - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > maxR) {
          dx = (dx / dist) * maxR;
          dy = (dy / dist) * maxR;
        }
        knob.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
        this.ctrl.setCombatVirtualMove(dx / maxR, dy / maxR);
      };
      const resetStick = () => {
        stickPointerId = null;
        knob.style.transform = 'translate(0px, 0px)';
        this.ctrl.setCombatVirtualMove(0, 0);
      };
      vstick.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        stickPointerId = e.pointerId;
        vstick.setPointerCapture(e.pointerId);
        updateStick(e.clientX, e.clientY);
      });
      vstick.addEventListener('pointermove', (e) => {
        if (e.pointerId !== stickPointerId) return;
        e.stopPropagation();
        updateStick(e.clientX, e.clientY);
      });
      vstick.addEventListener('pointerup', (e) => {
        if (e.pointerId !== stickPointerId) return;
        e.stopPropagation();
        resetStick();
      });
      vstick.addEventListener('pointercancel', (e) => {
        if (e.pointerId !== stickPointerId) return;
        resetStick();
      });
    }

    const slotMap = new Map<string, HTMLElement>();
    hud.querySelectorAll('[data-act]').forEach((el) => {
      const act = el.getAttribute('data-act') as 'normal' | 'special' | 'dodge' | 'q' | 'e' | 'transform' | 'flight';
      slotMap.set(act, el as HTMLElement);
      el.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        this.ctrl.triggerCombatAction(act);
      });
    });

    hud.querySelector('#go-rematch')?.addEventListener('click', () => {
      this.ctrl.playUiClick();
      this.ctrl.startMatch({
        mode: this.matchMode,
        map: this.matchMap,
        difficulty: this.matchDiff,
        durationSec: 180,
      });
    });
    hud.querySelector('#go-menu')?.addEventListener('click', () => {
      this.ctrl.playUiClick();
      this.ctrl.setScreen('title');
    });

    this.hudNodes = {
      hpFill: hud.querySelector('#hud-hp-fill') as HTMLElement,
      hpText: hud.querySelector('#hud-hp-text') as HTMLElement,
      enFill: hud.querySelector('#hud-en-fill') as HTMLElement,
      timer: hud.querySelector('#hud-timer') as HTMLElement,
      scoreBlue: hud.querySelector('#hud-score-blue') as HTMLElement,
      scoreRed: hud.querySelector('#hud-score-red') as HTMLElement,
      modeSub: hud.querySelector('#hud-mode-sub') as HTMLElement,
      parts: hud.querySelector('#hud-parts') as HTMLElement,
      roster: hud.querySelector('#hud-roster') as HTMLElement,
      minimap: hud.querySelector('#hud-minimap') as HTMLElement,
      popups: hud.querySelector('#hud-popups') as HTMLElement,
      killfeed: hud.querySelector('#hud-killfeed') as HTMLElement,
      wetBadge: hud.querySelector('#hud-wet-badge') as HTMLElement,
      skillSlots: slotMap,
      gameoverOverlay: hud.querySelector('#hud-gameover') as HTMLElement,
    };

    this.root.appendChild(hud);
  }

  public updateCombatHud(snap: CombatHudSnapshot): void {
    const n = this.hudNodes;
    if (!n.hpFill || !n.hpText || !n.enFill || !n.timer) return;

    const hpPct = Math.max(0, Math.min(100, (snap.playerHp / Math.max(1, snap.playerMaxHp)) * 100));
    n.hpFill.style.width = `${hpPct}%`;
    n.hpText.textContent = `HP ${snap.playerHp} / ${snap.playerMaxHp}`;

    const enPct = Math.max(0, Math.min(100, (snap.playerEnergy / Math.max(1, snap.playerMaxEnergy)) * 100));
    n.enFill.style.width = `${enPct}%`;

    if (n.wetBadge) n.wetBadge.style.display = snap.playerWet ? 'inline' : 'none';

    const mins = Math.floor(snap.timeLeft / 60);
    const secs = Math.floor(snap.timeLeft % 60);
    n.timer.textContent =
      snap.mode === 'sandbox'
        ? '実験場'
        : `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    if (n.scoreBlue) n.scoreBlue.textContent = String(snap.scoreBlue);
    if (n.scoreRed) n.scoreRed.textContent = String(snap.scoreRed);
    if (n.modeSub) {
      n.modeSub.textContent =
        snap.mode === 'royale'
          ? `生存 ${snap.aliveCount}機`
          : snap.mode === 'sandbox'
          ? `撃破 ${snap.playerKills}`
          : '';
    }

    // Team HP mini-list
    if (n.roster) {
      n.roster.innerHTML = snap.teamRoster
        .map((m) => {
          const pct = Math.round(m.hpRatio * 100);
          return `
            <div class="roster-row ${m.isPlayer ? 'me' : ''} ${m.alive ? '' : 'dead'}">
              <span class="roster-name">${this.esc(m.name)}</span>
              <div class="roster-bar"><div class="roster-bar-fill" style="width:${pct}%;"></div></div>
            </div>`;
        })
        .join('');
    }

    // Circular Minimap dots
    if (n.minimap) {
      n.minimap.innerHTML =
        '<div class="minimap-ring"></div>' +
        snap.minimapUnits
          .filter((u) => u.alive)
          .map((u) => {
            const left = 50 + u.nx * 42;
            const top = 50 + u.nz * 42;
            const cls = u.isPlayer ? 'player' : u.team === 0 ? 'ally' : 'enemy';
            return `<span class="minimap-dot ${cls}" style="left:${left.toFixed(1)}%;top:${top.toFixed(1)}%;"></span>`;
          })
          .join('');
    }

    // Part durability pills with % (highlighted red when damaged/broken)
    if (n.parts) {
      n.parts.innerHTML = snap.parts
        .map((pt) => {
          const pct = pt.broken ? 0 : Math.max(1, Math.round(pt.hpRatio * 100));
          const cls = pt.broken ? 'broken' : pt.hpRatio < 0.65 ? 'damaged' : '';
          return `<span class="part-pill ${cls}">${this.esc(pt.label)} ${pct}%</span>`;
        })
        .join('');
    }

    // Floating damage numbers & RIP! bursts
    if (n.popups) {
      n.popups.innerHTML = snap.popups
        .map(
          (p) =>
            `<div class="combat-popup ${p.kind}" style="left:${p.sx}%;top:${p.sy}%;opacity:${p.alpha};transform:translate(-50%,-50%) scale(${p.scale});">${this.esc(p.text)}</div>`
        )
        .join('');
    }

    if (n.killfeed) {
      n.killfeed.innerHTML = snap.killFeed
        .map((m) => `<div class="killfeed-item">${this.esc(m)}</div>`)
        .join('');
    }

    if (n.skillSlots) {
      const updateSlot = (key: string, label: string, cd: number, active = false) => {
        const el = n.skillSlots?.get(key);
        if (!el) return;
        const lblEl = el.querySelector('.act-lbl');
        const subEl = el.querySelector('.act-sub');
        if (lblEl) lblEl.textContent = label;
        if (subEl) subEl.textContent = cd > 0.05 ? `${cd.toFixed(1)}s` : active ? '展開中' : '';
        el.classList.toggle('cooling', cd > 0.05);
        el.classList.toggle('active-mode', active);
      };
      updateSlot('normal', '攻撃', snap.cooldowns.normal);
      updateSlot('special', '特殊', snap.cooldowns.special);
      updateSlot('dodge', '回避', snap.cooldowns.dodge);
      updateSlot('q', 'ブースト', snap.cooldowns.skillQ);
      updateSlot('transform', '変形', snap.cooldowns.transform, snap.playerTransformed);
      const flightEl = n.skillSlots.get('flight');
      if (flightEl) {
        flightEl.style.display = snap.playerCanFly ? 'flex' : 'none';
        updateSlot('flight', snap.playerFlying ? '降下' : '飛行', 0, snap.playerFlying);
      }
    }

    if (n.gameoverOverlay && snap.finished) {
      n.gameoverOverlay.style.display = 'flex';
      const title = n.gameoverOverlay.querySelector('#go-title');
      const desc = n.gameoverOverlay.querySelector('#go-desc');
      if (title) title.textContent = snap.victory ? '🎉 勝利！' : '💥 決着！';
      if (desc) desc.textContent = `${snap.resultText}（撃破数: ${snap.playerKills}）`;
    }
  }

  private esc(s: string): string {
    return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] || c));
  }
}
