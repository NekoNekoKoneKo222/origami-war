export class InputManager {
    keys = new Set();
    mouseNdcX = 0;
    mouseNdcY = 0;
    leftDown = false;
    rightDown = false;
    queuedNormal = false;
    queuedSuper = false;
    queuedSpecial = false;
    queuedRelease = false;
    onPause;
    onFirstGesture;
    canvas;
    touch = {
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
    isCoarsePointer = false;
    active = false;
    constructor(canvas, onPause, onFirstGesture) {
        this.canvas = canvas;
        this.onPause = onPause;
        this.onFirstGesture = onFirstGesture;
        this.isCoarsePointer =
            (typeof window !== 'undefined' && Boolean(window.matchMedia?.('(pointer: coarse)').matches)) ||
                (typeof navigator !== 'undefined' && (navigator.maxTouchPoints ?? 0) > 1) ||
                (typeof window !== 'undefined' && 'ontouchstart' in window);
        this.bindEvents();
    }
    setActive(v) {
        this.active = v;
        if (!v) {
            this.keys.clear();
            this.leftDown = false;
            this.rightDown = false;
            this.queuedNormal = false;
            this.queuedSuper = false;
            this.queuedSpecial = false;
            this.queuedRelease = false;
            this.touch.moveX = 0;
            this.touch.moveZ = 0;
            this.touch.normalAiming = false;
            this.touch.superAiming = false;
        }
    }
    bindEvents() {
        window.addEventListener('keydown', this.handleKeyDown);
        window.addEventListener('keyup', this.handleKeyUp);
        window.addEventListener('mousemove', this.handleMouseMove);
        this.canvas.addEventListener('mousedown', this.handleMouseDown);
        window.addEventListener('mouseup', this.handleMouseUp);
        this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
        // Prevent iPad/Safari pinch-zoom and double-tap zoom
        document.addEventListener('gesturestart', (e) => e.preventDefault(), { passive: false });
        document.addEventListener('gesturechange', (e) => e.preventDefault(), { passive: false });
        document.addEventListener('touchmove', (e) => {
            if (e.touches.length > 1)
                e.preventDefault();
        }, { passive: false });
        window.addEventListener('pointerdown', () => this.onFirstGesture?.(), { passive: true });
        window.addEventListener('touchstart', () => {
            this.isCoarsePointer = true;
            this.onFirstGesture?.();
        }, { passive: true });
    }
    handleKeyDown = (e) => {
        this.onFirstGesture?.();
        const code = e.code;
        if (code === 'Escape') {
            if (this.active)
                this.onPause?.();
            return;
        }
        if (!this.active)
            return;
        this.keys.add(code);
        if (code === 'KeyQ')
            this.queuedSpecial = true;
        if (code === 'KeyE')
            this.queuedRelease = true;
        if (code === 'Space')
            this.queuedSuper = true;
    };
    handleKeyUp = (e) => {
        this.keys.delete(e.code);
    };
    handleMouseMove = (e) => {
        const rect = this.canvas.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0)
            return;
        this.mouseNdcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        this.mouseNdcY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };
    handleMouseDown = (e) => {
        this.onFirstGesture?.();
        if (!this.active)
            return;
        this.handleMouseMove(e);
        if (e.button === 0) {
            this.leftDown = true;
            this.queuedNormal = true;
        }
        else if (e.button === 2) {
            this.rightDown = true;
            this.queuedSuper = true;
        }
    };
    handleMouseUp = (e) => {
        if (e.button === 0)
            this.leftDown = false;
        if (e.button === 2)
            this.rightDown = false;
    };
    getMouseNdc() {
        return { x: this.mouseNdcX, y: this.mouseNdcY };
    }
    sampleInput(mouseWorldDirX, mouseWorldDirZ, mouseWorldDist, autoAimDir, weaponRange, superRange) {
        // Keyboard movement (aligned with angled top-down camera looking toward -Z)
        let moveX = 0;
        let moveZ = 0;
        if (this.keys.has('KeyA') || this.keys.has('ArrowLeft'))
            moveX -= 1;
        if (this.keys.has('KeyD') || this.keys.has('ArrowRight'))
            moveX += 1;
        if (this.keys.has('KeyW') || this.keys.has('ArrowUp'))
            moveZ -= 1;
        if (this.keys.has('KeyS') || this.keys.has('ArrowDown'))
            moveZ += 1;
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
            if (gp.buttons[7]?.pressed || gp.buttons[0]?.pressed)
                gpFireNormal = true;
            if (gp.buttons[6]?.pressed || gp.buttons[1]?.pressed)
                gpFireSuper = true;
            if (gp.buttons[2]?.pressed)
                gpSpecial = true;
            if (gp.buttons[3]?.pressed)
                gpRelease = true;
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
        let fireNormal = this.queuedNormal || this.leftDown || gpFireNormal;
        let fireSuper = this.queuedSuper || gpFireSuper;
        let fireSpecial = this.queuedSpecial || this.touch.specialQueued || gpSpecial;
        let triggerRelease = this.queuedRelease || this.touch.releaseQueued || gpRelease;
        // Touch attack / super joysticks
        if (this.touch.superAiming || this.touch.superFireQueued) {
            aimingSuper = this.touch.superAiming;
            aimingNormal = false;
            if (this.touch.superAutoAim && autoAimDir) {
                aimX = autoAimDir.x;
                aimZ = autoAimDir.z;
                aimDist = autoAimDir.dist;
            }
            else {
                aimX = this.touch.superDx;
                aimZ = this.touch.superDz;
                aimDist = Math.max(2.5, this.touch.superDistRatio * superRange);
            }
            if (this.touch.superFireQueued)
                fireSuper = true;
        }
        else if (this.touch.normalAiming || this.touch.normalFireQueued) {
            aimingNormal = this.touch.normalAiming;
            if (this.touch.normalAutoAim && autoAimDir) {
                aimX = autoAimDir.x;
                aimZ = autoAimDir.z;
                aimDist = autoAimDir.dist;
            }
            else {
                aimX = this.touch.normalDx;
                aimZ = this.touch.normalDz;
                aimDist = Math.max(2.5, this.touch.normalDistRatio * weaponRange);
            }
            if (this.touch.normalFireQueued)
                fireNormal = true;
        }
        else if (this.isCoarsePointer && autoAimDir) {
            aimX = autoAimDir.x;
            aimZ = autoAimDir.z;
            aimDist = autoAimDir.dist;
            aimingNormal = false;
        }
        // Clear one-shot queues
        this.queuedNormal = false;
        this.queuedSuper = false;
        this.queuedSpecial = false;
        this.queuedRelease = false;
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
