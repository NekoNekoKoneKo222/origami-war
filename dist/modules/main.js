import * as THREE from 'three';
import { SIM_DT, SIM_HZ, } from './types.js';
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
    loadingMatch = false;
    stressRunning = false;
    onlineYou = null;
    onlineReady = false;
    onlineTargets = new Map();
    timer = new THREE.Timer();
    simAccum = 0;
    renderAccum = 0;
    hudTimer = 0;
    perfTimer = 0;
    // Real frame-time metrics for Performance Monitor & AUTO quality
    lastFrameMs = 16.6;
    avgFrameMs = 16.6;
    lastRafTime = performance.now();
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.uiRoot = document.getElementById('ui-root');
        this.renderer = new SceneRenderer(this.canvas);
        this.input = new InputManager(this.canvas, () => this.togglePause(), () => this.sound.unlock());
        this.ui = new UiManager(this.uiRoot, this.transport, {
            onStartMatch: (cfg) => void this.startMatch(cfg),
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
                    p.copiedWeaponId = null;
                    p.copyTimer = 0;
                    p.prophecyMonth = 1;
                    p.prophecyHits = 0;
                    p.fastProphecyReady = false;
                    p.watcherTimer = 0;
                    p.watcherReady = false;
                    p.noExitHits = 0;
                    p.wallPassReady = false;
                    p.wallPassSpeedTimer = 0;
                    p.dangerSignalHits = 0;
                    p.dangerSignalReady = false;
                    p.cannotCloseReady = false;
                    p.stillTimer = 0;
                    p.moaiStatueTimer = 0;
                    p.pendingMeleeHits = [];
                    p.pendingShots = [];
                    this.renderer.ensureWeaponModelLoaded(id);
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
            onStartStressTest: () => void this.runStressTest(),
            onUiClick: () => this.sound.play('ui_click'),
        });
        this.transport.onStart = (cfg, you) => { if (this.onlineYou === you && this.screen !== 'title')
            return; this.onlineYou = you; this.onlineReady = false; this.onlineTargets.clear(); this.startMatch(cfg, true); };
        this.transport.onState = (state) => this.applyOnlineState(state);
        window.addEventListener('resize', () => this.renderer.resize());
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.simAccum = 0;
                this.renderAccum = 0;
                this.input.resetAllInputs();
            }
            else {
                this.timer.reset();
                this.lastRafTime = performance.now();
            }
        });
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
        this.paused = false;
        this.simAccum = 0;
        this.renderAccum = 0;
        this.renderer.disposeMatchResources();
        const skin = this.save.mastery[cfg.playerWeapon]?.selectedSkin ?? 'default';
        const newSim = new CombatSim(cfg, skin, (kind, weapon) => this.sound.play(kind, weapon));
        // Preload participant models asynchronously in background (cached; fallback mesh displays immediately)
        const participantWeapons = Array.from(new Set(newSim.fighters.map((f) => f.weaponId)));
        void this.renderer.preloadMatchAssets(cfg.mapId, participantWeapons);
        this.sim = newSim;
        this.renderer.buildArenaForMap(cfg.mapId, this.sim);
        this.screen = 'playing';
        if (online)
            this.sim.online = true;
        this.input.setActive(true);
        this.ui.showPlaying(this.save, this.input);
        this.updateWindowState();
        this.timer.reset();
        this.lastRafTime = performance.now();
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
        this.renderer.disposeMatchResources();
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
        // MOAI achievement 「動かざる者」: 60s stationary in 1 match + >=1 KO + victory (no AFK)
        if (res.unlockedMoaiAchievement) {
            this.save.records.unmovingUnlocked = true;
            if (!this.save.unlockedWeapons.includes('moai')) {
                this.save.unlockedWeapons.push('moai');
            }
        }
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
        sim.syncOnlineTerrain(state.destroyed, state.tempTiles || [], state.terrainVersion);
        this.onlineReady = true;
        if (sim.finished)
            this.handleMatchFinished();
    }
    stepFixed(dt) {
        if (!this.sim || this.screen !== 'playing' || this.paused || (this.onlineYou && !this.onlineReady))
            return;
        const p = this.sim.getPlayer();
        const effWeaponId = p.weaponId === 'tanuki' && p.copiedWeaponId && p.copiedWeaponId !== 'tanuki'
            ? p.copiedWeaponId
            : p.weaponId;
        const w = WEAPONS[effWeaponId];
        const ownW = WEAPONS[p.weaponId];
        const ndc = this.input.getMouseNdc();
        const mouseAim = this.renderer.getMouseWorldAim(ndc.x, ndc.y, p.x, p.z);
        // Respect actual weapon range for auto-aim so out-of-range enemies aren't falsely locked
        const effectiveAutoRange = this.input.touch.superAiming
            ? ownW.superRange + 0.6
            : w.normalRange + 0.6;
        const nearest = this.sim.findNearestVisibleEnemy(p, effectiveAutoRange);
        let autoDir = null;
        if (nearest) {
            const dx = nearest.x - p.x;
            const dz = nearest.z - p.z;
            const d = Math.max(0.01, Math.hypot(dx, dz));
            autoDir = { x: dx / d, z: dz / d, dist: d };
        }
        else {
            autoDir = { x: Math.sin(p.facing), z: Math.cos(p.facing), dist: w.normalRange * 0.75 };
        }
        const fInput = this.input.sampleInput(mouseAim.x, mouseAim.z, mouseAim.dist, autoDir, w.normalRange, ownW.superRange);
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
    getHeapMb() {
        const perf = performance;
        if (perf.memory && typeof perf.memory.usedJSHeapSize === 'number') {
            return perf.memory.usedJSHeapSize / (1024 * 1024);
        }
        return null;
    }
    buildPerfSnapshot() {
        const info = this.renderer.renderer.info;
        const curFps = this.lastFrameMs > 0.1 ? Math.min(240, 1000 / this.lastFrameMs) : 60;
        const avgFps = this.avgFrameMs > 0.1 ? Math.min(240, 1000 / this.avgFrameMs) : 60;
        return {
            fps: curFps,
            avgFps,
            frameMs: this.lastFrameMs,
            simMs: this.sim?.lastSimMs ?? 0,
            aiMs: this.sim?.lastAiMs ?? 0,
            renderMs: this.renderer.lastRenderMs,
            drawCalls: info.render.calls,
            triangles: info.render.triangles,
            projectiles: this.sim?.projectiles.length ?? 0,
            particles: this.sim?.vfx.length ?? 0,
            summons: this.sim?.clones.length ?? 0,
            geometries: info.memory.geometries,
            textures: info.memory.textures,
            memoryMb: this.getHeapMb(),
            quality: this.renderer.getActiveQuality(),
            qualityPreset: this.renderer.getQualityPreset(),
            simHz: SIM_HZ,
        };
    }
    /**
     * Isolated Developer STRESS TEST:
     * 10-player chaos (Nine Tails, Yamata, Hydra, Tsuchigumo, Behemoth, Nekomata, Tanuki, Kraken, Jormungandr, Dragon)
     * with simultaneous normals, supers, releases, weapon switching, and rapid rematch disposal verification.
     * Never modifies SaveData or normal match records.
     */
    async runStressTest() {
        if (this.stressRunning) {
            return {
                scenarioJa: '既に実行中です',
                durationSec: 0,
                rematchesTested: 0,
                avgFps: 0,
                minFps: 0,
                p95FrameMs: 0,
                maxDrawCalls: 0,
                geometriesStart: 0,
                geometriesEnd: 0,
                texturesStart: 0,
                texturesEnd: 0,
                memoryStartMb: null,
                memoryEndMb: null,
                peakProjectiles: 0,
                peakSummons: 0,
                passed: false,
            };
        }
        this.stressRunning = true;
        this.input.setActive(false);
        const stressWeapons = [
            'ninetails',
            'hydra',
            'tsuchigumo',
            'behemoth',
            'nekomata',
            'yamata',
            'kraken',
            'tanuki',
            'jormungandr',
            'dragon',
        ];
        const cfg = {
            modeId: 'last_legend',
            mapId: 'volcanic_ruins',
            playerWeapon: 'ninetails',
            difficulty: 'hard',
            playerCount: 10,
            cpuFill: true,
        };
        const memStart = this.getHeapMb();
        const frameTimes = [];
        let maxDrawCalls = 0;
        let peakProj = 0;
        let peakSummons = 0;
        const rematches = 5;
        this.ui.showLoading(5, 'STRESS TEST: 10人カオス環境を初期化中...');
        await this.renderer.preloadMatchAssets(cfg.mapId, stressWeapons);
        let geoStart = 0;
        let texStart = 0;
        const tStart = performance.now();
        for (let r = 0; r < rematches; r++) {
            this.ui.showLoading(15 + Math.round((r / rematches) * 75), `STRESS TEST: 再戦 ${r + 1}/${rematches} (10人同時必殺技＆解放)...`);
            this.renderer.disposeMatchResources();
            const s = new CombatSim(cfg, 'default', undefined, 1000 + r);
            for (let i = 0; i < s.fighters.length; i++) {
                s.fighters[i].weaponId = stressWeapons[i % stressWeapons.length];
                s.fighters[i].superGauge = 100;
                s.fighters[i].resonanceGauge = 100;
                s.fighters[i].specialCooldown = 0;
                s.fighters[i].ammo = s.fighters[i].maxAmmo;
            }
            this.renderer.buildArenaForMap(cfg.mapId, s);
            if (r === 0) {
                this.renderer.renderSim(s, SIM_DT, 1);
                geoStart = this.renderer.renderer.info.memory.geometries;
                texStart = this.renderer.renderer.info.memory.textures;
            }
            // Run 45 ticks (1.5s of high-intensity chaos) per rematch
            for (let tick = 0; tick < 45; tick++) {
                const f0 = performance.now();
                // Force simultaneous attacks, supers, specials, releases & weapon swaps
                if (tick % 10 === 0) {
                    for (let i = 0; i < s.fighters.length; i++) {
                        const f = s.fighters[i];
                        if (!f.alive)
                            continue;
                        f.superGauge = 100;
                        f.resonanceGauge = 100;
                        f.specialCooldown = 0;
                        f.ammo = f.maxAmmo;
                    }
                }
                const playerInp = {
                    moveX: Math.cos(tick * 0.2),
                    moveZ: Math.sin(tick * 0.2),
                    aimX: Math.cos(tick * 0.3),
                    aimZ: Math.sin(tick * 0.3),
                    aimDist: 7,
                    aimingNormal: true,
                    aimingSuper: tick % 6 === 0,
                    fireNormal: true,
                    fireSuper: tick % 5 === 0,
                    fireSpecial: tick % 7 === 0,
                    triggerRelease: tick === 1,
                };
                s.step(SIM_DT, playerInp);
                this.renderer.renderSim(s, SIM_DT, 1);
                const dtMs = performance.now() - f0;
                frameTimes.push(dtMs);
                maxDrawCalls = Math.max(maxDrawCalls, this.renderer.renderer.info.render.calls);
                peakProj = Math.max(peakProj, s.projectiles.length);
                peakSummons = Math.max(peakSummons, s.clones.length);
                // Yield microtask cleanly without depending on wall-clock timers
                if (tick % 15 === 14) {
                    await Promise.resolve();
                }
            }
        }
        const geoEnd = this.renderer.renderer.info.memory.geometries;
        const texEnd = this.renderer.renderer.info.memory.textures;
        const memEnd = this.getHeapMb();
        const durationSec = (performance.now() - tStart) / 1000;
        // Clean up stress artifacts & return to clean title state
        this.renderer.disposeMatchResources();
        this.ui.hideLoading();
        this.stressRunning = false;
        frameTimes.sort((a, b) => a - b);
        const sum = frameTimes.reduce((acc, v) => acc + v, 0);
        const avgMs = sum / Math.max(1, frameTimes.length);
        const p95Ms = frameTimes[Math.min(frameTimes.length - 1, Math.floor(frameTimes.length * 0.95))] ?? avgMs;
        const maxMs = frameTimes[frameTimes.length - 1] ?? avgMs;
        const report = {
            scenarioJa: '10人同時対戦（九尾・ヒュドラ・土蜘蛛・ベヒーモス・猫又・八岐大蛇・クラーケン・化け狸・ヨルムンガンド・ドラゴン）＋5連続再戦リーク検証',
            durationSec,
            rematchesTested: rematches,
            avgFps: 1000 / Math.max(0.5, avgMs),
            minFps: 1000 / Math.max(0.5, maxMs),
            p95FrameMs: p95Ms,
            maxDrawCalls,
            geometriesStart: geoStart,
            geometriesEnd: geoEnd,
            texturesStart: texStart,
            texturesEnd: texEnd,
            memoryStartMb: memStart,
            memoryEndMb: memEnd,
            peakProjectiles: peakProj,
            peakSummons: peakSummons,
            passed: geoEnd <= geoStart + 6 && texEnd <= texStart + 2,
        };
        if (this.screen === 'title') {
            this.ui.showTitle(this.save);
        }
        return report;
    }
    loop = (now) => {
        requestAnimationFrame(this.loop);
        if (document.hidden || this.stressRunning)
            return;
        const realFrameMs = Math.max(1, Math.min(200, now - this.lastRafTime));
        this.lastRafTime = now;
        this.lastFrameMs = realFrameMs;
        this.avgFrameMs = this.avgFrameMs * 0.94 + realFrameMs * 0.06;
        this.timer.update(now);
        const rawDt = Math.min(0.05, Math.max(0.0001, this.timer.getDelta()));
        this.input.tickBuffers(rawDt);
        // Fixed-timestep 30Hz simulation with spiral-of-death clamp (max 3 ticks per frame)
        if (this.screen === 'playing' && !this.paused && !this.loadingMatch && this.sim) {
            this.simAccum += rawDt;
            let steps = 0;
            while (this.simAccum >= SIM_DT && steps < 3) {
                this.stepFixed(SIM_DT);
                this.simAccum -= SIM_DT;
                steps++;
            }
            if (this.simAccum > SIM_DT) {
                this.simAccum = SIM_DT * 0.5; // Prevent infinite catch-up spiral
            }
            this.updateWindowState();
        }
        // 30FPS cap when fps30Mode or ULTRA LOW quality is active
        const cap30 = this.save.settings.fps30Mode || this.renderer.isUltraLow();
        const targetFrameDt = cap30 ? 1 / 30 : 0;
        this.renderAccum += rawDt;
        if (this.renderAccum >= targetFrameDt) {
            const rdt = Math.min(0.1, this.renderAccum);
            this.renderAccum = cap30 ? Math.min(targetFrameDt, this.renderAccum - targetFrameDt) : 0;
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
                const alpha = Math.max(0, Math.min(1, this.onlineYou ? 1 : this.simAccum / SIM_DT));
                this.renderer.renderSim(this.sim, rdt, alpha);
                this.renderer.feedFrameTime(realFrameMs, rdt);
                this.hudTimer += rdt;
                if (this.hudTimer >= 0.05) {
                    this.hudTimer = 0;
                    this.ui.updateHud(this.sim, this.renderer);
                }
            }
            else if (!this.loadingMatch) {
                this.renderer.renderTitleBackground(this.save.selectedMap, rdt);
            }
            // Update Developer Performance Monitor at 4Hz when enabled
            if (this.save.settings.showPerfMonitor) {
                this.perfTimer += rdt;
                if (this.perfTimer >= 0.25) {
                    this.perfTimer = 0;
                    this.ui.updatePerfMonitor(this.buildPerfSnapshot());
                }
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
            // Uses the exact same centralized SIM_DT (30Hz) as the live game loop
            sim: (seconds) => {
                const count = Math.max(1, Math.round(seconds / SIM_DT));
                for (let i = 0; i < count; i++) {
                    this.stepFixed(SIM_DT);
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
                void this.startMatch({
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
                    p.copiedWeaponId = null;
                    p.copyTimer = 0;
                    p.prophecyMonth = 1;
                    p.prophecyHits = 0;
                    p.fastProphecyReady = false;
                    p.watcherTimer = 0;
                    p.watcherReady = false;
                    p.noExitHits = 0;
                    p.wallPassReady = false;
                    p.wallPassSpeedTimer = 0;
                    p.dangerSignalHits = 0;
                    p.dangerSignalReady = false;
                    p.cannotCloseReady = false;
                    p.stillTimer = 0;
                    p.moaiStatueTimer = 0;
                    p.pendingMeleeHits = [];
                    p.pendingShots = [];
                    this.renderer.ensureWeaponModelLoaded(id);
                }
            },
            chargeGauges: () => {
                if (this.sim) {
                    const p = this.sim.getPlayer();
                    p.superGauge = 100;
                    p.resonanceGauge = 100;
                }
            },
            getPerf: () => this.buildPerfSnapshot(),
            runStressTest: () => this.runStressTest(),
        };
    }
}
new MythicArmsApp();
