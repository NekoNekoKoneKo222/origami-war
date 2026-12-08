import Phaser from 'phaser';
import type { GameMode } from './types';
import { ClientNet } from './net/clientNet';
import { GameScene } from './scenes/GameScene';
import { UIController } from './ui/uiController';
import { ReplayRecorder } from './game/replayRecorder';
import { soundManager } from './audio/soundManager';

let gameSceneRef: GameScene | null = null;
let uiRef: UIController | null = null;
let netRef: ClientNet | null = null;

async function boot(): Promise<void> {
  try {
    await Promise.race([
      document.fonts?.ready,
      new Promise((resolve) => setTimeout(resolve, 600)),
    ]);
  } catch {
    // Continue even if font API unavailable
  }

  const uiRoot = document.getElementById('ui-root');
  if (!uiRoot) return;

  const recorder = new ReplayRecorder();

  const net = new ClientNet({
    onViolation: (ev) => {
      soundManager.play('violation', 0.65);
      gameSceneRef?.triggerViolationEffect(ev);
      uiRef?.onViolation(ev);
    },
    onCheckpoint: (pid) => {
      if (pid === net.localPlayerId) soundManager.play('checkpoint', 0.55);
    },
    onCoin: (pid) => {
      if (pid === net.localPlayerId) soundManager.play('coin', 0.5);
    },
    onBounce: (pid) => {
      if (pid === net.localPlayerId) soundManager.play('bounce', 0.55);
    },
    onWarp: (pid) => {
      if (pid === net.localPlayerId) soundManager.play('warp', 0.55);
    },
    onGoal: (pid) => {
      if (pid === net.localPlayerId) soundManager.play('goal', 0.7);
    },
    onJump: (pid) => {
      if (pid === net.localPlayerId) soundManager.play('jump', 0.42);
    },
    onDash: (pid) => {
      if (pid === net.localPlayerId) soundManager.play('dash', 0.48);
    },
  });
  netRef = net;

  const ui = new UIController(net, uiRoot, recorder);
  uiRef = ui;

  const scene = new GameScene();
  gameSceneRef = scene;

  const phaserGame = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#7dd3fc',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [scene],
  });

  phaserGame.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  phaserGame.scene.start('GameScene', {
    net,
    onToggleNotebook: () => ui.toggleNotebook(),
    onLobbyOpenRuleMaker: () => {
      if (ui.screen === 'lobby') {
        soundManager.play('click');
        ui.openRuleEditor();
      }
    },
    onLobbyClickStart: () => {
      if (ui.screen === 'lobby') {
        soundManager.play('click');
        ui.startMatchNow();
      }
    },
    onSnapshotUpdate: (snap: typeof net.latestSnapshot) => {
      ui.updateFromSnapshot(snap);
      syncWindowGameHandle();
    },
  });

  net.tryConnectOnline(ui.roomCode, ui.nickname).catch(() => {});

  const unlockOnce = () => {
    soundManager.unlock();
    window.removeEventListener('pointerdown', unlockOnce);
    window.removeEventListener('keydown', unlockOnce);
  };
  window.addEventListener('pointerdown', unlockOnce);
  window.addEventListener('keydown', unlockOnce);

  window.game = {
    state: {
      screen: 'title',
      score: 0,
      lives: 3,
      mode: 'CLASSIC',
      stageId: 'sky_athletic',
      roomCode: ui.roomCode,
      isOnline: false,
      timeRemaining: 300,
      violations: 0,
      player: null,
    },
    sim(seconds: number) {
      gameSceneRef?.stepDeterministic(seconds);
      syncWindowGameHandle();
    },
    pause() {
      gameSceneRef?.setPaused(true);
    },
    resume() {
      gameSceneRef?.setPaused(false);
    },
    enterLobby() {
      uiRef?.enterLobby();
      syncWindowGameHandle();
    },
    startQuickMatch(mode?: GameMode) {
      if (mode && uiRef) uiRef.selectedMode = mode;
      uiRef?.startMatchNow();
      syncWindowGameHandle();
    },
    openNotebook() {
      uiRef?.toggleNotebook(true);
    },
  };
  syncWindowGameHandle();
}

function syncWindowGameHandle(): void {
  if (!window.game || !netRef || !uiRef) return;
  const snap = netRef.latestSnapshot;
  const me = snap.players.find((p) => p.id === netRef!.localPlayerId);
  window.game.state = {
    screen: uiRef.screen,
    score: me ? me.coins * 100 + (me.finished ? 1000 : 0) : 0,
    lives: snap.mode === 'SURVIVAL' && me ? Math.max(0, 3 - me.violations) : 3,
    mode: snap.mode,
    stageId: snap.stageId,
    roomCode: snap.roomCode,
    isOnline: snap.isOnline,
    timeRemaining: Math.round(snap.timeRemaining),
    violations: me?.violations ?? 0,
    player: me
      ? { x: Math.round(me.x), y: Math.round(me.y), coins: me.coins, finished: me.finished }
      : null,
  };
}

boot();
