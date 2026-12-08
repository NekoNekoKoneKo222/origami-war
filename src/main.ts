import * as THREE from 'three';
import {
  CombatModeId,
  CpuDifficulty,
  FoldOperation,
  FoldType,
  GameSettings,
  MapId,
  MatchConfig,
  OrigamiBlueprint,
  OrigamiSheet,
  RecognitionReport,
  ScreenId,
} from './types';
import { createStarterBlueprints } from './origami/presets';
import { defaultRecognizer } from './origami/recognizer';
import { EditorToolMode, WorkbenchScene, snapSheetPoint } from './editor/workshopEngine';
import { CombatEngine } from './combat/combatEngine';
import { AppController, AppUi } from './ui/appUi';
import {
  DEFAULT_SETTINGS,
  decodeBlueprintCode,
  encodeBlueprintCode,
  loadCustomBlueprints,
  loadSelectedBlueprintId,
  loadSettings,
  registerAutoSave,
  saveCustomBlueprints,
  saveSelectedBlueprintId,
  saveSettings,
  setTouchGamepadCombat,
} from './platform';
import { audio } from './audio';
import { RoomState, roomManager } from './network';

function pointToSegmentDist2D(
  p: [number, number],
  a: [number, number],
  b: [number, number]
): number {
  const vx = b[0] - a[0];
  const vy = b[1] - a[1];
  const wx = p[0] - a[0];
  const wy = p[1] - a[1];
  const c1 = vx * wx + vy * wy;
  if (c1 <= 0) return Math.hypot(p[0] - a[0], p[1] - a[1]);
  const c2 = vx * vx + vy * vy;
  if (c2 <= c1) return Math.hypot(p[0] - b[0], p[1] - b[1]);
  const t = c1 / c2;
  return Math.hypot(p[0] - (a[0] + t * vx), p[1] - (a[1] + t * vy));
}

class OrigamiWarApp implements AppController {
  private canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private workbench: WorkbenchScene;
  private combat: CombatEngine;
  private ui: AppUi;
  private timer = new THREE.Timer();

  private screen: ScreenId = 'title';
  private paused = false;
  private online = false;
  private inputElapsed = 0;
  private hudElapsed = 0;
  private blueprints: OrigamiBlueprint[] = createStarterBlueprints();
  private selectedId: string;
  private settings: GameSettings = { ...DEFAULT_SETTINGS };

  // Editor state
  private editorBlueprint: OrigamiBlueprint;
  private editorReport: RecognitionReport;
  private selectedSheetId: string;
  private selectedFoldId: string | null = null;
  private hiddenSheetIds: Set<string> = new Set();
  private undoStack: OrigamiBlueprint[] = [];
  private redoStack: OrigamiBlueprint[] = [];

  private editorToolMode: EditorToolMode = 'crease';
  private snapEnabled = true;
  private defaultFoldType: FoldType = 'mountain';
  private defaultFoldSym = true;
  private defaultFoldAngle = 60;
  private defaultFoldSide: 1 | -1 = -1;

  // Live crease drawing state (supports both drag and 2-point tap)
  private pendingFoldPoints: Array<[number, number]> = [];
  private isDraggingCrease = false;
  private liveDragEnd: [number, number] | null = null;
  private activePointerId: number | null = null;

  // Direct manipulation in 'fold' mode (drag face to fold angle, or drag crease handle p1/p2)
  private directDragMode: 'none' | 'angle' | 'handle_p1' | 'handle_p2' = 'none';
  private directDragStartY = 0;
  private directDragStartAngle = 60;
  private directDragMoved = false;

  private activeMatchConfig: MatchConfig = {
    mode: 'cpu',
    map: 'school_desk',
    difficulty: 'normal',
    durationSec: 180,
  };

  constructor() {
    this.canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    const uiLayer = document.getElementById('ui-layer') as HTMLElement;

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    this.workbench = new WorkbenchScene(this.canvas, aspect);
    this.combat = new CombatEngine(aspect);

    this.selectedId = this.blueprints[0].id;
    this.editorBlueprint = structuredClone(this.blueprints[0]);
    this.selectedSheetId = this.editorBlueprint.sheets[0].id;
    this.editorReport = defaultRecognizer.analyze(this.editorBlueprint);

    this.workbench.setMode('menu');
    this.workbench.setBlueprint(this.editorBlueprint, 0);

    this.ui = new AppUi(uiLayer, this);
    roomManager.onChange = () => { if(this.screen==='room')this.ui.render(); };
    roomManager.onError = msg => this.ui.showToast(msg);
    roomManager.onLost = () => { if(this.online){this.setScreen('title');this.ui.showToast('再接続できませんでした。CPU戦は引き続き利用できます');} };
    roomManager.onStart = msg => { this.online=true;this.activeMatchConfig=msg.config;this.inputElapsed=0;this.combat.startMatch(msg.config,this.getSelectedBlueprint(),this.settings.playerName,[],{roster:msg.roster,selfId:msg.selfId,role:'client'});this.setScreen('playing'); };
    roomManager.onSnapshot = snap => {if(this.online)this.combat.applyNetworkSnapshot(snap);};
    this.ui.render();

    this.bindGlobalEvents();
    this.registerGameHandle();
    this.hydrateStorage().catch(e=>console.warn("Storage unavailable",e));

    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  private async hydrateStorage(): Promise<void> {
    const [customs, savedSel, savedSettings] = await Promise.all([
      loadCustomBlueprints(),
      loadSelectedBlueprintId(),
      loadSettings(),
    ]);
    if (customs.length > 0) {
      this.blueprints = [...createStarterBlueprints(), ...customs];
    }
    if (savedSel && this.blueprints.some((b) => b.id === savedSel)) {
      this.selectedId = savedSel;
      const bp = this.getSelectedBlueprint();
      this.editorBlueprint = structuredClone(bp);
      this.selectedSheetId = this.editorBlueprint.sheets[0].id;
      this.editorReport = defaultRecognizer.analyze(this.editorBlueprint);
      this.workbench.setBlueprint(this.editorBlueprint, 0);
    }
    this.settings = savedSettings;
    audio.applySettings(this.settings);
    this.applyQualitySetting();

    registerAutoSave(() => ({
      blueprints: this.blueprints,
      selectedId: this.selectedId,
      settings: this.settings,
    }));

    if (this.screen === 'title') {
      this.ui.render();
    }
  }

  private applyQualitySetting(): void {
    const q = this.settings.quality;
    if (q === 'low') {
      this.renderer.setPixelRatio(1);
      this.renderer.shadowMap.enabled = false;
    } else if (q === 'high') {
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      this.renderer.shadowMap.enabled = true;
    } else {
      const dpr =
        window.innerWidth <= 1024
          ? Math.min(window.devicePixelRatio, 1.5)
          : Math.min(window.devicePixelRatio, 2);
      this.renderer.setPixelRatio(dpr);
      this.renderer.shadowMap.enabled = true;
    }
  }

  private getActiveSheet(): OrigamiSheet {
    return (
      this.editorBlueprint.sheets.find((s) => s.id === this.selectedSheetId) ??
      this.editorBlueprint.sheets[0]
    );
  }

  private syncSelectedFoldVisual(): void {
    if (this.screen !== 'workshop') {
      this.workbench.showSelectedFoldIndicator(null, null);
      return;
    }
    const sheet = this.getActiveSheet();
    const fold = this.selectedFoldId
      ? sheet.folds.find((f) => f.id === this.selectedFoldId) ?? null
      : null;
    if (!fold) {
      this.selectedFoldId = null;
    }
    this.workbench.showSelectedFoldIndicator(sheet, fold);
  }

  private createAndSelectFold(p1: [number, number], p2: [number, number]): void {
    const sheet = this.getActiveSheet();
    const op: FoldOperation = {
      id: `fold_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      p1,
      p2,
      foldType: this.defaultFoldType,
      angle: this.defaultFoldType === 'cut' ? 0 : this.defaultFoldAngle,
      side: this.defaultFoldSide,
      symmetric: this.defaultFoldSym,
      isHinge: false,
      altAngle: this.defaultFoldAngle,
    };
    this.mutateEditor((bp) => {
      const target = bp.sheets.find((s) => s.id === sheet.id);
      if (target) target.folds.push(op);
    });
    this.selectedFoldId = op.id;
    this.pendingFoldPoints = [];
    this.liveDragEnd = null;
    this.workbench.showFoldLinePreview(false);
    this.syncSelectedFoldVisual();
    this.ui.render();
    this.ui.showToast('折り目を作成しました！下のバーで角度を調整できます');
  }

  private bindGlobalEvents(): void {
    const unlockOnce = () => {
      audio.unlock();
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
    window.addEventListener('pointerdown', unlockOnce);
    window.addEventListener('keydown', unlockOnce);

    window.addEventListener('resize', () => {
      const w = window.innerWidth;
      const h = Math.max(1, window.innerHeight);
      this.renderer.setSize(w, h);
      this.workbench.resize(w / h);
      this.combat.resize(w / h);
    });

    this.canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });

    window.addEventListener('blur',()=>this.combat.clearInput());
    document.addEventListener('visibilitychange',()=>{if(document.hidden)this.combat.clearInput();});
    window.addEventListener('pointercancel',()=>this.combat.clearInput());
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    window.addEventListener('keydown', (e) => {
      if (this.screen === 'playing') {
        if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
          e.preventDefault();
        }
        this.combat.onKeyDown(e.code);
      } else if (this.screen === 'workshop') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        if ((e.ctrlKey || e.metaKey) && e.code === 'KeyZ') {
          e.preventDefault();
          if (e.shiftKey) this.redoEditor();
          else this.undoEditor();
        } else if ((e.ctrlKey || e.metaKey) && e.code === 'KeyY') {
          e.preventDefault();
          this.redoEditor();
        } else if (e.code === 'Escape') {
          if (this.pendingFoldPoints.length > 0) {
            this.clearPendingFoldPoints();
            this.ui.render();
          } else if (this.selectedFoldId) {
            this.selectFold(null);
          }
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      if (this.screen === 'playing') {
        this.combat.onKeyUp(e.code);
      }
    });

    const getNdc = (clientX: number, clientY: number): [number, number] => {
      const rect = this.canvas.getBoundingClientRect();
      return [
        ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1,
        -((clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1,
      ];
    };

    this.canvas.addEventListener('pointermove', (e) => {
      const [nx, ny] = getNdc(e.clientX, e.clientY);
      if (this.screen === 'playing') {
        this.combat.onPointerMove(nx, ny);
        return;
      }
      if (this.screen !== 'workshop') return;

      if (this.editorToolMode === 'crease') {
        const sheet = this.getActiveSheet();
        const rawPt = this.workbench.raycastSheetPoint(nx, ny, sheet);

        if (this.isDraggingCrease && this.pendingFoldPoints.length === 1 && e.pointerId === this.activePointerId) {
          if (rawPt) {
            const snapped = snapSheetPoint(rawPt, this.pendingFoldPoints[0], this.snapEnabled);
            this.liveDragEnd = snapped.uv;
            this.workbench.showFoldLinePreview(
              true,
              sheet,
              this.pendingFoldPoints[0],
              snapped.uv,
              { symmetric: this.defaultFoldSym, snapped: snapped.snapped }
            );
            this.workbench.updateHoverMarker(true, sheet, snapped.uv, snapped.snapped);
          }
        } else if (this.pendingFoldPoints.length === 1 && rawPt) {
          // 2-point tap mode live preview while hovering for 2nd point
          const snapped = snapSheetPoint(rawPt, this.pendingFoldPoints[0], this.snapEnabled);
          this.workbench.showFoldLinePreview(
            true,
            sheet,
            this.pendingFoldPoints[0],
            snapped.uv,
            { symmetric: this.defaultFoldSym, snapped: snapped.snapped }
          );
          this.workbench.updateHoverMarker(true, sheet, snapped.uv, snapped.snapped);
        } else if (rawPt) {
          const snapped = snapSheetPoint(rawPt, null, this.snapEnabled);
          this.workbench.updateHoverMarker(true, sheet, snapped.uv, snapped.snapped);
        } else {
          this.workbench.updateHoverMarker(false);
        }
      } else {
        this.workbench.updateHoverMarker(false);
      }
    });

    this.canvas.addEventListener('pointerdown', (e) => {
      const [nx, ny] = getNdc(e.clientX, e.clientY);
      if (this.screen === 'playing') {
        this.combat.onPointerDown(e.button, nx, ny);
        return;
      }
      if (this.screen !== 'workshop' || e.button !== 0) return;

      if (this.editorToolMode === 'crease') {
        let sheet = this.getActiveSheet();
        let rawPt = this.workbench.raycastSheetPoint(nx, ny, sheet);

        // If user clicked another sheet while not in the middle of a 2-point crease, auto-select it
        if (!rawPt && this.pendingFoldPoints.length === 0) {
          const anyHit = this.workbench.raycastAnySheet(nx, ny);
          if (anyHit) {
            this.selectedSheetId = anyHit.sheetId;
            this.selectedFoldId = null;
            sheet = this.getActiveSheet();
            rawPt = anyHit.uv;
          }
        }

        if (!rawPt) return;

        if (this.pendingFoldPoints.length === 1) {
          // Completing 2-point tap!
          const snapped = snapSheetPoint(rawPt, this.pendingFoldPoints[0], this.snapEnabled);
          const dist = Math.hypot(
            snapped.uv[0] - this.pendingFoldPoints[0][0],
            snapped.uv[1] - this.pendingFoldPoints[0][1]
          );
          if (dist >= 0.06) {
            this.createAndSelectFold(this.pendingFoldPoints[0], snapped.uv);
          } else {
            this.ui.showToast('もう少し離れた2点目をタップしてください');
          }
          return;
        }

        // Start a new crease (drag OR 1st point of 2-point tap)
        const snapped = snapSheetPoint(rawPt, null, this.snapEnabled);
        this.pendingFoldPoints = [snapped.uv];
        this.liveDragEnd = snapped.uv;
        this.isDraggingCrease = true;
        this.activePointerId = e.pointerId;
        this.workbench.showFoldLinePreview(true, sheet, snapped.uv, undefined, {
          symmetric: this.defaultFoldSym,
          snapped: snapped.snapped,
        });
        this.ui.updateWorkshopHintOnly();
      } else if (this.editorToolMode === 'fold') {
        const hit = this.workbench.raycastAnySheet(nx, ny);
        if (!hit) return;
        this.selectedSheetId = hit.sheetId;
        const sheet = this.getActiveSheet();
        if (sheet.folds.length > 0) {
          // Select closest fold to clicked UV point
          let bestFold = sheet.folds[sheet.folds.length - 1];
          let bestDist = Infinity;
          for (const f of sheet.folds) {
            const d1 = pointToSegmentDist2D(hit.uv, f.p1, f.p2);
            const d2 = f.symmetric
              ? pointToSegmentDist2D(hit.uv, [-f.p1[0], f.p1[1]], [-f.p2[0], f.p2[1]])
              : Infinity;
            const d = Math.min(d1, d2);
            if (d < bestDist) {
              bestDist = d;
              bestFold = f;
            }
          }
          this.selectedFoldId = bestFold.id;
        } else {
          this.selectedFoldId = null;
        }
        this.syncSelectedFoldVisual();
        this.ui.render();
      }
    });

    window.addEventListener('pointerup', (e) => {
      if (this.screen === 'playing') {
        this.combat.onPointerUp(e.button);
        return;
      }
      if (
        this.screen === 'workshop' &&
        this.isDraggingCrease &&
        e.pointerId === this.activePointerId
      ) {
        this.isDraggingCrease = false;
        this.activePointerId = null;
        if (this.pendingFoldPoints.length === 1 && this.liveDragEnd) {
          const p1 = this.pendingFoldPoints[0];
          const p2 = this.liveDragEnd;
          const dist = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
          if (dist >= 0.08) {
            // Dragged a full crease line -> create and fold immediately!
            this.createAndSelectFold(p1, p2);
          } else {
            // Short tap -> keep point 1 so user can tap point 2!
            this.ui.showToast('1点目を指定しました！もう1点をタップして折り線を完成');
            this.ui.updateWorkshopHintOnly();
          }
        }
      }
    });
  }

  private registerGameHandle(): void {
    window.game = {
      state: {
        screen: this.screen,
        score: 0,
        lives: 1,
        mode: this.activeMatchConfig.mode,
        map: this.activeMatchConfig.map,
        player: {
          x: 0,
          y: 0,
          z: 0,
          hp: 100,
          maxHp: 100,
          transformed: false,
          flying: false,
        },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(dt);
        }
        this.syncGameHandleState();
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      openScreen: (s: ScreenId) => {
        this.setScreen(s);
      },
      startQuickBattle: (mode: CombatModeId = 'cpu', map: MapId = 'school_desk') => {
        this.startMatch({ mode, map, difficulty: 'normal', durationSec: 180 });
      },
    };
  }

  private syncGameHandleState(): void {
    if (!window.game) return;
    const st = window.game.state;
    st.screen = this.screen === 'playing' && this.combat.finished ? 'gameover' : this.screen;
    st.mode = this.activeMatchConfig.mode;
    st.map = this.activeMatchConfig.map;
    if (this.screen === 'playing' || this.screen === 'gameover') {
      const p = this.combat.getPlayer();
      st.score = Math.floor(this.combat.scoreBlue);
      st.lives = p?.alive ? 1 : 0;
      if (p) {
        st.player = {
          x: Number(p.x.toFixed(2)),
          y: Number(p.y.toFixed(2)),
          z: Number(p.z.toFixed(2)),
          hp: Math.ceil(p.hp),
          maxHp: p.maxHp,
          transformed: p.transformed,
          flying: p.flying,
        };
      }
    }
  }

  // AppController Implementation
  public getScreen(): ScreenId {
    return this.screen;
  }

  public setScreen(screen: ScreenId): void {
    if ((this.screen === 'room' || this.online) && screen !== 'room' && screen !== 'playing' && screen !== 'gameover') {roomManager.leave();this.online=false;}
    if ((this.screen === 'playing' || this.screen === 'gameover') && screen !== 'playing' && screen !== 'gameover') {
      this.combat.cleanup();
      setTouchGamepadCombat(false);
    }
    this.screen = screen;

    if (screen === 'workshop') {
      this.workbench.setMode('workshop');
      this.workbench.setEditorToolMode(this.editorToolMode);
      this.workbench.setBlueprint(this.editorBlueprint, 0);
      this.syncSelectedFoldVisual();
      audio.playBgm('workshop');
      setTouchGamepadCombat(false);
    } else if (screen === 'playing') {
      this.workbench.showSelectedFoldIndicator(null, null);
      audio.playBgm('battle');
      setTouchGamepadCombat(true);
    } else {
      this.workbench.setMode('menu');
      const sel = this.getSelectedBlueprint();
      this.editorReport = defaultRecognizer.analyze(sel);
      this.workbench.setBlueprint(sel, 0);
      audio.playBgm('workshop');
      setTouchGamepadCombat(false);
    }

    this.ui.render();
    this.syncGameHandleState();
  }

  public getBlueprints(): OrigamiBlueprint[] {
    return this.blueprints;
  }

  public getSelectedBlueprint(): OrigamiBlueprint {
    return this.blueprints.find((b) => b.id === this.selectedId) ?? this.blueprints[0];
  }

  public selectBlueprint(id: string): void {
    const found = this.blueprints.find((b) => b.id === id);
    if (!found) return;
    this.selectedId = found.id;
    this.editorReport = defaultRecognizer.analyze(found);
    this.workbench.setBlueprint(found, 0);
    saveSelectedBlueprintId(found.id);
    if (this.screen === 'title') this.ui.render();
  }

  public openInWorkshop(bp: OrigamiBlueprint): void {
    this.editorBlueprint = structuredClone(bp);
    this.selectedSheetId = this.editorBlueprint.sheets[0].id;
    this.selectedFoldId = null;
    this.hiddenSheetIds.clear();
    this.undoStack = [];
    this.redoStack = [];
    this.editorToolMode = 'crease';
    this.pendingFoldPoints = [];
    this.isDraggingCrease = false;
    this.liveDragEnd = null;
    this.editorReport = defaultRecognizer.analyze(this.editorBlueprint);
    this.setScreen('workshop');
  }

  public loadTemplateInWorkshop(bp: OrigamiBlueprint): void {
    this.pushEditorHistorySnapshot();
    this.editorBlueprint = structuredClone(bp);
    this.selectedSheetId = this.editorBlueprint.sheets[0].id;
    this.selectedFoldId = null;
    this.hiddenSheetIds.clear();
    this.pendingFoldPoints = [];
    this.isDraggingCrease = false;
    this.liveDragEnd = null;
    this.editorReport = defaultRecognizer.analyze(this.editorBlueprint);
    this.workbench.setBlueprint(this.editorBlueprint, 0);
    this.syncSelectedFoldVisual();
    audio.playFold();
    this.ui.render();
    this.ui.showToast(`テンプレート「${bp.name}」を読み込みました`);
  }

  public startBlankBlueprint(): void {
    this.pushEditorHistorySnapshot();
    const blank: OrigamiBlueprint = {
      id: `custom_${Date.now()}`,
      name: 'マイ折り紙',
      author: this.settings.playerName,
      originalAuthor: this.settings.playerName,
      history: [`${this.settings.playerName} がまっさらから作成`],
      isStarter: false,
      updatedAt: Date.now(),
      loadout: {
        normal: 'paper_shot',
        special: 'armor_charge',
        skillQ: 'turbo_boost',
        skillE: 'shield_guard',
      },
      sheets: [
        {
          id: `sheet_${Date.now()}`,
          name: 'メインの紙',
          width: 2.2,
          height: 2.2,
          color: '#e54d42',
          paperType: 'normal',
          offset: [0, 0.25, 0],
          rotation: [0, 0, 0],
          folds: [],
        },
      ],
    };
    this.editorBlueprint = blank;
    this.selectedSheetId = blank.sheets[0].id;
    this.selectedFoldId = null;
    this.hiddenSheetIds.clear();
    this.pendingFoldPoints = [];
    this.isDraggingCrease = false;
    this.liveDragEnd = null;
    this.editorToolMode = 'crease';
    this.workbench.setEditorToolMode('crease');
    this.editorReport = defaultRecognizer.analyze(this.editorBlueprint);
    this.workbench.setBlueprint(this.editorBlueprint, 0);
    this.workbench.setCameraPreset('iso');
    this.syncSelectedFoldVisual();
    audio.playFold();
    this.ui.render();
    this.ui.showToast('まっさらな折り紙を用意しました！紙の上をドラッグして折ってみよう');
  }

  public isSheetHidden(sheetId: string): boolean {
    return this.hiddenSheetIds.has(sheetId);
  }

  public toggleSheetVisibility(sheetId: string): void {
    if (this.hiddenSheetIds.has(sheetId)) {
      this.hiddenSheetIds.delete(sheetId);
    } else {
      this.hiddenSheetIds.add(sheetId);
    }
    this.syncSelectedFoldVisual();
    this.ui.render();
  }

  public getEditorBlueprint(): OrigamiBlueprint {
    return this.editorBlueprint;
  }

  public getEditorReport(): RecognitionReport {
    return this.editorReport;
  }

  public getSelectedSheetId(): string {
    return this.selectedSheetId;
  }

  public selectSheet(id: string): void {
    this.selectedSheetId = id;
    this.selectedFoldId = null;
    this.pendingFoldPoints = [];
    this.isDraggingCrease = false;
    this.workbench.showFoldLinePreview(false);
    this.syncSelectedFoldVisual();
    this.ui.render();
  }

  public getSelectedFoldId(): string | null {
    return this.selectedFoldId;
  }

  public selectFold(foldId: string | null): void {
    this.selectedFoldId = foldId;
    this.syncSelectedFoldVisual();
    this.ui.render();
  }

  public getEditorToolMode(): EditorToolMode {
    return this.editorToolMode;
  }

  public setEditorToolMode(mode: EditorToolMode): void {
    this.editorToolMode = mode;
    this.pendingFoldPoints = [];
    this.isDraggingCrease = false;
    this.liveDragEnd = null;
    this.workbench.showFoldLinePreview(false);
    this.workbench.setEditorToolMode(mode);

    // If switching into fold mode and no fold is selected yet, auto-select the latest fold on current sheet
    if (mode === 'fold' && !this.selectedFoldId) {
      const sheet = this.getActiveSheet();
      if (sheet.folds.length > 0) {
        this.selectedFoldId = sheet.folds[sheet.folds.length - 1].id;
      }
    }
    this.syncSelectedFoldVisual();
    this.ui.render();
  }

  public isSnapEnabled(): boolean {
    return this.snapEnabled;
  }

  public setSnapEnabled(enabled: boolean): void {
    this.snapEnabled = enabled;
    this.ui.render();
  }

  public getDefaultFoldOptions(): {
    foldType: FoldType;
    angle: number;
    side: 1 | -1;
    symmetric: boolean;
  } {
    return {
      foldType: this.defaultFoldType,
      angle: this.defaultFoldAngle,
      side: this.defaultFoldSide,
      symmetric: this.defaultFoldSym,
    };
  }

  public setDefaultFoldOptions(
    partial: Partial<{ foldType: FoldType; angle: number; side: 1 | -1; symmetric: boolean }>
  ): void {
    if (partial.foldType !== undefined) this.defaultFoldType = partial.foldType;
    if (partial.angle !== undefined) this.defaultFoldAngle = partial.angle;
    if (partial.side !== undefined) this.defaultFoldSide = partial.side;
    if (partial.symmetric !== undefined) this.defaultFoldSym = partial.symmetric;
  }

  public addPresetFold(p1: [number, number], p2: [number, number]): void {
    this.createAndSelectFold(p1, p2);
  }

  public setCameraPreset(preset: 'iso' | 'top' | 'front' | 'side'): void {
    this.workbench.setCameraPreset(preset);
    this.ui.render();
  }

  public isGridVisible(): boolean {
    return this.workbench.gridVisible;
  }

  public setGridVisible(visible: boolean): void {
    this.workbench.setGridVisible(visible);
    this.ui.render();
  }

  public isFlatView(): boolean {
    return this.workbench.isFlatView;
  }

  public setFlatTopView(flat: boolean): void {
    this.workbench.setFlatTopView(flat);
    this.ui.render();
  }

  public pushEditorHistorySnapshot(): void {
    this.undoStack.push(structuredClone(this.editorBlueprint));
    if (this.undoStack.length > 30) this.undoStack.shift();
    this.redoStack = [];
  }

  /**
   * Fast live update of the selected fold (e.g. while dragging angle slider)
   * without rebuilding DOM so dragging feels instant and smooth.
   */
  public updateSelectedFoldLive(partial: Partial<FoldOperation>): void {
    const sheet = this.getActiveSheet();
    const fold = sheet.folds.find((f) => f.id === this.selectedFoldId);
    if (!fold) return;
    Object.assign(fold, partial);
    if (!fold.isHinge && partial.angle !== undefined) {
      fold.altAngle = partial.angle;
    }
    this.editorBlueprint.updatedAt = Date.now();
    this.editorReport = defaultRecognizer.analyze(this.editorBlueprint);
    this.workbench.setBlueprint(this.editorBlueprint, this.workbench.transformPreviewT);
    this.workbench.showSelectedFoldIndicator(sheet, fold);
  }

  public mutateEditor(mutator: (bp: OrigamiBlueprint) => void, recordHistory = true): void {
    if (recordHistory) {
      this.pushEditorHistorySnapshot();
    }
    mutator(this.editorBlueprint);
    this.editorBlueprint.updatedAt = Date.now();
    this.editorReport = defaultRecognizer.analyze(this.editorBlueprint);
    this.workbench.setBlueprint(this.editorBlueprint, this.workbench.transformPreviewT);
    this.syncSelectedFoldVisual();
    audio.playFold();
    this.ui.render();
  }

  public undoEditor(): void {
    const prev = this.undoStack.pop();
    if (!prev) return;
    this.redoStack.push(structuredClone(this.editorBlueprint));
    this.editorBlueprint = prev;
    if (!this.editorBlueprint.sheets.some((s) => s.id === this.selectedSheetId)) {
      this.selectedSheetId = this.editorBlueprint.sheets[0].id;
    }
    this.editorReport = defaultRecognizer.analyze(this.editorBlueprint);
    this.workbench.setBlueprint(this.editorBlueprint, 0);
    this.syncSelectedFoldVisual();
    this.ui.render();
  }

  public redoEditor(): void {
    const next = this.redoStack.pop();
    if (!next) return;
    this.undoStack.push(structuredClone(this.editorBlueprint));
    this.editorBlueprint = next;
    this.editorReport = defaultRecognizer.analyze(this.editorBlueprint);
    this.workbench.setBlueprint(this.editorBlueprint, 0);
    this.syncSelectedFoldVisual();
    this.ui.render();
  }

  public canUndo(): boolean {
    return this.undoStack.length > 0;
  }

  public canRedo(): boolean {
    return this.redoStack.length > 0;
  }

  public saveEditorBlueprint(): void {
    const copy = structuredClone(this.editorBlueprint);
    if (copy.isStarter) {
      copy.id = `custom_${Date.now()}`;
      copy.isStarter = false;
      copy.name = copy.name.includes('改') ? copy.name : `${copy.name} 改`;
      copy.author = this.settings.playerName;
      copy.history = [...copy.history, `${this.settings.playerName} が改造`].slice(-10);
      this.blueprints.push(copy);
    } else {
      const idx = this.blueprints.findIndex((b) => b.id === copy.id);
      copy.author = this.settings.playerName;
      copy.history = [...copy.history, `${this.settings.playerName} が保存`].slice(-10);
      if (idx >= 0) this.blueprints[idx] = copy;
      else this.blueprints.push(copy);
    }
    this.editorBlueprint = structuredClone(copy);
    this.selectedId = copy.id;
    saveCustomBlueprints(this.blueprints);
    saveSelectedBlueprintId(this.selectedId);
    this.ui.showToast(`「${copy.name}」を保存しました！`);
  }

  public setTransformPreview(t: number): void {
    this.workbench.setTransformPreview(t);
  }

  public getTransformPreview(): number {
    return this.workbench.transformPreviewT;
  }

  public getPendingFoldPoints(): Array<[number, number]> {
    return this.pendingFoldPoints;
  }

  public clearPendingFoldPoints(): void {
    this.pendingFoldPoints = [];
    this.isDraggingCrease = false;
    this.liveDragEnd = null;
    this.workbench.showFoldLinePreview(false);
  }

  public exportBlueprintCode(bp: OrigamiBlueprint): string {
    return encodeBlueprintCode(bp);
  }

  public importBlueprintCode(code: string): boolean {
    const decoded = decodeBlueprintCode(code, this.settings.playerName);
    if (!decoded) return false;
    this.blueprints.push(decoded);
    this.selectedId = decoded.id;
    saveCustomBlueprints(this.blueprints);
    saveSelectedBlueprintId(this.selectedId);
    return true;
  }

  public deleteBlueprint(id: string): void {
    const target = this.blueprints.find((b) => b.id === id);
    if (!target || target.isStarter) return;
    this.blueprints = this.blueprints.filter((b) => b.id !== id);
    if (this.selectedId === id) {
      this.selectedId = this.blueprints[0].id;
    }
    saveCustomBlueprints(this.blueprints);
    saveSelectedBlueprintId(this.selectedId);
    this.ui.showToast('設計図を削除しました');
  }

  public getSettings(): GameSettings {
    return this.settings;
  }

  public updateSettings(partial: Partial<GameSettings>): void {
    this.settings = { ...this.settings, ...partial };
    audio.applySettings(this.settings);
    this.applyQualitySetting();
    saveSettings(this.settings);
  }

  public startMatch(config: MatchConfig): void {
    if(config.roomCode){roomManager.start();return;}
    if(this.online || this.screen==='room'){roomManager.leave();this.online=false;}
    this.activeMatchConfig = { ...config };
    const playerBp = this.getSelectedBlueprint();
    const botBps = createStarterBlueprints();
    this.combat.startMatch(config, playerBp, this.settings.playerName, botBps);
    this.setScreen('playing');
  }

  public getRoom(): RoomState | null {
    return roomManager.currentRoom;
  }

  public createRoom(): void {
    roomManager.createRoom(this.settings.playerName, this.getSelectedBlueprint());
  }

  public joinRoom(code: string): void {
    roomManager.joinRoom(code, this.settings.playerName, this.getSelectedBlueprint());
  }

  public openLobby(): void {roomManager.openLobby();}
  public networkStatus(): string {return roomManager.status;}
  public updateRoom(mode: CombatModeId, map: MapId, diff: CpuDifficulty, cpu?: boolean): void {
    roomManager.updateRoomConfig(mode, map, diff,cpu);
  }

  public triggerCombatAction(action: 'normal' | 'special' | 'dodge' | 'q' | 'e' | 'transform' | 'flight'): void {
    this.combat.triggerPlayerAction(action);
  }

  public setCombatVirtualMove(x: number, z: number): void {
    this.combat.setVirtualMove(x, z);
  }

  public showToast(msg: string): void {
    this.ui.showToast(msg);
  }

  public playUiClick(): void {
    audio.playUiClick();
  }

  private stepSimulation(dt: number): void {
    if (this.paused && !this.online) return;
    if (this.screen === 'playing' || this.screen === 'gameover') {
      if(this.online){this.inputElapsed+=dt;if(this.inputElapsed>=.05){this.inputElapsed=0;const input=this.combat.collectNetworkInput();roomManager.sendInput(input);}}
      this.combat.update(dt);
      this.hudElapsed+=dt;if(this.hudElapsed>=.067){this.hudElapsed=0;this.ui.updateCombatHud(this.combat.getHudSnapshot());const node=document.getElementById('net-status');if(node){node.textContent=this.online?(roomManager.connected?`オンライン ${roomManager.latency} ms`:'通信切断・再接続中…'):'CPU / オフライン';}}
    } else {
      this.workbench.update(dt);
    }
  }

  private animate(time: number): void {
    requestAnimationFrame(this.animate);
    this.timer.update(time);
    const dt = Math.min(0.05, Math.max(0.001, this.timer.getDelta()));
    this.stepSimulation(dt);
    this.syncGameHandleState();

    if (this.screen === 'playing' || this.screen === 'gameover') {
      this.renderer.render(this.combat.scene, this.combat.camera);
    } else {
      this.renderer.render(this.workbench.scene, this.workbench.camera);
    }
  }
}

new OrigamiWarApp();
