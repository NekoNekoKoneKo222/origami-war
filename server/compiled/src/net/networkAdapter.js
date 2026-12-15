"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MatchTransport = exports.SeededRng = void 0;
/**
 * Deterministic PRNG (Mulberry32) so simulations can reproduce identical
 * outcomes locally or on a future authoritative server.
 */
class SeededRng {
    state;
    constructor(seed = 0x51a7c0de) {
        this.state = seed >>> 0;
    }
    reseed(seed) {
        this.state = seed >>> 0;
    }
    next() {
        let t = (this.state += 0x6d2b79f5);
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
}
exports.SeededRng = SeededRng;
const actionKeys = ['fireNormal', 'fireSuper', 'fireSpecial', 'triggerRelease'];
class MatchTransport {
    room = null;
    onLobby;
    onStart;
    onState;
    onConnection;
    token = '';
    events = null;
    seq = 0;
    lastSend = 0;
    busy = false;
    pending = null;
    generation = 0;
    async post(path, data) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 6000);
        try {
            const res = await fetch(`/api/online/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data), signal: controller.signal });
            const result = await res.json().catch(() => ({ error: 'オンラインサーバーに接続できません。' }));
            if (!res.ok || result.error)
                throw new Error(result.error || `HTTP ${res.status}`);
            return result;
        }
        finally {
            clearTimeout(timer);
        }
    }
    auth() { return { roomId: this.room?.roomId, token: this.token }; }
    connect(result) {
        const { token, ...room } = result;
        this.token = token;
        this.room = room;
        this.seq = 0;
        this.pending = null;
        this.lastSend = 0;
        this.busy = false;
        this.generation++;
        const qs = new URLSearchParams({ roomId: room.roomId, token });
        const es = new EventSource('/api/online/events?' + qs);
        this.events = es;
        es.addEventListener('lobby', e => { if (this.events !== es)
            return; this.room = JSON.parse(e.data); this.onLobby?.(this.room); });
        es.addEventListener('start', e => { if (this.events !== es)
            return; const d = JSON.parse(e.data); this.onStart?.(d.config, d.you); });
        es.addEventListener('state', e => { if (this.events === es)
            this.onState?.(JSON.parse(e.data)); });
        es.onopen = () => this.onConnection?.('接続済み');
        es.onerror = () => this.onConnection?.('再接続中…');
        this.onLobby?.(room);
    }
    async createRoom(opts, weaponId) { await this.leave(); this.connect(await this.post('create', { ...opts, weaponId })); }
    async joinRoom(roomId, weaponId) { await this.leave(); this.connect(await this.post('join', { roomId, weaponId })); }
    async setCpuFill(cpuFill) { await this.post('settings', { ...this.auth(), cpuFill }); }
    async start() { await this.post('start', this.auth()); }
    sendInput(input) {
        if (!this.room || !this.events)
            return;
        const pending = { ...input };
        for (const k of actionKeys)
            pending[k] = pending[k] || !!this.pending?.[k];
        this.pending = pending;
        if (this.busy || performance.now() - this.lastSend < 50)
            return;
        const sending = this.pending;
        this.pending = null;
        this.busy = true;
        this.lastSend = performance.now();
        const gen = this.generation;
        this.post('input', { ...this.auth(), seq: ++this.seq, input: sending }).catch(() => { }).finally(() => { if (gen === this.generation)
            this.busy = false; });
    }
    async leave() { const old = this.auth(), had = !!this.room; this.events?.close(); this.events = null; this.room = null; this.token = ''; this.generation++; this.pending = null; this.busy = false; if (had)
        await this.post('leave', old).catch(() => { }); }
}
exports.MatchTransport = MatchTransport;
