const actionKeys = ['fireNormal', 'fireSuper', 'fireSpecial', 'triggerRelease'];
export class MatchTransport {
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
