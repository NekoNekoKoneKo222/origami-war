import * as THREE from 'three';
import { OnlineBattle } from './online';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { AudioEngine } from './audio';
import { BattleSimulation, type PlayerInputState } from './combat';
import { ACHIEVEMENTS, ANOMALY_MAP, DISASTERS, MAP_INFO } from './data/anomalies';
import { AWAKENING_MAP, areAllAwakeningQuestsDone } from './data/awakenings';
import {
  FUSION_MAP,
  getBountyTier,
  getMasteryLevel,
  getTodayDateKey,
  MASTERY_MILESTONES,
  SUPPORT_MAP,
} from './data/evolution';
import { LobbyWorld, type LobbyTerminal } from './lobby';
import { MapBuilder, type BuiltMap } from './maps';
import { DEFAULT_SAVE, loadSaveData, persistSaveData, registerAutoSave } from './platform';
import { TerminalUI, type ModalTab, type TouchOutput } from './ui';
import { VfxSystem } from './vfx';
import type {
  DisasterId,
  FusionId,
  GameMode,
  MapId,
  MiniEventId,
  QuestKind,
  RoomConfig,
  SaveData,
  SupportId,
} from './types';
import { buildVoidRiftArena } from './voidWarden';

class AnomalyBattleApp {
  private readonly canvas: HTMLCanvasElement;
  private readonly hudCanvas: HTMLCanvasElement;
  private readonly hudCtx: CanvasRenderingContext2D;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly dirLight: THREE.DirectionalLight;
  private readonly hemiLight: THREE.HemisphereLight;
  private readonly timer = new THREE.Timer();

  private readonly audio = new AudioEngine();
  private readonly vfx: VfxSystem;
  private readonly mapBuilder = new MapBuilder();
  private readonly lobby = new LobbyWorld();
  private readonly sim: BattleSimulation;
  private ui!: TerminalUI;
  private online: OnlineBattle | null = null;
  private onlineCode = '';
  private onlineHumans = 0;
  private onlineBath: any = null;
  private startOnline(action: 'create'|'join', code: string) {
    this.online?.close();
    this.online = new OnlineBattle(
      m => {
        if(this.onlineCode!==m.code || this.inLobby){
          this.audio.unlock();this.inLobby=false;this.activeLobbyTerminal=null;this.room.mode='FREE_BATTLE';this.room.mapId=m.map;
          this.loadMap(m.map);this.sim.startMatch(this.currentMap!,'FREE_BATTLE',this.save.equippedAnomaly,false,1,false);
          this.cameraYaw=Math.PI;this.cameraPitch=.28;this.ui.setLobbyMode(false);
        }
        this.onlineCode=m.code;this.room.roomCode=m.code;
        this.sim.applyOnlineSnapshot(m.state,m.id);this.onlineLocalId=m.id;
        this.ui.showToast('ONLINE // '+m.code,4);
      },
      m => {
        this.onlineHumans=m.humans;this.onlineBath=m.bath;
        this.sim.applyOnlineSnapshot(m.state,this.onlineLocalId);
        for(const ev of m.events??[]){
          const a=ev.args;
          if(ev.kind==='kill')this.ui.addKillfeed(a[0]+' ['+a[2]+'] -> '+a[1]);
          else if(ev.kind==='toast')this.ui.showToast(String(a[0]),2.5);
          else if(ev.kind==='ring') (this.vfx.spawnRing as any)(...a);
          else if(ev.kind==='burst') (this.vfx.spawnBurst as any)(...a);
          else if(ev.kind==='text') (this.vfx.spawnFloatingText as any)(...a);
        }
      },
      text => this.ui.showToast(text,4),
      () => {if(!this.inLobby)this.enterLobby();}
    );
    this.online.start({type:action,code,map:this.room.mapId,max:this.save.settings.maxPlayers,cpu:this.save.settings.cpuFill,anomalyId:this.save.equippedAnomaly,awakened:this.isAwakenedActive(this.save.equippedAnomaly),support:this.save.equippedSupport});
  }
  private onlineLocalId='';
  private stopOnline(){this.online?.close();this.online=null;this.onlineCode='';this.onlineHumans=0;this.onlineLocalId='';this.onlineBath=null;}


  private save: SaveData = JSON.parse(JSON.stringify(DEFAULT_SAVE));
  private room: RoomConfig = {
    roomCode: 'ANM-1100',
    mode: 'FREE_BATTLE',
    mapId: 'VOID_ISLANDS',
    maxPlayers: 10,
    cpuFill: true,
  };

  private currentMap: BuiltMap | null = null;
  private inLobby = true;
  private activeLobbyTerminal: LobbyTerminal | null = null;
  private paused = false;
  private accumulator = 0;

  private keys = new Set<string>();
  private mouseAttackQueued = false;
  private mouseAbilityQueued = false;
  private mouseQQueued = false;
  private cameraYaw = 0;
  private cameraPitch = 0.22;
  private isDraggingCamera = false;
  private lastMouseX = 0;
  private lastMouseY = 0;
  private touchOut: TouchOutput = {
    moveX: 0, moveZ: 0, jump: false, dash: false, ukemi: false, attack: false, ability: false, qSkill: false,
  };
  private prevGpButtons: boolean[] = [];
  private recentPlayerKillTimes: number[] = [];

  private readonly tmpVec = new THREE.Vector3();

  constructor() {
    this.canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    this.hudCanvas = document.getElementById('hud-canvas') as HTMLCanvasElement;
    this.hudCtx = this.hudCanvas.getContext('2d')!;

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0c0e14);
    this.scene.fog = new THREE.FogExp2(0x10131c, 0.012);

    this.camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.2, 220);

    this.hemiLight = new THREE.HemisphereLight(0xdbe6f5, 0x2a2430, 1.45);
    this.scene.add(this.hemiLight);

    this.dirLight = new THREE.DirectionalLight(0xfff4ea, 2.5);
    this.dirLight.position.set(26, 44, 22);
    this.dirLight.castShadow = true;
    this.dirLight.shadow.mapSize.set(1024, 1024);
    this.dirLight.shadow.camera.near = 5;
    this.dirLight.shadow.camera.far = 110;
    const d = 34;
    this.dirLight.shadow.camera.left = -d;
    this.dirLight.shadow.camera.right = d;
    this.dirLight.shadow.camera.top = d;
    this.dirLight.shadow.camera.bottom = -d;
    this.scene.add(this.dirLight);

    const rimLight = new THREE.DirectionalLight(0xe6242f, 0.7);
    rimLight.position.set(-28, 16, -24);
    this.scene.add(rimLight);

    this.vfx = new VfxSystem(this.scene);

    this.sim = new BattleSimulation(this.scene, this.vfx, this.audio, {
      onKill: (killer, victim, aName, isPlayerKiller, aid, _viaBtn, isRingOut, streakKills) => {
        this.ui.addKillfeed(`${killer} [${aName}] -> ${victim}`);
        if (isPlayerKiller) {
          this.save.totalKills++;
          this.save.anomalyKills[aid] = (this.save.anomalyKills[aid] ?? 0) + 1;
          this.advanceQuest(aid, 'cumulative_ko', 1);
          if (isRingOut) this.advanceQuest(aid, 'ringout_ko', 1);
          this.advanceQuestMax(aid, 'survival_ko', streakKills);

          this.recentPlayerKillTimes.push(this.sim.simTime);
          this.recentPlayerKillTimes = this.recentPlayerKillTimes.filter((t) => this.sim.simTime - t <= 6.0);
          if (this.recentPlayerKillTimes.length >= 2) {
            this.recentPlayerKillTimes = [];
            this.advanceQuest(aid, 'multi_ko_window', 1);
          }

          this.checkAchievements();
          persistSaveData(this.save);
        }
      },
      onAbilityUse: (aid) => {
        this.advanceQuest(aid, 'ability_uses', 1);
      },
      onReflectHit: (aid) => {
        this.advanceQuest(aid, 'reflect_hits', 1);
      },
      onHiddenNodeReached: (aid) => {
        this.advanceQuest(aid, 'hidden_node', 1);
      },
      onUnlockAnomaly: (aid) => {
        if (!this.save.unlockedAnomalies.includes(aid)) {
          this.save.unlockedAnomalies.push(aid);
          this.audio.playUnlock();
          const def = ANOMALY_MAP[aid];
          this.ui.showToast(`隠し異常物品解放 // ${def?.code ?? aid}: ${def?.name ?? aid}`, 5.0);
          this.checkAchievements();
          persistSaveData(this.save);
          this.ui.refreshTitleCard();
        }
      },
      onInteraction: (label) => {
        this.ui.showToast(`相互作用 // ${label}`, 2.6);
        const p = this.sim.getPlayer();
        if (p) this.advanceQuest(p.anomalyId, 'interaction', 1);
        this.grantAchievement('INTERACTION_MASTER');
      },
      onFusionDiscovered: (id: FusionId) => {
        if (!this.save.discoveredFusions.includes(id)) {
          this.save.discoveredFusions.push(id);
          this.audio.playFusion();
          const fDef = FUSION_MAP[id];
          this.ui.showToast(`異常融合発見 // ${fDef.code}: ${fDef.name} (研究ログに記録)`, 4.5);
          persistSaveData(this.save);
          this.syncWindowGameState();
        }
      },
      onMasteryXp: (aid, amount) => {
        if (this.sim.mode === 'LOBBY') return;
        const mult = this.save.equippedSupport === 'SUP_LENS' ? 1.25 : 1.0;
        const prevXp = this.save.anomalyXp[aid] ?? 0;
        const prevLv = getMasteryLevel(prevXp).level;
        const nextXp = prevXp + Math.round(amount * mult);
        this.save.anomalyXp[aid] = nextXp;
        const nextLv = getMasteryLevel(nextXp).level;
        if (nextLv > prevLv) {
          const milestone = MASTERY_MILESTONES.find((m) => m.level === nextLv);
          if (milestone) {
            this.audio.playUnlock();
            this.ui.showToast(`マスタリー LV.${nextLv} 達成 // 報酬「${milestone.rewardName}」獲得`, 4.0);
          }
        }
      },
      onDiceRoll: (roll, isAwakened, label, tier) => {
        this.ui.showDiceRollCallout(roll, isAwakened, label, tier);
      },
      onDiceQuestProgress: (kind, val) => {
        if (this.sim.mode !== 'FREE_BATTLE' || this.ui.screen !== 'playing') return;
        if (kind === 'consec_six') {
          this.advanceQuestMax('A-021', 'dice_consec_six', val);
        } else if (kind === 'one_revenge') {
          this.advanceQuest('A-021', 'dice_one_revenge', val);
        } else if (kind === 'max_slow_ko') {
          this.advanceQuest('A-021', 'dice_max_slow_ko', val);
        } else if (kind === 'face_ko') {
          const k = String(val);
          this.save.diceFaceKills[k] = Math.min(10, (this.save.diceFaceKills[k] ?? 0) + 1);
          const completedFaces = ['1', '2', '3', '4', '5', '6'].filter((f) => (this.save.diceFaceKills[f] ?? 0) >= 10).length;
          this.advanceQuestMax('A-021', 'dice_all_faces_ko', completedFaces);
          persistSaveData(this.save);
        } else if (kind === 'bet_update') {
          this.advanceQuestMax('A-021', 'dice_deathless_bet', val);
        } else if (kind === 'bet_reset') {
          const cur = this.save.questProgress['A-021_q5'] ?? 0;
          if (cur < 50 && !this.save.awakenedAnomalies.includes('A-021')) {
            this.save.questProgress['A-021_q5'] = 0;
            persistSaveData(this.save);
          }
        }
      },
      onBathQuestProgress: (kind, val) => {
        if (this.sim.mode !== 'FREE_BATTLE' || this.ui.screen !== 'playing') return;
        if (kind === 'boil_100') {
          this.advanceQuest('A-X07', 'bath_boil_100', val);
        } else if (kind === 'cold_slow') {
          this.advanceQuest('A-X07', 'bath_cold_slow', val);
        } else if (kind === 'heal_others') {
          this.advanceQuest('A-X07', 'bath_heal_others', val);
        } else if (kind === 'explode_5ko') {
          this.advanceQuest('A-X07', 'bath_explode_5ko', val);
        } else if (kind === 'temp_seen') {
          if (!this.save.bathTempHistory.includes(val)) {
            this.save.bathTempHistory.push(val);
            this.advanceQuestMax('A-X07', 'bath_all_temps', this.save.bathTempHistory.length);
            persistSaveData(this.save);
          }
        }
      },
      onToast: (msg) => {
        this.ui.showToast(msg, 2.8);
      },
      onDisasterStart: (id) => {
        const dis = DISASTERS.find((d) => d.id === id);
        this.ui.showToast(`異常災害警報 // ${dis?.name ?? id}`, 3.5);
      },
      onDisasterEnd: () => {
        this.ui.showToast('異常災害が収束しました', 2.2);
      },
      onMiniEventStart: () => {
        this.syncWindowGameState();
      },
      onMiniEventEnd: () => {
        this.syncWindowGameState();
      },
      onClockSurvive: () => {
        this.save.clockSurvivals++;
        this.advanceQuest('A-003', 'clock_survive', 1);
        if (this.save.clockSurvivals >= 5 && !this.save.unlockedAnomalies.includes('A-X03')) {
          this.save.unlockedAnomalies.push('A-X03');
          this.audio.playUnlock();
          this.ui.showToast('隠し異常物品解放 // A-X03: 存在しない記録', 5.0);
        }
        persistSaveData(this.save);
      },
      onReflectChain: (count) => {
        if (count > this.save.maxReflectChain) {
          this.save.maxReflectChain = count;
          persistSaveData(this.save);
        }
      },
      onXSlashKill: () => {
        this.advanceQuest('A-X06', 'x_slash_ko', 1);
      },
      onStarTripleHit: () => {
        this.advanceQuest('A-X06', 'star_triple_hit', 1);
      },
      onLowHpSurvivalKills: (count) => {
        this.advanceQuestMax('A-X06', 'low_hp_survival_ko', count);
      },
      onStarInteractKill: () => {
        this.advanceQuest('A-X06', 'star_interact_ko', 1);
      },
      onEnterVoidRift: () => {
        this.enterVoidRift();
      },
      onVoidWardenDefeated: (withRoaringKnife, deathless) => {
        this.audio.playUnlock();
        if (!this.save.unlockedAnomalies.includes('A-X06')) {
          this.save.unlockedAnomalies.push('A-X06');
          this.ui.showToast('隠し異常物品解放 // A-X06: 咆哮のナイフ 獲得！', 5.5);
        } else {
          this.ui.showToast('虚無の守護者 討伐完了！', 4.0);
        }
        if (withRoaringKnife) {
          this.advanceQuestForce('A-X06', 'void_warden_ko', 1);
          if (deathless) {
            this.advanceQuestForce('A-X06', 'void_warden_deathless', 1);
          }
        }
        this.checkAchievements();
        persistSaveData(this.save);
        this.ui.refreshTitleCard();
        setTimeout(() => {
          if (this.sim.mode === 'BOSS_RIFT') this.enterLobby();
        }, 3500);
      },
    });

    this.ui = new TerminalUI(document.getElementById('ui-root')!, this.save, this.room, {
      onStartMatch: (mode, mapId) => this.startMatch(mode, mapId),
      onOnline: (action, code) => this.startOnline(action,code),
      onReturnToLobby: () => this.enterLobby(),
      onLobbyInteract: () => this.interactLobbyTerminal(),
      onSelectAnomaly: (id) => {
        if(this.online?.active){this.ui.showToast('装備変更はロビーで行ってください');return;}
        this.save.equippedAnomaly = id;
        const isAwk = this.isAwakenedActive(id);
        this.sim.setPlayerAnomaly(id, isAwk);
        this.save.anomalyUses[id] = (this.save.anomalyUses[id] ?? 0) + 1;
        persistSaveData(this.save);
        this.ui.refreshTitleCard();
        this.ui.showToast(`異常物品装備: ${ANOMALY_MAP[id]?.name ?? id}${isAwk ? ' [覚醒]' : ''}`, 2.0);
      },
      onSelectSupport: (id: SupportId) => {
        if(this.online?.active){this.ui.showToast('装備変更はロビーで行ってください');return;}
        this.save.equippedSupport = id;
        this.sim.setPlayerSupport(id);
        persistSaveData(this.save);
        this.ui.refreshTitleCard();
        this.ui.showToast(`補助異常物品装備: ${SUPPORT_MAP[id]?.name ?? id}`, 2.0);
      },
      onRentAnomaly: (id: string) => {
        const def = ANOMALY_MAP[id];
        if (!def || def.isHidden) return;
        const today = getTodayDateKey();
        if (this.save.rental.dateKey === today && this.save.rental.anomalyId && this.save.rental.anomalyId !== id) {
          this.ui.showToast('本日のレンタル枠はすでに使用済みです', 2.4);
          return;
        }
        if (this.save.rental.dateKey !== today || !this.save.rental.anomalyId) {
          this.save.rental = { dateKey: today, anomalyId: id, remainingSec: 300 };
        }
        this.save.equippedAnomaly = id;
        this.sim.setPlayerAnomaly(id, this.isAwakenedActive(id));
        persistSaveData(this.save);
        this.ui.refreshTitleCard();
        this.ui.showToast(`レンタル開始: ${def.name} (戦場時間5分間)`, 2.8);
      },
      onToggleAwakenedForm: (id, enabled) => {
        if(this.online?.active){this.ui.showToast('覚醒切替はロビーで行ってください');return;}
        this.toggleAwakenedForm(id, enabled);
      },
      onUpdateSettings: () => {
        this.applySettings();
        persistSaveData(this.save);
      },
      onTriggerDisaster: (id) => {
        this.sim.triggerDisaster(id);
      },
      onChooseBathTemp: (idx) => {
        if(this.online?.active)this.online.bath(idx);else this.sim.chooseBathTemp(idx);
      },
      onSpawnWaterPuddle: () => {
        this.sim.spawnWaterPuddleAhead();
      },
      onTouchInput: (patch) => {
        this.audio.unlock();
        Object.assign(this.touchOut, patch);
      },
      onTouchLookDelta: (dx, dy) => {
        const sens = 0.0055 * this.save.settings.mouseSensitivity;
        this.cameraYaw -= dx * sens;
        this.cameraPitch = Math.max(-0.35, Math.min(1.05, this.cameraPitch + dy * sens));
      },
      onClickSfx: () => {
        this.audio.unlock();
        this.audio.playClick();
      },
    });

    this.bindEvents();
    this.handleResize();
    this.registerWindowGame();
    this.enterLobby();
    this.bootAsync();
    this.loop();
  }

  private isAwakenedActive(id: string): boolean {
    return this.save.awakenedAnomalies.includes(id) && Boolean(this.save.awakenedFormEnabled[id]);
  }

  public toggleAwakenedForm(id: string, enabled?: boolean): boolean {
    if (!this.save.awakenedAnomalies.includes(id)) return false;
    const next = enabled !== undefined ? enabled : !this.save.awakenedFormEnabled[id];
    this.save.awakenedFormEnabled[id] = next;
    if (this.save.equippedAnomaly === id) {
      this.sim.setPlayerAnomaly(id, next);
    }
    persistSaveData(this.save);
    this.ui.refreshTitleCard();
    this.syncWindowGameState();
    return next;
  }

  private advanceQuest(anomalyId: string, kind: QuestKind, delta: number): void {
    // Quests progress ONLY in FREE_BATTLE (disabled in TRAINING)
    if (this.sim.mode !== 'FREE_BATTLE' || this.ui.screen !== 'playing') return;
    if (this.save.awakenedAnomalies.includes(anomalyId)) return;
    const awk = AWAKENING_MAP[anomalyId];
    if (!awk) return;
    let changed = false;
    for (const q of awk.quests) {
      if (q.kind !== kind) continue;
      const prev = this.save.questProgress[q.id] ?? 0;
      if (prev < q.target) {
        const next = Math.min(q.target, prev + delta);
        this.save.questProgress[q.id] = next;
        changed = true;
        if (next >= q.target) {
          this.ui.showToast(`覚醒クエスト達成: ${q.label}`, 3.0);
        }
      }
    }
    if (changed) {
      this.checkAwakeningCompletion(anomalyId);
      persistSaveData(this.save);
    }
  }

  private advanceQuestMax(anomalyId: string, kind: QuestKind, val: number): void {
    if (this.sim.mode !== 'FREE_BATTLE' || this.ui.screen !== 'playing') return;
    if (this.save.awakenedAnomalies.includes(anomalyId)) return;
    const awk = AWAKENING_MAP[anomalyId];
    if (!awk) return;
    let changed = false;
    for (const q of awk.quests) {
      if (q.kind !== kind) continue;
      const prev = this.save.questProgress[q.id] ?? 0;
      if (val > prev && prev < q.target) {
        const next = Math.min(q.target, val);
        this.save.questProgress[q.id] = next;
        changed = true;
        if (next >= q.target) {
          this.ui.showToast(`覚醒クエスト達成: ${q.label}`, 3.0);
        }
      }
    }
    if (changed) {
      this.checkAwakeningCompletion(anomalyId);
      persistSaveData(this.save);
    }
  }

  private checkAwakeningCompletion(anomalyId: string): void {
    if (this.save.awakenedAnomalies.includes(anomalyId)) return;
    if (!areAllAwakeningQuestsDone(anomalyId, this.save)) return;

    this.save.awakenedAnomalies.push(anomalyId);
    this.save.awakenedFormEnabled[anomalyId] = true;
    const awk = AWAKENING_MAP[anomalyId];

    // Full In-Game Awakening Sequence!
    this.audio.duckBgm(2.6);
    this.audio.playAwakening();
    this.sim.triggerAwakeningSequence(anomalyId);
    if (awk) {
      this.ui.showAwakenedBanner(awk.awakenedName, awk.awakenedAbilityName);
    }
    this.checkAchievements();
    persistSaveData(this.save);
    this.ui.refreshTitleCard();
    this.syncWindowGameState();
  }

  private async bootAsync(): Promise<void> {
    const loaded = await loadSaveData();
    Object.assign(this.save, loaded);
    this.room.maxPlayers = this.save.settings.maxPlayers;
    this.room.cpuFill = this.save.settings.cpuFill;
    this.applySettings();
    this.ui.refreshTitleCard();
    registerAutoSave(() => this.save);

    const loader = new GLTFLoader();
    await Promise.all([
      new Promise<void>((resolve) => {
        loader.load(
          'assets/models/researcher.glb',
          (gltf) => {
            this.sim.setResearcherTemplate(gltf.scene);
            resolve();
          },
          undefined,
          () => resolve()
        );
      }),
      new Promise<void>((resolve) => {
        loader.load(
          'assets/models/anomaly_pylon.glb',
          (gltf) => {
            this.mapBuilder.setPylonTemplate(gltf.scene);
            resolve();
          },
          undefined,
          () => resolve()
        );
      }),
    ]);

    if (this.inLobby) {
      this.enterLobby();
    }
    try {
      await this.renderer.compileAsync(this.scene, this.camera);
    } catch {
      // ignore
    }
  }

  private attachBuiltMap(built: BuiltMap): void {
    if (this.currentMap) {
      this.scene.remove(this.currentMap.group);
    }
    this.currentMap = built;
    this.scene.add(this.currentMap.group);
    this.scene.background = new THREE.Color(this.currentMap.skyColor);
    this.scene.fog = new THREE.FogExp2(this.currentMap.fogColor, this.currentMap.fogDensity);
  }

  private loadMap(mapId: MapId): void {
    this.attachBuiltMap(this.mapBuilder.build(mapId));
  }

  public enterLobby(): void {
    this.stopOnline();
    if (document.pointerLockElement) document.exitPointerLock?.();
    this.inLobby = true;
    this.activeLobbyTerminal = null;
    const lobbyMap = this.lobby.build(
      this.mapBuilder.getFacilityTexture(),
      this.mapBuilder.getPylonTemplate()
    );
    this.attachBuiltMap(lobbyMap);
    this.sim.startMatch(
      lobbyMap,
      'LOBBY',
      this.save.equippedAnomaly,
      this.isAwakenedActive(this.save.equippedAnomaly),
      1,
      false,
      this.save.equippedSupport
    );
    this.cameraYaw = 0;
    this.cameraPitch = 0.22;
    this.ui.setLobbyMode(true);
    this.syncWindowGameState();
  }

  private interactLobbyTerminal(): void {
    if (!this.inLobby || !this.activeLobbyTerminal) return;
    if (document.pointerLockElement) document.exitPointerLock?.();
    const id = this.activeLobbyTerminal.id;
    if (id === 'EQUIPMENT') {
      this.ui.anomalySubTab = 'LOADOUT';
      this.ui.openModal('ANOMALY');
    } else if (id === 'RESEARCH') {
      this.ui.anomalySubTab = 'AWAKENING';
      this.ui.openModal('ANOMALY');
    } else if (id === 'RESEARCH_LOG') {
      this.ui.openModal('RESEARCH_LOG');
    } else if (id === 'SUPPORT') {
      this.ui.openModal('SUPPORT');
    } else if (id === 'RENTAL') {
      this.ui.openModal('RENTAL');
    } else if (id === 'MASTERY') {
      this.ui.openModal('MASTERY');
    }
  }

  private advanceQuestForce(anomalyId: string, kind: QuestKind, delta: number): void {
    if (this.save.awakenedAnomalies.includes(anomalyId)) return;
    const awk = AWAKENING_MAP[anomalyId];
    if (!awk) return;
    let changed = false;
    for (const q of awk.quests) {
      if (q.kind !== kind) continue;
      const prev = this.save.questProgress[q.id] ?? 0;
      if (prev < q.target) {
        const next = Math.min(q.target, prev + delta);
        this.save.questProgress[q.id] = next;
        changed = true;
        if (next >= q.target) {
          this.ui.showToast(`覚醒クエスト達成: ${q.label}`, 3.0);
        }
      }
    }
    if (changed) {
      this.checkAwakeningCompletion(anomalyId);
      persistSaveData(this.save);
    }
  }

  public enterVoidRift(): void {
    this.audio.unlock();
    this.inLobby = false;
    this.activeLobbyTerminal = null;
    const riftMap = buildVoidRiftArena(this.mapBuilder.getFacilityTexture());
    this.attachBuiltMap(riftMap);
    this.sim.startMatch(
      riftMap,
      'BOSS_RIFT',
      this.save.equippedAnomaly,
      this.isAwakenedActive(this.save.equippedAnomaly),
      1,
      false,
      this.save.equippedSupport
    );
    this.cameraYaw = 0;
    this.cameraPitch = 0.12;
    this.ui.setLobbyMode(false);
    this.ui.showToast('虚無の裂け目 // 虚無の守護者 (THE VOID WARDEN) 出現！', 4.0);
    this.syncWindowGameState();
  }

  public startMatch(mode: GameMode, mapId: MapId): void {
    this.stopOnline();
    if (mode === 'LOBBY') {
      this.enterLobby();
      return;
    }
    this.audio.unlock();
    this.inLobby = false;
    this.activeLobbyTerminal = null;
    this.room.mode = mode;
    this.room.mapId = mapId;
    this.recentPlayerKillTimes = [];
    this.loadMap(mapId);
    this.save.anomalyUses[this.save.equippedAnomaly] =
      (this.save.anomalyUses[this.save.equippedAnomaly] ?? 0) + 1;
    persistSaveData(this.save);

    this.sim.startMatch(
      this.currentMap!,
      mode,
      this.save.equippedAnomaly,
      this.isAwakenedActive(this.save.equippedAnomaly),
      this.save.settings.maxPlayers,
      this.save.settings.cpuFill,
      this.save.equippedSupport
    );
    this.cameraYaw = Math.PI;
    this.cameraPitch = 0.28;
    this.ui.setLobbyMode(false);
    this.syncWindowGameState();
  }

  private applySettings(): void {
    const q = this.save.settings.quality;
    const dprCaps = [0.8, 1.0, 1.35, 1.7, 2.0];
    const shadowSizes = [512, 512, 1024, 1024, 2048];
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCaps[q - 1] ?? 1.35));
    this.renderer.shadowMap.enabled = q >= 2;
    const sz = shadowSizes[q - 1] ?? 1024;
    if (this.dirLight.shadow.mapSize.x !== sz) {
      this.dirLight.shadow.mapSize.set(sz, sz);
      this.dirLight.shadow.map?.dispose();
      this.dirLight.shadow.map = null;
    }
    this.vfx.setQuality(q);
    this.audio.setVolumes(this.save.settings.bgmVolume, this.save.settings.sfxVolume);
  }

  private grantAchievement(id: string): void {
    if (this.save.achievements.includes(id)) return;
    const def = ACHIEVEMENTS.find((a) => a.id === id);
    if (!def) return;
    this.save.achievements.push(id);
    this.ui.showToast(`実績解除: ${def.title} (称号「${def.rewardTitle}」獲得)`, 3.8);
    persistSaveData(this.save);
  }

  private checkAchievements(): void {
    if (this.save.totalKills >= 1) this.grantAchievement('FIRST_KO');
    if (this.save.totalKills >= 10) this.grantAchievement('KO_10');
    if (this.save.totalKills >= 50) this.grantAchievement('KO_50');
    if (this.save.awakenedAnomalies.length >= 1) this.grantAchievement('FIRST_AWAKEN');
    if (this.save.awakenedAnomalies.length >= 5) this.grantAchievement('AWAKEN_5');
    const hiddenIds = ['A-X01', 'A-X02', 'A-X03', 'A-X04', 'A-X05', 'A-X06', 'A-X07'];
    const unlockedHidden = hiddenIds.filter((id) => this.save.unlockedAnomalies.includes(id)).length;
    if (unlockedHidden >= 1) this.grantAchievement('UNLOCK_HIDDEN');
    if (unlockedHidden >= hiddenIds.length) this.grantAchievement('ALL_HIDDEN');
  }

  private hasDedicatedQSkill(aid?: string): boolean {
    return aid === 'A-X06' || aid === 'A-021' || aid === 'A-X07';
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => this.handleResize());
    this.canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.paused = true;
    });
    this.canvas.addEventListener('webglcontextrestored', () => {
      this.paused = false;
    });

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Tab' && this.ui.screen === 'playing') {
        e.preventDefault();
        this.ui.scoreboardOpen = true;
        this.ui.renderVisibility();
        return;
      }
      if (e.code === 'Escape') {
        if (this.ui.activeModal !== null) this.ui.openModal(null);
        return;
      }
      this.keys.add(e.code);
      if (this.ui.screen === 'playing' && this.ui.activeModal === null) {
        if (e.code === 'Digit1' && this.sim.pendingBathChoice?.active) {
          this.sim.chooseBathTemp(0);
          return;
        }
        if (e.code === 'Digit2' && this.sim.pendingBathChoice?.active) {
          this.sim.chooseBathTemp(1);
          return;
        }
        if (e.code === 'KeyE') {
          if (this.inLobby && this.activeLobbyTerminal) {
            this.audio.unlock();
            this.audio.playClick();
            this.interactLobbyTerminal();
          } else {
            this.mouseAbilityQueued = true;
          }
        } else if (e.code === 'KeyQ') {
          const p = this.sim.getPlayer();
          if (this.hasDedicatedQSkill(p?.anomalyId)) {
            this.mouseQQueued = true;
          } else {
            this.mouseAbilityQueued = true;
          }
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      if (e.code === 'Tab') {
        this.ui.scoreboardOpen = false;
        this.ui.renderVisibility();
      }
      this.keys.delete(e.code);
    });

    this.canvas.addEventListener('mousedown', (e) => {
      this.audio.unlock();
      if (this.ui.screen !== 'playing' || this.ui.activeModal !== null) return;
      if (e.button === 0) {
        this.mouseAttackQueued = true;
        this.isDraggingCamera = true;
        this.lastMouseX = e.clientX;
        this.lastMouseY = e.clientY;
        if (!document.pointerLockElement && this.canvas.requestPointerLock) {
          try { this.canvas.requestPointerLock(); } catch { /* optional */ }
        }
      } else if (e.button === 2) {
        this.isDraggingCamera = true;
        this.lastMouseX = e.clientX;
        this.lastMouseY = e.clientY;
      }
    });

    window.addEventListener('mouseup', () => {
      this.isDraggingCamera = false;
    });

    window.addEventListener('mousemove', (e) => {
      if (this.ui.screen !== 'playing' || this.ui.activeModal !== null) return;
      const sens = 0.0032 * this.save.settings.mouseSensitivity;
      if (document.pointerLockElement === this.canvas) {
        this.cameraYaw -= e.movementX * sens;
        this.cameraPitch = Math.max(-0.35, Math.min(1.05, this.cameraPitch + e.movementY * sens));
      } else if (this.isDraggingCamera) {
        const dx = e.clientX - this.lastMouseX;
        const dy = e.clientY - this.lastMouseY;
        this.lastMouseX = e.clientX;
        this.lastMouseY = e.clientY;
        this.cameraYaw -= dx * sens * 1.4;
        this.cameraPitch = Math.max(-0.35, Math.min(1.05, this.cameraPitch + dy * sens * 1.4));
      }
    });
  }

  private handleResize(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / Math.max(1, h);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this.hudCanvas.width = w;
    this.hudCanvas.height = h;
  }

  private sampleInput(): PlayerInputState {
    let moveX = this.touchOut.moveX;
    let moveZ = this.touchOut.moveZ;
    let jumpPressed = this.touchOut.jump;
    let dashPressed = this.touchOut.dash;
    let ukemiPressed = this.touchOut.ukemi;
    let attackPressed = this.touchOut.attack || this.mouseAttackQueued;
    let abilityPressed = this.touchOut.ability || this.mouseAbilityQueued;
    let qPressed = this.touchOut.qSkill || this.mouseQQueued;

    this.mouseAttackQueued = false;
    this.mouseAbilityQueued = false;
    this.mouseQQueued = false;

    if (this.ui.screen === 'playing' && this.ui.activeModal === null) {
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) moveZ += 1;
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) moveZ -= 1;
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) moveX += 1;
      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) moveX -= 1;
      if (this.keys.has('Space')) jumpPressed = true;
      if (this.keys.has('ShiftLeft') || this.keys.has('ShiftRight')) dashPressed = true;
      if (this.keys.has('KeyC') || this.keys.has('KeyR')) ukemiPressed = true;
      if (this.keys.has('KeyJ') || this.keys.has('KeyF')) attackPressed = true;
      if (this.keys.has('KeyE')) abilityPressed = true;
      if (this.keys.has('KeyQ')) {
        if (this.hasDedicatedQSkill(this.sim.getPlayer()?.anomalyId)) qPressed = true;
        else abilityPressed = true;
      }

      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const gp = pads[0];
      if (gp) {
        if (Math.abs(gp.axes[0] ?? 0) > 0.18) moveX += gp.axes[0];
        if (Math.abs(gp.axes[1] ?? 0) > 0.18) moveZ -= gp.axes[1];
        if (Math.abs(gp.axes[2] ?? 0) > 0.18) this.cameraYaw -= gp.axes[2] * 0.045;
        if (Math.abs(gp.axes[3] ?? 0) > 0.18) {
          this.cameraPitch = Math.max(-0.35, Math.min(1.05, this.cameraPitch + gp.axes[3] * 0.035));
        }
        const b0 = Boolean(gp.buttons[0]?.pressed);
        const b1 = Boolean(gp.buttons[1]?.pressed);
        const b2 = Boolean(gp.buttons[2]?.pressed);
        const b3 = Boolean(gp.buttons[3]?.pressed);
        const lb = Boolean(gp.buttons[4]?.pressed);
        const rb = Boolean(gp.buttons[5]?.pressed);
        if (b0 && !this.prevGpButtons[0]) jumpPressed = true;
        if (b1 && !this.prevGpButtons[1]) dashPressed = true;
        if ((b2 && !this.prevGpButtons[2]) || (rb && !this.prevGpButtons[5])) attackPressed = true;
        if (b3 && !this.prevGpButtons[3]) abilityPressed = true;
        if (lb && !this.prevGpButtons[4]) qPressed = true;
        this.prevGpButtons = [b0, b1, b2, b3, lb, rb];
      }
    } else {
      moveX = 0; moveZ = 0; jumpPressed = false; dashPressed = false; ukemiPressed = false; attackPressed = false; abilityPressed = false; qPressed = false;
    }

    return {
      moveX: Math.max(-1, Math.min(1, moveX)),
      moveZ: Math.max(-1, Math.min(1, moveZ)),
      jumpPressed,
      dashPressed,
      ukemiPressed,
      attackPressed,
      abilityPressed,
      qPressed,
      cameraYaw: this.cameraYaw,
      cameraPitch: this.cameraPitch,
    };
  }

  private updateCamera(dt: number): void {
    const player = this.sim.getPlayer();
    if (this.ui.screen !== 'playing' || !player) {
      const t = performance.now() * 0.00022;
      this.camera.position.set(Math.cos(t) * 28, 15.5, Math.sin(t) * 28);
      this.camera.lookAt(0, 1.5, 0);
      return;
    }

    const camDist = 8.8;
    const targetY = player.y + 1.85;
    const offsetX = Math.sin(this.cameraYaw) * Math.cos(this.cameraPitch) * camDist;
    const offsetY = Math.sin(this.cameraPitch) * camDist + 1.4;
    const offsetZ = Math.cos(this.cameraYaw) * Math.cos(this.cameraPitch) * camDist;

    const shake = this.vfx.shakeIntensity;
    const sx = shake > 0.01 ? (Math.random() - 0.5) * shake : 0;
    const sy = shake > 0.01 ? (Math.random() - 0.5) * shake : 0;

    const desiredPos = new THREE.Vector3(player.x + offsetX + sx, targetY + offsetY + sy, player.z + offsetZ);
    this.camera.position.lerp(desiredPos, Math.min(1, dt * 16));
    this.camera.lookAt(player.x, targetY, player.z);

    this.dirLight.position.set(player.x + 22, player.y + 38, player.z + 18);
    this.dirLight.target.position.set(player.x, player.y, player.z);
    this.dirLight.target.updateMatrixWorld();
  }

  private renderHudCanvas(): void {
    const ctx = this.hudCtx;
    const w = this.hudCanvas.width;
    const h = this.hudCanvas.height;
    ctx.clearRect(0, 0, w, h);
    if (this.ui.screen !== 'playing' || this.ui.activeModal !== null) return;

    ctx.textAlign = 'center';

    if (this.inLobby) {
      const p = this.sim.getPlayer();
      if (p) {
        const labels = this.lobby.getLabels(p.x, p.z, this.save, this.room.mapId);
        for (const lb of labels) {
          this.tmpVec.set(lb.x, lb.y, lb.z);
          this.tmpVec.project(this.camera);
          if (this.tmpVec.z > 1) continue;
          const sx = (this.tmpVec.x * 0.5 + 0.5) * w;
          const sy = (-this.tmpVec.y * 0.5 + 0.5) * h;
          if (sx < -140 || sx > w + 140 || sy < -60 || sy > h + 60) continue;

          const isMajor = lb.emphasis === 'portal' || lb.emphasis === 'terminal';
          const isNear = lb.emphasis === 'stand_near' || lb.emphasis === 'map';
          const titleFont = isMajor
            ? '700 13px ChakraPetch, sans-serif'
            : isNear
              ? '700 12px ChakraPetch, sans-serif'
              : '700 10px ChakraPetch, sans-serif';
          const subFont = '400 10px SpaceMono, sans-serif';

          ctx.font = titleFont;
          const titleW = ctx.measureText(lb.title).width;
          ctx.font = subFont;
          const subW = lb.subtitle ? ctx.measureText(lb.subtitle).width : 0;
          const boxW = Math.max(titleW, subW) + 18;
          const boxH = lb.subtitle ? (isMajor ? 38 : 34) : 22;

          ctx.fillStyle = lb.active ? 'rgba(26, 12, 16, 0.9)' : 'rgba(10, 13, 19, 0.82)';
          ctx.fillRect(sx - boxW / 2, sy - boxH / 2, boxW, boxH);
          ctx.strokeStyle = lb.accent;
          ctx.lineWidth = isMajor || lb.active ? 2 : 1;
          ctx.strokeRect(sx - boxW / 2, sy - boxH / 2, boxW, boxH);

          // Left industrial accent bar
          ctx.fillStyle = lb.accent;
          ctx.fillRect(sx - boxW / 2, sy - boxH / 2, 4, boxH);

          ctx.font = titleFont;
          ctx.fillStyle = '#f2f6fb';
          ctx.fillText(lb.title, sx + 1, lb.subtitle ? sy - 3 : sy + 4);
          if (lb.subtitle) {
            ctx.font = subFont;
            ctx.fillStyle = lb.accent;
            ctx.fillText(lb.subtitle, sx + 1, sy + 11);
          }
        }
      }
    } else {
      const player = this.sim.getPlayer();
      for (const f of this.sim.fighters) {
        if (!f.alive || f.isPlayer) continue;
        this.tmpVec.set(f.x, f.y + (f.isBoss ? 3.2 : 2.35), f.z);
        this.tmpVec.project(this.camera);
        if (this.tmpVec.z > 1) continue;
        const sx = (this.tmpVec.x * 0.5 + 0.5) * w;
        const sy = (-this.tmpVec.y * 0.5 + 0.5) * h;
        if (sx < -60 || sx > w + 60 || sy < -40 || sy > h + 40) continue;

        const barW = f.isBoss ? 86 : 56;
        const barH = 6;
        ctx.fillStyle = 'rgba(10, 12, 16, 0.78)';
        ctx.fillRect(sx - barW / 2 - 1, sy - barH / 2 - 1, barW + 2, barH + 2);
        ctx.fillStyle = f.isBoss ? '#ff0044' : f.isResearchTarget ? '#34d399' : '#e6242f';
        ctx.fillRect(sx - barW / 2, sy - barH / 2, barW * Math.max(0, f.hp / f.maxHp), barH);

        const bounty = getBountyTier(f.bountyStreak);
        ctx.font = '700 11px ChakraPetch, sans-serif';
        ctx.fillStyle = bounty ? bounty.colorHex : f.isResearchTarget ? '#34d399' : '#eef2f7';
        const tag = bounty ? `[賞金首:${bounty.rank}] ` : f.isResearchTarget ? '[研究対象] ' : '';
        ctx.fillText(`${tag}${f.name}`, sx, sy - 7);

        if (player && player.equippedSupport === 'SUP_LENS') {
          const slowStk = f.resistances.slow.stacks;
          ctx.font = '400 10px SpaceMono, sans-serif';
          ctx.fillStyle = '#38bdf8';
          ctx.fillText(`HP:${Math.round(f.hp)} 耐性:${slowStk}/3`, sx, sy + 13);
        }
      }

      // Floating Temperature Display above summoned Bathtubs (1D100 BATH)
      for (const tub of this.sim.bathtubs) {
        this.tmpVec.set(tub.x, tub.y + 2.35, tub.z);
        this.tmpVec.project(this.camera);
        if (this.tmpVec.z > 1) continue;
        const sx = (this.tmpVec.x * 0.5 + 0.5) * w;
        const sy = (-this.tmpVec.y * 0.5 + 0.5) * h;
        if (sx < -100 || sx > w + 100 || sy < -50 || sy > h + 50) continue;

        const label = tub.isFusionUnlock
          ? '異常な浴槽 [触れて解放]'
          : `水温 ${tub.temp}℃ (${Math.ceil(tub.life)}s)`;
        const borderCol = tub.isFusionUnlock
          ? '#c084fc'
          : tub.temp >= 100
            ? '#ff0044'
            : tub.temp <= 20
              ? '#60d5ff'
              : tub.temp >= 36 && tub.temp <= 42
                ? '#34d399'
                : '#fbbf24';
        ctx.font = '700 13px SpaceMono, sans-serif';
        const tw = ctx.measureText(label).width + 18;
        ctx.fillStyle = 'rgba(10, 13, 20, 0.88)';
        ctx.fillRect(sx - tw / 2, sy - 14, tw, 24);
        ctx.strokeStyle = borderCol;
        ctx.lineWidth = 2;
        ctx.strokeRect(sx - tw / 2, sy - 14, tw, 24);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(label, sx, sy + 2);
      }

      // Support Detector: Highlight mini-event objectives
      if (player && player.equippedSupport === 'SUP_DETECTOR') {
        for (const obj of this.sim.miniEventObjects) {
          this.tmpVec.set(obj.x, obj.y + 1.4, obj.z);
          this.tmpVec.project(this.camera);
          if (this.tmpVec.z > 1) continue;
          const sx = (this.tmpVec.x * 0.5 + 0.5) * w;
          const sy = (-this.tmpVec.y * 0.5 + 0.5) * h;
          const dist = Math.hypot(obj.x - player.x, obj.z - player.z);
          ctx.font = '700 11px SpaceMono, sans-serif';
          ctx.fillStyle = '#38bdf8';
          ctx.fillText(`[探知 ${dist.toFixed(0)}m]`, sx, sy);
        }
      }
    }

    for (const ft of this.vfx.floatingTexts) {
      this.tmpVec.set(ft.x, ft.y, ft.z);
      this.tmpVec.project(this.camera);
      if (this.tmpVec.z > 1) continue;
      const sx = (this.tmpVec.x * 0.5 + 0.5) * w;
      const sy = (-this.tmpVec.y * 0.5 + 0.5) * h;
      ctx.globalAlpha = Math.max(0, Math.min(1, ft.life / ft.maxLife));
      ctx.font = '700 16px SpaceMono, sans-serif';
      ctx.fillStyle = '#000000';
      ctx.fillText(ft.text, sx + 1, sy + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, sx, sy);
    }
    ctx.globalAlpha = 1;
  }

  private stepFixed(dt: number): void {
    const input = this.sampleInput();
    if(this.online?.active){this.online.input(input);this.sim.interpolateOnline(dt);this.vfx.update(dt);return;}
    this.sim.step(dt, input);
    this.vfx.update(dt);

    // Rental countdown consumes ONLY battlefield time (FREE_BATTLE), never Lobby or Training
    if (
      this.sim.mode === 'FREE_BATTLE' &&
      this.save.rental.anomalyId &&
      this.save.rental.anomalyId === this.save.equippedAnomaly &&
      this.save.rental.remainingSec > 0
    ) {
      this.save.rental.remainingSec = Math.max(0, this.save.rental.remainingSec - dt);
      if (this.save.rental.remainingSec <= 0) {
        this.save.rental.remainingSec = 0;
        this.ui.showToast('レンタル期間(5分)が終了しました', 3.0);
        persistSaveData(this.save);
      }
    }

    if (this.inLobby && this.ui.activeModal === null) {
      const p = this.sim.getPlayer();
      if (p) {
        const res = this.lobby.update(dt, p.x, p.z, this.save, this.room.mapId);
        this.activeLobbyTerminal = res.nearestTerminal;
        if (res.nearestTerminal) {
          this.ui.setLobbyPrompt(
            `[E] / タップ: ${res.nearestTerminal.title} を開く`,
            res.nearestTerminal.accentHex
          );
        } else {
          this.ui.setLobbyPrompt(null);
        }

        if (res.steppedStandId) {
          const def = ANOMALY_MAP[res.steppedStandId];
          if (def) {
            if (this.save.unlockedAnomalies.includes(def.id)) {
              if (this.save.equippedAnomaly !== def.id) {
                this.save.equippedAnomaly = def.id;
                const isAwk = this.isAwakenedActive(def.id);
                this.sim.setPlayerAnomaly(def.id, isAwk);
                this.save.anomalyUses[def.id] = (this.save.anomalyUses[def.id] ?? 0) + 1;
                persistSaveData(this.save);
                this.audio.playClick();
                this.vfx.spawnRing(p.x, p.y + 0.25, p.z, def.color, 0.4, 3.2, 0.35);
                this.ui.refreshTitleCard();
                this.ui.showToast(
                  `異常物品装備: ${def.code} ${def.name}${isAwk ? ' [覚醒]' : ''}`,
                  2.2
                );
              }
            } else {
              this.ui.showToast(`未解放 // ${def.code}: ${def.unlockDesc}`, 3.2);
            }
          }
        }

        if (res.steppedMapId) {
          this.room.mapId = res.steppedMapId;
          this.audio.playClick();
          this.vfx.spawnRing(p.x, p.y + 0.25, p.z, 0xe6242f, 0.4, 2.8, 0.35);
          this.ui.refreshTitleCard();
          this.ui.showToast(`出撃マップ設定: ${MAP_INFO[res.steppedMapId].code}`, 2.2);
        }

        if (res.triggeredPortal) {
          this.audio.playUnlock();
          this.ui.showToast(
            res.triggeredPortal === 'FREE_BATTLE'
              ? `FREE BATTLE 出撃 // ${MAP_INFO[this.room.mapId].name}`
              : 'TRAINING 検証アリーナへ転送',
            2.4
          );
          this.startMatch(res.triggeredPortal, this.room.mapId);
          return;
        }
      }
    }

    this.syncWindowGameState();
  }

  private syncWindowGameState(): void {
    const p = this.sim.getPlayer();
    if (!window.game) return;
    const myTub = p ? this.sim.bathtubs.find((b) => b.ownerId === p.id && !b.isFusionUnlock) : undefined;
    window.game.state = {
      version: '2.0',
      screen: this.ui.screen,
      inLobby: this.inLobby,
      score: p?.kills ?? 0,
      lives: p?.alive ? 1 : 0,
      mode: this.sim.mode,
      mapId: this.currentMap?.id ?? 'LOBBY',
      selectedMapId: this.room.mapId,
      activeDisaster: this.sim.activeDisaster,
      activeMiniEvent: this.sim.activeMiniEvent,
      fighterCount: this.sim.fighters.filter((f) => !f.isClone).length,
      player: {
        x: Number((p?.x ?? 0).toFixed(2)),
        y: Number((p?.y ?? 0).toFixed(2)),
        z: Number((p?.z ?? 0).toFixed(2)),
        hp: Math.round(p?.hp ?? 0),
        maxHp: p?.maxHp ?? 100,
        anomalyId: p?.anomalyId ?? this.save.equippedAnomaly,
        isAwakened: p?.isAwakened ?? false,
        equippedSupport: p?.equippedSupport ?? this.save.equippedSupport,
        abilityCooldown: Number((p?.abilityCd ?? 0).toFixed(2)),
        qCooldown: Number((p?.qCd ?? 0).toFixed(2)),
        starShotTimer: Number((p?.starShotTimer ?? 0).toFixed(2)),
        kills: p?.kills ?? 0,
        deaths: p?.deaths ?? 0,
        streakKills: p?.streakKills ?? 0,
        bountyRank: p ? (getBountyTier(p.bountyStreak)?.rank ?? null) : null,
        airDashUsed: p?.airDashUsed ?? false,
        ledgeGrabbing: (p?.ledgeGrabTimer ?? 0) > 0,
        lastDiceRoll: p?.lastDiceRoll ?? null,
        activeBathTemp: myTub?.temp ?? null,
        alive: p?.alive ?? false,
      },
      boss: this.sim.voidWarden.active
        ? {
            active: true,
            name: this.sim.voidWarden.name,
            hp: Math.round(this.sim.voidWarden.hp),
            maxHp: this.sim.voidWarden.maxHp,
            phase: this.sim.voidWarden.phase,
          }
        : null,
      unlockedCount: this.save.unlockedAnomalies.length,
      awakenedCount: this.save.awakenedAnomalies.length,
      discoveredFusionCount: this.save.discoveredFusions.length,
      quality: this.save.settings.quality,
    };
  }

  private registerWindowGame(): void {
    window.game = {
      state: {
        version: '2.0',
        screen: 'playing',
        inLobby: true,
        score: 0,
        lives: 1,
        mode: 'LOBBY',
        mapId: 'LOBBY',
        selectedMapId: this.room.mapId,
        activeDisaster: null,
        activeMiniEvent: null,
        fighterCount: 1,
        player: {
          x: 0, y: 1.5, z: 15.5, hp: 100, maxHp: 100,
          anomalyId: 'A-001', isAwakened: false, equippedSupport: 'NONE',
          abilityCooldown: 0, qCooldown: 0, starShotTimer: 0,
          kills: 0, deaths: 0, streakKills: 0, bountyRank: null,
          airDashUsed: false, ledgeGrabbing: false, lastDiceRoll: null, activeBathTemp: null, alive: true,
        },
        boss: null,
        unlockedCount: this.save.unlockedAnomalies.length,
        awakenedCount: this.save.awakenedAnomalies.length,
        discoveredFusionCount: this.save.discoveredFusions.length,
        quality: this.save.settings.quality,
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        for (let i = 0; i < steps; i++) this.stepFixed(1 / 60);
      },
      pause: () => { this.paused = true; },
      resume: () => { this.paused = false; },
      enterLobby: () => { this.enterLobby(); },
      enterVoidRift: () => { this.enterVoidRift(); },
      movePlayerTo: (x: number, z: number) => {
        this.sim.teleportPlayer(x, 0.5, z);
        this.stepFixed(1 / 60);
      },
      startMatch: (mode, mapId) => { this.startMatch(mode ?? this.room.mode, mapId ?? this.room.mapId); },
      setAnomaly: (id: string) => {
        this.save.equippedAnomaly = id;
        this.sim.setPlayerAnomaly(id, this.isAwakenedActive(id));
        this.ui.refreshTitleCard();
        this.syncWindowGameState();
      },
      setSupport: (id: SupportId) => {
        this.save.equippedSupport = id;
        this.sim.setPlayerSupport(id);
        this.ui.refreshTitleCard();
        this.syncWindowGameState();
      },
      toggleAwakenedForm: (id: string, enabled?: boolean) => this.toggleAwakenedForm(id, enabled),
      completeAwakeningForTest: (id: string) => {
        const awk = AWAKENING_MAP[id];
        if (!awk) return;
        for (const q of awk.quests) this.save.questProgress[q.id] = q.target;
        this.checkAwakeningCompletion(id);
      },
      unlockAnomalyForTest: (id: string) => {
        if (!this.save.unlockedAnomalies.includes(id)) {
          this.save.unlockedAnomalies.push(id);
          persistSaveData(this.save);
          this.ui.refreshTitleCard();
          this.syncWindowGameState();
        }
      },
      triggerQSkill: () => {
        const p = this.sim.getPlayer();
        if (p && p.alive && this.hasDedicatedQSkill(p.anomalyId)) {
          this.sim.performQSkill(p, this.cameraYaw);
          this.syncWindowGameState();
        }
      },
      triggerAbility: () => {
        const p = this.sim.getPlayer();
        if (p && p.alive) {
          if (p.anomalyId === 'A-X06' && p.isAwakened && p.starShotTimer > 0) {
            this.sim.triggerCrystalBurst(p);
          } else {
            this.sim.performAbility(p, this.cameraYaw);
          }
          this.syncWindowGameState();
        }
      },
      triggerAttack: () => {
        this.mouseAttackQueued = true;
        this.stepFixed(1 / 60);
      },
      triggerDisaster: (id: DisasterId) => {
        this.sim.triggerDisaster(id);
        this.syncWindowGameState();
      },
      triggerMiniEvent: (id: MiniEventId) => {
        this.sim.triggerMiniEvent(id);
        this.syncWindowGameState();
      },
      chooseBathTemp: (index: 0 | 1) => {
        this.sim.chooseBathTemp(index);
        this.syncWindowGameState();
      },
      spawnWaterPuddleAhead: () => {
        this.sim.spawnWaterPuddleAhead();
      },
      openModal: (tab: string | null) => {
        this.ui.openModal((tab as ModalTab) ?? null);
      },
    };
  }

  private loop = (time?: number): void => {
    requestAnimationFrame(this.loop);
    this.timer.update(time);
    const dt = Math.min(0.05, this.timer.getDelta());

    if (!this.paused) {
      this.accumulator += dt;
      const fixedStep = 1 / 60;
      while (this.accumulator >= fixedStep) {
        this.stepFixed(fixedStep);
        this.accumulator -= fixedStep;
      }
    }

    this.updateCamera(dt);
    this.renderer.render(this.scene, this.camera);
    this.renderHudCanvas();

    const p = this.sim.getPlayer();
    this.ui.updateHud(dt, {
      mode: this.sim.mode,
      hp: p?.hp ?? 0,
      maxHp: p?.maxHp ?? 100,
      damageTaken: p?.damageTaken ?? 0,
      anomalyId: p?.anomalyId ?? this.save.equippedAnomaly,
      isAwakened: p?.isAwakened ?? false,
      abilityCd: p?.abilityCd ?? 0,
      qCd: p?.qCd ?? 0,
      starShotTimer: p?.starShotTimer ?? 0,
      dashCd: p?.dashCd ?? 0,
      kills: p?.kills ?? 0,
      streakKills: p?.streakKills ?? 0,
      activeCount: this.sim.fighters.filter((f) => !f.isClone).length,
      activeDisaster: this.sim.activeDisaster,
      disasterTimer: this.sim.disasterTimer,
      activeMiniEvent: this.sim.activeMiniEvent,
      diceHud: this.sim.getDiceHudStatus(),
      bathChoice: this.online?.active?this.onlineBath:this.sim.getBathChoiceState(),
      boss: this.sim.voidWarden.active
        ? {
            active: true,
            hp: this.sim.voidWarden.hp,
            maxHp: this.sim.voidWarden.maxHp,
            phase: this.sim.voidWarden.phase,
          }
        : null,
      board: this.sim.getScoreboard(),
    });
    if(this.online?.active){const el=document.getElementById("hud-mode");if(el)el.textContent="ONLINE "+this.onlineCode+" / "+this.onlineHumans+"人";}
  };
}

new AnomalyBattleApp();
