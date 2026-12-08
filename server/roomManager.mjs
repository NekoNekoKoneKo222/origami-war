import { GameSimulation, generateBalancedRuleSet } from '../dist/server-shared.mjs';

const TICK_HZ = 30;
const TICK_DT = 1 / TICK_HZ;

export class RoomManager {
  constructor() {
    this.rooms = new Map();
    this.playerSeq = 1;
  }

  findQuickMatchRoomCode() {
    for (const [code, room] of this.rooms.entries()) {
      const humanCount = room.sim.players.filter((p) => !p.isBot).length;
      if (room.sim.isPublic && room.sim.phase === 'lobby' && humanCount < 8) {
        return code;
      }
    }
    return 'POP' + String(Math.floor(10 + Math.random() * 89));
  }

  getOrCreateRoom(rawCode) {
    let code = (rawCode || 'PUBLIC').toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 10) || 'PUBLIC';
    if (code === 'QUICK') {
      code = this.findQuickMatchRoomCode();
    }
    let room = this.rooms.get(code);
    if (!room) {
      const clients = new Map(); // playerId -> ws
      const sim = new GameSimulation({
        onViolation: (ev) => {
          this.broadcast(room, { type: 'violation', event: ev });
        },
        onGoal: (pid) => this.broadcast(room, { type: 'sfx', sfx: 'goal', playerId: pid }),
        onCheckpoint: (pid) => this.broadcast(room, { type: 'sfx', sfx: 'checkpoint', playerId: pid }),
        onCoin: (pid) => this.broadcast(room, { type: 'sfx', sfx: 'coin', playerId: pid }),
        onBounce: (pid) => this.broadcast(room, { type: 'sfx', sfx: 'bounce', playerId: pid }),
        onWarp: (pid) => this.broadcast(room, { type: 'sfx', sfx: 'warp', playerId: pid }),
      });
      sim.roomCode = code;
      sim.isOnline = true;
      sim.setRules(generateBalancedRuleSet('ルールメーカー'));
      sim.setRuleProgress(0);

      room = {
        code,
        sim,
        clients,
        interval: null,
        lastActiveAt: Date.now(),
      };

      room.interval = setInterval(() => this.tickRoom(room), Math.round(1000 / TICK_HZ));
      this.rooms.set(code, room);
    }
    room.lastActiveAt = Date.now();
    return room;
  }

  attachClient(ws, { roomCode, name, playerId }) {
    const room = this.getOrCreateRoom(roomCode);
    const id = playerId && playerId !== 'local_player' ? playerId : `p_${this.playerSeq++}`;
    const safeName = (name || `P${this.playerSeq}`).slice(0, 12);

    room.clients.set(id, ws);
    const inSeries = room.sim.roundNumber > 0 && !room.sim.seriesFinished;
    room.sim.addPlayer(id, safeName, false, inSeries);
    if (!inSeries && room.sim.cpuEnabled && room.sim.players.length < 4) {
      room.sim.fillBots(4);
    }

    ws.send(JSON.stringify({ type: 'welcome', playerId: id, roomCode: room.code }));
    ws.send(JSON.stringify({ type: 'snapshot', snapshot: room.sim.getSnapshot(id) }));

    return { room, playerId: id };
  }

  detachClient(room, playerId) {
    if (!room) return;
    room.clients.delete(playerId);
    room.sim.removePlayer(playerId);
    if (room.clients.size === 0) {
      setTimeout(() => {
        if (room.clients.size === 0) {
          clearInterval(room.interval);
          this.rooms.delete(room.code);
        }
      }, 30000);
    }
  }

  handleMessage(room, playerId, msg) {
    if (!room || !msg) return;
    room.lastActiveAt = Date.now();

    if (msg.type === 'input' && msg.input) {
      room.sim.setInput(playerId, msg.input);
    } else if (msg.type === 'update_room_settings') {
      if (room.sim.phase === 'lobby' && (playerId === room.sim.hostId || !room.sim.hostId)) {
        room.sim.updateRoomSettings({
          stageId: msg.stageId,
          isPublic: msg.isPublic,
          cpuEnabled: msg.cpuEnabled,
          mode: msg.mode,
        });
      }
    } else if (msg.type === 'toggle_ready') {
      room.sim.toggleReady(playerId);
    } else if (msg.type === 'set_rule_progress') {
      if (playerId === room.sim.ruleMakerId && (room.sim.phase === 'lobby' || (room.sim.phase === 'rule_editor' && msg.round === room.sim.roundNumber))) {
        room.sim.setRuleProgress(Number(msg.count ?? 0));
      }
    } else if (msg.type === 'return_lobby') {
      if (playerId === room.sim.hostId && room.sim.seriesFinished) room.sim.returnToLobby();
    } else if (msg.type === 'start_match') {
      if (msg.round !== room.sim.roundNumber) return;
      const p = room.sim.players.find(pl => pl.id === playerId);
      if (!p || p.isBot) return;
      if (room.sim.phase === 'lobby' && playerId === room.sim.hostId && room.sim.cpuEnabled && room.sim.players.length < 2) room.sim.fillBots(4);
      if (msg.name) p.name = String(msg.name).slice(0, 12);
      const validTypes = new Set(['forbidden_color','max_consecutive_jumps','no_air_direction_change','no_overtake','max_idle_seconds','no_dash_on_color','forbidden_coin_parity','no_pass_above_player','forbidden_color_transition','no_dash_after_jump','no_crouch_on_color','no_wall_kick','no_trampoline','no_warp','no_ladder','no_dash_in_air','no_ice_dash','no_consecutive_same_color']);
      const rules = Array.isArray(msg.rules) && msg.rules.length === 3 && msg.rules.every(r => r && validTypes.has(r.type) && typeof r.originalText === 'string' && r.originalText.length <= 300 && r.params && typeof r.params === 'object' && !Array.isArray(r.params))
        ? msg.rules.map((r, i) => ({ id: i+1, type: r.type, originalText: r.originalText, params: r.params, authorName: p.name }))
        : undefined;
      room.sim.requestStart(playerId, rules, room.sim.stageId);
    }
  }

  tickRoom(room) {
    if (room.clients.size === 0) return;
    room.sim.step(TICK_DT);

    // Send per-client snapshot so hidden rules NEVER leak to challengers before gameover!
    for (const [pid, ws] of room.clients.entries()) {
      if (ws.readyState === 1) {
        const snapshot = room.sim.getSnapshot(pid);
        ws.send(JSON.stringify({ type: 'snapshot', snapshot }));
      }
    }
  }

  broadcast(room, payload) {
    const raw = JSON.stringify(payload);
    for (const ws of room.clients.values()) {
      if (ws.readyState === 1) {
        ws.send(raw);
      }
    }
  }
}
