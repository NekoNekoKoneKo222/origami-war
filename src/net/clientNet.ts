import type {
  GameMode,
  PlayerInputState,
  RuleValidationResult,
  StageId,
  StructuredRule,
  ViolationEvent,
  WorldSnapshot,
} from '../types';
import { GameSimulation, SimCallbacks } from '../shared/simulation';
import { generateBalancedRuleSet, parseJapaneseRule } from '../shared/ruleParser';

export interface NetEvents extends SimCallbacks {
  onSnapshot?: (snap: WorldSnapshot) => void;
  onConnectionChange?: (online: boolean, roomCode: string) => void;
}

/**
 * Dual-mode multiplayer & local simulation client:
 * - Connects via ws:/wss: to the Node.js Express+ws server when available
 *   with automatic reconnection, room codes, quick match, and lobby sync.
 * - Runs the exact same shared GameSimulation locally in static/offline preview.
 */
export class ClientNet {
  public localSim: GameSimulation;
  public isOnline = false;
  public localPlayerId = 'local_player';
  public localPlayerName = 'P1';
  public roomCode = 'POP01';
  public latestSnapshot: WorldSnapshot;
  private ws: WebSocket | null = null;
  private reconnectTimer: number | null = null;
  private events: NetEvents;
  private lastSentInputTime = 0;

  constructor(events: NetEvents = {}) {
    this.events = events;
    this.localSim = new GameSimulation({
      onViolation: (ev) => this.events.onViolation?.(ev),
      onCheckpoint: (pid, cp) => this.events.onCheckpoint?.(pid, cp),
      onCoin: (pid, cid) => this.events.onCoin?.(pid, cid),
      onBounce: (pid) => this.events.onBounce?.(pid),
      onWarp: (pid) => this.events.onWarp?.(pid),
      onGoal: (pid) => this.events.onGoal?.(pid),
      onJump: (pid) => this.events.onJump?.(pid),
      onDash: (pid) => this.events.onDash?.(pid),
    });

    // Check URL ?room=CODE for invite links
    try {
      const params = new URLSearchParams(window.location.search);
      const urlRoom = params.get('room');
      if (urlRoom) {
        this.roomCode = urlRoom.toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 10) || 'POP01';
      }
    } catch {
      // Ignore
    }

    this.localSim.roomCode = this.roomCode;
    this.localSim.addPlayer(this.localPlayerId, this.localPlayerName, false, false);
    this.localSim.fillBots(4);
    this.latestSnapshot = this.localSim.getSnapshot(this.localPlayerId);
  }

  public async tryConnectOnline(roomCode = this.roomCode, nickname = this.localPlayerName): Promise<boolean> {
    this.localPlayerName = (nickname || 'P1').slice(0, 12);
    this.roomCode = (roomCode || 'POP01').toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 10) || 'POP01';
    this.localSim.roomCode = this.roomCode;
    const localP = this.localSim.players.find((p) => p.id === this.localPlayerId);
    if (localP) localP.name = this.localPlayerName;

    const hasBackend = Boolean((window as unknown as { __NR_SERVER__?: boolean }).__NR_SERVER__);
    if (!hasBackend) {
      this.isOnline = false;
      this.events.onConnectionChange?.(false, this.roomCode);
      return false;
    }

    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.close();
    }
    this.openWebSocket();
    return true;
  }

  private openWebSocket(): void {
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return;
    }
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const url = `${proto}//${window.location.host}/ws`;
    try {
      const ws = new WebSocket(url);
      this.ws = ws;

      ws.onopen = () => {
        this.isOnline = true;
        ws.send(
          JSON.stringify({
            type: 'join',
            roomCode: this.roomCode,
            name: this.localPlayerName,
            playerId: this.localPlayerId,
          })
        );
        this.events.onConnectionChange?.(true, this.roomCode);
      };

      ws.onmessage = (evt) => {
        try {
          const msg = JSON.parse(evt.data as string);
          if (msg.type === 'welcome') {
            this.localPlayerId = msg.playerId;
            this.roomCode = msg.roomCode;
            this.events.onConnectionChange?.(true, this.roomCode);
          } else if (msg.type === 'snapshot') {
            this.latestSnapshot = msg.snapshot as WorldSnapshot;
            this.latestSnapshot.isOnline = true;
            this.events.onSnapshot?.(this.latestSnapshot);
          } else if (msg.type === 'violation') {
            this.events.onViolation?.(msg.event as ViolationEvent);
          } else if (msg.type === 'sfx') {
            if (msg.sfx === 'goal') this.events.onGoal?.(msg.playerId);
            if (msg.sfx === 'checkpoint') this.events.onCheckpoint?.(msg.playerId, 1);
            if (msg.sfx === 'coin') this.events.onCoin?.(msg.playerId, 1);
            if (msg.sfx === 'bounce') this.events.onBounce?.(msg.playerId);
            if (msg.sfx === 'warp') this.events.onWarp?.(msg.playerId);
          }
        } catch {
          // Ignore malformed packet
        }
      };

      ws.onclose = () => {
        if (this.isOnline) {
          this.isOnline = false;
          this.events.onConnectionChange?.(false, this.roomCode);
          if (this.reconnectTimer === null) {
            this.reconnectTimer = window.setTimeout(() => {
              this.reconnectTimer = null;
              this.openWebSocket();
            }, 2500);
          }
        }
      };

      ws.onerror = () => {
        ws.close();
      };
    } catch {
      this.isOnline = false;
    }
  }

  public sendInput(input: PlayerInputState): void {
    this.localSim.setInput(this.localPlayerId, input);
    if (this.isOnline && this.ws?.readyState === WebSocket.OPEN) {
      const now = performance.now();
      if (input.jumpJustPressed || input.dashJustPressed || now - this.lastSentInputTime > 32) {
        this.lastSentInputTime = now;
        this.ws.send(JSON.stringify({ type: 'input', input }));
      }
    }
  }

  public updateRoomSettings(opts: {
    stageId?: StageId;
    isPublic?: boolean;
    cpuEnabled?: boolean;
    mode?: GameMode;
  }): void {
    this.localSim.updateRoomSettings(opts);
    if (this.isOnline && this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'update_room_settings', ...opts }));
    } else {
      this.latestSnapshot = this.localSim.getSnapshot(this.localPlayerId);
      this.events.onSnapshot?.(this.latestSnapshot);
    }
  }

  public toggleReady(): void {
    this.localSim.toggleReady(this.localPlayerId);
    if (this.isOnline && this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'toggle_ready' }));
    } else {
      this.latestSnapshot = this.localSim.getSnapshot(this.localPlayerId);
      this.events.onSnapshot?.(this.latestSnapshot);
    }
  }

  public setRuleProgress(count: number): void {
    this.localSim.setRuleProgress(count);
    if (this.isOnline && this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'set_rule_progress', count, round: this.latestSnapshot.roundNumber }));
    } else {
      this.latestSnapshot = this.localSim.getSnapshot(this.localPlayerId);
      this.events.onSnapshot?.(this.latestSnapshot);
    }
  }

  public returnToLobby(): void {
    if (this.isOnline && this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'return_lobby' }));
      return;
    }
    this.localSim.returnToLobby();
    this.latestSnapshot = this.localSim.getSnapshot(this.localPlayerId);
    this.events.onSnapshot?.(this.latestSnapshot);
  }

  public startMatch(
    mode: GameMode,
    customRules?: StructuredRule[],
    nickname?: string,
    roomCode?: string,
    stageId?: StageId
  ): void {
    if (nickname) this.localPlayerName = nickname;
    if (roomCode) this.roomCode = roomCode;

    if (this.isOnline && this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(
        JSON.stringify({
          type: 'start_match',
          round: this.latestSnapshot.roundNumber,
          mode,
          rules: customRules,
          name: this.localPlayerName,
          stageId: stageId ?? this.latestSnapshot.stageId,
        })
      );
      return;
    }

    this.localSim.roomCode = this.roomCode;
    const isSpectator = false;
    const existing = this.localSim.players.find((p) => p.id === this.localPlayerId);
    if (existing) {
      existing.name = this.localPlayerName;
      existing.isSpectator = isSpectator;
    } else {
      this.localSim.addPlayer(this.localPlayerId, this.localPlayerName, false, isSpectator);
    }
    if (this.localSim.cpuEnabled && this.localSim.phase === 'lobby' && this.localSim.players.length < 2) this.localSim.fillBots(4);
    this.localSim.requestStart(this.localPlayerId, customRules, stageId ?? this.localSim.stageId);
    this.latestSnapshot = this.localSim.getSnapshot(this.localPlayerId);
    this.events.onSnapshot?.(this.latestSnapshot);
  }

  public async parseRuleWithServerOrLocal(
    text: string,
    existing: Array<Pick<StructuredRule, 'type' | 'params'>>
  ): Promise<RuleValidationResult> {
    if (this.isOnline) {
      try {
        const res = await fetch('/api/rules/parse', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, existing }),
        });
        if (res.ok) {
          return (await res.json()) as RuleValidationResult;
        }
      } catch {
        // Fallback to local parser
      }
    }
    return parseJapaneseRule(text, existing);
  }

  public async generateRulesWithServerOrLocal(authorName: string): Promise<StructuredRule[]> {
    if (this.isOnline) {
      try {
        const res = await fetch('/api/rules/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ authorName }),
        });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data?.rules) && data.rules.length > 0) {
            return data.rules as StructuredRule[];
          }
        }
      } catch {
        // Fallback to local generator
      }
    }
    return generateBalancedRuleSet(authorName);
  }

  public stepLocal(dt: number): WorldSnapshot {
    if (!this.isOnline) {
      this.localSim.step(dt);
      this.latestSnapshot = this.localSim.getSnapshot(this.localPlayerId);
    }
    return this.latestSnapshot;
  }
}
