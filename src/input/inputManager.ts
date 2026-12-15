import { FighterInput } from '../types';

export interface TouchControlState {
  moveX: number;
  moveZ: number;
  normalAiming: boolean;
  normalDx: number;
  normalDz: number;
  normalDistRatio: number;
  normalFireQueued: boolean;
  normalAutoAim: boolean;
  superAiming: boolean;
  superDx: number;
  superDz: number;
  superDistRatio: number;
  superFireQueued: boolean;
  superAutoAim: boolean;
  specialQueued: boolean;
  releaseQueued: boolean;
}

const INPUT_BUFFER_SEC = 0.14; // 140ms buffer so short taps are never dropped at 30Hz

export class InputManager {
  private keys = new Set<string>();
  private mouseNdcX = 0;
  private mouseNdcY = 0;
  private leftDown = false;
  private rightDown = false;

  // Input buffers (countdown timers in seconds)
  private bufNormal = 0;
  private bufSuper = 0;
  private bufSpecial = 0;
  private bufRelease = 0;

  private onPause?: () => void;
  private onFirstGesture?: () => void;
  private onResetTouch?: () => void;
  private canvas: HTMLCanvasElement;

  public touch: TouchControlState = {
    moveX: 0,
    moveZ: 0,
    normalAiming: false,
    normalDx: 1,
    normalDz: 0,
    normalDistRatio: 0.7,
    normalFireQueued: false,
    normalAutoAim: false,
    superAiming: false,
    superDx: 1,
    superDz: 0,
    superDistRatio: 0.7,
    superFireQueued: false,
    superAutoAim: false,
    specialQueued: false,
    releaseQueued: false,
  };

  public isCoarsePointer = false;
  private active = false;
  private lastTouchEndMs = 0;

  constructor(canvas: HTMLCanvasElement, onPause?: () => void, onFirstGesture?: () => void) {
    this.canvas = canvas;
    this.onPause = onPause;
    this.onFirstGesture = onFirstGesture;
    this.isCoarsePointer =
      (typeof window !== 'undefined' && Boolean(window.matchMedia?.('(pointer: coarse)').matches)) ||
      (typeof navigator !== 'undefined' && (navigator.maxTouchPoints ?? 0) > 1) ||
      (typeof window !== 'undefined' && 'ontouchstart' in window);
    this.bindEvents();
  }

  public setResetTouchHandler(fn: (() => void) | undefined): void {
    this.onResetTouch = fn;
  }

  public setActive(v: boolean): void {
    this.active = v;
    if (!v) {
      this.resetAllInputs();
    }
  }

  public resetAllInputs(): void {
    this.keys.clear();
    this.leftDown = false;
    this.rightDown = false;
    this.bufNormal = 0;
    this.bufSuper = 0;
    this.bufSpecial = 0;
    this.bufRelease = 0;
    this.touch.moveX = 0;
    this.touch.moveZ = 0;
    this.touch.normalAiming = false;
    this.touch.superAiming = false;
    this.touch.normalFireQueued = false;
    this.touch.normalAutoAim = false;
    this.touch.superFireQueued = false;
    this.touch.superAutoAim = false;
    this.touch.specialQueued = false;
    this.touch.releaseQueued = false;
    this.onResetTouch?.();
  }

  public tickBuffers(dt: number): void {
    if (this.bufNormal > 0) this.bufNormal = Math.max(0, this.bufNormal - dt);
    if (this.bufSuper > 0) this.bufSuper = Math.max(0, this.bufSuper - dt);
    if (this.bufSpecial > 0) this.bufSpecial = Math.max(0, this.bufSpecial - dt);
    if (this.bufRelease > 0) this.bufRelease = Math.max(0, this.bufRelease - dt);
  }

  private bindEvents(): void {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('mousemove', this.handleMouseMove);
    this.canvas.addEventListener('mousedown', this.handleMouseDown);
    window.addEventListener('mouseup', this.handleMouseUp);

    // Prevent stuck inputs on tab switch, focus loss, or iPad orientation rotation
    window.addEventListener('blur', this.handleBlur);
    window.addEventListener('orientationchange', this.handleBlur);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.resetAllInputs();
    });

    // Prevent iPad/Safari double-tap zoom, pinch zoom, context menu, and image dragging
    document.addEventListener('contextmenu', (e) => {
      if (this.active) e.preventDefault();
    });
    document.addEventListener('dragstart', (e) => e.preventDefault());
    document.addEventListener('selectstart', (e) => {
      if (this.active) e.preventDefault();
    });
    document.addEventListener('gesturestart', (e) => e.preventDefault(), { passive: false });
    document.addEventListener('gesturechange', (e) => e.preventDefault(), { passive: false });
    document.addEventListener('gestureend', (e) => e.preventDefault(), { passive: false });
    document.addEventListener(
      'touchmove',
      (e) => {
        if (e.touches.length > 1 || this.active) {
          const target = e.target as HTMLElement | null;
          if (!target?.closest('.ma-modal-body')) {
            e.preventDefault();
          }
        }
      },
      { passive: false }
    );
    document.addEventListener(
      'touchend',
      (e) => {
        if (!this.active) return;
        const now = performance.now();
        if (now - this.lastTouchEndMs < 320) {
          e.preventDefault();
        }
        this.lastTouchEndMs = now;
      },
      { passive: false }
    );

    window.addEventListener('pointerdown', () => this.onFirstGesture?.(), { passive: true });
    window.addEventListener(
      'touchstart',
      () => {
        this.isCoarsePointer = true;
        this.onFirstGesture?.();
      },
      { passive: true }
    );
  }

  private handleBlur = (): void => {
    this.resetAllInputs();
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    this.onFirstGesture?.();
    const code = e.code;
    if (code === 'Escape') {
      if (this.active) this.onPause?.();
      return;
    }
    if (!this.active) return;
    this.keys.add(code);
    if (code === 'KeyQ') this.bufSpecial = INPUT_BUFFER_SEC;
    if (code === 'KeyE') this.bufRelease = INPUT_BUFFER_SEC;
    if (code === 'Space') {
      e.preventDefault();
      this.bufSuper = INPUT_BUFFER_SEC;
    }
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
  };

  private handleMouseMove = (e: MouseEvent): void => {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    this.mouseNdcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouseNdcY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  };

  private handleMouseDown = (e: MouseEvent): void => {
    this.onFirstGesture?.();
    if (!this.active) return;
    this.handleMouseMove(e);
    if (e.button === 0) {
      this.leftDown = true;
      this.bufNormal = INPUT_BUFFER_SEC;
    } else if (e.button === 2) {
      this.rightDown = true;
      this.bufSuper = INPUT_BUFFER_SEC;
    }
  };

  private handleMouseUp = (e: MouseEvent): void => {
    if (e.button === 0) this.leftDown = false;
    if (e.button === 2) this.rightDown = false;
  };

  public getMouseNdc(): { x: number; y: number } {
    return { x: this.mouseNdcX, y: this.mouseNdcY };
  }

  public sampleInput(
    mouseWorldDirX: number,
    mouseWorldDirZ: number,
    mouseWorldDist: number,
    autoAimDir: { x: number; z: number; dist: number } | null,
    weaponRange: number,
    superRange: number
  ): FighterInput {
    // Keyboard movement (aligned with angled top-down camera looking toward -Z)
    let moveX = 0;
    let moveZ = 0;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) moveX -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) moveX += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) moveZ -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) moveZ += 1;

    // Touch move joystick override
    if (Math.hypot(this.touch.moveX, this.touch.moveZ) > 0.08) {
      moveX = this.touch.moveX;
      moveZ = this.touch.moveZ;
    }

    // Hardware gamepad support
    const gp = navigator.getGamepads?.()?.[0];
    let gpFireNormal = false;
    let gpFireSuper = false;
    let gpSpecial = false;
    let gpRelease = false;
    if (gp) {
      if (Math.abs(gp.axes[0] ?? 0) > 0.18 || Math.abs(gp.axes[1] ?? 0) > 0.18) {
        moveX = gp.axes[0];
        moveZ = gp.axes[1];
      }
      if (gp.buttons[7]?.pressed || gp.buttons[0]?.pressed) gpFireNormal = true;
      if (gp.buttons[6]?.pressed || gp.buttons[1]?.pressed) gpFireSuper = true;
      if (gp.buttons[2]?.pressed) gpSpecial = true;
      if (gp.buttons[3]?.pressed) gpRelease = true;
    }

    const mlen = Math.hypot(moveX, moveZ);
    if (mlen > 1) {
      moveX /= mlen;
      moveZ /= mlen;
    }

    // Aim direction
    let aimX = mouseWorldDirX;
    let aimZ = mouseWorldDirZ;
    let aimDist = mouseWorldDist;
    let aimingNormal = !this.isCoarsePointer;
    let aimingSuper = this.rightDown;

    let fireNormal = this.bufNormal > 0 || this.leftDown || gpFireNormal;
    let fireSuper = this.bufSuper > 0 || gpFireSuper;
    let fireSpecial = this.bufSpecial > 0 || this.touch.specialQueued || gpSpecial;
    let triggerRelease = this.bufRelease > 0 || this.touch.releaseQueued || gpRelease;

    // Touch attack / super joysticks
    if (this.touch.superAiming || this.touch.superFireQueued) {
      aimingSuper = this.touch.superAiming;
      aimingNormal = false;
      if (this.touch.superAutoAim && autoAimDir) {
        aimX = autoAimDir.x;
        aimZ = autoAimDir.z;
        aimDist = autoAimDir.dist;
      } else {
        aimX = this.touch.superDx;
        aimZ = this.touch.superDz;
        aimDist = Math.max(2.0, this.touch.superDistRatio * superRange);
      }
      if (this.touch.superFireQueued) fireSuper = true;
    } else if (this.touch.normalAiming || this.touch.normalFireQueued) {
      aimingNormal = this.touch.normalAiming;
      if (this.touch.normalAutoAim && autoAimDir) {
        aimX = autoAimDir.x;
        aimZ = autoAimDir.z;
        aimDist = autoAimDir.dist;
      } else {
        aimX = this.touch.normalDx;
        aimZ = this.touch.normalDz;
        aimDist = Math.max(2.0, this.touch.normalDistRatio * weaponRange);
      }
      if (this.touch.normalFireQueued) fireNormal = true;
    } else if (this.isCoarsePointer && autoAimDir) {
      aimX = autoAimDir.x;
      aimZ = autoAimDir.z;
      aimDist = autoAimDir.dist;
      aimingNormal = false;
    }

    // Consume buffered one-shot triggers once delivered to a 30Hz sim tick
    if (fireNormal) this.bufNormal = 0;
    if (fireSuper) this.bufSuper = 0;
    if (fireSpecial) this.bufSpecial = 0;
    if (triggerRelease) this.bufRelease = 0;
    this.touch.normalFireQueued = false;
    this.touch.normalAutoAim = false;
    this.touch.superFireQueued = false;
    this.touch.superAutoAim = false;
    this.touch.specialQueued = false;
    this.touch.releaseQueued = false;

    return {
      moveX,
      moveZ,
      aimX,
      aimZ,
      aimDist,
      aimingNormal,
      aimingSuper,
      fireNormal,
      fireSuper,
      fireSpecial,
      triggerRelease,
    };
  }
}
