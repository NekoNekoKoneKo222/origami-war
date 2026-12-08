import { fighterPortrait } from '../ai/pixelArt';
import type {
  BalanceReport,
  FighterDef,
  FighterHudSnapshot,
  GameMode,
  GameSettings,
  MatchConfig,
  MatchResult,
  SavedData,
  SkillAbilityType,
  SkillDef,
  SkillSlot,
  StageDef,
} from '../types';
import { INITIAL_FIGHTERS, INITIAL_STAGES, cloneFighter } from '../data/roster';
import {
  decodeFighterShareCode,
  encodeFighterShareCode,
  generateFighterFromPrompt,
  generateSkillFromPrompt,
  generateStageFromPrompt,
} from '../ai/balanceReviewer';
import type { AudioManager } from '../audio';
import type { MultiplayerClient } from '../net/multiplayer';

const MODE_LABELS: Record<GameMode, { en: string; jp: string; desc: string }> = {
  cpu: { en: 'CPU BATTLE', jp: 'CPU対戦', desc: 'スマートAIと1〜7人で対戦' },
  quick: { en: 'QUICK MATCH', jp: 'クイックマッチ', desc: 'オンライン/即席マッチング対戦' },
  friend: { en: 'FRIEND ROOM', jp: 'フレンドルーム', desc: 'ルームコードで友達と対戦' },
  infinite_creation: { en: 'INFINITE CREATION', jp: '無限クリエイション', desc: 'KOで新必殺技を生成＆相手技コピー！' },
  team: { en: 'TEAM BATTLE', jp: 'チームバトル', desc: '2対2のタッグチーム協力戦' },
  boss_raid: { en: 'BOSS RAID', jp: 'ボスレイド', desc: '仲間と協力してAIボスOVERLORD-Xを撃破！' },
  training: { en: 'TRAINING', jp: 'トレーニング', desc: '無限リスポーンで技やコンボを検証' },
  sandbox: { en: 'SANDBOX', jp: 'サンドボックス', desc: 'ギミックやカスタム能力を自由に実験' },
};

const TUTORIAL_STEPS: Array<{ key: 'move' | 'jump' | 'attack' | 'special' | 'shield'; text: string }> = [
  { key: 'move', text: '【STEP 1/5】 A / D キー（または左パッド）で左右に移動しよう！' },
  { key: 'jump', text: '【STEP 2/5】 W キーでジャンプ！（空中でWを押すと2段ジャンプ）' },
  { key: 'attack', text: '【STEP 3/5】 J キーで通常攻撃！（方向キー＋Jで強攻撃）' },
  { key: 'special', text: '【STEP 4/5】 K キーで必殺技！（W/S/A/D＋Kで4種類の必殺技）' },
  { key: 'shield', text: '【STEP 5/5】 L キーでシールド防御！（方向＋Lで無敵回避）' },
];

export interface UIActions {
  onStartMatch: (config: MatchConfig) => void;
  onReturnTitle: () => void;
  onSaveDataChanged: () => void;
  onSettingsChanged: (settings: GameSettings) => void;
  onEquipIcSkill: (skill: SkillDef, slot: SkillSlot) => void;
  onTogglePause: (paused: boolean) => void;
}

export class UIManager {
  private root: HTMLElement;
  private saveData: SavedData;
  private audio: AudioManager;
  private net: MultiplayerClient;
  private actions: UIActions;

  public currentScreen: 'title' | 'playing' | 'gameover' = 'title';
  private activeModal: string | null = null;
  private lastMatchConfig: MatchConfig | null = null;

  // Match HUD DOM refs
  private hudTimerEl: HTMLElement | null = null;
  private hudCardsEl: HTMLElement | null = null;
  private hudBannerEl: HTMLElement | null = null;
  private hudBannerTimer: number | null = null;
  private icBtnEl: HTMLElement | null = null;
  private icDrawerOpen = false;
  private icOpponentSkills: Array<{ ownerName: string; skill: SkillDef }> = [];
  private latestIcTokens = 0;

  // Tutorial state
  private tutorialActive = false;
  private tutorialStepIdx = 0;
  private tutorialBannerEl: HTMLElement | null = null;

  // Mode selector state
  private setupMode: GameMode = 'cpu';
  private setupFighterId = 'blade';
  private setupStageId = 'neon_skydeck';
  private setupStocks = 3;
  private setupMinutes = 3;
  private setupCpuCount = 1;
  private setupHazards = true;
  private setupRoomCode = '';

  // Creator drafts
  private draftFighter: FighterDef | null = null;
  private draftSkill: SkillDef | null = null;
  private draftStage: StageDef | null = null;

  constructor(
    root: HTMLElement,
    saveData: SavedData,
    audio: AudioManager,
    net: MultiplayerClient,
    actions: UIActions
  ) {
    this.root = root;
    this.saveData = saveData;
    this.audio = audio;
    this.net = net;
    this.actions = actions;
    this.setupRoomCode = this.net.generateRoomCode();
    this.renderTitleScreen();
  }

  public getAllFighters(): FighterDef[] {
    return [...INITIAL_FIGHTERS, ...this.saveData.customFighters];
  }

  public getAllStages(): StageDef[] {
    return [...INITIAL_STAGES, ...this.saveData.customStages];
  }

  private clickSfx(): void {
    this.audio.initOnGesture();
    this.audio.playSfx('click');
  }

  public renderTitleScreen(): void {
    this.currentScreen = 'title';
    this.activeModal = null;
    this.icDrawerOpen = false;
    this.root.innerHTML = `
      <div class="title-screen">
        <div class="title-header">
          <h1 class="title-logo">INFINITE PIXEL BRAWL</h1>
          <div class="title-sub">無限ピクセル乱闘 — AIオリジナルファイター対戦</div>
        </div>

        <div class="menu-grid">
          <button id="btn-hero-play" class="menu-card-btn hero-play" type="button">
            <span class="menu-en">PLAY</span>
            <span class="menu-jp">すぐに対戦開始</span>
          </button>
          <button id="btn-modes" class="menu-card-btn" type="button">
            <span class="menu-en">MODES</span>
            <span class="menu-jp">モード・ルール選択</span>
          </button>
          <button id="btn-training" class="menu-card-btn" type="button">
            <span class="menu-en">TRAINING</span>
            <span class="menu-jp">トレーニング</span>
          </button>
          <button id="btn-fighter-creator" class="menu-card-btn" type="button">
            <span class="menu-en">FIGHTER CREATOR</span>
            <span class="menu-jp">AIファイター作成</span>
          </button>
          <button id="btn-skill-creator" class="menu-card-btn" type="button">
            <span class="menu-en">SKILL CREATOR</span>
            <span class="menu-jp">AI必殺技エディター</span>
          </button>
          <button id="btn-stage-creator" class="menu-card-btn" type="button">
            <span class="menu-en">STAGE CREATOR</span>
            <span class="menu-jp">AIステージ作成</span>
          </button>
          <button id="btn-my-fighters" class="menu-card-btn" type="button">
            <span class="menu-en">MY FIGHTERS</span>
            <span class="menu-jp">マイファイター (${this.saveData.customFighters.length})</span>
          </button>
          <button id="btn-community" class="menu-card-btn span-2" type="button">
            <span class="menu-en">COMMUNITY</span>
            <span class="menu-jp">共有コード交換</span>
          </button>
          <button id="btn-settings" class="menu-card-btn span-2" type="button">
            <span class="menu-en">SETTINGS</span>
            <span class="menu-jp">設定・軽量モード</span>
          </button>
        </div>

        <div class="title-footer">
          PC操作: A/D移動 ・ Wジャンプ ・ Sしゃがみ ・ J攻撃 ・ K必殺技 ・ Lシールド/回避 ・ Shiftダッシュ ｜ スマホ/iPad対応
        </div>
      </div>
    `;

    this.root.querySelector('#btn-hero-play')?.addEventListener('click', () => {
      this.clickSfx();
      this.launchQuickCpuBattle();
    });
    this.root.querySelector('#btn-modes')?.addEventListener('click', () => {
      this.clickSfx();
      this.openModeSetupModal();
    });
    this.root.querySelector('#btn-training')?.addEventListener('click', () => {
      this.clickSfx();
      this.setupMode = 'training';
      this.launchConfiguredMatch();
    });
    this.root.querySelector('#btn-fighter-creator')?.addEventListener('click', () => {
      this.clickSfx();
      this.openFighterCreatorModal();
    });
    this.root.querySelector('#btn-skill-creator')?.addEventListener('click', () => {
      this.clickSfx();
      this.openSkillCreatorModal();
    });
    this.root.querySelector('#btn-stage-creator')?.addEventListener('click', () => {
      this.clickSfx();
      this.openStageCreatorModal();
    });
    this.root.querySelector('#btn-my-fighters')?.addEventListener('click', () => {
      this.clickSfx();
      this.openMyFightersModal();
    });
    this.root.querySelector('#btn-community')?.addEventListener('click', () => {
      this.clickSfx();
      this.openCommunityModal();
    });
    this.root.querySelector('#btn-settings')?.addEventListener('click', () => {
      this.clickSfx();
      this.openSettingsModal();
    });
  }

  public launchQuickCpuBattle(): void {
    this.setupMode = 'cpu';
    this.setupCpuCount = 1;
    this.setupStocks = 3;
    this.setupMinutes = 3;
    this.launchConfiguredMatch();
  }

  private launchConfiguredMatch(): void {
    const all = this.getAllFighters();
    const p1Fighter = all.find((f) => f.id === this.setupFighterId) || all[0];
    const others = all.filter((f) => f.id !== p1Fighter.id);

    const slots: MatchConfig['slots'] = [
      {
        slotIndex: 0,
        fighterId: p1Fighter.id,
        isCpu: false,
        cpuLevel: 2,
        team: this.setupMode === 'team' || this.setupMode === 'boss_raid' ? 1 : 0,
        label: 'P1',
      },
    ];

    if (this.setupMode === 'boss_raid') {
      slots.push({
        slotIndex: 1,
        fighterId: others[0]?.id ?? 'volt',
        isCpu: true,
        cpuLevel: 2,
        team: 1,
        label: '味方CPU',
      });
      slots.push({
        slotIndex: 2,
        fighterId: 'boss_overlord',
        isCpu: true,
        cpuLevel: 3,
        team: 2,
        label: 'BOSS',
      });
    } else if (this.setupMode === 'team') {
      slots.push({ slotIndex: 1, fighterId: others[0]?.id ?? 'volt', isCpu: true, cpuLevel: 2, team: 1, label: '味方CPU' });
      slots.push({ slotIndex: 2, fighterId: others[1]?.id ?? 'gravity', isCpu: true, cpuLevel: 2, team: 2, label: '敵CPU 1' });
      slots.push({ slotIndex: 3, fighterId: others[2]?.id ?? 'traffic', isCpu: true, cpuLevel: 2, team: 2, label: '敵CPU 2' });
    } else if (this.setupMode === 'training' || this.setupMode === 'sandbox') {
      slots.push({ slotIndex: 1, fighterId: others[0]?.id ?? 'toy', isCpu: true, cpuLevel: 1, team: 0, label: 'CPUダミー' });
    } else {
      const cpuN = Math.max(1, Math.min(7, this.setupCpuCount));
      for (let i = 0; i < cpuN; i++) {
        const opp = others[i % others.length] || INITIAL_FIGHTERS[1];
        slots.push({
          slotIndex: i + 1,
          fighterId: opp.id,
          isCpu: true,
          cpuLevel: this.setupMode === 'quick' ? 2 : 2,
          team: 0,
          label: this.setupMode === 'friend' || this.setupMode === 'quick' ? `ライバル${i + 1}` : `CPU ${i + 1}`,
        });
      }
    }


    const cfg: MatchConfig = {
      mode: this.setupMode,
      stocks: this.setupStocks,
      timeLimitSec: this.setupMinutes * 60,
      stageId: this.setupStageId,
      hazardsEnabled: this.setupHazards,
      roomCode: this.setupMode === 'friend' ? this.setupRoomCode : undefined,
      slots,
    };

    if (cfg.mode === 'friend' || cfg.mode === 'quick') {
      this.openOnlineLobby(cfg, p1Fighter);
      return;
    }
    this.lastMatchConfig = cfg;
    this.renderMatchHud(cfg);
    this.actions.onStartMatch(cfg);
  }

  private openOnlineLobby(cfg: MatchConfig, fighter: FighterDef): void {
    const modal=this.renderModalShell('オンラインロビー', `<div id="net-info">接続中…</div><div id="net-players"></div><button id="net-start" class="arcade-btn primary" disabled>ホストが試合開始</button><button id="net-leave" class="arcade-btn">退出</button>`);
    const info=modal.querySelector('#net-info') as HTMLElement;
    const players=modal.querySelector('#net-players') as HTMLElement;
    const start=modal.querySelector('#net-start') as HTMLButtonElement;
    const leave=()=>{this.net.disconnect();this.closeModal();};
    modal.querySelector('#net-leave')?.addEventListener('click',leave);
    modal.querySelector('#btn-modal-close')?.addEventListener('click',leave);
    this.net.onLobby=m=>{info.textContent=`ROOM: ${m.code} ／ ${m.count}/8 人 ／ CPU ${m.cpu}体`;players.textContent=m.players.map((p:any)=>`P${p.slot+1}: ${p.name}`).join('　');start.disabled=!m.host || m.count<2;};
    this.net.onError=msg=>{info.textContent=msg;if(this.currentScreen==='playing'){this.showBanner(msg,'#ff6464');this.actions.onTogglePause(true);}};
    this.net.onStart=config=>{this.lastMatchConfig=config;this.renderMatchHud(config);this.actions.onStartMatch(config);};
    this.net.onEnd=result=>{if(this.currentScreen==='playing'){this.actions.onTogglePause(true);this.saveData.matchesPlayed++;if(result.playerWon)this.saveData.wins++;this.actions.onSaveDataChanged();this.showMatchResult(result);}};
    start.onclick=()=>this.net.send({type:'start'});
    this.net.connectRoom(cfg.mode as 'friend'|'quick',this.setupRoomCode,fighter,cfg,this.setupCpuCount);
  }

  private renderMatchHud(cfg: MatchConfig): void {
    this.currentScreen = 'playing';
    this.activeModal = null;
    this.icDrawerOpen = false;
    this.tutorialActive = !this.net.online && !this.saveData.settings.tutorialCompleted && cfg.mode !== 'infinite_creation';
    this.tutorialStepIdx = 0;

    const modeMeta = MODE_LABELS[cfg.mode];
    const roomStr = cfg.roomCode ? ` | ROOM: ${cfg.roomCode}` : '';

    this.root.innerHTML = `
      <div class="hud-top">
        <div style="display:flex; gap:6px; align-items:center;">
          <button id="btn-hud-menu" class="arcade-btn small" type="button">メニュー</button>
          <button id="btn-hud-rematch" class="arcade-btn small" type="button">リスタート</button>
        </div>

        <div class="hud-timer-box">
          <div id="hud-timer" class="hud-timer">03:00</div>
          <div class="hud-mode-badge">${modeMeta.jp}${roomStr}</div>
        </div>

        <div style="display:flex; gap:6px; align-items:center; justify-content:flex-end; min-width:110px;">
          ${
            cfg.mode === 'infinite_creation'
              ? `<button id="btn-ic-forge" class="arcade-btn gold small" type="button">技生成 (1)</button>`
              : `<span class="badge">J:攻撃 K:必殺 L:防御</span>`
          }
        </div>
      </div>

      <div id="hud-center-zone" style="display:flex; flex-direction:column; align-items:center; gap:8px;">
        <div id="hud-banner" class="pixel-panel hidden" style="padding:6px 18px; font-weight:700; font-size:15px;"></div>
        <div id="tutorial-banner" class="tutorial-banner ${this.tutorialActive ? '' : 'hidden'}">
          <span id="tutorial-text" style="font-size:12px; font-weight:700; color:#ffe885;">
            ${TUTORIAL_STEPS[0].text}
          </span>
          <button id="btn-skip-tutorial" class="arcade-btn small" type="button">スキップ</button>
        </div>
      </div>

      <div id="hud-bottom" class="hud-bottom"></div>
      <div id="ic-drawer-host"></div>
    `;

    this.hudTimerEl = this.root.querySelector('#hud-timer');
    this.hudCardsEl = this.root.querySelector('#hud-bottom');
    this.hudBannerEl = this.root.querySelector('#hud-banner');
    this.tutorialBannerEl = this.root.querySelector('#tutorial-banner');
    this.icBtnEl = this.root.querySelector('#btn-ic-forge');

    this.root.querySelector('#btn-hud-menu')?.addEventListener('click', () => {
      this.clickSfx();
      this.actions.onReturnTitle();
    });
    this.root.querySelector('#btn-hud-rematch')?.addEventListener('click', () => {
      this.clickSfx();
      if (this.net.online) {this.actions.onReturnTitle();this.openModeSetupModal();return;}
      if (this.lastMatchConfig) {
        this.renderMatchHud(this.lastMatchConfig);
        this.actions.onStartMatch(this.lastMatchConfig);
      }
    });
    this.root.querySelector('#btn-skip-tutorial')?.addEventListener('click', () => {
      this.clickSfx();
      this.completeTutorial();
    });
    this.icBtnEl?.addEventListener('click', () => {
      this.clickSfx();
      this.icDrawerOpen = !this.icDrawerOpen;
      this.renderIcDrawer();
    });
  }

  public showBanner(text: string, color = '#00f0ff'): void {
    if (!this.hudBannerEl) return;
    this.hudBannerEl.textContent = text;
    this.hudBannerEl.style.color = color;
    this.hudBannerEl.style.borderColor = color;
    this.hudBannerEl.classList.remove('hidden');
    if (this.hudBannerTimer) window.clearTimeout(this.hudBannerTimer);
    this.hudBannerTimer = window.setTimeout(() => {
      this.hudBannerEl?.classList.add('hidden');
    }, 1800);
  }

  public notifyTutorialAction(action: 'move' | 'jump' | 'attack' | 'special' | 'shield'): void {
    if (!this.tutorialActive) return;
    const step = TUTORIAL_STEPS[this.tutorialStepIdx];
    if (!step || step.key !== action) return;

    this.tutorialStepIdx++;
    if (this.tutorialStepIdx >= TUTORIAL_STEPS.length) {
      this.showBanner('チュートリアル完了！自由に戦おう！', '#2ee67b');
      this.completeTutorial();
    } else {
      const txtEl = this.root.querySelector('#tutorial-text');
      if (txtEl) txtEl.textContent = TUTORIAL_STEPS[this.tutorialStepIdx].text;
    }
  }

  private completeTutorial(): void {
    this.tutorialActive = false;
    this.tutorialBannerEl?.classList.add('hidden');
    this.saveData.settings.tutorialCompleted = true;
    this.actions.onSaveDataChanged();
  }

  public updateHud(
    snapshots: FighterHudSnapshot[],
    timeRemaining: number,
    mode: GameMode,
    icOpponentSkills: Array<{ ownerName: string; skill: SkillDef }>
  ): void {
    if (this.currentScreen !== 'playing') return;
    this.icOpponentSkills = icOpponentSkills;

    if (this.hudTimerEl) {
      if (mode === 'training' || mode === 'sandbox') {
        this.hudTimerEl.textContent = 'FREE';
      } else {
        const m = Math.floor(timeRemaining / 60);
        const s = Math.floor(timeRemaining % 60);
        this.hudTimerEl.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
      }
    }

    const p1 = snapshots.find((s) => s.isPlayer);
    if (p1 && this.icBtnEl) {
      this.latestIcTokens = p1.icTokens;
      this.icBtnEl.textContent = `技生成 (${p1.icTokens})`;
    }

    if (!this.hudCardsEl) return;
    this.hudCardsEl.innerHTML = snapshots
      .map((f) => {
        const dmgColor =
          f.damage >= 120 ? '#ff3b5c' : f.damage >= 75 ? '#ff9f1c' : f.damage >= 35 ? '#ffd43b' : '#ffffff';
        const dots = Array.from({ length: Math.min(f.maxStocks, 6) })
          .map((_, idx) => `<span class="stock-dot ${idx < f.stocks ? '' : 'lost'}"></span>`)
          .join('');
        const cdText = [
          f.cooldowns.neutral > 0 ? `N:${f.cooldowns.neutral}s` : '',
          f.cooldowns.side > 0 ? `横:${f.cooldowns.side}s` : '',
          f.cooldowns.down > 0 ? `下:${f.cooldowns.down}s` : '',
        ]
          .filter(Boolean)
          .join(' ');

        return `
          <div class="hud-card ${f.isPlayer ? 'p1' : ''} ${f.damage >= 100 ? 'danger' : ''}" style="opacity:${f.eliminated ? 0.4 : 1}; border-top:3px solid ${f.accentColor};">
            <div class="hud-card-row">
              <span class="hud-name">${f.label} ${f.name}</span>
              <span class="hud-dmg" style="color:${dmgColor};">${f.damage}%</span>
            </div>
            <div class="hud-card-row">
              <div class="hud-stocks">${dots}</div>
              <span style="font-size:10px; color:#9aa7cc;">${cdText || 'READY'}</span>
            </div>
            ${f.condReady ? `<div class="hud-cond">★ ${f.condReady}</div>` : ''}
          </div>
        `;
      })
      .join('');
  }

  /**
   * Non-blocking Infinite Creation Skill Forge & Copy Drawer (battle keeps running!).
   */
  private renderIcDrawer(): void {
    const host = this.root.querySelector('#ic-drawer-host');
    if (!host) return;
    if (!this.icDrawerOpen) {
      host.innerHTML = '';
      return;
    }

    const oppButtons = this.icOpponentSkills
      .slice(0, 4)
      .map(
        (item, idx) => `
          <button class="arcade-btn small" data-copy-idx="${idx}" type="button" style="justify-content:space-between; width:100%;">
            <span>${item.ownerName}: ${item.skill.name}</span>
            <span class="badge">${item.skill.condition.labelJp}</span>
          </button>
        `
      )
      .join('');

    host.innerHTML = `
      <div class="ic-drawer pixel-panel-magenta">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <strong style="color:#ffd43b; font-size:13px;">INFINITE CREATION 技生成 (権利: ${this.latestIcTokens})</strong>
          <button id="btn-ic-close" class="arcade-btn small" type="button">×</button>
        </div>
        <div style="font-size:11px; color:#9aa7cc;">※生成中も試合は止まりません！</div>
        <select id="ic-slot" class="arcade-select">
          <option value="neutralSpecial">通常必殺 (K)</option>
          <option value="sideSpecial">横必殺 (A/D+K)</option>
          <option value="downSpecial">下必殺 (S+K)</option>
        </select>
        <input id="ic-prompt" class="arcade-input" placeholder="例: 時限爆弾を投げる / 電車召喚" />
        <input id="ic-cond" class="arcade-input" placeholder="発動条件 例: ガード直後のみ / 100%以上" />
        <button id="btn-ic-create" class="arcade-btn primary small" type="button">AI生成して即時装備！</button>
        <div style="border-top:1px solid #35508f; padding-top:6px; display:flex; flex-direction:column; gap:4px;">
          <div style="font-size:11px; color:#00f0ff; font-weight:700;">相手の技をコピー（元の発動条件も継承）:</div>
          ${oppButtons || '<span style="font-size:11px; color:#9aa7cc;">コピー可能な技なし</span>'}
        </div>
      </div>
    `;

    host.querySelector('#btn-ic-close')?.addEventListener('click', () => {
      this.icDrawerOpen = false;
      this.renderIcDrawer();
    });
    host.querySelector('#btn-ic-create')?.addEventListener('click', async () => {
      if (this.latestIcTokens <= 0) {
        this.showBanner('KOして作成権を獲得しよう！', '#ff9f1c');
        return;
      }
      const slot = ((host.querySelector('#ic-slot') as HTMLSelectElement)?.value || 'neutralSpecial') as SkillSlot;
      const prompt = (host.querySelector('#ic-prompt') as HTMLInputElement)?.value || 'プラズマ光線';
      const cond = (host.querySelector('#ic-cond') as HTMLInputElement)?.value || '';
      let skill:SkillDef;try{({skill}=await generateSkillFromPrompt(prompt,slot,cond,'auto','/api/ai'));}catch(e){this.showBanner(String(e),'#ff6464');return;}
      this.actions.onEquipIcSkill(skill, slot);
      this.icDrawerOpen = false;
      this.renderIcDrawer();
    });
    host.querySelectorAll('[data-copy-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (this.latestIcTokens <= 0) {
          this.showBanner('KOしてコピー権を獲得しよう！', '#ff9f1c');
          return;
        }
        const idx = Number((btn as HTMLElement).dataset.copyIdx);
        const item = this.icOpponentSkills[idx];
        const slot = ((host.querySelector('#ic-slot') as HTMLSelectElement)?.value || 'neutralSpecial') as SkillSlot;
        if (item) {
          this.actions.onEquipIcSkill({ ...item.skill, slot }, slot);
          this.icDrawerOpen = false;
          this.renderIcDrawer();
        }
      });
    });
  }

  public showMatchResult(result: MatchResult): void {
    this.currentScreen = 'gameover';
    const rows = result.standings
      .map(
        (s, idx) => `
          <tr style="border-bottom:1px solid #253466;">
            <td style="padding:6px;">#${idx + 1} ${s.label}</td>
            <td style="padding:6px; font-weight:700;">${s.fighterName}</td>
            <td style="padding:6px;">残ストック ${s.stocksLeft}</td>
            <td style="padding:6px;">KO ${s.kos}</td>
            <td style="padding:6px;">与ダメ ${s.damageDealt}%</td>
          </tr>
        `
      )
      .join('');

    const modal = document.createElement('div');
    modal.className = 'modal-backdrop';
    modal.innerHTML = `
      <div class="modal-box pixel-panel-magenta" style="max-width:640px;">
        <div class="modal-header">
          <h2 class="modal-title pixel-font" style="color:${result.playerWon ? '#ffd43b' : '#ff3b5c'};">
            ${result.playerWon ? 'VICTORY! 勝利！' : 'FINISH! 試合終了'}
          </h2>
          <span class="badge">${MODE_LABELS[result.mode].jp}</span>
        </div>
        <div class="modal-body">
          <div style="text-align:center; font-size:18px; font-weight:700;">
            勝者: <span style="color:#00f0ff;">${result.winnerLabel} (${result.winnerFighterName})</span>
          </div>
          <table style="width:100%; border-collapse:collapse; font-size:13px;">
            <tbody>${rows}</tbody>
          </table>
          <div style="display:flex; gap:10px; justify-content:center; margin-top:8px;">
            <button id="btn-res-rematch" class="arcade-btn primary" type="button">再戦 (REMATCH)</button>
            <button id="btn-res-menu" class="arcade-btn" type="button">メインメニューへ</button>
          </div>
        </div>
      </div>
    `;
    this.root.appendChild(modal);

    modal.querySelector('#btn-res-rematch')?.addEventListener('click', () => {
      this.clickSfx();
      if (this.net.online) {this.actions.onReturnTitle();this.openModeSetupModal();return;}
      if (this.lastMatchConfig) {
        this.renderMatchHud(this.lastMatchConfig);
        this.actions.onStartMatch(this.lastMatchConfig);
      }
    });
    modal.querySelector('#btn-res-menu')?.addEventListener('click', () => {
      this.clickSfx();
      this.actions.onReturnTitle();
    });
  }

  private renderModalShell(title: string, bodyHtml: string): HTMLElement {
    this.closeModal();
    this.root.querySelector('.title-screen')?.classList.add('hidden');
    const wrap = document.createElement('div');
    wrap.className = 'modal-backdrop';
    wrap.id = 'active-modal';
    wrap.innerHTML = `
      <div class="modal-box pixel-panel">
        <div class="modal-header">
          <h2 class="modal-title">${title}</h2>
          <button id="btn-modal-close" class="arcade-btn small" type="button">閉じる</button>
        </div>
        <div class="modal-body">${bodyHtml}</div>
      </div>
    `;
    this.root.appendChild(wrap);
    wrap.querySelector('#btn-modal-close')?.addEventListener('click', () => {
      this.clickSfx();
      this.closeModal();
    });
    return wrap;
  }

  private closeModal(): void {
    this.activeModal = null;
    this.root.querySelector('#active-modal')?.remove();
    this.root.querySelector('.title-screen')?.classList.remove('hidden');
  }

  private renderBalanceReportHtml(report?: BalanceReport): string {
    if (!report) return '';
    const gradeClass = report.grade === 'JOKE' ? 'warn' : report.score >= 80 ? 'ok' : 'warn';
    return `
      <div class="review-box">
        <div style="display:flex; align-items:center; gap:8px; margin-bottom:4px;">
          <strong style="color:#ffd43b;">AIバランス審査結果</strong>
          <span class="badge ${gradeClass}">評価: ${report.grade} (${report.score}点)</span>
          ${report.adjusted ? '<span class="badge warn">自動バランス調整済</span>' : '<span class="badge ok">公平基準クリア</span>'}
        </div>
        ${report.reasons.map((r) => `<div>・${r}</div>`).join('')}
        ${report.drawbacksAdded.map((d) => `<div style="color:#ffd43b;">▲ 付与デメリット: ${d}</div>`).join('')}
        ${report.blockedViolations.map((b) => `<div style="color:#ff5c77;">■ 禁止要素ブロック: ${b}</div>`).join('')}
      </div>
    `;
  }

  // ==================== MODE & FIGHTER SETUP MODAL ====================
  private openModeSetupModal(): void {
    const fighters = this.getAllFighters();
    const stages = this.getAllStages();
    const modeButtons = (Object.keys(MODE_LABELS) as GameMode[])
      .map((m) => {
        const meta = MODE_LABELS[m];
        const sel = m === this.setupMode ? 'primary' : '';
        return `
          <button class="arcade-btn small ${sel}" data-mode="${m}" type="button" style="flex-direction:column; padding:8px;">
            <span class="pixel-font" style="font-size:11px;">${meta.en}</span>
            <span>${meta.jp}</span>
          </button>
        `;
      })
      .join('');

    const fighterTiles = fighters
      .map(
        (f) => `
          <div class="fighter-tile ${f.id === this.setupFighterId ? 'selected' : ''}" data-fid="${f.id}">
            <img src="${fighterPortrait(f)}" alt="${f.name}" />
            <div style="font-weight:700; font-size:12px; color:${f.accentColor};">${f.name}</div>
            <div style="font-size:10px; color:#cbd5f5;">${f.jpTitle}</div>
          </div>
        `
      )
      .join('');

    const stageOptions = stages
      .map((s) => `<option value="${s.id}" ${s.id === this.setupStageId ? 'selected' : ''}>${s.name}</option>`)
      .join('');

    const selFighter = fighters.find((f) => f.id === this.setupFighterId) || fighters[0];

    const modal = this.renderModalShell(
      '対戦モード・ファイター選択',
      `
        <div class="grid-4">${modeButtons}</div>
        <div class="review-box" style="border-color:#00f0ff;">
          <strong>${MODE_LABELS[this.setupMode].jp}:</strong> ${MODE_LABELS[this.setupMode].desc}
          ${
            this.setupMode === 'friend'
              ? `<div style="margin-top:6px; display:flex; gap:8px; align-items:center;">
                   <span>ルームコード:</span>
                   <input id="setup-room-code" class="arcade-input" style="width:140px;" value="${this.setupRoomCode}" />
                   <button id="btn-new-room" class="arcade-btn small" type="button">新規発行</button>
                 </div>`
              : ''
          }
        </div>

        <div>
          <label class="field-label">使用ファイター選択（全${fighters.length}体）</label>
          <div class="grid-4">${fighterTiles}</div>
          <div style="margin-top:6px; font-size:12px; color:#cbd5f5;">
            <strong style="color:${selFighter.accentColor};">${selFighter.name}（${selFighter.jpTitle}）</strong>: ${selFighter.description}<br/>
            <span style="color:#2ee67b;">強み:</span> ${selFighter.passiveJp} ｜ <span style="color:#ff9f1c;">弱点:</span> ${selFighter.weaknessJp}
          </div>
        </div>

        <div class="grid-2">
          <div>
            <label class="field-label">ステージ</label>
            <select id="setup-stage" class="arcade-select">${stageOptions}</select>
          </div>
          <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:8px;">
            <div>
              <label class="field-label">ストック数</label>
              <select id="setup-stocks" class="arcade-select">
                ${[1, 2, 3, 4, 5].map((n) => `<option value="${n}" ${n === this.setupStocks ? 'selected' : ''}>${n}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="field-label">制限時間</label>
              <select id="setup-mins" class="arcade-select">
                ${[1, 2, 3, 4, 5].map((n) => `<option value="${n}" ${n === this.setupMinutes ? 'selected' : ''}>${n}分</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="field-label">追加CPU人数</label>
              <select id="setup-cpus" class="arcade-select">
                ${[0, 1, 2, 3, 5, 7].map((n) => `<option value="${n}" ${n === this.setupCpuCount ? 'selected' : ''}>${n}体</option>`).join('')}
              </select>
            </div>
          </div>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <label style="font-size:13px; display:flex; align-items:center; gap:6px; cursor:pointer;">
            <input id="setup-hazards" type="checkbox" ${this.setupHazards ? 'checked' : ''} />
            ステージギミックON（バネ・低重力・ワープ等）
          </label>
          <button id="btn-launch-match" class="arcade-btn primary" type="button" style="padding:10px 26px; font-size:15px;">
            バトル開始！
          </button>
        </div>
      `
    );

    modal.querySelectorAll('[data-mode]').forEach((el) => {
      el.addEventListener('click', () => {
        this.clickSfx();
        this.setupMode = (el as HTMLElement).dataset.mode as GameMode;
        this.openModeSetupModal();
      });
    });
    modal.querySelectorAll('[data-fid]').forEach((el) => {
      el.addEventListener('click', () => {
        this.clickSfx();
        this.setupFighterId = (el as HTMLElement).dataset.fid || 'blade';
        this.openModeSetupModal();
      });
    });
    modal.querySelector('#btn-new-room')?.addEventListener('click', () => {
      this.clickSfx();
      this.setupRoomCode = this.net.generateRoomCode();
      this.openModeSetupModal();
    });
    modal.querySelector('#btn-launch-match')?.addEventListener('click', () => {
      this.clickSfx();
      this.setupStageId = (modal.querySelector('#setup-stage') as HTMLSelectElement).value;
      this.setupStocks = Number((modal.querySelector('#setup-stocks') as HTMLSelectElement).value);
      this.setupMinutes = Number((modal.querySelector('#setup-mins') as HTMLSelectElement).value);
      this.setupCpuCount = Number((modal.querySelector('#setup-cpus') as HTMLSelectElement).value);
      this.setupHazards = (modal.querySelector('#setup-hazards') as HTMLInputElement).checked;
      const rcInput = modal.querySelector('#setup-room-code') as HTMLInputElement | null;
      if (rcInput) this.setupRoomCode = rcInput.value.trim() || this.setupRoomCode;
      this.launchConfiguredMatch();
    });
  }

  // ==================== AI FIGHTER CREATOR MODAL ====================
  private openFighterCreatorModal(): void {
    const d = this.draftFighter;
    const modal = this.renderModalShell(
      'AIファイタークリエイター',
      `
        <div>
          <label class="field-label">作りたいファイターを文章で入力してください</label>
          <textarea id="fc-prompt" class="arcade-textarea" rows="2" placeholder="例: 交通標識を使って戦い、電車を召喚できる少女">${d?.promptSource ?? ''}</textarea>
          <div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:6px;">
            <button class="arcade-btn small" data-ex="交通標識を使って戦い、電車を召喚できる少女" type="button">例1: 標識＆列車少女</button>
            <button class="arcade-btn small" data-ex="相手の攻撃を吸収し、エネルギーとして放出するロボット" type="button">例2: エネルギー吸収ロボ</button>
            <button class="arcade-btn small" data-ex="折り紙を変形させながら戦う魔術師" type="button">例3: 折り紙魔術師</button>
            <button class="arcade-btn small" data-ex="極端に弱いネタスライム戦士" type="button">例4: 最弱ネタ枠</button>
            <button id="btn-fc-gen" class="arcade-btn primary small" type="button" style="margin-left:auto;">AI生成＆バランス審査</button>
          </div>
        </div>
        ${
          d
            ? `
            <div class="grid-2">
              <div class="pixel-panel" style="padding:10px;">
                <div style="display:flex; gap:10px; align-items:center;">
                  <img src="${fighterPortrait(d)}" style="width:68px; height:68px; image-rendering:pixelated;" />
                  <div style="flex:1;">
                    <label class="field-label">ファイター名</label>
                    <input id="fc-name" class="arcade-input" value="${d.name}" />
                  </div>
                </div>
                <div style="font-size:12px; margin-top:8px; line-height:1.5;">
                  <div>${d.art ? "AIオリジナルイラスト・攻撃モーション生成済み" : "内蔵テンプレート（AI未使用）"}</div><div><strong>移動速度:</strong> ${d.stats.moveSpeed} / <strong>重量:</strong> ${d.stats.weight} / <strong>ジャンプ:</strong> ${d.stats.jumpForce}</div>
                  <div><strong>通常必殺:</strong> ${d.moveset.neutralSpecial.name} (${d.moveset.neutralSpecial.abilityType})</div>
                  <div><strong>横必殺:</strong> ${d.moveset.sideSpecial.name} (${d.moveset.sideSpecial.abilityType})</div>
                  <div><strong>上必殺:</strong> ${d.moveset.upSpecial.name}</div>
                  <div><strong>下必殺:</strong> ${d.moveset.downSpecial.name}（条件: ${d.moveset.downSpecial.condition.labelJp}）</div>
                </div>
              </div>
              <div>
                ${this.renderBalanceReportHtml(d.balanceReport)}
                <div style="display:flex; gap:8px; margin-top:8px;">
                  <button id="btn-fc-save" class="arcade-btn gold" type="button" style="flex:1;">マイファイターに保存</button>
                  <button id="btn-fc-play" class="arcade-btn primary" type="button" style="flex:1;">保存してすぐ対戦！</button>
                </div>
              </div>
            </div>
          `
            : '<div style="font-size:12px; color:#9aa7cc;">例文を選ぶか文章を入力して「AI生成＆バランス審査」を押すと、実際の戦闘で動作するオリジナルファイターが生成されます。</div>'
        }
      `
    );

    modal.querySelectorAll('[data-ex]').forEach((b) => {
      b.addEventListener('click', () => {
        (modal.querySelector('#fc-prompt') as HTMLTextAreaElement).value = (b as HTMLElement).dataset.ex || '';
      });
    });

    modal.querySelector('#btn-fc-gen')?.addEventListener('click', async () => {
      this.clickSfx();
      const prompt = (modal.querySelector('#fc-prompt') as HTMLTextAreaElement).value;
      const btn=modal.querySelector('#btn-fc-gen') as HTMLButtonElement;btn.disabled=true;btn.textContent='AI生成中（イラスト・8種類のモーション）';try{const { fighter } = await generateFighterFromPrompt(prompt, '/api/ai');this.draftFighter=fighter;this.openFighterCreatorModal();}catch(e){btn.textContent='生成失敗・再試行';btn.disabled=false;const msg=document.createElement('div');msg.style.color='#ff6464';msg.textContent=String(e);btn.parentElement?.append(msg);}
    });

    const saveDraft = () => {
      if (!this.draftFighter) return null;
      const nameInput = modal.querySelector('#fc-name') as HTMLInputElement | null;
      if (nameInput && nameInput.value.trim()) this.draftFighter.name = nameInput.value.trim().slice(0, 14);
      const copy = cloneFighter(this.draftFighter);
      const idx = this.saveData.customFighters.findIndex((f) => f.id === copy.id);
      if (idx >= 0) this.saveData.customFighters[idx] = copy;
      else this.saveData.customFighters.push(copy);
      this.actions.onSaveDataChanged();
      return copy;
    };

    modal.querySelector('#btn-fc-save')?.addEventListener('click', () => {
      this.clickSfx();
      saveDraft();
      this.closeModal();
      this.renderTitleScreen();
    });

    modal.querySelector('#btn-fc-play')?.addEventListener('click', () => {
      this.clickSfx();
      const saved = saveDraft();
      if (saved) {
        this.setupFighterId = saved.id;
        this.setupMode = 'cpu';
        this.launchConfiguredMatch();
      }
    });
  }

  // ==================== AI SKILL CREATOR MODAL ====================
  private openSkillCreatorModal(): void {
    const fighters = this.getAllFighters();
    const ds = this.draftSkill;
    const modal = this.renderModalShell(
      'AI必殺技エディター（発動条件・実戦動作対応）',
      `
        <div class="grid-2">
          <div>
            <label class="field-label">技のコンセプト（文章入力）</label>
            <input id="sc-prompt" class="arcade-input" placeholder="例: 巨大な時限爆弾を投げる / 瞬間移動斬り" value="${ds?.name ?? ''}" />
          </div>
          <div>
            <label class="field-label">能力タイプ：AIが全自動で設定</label>
            <span class="badge ok">自動判定・手動選択不要</span>
          </div>
          <div>
            <label class="field-label">発動条件（ゲーム内でリアルタイム判定）</label>
            <input id="sc-cond" class="arcade-input" placeholder="例: 空中攻撃を3回当てた後 / 100%以上 / ガード直後のみ" value="${ds?.condition.labelJp === 'なし' ? '' : ds?.condition.labelJp ?? ''}" />
          </div>
          <div>
            <label class="field-label">装備先ファイター ＆ スロット</label>
            <div style="display:flex; gap:6px;">
              <select id="sc-fighter" class="arcade-select">
                ${fighters.map((f) => `<option value="${f.id}">${f.name}</option>`).join('')}
              </select>
              <select id="sc-slot" class="arcade-select">
                <option value="neutralSpecial">通常必殺</option>
                <option value="sideSpecial">横必殺</option>
                <option value="upSpecial">上必殺</option>
                <option value="downSpecial">下必殺</option>
              </select>
            </div>
          </div>
        </div>
        <div style="display:flex; gap:8px;">
          <button id="btn-sc-gen" class="arcade-btn primary" type="button">AI必殺技生成＆バランス審査</button>
          ${ds ? '<button id="btn-sc-equip" class="arcade-btn gold" type="button">選択ファイターに装備＆保存</button>' : ''}
        </div>
        ${
          ds
            ? `
            <div class="grid-2">
              <div class="pixel-panel" style="padding:10px; font-size:12px; line-height:1.6;">
                <strong style="color:${ds.effectColor}; font-size:14px;">${ds.name}</strong><br/>
                能力種別: <span class="badge">${ds.abilityType}</span> ／ 発動条件: <span class="badge ok">${ds.condition.labelJp}</span><br/>
                ダメージ: ${ds.damage}% ／ 吹っ飛ばし: ${ds.knockback} ／ 射程: ${ds.range}<br/>
                発生: ${ds.startupFrames}F ／ 持続: ${ds.activeFrames}F ／ 後隙: ${ds.recoveryFrames}F ／ CD: ${ds.cooldownSec}s
              </div>
              ${this.renderBalanceReportHtml(ds.balanceReport)}
            </div>
          `
            : ''
        }
      `
    );

    modal.querySelector('#btn-sc-gen')?.addEventListener('click', async () => {
      this.clickSfx();
      const prompt = (modal.querySelector('#sc-prompt') as HTMLInputElement).value;
      const cond = (modal.querySelector('#sc-cond') as HTMLInputElement).value;
      const slot = (modal.querySelector('#sc-slot') as HTMLSelectElement).value as SkillSlot;
      const btn=modal.querySelector('#btn-sc-gen') as HTMLButtonElement;btn.disabled=true;btn.textContent='AI生成中';try{const { skill } = await generateSkillFromPrompt(prompt, slot, cond, 'auto', '/api/ai');this.draftSkill=skill;this.openSkillCreatorModal();}catch(e){btn.textContent='生成失敗・再試行';btn.disabled=false;const msg=document.createElement('div');msg.style.color='#ff6464';msg.textContent=String(e);btn.parentElement?.append(msg);}
    });

    modal.querySelector('#btn-sc-equip')?.addEventListener('click', () => {
      this.clickSfx();
      if (!this.draftSkill) return;
      const fid = (modal.querySelector('#sc-fighter') as HTMLSelectElement).value;
      const slot = (modal.querySelector('#sc-slot') as HTMLSelectElement).value as SkillSlot;
      let target = this.saveData.customFighters.find((f) => f.id === fid);
      if (!target) {
        const base = INITIAL_FIGHTERS.find((f) => f.id === fid) || INITIAL_FIGHTERS[0];
        target = cloneFighter(base);
        target.id = `custom_${base.id}_${Date.now() % 10000}`;
        target.name = `${base.name}+`;
        target.isCustom = true;
        this.saveData.customFighters.push(target);
      }
      target.moveset[slot] = { ...this.draftSkill, slot };
      this.saveData.customSkills.push({ ...this.draftSkill, slot });
      this.actions.onSaveDataChanged();
      this.setupFighterId = target.id;
      this.closeModal();
      this.openModeSetupModal();
    });
  }

  // ==================== AI STAGE CREATOR MODAL ====================
  private openStageCreatorModal(): void {
    const st = this.draftStage;
    const modal = this.renderModalShell(
      'AIステージエディター（公平性・復帰検証付き）',
      `
        <div>
          <label class="field-label">作りたいステージのアイデアを文章で入力</label>
          <textarea id="st-prompt" class="arcade-textarea" rows="2" placeholder="例: 低重力ゾーンと移動床とワープゲート、トランポリンがある未来駅">${st?.description ?? ''}</textarea>
          <div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:6px;">
            <button class="arcade-btn small" data-stex="低重力とワープゲートと移動床がある宇宙ラボ" type="button">例1: 低重力ワープ</button>
            <button class="arcade-btn small" data-stex="ベルトコンベアと壊れる床と強い風が吹く空中駅" type="button">例2: コンベア＆突風</button>
            <button class="arcade-btn small" data-stex="水流プールとトランポリンがあるネオン水上闘技場" type="button">例3: 水流＆バネ</button>
            <button id="btn-st-gen" class="arcade-btn primary small" type="button" style="margin-left:auto;">AIステージ生成</button>
          </div>
        </div>
        ${
          st
            ? `
            <div class="grid-2">
              <div class="pixel-panel" style="padding:10px; font-size:12px;">
                <strong style="color:#00f0ff; font-size:14px;">${st.name}</strong><br/>
                足場数: ${st.platforms.length} ／ ギミック: ${st.gimmicks.map((g) => g.labelJp).join('・') || 'なし'}
              </div>
              ${this.renderBalanceReportHtml(st.fairnessReport)}
            </div>
            <button id="btn-st-save" class="arcade-btn gold" type="button">このステージを保存して選択する</button>
          `
            : ''
        }
      `
    );

    modal.querySelectorAll('[data-stex]').forEach((b) => {
      b.addEventListener('click', () => {
        (modal.querySelector('#st-prompt') as HTMLTextAreaElement).value = (b as HTMLElement).dataset.stex || '';
      });
    });
    modal.querySelector('#btn-st-gen')?.addEventListener('click', () => {
      this.clickSfx();
      const prompt = (modal.querySelector('#st-prompt') as HTMLTextAreaElement).value;
      const { stage } = generateStageFromPrompt(prompt);
      this.draftStage = stage;
      this.openStageCreatorModal();
    });
    modal.querySelector('#btn-st-save')?.addEventListener('click', () => {
      this.clickSfx();
      if (!this.draftStage) return;
      this.saveData.customStages.push(this.draftStage);
      this.setupStageId = this.draftStage.id;
      this.actions.onSaveDataChanged();
      this.closeModal();
      this.openModeSetupModal();
    });
  }

  // ==================== MY FIGHTERS MODAL ====================
  private openMyFightersModal(): void {
    const customs = this.saveData.customFighters;
    const cards =
      customs.length === 0
        ? '<div style="font-size:13px; color:#9aa7cc;">まだ作成したファイターがありません。「AIファイター作成」から作ってみよう！</div>'
        : customs
            .map(
              (f) => `
              <div class="pixel-panel" style="padding:10px; display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;">
                <div style="display:flex; align-items:center; gap:10px;">
                  <img src="${fighterPortrait(f)}" style="width:48px; height:48px; image-rendering:pixelated;" />
                  <div>
                    <div style="font-weight:700; color:${f.accentColor};">${f.name} <span class="badge">${f.balanceReport?.grade ?? 'A'}</span></div>
                    <div style="font-size:11px; color:#9aa7cc;">${f.description.slice(0, 38)}</div>
                  </div>
                </div>
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                  <button class="arcade-btn primary small" data-use="${f.id}" type="button">対戦</button>
                  <button class="arcade-btn small" data-edit="${f.id}" type="button">編集</button>
                  <button class="arcade-btn small" data-dup="${f.id}" type="button">複製</button>
                  <button class="arcade-btn small" data-share="${f.id}" type="button">共有コード</button>
                  <button class="arcade-btn danger small" data-del="${f.id}" type="button">削除</button>
                </div>
              </div>
            `
            )
            .join('');

    const modal = this.renderModalShell(
      `マイファイター管理 (${customs.length}体)`,
      `
        <div id="mf-share-msg" class="review-box hidden" style="border-color:#2ee67b;"></div>
        <div style="display:flex; flex-direction:column; gap:8px;">${cards}</div>
      `
    );

    modal.querySelectorAll('[data-use]').forEach((b) => {
      b.addEventListener('click', () => {
        this.clickSfx();
        this.setupFighterId = (b as HTMLElement).dataset.use || 'blade';
        this.launchConfiguredMatch();
      });
    });
    modal.querySelectorAll('[data-edit]').forEach((b) => {
      b.addEventListener('click', () => {
        this.clickSfx();
        const found = customs.find((f) => f.id === (b as HTMLElement).dataset.edit);
        if (found) {
          this.draftFighter = cloneFighter(found);
          this.openFighterCreatorModal();
        }
      });
    });
    modal.querySelectorAll('[data-dup]').forEach((b) => {
      b.addEventListener('click', () => {
        this.clickSfx();
        const found = customs.find((f) => f.id === (b as HTMLElement).dataset.dup);
        if (found) {
          const dup = cloneFighter(found);
          dup.id = `custom_dup_${Date.now()}`;
          dup.name = `${found.name}2`;
          this.saveData.customFighters.push(dup);
          this.actions.onSaveDataChanged();
          this.openMyFightersModal();
        }
      });
    });
    modal.querySelectorAll('[data-share]').forEach((b) => {
      b.addEventListener('click', () => {
        this.clickSfx();
        const found = customs.find((f) => f.id === (b as HTMLElement).dataset.share);
        if (found) {
          const code = encodeFighterShareCode(found);
          navigator.clipboard?.writeText(code).catch(() => {});
          const msg = modal.querySelector('#mf-share-msg');
          if (msg) {
            msg.classList.remove('hidden');
            msg.innerHTML = `<strong>${found.name} の共有コード（コピーしました）:</strong><br/><textarea class="arcade-textarea" rows="2" readonly>${code}</textarea>`;
          }
        }
      });
    });
    modal.querySelectorAll('[data-del]').forEach((b) => {
      b.addEventListener('click', () => {
        this.clickSfx();
        const id = (b as HTMLElement).dataset.del;
        this.saveData.customFighters = this.saveData.customFighters.filter((f) => f.id !== id);
        this.actions.onSaveDataChanged();
        this.openMyFightersModal();
      });
    });
  }

  // ==================== COMMUNITY / SHARE CODE MODAL ====================
  private openCommunityModal(): void {
    const modal = this.renderModalShell(
      'コミュニティ ＆ ファイター共有コード',
      `
        <div>
          <label class="field-label">友達から受け取った共有コード (IPB1-...) をインポート</label>
          <textarea id="com-code" class="arcade-textarea" rows="3" placeholder="IPB1-... をここに貼り付け"></textarea>
          <div style="display:flex; gap:8px; margin-top:8px;">
            <button id="btn-com-import" class="arcade-btn primary" type="button">コードを読み込んで審査＆追加</button>
          </div>
          <div id="com-status" style="margin-top:8px; font-size:12px;"></div>
        </div>
        <div class="review-box" style="border-color:#00f0ff;">
          <strong>注目のサンプル共有ファイター（ワンクリック体験）</strong>
          <div style="display:flex; gap:8px; margin-top:8px; flex-wrap:wrap;">
            <button class="arcade-btn small" data-preset="交通標識を使って戦い、電車を召喚できる少女" type="button">＋ 電車召喚少女</button>
            <button class="arcade-btn small" data-preset="相手の攻撃を吸収し、エネルギーとして放出するロボット" type="button">＋ 吸収エネルギーロボ</button>
            <button class="arcade-btn small" data-preset="ガード直後だけ発動するカウンター重力騎士" type="button">＋ ガード反撃重力騎士</button>
          </div>
        </div>
      `
    );

    modal.querySelector('#btn-com-import')?.addEventListener('click', () => {
      this.clickSfx();
      const raw = (modal.querySelector('#com-code') as HTMLTextAreaElement).value;
      const res = decodeFighterShareCode(raw);
      const st = modal.querySelector('#com-status');
      if (!res) {
        if (st) st.innerHTML = '<span style="color:#ff5c77;">無効な共有コードです。コード全文を確認してください。</span>';
        return;
      }
      this.saveData.customFighters.push(res.fighter);
      this.actions.onSaveDataChanged();
      if (st) st.innerHTML = `<span style="color:#2ee67b;">「${res.fighter.name}」をバランス審査済みでマイファイターに追加しました！</span>`;
    });

    modal.querySelectorAll('[data-preset]').forEach((b) => {
      b.addEventListener('click', async () => {
        this.clickSfx();
        const prompt = (b as HTMLElement).dataset.preset || '';
        const { fighter } = await generateFighterFromPrompt(prompt, this.saveData.settings.aiEndpoint);
        this.saveData.customFighters.push(fighter);
        this.actions.onSaveDataChanged();
        const st = modal.querySelector('#com-status');
        if (st) st.innerHTML = `<span style="color:#2ee67b;">サンプルファイター「${fighter.name}」を追加しました！</span>`;
      });
    });
  }

  // ==================== SETTINGS MODAL ====================
  private openSettingsModal(): void {
    const s = this.saveData.settings;
    const modal = this.renderModalShell(
      '設定・軽量モード',
      `
        <div class="grid-2">
          <div>
            <label class="field-label">BGM音量: ${Math.round(s.bgmVolume * 100)}%</label>
            <input id="set-bgm" type="range" min="0" max="1" step="0.05" value="${s.bgmVolume}" style="width:100%;" />
          </div>
          <div>
            <label class="field-label">効果音音量: ${Math.round(s.sfxVolume * 100)}%</label>
            <input id="set-sfx" type="range" min="0" max="1" step="0.05" value="${s.sfxVolume}" style="width:100%;" />
          </div>
          <div>
            <label class="field-label">エフェクト品質（低スペック端末向け軽量モード）</label>
            <select id="set-quality" class="arcade-select">
              <option value="high" ${s.quality === 'high' ? 'selected' : ''}>高品質（残像・フルパーティクル）</option>
              <option value="low" ${s.quality === 'low' ? 'selected' : ''}>軽量モード（省電力・60FPS優先）</option>
            </select>
          </div>
          <div>
            <label class="field-label">AI接続</label><div id="ai-status">Render Environment で GEMINI_API_KEY を設定してください。</div>
          </div>
        </div>
        <label style="font-size:13px; display:flex; align-items:center; gap:8px; cursor:pointer;">
          <input id="set-hb" type="checkbox" ${s.showHitboxes ? 'checked' : ''} />
          当たり判定（ヒットボックス）を表示する
        </label>
        <div style="display:flex; gap:8px; justify-content:space-between;">
          <button id="btn-reset-tut" class="arcade-btn small" type="button">チュートリアルを再表示</button>
          <button id="btn-set-save" class="arcade-btn primary" type="button">設定を保存</button>
        </div>
      `
    );

    void fetch('/api/ai/status').then(r=>r.json()).then(v=>{const e=modal.querySelector('#ai-status');if(e)e.textContent=v.configured?'Gemini 接続設定済み: '+v.model:'Gemini APIキー未設定';}).catch(()=>{});
    modal.querySelector('#btn-reset-tut')?.addEventListener('click', () => {
      this.clickSfx();
      this.saveData.settings.tutorialCompleted = false;
      this.actions.onSaveDataChanged();
      this.closeModal();
    });

    modal.querySelector('#btn-set-save')?.addEventListener('click', () => {
      this.clickSfx();
      this.saveData.settings.bgmVolume = Number((modal.querySelector('#set-bgm') as HTMLInputElement).value);
      this.saveData.settings.sfxVolume = Number((modal.querySelector('#set-sfx') as HTMLInputElement).value);
      this.saveData.settings.quality = (modal.querySelector('#set-quality') as HTMLSelectElement).value as 'high' | 'low';
      this.saveData.settings.showHitboxes = (modal.querySelector('#set-hb') as HTMLInputElement).checked;
      this.saveData.settings.aiEndpoint = '/api/ai';
      this.actions.onSettingsChanged(this.saveData.settings);
      this.actions.onSaveDataChanged();
      this.closeModal();
    });
  }
}
