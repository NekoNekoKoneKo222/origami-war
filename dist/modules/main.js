import * as THREE from 'three';
import { WEAPONS } from './data/weapons.js';
import { MODES } from './data/modes.js';
import { addMasteryXp, DEFAULT_SAVE, loadSaveData, persistSaveData, registerAutoSave, } from './platform.js';
import { SoundEngine } from './audio/soundEngine.js';
import { InputManager } from './input/inputManager.js';
import { SceneRenderer } from './render/sceneRenderer.js';
import { CombatSim } from './sim/combatSim.js';
import { UiManager } from './ui/uiManager.js';
import { MatchTransport } from './net/networkAdapter.js';
class MythicArmsApp {
    canvas;
    uiRoot;
    sound = new SoundEngine();
    renderer;
    input;
    transport = new MatchTransport();
    ui;
    save = structuredClone(DEFAULT_SAVE);
    sim = null;
    lastMatchConfig = null;
    screen = 'title';
    paused = false;
    onlineYou = null;
    onlineReady = false;
    onlineTargets = new Map();
    timer = new THREE.Timer();
    simAccum = 0;
    renderAccum = 0;
    hudTimer = 0;
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.uiRoot = document.getElementById('ui-root');
        this.renderer = new SceneRenderer(this.canvas);
        this.input = new InputManager(this.canvas, () => this.togglePause(), () => this.sound.unlock());
        this.ui = new UiManager(this.uiRoot, this.transport, {
            onStartMatch: (cfg) => this.startMatch(cfg),
            onUnlockWeapon: (id) => this.unlockWeapon(id),
            onSelectWeapon: (id) => this.selectWeapon(id),
            onSelectSkin: (id, skin) => this.selectSkin(id, skin),
            onSelectMode: (id) => this.selectMode(id),
            onSelectMap: (id) => this.selectMap(id),
            onUpdateSettings: (patch) => this.updateSettings(patch),
            onPauseToggle: () => this.togglePause(),
            onReturnTitle: () => this.returnToTitle(),
            onRematch: () => {
                if (this.onlineYou)
                    this.returnToTitle();
                else if (this.lastMatchConfig)
                    this.startMatch(this.lastMatchConfig);
            },
            onSwitchTrainingWeapon: (id) => {
                if (this.sim && this.sim.modeId === 'training') {
                    const p = this.sim.getPlayer();
                    const w = WEAPONS[id];
                    p.weaponId = id;
                    p.maxHp = w.maxHp;
                    p.hp = w.maxHp;
                    p.shield = 0;
                    p.maxAmmo = w.maxAmmo;
                    p.ammo = w.maxAmmo;
                    p.reloadTimer = 0;
                    p.formState = 0;
                    p.pendingMeleeHits = [];
                    this.updateWindowState();
                }
            },
            onChargeTrainingGauges: () => {
                if (this.sim && this.sim.modeId === 'training') {
                    const p = this.sim.getPlayer();
                    p.superGauge = 100;
                    p.resonanceGauge = 100;
                    p.specialCooldown = 0;
                    p.ammo = p.maxAmmo;
                }
            },
            onUiClick: () => this.sound.play('ui_click'),
        });
        this.transport.onStart = (cfg, you) => { if (this.onlineYou === you && this.screen !== 'title')
            return; this.onlineYou = you; this.onlineReady = false; this.onlineTargets.clear(); this.startMatch(cfg, true); };
        this.transport.onState = (state) => this.applyOnlineState(state);
        window.addEventListener('resize', () => this.renderer.resize());
        // Boot immediately with default save, then hydrate async without blocking!
        this.applySettings();
        this.ui.showTitle(this.save);
        this.registerWindowHandle();
        this.hydrateSave();
        requestAnimationFrame(this.loop);
    }
    async hydrateSave() {
        const loaded = await loadSaveData();
        this.save = loaded;
        this.applySettings();
        if (this.screen === 'title' && !this.transport.room) {
            this.ui.showTitle(this.save);
        }
        registerAutoSave(() => this.save);
    }
    applySettings() {
        const s = this.save.settings;
        this.renderer.setQuality(s.quality);
        this.sound.setVolumes(s.bgmVolume, s.sfxVolume, s.muted);
    }
    unlockWeapon(id) {
        const cost = WEAPONS[id].unlockCost;
        if (this.save.unlockedWeapons.includes(id))
            return;
        if (this.save.shards < cost)
            return;
        this.save.shards -= cost;
        this.save.unlockedWeapons.push(id);
        this.save.selectedWeapon = id;
        this.ui.setSave(this.save);
        persistSaveData(this.save);
    }
    selectWeapon(id) {
        if (!this.save.unlockedWeapons.includes(id))
            return;
        this.save.selectedWeapon = id;
        this.ui.setSave(this.save);
        persistSaveData(this.save);
    }
    selectSkin(id, skin) {
        this.save.mastery[id].selectedSkin = skin;
        this.ui.setSave(this.save);
        persistSaveData(this.save);
    }
    selectMode(id) {
        this.save.selectedMode = id;
        this.ui.setSave(this.save);
        persistSaveData(this.save);
    }
    selectMap(id) {
        this.save.selectedMap = id;
        this.ui.setSave(this.save);
        persistSaveData(this.save);
    }
    updateSettings(patch) {
        this.save.settings = { ...this.save.settings, ...patch };
        this.applySettings();
        this.ui.setSave(this.save);
        persistSaveData(this.save);
    }
    startMatch(cfg, online = false) {
        if (!online) {
            this.onlineYou = null;
            this.onlineReady = false;
            void this.transport.leave();
        }
        this.sound.unlock();
        this.lastMatchConfig = cfg;
        this.screen = 'playing';
        this.paused = false;
        this.simAccum = 0;
        const skin = this.save.mastery[cfg.playerWeapon]?.selectedSkin ?? 'default';
        this.sim = new CombatSim(cfg, skin, (kind, weapon) => this.sound.play(kind, weapon));
        this.renderer.buildArenaForMap(cfg.mapId, this.sim);
        if (online)
            this.sim.online = true;
        this.input.setActive(true);
        this.ui.showPlaying(this.save, this.input);
        this.updateWindowState();
    }
    togglePause() {
        if (this.screen !== 'playing')
            return;
        this.paused = !this.paused;
        // Online simulation continues on server; input timeout releases controls.
        this.input.setActive(!this.paused);
        if (this.paused)
            this.ui.showPaused();
        else
            this.ui.hidePaused();
    }
    returnToTitle() {
        void this.transport.leave();
        this.onlineYou = null;
        this.onlineReady = false;
        this.screen = 'title';
        this.paused = false;
        this.sim = null;
        this.input.setActive(false);
        this.ui.showTitle(this.save);
        this.updateWindowState();
    }
    handleMatchFinished() {
        if (!this.sim || !this.sim.result)
            return;
        const res = this.sim.result;
        this.screen = 'gameover';
        this.input.setActive(false);
        // Award shards & mastery XP
        this.save.shards += res.shardsEarned;
        this.save.records.matches += 1;
        if (res.victory)
            this.save.records.wins += 1;
        this.save.records.totalKOs += res.kills;
        const updatedMastery = addMasteryXp(this.save.mastery[res.playerWeapon], res.masteryXpEarned);
        this.save.mastery[res.playerWeapon] = updatedMastery;
        res.newMasteryLevel = updatedMastery.level;
        persistSaveData(this.save);
        this.ui.showResult(res, this.save);
        this.updateWindowState();
    }
    applyOnlineState(state) {
        if (!this.sim || !this.onlineYou || state.you !== this.onlineYou || this.screen !== 'playing')
            return;
        const sim = this.sim;
        const keys = ['fighters', 'projectiles', 'zones', 'clones', 'pickups', 'cores', 'ball', 'popups', 'vfx', 'killFeed', 'timeRemaining', 'elapsed', 'finished', 'result', 'teamScore', 'crystalHoldTeam', 'crystalHoldTimer', 'zoneRadius', 'roundNumber', 'roundResetTimer', 'bannerText', 'bannerTimer', 'winnerId'];
        const previous = new Map(sim.fighters.map(f => [f.id, f]));
        for (const k of keys)
            sim[k] = state[k];
        this.onlineTargets.clear();
        for (const f of sim.fighters) {
            const old = previous.get(f.id);
            this.onlineTargets.set(f.id, { x: f.x, z: f.z });
            if (this.onlineReady && old?.alive && f.alive && Math.hypot(f.x - old.x, f.z - old.z) < 3) {
                f.x = old.x;
                f.z = old.z;
            }
            if (this.onlineReady && old && f.id === this.onlineYou) {
                if (f.ammo < old.ammo)
                    this.sound.play('attack', f.weaponId);
                if (f.superGauge < old.superGauge - 25)
                    this.sound.play('super', f.weaponId);
                if (f.releaseTimer > 0 && old.releaseTimer <= 0)
                    this.sound.play('release', f.weaponId);
            }
        }
        sim.localPlayerId = this.onlineYou;
        for (const f of sim.fighters)
            f.isPlayer = f.id === this.onlineYou;
        const destroyed = new Set(state.destroyed);
        for (const t of sim.tiles)
            t.destroyed = destroyed.has(t.id);
        this.onlineReady = true;
        if (sim.finished)
            this.handleMatchFinished();
    }
    stepFixed(dt) {
        if (!this.sim || this.screen !== 'playing' || this.paused || (this.onlineYou && !this.onlineReady))
            return;
        const p = this.sim.getPlayer();
        const w = WEAPONS[p.weaponId];
        const ndc = this.input.getMouseNdc();
        const mouseAim = this.renderer.getMouseWorldAim(ndc.x, ndc.y, p.x, p.z);
        const effectiveAutoRange = Math.max(w.normalRange + 1.4, this.input.touch.superAiming ? w.superRange + 1.5 : w.normalRange + 1.4);
        const nearest = this.sim.findNearestVisibleEnemy(p, effectiveAutoRange);
        let autoDir = null;
        if (nearest) {
            const dx = nearest.x - p.x;
            const dz = nearest.z - p.z;
            const d = Math.max(0.01, Math.hypot(dx, dz));
            autoDir = { x: dx / d, z: dz / d, dist: d };
        }
        else {
            // Fallback to current facing direction when no enemy is within weapon range
            autoDir = { x: Math.sin(p.facing), z: Math.cos(p.facing), dist: w.normalRange * 0.75 };
        }
        const fInput = this.input.sampleInput(mouseAim.x, mouseAim.z, mouseAim.dist, autoDir, w.normalRange, w.superRange);
        if (this.onlineYou) {
            this.transport.sendInput(fInput);
            p.aimDirX = fInput.aimX;
            p.aimDirZ = fInput.aimZ;
            p.aimDist = fInput.aimDist;
            p.aimingKind = fInput.aimingSuper ? 'super' : fInput.aimingNormal ? 'normal' : 'none';
            return;
        }
        this.sim.step(dt, fInput);
        if (this.sim.finished) {
            this.handleMatchFinished();
        }
    }
    loop = (now) => {
        requestAnimationFrame(this.loop);
        this.timer.update(now);
        const rawDt = Math.min(0.05, Math.max(0.0001, this.timer.getDelta()));
        // Fixed-timestep 60Hz simulation
        const FIXED = 1 / 60;
        if (this.screen === 'playing' && !this.paused && this.sim) {
            this.simAccum += rawDt;
            let steps = 0;
            while (this.simAccum >= FIXED && steps < 4) {
                this.stepFixed(FIXED);
                this.simAccum -= FIXED;
                steps++;
            }
            this.updateWindowState();
        }
        // 30FPS lightweight render cap if enabled
        const targetFrameDt = this.save.settings.fps30Mode ? 1 / 30 : 0;
        this.renderAccum += rawDt;
        if (this.renderAccum >= targetFrameDt) {
            const rdt = this.renderAccum;
            this.renderAccum = 0;
            if (this.screen === 'playing' && this.sim) {
                if (this.onlineYou && this.onlineReady) {
                    const a = 1 - Math.exp(-24 * rdt);
                    for (const f of this.sim.fighters) {
                        const target = this.onlineTargets.get(f.id);
                        if (target) {
                            f.x += (target.x - f.x) * a;
                            f.z += (target.z - f.z) * a;
                        }
                    }
                }
                this.renderer.renderSim(this.sim, rdt);
                this.hudTimer += rdt;
                if (this.hudTimer >= 0.05) {
                    this.hudTimer = 0;
                    this.ui.updateHud(this.sim, this.renderer);
                }
            }
            else {
                this.renderer.renderTitleBackground(this.save.selectedMap, rdt);
            }
        }
    };
    getSnapshot() {
        const p = this.sim?.getPlayer() ?? null;
        return {
            screen: this.screen,
            modeId: this.sim ? this.sim.modeId : this.save.selectedMode,
            mapId: this.sim ? this.sim.map.id : this.save.selectedMap,
            timeRemaining: this.sim ? Math.round(this.sim.timeRemaining) : 0,
            score: p ? p.kills * 100 + p.crystals * 25 : 0,
            lives: p && p.alive ? 1 : 0,
            player: p
                ? {
                    x: Math.round(p.x * 100) / 100,
                    z: Math.round(p.z * 100) / 100,
                    hp: Math.round(p.hp),
                    maxHp: p.maxHp,
                    shield: Math.round(p.shield),
                    ammo: p.ammo,
                    superGauge: Math.round(p.superGauge),
                    resonanceGauge: Math.round(p.resonanceGauge),
                    releaseActive: p.releaseTimer > 0,
                    weaponId: p.weaponId,
                    kills: p.kills,
                }
                : null,
        };
    }
    updateWindowState() {
        if (window.game) {
            window.game.state = this.getSnapshot();
        }
    }
    registerWindowHandle() {
        window.game = {
            state: this.getSnapshot(),
            sim: (seconds) => {
                const FIXED = 1 / 60;
                const count = Math.max(1, Math.round(seconds / FIXED));
                for (let i = 0; i < count; i++) {
                    this.stepFixed(FIXED);
                }
                this.updateWindowState();
            },
            pause: () => {
                if (!this.paused)
                    this.togglePause();
            },
            resume: () => {
                if (this.paused)
                    this.togglePause();
            },
            startQuickMatch: () => {
                this.startMatch({
                    modeId: this.save.selectedMode,
                    mapId: this.save.selectedMap,
                    playerWeapon: this.save.selectedWeapon,
                    difficulty: this.save.settings.difficulty,
                    playerCount: MODES[this.save.selectedMode].teamCount === 0 ? 10 : MODES[this.save.selectedMode].playersPerTeam * 2,
                    cpuFill: true,
                });
            },
            setPlayerWeapon: (id) => {
                this.save.selectedWeapon = id;
                if (this.sim) {
                    const p = this.sim.getPlayer();
                    p.weaponId = id;
                    p.maxHp = WEAPONS[id].maxHp;
                    p.hp = p.maxHp;
                    p.maxAmmo = WEAPONS[id].maxAmmo;
                    p.ammo = p.maxAmmo;
                }
            },
            chargeGauges: () => {
                if (this.sim) {
                    const p = this.sim.getPlayer();
                    p.superGauge = 100;
                    p.resonanceGauge = 100;
                }
            },
        };
    }
}
new MythicArmsApp();
