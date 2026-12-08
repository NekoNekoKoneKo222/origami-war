import Phaser from 'phaser';
import {
  createDefaultSave,
  loadSavedData,
  persistSavedData,
  registerAutoSave,
  setTouchGamepadActive,
} from './platform';
import { AudioManager } from './audio';
import { MultiplayerClient } from './net/multiplayer';
import { BattleScene } from './scenes/BattleScene';
import { UIManager } from './ui/UIManager';
import type { MatchConfig, SavedData } from './types';

// Cancel iOS gesture zoom and accidental double-tap zoom without disabling text editing.
const editing = (target: EventTarget | null) => target instanceof Element && !!target.closest('input, textarea, select, [contenteditable="true"]');
const gameplay = (target: EventTarget | null) => target instanceof Element && !!target.closest('#game-container, #local-touch-controls');
for (const type of ['gesturestart','gesturechange','gestureend']) {
  document.addEventListener(type, e => { if (e.cancelable) e.preventDefault(); }, {passive:false,capture:true});
}
document.addEventListener('dblclick', e => { if (!editing(e.target) && e.cancelable) e.preventDefault(); }, {capture:true});
document.addEventListener('contextmenu', e => { if (!editing(e.target)) e.preventDefault(); }, {capture:true});
document.addEventListener('touchmove', e => {
  if (e.touches.length > 1 && gameplay(e.target) && e.cancelable) e.preventDefault();
}, {passive:false,capture:true});
document.addEventListener('touchend', e => {
  // Pointer controls handle actions directly, so native tap synthesis is unnecessary.
  if (gameplay(e.target) && e.cancelable) e.preventDefault();
}, {passive:false,capture:true});

async function bootstrap(): Promise<void> {
  let saveData: SavedData = createDefaultSave();
  const audio = new AudioManager(saveData.settings);
  const net = new MultiplayerClient();
  const battleScene = new BattleScene();
  battleScene.net = net;

  const unlockAudio = () => {
    audio.initOnGesture();
  };
  window.addEventListener('pointerdown', unlockAudio, { once: true });
  window.addEventListener('keydown', unlockAudio, { once: true });

  const uiRoot = document.getElementById('ui-overlay') as HTMLElement;
  let ui!: UIManager;

  ui = new UIManager(uiRoot, saveData, audio, net, {
    onStartMatch: (config: MatchConfig) => {
      audio.initOnGesture();
      audio.startBgm();
      setTouchGamepadActive(true);
      battleScene.startMatch(config);
    },
    onReturnTitle: () => {
      setTouchGamepadActive(false);
      net.disconnect();
      battleScene.startAttractDemo();
      ui.renderTitleScreen();
    },
    onSaveDataChanged: () => {
      void persistSavedData(saveData);
    },
    onSettingsChanged: (settings) => {
      audio.applySettings(settings);
      battleScene.updateSettings(settings);
    },
    onEquipIcSkill: (skill, slot) => {
      battleScene.equipCustomSkillToPlayer(skill, slot);
    },
    onTogglePause: (paused) => {
      battleScene.isPaused = paused;
    },
  });

  battleScene.bindExternal(
    audio,
    saveData.settings,
    {
      onHudUpdate: (hud, timeRemaining, mode, oppSkills) => {
        ui.updateHud(hud, timeRemaining, mode, oppSkills);
      },
      onMatchEnd: (result) => {
        setTouchGamepadActive(false);
        if(net.online && net.host) net.send({type:"end",result});
        saveData.matchesPlayed++;
        if (result.playerWon) saveData.wins++;
        void persistSavedData(saveData);
        ui.showMatchResult(result);
      },
      onTutorialAction: (act) => {
        ui.notifyTutorialAction(act);
      },
      onBanner: (text, color) => {
        ui.showBanner(text, color);
      },
    },
    () => ui.getAllFighters(),
    () => ui.getAllStages()
  );

  // Phaser 4 responsive full-viewport game config
  const gameConfig: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#070918',
    pixelArt: true,
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    scene: [battleScene],
  };

  const phaserGame = new Phaser.Game(gameConfig);

  // Handle WebGL context loss gracefully
  phaserGame.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Expose typed window.game handle for deterministic testing & debugging
  window.game = {
    get state() {
      const dbg = battleScene.getDebugState();
      return {
        screen: ui.currentScreen,
        ...dbg,
      };
    },
    sim(seconds: number) {
      battleScene.sim(seconds);
    },
    pause() {
      battleScene.isPaused = true;
    },
    resume() {
      battleScene.isPaused = false;
    },
    startQuickBattle() {
      ui.launchQuickCpuBattle();
    },
  };

  // Hydrate persistent save asynchronously without blocking boot
  const loaded = await loadSavedData();
  Object.assign(saveData, loaded);
  audio.applySettings(saveData.settings);
  battleScene.updateSettings(saveData.settings);
  if (ui.currentScreen === 'title') {
    ui.renderTitleScreen();
  }
  registerAutoSave(() => saveData);
}

void bootstrap();
