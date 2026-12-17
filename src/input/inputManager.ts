import {SOUL_MODES,soulverseProfile} from '../data/soulverseRoster';
import { AimActionKind, AimPreviewState, AquariumCreatureKind, AutoAimTarget, CardEffectKind, CardElementKind, CardMethodKind, CardTriggerKind, ChalkCompositeKind, ChalkNotebookEntry, ChalkShapeKind, ChalkUltQueuedShape, ChemReagentKind, ClickDesktopAppKind, ClickMenuOption, ClickTaskOption, ConstBuildOption, CraftedCardDef, DrinkKind, FighterInput, FighterState, LightbearerUltChoice, MousetrapGimmickKind, MousetrapTrapKind, ReiGameApp, SwitchDeviceKind, SwitchLogicGate } from '../types';
import { WEAPONS } from '../data/weapons';
import { REI_GAME_APPS, REI_GAME_APP_DEFS, REI_INVENTORY_ITEM_DEFS } from '../data/reiGames';
import type { BattleSimulation } from '../sim/simulation';

type AimableSkill = 'skill1' | 'skill2' | 'ult';

const TOUCH_DRAG_THRESHOLD_PX = 14;

/**
 * Unified Human Input Manager:
 * - PC: WASD + Mouse aim (default) + Auto-Aim toggle / Shift+Attack/Skill + Left Click + Space + Q/E/R/F + 1/2/3/4/5/6
 * - Mobile / iPad: Twin-stick virtual controls + Quick-Tap Auto-Aim / Drag-to-Aim right stick & skill buttons
 * - Hardware Gamepad: Standard Gamepad API support
 */
export class InputManager {
  private keys = new Set<string>();
  private mouseDown = false;
  private wasPcAttackHeld = false;
  private hasMouseMoved = false;
  private mouseNdcX = 0;
  private mouseNdcY = 0;
  private lastAimX = 0;
  private lastAimZ = -1;

  // PC Auto-Aim setting (off by default; Shift+Attack/Skill also triggers auto-aim anytime)
  public pcAutoAim = false;

  // One-shot queued triggers
  private dashQueued = false;
  private skill1Queued = false;
  private skill2Queued = false;
  private ultQueued = false;
  private releaseToggleQueued = false;
  private parryQueued = false;
  private soulShiftQueued=false;
  private switchSlotQueued = -1;
  private clickMenuChoiceQueued: ClickMenuOption | null = null;
  private clickMenuDigitQueued = -1;
  private clickTaskChoiceQueued: ClickTaskOption | null = null;
  private clickClipboardSelectQueued = -1;
  private clickDesktopAppQueued: ClickDesktopAppKind | null = null;
  private aquariumCreatureQueued: AquariumCreatureKind | null = null;
  private constBuildChoiceQueued: ConstBuildOption | null = null;
  private chemMixQueued: ChemReagentKind | null = null;
  private mousetrapTrapQueued: MousetrapTrapKind | null = null;
  private mousetrapGimmickQueued: MousetrapGimmickKind | null = null;
  private switchDeviceQueued: SwitchDeviceKind | null = null;
  private switchLogicGateQueued: SwitchLogicGate | null = null;
  private switchWirePairQueued: { fromId: string; toId: string } | null = null;
  private cardCycleFieldQueued: 'method' | 'element' | 'effect' | 'secondaryEffect' | 'trigger' | null = null;
  private cardDraftPatchQueued: FighterInput['cardDraftPatch'] = null;
  private cardCraftNowQueued = false;
  private cardLoadSavedQueued: CraftedCardDef | null = null;
  private cardSelectIdxQueued = -1;
  private duelistSelectHandIdxQueued = -1;
  private duelistFuseQueued = false;
  private duelistEvolveQueued = false;
  private drinkerSelectDrinkQueued: DrinkKind | null = null;
  private drinkerSelectMixQueued: [DrinkKind, DrinkKind] | null = null;
  private drinkerClearMixQueued = false;
  private chalkCommitLineQueued: Array<{ x: number; z: number }> | null = null;
  private chalkCommitShapeQueued: {
    shape: ChalkShapeKind;
    x: number;
    z: number;
    radius: number;
    dirX: number;
    dirZ: number;
    isFreehand?: boolean;
    composite?: ChalkCompositeKind | null;
    compositeBaseShape?: ChalkShapeKind | null;
  } | null = null;
  private chalkQuickShapeQueued: ChalkShapeKind | null = null;
  private chalkSelectSlotQueued = -1;
  private chalkInstantSlotQueued = -1;
  private chalkUpdateNotebookQueued: ChalkNotebookEntry[] | null = null;
  private chalkUltCommitQueued: ChalkUltQueuedShape[] | null = null;
  private chalkCancelDrawQueued = false;
  private renSelectTargetQueued: string | null = null;
  private renSendTargetQueued: string | null = null;
  private renCrosstalkTargetsQueued: string[] | null = null;
  private reiSelectAppQueued: ReiGameApp | null = null;
  private reiSelectSubAppQueued: ReiGameApp | null = null;
  private reiSelectItemSlotQueued = -1;
  private reiUseItemSlotQueued = -1;
  private reiDiscardItemSlotQueued = -1;
  private reiPuzzleSwapQueued: [number, number] | null = null;
  private reiToggleAppMenuQueued = false;
  private reiToggleInvMenuQueued = false;
  private reiCloseMenusQueued = false;
  private lightbearerUltChoiceQueued: LightbearerUltChoice | null = null;
  private lbGuidingLightPathQueued: Array<{ x: number; z: number }> | null = null;
  private lbDrawing = false;
  private lbLastPlayer: FighterState | undefined;
  private lbDrawSource: 'pc' | 'touch' | null = null;
  private lbDrawTimer = 0;
  private readonly lbDrawMaxTime = 2.0;
  private lbDrawRawPoints: Array<{ x: number; z: number }> = [];
  private lbDrawClippedPoints: Array<{ x: number; z: number }> = [];
  private lbDrawTotalLen = 0;
  private lbDrawMaxLen = 15.0;
  private lbDrawWidth = 1.7;
  private lbDrawLanternCombo = false;
  private lbDrawStartMouseClient = { x: 0, y: 0 };
  private lbDrawMaxDragPx = 0;
  private lbTouchStartGround: { x: number; z: number } | null = null;
  private lbTouchAnchorPlayer: { x: number; z: number } | null = null;
  private lbTouchCurrClient = { x: 0, y: 0 };
  private lastMouseClient = { x: 0, y: 0 };
  private lbIsReadyCheck: () => boolean = () => false;
  private lbPathClipper: (
    startX: number,
    startZ: number,
    rawPoints: Array<{ x: number; z: number }>,
    maxLen: number,
    ownerId: string
  ) => { points: Array<{ x: number; z: number }>; totalLen: number; hitWall: boolean } = (sx, sz, pts) => ({
    points: [{ x: sx, z: sz }, ...pts],
    totalLen: 0,
    hitWall: false,
  });
  private curveSpin = 0.5;
  private prevPadButtons: boolean[] = [];

  // Touch / tablet state
  public isTouchDevice = false;
  private touchControlsVisible = false;
  private touchMode: 'auto' | 'on' | 'off' = 'auto';

  private touchMoveX = 0;
  private touchMoveZ = 0;
  private touchAimX = 0;
  private touchAimZ = 0;
  private touchFiring = false;
  private touchAttackSeenBySim = false;
  private pendingTapAttack = false;
  private oneShotAimX: number | null = null;
  private oneShotAimZ: number | null = null;
  private oneShotAimDist: number | undefined = undefined;
  private oneShotAutoAim = false;
  private preserveFacingOnNextSample = false;

  // Simultaneous multi-touch pointer tracking
  private leftStickPointerId: number | null = null;
  private rightStickPointerId: number | null = null;
  private rightStickMoved = false;
  private leftOrigin = { x: 0, y: 0 };
  private rightOrigin = { x: 0, y: 0 };
  private rightStickDownPos = { x: 0, y: 0 };

  // Drag-to-aim / quick-tap skill button tracking (Q / E / R)
  private skillPointerId: number | null = null;
  private activeSkillAim: AimableSkill | null = null;
  private activeSkillBtn: HTMLButtonElement | null = null;
  private skillOrigin = { x: 0, y: 0 };
  private skillDownPos = { x: 0, y: 0 };
  private skillAimX = 0;
  private skillAimZ = 0;
  private skillMoved = false;

  private canvas: HTMLCanvasElement;
  private onPauseToggle: () => void;
  private onUserGesture: () => void;
  private aimResolver: (ndcX: number, ndcY: number) => { x: number; z: number } | null;
  private autoAimResolver: (action: AimActionKind) => AutoAimTarget | null;

  // Touch UI refs
  private touchLayer: HTMLElement | null = null;
  private leftKnob: HTMLElement | null = null;
  private rightKnob: HTMLElement | null = null;
  private rightBase: HTMLElement | null = null;
  private btnS1: HTMLButtonElement | null = null;
  private btnS2: HTMLButtonElement | null = null;
  private btnUlt: HTMLButtonElement | null = null;
  private btnDash: HTMLButtonElement | null = null;
  private btnRelease: HTMLButtonElement | null = null;
  private btnParry: HTMLButtonElement | null = null;
  private btnSoulShift:HTMLButtonElement|null=null;

  constructor(
    canvas: HTMLCanvasElement,
    aimResolver: (ndcX: number, ndcY: number) => { x: number; z: number } | null,
    onPauseToggle: () => void,
    onUserGesture: () => void,
    autoAimResolver?: (action: AimActionKind) => AutoAimTarget | null
  ) {
    this.canvas = canvas;
    this.aimResolver = aimResolver;
    this.onPauseToggle = onPauseToggle;
    this.onUserGesture = onUserGesture;
    this.autoAimResolver = autoAimResolver ?? (() => null);
    this.isTouchDevice = this.detectTouchDevice();

    this.bindKeyboardAndMouse();
    this.buildTouchControls();
  }

  public setPcAutoAim(enabled: boolean): void {
    this.pcAutoAim = enabled;
  }

  public setLightbearerCallbacks(
    isReady: () => boolean,
    clipper: (
      startX: number,
      startZ: number,
      rawPoints: Array<{ x: number; z: number }>,
      maxLen: number,
      ownerId: string
    ) => { points: Array<{ x: number; z: number }>; totalLen: number; hitWall: boolean }
  ): void {
    this.lbIsReadyCheck = isReady;
    this.lbPathClipper = clipper;
  }

  public getLightbearerDrawHudState(): {
    active: boolean;
    timeLeft: number;
    len: number;
    maxLen: number;
    lanternCombo: boolean;
  } {
    return {
      active: this.lbDrawing,
      timeLeft: Math.max(0, this.lbDrawMaxTime - this.lbDrawTimer),
      len: this.lbDrawTotalLen,
      maxLen: this.lbDrawMaxLen,
      lanternCombo: this.lbDrawLanternCombo,
    };
  }

  private clientToGround(clientX: number, clientY: number): { x: number; z: number } | null {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ndcY = -((clientY - rect.top) / rect.height) * 2 + 1;
    return this.aimResolver(ndcX, ndcY);
  }

  private cancelLightbearerDraw(): void {
    this.lbDrawing = false;
    this.lbDrawSource = null;
    this.lbDrawTimer = 0;
    this.lbDrawRawPoints = [];
    this.lbDrawClippedPoints = [];
    this.lbDrawTotalLen = 0;
    this.lbDrawLanternCombo = false;
    this.lbTouchStartGround = null;
    this.lbTouchAnchorPlayer = null;
  }

  private commitLightbearerDraw(isTouch: boolean): void {
    // Capture final pointer coordinates, even between fixed simulation ticks.
    if (!this.lbDrawing || !this.lbIsReadyCheck()) { this.cancelLightbearerDraw(); return; }
    this.updateLightbearerDraw(this.lbLastPlayer, false);
    if (!this.lbDrawing) return;
    const isShort =
      this.lbDrawTimer < 0.22 &&
      this.lbDrawMaxDragPx < (isTouch ? 18 : 24) &&
      this.lbDrawTotalLen < 1.5;

    if (isShort) {
      this.lbGuidingLightPathQueued = null;
      if (isTouch) {
        const target = this.autoAimResolver('skill2');
        if (target) {
          this.oneShotAimX = target.dirX;
          this.oneShotAimZ = target.dirZ;
          this.oneShotAimDist = target.dist;
          this.oneShotAutoAim = true;
          this.preserveFacingOnNextSample = false;
        } else {
          this.oneShotAimX = null;
          this.oneShotAimZ = null;
          this.oneShotAimDist = undefined;
          this.oneShotAutoAim = false;
          this.preserveFacingOnNextSample = true;
        }
      }
      this.skill2Queued = true;
    } else if (this.lbDrawRawPoints.length > 0) {
      // Keep every corner. Dropping points can cut through cover or shorten bends.
      this.lbGuidingLightPathQueued = this.lbDrawClippedPoints.slice(0, 64).map(pt => ({ x: pt.x, z: pt.z }));
      this.skill2Queued = true;
    } else {
      this.lbGuidingLightPathQueued = null;
      this.skill2Queued = true;
    }
    this.cancelLightbearerDraw();
  }

  private updateLightbearerDraw(player: FighterState | undefined, tick = true): void {
    if (!this.lbDrawing) return;
    if (!player || !player.alive || player.characterId !== 'lightbearer' || !this.lbIsReadyCheck()) {
      if (this.lbDrawSource === 'touch') {
        this.skillPointerId = null; this.activeSkillAim = null; this.skillMoved = false;
        this.activeSkillBtn?.classList.remove('aiming');
        this.activeSkillBtn?.style.setProperty('--aim-x', '0px');
        this.activeSkillBtn?.style.setProperty('--aim-y', '0px');
        this.activeSkillBtn = null;
      }
      this.cancelLightbearerDraw();
      return;
    }

    if (tick) this.lbDrawTimer += 1 / 60;
    const enhanced = player.lbInLastSun || player.imaginationReleased;
    this.lbDrawMaxLen = enhanced ? 22.0 : 15.0;
    this.lbDrawWidth = enhanced ? 1.7 * 1.5 : 1.7;

    if (this.lbDrawSource === 'pc') {
      const dragPx = Math.hypot(
        this.lastMouseClient.x - this.lbDrawStartMouseClient.x,
        this.lastMouseClient.y - this.lbDrawStartMouseClient.y
      );
      this.lbDrawMaxDragPx = Math.max(this.lbDrawMaxDragPx, dragPx);
      if (this.lbDrawTimer >= 0.14 || this.lbDrawMaxDragPx >= 18) {
        const pt = this.aimResolver(this.mouseNdcX, this.mouseNdcY);
        if (pt) {
          const last = this.lbDrawRawPoints[this.lbDrawRawPoints.length - 1];
          if (this.lbDrawRawPoints.length < 63 && (!last || Math.hypot(pt.x - last.x, pt.z - last.z) >= 0.55)) {
            this.lbDrawRawPoints.push({ x: pt.x, z: pt.z });
          }
        }
      }
    } else if (this.lbDrawSource === 'touch') {
      if (!this.lbTouchAnchorPlayer) {
        this.lbTouchAnchorPlayer = { x: player.x, z: player.z };
      }
      if (this.lbDrawTimer >= 0.14 || this.lbDrawMaxDragPx >= 16) {
        const currGround = this.clientToGround(this.lbTouchCurrClient.x, this.lbTouchCurrClient.y);
        if (currGround && this.lbTouchStartGround) {
          const wx = this.lbTouchAnchorPlayer.x + (currGround.x - this.lbTouchStartGround.x) * 1.25;
          const wz = this.lbTouchAnchorPlayer.z + (currGround.z - this.lbTouchStartGround.z) * 1.25;
          const last = this.lbDrawRawPoints[this.lbDrawRawPoints.length - 1];
          if (this.lbDrawRawPoints.length < 63 && (!last || Math.hypot(wx - last.x, wz - last.z) >= 0.55)) {
            this.lbDrawRawPoints.push({ x: wx, z: wz });
          }
        }
      }
    }

    if (this.lbDrawRawPoints.length > 0) {
      const clipped = this.lbPathClipper(
        player.x,
        player.z,
        this.lbDrawRawPoints,
        this.lbDrawMaxLen,
        player.id
      );
      this.lbDrawClippedPoints = clipped.points;
      this.lbDrawTotalLen = clipped.totalLen;
    } else {
      // Before drag starts, preview straight line in aim direction
      const hasAim = Math.hypot(this.lastAimX, this.lastAimZ) > 0.05;
      const dirX = hasAim ? this.lastAimX : player.facingX;
      const dirZ = hasAim ? this.lastAimZ : player.facingZ;
      const clipped = this.lbPathClipper(
        player.x,
        player.z,
        [{ x: player.x + dirX * this.lbDrawMaxLen, z: player.z + dirZ * this.lbDrawMaxLen }],
        this.lbDrawMaxLen,
        player.id
      );
      this.lbDrawClippedPoints = clipped.points;
      this.lbDrawTotalLen = 0;
    }

    // Check lantern synergy highlight for preview
    this.lbDrawLanternCombo = false;
    if (
      player.lbLanternDeployed &&
      !player.lbLanternBroken &&
      !player.lbLanternRecalling &&
      this.lbDrawClippedPoints.length >= 2
    ) {
      const triggerR = this.lbDrawWidth * 0.5 + 1.15;
      for (let i = 1; i < this.lbDrawClippedPoints.length; i++) {
        const a = this.lbDrawClippedPoints[i - 1];
        const b = this.lbDrawClippedPoints[i];
        const abx = b.x - a.x;
        const abz = b.z - a.z;
        const lenSq = abx * abx + abz * abz;
        const t =
          lenSq > 0.0001
            ? Math.max(0, Math.min(1, ((player.lbLanternX - a.x) * abx + (player.lbLanternZ - a.z) * abz) / lenSq))
            : 0;
        const d = Math.hypot(player.lbLanternX - (a.x + abx * t), player.lbLanternZ - (a.z + abz * t));
        if (d <= triggerR) {
          this.lbDrawLanternCombo = true;
          break;
        }
      }
    }

    // Auto-commit at max 2.0s hold
    if (tick && this.lbDrawTimer >= this.lbDrawMaxTime) {
      const wasTouch = this.lbDrawSource === 'touch';
      this.commitLightbearerDraw(wasTouch);
      if (wasTouch) {
        this.skillPointerId = null;
        this.activeSkillAim = null;
        this.skillMoved = false;
        if (this.activeSkillBtn) {
          this.activeSkillBtn.classList.remove('aiming');
          this.activeSkillBtn.style.setProperty('--aim-x', '0px');
          this.activeSkillBtn.style.setProperty('--aim-y', '0px');
          this.activeSkillBtn = null;
        }
      }
    }
  }

  private isPcAutoAimActive(): boolean {
    return this.pcAutoAim || this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
  }

  private detectTouchDevice(): boolean {
    const ua = navigator.userAgent || '';
    const maxTouch = navigator.maxTouchPoints ?? 0;
    const isIPadDesktopUA = /Macintosh/i.test(ua) && maxTouch > 1;
    const isMobileUA = /iPad|iPhone|iPod|Android|Tablet|Mobile/i.test(ua);
    const hasCoarse =
      typeof window.matchMedia === 'function' &&
      (window.matchMedia('(pointer: coarse)').matches || window.matchMedia('(any-pointer: coarse)').matches);
    const hasTouch = 'ontouchstart' in window || maxTouch > 1;
    return isIPadDesktopUA || isMobileUA || hasCoarse || hasTouch;
  }

  public setTouchVisibility(visible: boolean, mode: 'auto' | 'on' | 'off'): void {
    this.touchControlsVisible = visible;
    this.touchMode = mode;
    this.applyTouchVisibility();
  }

  private applyTouchVisibility(): void {
    if (!this.touchLayer) return;
    const show = this.touchControlsVisible && (this.touchMode === 'on' || (this.touchMode === 'auto' && this.isTouchDevice));
    this.touchLayer.style.display = show ? 'block' : 'none';
    document.body.classList.toggle('touch-ui-active', show);
  }

  public isTouchVisible(): boolean {
    return this.touchLayer !== null && this.touchLayer.style.display !== 'none';
  }

  // VOLT must use the action that will actually execute on button release.
  private voltAttackAim(player: FighterState | undefined): AimActionKind {
    return player?.characterId === 'volt' && player.isCharging &&
      player.chargeTimer >= WEAPONS[player.weaponId].combat.chargeTime && player.voltEnergy >= 20
      ? 'charge' : 'normal';
  }

  private voltPcAim(player: FighterState | undefined): AimActionKind | null {
    if (player?.characterId !== 'volt') return null;
    if (this.ultQueued || this.keys.has('KeyR')) return 'ult';
    if (this.skill1Queued || this.keys.has('KeyQ') || player.voltHold > 0) return 'skill1';
    if (this.skill2Queued || this.keys.has('KeyE')) return 'skill2';
    return this.voltAttackAim(player);
  }

  public getAimPreview(player: FighterState | undefined): AimPreviewState {
    if (!player || !player.alive) {
      return { active: false, strong: false, action: 'normal', dirX: 0, dirZ: -1, chargeRatio: 0 };
    }

    if (this.lbDrawing && player.characterId === 'lightbearer') {
      return {
        active: true,
        strong: true,
        action: 'skill2',
        dirX: this.lastAimX || player.facingX,
        dirZ: this.lastAimZ || player.facingZ,
        chargeRatio: Math.min(1, this.lbDrawTimer / this.lbDrawMaxTime),
        lbPathPoints: this.lbDrawClippedPoints,
        lbPathWidth: this.lbDrawWidth,
        lbPathMaxLen: this.lbDrawMaxLen,
        lbPathLen: this.lbDrawTotalLen,
        lbDrawTimeLeft: Math.max(0, this.lbDrawMaxTime - this.lbDrawTimer),
        lbLanternCombo: this.lbDrawLanternCombo,
      };
    }

    const wDef = WEAPONS[player.weaponId];
    const chargeRatio = player.isCharging
      ? Math.max(0, Math.min(1, player.chargeTimer / Math.max(0.1, wDef.combat.chargeTime)))
      : 0;

    if (this.activeSkillAim) {
      if (this.skillMoved && Math.hypot(this.skillAimX, this.skillAimZ) > 0.1) {
        return {
          active: true,
          strong: true,
          action: this.activeSkillAim,
          dirX: this.skillAimX,
          dirZ: this.skillAimZ,
          chargeRatio: 0,
        };
      }
      const target = this.autoAimResolver(this.activeSkillAim);
      return {
        active: true,
        strong: true,
        action: this.activeSkillAim,
        dirX: target ? target.dirX : player.facingX,
        dirZ: target ? target.dirZ : player.facingZ,
        chargeRatio: 0,
        autoAimLocked: target !== null,
        targetX: target?.x,
        targetZ: target?.z,
      };
    }

    if (this.rightStickPointerId !== null) {
      const action: AimActionKind = player.characterId === 'volt' ? this.voltAttackAim(player) : chargeRatio >= 1 ? 'charge' : 'normal';
      if (this.rightStickMoved && Math.hypot(this.touchAimX, this.touchAimZ) > 0.1) {
        return {
          active: true,
          strong: true,
          action,
          dirX: this.touchAimX,
          dirZ: this.touchAimZ,
          chargeRatio,
        };
      }
      const target = this.autoAimResolver(action);
      return {
        active: true,
        strong: true,
        action,
        dirX: target ? target.dirX : player.facingX,
        dirZ: target ? target.dirZ : player.facingZ,
        chargeRatio,
        autoAimLocked: target !== null,
        targetX: target?.x,
        targetZ: target?.z,
      };
    }

    const pcAuto = this.isPcAutoAimActive();
    const voltAction = this.voltPcAim(player);
    if (voltAction && voltAction !== 'normal' && voltAction !== 'charge' && (!this.isTouchDevice || this.hasMouseMoved || pcAuto)) {
      const target = pcAuto ? this.autoAimResolver(voltAction) : null;
      return { active: true, strong: true, action: voltAction,
        dirX: target?.dirX ?? this.lastAimX, dirZ: target?.dirZ ?? this.lastAimZ,
        chargeRatio: 0, autoAimLocked: target !== null, targetX: target?.x, targetZ: target?.z };
    }
    if (this.mouseDown || player.isCharging) {
      const action: AimActionKind = player.characterId === 'volt' ? this.voltAttackAim(player) : chargeRatio >= 1 ? 'charge' : 'normal';
      if (pcAuto) {
        const target = this.autoAimResolver(action);
        if (target) {
          return {
            active: true,
            strong: true,
            action,
            dirX: target.dirX,
            dirZ: target.dirZ,
            chargeRatio,
            autoAimLocked: true,
            targetX: target.x,
            targetZ: target.z,
          };
        }
      }
      return {
        active: true,
        strong: true,
        action,
        dirX: this.lastAimX || player.facingX,
        dirZ: this.lastAimZ || player.facingZ,
        chargeRatio,
      };
    }

    if (!this.isTouchDevice && (this.hasMouseMoved || pcAuto)) {
      if (pcAuto) {
        const target = this.autoAimResolver('normal');
        if (target) {
          return {
            active: true,
            strong: this.keys.has('ShiftLeft') || this.keys.has('ShiftRight'),
            action: 'normal',
            dirX: target.dirX,
            dirZ: target.dirZ,
            chargeRatio: 0,
            autoAimLocked: true,
            targetX: target.x,
            targetZ: target.z,
          };
        }
      }
      return {
        active: true,
        strong: false,
        action: 'normal',
        dirX: this.lastAimX || player.facingX,
        dirZ: this.lastAimZ || player.facingZ,
        chargeRatio: 0,
      };
    }

    return { active: false, strong: false, action: 'normal', dirX: player.facingX, dirZ: player.facingZ, chargeRatio: 0 };
  }

  public updateTouchHUD(player: FighterState | undefined, sim?: BattleSimulation): void {
    if (!player || !this.isTouchVisible()) return;
    const w = WEAPONS[player.weaponId];
    if(this.btnSoulShift){
      const profile=soulverseProfile(player.characterId),mode=profile?SOUL_MODES[profile.mode]:null;
      this.btnSoulShift.hidden=!mode;
      if(mode){
        this.btnSoulShift.style.borderColor='#'+mode.color.toString(16).padStart(6,'0');
        this.btnSoulShift.classList.toggle('on-cd',player.soulShiftCooldown>0);
        const sub=this.btnSoulShift.querySelector('small');
        if(sub)sub.textContent=player.soulShiftTimer>0?'ACTIVE':player.soulShiftCooldown>0?Math.ceil(player.soulShiftCooldown)+'s':sim?.canSoulShift(player)===false?'接近':mode.jp;
      }
    }
    const unknownSep = player.characterId === 'unknown' && player.unknownSeparatedTimer > 0;
    const unknownPos = player.characterId === 'unknown' && player.unknownPossessedTimer > 0;
    const editorNoGlasses = player.characterId === 'editor' && player.editorGlassesLostTimer > 0;
    const isNull = player.characterId === 'null';
    const hasMirrorClone = sim ? sim.findBestMirrorClone(player) !== null : true;

    if (this.rightBase) {
      this.rightBase.style.borderColor = this.rightStickPointerId !== null ? w.color : `${w.color}aa`;
    }

    if (this.btnS1) {
      const locked = unknownSep || editorNoGlasses;
      const starRecast = !!sim?.canRecastAsterOrb(player);
      const feintRecast = !!sim?.canRecastCattiaFeint(player)||starRecast;
      const active = sim ? sim.isSkill1Active(player) : player.skill1PendingCd;
      const ready = sim ? sim.canUseSkill1(player) : !locked && !active && player.skill1Cooldown <= 0;
      this.btnS1.classList.toggle('locked', locked && !feintRecast);
      this.btnS1.classList.toggle('skill-active', active && !feintRecast);
      this.btnS1.classList.toggle('recast-ready', feintRecast);
      this.btnS1.classList.toggle('on-cd', !ready && !active && !feintRecast);
      const sub = this.btnS1.querySelector('small');
      if (sub) {
        if(starRecast)sub.textContent='分裂 / 再発動';
        else if (feintRecast) sub.textContent = `飛びつく ${player.cattiaFeintRecastTimer.toFixed(1)}s`;
        else if (editorNoGlasses) sub.textContent = 'メガネ紛失';
        else if (locked) sub.textContent = '🔒ロック';
        else if (active) sub.textContent = 'ACTIVE';
        else if (player.skill1Cooldown > 0) sub.textContent = `${player.skill1Cooldown.toFixed(1)}s`;
        else if (player.characterId === 'aster' && (player.masteryMask&1)) sub.textContent = '長押しBLASTER';
        else if (player.characterId === 'rei') sub.textContent = `${REI_GAME_APP_DEFS[player.reiActiveApp].icon}${REI_GAME_APP_DEFS[player.reiActiveApp].shortName}`;
        else sub.textContent = w.combat.skill1Name.slice(0, 5);
      }
    }
    if (this.btnS2) {
      const mirrorLocked = player.characterId === 'mirror' && !hasMirrorClone;
      const striderNoWall = player.characterId === 'strider' && !player.striderWallKickReady;
      const drinkerCost = player.drinkerActiveMix ? 2 : 1;
      const drinkerNoStock = player.characterId === 'drinker' && player.drinkerStock < drinkerCost;
      const reiNoItem = player.characterId === 'rei' && player.reiInventory.length === 0;
      const locked = unknownSep || editorNoGlasses || mirrorLocked || striderNoWall || drinkerNoStock || reiNoItem;
      const active = sim ? sim.isSkill2Active(player) : player.skill2PendingCd;
      const ready = sim ? sim.canUseSkill2(player) : !locked && !active && player.skill2Cooldown <= 0;
      const wallKickGlow = player.characterId === 'strider' && ready && player.striderWallKickReady;
      this.btnS2.classList.toggle('locked', locked);
      this.btnS2.classList.toggle('skill-active', active);
      this.btnS2.classList.toggle('recast-ready', wallKickGlow);
      this.btnS2.classList.toggle('on-cd', !ready && !active);
      const sub = this.btnS2.querySelector('small');
      if (sub) {
        if (editorNoGlasses) sub.textContent = 'メガネ紛失';
        else if (unknownSep) sub.textContent = '🔒ロック';
        else if (mirrorLocked) sub.textContent = '鏡像なし';
        else if (reiNoItem) sub.textContent = 'アイテム空';
        else if (drinkerNoStock) sub.textContent = `残${player.drinkerStock}/${drinkerCost}本`;
        else if (player.characterId === 'drinker' && player.drinkerDrinkMotionTimer > 0) sub.textContent = '飲用中…';
        else if (active) sub.textContent = 'ACTIVE';
        else if (player.skill2Cooldown > 0) sub.textContent = `${player.skill2Cooldown.toFixed(1)}s`;
        else if (striderNoWall) sub.textContent = '壁が必要';
        else if (wallKickGlow) sub.textContent = '壁蹴りOK!';
        else if (unknownPos) sub.textContent = '破壊突進';
        else if (player.characterId === 'aster') sub.textContent = player.masteryMask&4?'長押しSLICER':'3連雷撃';
        else if (player.characterId === 'drinker') sub.textContent = `飲む(-${drinkerCost})`;
        else if (player.characterId === 'rei') {
          const item = player.reiInventory[player.reiSelectedItemSlot] ?? player.reiInventory[0];
          sub.textContent = item ? `${REI_INVENTORY_ITEM_DEFS[item].icon}(${player.reiInventory.length}/3)` : '空';
        }
        else sub.textContent = w.combat.skill2Name.slice(0, 5);
      }
    }
    if (this.btnUlt) {
      const locked = unknownSep || editorNoGlasses;
      const striderCharging = player.characterId === 'strider' && player.striderUltCharging;
      const drinkerRiding = player.characterId === 'drinker' && player.drinkerRocketTimer > 0;
      const active = sim ? sim.isUltActive(player) : player.ultPendingCd;
      const ready = sim ? sim.canUseUlt(player) : !locked && !active && player.ultCooldown <= 0 && player.ultGauge >= 100;
      this.btnUlt.classList.toggle('locked', locked);
      this.btnUlt.classList.toggle('skill-active', active || striderCharging);
      this.btnUlt.classList.toggle('recast-ready', drinkerRiding);
      this.btnUlt.classList.toggle('on-cd', !ready && !active && !striderCharging && !drinkerRiding);
      this.btnUlt.classList.toggle('ult-ready', ready || striderCharging || drinkerRiding);
      const sub = this.btnUlt.querySelector('small');
      if (sub) {
        if (editorNoGlasses) sub.textContent = 'メガネ紛失';
        else if (locked) sub.textContent = '🔒ロック';
        else if (drinkerRiding) sub.textContent = `発射! ${player.drinkerRocketTimer.toFixed(1)}s`;
        else if (striderCharging) sub.textContent = `溜め${player.striderUltChargeTimer.toFixed(1)}s`;
        else if (player.characterId === 'strider' && player.striderFullThrottleTimer > 0) sub.textContent = `突進${player.striderFullThrottleTimer.toFixed(1)}s`;
        else if (active) sub.textContent = unknownPos ? `支配${player.unknownPossessedTimer.toFixed(0)}s` : 'ACTIVE';
        else if (player.ultCooldown > 0) sub.textContent = `CD ${player.ultCooldown.toFixed(1)}s`;
        else if (player.characterId === 'strider' && ready) sub.textContent = '長押し!';
        else sub.textContent = ready ? '発動!' : `${Math.floor(player.ultGauge)}%`;
      }
    }
    if (this.btnDash) {
      const bugReturn=player.characterId==='bug'&&player.imaginationReleased&&player.bugAnchorTimer>0&&player.dashTimer<=0;
      this.btnDash.classList.toggle('on-cd', !bugReturn&&player.dashCooldown > 0);
      this.btnDash.classList.toggle('recast-ready',bugReturn);
      const label=this.btnDash.querySelector('span');if(label)label.textContent=bugReturn?'復帰':'回避';
    }
    if (this.btnRelease) {
      const title = this.btnRelease.querySelector('span');
      const sub = this.btnRelease.querySelector('small');
      if (isNull) {
        const onCd = player.releaseCooldown > 0;
        this.btnRelease.classList.toggle('locked', false);
        this.btnRelease.classList.toggle('release-active', false);
        this.btnRelease.classList.toggle('on-cd', onCd);
        this.btnRelease.style.borderColor = '#e2e8f0';
        const formLabel = player.nullForm === 'blade' ? '剣' : player.nullForm === 'shot' ? '弾' : '拳';
        if (title) title.textContent = `転換:${formLabel}`;
        if (sub) sub.textContent = onCd ? `${player.releaseCooldown.toFixed(1)}s` : '空想転換';
      } else {
        const locked = unknownSep || editorNoGlasses;
        const active = player.imaginationReleased;
        const minCost = player.characterId === 'programmer' || player.characterId === 'editor' ? 15 : 30;
        const canActivate = !locked && !active && player.releaseCooldown <= 0 && player.imagination >= minCost;
        this.btnRelease.classList.toggle('locked', locked);
        this.btnRelease.classList.toggle('release-active', active);
        this.btnRelease.classList.toggle('on-cd', !active && !canActivate);
        this.btnRelease.style.borderColor = locked ? '#64748b' : active ? w.color : canActivate ? '#c084fc' : 'rgba(148,163,184,0.35)';
        if (title) title.textContent = locked ? '🔒 解放' : active ? '✦ 解放中' : '✦ 解放';
        if (sub) {
          if (locked) sub.textContent = 'ロック';
          else if (active) sub.textContent = `${player.releaseTimer.toFixed(1)}s`;
          else if (player.releaseCooldown > 0) sub.textContent = `CD ${player.releaseCooldown.toFixed(1)}s`;
          else if (player.imagination < minCost) sub.textContent = `空想${minCost}+`;
          else sub.textContent = '空想解放';
        }
      }
    }
    if (this.btnParry) {
      const active = player.universalParryTimer > 0;
      const onCd = player.universalParryCooldown > 0;
      this.btnParry.classList.toggle('parry-active', active);
      this.btnParry.classList.toggle('on-cd', !active && onCd);
      const sub = this.btnParry.querySelector('small');
      if (sub) {
        sub.textContent = active ? '展開!' : onCd ? `${player.universalParryCooldown.toFixed(1)}s` : 'READY';
      }
    }
  }

  public sampleInput(playerX: number, playerZ: number, fallbackAimX: number, fallbackAimZ: number, player?: FighterState): FighterInput {
    let moveX = 0;
    let moveZ = 0;

    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) moveZ -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) moveZ += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) moveX -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) moveX += 1;

    if (Math.hypot(this.touchMoveX, this.touchMoveZ) > 0.08) {
      moveX = this.touchMoveX;
      moveZ = this.touchMoveZ;
    }

    this.lbLastPlayer = player;
    this.updateLightbearerDraw(player);

    let aimX = fallbackAimX;
    let aimZ = fallbackAimZ;
    let aimTargetDist: number | undefined = undefined;
    let autoAimUsed = false;

    const justEmittedPendingTap = this.pendingTapAttack;
    let attackHeld = this.mouseDown || this.touchFiring;
    if (justEmittedPendingTap) {
      attackHeld = true;
      this.pendingTapAttack = false;
    } else if (this.touchFiring) {
      this.touchAttackSeenBySim = true;
    }

    const resolveMouseAim = (): void => {
      const worldPt = this.aimResolver(this.mouseNdcX, this.mouseNdcY);
      if (worldPt) {
        const dx = worldPt.x - playerX;
        const dz = worldPt.z - playerZ;
        const len = Math.hypot(dx, dz);
        if (len > 0.1) {
          aimX = dx / len;
          aimZ = dz / len;
        }
      }
    };

    if (this.oneShotAimX !== null && this.oneShotAimZ !== null) {
      aimX = this.oneShotAimX;
      aimZ = this.oneShotAimZ;
      aimTargetDist = this.oneShotAimDist;
      autoAimUsed = this.oneShotAutoAim;
      if (!justEmittedPendingTap) {
        this.oneShotAimX = null;
        this.oneShotAimZ = null;
        this.oneShotAimDist = undefined;
        this.oneShotAutoAim = false;
      }
    } else if (this.preserveFacingOnNextSample) {
      // Quick tap with no enemy in range: fire in character's current facing direction
      aimX = fallbackAimX;
      aimZ = fallbackAimZ;
      if (!justEmittedPendingTap) {
        this.preserveFacingOnNextSample = false;
      }
    } else if (this.activeSkillAim && this.skillMoved && Math.hypot(this.skillAimX, this.skillAimZ) > 0.1) {
      aimX = this.skillAimX;
      aimZ = this.skillAimZ;
    } else if (this.rightStickPointerId !== null && this.rightStickMoved && Math.hypot(this.touchAimX, this.touchAimZ) > 0.1) {
      aimX = this.touchAimX;
      aimZ = this.touchAimZ;
    } else if (this.rightStickPointerId !== null || this.activeSkillAim !== null) {
      const target = this.autoAimResolver(this.activeSkillAim ?? this.voltAttackAim(player));
      if (target) {
        aimX = target.dirX;
        aimZ = target.dirZ;
        aimTargetDist = target.dist;
        autoAimUsed = true;
      }
    } else if (!this.isTouchDevice || this.hasMouseMoved || (player?.characterId === 'volt' && this.isPcAutoAimActive())) {
      const pcAuto = this.isPcAutoAimActive();
      const pcAction: AimActionKind = this.voltPcAim(player) ?? (this.ultQueued
        ? 'ult'
        : this.skill1Queued
          ? 'skill1'
          : this.skill2Queued
            ? 'skill2'
            : 'normal');
      const pcTriggering =
        this.mouseDown ||
        this.wasPcAttackHeld ||
        this.skill1Queued ||
        this.skill2Queued ||
        this.ultQueued || (player?.characterId === 'volt' && player.voltHold > 0);
      if (pcAuto && (this.pcAutoAim || pcTriggering || this.keys.has('ShiftLeft') || this.keys.has('ShiftRight'))) {
        const target = this.autoAimResolver(pcAction);
        if (target) {
          aimX = target.dirX;
          aimZ = target.dirZ;
          aimTargetDist = target.dist;
          autoAimUsed = true;
        } else if (this.hasMouseMoved) {
          resolveMouseAim();
        }
      } else if (this.hasMouseMoved) {
        resolveMouseAim();
      }
    } else if (Math.hypot(moveX, moveZ) > 0.15) {
      const mLen = Math.hypot(moveX, moveZ);
      aimX = moveX / mLen;
      aimZ = moveZ / mLen;
    }

    this.wasPcAttackHeld = this.mouseDown;

    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads && pads[0];
    if (pad) {
      if (Math.hypot(pad.axes[0] ?? 0, pad.axes[1] ?? 0) > 0.2) {
        moveX = pad.axes[0];
        moveZ = pad.axes[1];
      }
      if (Math.hypot(pad.axes[2] ?? 0, pad.axes[3] ?? 0) > 0.25) {
        aimX = pad.axes[2];
        aimZ = pad.axes[3];
      }
      if (pad.buttons[7]?.pressed || pad.buttons[0]?.pressed) attackHeld = true;
      const justPressed = (idx: number): boolean => {
        const cur = Boolean(pad.buttons[idx]?.pressed);
        const prev = Boolean(this.prevPadButtons[idx]);
        this.prevPadButtons[idx] = cur;
        return cur && !prev;
      };
      if (justPressed(1)) this.dashQueued = true;
      if (justPressed(4)) this.skill1Queued = true;
      if (justPressed(5)) this.skill2Queued = true;
      if (justPressed(3)) this.ultQueued = true;
      if (justPressed(6)) this.parryQueued = true;
      if (justPressed(2)) this.releaseToggleQueued = true;
    } else if (this.prevPadButtons.length > 0) {
      this.prevPadButtons = [];
    }

    const aLen = Math.hypot(aimX, aimZ);
    if (aLen > 0.05) {
      this.lastAimX = aimX / aLen;
      this.lastAimZ = aimZ / aLen;
    }

    let resolvedClickMenu = this.clickMenuChoiceQueued;
    let resolvedClickTask = this.clickTaskChoiceQueued;
    let resolvedClipboardSlot = this.clickClipboardSelectQueued;
    if (this.clickMenuDigitQueued >= 0 && player && player.characterId === 'click') {
      const d = this.clickMenuDigitQueued;
      if (player.clickTaskTimer > 0 && !resolvedClickTask) {
        const taskOpts: ClickTaskOption[] = ['attack', 'skill', 'dash', 'summon', 'cancel'];
        if (d < taskOpts.length) resolvedClickTask = taskOpts[d];
      } else if (player.clickMenuTimer > 0 && !resolvedClickMenu) {
        if (d === 9) {
          resolvedClickMenu = 'cancel';
        } else {
          const ctxMap: Record<'enemy' | 'self' | 'terrain', ClickMenuOption[]> = {
            enemy: ['drag', 'copy_enemy', 'cut'],
            self: ['undo', 'protect', 'refresh'],
            terrain: ['copy_terrain', 'move_terrain', 'paste_terrain'],
          };
          const list = ctxMap[player.clickMenuContext];
          if (d < list.length) resolvedClickMenu = list[d];
        }
      } else if (resolvedClipboardSlot < 0 && d >= 0 && d < 5) {
        resolvedClipboardSlot = d;
      }
    }

    let resolvedAquariumCreature = this.aquariumCreatureQueued;
    if (this.clickMenuDigitQueued >= 0 && player && player.characterId === 'aquarium' && player.imaginationReleased && !resolvedAquariumCreature) {
      const creatures: AquariumCreatureKind[] = ['goldfish', 'jellyfish', 'octopus', 'shark', 'dolphin', 'ray'];
      if (this.clickMenuDigitQueued < creatures.length) {
        resolvedAquariumCreature = creatures[this.clickMenuDigitQueued];
      }
    }

    let resolvedChemMix = this.chemMixQueued;
    if (this.clickMenuDigitQueued >= 0 && player && player.characterId === 'chemist' && player.chemMenuTimer > 0 && !resolvedChemMix) {
      const reagents: ChemReagentKind[] = ['red', 'blue', 'green'];
      if (this.clickMenuDigitQueued < reagents.length) {
        resolvedChemMix = reagents[this.clickMenuDigitQueued];
      }
    }

    let resolvedMousetrapTrap = this.mousetrapTrapQueued;
    let resolvedMousetrapGimmick = this.mousetrapGimmickQueued;
    if (this.clickMenuDigitQueued >= 0 && player && player.characterId === 'mousetrap' && !resolvedMousetrapTrap) {
      const traps: MousetrapTrapKind[] = ['snare','spring','bomb_box','pitfall','fake_heal','suction','wire','dummy'];
      if (this.clickMenuDigitQueued < traps.length) {
        resolvedMousetrapTrap = traps[this.clickMenuDigitQueued];
      }
    }

    let resolvedSwitchDevice = this.switchDeviceQueued;
    let resolvedSwitchLogicGate = this.switchLogicGateQueued;
    if (this.clickMenuDigitQueued >= 0 && player && player.characterId === 'switch') {
      const devs: SwitchDeviceKind[] = ['bomb', 'spring', 'laser', 'emp', 'sensor', 'timer', 'button'];
      if (!resolvedSwitchDevice && this.clickMenuDigitQueued < devs.length) {
        resolvedSwitchDevice = devs[this.clickMenuDigitQueued];
      }
    }

    let resolvedCardCycle = this.cardCycleFieldQueued;
    if (this.clickMenuDigitQueued >= 0 && player && player.characterId === 'card_maker' && !resolvedCardCycle) {
      if (this.clickMenuDigitQueued < player.cardDeck.length && this.cardSelectIdxQueued < 0) {
        this.cardSelectIdxQueued = this.clickMenuDigitQueued;
      }
    }

    let resolvedDuelHand = this.duelistSelectHandIdxQueued;
    if (this.clickMenuDigitQueued >= 0 && player && player.characterId === 'duelist' && resolvedDuelHand < 0 && this.clickMenuDigitQueued < 5) {
      resolvedDuelHand = this.clickMenuDigitQueued;
    }

    let resolvedDrinkerDrink = this.drinkerSelectDrinkQueued;
    if (this.clickMenuDigitQueued >= 0 && player && player.characterId === 'drinker' && !resolvedDrinkerDrink) {
      const drinks: DrinkKind[] = ['cola', 'soda', 'orange', 'milk', 'grape', 'melon'];
      if (this.clickMenuDigitQueued < drinks.length) {
        resolvedDrinkerDrink = drinks[this.clickMenuDigitQueued];
      }
    }

    let resolvedReiApp = this.reiSelectAppQueued;
    let resolvedReiItemSlot = this.reiSelectItemSlotQueued;
    if (this.clickMenuDigitQueued >= 0 && player && player.characterId === 'rei') {
      if (player.reiInvMenuOpen && resolvedReiItemSlot < 0 && this.clickMenuDigitQueued < 3) {
        resolvedReiItemSlot = this.clickMenuDigitQueued;
      } else if (!resolvedReiApp && this.clickMenuDigitQueued < REI_GAME_APPS.length) {
        resolvedReiApp = REI_GAME_APPS[this.clickMenuDigitQueued];
      }
    }

    const input: FighterInput = {
      moveX,
      moveZ,
      aimX: this.lastAimX,
      aimZ: this.lastAimZ,
      attackHeld,
      dashPressed: this.dashQueued,
      skill1Pressed: this.skill1Queued,
      skill1Held: this.keys.has('KeyQ') || (this.skillPointerId !== null && this.activeSkillAim === 'skill1'),
      skill2Pressed: this.skill2Queued,
      skill2Held: this.keys.has('KeyE') || (this.skillPointerId !== null && this.activeSkillAim === 'skill2'),
      ultPressed: this.ultQueued,
      ultHeld: this.keys.has('KeyR') || (this.skillPointerId !== null && this.activeSkillAim === 'ult'),
      releaseTogglePressed: this.releaseToggleQueued,
      parryPressed: this.parryQueued,
      soulShiftPressed:this.soulShiftQueued,
      switchSlot: this.switchSlotQueued,
      clickMenuChoice: resolvedClickMenu,
      clickTaskChoice: resolvedClickTask,
      clickClipboardSelect: resolvedClipboardSlot,
      clickDesktopApp: this.clickDesktopAppQueued,
      aquariumCreatureChoice: resolvedAquariumCreature,
      constBuildChoice: this.constBuildChoiceQueued,
      chemMixChoice: resolvedChemMix,
      mousetrapTrapChoice: resolvedMousetrapTrap,
      mousetrapGimmickChoice: resolvedMousetrapGimmick,
      switchDeviceChoice: resolvedSwitchDevice,
      switchLogicGateChoice: resolvedSwitchLogicGate,
      switchWirePair: this.switchWirePairQueued,
      cardCycleField: resolvedCardCycle,
      cardDraftPatch: this.cardDraftPatchQueued,
      cardCraftNow: this.cardCraftNowQueued,
      cardLoadSaved: this.cardLoadSavedQueued,
      cardSelectIdx: this.cardSelectIdxQueued,
      duelistSelectHandIdx: resolvedDuelHand,
      duelistFusePressed: this.duelistFuseQueued,
      duelistEvolvePressed: this.duelistEvolveQueued,
      drinkerSelectDrink: resolvedDrinkerDrink,
      drinkerSelectMix: this.drinkerSelectMixQueued,
      drinkerClearMix: this.drinkerClearMixQueued,
      chalkCommitLine: this.chalkCommitLineQueued,
      chalkCommitShape: this.chalkCommitShapeQueued,
      chalkQuickShape: this.chalkQuickShapeQueued,
      chalkSelectSlot: this.chalkSelectSlotQueued,
      chalkInstantSlot: this.chalkInstantSlotQueued,
      chalkUpdateNotebook: this.chalkUpdateNotebookQueued,
      chalkUltCommit: this.chalkUltCommitQueued,
      chalkCancelDraw: this.chalkCancelDrawQueued,
      renSelectTargetId: this.renSelectTargetQueued,
      renSendTargetId: this.renSendTargetQueued,
      renCrosstalkTargetIds: this.renCrosstalkTargetsQueued,
      reiSelectApp: resolvedReiApp,
      reiSelectSubApp: this.reiSelectSubAppQueued,
      reiSelectItemSlot: resolvedReiItemSlot >= 0 ? resolvedReiItemSlot : undefined,
      reiUseItemSlot: this.reiUseItemSlotQueued >= 0 ? this.reiUseItemSlotQueued : undefined,
      reiDiscardItemSlot: this.reiDiscardItemSlotQueued >= 0 ? this.reiDiscardItemSlotQueued : undefined,
      reiPuzzleSwap: this.reiPuzzleSwapQueued,
      reiToggleAppMenu: this.reiToggleAppMenuQueued,
      reiToggleInvMenu: this.reiToggleInvMenuQueued,
      reiCloseMenus: this.reiCloseMenusQueued,
      lightbearerUltChoice:
        this.lightbearerUltChoiceQueued ??
        (player && player.characterId === 'lightbearer' && player.lbUltChoiceOpen && this.clickMenuDigitQueued >= 0
          ? this.clickMenuDigitQueued === 0
            ? 'save_world'
            : this.clickMenuDigitQueued === 1
              ? 'return_home'
              : this.clickMenuDigitQueued === 9
                ? 'cancel'
                : null
          : null),
      lbGuidingLightPath: this.lbGuidingLightPathQueued,
      curveSpin: this.curveSpin,
      aimTargetDist,
      autoAimUsed,
    };

    this.dashQueued = false;
    this.skill1Queued = false;
    this.skill2Queued = false;
    this.ultQueued = false;
    this.releaseToggleQueued = false;
    this.parryQueued = false;
    this.soulShiftQueued=false;
    this.switchSlotQueued = -1;
    this.clickMenuChoiceQueued = null;
    this.clickMenuDigitQueued = -1;
    this.clickTaskChoiceQueued = null;
    this.clickClipboardSelectQueued = -1;
    this.clickDesktopAppQueued = null;
    this.aquariumCreatureQueued = null;
    this.constBuildChoiceQueued = null;
    this.chemMixQueued = null;
    this.mousetrapTrapQueued = null;
    this.mousetrapGimmickQueued = null;
    this.switchDeviceQueued = null;
    this.switchLogicGateQueued = null;
    this.switchWirePairQueued = null;
    this.cardCycleFieldQueued = null;
    this.cardDraftPatchQueued = null;
    this.cardCraftNowQueued = false;
    this.cardLoadSavedQueued = null;
    this.cardSelectIdxQueued = -1;
    this.duelistSelectHandIdxQueued = -1;
    this.duelistFuseQueued = false;
    this.duelistEvolveQueued = false;
    this.drinkerSelectDrinkQueued = null;
    this.drinkerSelectMixQueued = null;
    this.drinkerClearMixQueued = false;
    this.chalkCommitLineQueued = null;
    this.chalkCommitShapeQueued = null;
    this.chalkQuickShapeQueued = null;
    this.chalkSelectSlotQueued = -1;
    this.chalkInstantSlotQueued = -1;
    this.chalkUpdateNotebookQueued = null;
    this.chalkUltCommitQueued = null;
    this.chalkCancelDrawQueued = false;
    this.renSelectTargetQueued = null;
    this.renSendTargetQueued = null;
    this.renCrosstalkTargetsQueued = null;
    this.reiSelectAppQueued = null;
    this.reiSelectSubAppQueued = null;
    this.reiSelectItemSlotQueued = -1;
    this.reiUseItemSlotQueued = -1;
    this.reiDiscardItemSlotQueued = -1;
    this.reiPuzzleSwapQueued = null;
    this.reiToggleAppMenuQueued = false;
    this.reiToggleInvMenuQueued = false;
    this.reiCloseMenusQueued = false;
    this.lightbearerUltChoiceQueued = null;
    this.lbGuidingLightPathQueued = null;

    return input;
  }

  public clearState(): void {
    this.keys.clear();
    this.cancelLightbearerDraw();
    this.lbGuidingLightPathQueued = null;
    this.lbLastPlayer = undefined;
    this.mouseDown = false;
    this.wasPcAttackHeld = false;
    this.touchFiring = false;
    this.touchAttackSeenBySim = false;
    this.pendingTapAttack = false;
    this.touchMoveX = 0;
    this.touchMoveZ = 0;
    this.touchAimX = 0;
    this.touchAimZ = 0;
    this.oneShotAimX = null;
    this.oneShotAimZ = null;
    this.oneShotAimDist = undefined;
    this.oneShotAutoAim = false;
    this.preserveFacingOnNextSample = false;
    this.leftStickPointerId = null;
    this.rightStickPointerId = null;
    this.rightStickMoved = false;
    this.skillPointerId = null;
    this.activeSkillAim = null;
    if (this.activeSkillBtn) {
      this.activeSkillBtn.classList.remove('aiming');
      this.activeSkillBtn.style.setProperty('--aim-x', '0px');
      this.activeSkillBtn.style.setProperty('--aim-y', '0px');
      this.activeSkillBtn = null;
    }
    if (this.leftKnob) this.leftKnob.style.transform = 'translate(0px, 0px)';
    if (this.rightKnob) this.rightKnob.style.transform = 'translate(0px, 0px)';
    this.dashQueued = false;
    this.skill1Queued = false;
    this.skill2Queued = false;
    this.ultQueued = false;
    this.releaseToggleQueued = false;
    this.parryQueued = false;
    this.soulShiftQueued=false;
    this.switchSlotQueued = -1;
    this.clickMenuChoiceQueued = null;
    this.clickMenuDigitQueued = -1;
    this.clickTaskChoiceQueued = null;
    this.clickClipboardSelectQueued = -1;
    this.clickDesktopAppQueued = null;
    this.aquariumCreatureQueued = null;
    this.constBuildChoiceQueued = null;
    this.chemMixQueued = null;
    this.mousetrapTrapQueued = null;
    this.mousetrapGimmickQueued = null;
    this.switchDeviceQueued = null;
    this.switchLogicGateQueued = null;
    this.switchWirePairQueued = null;
    this.cardCycleFieldQueued = null;
    this.cardDraftPatchQueued = null;
    this.cardCraftNowQueued = false;
    this.cardLoadSavedQueued = null;
    this.cardSelectIdxQueued = -1;
    this.duelistSelectHandIdxQueued = -1;
    this.duelistFuseQueued = false;
    this.duelistEvolveQueued = false;
    this.prevPadButtons = [];
  }

  public triggerSwitch(slot: number): void {
    this.switchSlotQueued = slot;
  }

  public triggerReleaseToggle(): void {
    this.releaseToggleQueued = true;
  }

  public triggerParry(): void {
    this.parryQueued = true;
  }

  public triggerClickMenuChoice(choice: ClickMenuOption): void {
    this.clickMenuChoiceQueued = choice;
  }

  public triggerClickTaskChoice(choice: ClickTaskOption): void {
    this.clickTaskChoiceQueued = choice;
  }

  public triggerClickClipboardSelect(slot: number): void {
    this.clickClipboardSelectQueued = slot;
  }

  public triggerClickDesktopApp(app: ClickDesktopAppKind): void {
    this.clickDesktopAppQueued = app;
  }

  public triggerAquariumCreature(creature: AquariumCreatureKind): void {
    this.aquariumCreatureQueued = creature;
  }

  public triggerConstBuildChoice(choice: ConstBuildOption): void {
    this.constBuildChoiceQueued = choice;
  }

  public triggerChemMixChoice(reagent: ChemReagentKind): void {
    this.chemMixQueued = reagent;
  }

  public triggerMousetrapTrap(trap: MousetrapTrapKind): void {
    this.mousetrapTrapQueued = trap;
  }

  public triggerMousetrapGimmick(gimmick: MousetrapGimmickKind): void {
    this.mousetrapGimmickQueued = gimmick;
  }

  public triggerSwitchDevice(device: SwitchDeviceKind): void {
    this.switchDeviceQueued = device;
  }

  public triggerSwitchLogicGate(gate: SwitchLogicGate): void {
    this.switchLogicGateQueued = gate;
  }

  public triggerSwitchWirePair(fromId: string, toId: string): void {
    this.switchWirePairQueued = { fromId, toId };
  }

  public triggerCardCycleField(field: 'method' | 'element' | 'effect' | 'secondaryEffect' | 'trigger'): void {
    this.cardCycleFieldQueued = field;
  }

  public triggerCardDraftPatch(patch: NonNullable<FighterInput['cardDraftPatch']>): void {
    this.cardDraftPatchQueued = { ...(this.cardDraftPatchQueued ?? {}), ...patch };
  }

  public triggerCardCraftNow(): void {
    this.cardCraftNowQueued = true;
  }

  public triggerCardLoadSaved(card: CraftedCardDef): void {
    this.cardLoadSavedQueued = card;
  }

  public triggerCardSelectIdx(idx: number): void {
    this.cardSelectIdxQueued = idx;
  }

  public triggerDuelistHandSelect(idx: number): void {
    this.duelistSelectHandIdxQueued = idx;
  }

  public triggerDuelistFuse(): void {
    this.duelistFuseQueued = true;
  }

  public triggerDuelistEvolve(): void {
    this.duelistEvolveQueued = true;
  }

  public triggerDrinkerSelectDrink(drink: DrinkKind): void {
    this.drinkerSelectDrinkQueued = drink;
  }

  public triggerDrinkerSelectMix(drinkA: DrinkKind, drinkB: DrinkKind): void {
    this.drinkerSelectMixQueued = [drinkA, drinkB];
  }

  public triggerDrinkerClearMix(): void {
    this.drinkerClearMixQueued = true;
  }

  public triggerChalkCommitLine(points: Array<{ x: number; z: number }>): void {
    this.chalkCommitLineQueued = points;
  }

  public triggerChalkCommitShape(spec: {
    shape: ChalkShapeKind;
    x: number;
    z: number;
    radius: number;
    dirX: number;
    dirZ: number;
    isFreehand?: boolean;
    composite?: ChalkCompositeKind | null;
    compositeBaseShape?: ChalkShapeKind | null;
  }): void {
    this.chalkCommitShapeQueued = spec;
  }

  public triggerChalkQuickShape(shape: ChalkShapeKind): void {
    this.chalkQuickShapeQueued = shape;
  }

  public triggerChalkSelectSlot(idx: number): void {
    this.chalkSelectSlotQueued = idx;
  }

  public triggerChalkInstantSlot(idx: number): void {
    this.chalkInstantSlotQueued = idx;
  }

  public triggerChalkUpdateNotebook(entries: ChalkNotebookEntry[]): void {
    this.chalkUpdateNotebookQueued = entries;
  }

  public triggerChalkUltCommit(shapes: ChalkUltQueuedShape[]): void {
    this.chalkUltCommitQueued = shapes;
  }

  public triggerChalkCancelDraw(): void {
    this.chalkCancelDrawQueued = true;
  }

  public triggerRenSelectTarget(targetId: string): void {
    this.renSelectTargetQueued = targetId;
  }

  public triggerRenSend(targetId: string): void {
    this.renSendTargetQueued = targetId;
  }

  public triggerRenCrosstalk(targetIds: string[]): void {
    this.renCrosstalkTargetsQueued = targetIds;
  }

  public triggerReiSelectApp(app: ReiGameApp): void {
    this.reiSelectAppQueued = app;
  }

  public triggerReiSelectSubApp(app: ReiGameApp): void {
    this.reiSelectSubAppQueued = app;
  }

  public triggerReiSelectItemSlot(slot: number): void {
    this.reiSelectItemSlotQueued = slot;
  }

  public triggerReiUseItemSlot(slot: number): void {
    this.reiUseItemSlotQueued = slot;
  }

  public triggerReiDiscardItemSlot(slot: number): void {
    this.reiDiscardItemSlotQueued = slot;
  }

  public triggerReiPuzzleSwap(idxA: number, idxB: number): void {
    this.reiPuzzleSwapQueued = [idxA, idxB];
  }

  public triggerReiToggleAppMenu(): void {
    this.reiToggleAppMenuQueued = true;
  }

  public triggerReiToggleInvMenu(): void {
    this.reiToggleInvMenuQueued = true;
  }

  public triggerReiCloseMenus(): void {
    this.reiCloseMenusQueued = true;
  }

  public triggerLightbearerUltChoice(choice: LightbearerUltChoice): void {
    this.lightbearerUltChoiceQueued = choice;
  }

  private bindKeyboardAndMouse(): void {
    window.addEventListener('keydown', (e) => {
      this.onUserGesture();
      const activeTag = (document.activeElement as HTMLElement | null)?.tagName;
      const typingInField = activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT';
      if (e.code === 'Escape') {
        if (typingInField) {
          (document.activeElement as HTMLElement)?.blur();
          return;
        }
        this.onPauseToggle();
        return;
      }
      if (typingInField) return;
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }
      if (!e.repeat) {
        if (e.code === 'Space') this.dashQueued = true;
        if (e.code === 'KeyQ') this.skill1Queued = true;
        if (e.code === 'KeyE') {
          if (this.lbIsReadyCheck()) {
            this.lbDrawing = true;
            this.lbDrawSource = 'pc';
            this.lbDrawTimer = 0;
            this.lbDrawRawPoints = [];
            this.lbDrawClippedPoints = [];
            this.lbDrawTotalLen = 0;
            this.lbDrawLanternCombo = false;
            this.lbDrawStartMouseClient = { ...this.lastMouseClient };
            this.lbDrawMaxDragPx = 0;
          } else {
            this.skill2Queued = true;
          }
        }
        if (e.code === 'KeyR') this.ultQueued = true;
        if (e.code === 'KeyF') this.releaseToggleQueued = true;
        if(e.code==='KeyG')this.soulShiftQueued=true;
        if (e.code === 'Digit1') {
          this.clickMenuDigitQueued = 0;
          this.constBuildChoiceQueued = 'turret';
          this.chalkSelectSlotQueued = 0;
        }
        if (e.code === 'Digit7') {
          this.clickMenuDigitQueued = 6;
        }
        if(e.code==='Digit8') this.clickMenuDigitQueued=7;
        if (e.code === 'Digit2') {
          this.clickMenuDigitQueued = 1;
          this.constBuildChoiceQueued = 'jumppad';
          this.chalkSelectSlotQueued = 1;
        }
        if (e.code === 'Digit3') {
          this.clickMenuDigitQueued = 2;
          this.constBuildChoiceQueued = 'shelter';
          this.chalkSelectSlotQueued = 2;
        }
        if (e.code === 'Digit4') {
          this.clickMenuDigitQueued = 3;
          this.chalkSelectSlotQueued = 3;
        }
        if (e.code === 'Digit5') {
          this.clickMenuDigitQueued = 4;
          this.chalkSelectSlotQueued = 4;
        }
        if (e.code === 'Digit6') {
          this.clickMenuDigitQueued = 5;
          this.chalkSelectSlotQueued = 5;
        }
        if (e.code === 'KeyX' || e.code === 'Digit0') {
          this.clickMenuDigitQueued = 9;
          this.clickTaskChoiceQueued = 'cancel';
        }
        if (e.code === 'KeyZ') {
          this.curveSpin = Math.max(-1, Math.round((this.curveSpin - 0.25) * 100) / 100);
        }
        if (e.code === 'KeyC') {
          this.curveSpin = Math.min(1, Math.round((this.curveSpin + 0.25) * 100) / 100);
        }
      }
      this.keys.add(e.code);
    });

    this.canvas.addEventListener(
      'wheel',
      (e) => {
        if (Math.abs(e.deltaY) > 2) {
          const delta = e.deltaY > 0 ? 0.2 : -0.2;
          this.curveSpin = Math.max(-1, Math.min(1, Math.round((this.curveSpin + delta) * 100) / 100));
        }
      },
      { passive: true }
    );

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
      if (e.code === 'KeyE' && this.lbDrawing && this.lbDrawSource === 'pc') {
        this.commitLightbearerDraw(false);
      }
    });

    window.addEventListener('blur', () => {
      this.clearState();
    });

    // Dynamically enable touch controls on the first real touch on hybrid devices (e.g. iPad + keyboard)
    window.addEventListener(
      'touchstart',
      () => {
        if (!this.isTouchDevice) {
          this.isTouchDevice = true;
          this.applyTouchVisibility();
        }
      },
      { passive: true }
    );

    this.canvas.addEventListener('mousemove', (e) => {
      this.hasMouseMoved = true;
      this.lastMouseClient = { x: e.clientX, y: e.clientY };
      const rect = this.canvas.getBoundingClientRect();
      this.mouseNdcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouseNdcY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    });

    this.canvas.addEventListener('mousedown', (e) => {
      this.onUserGesture();
      this.lastMouseClient = { x: e.clientX, y: e.clientY };
      const rect = this.canvas.getBoundingClientRect();
      this.mouseNdcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouseNdcY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.hasMouseMoved = true;
      if (e.button === 0) {
        this.mouseDown = true;
      } else if (e.button === 2) {
        e.preventDefault();
        this.parryQueued = true;
      }
    });

    window.addEventListener('mouseup', (e) => {
      if (e.button === 0) this.mouseDown = false;
    });

    // Prevent context menu / pinch zoom / double-tap zoom on iPadOS & iOS Safari
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('gesturestart', (e) => e.preventDefault());
    document.addEventListener('gesturechange', (e) => e.preventDefault());
    document.addEventListener('gestureend', (e) => e.preventDefault());
  }

  private buildTouchControls(): void {
    const layer = document.createElement('div');
    layer.id = 'touch-controls';
    layer.className = 'touch-controls';
    layer.style.display = 'none';
    layer.innerHTML = `
      <div class="stick-zone stick-left" id="tc-left">
        <div class="stick-base"><div class="stick-knob" id="tc-left-knob"></div></div>
        <span class="stick-label">移動</span>
      </div>
      <div class="touch-actions-right">
        <div class="touch-btn-row">
          <button type="button" class="tc-btn tc-btn-release" data-act="release"><span>✦ 解放</span><small>空想解放</small></button>
          <button type="button" class="tc-btn tc-btn-q" data-act="s1"><span>Q</span><small>スキル1</small><i class="tc-aim-dot"></i></button>
          <button type="button" class="tc-btn tc-btn-e" data-act="s2"><span>E</span><small>スキル2</small><i class="tc-aim-dot"></i></button>
          <button type="button" class="tc-btn tc-btn-r" data-act="ult"><span>R</span><small>必殺技</small><i class="tc-aim-dot"></i></button>
        </div>
        <div class="touch-bottom-row">
          <div class="touch-utility-col">
            <button type="button" class="tc-btn tc-btn-shift" data-act="soulShift"><span>魂</span><small>SHIFT</small></button>
            <button type="button" class="tc-btn tc-btn-parry" data-act="parry"><span>パリィ</span><small>READY</small></button>
            <button type="button" class="tc-btn tc-btn-dash" data-act="dash"><span>回避</span><small>DASH</small></button>
          </div>
          <div class="stick-zone stick-right" id="tc-right">
            <div class="stick-base stick-base-atk" id="tc-right-base"><div class="stick-knob stick-knob-atk" id="tc-right-knob"></div></div>
            <span class="stick-label">タップ自動 / ドラッグ照準</span>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(layer);
    this.touchLayer = layer;
    this.leftKnob = layer.querySelector('#tc-left-knob');
    this.rightKnob = layer.querySelector('#tc-right-knob');
    this.rightBase = layer.querySelector('#tc-right-base');
    this.btnS1 = layer.querySelector('.tc-btn-q');
    this.btnS2 = layer.querySelector('.tc-btn-e');
    this.btnUlt = layer.querySelector('.tc-btn-r');
    this.btnDash = layer.querySelector('.tc-btn-dash');
    this.btnRelease = layer.querySelector('.tc-btn-release');
    this.btnParry = layer.querySelector('.tc-btn-parry');
    this.btnSoulShift=layer.querySelector('.tc-btn-shift');

    const leftZone = layer.querySelector('#tc-left') as HTMLElement;
    const rightZone = layer.querySelector('#tc-right') as HTMLElement;
    const maxR = 46;
    const skillMaxR = 40;

    // Prevent iPad Safari scrolling/zooming/selection on touch events inside controls
    const blockTouchScroll = (e: TouchEvent) => {
      e.preventDefault();
    };
    layer.addEventListener('touchstart', blockTouchScroll, { passive: false });
    layer.addEventListener('touchmove', blockTouchScroll, { passive: false });
    layer.addEventListener('contextmenu', (e) => e.preventDefault());

    // Left Movement Stick (Pointer Events for simultaneous multi-touch on iPad + mouse fallback)
    leftZone.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (e.pointerType === 'touch') this.isTouchDevice = true;
      this.onUserGesture();
      if (this.leftStickPointerId !== null) return;
      this.leftStickPointerId = e.pointerId;
      const rect = leftZone.getBoundingClientRect();
      this.leftOrigin = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      this.updateLeftStick(e.clientX, e.clientY, maxR);
    });

    // Right Aim & Attack Stick (drag to aim predictive reticle, release to fire; quick tap auto-aims)
    rightZone.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (e.pointerType === 'touch') this.isTouchDevice = true;
      this.onUserGesture();
      if (this.rightStickPointerId !== null) return;
      this.rightStickPointerId = e.pointerId;
      this.rightStickMoved = false;
      this.touchAttackSeenBySim = false;
      const rect = rightZone.getBoundingClientRect();
      this.rightOrigin = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      this.rightStickDownPos = { x: e.clientX, y: e.clientY };
      this.touchFiring = true;
    });

    // Skill, Release, Parry & Dash buttons
    layer.querySelectorAll<HTMLButtonElement>('.tc-btn').forEach((btn) => {
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (e.pointerType === 'touch') this.isTouchDevice = true;
        this.onUserGesture();
        const act = btn.dataset.act;
        if(act==='soulShift'){this.soulShiftQueued=true;return;}
        if (act === 'dash') {
          this.dashQueued = true;
          return;
        }
        if (act === 'release') {
          if (btn.classList.contains('locked')) return;
          if (btn.classList.contains('on-cd') && !btn.classList.contains('release-active')) return;
          this.releaseToggleQueued = true;
          return;
        }
        if (act === 'parry') {
          this.parryQueued = true;
          return;
        }
        if (act === 's1' && btn.classList.contains('recast-ready')) {
          this.skill1Queued = true;
          return;
        }
        if (act === 'ult' && btn.classList.contains('recast-ready')) {
          this.ultQueued = true;
          return;
        }
        if (this.skillPointerId !== null) return;
        // Block aiming and activation while on cooldown, locked, or currently active (except recast-ready)
        if (
          btn.classList.contains('on-cd') ||
          btn.classList.contains('locked') ||
          (btn.classList.contains('skill-active') && !btn.classList.contains('recast-ready'))
        ) {
          return;
        }
        const mapped: AimableSkill | null =
          act === 's1' ? 'skill1' : act === 's2' ? 'skill2' : act === 'ult' ? 'ult' : null;
        if (!mapped) return;

        this.skillPointerId = e.pointerId;
        this.activeSkillAim = mapped;
        this.activeSkillBtn = btn;
        this.skillMoved = false;
        const rect = btn.getBoundingClientRect();
        this.skillOrigin = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
        this.skillDownPos = { x: e.clientX, y: e.clientY };
        btn.classList.add('aiming');
        if (mapped === 'skill2' && this.lbIsReadyCheck()) {
          this.lbDrawing = true;
          this.lbDrawSource = 'touch';
          this.lbDrawTimer = 0;
          this.lbDrawRawPoints = [];
          this.lbDrawClippedPoints = [];
          this.lbDrawTotalLen = 0;
          this.lbDrawLanternCombo = false;
          this.lbDrawMaxDragPx = 0;
          this.lbTouchAnchorPlayer = null;
          this.lbTouchCurrClient = { x: e.clientX, y: e.clientY };
          this.lbTouchStartGround = this.clientToGround(e.clientX, e.clientY);
        }
      });
    });

    // Global pointermove / pointerup / pointercancel so fast multi-touch drags never drop on iPad
    window.addEventListener('pointermove', (e) => {
      if (e.pointerId === this.leftStickPointerId) {
        e.preventDefault();
        this.updateLeftStick(e.clientX, e.clientY, maxR);
      } else if (e.pointerId === this.rightStickPointerId) {
        e.preventDefault();
        this.updateRightStick(e.clientX, e.clientY, maxR);
      } else if (e.pointerId === this.skillPointerId) {
        e.preventDefault();
        this.updateSkillAim(e.clientX, e.clientY, skillMaxR);
        if (this.lbDrawing && this.lbDrawSource === 'touch') {
          this.lbTouchCurrClient = { x: e.clientX, y: e.clientY };
          this.lbDrawMaxDragPx = Math.max(
            this.lbDrawMaxDragPx,
            Math.hypot(e.clientX - this.skillDownPos.x, e.clientY - this.skillDownPos.y)
          );
        }
      }
    }, { passive: false });

    const finishPointer = (e: PointerEvent, cancelled: boolean) => {
      if (e.pointerId === this.leftStickPointerId) {
        this.leftStickPointerId = null;
        this.touchMoveX = 0;
        this.touchMoveZ = 0;
        if (this.leftKnob) this.leftKnob.style.transform = 'translate(0px, 0px)';
      } else if (e.pointerId === this.rightStickPointerId) {
        this.rightStickPointerId = null;
        if (!cancelled) {
          if (this.rightStickMoved && Math.hypot(this.touchAimX, this.touchAimZ) > 0.1) {
            this.oneShotAimX = this.touchAimX;
            this.oneShotAimZ = this.touchAimZ;
            this.oneShotAimDist = undefined;
            this.oneShotAutoAim = false;
            this.preserveFacingOnNextSample = false;
          } else {
            // Quick tap without drag: auto-aim at nearest valid enemy, or current facing if none in range
            const target = this.autoAimResolver(this.voltAttackAim(this.lbLastPlayer));
            if (target) {
              this.oneShotAimX = target.dirX;
              this.oneShotAimZ = target.dirZ;
              this.oneShotAimDist = target.dist;
              this.oneShotAutoAim = true;
              this.preserveFacingOnNextSample = false;
            } else {
              this.oneShotAimX = null;
              this.oneShotAimZ = null;
              this.oneShotAimDist = undefined;
              this.oneShotAutoAim = false;
              this.preserveFacingOnNextSample = true;
            }
          }
          // Ensure ultra-fast taps that press & release within one simulation frame still fire
          if (!this.touchAttackSeenBySim) {
            this.pendingTapAttack = true;
          }
        }
        this.touchFiring = false;
        this.rightStickMoved = false;
        this.touchAimX = 0;
        this.touchAimZ = 0;
        if (this.rightKnob) this.rightKnob.style.transform = 'translate(0px, 0px)';
      } else if (e.pointerId === this.skillPointerId) {
        const skill = this.activeSkillAim;
        const btnBlocked =
          this.activeSkillBtn !== null &&
          !this.activeSkillBtn.classList.contains('recast-ready') &&
          (this.activeSkillBtn.classList.contains('on-cd') ||
            this.activeSkillBtn.classList.contains('locked') ||
            this.activeSkillBtn.classList.contains('skill-active'));
        if (this.lbDrawing && this.lbDrawSource === 'touch') {
          if (cancelled || btnBlocked) {
            this.cancelLightbearerDraw();
          } else {
            this.lbTouchCurrClient = { x: e.clientX, y: e.clientY };
            this.lbDrawMaxDragPx = Math.max(this.lbDrawMaxDragPx, Math.hypot(e.clientX - this.skillDownPos.x, e.clientY - this.skillDownPos.y));
            this.commitLightbearerDraw(true);
          }
        } else if (!cancelled && skill && !btnBlocked) {
          if (this.skillMoved && Math.hypot(this.skillAimX, this.skillAimZ) > 0.1) {
            this.oneShotAimX = this.skillAimX;
            this.oneShotAimZ = this.skillAimZ;
            this.oneShotAimDist = undefined;
            this.oneShotAutoAim = false;
            this.preserveFacingOnNextSample = false;
          } else {
            // Quick tap on skill button: auto-aim at nearest valid enemy, or current facing if none in range
            const target = this.autoAimResolver(skill);
            if (target) {
              this.oneShotAimX = target.dirX;
              this.oneShotAimZ = target.dirZ;
              this.oneShotAimDist = target.dist;
              this.oneShotAutoAim = true;
              this.preserveFacingOnNextSample = false;
            } else {
              this.oneShotAimX = null;
              this.oneShotAimZ = null;
              this.oneShotAimDist = undefined;
              this.oneShotAutoAim = false;
              this.preserveFacingOnNextSample = true;
            }
          }
          if (skill === 'skill1') this.skill1Queued = true;
          else if (skill === 'skill2') this.skill2Queued = true;
          else if (skill === 'ult') this.ultQueued = true;
        }
        this.skillPointerId = null;
        this.activeSkillAim = null;
        this.skillMoved = false;
        if (this.activeSkillBtn) {
          this.activeSkillBtn.classList.remove('aiming');
          this.activeSkillBtn.style.setProperty('--aim-x', '0px');
          this.activeSkillBtn.style.setProperty('--aim-y', '0px');
          this.activeSkillBtn = null;
        }
      }
    };

    window.addEventListener('pointerup', (e) => finishPointer(e, false));
    window.addEventListener('pointercancel', (e) => finishPointer(e, true));
  }

  private updateLeftStick(cx: number, cy: number, maxR: number): void {
    const dx = cx - this.leftOrigin.x;
    const dy = cy - this.leftOrigin.y;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxR);
    const ang = Math.atan2(dy, dx);
    const ox = Math.cos(ang) * clamped;
    const oy = Math.sin(ang) * clamped;
    this.touchMoveX = ox / maxR;
    this.touchMoveZ = oy / maxR;
    if (this.leftKnob) this.leftKnob.style.transform = `translate(${ox}px, ${oy}px)`;
  }

  private updateRightStick(cx: number, cy: number, maxR: number): void {
    const dragDx = cx - this.rightStickDownPos.x;
    const dragDy = cy - this.rightStickDownPos.y;
    const dragDist = Math.hypot(dragDx, dragDy);
    if (dragDist > TOUCH_DRAG_THRESHOLD_PX) {
      this.rightStickMoved = true;
    }
    if (!this.rightStickMoved) return;

    const dx = cx - this.rightStickDownPos.x;
    const dy = cy - this.rightStickDownPos.y;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxR);
    const ang = Math.atan2(dy, dx);
    const ox = Math.cos(ang) * clamped;
    const oy = Math.sin(ang) * clamped;
    this.touchAimX = Math.cos(ang);
    this.touchAimZ = Math.sin(ang);
    if (this.rightKnob) this.rightKnob.style.transform = `translate(${ox}px, ${oy}px)`;
  }

  private updateSkillAim(cx: number, cy: number, maxR: number): void {
    const dragDx = cx - this.skillDownPos.x;
    const dragDy = cy - this.skillDownPos.y;
    const dragDist = Math.hypot(dragDx, dragDy);
    if (dragDist > TOUCH_DRAG_THRESHOLD_PX) {
      this.skillMoved = true;
    }
    if (!this.skillMoved) return;

    const clamped = Math.min(dragDist, maxR);
    const ang = Math.atan2(dragDy, dragDx);
    const ox = Math.cos(ang) * clamped;
    const oy = Math.sin(ang) * clamped;
    this.skillAimX = Math.cos(ang);
    this.skillAimZ = Math.sin(ang);
    if (this.activeSkillBtn) {
      this.activeSkillBtn.style.setProperty('--aim-x', `${ox * 0.55}px`);
      this.activeSkillBtn.style.setProperty('--aim-y', `${oy * 0.55}px`);
    }
  }
}
