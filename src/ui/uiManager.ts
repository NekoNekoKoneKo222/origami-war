import {
  AquariumCreatureKind,
  CardEffectKind,
  CardElementKind,
  CardMethodKind,
  CardTriggerKind,
  CharacterId,
  ChemReagentKind,
  ClickDesktopAppKind,
  ClickMenuOption,
  ClickTaskOption,
  ConstBuildOption,
  CpuBehavior,
  CpuDifficulty,
  CraftedCardDef,
  CutInEvent,
  DuelistCardKind,
  FighterInput,
  FighterState,
  GameMode,
  GameSettings,
  KillFeedEntry,
  MousetrapGimmickKind,
  MousetrapTrapKind,
  SandboxSettings,
  SaveData,
  ScreenState,
  SoulQuoteEvent,
  SwitchDeviceKind,
  SwitchLogicGate,
} from '../types';
import { WEAPONS } from '../data/weapons';
import { CHARACTER_LIST, CHARACTERS } from '../data/characters';
import {
  BattleSimulation,
  MAX_SANDBOX_CPUS,
  getAnimFrameTier,
  getCommonFatigueMultiplier,
  getEditorPitchMultiplier,
  getEffectiveImagCost,
  getMusicBeatPhase,
  getNullFatigueMultiplier,
  getProgBalanceMode,
  isMeleeArchetype,
} from '../sim/simulation';
import { renderCharacterPortraitSVG } from './portraits';
import { CardDeckModals } from './cardDeckModals';
import {
  calculateCardBalance,
  CARD_EFFECT_LABELS,
  CARD_ELEMENT_CSS,
  CARD_ELEMENT_LABELS,
  CARD_METHOD_LABELS,
  CARD_TRIGGER_LABELS,
  DUELIST_MONSTER_META,
  getDeckEntryCost,
  getDeckEntryName,
  validateAndNormalizeCard,
} from '../data/cardAndDeckSystem';

export interface UICallbacks {
  onStartMatch: (mode: GameMode) => void;
  onOpenCharacterSelect: () => void;
  onCloseCharacterSelect: () => void;
  onSelectCharacter: (charId: CharacterId) => void;
  onPreviewCharacter: (charId: CharacterId) => void;
  onUpdateSettings: (settings: GameSettings) => void;
  onPauseToggle: () => void;
  onReturnToTitle: () => void;
  onSwitchWeaponSlot: (slot: number) => void;
  onSelectClickMenu: (choice: ClickMenuOption) => void;
  onSelectClickTask: (choice: ClickTaskOption) => void;
  onSelectClickClipboard: (slot: number) => void;
  onLaunchClickApp: (app: ClickDesktopAppKind) => void;
  onSelectAquariumCreature: (creature: AquariumCreatureKind) => void;
  onSelectConstBuild: (choice: ConstBuildOption) => void;
  onSelectChemReagent: (reagent: ChemReagentKind) => void;
  onSelectMousetrapTrap: (trap: MousetrapTrapKind) => void;
  onSelectMousetrapGimmick: (gimmick: MousetrapGimmickKind) => void;
  onSelectSwitchDevice: (device: SwitchDeviceKind) => void;
  onSelectSwitchLogicGate: (gate: SwitchLogicGate) => void;
  onWireSwitchDevices: (fromId: string, toId: string) => void;
  onCycleCardField: (field: 'method' | 'element' | 'effect' | 'secondaryEffect' | 'trigger') => void;
  onPatchCardDraft: (patch: NonNullable<FighterInput['cardDraftPatch']>) => void;
  onCraftCardNow: () => void;
  onSaveCraftedCard: (card: CraftedCardDef) => void;
  onLoadSavedCard: (card: CraftedCardDef) => void;
  onSelectCardSlot: (idx: number) => void;
  onSelectDuelistHand: (idx: number) => void;
  onDuelistFuse: () => void;
  onDuelistEvolve: () => void;
  onSaveDataUpdated: (save: SaveData) => void;
  onSpawnSandboxCpu: (behavior: CpuBehavior, charChoice: CharacterId | 'random') => void;
  onRemoveSandboxCpu: (id: string) => void;
  onClearSandboxCpus: () => void;
  onUpdateSandboxSettings: (partial: Partial<SandboxSettings>) => void;
  onFillSandboxUlt: () => void;
}

const MODE_LABELS: Record<GameMode, { title: string; sub: string }> = {
  soul_battle: { title: 'SOUL BATTLE', sub: '8人乱闘・5分間KO競争' },
  team_battle: { title: 'TEAM BATTLE', sub: '4対4チーム戦・特殊共鳴対応' },
  duel: { title: 'DUEL', sub: '1対1・タイマン決闘' },
  sandbox: { title: 'SANDBOX', sub: '何でもあり・CPU召喚＆自由実験場' },
};

const DIFF_LABELS: Record<CpuDifficulty, string> = {
  easy: 'EASY',
  normal: 'NORMAL',
  hard: 'HARD',
  expert: 'EXPERT',
};

export class UIManager {
  private root: HTMLElement;
  private cb: UICallbacks;
  private save: SaveData;
  private previewCharId: CharacterId = 'rei';
  private lobbyBanterIdx = 0;
  private settingsOpen = false;
  private paused = false;
  private sandboxCollapsed = false;
  private cardDeckModals!: CardDeckModals;
  private switchCircuitOpen = false;
  private switchWireSourceId: string | null = null;
  private cardCreatorOpen = false;
  private lastPlayerRef: FighterState | null = null;

  private quoteTimeout: number | null = null;
  private cutInTimeout: number | null = null;
  private updateToastTimeout: number | null = null;
  private progBannerTimeout: number | null = null;
  private uploadCardTimeout: number | null = null;

  // Cached HUD nodes for 60fps updates without DOM thrashing
  private hudTimerEl!: HTMLElement;
  private hudModeEl!: HTMLElement;
  private hudRankEl!: HTMLElement;
  private hudFeedEl!: HTMLElement;
  private hudQuoteEl!: HTMLElement;
  private hudHpFill!: HTMLElement;
  private hudHpText!: HTMLElement;
  private hudImagFill!: HTMLElement;
  private hudImagText!: HTMLElement;
  private hudUltFill!: HTMLElement;
  private hudUltText!: HTMLElement;
  private hudSoulLabel!: HTMLElement;
  private hudPassiveBadge!: HTMLElement;
  private hudNullFatigueEl!: HTMLElement;
  private hudProgBalanceEl!: HTMLElement;
  private hudEditorStatsEl!: HTMLElement;
  private hudResonanceStripEl!: HTMLElement;
  private hudUpdateToastEl!: HTMLElement;
  private hudProgBannerEl!: HTMLElement;
  private hudUploadCardEl!: HTMLElement;
  private hudHyperBadgeEl!: HTMLElement;
  private hudClickMenuEl!: HTMLElement;
  private hudClickMenuTimer!: HTMLElement;
  private hudCreativeStripEl!: HTMLElement;
  private hudConstMenuEl!: HTMLElement;
  private hudConstMenuTimer!: HTMLElement;
  private hudRespawnEl!: HTMLElement;
  private hudRespawnNum!: HTMLElement;
  private hudCutInEl!: HTMLElement;
  private hudWeaponsPanel!: HTMLElement;
  private hudSlots: HTMLElement[] = [];
  private hudCdDash!: HTMLElement;
  private hudCdParry!: HTMLElement;
  private hudCdRelease!: HTMLElement;
  private hudReleaseName!: HTMLElement;
  private hudReleaseRow!: HTMLElement;
  private hudReleaseFill!: HTMLElement;
  private hudReleaseText!: HTMLElement;
  private hudCdQ!: HTMLElement;
  private hudCdE!: HTMLElement;
  private hudCdR!: HTMLElement;
  private hudQName!: HTMLElement;
  private hudEName!: HTMLElement;
  private hudRName!: HTMLElement;
  private hudClickMenuListEl!: HTMLElement;
  private hudClickTaskEl!: HTMLElement;
  private hudClickTaskTimer!: HTMLElement;
  private lastClickMenuCtx = '';
  private lastClickStripSig = '';

  // Sandbox HUD control panel refs
  private hudSandboxPanel!: HTMLElement;
  private sbCountEl!: HTMLElement;
  private sbCharSelect!: HTMLSelectElement;
  private sbSpawnBtns: HTMLButtonElement[] = [];
  private sbCpuListEl!: HTMLElement;
  private sbLastCpuSig = '';
  private sbInfImagInput!: HTMLInputElement;
  private sbNoCdInput!: HTMLInputElement;
  private sbInvincibleInput!: HTMLInputElement;
  private sbAutoRespawnInput!: HTMLInputElement;

  public previewCanvas!: HTMLCanvasElement;

  constructor(root: HTMLElement, save: SaveData, cb: UICallbacks) {
    this.root = root;
    this.save = save;
    this.cb = cb;
    this.previewCharId = save.selectedCharacter;
    this.buildDOM();
    this.cardDeckModals = new CardDeckModals(this.root, this.save, {
      onSaveChanged: (updated) => {
        this.save = updated;
        this.cb.onSaveDataUpdated(updated);
      },
    });
    this.setScreen('title');
  }

  public syncSave(save: SaveData): void {
    this.save = save;
    this.previewCharId = save.selectedCharacter;
    this.cardDeckModals.syncSave(save);
    this.refreshTitleUI();
    this.refreshCharacterSelectUI();
    this.refreshSettingsUI();
  }

  public setScreen(screen: ScreenState): void {
    this.root.querySelector<HTMLElement>('#screen-title')!.style.display = screen === 'title' ? 'flex' : 'none';
    this.root.querySelector<HTMLElement>('#screen-loadout')!.style.display = screen === 'loadout' ? 'flex' : 'none';
    this.root.querySelector<HTMLElement>('#screen-hud')!.style.display = screen === 'playing' ? 'block' : 'none';
    this.root.querySelector<HTMLElement>('#screen-result')!.style.display = screen === 'gameover' ? 'flex' : 'none';
    if (screen !== 'playing') {
      this.setPaused(false);
    } else {
      this.hudCutInEl.classList.remove('active');
      this.hudProgBannerEl.classList.remove('visible');
      this.hudUpdateToastEl.classList.remove('visible');
      this.hudUploadCardEl.classList.remove('visible');
    }
    if (screen === 'loadout') {
      this.previewCharId = this.save.selectedCharacter;
      this.refreshCharacterSelectUI();
      this.cb.onPreviewCharacter(this.previewCharId);
    } else if (screen === 'title') {
      this.refreshTitleUI();
    }
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
    this.root.querySelector<HTMLElement>('#modal-pause')!.style.display = paused ? 'flex' : 'none';
  }

  public showQuote(ev: SoulQuoteEvent): void {
    const dreamerRow = ev.dreamerLine
      ? `<div class="quote-line"><span class="quote-speaker quote-dreamer" style="color:${ev.color}">${ev.dreamerName}</span><span class="quote-text">${ev.dreamerLine}</span></div>`
      : '';
    const soulRow = ev.soulLine
      ? `<div class="quote-line"><span class="quote-speaker quote-soul">${ev.soulName}</span><span class="quote-text">${ev.soulLine}</span></div>`
      : '';
    this.hudQuoteEl.innerHTML = dreamerRow + soulRow;
    this.hudQuoteEl.style.borderLeftColor = ev.color;
    this.hudQuoteEl.classList.add('visible');
    if (this.quoteTimeout) clearTimeout(this.quoteTimeout);
    this.quoteTimeout = window.setTimeout(() => {
      this.hudQuoteEl.classList.remove('visible');
    }, 4200);
  }

  public showUpdateToast(): void {
    this.hudUpdateToastEl.innerHTML = `
      <div class="toast-title">UPDATE COMPLETE — v2.0.0</div>
      <div>・新しい攻撃パターンを追加しました</div>
      <div>・最適化機能を改善しました</div>
      <div class="toast-bugs">・既知のバグが3件あります</div>
      <div class="toast-bugs">・修正予定：未定</div>
    `;
    this.hudUpdateToastEl.classList.add('visible');
    if (this.updateToastTimeout) clearTimeout(this.updateToastTimeout);
    this.updateToastTimeout = window.setTimeout(() => {
      this.hudUpdateToastEl.classList.remove('visible');
    }, 4500);
  }

  public showProgGameBanner(kind: 'start' | 'over', fighterName: string): void {
    const isOver = kind === 'over';
    this.hudProgBannerEl.classList.toggle('is-over', isOver);
    this.hudProgBannerEl.innerHTML = isOver
      ? `<div class="prog-banner-main">GAME OVER</div><div class="prog-banner-sub">${fighterName} の自作ゲーム領域終了 — 全ギミック削除</div>`
      : `<div class="prog-banner-main">GAME START !!</div><div class="prog-banner-sub">CHAOS BETA v0.9 // ${fighterName} の自作ゲーム起動</div>`;
    this.hudProgBannerEl.classList.add('visible');
    if (this.progBannerTimeout) clearTimeout(this.progBannerTimeout);
    this.progBannerTimeout = window.setTimeout(() => {
      this.hudProgBannerEl.classList.remove('visible');
    }, isOver ? 2200 : 2600);
  }

  public showUploadCard(title: string, likes: number, comments: number, fighterName: string): void {
    this.hudUploadCardEl.innerHTML = `
      <div class="upload-thumb">
        <span>▶ UPLOAD LIVE</span>
        <span>${fighterName} CH</span>
      </div>
      <div class="upload-title">${title}</div>
      <div class="upload-meta">
        <span style="color:#fda4af">♥ いいね ${likes}</span>
        <span style="color:#d8b4fe">💬 コメント ${comments}</span>
      </div>
    `;
    this.hudUploadCardEl.classList.add('visible');
    if (this.uploadCardTimeout) clearTimeout(this.uploadCardTimeout);
    this.uploadCardTimeout = window.setTimeout(() => {
      this.hudUploadCardEl.classList.remove('visible');
    }, 4400);
  }

  public showResonanceBanner(progName: string, editorName: string): void {
    this.showSpecialResonanceBanner("LET'S PLAY", `${progName} × ${editorName} — ゲーム実況・共鳴発動！`, '#c084fc');
  }

  public showSpecialResonanceBanner(title: string, subtitle: string, color: string, prefix = 'SPECIAL RESONANCE'): void {
    this.hudProgBannerEl.classList.remove('is-over');
    this.hudProgBannerEl.innerHTML = `
      <div class="prog-banner-main" style="color:${color}">${prefix} // ${title}</div>
      <div class="prog-banner-sub">${subtitle}</div>
    `;
    this.hudProgBannerEl.classList.add('visible');
    if (this.progBannerTimeout) clearTimeout(this.progBannerTimeout);
    this.progBannerTimeout = window.setTimeout(() => {
      this.hudProgBannerEl.classList.remove('visible');
    }, 3200);
  }

  public showCutIn(ev: CutInEvent): void {
    this.hudCutInEl.innerHTML = `
      <div class="cutin-stripe" style="border-color:${ev.color}; box-shadow: 0 0 28px ${ev.color}66">
        <div class="cutin-sub">DREAMER ${ev.fighterName} × 魂・${ev.soulName}【空想武器：${ev.weaponName}】</div>
        <div class="cutin-title" style="color:${ev.color}">必殺技：${ev.ultName}</div>
      </div>
    `;
    this.hudCutInEl.classList.add('active');
    if (this.cutInTimeout) clearTimeout(this.cutInTimeout);
    this.cutInTimeout = window.setTimeout(() => {
      this.hudCutInEl.classList.remove('active');
    }, 1850);
  }

  public showResults(rankings: FighterState[], mode: GameMode): void {
    const body = this.root.querySelector<HTMLElement>('#result-list')!;
    const playerRank = rankings.findIndex((f) => f.isPlayer) + 1;
    const titleEl = this.root.querySelector<HTMLElement>('#result-headline')!;
    titleEl.textContent = playerRank === 1 ? 'VICTORY // 第1位 制圧完了' : `BATTLE FINISHED // 第${playerRank}位`;
    titleEl.style.color = playerRank === 1 ? '#38bdf8' : '#c084fc';

    this.root.querySelector<HTMLElement>('#result-mode-badge')!.textContent = `${MODE_LABELS[mode].title} — CITY CROSSING`;

    body.innerHTML = rankings
      .map((f, i) => {
        const w = WEAPONS[f.weaponId];
        const cDef = CHARACTERS[f.characterId];
        const playerTag = f.isPlayer ? ' <b style="color:#38bdf8">(YOU)</b>' : '';
        return `
          <div class="res-row ${f.isPlayer ? 'res-row-player' : ''}">
            <span class="res-rank">#${i + 1}</span>
            <span class="res-name">${f.name}${playerTag} <small style="color:${cDef.color}">[${w.name}]</small></span>
            <span class="res-stat"><b>${f.kos}</b> KO</span>
            <span class="res-stat">${f.deaths} 被KO</span>
            <span class="res-stat">${Math.round(f.damageDealt)} DMG</span>
          </div>
        `;
      })
      .join('');

    this.setScreen('gameover');
  }

  public updateHUD(sim: BattleSimulation): void {
    const p = sim.getPlayer();
    if (!p) return;

    // Timer
    if (sim.mode === 'sandbox') {
      this.hudTimerEl.textContent = '∞ FREE';
    } else {
      const m = Math.floor(sim.timeRemaining / 60);
      const s = Math.floor(sim.timeRemaining % 60);
      this.hudTimerEl.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }
    this.hudModeEl.textContent = `${MODE_LABELS[sim.mode].title} // CITY CROSSING`;

    // Compact live ranking (top 3 + player)
    const ranks = sim.getRankings();
    const pIdx = ranks.findIndex((f) => f.isPlayer);
    const shown = ranks.slice(0, 3);
    if (pIdx >= 3) shown.push(ranks[pIdx]);
    this.hudRankEl.innerHTML = shown
      .map((f) => {
        const r = ranks.indexOf(f) + 1;
        return `<span class="rank-chip ${f.isPlayer ? 'rank-me' : ''}"><b>#${r}</b> ${f.name} <em>${f.kos}KO</em></span>`;
      })
      .join('');

    // Kill feed
    this.hudFeedEl.innerHTML = sim.killFeed
      .slice(0, 3)
      .map(
        (k: KillFeedEntry) =>
          `<div class="feed-item"><b style="color:${k.color}">${k.killerName}</b> <small>[${k.weaponName}]</small> ▶ ${k.victimName}</div>`
      )
      .join('');

    const cDef = CHARACTERS[p.characterId];
    const wDef = WEAPONS[p.weaponId];
    const unknownSep = p.characterId === 'unknown' && p.unknownSeparatedTimer > 0;
    const unknownPos = p.characterId === 'unknown' && p.unknownPossessedTimer > 0;
    const editorNoGlasses = p.characterId === 'editor' && p.editorGlassesLostTimer > 0;
    const isNull = p.characterId === 'null';
    const hasMirrorClone = p.characterId === 'mirror' ? sim.findBestMirrorClone(p) !== null : true;

    const hpPct = Math.max(0, Math.min(100, (p.hp / p.maxHp) * 100));
    this.hudHpFill.style.width = `${hpPct}%`;
    this.hudHpText.textContent = `${Math.ceil(p.hp)} / ${p.maxHp}`;

    const imagPct = Math.max(0, Math.min(100, (p.imagination / p.maxImagination) * 100));
    this.hudImagFill.style.width = `${imagPct}%`;
    this.hudImagText.textContent = `${Math.floor(p.imagination)} / 100`;

    if (unknownPos) {
      const posPct = Math.max(0, Math.min(100, (p.unknownPossessedTimer / 30.0) * 100));
      this.hudUltFill.style.width = `${posPct}%`;
      this.hudUltText.textContent = `支配 ${p.unknownPossessedTimer.toFixed(1)}s`;
      this.hudUltFill.style.background = 'linear-gradient(90deg,#7f1d1d,#ef4444)';
    } else {
      const ultPct = Math.max(0, Math.min(100, p.ultGauge));
      this.hudUltFill.style.width = `${ultPct}%`;
      this.hudUltText.textContent = unknownSep || editorNoGlasses ? '🔒 ロック' : ultPct >= 100 ? 'READY [R]' : `${Math.floor(ultPct)}%`;
      this.hudUltFill.style.background = ultPct >= 100 ? cDef.color : 'linear-gradient(90deg,#6366f1,#a855f7)';
    }

    if (isNull) {
      this.hudSoulLabel.innerHTML = `<span style="color:${cDef.color}">●</span> ${cDef.name} <small>純粋空想（魂なし）</small>`;
    } else {
      const dotCol = unknownPos ? '#ef4444' : cDef.color;
      this.hudSoulLabel.innerHTML = `<span style="color:${dotCol}">●</span> ${cDef.name} <small>${wDef.name} ／ 魂：${wDef.soul.name}</small>`;
    }

    // Passive live status badge
    if (p.characterId === 'unknown') {
      const st = p.unknownState;
      const stateLabel =
        st === 'SEPARATED'
          ? `SEPARATED (${p.unknownSeparatedTimer.toFixed(1)}s)`
          : st === 'POSSESSED'
            ? p.imaginationReleased
              ? `POSSESSED+LEAK (${p.unknownPossessedTimer.toFixed(0)}s)`
              : `POSSESSED (${p.unknownPossessedTimer.toFixed(1)}s)`
            : st === 'DREAM_LEAK'
              ? `DREAM LEAK (${p.releaseTimer.toFixed(1)}s)`
              : 'NORMAL';
      const badgeCol = st === 'POSSESSED' || st === 'DREAM_LEAK' ? '#ef4444' : st === 'SEPARATED' ? '#60a5fa' : '#94a3b8';
      this.hudPassiveBadge.textContent = `不適合: ${stateLabel}`;
      this.hudPassiveBadge.classList.toggle('active', st !== 'NORMAL');
      this.hudPassiveBadge.style.borderColor = badgeCol;
      this.hudPassiveBadge.style.color = badgeCol;
    } else if (isNull) {
      const formJp = p.nullForm === 'blade' ? '剣 BLADE' : p.nullForm === 'shot' ? '弾 SHOT' : '拳 FIST';
      this.hudPassiveBadge.textContent = `空想転換: ${formJp}`;
      this.hudPassiveBadge.classList.add('active');
      this.hudPassiveBadge.style.borderColor = '#e2e8f0';
      this.hudPassiveBadge.style.color = '#f8fafc';
    } else if (p.characterId === 'programmer') {
      const mode = getProgBalanceMode(p.progChaos);
      const optTag = p.progOptimizeTimer > 0 ? ` / 最適化 ${p.progOptimizeTimer.toFixed(1)}s` : '';
      const modeCol = mode === 'CHAOS' ? '#ef4444' : mode === 'QUALITY' ? '#38bdf8' : '#a3e635';
      this.hudPassiveBadge.textContent = `${mode} MODE${optTag}`;
      this.hudPassiveBadge.classList.toggle('active', mode !== 'BALANCED' || p.progOptimizeTimer > 0);
      this.hudPassiveBadge.style.borderColor = modeCol;
      this.hudPassiveBadge.style.color = modeCol;
    } else if (p.characterId === 'editor') {
      if (editorNoGlasses) {
        this.hudPassiveBadge.textContent = `⚠ メガネ紛失 (${p.editorGlassesLostTimer.toFixed(1)}s)`;
        this.hudPassiveBadge.classList.add('active');
        this.hudPassiveBadge.style.borderColor = '#ef4444';
        this.hudPassiveBadge.style.color = '#fca5a5';
      } else if (p.editorInStudio) {
        this.hudPassiveBadge.textContent = '★ 編集部屋バフ発動中';
        this.hudPassiveBadge.classList.add('active');
        this.hudPassiveBadge.style.borderColor = '#a855f7';
        this.hudPassiveBadge.style.color = '#d8b4fe';
      } else {
        this.hudPassiveBadge.textContent = 'P: メガネが本体';
        this.hudPassiveBadge.classList.remove('active');
        this.hudPassiveBadge.style.borderColor = 'rgba(168,85,247,0.45)';
        this.hudPassiveBadge.style.color = '#d8b4fe';
      }
    } else if (p.characterId === 'cattia') {
      if (p.cattiaBehindAlertTimer > 0) {
        this.hudPassiveBadge.textContent = '⚠ 背後警戒！ (ルナ: あぶない！)';
        this.hudPassiveBadge.classList.add('active');
        this.hudPassiveBadge.style.borderColor = '#ef4444';
        this.hudPassiveBadge.style.color = '#fecaca';
      } else if (p.cattiaBondGauge >= 100) {
        this.hudPassiveBadge.textContent = '★ 猫との絆 MAX！ (次3連撃目でルナ連携)';
        this.hudPassiveBadge.classList.add('active');
        this.hudPassiveBadge.style.borderColor = '#fef08a';
        this.hudPassiveBadge.style.color = '#fef08a';
      } else if (p.cattiaInSecondCat) {
        this.hudPassiveBadge.textContent = '🐾 第二の飼いねこ 領域内 (+20%速度)';
        this.hudPassiveBadge.classList.add('active');
        this.hudPassiveBadge.style.borderColor = '#93c5fd';
        this.hudPassiveBadge.style.color = '#e0f2fe';
      } else if (p.cattiaPounceReadyTimer > 0) {
        this.hudPassiveBadge.textContent = '🐾 飛びつく準備OK！';
        this.hudPassiveBadge.classList.add('active');
        this.hudPassiveBadge.style.borderColor = '#fef3c7';
        this.hudPassiveBadge.style.color = '#fef3c7';
      } else if (p.cattiaSoulWord) {
        this.hudPassiveBadge.textContent = `🐱 ルナ「${p.cattiaSoulWord}」`;
        this.hudPassiveBadge.classList.toggle('active', p.cattiaAffectionTimer >= 4.0);
        this.hudPassiveBadge.style.borderColor = '#93c5fd';
        this.hudPassiveBadge.style.color = '#bae6fd';
      } else {
        this.hudPassiveBadge.textContent = `P: 猫との絆 ${Math.round(p.cattiaBondGauge)}%`;
        this.hudPassiveBadge.classList.remove('active');
        this.hudPassiveBadge.style.borderColor = 'rgba(147,197,253,0.45)';
        this.hudPassiveBadge.style.color = '#bae6fd';
      }
    } else if (p.characterId === 'animation') {
      const tier = getAnimFrameTier(p.animFrameGauge);
      const odTag = p.animOverdriveTimer > 0 ? ` ★作画解放 ${p.animOverdriveTimer.toFixed(1)}s` : '';
      this.hudPassiveBadge.textContent = `作画枚数: ${tier}コマ${odTag}`;
      this.hudPassiveBadge.classList.toggle('active', tier === 60 || p.animOverdriveTimer > 0);
      this.hudPassiveBadge.style.borderColor = tier === 60 ? '#facc15' : '#eab308';
      this.hudPassiveBadge.style.color = tier === 60 ? '#fef08a' : '#facc15';
    } else if (p.characterId === 'musician') {
      const bpmTag = p.musicBpmTimer > 0 ? `${p.musicBpm}BPM (${p.musicBpmTimer.toFixed(1)}s)` : `${p.musicBpm}BPM`;
      const stTag = p.musicInLiveStage ? ' ★LIVE STAGE' : '';
      this.hudPassiveBadge.textContent = `JUST BEAT: ${bpmTag}${stTag}`;
      this.hudPassiveBadge.classList.toggle('active', p.musicBpm !== 120 || p.musicInLiveStage);
      this.hudPassiveBadge.style.borderColor = '#22d3ee';
      this.hudPassiveBadge.style.color = '#a5f3fc';
    } else if (p.characterId === 'construction') {
      const blocks = sim.getConstBlockCount(p.id);
      const maxB = p.imaginationReleased ? 12 : 6;
      const titanTag = p.constTitanTimer > 0 ? ` 🤖TITAN HP:${Math.ceil(p.constTitanHp)}` : '';
      this.hudPassiveBadge.textContent = `構造強化: ブロック ${blocks}/${maxB}${titanTag}`;
      this.hudPassiveBadge.classList.toggle('active', blocks >= 2 || p.constTitanTimer > 0);
      this.hudPassiveBadge.style.borderColor = '#f97316';
      this.hudPassiveBadge.style.color = '#fed7aa';
    } else if (p.characterId === 'bowler') {
      const pins = sim.getBowlerPinCount(p.id);
      const bonusTag =
        p.bowlerNextBonus === 'turkey'
          ? ' ★TURKEY巨大球'
          : p.bowlerNextBonus === 'strike'
            ? ' ★STRIKE +30%'
            : '';
      this.hudPassiveBadge.textContent = `STRIKE×${p.bowlerStrikeStreak} | ピン:${pins}${bonusTag}`;
      this.hudPassiveBadge.classList.toggle('active', p.bowlerNextBonus !== 'none' || p.bowlerInMyLane);
      this.hudPassiveBadge.style.borderColor = p.bowlerNextBonus === 'turkey' ? '#facc15' : '#ef4444';
      this.hudPassiveBadge.style.color = p.bowlerNextBonus === 'turkey' ? '#fef08a' : '#fca5a5';
    } else if (p.characterId === 'chronos') {
      const handName = p.chronosHandStep === 0 ? '時針' : p.chronosHandStep === 1 ? '分針' : '秒針';
      const bellTag = p.chronosClockHours >= 12 ? ' 🔔12時発動可！' : ` ${p.chronosClockHours}/12時`;
      this.hudPassiveBadge.textContent = `次:${handName} | 鐘${bellTag}`;
      this.hudPassiveBadge.classList.toggle('active', p.chronosClockHours >= 12 || p.chronosInTimeDominion);
      this.hudPassiveBadge.style.borderColor = p.chronosClockHours >= 12 ? '#fef08a' : '#eab308';
      this.hudPassiveBadge.style.color = p.chronosClockHours >= 12 ? '#fef08a' : '#fde047';
    } else if (p.characterId === 'crusher') {
      const pct = Math.min(100, p.crusherAnalysisStacks * 25);
      const pierce = Math.round(p.crusherAnalysisStacks * 12.5);
      const facTag = p.crusherInFactory ? ' 🏭解体工場' : '';
      this.hudPassiveBadge.textContent = `構造解析: ${pct}% (装甲無視${pierce}%)${facTag}`;
      this.hudPassiveBadge.classList.toggle('active', p.crusherAnalysisStacks >= 2 || p.crusherInFactory);
      this.hudPassiveBadge.style.borderColor = p.crusherAnalysisStacks >= 4 ? '#ef4444' : '#facc15';
      this.hudPassiveBadge.style.color = p.crusherAnalysisStacks >= 4 ? '#fca5a5' : '#fef08a';
    } else if (p.characterId === 'chemist') {
      const traces = sim.zones.filter((z) => z.ownerId === p.id && z.kind === 'chem_trace').length;
      const labTag = p.chemInLab ? ' 🔬研究室' : '';
      this.hudPassiveBadge.textContent = `薬品痕: ${traces}/8 | 調合:${p.chemFormula.length}/${p.imaginationReleased ? 3 : 2}${labTag}`;
      this.hudPassiveBadge.classList.toggle('active', p.chemFormula.length >= 2 || p.chemInLab);
      this.hudPassiveBadge.style.borderColor = p.chemInLab ? '#22d3ee' : '#84cc16';
      this.hudPassiveBadge.style.color = p.chemInLab ? '#a5f3fc' : '#bef264';
    } else if (p.characterId === 'mousetrap') {
      const traps = sim.zones.filter((z) => z.ownerId === p.id && z.kind.startsWith('mousetrap_') && z.kind !== 'mousetrap_house').length;
      const houseTag = p.mousetrapInHouse ? ' 🏚いたずら屋敷' : '';
      this.hudPassiveBadge.textContent = `罠:${traps}/${p.imaginationReleased ? 8 : 4} | いたずら成功:${p.mousetrapMindStacks}/4${houseTag}`;
      this.hudPassiveBadge.classList.toggle('active', p.mousetrapMindStacks > 0 || p.mousetrapInHouse);
      this.hudPassiveBadge.style.borderColor = p.mousetrapInHouse ? '#a855f7' : '#f59e0b';
      this.hudPassiveBadge.style.color = p.mousetrapInHouse ? '#e9d5ff' : '#fde047';
    } else if (p.characterId === 'switch') {
      const devs = sim.zones.filter((z) => z.ownerId === p.id && z.kind === 'switch_device');
      const linked = devs.filter((z) => z.switchLinked || (z.switchTargets && z.switchTargets.length > 0)).length;
      const labTag = p.switchInLab ? ` ⚡${p.switchLogicGate}回路` : '';
      this.hudPassiveBadge.textContent = `装置:${devs.length}/${p.imaginationReleased ? 8 : 6} (接続:${linked})${labTag}`;
      this.hudPassiveBadge.classList.toggle('active', linked > 0 || p.switchInLab);
      this.hudPassiveBadge.style.borderColor = p.switchInLab ? '#22d3ee' : '#ef4444';
      this.hudPassiveBadge.style.color = p.switchInLab ? '#a5f3fc' : '#fca5a5';
    } else if (p.characterId === 'slime') {
      const traps = sim.zones.filter((z) => z.ownerId === p.id && z.kind === 'slime_trap').length;
      const poolTag = p.slimeInPool ? ' 🫧スライムプール(15.5m)' : '';
      this.hudPassiveBadge.textContent = `粘着罠:${traps}/3 | キャッチ:${p.slimeInPool ? '15.5m' : '12m'}${poolTag}`;
      this.hudPassiveBadge.classList.toggle('active', p.slimeInPool || traps > 0);
      this.hudPassiveBadge.style.borderColor = p.slimeInPool ? '#f472b6' : '#34d399';
      this.hudPassiveBadge.style.color = p.slimeInPool ? '#fbcfe8' : '#a7f3d0';
    } else if (p.characterId === 'card_maker') {
      const studioTag = p.cardInStudio ? ' ✨開発室(2重効果)' : '';
      this.hudPassiveBadge.textContent = `制作Pt:${Math.floor(p.cardCraftPoints)}/100 | 所持:${p.cardDeck.length}/5${studioTag}`;
      this.hudPassiveBadge.classList.toggle('active', p.cardDeck.length > 0 || p.cardInStudio);
      this.hudPassiveBadge.style.borderColor = p.cardInStudio ? '#f59e0b' : '#6366f1';
      this.hudPassiveBadge.style.color = p.cardInStudio ? '#fde68a' : '#c7d2fe';
    } else if (p.characterId === 'duelist') {
      const mons = sim.summons.filter((s) => s.ownerId === p.id && (s.kind === 'duel_monster' || s.kind === 'duel_legend')).length;
      const maxM = p.imaginationReleased || p.duelistInField ? 6 : 4;
      const fieldTag = p.duelistInField ? ' 🃏DUEL FIELD' : '';
      this.hudPassiveBadge.textContent = `マナ:${Math.floor(p.duelistMana)}/10 | 山札:${p.duelistDeck.length} | 召喚:${mons}/${maxM}${fieldTag}`;
      this.hudPassiveBadge.classList.toggle('active', p.duelistMana >= 3 || p.duelistInField);
      this.hudPassiveBadge.style.borderColor = p.duelistInField ? '#38bdf8' : '#eab308';
      this.hudPassiveBadge.style.color = p.duelistInField ? '#bae6fd' : '#fef08a';
    } else {
      const passiveActive = p.passiveReady || p.passiveBuffTimer > 0;
      this.hudPassiveBadge.textContent = passiveActive
        ? `★ ${cDef.passive.name} 発動中`
        : `P: ${cDef.passive.name}`;
      this.hudPassiveBadge.classList.toggle('active', passiveActive);
      this.hudPassiveBadge.style.borderColor = passiveActive ? cDef.color : 'rgba(148,163,184,0.3)';
      this.hudPassiveBadge.style.color = passiveActive ? cDef.color : '#94a3b8';
    }

    // Compact live indicator for common Imagination Fatigue (<100%) and melee Imagination Deflect (空想弾き)
    const isUnknownPure = p.characterId === 'unknown' && p.unknownPossessedTimer <= 0;
    const extras: string[] = [];
    if (!isNull && !isUnknownPure) {
      const fatPct = Math.round(getCommonFatigueMultiplier(p.normalFatigueStacks) * 100);
      if (fatPct < 100) {
        extras.push(`空想疲労 ${fatPct}%`);
      }
    }
    if (isMeleeArchetype(p.characterId) || (isNull && p.nullForm !== 'shot')) {
      extras.push(p.deflectCooldown > 0 ? `弾き ${p.deflectCooldown.toFixed(1)}s` : '弾きOK');
    }
    if (extras.length > 0) {
      this.hudPassiveBadge.textContent = `${this.hudPassiveBadge.textContent} ｜ ${extras.join(' ・ ')}`;
    }

    // NULL Imagination Fatigue HUD Strip
    if (isNull) {
      this.hudNullFatigueEl.style.display = 'flex';
      const entries: Array<[string, number, boolean]> = [
        ['剣', Math.round(getNullFatigueMultiplier(p.nullFatigue.blade) * 100), p.nullForm === 'blade'],
        ['弾', Math.round(getNullFatigueMultiplier(p.nullFatigue.shot) * 100), p.nullForm === 'shot'],
        ['拳', Math.round(getNullFatigueMultiplier(p.nullFatigue.fist) * 100), p.nullForm === 'fist'],
        ['盾', Math.round(getNullFatigueMultiplier(p.nullFatigue.shield) * 100), p.nullShieldTimer > 0],
        ['翼', Math.round(getNullFatigueMultiplier(p.nullFatigue.wing) * 100), p.nullWingTimer > 0],
      ];
      this.hudNullFatigueEl.innerHTML = entries
        .map(([lbl, pct, act]) => {
          const cls = `nf-pill${act ? ' nf-active' : ''}${pct <= 40 ? ' nf-low' : pct <= 65 ? ' nf-warn' : ''}`;
          return `<span class="${cls}">${lbl}:${pct}%</span>`;
        })
        .join('');
    } else {
      this.hudNullFatigueEl.style.display = 'none';
    }

    // NORMAL PROGRAMMER CHAOS & QUALITY Dual Gauge
    if (p.characterId === 'programmer') {
      this.hudProgBalanceEl.style.display = 'flex';
      const chaosPct = Math.round(p.progChaos);
      const qualPct = 100 - chaosPct;
      const mode = getProgBalanceMode(p.progChaos);
      this.hudProgBalanceEl.innerHTML = `
        <div class="prog-bal-head">
          <span style="color:#a3e635">CHAOS ${chaosPct}%</span>
          <span style="color:${mode === 'CHAOS' ? '#ef4444' : mode === 'QUALITY' ? '#38bdf8' : '#e2e8f0'}">${mode}</span>
          <span style="color:#38bdf8">QUALITY ${qualPct}%</span>
        </div>
        <div class="prog-bal-track">
          <div class="prog-bal-chaos" style="width:${chaosPct}%"></div>
          <div class="prog-bal-mid"></div>
        </div>
      `;
    } else {
      this.hudProgBalanceEl.style.display = 'none';
    }

    // EDITOR Likes / Comments / Pitch Speed / Glasses Status Strip
    if (p.characterId === 'editor') {
      this.hudEditorStatsEl.style.display = 'flex';
      const pitchMult = getEditorPitchMultiplier(p.editorPitchStep);
      const warnPill = editorNoGlasses
        ? `<span class="ed-pill ed-pill-warn">⚠ メガネ回収 ${p.editorGlassesLostTimer.toFixed(1)}s</span>`
        : '';
      this.hudEditorStatsEl.innerHTML = `
        <span class="ed-pill ed-pill-like">♥ いいね ${Math.floor(p.editorLikes)}/30</span>
        <span class="ed-pill ed-pill-comm">💬 コメ ${Math.floor(p.editorComments)}/20</span>
        <span class="ed-pill ed-pill-pitch">⏩ ${pitchMult.toFixed(2)}x</span>
        ${warnPill}
      `;
      this.hudHyperBadgeEl.style.display = p.editorHyperTimer > 0 ? 'block' : 'none';
    } else {
      this.hudEditorStatsEl.style.display = 'none';
      this.hudHyperBadgeEl.style.display = 'none';
    }

    // CREATIVE WORLD STRIP: ANIMATION 作画枚数 / MUSICIAN JUST BEAT Rhythm Bar / CONSTRUCTION Block & Titan Status
    if (p.characterId === 'animation') {
      this.hudCreativeStripEl.style.display = 'flex';
      const tier = getAnimFrameTier(p.animFrameGauge);
      const pct = Math.round(p.animFrameGauge);
      this.hudCreativeStripEl.style.borderColor = 'rgba(250, 204, 21, 0.55)';
      this.hudCreativeStripEl.innerHTML = `
        <div class="creative-strip-row">
          <span style="color:#facc15">✏ 作画枚数: ${tier}コマ (${pct}%)</span>
          <span style="color:#fef08a">${tier === 60 ? '高速・高消費' : tier === 12 ? '低消費・低速' : '標準性能'}</span>
        </div>
        <div class="prog-bal-track">
          <div style="height:100%;width:${pct}%;background:linear-gradient(90deg,#ca8a04,#facc15);transition:width 0.08s"></div>
        </div>
      `;
    } else if (p.characterId === 'musician') {
      this.hudCreativeStripEl.style.display = 'flex';
      // Synced to simulation elapsed time so players can time PERFECT beats even with audio muted!
      const phase = getMusicBeatPhase(sim.elapsed, p.musicBpm);
      // Map beat phase so 0.0 (exact beat) sits at center (50%)
      const shifted = (phase + 0.5) % 1.0;
      const cursorPct = Math.round(shifted * 100);
      const sweetWidth = p.musicInLiveStage ? 40 : 24;
      const ratingCls =
        p.musicLastRating === 'PERFECT'
          ? 'rhythm-rating-perfect'
          : p.musicLastRating === 'GOOD'
            ? 'rhythm-rating-good'
            : 'rhythm-rating-normal';
      this.hudCreativeStripEl.style.borderColor = 'rgba(34, 211, 238, 0.55)';
      this.hudCreativeStripEl.innerHTML = `
        <div class="creative-strip-row">
          <span style="color:#22d3ee">🎵 JUST BEAT (${p.musicBpm} BPM)</span>
          <span class="${ratingCls}">${p.musicLastRating || '中央に合わせて攻撃！'}</span>
        </div>
        <div class="rhythm-track">
          <div class="rhythm-sweet-spot" style="width:${sweetWidth}%"></div>
          <div class="rhythm-cursor" style="left:${cursorPct}%"></div>
        </div>
      `;
    } else if (p.characterId === 'construction') {
      this.hudCreativeStripEl.style.display = 'flex';
      const blocks = sim.getConstBlockCount(p.id);
      const maxB = p.imaginationReleased ? 12 : 6;
      this.hudCreativeStripEl.style.borderColor = 'rgba(249, 115, 22, 0.55)';
      if (p.constTitanTimer > 0) {
        const tPct = Math.round((p.constTitanHp / Math.max(1, p.constTitanMaxHp)) * 100);
        const pt = p.constTitanParts;
        const partChip = (label: string, s: { broken: boolean; hp: number; maxHp: number; repairTimer: number }) =>
          s.broken
            ? `<span style="color:#fca5a5;font-weight:700">${label}:破(${s.repairTimer.toFixed(0)}s)</span>`
            : `<span style="color:#fde68a">${label}:${Math.ceil((s.hp / Math.max(1, s.maxHp)) * 100)}%</span>`;
        const stopTag = p.crusherMachineStopTimer > 0 ? ` <b style="color:#ef4444">⚠緊急停止 ${p.crusherMachineStopTimer.toFixed(1)}s</b>` : '';
        this.hudCreativeStripEl.innerHTML = `
          <div class="creative-strip-row">
            <span style="color:#facc15">🤖 BLOCK TITAN (${p.constTitanTimer.toFixed(1)}s)${stopTag}</span>
            <span style="color:#fb923c">耐久 ${Math.ceil(p.constTitanHp)}/${p.constTitanMaxHp} | [E]盾&修復</span>
          </div>
          <div class="creative-strip-row" style="font-size:11px;gap:6px;flex-wrap:wrap">
            ${partChip('右腕', pt.rightArm)}
            ${partChip('左腕', pt.leftArm)}
            ${partChip('脚部', pt.legs)}
            ${partChip('装甲', pt.armor)}
            ${partChip('コア', pt.core)}
          </div>
          <div class="prog-bal-track">
            <div style="height:100%;width:${tPct}%;background:linear-gradient(90deg,#ea580c,#facc15)"></div>
          </div>
        `;
      } else {
        this.hudCreativeStripEl.innerHTML = `
          <div class="creative-strip-row">
            <span style="color:#fb923c">🧱 ブロック: ${blocks}/${maxB}</span>
            <span style="color:#fde047">[E] 組み立て (砲台3/ジャンプ2/盾3)</span>
          </div>
        `;
      }
    } else if (p.characterId === 'crusher') {
      this.hudCreativeStripEl.style.display = 'flex';
      const pct = Math.min(100, p.crusherAnalysisStacks * 25);
      const pierce = Math.round(p.crusherAnalysisStacks * 12.5);
      const facTag = p.crusherInFactory ? '🏭解体工場(+35%&吸収)' : '対建築・機械2倍';
      this.hudCreativeStripEl.style.borderColor = p.crusherInFactory ? 'rgba(239, 68, 68, 0.8)' : 'rgba(250, 204, 21, 0.65)';
      this.hudCreativeStripEl.innerHTML = `
        <div class="creative-strip-row">
          <span style="color:#facc15">🔧 解析:${pct}% (無視${pierce}%)</span>
          <span style="color:${p.crusherInFactory ? '#fca5a5' : '#fde047'}">${facTag}</span>
        </div>
        <div class="prog-bal-track">
          <div style="height:100%;width:${pct}%;background:linear-gradient(90deg,#facc15,#ef4444)"></div>
        </div>
      `;
    } else if (p.characterId === 'bowler') {
      this.hudCreativeStripEl.style.display = 'flex';
      const pins = sim.getBowlerPinCount(p.id);
      const spinLabel =
        p.bowlerCurveSpin < -0.1
          ? `◀ 左カーブ ${Math.round(Math.abs(p.bowlerCurveSpin) * 100)}%`
          : p.bowlerCurveSpin > 0.1
            ? `右カーブ ${Math.round(p.bowlerCurveSpin * 100)}% ▶`
            : 'ストレート';
      const bonusLabel =
        p.bowlerNextBonus === 'turkey'
          ? '🔥 TURKEY 巨大球READY!'
          : p.bowlerNextBonus === 'strike'
            ? '⚡ STRIKE 次通常+30%'
            : `連続STRIKE: ${p.bowlerStrikeStreak}/3`;
      this.hudCreativeStripEl.style.borderColor = p.bowlerUltTimer > 0 ? 'rgba(250, 204, 21, 0.85)' : 'rgba(239, 68, 68, 0.6)';
      if (p.bowlerUltTimer > 0) {
        const sPct = Math.round((p.bowlerUltScore / 300) * 100);
        this.hudCreativeStripEl.innerHTML = `
          <div class="creative-strip-row">
            <span style="color:#facc15">🎳 PERFECT GAME — SCORE ${p.bowlerUltScore} / 300</span>
            <span style="color:#fca5a5">残${p.bowlerUltThrowsLeft}投 (${p.bowlerUltTimer.toFixed(1)}s)</span>
          </div>
          <div class="prog-bal-track">
            <div style="height:100%;width:${sPct}%;background:linear-gradient(90deg,#ef4444,#f97316,#facc15)"></div>
          </div>
        `;
      } else {
        this.hudCreativeStripEl.innerHTML = `
          <div class="creative-strip-row">
            <span style="color:#fca5a5">🎳 残ピン:${pins}/10 | 投球:${p.bowlerFrameThrow}/2</span>
            <span style="color:#fde047">${bonusLabel}</span>
          </div>
          <div class="creative-strip-row" style="font-size:11px;opacity:0.9">
            <span style="color:#fb923c">${spinLabel} (Z/C・ホイール)</span>
            <span style="color:${p.bowlerInMyLane ? '#facc15' : '#94a3b8'}">${p.bowlerInMyLane ? '✦ MY LANE 反射中' : ''}</span>
          </div>
        `;
      }
    } else if (p.characterId === 'chronos') {
      this.hudCreativeStripEl.style.display = 'flex';
      const handName = p.chronosHandStep === 0 ? '時針 (高威力・強KB)' : p.chronosHandStep === 1 ? '分針 (広範囲)' : '秒針 (高速突き)';
      const pct = Math.round((p.chronosClockHours / 12) * 100);
      const isMidnight = p.chronosClockHours >= 12;
      this.hudCreativeStripEl.style.borderColor = isMidnight ? 'rgba(254, 240, 138, 0.95)' : 'rgba(234, 179, 8, 0.6)';
      this.hudCreativeStripEl.innerHTML = `
        <div class="creative-strip-row">
          <span style="color:${isMidnight ? '#fef08a' : '#facc15'}">🕰️ 12時の鐘: ${p.chronosClockHours}:00 ${isMidnight ? '★鐘発動READY!' : ''}</span>
          <span style="color:#86efac">次: ${handName}</span>
        </div>
        <div class="prog-bal-track">
          <div style="height:100%;width:${pct}%;background:${isMidnight ? 'linear-gradient(90deg,#facc15,#fef9c3)' : 'linear-gradient(90deg,#14532d,#eab308)'}"></div>
        </div>
      `;
    } else if (p.characterId === 'cattia') {
      this.hudCreativeStripEl.style.display = 'flex';
      const bondPct = Math.max(0, Math.min(100, Math.round(p.cattiaBondGauge)));
      const bondReady = bondPct >= 100;
      const feintRecast = sim.canRecastCattiaFeint(p);
      const nextStepLabel =
        p.cattiaComboStep % 3 === 2
          ? bondReady
            ? '★3連撃目: ルナ連携発動!'
            : '次: 3連撃目!'
          : feintRecast
            ? `[Q] 幻影へ飛びつく (${p.cattiaFeintRecastTimer.toFixed(1)}s)`
            : '3連撃・回避・スキルで上昇';
      this.hudCreativeStripEl.style.borderColor = bondReady
        ? 'rgba(254, 240, 138, 0.95)'
        : feintRecast
          ? 'rgba(147, 197, 253, 0.92)'
          : 'rgba(147, 197, 253, 0.55)';
      this.hudCreativeStripEl.innerHTML = `
        <div class="creative-strip-row">
          <span style="color:${bondReady ? '#fef08a' : '#bae6fd'}">🐾 猫との絆 (ルナ): ${bondPct}% ${bondReady ? '★MAX!' : ''}</span>
          <span style="color:${bondReady ? '#fde047' : feintRecast ? '#fef3c7' : '#93c5fd'}">${nextStepLabel}</span>
        </div>
        <div class="prog-bal-track">
          <div style="height:100%;width:${bondPct}%;background:${bondReady ? 'linear-gradient(90deg,#93c5fd,#fef08a,#ffffff)' : 'linear-gradient(90deg,#38bdf8,#93c5fd,#fef3c7)'};transition:width 0.1s"></div>
        </div>
      `;
    } else if (p.characterId === 'click') {
      this.hudCreativeStripEl.style.display = 'flex';
      const maxSlots = p.imaginationReleased ? 5 : 3;
      const sig = `${maxSlots}|${p.clickActiveSlot}|${p.imaginationReleased ? 1 : 0}|${p.clickClipboard.map((c) => c.id).join(',')}`;
      if (sig !== this.lastClickStripSig) {
        this.lastClickStripSig = sig;
        this.hudCreativeStripEl.style.borderColor = p.imaginationReleased ? 'rgba(163, 230, 53, 0.85)' : 'rgba(34, 211, 238, 0.65)';
        const slotsHtml = Array.from({ length: maxSlots }, (_, idx) => {
          const item = p.clickClipboard[idx];
          const activeCls = idx === p.clickActiveSlot ? ' active' : '';
          if (item) {
            return `<button type="button" class="click-clip-slot${activeCls}" data-clip-slot="${idx}"><span>${item.icon} ${item.name}</span><small>[${idx + 1}]</small></button>`;
          }
          return `<button type="button" class="click-clip-slot empty${activeCls}" data-clip-slot="${idx}"><span>EMPTY</span><small>[${idx + 1}]</small></button>`;
        }).join('');
        const taskbarHtml = p.imaginationReleased
          ? `<div class="click-taskbar-row">
              <button type="button" class="click-app-btn" data-click-app="firewall">🛡 FIREWALL</button>
              <button type="button" class="click-app-btn" data-click-app="error">⚠ ERROR</button>
              <button type="button" class="click-app-btn" data-click-app="terminal">⌨ TERM</button>
              <button type="button" class="click-app-btn" data-click-app="recovery">🔋 RECOV</button>
              <button type="button" class="click-app-btn" data-click-app="portal">🌀 PORTAL</button>
              <button type="button" class="click-app-btn" data-click-app="recycle">🗑 RECYCLE</button>
            </div>`
          : '';
        this.hudCreativeStripEl.innerHTML = `
          <div class="creative-strip-row">
            <span style="color:#22d3ee">📋 CLIPBOARD (${p.clickClipboard.length}/${maxSlots})</span>
            <span style="color:#a3e635">${p.imaginationReleased ? 'DESKTOP WORLD 2.0' : '[E] Ctrl+V PASTE'}</span>
          </div>
          <div class="click-clip-row">${slotsHtml}</div>
          ${taskbarHtml}
        `;
      }
    } else if (p.characterId === 'aquarium') {
      this.hudCreativeStripEl.style.display = 'flex';
      const maxFish = p.imaginationReleased ? 8 : 5;
      const curFish = Math.max(0, Math.min(maxFish, p.aquariumFishStacks));
      const sig = `aqua|${maxFish}|${curFish}|${p.aquariumCreature}|${p.imaginationReleased ? 1 : 0}`;
      if (sig !== this.lastClickStripSig) {
        this.lastClickStripSig = sig;
        this.hudCreativeStripEl.style.borderColor = p.imaginationReleased ? 'rgba(56, 189, 248, 0.95)' : 'rgba(56, 189, 248, 0.65)';
        const fishDots = Array.from({ length: maxFish }, (_, idx) =>
          idx < curFish
            ? '<span style="color:#fb923c;font-size:13px">🐠</span>'
            : '<span style="color:#475569;font-size:11px">○</span>'
        ).join(' ');
        const creatureHtml = p.imaginationReleased
          ? `<div class="click-taskbar-row">
              <button type="button" class="click-app-btn${p.aquariumCreature === 'goldfish' ? ' active' : ''}" data-aqua-creature="goldfish">🐠金魚(1)</button>
              <button type="button" class="click-app-btn${p.aquariumCreature === 'jellyfish' ? ' active' : ''}" data-aqua-creature="jellyfish">🪼クラゲ(2)</button>
              <button type="button" class="click-app-btn${p.aquariumCreature === 'octopus' ? ' active' : ''}" data-aqua-creature="octopus">🐙タコ(3)</button>
              <button type="button" class="click-app-btn${p.aquariumCreature === 'shark' ? ' active' : ''}" data-aqua-creature="shark">🦈サメ(4)</button>
              <button type="button" class="click-app-btn${p.aquariumCreature === 'dolphin' ? ' active' : ''}" data-aqua-creature="dolphin">🐬イルカ(2)</button>
              <button type="button" class="click-app-btn${p.aquariumCreature === 'ray' ? ' active' : ''}" data-aqua-creature="ray">🐡エイ(3)</button>
            </div>`
          : '';
        this.hudCreativeStripEl.innerHTML = `
          <div class="creative-strip-row">
            <span style="color:#38bdf8">🫧 小さな水族館 (${curFish}/${maxFish})</span>
            <span style="color:#fb923c">${p.imaginationReleased ? '✦ 空中水族館 [1-6]生物選択' : '[Q] 魚群発射'}</span>
          </div>
          <div class="creative-strip-row" style="justify-content:center;gap:4px;letter-spacing:2px">${fishDots}</div>
          ${creatureHtml}
        `;
      }
    } else if (p.characterId === 'chemist') {
      this.hudCreativeStripEl.style.display = 'flex';
      const maxMix = p.imaginationReleased ? 3 : 2;
      const mixing = p.chemMenuTimer > 0;
      const traces = sim.zones.filter((z) => z.ownerId === p.id && z.kind === 'chem_trace').length;
      const sig = `chem|${maxMix}|${mixing ? 1 : 0}|${p.chemMixBuffer.join(',')}|${p.chemFormula.join(',')}|${traces}|${p.imaginationReleased ? 1 : 0}`;
      if (sig !== this.lastClickStripSig) {
        this.lastClickStripSig = sig;
        this.hudCreativeStripEl.style.borderColor = mixing
          ? 'rgba(236, 72, 153, 0.92)'
          : p.imaginationReleased
            ? 'rgba(34, 211, 238, 0.9)'
            : 'rgba(132, 204, 22, 0.72)';
        const rIcon = (r: ChemReagentKind) => (r === 'red' ? '🔴赤' : r === 'blue' ? '🔵青' : '🟢緑');
        const activeList = mixing ? p.chemMixBuffer : p.chemFormula;
        const slotsText = activeList.length > 0 ? activeList.map(rIcon).join(' + ') : '未調合';
        const mixButtonsHtml = mixing
          ? `<div class="click-taskbar-row">
              <button type="button" class="click-app-btn" data-chem-reagent="red" style="border-color:#ef4444;color:#fca5a5">[1] 🔴赤(燃焼/爆発)</button>
              <button type="button" class="click-app-btn" data-chem-reagent="blue" style="border-color:#22d3ee;color:#a5f3fc">[2] 🔵青(冷却/スロー)</button>
              <button type="button" class="click-app-btn" data-chem-reagent="green" style="border-color:#84cc16;color:#bef264">[3] 🟢緑(回復/再生)</button>
            </div>`
          : '';
        this.hudCreativeStripEl.innerHTML = `
          <div class="creative-strip-row">
            <span style="color:#bef264">🧪 ${mixing ? `調合中 (${p.chemMixBuffer.length}/${maxMix})` : `調合済 (${p.chemFormula.length}/${maxMix})`}: ${slotsText}</span>
            <span style="color:#22d3ee">薬品痕:${traces}/8 ${mixing ? '【選択中・移動可】' : '[Q]調合 / [E]化学反応'}</span>
          </div>
          ${mixButtonsHtml}
        `;
      }
    } else if (p.characterId === 'mousetrap') {
      this.lastPlayerRef = p;
      this.hudCreativeStripEl.style.display = 'flex';
      const ownTraps = sim.zones.filter((z) => z.ownerId === p.id && z.kind.startsWith('mousetrap_') && z.kind !== 'mousetrap_house');
      const linkedCnt = ownTraps.filter((z) => z.trapLinked).length;
      const maxTraps = p.imaginationReleased ? 8 : 4;
      const sig = `mt|${p.mousetrapSelectedTrap}|${ownTraps.length}|${maxTraps}|${linkedCnt}|${p.mousetrapMindStacks}|${p.imaginationReleased ? 1 : 0}`;
      if (sig !== this.lastClickStripSig) {
        this.lastClickStripSig = sig;
        this.hudCreativeStripEl.style.borderColor = p.imaginationReleased ? 'rgba(168, 85, 247, 0.92)' : 'rgba(245, 158, 11, 0.85)';
        const trapBtns: Array<[MousetrapTrapKind, string, string]> = [
          ['snare', '[1]🪤ネズミ捕り', '#f59e0b'],
          ['spring', '[2]🌀バネ床', '#a855f7'],
          ['bomb_box', '[3]💣爆発箱', '#ef4444'],
          ['pitfall', '[4]🕳落とし穴', '#94a3b8'],
        ];
        if (p.imaginationReleased) {
          trapBtns.push(['fake_heal', '[5]🎁偽回復', '#22c55e']);
        }
        const btnHtml = trapBtns
          .map(
            ([k, lbl, col]) =>
              `<button type="button" class="click-app-btn" data-mt-trap="${k}" style="border-color:${col};${p.mousetrapSelectedTrap === k ? 'background:rgba(255,255,255,0.22);font-weight:700;' : ''}">${lbl}</button>`
          )
          .join('');
        const chainBadge = linkedCnt > 0 ? `🔗連鎖接続:${linkedCnt}` : '未接続 ([R]連鎖トラップ)';
        this.hudCreativeStripEl.innerHTML = `
          <div class="creative-strip-row">
            <span style="color:#fde047">🪤 罠:${ownTraps.length}/${maxTraps} ${p.imaginationReleased ? '🏚屋敷展開中' : ''}</span>
            <span style="color:#e9d5ff">${chainBadge}</span>
          </div>
          <div class="click-taskbar-row">${btnHtml}</div>
        `;
      }
    } else if (p.characterId === 'switch') {
      this.lastPlayerRef = p;
      this.hudCreativeStripEl.style.display = 'flex';
      const devs = sim.zones.filter((z) => z.ownerId === p.id && z.kind === 'switch_device');
      const wireCount = devs.reduce((acc, d) => acc + (d.switchTargets?.length ?? 0), 0);
      const maxDevs = p.imaginationReleased ? 8 : 6;
      const devSig = devs.map((d) => `${d.id}:${d.switchNodeNum ?? 0}:${d.switchTargets?.length ?? 0}`).join(',');
      const sig = `sw|${p.switchSelectedDevice}|${p.switchLogicGate}|${devSig}|${this.switchCircuitOpen ? 1 : 0}|${this.switchWireSourceId ?? ''}|${p.imaginationReleased ? 1 : 0}`;
      if (sig !== this.lastClickStripSig) {
        this.lastClickStripSig = sig;
        this.hudCreativeStripEl.style.borderColor = p.imaginationReleased ? 'rgba(34, 211, 238, 0.92)' : 'rgba(239, 68, 68, 0.85)';
        const devBtns: Array<[SwitchDeviceKind, string, string]> = [
          ['bomb', '💣爆発', '#ef4444'],
          ['spring', '🌀バネ', '#f59e0b'],
          ['laser', '⚡レーザー', '#22d3ee'],
          ['emp', '🧲拘束', '#a855f7'],
          ['sensor', '📡センサー', '#10b981'],
          ['timer', '⏱タイマー', '#3b82f6'],
          ['button', '🔴ボタン', '#f43f5e'],
        ];
        const devShortIcon: Record<SwitchDeviceKind, string> = {
          bomb: '💣',
          spring: '🌀',
          laser: '⚡',
          emp: '🧲',
          sensor: '📡',
          timer: '⏱',
          button: '🔴',
        };
        const devHtml = devBtns
          .map(
            ([k, lbl, col]) =>
              `<button type="button" class="click-app-btn" data-sw-dev="${k}" style="border-color:${col};${p.switchSelectedDevice === k ? 'background:rgba(255,255,255,0.24);font-weight:700;' : ''}">${lbl}</button>`
          )
          .join('');
        const gates: SwitchLogicGate[] = ['OR', 'AND', 'NOT', 'DELAY'];
        const nextGate = gates[(gates.indexOf(p.switchLogicGate) + 1) % gates.length];
        const gateHtml = p.imaginationReleased
          ? `<button type="button" class="click-app-btn" data-sw-gate="${nextGate}" style="border-color:#22d3ee;color:#a5f3fc;font-weight:700">論理:${p.switchLogicGate}</button>`
          : '';
        let circuitHtml = '';
        if (this.switchCircuitOpen) {
          const chips =
            devs.length > 0
              ? devs
                  .map((d) => {
                    const dk = d.switchDeviceKind ?? 'bomb';
                    const isSrc = this.switchWireSourceId === d.id;
                    const targets = (d.switchTargets ?? [])
                      .map((tid) => {
                        const td = devs.find((x) => x.id === tid);
                        return td ? `#${td.switchNodeNum ?? '?'}` : '';
                      })
                      .filter(Boolean)
                      .join(',');
                    return `<button type="button" class="click-app-btn" data-sw-node="${d.id}" style="border-color:${isSrc ? '#fde047' : '#22d3ee'};${isSrc ? 'background:rgba(250,204,21,0.28);font-weight:700;' : ''}">#${d.switchNodeNum ?? '?'}${devShortIcon[dk]}${targets ? `→${targets}` : ''}</button>`;
                  })
                  .join('')
              : '<span style="color:#94a3b8;font-size:11px">[Q]で装置を設置してからタップ接続！</span>';
          circuitHtml = `
            <div class="pv-inline-drawer">
              <div class="pv-drawer-hint">${this.switchWireSourceId ? '🎯 接続先の装置をタップ！（同じ組で解除・循環禁止）' : '🔌 接続元の装置をタップ → 接続先をタップ（移動しながら操作OK）'}</div>
              <div class="click-taskbar-row">${chips}</div>
            </div>
          `;
        }
        this.hudCreativeStripEl.innerHTML = `
          <div class="creative-strip-row">
            <span style="color:#fca5a5">🔴 装置:${devs.length}/${maxDevs} (配線:${wireCount})</span>
            <div style="display:flex;gap:5px;align-items:center">
              ${gateHtml}
              <button type="button" class="click-app-btn" data-sw-editor-toggle="1" style="border-color:#22d3ee;color:#a5f3fc">${this.switchCircuitOpen ? '▲ 回路を畳む' : '🔌 回路エディター'}</button>
            </div>
          </div>
          <div class="click-taskbar-row">${devHtml}</div>
          ${circuitHtml}
        `;
      }
    } else if (p.characterId === 'slime') {
      this.lastPlayerRef = p;
      this.hudCreativeStripEl.style.display = 'flex';
      const traps = sim.zones.filter((z) => z.ownerId === p.id && z.kind === 'slime_trap').length;
      let maxEnemySticky = 0;
      for (const ft of sim.fighters) {
        if (ft.alive && ft.id !== p.id && ft.team !== p.team && ft.slimeStickyStacks > maxEnemySticky) {
          maxEnemySticky = ft.slimeStickyStacks;
        }
      }
      const sig = `sl|${traps}|${maxEnemySticky}|${p.slimeInPool ? 1 : 0}`;
      if (sig !== this.lastClickStripSig) {
        this.lastClickStripSig = sig;
        this.hudCreativeStripEl.style.borderColor = p.slimeInPool ? 'rgba(244, 114, 182, 0.92)' : 'rgba(52, 211, 153, 0.85)';
        const dots = [0, 1, 2].map((i) => (i < maxEnemySticky ? '🟢' : '⚪')).join('');
        this.hudCreativeStripEl.innerHTML = `
          <div class="creative-strip-row">
            <span style="color:#a7f3d0">🫧 べたべたトラップ: <b>${traps}/3</b> ${p.slimeInPool ? '✦強化中' : ''}</span>
            <span style="color:#fbcfe8">敵の粘着ゲージ: ${dots} (${maxEnemySticky}/3)</span>
          </div>
          <div class="creative-strip-row" style="font-size:11px;color:#cbd5e1">
            <span>[E]罠設置 → [Q]粘着キャッチ(${p.slimeInPool ? '15.5m' : '12m'})で罠へ引き寄せ！</span>
            <span>${maxEnemySticky >= 3 ? '🔥 粘着MAX！キャッチで追加ダメ！' : ''}</span>
          </div>
        `;
      }
    } else if (p.characterId === 'card_maker') {
      this.lastPlayerRef = p;
      this.hudCreativeStripEl.style.display = 'flex';
      const studio = p.imaginationReleased || p.cardInStudio;
      const deckSig = p.cardDeck.map((c) => `${c.id}:${c.name}`).join(',');
      const sig = `cm|${Math.floor(p.cardCraftPoints)}|${p.cardDraftMethod}|${p.cardDraftElement}|${p.cardDraftEffect}|${p.cardDraftSecondaryEffect ?? ''}|${p.cardDraftTrigger}|${deckSig}|${p.cardActiveIdx}|${studio ? 1 : 0}|${this.cardCreatorOpen ? 1 : 0}|${this.save.savedCards.length}`;
      if (sig !== this.lastClickStripSig) {
        this.lastClickStripSig = sig;
        this.hudCreativeStripEl.style.borderColor = studio ? 'rgba(245, 158, 11, 0.92)' : 'rgba(99, 102, 241, 0.88)';
        const bal = calculateCardBalance(
          p.cardDraftMethod,
          p.cardDraftElement,
          p.cardDraftEffect,
          p.cardDraftTrigger,
          studio ? p.cardDraftSecondaryEffect : null,
          p.cardCraftPoints,
          studio
        );
        const deckHtml =
          p.cardDeck.length > 0
            ? `<div class="click-taskbar-row">${p.cardDeck
                .map(
                  (c, idx) =>
                    `<button type="button" class="click-app-btn" data-cm-slot="${idx}" style="border-color:${idx === p.cardActiveIdx ? '#f59e0b' : CARD_ELEMENT_CSS[c.element]};${idx === p.cardActiveIdx ? 'background:rgba(245,158,11,0.24);font-weight:700;' : ''}">[${idx + 1}] ${c.name}(${c.cost})</button>`
                )
                .join('')}</div>`
            : '<div style="font-size:11px;color:#94a3b8">手札なし — [Q]または「カード制作」でオリジナルカードを作成！</div>';

        let drawerHtml = '';
        if (this.cardCreatorOpen) {
          const secBtn = studio
            ? `<button type="button" class="click-app-btn" data-cm-cycle="secondaryEffect" style="border-color:#f59e0b;color:#fde68a">効果2:${p.cardDraftSecondaryEffect ? CARD_EFFECT_LABELS[p.cardDraftSecondaryEffect] : 'なし'}</button>`
            : '';
          const savedQuick =
            this.save.savedCards.length > 0
              ? `<div class="click-taskbar-row" style="margin-top:4px"><span style="font-size:10px;color:#cbd5e1">保存庫から読込:</span>${this.save.savedCards
                  .slice(0, 4)
                  .map((sc) => `<button type="button" class="click-app-btn" data-cm-load-saved="${sc.id}" style="border-color:${CARD_ELEMENT_CSS[sc.element]}">📥${sc.name}</button>`)
                  .join('')}</div>`
              : '';
          drawerHtml = `
            <div class="pv-inline-drawer">
              <div class="click-taskbar-row" style="align-items:center">
                <input type="text" class="pv-hud-name-input" data-cm-name-input="1" maxlength="18" placeholder="カード名（空欄で自動命名）" value="${p.cardDraftName.replace(/"/g, '&quot;')}" />
                <span style="font-size:11px;color:#fde68a">威力${bal.power} / コスト${bal.cost} / 必要Pt:${bal.craftPoints}</span>
              </div>
              <div class="click-taskbar-row">
                <button type="button" class="click-app-btn" data-cm-cycle="method">方法:${CARD_METHOD_LABELS[p.cardDraftMethod]}</button>
                <button type="button" class="click-app-btn" data-cm-cycle="element">属性:${CARD_ELEMENT_LABELS[p.cardDraftElement]}</button>
                <button type="button" class="click-app-btn" data-cm-cycle="effect">効果:${CARD_EFFECT_LABELS[p.cardDraftEffect]}</button>
                ${secBtn}
                <button type="button" class="click-app-btn" data-cm-cycle="trigger">条件:${CARD_TRIGGER_LABELS[p.cardDraftTrigger]}</button>
              </div>
              <div class="click-taskbar-row">
                <button type="button" class="click-app-btn" data-cm-craft-now="1" style="border-color:#34d399;color:#a7f3d0;font-weight:700">✨ 制作して手札へ</button>
                <button type="button" class="click-app-btn" data-cm-save-cur="1" style="border-color:#f59e0b;color:#fde68a">💾 選択中カードを保存庫へ</button>
              </div>
              ${savedQuick}
            </div>
          `;
        }
        this.hudCreativeStripEl.innerHTML = `
          <div class="creative-strip-row">
            <span style="color:#c7d2fe">🃏 制作Pt:${Math.floor(p.cardCraftPoints)}/100 | 所持:${p.cardDeck.length}/5 ${studio ? '✦開発室(効果2解放)' : ''}</span>
            <button type="button" class="click-app-btn" data-cm-editor-toggle="1" style="border-color:#818cf8;color:#e0e7ff">${this.cardCreatorOpen ? '▲ エディターを畳む' : '🛠 カード制作'}</button>
          </div>
          ${deckHtml}
          ${drawerHtml}
        `;
      }
    } else if (p.characterId === 'duelist') {
      this.lastPlayerRef = p;
      this.hudCreativeStripEl.style.display = 'flex';
      const manaInt = Math.floor(p.duelistMana * 2);
      const mons = sim.summons.filter((s) => s.ownerId === p.id && (s.kind === 'duel_monster' || s.kind === 'duel_legend'));
      const maxMons = p.imaginationReleased || p.duelistInField ? 6 : 4;
      const fusionAvail = p.imaginationReleased || p.duelistInField ? sim.findAvailableDuelistFusion(p) : null;
      const canEvolve =
        (p.imaginationReleased || p.duelistInField) &&
        p.duelistMana >= 2 &&
        mons.some((s) => s.kind === 'duel_monster' && !s.duelEvolved && !s.duelFusionKind);
      const handSig = p.duelistHand.map((e) => (e.kind === 'monster' ? e.monster : `s:${e.cardId}`)).join(',');
      const sig = `duel|${manaInt}|${handSig}|${p.duelistSelectedHandIdx}|${p.duelistDeck.length}|${mons.length}|${maxMons}|${fusionAvail?.recipe.kind ?? ''}|${canEvolve ? 1 : 0}`;
      if (sig !== this.lastClickStripSig) {
        this.lastClickStripSig = sig;
        this.hudCreativeStripEl.style.borderColor = p.imaginationReleased || p.duelistInField ? 'rgba(56, 189, 248, 0.92)' : 'rgba(234, 179, 8, 0.85)';
        const handHtml =
          p.duelistHand.length > 0
            ? p.duelistHand
                .map((entry, idx) => {
                  const nm = getDeckEntryName(entry);
                  const cost = getDeckEntryCost(entry);
                  const ok = p.duelistMana >= cost;
                  const sel = idx === p.duelistSelectedHandIdx;
                  const icon = entry.kind === 'monster' ? DUELIST_MONSTER_META[entry.monster].icon : '✦';
                  const badgeCol = entry.kind === 'spell' ? '#a855f7' : ok ? '#38bdf8' : '#64748b';
                  return `<button type="button" class="click-app-btn" data-duel-hand="${idx}" style="border-color:${sel ? '#eab308' : badgeCol};opacity:${ok ? 1 : 0.58};${sel ? 'background:rgba(234,179,8,0.24);font-weight:700;' : ''}">[${idx + 1}]${icon}${nm}(${cost})</button>`;
                })
                .join('')
            : '<span style="color:#94a3b8;font-size:11px">手札なし — [Q]ドローで補充</span>';
        const specialRow =
          fusionAvail || canEvolve
            ? `<div class="click-taskbar-row">
                ${fusionAvail ? `<button type="button" class="click-app-btn" data-duel-fuse="1" style="border-color:#38bdf8;background:rgba(56,189,248,0.22);color:#e0f2fe;font-weight:700">✨ 融合召喚：${fusionAvail.recipe.name}</button>` : ''}
                ${canEvolve ? `<button type="button" class="click-app-btn" data-duel-evolve="1" style="border-color:#eab308;color:#fef08a">⬆ 進化召喚(マナ2)</button>` : ''}
              </div>`
            : '';
        this.hudCreativeStripEl.innerHTML = `
          <div class="creative-strip-row">
            <span style="color:#fef08a">💎 マナ:${p.duelistMana.toFixed(1)}/10 | 召喚:${mons.length}/${maxMons} ${p.imaginationReleased || p.duelistInField ? '✦DUEL FIELD' : ''}</span>
            <span style="color:#7dd3fc">手札:${p.duelistHand.length}/5 山札:${p.duelistDeck.length}/16</span>
          </div>
          <div class="click-taskbar-row">${handHtml}</div>
          ${specialRow}
        `;
      }
    } else {
      this.hudCreativeStripEl.style.display = 'none';
      this.lastClickStripSig = '';
    }

    // Special Resonance Gauge & Live Status Strip (supports all Special Resonances!)
    const hasPartner = sim.hasResonancePartner(p);
    const activeRes = sim.getActiveResonanceForTeam(p.team);
    const activeSpecial = p.resonanceBuffTimer > 0 && p.resonanceKind !== null;
    if (hasPartner || activeRes || activeSpecial) {
      this.hudResonanceStripEl.style.display = 'flex';
      this.hudResonanceStripEl.classList.toggle('active', activeRes !== null || activeSpecial);
      if (activeRes) {
        const spd = (activeRes.resGimmickSpeedMult ?? 1.0).toFixed(2);
        this.hudResonanceStripEl.innerHTML = `
          <span style="color:#c084fc">🎬 LET'S PLAY 実況中</span>
          <span style="color:#a3e635">♥${Math.round(activeRes.resLikes ?? 0)} 💬${Math.round(activeRes.resComments ?? 0)}</span>
          <span style="color:#fef08a">ギミック×${spd}</span>
        `;
      } else if (activeSpecial && p.resonanceKind) {
        const labels: Record<string, string> = {
          god_mad: '神作画MAD',
          music_video: 'ミュージックビデオ',
          sandbox_game: 'サンドボックスゲーム',
          opening_op: 'オープニング映像',
          cat_tower: 'キャットタワー',
          time_strike: '時間差ストライク',
          curve_edit: '軌道編集',
          hyper_bowling: '1024倍速ボウリング',
          custom_alley: '自作ボウリング場',
          timeline_edit: '時間軸編集',
          frame_stop: 'フレーム停止',
          time_rhythm: '時間とリズム',
        };
        this.hudResonanceStripEl.innerHTML = `
          <span style="color:#facc15">⚡ 共鳴発動中: ${labels[p.resonanceKind] ?? p.resonanceKind}</span>
          <span style="color:#a5f3fc">${p.resonanceBuffTimer.toFixed(1)}s</span>
        `;
      } else {
        const rg = Math.round(p.resonanceGauge);
        const readyTag = rg >= 60 ? '<span style="color:#a3e635">READY（必殺技/空想解放で発動）</span>' : `<span>${rg}% / 60%</span>`;
        this.hudResonanceStripEl.innerHTML = `
          <span style="color:#c084fc">⚡ 特殊共鳴ゲージ</span>
          ${readyTag}
        `;
      }
    } else {
      this.hudResonanceStripEl.style.display = 'none';
    }

    // CLICK non-pausing Right-Click Context Menu overlay (enemy / self / terrain context-sensitive!)
    if (p.characterId === 'click' && p.clickMenuTimer > 0 && p.alive) {
      this.hudClickMenuEl.style.display = 'block';
      this.hudClickMenuTimer.textContent = `${p.clickMenuContext.toUpperCase()} ${p.clickMenuTimer.toFixed(1)}s`;
      if (this.lastClickMenuCtx !== p.clickMenuContext) {
        this.lastClickMenuCtx = p.clickMenuContext;
        const opts: Array<{ choice: ClickMenuOption; label: string; key: string }> =
          p.clickMenuContext === 'enemy'
            ? [
                { choice: 'drag', label: 'DRAG（最大4m移動・壁+8）', key: '[1]' },
                { choice: 'copy_enemy', label: 'COPY（通常攻撃60%保存）', key: '[2]' },
                { choice: 'cut', label: 'CUT（20ダメ＋選択解除）', key: '[3]' },
              ]
            : p.clickMenuContext === 'terrain'
              ? [
                  { choice: 'copy_terrain', label: 'COPY（障害物コピー）', key: '[1]' },
                  { choice: 'move_terrain', label: 'MOVE（障害物再配置）', key: '[2]' },
                  { choice: 'paste_terrain', label: 'PASTE（Ctrl+V実行）', key: '[3]' },
                ]
              : [
                  { choice: 'undo', label: 'UNDO（2秒前位置へ戻る）', key: '[1]' },
                  { choice: 'protect', label: 'PROTECT（20%盾・4秒）', key: '[2]' },
                  { choice: 'refresh', label: 'REFRESH（空想+15・S2-2s）', key: '[3]' },
                ];
        this.hudClickMenuListEl.innerHTML =
          opts
            .map(
              (o) =>
                `<button type="button" class="click-menu-btn" data-choice="${o.choice}"><span>${o.label}</span><small>${o.key}</small></button>`
            )
            .join('') +
          `<button type="button" class="click-menu-btn click-menu-cancel" data-choice="cancel"><span>キャンセル（CT未消費）</span><small>[X]</small></button>`;
      }
    } else {
      this.hudClickMenuEl.style.display = 'none';
      this.lastClickMenuCtx = '';
    }

    // CLICK non-pausing TASK MANAGER Ultimate overlay (PC [1]-[4]/[X] & iPad tap!)
    if (p.characterId === 'click' && p.clickTaskTimer > 0 && p.alive) {
      this.hudClickTaskEl.style.display = 'block';
      this.hudClickTaskTimer.textContent = `${p.clickTaskTimer.toFixed(1)}s`;
    } else {
      this.hudClickTaskEl.style.display = 'none';
    }

    // CONSTRUCTION non-pausing Build Selector Menu overlay (PC [1][2][3] & iPad tap!)
    if (p.characterId === 'construction' && p.constMenuTimer > 0 && p.alive && p.constTitanTimer <= 0) {
      const blocks = sim.getConstBlockCount(p.id);
      const cost = getEffectiveImagCost(p, WEAPONS.blocks.combat.skill2Imagination);
      this.hudConstMenuEl.style.display = 'block';
      this.hudConstMenuTimer.textContent = `ブロック:${blocks} / ${p.constMenuTimer.toFixed(1)}s`;
      this.hudConstMenuEl.querySelectorAll<HTMLButtonElement>('.const-menu-btn').forEach((btn) => {
        const need = btn.dataset.build === 'jumppad' ? 2 : 3;
        btn.disabled = blocks < need || p.imagination < cost;
      });
    } else {
      this.hudConstMenuEl.style.display = 'none';
    }

    // Weapon slots
    if (p.weapons.length > 1) {
      this.hudWeaponsPanel.style.display = 'flex';
      for (let i = 0; i < this.hudSlots.length; i++) {
        const slotEl = this.hudSlots[i];
        const wid = p.weapons[i];
        if (!wid) {
          slotEl.style.display = 'none';
          continue;
        }
        slotEl.style.display = 'flex';
        const wd = WEAPONS[wid];
        slotEl.classList.toggle('active', i === p.activeSlot);
        slotEl.style.borderColor = i === p.activeSlot ? wd.color : 'rgba(255,255,255,0.16)';
        slotEl.querySelector('.slot-wname')!.textContent = wd.name;
      }
    } else {
      this.hudWeaponsPanel.style.display = 'none';
    }

    // Skill cooldowns & labels
    const inTitan = p.characterId === 'construction' && p.constTitanTimer > 0;
    this.hudQName.textContent = unknownPos ? '強化・空想上書き' : inTitan ? '地面衝撃波' : wDef.combat.skill1Name;
    this.hudEName.textContent = unknownPos ? '破壊衝動突進' : inTitan ? 'ブロックの盾' : wDef.combat.skill2Name;
    this.hudRName.textContent = wDef.combat.ultName;

    this.hudCdDash.textContent = p.dashCooldown > 0 ? `${p.dashCooldown.toFixed(1)}s` : 'READY';
    this.hudCdDash.parentElement!.classList.toggle('on-cd', p.dashCooldown > 0);

    const parryActive = p.universalParryTimer > 0;
    this.hudCdParry.textContent = parryActive
      ? '展開中!'
      : p.universalParryCooldown > 0
        ? `${p.universalParryCooldown.toFixed(1)}s`
        : 'READY';
    this.hudCdParry.parentElement!.classList.toggle('on-cd', !parryActive && p.universalParryCooldown > 0);
    this.hudCdParry.parentElement!.classList.toggle('parry-active', parryActive);

    // Imagination Release HUD chip (or NULL 空想転換)
    const relChip = this.hudCdRelease.parentElement!;
    if (isNull) {
      this.hudReleaseName.textContent = '空想転換';
      this.hudCdRelease.textContent = p.releaseCooldown > 0 ? `${p.releaseCooldown.toFixed(1)}s` : '切替可';
      relChip.classList.toggle('locked', false);
      relChip.classList.toggle('on-cd', p.releaseCooldown > 0);
      relChip.classList.toggle('release-active', false);
      this.hudReleaseRow.style.display = 'none';
    } else {
      this.hudReleaseName.textContent =
        p.characterId === 'unknown'
          ? '✦ 空想漏出'
          : p.characterId === 'programmer'
            ? '✦ アップデート'
            : p.characterId === 'editor'
              ? '✦ 編集部屋'
              : p.characterId === 'animation'
                ? '✦ アニメの世界'
                : p.characterId === 'musician'
                  ? '✦ LIVE STAGE'
                  : p.characterId === 'construction'
                    ? '✦ クリエイティブ'
                    : p.characterId === 'bowler'
                      ? '✦ MY LANE'
                      : p.characterId === 'chronos'
                        ? '✦ 時の支配'
                        : p.characterId === 'aquarium'
                          ? '✦ 空中水族館'
                          : p.characterId === 'crusher'
                            ? '✦ 巨大解体工場'
                            : p.characterId === 'chemist'
                              ? '✦ 空想研究室'
                              : p.characterId === 'mousetrap'
                                ? '✦ いたずら屋敷'
                                : p.characterId === 'switch'
                                  ? '✦ からくり実験室'
                                  : p.characterId === 'slime'
                                    ? '✦ スライムプール'
                                    : p.characterId === 'card_maker'
                                      ? '✦ カード開発室'
                                      : p.characterId === 'duelist'
                                        ? '✦ DUEL FIELD'
                                        : '✦ 空想解放';
      const relActive = p.imaginationReleased;
      const relLocked = unknownSep || editorNoGlasses;
      const minRelCost =
        p.characterId === 'bowler' ||
        p.characterId === 'chronos' ||
        p.characterId === 'crusher' ||
        p.characterId === 'chemist' ||
        p.characterId === 'mousetrap' ||
        p.characterId === 'switch' ||
        p.characterId === 'slime' ||
        p.characterId === 'card_maker' ||
        p.characterId === 'duelist'
          ? 15
          : 30;
      const relReady = !relLocked && !relActive && p.releaseCooldown <= 0 && p.imagination >= minRelCost;
      this.hudCdRelease.textContent = editorNoGlasses
        ? 'メガネ紛失'
        : unknownSep
          ? '🔒 ロック'
          : relActive
            ? `${p.releaseTimer.toFixed(1)}s`
            : p.releaseCooldown > 0
              ? `CD ${p.releaseCooldown.toFixed(1)}s`
              : p.imagination < minRelCost
                ? `空想${minRelCost}+`
                : 'READY';
      relChip.classList.toggle('locked', relLocked);
      relChip.classList.toggle('on-cd', !relActive && !relReady);
      relChip.classList.toggle('release-active', relActive);
      this.hudReleaseRow.style.display = relActive ? 'grid' : 'none';
      if (relActive) {
        const relPct = Math.max(0, Math.min(100, (p.releaseTimer / 12.0) * 100));
        this.hudReleaseFill.style.width = `${relPct}%`;
        this.hudReleaseFill.style.background = p.characterId === 'unknown' ? '#dc2626' : cDef.color;
        this.hudReleaseText.textContent = `${p.releaseTimer.toFixed(1)}s`;
      }
    }

    const qChip = this.hudCdQ.parentElement!;
    const qLocked = unknownSep || editorNoGlasses;
    const qFeintRecast = sim.canRecastCattiaFeint(p);
    const qActive = sim.isSkill1Active(p) || p.skill1PendingCd;
    const qCost = getEffectiveImagCost(p, wDef.combat.skill1Imagination);
    const qReady = sim.canUseSkill1(p);
    this.hudCdQ.textContent = editorNoGlasses
      ? 'メガネ紛失'
      : unknownSep
        ? '🔒 ロック'
        : qFeintRecast
          ? `飛びつく ${p.cattiaFeintRecastTimer.toFixed(1)}s`
          : qActive
            ? 'ACTIVE'
            : p.skill1Cooldown > 0
              ? `${p.skill1Cooldown.toFixed(1)}s`
              : `空想${qCost}`;
    qChip.classList.toggle('locked', qLocked);
    qChip.classList.toggle('skill-active', qActive);
    qChip.classList.toggle('on-cd', !qActive && !qReady);

    const eChip = this.hudCdE.parentElement!;
    const mirrorNoClone = p.characterId === 'mirror' && !hasMirrorClone;
    const eLocked = unknownSep || editorNoGlasses || mirrorNoClone;
    const eActive = sim.isSkill2Active(p) || p.skill2PendingCd;
    const eCost = unknownPos ? 20 : getEffectiveImagCost(p, wDef.combat.skill2Imagination);
    const eReady = sim.canUseSkill2(p);
    this.hudCdE.textContent = editorNoGlasses
      ? 'メガネ紛失'
      : unknownSep
        ? '🔒 ロック'
        : mirrorNoClone
          ? '鏡像なし'
          : eActive
            ? 'ACTIVE'
            : p.skill2Cooldown > 0
              ? `${p.skill2Cooldown.toFixed(1)}s`
              : `空想${eCost}`;
    eChip.classList.toggle('locked', eLocked);
    eChip.classList.toggle('skill-active', eActive);
    eChip.classList.toggle('on-cd', !eActive && !eReady);

    const rChip = this.hudCdR.parentElement!;
    const rLocked = unknownSep || editorNoGlasses;
    const rActive = sim.isUltActive(p) || p.ultPendingCd;
    const rReady = sim.canUseUlt(p);
    this.hudCdR.textContent = editorNoGlasses
      ? 'メガネ紛失'
      : unknownSep
        ? '🔒 ロック'
        : unknownPos
          ? `支配 ${p.unknownPossessedTimer.toFixed(0)}s`
          : rActive
            ? 'ACTIVE'
            : p.ultCooldown > 0
              ? `CD ${p.ultCooldown.toFixed(1)}s`
              : rReady
                ? '発動可能'
                : `${Math.floor(p.ultGauge)}%`;
    rChip.classList.toggle('locked', rLocked);
    rChip.classList.toggle('skill-active', rActive);
    rChip.classList.toggle('on-cd', !rActive && !rReady);
    rChip.classList.toggle('ult-ready', rReady);

    // Respawn overlay
    if (!p.alive) {
      this.hudRespawnEl.style.display = 'flex';
      this.hudRespawnNum.textContent = `${Math.ceil(p.respawnTimer)}`;
    } else {
      this.hudRespawnEl.style.display = 'none';
    }

    // SANDBOX Control Panel (visible only in SANDBOX mode)
    const isSandbox = sim.mode === 'sandbox';
    this.hudSandboxPanel.style.display = isSandbox ? 'block' : 'none';
    if (isSandbox) {
      const cpuList = sim.fighters.filter((f) => !f.isPlayer);
      const cpuCount = cpuList.length;
      this.sbCountEl.textContent = `CPU ${cpuCount}/${MAX_SANDBOX_CPUS}`;
      const atCap = cpuCount >= MAX_SANDBOX_CPUS;
      for (const btn of this.sbSpawnBtns) {
        btn.disabled = atCap;
      }
      this.sbInfImagInput.checked = sim.sandboxSettings.infiniteImagination;
      this.sbNoCdInput.checked = sim.sandboxSettings.noCooldowns;
      this.sbInvincibleInput.checked = sim.sandboxSettings.playerInvincible;
      this.sbAutoRespawnInput.checked = sim.sandboxSettings.autoRespawnCpu;

      const sig = cpuList.map((c) => `${c.id}:${c.alive ? 1 : 0}`).join('|');
      if (sig !== this.sbLastCpuSig) {
        this.sbLastCpuSig = sig;
        if (cpuList.length === 0) {
          this.sbCpuListEl.innerHTML = `<div class="sb-cpu-empty">CPUなし（上のボタンから召喚）</div>`;
        } else {
          this.sbCpuListEl.innerHTML = cpuList
            .map(
              (c) => `
                <div class="sb-cpu-row role-${c.cpuBehavior}">
                  <span class="sb-cpu-name">${c.name}${c.alive ? '' : ' (KO)'}</span>
                  <button type="button" class="sb-cpu-del" data-del-id="${c.id}" title="このCPUを消去">×</button>
                </div>
              `
            )
            .join('');
        }
      }
    }
  }

  private buildDOM(): void {
    this.root.innerHTML = `
      <!-- TITLE SCREEN -->
      <section id="screen-title" class="screen-overlay screen-title">
        <div class="title-frame">
          <div class="lab-badge">DREAM WEAPON LAB // STAGE 01</div>
          <h1 class="game-title">PHANTOM VESSEL</h1>
          <div class="game-subtitle">空想武器（DREAM WEAPON）× DREAMER 3Dアクションバトル</div>

          <div class="mode-selector" id="title-modes">
            <button class="mode-pill" data-mode="soul_battle">
              <strong>SOUL BATTLE</strong><span>8人乱闘・5分</span>
            </button>
            <button class="mode-pill" data-mode="team_battle">
              <strong>TEAM BATTLE</strong><span>4対4・共鳴連携</span>
            </button>
            <button class="mode-pill" data-mode="duel">
              <strong>DUEL</strong><span>1対1・決闘</span>
            </button>
            <button class="mode-pill" data-mode="sandbox">
              <strong>SANDBOX</strong><span>何でもあり・自由実験場</span>
            </button>
          </div>

          <div class="title-dreamer-card" id="title-loadout-strip"></div>

          <div class="title-actions">
            <button id="btn-start" class="btn-primary" aria-label="Start" data-testid="start-button">バトル開始 / START</button>
            <button id="btn-loadout" class="btn-secondary">キャラクター選択 / DREAMER</button>
            <button id="btn-settings" class="btn-secondary">設定</button>
          </div>

          <div class="title-controls-hint">
            <span><b>WASD</b> 移動</span>
            <span><b>左クリック</b> 攻撃(長押しチャージ)</span>
            <span><b>右クリック</b> パリィ</span>
            <span><b>F</b> 空想解放</span>
            <span><b>Space</b> 回避</span>
            <span><b>Q / E</b> スキル</span>
            <span><b>R</b> 必殺技</span>
            <span><b>Shift+攻撃/スキル</b> オートエイム</span>
          </div>
        </div>
      </section>

      <!-- CHARACTER SELECT (DREAMER SELECT) SCREEN -->
      <section id="screen-loadout" class="screen-overlay screen-loadout">
        <div class="loadout-panel char-select-panel">
          <div class="panel-header">
            <div>
              <div class="lab-badge">DREAMER ROSTER // キャラクター選択</div>
              <h2>DREAMER SELECT — 空想武器と魂の共鳴</h2>
            </div>
            <button id="btn-loadout-back" class="btn-secondary">タイトルへ戻る</button>
          </div>

          <div class="char-select-body">
            <div class="char-list" id="weapon-cards"></div>
            <div class="char-inspector">
              <div class="char-visual-row">
                <div class="char-portrait-frame" id="char-portrait-box"></div>
                <div class="preview-box char-preview-box">
                  <canvas id="weapon-preview-canvas" width="280" height="230"></canvas>
                  <div class="preview-hint">ドラッグで3Dモデル回転</div>
                </div>
              </div>
              <div class="inspector-info" id="inspector-info"></div>
              <div class="char-select-actions">
                <button type="button" id="btn-open-card-studio" class="btn-secondary pv-studio-btn">🛠 カード工房・共有</button>
                <button type="button" id="btn-open-deck-builder" class="btn-secondary pv-deck-btn">🃏 デッキ構築</button>
                <button id="btn-try-sandbox" class="btn-secondary btn-sandbox-try">自由実験場（SANDBOX）で試す</button>
                <button id="btn-deploy-char" class="btn-primary btn-deploy">このキャラクターで出撃</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- BATTLE HUD -->
      <section id="screen-hud" class="screen-hud">
        <div class="hud-top">
          <div class="hud-top-left">
            <div id="hud-feed" class="hud-feed"></div>
            <div id="hud-quote" class="hud-quote"></div>
          </div>
          <div class="hud-top-center">
            <div id="hud-mode" class="hud-mode">SOUL BATTLE</div>
            <div id="hud-timer" class="hud-timer">05:00</div>
            <div id="hud-ranks" class="hud-ranks"></div>
          </div>
          <div class="hud-top-right">
            <div class="hud-top-right-btns">
              <button type="button" id="btn-hud-autoaim" class="hud-icon-btn hud-autoaim-btn" title="PCオートエイム切替（OFF時もShift+攻撃/スキルで一時発動）">🎯 オートエイム: OFF</button>
              <button id="btn-hud-pause" class="hud-icon-btn">メニュー / 設定</button>
            </div>
            <div id="hud-sandbox-panel" class="hud-sandbox-panel" style="display:none">
              <div class="sb-header">
                <div class="sb-title-wrap">
                  <span class="sb-title">🧪 実験場パネル</span>
                  <span id="sb-count" class="sb-count">CPU 0/${MAX_SANDBOX_CPUS}</span>
                </div>
                <button type="button" id="sb-btn-collapse" class="sb-collapse-btn">▲ 畳む</button>
              </div>
              <div class="sb-body">
                <div class="sb-section">
                  <div class="sb-section-label">CPU召喚（何でもあり）</div>
                  <select id="sb-char-select" class="sb-char-select">
                    <option value="random">キャラ：ランダム</option>
                    ${CHARACTER_LIST.map((cid) => `<option value="${cid}">${CHARACTERS[cid].name}（${CHARACTERS[cid].jpName}）</option>`).join('')}
                  </select>
                  <div class="sb-spawn-col">
                    <button type="button" class="sb-btn sb-btn-passive" data-spawn="passive">
                      <span>＋ 攻撃なしCPU</span><small>不動・練習用</small>
                    </button>
                    <button type="button" class="sb-btn sb-btn-stationary" data-spawn="stationary_attack">
                      <span>＋ 移動なし攻撃CPU</span><small>固定砲台・パリィ用</small>
                    </button>
                    <button type="button" class="sb-btn sb-btn-mobile" data-spawn="mobile_attack">
                      <span>＋ 移動する攻撃CPU</span><small>通常戦闘AI</small>
                    </button>
                  </div>
                  <div class="sb-action-row">
                    <button type="button" id="sb-btn-ult" class="sb-btn sb-btn-ult">⚡ 必殺技MAX</button>
                    <button type="button" id="sb-btn-clear" class="sb-btn sb-btn-clear">🗑 CPU全消去</button>
                  </div>
                </div>
                <div class="sb-section">
                  <div class="sb-section-label">何でもあり設定</div>
                  <div class="sb-toggles">
                    <label class="sb-toggle"><input type="checkbox" id="sb-inf-imag" checked /><span>無限空想力</span></label>
                    <label class="sb-toggle"><input type="checkbox" id="sb-no-cd" /><span>CDなし</span></label>
                    <label class="sb-toggle"><input type="checkbox" id="sb-invincible" /><span>プレイヤー無敵</span></label>
                    <label class="sb-toggle"><input type="checkbox" id="sb-auto-respawn" checked /><span>CPU自動復活</span></label>
                  </div>
                </div>
                <div class="sb-section">
                  <div class="sb-section-label">召喚中CPU（個別消去）</div>
                  <div id="sb-cpu-list" class="sb-cpu-list"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div id="hud-cutin" class="hud-cutin"></div>
        <div id="hud-update-toast" class="hud-update-toast"></div>
        <div id="hud-prog-banner" class="hud-prog-banner"></div>
        <div id="hud-upload-card" class="hud-upload-card"></div>
        <div id="hud-hyper-badge" class="hud-hyper-badge" style="display:none">⏩ ×1024</div>

        <div id="hud-click-menu" class="hud-click-menu" style="display:none">
          <div class="click-menu-head"><span>RIGHT-CLICK MENU</span><span id="hud-click-menu-timer">3.0s</span></div>
          <div id="hud-click-menu-list" class="click-menu-list"></div>
        </div>

        <div id="hud-click-task" class="hud-click-menu hud-click-task" style="display:none">
          <div class="click-menu-head"><span>⚙ TASK MANAGER — タスク終了</span><span id="hud-click-task-timer">3.0s</span></div>
          <div class="click-menu-list">
            <button type="button" class="click-menu-btn click-task-btn" data-task="attack"><span>ATTACK.exe（通常攻撃2秒封印）</span><small>[1]</small></button>
            <button type="button" class="click-menu-btn click-task-btn" data-task="skill"><span>SKILL.exe（スキル2秒封印）</span><small>[2]</small></button>
            <button type="button" class="click-menu-btn click-task-btn" data-task="dash"><span>DASH.exe（回避2秒封印）</span><small>[3]</small></button>
            <button type="button" class="click-menu-btn click-task-btn" data-task="summon"><span>SUMMON.exe（通常召喚最大2体消去）</span><small>[4]</small></button>
            <button type="button" class="click-menu-btn click-menu-cancel click-task-btn" data-task="cancel"><span>キャンセル（ゲージ未消費）</span><small>[X]</small></button>
          </div>
        </div>

        <div id="hud-const-menu" class="hud-const-menu" style="display:none">
          <div class="const-menu-head"><span>🧱 組み立てメニュー</span><span id="hud-const-menu-timer">ブロック:0</span></div>
          <div class="const-menu-list">
            <button type="button" class="const-menu-btn" data-build="turret"><span>砲台（自動射撃・3個）</span><small>[1]</small></button>
            <button type="button" class="const-menu-btn" data-build="jumppad"><span>ジャンプ台（障害物越え・2個）</span><small>[2]</small></button>
            <button type="button" class="const-menu-btn" data-build="shelter"><span>防御シェルター（被ダメ減・3個）</span><small>[3]</small></button>
          </div>
        </div>

        <div id="hud-respawn" class="hud-respawn" style="display:none">
          <div class="respawn-card">
            <div class="respawn-label">K.O. // 空想再構築中</div>
            <div class="respawn-count"><span id="hud-respawn-num">5</span>秒後に復帰</div>
          </div>
        </div>

        <div class="hud-bottom">
          <div class="hud-bars-panel">
            <div class="hud-soul-row">
              <span id="hud-soul-label" class="hud-soul-label">REI</span>
              <span id="hud-passive-badge" class="hud-passive-badge">P: コンボクロック</span>
            </div>
            <div class="bar-row">
              <span class="bar-tag">HP</span>
              <div class="bar-track"><div id="hud-hp-fill" class="bar-fill bar-hp"></div></div>
              <span id="hud-hp-text" class="bar-val">120 / 120</span>
            </div>
            <div class="bar-row">
              <span class="bar-tag">空想力</span>
              <div class="bar-track"><div id="hud-imag-fill" class="bar-fill bar-imag"></div></div>
              <span id="hud-imag-text" class="bar-val">100 / 100</span>
            </div>
            <div class="bar-row" id="hud-release-row" style="display:none">
              <span class="bar-tag" style="color:#c084fc">解放中</span>
              <div class="bar-track"><div id="hud-release-fill" class="bar-fill bar-release"></div></div>
              <span id="hud-release-text" class="bar-val">12.0s</span>
            </div>
            <div class="bar-row">
              <span class="bar-tag">必殺技</span>
              <div class="bar-track"><div id="hud-ult-fill" class="bar-fill bar-ult"></div></div>
              <span id="hud-ult-text" class="bar-val">0%</span>
            </div>
            <div id="hud-null-fatigue" class="hud-null-fatigue" style="display:none"></div>
            <div id="hud-prog-balance" class="hud-prog-balance" style="display:none"></div>
            <div id="hud-editor-stats" class="hud-editor-stats" style="display:none"></div>
            <div id="hud-creative-strip" class="hud-creative-strip" style="display:none"></div>
            <div id="hud-resonance-strip" class="hud-resonance-strip" style="display:none"></div>
          </div>

          <div class="hud-skills-panel">
            <div class="skill-chip">
              <span class="skill-key">Space</span>
              <span class="skill-name">回避</span>
              <span id="hud-cd-dash" class="skill-cd">READY</span>
            </div>
            <div class="skill-chip">
              <span class="skill-key">右クリック</span>
              <span class="skill-name">パリィ</span>
              <span id="hud-cd-parry" class="skill-cd">READY</span>
            </div>
            <div class="skill-chip">
              <span class="skill-key">F</span>
              <span id="hud-release-name" class="skill-name">✦ 空想解放</span>
              <span id="hud-cd-release" class="skill-cd">READY</span>
            </div>
            <div class="skill-chip">
              <span class="skill-key">Q</span>
              <span id="hud-q-name" class="skill-name">スキル1</span>
              <span id="hud-cd-q" class="skill-cd">READY</span>
            </div>
            <div class="skill-chip">
              <span class="skill-key">E</span>
              <span id="hud-e-name" class="skill-name">スキル2</span>
              <span id="hud-cd-e" class="skill-cd">READY</span>
            </div>
            <div class="skill-chip skill-chip-ult">
              <span class="skill-key">R</span>
              <span id="hud-r-name" class="skill-name">必殺技</span>
              <span id="hud-cd-r" class="skill-cd">0%</span>
            </div>
          </div>

          <div class="hud-weapons-panel" id="hud-weapon-slots" style="display:none">
            <button class="weapon-slot-btn" data-slot="0"><span class="slot-num">1</span><span class="slot-wname"></span></button>
            <button class="weapon-slot-btn" data-slot="1"><span class="slot-num">2</span><span class="slot-wname"></span></button>
            <button class="weapon-slot-btn" data-slot="2"><span class="slot-num">3</span><span class="slot-wname"></span></button>
          </div>
        </div>
      </section>

      <!-- RESULT SCREEN -->
      <section id="screen-result" class="screen-overlay screen-result">
        <div class="result-panel">
          <div id="result-mode-badge" class="lab-badge">SOUL BATTLE — CITY CROSSING</div>
          <h2 id="result-headline">BATTLE FINISHED</h2>
          <div id="result-list" class="result-list"></div>
          <div class="result-actions">
            <button id="btn-rematch" class="btn-primary">もう一度戦う</button>
            <button id="btn-result-title" class="btn-secondary">タイトルへ戻る</button>
          </div>
        </div>
      </section>

      <!-- PAUSE MODAL -->
      <div id="modal-pause" class="modal-backdrop" style="display:none">
        <div class="modal-card">
          <h3>一時停止 // PAUSE</h3>
          <div class="modal-btns">
            <button id="btn-resume" class="btn-primary">戦闘に戻る</button>
            <button id="btn-pause-settings" class="btn-secondary">設定を開く</button>
            <button id="btn-pause-title" class="btn-secondary">タイトルへ戻る</button>
          </div>
        </div>
      </div>

      <!-- SETTINGS MODAL -->
      <div id="modal-settings" class="modal-backdrop" style="display:none">
        <div class="modal-card modal-settings-card">
          <div class="panel-header">
            <h3>システム設定 // SETTINGS</h3>
            <button id="btn-settings-close" class="btn-secondary">閉じる</button>
          </div>
          <div class="settings-grid">
            <label class="set-row">
              <span>グラフィック品質プリセット</span>
              <select id="set-preset">
                <option value="low">LOW (30FPS軽量・iPad省電力)</option>
                <option value="medium">MEDIUM (60FPS・標準)</option>
                <option value="high">HIGH (60FPS・高画質)</option>
              </select>
            </label>
            <label class="set-row">
              <span>30FPS描画キャップ（物理・判定は60Hz固定）</span>
              <input type="checkbox" id="set-fps30" />
            </label>
            <label class="set-row">
              <span>CPU難易度</span>
              <select id="set-diff">
                <option value="easy">EASY</option>
                <option value="normal">NORMAL</option>
                <option value="hard">HARD</option>
                <option value="expert">EXPERT</option>
              </select>
            </label>
            <label class="set-row">
              <span>BGM音量</span>
              <input type="range" id="set-bgm" min="0" max="1" step="0.05" />
            </label>
            <label class="set-row">
              <span>効果音(SFX)音量</span>
              <input type="range" id="set-sfx" min="0" max="1" step="0.05" />
            </label>
            <label class="set-row">
              <span>ミュート</span>
              <input type="checkbox" id="set-mute" />
            </label>
            <label class="set-row">
              <span>タッチ操作UI表示</span>
              <select id="set-touch">
                <option value="auto">自動検出</option>
                <option value="on">常時表示</option>
                <option value="off">非表示</option>
              </select>
            </label>
            <label class="set-row">
              <span>PCオートエイム（クイックファイア）※OFF時もShiftで発動</span>
              <input type="checkbox" id="set-autoaim" />
            </label>
          </div>
        </div>
      </div>
    `;

    // Cache HUD refs
    this.hudTimerEl = this.root.querySelector('#hud-timer')!;
    this.hudModeEl = this.root.querySelector('#hud-mode')!;
    this.hudRankEl = this.root.querySelector('#hud-ranks')!;
    this.hudFeedEl = this.root.querySelector('#hud-feed')!;
    this.hudQuoteEl = this.root.querySelector('#hud-quote')!;
    this.hudHpFill = this.root.querySelector('#hud-hp-fill')!;
    this.hudHpText = this.root.querySelector('#hud-hp-text')!;
    this.hudImagFill = this.root.querySelector('#hud-imag-fill')!;
    this.hudImagText = this.root.querySelector('#hud-imag-text')!;
    this.hudReleaseRow = this.root.querySelector('#hud-release-row')!;
    this.hudReleaseFill = this.root.querySelector('#hud-release-fill')!;
    this.hudReleaseText = this.root.querySelector('#hud-release-text')!;
    this.hudUltFill = this.root.querySelector('#hud-ult-fill')!;
    this.hudUltText = this.root.querySelector('#hud-ult-text')!;
    this.hudSoulLabel = this.root.querySelector('#hud-soul-label')!;
    this.hudPassiveBadge = this.root.querySelector('#hud-passive-badge')!;
    this.hudNullFatigueEl = this.root.querySelector('#hud-null-fatigue')!;
    this.hudProgBalanceEl = this.root.querySelector('#hud-prog-balance')!;
    this.hudEditorStatsEl = this.root.querySelector('#hud-editor-stats')!;
    this.hudResonanceStripEl = this.root.querySelector('#hud-resonance-strip')!;
    this.hudUpdateToastEl = this.root.querySelector('#hud-update-toast')!;
    this.hudProgBannerEl = this.root.querySelector('#hud-prog-banner')!;
    this.hudUploadCardEl = this.root.querySelector('#hud-upload-card')!;
    this.hudHyperBadgeEl = this.root.querySelector('#hud-hyper-badge')!;
    this.hudClickMenuEl = this.root.querySelector('#hud-click-menu')!;
    this.hudClickMenuTimer = this.root.querySelector('#hud-click-menu-timer')!;
    this.hudClickMenuListEl = this.root.querySelector('#hud-click-menu-list')!;
    this.hudClickTaskEl = this.root.querySelector('#hud-click-task')!;
    this.hudClickTaskTimer = this.root.querySelector('#hud-click-task-timer')!;
    this.hudCreativeStripEl = this.root.querySelector('#hud-creative-strip')!;
    this.hudConstMenuEl = this.root.querySelector('#hud-const-menu')!;
    this.hudConstMenuTimer = this.root.querySelector('#hud-const-menu-timer')!;
    this.hudRespawnEl = this.root.querySelector('#hud-respawn')!;
    this.hudRespawnNum = this.root.querySelector('#hud-respawn-num')!;
    this.hudCutInEl = this.root.querySelector('#hud-cutin')!;
    this.hudWeaponsPanel = this.root.querySelector('#hud-weapon-slots')!;
    this.hudSlots = Array.from(this.root.querySelectorAll('#hud-weapon-slots .weapon-slot-btn'));
    this.hudCdDash = this.root.querySelector('#hud-cd-dash')!;
    this.hudCdParry = this.root.querySelector('#hud-cd-parry')!;
    this.hudCdRelease = this.root.querySelector('#hud-cd-release')!;
    this.hudReleaseName = this.root.querySelector('#hud-release-name')!;
    this.hudCdQ = this.root.querySelector('#hud-cd-q')!;
    this.hudCdE = this.root.querySelector('#hud-cd-e')!;
    this.hudCdR = this.root.querySelector('#hud-cd-r')!;
    this.hudQName = this.root.querySelector('#hud-q-name')!;
    this.hudEName = this.root.querySelector('#hud-e-name')!;
    this.hudRName = this.root.querySelector('#hud-r-name')!;
    this.hudSandboxPanel = this.root.querySelector('#hud-sandbox-panel')!;
    this.sbCountEl = this.root.querySelector('#sb-count')!;
    this.sbCharSelect = this.root.querySelector('#sb-char-select') as HTMLSelectElement;
    this.sbSpawnBtns = Array.from(this.root.querySelectorAll<HTMLButtonElement>('#hud-sandbox-panel [data-spawn]'));
    this.sbCpuListEl = this.root.querySelector('#sb-cpu-list')!;
    this.sbInfImagInput = this.root.querySelector('#sb-inf-imag') as HTMLInputElement;
    this.sbNoCdInput = this.root.querySelector('#sb-no-cd') as HTMLInputElement;
    this.sbInvincibleInput = this.root.querySelector('#sb-invincible') as HTMLInputElement;
    this.sbAutoRespawnInput = this.root.querySelector('#sb-auto-respawn') as HTMLInputElement;
    this.previewCanvas = this.root.querySelector('#weapon-preview-canvas')!;

    this.bindEvents();
    this.refreshTitleUI();
    this.refreshCharacterSelectUI();
    this.refreshSettingsUI();
  }

  private bindEvents(): void {
    // Prevent clicks/taps inside the SANDBOX control panel from triggering canvas attacks
    this.hudSandboxPanel.addEventListener('pointerdown', (e) => e.stopPropagation());
    this.hudSandboxPanel.addEventListener('mousedown', (e) => e.stopPropagation());

    const collapseBtn = this.root.querySelector<HTMLButtonElement>('#sb-btn-collapse')!;
    collapseBtn.addEventListener('click', () => {
      this.sandboxCollapsed = !this.sandboxCollapsed;
      this.hudSandboxPanel.classList.toggle('collapsed', this.sandboxCollapsed);
      collapseBtn.textContent = this.sandboxCollapsed ? '▼ 展開' : '▲ 畳む';
    });

    this.sbSpawnBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const behavior = btn.dataset.spawn as CpuBehavior;
        const charChoice = this.sbCharSelect.value as CharacterId | 'random';
        if (behavior) this.cb.onSpawnSandboxCpu(behavior, charChoice);
      });
    });

    this.root.querySelector('#sb-btn-ult')!.addEventListener('click', () => {
      this.cb.onFillSandboxUlt();
    });

    this.root.querySelector('#sb-btn-clear')!.addEventListener('click', () => {
      this.cb.onClearSandboxCpus();
    });

    this.sbCpuListEl.addEventListener('click', (e) => {
      const target = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>('.sb-cpu-del');
      const delId = target?.dataset.delId;
      if (delId) {
        this.cb.onRemoveSandboxCpu(delId);
      }
    });

    this.sbInfImagInput.addEventListener('change', () => {
      this.cb.onUpdateSandboxSettings({ infiniteImagination: this.sbInfImagInput.checked });
    });
    this.sbNoCdInput.addEventListener('change', () => {
      this.cb.onUpdateSandboxSettings({ noCooldowns: this.sbNoCdInput.checked });
    });
    this.sbInvincibleInput.addEventListener('change', () => {
      this.cb.onUpdateSandboxSettings({ playerInvincible: this.sbInvincibleInput.checked });
    });
    this.sbAutoRespawnInput.addEventListener('change', () => {
      this.cb.onUpdateSandboxSettings({ autoRespawnCpu: this.sbAutoRespawnInput.checked });
    });

    // CLICK right-click context menu buttons (delegated, works with PC click & iPad touch tap without pausing!)
    this.hudClickMenuListEl.addEventListener('pointerdown', (e) => {
      const btn = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>('.click-menu-btn');
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      const choice = btn.dataset.choice as ClickMenuOption;
      if (choice) this.cb.onSelectClickMenu(choice);
    });
    // CLICK TASK MANAGER Ultimate buttons (PC click & iPad touch tap without pausing!)
    this.root.querySelectorAll<HTMLButtonElement>('#hud-click-task .click-task-btn').forEach((btn) => {
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const task = btn.dataset.task as ClickTaskOption;
        if (task) this.cb.onSelectClickTask(task);
      });
    });
    // CLICK Clipboard slot switcher & DESKTOP WORLD 2.0 Taskbar App buttons (delegated inside hudCreativeStripEl)
    this.hudCreativeStripEl.addEventListener('pointerdown', (e) => {
      const clipBtn = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>('.click-clip-slot');
      if (clipBtn) {
        e.preventDefault();
        e.stopPropagation();
        const slot = Number(clipBtn.dataset.clipSlot);
        if (!Number.isNaN(slot)) this.cb.onSelectClickClipboard(slot);
        return;
      }
      const appBtn = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>('.click-app-btn');
      if (appBtn) {
        e.preventDefault();
        e.stopPropagation();
        const app = appBtn.dataset.clickApp as ClickDesktopAppKind | undefined;
        if (app) {
          this.cb.onLaunchClickApp(app);
          return;
        }
        const creature = appBtn.dataset.aquaCreature as AquariumCreatureKind | undefined;
        if (creature) {
          this.cb.onSelectAquariumCreature(creature);
          return;
        }
        const reagent = appBtn.dataset.chemReagent as ChemReagentKind | undefined;
        if (reagent) {
          this.cb.onSelectChemReagent(reagent);
          return;
        }
        const mtTrap = appBtn.dataset.mtTrap as MousetrapTrapKind | undefined;
        if (mtTrap) {
          this.cb.onSelectMousetrapTrap(mtTrap);
          return;
        }
        const mtGimmick = appBtn.dataset.mtGimmick as MousetrapGimmickKind | undefined;
        if (mtGimmick) {
          this.cb.onSelectMousetrapGimmick(mtGimmick);
          return;
        }
        const swDev = appBtn.dataset.swDev as SwitchDeviceKind | undefined;
        if (swDev) {
          this.cb.onSelectSwitchDevice(swDev);
          return;
        }
        const swGate = appBtn.dataset.swGate as SwitchLogicGate | undefined;
        if (swGate) {
          this.cb.onSelectSwitchLogicGate(swGate);
          return;
        }
        if (appBtn.dataset.swEditorToggle) {
          this.switchCircuitOpen = !this.switchCircuitOpen;
          if (!this.switchCircuitOpen) this.switchWireSourceId = null;
          this.lastClickStripSig = '';
          return;
        }
        const swNode = appBtn.dataset.swNode;
        if (swNode) {
          if (!this.switchWireSourceId) {
            this.switchWireSourceId = swNode;
          } else if (this.switchWireSourceId === swNode) {
            this.switchWireSourceId = null;
          } else {
            this.cb.onWireSwitchDevices(this.switchWireSourceId, swNode);
            this.switchWireSourceId = null;
          }
          this.lastClickStripSig = '';
          return;
        }
        if (appBtn.dataset.cmEditorToggle) {
          this.cardCreatorOpen = !this.cardCreatorOpen;
          this.lastClickStripSig = '';
          return;
        }
        const cmCycle = appBtn.dataset.cmCycle as 'method' | 'element' | 'effect' | 'secondaryEffect' | 'trigger' | undefined;
        if (cmCycle) {
          this.cb.onCycleCardField(cmCycle);
          return;
        }
        if (appBtn.dataset.cmCraftNow) {
          this.cb.onCraftCardNow();
          return;
        }
        if (appBtn.dataset.cmSaveCur) {
          const p = this.lastPlayerRef;
          if (p) {
            const curCard = p.cardDeck[p.cardActiveIdx];
            const toSave = curCard
              ? validateAndNormalizeCard(curCard)
              : validateAndNormalizeCard(
                  {
                    name: p.cardDraftName,
                    author: p.name,
                    method: p.cardDraftMethod,
                    element: p.cardDraftElement,
                    effect: p.cardDraftEffect,
                    secondaryEffect: p.imaginationReleased || p.cardInStudio ? (p.cardDraftSecondaryEffect ?? undefined) : undefined,
                    trigger: p.cardDraftTrigger,
                    isStudioSpecial: p.imaginationReleased || p.cardInStudio,
                  },
                  p.cardCraftPoints
                );
            this.cb.onSaveCraftedCard(toSave);
          }
          return;
        }
        const cmLoadId = appBtn.dataset.cmLoadSaved;
        if (cmLoadId) {
          const found = this.save.savedCards.find((c) => c.id === cmLoadId);
          if (found) this.cb.onLoadSavedCard(found);
          return;
        }
        if (appBtn.dataset.cmSlot !== undefined) {
          const idx = Number(appBtn.dataset.cmSlot);
          if (!Number.isNaN(idx)) this.cb.onSelectCardSlot(idx);
          return;
        }
        if (appBtn.dataset.duelHand !== undefined) {
          const idx = Number(appBtn.dataset.duelHand);
          if (!Number.isNaN(idx)) this.cb.onSelectDuelistHand(idx);
          return;
        }
        if (appBtn.dataset.duelFuse) {
          this.cb.onDuelistFuse();
          return;
        }
        if (appBtn.dataset.duelEvolve) {
          this.cb.onDuelistEvolve();
          return;
        }
      }
    });
    // Allow typing custom card name inside in-match Card Creator without blocking movement when unfocused
    this.hudCreativeStripEl.addEventListener('input', (e) => {
      const inp = e.target as HTMLInputElement | null;
      if (inp && inp.dataset.cmNameInput) {
        this.cb.onPatchCardDraft({ name: inp.value });
      }
    });
    // CONSTRUCTION build menu buttons (PC click & iPad touch tap without pausing!)
    this.root.querySelectorAll<HTMLButtonElement>('#hud-const-menu .const-menu-btn').forEach((btn) => {
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (btn.disabled) return;
        const choice = btn.dataset.build as ConstBuildOption;
        if (choice) this.cb.onSelectConstBuild(choice);
      });
    });
    // Title Mode buttons
    this.root.querySelectorAll<HTMLButtonElement>('#title-modes .mode-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.save.mode = btn.dataset.mode as GameMode;
        this.refreshTitleUI();
      });
    });

    this.root.querySelector('#btn-start')!.addEventListener('click', () => {
      this.cb.onStartMatch(this.save.mode);
    });
    this.root.querySelector('#btn-loadout')!.addEventListener('click', () => {
      this.cb.onOpenCharacterSelect();
    });
    this.root.querySelector('#btn-settings')!.addEventListener('click', () => this.toggleSettings(true));
    this.root.querySelector('#btn-loadout-back')!.addEventListener('click', () => this.cb.onCloseCharacterSelect());

    // Pre-match Card Studio & Duelist Deck Builder modals
    this.root.querySelector('#btn-open-card-studio')!.addEventListener('click', () => {
      this.cardDeckModals.openCardStudio();
    });
    this.root.querySelector('#btn-open-deck-builder')!.addEventListener('click', () => {
      this.cardDeckModals.openDeckBuilder();
    });

    // Character Select direct launch buttons
    this.root.querySelector('#btn-try-sandbox')!.addEventListener('click', () => {
      this.cb.onStartMatch('sandbox');
    });
    this.root.querySelector('#btn-deploy-char')!.addEventListener('click', () => {
      this.cb.onStartMatch(this.save.mode);
    });

    // HUD buttons
    const hudAutoAimBtn = this.root.querySelector<HTMLButtonElement>('#btn-hud-autoaim')!;
    hudAutoAimBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
    hudAutoAimBtn.addEventListener('mousedown', (e) => e.stopPropagation());
    hudAutoAimBtn.addEventListener('click', () => {
      const next: GameSettings = {
        ...this.save.settings,
        pcAutoAim: !this.save.settings.pcAutoAim,
      };
      this.save.settings = next;
      this.cb.onUpdateSettings(next);
      this.refreshSettingsUI();
    });
    this.root.querySelector('#btn-hud-pause')!.addEventListener('click', () => this.cb.onPauseToggle());
    this.hudSlots.forEach((btn) => {
      btn.addEventListener('click', () => this.cb.onSwitchWeaponSlot(Number(btn.dataset.slot)));
    });

    // Pause modal
    this.root.querySelector('#btn-resume')!.addEventListener('click', () => this.cb.onPauseToggle());
    this.root.querySelector('#btn-pause-settings')!.addEventListener('click', () => this.toggleSettings(true));
    this.root.querySelector('#btn-pause-title')!.addEventListener('click', () => {
      this.setPaused(false);
      this.cb.onReturnToTitle();
    });

    // Result screen
    this.root.querySelector('#btn-rematch')!.addEventListener('click', () => this.cb.onStartMatch(this.save.mode));
    this.root.querySelector('#btn-result-title')!.addEventListener('click', () => this.cb.onReturnToTitle());

    // Settings modal
    this.root.querySelector('#btn-settings-close')!.addEventListener('click', () => this.toggleSettings(false));
    const presetSel = this.root.querySelector('#set-preset') as HTMLSelectElement;
    const fps30Input = this.root.querySelector('#set-fps30') as HTMLInputElement;

    presetSel.addEventListener('change', () => {
      const preset = presetSel.value as GameSettings['qualityPreset'];
      fps30Input.checked = preset === 'low';
      readSettings();
    });

    const readSettings = () => {
      const preset = presetSel.value as GameSettings['qualityPreset'];
      const next: GameSettings = {
        qualityPreset: preset,
        fps30Mode: fps30Input.checked,
        highQuality: preset === 'high',
        difficulty: (this.root.querySelector('#set-diff') as HTMLSelectElement).value as CpuDifficulty,
        bgmVolume: parseFloat((this.root.querySelector('#set-bgm') as HTMLInputElement).value),
        sfxVolume: parseFloat((this.root.querySelector('#set-sfx') as HTMLInputElement).value),
        muted: (this.root.querySelector('#set-mute') as HTMLInputElement).checked,
        touchMode: (this.root.querySelector('#set-touch') as HTMLSelectElement).value as GameSettings['touchMode'],
        pcAutoAim: (this.root.querySelector('#set-autoaim') as HTMLInputElement).checked,
      };
      this.save.settings = next;
      this.cb.onUpdateSettings(next);
      this.refreshSettingsUI();
    };
    ['#set-fps30', '#set-diff', '#set-bgm', '#set-sfx', '#set-mute', '#set-touch', '#set-autoaim'].forEach((sel) => {
      this.root.querySelector(sel)!.addEventListener('change', readSettings);
      this.root.querySelector(sel)!.addEventListener('input', readSettings);
    });
  }

  private toggleSettings(open: boolean): void {
    this.settingsOpen = open;
    this.root.querySelector<HTMLElement>('#modal-settings')!.style.display = open ? 'flex' : 'none';
    if (open) this.refreshSettingsUI();
  }

  private refreshTitleUI(): void {
    this.root.querySelectorAll<HTMLButtonElement>('#title-modes .mode-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mode === this.save.mode);
    });
    const cDef = CHARACTERS[this.save.selectedCharacter];
    const wDef = WEAPONS[cDef.weapons[0]];
    const banter = cDef.banter.lobby[this.lobbyBanterIdx % cDef.banter.lobby.length];
    const strip = this.root.querySelector('#title-loadout-strip')!;
    const isNull = cDef.id === 'null';
    strip.innerHTML = `
      <div class="title-dreamer-avatar" style="border-color:${cDef.color}">
        ${renderCharacterPortraitSVG(cDef.id, true)}
      </div>
      <div class="title-dreamer-meta">
        <div class="title-dreamer-head">
          <span class="title-dreamer-name" style="color:${cDef.color}">${cDef.name} <small>${cDef.jpName}</small></span>
          <span class="strip-pill" style="border-color:${cDef.color}">空想武器：${wDef.name}</span>
          <span class="strip-diff">CPU: ${DIFF_LABELS[this.save.settings.difficulty]}</span>
        </div>
        <div class="title-dreamer-role">${cDef.role} ／ ${isNull ? '純粋空想（クローン魂なし）' : `宿るクローン魂：<b>${wDef.soul.name}</b>（${wDef.soul.code}）`}</div>
        <div class="title-banter-box" style="border-left-color:${cDef.color}">
          <div><b style="color:${cDef.color}">${cDef.name}</b> ${banter.dreamerLine}</div>
          ${banter.soulLine ? `<div><b class="banter-soul-tag">魂・${wDef.soul.name}</b> ${banter.soulLine}</div>` : ''}
        </div>
      </div>
    `;
  }

  private refreshCharacterSelectUI(): void {
    const cards = this.root.querySelector('#weapon-cards')!;
    cards.innerHTML = CHARACTER_LIST.map((cid) => {
      const c = CHARACTERS[cid];
      const w = WEAPONS[c.weapons[0]];
      const isSelected = cid === this.previewCharId;
      return `
        <button class="weapon-card char-card ${isSelected ? 'selected' : ''}" data-cid="${cid}" style="--wcol:${c.color}">
          <div class="char-card-thumb" style="border-color:${c.color}">
            ${renderCharacterPortraitSVG(cid, true)}
          </div>
          <div class="char-card-text">
            <div class="wc-top">
              <span class="wc-en">${c.codename}</span>
              ${isSelected ? `<span class="wc-badge">選択中</span>` : ''}
            </div>
            <div class="wc-name">${c.name} <small>${c.jpName}</small></div>
            <div class="wc-role">${c.role}</div>
            <div class="char-card-weapon" style="color:${c.color}">空想武器：${w.name} ／ ${cid === 'null' ? 'クローン魂なし' : `魂：${w.soul.name}`}</div>
          </div>
        </button>
      `;
    }).join('');

    cards.querySelectorAll<HTMLButtonElement>('.char-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cid = btn.dataset.cid as CharacterId;
        this.previewCharId = cid;
        this.save.selectedCharacter = cid;
        this.lobbyBanterIdx = (this.lobbyBanterIdx + 1) % CHARACTERS[cid].banter.lobby.length;
        this.cb.onSelectCharacter(cid);
        this.cb.onPreviewCharacter(cid);
        this.refreshCharacterSelectUI();
        this.refreshTitleUI();
      });
    });

    const c = CHARACTERS[this.previewCharId];
    const w = WEAPONS[c.weapons[0]];
    const banter = c.banter.lobby[this.lobbyBanterIdx % c.banter.lobby.length];
    const isNull = c.id === 'null';

    // Portrait showcase
    const portraitBox = this.root.querySelector('#char-portrait-box')!;
    portraitBox.innerHTML = `
      <div class="portrait-card" style="border-color:${c.color}">
        ${renderCharacterPortraitSVG(c.id, false)}
        <div class="portrait-caption">
          <div class="portrait-name" style="color:${c.color}">${c.name} <small>${c.jpName}</small></div>
          <div class="portrait-role">${c.role}</div>
        </div>
      </div>
    `;

    // Inspector details
    const insp = this.root.querySelector('#inspector-info')!;
    insp.innerHTML = `
      <div class="insp-header-row">
        <div>
          <div class="insp-title" style="color:${c.color}">${c.name}（${c.jpName}） <small>空想武器：${w.name} [${w.enName}]</small></div>
          <div class="insp-summary">${c.summary}</div>
        </div>
      </div>

      <div class="insp-banter" style="border-left-color:${c.color}">
        <div class="insp-banter-head">
          <span>${isNull ? 'DREAMER セリフ' : 'DREAMER × クローン魂 掛け合い'}</span>
          <button type="button" id="btn-next-banter" class="btn-mini">別の会話</button>
        </div>
        <div class="banter-line"><b style="color:${c.color}">${c.name}：</b>${banter.dreamerLine}</div>
        ${banter.soulLine ? `<div class="banter-line"><b class="banter-soul-tag">魂・${w.soul.name}：</b>${banter.soulLine}</div>` : ''}
      </div>

      <div class="insp-soul">
        <div class="insp-soul-head"><b>${isNull ? 'クローン魂：なし（純粋空想）' : `クローン魂：${w.soul.name}`}</b> <small>(${w.soul.code})</small></div>
        <div class="insp-soul-grid">
          <span><b>性格：</b>${w.soul.personality}</span>
          <span><b>趣味：</b>${w.soul.hobby}</span>
          <span><b>口癖：</b>${w.soul.catchphrase}</span>
        </div>
        <div class="insp-affinity"><b>相性・背景：</b>${c.affinityNote}</div>
      </div>

      <div class="insp-skills">
        <div class="skill-doc skill-doc-passive" style="border-left-color:${c.color}">
          <b style="color:${c.color}">[固有パッシブ] ${c.passive.name}</b>：${c.passive.desc}
        </div>
        <div class="skill-doc"><b>[通常 / チャージ]</b> ${c.normalDesc} ／ ${c.chargeDesc}</div>
        <div class="skill-doc"><b>[スキル1 / Q] ${w.combat.skill1Name}</b>：${w.combat.skill1Desc}</div>
        <div class="skill-doc"><b>[スキル2 / E] ${w.combat.skill2Name}</b>：${w.combat.skill2Desc}</div>
        <div class="skill-doc"><b style="color:${c.color}">[必殺技 / R] ${w.combat.ultName}</b>：${w.combat.ultDesc}</div>
        <div class="skill-doc"><b style="color:#c084fc">[空想解放 / F]</b> ${c.releaseDesc}</div>
      </div>
    `;

    insp.querySelector('#btn-next-banter')?.addEventListener('click', () => {
      this.lobbyBanterIdx = (this.lobbyBanterIdx + 1) % c.banter.lobby.length;
      this.refreshCharacterSelectUI();
      this.refreshTitleUI();
    });
  }

  private refreshSettingsUI(): void {
    const s = this.save.settings;
    (this.root.querySelector('#set-preset') as HTMLSelectElement).value = s.qualityPreset ?? 'high';
    (this.root.querySelector('#set-fps30') as HTMLInputElement).checked = s.fps30Mode;
    (this.root.querySelector('#set-diff') as HTMLSelectElement).value = s.difficulty;
    (this.root.querySelector('#set-bgm') as HTMLInputElement).value = String(s.bgmVolume);
    (this.root.querySelector('#set-sfx') as HTMLInputElement).value = String(s.sfxVolume);
    (this.root.querySelector('#set-mute') as HTMLInputElement).checked = s.muted;
    (this.root.querySelector('#set-touch') as HTMLSelectElement).value = s.touchMode;
    const autoAimInput = this.root.querySelector('#set-autoaim') as HTMLInputElement | null;
    if (autoAimInput) autoAimInput.checked = Boolean(s.pcAutoAim);
    const hudAutoAimBtn = this.root.querySelector<HTMLButtonElement>('#btn-hud-autoaim');
    if (hudAutoAimBtn) {
      const on = Boolean(s.pcAutoAim);
      hudAutoAimBtn.textContent = on ? '🎯 オートエイム: ON' : '🎯 オートエイム: OFF';
      hudAutoAimBtn.classList.toggle('is-on', on);
    }
  }

  public isSettingsOpen(): boolean {
    return this.settingsOpen;
  }

  public isPaused(): boolean {
    return this.paused;
  }
}
