// public/anomaly/src/main.ts
import * as THREE7 from "three";

// public/anomaly/src/online.ts
var buttons = ["jumpPressed", "dashPressed", "ukemiPressed", "attackPressed", "abilityPressed", "qPressed"];
var OnlineBattle = class {
  constructor(onWelcome, onState, onNotice, onEnd) {
    this.onWelcome = onWelcome;
    this.onState = onState;
    this.onNotice = onNotice;
    this.onEnd = onEnd;
  }
  ws = null;
  session = null;
  request = null;
  stopped = true;
  retry = null;
  timer = null;
  seq = 0;
  disconnectedAt = 0;
  pending = null;
  active = false;
  start(request) {
    this.close();
    this.stopped = false;
    this.request = request;
    this.onNotice("\u30AA\u30F3\u30E9\u30A4\u30F3\u306B\u63A5\u7D9A\u4E2D\u2026");
    this.connect();
  }
  connect() {
    if (this.stopped) return;
    const ws = new WebSocket((location.protocol === "https:" ? "wss:" : "ws:") + "//" + location.host + "/anomaly/socket");
    this.ws = ws;
    ws.onopen = () => {
      if (ws !== this.ws) return;
      ws.send(JSON.stringify(this.session ? { type: "resume", code: this.session.code, token: this.session.token } : this.request));
    };
    ws.onmessage = (e) => {
      if (ws !== this.ws) return;
      try {
        const m = JSON.parse(e.data);
        if (m.type === "welcome") {
          this.session = m;
          this.active = true;
          this.disconnectedAt = 0;
          this.onWelcome(m);
          clearInterval(this.timer);
          this.timer = setInterval(() => this.flush(), 33);
        } else if (m.type === "state" && this.active) this.onState(m);
        else if (m.type === "error") {
          this.onNotice(m.message);
          if (!this.active || this.session) {
            this.close();
            this.onEnd();
          }
        }
      } catch {
      }
    };
    ws.onclose = () => {
      if (ws !== this.ws || this.stopped) return;
      clearInterval(this.timer);
      if (!this.session) {
        this.onNotice("\u63A5\u7D9A\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F");
        this.close();
        this.onEnd();
        return;
      }
      this.disconnectedAt ||= Date.now();
      if (Date.now() - this.disconnectedAt > 25e3) {
        this.onNotice("\u518D\u63A5\u7D9A\u671F\u9650\u5207\u308C");
        this.close();
        this.onEnd();
        return;
      }
      this.onNotice("\u901A\u4FE1\u5207\u65AD\uFF1A\u518D\u63A5\u7D9A\u4E2D\u2026");
      this.retry = setTimeout(() => this.connect(), 1200);
    };
    ws.onerror = () => {
    };
  }
  input(i) {
    const old = this.pending;
    this.pending = { ...i };
    if (old) for (const b of buttons) this.pending[b] = old[b] || i[b];
  }
  flush() {
    if (!this.pending || this.ws?.readyState !== WebSocket.OPEN || this.ws.bufferedAmount > 64e3) return;
    const input = document.hidden ? { ...this.pending, moveX: 0, moveZ: 0, ...Object.fromEntries(buttons.map((b) => [b, false])) } : this.pending;
    this.ws.send(JSON.stringify({ type: "input", seq: ++this.seq, input }));
    for (const b of buttons) this.pending[b] = false;
  }
  bath(index) {
    if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify({ type: "bath", index }));
  }
  close() {
    this.stopped = true;
    this.active = false;
    clearInterval(this.timer);
    clearTimeout(this.retry);
    const ws = this.ws;
    this.ws = null;
    this.session = null;
    this.pending = null;
    this.seq = 0;
    this.disconnectedAt = 0;
    if (ws) {
      if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ type: "leave" }));
      ws.close();
    }
  }
};

// public/anomaly/src/main.ts
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

// public/anomaly/src/audio.ts
var AudioEngine = class {
  ctx = null;
  bgmEl = null;
  bgmVolume = 0.45;
  sfxVolume = 0.7;
  unlocked = false;
  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {
      });
    }
    if (!this.unlocked) {
      this.unlocked = true;
      this.initBgm();
    }
    if (this.bgmEl && this.bgmEl.paused && this.bgmVolume > 0.01) {
      this.bgmEl.play().catch(() => {
      });
    }
  }
  initBgm() {
    if (this.bgmEl) return;
    try {
      const audio = new Audio("assets/audio/bgm_terminal.mp3");
      audio.loop = true;
      audio.volume = this.bgmVolume;
      audio.preload = "auto";
      this.bgmEl = audio;
      audio.play().catch(() => {
      });
    } catch {
    }
  }
  setVolumes(bgm, sfx) {
    this.bgmVolume = Math.max(0, Math.min(1, bgm));
    this.sfxVolume = Math.max(0, Math.min(1, sfx));
    if (this.bgmEl) {
      this.bgmEl.volume = this.bgmVolume;
      if (this.bgmVolume <= 0.01) {
        this.bgmEl.pause();
      } else if (this.unlocked && this.bgmEl.paused) {
        this.bgmEl.play().catch(() => {
        });
      }
    }
  }
  playTone(freqStart, freqEnd, duration, type = "sawtooth", gainScale = 0.25, delay = 0) {
    if (!this.ctx || this.sfxVolume <= 0.01) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(30, freqStart), now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), now + duration);
    const vol = gainScale * this.sfxVolume;
    gain.gain.setValueAtTime(1e-4, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(1e-4, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }
  playNoise(duration, gainScale = 0.2, filterFreq = 1200) {
    if (!this.ctx || this.sfxVolume <= 0.01) return;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.4));
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = filterFreq;
    const gain = this.ctx.createGain();
    gain.gain.value = gainScale * this.sfxVolume;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start();
  }
  playClick() {
    this.playTone(760, 520, 0.055, "square", 0.14);
  }
  playJump() {
    this.playTone(170, 420, 0.14, "triangle", 0.2);
  }
  playDash() {
    this.playNoise(0.14, 0.22, 1600);
    this.playTone(320, 140, 0.12, "sawtooth", 0.15);
  }
  playAttack() {
    this.playNoise(0.09, 0.18, 2200);
    this.playTone(280, 110, 0.1, "triangle", 0.2);
  }
  playHit(heavy = false) {
    if (heavy) {
      this.playNoise(0.22, 0.4, 700);
      this.playTone(180, 42, 0.24, "sawtooth", 0.36);
      this.playTone(620, 220, 0.14, "square", 0.2, 0.02);
    } else {
      this.playNoise(0.11, 0.25, 1100);
      this.playTone(240, 75, 0.13, "sawtooth", 0.28);
    }
  }
  playRingOut() {
    this.playNoise(0.45, 0.35, 500);
    this.playTone(440, 55, 0.5, "sawtooth", 0.3);
    this.playTone(880, 220, 0.32, "square", 0.18, 0.06);
  }
  playSiren() {
    for (let i = 0; i < 3; i++) {
      this.playTone(460, 880, 0.32, "sawtooth", 0.24, i * 0.42);
      this.playTone(880, 460, 0.12, "sawtooth", 0.18, i * 0.42 + 0.3);
    }
  }
  playUnlock() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      this.playTone(f, f * 1.01, 0.26, "triangle", 0.26, idx * 0.09);
    });
  }
  playVictory() {
    const notes = [392, 523.25, 659.25, 783.99];
    notes.forEach((f, idx) => {
      this.playTone(f, f, 0.45, "sawtooth", 0.2, idx * 0.12);
    });
  }
  duckBgm(durationSec = 2.6) {
    if (!this.bgmEl || this.bgmVolume <= 0.01) return;
    const prev = this.bgmVolume;
    this.bgmEl.volume = Math.max(0.04, prev * 0.22);
    setTimeout(() => {
      if (this.bgmEl) this.bgmEl.volume = this.bgmVolume;
    }, Math.round(durationSec * 1e3));
  }
  playAwakening() {
    this.playNoise(0.55, 0.36, 900);
    this.playTone(110, 55, 0.7, "sawtooth", 0.32, 0);
    const chord = [261.63, 329.63, 392, 523.25, 659.25, 783.99, 1046.5];
    chord.forEach((f, idx) => {
      this.playTone(f, f * 1.015, 0.65, idx % 2 === 0 ? "sawtooth" : "triangle", 0.2, 0.08 + idx * 0.075);
    });
  }
  playAbility(anomalyId) {
    switch (anomalyId) {
      case "A-002":
      case "A-X01":
        this.playTone(900, 1600, 0.18, "sine", 0.24);
        this.playTone(1350, 2100, 0.15, "triangle", 0.16, 0.04);
        break;
      case "A-003":
      case "A-X03":
        this.playTone(980, 240, 0.32, "sine", 0.25);
        this.playTone(490, 980, 0.22, "triangle", 0.18, 0.1);
        break;
      case "A-004":
        this.playTone(300, 920, 0.28, "sine", 0.22);
        break;
      case "A-005":
      case "A-X04":
        this.playTone(150, 950, 0.15, "square", 0.28);
        this.playNoise(0.24, 0.3, 900);
        break;
      case "A-007":
        this.playTone(420, 1280, 0.25, "sine", 0.22);
        this.playTone(840, 420, 0.2, "triangle", 0.18, 0.08);
        break;
      case "A-010":
        this.playNoise(0.28, 0.25, 3600);
        this.playTone(1200, 600, 0.25, "sine", 0.18);
        break;
      case "A-013":
        this.playNoise(0.32, 0.38, 1400);
        this.playTone(140, 420, 0.28, "sawtooth", 0.32);
        break;
      case "A-014":
      case "A-020":
      case "A-X02":
        this.playTone(120, 320, 0.38, "sawtooth", 0.28);
        this.playTone(240, 80, 0.38, "sine", 0.24, 0.05);
        break;
      case "A-X05":
        this.playTone(1400, 180, 0.12, "square", 0.26);
        this.playTone(220, 1500, 0.12, "square", 0.26, 0.1);
        break;
      case "A-021":
        this.playDiceRoll();
        break;
      case "A-X07":
        this.playWaterSplash();
        break;
      default:
        this.playTone(460, 780, 0.2, "triangle", 0.24);
        break;
    }
  }
  playDiceRoll() {
    const freqs = [360, 480, 620, 740, 520];
    freqs.forEach((f, i) => {
      this.playTone(f, f * 1.15, 0.055, "triangle", 0.18, i * 0.045);
    });
  }
  playDiceCrit100() {
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
    chord.forEach((f, idx) => {
      this.playTone(f, f * 1.02, 0.55, "triangle", 0.24, idx * 0.06);
    });
    this.playTone(261.63, 523.25, 0.4, "sawtooth", 0.18, 0.02);
  }
  playDiceFumble1() {
    this.playTone(220, 75, 0.35, "sawtooth", 0.3);
    this.playTone(155, 58, 0.42, "square", 0.22, 0.12);
    this.playNoise(0.25, 0.25, 420);
  }
  playWaterSplash() {
    this.playNoise(0.28, 0.28, 1800);
    this.playTone(320, 680, 0.22, "sine", 0.2);
  }
  playFusion() {
    const notes = [440, 554.37, 659.25, 880, 1108.73];
    notes.forEach((f, idx) => {
      this.playTone(f, f * 1.04, 0.38, "triangle", 0.24, idx * 0.07);
    });
  }
  playUkemi() {
    this.playTone(580, 1040, 0.12, "sine", 0.24);
    this.playNoise(0.08, 0.16, 2600);
  }
};

// public/anomaly/src/combat.ts
import * as THREE4 from "three";

// public/anomaly/src/data/anomalies.ts
var ANOMALIES = [
  {
    id: "A-001",
    code: "A-001",
    name: "\u7570\u5E38\u306A\u624B\u888B",
    risk: "STABLE",
    isHidden: false,
    appearance: "\u8D64\u3044\u7E2B\u88FD\u30E9\u30A4\u30F3\u304C\u5165\u3063\u305F\u53CE\u5BB9\u7528\u5F37\u5316\u30B0\u30ED\u30FC\u30D6",
    description: "\u6700\u521D\u306B\u56DE\u53CE\u3055\u308C\u305F\u6A19\u6E96\u7570\u5E38\u7269\u54C1\u3002\u5B89\u5B9A\u3057\u305F\u6253\u6483\u529B\u3068\u7D20\u76F4\u306A\u30CE\u30C3\u30AF\u30D0\u30C3\u30AF\u3092\u5099\u3048\u308B\u3002",
    normalAttackName: "\u53CE\u5BB9\u638C\u5E95",
    abilityName: "\u885D\u6483\u638C\u6CE2",
    abilityDesc: "\u524D\u65B9\u306B\u9AD8\u5BC6\u5EA6\u306E\u885D\u6483\u6CE2\u3092\u653E\u3061\u3001\u4E2D\u8DDD\u96E2\u306E\u6575\u3092\u78BA\u5B9F\u306B\u5439\u304D\u98DB\u3070\u3059\u3002",
    demerit: "\u7279\u7B46\u3059\u3079\u304D\u526F\u4F5C\u7528\u306A\u3057\u3002",
    unlockDesc: "\u521D\u671F\u88C5\u5099",
    damage: 14,
    knockback: 14,
    cooldown: 4,
    attackCooldown: 0.42,
    range: 3.1,
    color: 15082543,
    accentHex: "#e6242f"
  },
  {
    id: "A-002",
    code: "A-002",
    name: "\u9006\u53CD\u5C04\u93E1",
    risk: "IRREGULAR",
    isHidden: false,
    appearance: "\u767D\u9280\u306E\u30D5\u30EC\u30FC\u30E0\u3092\u6301\u3064\u516B\u89D2\u5F62\u306E\u643A\u5E2F\u93E1",
    description: "\u53D7\u3051\u305F\u653B\u6483\u3084\u98DB\u3073\u9053\u5177\u3092\u653B\u6483\u5143\u3078\u53CD\u5C04\u3059\u308B\u93E1\u3002\u53CD\u5C04\u5F3E\u306F\u3055\u3089\u306B\u518D\u53CD\u5C04\u53EF\u80FD\u3002",
    normalAttackName: "\u93E1\u9762\u6253\u6483",
    abilityName: "\u9006\u4F4D\u76F8\u30EA\u30D5\u30EC\u30AF\u30C8",
    abilityDesc: "2.2\u79D2\u9593\u3001\u6B63\u9762\u304B\u3089\u306E\u653B\u6483\u3068\u30A8\u30CD\u30EB\u30AE\u30FC\u5F3E\u3092\u5A01\u529B1.25\u500D\u3067\u8DF3\u306D\u8FD4\u3059\u53CD\u5C04\u58C1\u3092\u5C55\u958B\u3059\u308B\u3002",
    demerit: "\u53CD\u5C04\u69CB\u3048\u4E2D\u306F\u79FB\u52D5\u901F\u5EA6\u304C\u4F4E\u4E0B\u3059\u308B\u3002",
    unlockDesc: "\u521D\u671F\u89E3\u653E",
    damage: 11,
    knockback: 11,
    cooldown: 5.5,
    attackCooldown: 0.48,
    range: 2.9,
    color: 14283519,
    accentHex: "#8ce0ff"
  },
  {
    id: "A-003",
    code: "A-003",
    name: "\u58CA\u308C\u305F\u6642\u8A08",
    risk: "UNSTABLE",
    isHidden: false,
    appearance: "\u91DD\u304C\u9006\u56DE\u8EE2\u3057\u7D9A\u3051\u308B\u771F\u936E\u88FD\u61D0\u4E2D\u6642\u8A08",
    description: "\u4F7F\u7528\u8005\u306E\u5EA7\u6A19\u3068HP\u30923\u79D2\u524D\u306E\u72B6\u614B\u3078\u5F37\u5236\u5DFB\u304D\u623B\u3057\u3059\u308B\u6642\u9593\u7570\u5E38\u7269\u54C1\u3002",
    normalAttackName: "\u79D2\u91DD\u6253\u3061",
    abilityName: "\u4E09\u79D2\u9006\u884C",
    abilityDesc: "3\u79D2\u524D\u306B\u8A18\u9332\u3055\u308C\u305F\u81EA\u5206\u306E\u4F4D\u7F6E\u3068HP\u3078\u77AC\u6642\u306B\u5E30\u9084\u3059\u308B\u3002\u5834\u5916\u843D\u4E0B\u304B\u3089\u306E\u751F\u9084\u306B\u6709\u52B9\u3002",
    demerit: "3\u79D2\u524D\u306B\u5927\u30C0\u30E1\u30FC\u30B8\u3092\u53D7\u3051\u3066\u3044\u305F\u5834\u5408\u3082\u305D\u306E\u307E\u307E\u623B\u308B\u3002",
    unlockDesc: "\u521D\u671F\u89E3\u653E",
    damage: 12,
    knockback: 11,
    cooldown: 8,
    attackCooldown: 0.45,
    range: 2.9,
    color: 16762967,
    accentHex: "#ffc857"
  },
  {
    id: "A-004",
    code: "A-004",
    name: "\u91CD\u3055\u3092\u5FD8\u308C\u305F\u98A8\u8239",
    risk: "IRREGULAR",
    isHidden: false,
    appearance: "\u7121\u91CD\u529B\u306E\u3088\u3046\u306B\u5B99\u306B\u5F35\u308A\u4ED8\u304F\u767D\u3044\u98A8\u8239",
    description: "\u63A5\u89E6\u3057\u305F\u5BFE\u8C61\u306E\u91CD\u529B\u8A8D\u8B58\u3092\u6D88\u5931\u3055\u305B\u3001\u7121\u91CD\u529B\u72B6\u614B\u3067\u6D6E\u904A\u3055\u305B\u308B\u3002",
    normalAttackName: "\u6D6E\u529B\u6253\u6483",
    abilityName: "\u8CEA\u91CF\u5FD8\u5374",
    abilityDesc: "\u524D\u65B9\u306E\u5BFE\u8C61\u306B\u7121\u91CD\u529B\u5F3E\u3092\u767A\u5C04\u3057\u3001\u547D\u4E2D\u76F8\u624B\u306E\u91CD\u529B\u30924\u79D2\u9593\u7121\u52B9\u5316\u3059\u308B\u3002\u91CD\u529B\u306E\u77F3\u3068\u4F75\u7528\u3067\u6025\u52A0\u901F\u3002",
    demerit: "\u901A\u5E38\u653B\u6483\u306E\u76F4\u63A5\u30C0\u30E1\u30FC\u30B8\u304C\u4F4E\u3044\u3002",
    unlockDesc: "\u521D\u671F\u89E3\u653E",
    damage: 9,
    knockback: 12,
    cooldown: 6.5,
    attackCooldown: 0.46,
    range: 3,
    color: 16054266,
    accentHex: "#dfe8f2"
  },
  {
    id: "A-005",
    code: "A-005",
    name: "\u62BC\u3057\u3066\u306F\u3044\u3051\u306A\u3044\u30DC\u30BF\u30F3",
    risk: "CRITICAL",
    isHidden: false,
    appearance: "\u8B66\u544A\u7E1E\u306E\u7B50\u4F53\u306B\u53CE\u3081\u3089\u308C\u305F\u5DE8\u5927\u306A\u8D64\u3044\u62BC\u3057\u30DC\u30BF\u30F3",
    description: "\u62BC\u4E0B\u3059\u308B\u305F\u3073\u306B\u4E88\u6E2C\u4E0D\u80FD\u306A\u7570\u5E38\u73FE\u8C61\u3092\u767A\u751F\u3055\u305B\u308B\u6975\u3081\u3066\u5371\u967A\u306A\u53CE\u5BB9\u7269\u3002",
    normalAttackName: "\u7B50\u4F53\u5F37\u6253",
    abilityName: "\u7570\u5E38\u8A98\u767A\u62BC\u4E0B",
    abilityDesc: "\u885D\u6483\u6CE2\u7206\u767A\u30FB\u91CD\u529B\u53CD\u8EE2\u30FB\u6C37\u7D50\u30FB\u5168\u54E1\u30E9\u30F3\u30C0\u30E0\u52A0\u901F\u30FB\u5927\u5439\u98DB\u30D0\u30FC\u30B9\u30C8\u7B49\u306E\u7570\u5E38\u73FE\u8C61\u3092\u30E9\u30F3\u30C0\u30E0\u767A\u52D5\u3002",
    demerit: "\u4F7F\u7528\u8005\u81EA\u8EAB\u304C\u5439\u304D\u98DB\u3076\u30FBHP\u6E1B\u5C11\u3059\u308B\u73FE\u8C61\u3082\u6DF7\u5728\u3059\u308B\u3002",
    unlockDesc: "\u521D\u671F\u89E3\u653E",
    damage: 13,
    knockback: 13,
    cooldown: 7,
    attackCooldown: 0.5,
    range: 2.8,
    color: 16720435,
    accentHex: "#ff2233"
  },
  {
    id: "A-006",
    code: "A-006",
    name: "\u898B\u3089\u308C\u305F\u304F\u306A\u3044\u4EBA\u5F62",
    risk: "IRREGULAR",
    isHidden: false,
    appearance: "\u9854\u3092\u5E03\u3067\u8986\u3063\u305F\u7121\u6A5F\u8CEA\u306A\u95A2\u7BC0\u4EBA\u5F62",
    description: "\u8AB0\u306E\u8996\u754C\u306B\u3082\u5165\u3063\u3066\u3044\u306A\u3044\u9593\u306F\u9A5A\u7570\u7684\u306A\u6A5F\u52D5\u529B\u3068\u653B\u6483\u529B\u3092\u5F97\u308B\u304C\u3001\u898B\u3089\u308C\u308B\u3068\u786C\u76F4\u3059\u308B\u3002",
    normalAttackName: "\u6B7B\u89D2\u5947\u8972",
    abilityName: "\u8996\u7DDA\u906E\u65AD\u885D\u52D5",
    abilityDesc: "\u8AB0\u3082\u81EA\u5206\u3092\u898B\u3066\u3044\u306A\u3044\u9593\u3001\u901F\u5EA61.45\u500D\u30FB\u653B\u64831.6\u500D\u3002\u80FD\u529B\u767A\u52D5\u3067\u5468\u56F2\u306B\u8996\u7DDA\u652A\u4E71\u30D5\u30E9\u30C3\u30B7\u30E5\u3092\u653E\u3061\u77ED\u6642\u9593\u5F37\u5236\u89E3\u653E\u3002",
    demerit: "\u6B63\u9762\u304B\u3089\u6575\u306B\u8996\u8A8D\u3055\u308C\u308B\u3068\u79FB\u52D5\u304C\u6975\u7AEF\u306B\u920D\u5316\u3059\u308B\u3002",
    unlockDesc: "\u521D\u671F\u89E3\u653E",
    damage: 15,
    knockback: 15,
    cooldown: 6,
    attackCooldown: 0.4,
    range: 3.1,
    color: 13220008,
    accentHex: "#d8c5b2"
  },
  {
    id: "A-007",
    code: "A-007",
    name: "\u884C\u304D\u5148\u306E\u306A\u3044\u6249",
    risk: "IRREGULAR",
    isHidden: false,
    appearance: "\u8D64\u3044\u975E\u5E38\u706F\u304C\u4ED8\u3044\u305F\u5C0F\u578B\u7A7A\u9593\u30D5\u30EC\u30FC\u30E0",
    description: "2\u3064\u306E\u7A7A\u9593\u6249\u3092\u8A2D\u7F6E\u3057\u3001\u901A\u904E\u3057\u305F\u30D7\u30EC\u30A4\u30E4\u30FC\u3084\u98DB\u3073\u9053\u5177\u3092\u3082\u3046\u4E00\u65B9\u3078\u8EE2\u9001\u3059\u308B\u3002",
    normalAttackName: "\u67A0\u4F53\u6253\u6483",
    abilityName: "\u7A7A\u9593\u6249\u63A5\u7D9A",
    abilityDesc: "\u73FE\u5728\u5730\u3068\u524D\u65B912m\u5148\u306B\u63A5\u7D9A\u3055\u308C\u305F2\u3064\u306E\u8EE2\u9001\u6249\u3092\u751F\u6210\u3002\u98DB\u3073\u9053\u5177\u3082\u52A0\u901F\u3057\u306A\u304C\u3089\u8EE2\u9001\u3055\u308C\u308B\u3002",
    demerit: "\u6575\u3082\u6249\u3092\u5229\u7528\u3067\u304D\u308B\u3002",
    unlockDesc: "\u521D\u671F\u89E3\u653E",
    damage: 11,
    knockback: 11,
    cooldown: 8.5,
    attackCooldown: 0.46,
    range: 2.9,
    color: 4114687,
    accentHex: "#3ec8ff"
  },
  {
    id: "A-008",
    code: "A-008",
    name: "\u5B58\u5728\u3057\u306A\u3044\u7ACB\u65B9\u4F53",
    risk: "UNSTABLE",
    isHidden: false,
    appearance: "\u8F2A\u90ED\u3060\u3051\u304C\u660E\u6EC5\u3059\u308B\u9ED2\u7070\u8272\u306E\u30EF\u30A4\u30E4\u30FC\u30AD\u30E5\u30FC\u30D6",
    description: "\u4F7F\u7528\u8005\u306E\u7269\u7406\u5F53\u305F\u308A\u5224\u5B9A\u3092\u4E00\u6642\u7684\u306B\u6D88\u5931\u3055\u305B\u3001\u3042\u3089\u3086\u308B\u653B\u6483\u3092\u3059\u308A\u629C\u3051\u308B\u3002",
    normalAttackName: "\u865A\u7121\u885D\u7A81",
    abilityName: "\u5B58\u5728\u6D88\u5931",
    abilityDesc: "1.6\u79D2\u9593\u3001\u7121\u6575\u304B\u3064\u5F53\u305F\u308A\u5224\u5B9A\u304C\u6D88\u5931\u3059\u308B\u3002\u305F\u3060\u3057\u5E8A\u5224\u5B9A\u3082\u540C\u6642\u306B\u3059\u308A\u629C\u3051\u308B\u3002",
    demerit: "\u5730\u4E0A\u767A\u52D5\u3059\u308B\u3068\u5E8A\u3092\u8CAB\u901A\u3057\u3066\u843D\u4E0B\u3059\u308B\u305F\u3081\u3001\u30B8\u30E3\u30F3\u30D7\u4E2D\u3084\u5FA9\u5E30\u76F4\u524D\u306B\u4F7F\u3046\u5FC5\u8981\u304C\u3042\u308B\u3002",
    unlockDesc: "\u521D\u671F\u89E3\u653E",
    damage: 12,
    knockback: 12,
    cooldown: 7.5,
    attackCooldown: 0.45,
    range: 2.9,
    color: 7042957,
    accentHex: "#9aa8c2"
  },
  {
    id: "A-009",
    code: "A-009",
    name: "\u7A7A\u767D\u306E\u56F3\u9451",
    risk: "IRREGULAR",
    isHidden: false,
    appearance: "\u8868\u7D19\u4EE5\u5916\u3059\u3079\u3066\u767D\u7D19\u306E\u53CE\u5BB9\u8A18\u9332\u30D0\u30A4\u30F3\u30C0\u30FC",
    description: "\u6700\u5F8C\u306B\u81EA\u5206\u304C\u53D7\u3051\u305F\u7570\u5E38\u80FD\u529B\u3092\u767D\u7D19\u30DA\u30FC\u30B8\u306B\u8EE2\u5199\u3057\u3001\u305D\u306E\u307E\u307E\u767A\u52D5\u3067\u304D\u308B\u3002",
    normalAttackName: "\u30D0\u30A4\u30F3\u30C0\u30FC\u6253\u6483",
    abilityName: "\u7570\u5E38\u8EE2\u5199\u767A\u52D5",
    abilityDesc: "\u76F4\u8FD1\u306B\u81EA\u5206\u304C\u53D7\u3051\u305F\u6575\u306E\u7570\u5E38\u80FD\u529B\u3092\u30B3\u30D4\u30FC\u5B9F\u884C\u3059\u308B\uFF08\u672A\u8A18\u9332\u6642\u306F\u6A19\u6E96\u885D\u6483\u6CE2\uFF09\u3002\u58CA\u308C\u305F\u6642\u8A08\u3082\u30B3\u30D4\u30FC\u53EF\u80FD\u3002",
    demerit: "\u30B3\u30D4\u30FC\u5143\u3092\u5F97\u308B\u307E\u3067\u771F\u4FA1\u3092\u767A\u63EE\u3067\u304D\u306A\u3044\u3002",
    unlockDesc: "\u521D\u671F\u89E3\u653E",
    damage: 12,
    knockback: 12,
    cooldown: 5.5,
    attackCooldown: 0.44,
    range: 3,
    color: 16777215,
    accentHex: "#ffffff"
  },
  {
    id: "A-010",
    code: "A-010",
    name: "\u6B69\u304F\u51B7\u8535\u5EAB",
    risk: "STABLE",
    isHidden: false,
    appearance: "\u971C\u3092\u5439\u304D\u51FA\u3059\u5C0F\u578B\u696D\u52D9\u7528\u51B7\u5374\u30E6\u30CB\u30C3\u30C8",
    description: "\u5468\u56F2\u306E\u5E8A\u9762\u3092\u6975\u4F4E\u6E29\u3067\u51CD\u7D50\u3055\u305B\u3001\u6469\u64E6\u3092\u6975\u9650\u307E\u3067\u4F4E\u4E0B\u3055\u305B\u308B\u3002",
    normalAttackName: "\u51B7\u6C17\u30D1\u30F3\u30C1",
    abilityName: "\u5468\u56F2\u5168\u9762\u51CD\u7D50",
    abilityDesc: "\u534A\u5F847.5m\u306E\u5730\u9762\u30928\u79D2\u9593\u51CD\u7D50\u3055\u305B\u308B\u3002\u51CD\u7D50\u4E2D\u306E\u6575\u306F\u6ED1\u8D70\u3057\u3001\u78C1\u77F3\u80FD\u529B\u3068\u7D44\u3080\u3068\u8D85\u9AD8\u901F\u6ED1\u8D70\u304C\u767A\u751F\u3002",
    demerit: "\u4F7F\u7528\u8005\u81EA\u8EAB\u3082\u6C37\u4E0A\u3067\u306F\u308F\u305A\u304B\u306B\u6ED1\u308B\u3002",
    unlockDesc: "\u521D\u671F\u89E3\u653E",
    damage: 13,
    knockback: 13,
    cooldown: 7,
    attackCooldown: 0.46,
    range: 3,
    color: 8118527,
    accentHex: "#7be0ff"
  },
  {
    id: "A-011",
    code: "A-011",
    name: "\u7D42\u308F\u3089\u306A\u3044\u5B9A\u898F",
    risk: "STABLE",
    isHidden: false,
    appearance: "\u76EE\u76DB\u308A\u304C\u7121\u9650\u306B\u4F38\u3073\u7D9A\u3051\u308B\u92FC\u9244\u88FD\u76F4\u5C3A",
    description: "\u5BFE\u8C61\u3068\u306E\u8DDD\u96E2\u306B\u5FDC\u3058\u3066\u4F38\u7E2E\u3057\u3001\u9060\u3044\u307B\u3069\u5A01\u529B\u3068\u30CE\u30C3\u30AF\u30D0\u30C3\u30AF\u304C\u5897\u5E45\u3055\u308C\u308B\u3002",
    normalAttackName: "\u4F38\u7E2E\u8A08\u6E2C\u6483",
    abilityName: "\u7121\u9650\u5EF6\u4F38\u6E2C\u5B9A",
    abilityDesc: "\u6700\u592718m\u307E\u3067\u4E00\u76F4\u7DDA\u306B\u4F38\u3073\u308B\u8A08\u6E2C\u30D3\u30FC\u30E0\u6253\u6483\u3002\u5BFE\u8C61\u3068\u306E\u8DDD\u96E2\u304C\u9060\u3044\u307B\u3069\u30C0\u30E1\u30FC\u30B8\u3068\u5439\u98DB\u304C\u6700\u59272.2\u500D\u306B\u5897\u52A0\u3002",
    demerit: "\u81F3\u8FD1\u8DDD\u96E2\u3067\u306F\u901A\u5E38\u3088\u308A\u5A01\u529B\u304C\u843D\u3061\u308B\u3002",
    unlockDesc: "\u521D\u671F\u89E3\u653E",
    damage: 10,
    knockback: 10,
    cooldown: 5,
    attackCooldown: 0.48,
    range: 4.5,
    color: 12766166,
    accentHex: "#d5dde8"
  },
  {
    id: "A-012",
    code: "A-012",
    name: "\u900F\u660E\u306A\u5098",
    risk: "STABLE",
    isHidden: false,
    appearance: "\u8F2A\u90ED\u304C\u5C48\u6298\u3059\u308B\u5B8C\u5168\u900F\u660E\u306E\u5F37\u5316\u5098",
    description: "\u4E0A\u7A7A\u304B\u3089\u306E\u653B\u6483\u3092\u906E\u65AD\u3057\u3001\u7A7A\u4E2D\u3067\u306F\u843D\u4E0B\u901F\u5EA6\u3092\u5927\u5E45\u306B\u7DE9\u3081\u308B\u3002",
    normalAttackName: "\u5098\u7A81\u6483",
    abilityName: "\u9AD8\u7A7A\u9632\u8B77\u6ED1\u7A7A",
    abilityDesc: "4.5\u79D2\u9593\u3001\u4E0A\u7A7A\u304B\u3089\u306E\u653B\u6483\u3092\u5B8C\u5168\u7121\u52B9\u5316\u3057\u3001\u843D\u4E0B\u901F\u5EA6\u309235%\u306B\u6291\u3048\u3064\u3064\u4E0A\u6607\u6C17\u6D41\u3067\u5C0F\u30B8\u30E3\u30F3\u30D7\u3059\u308B\u3002",
    demerit: "\u6C34\u5E73\u65B9\u5411\u306E\u5439\u304D\u98DB\u3070\u3057\u306B\u306F\u5F31\u3044\u3002",
    unlockDesc: "\u521D\u671F\u89E3\u653E",
    damage: 11,
    knockback: 12,
    cooldown: 6,
    attackCooldown: 0.44,
    range: 3.1,
    color: 11196671,
    accentHex: "#aad8ff"
  },
  {
    id: "A-013",
    code: "A-013",
    name: "\u9A12\u304C\u3057\u3044\u30E9\u30B8\u30AA",
    risk: "STABLE",
    isHidden: false,
    appearance: "\u8D64\u30E9\u30F3\u30D7\u304C\u70B9\u6EC5\u3059\u308B\u7121\u9AA8\u306A\u30A2\u30CA\u30ED\u30B0\u7121\u7DDA\u6A5F",
    description: "\u9AD8\u51FA\u529B\u306E\u30CE\u30A4\u30BA\u97F3\u6CE2\u3092\u5168\u65B9\u4F4D\u3078\u653E\u51FA\u3057\u3001\u5468\u56F2\u306E\u6575\u3092\u4E00\u6589\u306B\u5439\u304D\u98DB\u3070\u3059\u3002",
    normalAttackName: "\u30CE\u30A4\u30BA\u6253\u6483",
    abilityName: "\u5168\u65B9\u4F4D\u97F3\u6CE2\u885D\u6483",
    abilityDesc: "\u534A\u5F848m\u4EE5\u5185\u306E\u5168\u6575\u306B\u30C0\u30E1\u30FC\u30B8\u3068\u5F37\u529B\u306A\u5916\u5411\u304D\u30CE\u30C3\u30AF\u30D0\u30C3\u30AF\u3092\u4E0E\u3048\u308B\u30BD\u30CB\u30C3\u30AF\u30D0\u30FC\u30B9\u30C8\u3002",
    demerit: "\u767A\u52D5\u6642\u306B\u786C\u76F4\u3068\u5927\u304D\u306A\u97F3\u3067\u4F4D\u7F6E\u304C\u9732\u898B\u3059\u308B\u3002",
    unlockDesc: "\u521D\u671F\u89E3\u653E",
    damage: 12,
    knockback: 16,
    cooldown: 6.5,
    attackCooldown: 0.48,
    range: 3,
    color: 16739125,
    accentHex: "#ff6b35"
  },
  {
    id: "A-014",
    code: "A-014",
    name: "\u610F\u601D\u3092\u6301\u3064\u78C1\u77F3",
    risk: "IRREGULAR",
    isHidden: false,
    appearance: "\u7D05\u767D\u306B\u5857\u308A\u5206\u3051\u3089\u308C\u305F\u5927\u578B\u96FB\u78C1U\u5B57\u78C1\u77F3",
    description: "\u4F7F\u7528\u306E\u305F\u3073\u306B\u5F15\u529B\u3068\u65A5\u529B\u3092\u5207\u308A\u66FF\u3048\u3001\u5468\u56F2\u306E\u6575\u3092\u5F15\u304D\u5BC4\u305B\u308B\u304B\u5F3E\u304D\u98DB\u3070\u3059\u3002",
    normalAttackName: "\u78C1\u529B\u6253\u6483",
    abilityName: "\u6975\u6027\u5207\u66FF\u30D1\u30EB\u30B9",
    abilityDesc: "\u534A\u5F8411m\u5185\u306E\u6575\u3092\u300C\u5F15\u304D\u5BC4\u305B\u300D\u307E\u305F\u306F\u300C\u5F37\u529B\u53CD\u767A\u300D\u3059\u308B\uFF08\u4F7F\u7528\u3054\u3068\u306B\u6975\u6027\u53CD\u8EE2\uFF09\u3002\u6C37\u4E0A\u3067\u8D85\u52A0\u901F\u3002",
    demerit: "\u5F15\u304D\u5BC4\u305B\u6642\u306B\u6575\u306E\u8FD1\u63A5\u53CD\u6483\u3092\u53D7\u3051\u308B\u5371\u967A\u304C\u3042\u308B\u3002",
    unlockDesc: "\u521D\u671F\u89E3\u653E",
    damage: 12,
    knockback: 15,
    cooldown: 5.5,
    attackCooldown: 0.45,
    range: 3,
    color: 15087942,
    accentHex: "#ff5260"
  },
  {
    id: "A-015",
    code: "A-015",
    name: "\u5931\u308F\u308C\u305F\u6D88\u3057\u30B4\u30E0",
    risk: "CRITICAL",
    isHidden: false,
    appearance: "\u89D2\u304C\u9ED2\u304F\u6B20\u3051\u305F\u5DE8\u5927\u306A\u4E8B\u52D9\u7528\u6D88\u3057\u30B4\u30E0",
    description: "\u6307\u5B9A\u3057\u305F\u8DB3\u5834\u3084\u30C1\u30E7\u30FC\u30AF\u5E8A\u306E\u7269\u7406\u5B58\u5728\u3092\u4E00\u6642\u7684\u306B\u62B9\u6D88\u3059\u308B\u3002",
    normalAttackName: "\u62B9\u6D88\u53E9\u304D",
    abilityName: "\u8DB3\u5834\u4E00\u6642\u6D88\u53BB",
    abilityDesc: "\u7167\u6E96\u65B9\u5411\u306B\u3042\u308B\u8DB3\u5834\u307E\u305F\u306F\u30C1\u30E7\u30FC\u30AF\u5E8A\u30925\u79D2\u9593\u6D88\u53BB\u3057\u3001\u6575\u3092\u865A\u7121\u3078\u843D\u3068\u3059\u3002",
    demerit: "\u81EA\u5206\u3082\u6D88\u3057\u305F\u8DB3\u5834\u304B\u3089\u843D\u4E0B\u3057\u5F97\u308B\u3002",
    unlockDesc: "\u521D\u671F\u89E3\u653E",
    damage: 11,
    knockback: 12,
    cooldown: 8.5,
    attackCooldown: 0.46,
    range: 3,
    color: 15856629,
    accentHex: "#f1f3f5"
  },
  {
    id: "A-016",
    code: "A-016",
    name: "\u4E16\u754C\u3092\u63CF\u304F\u30C1\u30E7\u30FC\u30AF",
    risk: "STABLE",
    isHidden: false,
    appearance: "\u767D\u3044\u7C89\u3092\u6563\u3089\u3059\u767A\u5149\u30C1\u30E7\u30FC\u30AF",
    description: "\u7A7A\u9593\u306B\u7DDA\u3092\u63CF\u304F\u3053\u3068\u3067\u3001\u4E00\u6642\u7684\u306A\u7A7A\u4E2D\u8DB3\u5834\u3092\u751F\u6210\u3059\u308B\u3002",
    normalAttackName: "\u767D\u7DDA\u6255\u3044",
    abilityName: "\u7A7A\u4E2D\u8DB3\u5834\u63CF\u753B",
    abilityDesc: "\u8DB3\u5143\u524D\u65B9\u306B9\u79D2\u9593\u6301\u7D9A\u3059\u308B\u5B9F\u4F53\u8DB3\u5834\u3092\u751F\u6210\u3002\u5834\u5916\u5FA9\u5E30\u30FB\u9AD8\u6240\u78BA\u4FDD\u30FB\u96A0\u3057\u7A7A\u9593\u5230\u9054\u306B\u6D3B\u8E8D\u3002",
    demerit: "\u540C\u6642\u751F\u6210\u6570\u306F\u6700\u59273\u679A\u307E\u3067\u3002\u6D88\u3057\u30B4\u30E0\u3067\u6D88\u3055\u308C\u308B\u3002",
    unlockDesc: "\u521D\u671F\u89E3\u653E",
    damage: 10,
    knockback: 11,
    cooldown: 4.5,
    attackCooldown: 0.42,
    range: 3,
    color: 16777215,
    accentHex: "#e8f4ff"
  },
  {
    id: "A-017",
    code: "A-017",
    name: "\u9006\u3055\u307E\u306E\u30EA\u30E2\u30B3\u30F3",
    risk: "IRREGULAR",
    isHidden: false,
    appearance: "\u6587\u5B57\u76E4\u304C\u3059\u3079\u3066\u4E0A\u4E0B\u53CD\u8EE2\u3057\u305F\u9ED2\u8272\u30EA\u30E2\u30B3\u30F3",
    description: "\u5BFE\u8C61\u3078\u53CD\u8EE2\u4FE1\u53F7\u3092\u9001\u4FE1\u3057\u3001\u79FB\u52D5\u5165\u529B\u3092\u9006\u8EE2\u3055\u305B\u308B\u3002",
    normalAttackName: "\u4FE1\u53F7\u6253\u6483",
    abilityName: "\u64CD\u4F5C\u53CD\u8EE2\u30B7\u30B0\u30CA\u30EB",
    abilityDesc: "\u524D\u65B9\u306E\u5BFE\u8C61\u3078\u59A8\u5BB3\u5F3E\u3092\u767A\u5C04\u3057\u3001\u547D\u4E2D\u76F8\u624B\u306E\u79FB\u52D5\u64CD\u4F5C\u30924.5\u79D2\u9593\u5DE6\u53F3\u524D\u5F8C\u53CD\u8EE2\u3055\u305B\u308B\u3002",
    demerit: "\u5F3E\u901F\u304C\u3084\u3084\u9045\u304F\u3001\u53CD\u5C04\u93E1\u3067\u8DF3\u306D\u8FD4\u3055\u308C\u308B\u3002",
    unlockDesc: "\u521D\u671F\u89E3\u653E",
    damage: 11,
    knockback: 12,
    cooldown: 6.5,
    attackCooldown: 0.46,
    range: 3,
    color: 16731501,
    accentHex: "#ff4d6d"
  },
  {
    id: "A-018",
    code: "A-018",
    name: "\u7121\u9650\u306E\u7CF8\u96FB\u8A71",
    risk: "UNSTABLE",
    isHidden: false,
    appearance: "\u8D64\u3044\u5F35\u529B\u7CF8\u3067\u7D50\u3070\u308C\u305F\u4E8C\u3064\u306E\u7D19\u30B3\u30C3\u30D7",
    description: "\u81EA\u5206\u3068\u6575\u3092\u5207\u308C\u306A\u3044\u7CF8\u3067\u63A5\u7D9A\u3057\u3001\u4E00\u5B9A\u8DDD\u96E2\u4EE5\u4E0A\u96E2\u308C\u3089\u308C\u306A\u304F\u3059\u308B\u3002",
    normalAttackName: "\u5F35\u529B\u5F15\u304D\u6483",
    abilityName: "\u5F37\u5236\u62D8\u675F\u56DE\u7DDA",
    abilityDesc: "\u6700\u3082\u8FD1\u3044\u524D\u65B9\u5BFE\u8C61\u30686\u79D2\u9593\u63A5\u7D9A\u30027m\u4EE5\u4E0A\u96E2\u308C\u308B\u3068\u4E92\u3044\u306B\u5F37\u70C8\u306B\u5F15\u304D\u623B\u3055\u308C\u308B\u3002",
    demerit: "\u63A5\u7D9A\u76F8\u624B\u304C\u5834\u5916\u3078\u843D\u3061\u308B\u3068\u81EA\u5206\u3082\u5F15\u3063\u5F35\u3089\u308C\u308B\u3002",
    unlockDesc: "\u521D\u671F\u89E3\u653E",
    damage: 12,
    knockback: 12,
    cooldown: 7.5,
    attackCooldown: 0.45,
    range: 3,
    color: 16747586,
    accentHex: "#ff8c42"
  },
  {
    id: "A-019",
    code: "A-019",
    name: "\u5206\u88C2\u3059\u308B\u7C98\u571F",
    risk: "UNSTABLE",
    isHidden: false,
    appearance: "\u8108\u52D5\u3059\u308B\u7070\u8272\u306E\u751F\u4F53\u6A21\u5023\u30AF\u30EC\u30A4",
    description: "\u4F7F\u7528\u8005\u306E\u5916\u898B\u3092\u6A21\u5023\u3057\u305F\u81EA\u5F8B\u884C\u52D5\u5206\u8EAB\u3092\u751F\u6210\u3059\u308B\u3002",
    normalAttackName: "\u7C98\u571F\u5F37\u6253",
    abilityName: "\u81EA\u5F8B\u5206\u8EAB\u751F\u6210",
    abilityDesc: "12\u79D2\u9593\u6226\u3046\u81EA\u5206\u306E\u5206\u8EAB\u3092\u751F\u6210\u3057\u3001\u6700\u5BC4\u308A\u306E\u6575\u3078\u7A81\u6483\u30FB\u653B\u6483\u3055\u305B\u308B\uFF08\u540C\u66421\u4F53\u307E\u3067\uFF09\u3002",
    demerit: "\u751F\u6210\u6642\u306B\u81EA\u5206\u306EHP\u309210\u6D88\u8CBB\u3059\u308B\u3002",
    unlockDesc: "\u521D\u671F\u89E3\u653E",
    damage: 12,
    knockback: 12,
    cooldown: 9,
    attackCooldown: 0.46,
    range: 3,
    color: 10725811,
    accentHex: "#b8c0cc"
  },
  {
    id: "A-020",
    code: "A-020",
    name: "\u91CD\u529B\u306E\u77F3",
    risk: "CRITICAL",
    isHidden: false,
    appearance: "\u5468\u56F2\u306E\u5875\u304C\u8ECC\u9053\u56DE\u8EE2\u3059\u308B\u6F06\u9ED2\u306E\u591A\u9762\u4F53\u9271\u77F3",
    description: "\u6307\u5B9A\u7BC4\u56F2\u306E\u91CD\u529B\u65B9\u5411\u3092\u5F37\u5236\u5909\u66F4\u3059\u308B\u5C40\u6240\u91CD\u529B\u7570\u5E38\u7403\u3092\u5C55\u958B\u3059\u308B\u3002",
    normalAttackName: "\u91CD\u5727\u6253\u6483",
    abilityName: "\u5C40\u6240\u91CD\u529B\u5909\u8ABF",
    abilityDesc: "\u524D\u65B97m\u306B\u534A\u5F846.5m\u306E\u91CD\u529B\u7570\u5E38\u30D5\u30A3\u30FC\u30EB\u30C9\u30926\u79D2\u9593\u5C55\u958B\uFF08\u4E0A\u6607\u307E\u305F\u306F\u6A2A\u52A0\u901F\uFF09\u3002\u98A8\u8239\u3068\u4F75\u7528\u3067\u6975\u7AEF\u306A\u4E0A\u6607/\u843D\u4E0B\u3002",
    demerit: "\u4F7F\u7528\u8005\u81EA\u8EAB\u3082\u7BC4\u56F2\u5185\u3067\u5F71\u97FF\u3092\u53D7\u3051\u308B\u3002",
    unlockDesc: "\u521D\u671F\u89E3\u653E",
    damage: 13,
    knockback: 14,
    cooldown: 8,
    attackCooldown: 0.48,
    range: 3,
    color: 10182117,
    accentHex: "#b380ff"
  },
  // === 5 HIDDEN ANOMALIES ===
  {
    id: "A-X01",
    code: "A-X01",
    name: "\u7121\u9650\u53CD\u5C04\u93E1",
    risk: "UNKNOWN",
    isHidden: true,
    appearance: "\u5408\u308F\u305B\u93E1\u306E\u3088\u3046\u306B\u6DF1\u6DF5\u3078\u9023\u306A\u308B\u7D05\u767D\u306E\u591A\u9762\u93E1",
    description: "\u6975\u9650\u306E\u53CD\u5C04\u9023\u9396\u304B\u3089\u9855\u73FE\u3057\u305F\u96A0\u3057\u7570\u5E38\u7269\u54C1\u3002\u53D7\u3051\u305F\u885D\u6483\u3092\u591A\u65B9\u5411\u3078\u62E1\u6563\u9023\u5C04\u3059\u308B\u3002",
    normalAttackName: "\u591A\u9762\u93E1\u6483",
    abilityName: "\u7121\u9650\u62E1\u6563\u30EA\u30D5\u30EC\u30AF\u30C8",
    abilityDesc: "2.8\u79D2\u9593\u5168\u65B9\u4F4D\u53CD\u5C04\u7D50\u754C\u3092\u5C55\u958B\u3057\u3001\u540C\u6642\u306B3\u65B9\u5411\u3078\u9AD8\u901F\u53CD\u5C04\u30A8\u30CD\u30EB\u30AE\u30FC\u5F3E\u3092\u9023\u5C04\u3059\u308B\u3002",
    demerit: "\u9023\u9396\u4E0A\u9650\u3092\u8D85\u3048\u308B\u3068\u93E1\u9762\u304C\u904E\u71B1\u3057\u30AF\u30FC\u30EB\u30BF\u30A4\u30E0\u304C\u5EF6\u3073\u308B\u3002",
    unlockDesc: "\u540C\u3058\u653B\u6483\u309210\u56DE\u9023\u7D9A\u3067\u53CD\u5C04\u3059\u308B",
    damage: 15,
    knockback: 16,
    cooldown: 6.5,
    attackCooldown: 0.42,
    range: 3.2,
    color: 16777215,
    accentHex: "#9ef0ff"
  },
  {
    id: "A-X02",
    code: "A-X02",
    name: "\u5C0F\u3055\u306A\u7279\u7570\u70B9",
    risk: "CRITICAL",
    isHidden: true,
    appearance: "\u8D64\u3044\u964D\u7740\u5186\u76E4\u3092\u7E8F\u3046\u624B\u306E\u3072\u3089\u30B5\u30A4\u30BA\u306E\u9ED2\u70B9",
    description: "\u4E09\u91CD\u306E\u5F15\u529B\u5E72\u6E09\u304B\u3089\u8A95\u751F\u3057\u305F\u6975\u5C0F\u30D6\u30E9\u30C3\u30AF\u30DB\u30FC\u30EB\u3002\u5468\u56F2\u306E\u3059\u3079\u3066\u3092\u5438\u3044\u5BC4\u305B\u308B\u3002",
    normalAttackName: "\u4E8B\u8C61\u6253\u6483",
    abilityName: "\u7279\u7570\u70B9\u5C55\u958B",
    abilityDesc: "\u524D\u65B9\u306B5\u79D2\u9593\u6301\u7D9A\u3059\u308B\u6975\u5C0F\u7279\u7570\u70B9\u3092\u751F\u6210\u3057\u3001\u534A\u5F8412m\u306E\u6575\u3068\u5F3E\u4E38\u3092\u5F37\u70C8\u306B\u5438\u5F15\u5F8C\u3001\u4E2D\u5FC3\u7206\u767A\u3092\u8D77\u3053\u3059\u3002",
    demerit: "\u7279\u7570\u70B9\u306B\u8FD1\u3065\u304D\u3059\u304E\u308B\u3068\u81EA\u5206\u3082\u308F\u305A\u304B\u306B\u5F15\u304B\u308C\u308B\u3002",
    unlockDesc: "\u7570\u306A\u308B3\u4EBA\u306E\u30D7\u30EC\u30A4\u30E4\u30FC\u304B\u3089\u540C\u6642\u306B\u5F15\u529B\u7CFB\u80FD\u529B\u3092\u53D7\u3051\u308B",
    damage: 15,
    knockback: 18,
    cooldown: 9,
    attackCooldown: 0.46,
    range: 3.2,
    color: 1706798,
    accentHex: "#ff3864"
  },
  {
    id: "A-X03",
    code: "A-X03",
    name: "\u5B58\u5728\u3057\u306A\u3044\u8A18\u9332",
    risk: "UNKNOWN",
    isHidden: true,
    appearance: "\u8D64\u30DA\u30F3\u3067\u62B9\u6D88\u7DDA\u304C\u5F15\u304B\u308C\u305F\u91D1\u5C5E\u88FD\u30BF\u30A4\u30E0\u30ED\u30B0\u7AEF\u672B",
    description: "\u5E7E\u5EA6\u3082\u306E\u6B7B\u5730\u304B\u3089\u306E\u5DFB\u304D\u623B\u3057\u304C\u751F\u307F\u51FA\u3057\u305F\u5EA7\u6A19\u8A18\u9332\u7570\u5E38\u3002\u4EFB\u610F\u306E\u4F4D\u7F6E\u3092\u523B\u307F\u5E30\u9084\u3059\u308B\u3002",
    normalAttackName: "\u8A18\u9332\u62B9\u6D88\u6483",
    abilityName: "\u5EA7\u6A19\u8A18\u9332 / \u5F37\u5236\u5E30\u9084",
    abilityDesc: "1\u56DE\u76EE\u3067\u73FE\u5728\u5EA7\u6A19\u3092\u7A7A\u9593\u8A18\u9332\u30012\u56DE\u76EE\u3067\u8A18\u9332\u5EA7\u6A19\u3078\u77AC\u9593\u5E30\u9084\u3057\u5468\u56F2\u306B\u885D\u6483\u6CE2\u3092\u653E\u3064\u3002",
    demerit: "\u8A18\u9332\u306F20\u79D2\u7D4C\u904E\u307E\u305F\u306F\u6483\u7834\u3067\u6D88\u6EC5\u3059\u308B\u3002",
    unlockDesc: "\u58CA\u308C\u305F\u6642\u8A08\u3092\u4F7F\u3044\u3001\u5834\u5916\u843D\u4E0B\u304B\u30895\u56DE\u751F\u9084\u3059\u308B",
    damage: 14,
    knockback: 15,
    cooldown: 5,
    attackCooldown: 0.42,
    range: 3.1,
    color: 62932,
    accentHex: "#00f5d4"
  },
  {
    id: "A-X04",
    code: "A-X04",
    name: "\u767E\u500D\u30DC\u30BF\u30F3",
    risk: "CRITICAL",
    isHidden: true,
    appearance: "\u5B89\u5168\u30AB\u30D0\u30FC\u304C\u7815\u3051\u6563\u3063\u305F\u6DF1\u7D05\u306E\u6975\u9650\u30B9\u30A4\u30C3\u30C1",
    description: "\u30E9\u30F3\u30C0\u30E0\u7570\u5E38\u306E\u540C\u6642\u6483\u7834\u306B\u3088\u308A\u81E8\u754C\u7A81\u7834\u3057\u305F\u30DC\u30BF\u30F3\u3002\u6B21\u306E\u4E00\u6483\u3092\u6975\u9650\u307E\u3067\u5897\u5E45\u3059\u308B\u3002",
    normalAttackName: "\u81E8\u754C\u6253\u6483",
    abilityName: "\u767E\u500D\u51FA\u529B\u89E3\u653E",
    abilityDesc: "\u6B21\u306E\u901A\u5E38\u653B\u6483\u306E\u30CE\u30C3\u30AF\u30D0\u30C3\u30AF\u3092\u6975\u9650\u5897\u5E45\uFF08\u7D043.5\u500D\uFF09\u3057\u3001\u547D\u4E2D\u5BFE\u8C61\u3092\u5834\u5916\u3078\u5F3E\u304D\u98DB\u3070\u3059\u3002",
    demerit: "\u6975\u3081\u3066\u9577\u3044\u30AF\u30FC\u30EB\u30BF\u30A4\u30E0\uFF0816\u79D2\uFF09\u3092\u6301\u3061\u3001\u5916\u3059\u3068\u9699\u304C\u5927\u304D\u3044\u3002",
    unlockDesc: "\u30E9\u30F3\u30C0\u30E0\u7570\u5E38\u73FE\u8C61\u3067\u8907\u6570\u306E\u30D7\u30EC\u30A4\u30E4\u30FC\u3092\u540C\u6642\u306B\u6483\u7834\u3059\u308B",
    damage: 18,
    knockback: 18,
    cooldown: 16,
    attackCooldown: 0.5,
    range: 3.3,
    color: 16711714,
    accentHex: "#ff0022"
  },
  {
    id: "A-X05",
    code: "A-X05",
    name: "ERROR",
    risk: "UNKNOWN",
    isHidden: true,
    appearance: "\u63CF\u753B\u5EA7\u6A19\u304C\u5D29\u308C\u7D9A\u3051\u308B\u8D64\u9ED2\u306E\u6B20\u640D\u30D6\u30ED\u30C3\u30AF",
    description: "\u53CE\u5BB9\u7A7A\u9593\u306E\u5883\u754C\u5916\u300C\u96A0\u3057\u7A7A\u9593\u300D\u304B\u3089\u6301\u3061\u5E30\u3089\u308C\u305F\u672A\u5B9A\u7FA9\u7570\u5E38\u3002\u5EA7\u6A19\u3068\u901F\u5EA6\u3092\u6575\u3068\u7F6E\u63DB\u3059\u308B\u3002",
    normalAttackName: "\u5EA7\u6A19\u7834\u640D\u6483",
    abilityName: "\u5B58\u5728\u7F6E\u63DB // SWAP",
    abilityDesc: "\u7167\u6E96\u306B\u6700\u3082\u8FD1\u3044\u6575\u3068\u81EA\u5206\u306E\u4F4D\u7F6E\u30FB\u901F\u5EA6\u30D9\u30AF\u30C8\u30EB\u3092\u5B8C\u5168\u306B\u4EA4\u63DB\u3059\u308B\u3002\u5834\u5916\u843D\u4E0B\u4E2D\u306B\u4F7F\u3048\u3070\u9006\u8EE2\u6483\u7834\u304C\u53EF\u80FD\u3002",
    demerit: "\u5BFE\u8C61\u304C\u3044\u306A\u3044\u5834\u5408\u306F\u4E0D\u767A\u3068\u306A\u308B\u3002",
    unlockDesc: "\u7279\u5B9A\u306E\u7570\u5E38\u7269\u54C1\u3092\u7D44\u307F\u5408\u308F\u305B\u3066\u96A0\u3057\u7A7A\u9593\u306B\u5230\u9054\u3059\u308B",
    damage: 16,
    knockback: 16,
    cooldown: 7.5,
    attackCooldown: 0.4,
    range: 3.2,
    color: 16711765,
    accentHex: "#ff0055"
  },
  {
    id: "A-X06",
    code: "A-X06",
    name: "\u5486\u54EE\u306E\u30CA\u30A4\u30D5",
    risk: "CRITICAL",
    isHidden: true,
    appearance: "\u767D\u3044\u4E80\u88C2\u304C\u767A\u5149\u3059\u308B\u6F06\u9ED2\u306E\u7570\u5E38\u30CA\u30A4\u30D5",
    description: "\u865A\u7121\u306E\u5B88\u8B77\u8005\u304B\u3089\u5206\u96E2\u3057\u305F\u6F06\u9ED2\u306E\u5203\u3002X\u5B57\u306E\u5E83\u57DF\u65AC\u6483\u3068\u767D\u8272\u661F\u5F3E\u306E\u4E8C\u6BB5\u653B\u6483\u3092\u64CD\u308B\u3002",
    normalAttackName: "\u6F06\u9ED2\u65AC\u6483",
    abilityName: "X\u30B9\u30E9\u30C3\u30B7\u30E5 [Q] / \u30B9\u30BF\u30FC\u30B7\u30E7\u30C3\u30C8 [E]",
    abilityDesc: "Q: \u5E452m\xD7\u524D\u65B93m\u306EX\u5B57\u65AC\u6483(12dmg/CT5s\u30FB\u7A7A\u4E2D\u53EF)\u3002E: 3\u767A\u306E\u767D\u8272\u661F\u5F3E\u3092\u767A\u5C04(\u54048dmg/\u6700\u592724/CT8s\u30FB\u53CD\u5C04&\u6249\u8EE2\u9001\u5BFE\u5FDC)\u3002",
    demerit: "\u899A\u9192\u30B9\u30BF\u30FC\u30B7\u30E7\u30C3\u30C8\u5C55\u958B\u4E2D\u306F\u81EA\u8EAB\u306E\u79FB\u52D5\u901F\u5EA6\u304C40%\u4F4E\u4E0B\u3059\u308B\u3002",
    unlockDesc: "WORLD CORRUPTION\u4E2D\u306B\u300C\u5B58\u5728\u3057\u306A\u3044\u7ACB\u65B9\u4F53\u300D\u88C5\u5099\u3067\u6D88\u5931\u8DB3\u5834\u306E\u865A\u7121\u306E\u88C2\u3051\u76EE\u306B\u5165\u308A\u3001\u865A\u7121\u306E\u5B88\u8B77\u8005\u3092\u6483\u7834",
    damage: 16,
    knockback: 14,
    cooldown: 8,
    attackCooldown: 0.9,
    range: 3.3,
    color: 16777215,
    accentHex: "#ffffff"
  },
  {
    id: "A-021",
    code: "A-021",
    name: "\u904B\u547D\u306E\u30B5\u30A4\u30B3\u30ED",
    risk: "UNSTABLE",
    isHidden: false,
    appearance: "\u767D\u8272\u306B\u767A\u5149\u3059\u308B\u6570\u5B57\u3068\u7D2B\u8272\u306E\u7570\u5E38\u30A8\u30CD\u30EB\u30AE\u30FC\u3092\u7E8F\u3046\u9ED2\u8272\u306E6\u9762\u30B5\u30A4\u30B3\u30ED",
    description: "\u30B5\u30A4\u30B3\u30ED\u306E\u51FA\u76EE\u306B\u3088\u3063\u3066\u81EA\u5206\u306E\u6226\u95D8\u80FD\u529B\u304C\u5909\u5316\u3059\u308B\u30E9\u30F3\u30C0\u30E0\u52B9\u679C\u30FB\u59A8\u5BB3\u578B\u306E\u7570\u5E38\u7269\u54C1\u3002\u904B\u304C\u826F\u3051\u308C\u3070\u5F37\u529B\u306A\u80FD\u529B\u3092\u7372\u5F97\u3067\u304D\u308B\u304C\u3001\u904B\u304C\u60AA\u3051\u308C\u3070\u30C7\u30E1\u30EA\u30C3\u30C8\u304C\u767A\u751F\u3059\u308B\u3002",
    normalAttackName: "\u30C0\u30A4\u30B9\u6BB4\u6253",
    abilityName: "\u62BD\u9078 [Q] / \u6295\u64F2 [E]",
    abilityDesc: "Q: 1D6\u3092\u632F\u308A\u51FA\u76EE\u306B\u5FDC\u3058\u305F\u52B9\u679C\u3092\u767A\u52D5(CT15s)\u3002E: 6\u9762\u30B5\u30A4\u30B3\u30ED\u3092\u6295\u64F2\u30578\u30C0\u30E1\u30FC\u30B8\uFF0B0\u301C30%\u306E\u30E9\u30F3\u30C0\u30E0\u920D\u8DB3\u30925\u79D2\u4ED8\u4E0E(CT8s\u30FB\u53CD\u5C04&\u8EE2\u9001\u5BFE\u5FDC)\u3002",
    demerit: "\u51FA\u76EE1\u3067\u81EA\u50B7\u30C0\u30E1\u30FC\u30B8\u3001\u51FA\u76EE2\u3067\u81EA\u8EAB\u304C\u920D\u8DB3\u3068\u306A\u308B\u30EA\u30B9\u30AF\u3092\u62B1\u3048\u308B\u3002",
    unlockDesc: "\u521D\u671F\u89E3\u653E",
    damage: 10,
    knockback: 13,
    cooldown: 8,
    attackCooldown: 0.8,
    range: 3,
    color: 11032055,
    accentHex: "#c084fc"
  },
  {
    id: "A-X07",
    code: "A-X07",
    name: "\u304A\u98A8\u5442\u306E\u6E29\u5EA6\u306F1D100\u5EA6",
    risk: "UNSTABLE",
    isHidden: true,
    appearance: "\u6E6F\u6C17\u3068\u6C37\u6676\u304C\u4EA4\u4E92\u306B\u7ACB\u3061\u6607\u308B\u7570\u5E38\u306A\u79FB\u52D5\u5F0F\u6D74\u69FD\u30E6\u30CB\u30C3\u30C8",
    description: "\u899A\u9192\u3057\u305F\u904B\u547D\u306E\u30B5\u30A4\u30B3\u30ED\u3068\u6C34\u7CFB\u7570\u5E38\u80FD\u529B\u306E\u878D\u5408\u304B\u3089\u9855\u73FE\u3057\u305F\u96A0\u3057\u7570\u5E38\u7269\u54C1\u30021D100\u3067\u6C7A\u307E\u308B\u6C34\u6E29\u306B\u5FDC\u3058\u3066\u56DE\u5FA9\u30FB\u920D\u8DB3\u30FB\u7D99\u7D9A\u30C0\u30E1\u30FC\u30B8\u30FB\u7206\u767A\u3092\u5F15\u304D\u8D77\u3053\u3059\u3002",
    normalAttackName: "\u6E6F\u6876\u6253\u3061",
    abilityName: "\u304A\u98A8\u5442\u306E\u6E29\u5EA6\u306F1D100\u5EA6 [Q] / \u304A\u6E6F\u3076\u3061\u307E\u3051 [E]",
    abilityDesc: "Q: \u6D74\u69FD\u3092\u53EC\u559A\u30571D100\u3067\u6C34\u6E29\u3092\u6C7A\u5B9A(\u6301\u7D9A8s/CT20s)\u30021\u301C20\u2103\u920D\u8DB3\u300136\u301C42\u2103\u6BCE\u79D25\u56DE\u5FA9\u300143\u301C99\u2103\u7D99\u7D9A\u30C0\u30E1\u30FC\u30B8\u3001100\u2103\u7206\u767A40\u30C0\u30E1\u30FC\u30B8\u3002E: \u53EC\u559A\u4E2D\u306E\u6D74\u69FD\u3092\u3072\u3063\u304F\u308A\u8FD4\u3057\u524D\u65B9\u3078\u6C34\u6D41\u767A\u5C04\u3002",
    demerit: "\u6D74\u69FD\u306E\u6C34\u6E29\u52B9\u679C\u306F\u4F7F\u7528\u8005\u81EA\u8EAB\u306B\u3082\u9069\u7528\u3055\u308C\u308B\u3002",
    unlockDesc: "\u7570\u5E38\u878D\u5408\uFF1A\u6C34\u305F\u307E\u308A\u306B\u899A\u9192\u300C\u904B\u547D\u306E\u30B5\u30A4\u30B3\u30ED\u300D\u306EE\u6295\u64F2\u3092\u5F53\u3066\u3001\u878D\u5408\u62BD\u90781D100\u3067100\u3092\u51FA\u3057\u3066\u51FA\u73FE\u3057\u305F\u7570\u5E38\u306A\u6D74\u69FD\u306B\u89E6\u308C\u308B",
    damage: 11,
    knockback: 12,
    cooldown: 6,
    attackCooldown: 0.48,
    range: 3,
    color: 3718648,
    accentHex: "#38bdf8"
  }
];
var ANOMALY_MAP = Object.fromEntries(
  ANOMALIES.map((a) => [a.id, a])
);
var DISASTERS = [
  {
    id: "GRAVITY_COLLAPSE",
    code: "DISASTER-01",
    name: "GRAVITY COLLAPSE",
    description: "\u91CD\u529B\u7570\u5E38\u767A\u751F\uFF1A\u5168\u30A8\u30EA\u30A2\u306E\u91CD\u529B\u304C\u6975\u7AEF\u306B\u4F4E\u4E0B\u3057\u3001\u5439\u98DB\u8DDD\u96E2\u304C\u5927\u5E45\u5897\u52A0\u3002",
    duration: 20
  },
  {
    id: "CONTAINMENT_BREACH",
    code: "DISASTER-02",
    name: "CONTAINMENT BREACH",
    description: "\u53CE\u5BB9\u9055\u53CD\u8B66\u5831\uFF1A\u66B4\u8D70\u7570\u5E38\u5B58\u5728\u300CBREACH-ENTITY\u300D\u304C\u6226\u5834\u306B\u4FB5\u5165\u3002",
    duration: 25
  },
  {
    id: "ABILITY_ERROR",
    code: "DISASTER-03",
    name: "ABILITY ERROR",
    description: "\u80FD\u529B\u7CFB\u7D71\u969C\u5BB3\uFF1A\u5168\u6226\u95D8\u54E1\u306E\u88C5\u5099\u7570\u5E38\u7269\u54C1\u304C\u30E9\u30F3\u30C0\u30E0\u306B\u5F37\u5236\u4EA4\u63DB\u3055\u308C\u308B\u3002",
    duration: 18
  },
  {
    id: "WORLD_CORRUPTION",
    code: "DISASTER-04",
    name: "WORLD CORRUPTION",
    description: "\u7A7A\u9593\u6B20\u640D\u9032\u884C\uFF1A\u5916\u5468\u306E\u8DB3\u5834\u304C\u4E00\u6642\u7684\u306B\u865A\u7121\u3078\u6D88\u5931\u3059\u308B\u3002",
    duration: 18
  },
  {
    id: "UNKNOWN_CONTACT",
    code: "DISASTER-05",
    name: "UNKNOWN CONTACT",
    description: "\u672A\u78BA\u8A8D\u63A5\u89E6\uFF1A\u6226\u5834\u4E2D\u592E\u306B\u7279\u6B8A\u7570\u5E38\u30EC\u30EA\u30C3\u30AF\u304C\u51FA\u73FE\u3002\u53D6\u5F97\u8005\u306B\u672A\u77E5\u306E\u529B\u3092\u4ED8\u4E0E\u3002",
    duration: 22
  },
  {
    id: "ANOMALY_ECLIPSE",
    code: "DISASTER-06",
    name: "ANOMALY ECLIPSE",
    description: "\u7570\u5E38\u65E5\u98DF\u767A\u751F\uFF1A\u8996\u754C\u304C\u6697\u8EE2\u3057\u5168\u7570\u5E38\u80FD\u529B\u306E\u5A01\u529B\u3068\u56DE\u8EE2\u7387\u304C\u5927\u5E45\u306B\u4E0A\u6607\u3002",
    duration: 20
  },
  {
    id: "ABSOLUTE_ZERO",
    code: "DISASTER-07",
    name: "ABSOLUTE ZERO",
    description: "\u7D76\u5BFE\u96F6\u5EA6\u8B66\u5831\uFF1A\u6226\u5834\u5168\u4F53\u304C\u51CD\u7D50\u3057\u4F4E\u6469\u64E6\u5316\u3001\u5B9A\u671F\u7684\u306A\u6975\u5BD2\u920D\u8DB3\u6CE2\u304C\u767A\u751F\u3002",
    duration: 20
  },
  {
    id: "ABILITY_INFECTION",
    code: "DISASTER-08",
    name: "ABILITY INFECTION",
    description: "\u80FD\u529B\u611F\u67D3\u62E1\u5927\uFF1A\u611F\u67D3\u500B\u4F53\u306E\u63A5\u89E6\u3067\u77ED\u6642\u9593\u306E\u80FD\u529B\u5C01\u5370\u304C\u4F1D\u64AD\u3059\u308B\u3002",
    duration: 20
  }
];
var MAP_INFO = {
  CONTAINMENT_FACILITY: {
    name: "CONTAINMENT FACILITY",
    code: "SECTOR-01 // \u53CE\u5BB9\u65BD\u8A2D",
    desc: "\u5B9F\u9A13\u5BA4\u30FB\u53CE\u5BB9\u5BA4\u30FB\u76E3\u8996\u5BA4\u30FB\u5371\u967A\u533A\u57DF\u3067\u69CB\u6210\u3055\u308C\u305F\u5927\u578B\u7814\u7A76\u30A2\u30EA\u30FC\u30CA\u3002"
  },
  VOID_ISLANDS: {
    name: "VOID ISLANDS",
    code: "SECTOR-02 // \u865A\u7121\u6D6E\u5CF6",
    desc: "\u865A\u7121\u7A7A\u9593\u306B\u6D6E\u304B\u3076\u8907\u6570\u306E\u6D6E\u5CF6\u3002\u5439\u304D\u98DB\u3070\u3057\u3068\u79FB\u52D5\u80FD\u529B\u304C\u751F\u6B7B\u3092\u5206\u3051\u308B\u3002"
  },
  REVERSE_CITY: {
    name: "REVERSE CITY",
    code: "SECTOR-03 // \u53CD\u8EE2\u90FD\u5E02",
    desc: "\u4E00\u5B9A\u6642\u9593\u3054\u3068\u306B\u91CD\u529B\u65B9\u5411\u304C\u5909\u5316\u3059\u308B\u7570\u5E38\u9AD8\u5C64\u90FD\u5E02\u533A\u753B\u3002"
  }
};
var ACHIEVEMENTS = [
  { id: "FIRST_KO", title: "\u521D\u56DE\u6392\u9664", description: "\u521D\u3081\u3066\u5BFE\u6226\u76F8\u624B\u3092\u6483\u7834\u3059\u308B", rewardTitle: "\u89B3\u6E2C\u54E1" },
  { id: "KO_10", title: "\u53CE\u5BB9\u5B9F\u52D9\u8005", description: "\u7D2F\u8A0810\u6483\u7834\u3092\u9054\u6210\u3059\u308B", rewardTitle: "\u53CE\u5BB9\u5B9F\u52D9\u8005" },
  { id: "KO_50", title: "\u7570\u5E38\u5236\u5727\u5B98", description: "\u7D2F\u8A0850\u6483\u7834\u3092\u9054\u6210\u3059\u308B", rewardTitle: "\u7570\u5E38\u5236\u5727\u5B98" },
  { id: "FIRST_AWAKEN", title: "\u7570\u5E38\u899A\u9192", description: "\u521D\u3081\u3066\u7570\u5E38\u7269\u54C1\u3092\u899A\u9192\u3055\u305B\u308B", rewardTitle: "\u899A\u9192\u9069\u5408\u8005" },
  { id: "AWAKEN_5", title: "\u81E8\u754C\u5236\u5FA1\u8005", description: "5\u7A2E\u985E\u306E\u7570\u5E38\u7269\u54C1\u3092\u899A\u9192\u3055\u305B\u308B", rewardTitle: "\u81E8\u754C\u5236\u5FA1\u8005" },
  { id: "INTERACTION_MASTER", title: "\u7570\u5E38\u76F8\u4E92\u4F5C\u7528", description: "\u7570\u5E38\u80FD\u529B\u540C\u58EB\u306E\u76F8\u4E92\u4F5C\u7528\u3092\u767A\u751F\u3055\u305B\u308B", rewardTitle: "\u73FE\u8C61\u89E3\u6790\u8005" },
  { id: "UNLOCK_HIDDEN", title: "\u672A\u77E5\u3068\u306E\u63A5\u89E6", description: "\u96A0\u3057\u7570\u5E38\u7269\u54C1\u30921\u3064\u4EE5\u4E0A\u89E3\u653E\u3059\u308B", rewardTitle: "\u6A5F\u5BC6\u4FDD\u6301\u8005" },
  { id: "ALL_HIDDEN", title: "\u5168\u7570\u5E38\u638C\u63E1", description: "\u3059\u3079\u3066\u306E\u96A0\u3057\u7570\u5E38\u7269\u54C1\u3092\u89E3\u653E\u3059\u308B", rewardTitle: "\u65BD\u8A2D\u7D71\u62EC\u5B98" }
];

// public/anomaly/src/data/awakenings.ts
var AWAKENINGS = [
  {
    anomalyId: "A-001",
    awakenedName: "\u81E8\u754C\u53CE\u5BB9\u638C",
    awakenedAbilityName: "\u4E09\u9023\u53CE\u5BB9\u885D\u6483\u6CE2",
    awakenedAbilityDesc: "\u524D\u65B9\u306B3\u6BB5\u968E\u306E\u53CE\u5BB9\u885D\u6483\u6CE2\u3092\u9023\u7D9A\u767A\u5C04\u3057\u3001\u5F15\u304D\u5BC4\u305B\u5F8C\u306B\u6975\u5927\u30CE\u30C3\u30AF\u30D0\u30C3\u30AF\u3067\u5439\u304D\u98DB\u3070\u3059\u3002",
    appearanceDesc: "\u7D05\u767D\u306E\u30A8\u30CD\u30EB\u30AE\u30FC\u30EA\u30F3\u30B0\u304C\u62F3\u3068\u80CC\u5F8C\u306B\u56DE\u8EE2\u3059\u308B\u81E8\u754C\u53CE\u5BB9\u5F62\u614B",
    auraColor: 16722488,
    auraHex: "#ff2a38",
    cooldown: 4.5,
    quests: [
      { id: "A-001_q1", label: "\u7570\u5E38\u306A\u624B\u888B\u3067\u7D2F\u8A0810\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "cumulative_ko", target: 10 },
      { id: "A-001_q2", label: "1\u5EA6\u3082\u6483\u7834\u3055\u308C\u305A\u306B3\u9023\u7D9A\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7121\u6557", kind: "survival_ko", target: 3 },
      { id: "A-001_q3", label: "\u5834\u5916\u843D\u4E0B\u6483\u7834\u30925\u56DE\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "ringout_ko", target: 5 },
      { id: "A-001_q4", label: "6\u79D2\u4EE5\u5185\u306B2\u4EBA\u4EE5\u4E0A\u3092\u9023\u7D9A\u6483\u7834\u3059\u308B", category: "\u77AC\u9593", kind: "multi_ko_window", target: 1 }
    ]
  },
  {
    anomalyId: "A-002",
    awakenedName: "\u53CD\u5C04\u306E\u652F\u914D\u8005",
    awakenedAbilityName: "\u5168\u65B9\u4F4D\u93E1\u9762\u652F\u914D",
    awakenedAbilityDesc: "\u5168\u65B9\u4F4D\u53CD\u5C04\u30C9\u30FC\u30E0\u3092\u5C55\u958B\u3057\u3064\u3064\u3001\u5468\u56F2\u306E\u6575\u5168\u54E1\u3078\u5411\u3051\u3066\u9AD8\u51FA\u529B\u306E\u93E1\u9762\u30AB\u30A6\u30F3\u30BF\u30FC\u5F3E\u3092\u540C\u6642\u767A\u5C04\u3059\u308B\u3002",
    appearanceDesc: "\u591A\u9762\u93E1\u306E\u7D50\u6676\u5149\u8F2A\u304C\u5468\u56F2\u3092\u516C\u8EE2\u3059\u308B\u767D\u9280\u84BC\u5149\u306E\u899A\u9192\u5F62\u614B",
    auraColor: 7136767,
    auraHex: "#6ce5ff",
    cooldown: 5.5,
    quests: [
      { id: "A-002_q1", label: "\u9006\u53CD\u5C04\u93E1\u3067\u653B\u6483\u307E\u305F\u306F\u5F3E\u4E38\u3092\u7D2F\u8A088\u56DE\u53CD\u5C04\u3059\u308B", category: "\u7D2F\u8A08", kind: "reflect_hits", target: 8 },
      { id: "A-002_q2", label: "\u9006\u53CD\u5C04\u93E1\u3067\u7D2F\u8A088\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "cumulative_ko", target: 8 },
      { id: "A-002_q3", label: "1\u5EA6\u3082\u6483\u7834\u3055\u308C\u305A\u306B3\u9023\u7D9A\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7121\u6557", kind: "survival_ko", target: 3 },
      { id: "A-002_q4", label: "\u7570\u5E38\u80FD\u529B\u306E\u76F8\u4E92\u4F5C\u7528\u30922\u56DE\u767A\u751F\u3055\u305B\u308B", category: "\u76F8\u4E92\u4F5C\u7528", kind: "interaction", target: 2 }
    ]
  },
  {
    anomalyId: "A-003",
    awakenedName: "\u5B58\u5728\u3057\u306A\u304B\u3063\u305F\u6642\u9593",
    awakenedAbilityName: "\u56E0\u679C\u5F37\u5236\u9006\u884C",
    awakenedAbilityDesc: "\u81EA\u8EAB\u30923\u79D2\u524D\u3078\u5DFB\u304D\u623B\u3059\u3068\u540C\u6642\u306B\u3001\u5468\u56F2\u306E\u6575\u30823\u79D2\u524D\u306E\u5EA7\u6A19\u3078\u5F37\u5236\u9001\u9084\u3057\u6642\u9593\u65AD\u5C64\u885D\u6483\u3092\u767A\u751F\u3055\u305B\u308B\u3002",
    appearanceDesc: "\u9006\u56DE\u8EE2\u3059\u308B\u9EC4\u91D1\u306E\u6B6F\u8ECA\u5149\u8F2A\u3092\u7E8F\u3046\u6642\u9593\u7570\u5E38\u5F62\u614B",
    auraColor: 16764736,
    auraHex: "#ffcf40",
    cooldown: 7.5,
    quests: [
      { id: "A-003_q1", label: "\u58CA\u308C\u305F\u6642\u8A08\u3067\u5834\u5916\u843D\u4E0B\u304B\u30893\u56DE\u751F\u9084\u3059\u308B", category: "\u77AC\u9593", kind: "clock_survive", target: 3 },
      { id: "A-003_q2", label: "\u58CA\u308C\u305F\u6642\u8A08\u3067\u7D2F\u8A088\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "cumulative_ko", target: 8 },
      { id: "A-003_q3", label: "1\u5EA6\u3082\u6483\u7834\u3055\u308C\u305A\u306B3\u9023\u7D9A\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7121\u6557", kind: "survival_ko", target: 3 },
      { id: "A-003_q4", label: "\u80FD\u529B\u3092\u7D2F\u8A0815\u56DE\u4F7F\u7528\u3059\u308B", category: "\u7D2F\u8A08", kind: "ability_uses", target: 15 }
    ]
  },
  {
    anomalyId: "A-004",
    awakenedName: "\u91CD\u529B\u304B\u3089\u306E\u89E3\u653E",
    awakenedAbilityName: "\u6210\u5C64\u570F\u7121\u91CD\u529B\u5D50",
    awakenedAbilityDesc: "\u5468\u56F2\u534A\u5F8411m\u306B\u4E0A\u6607\u7121\u91CD\u529B\u5D50\u3092\u767A\u751F\u3055\u305B\u3001\u7BC4\u56F2\u5185\u306E\u6575\u3092\u7A7A\u9AD8\u304F\u6253\u3061\u4E0A\u3052\u3066\u304B\u3089\u5916\u5468\u3078\u5F3E\u304D\u98DB\u3070\u3059\u3002",
    appearanceDesc: "\u7121\u91CD\u529B\u7C92\u5B50\u304C\u4E0A\u6607\u6C17\u6D41\u3092\u63CF\u304F\u7D14\u767D\u767A\u5149\u30AA\u30FC\u30E9\u5F62\u614B",
    auraColor: 15135999,
    auraHex: "#e6f4ff",
    cooldown: 6.5,
    quests: [
      { id: "A-004_q1", label: "\u91CD\u3055\u3092\u5FD8\u308C\u305F\u98A8\u8239\u3067\u5834\u5916\u6483\u7834\u30926\u56DE\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "ringout_ko", target: 6 },
      { id: "A-004_q2", label: "\u80FD\u529B\u3092\u7D2F\u8A0812\u56DE\u4F7F\u7528\u3059\u308B", category: "\u7D2F\u8A08", kind: "ability_uses", target: 12 },
      { id: "A-004_q3", label: "\u7570\u5E38\u80FD\u529B\u306E\u76F8\u4E92\u4F5C\u7528\u30921\u56DE\u767A\u751F\u3055\u305B\u308B", category: "\u76F8\u4E92\u4F5C\u7528", kind: "interaction", target: 1 },
      { id: "A-004_q4", label: "1\u5EA6\u3082\u6483\u7834\u3055\u308C\u305A\u306B2\u9023\u7D9A\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7121\u6557", kind: "survival_ko", target: 2 }
    ]
  },
  {
    anomalyId: "A-005",
    awakenedName: "\u4E16\u754C\u306E\u518D\u62BD\u9078",
    awakenedAbilityName: "\u4E8C\u91CD\u7570\u5E38\u30EA\u30ED\u30FC\u30EB",
    awakenedAbilityDesc: "\u81EA\u50B7\u30C7\u30E1\u30EA\u30C3\u30C8\u3092\u5B8C\u5168\u6392\u9664\u3057\u3001\u5168\u65B9\u4F4D\u5927\u5439\u98DB\u30FB\u7121\u91CD\u529B\u30FB\u5168\u65B9\u4F4D\u9023\u5C04\u306E\u3046\u30612\u7A2E\u3092\u540C\u6642\u767A\u52D5\u3059\u308B\u3002",
    appearanceDesc: "\u8B66\u544A\u4FE1\u53F7\u306E\u6DF1\u7D05\u30EA\u30F3\u30B0\u304C\u4E8C\u91CD\u4EA4\u5DEE\u3059\u308B\u81E8\u754C\u7570\u5E38\u5F62\u614B",
    auraColor: 16717636,
    auraHex: "#ff1744",
    cooldown: 6.8,
    quests: [
      { id: "A-005_q1", label: "\u62BC\u3057\u3066\u306F\u3044\u3051\u306A\u3044\u30DC\u30BF\u30F3\u3067\u7D2F\u8A0810\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "cumulative_ko", target: 10 },
      { id: "A-005_q2", label: "6\u79D2\u4EE5\u5185\u306B2\u4EBA\u4EE5\u4E0A\u3092\u9023\u7D9A\u6483\u7834\u3059\u308B", category: "\u77AC\u9593", kind: "multi_ko_window", target: 1 },
      { id: "A-005_q3", label: "\u80FD\u529B\u3092\u7D2F\u8A0815\u56DE\u4F7F\u7528\u3059\u308B", category: "\u7D2F\u8A08", kind: "ability_uses", target: 15 },
      { id: "A-005_q4", label: "1\u5EA6\u3082\u6483\u7834\u3055\u308C\u305A\u306B3\u9023\u7D9A\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7121\u6557", kind: "survival_ko", target: 3 }
    ]
  },
  {
    anomalyId: "A-006",
    awakenedName: "\u89B3\u6E2C\u4E0D\u80FD",
    awakenedAbilityName: "\u6B7B\u89D2\u77AC\u9593\u8EE2\u79FB",
    awakenedAbilityDesc: "\u8996\u7DDA\u786C\u76F4\u3092\u7121\u52B9\u5316\u3057\u3001\u6700\u5BC4\u308A\u306E\u6575\u306E\u80CC\u5F8C\u3078\u77AC\u9593\u8EE2\u79FB\u3057\u3066\u5F37\u529B\u306A\u6B7B\u89D2\u5947\u8972\u885D\u6483\u6CE2\u3092\u653E\u3064\u3002",
    appearanceDesc: "\u8F2A\u90ED\u304C\u30CE\u30A4\u30BA\u72B6\u306B\u63FA\u3089\u3050\u84BC\u767D\u306E\u89B3\u6E2C\u4E0D\u80FD\u5F62\u614B",
    auraColor: 14271231,
    auraHex: "#d9c2ff",
    cooldown: 5.5,
    quests: [
      { id: "A-006_q1", label: "\u898B\u3089\u308C\u305F\u304F\u306A\u3044\u4EBA\u5F62\u3067\u7D2F\u8A0810\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "cumulative_ko", target: 10 },
      { id: "A-006_q2", label: "1\u5EA6\u3082\u6483\u7834\u3055\u308C\u305A\u306B4\u9023\u7D9A\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7121\u6557", kind: "survival_ko", target: 4 },
      { id: "A-006_q3", label: "6\u79D2\u4EE5\u5185\u306B2\u4EBA\u4EE5\u4E0A\u3092\u9023\u7D9A\u6483\u7834\u3059\u308B", category: "\u77AC\u9593", kind: "multi_ko_window", target: 1 }
    ]
  },
  {
    anomalyId: "A-007",
    awakenedName: "\u7121\u9650\u56DE\u5ECA",
    awakenedAbilityName: "\u4E09\u91CD\u7A7A\u9593\u30EB\u30FC\u30D7\u6249",
    awakenedAbilityDesc: "\u5468\u56F2\u306B\u9023\u7D50\u3057\u305F\u7A7A\u9593\u6249\u3092\u5C55\u958B\u3057\u3001\u4ED8\u8FD1\u306E\u6575\u3092\u5F37\u5236\u5438\u5F15\u3057\u3066\u9AD8\u7A7A\u51FA\u53E3\u304B\u3089\u9AD8\u901F\u5C04\u51FA\u3059\u308B\u3002",
    appearanceDesc: "\u7A7A\u9593\u65AD\u5C64\u306E\u30B7\u30A2\u30F3\uFF06\u30AF\u30EA\u30E0\u30BE\u30F3\u74B0\u304C\u4EA4\u5DEE\u3059\u308B\u56DE\u5ECA\u5F62\u614B",
    auraColor: 54527,
    auraHex: "#00d4ff",
    cooldown: 7.5,
    quests: [
      { id: "A-007_q1", label: "\u884C\u304D\u5148\u306E\u306A\u3044\u6249\u3067\u7D2F\u8A088\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "cumulative_ko", target: 8 },
      { id: "A-007_q2", label: "\u7570\u5E38\u80FD\u529B\u306E\u76F8\u4E92\u4F5C\u7528\u30922\u56DE\u767A\u751F\u3055\u305B\u308B", category: "\u76F8\u4E92\u4F5C\u7528", kind: "interaction", target: 2 },
      { id: "A-007_q3", label: "\u30DE\u30C3\u30D7\u4E0A\u7A7A\u306E\u96A0\u3057\u7A7A\u9593(ERROR NODE)\u306B\u5230\u9054\u3059\u308B", category: "\u63A2\u7D22", kind: "hidden_node", target: 1 }
    ]
  },
  {
    anomalyId: "A-008",
    awakenedName: "\u5B58\u5728\u306E\u5426\u5B9A",
    awakenedAbilityName: "\u865A\u7121\u6ED1\u8D70\u30FB\u518D\u5B9F\u4F53\u7206\u767A",
    awakenedAbilityDesc: "\u5E8A\u3092\u3059\u308A\u629C\u3051\u305A\u306B\u5B8C\u5168\u7121\u6575\u306E\u865A\u7121\u6ED1\u8D70\u72B6\u614B\u3078\u79FB\u884C\u3057\u3001\u5468\u56F2\u306B\u865A\u7121\u5D29\u58CA\u7206\u767A\u3092\u8D77\u3053\u3059\u3002",
    appearanceDesc: "\u9ED2\u66DC\u30EF\u30A4\u30E4\u30FC\u30D5\u30EC\u30FC\u30E0\u3068\u767D\u5149\u30A8\u30C3\u30B8\u304C\u8108\u52D5\u3059\u308B\u5426\u5B9A\u5F62\u614B",
    auraColor: 11584734,
    auraHex: "#b0c4de",
    cooldown: 6.5,
    quests: [
      { id: "A-008_q1", label: "\u5B58\u5728\u3057\u306A\u3044\u7ACB\u65B9\u4F53\u3067\u7D2F\u8A088\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "cumulative_ko", target: 8 },
      { id: "A-008_q2", label: "1\u5EA6\u3082\u6483\u7834\u3055\u308C\u305A\u306B3\u9023\u7D9A\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7121\u6557", kind: "survival_ko", target: 3 },
      { id: "A-008_q3", label: "\u80FD\u529B\u3092\u7D2F\u8A0815\u56DE\u4F7F\u7528\u3059\u308B", category: "\u7D2F\u8A08", kind: "ability_uses", target: 15 }
    ]
  },
  {
    anomalyId: "A-009",
    awakenedName: "\u5B8C\u6210\u3057\u306A\u3044\u56F3\u9451",
    awakenedAbilityName: "\u4E8C\u91CD\u7570\u5E38\u540C\u6642\u8EE2\u5199",
    awakenedAbilityDesc: "\u76F4\u8FD1\u306B\u53D7\u3051\u305F\u7570\u5E38\u80FD\u529B\u3068\u9AD8\u5371\u967A\u5EA6\u30E9\u30F3\u30C0\u30E0\u7570\u5E38\u80FD\u529B\u3092\u540C\u6642\u306B2\u9023\u767A\u52D5\u3059\u308B\u3002",
    appearanceDesc: "\u767A\u5149\u3059\u308B\u767D\u7D19\u30DA\u30FC\u30B8\u74B0\u304C\u5168\u8EAB\u3092\u65CB\u56DE\u3059\u308B\u7121\u9650\u8A18\u9332\u5F62\u614B",
    auraColor: 16777215,
    auraHex: "#ffffff",
    cooldown: 5.5,
    quests: [
      { id: "A-009_q1", label: "\u7A7A\u767D\u306E\u56F3\u9451\u3067\u7570\u5E38\u80FD\u529B\u306E\u76F8\u4E92\u4F5C\u7528\u30923\u56DE\u767A\u751F\u3055\u305B\u308B", category: "\u76F8\u4E92\u4F5C\u7528", kind: "interaction", target: 3 },
      { id: "A-009_q2", label: "\u7A7A\u767D\u306E\u56F3\u9451\u3067\u7D2F\u8A088\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "cumulative_ko", target: 8 },
      { id: "A-009_q3", label: "\u80FD\u529B\u3092\u7D2F\u8A0812\u56DE\u4F7F\u7528\u3059\u308B", category: "\u7D2F\u8A08", kind: "ability_uses", target: 12 }
    ]
  },
  {
    anomalyId: "A-010",
    awakenedName: "\u7D76\u5BFE\u96F6\u5EA6\u51B7\u8535\u5EAB",
    awakenedAbilityName: "\u6975\u4F4E\u6E29\u6C37\u67F1\u6589\u5C04",
    awakenedAbilityDesc: "\u8D85\u5E83\u57DF\u51CD\u7D50\u30D5\u30A3\u30FC\u30EB\u30C9\u3092\u5C55\u958B\u3057\u3064\u3064\u3001\u524D\u65B95\u65B9\u5411\u3078\u9AD8\u30CE\u30C3\u30AF\u30D0\u30C3\u30AF\u306E\u6C37\u7D50\u5F3E\u3092\u6589\u5C04\u3059\u308B\u3002",
    appearanceDesc: "\u6975\u4F4E\u6E29\u306E\u6C37\u6676\u30EA\u30F3\u30B0\u304C\u5468\u56F2\u3092\u51CD\u3066\u3064\u304B\u305B\u308B\u7D76\u5BFE\u96F6\u5EA6\u5F62\u614B",
    auraColor: 5107434,
    auraHex: "#4deeea",
    cooldown: 6.5,
    quests: [
      { id: "A-010_q1", label: "\u6B69\u304F\u51B7\u8535\u5EAB\u3067\u7D2F\u8A088\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "cumulative_ko", target: 8 },
      { id: "A-010_q2", label: "\u5834\u5916\u843D\u4E0B\u6483\u7834\u30925\u56DE\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "ringout_ko", target: 5 },
      { id: "A-010_q3", label: "\u7570\u5E38\u80FD\u529B\u306E\u76F8\u4E92\u4F5C\u7528\u30922\u56DE\u767A\u751F\u3055\u305B\u308B", category: "\u76F8\u4E92\u4F5C\u7528", kind: "interaction", target: 2 }
    ]
  },
  {
    anomalyId: "A-011",
    awakenedName: "\u6B21\u5143\u6E2C\u8DDD\u5100",
    awakenedAbilityName: "\u5168\u8DDD\u96E2\u7A7A\u9593\u5207\u65AD\u8A08\u6E2C",
    awakenedAbilityDesc: "\u524D\u65B9180\u5EA6\u30FB\u5C04\u7A0B22m\u306E\u7A7A\u9593\u8A08\u6E2C\u6CE2\u3092\u6383\u5C04\u3057\u3001\u9060\u8DDD\u96E2\u307B\u3069\u6975\u9650\u5897\u5E45\u3057\u305F\u4E00\u6483\u3092\u53E9\u304D\u8FBC\u3080\u3002",
    appearanceDesc: "\u9280\u767D\u306E\u30EC\u30FC\u30B6\u30FC\u76EE\u76DB\u308A\u5149\u8F2A\u3092\u5C55\u958B\u3059\u308B\u6B21\u5143\u8A08\u6E2C\u5F62\u614B",
    auraColor: 14870768,
    auraHex: "#e2e8f0",
    cooldown: 5,
    quests: [
      { id: "A-011_q1", label: "\u7D42\u308F\u3089\u306A\u3044\u5B9A\u898F\u3067\u7D2F\u8A0810\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "cumulative_ko", target: 10 },
      { id: "A-011_q2", label: "1\u5EA6\u3082\u6483\u7834\u3055\u308C\u305A\u306B3\u9023\u7D9A\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7121\u6557", kind: "survival_ko", target: 3 },
      { id: "A-011_q3", label: "\u80FD\u529B\u3092\u7D2F\u8A0815\u56DE\u4F7F\u7528\u3059\u308B", category: "\u7D2F\u8A08", kind: "ability_uses", target: 15 }
    ]
  },
  {
    anomalyId: "A-012",
    awakenedName: "\u5929\u84CB\u306E\u5098",
    awakenedAbilityName: "\u9AD8\u7A7A\u6025\u4E0A\u6607\u30E1\u30C6\u30AA\u964D\u4E0B",
    awakenedAbilityDesc: "\u9632\u8B77\u5098\u3092\u5C55\u958B\u3057\u3066\u9AD8\u7A7A\u3078\u8DF3\u8E8D\u3057\u3001\u5468\u56F2\u306E\u6575\u3092\u5F15\u304D\u4E0A\u3052\u306A\u304C\u3089\u5F37\u70C8\u306A\u885D\u6483\u6CE2\u3092\u653E\u3064\u3002",
    appearanceDesc: "\u5C48\u6298\u5149\u30B7\u30FC\u30EB\u30C9\u3068\u84BC\u767D\u306E\u5929\u84CB\u30AA\u30FC\u30E9\u3092\u7E8F\u3046\u9632\u7A7A\u5F62\u614B",
    auraColor: 8442111,
    auraHex: "#80d0ff",
    cooldown: 5.5,
    quests: [
      { id: "A-012_q1", label: "\u900F\u660E\u306A\u5098\u3067\u7D2F\u8A088\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "cumulative_ko", target: 8 },
      { id: "A-012_q2", label: "1\u5EA6\u3082\u6483\u7834\u3055\u308C\u305A\u306B3\u9023\u7D9A\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7121\u6557", kind: "survival_ko", target: 3 },
      { id: "A-012_q3", label: "\u80FD\u529B\u3092\u7D2F\u8A0815\u56DE\u4F7F\u7528\u3059\u308B", category: "\u7D2F\u8A08", kind: "ability_uses", target: 15 }
    ]
  },
  {
    anomalyId: "A-013",
    awakenedName: "\u7834\u6EC5\u5468\u6CE2\u6570\u30E9\u30B8\u30AA",
    awakenedAbilityName: "\u4E09\u91CD\u5171\u9CF4\u30BD\u30CB\u30C3\u30AF\u30B9\u30C8\u30FC\u30E0",
    awakenedAbilityDesc: "\u5E83\u57DF\u534A\u5F8412m\u3078\u5168\u65B9\u4F4D\u30BD\u30CB\u30C3\u30AF\u30D0\u30FC\u30B9\u30C8\uFF0B4\u65B9\u5411\u30CE\u30A4\u30BA\u5F3E\u3092\u540C\u6642\u653E\u51FA\u3059\u308B\u3002",
    appearanceDesc: "\u771F\u7D05\u306E\u97F3\u6CE2\u30B9\u30DA\u30AF\u30C8\u30E9\u30E0\u8F2A\u304C\u8108\u52D5\u3059\u308B\u904E\u8CA0\u8377\u653E\u9001\u5F62\u614B",
    auraColor: 16733986,
    auraHex: "#ff5722",
    cooldown: 6.2,
    quests: [
      { id: "A-013_q1", label: "\u9A12\u304C\u3057\u3044\u30E9\u30B8\u30AA\u3067\u5834\u5916\u843D\u4E0B\u6483\u7834\u30926\u56DE\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "ringout_ko", target: 6 },
      { id: "A-013_q2", label: "6\u79D2\u4EE5\u5185\u306B2\u4EBA\u4EE5\u4E0A\u3092\u9023\u7D9A\u6483\u7834\u3059\u308B", category: "\u77AC\u9593", kind: "multi_ko_window", target: 1 },
      { id: "A-013_q3", label: "1\u5EA6\u3082\u6483\u7834\u3055\u308C\u305A\u306B3\u9023\u7D9A\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7121\u6557", kind: "survival_ko", target: 3 }
    ]
  },
  {
    anomalyId: "A-014",
    awakenedName: "\u78C1\u6C17\u5D50\u306E\u6838",
    awakenedAbilityName: "\u6975\u6027\u53CD\u8EE2\u30B9\u30EA\u30F3\u30B0\u30B7\u30E7\u30C3\u30C8",
    awakenedAbilityDesc: "\u534A\u5F8414m\u306E\u6575\u3092\u77AC\u9593\u5438\u5F15\u3057\u3066\u4F4D\u7F6E\u3092\u5D29\u3057\u3001\u76F4\u5F8C\u306B\u8D85\u9AD8\u901F\u306E\u65A5\u529B\u30D1\u30EB\u30B9\u3067\u5834\u5916\u3078\u5C04\u51FA\u3059\u308B\u3002",
    appearanceDesc: "\u7D05\u84BC\u306E\u53CC\u6975\u78C1\u529B\u30EA\u30F3\u30B0\u304C\u9AD8\u901F\u56DE\u8EE2\u3059\u308B\u96FB\u78C1\u81E8\u754C\u5F62\u614B",
    auraColor: 16726876,
    auraHex: "#ff3b5c",
    cooldown: 5.5,
    quests: [
      { id: "A-014_q1", label: "\u610F\u601D\u3092\u6301\u3064\u78C1\u77F3\u3067\u5834\u5916\u843D\u4E0B\u6483\u7834\u30926\u56DE\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "ringout_ko", target: 6 },
      { id: "A-014_q2", label: "\u7570\u5E38\u80FD\u529B\u306E\u76F8\u4E92\u4F5C\u7528\u30922\u56DE\u767A\u751F\u3055\u305B\u308B", category: "\u76F8\u4E92\u4F5C\u7528", kind: "interaction", target: 2 },
      { id: "A-014_q3", label: "\u80FD\u529B\u3092\u7D2F\u8A0815\u56DE\u4F7F\u7528\u3059\u308B", category: "\u7D2F\u8A08", kind: "ability_uses", target: 15 }
    ]
  },
  {
    anomalyId: "A-015",
    awakenedName: "\u6982\u5FF5\u6D88\u3057\u30B4\u30E0",
    awakenedAbilityName: "\u5E83\u57DF\u8DB3\u5834\uFF06\u9632\u8B77\u62B9\u6D88",
    awakenedAbilityDesc: "\u524D\u65B9\u306E\u8907\u6570\u8DB3\u5834\u3092\u4E00\u62EC\u6D88\u53BB\u3057\u3001\u540C\u6642\u306B\u5468\u56F2\u306E\u6575\u306E\u53CD\u5C04\u58C1\u30FB\u7121\u6575\u4EE5\u5916\u306E\u72B6\u614B\u3092\u5265\u96E2\u3059\u308B\u3002",
    appearanceDesc: "\u8F2A\u90ED\u304C\u767D\u304F\u6B20\u640D\u3057\u7D9A\u3051\u308B\u6982\u5FF5\u62B9\u6D88\u30AA\u30FC\u30E9\u5F62\u614B",
    auraColor: 16317180,
    auraHex: "#f8fafc",
    cooldown: 7.5,
    quests: [
      { id: "A-015_q1", label: "\u5931\u308F\u308C\u305F\u6D88\u3057\u30B4\u30E0\u3067\u5834\u5916\u843D\u4E0B\u6483\u7834\u30925\u56DE\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "ringout_ko", target: 5 },
      { id: "A-015_q2", label: "\u7570\u5E38\u80FD\u529B\u306E\u76F8\u4E92\u4F5C\u7528\u30921\u56DE\u767A\u751F\u3055\u305B\u308B", category: "\u76F8\u4E92\u4F5C\u7528", kind: "interaction", target: 1 },
      { id: "A-015_q3", label: "\u80FD\u529B\u3092\u7D2F\u8A0812\u56DE\u4F7F\u7528\u3059\u308B", category: "\u7D2F\u8A08", kind: "ability_uses", target: 12 }
    ]
  },
  {
    anomalyId: "A-016",
    awakenedName: "\u5275\u4E16\u30C1\u30E7\u30FC\u30AF",
    awakenedAbilityName: "\u5929\u7FD4\u308B\u767D\u7DDA\u56DE\u5ECA",
    awakenedAbilityDesc: "\u524D\u65B9\u306B\u4E0A\u6607\u968E\u6BB5\u72B6\u306E\u5F37\u5316\u7A7A\u4E2D\u8DB3\u5834\u30922\u6BB5\u540C\u6642\u751F\u6210\u3057\u3001\u81EA\u8EAB\u306B\u4E0A\u6607\u30D6\u30FC\u30B9\u30C8\u3092\u4ED8\u4E0E\u3059\u308B\u3002",
    appearanceDesc: "\u7D14\u767D\u306E\u5E7E\u4F55\u5B66\u8ECC\u8DE1\u304C\u8EAB\u4F53\u3092\u5305\u3080\u5275\u4E16\u63CF\u753B\u5F62\u614B",
    auraColor: 13169919,
    auraHex: "#c8f4ff",
    cooldown: 4.2,
    quests: [
      { id: "A-016_q1", label: "\u4E16\u754C\u3092\u63CF\u304F\u30C1\u30E7\u30FC\u30AF\u3067\u30DE\u30C3\u30D7\u4E0A\u7A7A\u306E\u96A0\u3057\u7A7A\u9593\u306B\u5230\u9054\u3059\u308B", category: "\u63A2\u7D22", kind: "hidden_node", target: 1 },
      { id: "A-016_q2", label: "\u7D2F\u8A088\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "cumulative_ko", target: 8 },
      { id: "A-016_q3", label: "\u80FD\u529B\u3092\u7D2F\u8A0818\u56DE\u4F7F\u7528\u3059\u308B", category: "\u7D2F\u8A08", kind: "ability_uses", target: 18 }
    ]
  },
  {
    anomalyId: "A-017",
    awakenedName: "\u56E0\u679C\u30EA\u30E2\u30B3\u30F3",
    awakenedAbilityName: "\u4E09\u9023\u53CD\u8EE2\u30B8\u30E3\u30DF\u30F3\u30B0",
    awakenedAbilityDesc: "3\u65B9\u5411\u3078\u53CD\u8EE2\u59A8\u5BB3\u5F3E\u3092\u540C\u6642\u767A\u5C04\u3057\u3001\u547D\u4E2D\u76F8\u624B\u306E\u79FB\u52D5\u64CD\u4F5C\u3068\u73FE\u5728\u901F\u5EA6\u30D9\u30AF\u30C8\u30EB\u3092\u53CD\u8EE2\u3055\u305B\u308B\u3002",
    appearanceDesc: "\u771F\u7D05\u306E\u30C7\u30B8\u30BF\u30EB\u6CE2\u5F62\u74B0\u304C\u5C55\u958B\u3059\u308B\u4FE1\u53F7\u652F\u914D\u5F62\u614B",
    auraColor: 16723555,
    auraHex: "#ff2e63",
    cooldown: 6,
    quests: [
      { id: "A-017_q1", label: "\u9006\u3055\u307E\u306E\u30EA\u30E2\u30B3\u30F3\u3067\u5834\u5916\u843D\u4E0B\u6483\u7834\u30925\u56DE\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "ringout_ko", target: 5 },
      { id: "A-017_q2", label: "\u7D2F\u8A088\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "cumulative_ko", target: 8 },
      { id: "A-017_q3", label: "1\u5EA6\u3082\u6483\u7834\u3055\u308C\u305A\u306B3\u9023\u7D9A\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7121\u6557", kind: "survival_ko", target: 3 }
    ]
  },
  {
    anomalyId: "A-018",
    awakenedName: "\u5BBF\u547D\u306E\u7CF8\u96FB\u8A71",
    awakenedAbilityName: "\u591A\u91CD\u62D8\u675F\u30CD\u30C3\u30C8\u30EF\u30FC\u30AF",
    awakenedAbilityDesc: "\u5468\u56F2\u6700\u59273\u4EBA\u306E\u6575\u3092\u540C\u6642\u306B\u63A5\u7D9A\u62D8\u675F\u3057\u3001\u5F37\u70C8\u306A\u5F35\u529B\u3067\u4E2D\u592E\u3078\u5F15\u304D\u5BC4\u305B\u3066\u540C\u58EB\u8A0E\u3061\u3092\u8A98\u767A\u3059\u308B\u3002",
    appearanceDesc: "\u6DF1\u7D05\u306E\u5F35\u529B\u30B1\u30FC\u30D6\u30EB\u5149\u74B0\u304C\u5F35\u308A\u5DE1\u3089\u3055\u308C\u308B\u62D8\u675F\u5F62\u614B",
    auraColor: 16743168,
    auraHex: "#ff7b00",
    cooldown: 7,
    quests: [
      { id: "A-018_q1", label: "\u7121\u9650\u306E\u7CF8\u96FB\u8A71\u3067\u7D2F\u8A088\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "cumulative_ko", target: 8 },
      { id: "A-018_q2", label: "\u5834\u5916\u843D\u4E0B\u6483\u7834\u30925\u56DE\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "ringout_ko", target: 5 },
      { id: "A-018_q3", label: "\u80FD\u529B\u3092\u7D2F\u8A0812\u56DE\u4F7F\u7528\u3059\u308B", category: "\u7D2F\u8A08", kind: "ability_uses", target: 12 }
    ]
  },
  {
    anomalyId: "A-019",
    awakenedName: "\u7FA4\u4F53\u7C98\u571F",
    awakenedAbilityName: "\u53CC\u751F\u81EA\u5F8B\u5206\u8EAB\u5C55\u958B",
    awakenedAbilityDesc: "HP\u6D88\u8CBB\u306A\u3057\u3067\u5F37\u5316\u5206\u8EAB\u30922\u4F53\u540C\u6642\u306B\u751F\u6210\u3057\u3001\u5468\u56F2\u306E\u6575\u3078\u6CE2\u72B6\u7A81\u6483\u3092\u4ED5\u639B\u3051\u308B\u3002",
    appearanceDesc: "\u8108\u52D5\u3059\u308B\u9280\u7070\u30B3\u30A2\u304C\u8907\u88FD\u30AA\u30FC\u30E9\u3092\u653E\u3064\u7FA4\u4F53\u5F62\u614B",
    auraColor: 13358561,
    auraHex: "#cbd5e1",
    cooldown: 8.5,
    quests: [
      { id: "A-019_q1", label: "\u5206\u88C2\u3059\u308B\u7C98\u571F\u3067\u7D2F\u8A0810\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "cumulative_ko", target: 10 },
      { id: "A-019_q2", label: "1\u5EA6\u3082\u6483\u7834\u3055\u308C\u305A\u306B3\u9023\u7D9A\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7121\u6557", kind: "survival_ko", target: 3 },
      { id: "A-019_q3", label: "\u80FD\u529B\u3092\u7D2F\u8A0810\u56DE\u4F7F\u7528\u3059\u308B", category: "\u7D2F\u8A08", kind: "ability_uses", target: 10 }
    ]
  },
  {
    anomalyId: "A-020",
    awakenedName: "\u661F\u7815\u304D\u306E\u91CD\u77F3",
    awakenedAbilityName: "\u659C\u8EF8\u6975\u9650\u91CD\u529B\u4E95\u6238",
    awakenedAbilityDesc: "\u534A\u5F849m\u306E\u8D85\u9AD8\u51FA\u529B\u91CD\u529B\u7570\u5E38\u7403\u3092\u5C55\u958B\u3057\u3001\u7BC4\u56F2\u5185\u306E\u6575\u3092\u659C\u3081\u4E0A\u7A7A\u306E\u5834\u5916\u65B9\u5411\u3078\u5F37\u70C8\u306B\u653E\u308A\u6295\u3052\u308B\u3002",
    appearanceDesc: "\u7D2B\u7D05\u306E\u8ECC\u9053\u30EA\u30F3\u30B0\u304C\u5E7E\u91CD\u306B\u3082\u4EA4\u5DEE\u3059\u308B\u661F\u7815\u304D\u5F62\u614B",
    auraColor: 11757311,
    auraHex: "#b366ff",
    cooldown: 7.5,
    quests: [
      { id: "A-020_q1", label: "\u91CD\u529B\u306E\u77F3\u3067\u5834\u5916\u843D\u4E0B\u6483\u7834\u30926\u56DE\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "ringout_ko", target: 6 },
      { id: "A-020_q2", label: "\u7570\u5E38\u80FD\u529B\u306E\u76F8\u4E92\u4F5C\u7528\u30922\u56DE\u767A\u751F\u3055\u305B\u308B", category: "\u76F8\u4E92\u4F5C\u7528", kind: "interaction", target: 2 },
      { id: "A-020_q3", label: "6\u79D2\u4EE5\u5185\u306B2\u4EBA\u4EE5\u4E0A\u3092\u9023\u7D9A\u6483\u7834\u3059\u308B", category: "\u77AC\u9593", kind: "multi_ko_window", target: 1 }
    ]
  },
  // === 5 HIDDEN ANOMALY AWAKENINGS ===
  {
    anomalyId: "A-X01",
    awakenedName: "\u6C38\u52AB\u4E07\u83EF\u93E1",
    awakenedAbilityName: "\u516D\u65B9\u5411\u4E07\u83EF\u93E1\u30EA\u30D5\u30EC\u30AF\u30C8",
    awakenedAbilityDesc: "\u5B8C\u5168\u5168\u65B9\u4F4D\u53CD\u5C04\u7D50\u754C\u3068\u540C\u6642\u306B6\u65B9\u5411\u3078\u9AD8\u901F\u53CD\u5C04\u5F3E\u3092\u6589\u5C04\u3057\u3001\u6226\u5834\u3092\u93E1\u9762\u5F3E\u5E55\u3067\u57CB\u3081\u5C3D\u304F\u3059\u3002",
    appearanceDesc: "\u7D14\u767D\u3068\u6975\u5F69\u30B7\u30A2\u30F3\u304C\u4EA4\u932F\u3059\u308B\u7121\u9650\u4E07\u83EF\u93E1\u5149\u8F2A\u5F62\u614B",
    auraColor: 62975,
    auraHex: "#00f5ff",
    cooldown: 6,
    quests: [
      { id: "A-X01_q1", label: "\u7121\u9650\u53CD\u5C04\u93E1\u3067\u7D2F\u8A0812\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "cumulative_ko", target: 12 },
      { id: "A-X01_q2", label: "\u653B\u6483\u307E\u305F\u306F\u5F3E\u4E38\u3092\u7D2F\u8A0810\u56DE\u53CD\u5C04\u3059\u308B", category: "\u7D2F\u8A08", kind: "reflect_hits", target: 10 },
      { id: "A-X01_q3", label: "1\u5EA6\u3082\u6483\u7834\u3055\u308C\u305A\u306B4\u9023\u7D9A\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7121\u6557", kind: "survival_ko", target: 4 }
    ]
  },
  {
    anomalyId: "A-X02",
    awakenedName: "\u4E8B\u8C61\u306E\u5730\u5E73\u7DDA",
    awakenedAbilityName: "\u8D85\u5927\u8CEA\u91CF\u7279\u7570\u70B9\u5D29\u58CA",
    awakenedAbilityDesc: "\u534A\u5F8416m\u306E\u6975\u5927\u7279\u7570\u70B9\u3092\u5C55\u958B\u3057\u3001\u5E83\u7BC4\u56F2\u306E\u6575\u3092\u5438\u3044\u8FBC\u3093\u3060\u5F8C\u306B\u8D85\u65B0\u661F\u7D1A\u30CE\u30C3\u30AF\u30D0\u30C3\u30AF\u7206\u767A\u3092\u8D77\u3053\u3059\u3002",
    appearanceDesc: "\u6F06\u9ED2\u306E\u4E8B\u8C61\u7403\u3068\u6DF1\u7D05\u306E\u964D\u7740\u5186\u76E4\u3092\u80CC\u8CA0\u3046\u7279\u7570\u70B9\u899A\u9192\u5F62\u614B",
    auraColor: 16711765,
    auraHex: "#ff0055",
    cooldown: 8.5,
    quests: [
      { id: "A-X02_q1", label: "\u5C0F\u3055\u306A\u7279\u7570\u70B9\u3067\u7D2F\u8A0812\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "cumulative_ko", target: 12 },
      { id: "A-X02_q2", label: "6\u79D2\u4EE5\u5185\u306B2\u4EBA\u4EE5\u4E0A\u3092\u9023\u7D9A\u6483\u7834\u3059\u308B", category: "\u77AC\u9593", kind: "multi_ko_window", target: 2 },
      { id: "A-X02_q3", label: "\u5834\u5916\u843D\u4E0B\u6483\u7834\u30926\u56DE\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "ringout_ko", target: 6 }
    ]
  },
  {
    anomalyId: "A-X03",
    awakenedName: "\u6539\u7AC4\u3055\u308C\u305F\u6B74\u53F2",
    awakenedAbilityName: "\u5B8C\u5168\u4FEE\u5FA9\u30BF\u30A4\u30E0\u30EA\u30FC\u30D7",
    awakenedAbilityDesc: "\u8A18\u9332\u5EA7\u6A19\u3078\u306E\u5E30\u9084\u6642\u306BHP\u3092\u5168\u56DE\u5FA9\u3057\u3001\u51FA\u767A\u70B9\u3068\u5230\u7740\u70B9\u306E\u4E21\u65B9\u3067\u6642\u9593\u7206\u767A\u885D\u6483\u6CE2\u3092\u767A\u751F\u3055\u305B\u308B\u3002",
    appearanceDesc: "\u7FE1\u7FE0\u8272\u306E\u6642\u9593\u5EA7\u6A19\u30B0\u30EA\u30C3\u30C9\u304C\u5C55\u958B\u3059\u308B\u6B74\u53F2\u6539\u7AC4\u5F62\u614B",
    auraColor: 62932,
    auraHex: "#00f5d4",
    cooldown: 4.8,
    quests: [
      { id: "A-X03_q1", label: "\u5B58\u5728\u3057\u306A\u3044\u8A18\u9332\u3067\u7D2F\u8A0812\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "cumulative_ko", target: 12 },
      { id: "A-X03_q2", label: "1\u5EA6\u3082\u6483\u7834\u3055\u308C\u305A\u306B4\u9023\u7D9A\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7121\u6557", kind: "survival_ko", target: 4 },
      { id: "A-X03_q3", label: "\u80FD\u529B\u3092\u7D2F\u8A0815\u56DE\u4F7F\u7528\u3059\u308B", category: "\u7D2F\u8A08", kind: "ability_uses", target: 15 }
    ]
  },
  {
    anomalyId: "A-X04",
    awakenedName: "\u4E00\u4E07\u500D\u30DC\u30BF\u30F3",
    awakenedAbilityName: "\u6975\u9650\u81E8\u754C\u30B7\u30E7\u30C3\u30AF\u89E3\u653E",
    awakenedAbilityDesc: "\u6B21\u306E\u901A\u5E38\u653B\u6483\u3092\u6975\u9650\u5439\u98DB\u5316\u3057\u3064\u3064\u3001\u5373\u5EA7\u306B\u524D\u65B9\u3078\u6DF1\u7D05\u306E\u81E8\u754C\u885D\u6483\u6CE2\u3092\u653E\u3064\u3002",
    appearanceDesc: "\u771F\u7D05\u306E\u81E8\u754C\u30D5\u30E9\u30C3\u30B7\u30E5\u3068\u53CC\u74B0\u8B66\u544A\u30D5\u30A3\u30FC\u30EB\u30C9\u3092\u7E8F\u3046\u7834\u58CA\u5F62\u614B",
    auraColor: 16711714,
    auraHex: "#ff0022",
    cooldown: 12,
    quests: [
      { id: "A-X04_q1", label: "\u767E\u500D\u30DC\u30BF\u30F3\u3067\u5834\u5916\u843D\u4E0B\u6483\u7834\u30928\u56DE\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "ringout_ko", target: 8 },
      { id: "A-X04_q2", label: "6\u79D2\u4EE5\u5185\u306B2\u4EBA\u4EE5\u4E0A\u3092\u9023\u7D9A\u6483\u7834\u3059\u308B", category: "\u77AC\u9593", kind: "multi_ko_window", target: 2 },
      { id: "A-X04_q3", label: "1\u5EA6\u3082\u6483\u7834\u3055\u308C\u305A\u306B3\u9023\u7D9A\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7121\u6557", kind: "survival_ko", target: 3 }
    ]
  },
  {
    anomalyId: "A-X05",
    awakenedName: "SYSTEM_OVERRIDE",
    awakenedAbilityName: "\u5EA7\u6A19\u5F37\u5236\u6539\u7AC4 // OVERRIDE",
    awakenedAbilityDesc: "\u6700\u5BC4\u308A\u306E\u6575\u3068\u4F4D\u7F6E\u30FB\u901F\u5EA6\u3092\u7F6E\u63DB\u3059\u308B\u3068\u540C\u6642\u306B\u3001\u5BFE\u8C61\u3078\u4E0B\u5411\u304D\u6025\u964D\u4E0B\u30D9\u30AF\u30C8\u30EB\u3068\u64CD\u4F5C\u53CD\u8EE2\u3092\u5F37\u5236\u4ED8\u4E0E\u3059\u308B\u3002",
    appearanceDesc: "\u8D64\u9ED2\u306E\u30B7\u30B9\u30C6\u30E0\u30A8\u30E9\u30FC\u7ACB\u65B9\u4F53\u304C\u9AD8\u901F\u516C\u8EE2\u3059\u308B\u30B7\u30B9\u30C6\u30E0\u6A29\u9650\u5F62\u614B",
    auraColor: 16711782,
    auraHex: "#ff0066",
    cooldown: 6.5,
    quests: [
      { id: "A-X05_q1", label: "ERROR\u3067\u7D2F\u8A0812\u6483\u7834\u3092\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "cumulative_ko", target: 12 },
      { id: "A-X05_q2", label: "\u5834\u5916\u843D\u4E0B\u6483\u7834\u30926\u56DE\u9054\u6210\u3059\u308B", category: "\u7D2F\u8A08", kind: "ringout_ko", target: 6 },
      { id: "A-X05_q3", label: "\u30DE\u30C3\u30D7\u4E0A\u7A7A\u306E\u96A0\u3057\u7A7A\u9593(ERROR NODE)\u306B\u5230\u9054\u3059\u308B", category: "\u63A2\u7D22", kind: "hidden_node", target: 1 }
    ]
  },
  {
    anomalyId: "A-X06",
    awakenedName: "\u7D42\u7109\u306E\u5203 // BLADE OF THE END",
    awakenedAbilityName: "\u899A\u9192X\u30B9\u30E9\u30C3\u30B7\u30E5 [Q] / STAR SHOT \u2192 CRYSTAL BURST [E]",
    awakenedAbilityDesc: "Q: \u5E455m\xD7\u524D\u65B93m\u3078\u62E1\u5927\u3057\u305F\u899A\u9192X\u30B9\u30E9\u30C3\u30B7\u30E5(12dmg/CT6s)\u3002E1\u6BB5\u76EE: 5\u767A\u306E\u767D\u8272\u661F\u5F3E(-10\xB0\u301C+10\xB0/3s/\u81EA\u8EAB\u901F\u5EA6-40%)\u3002E\u518D\u767A\u52D5(CRYSTAL BURST): \u6B8B\u5B58\u661F\u5F3E\u3092\u54045\u767A\u306E\u5C0F\u7D50\u6676\u5F3E\u307872\xB0\u5206\u88C2(\u54043dmg/\u6700\u592725\u767A/CT14s)\u3002",
    appearanceDesc: "\u5200\u8EAB\u304C\u5927\u578B\u5316\u3057\u3001\u7D14\u767D\u306E\u767A\u5149\u4E80\u88C2\u3068\u661F\u5149\u30AA\u30FC\u30E9\u3092\u7E8F\u3046\u7D42\u7109\u5F62\u614B",
    auraColor: 16777215,
    auraHex: "#ffffff",
    cooldown: 14,
    quests: [
      { id: "A-X06_q1", label: "X\u30B9\u30E9\u30C3\u30B7\u30E5\u3067200\u4F53\u6483\u7834\u3059\u308B", category: "\u7D2F\u8A08", kind: "x_slash_ko", target: 200 },
      { id: "A-X06_q2", label: "\u30B9\u30BF\u30FC\u30B7\u30E7\u30C3\u30C8\u30923\u767A\u3059\u3079\u3066\u540C\u6642\u547D\u4E2D\u3055\u305B\u308B (100\u56DE)", category: "\u7D2F\u8A08", kind: "star_triple_hit", target: 100 },
      { id: "A-X06_q3", label: "HP10\u4EE5\u4E0B\u3067\u6B7B\u4EA1\u305B\u305A\u306B3\u4F53\u6483\u7834\u3059\u308B", category: "\u7121\u6557", kind: "low_hp_survival_ko", target: 3 },
      { id: "A-X06_q4", label: "\u53CD\u5C04\u307E\u305F\u306F\u30EF\u30FC\u30D7\u3057\u305F\u30B9\u30BF\u30FC\u30B7\u30E7\u30C3\u30C8\u306710\u4F53\u6483\u7834\u3059\u308B", category: "\u76F8\u4E92\u4F5C\u7528", kind: "star_interact_ko", target: 10 },
      { id: "A-X06_q5", label: "\u5486\u54EE\u306E\u30CA\u30A4\u30D5\u3067\u865A\u7121\u306E\u5B88\u8B77\u8005\u30925\u4F53\u6483\u7834\u3059\u308B", category: "\u7D2F\u8A08", kind: "void_warden_ko", target: 5 },
      { id: "A-X06_q6", label: "\u5486\u54EE\u306E\u30CA\u30A4\u30D5\u3067\u865A\u7121\u306E\u5B88\u8B77\u8005\u30921\u5EA6\u3082\u6B7B\u4EA1\u305B\u305A\u6483\u7834\u3059\u308B", category: "\u7121\u6557", kind: "void_warden_deathless", target: 1 }
    ]
  },
  {
    anomalyId: "A-021",
    awakenedName: "\u78BA\u7387\u306E\u652F\u914D\u8005 // PROBABILITY DOMINATOR",
    awakenedAbilityName: "\u904B\u547D\u62BD\u9078 1D100 [Q] / \u904B\u547D\u6295\u64F2 [E]",
    awakenedAbilityDesc: "Q: 1\u301C100\u3092\u5747\u7B49\u62BD\u9078(CT15s)\u3002\u51FA\u76EE100\u3067\u5927\u6210\u529F\u300C\u904B\u547D\u306E\u795D\u798F\u300D(HP\u5168\u56DE\u5FA9\u30FB\u653B\u64832\u500D\u30FB\u901F\u5EA6+50%\u30FB\u653B\u6483\u901F\u5EA6+50%\u30FB\u88AB\u30C0\u30E150%\u8EFD\u6E1B/10\u79D2)\u3002E: \u899A\u9192\u30C0\u30A4\u30B9\u3092\u6295\u64F2\u30578\u30C0\u30E1\u30FC\u30B8\uFF0B10\u301C50%\u306E\u78BA\u5B9F\u306A\u920D\u8DB3\u30925\u79D2\u4ED8\u4E0E(CT8s)\u3002",
    appearanceDesc: "1D100\u3092\u8868\u73FE\u3059\u308B\u7403\u4F53\u306B\u8FD1\u3044\u591A\u9762\u4F53\u30B5\u30A4\u30B3\u30ED\u3078\u5909\u5316\u3057\u3001\u7D2B\u91D1\u306E\u78BA\u7387\u5149\u8F2A\u3092\u7E8F\u3046\u899A\u9192\u5F62\u614B",
    auraColor: 12616956,
    auraHex: "#c084fc",
    cooldown: 8,
    quests: [
      { id: "A-021_q1", label: "\u5947\u8DE1\u306E\u9023\u7D9A\uFF1A\u901A\u5E38Q\u30673\u56DE\u9023\u7D9A\u3057\u30666\u3092\u51FA\u3059", category: "\u77AC\u9593", kind: "dice_consec_six", target: 3 },
      { id: "A-021_q2", label: "\u4E0D\u904B\u306E\u9006\u8EE2\uFF1A\u51FA\u76EE1\u3067\u81EA\u50B7\u5F8C10\u79D2\u4EE5\u5185\u306B\u6575\u3092\u6483\u7834\u3059\u308B (15\u56DE)", category: "\u7D2F\u8A08", kind: "dice_one_revenge", target: 15 },
      { id: "A-021_q3", label: "\u78BA\u7387\u306E\u9650\u754C\uFF1A\u901A\u5E38E\u306730%\u920D\u8DB3\u3092\u4ED8\u4E0E\u3057\u305F\u6575\u3092\u52B9\u679C\u4E2D\u306B\u7D2F\u8A0850\u4EBA\u6483\u7834", category: "\u7D2F\u8A08", kind: "dice_max_slow_ko", target: 50 },
      { id: "A-021_q4", label: "\u3059\u3079\u3066\u306E\u904B\u547D\uFF1A\u901A\u5E38Q\u51686\u7A2E\u306E\u51FA\u76EE\u5F8C10\u79D2\u4EE5\u5185\u6483\u7834\u3092\u540410\u56DE\u9054\u6210 (6\u7A2E\u5B8C\u4E86)", category: "\u7D2F\u8A08", kind: "dice_all_faces_ko", target: 6 },
      { id: "A-021_q5", label: "\u751F\u304D\u6B8B\u308B\u8CED\u3051\uFF1A\u7121\u6B7B\u4EA1\u3067\u901A\u5E38Q\u309230\u56DE\u4F7F\u7528\u305720\u4EBA\u6483\u7834\u3059\u308B (\u8A0850pt)", category: "\u7121\u6557", kind: "dice_deathless_bet", target: 50 }
    ]
  },
  {
    anomalyId: "A-X07",
    awakenedName: "\u6E29\u6CC9\u30AC\u30C1\u30E3",
    awakenedAbilityName: "\u4E8C\u91CD\u62BD\u90781D100\u6D74\u69FD [Q] / \u5E83\u57DF\u304A\u6E6F\u3076\u3061\u307E\u3051 [E]",
    awakenedAbilityDesc: "Q: \u52B9\u679C\u7BC4\u56F2\u3092\u62E1\u5927\u3057\u6301\u7D9A12\u79D2\u3078\u5EF6\u9577\u30021D100\u30922\u56DE\u632F\u308A\u3001\u4F7F\u7528\u3059\u308B\u6C34\u6E29\u3092\u9078\u629E\u53EF\u80FD(CT20s)\u3002E: \u53EC\u559A\u4E2D\u306E\u6D74\u69FD\u304B\u3089\u5E83\u7BC4\u56F2\u306E3\u65B9\u5411\u6C34\u6D41\u653B\u6483\u3092\u653E\u3064\u3002",
    appearanceDesc: "\u91D1\u7E01\u306E\u84B8\u6C17\u30AA\u30FC\u30E9\u3068\u84BC\u7D05\u306E\u6E29\u51B7\u30EA\u30F3\u30B0\u304C\u4E8C\u91CD\u56DE\u8EE2\u3059\u308B\u6E29\u6CC9\u30AC\u30C1\u30E3\u899A\u9192\u5F62\u614B",
    auraColor: 3718648,
    auraHex: "#38bdf8",
    cooldown: 6,
    quests: [
      { id: "A-X07_q1", label: "100\u2103\u3092\u7D2F\u8A085\u56DE\u5F15\u304F", category: "\u7D2F\u8A08", kind: "bath_boil_100", target: 5 },
      { id: "A-X07_q2", label: "10\u2103\u4EE5\u4E0B\u306E\u6D74\u69FD\u3067\u7D2F\u8A08100\u4EBA\u306B\u920D\u8DB3\u3092\u4ED8\u4E0E\u3059\u308B", category: "\u7D2F\u8A08", kind: "bath_cold_slow", target: 100 },
      { id: "A-X07_q3", label: "\u56DE\u5FA9\u52B9\u679C\u3067\u4ED6\u306E\u30D7\u30EC\u30A4\u30E4\u30FC\u306EHP\u3092\u7D2F\u8A085000\u56DE\u5FA9\u3059\u308B", category: "\u7D2F\u8A08", kind: "bath_heal_others", target: 5e3 },
      { id: "A-X07_q4", label: "1\u56DE\u306E\u6D74\u69FD\u7206\u767A\u30675\u4EBA\u3092\u540C\u6642\u6483\u7834\u3059\u308B", category: "\u77AC\u9593", kind: "bath_explode_5ko", target: 1 },
      { id: "A-X07_q5", label: "1\u301C100\u306E\u3059\u3079\u3066\u306E\u51FA\u76EE\u3092\u7D4C\u9A13\u3059\u308B", category: "\u63A2\u7D22", kind: "bath_all_temps", target: 100 }
    ]
  }
];
var AWAKENING_MAP = Object.fromEntries(
  AWAKENINGS.map((a) => [a.anomalyId, a])
);
function getAwakeningCompletionPercent(anomalyId, save) {
  const def = AWAKENING_MAP[anomalyId];
  if (!def || def.quests.length === 0) return 0;
  if (save.awakenedAnomalies.includes(anomalyId)) return 100;
  let sum = 0;
  for (const q of def.quests) {
    const cur = save.questProgress[q.id] ?? 0;
    sum += Math.min(1, cur / Math.max(1, q.target));
  }
  return Math.round(sum / def.quests.length * 100);
}
function areAllAwakeningQuestsDone(anomalyId, save) {
  const def = AWAKENING_MAP[anomalyId];
  if (!def || def.quests.length === 0) return false;
  return def.quests.every((q) => (save.questProgress[q.id] ?? 0) >= q.target);
}

// public/anomaly/src/data/evolution.ts
var FUSIONS = [
  {
    id: "FUSION_DICE_WATER",
    code: "FS-01",
    name: "\u304A\u98A8\u5442\u306E\u6E29\u5EA6\u306F1D100\u5EA6",
    formula: "\u899A\u9192\u30FB\u904B\u547D\u306E\u30B5\u30A4\u30B3\u30ED [E] \xD7 \u6C34\u305F\u307E\u308A",
    hint: "\u899A\u9192\u3057\u305F\u300C\u904B\u547D\u306E\u30B5\u30A4\u30B3\u30ED\u300D\u306E\u6295\u64F2\u3092\u3001\u6C34\u7CFB\u7570\u5E38\u7269\u54C1\u304C\u751F\u307F\u51FA\u3057\u305F\u6C34\u305F\u307E\u308A\u3078\u547D\u4E2D\u3055\u305B\u308B\u3002",
    effectDesc: "\u63A5\u89E6\u6642\u306B\u878D\u5408\u75281D100\u62BD\u9078\u304C\u767A\u751F\u3002\u51FA\u76EE100\u3067\u7570\u5E38\u306A\u6D74\u69FD\u304C\u51FA\u73FE\u3057\u3001\u89E6\u308C\u308B\u3053\u3068\u3067\u96A0\u3057\u7570\u5E38\u7269\u54C1\u300CA-X07 \u304A\u98A8\u5442\u306E\u6E29\u5EA6\u306F1D100\u5EA6\u300D\u3092\u6C38\u4E45\u89E3\u653E\u3059\u308B\u3002"
  },
  {
    id: "FUSION_MIRROR_MIRROR",
    code: "FS-02",
    name: "\u7121\u9650\u93E1\u9762\u5171\u9CF4",
    formula: "\u9006\u53CD\u5C04\u93E1 \xD7 \u9006\u53CD\u5C04\u93E1",
    hint: "\u53CD\u5C04\u58C1\u3092\u5C55\u958B\u3057\u305F\u6226\u95D8\u54E1\u540C\u58EB\u306E\u9593\u3067\u98DB\u3073\u9053\u5177\u3092\u9023\u7D9A\u53CD\u5C04\u3055\u305B\u308B\u3002",
    effectDesc: "\u98DB\u3073\u9053\u5177\u306E\u53CD\u5C04\u9023\u9396\u4E0A\u9650\u304C\u6700\u592730\u56DE\u307E\u3067\u62E1\u5F35\u3055\u308C\u3001\u53CD\u5C04\u3054\u3068\u306B\u5A01\u529B\u3068\u5F3E\u901F\u304C\u5897\u5E45\u300230\u56DE\u5230\u9054\u6642\u306B\u904E\u71B1\u81E8\u754C\u7206\u767A\u3092\u8D77\u3053\u3059\u3002"
  },
  {
    id: "FUSION_KNIFE_GRAVITY",
    code: "FS-03",
    name: "\u91CD\u529B\u661F\u5F3E",
    formula: "\u5486\u54EE\u306E\u30CA\u30A4\u30D5 \xD7 \u91CD\u529B\u306E\u77F3",
    hint: "\u5486\u54EE\u306E\u30CA\u30A4\u30D5\u306E\u661F\u5F3E\u3092\u91CD\u529B\u306E\u77F3\u306E\u7570\u5E38\u30D5\u30A3\u30FC\u30EB\u30C9\u3078\u901A\u904E\u3055\u305B\u308B\u3002",
    effectDesc: "\u661F\u5F3E\u304C\u91CD\u529B\u30A8\u30CD\u30EB\u30AE\u30FC\u3092\u7E8F\u3063\u3066\u52A0\u901F\u30FB\u5927\u578B\u5316\u3057\u3001\u5A01\u529B\u3068\u30CE\u30C3\u30AF\u30D0\u30C3\u30AF\u304C1.5\u500D\u306B\u5F37\u5316\u3055\u308C\u308B\u3002"
  },
  {
    id: "FUSION_FRIDGE_WATER",
    code: "FS-04",
    name: "\u6975\u6C37\u7D50\u30D5\u30A3\u30FC\u30EB\u30C9",
    formula: "\u6B69\u304F\u51B7\u8535\u5EAB \xD7 \u6C34\u305F\u307E\u308A",
    hint: "\u6C34\u305F\u307E\u308A\u304C\u5B58\u5728\u3059\u308B\u5730\u70B9\u3067\u300C\u6B69\u304F\u51B7\u8535\u5EAB\u300D\u306E\u5468\u56F2\u5168\u9762\u51CD\u7D50\u3092\u767A\u52D5\u3059\u308B\u3002",
    effectDesc: "\u6C34\u305F\u307E\u308A\u3092\u77AC\u9593\u51CD\u7D50\u3057\u3066\u8D85\u5E83\u57DF\u306E\u6975\u6C37\u7D50\u30D5\u30A3\u30FC\u30EB\u30C9\u3078\u5909\u5316\u3055\u305B\u3001\u7BC4\u56F2\u5185\u306E\u6575\u3078\u5F37\u529B\u306A60%\u920D\u8DB3\u3092\u4ED8\u4E0E\u3059\u308B\u3002"
  },
  {
    id: "FUSION_EDIT_CLAY",
    code: "FS-05",
    name: "\u5E7E\u4F55\u5B66\u30AF\u30ED\u30FC\u30F3\u5897\u6B96",
    formula: "\u4E16\u754C\u3092\u63CF\u304F\u30C1\u30E7\u30FC\u30AF \xD7 \u5206\u88C2\u3059\u308B\u7C98\u571F",
    hint: "\u30C1\u30E7\u30FC\u30AF\u3067\u751F\u6210\u3057\u305F\u7A7A\u4E2D\u8DB3\u5834\u306E\u4E0A\u3067\u300C\u5206\u88C2\u3059\u308B\u7C98\u571F\u300D\u306E\u5206\u8EAB\u3092\u751F\u6210\u30FB\u79FB\u52D5\u3055\u305B\u308B\u3002",
    effectDesc: "\u8DB3\u5834\u306E\u63CF\u753B\u30C7\u30FC\u30BF\u3068\u7C98\u571F\u304C\u878D\u5408\u3057\u3001\u8FFD\u52A0\u306E\u5C0F\u578B\u81EA\u5F8B\u30AF\u30ED\u30FC\u30F3\u3092\u81EA\u52D5\u8907\u88FD\u3059\u308B\uFF08\u540C\u4E00\u6240\u6709\u8005\u306E\u4E0A\u96503\u4F53\u307E\u3067\uFF09\u3002"
  },
  {
    id: "FUSION_UMBRELLA_WIND",
    code: "FS-06",
    name: "\u6210\u5C64\u570F\u30B0\u30E9\u30A4\u30C9",
    formula: "\u900F\u660E\u306A\u5098 \xD7 \u98A8\u30FB\u97F3\u6CE2\u7CFB\u7570\u5E38",
    hint: "\u300C\u900F\u660E\u306A\u5098\u300D\u5C55\u958B\u4E2D\u306B\u9A12\u304C\u3057\u3044\u30E9\u30B8\u30AA\u306E\u97F3\u6CE2\u307E\u305F\u306F\u7121\u91CD\u529B\u4E0A\u6607\u6C17\u6D41\u3092\u53D7\u3051\u308B\u3002",
    effectDesc: "\u5439\u304D\u98DB\u3070\u3057\u3092\u4E0A\u6607\u6C17\u6D41\u3078\u3068\u5909\u63DB\u3057\u3001\u9AD8\u7A7A\u3078\u306E\u6025\u4E0A\u6607\u30D6\u30FC\u30B9\u30C8\u3068\u4E00\u6642\u7684\u306A\u79FB\u52D5\u901F\u5EA6\u4E0A\u6607\u3092\u7372\u5F97\u3059\u308B\u3002"
  },
  {
    id: "FUSION_DOOR_RADIO",
    code: "FS-07",
    name: "\u5171\u9CF4\u7A7A\u9593\u7832",
    formula: "\u884C\u304D\u5148\u306E\u306A\u3044\u6249 \xD7 \u9A12\u304C\u3057\u3044\u30E9\u30B8\u30AA",
    hint: "\u300C\u884C\u304D\u5148\u306E\u306A\u3044\u6249\u300D\u306E\u30DD\u30FC\u30BF\u30EB\u4ED8\u8FD1\u3067\u300C\u9A12\u304C\u3057\u3044\u30E9\u30B8\u30AA\u300D\u306E\u97F3\u6CE2\u885D\u6483\u3092\u767A\u52D5\u3059\u308B\u3002",
    effectDesc: "\u97F3\u6CE2\u885D\u6483\u304C\u7A7A\u9593\u6249\u3092\u901A\u3058\u3066\u63A5\u7D9A\u5148\u306E\u51FA\u53E3\u30DD\u30FC\u30BF\u30EB\u304B\u3089\u3082\u540C\u6642\u306B\u653E\u5C04\u3055\u308C\u3001\u9060\u9694\u5730\u70B9\u306E\u6575\u3092\u4E00\u6589\u306B\u5439\u304D\u98DB\u3070\u3059\u3002"
  }
];
var FUSION_MAP = Object.fromEntries(
  FUSIONS.map((f) => [f.id, f])
);
var SUPPORT_ITEMS = [
  {
    id: "NONE",
    code: "SUP-00",
    name: "\u672A\u88C5\u5099",
    desc: "\u88DC\u52A9\u7570\u5E38\u7269\u54C1\u3092\u88C5\u5099\u3057\u307E\u305B\u3093\u3002",
    detail: "\u6A19\u6E96\u88C5\u5099\u69CB\u6210\u3002"
  },
  {
    id: "SUP_PARACHUTE",
    code: "SUP-01",
    name: "\u975E\u5E38\u7528\u30D1\u30E9\u30B7\u30E5\u30FC\u30C8",
    desc: "\u5834\u5916\u843D\u4E0B\u6642\u306B\u81EA\u52D5\u5C55\u958B\u3057\u3001\u843D\u4E0B\u901F\u5EA6\u3092\u6291\u3048\u3066\u4E0A\u6607\u5FA9\u5E30\u3092\u88DC\u52A9\u3059\u308B\u3002",
    detail: "\u9AD8\u5EA6Y=-2.5\u4EE5\u4E0B\u3067\u81EA\u52D5\u8D77\u52D5 / \u4E0A\u6607\u30EA\u30D5\u30C8\u4ED8\u4E0E / \u30AF\u30FC\u30EB\u30BF\u30A4\u30E025\u79D2\u3002"
  },
  {
    id: "SUP_SAFETY",
    code: "SUP-02",
    name: "\u5B89\u5168\u88C5\u7F6E",
    desc: "HP\u304C0\u306B\u306A\u308B\u81F4\u6B7B\u30C0\u30E1\u30FC\u30B8\u30921\u5EA6\u3060\u3051HP1\u3067\u8010\u3048\u629C\u304F\u3002",
    detail: "\u767A\u52D5\u66420.8\u79D2\u7121\u6575\u3092\u4ED8\u4E0E / \u5834\u5916\u843D\u4E0B\u306B\u306F\u7121\u52B9 / \u30AF\u30FC\u30EB\u30BF\u30A4\u30E030\u79D2\u3002"
  },
  {
    id: "SUP_BATTERY",
    code: "SUP-03",
    name: "\u4E88\u5099\u30D0\u30C3\u30C6\u30EA\u30FC",
    desc: "Q\u30FBE\u7570\u5E38\u80FD\u529B\u306E\u30AF\u30FC\u30EB\u30BF\u30A4\u30E0\u3092\u5E38\u664212%\u77ED\u7E2E\u3059\u308B\u3002",
    detail: "\u5168\u7570\u5E38\u7269\u54C1\u306E\u80FD\u529B\u56DE\u8EE2\u7387\u3092\u5411\u4E0A\u3002"
  },
  {
    id: "SUP_DETECTOR",
    code: "SUP-04",
    name: "\u7570\u5E38\u63A2\u77E5\u6A5F",
    desc: "\u8CDE\u91D1\u9996\u30FB\u30DF\u30CB\u30A4\u30D9\u30F3\u30C8\u76EE\u6A19\u30FB\u96A0\u3057\u7A7A\u9593\u306E\u65B9\u89D2\u3068\u8DDD\u96E2\u3092HUD\u306B\u8868\u793A\u3059\u308B\u3002",
    detail: "\u7D22\u6575\u304A\u3088\u3073\u30A4\u30D9\u30F3\u30C8\u56DE\u53CE\u306B\u7279\u5316\u3057\u305F\u89E3\u6790\u88C5\u7F6E\u3002"
  },
  {
    id: "SUP_BOOTS",
    code: "SUP-05",
    name: "\u885D\u6483\u5438\u53CE\u9774",
    desc: "\u53D7\u3051\u308B\u30CE\u30C3\u30AF\u30D0\u30C3\u30AF\u309212%\u8EFD\u6E1B\u3057\u3001\u53D7\u3051\u8EAB\u306E\u53D7\u4ED8\u6642\u9593\u30920.30\u79D2\u3078\u5EF6\u9577\u3059\u308B\u3002",
    detail: "\u5834\u5916\u8010\u6027\u3068\u53D7\u3051\u8EAB\u5B89\u5B9A\u6027\u3092\u9AD8\u3081\u308B\u6A19\u6E96\u9632\u8B77\u9774\u3002"
  },
  {
    id: "SUP_LENS",
    code: "SUP-06",
    name: "\u7814\u7A76\u7528\u30EC\u30F3\u30BA",
    desc: "\u6575\u306E\u7570\u5E38\u8010\u6027\u6BB5\u968E\u3092\u53EF\u8996\u5316\u3057\u3001\u7570\u5E38\u7269\u54C1\u30DE\u30B9\u30BF\u30EA\u30FC\u7D4C\u9A13\u5024\u3092+25%\u5897\u52A0\u3055\u305B\u308B\u3002",
    detail: "\u6226\u95D8\u30C7\u30FC\u30BF\u53CE\u96C6\u3068\u30DE\u30B9\u30BF\u30EA\u30FC\u80B2\u6210\u306B\u6700\u9069\u3002"
  }
];
var SUPPORT_MAP = Object.fromEntries(
  SUPPORT_ITEMS.map((s) => [s.id, s])
);
var MINI_EVENTS = [
  {
    id: "ANOMALY_DROP",
    code: "EVT-01",
    name: "\u7570\u5E38\u7269\u54C1\u843D\u4E0B",
    desc: "\u6226\u5834\u306B\u53CE\u5BB9\u30DD\u30C3\u30C9\u304C\u843D\u4E0B\u3002\u56DE\u53CE\u3057\u305F\u6226\u95D8\u54E1\u306BHP\u56DE\u5FA9\u3068\u4E00\u6642\u5F37\u5316\u3092\u4ED8\u4E0E\u3002",
    duration: 20
  },
  {
    id: "CRYSTAL_RACE",
    code: "EVT-02",
    name: "\u7570\u5E38\u7D50\u6676\u4E89\u596A",
    desc: "\u6226\u5834\u306B3\u3064\u306E\u7570\u5E38\u7D50\u6676\u304C\u51FA\u73FE\u3002\u78BA\u4FDD\u3059\u308B\u3068\u5927\u91CF\u306E\u30DE\u30B9\u30BF\u30EA\u30FCXP\u3068\u56DE\u5FA9\u3092\u7372\u5F97\u3002",
    duration: 24
  },
  {
    id: "EMERGENCY_BOSS",
    code: "EVT-03",
    name: "\u7DCA\u6025\u30DC\u30B9\u6226",
    desc: "\u66B4\u8D70\u53CE\u5BB9\u500B\u4F53\u300CALPHA-BREACH\u300D\u304C\u51FA\u73FE\u3002\u6483\u7834\u3067\u9AD8\u5831\u916C\u3092\u7372\u5F97\u3002",
    duration: 26
  },
  {
    id: "ANOMALY_SPACE",
    code: "EVT-04",
    name: "\u7570\u5E38\u7A7A\u9593\u767A\u898B",
    desc: "\u6226\u5834\u4E0A\u7A7A\u306B\u7570\u5E38\u89B3\u6E2C\u30CE\u30FC\u30C9\u304C\u51FA\u73FE\u3002\u63A5\u89E6\u3067\u7814\u7A76\u30DC\u30FC\u30CA\u30B9\u3092\u7372\u5F97\u3002",
    duration: 22
  },
  {
    id: "RESEARCH_TARGET",
    code: "EVT-05",
    name: "\u7814\u7A76\u5BFE\u8C61\u6307\u5B9A",
    desc: "\u7279\u5B9A\u306E\u6226\u95D8\u54E1\u304C\u7814\u7A76\u5BFE\u8C61\u306B\u6307\u5B9A\u3002\u6483\u7834\u3059\u308B\u3068\u7279\u5225\u7814\u7A76\u30C7\u30FC\u30BF\u3092\u7372\u5F97\u3002",
    duration: 22
  }
];
var BOUNTY_RANKS = [
  { minStreak: 50, rank: "\u7D42\u7109\u6307\u5B9A\u5BFE\u8C61", multiplier: 5, colorHex: "#ff0055", colorInt: 16711765 },
  { minStreak: 30, rank: "\u707D\u5BB3\u7D1A\u500B\u4F53", multiplier: 4, colorHex: "#ff3b30", colorInt: 16726832 },
  { minStreak: 20, rank: "\u53CE\u5BB9\u512A\u5148\u76EE\u6A19", multiplier: 3, colorHex: "#ff9500", colorInt: 16749824 },
  { minStreak: 10, rank: "\u7570\u5E38\u8FFD\u8DE1\u5BFE\u8C61", multiplier: 2, colorHex: "#ffd60a", colorInt: 16766474 },
  { minStreak: 5, rank: "\u5371\u967A\u88AB\u9A13\u4F53", multiplier: 1.5, colorHex: "#c084fc", colorInt: 12616956 }
];
function getBountyTier(streak) {
  for (const t of BOUNTY_RANKS) {
    if (streak >= t.minStreak) return t;
  }
  return null;
}
var MASTERY_MILESTONES = [
  { level: 10, rewardName: "\u57FA\u790E\u89E3\u6790\u30D0\u30C3\u30B8", rewardType: "\u30D0\u30C3\u30B8" },
  { level: 25, rewardName: "\u53CE\u5BB9\u719F\u7DF4\u8005", rewardType: "\u79F0\u53F7" },
  { level: 50, rewardName: "\u9069\u5408\u8005\u30A8\u30D5\u30A7\u30AF\u30C8\u67A0", rewardType: "\u88C5\u98FE" },
  { level: 75, rewardName: "\u81E8\u754C\u89E3\u6790\u5B98", rewardType: "\u79F0\u53F7" },
  { level: 100, rewardName: "\u6975\u9650\u30DE\u30B9\u30BF\u30EA\u30FC\u7D0B\u7AE0", rewardType: "\u7D0B\u7AE0" }
];
function getMasteryLevel(xp) {
  const safeXp = Math.max(0, Math.floor(xp || 0));
  let level = 1;
  let remaining = safeXp;
  while (level < 100) {
    const req = 40 + (level - 1) * 18;
    if (remaining < req) {
      return { level, currentXp: remaining, nextXp: req };
    }
    remaining -= req;
    level++;
  }
  return { level: 100, currentXp: 0, nextXp: 1 };
}
function getTodayDateKey() {
  const d = /* @__PURE__ */ new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

// public/anomaly/src/diceModels.ts
import * as THREE from "three";
function makeDiceFaceTexture(pipNumber) {
  if (typeof document === "undefined") return new THREE.CanvasTexture({ width: 1, height: 1 });
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#0d0e14";
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = "#9b4dff";
  ctx.lineWidth = 6;
  ctx.strokeRect(5, 5, 118, 118);
  ctx.fillStyle = "#ffffff";
  ctx.shadowColor = "#e9d5ff";
  ctx.shadowBlur = 14;
  ctx.font = "700 72px ChakraPetch, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(String(pipNumber), 64, 68);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
var cachedD6Materials = null;
function getD6Materials() {
  if (!cachedD6Materials) {
    cachedD6Materials = [1, 6, 2, 5, 3, 4].map((num) => {
      const tex = makeDiceFaceTexture(num);
      return new THREE.MeshStandardMaterial({
        map: tex,
        emissiveMap: tex,
        emissive: 16777215,
        emissiveIntensity: 0.75,
        roughness: 0.28,
        metalness: 0.35
      });
    });
  }
  return cachedD6Materials;
}
function buildDestinyDiceMesh(awakened, scale = 1) {
  const g = new THREE.Group();
  if (!awakened) {
    const cube = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), getD6Materials());
    g.add(cube);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.36, 0.025, 8, 24),
      new THREE.MeshBasicMaterial({ color: 11032055, transparent: true, opacity: 0.85 })
    );
    ring.rotation.x = Math.PI * 0.35;
    g.add(ring);
  } else {
    const polyMat = new THREE.MeshStandardMaterial({
      color: 1446436,
      emissive: 8266446,
      emissiveIntensity: 0.85,
      roughness: 0.18,
      metalness: 0.55,
      flatShading: true
    });
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32, 1), polyMat);
    g.add(core);
    const wire = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.332, 1),
      new THREE.MeshBasicMaterial({ color: 16707722, wireframe: true, transparent: true, opacity: 0.72 })
    );
    g.add(wire);
    const auraRingA = new THREE.Mesh(
      new THREE.TorusGeometry(0.44, 0.024, 8, 28),
      new THREE.MeshBasicMaterial({ color: 12616956, transparent: true, opacity: 0.88 })
    );
    auraRingA.rotation.x = Math.PI * 0.3;
    g.add(auraRingA);
    const auraRingB = new THREE.Mesh(
      new THREE.TorusGeometry(0.48, 0.02, 8, 28),
      new THREE.MeshBasicMaterial({ color: 16436245, transparent: true, opacity: 0.78 })
    );
    auraRingB.rotation.y = Math.PI * 0.45;
    g.add(auraRingB);
  }
  g.scale.setScalar(scale);
  return g;
}
function getBathColorForTemp(temp) {
  if (temp <= 10) return 6346239;
  if (temp <= 20) return 3718648;
  if (temp <= 35) return 2282478;
  if (temp <= 42) return 3462041;
  if (temp <= 50) return 16498468;
  if (temp <= 70) return 16347926;
  if (temp <= 99) return 15680580;
  return 16711748;
}
function buildBathtubMesh(temp, awakened, isFusionUnlock = false) {
  const g = new THREE.Group();
  const scale = awakened ? 1.42 : 1;
  const tubMat = new THREE.MeshStandardMaterial({
    color: isFusionUnlock ? 2825533 : 15659767,
    emissive: isFusionUnlock ? 9647082 : 1712172,
    emissiveIntensity: isFusionUnlock ? 0.55 : 0.12,
    roughness: 0.25,
    metalness: 0.22
  });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.2, 1.7), tubMat);
  floor.position.y = 0.1;
  g.add(floor);
  const wallFront = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.95, 0.18), tubMat);
  wallFront.position.set(0, 0.55, 0.8);
  const wallBack = wallFront.clone();
  wallBack.position.z = -0.8;
  const wallLeft = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.95, 1.7), tubMat);
  wallLeft.position.set(-1.24, 0.55, 0);
  const wallRight = wallLeft.clone();
  wallRight.position.x = 1.24;
  g.add(wallFront, wallBack, wallLeft, wallRight);
  const waterColor = isFusionUnlock ? 12616956 : getBathColorForTemp(temp);
  const waterMat = new THREE.MeshStandardMaterial({
    color: waterColor,
    emissive: waterColor,
    emissiveIntensity: temp >= 71 || isFusionUnlock ? 1.15 : 0.55,
    transparent: true,
    opacity: 0.85,
    roughness: 0.12
  });
  const water = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.16, 1.45), waterMat);
  water.name = "BathWater";
  water.position.y = 0.78;
  g.add(water);
  const effectRadius = isFusionUnlock ? 2.4 : awakened ? 6.8 : 4.2;
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(effectRadius - 0.18, effectRadius, 32),
    new THREE.MeshBasicMaterial({
      color: waterColor,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.55,
      depthWrite: false
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.05;
  g.add(ring);
  if (!isFusionUnlock && temp <= 20) {
    const iceMat = new THREE.MeshStandardMaterial({
      color: 13630206,
      emissive: 3718648,
      emissiveIntensity: 0.7,
      roughness: 0.1
    });
    for (let i = 0; i < 4; i++) {
      const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), iceMat);
      crystal.position.set((i - 1.5) * 0.55, 0.95, i % 2 === 0 ? 0.3 : -0.3);
      g.add(crystal);
    }
  }
  g.scale.setScalar(scale);
  return g;
}
function buildWaterPuddleMesh(radius) {
  const mat = new THREE.MeshStandardMaterial({
    color: 3718648,
    emissive: 165063,
    emissiveIntensity: 0.65,
    transparent: true,
    opacity: 0.62,
    roughness: 0.08,
    metalness: 0.2,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1
  });
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 0.08, 24), mat);
  return mesh;
}

// public/anomaly/src/lobby.ts
import * as THREE3 from "three";

// public/anomaly/src/voidWarden.ts
import * as THREE2 from "three";
function buildRoaringKnifeMesh(isAwakened) {
  const g = new THREE2.Group();
  const s = isAwakened ? 1.55 : 1;
  const bladeMat = new THREE2.MeshStandardMaterial({
    color: 723984,
    emissive: 1711656,
    emissiveIntensity: 0.4,
    roughness: 0.2,
    metalness: 0.85
  });
  const crackMat = new THREE2.MeshBasicMaterial({ color: 16777215 });
  const hiltMat = new THREE2.MeshStandardMaterial({
    color: 1842982,
    roughness: 0.55,
    metalness: 0.5
  });
  const handle = new THREE2.Mesh(new THREE2.CylinderGeometry(0.045, 0.055, 0.34, 8), hiltMat);
  handle.position.y = -0.14;
  g.add(handle);
  const guard = new THREE2.Mesh(new THREE2.BoxGeometry(0.24, 0.05, 0.08), hiltMat);
  guard.position.y = 0.04;
  g.add(guard);
  const blade = new THREE2.Mesh(new THREE2.ConeGeometry(0.11, 0.95, 4), bladeMat);
  blade.scale.set(0.42, 1, 1.15);
  blade.position.y = 0.54;
  g.add(blade);
  const mainCrack = new THREE2.Mesh(new THREE2.BoxGeometry(0.025, 0.72, 0.06), crackMat);
  mainCrack.position.set(0, 0.48, 0.02);
  mainCrack.rotation.z = 0.06;
  g.add(mainCrack);
  const branchA = new THREE2.Mesh(new THREE2.BoxGeometry(0.09, 0.02, 0.065), crackMat);
  branchA.position.set(0.03, 0.36, 0.02);
  branchA.rotation.z = 0.45;
  g.add(branchA);
  const branchB = new THREE2.Mesh(new THREE2.BoxGeometry(0.1, 0.02, 0.065), crackMat);
  branchB.position.set(-0.03, 0.62, 0.02);
  branchB.rotation.z = -0.5;
  g.add(branchB);
  if (isAwakened) {
    const branchC = new THREE2.Mesh(new THREE2.BoxGeometry(0.12, 0.024, 0.075), crackMat);
    branchC.position.set(0.02, 0.76, 0.02);
    branchC.rotation.z = 0.35;
    g.add(branchC);
    const edgeGlow = new THREE2.Mesh(new THREE2.BoxGeometry(0.018, 0.86, 0.02), crackMat);
    edgeGlow.position.set(0, 0.52, 0.085);
    g.add(edgeGlow);
  }
  g.scale.setScalar(s);
  return g;
}
function buildVoidRiftArena(facilityTex) {
  const group = new THREE2.Group();
  const platforms = [];
  const floorTex = facilityTex.clone();
  floorTex.needsUpdate = true;
  floorTex.wrapS = THREE2.RepeatWrapping;
  floorTex.wrapT = THREE2.RepeatWrapping;
  floorTex.repeat.set(8, 8);
  const coreMat = new THREE2.MeshStandardMaterial({
    map: floorTex,
    color: 3880264,
    roughness: 0.55,
    metalness: 0.45
  });
  const deckMesh = new THREE2.Mesh(new THREE2.CylinderGeometry(20, 21.5, 2.2, 40), coreMat);
  deckMesh.position.set(0, -1.1, 0);
  deckMesh.receiveShadow = true;
  group.add(deckMesh);
  const rim = new THREE2.Mesh(
    new THREE2.TorusGeometry(20.1, 0.18, 8, 48),
    new THREE2.MeshBasicMaterial({ color: 11032055 })
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.02;
  group.add(rim);
  platforms.push({
    id: "rift_core",
    x: 0,
    y: -1.1,
    z: 0,
    w: 24,
    h: 2.2,
    d: 24,
    erasable: false,
    erasedTimer: 0,
    corruptedTimer: 0,
    mesh: deckMesh
  });
  const wingMat = new THREE2.MeshStandardMaterial({
    color: 2235182,
    emissive: 4988309,
    emissiveIntensity: 0.35,
    roughness: 0.45,
    metalness: 0.5
  });
  const wingPositions = [
    [0, -16],
    [0, 16],
    [-16, 0],
    [16, 0]
  ];
  wingPositions.forEach(([wx, wz], idx) => {
    const m = new THREE2.Mesh(new THREE2.BoxGeometry(10, 1.4, 10), wingMat);
    m.position.set(wx, -0.7, wz);
    m.receiveShadow = true;
    group.add(m);
    platforms.push({
      id: `rift_wing_${idx}`,
      x: wx,
      y: -0.7,
      z: wz,
      w: 10,
      h: 1.4,
      d: 10,
      erasable: true,
      erasedTimer: 0,
      corruptedTimer: 0,
      mesh: m
    });
  });
  const shardMat = new THREE2.MeshStandardMaterial({
    color: 1051672,
    emissive: 5774471,
    emissiveIntensity: 0.45,
    roughness: 0.35,
    metalness: 0.7
  });
  const boltMat = new THREE2.MeshBasicMaterial({ color: 12616956 });
  for (let i = 0; i < 16; i++) {
    const ang = i / 16 * Math.PI * 2;
    const dist = 28 + i % 3 * 5;
    const shard = new THREE2.Mesh(new THREE2.OctahedronGeometry(2.2 + i % 3 * 1.1, 0), shardMat);
    shard.scale.set(0.8, 2.2, 0.8);
    shard.position.set(Math.cos(ang) * dist, -2 + i % 4 * 4.5, Math.sin(ang) * dist);
    shard.rotation.set(0.2 * i, ang, 0.15 * i);
    group.add(shard);
    if (i % 2 === 0) {
      const bolt = new THREE2.Mesh(new THREE2.CylinderGeometry(0.08, 0.08, 28, 6), boltMat);
      bolt.position.set(Math.cos(ang) * (dist - 3), 8, Math.sin(ang) * (dist - 3));
      bolt.rotation.z = (i % 4 === 0 ? 1 : -1) * 0.14;
      group.add(bolt);
    }
  }
  const voidGrid = new THREE2.GridHelper(120, 28, 9647082, 2363962);
  voidGrid.position.y = -11.5;
  group.add(voidGrid);
  return {
    id: "VOID_RIFT",
    group,
    platforms,
    spawns: [new THREE2.Vector3(0, 1.5, 13.5)],
    voidY: -13,
    skyColor: 591122,
    fogColor: 1181730,
    fogDensity: 0.011,
    hiddenGoalPos: new THREE2.Vector3(0, -999, 0),
    gravityCycle: false
  };
}
var VoidWardenBoss = class {
  root = new THREE2.Group();
  name = "\u865A\u7121\u306E\u5B88\u8B77\u8005 // THE VOID WARDEN";
  active = false;
  hp = 600;
  maxHp = 600;
  phase = 1;
  x = 0;
  y = 3.2;
  z = -8.5;
  hitRadius = 3.2;
  scene;
  cb;
  coreMesh;
  ringA;
  ringB;
  leftArm;
  rightArm;
  telegraphs = [];
  elapsed = 0;
  attackTimer = 2.2;
  attackIndex = 0;
  armSlamAnim = 0;
  armSweepAnim = 0;
  hitFlashTimer = 0;
  constructor(scene, cb) {
    this.scene = scene;
    this.cb = cb;
    this.buildModel();
    this.root.visible = false;
    this.scene.add(this.root);
  }
  buildModel() {
    const obsidianMat = new THREE2.MeshStandardMaterial({
      color: 789266,
      emissive: 2099766,
      emissiveIntensity: 0.45,
      roughness: 0.25,
      metalness: 0.78
    });
    const crackMat = new THREE2.MeshBasicMaterial({ color: 11757311 });
    const coreMat = new THREE2.MeshStandardMaterial({
      color: 16777215,
      emissive: 11032055,
      emissiveIntensity: 2.2,
      roughness: 0.1
    });
    const torso = new THREE2.Mesh(new THREE2.OctahedronGeometry(2.3, 0), obsidianMat);
    torso.scale.set(1.15, 1.45, 0.85);
    torso.position.y = 2.6;
    torso.castShadow = true;
    this.root.add(torso);
    for (let i = 0; i < 4; i++) {
      const crack = new THREE2.Mesh(new THREE2.BoxGeometry(0.12, 2.8, 1.95), crackMat);
      crack.position.set((i - 1.5) * 0.7, 2.6, 0);
      crack.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.25;
      this.root.add(crack);
    }
    const head = new THREE2.Mesh(new THREE2.OctahedronGeometry(1.15, 0), obsidianMat);
    head.scale.set(0.95, 1.35, 0.95);
    head.position.set(0, 5.5, 0.15);
    this.root.add(head);
    const eyeBand = new THREE2.Mesh(new THREE2.BoxGeometry(1.1, 0.22, 0.9), new THREE2.MeshBasicMaterial({ color: 15324671 }));
    eyeBand.position.set(0, 5.5, 0.55);
    this.root.add(eyeBand);
    this.coreMesh = new THREE2.Mesh(new THREE2.IcosahedronGeometry(1.05, 1), coreMat);
    this.coreMesh.position.set(0, 2.7, 1.1);
    this.root.add(this.coreMesh);
    const ringMat = new THREE2.MeshBasicMaterial({ color: 14202110 });
    this.ringA = new THREE2.Mesh(new THREE2.TorusGeometry(2.9, 0.09, 8, 36), ringMat);
    this.ringA.position.set(0, 2.7, 0.2);
    this.ringA.rotation.x = 0.6;
    this.root.add(this.ringA);
    this.ringB = new THREE2.Mesh(new THREE2.TorusGeometry(3.4, 0.08, 8, 36), new THREE2.MeshBasicMaterial({ color: 9647082 }));
    this.ringB.position.set(0, 2.7, 0.2);
    this.ringB.rotation.y = 0.8;
    this.root.add(this.ringB);
    const makeArm = (side) => {
      const arm = new THREE2.Group();
      arm.position.set(side * 4.5, 2.4, 0.8);
      const upper = new THREE2.Mesh(new THREE2.BoxGeometry(1.3, 2.6, 1.3), obsidianMat);
      upper.rotation.z = side * 0.22;
      arm.add(upper);
      const forearm = new THREE2.Mesh(new THREE2.OctahedronGeometry(1.25, 0), obsidianMat);
      forearm.scale.set(1.1, 1.5, 1.1);
      forearm.position.set(side * 0.45, -2.1, 0.7);
      arm.add(forearm);
      const vein = new THREE2.Mesh(new THREE2.BoxGeometry(0.18, 2.4, 1.38), crackMat);
      vein.position.set(side * 0.2, -0.5, 0.25);
      arm.add(vein);
      return arm;
    };
    this.leftArm = makeArm(-1);
    this.rightArm = makeArm(1);
    this.root.add(this.leftArm);
    this.root.add(this.rightArm);
  }
  spawn() {
    this.clearTelegraphs();
    this.active = true;
    this.hp = this.maxHp;
    this.phase = 1;
    this.x = 0;
    this.y = 1.2;
    this.z = -9.5;
    this.elapsed = 0;
    this.attackTimer = 2;
    this.attackIndex = 0;
    this.armSlamAnim = 0;
    this.armSweepAnim = 0;
    this.hitFlashTimer = 0;
    this.root.position.set(this.x, this.y, this.z);
    this.root.visible = true;
  }
  despawn() {
    this.active = false;
    this.root.visible = false;
    this.clearTelegraphs();
  }
  clearTelegraphs() {
    for (const tg of this.telegraphs) {
      this.scene.remove(tg.mesh);
    }
    this.telegraphs = [];
  }
  applyDamage(amount) {
    if (!this.active) return false;
    this.hp = Math.max(0, this.hp - amount);
    this.hitFlashTimer = 0.14;
    if (this.phase === 1 && this.hp <= this.maxHp * 0.5 && this.hp > 0) {
      this.phase = 2;
      this.cb.onShake(0.9);
      this.cb.onShockwaveVfx(this.x, this.y + 2, this.z, 11032055, 14);
      this.cb.onToast("\u865A\u7121\u306E\u5B88\u8B77\u8005 // PHASE 2\uFF1A\u865A\u7121\u81E8\u754C\u89E3\u653E\uFF01");
      this.cb.onVanishPlatforms();
    }
    if (this.hp <= 0) {
      this.active = false;
      this.root.visible = false;
      this.clearTelegraphs();
      this.cb.onShake(1.2);
      this.cb.onShockwaveVfx(this.x, this.y + 2.5, this.z, 16777215, 18);
      this.cb.onShockwaveVfx(this.x, this.y + 2.5, this.z, 11032055, 14);
      this.cb.onBossDefeated();
      return true;
    }
    return false;
  }
  spawnCircleTelegraph(x, z, radius, delay, damage) {
    const mat = new THREE2.MeshBasicMaterial({
      color: 16719405,
      transparent: true,
      opacity: 0.42,
      side: THREE2.DoubleSide,
      depthWrite: false
    });
    const mesh = new THREE2.Mesh(new THREE2.CircleGeometry(radius, 32), mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, 0.08, z);
    const ring = new THREE2.Mesh(
      new THREE2.RingGeometry(radius - 0.18, radius, 32),
      new THREE2.MeshBasicMaterial({ color: 16734822, side: THREE2.DoubleSide })
    );
    mesh.add(ring);
    this.scene.add(mesh);
    this.telegraphs.push({
      kind: "circle",
      x,
      z,
      yaw: 0,
      radius,
      width: 0,
      length: 0,
      timer: delay,
      maxTimer: delay,
      damage,
      knockback: 18,
      mesh
    });
  }
  spawnLaneTelegraph(x, z, yaw, width, length, delay, damage) {
    const mat = new THREE2.MeshBasicMaterial({
      color: 16719405,
      transparent: true,
      opacity: 0.42,
      side: THREE2.DoubleSide,
      depthWrite: false
    });
    const mesh = new THREE2.Mesh(new THREE2.PlaneGeometry(width, length), mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.rotation.z = -yaw;
    mesh.position.set(x, 0.08, z);
    this.scene.add(mesh);
    this.telegraphs.push({
      kind: "lane",
      x,
      z,
      yaw,
      radius: 0,
      width,
      length,
      timer: delay,
      maxTimer: delay,
      damage,
      knockback: 22,
      mesh
    });
  }
  update(dt, playerX, playerY, playerZ, playerAlive) {
    if (!this.active) return;
    this.elapsed += dt;
    const targetYaw = Math.atan2(playerX - this.x, playerZ - this.z);
    this.root.rotation.y += (targetYaw - this.root.rotation.y) * Math.min(1, dt * 3.5);
    this.y = 1.2 + Math.sin(this.elapsed * 2) * 0.45;
    this.root.position.set(this.x, this.y, this.z);
    this.ringA.rotation.z += dt * (this.phase === 2 ? 2.4 : 1.3);
    this.ringB.rotation.x -= dt * (this.phase === 2 ? 2.1 : 1.1);
    if (this.hitFlashTimer > 0) {
      this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dt);
      this.coreMesh.material.emissiveIntensity = 4.2;
    } else {
      this.coreMesh.material.emissiveIntensity = this.phase === 2 ? 3 : 2;
    }
    if (this.armSlamAnim > 0) {
      this.armSlamAnim = Math.max(0, this.armSlamAnim - dt);
      const lift = Math.sin(this.armSlamAnim / 0.6 * Math.PI);
      this.leftArm.position.y = 2.4 + lift * 2.6;
      this.rightArm.position.y = 2.4 + lift * 2.6;
    } else if (this.armSweepAnim > 0) {
      this.armSweepAnim = Math.max(0, this.armSweepAnim - dt);
      const sw = Math.sin(this.armSweepAnim / 0.7 * Math.PI * 2) * 2.8;
      this.leftArm.position.z = 0.8 + sw;
      this.rightArm.position.z = 0.8 - sw;
    } else {
      this.leftArm.position.y = 2.4 + Math.sin(this.elapsed * 2.6) * 0.35;
      this.rightArm.position.y = 2.4 + Math.cos(this.elapsed * 2.6) * 0.35;
      this.leftArm.position.z = 0.8;
      this.rightArm.position.z = 0.8;
    }
    for (let i = this.telegraphs.length - 1; i >= 0; i--) {
      const tg = this.telegraphs[i];
      tg.timer -= dt;
      const progress = 1 - Math.max(0, tg.timer / tg.maxTimer);
      tg.mesh.material.opacity = 0.28 + progress * 0.48;
      if (tg.timer <= 0) {
        this.scene.remove(tg.mesh);
        this.telegraphs.splice(i, 1);
        this.cb.onShake(0.55);
        this.cb.onShockwaveVfx(tg.x, 0.4, tg.z, 16720435, tg.kind === "circle" ? tg.radius : tg.width * 1.1);
        if (playerAlive && playerY < 3.4) {
          let hit = false;
          if (tg.kind === "circle") {
            hit = Math.hypot(playerX - tg.x, playerZ - tg.z) <= tg.radius + 0.5;
          } else {
            const dx = playerX - tg.x;
            const dz = playerZ - tg.z;
            const cos = Math.cos(tg.yaw);
            const sin = Math.sin(tg.yaw);
            const localX = dx * cos - dz * sin;
            const localZ = dx * sin + dz * cos;
            hit = Math.abs(localX) <= tg.width * 0.5 + 0.45 && Math.abs(localZ) <= tg.length * 0.5 + 0.45;
          }
          if (hit) {
            const dx = playerX - this.x;
            const dz = playerZ - this.z;
            const d = Math.hypot(dx, dz) || 1;
            this.cb.onHitPlayer(tg.damage, tg.knockback, dx / d, 0.55, dz / d);
          }
        }
      }
    }
    this.attackTimer -= dt;
    if (this.attackTimer <= 0 && playerAlive) {
      this.attackTimer = this.phase === 2 ? 2.6 : 3.5;
      const pattern = this.attackIndex % (this.phase === 2 ? 4 : 3);
      this.attackIndex++;
      if (pattern === 0) {
        this.armSweepAnim = 0.7;
        const ang = Math.atan2(playerX - this.x, playerZ - this.z);
        const midX = this.x + Math.sin(ang) * 11;
        const midZ = this.z + Math.cos(ang) * 11;
        this.spawnLaneTelegraph(midX, midZ, ang, 5.5, 22, this.phase === 2 ? 0.9 : 1.15, 22);
      } else if (pattern === 1) {
        this.armSlamAnim = 0.6;
        this.spawnCircleTelegraph(playerX, playerZ, 4.4, this.phase === 2 ? 0.85 : 1.05, 24);
        const count = this.phase === 2 ? 2 : 1;
        for (let k = 0; k < count; k++) {
          const ang = Math.random() * Math.PI * 2;
          this.spawnCircleTelegraph(
            Math.max(-14, Math.min(14, playerX + Math.cos(ang) * 7.5)),
            Math.max(-14, Math.min(14, playerZ + Math.sin(ang) * 7.5)),
            4.2,
            1.15,
            22
          );
        }
      } else if (pattern === 2) {
        const baseAng = Math.atan2(playerX - this.x, playerZ - this.z);
        const num = this.phase === 2 ? 7 : 5;
        const half = (num - 1) / 2;
        for (let k = 0; k < num; k++) {
          const a = baseAng + (k - half) * 0.16;
          this.cb.onFireVolley(this.x, this.y + 2.4, this.z, Math.sin(a), -0.04, Math.cos(a));
        }
      } else {
        this.cb.onVanishPlatforms();
        this.cb.onToast("\u865A\u7121\u306E\u5B88\u8B77\u8005\uFF1A\u5916\u5468\u8DB3\u5834\u304C\u865A\u7121\u3078\u6D88\u5931\uFF01");
      }
    }
  }
};

// public/anomaly/src/lobby.ts
var LOBBY_HALL_RADIUS = 26.2;
var LOBBY_CENTER_POS = { x: 0, z: 1.5, radius: 3.15 };
var LobbyWorld = class {
  stands = [];
  portals = [];
  mapPads = [];
  terminals = [];
  builtMap;
  centerCrystal = null;
  centerOrbitRingA = null;
  centerOrbitRingB = null;
  elapsed = 0;
  lastStandEquipId = null;
  standCooldown = 0;
  lastMapPadId = null;
  portalGraceTimer = 0.6;
  build(facilityTex, pylonTemplate) {
    this.stands.length = 0;
    this.portals.length = 0;
    this.mapPads.length = 0;
    this.terminals.length = 0;
    this.centerCrystal = null;
    this.centerOrbitRingA = null;
    this.centerOrbitRingB = null;
    this.lastStandEquipId = null;
    this.lastMapPadId = null;
    this.standCooldown = 0;
    this.portalGraceTimer = 0.6;
    const group = new THREE3.Group();
    const platforms = [];
    const floorTex = facilityTex.clone();
    floorTex.needsUpdate = true;
    floorTex.wrapS = THREE3.RepeatWrapping;
    floorTex.wrapT = THREE3.RepeatWrapping;
    floorTex.repeat.set(11, 11);
    const floorMat = new THREE3.MeshStandardMaterial({
      map: floorTex,
      color: 12502996,
      roughness: 0.56,
      metalness: 0.36
    });
    const floorMesh = new THREE3.Mesh(new THREE3.CylinderGeometry(27.2, 27.6, 2, 48), floorMat);
    floorMesh.position.set(0, -1, 0);
    floorMesh.receiveShadow = true;
    group.add(floorMesh);
    platforms.push({
      id: "lobby_floor",
      x: 0,
      y: -1,
      z: 0,
      w: 56,
      h: 2,
      d: 56,
      erasable: false,
      erasedTimer: 0,
      corruptedTimer: 0,
      mesh: floorMesh
    });
    const whiteMarkMat = new THREE3.MeshBasicMaterial({
      color: 15134199,
      side: THREE3.DoubleSide,
      transparent: true,
      opacity: 0.55
    });
    const redGlowMat = new THREE3.MeshBasicMaterial({ color: 15082543, side: THREE3.DoubleSide });
    const purpleGlowMat = new THREE3.MeshBasicMaterial({ color: 10178047, side: THREE3.DoubleSide });
    for (const [inner, outer, mat] of [
      [4.2, 4.42, purpleGlowMat],
      [6.8, 6.96, whiteMarkMat],
      [13.4, 13.62, whiteMarkMat],
      [19.2, 19.36, whiteMarkMat],
      [25.6, 25.95, redGlowMat]
    ]) {
      const ring = new THREE3.Mesh(new THREE3.RingGeometry(inner, outer, 64), mat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(0, 0.022, 0);
      group.add(ring);
    }
    const northStrip = new THREE3.Mesh(new THREE3.PlaneGeometry(0.42, 14.5), redGlowMat);
    northStrip.rotation.x = -Math.PI / 2;
    northStrip.position.set(0, 0.025, -11.5);
    group.add(northStrip);
    const southStrip = new THREE3.Mesh(new THREE3.PlaneGeometry(0.32, 9.5), whiteMarkMat);
    southStrip.rotation.x = -Math.PI / 2;
    southStrip.position.set(0, 0.025, 11.2);
    group.add(southStrip);
    const westStrip = new THREE3.Mesh(new THREE3.PlaneGeometry(8.2, 0.34), redGlowMat);
    westStrip.rotation.x = -Math.PI / 2;
    westStrip.position.set(-7.6, 0.025, 2.5);
    group.add(westStrip);
    const eastStrip = new THREE3.Mesh(new THREE3.PlaneGeometry(8.2, 0.34), purpleGlowMat);
    eastStrip.rotation.x = -Math.PI / 2;
    eastStrip.position.set(7.6, 0.025, 2.5);
    group.add(eastStrip);
    const spawnPad = new THREE3.Mesh(
      new THREE3.RingGeometry(1.65, 1.95, 32),
      new THREE3.MeshBasicMaterial({ color: 15082543, side: THREE3.DoubleSide })
    );
    spawnPad.rotation.x = -Math.PI / 2;
    spawnPad.position.set(0, 0.028, 13.5);
    group.add(spawnPad);
    const wallMat = new THREE3.MeshStandardMaterial({
      color: 1712170,
      roughness: 0.55,
      metalness: 0.62,
      side: THREE3.BackSide
    });
    const outerWall = new THREE3.Mesh(new THREE3.CylinderGeometry(27.2, 27.2, 13.5, 48, 1, true), wallMat);
    outerWall.position.set(0, 6.75, 0);
    group.add(outerWall);
    const upperRedBand = new THREE3.Mesh(
      new THREE3.TorusGeometry(26.95, 0.12, 8, 64),
      new THREE3.MeshBasicMaterial({ color: 15082543 })
    );
    upperRedBand.rotation.x = Math.PI / 2;
    upperRedBand.position.y = 8.4;
    group.add(upperRedBand);
    const upperPurpleBand = new THREE3.Mesh(
      new THREE3.TorusGeometry(26.95, 0.1, 8, 64),
      new THREE3.MeshBasicMaterial({ color: 10178047 })
    );
    upperPurpleBand.rotation.x = Math.PI / 2;
    upperPurpleBand.position.y = 4.6;
    group.add(upperPurpleBand);
    const ribMat = new THREE3.MeshStandardMaterial({
      color: 2436152,
      roughness: 0.42,
      metalness: 0.72
    });
    for (let i = 0; i < 12; i++) {
      const ang = i / 12 * Math.PI * 2;
      const rx = Math.sin(ang) * 26.4;
      const rz = Math.cos(ang) * 26.4;
      const col = new THREE3.Mesh(new THREE3.BoxGeometry(1.1, 13.5, 1.3), ribMat);
      col.position.set(rx, 6.75, rz);
      col.rotation.y = ang;
      group.add(col);
      const beam = new THREE3.Mesh(new THREE3.BoxGeometry(0.65, 0.75, 19.5), ribMat);
      beam.position.set(Math.sin(ang) * 16.5, 13.1, Math.cos(ang) * 16.5);
      beam.rotation.y = ang;
      group.add(beam);
    }
    const ceilingRing = new THREE3.Mesh(
      new THREE3.TorusGeometry(8.5, 0.45, 10, 48),
      ribMat
    );
    ceilingRing.rotation.x = Math.PI / 2;
    ceilingRing.position.set(0, 13, LOBBY_CENTER_POS.z);
    group.add(ceilingRing);
    const ceilingPurpleGlow = new THREE3.Mesh(
      new THREE3.TorusGeometry(8.1, 0.11, 8, 48),
      new THREE3.MeshBasicMaterial({ color: 11032055 })
    );
    ceilingPurpleGlow.rotation.x = Math.PI / 2;
    ceilingPurpleGlow.position.set(0, 12.6, LOBBY_CENTER_POS.z);
    group.add(ceilingPurpleGlow);
    this.buildCenterpiece(group, LOBBY_CENTER_POS.x, LOBBY_CENTER_POS.z);
    this.addStationBooth(
      group,
      "EQUIPMENT",
      "EQUIPMENT SELECTION",
      "\u88C5\u5099\u9078\u629E / ANOMALY LOADOUT",
      -11.2,
      0,
      2.5,
      "#e6242f",
      15082543,
      Math.PI * 0.44
    );
    this.addStationBooth(
      group,
      "RESEARCH",
      "RESEARCH / AWAKENING",
      "\u7570\u5E38\u899A\u9192 / \u56F3\u9451 / \u5B9F\u7E3E / \u8A2D\u5B9A",
      11.2,
      0,
      2.5,
      "#b366ff",
      10178047,
      -Math.PI * 0.44
    );
    this.addCompactTerminal(
      group,
      "RESEARCH_LOG",
      "\u7570\u5E38\u7814\u7A76\u30ED\u30B0\u7AEF\u672B",
      "ANOMALY FUSION // \u878D\u5408\u8A18\u9332",
      -10.4,
      0,
      -5.4,
      "#c084fc",
      11032055,
      Math.PI * 0.34
    );
    this.addCompactTerminal(
      group,
      "SUPPORT",
      "\u88DC\u52A9\u88C5\u5099\u7AEF\u672B",
      "SUPPORT ANOMALY // \u88DC\u52A96\u7A2E",
      10.4,
      0,
      -5.4,
      "#38bdf8",
      3718648,
      -Math.PI * 0.34
    );
    this.addCompactTerminal(
      group,
      "RENTAL",
      "\u7570\u5E38\u7269\u54C1\u30EC\u30F3\u30BF\u30EB\u7AEF\u672B",
      "DAILY RENTAL // 1\u65E51\u7A2E\u30FB5\u5206\u9593",
      -9.6,
      0,
      9.6,
      "#fbbf24",
      16498468,
      Math.PI * 0.65
    );
    this.addCompactTerminal(
      group,
      "MASTERY",
      "\u30DE\u30B9\u30BF\u30EA\u30FC\u89E3\u6790\u7AEF\u672B",
      "MASTERY LV.100 // \u5831\u916C\u78BA\u8A8D",
      9.6,
      0,
      9.6,
      "#34d399",
      3462041,
      -Math.PI * 0.65
    );
    const monFrame = new THREE3.Mesh(
      new THREE3.BoxGeometry(8.2, 2, 0.32),
      new THREE3.MeshStandardMaterial({ color: 1448740, roughness: 0.35, metalness: 0.72 })
    );
    monFrame.position.set(0, 9.2, -19.6);
    group.add(monFrame);
    const monScreen = new THREE3.Mesh(
      new THREE3.BoxGeometry(7.7, 1.5, 0.08),
      new THREE3.MeshStandardMaterial({
        color: 15082543,
        emissive: 15082543,
        emissiveIntensity: 0.85,
        roughness: 0.2
      })
    );
    monScreen.position.set(0, 9.2, -19.4);
    group.add(monScreen);
    this.addPortal(group, "FREE_BATTLE", -4.2, 0, -19.2, 15082543, 0.18, true);
    this.addPortal(group, "TRAINING", 7.4, 0, -18.2, 4114687, -0.32, false);
    this.addPylon(group, pylonTemplate, -9.8, 0, -18.2, 1.2);
    this.addPylon(group, pylonTemplate, 2, 0, -19.4, 1.15);
    this.addPylon(group, pylonTemplate, 12.2, 0, -16.2, 1.1);
    const mapOrder = ["CONTAINMENT_FACILITY", "VOID_ISLANDS", "REVERSE_CITY"];
    mapOrder.forEach((mid, i) => {
      const mx = (i - 1) * 4.6;
      this.addMapPad(group, mid, mx, 0, -11.8);
    });
    const total = ANOMALIES.length;
    const halfCount = Math.ceil(total / 2);
    ANOMALIES.forEach((def, idx) => {
      const isWest = idx < halfCount;
      let deg;
      if (isWest) {
        const t = halfCount > 1 ? idx / (halfCount - 1) : 0.5;
        deg = -142 + (-22 - -142) * t;
      } else {
        const rightCount = total - halfCount;
        const rIdx = idx - halfCount;
        const t = rightCount > 1 ? rIdx / (rightCount - 1) : 0.5;
        deg = 22 + (142 - 22) * t;
      }
      const angRad = deg * Math.PI / 180;
      const podRadius = 21.8;
      const px = Math.sin(angRad) * podRadius;
      const pz = Math.cos(angRad) * podRadius;
      this.addPerimeterContainmentPod(group, def.id, def.risk, def.color, px, 0, pz, angRad + Math.PI, idx * 0.42);
    });
    this.builtMap = {
      id: "LOBBY",
      group,
      platforms,
      spawns: [new THREE3.Vector3(0, 1.5, 13.5)],
      voidY: -12,
      skyColor: 856088,
      fogColor: 922140,
      fogDensity: 6e-3,
      hiddenGoalPos: new THREE3.Vector3(0, -999, 0),
      gravityCycle: false
    };
    return this.builtMap;
  }
  buildCenterpiece(group, cx, cz) {
    const centerGroup = new THREE3.Group();
    centerGroup.position.set(cx, 0, cz);
    const metalMat = new THREE3.MeshStandardMaterial({
      color: 1975344,
      roughness: 0.35,
      metalness: 0.78
    });
    const purpleTrimMat = new THREE3.MeshStandardMaterial({
      color: 11032055,
      emissive: 10178047,
      emissiveIntensity: 1.5,
      roughness: 0.2
    });
    const base1 = new THREE3.Mesh(new THREE3.CylinderGeometry(3.2, 3.55, 0.45, 32), metalMat);
    base1.position.y = 0.225;
    base1.receiveShadow = true;
    base1.castShadow = true;
    centerGroup.add(base1);
    const base2 = new THREE3.Mesh(new THREE3.CylinderGeometry(2.65, 2.85, 0.55, 32), metalMat);
    base2.position.y = 0.72;
    centerGroup.add(base2);
    const baseGlowRing = new THREE3.Mesh(new THREE3.TorusGeometry(2.75, 0.08, 8, 40), purpleTrimMat);
    baseGlowRing.rotation.x = Math.PI / 2;
    baseGlowRing.position.y = 1.02;
    centerGroup.add(baseGlowRing);
    const topCap = new THREE3.Mesh(new THREE3.CylinderGeometry(2.9, 2.7, 0.75, 32), metalMat);
    topCap.position.y = 7.4;
    centerGroup.add(topCap);
    const topGlowRing = new THREE3.Mesh(new THREE3.TorusGeometry(2.75, 0.08, 8, 40), purpleTrimMat);
    topGlowRing.rotation.x = Math.PI / 2;
    topGlowRing.position.y = 7;
    centerGroup.add(topGlowRing);
    for (let i = 0; i < 4; i++) {
      const a = i / 4 * Math.PI * 2 + Math.PI / 4;
      const strut = new THREE3.Mesh(new THREE3.BoxGeometry(0.24, 6.4, 0.24), metalMat);
      strut.position.set(Math.cos(a) * 2.65, 4, Math.sin(a) * 2.65);
      centerGroup.add(strut);
    }
    const glassMat = new THREE3.MeshPhysicalMaterial({
      color: 14202110,
      emissive: 3871334,
      emissiveIntensity: 0.28,
      roughness: 0.08,
      metalness: 0.1,
      transparent: true,
      opacity: 0.22,
      side: THREE3.DoubleSide,
      depthWrite: false
    });
    const glassCyl = new THREE3.Mesh(new THREE3.CylinderGeometry(2.55, 2.55, 6, 32, 1, true), glassMat);
    glassCyl.position.y = 4;
    centerGroup.add(glassCyl);
    const crystalGroup = new THREE3.Group();
    crystalGroup.position.y = 4.1;
    const crystalMat = new THREE3.MeshStandardMaterial({
      color: 12616956,
      emissive: 9647082,
      emissiveIntensity: 1.9,
      roughness: 0.12,
      metalness: 0.3
    });
    const mainCrystal = new THREE3.Mesh(new THREE3.OctahedronGeometry(1.15, 0), crystalMat);
    mainCrystal.scale.set(0.82, 1.65, 0.82);
    crystalGroup.add(mainCrystal);
    const shardMat = new THREE3.MeshStandardMaterial({
      color: 15324671,
      emissive: 11032055,
      emissiveIntensity: 1.5,
      roughness: 0.15
    });
    for (let k = 0; k < 4; k++) {
      const a = k / 4 * Math.PI * 2;
      const shard = new THREE3.Mesh(new THREE3.OctahedronGeometry(0.32, 0), shardMat);
      shard.scale.set(0.65, 1.5, 0.65);
      shard.position.set(Math.cos(a) * 1.35, k % 2 === 0 ? 0.5 : -0.5, Math.sin(a) * 1.35);
      shard.rotation.z = 0.35;
      crystalGroup.add(shard);
    }
    centerGroup.add(crystalGroup);
    this.centerCrystal = crystalGroup;
    const ringMat = new THREE3.MeshBasicMaterial({ color: 14202110, transparent: true, opacity: 0.78 });
    this.centerOrbitRingA = new THREE3.Mesh(new THREE3.TorusGeometry(1.78, 0.045, 8, 36), ringMat);
    this.centerOrbitRingA.position.y = 4.1;
    this.centerOrbitRingA.rotation.x = 0.7;
    centerGroup.add(this.centerOrbitRingA);
    this.centerOrbitRingB = new THREE3.Mesh(new THREE3.TorusGeometry(1.48, 0.04, 8, 36), ringMat);
    this.centerOrbitRingB.position.y = 4.1;
    this.centerOrbitRingB.rotation.x = -0.8;
    this.centerOrbitRingB.rotation.y = 0.6;
    centerGroup.add(this.centerOrbitRingB);
    group.add(centerGroup);
  }
  addStationBooth(group, id, title, subtitle, x, y, z, accentHex, colorHex, rotY) {
    const booth = new THREE3.Group();
    booth.position.set(x, y, z);
    booth.rotation.y = rotY;
    const frameMat = new THREE3.MeshStandardMaterial({
      color: 1777964,
      roughness: 0.4,
      metalness: 0.72
    });
    const accentMat = new THREE3.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 1.45,
      roughness: 0.22
    });
    const deck = new THREE3.Mesh(new THREE3.BoxGeometry(5.2, 0.22, 3), frameMat);
    deck.position.y = 0.11;
    deck.receiveShadow = true;
    booth.add(deck);
    const backWall = new THREE3.Mesh(new THREE3.BoxGeometry(4.8, 3.6, 0.35), frameMat);
    backWall.position.set(0, 1.9, -1.25);
    backWall.castShadow = true;
    booth.add(backWall);
    const canopyTop = new THREE3.Mesh(new THREE3.BoxGeometry(5, 0.32, 2.2), frameMat);
    canopyTop.position.set(0, 3.7, -0.35);
    booth.add(canopyTop);
    const canopyGlow = new THREE3.Mesh(new THREE3.BoxGeometry(4.6, 0.12, 0.18), accentMat);
    canopyGlow.position.set(0, 3.55, 0.7);
    booth.add(canopyGlow);
    const desk = new THREE3.Mesh(new THREE3.BoxGeometry(3.2, 1.15, 0.95), frameMat);
    desk.position.set(0, 0.72, -0.35);
    desk.castShadow = true;
    booth.add(desk);
    const screen = new THREE3.Mesh(new THREE3.BoxGeometry(2.8, 1.1, 0.12), accentMat);
    screen.position.set(0, 1.95, -0.95);
    booth.add(screen);
    const holoMesh = new THREE3.Mesh(
      id === "EQUIPMENT" ? new THREE3.BoxGeometry(0.46, 0.46, 0.46) : new THREE3.OctahedronGeometry(0.42, 0),
      new THREE3.MeshBasicMaterial({ color: colorHex, wireframe: true })
    );
    holoMesh.position.set(0, 2.35, 0.1);
    booth.add(holoMesh);
    const floorRing = new THREE3.Mesh(
      new THREE3.RingGeometry(1.65, 1.9, 28),
      new THREE3.MeshBasicMaterial({ color: colorHex, side: THREE3.DoubleSide, transparent: true, opacity: 0.65 })
    );
    floorRing.rotation.x = -Math.PI / 2;
    floorRing.position.set(0, 0.04, 1.75);
    booth.add(floorRing);
    group.add(booth);
    const interactX = x + Math.sin(rotY) * 1.6;
    const interactZ = z + Math.cos(rotY) * 1.6;
    this.terminals.push({
      id,
      title,
      subtitle,
      x: interactX,
      y,
      z: interactZ,
      accentHex,
      holoMesh
    });
  }
  addCompactTerminal(group, id, title, subtitle, x, y, z, accentHex, colorHex, rotY) {
    const kiosk = new THREE3.Group();
    kiosk.position.set(x, y, z);
    kiosk.rotation.y = rotY;
    const frameMat = new THREE3.MeshStandardMaterial({
      color: 1777964,
      roughness: 0.4,
      metalness: 0.72
    });
    const accentMat = new THREE3.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 1.35,
      roughness: 0.22
    });
    const base = new THREE3.Mesh(new THREE3.BoxGeometry(2.6, 0.18, 1.8), frameMat);
    base.position.y = 0.09;
    kiosk.add(base);
    const pillar = new THREE3.Mesh(new THREE3.BoxGeometry(1.6, 1.25, 0.75), frameMat);
    pillar.position.set(0, 0.75, -0.2);
    pillar.castShadow = true;
    kiosk.add(pillar);
    const screen = new THREE3.Mesh(new THREE3.BoxGeometry(1.5, 0.75, 0.1), accentMat);
    screen.position.set(0, 1.65, -0.35);
    screen.rotation.x = -0.22;
    kiosk.add(screen);
    const holoMesh = new THREE3.Mesh(
      new THREE3.OctahedronGeometry(0.32, 0),
      new THREE3.MeshBasicMaterial({ color: colorHex, wireframe: true })
    );
    holoMesh.position.set(0, 2.35, 0.05);
    kiosk.add(holoMesh);
    const floorRing = new THREE3.Mesh(
      new THREE3.RingGeometry(1.25, 1.45, 24),
      new THREE3.MeshBasicMaterial({ color: colorHex, side: THREE3.DoubleSide, transparent: true, opacity: 0.58 })
    );
    floorRing.rotation.x = -Math.PI / 2;
    floorRing.position.set(0, 0.04, 1.05);
    kiosk.add(floorRing);
    group.add(kiosk);
    const interactX = x + Math.sin(rotY) * 1.1;
    const interactZ = z + Math.cos(rotY) * 1.1;
    this.terminals.push({
      id,
      title,
      subtitle,
      x: interactX,
      y,
      z: interactZ,
      accentHex,
      holoMesh
    });
  }
  addPylon(group, template, x, y, z, scale) {
    if (template) {
      const clone = template.clone(true);
      clone.position.set(x, y, z);
      clone.scale.setScalar(scale);
      clone.traverse((c) => {
        if (c.isMesh) {
          c.castShadow = true;
          c.receiveShadow = true;
        }
      });
      group.add(clone);
    } else {
      const m = new THREE3.Mesh(
        new THREE3.BoxGeometry(0.9 * scale, 3.2 * scale, 0.9 * scale),
        new THREE3.MeshStandardMaterial({ color: 2501686, roughness: 0.4, metalness: 0.65 })
      );
      m.position.set(x, y + 1.6 * scale, z);
      m.castShadow = true;
      group.add(m);
    }
  }
  addPortal(group, id, x, y, z, colorHex, rotY, isGrand) {
    const portalGroup = new THREE3.Group();
    portalGroup.position.set(x, y, z);
    portalGroup.rotation.y = rotY;
    const w = isGrand ? 5.6 : 4.2;
    const h = isGrand ? 6.2 : 5.2;
    const frameMat = new THREE3.MeshStandardMaterial({
      color: 1777706,
      roughness: 0.36,
      metalness: 0.76
    });
    const whiteTrimMat = new THREE3.MeshStandardMaterial({
      color: 15791352,
      emissive: 16777215,
      emissiveIntensity: 0.25,
      roughness: 0.3
    });
    const glowMat = new THREE3.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 1.65,
      roughness: 0.2
    });
    const leftPost = new THREE3.Mesh(new THREE3.BoxGeometry(0.85, h, 1.25), frameMat);
    leftPost.position.set(-w * 0.5, h * 0.5, 0);
    leftPost.castShadow = true;
    portalGroup.add(leftPost);
    const rightPost = new THREE3.Mesh(new THREE3.BoxGeometry(0.85, h, 1.25), frameMat);
    rightPost.position.set(w * 0.5, h * 0.5, 0);
    rightPost.castShadow = true;
    portalGroup.add(rightPost);
    const topLintel = new THREE3.Mesh(new THREE3.BoxGeometry(w + 1.4, 0.95, 1.4), frameMat);
    topLintel.position.set(0, h + 0.1, 0);
    topLintel.castShadow = true;
    portalGroup.add(topLintel);
    const whiteHeader = new THREE3.Mesh(new THREE3.BoxGeometry(w + 0.6, 0.22, 1.46), whiteTrimMat);
    whiteHeader.position.set(0, h + 0.45, 0);
    portalGroup.add(whiteHeader);
    const topAccent = new THREE3.Mesh(new THREE3.BoxGeometry(w + 0.4, 0.18, 1.46), glowMat);
    topAccent.position.set(0, h - 0.35, 0);
    portalGroup.add(topAccent);
    const swirlMesh = new THREE3.Mesh(
      new THREE3.PlaneGeometry(w - 0.85, h - 0.55),
      new THREE3.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.36,
        side: THREE3.DoubleSide,
        depthWrite: false
      })
    );
    swirlMesh.position.set(0, h * 0.47, 0);
    portalGroup.add(swirlMesh);
    const ringMesh = new THREE3.Mesh(
      new THREE3.TorusGeometry(isGrand ? 1.85 : 1.4, 0.09, 10, 32),
      new THREE3.MeshBasicMaterial({ color: 16777215 })
    );
    ringMesh.position.set(0, h * 0.48, 0.08);
    portalGroup.add(ringMesh);
    const padMesh = new THREE3.Mesh(
      new THREE3.CircleGeometry(isGrand ? 2.65 : 2.15, 28),
      new THREE3.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.36,
        side: THREE3.DoubleSide,
        depthWrite: false
      })
    );
    padMesh.rotation.x = -Math.PI / 2;
    padMesh.position.set(0, 0.03, 0.7);
    portalGroup.add(padMesh);
    group.add(portalGroup);
    this.portals.push({
      id,
      x,
      y,
      z,
      radius: isGrand ? 2.65 : 2.2,
      ringMesh,
      swirlMesh
    });
  }
  addMapPad(group, mapId, x, y, z) {
    const padMat = new THREE3.MeshStandardMaterial({
      color: 2107187,
      emissive: 1581100,
      emissiveIntensity: 0.5,
      roughness: 0.4,
      metalness: 0.55
    });
    const padMesh = new THREE3.Mesh(new THREE3.BoxGeometry(2.8, 0.16, 2.2), padMat);
    padMesh.position.set(x, y + 0.08, z);
    padMesh.receiveShadow = true;
    group.add(padMesh);
    const ringMesh = new THREE3.Mesh(
      new THREE3.RingGeometry(1.05, 1.24, 24),
      new THREE3.MeshBasicMaterial({
        color: 9082277,
        side: THREE3.DoubleSide
      })
    );
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.set(x, y + 0.18, z);
    group.add(ringMesh);
    this.mapPads.push({ mapId, x, y, z, padMesh, ringMesh });
  }
  createIconicArtifact(anomalyId, risk, colorHex) {
    const mat = new THREE3.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 0.95,
      roughness: 0.22,
      metalness: 0.38
    });
    if (anomalyId === "A-002") {
      const m = new THREE3.Mesh(new THREE3.CylinderGeometry(0.45, 0.45, 0.08, 8), mat);
      m.rotation.x = Math.PI / 2;
      return m;
    }
    if (anomalyId === "A-003") {
      const g = new THREE3.Group();
      g.add(new THREE3.Mesh(new THREE3.TorusGeometry(0.38, 0.06, 8, 20), mat));
      const hand = new THREE3.Mesh(new THREE3.BoxGeometry(0.06, 0.36, 0.06), mat);
      hand.position.y = 0.12;
      g.add(hand);
      return g;
    }
    if (anomalyId === "A-004") {
      const g = new THREE3.Group();
      const bulb = new THREE3.Mesh(new THREE3.SphereGeometry(0.38, 16, 12), mat);
      bulb.scale.set(0.92, 1.15, 0.92);
      bulb.position.y = 0.16;
      g.add(bulb);
      const str = new THREE3.Mesh(new THREE3.CylinderGeometry(0.02, 0.02, 0.48, 6), mat);
      str.position.y = -0.32;
      g.add(str);
      return g;
    }
    if (anomalyId === "A-005") {
      const g = new THREE3.Group();
      const box = new THREE3.Mesh(
        new THREE3.BoxGeometry(0.56, 0.24, 0.56),
        new THREE3.MeshStandardMaterial({ color: 2501428, roughness: 0.5 })
      );
      g.add(box);
      const btn = new THREE3.Mesh(new THREE3.CylinderGeometry(0.22, 0.24, 0.2, 16), mat);
      btn.position.y = 0.18;
      g.add(btn);
      return g;
    }
    if (anomalyId === "A-008") {
      return new THREE3.Mesh(
        new THREE3.BoxGeometry(0.56, 0.56, 0.56),
        new THREE3.MeshBasicMaterial({ color: colorHex, wireframe: true })
      );
    }
    if (anomalyId === "A-X06") {
      const k = buildRoaringKnifeMesh(false);
      k.rotation.z = 0.25;
      return k;
    }
    if (anomalyId === "A-021") {
      return buildDestinyDiceMesh(false, 1.15);
    }
    if (anomalyId === "A-X07") {
      const tub = buildBathtubMesh(40, false, false);
      tub.scale.setScalar(0.28);
      return tub;
    }
    let geo;
    if (risk === "STABLE") geo = new THREE3.BoxGeometry(0.5, 0.5, 0.5);
    else if (risk === "IRREGULAR") geo = new THREE3.OctahedronGeometry(0.4, 0);
    else if (risk === "UNSTABLE") geo = new THREE3.DodecahedronGeometry(0.38, 0);
    else if (risk === "CRITICAL") geo = new THREE3.TorusKnotGeometry(0.26, 0.08, 28, 6);
    else geo = new THREE3.IcosahedronGeometry(0.42, 0);
    return new THREE3.Mesh(geo, mat);
  }
  addPerimeterContainmentPod(group, anomalyId, risk, colorHex, x, y, z, facingYaw, phase) {
    const podGroup = new THREE3.Group();
    podGroup.position.set(x, y, z);
    podGroup.rotation.y = facingYaw;
    const pedMat = new THREE3.MeshStandardMaterial({
      color: 1975343,
      roughness: 0.42,
      metalness: 0.68
    });
    const base = new THREE3.Mesh(new THREE3.CylinderGeometry(1, 1.12, 0.9, 20), pedMat);
    base.position.y = 0.45;
    base.castShadow = true;
    base.receiveShadow = true;
    podGroup.add(base);
    const topCap = new THREE3.Mesh(new THREE3.CylinderGeometry(1.04, 0.96, 0.3, 20), pedMat);
    topCap.position.y = 3.55;
    podGroup.add(topCap);
    const trimMat = new THREE3.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 0.9,
      roughness: 0.28
    });
    const trimMesh = new THREE3.Mesh(new THREE3.TorusGeometry(1, 0.06, 8, 24), trimMat);
    trimMesh.rotation.x = Math.PI / 2;
    trimMesh.position.y = 0.92;
    podGroup.add(trimMesh);
    const glassCyl = new THREE3.Mesh(
      new THREE3.CylinderGeometry(0.88, 0.88, 2.5, 16, 1, true),
      new THREE3.MeshBasicMaterial({
        color: 14412542,
        transparent: true,
        opacity: 0.16,
        side: THREE3.DoubleSide,
        depthWrite: false
      })
    );
    glassCyl.position.y = 2.18;
    podGroup.add(glassCyl);
    const artifactMesh = this.createIconicArtifact(anomalyId, risk, colorHex);
    artifactMesh.position.set(0, 2.1, 0);
    podGroup.add(artifactMesh);
    const ringMesh = new THREE3.Mesh(
      new THREE3.RingGeometry(1.18, 1.38, 24),
      new THREE3.MeshBasicMaterial({
        color: colorHex,
        side: THREE3.DoubleSide,
        transparent: true,
        opacity: 0.34
      })
    );
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.y = 0.03;
    podGroup.add(ringMesh);
    group.add(podGroup);
    this.stands.push({
      anomalyId,
      x,
      y,
      z,
      artifactMesh,
      ringMesh,
      trimMesh,
      baseY: 2.1,
      phase
    });
  }
  update(dt, playerX, playerZ, save, selectedMapId) {
    this.elapsed += dt;
    if (this.standCooldown > 0) this.standCooldown = Math.max(0, this.standCooldown - dt);
    if (this.portalGraceTimer > 0) this.portalGraceTimer = Math.max(0, this.portalGraceTimer - dt);
    if (this.centerCrystal) {
      this.centerCrystal.rotation.y += dt * 0.85;
      this.centerCrystal.position.y = 4.1 + Math.sin(this.elapsed * 1.9) * 0.25;
    }
    if (this.centerOrbitRingA) {
      this.centerOrbitRingA.rotation.z += dt * 1.1;
      this.centerOrbitRingA.rotation.y += dt * 0.5;
    }
    if (this.centerOrbitRingB) {
      this.centerOrbitRingB.rotation.z -= dt * 1.35;
      this.centerOrbitRingB.rotation.x += dt * 0.4;
    }
    let triggeredPortal = null;
    for (const p of this.portals) {
      p.ringMesh.rotation.z += dt * (p.id === "FREE_BATTLE" ? 1.6 : -1.4);
      const swirlMat = p.swirlMesh.material;
      swirlMat.opacity = 0.28 + Math.sin(this.elapsed * 3.2) * 0.08;
      if (this.portalGraceTimer <= 0) {
        const dist = Math.hypot(playerX - p.x, playerZ - p.z);
        if (dist < p.radius) {
          triggeredPortal = p.id;
        }
      }
    }
    let steppedMapId = null;
    let touchingAnyMapPad = false;
    for (const mp of this.mapPads) {
      const isSelected = mp.mapId === selectedMapId;
      const padMat = mp.padMesh.material;
      const ringMat = mp.ringMesh.material;
      padMat.emissive.setHex(isSelected ? 15082543 : 1581100);
      padMat.emissiveIntensity = isSelected ? 0.95 : 0.35;
      ringMat.color.setHex(isSelected ? 16777215 : 6780298);
      const dist = Math.hypot(playerX - mp.x, playerZ - mp.z);
      if (dist < 1.35) {
        touchingAnyMapPad = true;
        if (this.lastMapPadId !== mp.mapId && mp.mapId !== selectedMapId) {
          steppedMapId = mp.mapId;
          this.lastMapPadId = mp.mapId;
        }
      }
    }
    if (!touchingAnyMapPad) this.lastMapPadId = null;
    let nearestTerminal = null;
    let nearestTermDist = 3.8;
    for (const tm of this.terminals) {
      tm.holoMesh.rotation.y += dt * 1.7;
      tm.holoMesh.rotation.x += dt * 0.8;
      tm.holoMesh.position.y = 2.35 + Math.sin(this.elapsed * 2.4) * 0.14;
      const dist = Math.hypot(playerX - tm.x, playerZ - tm.z);
      if (dist < nearestTermDist) {
        nearestTermDist = dist;
        nearestTerminal = tm;
      }
    }
    let nearestStand = null;
    let nearestStandDist = Infinity;
    let steppedStandId = null;
    let touchingAnyStand = false;
    for (const st of this.stands) {
      const def = ANOMALY_MAP[st.anomalyId];
      const unlocked = save.unlockedAnomalies.includes(st.anomalyId);
      const awakened = save.awakenedAnomalies.includes(st.anomalyId);
      const awkActive = awakened && Boolean(save.awakenedFormEnabled[st.anomalyId]);
      const equipped = save.equippedAnomaly === st.anomalyId;
      const awk = AWAKENING_MAP[st.anomalyId];
      const col = !unlocked ? 6044794 : awkActive && awk ? awk.auraColor : def?.color ?? 16777215;
      st.artifactMesh.rotation.y += dt * (equipped ? 2.4 : 1);
      st.artifactMesh.position.y = st.baseY + Math.sin(this.elapsed * 2.2 + st.phase) * 0.12;
      st.artifactMesh.scale.setScalar(equipped ? 1.22 : unlocked ? 1 : 0.72);
      const trimMat = st.trimMesh.material;
      trimMat.color.setHex(equipped ? 16777215 : col);
      trimMat.emissive.setHex(col);
      trimMat.emissiveIntensity = equipped ? 1.6 : unlocked ? 0.75 : 0.3;
      const ringMat = st.ringMesh.material;
      ringMat.color.setHex(equipped ? 16777215 : col);
      ringMat.opacity = equipped ? 0.9 : unlocked ? 0.35 : 0.18;
      const dist = Math.hypot(playerX - st.x, playerZ - st.z);
      if (dist < nearestStandDist) {
        nearestStandDist = dist;
        nearestStand = st;
      }
      if (dist < 2.15) {
        touchingAnyStand = true;
        if (this.standCooldown <= 0 && this.lastStandEquipId !== st.anomalyId) {
          steppedStandId = st.anomalyId;
          this.lastStandEquipId = st.anomalyId;
          this.standCooldown = 0.65;
        }
      }
    }
    if (!touchingAnyStand) this.lastStandEquipId = null;
    return {
      triggeredPortal,
      steppedStandId,
      steppedMapId,
      nearestStand,
      nearestStandDist,
      nearestTerminal
    };
  }
  getLabels(playerX, playerZ, save, selectedMapId) {
    const labels = [];
    for (const p of this.portals) {
      if (p.id === "FREE_BATTLE") {
        labels.push({
          x: p.x,
          y: 7,
          z: p.z,
          title: "ANOMALY BATTLE // \u51FA\u6483\u30B2\u30FC\u30C8",
          subtitle: `FREE BATTLE \u2014 ${MAP_INFO[selectedMapId].code}`,
          accent: "#e6242f",
          emphasis: "portal"
        });
      } else {
        labels.push({
          x: p.x,
          y: 6,
          z: p.z,
          title: "TRAINING // \u691C\u8A3C\u30B2\u30FC\u30C8",
          subtitle: "\u7570\u5E38\u7269\u54C1\u30FB\u707D\u5BB3\u30C6\u30B9\u30C8\u30E2\u30FC\u30C9",
          accent: "#3ec8ff",
          emphasis: "portal"
        });
      }
    }
    for (const mp of this.mapPads) {
      if (Math.hypot(playerX - mp.x, playerZ - mp.z) > 17.5) continue;
      const info = MAP_INFO[mp.mapId];
      const active = mp.mapId === selectedMapId;
      labels.push({
        x: mp.x,
        y: 1.5,
        z: mp.z,
        title: info.code.split("//")[1]?.trim() ?? info.name,
        subtitle: active ? "\u9078\u629E\u4E2D [SELECTED]" : "\u8E0F\u3093\u3067\u30DE\u30C3\u30D7\u5207\u66FF",
        accent: active ? "#e6242f" : "#9aa5b4",
        emphasis: "map",
        active
      });
    }
    labels.push({
      x: 0,
      y: 9.2,
      z: -19.2,
      title: "\u8CDE\u91D1\u9996\u30FB\u7570\u5E38\u707D\u5BB3\u30E2\u30CB\u30BF\u30FC",
      subtitle: `\u878D\u5408\u767A\u898B: ${save.discoveredFusions.length}/7 // \u88DC\u52A9: ${save.equippedSupport}`,
      accent: "#e6242f",
      emphasis: "portal"
    });
    for (const tm of this.terminals) {
      if (tm.id !== "EQUIPMENT" && tm.id !== "RESEARCH" && Math.hypot(playerX - tm.x, playerZ - tm.z) > 16.5) {
        continue;
      }
      labels.push({
        x: tm.x,
        y: tm.id === "EQUIPMENT" || tm.id === "RESEARCH" ? 4.15 : 3.25,
        z: tm.z,
        title: tm.title,
        subtitle: tm.subtitle,
        accent: tm.accentHex,
        emphasis: "terminal"
      });
    }
    for (const st of this.stands) {
      const dist = Math.hypot(playerX - st.x, playerZ - st.z);
      if (dist > 15) continue;
      const def = ANOMALY_MAP[st.anomalyId];
      if (!def) continue;
      const unlocked = save.unlockedAnomalies.includes(def.id);
      const awakened = save.awakenedAnomalies.includes(def.id);
      const awkActive = awakened && Boolean(save.awakenedFormEnabled[def.id]);
      const equipped = save.equippedAnomaly === def.id;
      const awk = AWAKENING_MAP[def.id];
      const isNear = dist < 5;
      const title = unlocked ? `${def.code} ${awkActive && awk ? `[\u899A\u9192] ${awk.awakenedName}` : def.name}` : `${def.code} UNKNOWN`;
      const subtitle = !unlocked ? "\u672A\u89E3\u653E (\u8FD1\u3065\u3044\u3066\u6761\u4EF6\u78BA\u8A8D)" : equipped ? "\u88C5\u5099\u4E2D [EQUIPPED]" : isNear ? `\u8FD1\u3065\u3044\u3066\u88C5\u5099 // ${def.abilityName}` : void 0;
      labels.push({
        x: st.x,
        y: 3.9,
        z: st.z,
        title,
        subtitle,
        accent: !unlocked ? "#b366ff" : equipped ? "#ffffff" : def.accentHex,
        emphasis: isNear ? "stand_near" : "stand_far",
        active: equipped
      });
    }
    return labels;
  }
};

// public/anomaly/src/combat.ts
var BOT_NAMES = [
  "CPU-\u88AB\u9A13\u4F5302",
  "CPU-\u7814\u7A76\u54E1K",
  "CPU-\u88AB\u9A13\u4F5304",
  "CPU-\u89B3\u6E2C\u54E1R",
  "CPU-\u88AB\u9A13\u4F5307",
  "CPU-\u8B66\u5099\u54E1M",
  "CPU-\u88AB\u9A13\u4F5309",
  "CPU-\u53CE\u5BB9\u54E1S",
  "CPU-\u88AB\u9A13\u4F5311",
  "CPU-\u89E3\u6790\u54E1T",
  "CPU-\u88AB\u9A13\u4F5313",
  "CPU-\u4FDD\u5B89\u54E1V",
  "CPU-\u88AB\u9A13\u4F5315",
  "CPU-\u4E3B\u4EFBZ",
  "CPU-\u88AB\u9A13\u4F5316"
];
var BattleSimulation = class {
  scene;
  vfx;
  audio;
  events;
  researcherTemplate = null;
  map = null;
  dynamicGroup = new THREE4.Group();
  fighters = [];
  voidWarden;
  projectiles = [];
  slashEffects = [];
  portals = [];
  zones = [];
  waterPuddles = [];
  bathtubs = [];
  telegraphs = [];
  tethers = [];
  chalkPlatforms = [];
  starBatchHits = /* @__PURE__ */ new Map();
  nextStarBatchId = 1;
  bossFightDeaths = 0;
  pendingBathChoice = null;
  relicMesh = null;
  relicActive = false;
  corruptionRiftMesh = null;
  corruptionRiftPos = null;
  mode = "FREE_BATTLE";
  simTime = 0;
  activeDisaster = null;
  disasterTimer = 0;
  nextDisasterCountdown = 26;
  absoluteZeroPulseTimer = 0;
  activeMiniEvent = null;
  miniEventTimer = 0;
  nextMiniEventCountdown = 18;
  miniEventObjects = [];
  globalGravity = new THREE4.Vector3(0, -24, 0);
  gravityShiftTimer = 14;
  gravityPhase = 0;
  playerButtonKillTimes = [];
  constructor(scene, vfx, audio, events) {
    this.scene = scene;
    this.vfx = vfx;
    this.audio = audio;
    this.events = events;
    this.scene.add(this.dynamicGroup);
    this.voidWarden = new VoidWardenBoss(this.scene, {
      onHitPlayer: (dmg, kb, dx, dy, dz) => {
        const p = this.getPlayer();
        if (p && p.alive) {
          this.applyHit(null, p, dmg, kb, dx, dy, dz, "A-X06", false);
        }
      },
      onFireVolley: (ox, oy, oz, dx, dy, dz) => {
        this.spawnBossProjectile(ox, oy, oz, dx, dy, dz, 19, 14, 15);
      },
      onVanishPlatforms: () => {
        if (!this.map) return;
        const wings = this.map.platforms.filter((pl) => pl.erasable);
        for (let i = 0; i < Math.min(2, wings.length); i++) {
          const pick = wings[Math.floor(Math.random() * wings.length)];
          pick.corruptedTimer = 5;
        }
      },
      onBossDefeated: () => {
        const p = this.getPlayer();
        const withKnife = p?.anomalyId === "A-X06";
        const deathless = this.bossFightDeaths === 0;
        this.events.onVoidWardenDefeated(withKnife, deathless);
      },
      onToast: (msg) => this.events.onToast(msg),
      onShockwaveVfx: (x, y, z, col, rad) => {
        this.vfx.spawnRing(x, y, z, col, 0.5, rad, 0.45);
        this.vfx.spawnBurst(x, y, z, col, 16, 10, 1.1, 0.4);
      },
      onShake: (intensity) => this.vfx.addShake(intensity)
    });
    const pGeo = new THREE4.OctahedronGeometry(0.42, 1);
    for (let i = 0; i < 96; i++) {
      const pMat = new THREE4.MeshStandardMaterial({
        color: 16777215,
        emissive: 15082543,
        emissiveIntensity: 1.4,
        roughness: 0.2
      });
      const mesh = new THREE4.Mesh(pGeo, pMat);
      mesh.visible = false;
      this.dynamicGroup.add(mesh);
      const diceModelNormal = buildDestinyDiceMesh(false, 0.95);
      diceModelNormal.visible = false;
      this.dynamicGroup.add(diceModelNormal);
      const diceModelAwk = buildDestinyDiceMesh(true, 1.05);
      diceModelAwk.visible = false;
      this.dynamicGroup.add(diceModelAwk);
      this.projectiles.push({
        active: false,
        ownerId: "",
        anomalyId: "A-001",
        x: 0,
        y: -999,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        damage: 10,
        knockback: 12,
        life: 0,
        traveled: 0,
        maxDist: 999,
        batchId: 0,
        wasInteracted: false,
        reflectCount: 0,
        portalCooldown: 0,
        diceSlowPct: 0,
        fusionChecked: false,
        bathTemp: 30,
        gravityBoosted: false,
        kind: "wave",
        mesh,
        diceModelNormal,
        diceModelAwk
      });
    }
  }
  setResearcherTemplate(obj) {
    this.researcherTemplate = obj;
  }
  clearArena() {
    this.onlineTargets.clear();
    for (const m of this.onlineProps.values()) {
      this.dynamicGroup.remove(m);
      m.geometry.dispose();
      m.material.dispose();
    }
    this.onlineProps.clear();
    for (const f of this.fighters) {
      this.dynamicGroup.remove(f.root);
    }
    this.fighters = [];
    for (const p of this.projectiles) {
      p.active = false;
      p.mesh.visible = false;
      p.diceModelNormal.visible = false;
      p.diceModelAwk.visible = false;
    }
    for (const sl of this.slashEffects) {
      this.dynamicGroup.remove(sl.mesh);
    }
    this.slashEffects = [];
    this.starBatchHits.clear();
    this.voidWarden.despawn();
    if (this.corruptionRiftMesh) {
      this.dynamicGroup.remove(this.corruptionRiftMesh);
      this.corruptionRiftMesh = null;
      this.corruptionRiftPos = null;
    }
    for (const pr of this.portals) {
      this.dynamicGroup.remove(pr.meshA);
      this.dynamicGroup.remove(pr.meshB);
    }
    this.portals = [];
    for (const z of this.zones) {
      this.dynamicGroup.remove(z.mesh);
    }
    this.zones = [];
    for (const wp of this.waterPuddles) {
      this.dynamicGroup.remove(wp.mesh);
    }
    this.waterPuddles = [];
    for (const bt of this.bathtubs) {
      this.dynamicGroup.remove(bt.mesh);
    }
    this.bathtubs = [];
    this.pendingBathChoice = null;
    for (const tf of this.telegraphs) {
      this.dynamicGroup.remove(tf.mesh);
    }
    this.telegraphs = [];
    for (const me of this.miniEventObjects) {
      this.dynamicGroup.remove(me.mesh);
    }
    this.miniEventObjects = [];
    this.activeMiniEvent = null;
    this.miniEventTimer = 0;
    for (const t of this.tethers) {
      this.dynamicGroup.remove(t.line);
    }
    this.tethers = [];
    for (const cp of this.chalkPlatforms) {
      if (cp.mesh) this.dynamicGroup.remove(cp.mesh);
    }
    this.chalkPlatforms = [];
    if (this.relicMesh) {
      this.dynamicGroup.remove(this.relicMesh);
      this.relicMesh = null;
      this.relicActive = false;
    }
    this.activeDisaster = null;
    this.disasterTimer = 0;
    this.globalGravity.set(0, -24, 0);
    this.gravityPhase = 0;
    this.gravityShiftTimer = 14;
  }
  startMatch(map, mode, playerAnomalyId, playerAwakened, maxPlayers, cpuFill, playerSupport = "NONE") {
    this.clearArena();
    this.map = map;
    this.mode = mode;
    this.simTime = 0;
    this.bossFightDeaths = 0;
    this.nextDisasterCountdown = mode === "FREE_BATTLE" ? 22 : 99999;
    this.nextMiniEventCountdown = mode === "FREE_BATTLE" ? 16 : 99999;
    this.playerButtonKillTimes = [];
    this.spawnFighter("player", "YOU // \u7814\u7A76\u54E101", true, playerAnomalyId, 0, {
      isAwakened: playerAwakened,
      support: playerSupport
    });
    if (mode === "BOSS_RIFT") {
      this.voidWarden.spawn();
      return;
    }
    const botCount = mode === "LOBBY" ? 0 : mode === "TRAINING" ? cpuFill ? 3 : 1 : cpuFill ? Math.max(0, Math.min(15, maxPlayers - 1)) : 0;
    const standardPool = ANOMALIES.filter((a) => !a.isHidden).map((a) => a.id);
    for (let i = 0; i < botCount; i++) {
      let aid = standardPool[(i * 3 + 1) % standardPool.length];
      if (i === 0) aid = "A-002";
      if (i === 1) aid = "A-012";
      if (i === 2) aid = "A-010";
      if (i === 3) aid = "A-021";
      this.spawnFighter(`bot_${i}`, BOT_NAMES[i % BOT_NAMES.length], false, aid, i + 1);
    }
  }
  buildFighterMesh(anomalyId, isPlayer, isBoss, isAwakened) {
    const root = new THREE4.Group();
    const def = ANOMALY_MAP[anomalyId] || ANOMALIES[0];
    const awk = AWAKENING_MAP[anomalyId];
    let head;
    let leftArm;
    let rightArm;
    let leftLeg;
    let rightLeg;
    if (this.researcherTemplate) {
      const model = this.researcherTemplate.clone(true);
      if (isBoss) model.scale.setScalar(1.45);
      model.traverse((obj) => {
        if (obj.isMesh) {
          const m = obj;
          m.castShadow = true;
          m.receiveShadow = true;
          if (m.name === "Visor" || m.name === "ChestCore") {
            const mat = m.material.clone();
            const c = isBoss ? 16711731 : isPlayer ? isAwakened && awk ? awk.auraColor : 15082543 : def.color;
            mat.color.setHex(c);
            mat.emissive.setHex(c);
            mat.emissiveIntensity = isAwakened ? 2.8 : isPlayer ? 2.2 : 1.5;
            m.material = mat;
          } else if (m.name === "Torso" && !isPlayer) {
            const mat = m.material.clone();
            mat.color.setHex(isBoss ? 1772304 : 7305093);
            m.material = mat;
          }
        }
        if (obj.name === "Head") head = obj;
        if (obj.name === "LeftArm") leftArm = obj;
        if (obj.name === "RightArm") rightArm = obj;
        if (obj.name === "LeftLeg") leftLeg = obj;
        if (obj.name === "RightLeg") rightLeg = obj;
      });
      root.add(model);
    } else {
      const fallback = new THREE4.Mesh(
        new THREE4.CapsuleGeometry(0.35, 1, 4, 8),
        new THREE4.MeshStandardMaterial({ color: isPlayer ? 15082543 : 8028816 })
      );
      fallback.position.y = 0.9;
      root.add(fallback);
    }
    const propMesh = new THREE4.Mesh(
      new THREE4.BoxGeometry(0.28, 0.28, 0.28),
      new THREE4.MeshStandardMaterial({
        color: def.color,
        emissive: def.color,
        emissiveIntensity: 0.7,
        roughness: 0.25
      })
    );
    const knifeNormalMesh = buildRoaringKnifeMesh(false);
    const knifeAwkMesh = buildRoaringKnifeMesh(true);
    knifeNormalMesh.rotation.x = Math.PI * 0.42;
    knifeAwkMesh.rotation.x = Math.PI * 0.42;
    const diceNormalMesh = buildDestinyDiceMesh(false, 0.72);
    const diceAwkMesh = buildDestinyDiceMesh(true, 0.78);
    const diceSpinMesh = new THREE4.Group();
    const spinD6 = buildDestinyDiceMesh(false, 1.3);
    spinD6.name = "SpinD6";
    const spinD100 = buildDestinyDiceMesh(true, 1.35);
    spinD100.name = "SpinD100";
    diceSpinMesh.add(spinD6, spinD100);
    diceSpinMesh.position.set(0, 2.45, 0);
    diceSpinMesh.visible = false;
    root.add(diceSpinMesh);
    if (rightArm) {
      propMesh.position.set(0, -0.52, 0.14);
      rightArm.add(propMesh);
      knifeNormalMesh.position.set(0, -0.52, 0.18);
      knifeAwkMesh.position.set(0, -0.52, 0.2);
      rightArm.add(knifeNormalMesh);
      rightArm.add(knifeAwkMesh);
      diceNormalMesh.position.set(0, -0.54, 0.18);
      diceAwkMesh.position.set(0, -0.54, 0.18);
      rightArm.add(diceNormalMesh);
      rightArm.add(diceAwkMesh);
    } else {
      propMesh.position.set(0.42, 1, 0.35);
      root.add(propMesh);
      knifeNormalMesh.position.set(0.42, 1, 0.42);
      knifeAwkMesh.position.set(0.42, 1, 0.45);
      root.add(knifeNormalMesh);
      root.add(knifeAwkMesh);
      diceNormalMesh.position.set(0.42, 1, 0.42);
      diceAwkMesh.position.set(0.42, 1, 0.42);
      root.add(diceNormalMesh);
      root.add(diceAwkMesh);
    }
    const isKnife = anomalyId === "A-X06";
    const isDice = anomalyId === "A-021";
    propMesh.visible = !isKnife && !isDice;
    knifeNormalMesh.visible = isKnife && !isAwakened;
    knifeAwkMesh.visible = isKnife && isAwakened;
    diceNormalMesh.visible = isDice && !isAwakened;
    diceAwkMesh.visible = isDice && isAwakened;
    const shieldMesh = new THREE4.Mesh(
      new THREE4.CylinderGeometry(1.15, 1.15, 1.9, 16, 1, true),
      new THREE4.MeshBasicMaterial({
        color: 9232639,
        transparent: true,
        opacity: 0.38,
        side: THREE4.DoubleSide,
        depthWrite: false
      })
    );
    shieldMesh.position.y = 1.05;
    shieldMesh.visible = false;
    root.add(shieldMesh);
    const umbrellaMesh = new THREE4.Mesh(
      new THREE4.ConeGeometry(1.25, 0.45, 12, 1, true),
      new THREE4.MeshBasicMaterial({
        color: 11196671,
        transparent: true,
        opacity: 0.42,
        side: THREE4.DoubleSide,
        depthWrite: false
      })
    );
    umbrellaMesh.position.y = 2.25;
    umbrellaMesh.visible = false;
    root.add(umbrellaMesh);
    const awakenedHalo = new THREE4.Group();
    const auraCol = awk?.auraColor ?? 16722488;
    const haloMat = new THREE4.MeshBasicMaterial({ color: auraCol, transparent: true, opacity: 0.88 });
    const ring = new THREE4.Mesh(new THREE4.TorusGeometry(0.95, 0.06, 8, 28), haloMat);
    ring.position.set(0, 1.35, -0.35);
    awakenedHalo.add(ring);
    const groundRing = new THREE4.Mesh(new THREE4.RingGeometry(0.7, 0.92, 24), new THREE4.MeshBasicMaterial({
      color: auraCol,
      side: THREE4.DoubleSide,
      transparent: true,
      opacity: 0.55,
      depthWrite: false
    }));
    groundRing.rotation.x = -Math.PI / 2;
    groundRing.position.y = 0.06;
    awakenedHalo.add(groundRing);
    const shardGeo = new THREE4.OctahedronGeometry(0.16, 0);
    for (let k = 0; k < 3; k++) {
      const shard = new THREE4.Mesh(shardGeo, haloMat);
      const a = k / 3 * Math.PI * 2;
      shard.position.set(Math.cos(a) * 0.95, 1.35, Math.sin(a) * 0.95);
      awakenedHalo.add(shard);
    }
    awakenedHalo.visible = isAwakened;
    root.add(awakenedHalo);
    return {
      root,
      head,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg,
      propMesh,
      knifeNormalMesh,
      knifeAwkMesh,
      diceNormalMesh,
      diceAwkMesh,
      diceSpinMesh,
      shieldMesh,
      umbrellaMesh,
      awakenedHalo
    };
  }
  updateAwakenedVisuals(f) {
    const def = ANOMALY_MAP[f.anomalyId] || ANOMALIES[0];
    const awk = AWAKENING_MAP[f.anomalyId];
    const col = f.isAwakened && awk ? awk.auraColor : def.color;
    const mat = f.propMesh.material;
    mat.color.setHex(col);
    mat.emissive.setHex(col);
    mat.emissiveIntensity = f.isAwakened ? 1.8 : 0.7;
    f.propMesh.scale.setScalar(f.isAwakened ? 1.38 : 1);
    const isKnife = f.anomalyId === "A-X06";
    const isDice = f.anomalyId === "A-021";
    f.propMesh.visible = !isKnife && !isDice;
    f.knifeNormalMesh.visible = isKnife && !f.isAwakened;
    f.knifeAwkMesh.visible = isKnife && f.isAwakened;
    f.diceNormalMesh.visible = isDice && !f.isAwakened;
    f.diceAwkMesh.visible = isDice && f.isAwakened;
    f.awakenedHalo.visible = f.isAwakened;
    f.awakenedHalo.traverse((obj) => {
      const m = obj;
      if (m.isMesh && m.material && "color" in m.material) {
        m.material.color.setHex(col);
      }
    });
  }
  spawnFighter(id, name, isPlayer, anomalyId, spawnIdx, opts) {
    const sp = opts?.pos ? opts.pos.clone() : this.map ? this.map.spawns[spawnIdx % this.map.spawns.length].clone() : new THREE4.Vector3(0, 2, 0);
    const isAwk = opts?.isAwakened ?? false;
    const rig = this.buildFighterMesh(anomalyId, isPlayer, opts?.isBoss ?? false, isAwk);
    rig.root.position.copy(sp);
    this.dynamicGroup.add(rig.root);
    const fighter = {
      id,
      name,
      isPlayer,
      isClone: opts?.isClone ?? false,
      isBoss: opts?.isBoss ?? false,
      ownerId: opts?.ownerId,
      cloneLife: opts?.isClone ? 12 : 0,
      anomalyId,
      originalAnomalyId: anomalyId,
      copiedAnomalyId: null,
      isAwakened: isAwk,
      equippedSupport: opts?.support ?? "NONE",
      supportParachuteCd: 0,
      supportSafetyCd: 0,
      x: sp.x,
      y: sp.y,
      z: sp.z,
      vx: 0,
      vy: 0,
      vz: 0,
      yaw: isPlayer ? Math.PI : Math.random() * Math.PI * 2,
      grounded: false,
      hp: opts?.isBoss ? 220 : opts?.isClone ? 55 : 100,
      maxHp: opts?.isBoss ? 220 : opts?.isClone ? 55 : 100,
      damageTaken: 0,
      kills: 0,
      deaths: 0,
      streakKills: 0,
      bountyStreak: 0,
      lowHpKills: 0,
      alive: true,
      respawnTimer: 0,
      lastHitBy: null,
      lastHitTime: -99,
      lastHitAnomaly: null,
      lastHitByButton: false,
      lastHitTag: "normal",
      recentVictimKills: /* @__PURE__ */ new Map(),
      attackCd: 0,
      abilityCd: 0,
      qCd: 0,
      dashCd: 0,
      dashTimer: 0,
      airDashUsed: false,
      ledgeGrabTimer: 0,
      ledgeGrabPos: null,
      consecutiveLedgeGrabs: 0,
      ledgeCooldown: 0,
      knockbackTimer: 0,
      ukemiWindow: 0,
      attackAnim: 0,
      walkPhase: 0,
      invulnTimer: 1,
      starShotTimer: 0,
      diceSpinAnim: 0,
      lastDiceRoll: null,
      lastDiceRollLabel: "",
      lastDiceRollTime: -99,
      lastDiceWasAwakened: false,
      diceConsecSix: 0,
      diceOneHurtTime: -99,
      diceBetQUses: 0,
      diceBetKills: 0,
      slowStrength: 0,
      slowTimer: 0,
      slowSourceId: null,
      slowFromDice30: false,
      atkBuffMult: 1,
      atkBuffTimer: 0,
      spdBuffMult: 1,
      spdBuffTimer: 0,
      atkSpdBuffMult: 1,
      atkSpdBuffTimer: 0,
      dmgReduceMult: 1,
      dmgReduceTimer: 0,
      sealTimer: 0,
      infectedTimer: 0,
      isResearchTarget: false,
      resistances: {
        slow: { stacks: 0, resetTimer: 0 },
        freeze: { stacks: 0, resetTimer: 0 },
        invert: { stacks: 0, resetTimer: 0 },
        warp: { stacks: 0, resetTimer: 0 },
        seal: { stacks: 0, resetTimer: 0 }
      },
      reflectTimer: 0,
      reflectMulti: false,
      zeroGTimer: 0,
      phaseOutTimer: 0,
      phaseSafeTimer: 0,
      umbrellaTimer: 0,
      invertControlTimer: 0,
      dollFreezeRatio: 0,
      dollFlashTimer: 0,
      magnetRepelNext: false,
      superKnockbackReady: false,
      bookmarkPos: null,
      bookmarkTimer: 0,
      pullSources: /* @__PURE__ */ new Map(),
      history: [],
      aiDecisionTimer: 0.4 + Math.random() * 0.6,
      aiTargetId: null,
      aiStrafeDir: Math.random() < 0.5 ? 1 : -1,
      ...rig
    };
    this.fighters.push(fighter);
    return fighter;
  }
  addOnlineFighter(id, name, anomalyId, awakened, slot, human = true, support = "NONE") {
    const existing = this.fighters.find((f) => f.id === id);
    return existing ?? this.spawnFighter(id, name, human, anomalyId, slot, { isAwakened: awakened, support });
  }
  removeOnlineFighter(id) {
    const f = this.fighters.find((f2) => f2.id === id);
    if (!f) return;
    this.dynamicGroup.remove(f.root);
    this.fighters = this.fighters.filter((other) => other.id !== id);
  }
  onlineSnapshot() {
    return {
      fighters: this.fighters.map((f) => ({
        id: f.id,
        name: f.name,
        anomalyId: f.anomalyId,
        isAwakened: f.isAwakened,
        isClone: f.isClone,
        isBoss: f.isBoss,
        x: f.x,
        y: f.y,
        z: f.z,
        yaw: f.yaw,
        vx: f.vx,
        vy: f.vy,
        vz: f.vz,
        grounded: f.grounded,
        hp: f.hp,
        maxHp: f.maxHp,
        damageTaken: f.damageTaken,
        kills: f.kills,
        deaths: f.deaths,
        streakKills: f.streakKills,
        bountyStreak: f.bountyStreak,
        alive: f.alive,
        abilityCd: f.abilityCd,
        qCd: f.qCd,
        dashCd: f.dashCd,
        starShotTimer: f.starShotTimer,
        attackAnim: f.attackAnim,
        walkPhase: f.walkPhase,
        reflectTimer: f.reflectTimer,
        umbrellaTimer: f.umbrellaTimer,
        phaseOutTimer: f.phaseOutTimer,
        slowTimer: f.slowTimer,
        slowStrength: f.slowStrength,
        lastDiceRoll: f.lastDiceRoll,
        lastDiceRollLabel: f.lastDiceRollLabel,
        lastDiceRollTime: f.lastDiceRollTime,
        lastDiceWasAwakened: f.lastDiceWasAwakened,
        atkBuffTimer: f.atkBuffTimer,
        atkBuffMult: f.atkBuffMult,
        spdBuffTimer: f.spdBuffTimer,
        spdBuffMult: f.spdBuffMult,
        atkSpdBuffTimer: f.atkSpdBuffTimer,
        atkSpdBuffMult: f.atkSpdBuffMult,
        dmgReduceTimer: f.dmgReduceTimer,
        dmgReduceMult: f.dmgReduceMult
      })),
      projectiles: this.projectiles.flatMap((p, i) => p.active ? [{ i, x: p.x, y: p.y, z: p.z, kind: p.kind, color: p.mesh.material.color.getHex() }] : []),
      platforms: this.map?.platforms.map((p) => ({ id: p.id, visible: p.erasedTimer <= 0 && p.corruptedTimer <= 0 })) ?? [],
      props: [
        ...this.zones.map((p, i) => ({ id: "zone" + i, x: p.x, y: p.y, z: p.z, r: p.radius, color: p.kind === "ice" ? 10214655 : 10178047 })),
        ...this.waterPuddles.map((p, i) => ({ id: "water" + i, x: p.x, y: p.y, z: p.z, r: p.radius, color: 4963583 })),
        ...this.bathtubs.map((p, i) => ({ id: "bath" + i, x: p.x, y: p.y, z: p.z, r: p.radius, color: 15727103 })),
        ...this.chalkPlatforms.filter((p) => p.erasedTimer <= 0).map((p, i) => ({ id: "chalk" + i, x: p.x, y: p.y, z: p.z, r: p.w / 2, color: 16777215, box: [p.w, p.h, p.d] })),
        ...this.portals.flatMap((p, i) => [{ id: "portalA" + i, x: p.a.x, y: p.a.y, z: p.a.z, r: 1.3, color: 4373503 }, { id: "portalB" + i, x: p.b.x, y: p.b.y, z: p.b.z, r: 1.3, color: 16746564 }])
      ],
      activeDisaster: this.activeDisaster,
      disasterTimer: this.disasterTimer,
      activeMiniEvent: this.activeMiniEvent,
      simTime: this.simTime
    };
  }
  onlineTargets = /* @__PURE__ */ new Map();
  onlineProps = /* @__PURE__ */ new Map();
  applyOnlineSnapshot(s, localId) {
    this.simTime = s.simTime;
    this.activeDisaster = s.activeDisaster;
    this.disasterTimer = s.disasterTimer;
    this.activeMiniEvent = s.activeMiniEvent;
    const ids = new Set(s.fighters.map((f) => f.id));
    for (const f of [...this.fighters]) if (!ids.has(f.id)) this.removeOnlineFighter(f.id);
    for (const row of s.fighters) {
      let f = this.fighters.find((f2) => f2.id === row.id);
      const fresh = !f;
      if (!f) f = this.spawnFighter(row.id, row.name, row.id === localId, row.anomalyId, 0, { isClone: row.isClone, isBoss: row.isBoss, isAwakened: row.isAwakened });
      const wasAlive = f.alive, changed = f.anomalyId !== row.anomalyId || f.isAwakened !== row.isAwakened;
      const old = { x: f.x, y: f.y, z: f.z, yaw: f.yaw };
      Object.assign(f, row, { isPlayer: row.id === localId });
      if (changed) this.updateAwakenedVisuals(f);
      this.onlineTargets.set(f.id, { x: row.x, y: row.y, z: row.z, yaw: row.yaw });
      if (!fresh && wasAlive && row.alive && Math.hypot(old.x - row.x, old.y - row.y, old.z - row.z) < 8) Object.assign(f, old);
      f.root.visible = f.alive;
      f.shieldMesh.visible = f.reflectTimer > 0;
      f.umbrellaMesh.visible = f.umbrellaTimer > 0;
    }
    for (const id of this.onlineTargets.keys()) if (!ids.has(id)) this.onlineTargets.delete(id);
    for (const p of this.projectiles) {
      p.active = false;
      p.mesh.visible = false;
      p.diceModelNormal.visible = false;
      p.diceModelAwk.visible = false;
    }
    for (const row of s.projectiles) {
      const p = this.projectiles[row.i];
      if (!p) continue;
      p.active = true;
      p.x = row.x;
      p.y = row.y;
      p.z = row.z;
      p.kind = row.kind;
      const mesh = row.kind === "dice_normal" ? p.diceModelNormal : row.kind === "dice_awk" ? p.diceModelAwk : p.mesh;
      mesh.visible = true;
      mesh.position.set(row.x, row.y, row.z);
      p.mesh.material.color.setHex(row.color);
    }
    for (const row of s.platforms) {
      const p = this.map?.platforms.find((p2) => p2.id === row.id);
      if (p?.mesh) p.mesh.visible = row.visible;
    }
    const propIds = /* @__PURE__ */ new Set();
    for (const row of s.props ?? []) {
      propIds.add(row.id);
      let m = this.onlineProps.get(row.id);
      if (!m) {
        m = new THREE4.Mesh(row.box ? new THREE4.BoxGeometry(...row.box) : new THREE4.RingGeometry(0.7, 1, 32), new THREE4.MeshBasicMaterial({ color: row.color, side: THREE4.DoubleSide, transparent: true, opacity: 0.65 }));
        if (!row.box) m.rotation.x = -Math.PI / 2;
        this.dynamicGroup.add(m);
        this.onlineProps.set(row.id, m);
      }
      m.position.set(row.x, row.y + (row.box ? 0 : 0.1), row.z);
      m.scale.setScalar(row.box ? 1 : row.r);
    }
    for (const [id, m] of this.onlineProps) if (!propIds.has(id)) {
      this.dynamicGroup.remove(m);
      m.geometry.dispose();
      m.material.dispose();
      this.onlineProps.delete(id);
    }
  }
  interpolateOnline(dt) {
    const a = 1 - Math.exp(-dt * 22);
    for (const f of this.fighters) {
      const t = this.onlineTargets.get(f.id);
      if (!t) continue;
      f.x += (t.x - f.x) * a;
      f.y += (t.y - f.y) * a;
      f.z += (t.z - f.z) * a;
      f.yaw += Math.atan2(Math.sin(t.yaw - f.yaw), Math.cos(t.yaw - f.yaw)) * a;
      f.root.position.set(f.x, f.y, f.z);
      f.root.rotation.y = f.yaw;
      const swing = Math.sin(f.walkPhase) * 0.55;
      if (f.leftLeg) f.leftLeg.rotation.x = swing;
      if (f.rightLeg) f.rightLeg.rotation.x = -swing;
      if (f.leftArm) f.leftArm.rotation.x = -swing * 0.7;
      if (f.rightArm) f.rightArm.rotation.x = f.attackAnim > 0 ? -Math.sin(f.attackAnim / 0.22 * Math.PI) * 1.9 : swing * 0.7;
    }
  }
  getPlayer() {
    return this.fighters.find((f) => f.isPlayer);
  }
  teleportPlayer(x, y, z) {
    const p = this.getPlayer();
    if (!p) return;
    p.x = x;
    p.y = y;
    p.z = z;
    p.vx = 0;
    p.vy = 0;
    p.vz = 0;
    p.root.position.set(x, y, z);
  }
  setPlayerAnomaly(anomalyId, isAwakened) {
    const p = this.getPlayer();
    if (!p || !ANOMALY_MAP[anomalyId]) return;
    p.anomalyId = anomalyId;
    p.originalAnomalyId = anomalyId;
    p.isAwakened = isAwakened;
    p.abilityCd = 0;
    p.qCd = 0;
    p.superKnockbackReady = false;
    p.bookmarkPos = null;
    this.updateAwakenedVisuals(p);
  }
  setPlayerSupport(supportId) {
    const p = this.getPlayer();
    if (!p) return;
    p.equippedSupport = supportId;
  }
  getDiceHudStatus() {
    const p = this.getPlayer();
    if (!p || p.anomalyId !== "A-021") return null;
    const buffs = [];
    if (p.atkBuffTimer > 0.05) {
      buffs.push({
        label: `\u653B\u6483\u529B ${Math.round(p.atkBuffMult * 100)}%`,
        remaining: p.atkBuffTimer,
        positive: true
      });
    }
    if (p.spdBuffTimer > 0.05) {
      buffs.push({
        label: `\u79FB\u52D5\u901F\u5EA6 +${Math.round((p.spdBuffMult - 1) * 100)}%`,
        remaining: p.spdBuffTimer,
        positive: true
      });
    }
    if (p.atkSpdBuffTimer > 0.05) {
      buffs.push({
        label: `\u653B\u6483\u901F\u5EA6 +${Math.round((p.atkSpdBuffMult - 1) * 100)}%`,
        remaining: p.atkSpdBuffTimer,
        positive: true
      });
    }
    if (p.dmgReduceTimer > 0.05) {
      buffs.push({
        label: `\u88AB\u30C0\u30E1 -${Math.round((1 - p.dmgReduceMult) * 100)}%`,
        remaining: p.dmgReduceTimer,
        positive: true
      });
    }
    if (p.slowTimer > 0.05) {
      buffs.push({
        label: `\u920D\u8DB3 -${Math.round(p.slowStrength * 100)}%`,
        remaining: p.slowTimer,
        positive: false
      });
    }
    return {
      form: p.isAwakened ? "1D100" : "1D6",
      lastRoll: p.lastDiceRoll,
      lastRollLabel: p.lastDiceRollLabel,
      buffs,
      qCd: p.qCd,
      eCd: p.abilityCd
    };
  }
  getBathChoiceState() {
    if (!this.pendingBathChoice || !this.pendingBathChoice.active) return null;
    return {
      active: true,
      tempA: this.pendingBathChoice.tempA,
      tempB: this.pendingBathChoice.tempB,
      remaining: this.pendingBathChoice.remaining
    };
  }
  triggerAwakeningSequence(anomalyId) {
    const p = this.getPlayer();
    if (!p) return;
    if (p.anomalyId === anomalyId) {
      p.isAwakened = true;
      p.abilityCd = 0;
      p.qCd = 0;
      p.starShotTimer = 0;
      p.invulnTimer = Math.max(p.invulnTimer, anomalyId === "A-X06" ? 4 : 3.5);
      this.updateAwakenedVisuals(p);
    }
    const awk = AWAKENING_MAP[anomalyId];
    const col = awk?.auraColor ?? 16722488;
    this.vfx.triggerSlowMo(anomalyId === "A-X06" ? 2.1 : 1.8);
    this.vfx.addShake(anomalyId === "A-X06" ? 1.1 : 0.9);
    if (anomalyId === "A-X06") {
      this.vfx.spawnRing(p.x, p.y + 0.4, p.z, 657936, 0.8, 15, 0.85);
      this.vfx.spawnRing(p.x, p.y + 1.1, p.z, 16777215, 0.4, 13.5, 0.72);
      this.vfx.spawnRing(p.x, p.y + 1.8, p.z, 14202110, 0.3, 10.5, 0.62);
      this.vfx.spawnBurst(p.x, p.y + 1.3, p.z, 16777215, 48, 16, 1.5, 0.95);
      this.vfx.spawnBurst(p.x, p.y + 1, p.z, 1118488, 24, 10, 1.3, 0.8);
      this.spawnSlashEffect(p.x, p.y + 1.3, p.z, p.yaw, 5.2, 4.2, true);
    } else {
      this.vfx.spawnBurst(p.x, p.y + 1.2, p.z, col, 40, 14, 1.4, 0.85);
      this.vfx.spawnRing(p.x, p.y + 0.5, p.z, col, 0.6, 13, 0.7);
      this.vfx.spawnRing(p.x, p.y + 1.4, p.z, 16777215, 0.4, 9.5, 0.55);
    }
  }
  getScoreboard() {
    return this.fighters.filter((f) => !f.isClone).map((f) => ({
      id: f.id,
      name: f.name,
      isPlayer: f.isPlayer,
      isClone: f.isClone,
      isBoss: f.isBoss,
      anomalyId: f.anomalyId,
      isAwakened: f.isAwakened,
      hp: Math.max(0, Math.round(f.hp)),
      maxHp: f.maxHp,
      damageTaken: Math.round(f.damageTaken),
      kills: f.kills,
      deaths: f.deaths,
      streakKills: f.streakKills,
      bountyRank: getBountyTier(f.bountyStreak)?.rank ?? null,
      alive: f.alive,
      x: f.x,
      y: f.y,
      z: f.z
    })).sort((a, b) => b.kills - a.kills || a.deaths - b.deaths);
  }
  triggerDisaster(id) {
    if (this.activeDisaster) this.endDisaster();
    this.activeDisaster = id;
    const def = DISASTERS.find((d) => d.id === id) || DISASTERS[0];
    this.disasterTimer = def.duration;
    this.audio.playSiren();
    this.vfx.addShake(0.65);
    this.events.onDisasterStart(id);
    if (id === "CONTAINMENT_BREACH") {
      this.spawnFighter("breach_boss", "BREACH-ENTITY // \u66B4\u8D70\u4F53", false, "A-013", 0, {
        isBoss: true,
        pos: new THREE4.Vector3(0, 6, 0)
      });
    } else if (id === "ABILITY_ERROR") {
      const pool = ANOMALIES.filter((a) => !a.isHidden).map((a) => a.id);
      for (const f of this.fighters) {
        if (!f.isClone) {
          f.originalAnomalyId = f.anomalyId;
          f.anomalyId = pool[Math.floor(Math.random() * pool.length)];
        }
      }
    } else if (id === "WORLD_CORRUPTION" && this.map) {
      const erasable = this.map.platforms.filter((p) => p.erasable);
      let firstVanished = null;
      for (let i = 0; i < Math.min(3, erasable.length); i++) {
        const pick = erasable[Math.floor(Math.random() * erasable.length)];
        pick.corruptedTimer = def.duration;
        if (!firstVanished) firstVanished = pick;
      }
      if (firstVanished) {
        const riftGroup = new THREE4.Group();
        const ring = new THREE4.Mesh(
          new THREE4.TorusGeometry(2.1, 0.16, 10, 32),
          new THREE4.MeshBasicMaterial({ color: 11032055 })
        );
        const core = new THREE4.Mesh(
          new THREE4.CircleGeometry(1.95, 24),
          new THREE4.MeshBasicMaterial({
            color: 525074,
            transparent: true,
            opacity: 0.85,
            side: THREE4.DoubleSide
          })
        );
        riftGroup.add(ring);
        riftGroup.add(core);
        riftGroup.position.set(firstVanished.x, firstVanished.y + 2.2, firstVanished.z);
        this.dynamicGroup.add(riftGroup);
        this.corruptionRiftMesh = riftGroup;
        this.corruptionRiftPos = riftGroup.position.clone();
      }
    } else if (id === "UNKNOWN_CONTACT") {
      if (!this.relicMesh) {
        this.relicMesh = new THREE4.Mesh(
          new THREE4.IcosahedronGeometry(0.9, 0),
          new THREE4.MeshStandardMaterial({
            color: 16711765,
            emissive: 16711765,
            emissiveIntensity: 1.8,
            roughness: 0.15
          })
        );
        this.dynamicGroup.add(this.relicMesh);
      }
      this.relicMesh.position.set(0, 2.2, 0);
      this.relicMesh.visible = true;
      this.relicActive = true;
    } else if (id === "ANOMALY_ECLIPSE") {
      this.vfx.spawnRing(0, 12, 0, 8266446, 1, 26, 0.8);
    } else if (id === "ABSOLUTE_ZERO") {
      this.absoluteZeroPulseTimer = 3;
      this.vfx.spawnRing(0, 0.5, 0, 6809849, 1, 24, 0.7);
    } else if (id === "ABILITY_INFECTION") {
      const bots = this.fighters.filter((f) => !f.isPlayer && f.alive && !f.isClone);
      if (bots.length > 0) {
        const carrier = bots[Math.floor(Math.random() * bots.length)];
        carrier.infectedTimer = def.duration;
        this.vfx.spawnRing(carrier.x, carrier.y + 1, carrier.z, 2278750, 0.4, 5, 0.4);
      }
    }
  }
  endDisaster() {
    if (!this.activeDisaster) return;
    if (this.activeDisaster === "ABILITY_ERROR") {
      for (const f of this.fighters) {
        if (!f.isClone && f.originalAnomalyId) {
          f.anomalyId = f.originalAnomalyId;
        }
      }
    } else if (this.activeDisaster === "CONTAINMENT_BREACH") {
      const idx = this.fighters.findIndex((f) => f.isBoss && f.id === "breach_boss");
      if (idx >= 0) {
        this.dynamicGroup.remove(this.fighters[idx].root);
        this.fighters.splice(idx, 1);
      }
    } else if (this.activeDisaster === "WORLD_CORRUPTION" && this.corruptionRiftMesh) {
      this.dynamicGroup.remove(this.corruptionRiftMesh);
      this.corruptionRiftMesh = null;
      this.corruptionRiftPos = null;
    } else if (this.activeDisaster === "UNKNOWN_CONTACT" && this.relicMesh) {
      this.relicMesh.visible = false;
      this.relicActive = false;
    } else if (this.activeDisaster === "ABILITY_INFECTION") {
      for (const f of this.fighters) {
        f.infectedTimer = 0;
        f.sealTimer = 0;
      }
    }
    this.activeDisaster = null;
    this.disasterTimer = 0;
    this.events.onDisasterEnd();
  }
  triggerMiniEvent(id) {
    if (this.activeMiniEvent) this.endMiniEvent();
    this.activeMiniEvent = id;
    const def = MINI_EVENTS.find((m) => m.id === id) || MINI_EVENTS[0];
    this.miniEventTimer = def.duration;
    this.events.onMiniEventStart(id);
    this.events.onToast(`\u30DF\u30CB\u30A4\u30D9\u30F3\u30C8\u767A\u751F // ${def.name}: ${def.desc}`);
    if (id === "ANOMALY_DROP") {
      const mesh = new THREE4.Mesh(
        new THREE4.BoxGeometry(1.1, 1.1, 1.1),
        new THREE4.MeshStandardMaterial({ color: 16498468, emissive: 16096779, emissiveIntensity: 1.3 })
      );
      const x = (Math.random() - 0.5) * 14;
      const z = (Math.random() - 0.5) * 14;
      mesh.position.set(x, 1.4, z);
      this.dynamicGroup.add(mesh);
      this.miniEventObjects.push({ kind: "drop", x, y: 1.4, z, mesh });
    } else if (id === "CRYSTAL_RACE") {
      for (let i = 0; i < 3; i++) {
        const ang = i / 3 * Math.PI * 2 + Math.random();
        const x = Math.cos(ang) * 9.5;
        const z = Math.sin(ang) * 9.5;
        const mesh = new THREE4.Mesh(
          new THREE4.OctahedronGeometry(0.65, 0),
          new THREE4.MeshStandardMaterial({ color: 3718648, emissive: 959977, emissiveIntensity: 1.6 })
        );
        mesh.position.set(x, 1.6, z);
        this.dynamicGroup.add(mesh);
        this.miniEventObjects.push({ kind: "crystal", x, y: 1.6, z, mesh });
      }
    } else if (id === "EMERGENCY_BOSS") {
      this.spawnFighter("mini_boss", "ALPHA-BREACH // \u7DCA\u6025\u500B\u4F53", false, "A-020", 0, {
        isBoss: true,
        pos: new THREE4.Vector3(0, 5, 0)
      });
    } else if (id === "ANOMALY_SPACE") {
      const mesh = new THREE4.Mesh(
        new THREE4.TorusGeometry(1.6, 0.14, 10, 28),
        new THREE4.MeshBasicMaterial({ color: 12616956 })
      );
      const x = (Math.random() - 0.5) * 12;
      const z = (Math.random() - 0.5) * 12;
      mesh.position.set(x, 2.2, z);
      this.dynamicGroup.add(mesh);
      this.miniEventObjects.push({ kind: "space", x, y: 2.2, z, mesh });
    } else if (id === "RESEARCH_TARGET") {
      const bots = this.fighters.filter((f) => !f.isPlayer && f.alive && !f.isClone);
      if (bots.length > 0) {
        const tgt = bots[Math.floor(Math.random() * bots.length)];
        tgt.isResearchTarget = true;
        this.vfx.spawnRing(tgt.x, tgt.y + 1, tgt.z, 3462041, 0.5, 5, 0.45);
      }
    }
  }
  endMiniEvent() {
    for (const obj of this.miniEventObjects) {
      this.dynamicGroup.remove(obj.mesh);
    }
    this.miniEventObjects = [];
    for (const f of this.fighters) {
      f.isResearchTarget = false;
    }
    const bossIdx = this.fighters.findIndex((f) => f.id === "mini_boss");
    if (bossIdx >= 0) {
      this.dynamicGroup.remove(this.fighters[bossIdx].root);
      this.fighters.splice(bossIdx, 1);
    }
    this.activeMiniEvent = null;
    this.miniEventTimer = 0;
    this.events.onMiniEventEnd();
  }
  updateMiniEvent(dt) {
    if (!this.activeMiniEvent) return;
    this.miniEventTimer -= dt;
    for (let i = this.miniEventObjects.length - 1; i >= 0; i--) {
      const obj = this.miniEventObjects[i];
      obj.mesh.rotation.y += dt * 2.5;
      obj.mesh.position.y = obj.y + Math.sin(this.simTime * 3.5 + i) * 0.25;
      for (const f of this.fighters) {
        if (!f.alive || f.isClone) continue;
        const d = Math.hypot(f.x - obj.x, f.y + 1 - obj.y, f.z - obj.z);
        if (d < 2.3) {
          if (obj.kind === "drop") {
            f.hp = Math.min(f.maxHp, f.hp + 35);
            f.atkBuffMult = Math.max(f.atkBuffMult, 1.25);
            f.atkBuffTimer = Math.max(f.atkBuffTimer, 8);
            if (f.isPlayer) {
              this.events.onMasteryXp(f.anomalyId, 35);
              this.events.onToast("\u7570\u5E38\u7269\u54C1\u843D\u4E0B\u30DD\u30C3\u30C9\u3092\u56DE\u53CE\uFF01 HP\u56DE\u5FA9\uFF06\u653B\u6483\u5F37\u5316");
            }
          } else if (obj.kind === "crystal") {
            f.hp = Math.min(f.maxHp, f.hp + 20);
            if (f.isPlayer) {
              this.events.onMasteryXp(f.anomalyId, 45);
              this.events.onToast("\u7570\u5E38\u7D50\u6676\u3092\u78BA\u4FDD\uFF01 \u30DE\u30B9\u30BF\u30EA\u30FCXP +45");
            }
          } else if (obj.kind === "space") {
            if (f.isPlayer) {
              this.events.onMasteryXp(f.anomalyId, 60);
              this.events.onToast("\u7570\u5E38\u7A7A\u9593\u3092\u89B3\u6E2C\u5B8C\u4E86\uFF01 \u7814\u7A76\u30DC\u30FC\u30CA\u30B9 XP +60");
            }
          }
          this.audio.playUnlock();
          this.vfx.spawnRing(obj.x, obj.y, obj.z, 3718648, 0.4, 4.5, 0.35);
          this.dynamicGroup.remove(obj.mesh);
          this.miniEventObjects.splice(i, 1);
          break;
        }
      }
    }
    if (this.miniEventTimer <= 0 || this.activeMiniEvent !== "EMERGENCY_BOSS" && this.activeMiniEvent !== "RESEARCH_TARGET" && this.miniEventObjects.length === 0) {
      this.endMiniEvent();
      this.nextMiniEventCountdown = 22 + Math.random() * 14;
    }
  }
  applyResistance(target, category) {
    const tr = target.resistances[category];
    const mult = tr.stacks === 0 ? 1 : tr.stacks === 1 ? 0.75 : tr.stacks === 2 ? 0.5 : 0.25;
    tr.stacks = Math.min(3, tr.stacks + 1);
    tr.resetTimer = 10;
    return mult;
  }
  applySlow(target, rawStrength, duration, sourceId, fromDice30 = false) {
    if (rawStrength <= 0 || duration <= 0) return 0;
    const resMult = this.applyResistance(target, "slow");
    const effStrength = Math.min(0.85, rawStrength * resMult);
    const effDuration = Math.max(0.8, duration * resMult);
    if (effStrength >= target.slowStrength || target.slowTimer <= 0) {
      target.slowStrength = effStrength;
      target.slowTimer = Math.max(target.slowTimer, effDuration);
      target.slowSourceId = sourceId;
      target.slowFromDice30 = fromDice30;
    } else {
      target.slowTimer = Math.max(target.slowTimer, effDuration * 0.7);
    }
    return effStrength;
  }
  spawnTelegraph(x, y, z, radius, colorHex, duration = 0.28) {
    const mesh = new THREE4.Mesh(
      new THREE4.RingGeometry(Math.max(0.2, radius * 0.75), radius, 24),
      new THREE4.MeshBasicMaterial({
        color: colorHex,
        side: THREE4.DoubleSide,
        transparent: true,
        opacity: 0.75,
        depthWrite: false
      })
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, y + 0.08, z);
    this.dynamicGroup.add(mesh);
    this.telegraphs.push({ mesh, life: duration, maxLife: duration });
  }
  updateTelegraphs(dt) {
    for (let i = this.telegraphs.length - 1; i >= 0; i--) {
      const tf = this.telegraphs[i];
      tf.life -= dt;
      if (tf.life <= 0) {
        this.dynamicGroup.remove(tf.mesh);
        this.telegraphs.splice(i, 1);
      } else {
        const ratio = tf.life / tf.maxLife;
        tf.mesh.material.opacity = ratio * 0.75;
      }
    }
  }
  spawnWaterPuddle(ownerId, x, y, z, radius = 3.2, life = 14) {
    if (this.waterPuddles.length >= 10) {
      const old = this.waterPuddles.shift();
      if (old) this.dynamicGroup.remove(old.mesh);
    }
    const mesh = buildWaterPuddleMesh(radius);
    mesh.position.set(x, y + 0.06, z);
    this.dynamicGroup.add(mesh);
    this.waterPuddles.push({ ownerId, x, y, z, radius, life, mesh });
  }
  spawnWaterPuddleAhead() {
    const p = this.getPlayer();
    if (!p) return;
    const fx = Math.sin(p.yaw);
    const fz = Math.cos(p.yaw);
    this.spawnWaterPuddle("water_env", p.x + fx * 5, p.y, p.z + fz * 5, 3.4, 20);
    this.events.onToast("\u6C34\u305F\u307E\u308A\u3092\u751F\u6210\u3057\u307E\u3057\u305F\uFF08\u7570\u5E38\u878D\u5408\u30C6\u30B9\u30C8\u7528\uFF09");
  }
  updateWaterPuddles(dt) {
    for (let i = this.waterPuddles.length - 1; i >= 0; i--) {
      const wp = this.waterPuddles[i];
      wp.life -= dt;
      if (wp.life <= 0) {
        this.dynamicGroup.remove(wp.mesh);
        this.waterPuddles.splice(i, 1);
      }
    }
  }
  summonBathtub(owner, x, y, z, temp, awakened, isFusionUnlock = false) {
    if (!isFusionUnlock) {
      for (let i = this.bathtubs.length - 1; i >= 0; i--) {
        if (this.bathtubs[i].ownerId === owner.id && !this.bathtubs[i].isFusionUnlock) {
          this.dynamicGroup.remove(this.bathtubs[i].mesh);
          this.bathtubs.splice(i, 1);
        }
      }
    }
    const mesh = buildBathtubMesh(temp, awakened, isFusionUnlock);
    mesh.position.set(x, y, z);
    this.dynamicGroup.add(mesh);
    const radius = isFusionUnlock ? 2.5 : awakened ? 6.8 : 4.2;
    const life = isFusionUnlock ? 25 : awakened ? 12 : 8;
    const tub = {
      id: `tub_${Date.now()}_${Math.random()}`,
      ownerId: owner.id,
      x,
      y,
      z,
      temp,
      awakened,
      isFusionUnlock,
      radius,
      life,
      maxLife: life,
      tickAccum: 0,
      slowedTargets: /* @__PURE__ */ new Set(),
      mesh
    };
    this.bathtubs.push(tub);
    if (isFusionUnlock) {
      this.audio.playFusion();
      this.vfx.spawnRing(x, y + 0.5, z, 12616956, 0.5, 7.5, 0.65);
      this.vfx.spawnBurst(x, y + 1, z, 3718648, 28, 10, 1.3, 0.7);
      this.events.onToast("\u7570\u5E38\u878D\u5408\u767A\u751F\uFF01 \u7570\u5E38\u306A\u6D74\u69FD\u304C\u51FA\u73FE \u2014 \u89E6\u308C\u3066\u96A0\u3057\u7570\u5E38\u7269\u54C1\u3092\u89E3\u653E\uFF01");
      return;
    }
    if (owner.isPlayer) {
      this.events.onBathQuestProgress("temp_seen", temp);
      if (temp === 100) this.events.onBathQuestProgress("boil_100", 1);
      this.events.onMasteryXp("A-X07", 12);
    }
    const col = getBathColorForTemp(temp);
    this.vfx.spawnRing(x, y + 0.3, z, col, 0.5, radius, 0.45);
    this.vfx.spawnFloatingText(x, y + 2.4, z, `\u6C34\u6E29 ${temp}\u2103`, temp === 100 ? "#ff0044" : temp <= 20 ? "#60d5ff" : temp >= 36 && temp <= 42 ? "#34d399" : "#fbbf24");
    if (temp === 100) {
      this.audio.playHit(true);
      this.vfx.addShake(0.9);
      this.vfx.spawnRing(x, y + 0.8, z, 16711748, 0.6, radius + 3.5, 0.55);
      this.vfx.spawnBurst(x, y + 1.2, z, 16729344, 36, 15, 1.4, 0.65);
      let multiExplodeKills = 0;
      for (const t of this.fighters) {
        if (!t.alive || t.phaseOutTimer > 0 || t.phaseSafeTimer > 0) continue;
        const dx = t.x - x;
        const dz = t.z - z;
        const dist = Math.hypot(dx, dz);
        if (dist <= radius + 2) {
          const nx = dist > 0.1 ? dx / dist : 1;
          const nz = dist > 0.1 ? dz / dist : 0;
          const wasAlive = t.alive;
          this.applyHit(owner, t, 40, 24, nx, 0.72, nz, "A-X07", false, "bath_explode");
          if (wasAlive && !t.alive && t.id !== owner.id) multiExplodeKills++;
        }
      }
      if (owner.isPlayer && multiExplodeKills >= 5) {
        this.events.onBathQuestProgress("explode_5ko", 1);
      }
      tub.life = 0.6;
    }
  }
  chooseBathTemp(index) {
    if (!this.pendingBathChoice || !this.pendingBathChoice.active) return;
    const c = this.pendingBathChoice;
    this.pendingBathChoice = null;
    const owner = this.fighters.find((f) => f.id === c.ownerId);
    if (!owner || !owner.alive) return;
    const picked = index === 0 ? c.tempA : c.tempB;
    this.summonBathtub(owner, c.x, c.y, c.z, picked, true, false);
    if (owner.isPlayer) {
      this.events.onToast(`\u6E29\u6CC9\u30AC\u30C1\u30E3\u9078\u629E\uFF1A${picked}\u2103 \u306E\u6D74\u69FD\u3092\u5C55\u958B\uFF01`);
    }
  }
  updateBathtubs(dt) {
    if (this.pendingBathChoice && this.pendingBathChoice.active) {
      this.pendingBathChoice.remaining -= dt;
      if (this.pendingBathChoice.remaining <= 0) {
        this.chooseBathTemp(0);
      }
    }
    for (let i = this.bathtubs.length - 1; i >= 0; i--) {
      const tub = this.bathtubs[i];
      tub.life -= dt;
      if (tub.isFusionUnlock) {
        tub.mesh.rotation.y += dt * 0.9;
        const p = this.getPlayer();
        if (p && p.alive && Math.hypot(p.x - tub.x, p.z - tub.z) < 2.6) {
          this.events.onUnlockAnomaly("A-X07");
          this.events.onFusionDiscovered("FUSION_DICE_WATER");
          this.dynamicGroup.remove(tub.mesh);
          this.bathtubs.splice(i, 1);
          continue;
        }
      } else {
        if (Math.random() < dt * 7) {
          if (tub.temp <= 20) {
            this.vfx.spawnBurst(tub.x + (Math.random() - 0.5) * 2, tub.y + 0.9, tub.z + (Math.random() - 0.5) * 1.4, 6809849, 2, 2.2, 0.55, 0.5);
          } else if (tub.temp >= 36) {
            const pCol = tub.temp >= 71 ? 16729344 : tub.temp >= 43 ? 16498468 : 15659767;
            this.vfx.spawnBurst(tub.x + (Math.random() - 0.5) * 2, tub.y + 1, tub.z + (Math.random() - 0.5) * 1.4, pCol, 2, 2.8, 0.65, 0.65);
          }
        }
        tub.tickAccum += dt;
        if (tub.tickAccum >= 1 && tub.temp < 100) {
          tub.tickAccum -= 1;
          const owner = this.fighters.find((f) => f.id === tub.ownerId) ?? null;
          for (const f of this.fighters) {
            if (!f.alive || f.phaseOutTimer > 0 || f.phaseSafeTimer > 0) continue;
            const d = Math.hypot(f.x - tub.x, f.z - tub.z);
            if (d <= tub.radius && Math.abs(f.y - tub.y) < 3) {
              if (tub.temp <= 10) {
                this.applySlow(f, 0.5, 1.5, tub.ownerId, false);
                if (owner?.isPlayer && f.id !== owner.id && !tub.slowedTargets.has(f.id)) {
                  tub.slowedTargets.add(f.id);
                  this.events.onBathQuestProgress("cold_slow", 1);
                }
              } else if (tub.temp <= 20) {
                this.applySlow(f, 0.3, 1.5, tub.ownerId, false);
              } else if (tub.temp >= 36 && tub.temp <= 42) {
                const before = f.hp;
                f.hp = Math.min(f.maxHp, f.hp + 5);
                const healed = Math.max(0, f.hp - before);
                if (healed > 0) {
                  this.vfx.spawnFloatingText(f.x, f.y + 2.1, f.z, `+${Math.round(healed)} HP`, "#34d399");
                  if (owner?.isPlayer && f.id !== owner.id) {
                    this.events.onBathQuestProgress("heal_others", Math.round(healed));
                  }
                }
              } else if (tub.temp >= 43 && tub.temp <= 50) {
                this.applyHit(owner, f, 2, 2, 0, 0.1, 0, "A-X07", false);
              } else if (tub.temp >= 51 && tub.temp <= 70) {
                this.applyHit(owner, f, 5, 3, 0, 0.15, 0, "A-X07", false);
              } else if (tub.temp >= 71 && tub.temp <= 99) {
                this.applyHit(owner, f, 10, 4, 0, 0.2, 0, "A-X07", false);
              }
            }
          }
        }
      }
      if (tub.life <= 0) {
        this.dynamicGroup.remove(tub.mesh);
        this.bathtubs.splice(i, 1);
      }
    }
  }
  step(dt, input, onlineInputs) {
    if (!this.map) return;
    if (this.vfx.hitstopTimer > 0) return;
    const scaledDt = this.vfx.slowMoTimer > 0 ? dt * 0.35 : dt;
    this.simTime += scaledDt;
    if (this.mode === "FREE_BATTLE") {
      if (this.activeDisaster) {
        this.disasterTimer -= scaledDt;
        if (this.activeDisaster === "ABSOLUTE_ZERO") {
          this.absoluteZeroPulseTimer -= scaledDt;
          if (this.absoluteZeroPulseTimer <= 0) {
            this.absoluteZeroPulseTimer = 4.5;
            for (const f of this.fighters) {
              if (f.alive) this.applySlow(f, 0.3, 2.2, null, false);
            }
          }
        }
        if (this.disasterTimer <= 0) {
          this.endDisaster();
          this.nextDisasterCountdown = 28 + Math.random() * 14;
        }
      } else {
        this.nextDisasterCountdown -= scaledDt;
        if (this.nextDisasterCountdown <= 0) {
          const pick = DISASTERS[Math.floor(Math.random() * DISASTERS.length)];
          this.triggerDisaster(pick.id);
        }
      }
      if (this.activeMiniEvent) {
        this.updateMiniEvent(scaledDt);
      } else {
        this.nextMiniEventCountdown -= scaledDt;
        if (this.nextMiniEventCountdown <= 0) {
          const pick = MINI_EVENTS[Math.floor(Math.random() * MINI_EVENTS.length)];
          this.triggerMiniEvent(pick.id);
        }
      }
    } else {
      if (this.activeDisaster) {
        this.disasterTimer -= scaledDt;
        if (this.disasterTimer <= 0) this.endDisaster();
      }
      if (this.activeMiniEvent) {
        this.updateMiniEvent(scaledDt);
      }
    }
    if (this.map.gravityCycle) {
      this.gravityShiftTimer -= scaledDt;
      if (this.gravityShiftTimer <= 0) {
        this.gravityShiftTimer = 14;
        this.gravityPhase = (this.gravityPhase + 1) % 4;
        if (this.gravityPhase === 0) {
          this.globalGravity.set(0, -24, 0);
          this.events.onToast("REVERSE CITY: \u6A19\u6E96\u91CD\u529B\u3078\u5FA9\u5E30");
        } else if (this.gravityPhase === 1) {
          this.globalGravity.set(0, -10.5, 0);
          this.events.onToast("REVERSE CITY: \u4F4E\u91CD\u529B\u4F4D\u76F8\u3078\u79FB\u884C");
        } else if (this.gravityPhase === 2) {
          this.globalGravity.set(7.5, -20, 0);
          this.events.onToast("REVERSE CITY: \u6771\u65B9\u5411\u3078\u91CD\u529B\u50BE\u659C");
        } else {
          this.globalGravity.set(-7.5, -20, 0);
          this.events.onToast("REVERSE CITY: \u897F\u65B9\u5411\u3078\u91CD\u529B\u50BE\u659C");
        }
      }
    } else if (this.activeDisaster === "GRAVITY_COLLAPSE") {
      this.globalGravity.set(0, -8.5, 0);
    } else {
      this.globalGravity.set(0, -24, 0);
    }
    this.updatePlatforms(scaledDt);
    this.updateRelic(scaledDt);
    this.updatePortals(scaledDt);
    this.updateZones(scaledDt);
    this.updateWaterPuddles(scaledDt);
    this.updateBathtubs(scaledDt);
    this.updateTelegraphs(scaledDt);
    this.updateTethers(scaledDt);
    this.updateProjectiles(scaledDt);
    this.updateSlashEffects(scaledDt);
    if (this.corruptionRiftMesh && this.corruptionRiftPos) {
      this.corruptionRiftMesh.rotation.z += scaledDt * 2.2;
      this.corruptionRiftMesh.rotation.y += scaledDt * 1.1;
      const p = this.getPlayer();
      if (p && p.alive && p.anomalyId === "A-008") {
        const d = Math.hypot(p.x - this.corruptionRiftPos.x, p.y + 1 - this.corruptionRiftPos.y, p.z - this.corruptionRiftPos.z);
        if (d < 3.4) {
          this.events.onEnterVoidRift();
          return;
        }
      }
    }
    if (this.voidWarden.active) {
      const p = this.getPlayer();
      if (p) {
        this.voidWarden.update(scaledDt, p.x, p.y, p.z, p.alive);
      }
    }
    for (let i = this.fighters.length - 1; i >= 0; i--) {
      const f = this.fighters[i];
      if (f.isClone) {
        f.cloneLife -= scaledDt;
        if (f.cloneLife <= 0 || !f.alive) {
          this.vfx.spawnBurst(f.x, f.y + 1, f.z, 10725811, 12, 6);
          this.dynamicGroup.remove(f.root);
          this.fighters.splice(i, 1);
          continue;
        }
      }
      this.updateFighter(f, scaledDt, f.isPlayer ? onlineInputs ? onlineInputs.get(f.id) ?? input : input : null);
    }
  }
  updateSlashEffects(dt) {
    for (let i = this.slashEffects.length - 1; i >= 0; i--) {
      const sl = this.slashEffects[i];
      sl.life -= dt;
      if (sl.life <= 0) {
        this.dynamicGroup.remove(sl.mesh);
        this.slashEffects.splice(i, 1);
        continue;
      }
      const alpha = Math.max(0, sl.life / sl.maxLife);
      sl.mesh.scale.setScalar(1 + (1 - alpha) * 0.14);
      sl.mesh.traverse((c) => {
        const m = c;
        if (m.isMesh && m.material && "opacity" in m.material) {
          m.material.opacity = alpha * 0.92;
        }
      });
    }
  }
  spawnSlashEffect(x, y, z, yaw, width, length, isX) {
    const g = new THREE4.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;
    const mat = new THREE4.MeshBasicMaterial({
      color: 16777215,
      transparent: true,
      opacity: 0.92,
      side: THREE4.DoubleSide,
      depthWrite: false
    });
    if (isX) {
      const diag = Math.hypot(width, length);
      const ang = Math.atan2(width, length);
      const bladeA = new THREE4.Mesh(new THREE4.BoxGeometry(0.22, 0.14, diag), mat);
      bladeA.rotation.y = ang;
      const bladeB = new THREE4.Mesh(new THREE4.BoxGeometry(0.22, 0.14, diag), mat.clone());
      bladeB.rotation.y = -ang;
      const core = new THREE4.Mesh(new THREE4.BoxGeometry(width, 0.04, length), new THREE4.MeshBasicMaterial({
        color: 16777215,
        transparent: true,
        opacity: 0.22,
        depthWrite: false
      }));
      g.add(bladeA, bladeB, core);
    } else {
      const arc = new THREE4.Mesh(new THREE4.BoxGeometry(width, 0.12, 0.26), mat);
      arc.rotation.z = 0.25;
      g.add(arc);
    }
    this.dynamicGroup.add(g);
    this.slashEffects.push({ mesh: g, life: 0.28, maxLife: 0.28 });
  }
  updatePlatforms(dt) {
    if (!this.map) return;
    const beacon = this.map.group.getObjectByName("hiddenBeaconRing");
    if (beacon) beacon.rotation.y += dt * 1.6;
    for (const p of this.map.platforms) {
      if (p.erasedTimer > 0) p.erasedTimer = Math.max(0, p.erasedTimer - dt);
      if (p.corruptedTimer > 0) p.corruptedTimer = Math.max(0, p.corruptedTimer - dt);
      if (p.mesh) {
        p.mesh.visible = p.erasedTimer <= 0 && p.corruptedTimer <= 0;
      }
    }
    for (let i = this.chalkPlatforms.length - 1; i >= 0; i--) {
      const cp = this.chalkPlatforms[i];
      if (cp.erasedTimer > 0) cp.erasedTimer = Math.max(0, cp.erasedTimer - dt);
      cp.tempLife = (cp.tempLife ?? 0) - dt;
      if (cp.tempLife <= 0) {
        if (cp.mesh) this.dynamicGroup.remove(cp.mesh);
        this.chalkPlatforms.splice(i, 1);
      } else if (cp.mesh) {
        cp.mesh.visible = cp.erasedTimer <= 0;
      }
    }
  }
  updateRelic(dt) {
    if (!this.relicActive || !this.relicMesh) return;
    this.relicMesh.rotation.y += dt * 2.2;
    this.relicMesh.rotation.x += dt * 1.4;
    this.relicMesh.position.y = 2.2 + Math.sin(this.simTime * 3) * 0.35;
    for (const f of this.fighters) {
      if (!f.alive || f.isClone) continue;
      const dx = f.x - this.relicMesh.position.x;
      const dy = f.y + 1 - this.relicMesh.position.y;
      const dz = f.z - this.relicMesh.position.z;
      if (dx * dx + dy * dy + dz * dz < 4.2) {
        this.relicActive = false;
        this.relicMesh.visible = false;
        const hiddenIds = ["A-X01", "A-X02", "A-X03", "A-X04", "A-X05"];
        const granted = hiddenIds[Math.floor(Math.random() * hiddenIds.length)];
        f.anomalyId = granted;
        f.abilityCd = 0;
        this.vfx.spawnRing(f.x, f.y + 0.5, f.z, 16711765, 0.5, 7, 0.5);
        this.audio.playUnlock();
        this.events.onToast(`${f.name} \u304C\u672A\u78BA\u8A8D\u7570\u5E38 [${ANOMALY_MAP[granted].name}] \u3092\u53D6\u5F97\uFF01`);
        break;
      }
    }
  }
  updatePortals(dt) {
    for (let i = this.portals.length - 1; i >= 0; i--) {
      const pr = this.portals[i];
      pr.life -= dt;
      pr.meshA.rotation.z += dt * 2.4;
      pr.meshB.rotation.z -= dt * 2.4;
      if (pr.life <= 0) {
        this.dynamicGroup.remove(pr.meshA);
        this.dynamicGroup.remove(pr.meshB);
        this.portals.splice(i, 1);
      }
    }
  }
  updateZones(dt) {
    for (let i = this.zones.length - 1; i >= 0; i--) {
      const z = this.zones[i];
      z.life -= dt;
      if (z.kind === "singularity") {
        z.mesh.rotation.y += dt * 5;
        z.mesh.rotation.x += dt * 3;
      }
      if (z.life <= 0) {
        if (z.kind === "singularity") {
          this.vfx.spawnRing(z.x, z.y, z.z, 16726116, 0.5, z.radius, 0.45);
          this.vfx.spawnBurst(z.x, z.y, z.z, 16726116, 24, 14, 1.3);
          this.audio.playHit(true);
          const owner = this.fighters.find((f) => f.id === z.ownerId);
          for (const target of this.fighters) {
            if (!target.alive || target.id === z.ownerId) continue;
            const dx = target.x - z.x;
            const dz = target.z - z.z;
            const dist = Math.hypot(dx, dz);
            if (dist < z.radius * 0.78) {
              const nx = dist > 0.1 ? dx / dist : 1;
              const nz = dist > 0.1 ? dz / dist : 0;
              const boost = z.radius > 14 ? 1.4 : 1;
              this.applyHit(owner ?? null, target, 18 * boost, 22 * boost, nx, 0.65, nz, "A-X02", false);
            }
          }
        }
        this.dynamicGroup.remove(z.mesh);
        this.zones.splice(i, 1);
      }
    }
  }
  updateTethers(dt) {
    for (let i = this.tethers.length - 1; i >= 0; i--) {
      const t = this.tethers[i];
      t.life -= dt;
      const a = this.fighters.find((f) => f.id === t.aId && f.alive);
      const b = this.fighters.find((f) => f.id === t.bId && f.alive);
      if (t.life <= 0 || !a || !b) {
        this.dynamicGroup.remove(t.line);
        this.tethers.splice(i, 1);
        continue;
      }
      const posAttr = t.line.geometry.getAttribute("position");
      posAttr.setXYZ(0, a.x, a.y + 1.1, a.z);
      posAttr.setXYZ(1, b.x, b.y + 1.1, b.z);
      posAttr.needsUpdate = true;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dz = b.z - a.z;
      const dist = Math.hypot(dx, dy, dz);
      if (dist > t.maxDist && dist > 0.01) {
        const pull = (dist - t.maxDist) * 18 * dt;
        const nx = dx / dist;
        const ny = dy / dist;
        const nz = dz / dist;
        a.vx += nx * pull;
        a.vy += ny * pull * 0.5;
        a.vz += nz * pull;
        b.vx -= nx * pull;
        b.vy -= ny * pull * 0.5;
        b.vz -= nz * pull;
      }
    }
  }
  spawnBossProjectile(ox, oy, oz, dirX, dirY, dirZ, speed, damage, knockback) {
    for (const p of this.projectiles) {
      if (!p.active) {
        p.active = true;
        p.ownerId = "void_warden_boss";
        p.anomalyId = "A-X06";
        p.kind = "boss_void";
        p.x = ox + dirX * 2.2;
        p.y = oy;
        p.z = oz + dirZ * 2.2;
        p.vx = dirX * speed;
        p.vy = dirY * speed;
        p.vz = dirZ * speed;
        p.damage = damage;
        p.knockback = knockback;
        p.life = 3.2;
        p.traveled = 0;
        p.maxDist = 48;
        p.batchId = 0;
        p.wasInteracted = false;
        p.reflectCount = 0;
        p.portalCooldown = 0;
        p.mesh.position.set(p.x, p.y, p.z);
        p.mesh.scale.setScalar(1.25);
        const mat = p.mesh.material;
        mat.color.setHex(16777215);
        mat.emissive.setHex(14202110);
        p.mesh.visible = true;
        return;
      }
    }
  }
  deactivateProjectile(p) {
    p.active = false;
    p.mesh.visible = false;
    p.diceModelNormal.visible = false;
    p.diceModelAwk.visible = false;
  }
  spawnProjectile(owner, anomalyId, kind, dirX, dirY, dirZ, speed, damage, knockback, colorHex, reflectCount = 0, opts) {
    for (const p of this.projectiles) {
      if (!p.active) {
        p.active = true;
        p.ownerId = owner.id;
        p.anomalyId = anomalyId;
        p.kind = kind;
        p.x = opts?.ox ?? owner.x + dirX * 1.1;
        p.y = opts?.oy ?? owner.y + 1.15;
        p.z = opts?.oz ?? owner.z + dirZ * 1.1;
        p.vx = dirX * speed;
        p.vy = dirY * speed;
        p.vz = dirZ * speed;
        p.damage = damage;
        p.knockback = knockback;
        p.life = opts?.life ?? 2.6;
        p.traveled = 0;
        p.maxDist = opts?.maxDist ?? 999;
        p.batchId = opts?.batchId ?? 0;
        p.wasInteracted = reflectCount > 0;
        p.reflectCount = reflectCount;
        p.portalCooldown = 0;
        p.diceSlowPct = opts?.diceSlowPct ?? 0;
        p.fusionChecked = false;
        p.bathTemp = opts?.bathTemp ?? 30;
        p.gravityBoosted = false;
        const isDiceNormal = kind === "dice_normal";
        const isDiceAwk = kind === "dice_awk";
        p.mesh.position.set(p.x, p.y, p.z);
        p.mesh.scale.setScalar(opts?.scale ?? 1);
        const mat = p.mesh.material;
        mat.color.setHex(colorHex);
        mat.emissive.setHex(colorHex);
        p.mesh.visible = !isDiceNormal && !isDiceAwk;
        p.diceModelNormal.position.set(p.x, p.y, p.z);
        p.diceModelNormal.visible = isDiceNormal;
        p.diceModelAwk.position.set(p.x, p.y, p.z);
        p.diceModelAwk.visible = isDiceAwk;
        return;
      }
    }
  }
  updateProjectiles(dt) {
    for (const p of this.projectiles) {
      if (!p.active) continue;
      p.life -= dt;
      if (p.portalCooldown > 0) p.portalCooldown -= dt;
      if (p.life <= 0) {
        this.deactivateProjectile(p);
        continue;
      }
      for (const z of this.zones) {
        if (z.kind === "singularity") {
          const dx = z.x - p.x;
          const dy = z.y - p.y;
          const dz = z.z - p.z;
          const d = Math.hypot(dx, dy, dz);
          if (d < z.radius && d > 0.3) {
            p.vx += dx / d * 32 * dt;
            p.vy += dy / d * 32 * dt;
            p.vz += dz / d * 32 * dt;
          }
        } else if (z.kind === "gravity" && !p.gravityBoosted && (p.kind === "star" || p.kind === "star_awk" || p.kind === "crystal")) {
          const d = Math.hypot(p.x - z.x, p.z - z.z);
          if (d < z.radius) {
            p.gravityBoosted = true;
            p.wasInteracted = true;
            p.damage *= 1.5;
            p.knockback *= 1.5;
            p.vx *= 1.3;
            p.vz *= 1.3;
            p.mesh.scale.multiplyScalar(1.35);
            const mat = p.mesh.material;
            mat.emissive.setHex(12616956);
            this.vfx.spawnRing(p.x, p.y, p.z, 12616956, 0.3, 3.2, 0.3);
            this.events.onInteraction("\u5486\u54EE\u306E\u30CA\u30A4\u30D5 \xD7 \u91CD\u529B\u306E\u77F3\uFF1A\u91CD\u529B\u661F\u5F3E");
            this.events.onFusionDiscovered("FUSION_KNIFE_GRAVITY");
          }
        }
      }
      const stepX = p.vx * dt;
      const stepY = p.vy * dt;
      const stepZ = p.vz * dt;
      const stepDist = Math.hypot(stepX, stepY, stepZ);
      if (p.kind === "star_awk" && p.traveled >= p.maxDist) {
        p.vx *= 0.85;
        p.vy *= 0.85;
        p.vz *= 0.85;
      } else {
        p.x += stepX;
        p.y += stepY;
        p.z += stepZ;
        p.traveled += stepDist;
        if (p.kind === "crystal" && p.traveled >= p.maxDist) {
          this.deactivateProjectile(p);
          continue;
        }
      }
      if (p.kind === "dice_normal") {
        p.diceModelNormal.position.set(p.x, p.y, p.z);
        p.diceModelNormal.rotation.x += dt * 11;
        p.diceModelNormal.rotation.y += dt * 14;
      } else if (p.kind === "dice_awk") {
        p.diceModelAwk.position.set(p.x, p.y, p.z);
        p.diceModelAwk.rotation.x += dt * 13;
        p.diceModelAwk.rotation.y += dt * 16;
      } else {
        p.mesh.position.set(p.x, p.y, p.z);
        p.mesh.rotation.y += dt * 8;
        p.mesh.rotation.x += dt * 5;
      }
      if (p.kind === "dice_awk" && !p.fusionChecked && this.waterPuddles.length > 0) {
        for (const wp of this.waterPuddles) {
          const dist2D = Math.hypot(p.x - wp.x, p.z - wp.z);
          if (dist2D <= wp.radius + 0.5 && Math.abs(p.y - wp.y) < 2.6) {
            p.fusionChecked = true;
            const fusionRoll = Math.floor(Math.random() * 100) + 1;
            this.vfx.spawnRing(wp.x, wp.y + 0.25, wp.z, 12616956, 0.4, 4, 0.4);
            this.vfx.spawnFloatingText(
              wp.x,
              wp.y + 2.2,
              wp.z,
              `\u878D\u5408\u62BD\u9078 1D100: ${fusionRoll}`,
              fusionRoll === 100 ? "#facc15" : "#c084fc"
            );
            const owner = this.fighters.find((f) => f.id === p.ownerId);
            if (fusionRoll === 100 && owner) {
              this.audio.playDiceCrit100();
              this.summonBathtub(owner, wp.x, wp.y, wp.z, 100, false, true);
              this.events.onFusionDiscovered("FUSION_DICE_WATER");
            } else if (owner?.isPlayer) {
              this.events.onToast(`\u7570\u5E38\u878D\u5408\u62BD\u9078 (\u899A\u9192\u30C0\u30A4\u30B9\xD7\u6C34\u305F\u307E\u308A): \u51FA\u76EE ${fusionRoll} (100\u3067\u7570\u5E38\u306A\u6D74\u69FD\u304C\u51FA\u73FE)`);
            }
            break;
          }
        }
      }
      if (p.portalCooldown <= 0) {
        for (const pr of this.portals) {
          const dA = Math.hypot(p.x - pr.a.x, p.y - pr.a.y, p.z - pr.a.z);
          const dB = Math.hypot(p.x - pr.b.x, p.y - pr.b.y, p.z - pr.b.z);
          if (dA < 1.8) {
            p.x = pr.b.x;
            p.y = pr.b.y;
            p.z = pr.b.z;
            p.vx *= 1.25;
            p.vz *= 1.25;
            p.portalCooldown = 0.45;
            p.wasInteracted = true;
            this.vfx.spawnRing(pr.b.x, pr.b.y, pr.b.z, 4114687, 0.4, 3, 0.3);
            this.events.onInteraction("\u6249 \xD7 \u98DB\u3073\u9053\u5177\uFF1A\u52A0\u901F\u8EE2\u9001");
            break;
          } else if (dB < 1.8) {
            p.x = pr.a.x;
            p.y = pr.a.y;
            p.z = pr.a.z;
            p.vx *= 1.25;
            p.vz *= 1.25;
            p.portalCooldown = 0.45;
            p.wasInteracted = true;
            this.vfx.spawnRing(pr.a.x, pr.a.y, pr.a.z, 4114687, 0.4, 3, 0.3);
            this.events.onInteraction("\u6249 \xD7 \u98DB\u3073\u9053\u5177\uFF1A\u52A0\u901F\u8EE2\u9001");
            break;
          }
        }
      }
      if (this.voidWarden.active && p.ownerId !== "void_warden_boss") {
        const bdx = this.voidWarden.x - p.x;
        const bdy = this.voidWarden.y + 2.4 - p.y;
        const bdz = this.voidWarden.z - p.z;
        const hitR = this.voidWarden.hitRadius + 0.65;
        if (bdx * bdx + bdy * bdy + bdz * bdz < hitR * hitR) {
          this.voidWarden.applyDamage(p.damage);
          this.vfx.spawnBurst(p.x, p.y, p.z, 16777215, 8, 7, 0.9, 0.25);
          this.vfx.spawnFloatingText(p.x, p.y + 0.8, p.z, `-${Math.round(p.damage)}`, "#ffffff");
          this.audio.playHit(false);
          if (p.batchId > 0 && p.kind === "star") {
            const cnt = (this.starBatchHits.get(p.batchId) ?? 0) + 1;
            this.starBatchHits.set(p.batchId, cnt);
            if (cnt === 3) this.events.onStarTripleHit();
          }
          this.deactivateProjectile(p);
          continue;
        }
      }
      for (const f of this.fighters) {
        if (!f.alive || f.id === p.ownerId || f.phaseOutTimer > 0 || f.phaseSafeTimer > 0) continue;
        const dx = f.x - p.x;
        const dy = f.y + 1 - p.y;
        const dz = f.z - p.z;
        if (dx * dx + dy * dy + dz * dz < 1.55 * 1.55) {
          if (f.reflectTimer > 0 && p.reflectCount < 30) {
            p.reflectCount++;
            p.wasInteracted = true;
            p.ownerId = f.id;
            p.vx = -p.vx * 1.12;
            p.vz = -p.vz * 1.12;
            p.damage = Math.min(60, p.damage * 1.12);
            p.knockback = Math.min(44, p.knockback * 1.1);
            p.life = 2.6;
            this.audio.playAbility("A-002");
            this.vfx.spawnRing(f.x, f.y + 1.1, f.z, 9232639, 0.5, 4.2, 0.3);
            this.vfx.spawnFloatingText(f.x, f.y + 2.1, f.z, `REFLECT x${p.reflectCount}`, "#8ce0ff");
            if (p.reflectCount >= 2) {
              this.events.onInteraction(`\u93E1 \xD7 \u93E1\uFF1A\u9023\u7D9A\u53CD\u5C04 (${p.reflectCount}\u9023\u9396)`);
              this.events.onFusionDiscovered("FUSION_MIRROR_MIRROR");
            }
            if (f.isPlayer) {
              this.events.onReflectHit(f.anomalyId);
            }
            if (f.isPlayer || p.reflectCount >= 1) {
              this.events.onReflectChain(p.reflectCount);
            }
            if (p.reflectCount >= 10) {
              this.events.onUnlockAnomaly("A-X01");
            }
            if (p.reflectCount >= 30) {
              this.vfx.spawnRing(f.x, f.y + 1, f.z, 16711765, 0.8, 12, 0.55);
              this.vfx.addShake(0.8);
              this.events.onToast("\u93E1\u9762\u9023\u9396\u4E0A\u9650(30\u56DE)\u5230\u9054\uFF01 \u81E8\u754C\u53CD\u5C04\u7206\u767A\uFF01");
              this.deactivateProjectile(p);
              break;
            }
            if (f.reflectMulti && p.reflectCount <= 6) {
              const spd2 = Math.hypot(p.vx, p.vz);
              const baseAng = Math.atan2(p.vx, p.vz);
              for (const off of [-0.35, 0.35]) {
                this.spawnProjectile(
                  f,
                  f.anomalyId,
                  "mirror_bolt",
                  Math.sin(baseAng + off),
                  0,
                  Math.cos(baseAng + off),
                  spd2,
                  p.damage * 0.8,
                  p.knockback * 0.85,
                  10416383,
                  p.reflectCount
                );
              }
            }
            break;
          }
          if (f.umbrellaTimer > 0 && p.vy < -1.5) {
            this.deactivateProjectile(p);
            this.vfx.spawnBurst(f.x, f.y + 2.1, f.z, 11196671, 8, 5);
            this.vfx.spawnFloatingText(f.x, f.y + 2.4, f.z, "BLOCKED", "#aad8ff");
            break;
          }
          const attacker = this.fighters.find((a) => a.id === p.ownerId) ?? null;
          const spd = Math.hypot(p.vx, p.vz) || 1;
          const hitTag = (p.kind === "star" || p.kind === "star_awk" || p.kind === "crystal") && p.wasInteracted ? "star_interact" : "normal";
          this.applyHit(attacker, f, p.damage, p.knockback, p.vx / spd, 0.45, p.vz / spd, p.anomalyId, false, hitTag);
          if (p.batchId > 0 && p.kind === "star" && attacker?.isPlayer) {
            const cnt = (this.starBatchHits.get(p.batchId) ?? 0) + 1;
            this.starBatchHits.set(p.batchId, cnt);
            if (cnt === 3) this.events.onStarTripleHit();
          }
          if (p.kind === "balloon") {
            if (f.umbrellaTimer > 0) {
              f.vy = Math.max(f.vy, 14.5);
              f.spdBuffMult = Math.max(f.spdBuffMult, 1.35);
              f.spdBuffTimer = Math.max(f.spdBuffTimer, 4);
              this.events.onFusionDiscovered("FUSION_UMBRELLA_WIND");
              this.events.onInteraction("\u900F\u660E\u306A\u5098 \xD7 \u4E0A\u6607\u6C17\u6D41\uFF1A\u6210\u5C64\u570F\u30B0\u30E9\u30A4\u30C9");
            } else {
              f.zeroGTimer = 4.2;
              f.vy = Math.max(f.vy, 6.5);
              this.vfx.spawnFloatingText(f.x, f.y + 2.2, f.z, "\u7121\u91CD\u529B\u5316", "#dfe8f2");
            }
          } else if (p.kind === "remote") {
            const res = this.applyResistance(f, "invert");
            f.invertControlTimer = Math.max(0.9, 4.5 * res);
            if (attacker?.isAwakened) {
              f.vx = -f.vx * 1.3;
              f.vz = -f.vz * 1.3;
            }
            this.vfx.spawnFloatingText(f.x, f.y + 2.2, f.z, `\u64CD\u4F5C\u53CD\u8EE2 (${Math.round(res * 100)}%)`, "#ff4d6d");
          } else if (p.kind === "dice_normal" || p.kind === "dice_awk") {
            if (p.diceSlowPct > 0) {
              const isNormal30 = p.kind === "dice_normal" && p.diceSlowPct === 30;
              const eff = this.applySlow(f, p.diceSlowPct / 100, 5, p.ownerId, isNormal30);
              this.vfx.spawnFloatingText(
                f.x,
                f.y + 2.3,
                f.z,
                `\u920D\u8DB3 -${Math.round(eff * 100)}% (\u62BD\u9078${p.diceSlowPct}%)`,
                "#c084fc"
              );
            } else {
              this.vfx.spawnFloatingText(f.x, f.y + 2.3, f.z, "\u920D\u8DB3 0% (\u52B9\u679C\u306A\u3057)", "#9aa5b4");
            }
          } else if (p.kind === "bath_wave") {
            const t = p.bathTemp;
            if (t <= 10) {
              this.applySlow(f, 0.5, 4, p.ownerId, false);
              this.vfx.spawnFloatingText(f.x, f.y + 2.3, f.z, `\u6C37\u6C34 ${t}\u2103 \u920D\u8DB350%`, "#60d5ff");
            } else if (t <= 20) {
              this.applySlow(f, 0.3, 4, p.ownerId, false);
              this.vfx.spawnFloatingText(f.x, f.y + 2.3, f.z, `\u51B7\u6C34 ${t}\u2103 \u920D\u8DB330%`, "#38bdf8");
            } else if (t >= 36 && t <= 42) {
              f.hp = Math.min(f.maxHp, f.hp + 12);
              this.vfx.spawnFloatingText(f.x, f.y + 2.3, f.z, `\u9069\u6E29 ${t}\u2103 +12HP`, "#34d399");
            } else if (t >= 43) {
              const extraDmg = t >= 71 ? 16 : t >= 51 ? 10 : 5;
              this.applyHit(attacker, f, extraDmg, 10, p.vx / spd, 0.35, p.vz / spd, "A-X07", false);
              this.vfx.spawnFloatingText(f.x, f.y + 2.5, f.z, `\u71B1\u6E6F ${t}\u2103 -${extraDmg}`, "#ef4444");
            }
          }
          this.deactivateProjectile(p);
          break;
        }
      }
    }
  }
  updateFighter(f, dt, input) {
    if (!f.alive) {
      f.respawnTimer -= dt;
      f.root.visible = false;
      if (f.respawnTimer <= 0 && !f.isClone) {
        this.respawnFighter(f);
      }
      return;
    }
    f.root.visible = true;
    if (f.attackCd > 0) f.attackCd = Math.max(0, f.attackCd - dt);
    if (f.abilityCd > 0) f.abilityCd = Math.max(0, f.abilityCd - dt);
    if (f.qCd > 0) f.qCd = Math.max(0, f.qCd - dt);
    if (f.dashCd > 0) f.dashCd = Math.max(0, f.dashCd - dt);
    if (f.dashTimer > 0) f.dashTimer = Math.max(0, f.dashTimer - dt);
    if (f.ledgeCooldown > 0) f.ledgeCooldown = Math.max(0, f.ledgeCooldown - dt);
    if (f.knockbackTimer > 0) f.knockbackTimer = Math.max(0, f.knockbackTimer - dt);
    if (f.ukemiWindow > 0) f.ukemiWindow = Math.max(0, f.ukemiWindow - dt);
    if (f.attackAnim > 0) f.attackAnim = Math.max(0, f.attackAnim - dt);
    if (f.invulnTimer > 0) f.invulnTimer = Math.max(0, f.invulnTimer - dt);
    if (f.supportParachuteCd > 0) f.supportParachuteCd = Math.max(0, f.supportParachuteCd - dt);
    if (f.supportSafetyCd > 0) f.supportSafetyCd = Math.max(0, f.supportSafetyCd - dt);
    if (f.slowTimer > 0) {
      f.slowTimer = Math.max(0, f.slowTimer - dt);
      if (f.slowTimer <= 0) {
        f.slowStrength = 0;
        f.slowSourceId = null;
        f.slowFromDice30 = false;
      }
    }
    if (f.atkBuffTimer > 0) {
      f.atkBuffTimer = Math.max(0, f.atkBuffTimer - dt);
      if (f.atkBuffTimer <= 0) f.atkBuffMult = 1;
    }
    if (f.spdBuffTimer > 0) {
      f.spdBuffTimer = Math.max(0, f.spdBuffTimer - dt);
      if (f.spdBuffTimer <= 0) f.spdBuffMult = 1;
    }
    if (f.atkSpdBuffTimer > 0) {
      f.atkSpdBuffTimer = Math.max(0, f.atkSpdBuffTimer - dt);
      if (f.atkSpdBuffTimer <= 0) f.atkSpdBuffMult = 1;
    }
    if (f.dmgReduceTimer > 0) {
      f.dmgReduceTimer = Math.max(0, f.dmgReduceTimer - dt);
      if (f.dmgReduceTimer <= 0) f.dmgReduceMult = 1;
    }
    if (f.sealTimer > 0) f.sealTimer = Math.max(0, f.sealTimer - dt);
    if (f.infectedTimer > 0) {
      f.infectedTimer = Math.max(0, f.infectedTimer - dt);
      for (const other of this.fighters) {
        if (!other.alive || other.id === f.id || other.sealTimer > 0) continue;
        if (Math.hypot(other.x - f.x, other.z - f.z) < 2.1 && Math.abs(other.y - f.y) < 1.8) {
          const res = this.applyResistance(other, "seal");
          other.sealTimer = Math.max(0.8, 3 * res);
          other.infectedTimer = Math.max(other.infectedTimer, 5);
          this.vfx.spawnFloatingText(other.x, other.y + 2.2, other.z, "\u80FD\u529B\u611F\u67D3\u30FB\u5C01\u5370", "#22c55e");
        }
      }
    }
    for (const cat of ["slow", "freeze", "invert", "warp", "seal"]) {
      const tr = f.resistances[cat];
      if (tr.resetTimer > 0) {
        tr.resetTimer -= dt;
        if (tr.resetTimer <= 0) {
          tr.resetTimer = 0;
          tr.stacks = 0;
        }
      }
    }
    if (f.diceSpinAnim > 0) {
      f.diceSpinAnim = Math.max(0, f.diceSpinAnim - dt);
      f.diceSpinMesh.visible = true;
      const d6 = f.diceSpinMesh.getObjectByName("SpinD6");
      const d100 = f.diceSpinMesh.getObjectByName("SpinD100");
      if (d6) d6.visible = !f.isAwakened;
      if (d100) d100.visible = f.isAwakened;
      f.diceSpinMesh.rotation.x += dt * 16;
      f.diceSpinMesh.rotation.y += dt * 21;
      f.diceSpinMesh.position.y = 2.45 + Math.sin(f.diceSpinAnim * 9) * 0.25;
    } else {
      f.diceSpinMesh.visible = false;
    }
    if (f.starShotTimer > 0) {
      f.starShotTimer = Math.max(0, f.starShotTimer - dt);
      const remainingStars = this.projectiles.some((p) => p.active && p.ownerId === f.id && p.kind === "star_awk");
      if (f.starShotTimer <= 0 || !remainingStars) {
        f.starShotTimer = 0;
        for (const p of this.projectiles) {
          if (p.active && p.ownerId === f.id && p.kind === "star_awk") {
            this.deactivateProjectile(p);
          }
        }
        f.abilityCd = 14;
      }
    }
    if (f.reflectTimer > 0) f.reflectTimer = Math.max(0, f.reflectTimer - dt);
    if (f.zeroGTimer > 0) f.zeroGTimer = Math.max(0, f.zeroGTimer - dt);
    if (f.phaseOutTimer > 0) f.phaseOutTimer = Math.max(0, f.phaseOutTimer - dt);
    if (f.phaseSafeTimer > 0) f.phaseSafeTimer = Math.max(0, f.phaseSafeTimer - dt);
    if (f.umbrellaTimer > 0) f.umbrellaTimer = Math.max(0, f.umbrellaTimer - dt);
    if (f.invertControlTimer > 0) f.invertControlTimer = Math.max(0, f.invertControlTimer - dt);
    if (f.dollFlashTimer > 0) f.dollFlashTimer = Math.max(0, f.dollFlashTimer - dt);
    if (f.bookmarkTimer > 0) {
      f.bookmarkTimer = Math.max(0, f.bookmarkTimer - dt);
      if (f.bookmarkTimer <= 0) f.bookmarkPos = null;
    }
    for (const [srcId, ts] of f.pullSources.entries()) {
      if (this.simTime - ts > 6) f.pullSources.delete(srcId);
    }
    if (f.history.length === 0 || this.simTime - f.history[f.history.length - 1].t >= 0.12) {
      f.history.push({ t: this.simTime, x: f.x, y: f.y, z: f.z, hp: f.hp });
      while (f.history.length > 35) f.history.shift();
    }
    f.shieldMesh.visible = f.reflectTimer > 0;
    f.umbrellaMesh.visible = f.umbrellaTimer > 0;
    f.root.scale.setScalar(f.phaseOutTimer > 0 || f.phaseSafeTimer > 0 ? 0.82 : 1);
    if (f.isAwakened) {
      f.awakenedHalo.rotation.y += dt * 2.4;
    }
    f.dollFreezeRatio = 0;
    if (f.anomalyId === "A-006" && !f.isAwakened && f.dollFlashTimer <= 0) {
      for (const other of this.fighters) {
        if (!other.alive || other.id === f.id) continue;
        const dx = f.x - other.x;
        const dz = f.z - other.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 18 && dist > 0.2) {
          const fx = Math.sin(other.yaw);
          const fz = Math.cos(other.yaw);
          const dot = dx / dist * fx + dz / dist * fz;
          if (dot > 0.65) {
            f.dollFreezeRatio = 0.82;
            break;
          }
        }
      }
    }
    let moveX = 0;
    let moveZ = 0;
    let wantJump = false;
    let wantDash = false;
    let wantUkemi = false;
    let wantAttack = false;
    let wantAbility = false;
    let wantQ = false;
    if (input) {
      const inv = f.invertControlTimer > 0 ? -1 : 1;
      const inX = input.moveX * inv;
      const inZ = input.moveZ * inv;
      const sin = Math.sin(input.cameraYaw);
      const cos = Math.cos(input.cameraYaw);
      moveX = -sin * inZ + cos * inX;
      moveZ = -cos * inZ - sin * inX;
      wantJump = input.jumpPressed;
      wantDash = input.dashPressed;
      wantUkemi = input.ukemiPressed;
      wantAttack = input.attackPressed;
      wantAbility = input.abilityPressed;
      wantQ = input.qPressed;
    } else {
      const ai = this.computeBotIntent(f, dt);
      moveX = ai.moveX;
      moveZ = ai.moveZ;
      wantJump = ai.jump;
      wantDash = ai.dash;
      wantAttack = ai.attack;
      wantAbility = ai.ability;
      wantQ = ai.qSkill;
    }
    if (f.ukemiWindow > 0 && (wantUkemi || wantJump || wantDash)) {
      f.ukemiWindow = 0;
      f.knockbackTimer = 0;
      f.vx *= 0.25;
      f.vz *= 0.25;
      f.vy = Math.max(f.vy, 6.2);
      f.invulnTimer = Math.max(f.invulnTimer, 0.35);
      if (f.isPlayer) this.audio.playUkemi();
      this.vfx.spawnRing(f.x, f.y + 0.6, f.z, 16777215, 0.4, 3.2, 0.28);
      this.vfx.spawnFloatingText(f.x, f.y + 2.2, f.z, "\u53D7\u3051\u8EAB\uFF01", "#ffffff");
    }
    if (f.ledgeGrabTimer > 0 && f.ledgeGrabPos) {
      f.ledgeGrabTimer -= dt;
      f.vx = 0;
      f.vy = 0;
      f.vz = 0;
      f.x = f.ledgeGrabPos.x;
      f.y = f.ledgeGrabPos.y;
      f.z = f.ledgeGrabPos.z;
      if (wantJump) {
        f.ledgeGrabTimer = 0;
        f.ledgeGrabPos = null;
        f.ledgeCooldown = 0.6;
        f.vy = 11.4;
        f.y += 0.6;
        f.airDashUsed = false;
        if (f.isPlayer) this.audio.playJump();
      } else if (wantAttack || wantAbility || f.ledgeGrabTimer <= 0) {
        f.ledgeGrabTimer = 0;
        f.ledgeGrabPos = null;
        f.ledgeCooldown = 0.8;
        if (wantAttack && f.attackCd <= 0) {
          this.performNormalAttack(f, input ? input.cameraYaw : f.yaw);
        }
      }
      f.root.position.set(f.x, f.y, f.z);
      f.root.rotation.y = f.yaw;
      return;
    }
    let moveSpeed = f.isBoss ? 8.2 : 9.4;
    if (f.reflectTimer > 0 && !f.isAwakened) moveSpeed *= 0.55;
    if (f.starShotTimer > 0) moveSpeed *= 0.6;
    if (f.anomalyId === "A-006") {
      moveSpeed *= f.dollFreezeRatio > 0 ? 1 - f.dollFreezeRatio : 1.45;
    }
    if (f.phaseSafeTimer > 0) moveSpeed *= 1.55;
    if (f.dashTimer > 0) moveSpeed *= 1.85;
    if (f.spdBuffTimer > 0) moveSpeed *= f.spdBuffMult;
    if (f.slowTimer > 0) moveSpeed *= Math.max(0.15, 1 - f.slowStrength);
    let onIce = this.activeDisaster === "ABSOLUTE_ZERO";
    const extraAccel = new THREE4.Vector3(0, 0, 0);
    for (const z of this.zones) {
      const dx = f.x - z.x;
      const dz = f.z - z.z;
      const dist2D = Math.hypot(dx, dz);
      if (dist2D < z.radius) {
        if ((z.kind === "ice" || z.kind === "flash_freeze") && Math.abs(f.y - z.y) < 2.2) {
          onIce = true;
          if (z.kind === "flash_freeze" && f.id !== z.ownerId) {
            this.applySlow(f, 0.6, 1, z.ownerId, false);
          }
        } else if (z.kind === "gravity") {
          extraAccel.add(z.gravityDir);
          if (f.zeroGTimer > 0) {
            extraAccel.multiplyScalar(2.4);
            this.events.onInteraction("\u98A8\u8239 \xD7 \u91CD\u529B\u306E\u77F3\uFF1A\u6975\u9650\u91CD\u529B\u52A0\u901F");
          }
        } else if (z.kind === "singularity" && f.id !== z.ownerId) {
          const dist3 = Math.max(0.8, Math.hypot(dx, f.y - z.y, dz));
          extraAccel.x -= dx / dist3 * 28;
          extraAccel.y -= (f.y - z.y) / dist3 * 14;
          extraAccel.z -= dz / dist3 * 28;
          this.registerPullSource(f, z.ownerId);
        }
      }
    }
    const mLen = Math.hypot(moveX, moveZ);
    if (mLen > 0.05) {
      const nx = moveX / mLen;
      const nz = moveZ / mLen;
      if (f.knockbackTimer > 0) {
        f.vx += nx * 16.5 * dt;
        f.vz += nz * 16.5 * dt;
      } else {
        const accel = onIce ? 12 : f.grounded ? 52 : 22;
        f.vx += nx * moveSpeed * Math.min(1, accel * dt * 0.25);
        f.vz += nz * moveSpeed * Math.min(1, accel * dt * 0.25);
        const targetYaw = Math.atan2(nx, nz);
        let diff = targetYaw - f.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        f.yaw += diff * Math.min(1, dt * 14);
      }
    }
    const damping = onIce ? 0.985 : f.grounded ? 0.84 : 0.965;
    const dampPow = Math.pow(damping, dt * 60);
    f.vx *= dampPow;
    f.vz *= dampPow;
    if (wantJump && f.grounded) {
      f.vy = 11.2;
      f.grounded = false;
      if (f.isPlayer) this.audio.playJump();
    }
    const canAirDash = !f.grounded && !f.airDashUsed;
    if (wantDash && f.dashCd <= 0 && (f.grounded || canAirDash)) {
      const isAir = !f.grounded;
      if (isAir) f.airDashUsed = true;
      f.dashCd = 2.2;
      f.dashTimer = 0.24;
      const dx = mLen > 0.05 ? moveX / mLen : Math.sin(f.yaw);
      const dz = mLen > 0.05 ? moveZ / mLen : Math.cos(f.yaw);
      f.vx = dx * (isAir ? 18.5 : 20);
      f.vz = dz * (isAir ? 18.5 : 20);
      if (isAir) f.vy = Math.max(f.vy, 3.8);
      if (f.isPlayer) this.audio.playDash();
      this.vfx.spawnBurst(f.x, f.y + 0.6, f.z, isAir ? 3718648 : 16777215, 8, 4.5, 0.75, 0.25);
      if (isAir && f.isPlayer) {
        this.vfx.spawnFloatingText(f.x, f.y + 2, f.z, "\u7A7A\u4E2D\u30C0\u30C3\u30B7\u30E5", "#38bdf8");
      }
    }
    if (this.mode !== "LOBBY" && f.equippedSupport === "SUP_PARACHUTE" && f.supportParachuteCd <= 0 && !f.grounded && f.y < -2.5 && f.vy < -2) {
      f.supportParachuteCd = 25;
      f.vy = 12.8;
      f.umbrellaTimer = Math.max(f.umbrellaTimer, 3);
      this.vfx.spawnRing(f.x, f.y + 0.5, f.z, 3718648, 0.4, 3.6, 0.35);
      this.vfx.spawnFloatingText(f.x, f.y + 2.2, f.z, "\u975E\u5E38\u7528\u30D1\u30E9\u30B7\u30E5\u30FC\u30C8\u5C55\u958B\uFF01", "#38bdf8");
    }
    if (f.zeroGTimer > 0) {
      f.vy += (-1.2 + extraAccel.y) * dt;
      f.vy = Math.max(-2.5, Math.min(18, f.vy));
    } else {
      f.vx += (this.globalGravity.x + extraAccel.x) * dt;
      f.vy += (this.globalGravity.y + extraAccel.y) * dt;
      f.vz += (this.globalGravity.z + extraAccel.z) * dt;
      if (f.umbrellaTimer > 0 && f.vy < -3.5) {
        f.vy = -3.5;
      }
    }
    const prevY = f.y;
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    f.z += f.vz * dt;
    f.grounded = false;
    if (f.phaseOutTimer <= 0 && this.map) {
      const allPlats = [...this.map.platforms, ...this.chalkPlatforms];
      for (const p of allPlats) {
        if (p.erasedTimer > 0 || p.corruptedTimer > 0) continue;
        const halfW = p.w * 0.5 + 0.38;
        const halfD = p.d * 0.5 + 0.38;
        const topY = p.y + p.h * 0.5;
        const botY = p.y - p.h * 0.5;
        const absX = Math.abs(f.x - p.x);
        const absZ = Math.abs(f.z - p.z);
        if (absX <= halfW && absZ <= halfD) {
          if (f.vy <= 0 && prevY >= topY - 0.55 && f.y <= topY + 0.08) {
            f.y = topY;
            f.vy = 0;
            f.grounded = true;
            f.airDashUsed = false;
            f.consecutiveLedgeGrabs = 0;
            if (p.isHiddenGoal && f.isPlayer) {
              this.events.onUnlockAnomaly("A-X05");
              this.events.onHiddenNodeReached(f.anomalyId);
            }
            if (p.isTemporary && f.isClone && f.ownerId) {
              const ownerClones = this.fighters.filter((c) => c.isClone && c.ownerId === f.ownerId);
              if (ownerClones.length < 3 && Math.random() < dt * 1.4) {
                this.spawnFighter(
                  `clone_dup_${f.ownerId}_${Math.floor(this.simTime * 100)}`,
                  `${f.name} [\u8907\u88FD]`,
                  false,
                  "A-001",
                  0,
                  { isClone: true, ownerId: f.ownerId, pos: new THREE4.Vector3(f.x + 1, f.y + 0.4, f.z) }
                );
                this.events.onFusionDiscovered("FUSION_EDIT_CLAY");
                this.events.onInteraction("\u30C1\u30E7\u30FC\u30AF \xD7 \u7C98\u571F\uFF1A\u5E7E\u4F55\u5B66\u30AF\u30ED\u30FC\u30F3\u5897\u6B96");
              }
            }
          } else if (f.vy > 0 && prevY + 1.75 <= botY + 0.3 && f.y + 1.75 >= botY) {
            f.y = botY - 1.75;
            f.vy = 0;
          }
        } else if (this.mode !== "LOBBY" && !f.isClone && f.ledgeCooldown <= 0 && f.vy < -1 && f.y < topY - 0.25 && f.y > topY - 1.65 && absX <= halfW + 0.75 && absZ <= halfD + 0.75) {
          f.ledgeGrabTimer = 1.8;
          f.ledgeGrabPos = new THREE4.Vector3(f.x, topY - 0.85, f.z);
          const invuln = Math.max(0.12, 0.75 - f.consecutiveLedgeGrabs * 0.25);
          f.consecutiveLedgeGrabs++;
          f.invulnTimer = Math.max(f.invulnTimer, invuln);
          f.vx = 0;
          f.vy = 0;
          f.vz = 0;
          if (f.isPlayer) {
            this.vfx.spawnFloatingText(f.x, f.y + 2, f.z, "\u5D16\u3064\u304B\u307E\u308A [SPACE\u3067\u5FA9\u5E30]", "#eef2f7");
          }
          break;
        }
      }
    }
    if (this.mode === "LOBBY" && f.isPlayer) {
      const distFromOrigin = Math.hypot(f.x, f.z);
      const maxR = LOBBY_HALL_RADIUS - 0.9;
      if (distFromOrigin > maxR && distFromOrigin > 1e-3) {
        const s = maxR / distFromOrigin;
        f.x *= s;
        f.z *= s;
      }
      const cdx = f.x - LOBBY_CENTER_POS.x;
      const cdz = f.z - LOBBY_CENTER_POS.z;
      const cDist = Math.hypot(cdx, cdz);
      const minCenterR = LOBBY_CENTER_POS.radius + 0.55;
      if (cDist < minCenterR) {
        const nx = cDist > 1e-3 ? cdx / cDist : 0;
        const nz = cDist > 1e-3 ? cdz / cDist : 1;
        f.x = LOBBY_CENTER_POS.x + nx * minCenterR;
        f.z = LOBBY_CENTER_POS.z + nz * minCenterR;
      }
    }
    if (wantAttack && f.attackCd <= 0) {
      this.performNormalAttack(f, input ? input.cameraYaw : f.yaw);
    }
    const hasQSkill = f.anomalyId === "A-X06" || f.anomalyId === "A-021" || f.anomalyId === "A-X07";
    if (wantQ && hasQSkill && f.qCd <= 0 && f.sealTimer <= 0) {
      this.performQSkill(f, input ? input.cameraYaw : f.yaw);
    }
    if (wantAbility && f.sealTimer <= 0) {
      if (f.anomalyId === "A-X06" && f.isAwakened && f.starShotTimer > 0) {
        this.triggerCrystalBurst(f);
      } else if (f.abilityCd <= 0) {
        this.performAbility(f, input ? input.cameraYaw : f.yaw);
      }
    }
    if (this.map && f.y < this.map.voidY) {
      if (this.mode === "LOBBY") {
        const sp = this.map.spawns[0] ?? new THREE4.Vector3(0, 1.5, 15.5);
        f.x = sp.x;
        f.y = sp.y;
        f.z = sp.z;
        f.vx = 0;
        f.vy = 0;
        f.vz = 0;
      } else {
        this.eliminateFighter(f, true);
        return;
      }
    }
    f.root.position.set(f.x, f.y, f.z);
    f.root.rotation.y = f.yaw;
    const hSpeed = Math.hypot(f.vx, f.vz);
    if (f.grounded && hSpeed > 0.6) {
      f.walkPhase += dt * Math.min(14, hSpeed * 1.35);
    } else {
      f.walkPhase *= 0.9;
    }
    const swing = Math.sin(f.walkPhase) * 0.55;
    if (f.leftLeg) f.leftLeg.rotation.x = swing;
    if (f.rightLeg) f.rightLeg.rotation.x = -swing;
    if (f.leftArm) f.leftArm.rotation.x = -swing * 0.7;
    if (f.rightArm) {
      if (f.attackAnim > 0) {
        f.rightArm.rotation.x = -Math.sin(f.attackAnim / 0.22 * Math.PI) * 1.9;
      } else {
        f.rightArm.rotation.x = swing * 0.7;
      }
    }
  }
  getCooldownScale(f) {
    let scale = 1;
    if (f.equippedSupport === "SUP_BATTERY") scale *= 0.88;
    if (this.activeDisaster === "ANOMALY_ECLIPSE") scale *= 0.78;
    return scale;
  }
  performNormalAttack(f, aimYaw) {
    const def = ANOMALY_MAP[f.anomalyId] || ANOMALIES[0];
    const atkSpd = f.atkSpdBuffTimer > 0 ? f.atkSpdBuffMult : 1;
    f.attackCd = def.attackCooldown / Math.max(0.5, atkSpd);
    f.attackAnim = 0.22;
    const fx = f.isPlayer ? -Math.sin(aimYaw) : Math.sin(f.yaw);
    const fz = f.isPlayer ? -Math.cos(aimYaw) : Math.cos(f.yaw);
    if (f.isPlayer) f.yaw = Math.atan2(fx, fz);
    if (f.isPlayer) this.audio.playAttack();
    const fxCol = f.isAwakened ? AWAKENING_MAP[f.anomalyId]?.auraColor ?? def.color : def.color;
    this.vfx.spawnBurst(f.x + fx * 1.2, f.y + 1.1, f.z + fz * 1.2, fxCol, f.isAwakened ? 9 : 5, 4, 0.75, 0.2);
    if (f.anomalyId === "A-X06") {
      this.spawnSlashEffect(f.x + fx * 1.6, f.y + 1.15, f.z + fz * 1.6, Math.atan2(fx, fz), f.isAwakened ? 2.6 : 1.8, 0.4, false);
    }
    let dmg = def.damage * (f.atkBuffTimer > 0 ? f.atkBuffMult : 1);
    let kb = def.knockback;
    if (this.activeDisaster === "ANOMALY_ECLIPSE") {
      dmg *= 1.25;
      kb *= 1.15;
    }
    if (f.anomalyId === "A-006" && f.dollFreezeRatio <= 0) {
      dmg *= 1.6;
      kb *= 1.35;
    }
    if (f.superKnockbackReady) {
      kb *= f.isAwakened ? 4.2 : 3.5;
      dmg *= 1.7;
      f.superKnockbackReady = false;
      this.spawnTelegraph(f.x + fx * 1.6, f.y, f.z + fz * 1.6, 3.2, 16711714, 0.28);
      this.vfx.spawnRing(f.x + fx * 1.4, f.y + 1, f.z + fz * 1.4, 16711714, 0.6, 9.5, 0.45);
      this.events.onToast(f.isAwakened ? "\u4E00\u4E07\u500D\u51FA\u529B\u30D2\u30C3\u30C8\uFF01" : "\u767E\u500D\u51FA\u529B\u30D2\u30C3\u30C8\uFF01");
    }
    if (this.voidWarden.active && f.isPlayer) {
      const bdx = this.voidWarden.x - f.x;
      const bdz = this.voidWarden.z - f.z;
      const bDist = Math.hypot(bdx, bdz);
      if (bDist <= def.range + this.voidWarden.hitRadius + 0.8) {
        this.voidWarden.applyDamage(dmg);
        this.vfx.spawnBurst(this.voidWarden.x, this.voidWarden.y + 2, this.voidWarden.z, 16777215, 10, 8);
        this.vfx.spawnFloatingText(this.voidWarden.x, this.voidWarden.y + 4.2, this.voidWarden.z, `-${Math.round(dmg)}`, "#ffffff");
        this.audio.playHit(false);
      }
    }
    for (const target of this.fighters) {
      if (!target.alive || target.id === f.id || target.phaseOutTimer > 0 || target.phaseSafeTimer > 0) continue;
      if (f.isClone && target.id === f.ownerId) continue;
      const dx = target.x - f.x;
      const dy = target.y - f.y;
      const dz = target.z - f.z;
      const dist = Math.hypot(dx, dz);
      if (dist <= def.range + 0.5 && Math.abs(dy) < 2.2) {
        const dot = dist > 0.05 ? dx / dist * fx + dz / dist * fz : 1;
        if (dot > 0.15) {
          if (target.reflectTimer > 0) {
            this.audio.playAbility("A-002");
            this.vfx.spawnRing(target.x, target.y + 1.1, target.z, 9232639, 0.5, 4, 0.3);
            if (target.isPlayer) this.events.onReflectHit(target.anomalyId);
            this.applyHit(target, f, dmg * 1.2, kb * 1.25, -fx, 0.5, -fz, target.anomalyId, false);
            continue;
          }
          let finalDmg = dmg;
          let finalKb = kb;
          if (f.anomalyId === "A-011") {
            const scale = Math.max(0.7, Math.min(2.2, dist / 2.2));
            finalDmg *= scale;
            finalKb *= scale;
          }
          this.applyHit(f, target, finalDmg, finalKb, fx, 0.48, fz, f.anomalyId, false);
          if (f.isPlayer) this.events.onMasteryXp(f.anomalyId, 4);
        }
      }
    }
  }
  performQSkill(f, aimYaw) {
    const cdScale = this.getCooldownScale(f);
    if (f.anomalyId === "A-021") {
      f.qCd = 15 * cdScale;
      f.diceSpinAnim = 0.85;
      f.lastDiceRollTime = this.simTime;
      f.lastDiceWasAwakened = f.isAwakened;
      if (f.isPlayer) {
        this.events.onAbilityUse("A-021");
        this.events.onMasteryXp("A-021", 8);
      }
      if (!f.isAwakened) {
        const roll = Math.floor(Math.random() * 6) + 1;
        f.lastDiceRoll = roll;
        let label = "";
        let tier = "neutral";
        if (f.isPlayer) {
          if (roll === 6) {
            f.diceConsecSix++;
            this.events.onDiceQuestProgress("consec_six", f.diceConsecSix);
          } else {
            f.diceConsecSix = 0;
          }
          f.diceBetQUses++;
          this.events.onDiceQuestProgress("bet_update", Math.min(30, f.diceBetQUses) + Math.min(20, f.diceBetKills));
        }
        if (roll === 1) {
          label = "\u81EA\u5206\u306B10\u30C0\u30E1\u30FC\u30B8";
          tier = "fumble";
          if (this.mode !== "LOBBY") {
            f.hp = Math.max(1, f.hp - 10);
            f.damageTaken += 10;
          }
          f.diceOneHurtTime = this.simTime;
          this.vfx.spawnBurst(f.x, f.y + 1.2, f.z, 15082543, 16, 8);
          if (f.isPlayer) this.audio.playDiceFumble1();
        } else if (roll === 2) {
          label = "\u81EA\u5206\u306E\u79FB\u52D5\u901F\u5EA6 5\u79D2\u959320%\u4F4E\u4E0B";
          tier = "bad";
          f.slowStrength = Math.max(f.slowStrength, 0.2);
          f.slowTimer = Math.max(f.slowTimer, 5);
          f.slowSourceId = null;
          f.slowFromDice30 = false;
          this.vfx.spawnRing(f.x, f.y + 0.5, f.z, 6583435, 0.5, 4, 0.4);
          if (f.isPlayer) this.audio.playDiceRoll();
        } else if (roll === 3) {
          label = "\u901A\u5E38\u653B\u6483\u529B 10\u79D2\u959320%\u4E0A\u6607";
          tier = "good";
          f.atkBuffMult = Math.max(f.atkBuffMult, 1.2);
          f.atkBuffTimer = 10;
          this.vfx.spawnRing(f.x, f.y + 0.8, f.z, 16347926, 0.4, 4.5, 0.4);
          if (f.isPlayer) this.audio.playDiceRoll();
        } else if (roll === 4) {
          label = "\u79FB\u52D5\u901F\u5EA6 10\u79D2\u959330%\u4E0A\u6607";
          tier = "good";
          f.spdBuffMult = Math.max(f.spdBuffMult, 1.3);
          f.spdBuffTimer = 10;
          this.vfx.spawnRing(f.x, f.y + 0.8, f.z, 3718648, 0.4, 4.5, 0.4);
          if (f.isPlayer) this.audio.playDiceRoll();
        } else if (roll === 5) {
          label = "HP\u309230\u56DE\u5FA9";
          tier = "good";
          f.hp = Math.min(f.maxHp, f.hp + 30);
          this.vfx.spawnRing(f.x, f.y + 0.8, f.z, 3462041, 0.4, 4.5, 0.4);
          if (f.isPlayer) this.audio.playDiceRoll();
        } else {
          label = "\u653B\u6483\u529B\uFF06\u79FB\u52D5\u901F\u5EA6 10\u79D2\u959350%\u4E0A\u6607";
          tier = "good";
          f.atkBuffMult = Math.max(f.atkBuffMult, 1.5);
          f.atkBuffTimer = 10;
          f.spdBuffMult = Math.max(f.spdBuffMult, 1.5);
          f.spdBuffTimer = 10;
          this.vfx.spawnRing(f.x, f.y + 1, f.z, 12616956, 0.5, 6.2, 0.5);
          this.vfx.spawnBurst(f.x, f.y + 1.2, f.z, 15324671, 22, 9);
          if (f.isPlayer) this.audio.playUnlock();
        }
        f.lastDiceRollLabel = label;
        this.vfx.spawnFloatingText(f.x, f.y + 2.6, f.z, `1D6: [${roll}] ${label}`, tier === "bad" || tier === "fumble" ? "#ff4752" : "#c084fc");
        if (f.isPlayer) {
          this.events.onDiceRoll(roll, false, label, tier);
        }
      } else {
        const roll = Math.floor(Math.random() * 100) + 1;
        f.lastDiceRoll = roll;
        let label = "";
        let tier = "neutral";
        if (roll <= 5) {
          label = roll === 1 ? "\u5927\u5931\u6557\uFF01\u81EA\u5206\u306B20\u30C0\u30E1\u30FC\u30B8" : "\u81EA\u5206\u306B20\u30C0\u30E1\u30FC\u30B8";
          tier = roll === 1 ? "fumble" : "bad";
          if (this.mode !== "LOBBY") {
            f.hp = Math.max(1, f.hp - 20);
            f.damageTaken += 20;
          }
          this.vfx.spawnBurst(f.x, f.y + 1.2, f.z, 15082543, roll === 1 ? 30 : 16, 10);
          this.vfx.spawnRing(f.x, f.y + 0.6, f.z, 10033947, 0.5, roll === 1 ? 8 : 4.5, 0.5);
          if (f.isPlayer) {
            if (roll === 1) {
              this.audio.playDiceFumble1();
              this.vfx.addShake(0.75);
            } else {
              this.audio.playDiceRoll();
            }
          }
        } else if (roll <= 15) {
          label = "5\u79D2\u9593 \u79FB\u52D5\u901F\u5EA630%\u4F4E\u4E0B";
          tier = "bad";
          f.slowStrength = Math.max(f.slowStrength, 0.3);
          f.slowTimer = Math.max(f.slowTimer, 5);
          f.slowSourceId = null;
          f.slowFromDice30 = false;
          if (f.isPlayer) this.audio.playDiceRoll();
        } else if (roll <= 25) {
          label = "HP\u309210\u56DE\u5FA9";
          tier = "good";
          f.hp = Math.min(f.maxHp, f.hp + 10);
          this.vfx.spawnRing(f.x, f.y + 0.8, f.z, 3462041, 0.4, 4.2, 0.4);
          if (f.isPlayer) this.audio.playDiceRoll();
        } else if (roll <= 40) {
          label = "10\u79D2\u9593 \u653B\u6483\u529B20%\u4E0A\u6607";
          tier = "good";
          f.atkBuffMult = Math.max(f.atkBuffMult, 1.2);
          f.atkBuffTimer = 10;
          if (f.isPlayer) this.audio.playDiceRoll();
        } else if (roll <= 55) {
          label = "10\u79D2\u9593 \u79FB\u52D5\u901F\u5EA630%\u4E0A\u6607";
          tier = "good";
          f.spdBuffMult = Math.max(f.spdBuffMult, 1.3);
          f.spdBuffTimer = 10;
          if (f.isPlayer) this.audio.playDiceRoll();
        } else if (roll <= 70) {
          label = "10\u79D2\u9593 \u653B\u6483\u901F\u5EA640%\u4E0A\u6607";
          tier = "good";
          f.atkSpdBuffMult = Math.max(f.atkSpdBuffMult, 1.4);
          f.atkSpdBuffTimer = 10;
          if (f.isPlayer) this.audio.playDiceRoll();
        } else if (roll <= 80) {
          label = "10\u79D2\u9593 \u53D7\u3051\u308B\u30C0\u30E1\u30FC\u30B850%\u8EFD\u6E1B";
          tier = "good";
          f.dmgReduceMult = Math.min(f.dmgReduceMult, 0.5);
          f.dmgReduceTimer = 10;
          this.vfx.spawnRing(f.x, f.y + 1, f.z, 6333946, 0.5, 5, 0.45);
          if (f.isPlayer) this.audio.playDiceRoll();
        } else if (roll <= 90) {
          label = "10\u79D2\u9593 \u653B\u6483\u529B\uFF06\u79FB\u52D5\u901F\u5EA650%\u4E0A\u6607";
          tier = "good";
          f.atkBuffMult = Math.max(f.atkBuffMult, 1.5);
          f.atkBuffTimer = 10;
          f.spdBuffMult = Math.max(f.spdBuffMult, 1.5);
          f.spdBuffTimer = 10;
          this.vfx.spawnRing(f.x, f.y + 1, f.z, 12616956, 0.5, 6, 0.45);
          if (f.isPlayer) this.audio.playUnlock();
        } else if (roll <= 95) {
          label = "HP\u3092\u5168\u56DE\u5FA9";
          tier = "good";
          f.hp = f.maxHp;
          this.vfx.spawnRing(f.x, f.y + 1, f.z, 3462041, 0.5, 6.5, 0.5);
          if (f.isPlayer) this.audio.playUnlock();
        } else if (roll <= 99) {
          label = "10\u79D2\u9593 \u653B\u6483\u529B2\u500D";
          tier = "good";
          f.atkBuffMult = Math.max(f.atkBuffMult, 2);
          f.atkBuffTimer = 10;
          this.vfx.spawnRing(f.x, f.y + 1, f.z, 16347926, 0.5, 7, 0.5);
          if (f.isPlayer) this.audio.playUnlock();
        } else {
          label = "\u5927\u6210\u529F\u300C\u904B\u547D\u306E\u795D\u798F\u300D\u5168\u5F37\u5316\u767A\u52D5\uFF01";
          tier = "crit";
          f.hp = f.maxHp;
          f.atkBuffMult = 2;
          f.atkBuffTimer = 10;
          f.spdBuffMult = 1.5;
          f.spdBuffTimer = 10;
          f.atkSpdBuffMult = 1.5;
          f.atkSpdBuffTimer = 10;
          f.dmgReduceMult = 0.5;
          f.dmgReduceTimer = 10;
          this.vfx.spawnRing(f.x, f.y + 0.6, f.z, 16436245, 0.8, 12, 0.75);
          this.vfx.spawnRing(f.x, f.y + 1.5, f.z, 16777215, 0.4, 9, 0.6);
          this.vfx.spawnBurst(f.x, f.y + 1.4, f.z, 16436245, 42, 14, 1.4, 0.85);
          if (f.isPlayer) {
            this.audio.playDiceCrit100();
            this.vfx.addShake(0.85);
          }
        }
        f.lastDiceRollLabel = label;
        this.vfx.spawnFloatingText(
          f.x,
          f.y + 2.7,
          f.z,
          `1D100: [${roll}] ${label}`,
          tier === "crit" ? "#facc15" : tier === "fumble" || tier === "bad" ? "#ff4752" : "#e9d5ff"
        );
        if (f.isPlayer) {
          this.events.onDiceRoll(roll, true, label, tier);
        }
      }
      return;
    }
    if (f.anomalyId === "A-X07") {
      f.qCd = 20 * cdScale;
      const fx2 = f.isPlayer ? -Math.sin(aimYaw) : Math.sin(f.yaw);
      const fz2 = f.isPlayer ? -Math.cos(aimYaw) : Math.cos(f.yaw);
      const tx = f.x + fx2 * 3.8;
      const ty = f.y;
      const tz = f.z + fz2 * 3.8;
      if (f.isPlayer) {
        this.audio.playWaterSplash();
        this.events.onAbilityUse("A-X07");
      }
      if (f.isAwakened && f.isPlayer) {
        const tempA = Math.floor(Math.random() * 100) + 1;
        const tempB = Math.floor(Math.random() * 100) + 1;
        this.pendingBathChoice = {
          active: true,
          ownerId: f.id,
          x: tx,
          y: ty,
          z: tz,
          tempA,
          tempB,
          remaining: 5
        };
        this.events.onToast(`\u6E29\u6CC9\u30AC\u30C1\u30E3\u62BD\u9078\uFF1A[1] ${tempA}\u2103 / [2] ${tempB}\u2103 \u3092\u9078\u629E\uFF01`);
      } else {
        const temp = Math.floor(Math.random() * 100) + 1;
        this.summonBathtub(f, tx, ty, tz, temp, f.isAwakened, false);
      }
      return;
    }
    if (f.anomalyId !== "A-X06") return;
    const isAwk = f.isAwakened;
    const width = isAwk ? 5 : 2;
    const length = 3;
    f.qCd = (isAwk ? 6 : 5) * cdScale;
    f.attackAnim = 0.24;
    const fx = f.isPlayer ? -Math.sin(aimYaw) : Math.sin(f.yaw);
    const fz = f.isPlayer ? -Math.cos(aimYaw) : Math.cos(f.yaw);
    const yaw = Math.atan2(fx, fz);
    if (f.isPlayer) {
      f.yaw = yaw;
      this.audio.playAbility("A-X06");
      this.events.onAbilityUse("A-X06");
      this.events.onMasteryXp("A-X06", 6);
    }
    this.spawnSlashEffect(f.x + fx * (length * 0.55), f.y + 1.15, f.z + fz * (length * 0.55), yaw, width, length, true);
    this.vfx.spawnBurst(f.x + fx * 1.8, f.y + 1.15, f.z + fz * 1.8, 16777215, isAwk ? 18 : 10, 7, 0.9, 0.28);
    const rx = fz;
    const rz = -fx;
    const hitIds = /* @__PURE__ */ new Set();
    for (const target of this.fighters) {
      if (!target.alive || target.id === f.id || target.phaseOutTimer > 0 || target.phaseSafeTimer > 0) continue;
      if (hitIds.has(target.id)) continue;
      const dx = target.x - f.x;
      const dy = target.y - f.y;
      const dz = target.z - f.z;
      const fwd = dx * fx + dz * fz;
      const lat = Math.abs(dx * rx + dz * rz);
      if (fwd >= -0.4 && fwd <= length + 0.55 && lat <= width * 0.5 + 0.45 && Math.abs(dy) <= 2.4) {
        hitIds.add(target.id);
        this.applyHit(f, target, 12, isAwk ? 17 : 14, fx, 0.48, fz, "A-X06", false, "x_slash");
      }
    }
    if (this.voidWarden.active && f.isPlayer) {
      const dx = this.voidWarden.x - f.x;
      const dz = this.voidWarden.z - f.z;
      const fwd = dx * fx + dz * fz;
      const lat = Math.abs(dx * rx + dz * rz);
      if (fwd >= -1 && fwd <= length + this.voidWarden.hitRadius + 0.5 && lat <= width * 0.5 + this.voidWarden.hitRadius) {
        this.voidWarden.applyDamage(12);
        this.vfx.spawnFloatingText(this.voidWarden.x, this.voidWarden.y + 4.4, this.voidWarden.z, "-12 [X-SLASH]", "#ffffff");
        this.audio.playHit(true);
      }
    }
  }
  triggerCrystalBurst(f) {
    if (f.starShotTimer <= 0) return;
    const stars = this.projectiles.filter((p) => p.active && p.ownerId === f.id && p.kind === "star_awk");
    f.starShotTimer = 0;
    f.abilityCd = 14;
    if (stars.length === 0) return;
    if (f.isPlayer) {
      this.audio.playAbility("A-X06");
      this.vfx.addShake(0.45);
      this.events.onToast("CRYSTAL BURST // \u7D50\u6676\u5206\u88C2\u767A\u52D5\uFF01");
    }
    for (const st of stars) {
      const sx = st.x, sy = st.y, sz = st.z;
      st.active = false;
      st.mesh.visible = false;
      this.vfx.spawnRing(sx, sy, sz, 16777215, 0.3, 3.2, 0.25);
      for (let k = 0; k < 5; k++) {
        const ang = k / 5 * Math.PI * 2;
        this.spawnProjectile(
          f,
          "A-X06",
          "crystal",
          Math.sin(ang),
          0,
          Math.cos(ang),
          20,
          3,
          6,
          16777215,
          0,
          { ox: sx, oy: sy, oz: sz, life: 0.65, maxDist: 5.4, scale: 0.62 }
        );
      }
    }
  }
  performAbility(f, aimYaw, overrideAnomalyId) {
    const aid = overrideAnomalyId ?? f.anomalyId;
    const def = ANOMALY_MAP[aid] || ANOMALIES[0];
    const awk = AWAKENING_MAP[aid];
    const useAwakened = !overrideAnomalyId && f.isAwakened && Boolean(awk);
    if (!overrideAnomalyId && !(aid === "A-X06" && useAwakened)) {
      f.abilityCd = (useAwakened && awk ? awk.cooldown : def.cooldown) * this.getCooldownScale(f);
    }
    const fx = f.isPlayer ? -Math.sin(aimYaw) : Math.sin(f.yaw);
    const fz = f.isPlayer ? -Math.cos(aimYaw) : Math.cos(f.yaw);
    if (f.isPlayer) {
      f.yaw = Math.atan2(fx, fz);
      this.audio.playAbility(aid);
      if (!overrideAnomalyId) {
        this.events.onAbilityUse(aid);
        this.events.onMasteryXp(aid, 7);
      }
    }
    if (useAwakened && awk) {
      this.performAwakenedAbility(f, aimYaw, aid, fx, fz, awk.auraColor);
      return;
    }
    switch (aid) {
      case "A-001":
        this.spawnProjectile(f, aid, "wave", fx, 0, fz, 22, 14, 17, def.color);
        this.vfx.spawnRing(f.x + fx * 1.2, f.y + 1, f.z + fz * 1.2, def.color, 0.4, 3.2, 0.3);
        break;
      case "A-002":
        f.reflectTimer = 2.2;
        f.reflectMulti = false;
        this.vfx.spawnRing(f.x, f.y + 1, f.z, 9232639, 0.5, 3.5, 0.35);
        break;
      case "A-003": {
        const targetTime = this.simTime - 3;
        let sample = f.history[0];
        for (const h of f.history) {
          if (h.t <= targetTime) sample = h;
        }
        if (sample) {
          const wasFallingOut = f.y < -2.2 && sample.y >= -0.5;
          this.vfx.spawnBurst(f.x, f.y + 1, f.z, 16762967, 14, 7);
          f.x = sample.x;
          f.y = sample.y + 0.25;
          f.z = sample.z;
          f.vx = 0;
          f.vy = 0;
          f.vz = 0;
          f.hp = Math.min(f.maxHp, sample.hp);
          this.vfx.spawnRing(f.x, f.y + 0.6, f.z, 16762967, 0.5, 4.2, 0.4);
          if (wasFallingOut && f.isPlayer) {
            this.events.onClockSurvive();
            this.events.onToast("\u58CA\u308C\u305F\u6642\u8A08\uFF1A\u5834\u5916\u843D\u4E0B\u304B\u3089\u751F\u9084\uFF01");
          }
        }
        break;
      }
      case "A-004":
        this.spawnProjectile(f, aid, "balloon", fx, 0.05, fz, 19, 8, 10, 16054266);
        break;
      case "A-005": {
        const roll = Math.floor(Math.random() * 5);
        this.vfx.spawnRing(f.x, f.y + 0.8, f.z, 16720435, 0.6, 11, 0.5);
        this.vfx.addShake(0.75);
        if (roll === 0) {
          if (f.isPlayer) this.events.onToast("\u30DC\u30BF\u30F3\u7570\u5E38\uFF1A\u5168\u65B9\u4F4D\u5927\u5439\u98DB\u30D0\u30FC\u30B9\u30C8\uFF01");
          for (const t of this.fighters) {
            if (!t.alive || t.id === f.id) continue;
            const dx = t.x - f.x, dz = t.z - f.z, d = Math.hypot(dx, dz);
            if (d < 13) this.applyHit(f, t, 22, 27, dx / (d || 1), 0.72, dz / (d || 1), aid, true);
          }
        } else if (roll === 1) {
          if (f.isPlayer) this.events.onToast("\u30DC\u30BF\u30F3\u7570\u5E38\uFF1A\u5C40\u6240\u7121\u91CD\u529B\u30D5\u30A3\u30FC\u30EB\u30C9\uFF01");
          for (const t of this.fighters) {
            if (t.alive && Math.hypot(t.x - f.x, t.z - f.z) < 12) {
              t.zeroGTimer = 4;
              t.vy = 9.5;
            }
          }
        } else if (roll === 2) {
          if (f.isPlayer) this.events.onToast("\u30DC\u30BF\u30F3\u7570\u5E38\uFF1A\u66B4\u8D70\u885D\u6483\uFF08\u81EA\u50B7\uFF0B\u5E83\u57DF\u5439\u98DB\uFF09");
          f.hp = Math.max(10, f.hp - 12);
          f.vy = 13;
          for (const t of this.fighters) {
            if (!t.alive || t.id === f.id) continue;
            const dx = t.x - f.x, dz = t.z - f.z, d = Math.hypot(dx, dz);
            if (d < 10) this.applyHit(f, t, 26, 25, dx / (d || 1), 0.7, dz / (d || 1), aid, true);
          }
        } else if (roll === 3) {
          if (f.isPlayer) this.events.onToast("\u30DC\u30BF\u30F3\u7570\u5E38\uFF1A\u8D85\u5E83\u57DF\u6C37\u7D50\u6CE2\uFF01");
          this.spawnZone(f.id, "ice", f.x, f.y, f.z, 10.5, 7, new THREE4.Vector3(), 8118527);
        } else {
          if (f.isPlayer) this.events.onToast("\u30DC\u30BF\u30F3\u7570\u5E38\uFF1A\u5168\u65B9\u4F4D\u30BD\u30CB\u30C3\u30AF\u9023\u5C04\uFF01");
          for (let k = 0; k < 6; k++) {
            const ang = k / 6 * Math.PI * 2;
            this.spawnProjectile(f, aid, "wave", Math.sin(ang), 0, Math.cos(ang), 20, 18, 22, 16720435);
          }
        }
        break;
      }
      case "A-006":
        f.dollFlashTimer = 3.2;
        f.vx += fx * 15;
        f.vz += fz * 15;
        this.vfx.spawnRing(f.x, f.y + 1, f.z, 14206386, 0.5, 6.5, 0.35);
        break;
      case "A-007": {
        for (let i = this.portals.length - 1; i >= 0; i--) {
          if (this.portals[i].ownerId === f.id) {
            this.dynamicGroup.remove(this.portals[i].meshA);
            this.dynamicGroup.remove(this.portals[i].meshB);
            this.portals.splice(i, 1);
          }
        }
        const posA = new THREE4.Vector3(f.x + fx * 2.2, f.y + 1.3, f.z + fz * 2.2);
        const posB = new THREE4.Vector3(f.x + fx * 13.5, f.y + 2.2, f.z + fz * 13.5);
        const pGeo = new THREE4.TorusGeometry(1.1, 0.14, 10, 24);
        const mA = new THREE4.Mesh(pGeo, new THREE4.MeshBasicMaterial({ color: 4114687 }));
        const mB = new THREE4.Mesh(pGeo, new THREE4.MeshBasicMaterial({ color: 16729938 }));
        mA.position.copy(posA);
        mB.position.copy(posB);
        this.dynamicGroup.add(mA);
        this.dynamicGroup.add(mB);
        this.portals.push({ ownerId: f.id, a: posA, b: posB, life: 11, meshA: mA, meshB: mB });
        f.x = posB.x;
        f.y = posB.y;
        f.z = posB.z;
        this.vfx.spawnRing(posB.x, posB.y, posB.z, 4114687, 0.4, 3.5, 0.35);
        break;
      }
      case "A-008":
        f.phaseOutTimer = 1.6;
        this.vfx.spawnBurst(f.x, f.y + 1, f.z, 10135746, 12, 5);
        break;
      case "A-009": {
        const copied = f.copiedAnomalyId;
        if (copied && copied !== "A-009") {
          if (copied === "A-003") this.events.onInteraction("\u7A7A\u767D\u306E\u56F3\u9451 \xD7 \u58CA\u308C\u305F\u6642\u8A08\uFF1A\u6642\u9593\u5DFB\u304D\u623B\u3057\u8EE2\u5199");
          else this.events.onInteraction(`\u7A7A\u767D\u306E\u56F3\u9451\uFF1A${ANOMALY_MAP[copied]?.name ?? copied} \u3092\u8EE2\u5199\u767A\u52D5`);
          this.performAbility(f, aimYaw, copied);
        } else {
          this.spawnProjectile(f, aid, "wave", fx, 0, fz, 20, 12, 14, 16777215);
        }
        break;
      }
      case "A-010": {
        const nearPuddle = this.waterPuddles.find((wp) => Math.hypot(wp.x - f.x, wp.z - f.z) < 9.5);
        if (nearPuddle) {
          this.spawnZone(f.id, "flash_freeze", nearPuddle.x, nearPuddle.y + 0.08, nearPuddle.z, 10.5, 9, new THREE4.Vector3(), 3718648);
          this.vfx.spawnRing(nearPuddle.x, nearPuddle.y + 0.3, nearPuddle.z, 3718648, 0.6, 10.5, 0.5);
          this.events.onInteraction("\u6B69\u304F\u51B7\u8535\u5EAB \xD7 \u6C34\u305F\u307E\u308A\uFF1A\u6975\u6C37\u7D50\u30D5\u30A3\u30FC\u30EB\u30C9");
          this.events.onFusionDiscovered("FUSION_FRIDGE_WATER");
        } else {
          this.spawnZone(f.id, "ice", f.x, f.y + 0.08, f.z, 7.5, 8, new THREE4.Vector3(), 8118527);
          this.vfx.spawnRing(f.x, f.y + 0.2, f.z, 8118527, 0.6, 7.5, 0.45);
        }
        break;
      }
      case "A-011": {
        this.vfx.spawnBurst(f.x + fx * 6, f.y + 1.1, f.z + fz * 6, 14015976, 10, 6);
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id || t.phaseOutTimer > 0) continue;
          const dx = t.x - f.x, dz = t.z - f.z, dist = Math.hypot(dx, dz);
          if (dist < 18 && Math.abs(t.y - f.y) < 2.5) {
            const dot = dx / (dist || 1) * fx + dz / (dist || 1) * fz;
            if (dot > 0.88) {
              const mult = Math.max(0.7, Math.min(2.3, dist / 6.5));
              this.applyHit(f, t, 14 * mult, 15 * mult, fx, 0.45, fz, aid, false);
              this.vfx.spawnFloatingText(t.x, t.y + 2.3, t.z, `${dist.toFixed(1)}m x${mult.toFixed(1)}`, "#d5dde8");
            }
          }
        }
        break;
      }
      case "A-012":
        f.umbrellaTimer = 4.5;
        f.vy = Math.max(f.vy, 9.8);
        f.grounded = false;
        this.vfx.spawnRing(f.x, f.y + 0.5, f.z, 11196671, 0.5, 4, 0.35);
        this.spawnWaterPuddle(f.id, f.x, f.y, f.z, 3.2, 16);
        break;
      case "A-013": {
        this.spawnTelegraph(f.x, f.y, f.z, 8.5, 16739125, 0.24);
        this.vfx.spawnRing(f.x, f.y + 0.9, f.z, 16739125, 0.8, 8.5, 0.42);
        this.vfx.addShake(0.45);
        const blastAt = (bx, bz) => {
          for (const t of this.fighters) {
            if (!t.alive || t.id === f.id || t.phaseOutTimer > 0) continue;
            const dx = t.x - bx, dz = t.z - bz, dist = Math.hypot(dx, dz);
            if (dist < 8.5) {
              if (t.umbrellaTimer > 0) {
                t.vy = Math.max(t.vy, 14.5);
                t.spdBuffMult = Math.max(t.spdBuffMult, 1.35);
                t.spdBuffTimer = Math.max(t.spdBuffTimer, 4);
                this.events.onFusionDiscovered("FUSION_UMBRELLA_WIND");
                this.events.onInteraction("\u900F\u660E\u306A\u5098 \xD7 \u9A12\u304C\u3057\u3044\u30E9\u30B8\u30AA\uFF1A\u6210\u5C64\u570F\u30B0\u30E9\u30A4\u30C9");
              } else {
                this.applyHit(f, t, 15, 21, dx / (dist || 1), 0.55, dz / (dist || 1), aid, false);
              }
            }
          }
        };
        blastAt(f.x, f.z);
        for (const pr of this.portals) {
          const dA = Math.hypot(f.x - pr.a.x, f.z - pr.a.z);
          const dB = Math.hypot(f.x - pr.b.x, f.z - pr.b.z);
          if (dA < 6 || dB < 6) {
            const out = dA < dB ? pr.b : pr.a;
            this.vfx.spawnRing(out.x, out.y, out.z, 16739125, 0.8, 9, 0.45);
            blastAt(out.x, out.z);
            this.events.onFusionDiscovered("FUSION_DOOR_RADIO");
            this.events.onInteraction("\u884C\u304D\u5148\u306E\u306A\u3044\u6249 \xD7 \u9A12\u304C\u3057\u3044\u30E9\u30B8\u30AA\uFF1A\u5171\u9CF4\u7A7A\u9593\u7832");
            break;
          }
        }
        break;
      }
      case "A-014": {
        const repel = f.magnetRepelNext;
        f.magnetRepelNext = !f.magnetRepelNext;
        const col = repel ? 16729938 : 5155038;
        this.vfx.spawnRing(f.x, f.y + 1, f.z, col, repel ? 0.8 : 9, repel ? 10.5 : 0.8, 0.4);
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id || t.phaseOutTimer > 0) continue;
          const dx = t.x - f.x, dz = t.z - f.z, dist = Math.hypot(dx, dz);
          if (dist < 11.5 && dist > 0.2) {
            const nx = dx / dist, nz = dz / dist;
            const onIce = this.zones.some((z) => (z.kind === "ice" || z.kind === "flash_freeze") && Math.hypot(t.x - z.x, t.z - z.z) < z.radius);
            const boost = onIce ? 2.1 : 1;
            if (onIce) this.events.onInteraction("\u51B7\u8535\u5EAB \xD7 \u78C1\u77F3\uFF1A\u6C37\u7D50\u8D85\u9AD8\u901F\u6ED1\u8D70");
            if (repel) {
              t.vx += nx * 19 * boost;
              t.vy += 4.5;
              t.vz += nz * 19 * boost;
            } else {
              t.vx -= nx * 18 * boost;
              t.vy += 3;
              t.vz -= nz * 18 * boost;
              this.registerPullSource(t, f.id);
            }
          }
        }
        break;
      }
      case "A-015": {
        const probeX = f.x + fx * 6.5, probeZ = f.z + fz * 6.5;
        const candidates = [...this.map?.platforms ?? [], ...this.chalkPlatforms];
        let best = null;
        let bestD = 9.5;
        for (const p of candidates) {
          if (!p.erasable || p.erasedTimer > 0) continue;
          const d = Math.hypot(p.x - probeX, p.z - probeZ);
          if (d < bestD) {
            bestD = d;
            best = p;
          }
        }
        if (best) {
          best.erasedTimer = 5;
          this.vfx.spawnBurst(best.x, best.y + 0.5, best.z, 15856629, 16, 7);
          if (best.isTemporary) this.events.onInteraction("\u6D88\u3057\u30B4\u30E0 \xD7 \u30C1\u30E7\u30FC\u30AF\uFF1A\u7A7A\u4E2D\u8DB3\u5834\u62B9\u6D88");
        }
        break;
      }
      case "A-016":
        this.spawnChalkPlatform(f.x + fx * 3.4, f.y + (f.grounded ? 1.4 : -0.4), f.z + fz * 3.4, 9.5);
        break;
      case "A-017":
        this.spawnProjectile(f, aid, "remote", fx, 0, fz, 17, 10, 11, 16731501);
        break;
      case "A-018": {
        let best = null;
        let bestD = 14;
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          const d = Math.hypot(t.x - f.x, t.z - f.z);
          if (d < bestD) {
            bestD = d;
            best = t;
          }
        }
        if (best) this.createTether(f, best, 6, 6.8);
        break;
      }
      case "A-019": {
        const existing = this.fighters.find((c) => c.isClone && c.ownerId === f.id);
        if (existing) existing.cloneLife = 0;
        f.hp = Math.max(10, f.hp - 10);
        this.spawnFighter(`clone_${f.id}_${Math.floor(this.simTime * 10)}`, `${f.name} [\u5206\u8EAB]`, false, "A-001", 0, {
          isClone: true,
          ownerId: f.id,
          pos: new THREE4.Vector3(f.x + fx * 1.8, f.y + 0.5, f.z + fz * 1.8)
        });
        this.vfx.spawnBurst(f.x + fx * 1.8, f.y + 1, f.z + fz * 1.8, 12107980, 14, 6);
        break;
      }
      case "A-020":
        this.spawnZone(f.id, "gravity", f.x + fx * 6.5, f.y + 1.5, f.z + fz * 6.5, 6.5, 6, new THREE4.Vector3(fx * 12, 34, fz * 12), 10182117);
        break;
      case "A-021": {
        const slowPct = Math.floor(Math.random() * 31);
        this.spawnProjectile(
          f,
          aid,
          "dice_normal",
          fx,
          0.02,
          fz,
          24,
          8,
          10,
          11032055,
          0,
          { diceSlowPct: slowPct, life: 2.8 }
        );
        this.vfx.spawnRing(f.x + fx * 1.1, f.y + 1.1, f.z + fz * 1.1, 11032055, 0.3, 2.5, 0.25);
        break;
      }
      case "A-X01":
        f.reflectTimer = 2.8;
        f.reflectMulti = true;
        for (const off of [-0.35, 0, 0.35]) {
          const ang = Math.atan2(fx, fz) + off;
          this.spawnProjectile(f, aid, "mirror_bolt", Math.sin(ang), 0, Math.cos(ang), 25, 16, 17, 10416383);
        }
        this.vfx.spawnRing(f.x, f.y + 1, f.z, 10416383, 0.5, 6, 0.4);
        break;
      case "A-X02":
        this.spawnZone(f.id, "singularity", f.x + fx * 7.5, f.y + 1.8, f.z + fz * 7.5, 12, 4.8, new THREE4.Vector3(), 16726116);
        break;
      case "A-X03":
        if (!f.bookmarkPos) {
          f.bookmarkPos = new THREE4.Vector3(f.x, f.y, f.z);
          f.bookmarkTimer = 20;
          f.abilityCd = 1;
          this.vfx.spawnRing(f.x, f.y + 0.3, f.z, 62932, 0.4, 3, 0.4);
          if (f.isPlayer) this.events.onToast("\u5B58\u5728\u3057\u306A\u3044\u8A18\u9332\uFF1A\u73FE\u5728\u5EA7\u6A19\u3092\u523B\u5370");
        } else {
          this.vfx.spawnBurst(f.x, f.y + 1, f.z, 62932, 14, 7);
          f.x = f.bookmarkPos.x;
          f.y = f.bookmarkPos.y + 0.3;
          f.z = f.bookmarkPos.z;
          f.vx = 0;
          f.vy = 0;
          f.vz = 0;
          f.bookmarkPos = null;
          f.bookmarkTimer = 0;
          this.vfx.spawnRing(f.x, f.y + 0.8, f.z, 62932, 0.5, 7, 0.45);
          for (const t of this.fighters) {
            if (!t.alive || t.id === f.id) continue;
            const d = Math.hypot(t.x - f.x, t.z - f.z);
            if (d < 6.5) this.applyHit(f, t, 16, 19, (t.x - f.x) / (d || 1), 0.6, (t.z - f.z) / (d || 1), aid, false);
          }
        }
        break;
      case "A-X04":
        f.superKnockbackReady = true;
        this.vfx.spawnRing(f.x, f.y + 1, f.z, 16711714, 0.5, 5.5, 0.45);
        if (f.isPlayer) this.events.onToast("\u767E\u500D\u30DC\u30BF\u30F3\u88C5\u586B\uFF1A\u6B21\u306E\u901A\u5E38\u653B\u6483\u304C\u6975\u9650\u5439\u98DB\u5316\uFF01");
        break;
      case "A-X05": {
        let best = null;
        let bestD = 26;
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          const d = Math.hypot(t.x - f.x, t.z - f.z);
          if (d < bestD) {
            bestD = d;
            best = t;
          }
        }
        if (best) {
          const res = this.applyResistance(best, "warp");
          const tx = best.x, ty = best.y, tz = best.z;
          const tvx = best.vx, tvy = best.vy, tvz = best.vz;
          best.x = f.x;
          best.y = f.y;
          best.z = f.z;
          best.vx = f.vx * res;
          best.vy = f.vy;
          best.vz = f.vz * res;
          f.x = tx;
          f.y = ty;
          f.z = tz;
          f.vx = tvx;
          f.vy = tvy;
          f.vz = tvz;
          this.vfx.spawnRing(f.x, f.y + 1, f.z, 16711765, 0.4, 5, 0.4);
          this.vfx.spawnRing(best.x, best.y + 1, best.z, 16711765, 0.4, 5, 0.4);
          if (f.isPlayer) this.events.onToast("ERROR // \u5EA7\u6A19\u30FB\u901F\u5EA6\u30D9\u30AF\u30C8\u30EB\u7F6E\u63DB\u5B8C\u4E86");
        }
        break;
      }
      case "A-X06": {
        const baseAng = Math.atan2(fx, fz);
        const batchId = this.nextStarBatchId++;
        for (const off of [-0.12, 0, 0.12]) {
          const a = baseAng + off;
          this.spawnProjectile(
            f,
            aid,
            "star",
            Math.sin(a),
            0,
            Math.cos(a),
            23,
            8,
            10,
            16777215,
            0,
            { batchId, scale: 0.9 }
          );
        }
        this.vfx.spawnRing(f.x + fx * 1.1, f.y + 1.1, f.z + fz * 1.1, 16777215, 0.35, 3, 0.25);
        break;
      }
      case "A-X07": {
        const tubIdx = this.bathtubs.findIndex((b) => b.ownerId === f.id && !b.isFusionUnlock);
        if (tubIdx < 0) {
          f.abilityCd = 0.5;
          if (f.isPlayer) this.events.onToast("\u53EC\u559A\u4E2D\u306E\u6D74\u69FD\u304C\u3042\u308A\u307E\u305B\u3093\uFF08\u5148\u306B[Q]\u3067\u6D74\u69FD\u3092\u53EC\u559A\uFF09");
          break;
        }
        const tub = this.bathtubs[tubIdx];
        const col = getBathColorForTemp(tub.temp);
        this.spawnProjectile(
          f,
          aid,
          "bath_wave",
          fx,
          0,
          fz,
          22,
          10,
          18,
          col,
          0,
          { ox: tub.x + fx * 1.2, oy: tub.y + 1, oz: tub.z + fz * 1.2, bathTemp: tub.temp, scale: 1.45, life: 2.2 }
        );
        this.spawnWaterPuddle(f.id, tub.x + fx * 3.5, tub.y, tub.z + fz * 3.5, 3.2, 14);
        this.vfx.spawnBurst(tub.x, tub.y + 1, tub.z, col, 20, 10);
        this.dynamicGroup.remove(tub.mesh);
        this.bathtubs.splice(tubIdx, 1);
        if (f.isPlayer) this.events.onToast(`\u304A\u6E6F\u3076\u3061\u307E\u3051\uFF01 (${tub.temp}\u2103)`);
        break;
      }
    }
  }
  performAwakenedAbility(f, aimYaw, aid, fx, fz, col) {
    this.vfx.spawnRing(f.x, f.y + 0.9, f.z, col, 0.5, 6.5, 0.42);
    this.vfx.addShake(0.45);
    switch (aid) {
      case "A-001":
        for (const off of [-0.24, 0, 0.24]) {
          const ang = Math.atan2(fx, fz) + off;
          this.spawnProjectile(f, aid, "wave", Math.sin(ang), 0, Math.cos(ang), 26, 17, 23, col);
        }
        break;
      case "A-002":
        f.reflectTimer = 3.2;
        f.reflectMulti = true;
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          const dx = t.x - f.x, dz = t.z - f.z, d = Math.hypot(dx, dz);
          if (d < 16 && d > 0.2) {
            this.spawnProjectile(f, aid, "mirror_bolt", dx / d, 0, dz / d, 27, 15, 19, col);
          }
        }
        break;
      case "A-003": {
        const targetTime = this.simTime - 3;
        let sample = f.history[0];
        for (const h of f.history) if (h.t <= targetTime) sample = h;
        if (sample) {
          const wasFalling = f.y < -2.2 && sample.y >= -0.5;
          f.x = sample.x;
          f.y = sample.y + 0.3;
          f.z = sample.z;
          f.vx = 0;
          f.vy = 0;
          f.vz = 0;
          f.hp = Math.min(f.maxHp, sample.hp + 15);
          if (wasFalling && f.isPlayer) this.events.onClockSurvive();
        }
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          if (Math.hypot(t.x - f.x, t.z - f.z) < 13 && t.history.length > 0) {
            const ts = t.history[0];
            t.x = ts.x;
            t.y = ts.y + 0.5;
            t.z = ts.z;
            this.applyHit(f, t, 14, 18, (t.x - f.x) / 4, 0.6, (t.z - f.z) / 4, aid, false);
          }
        }
        break;
      }
      case "A-004":
        this.vfx.spawnRing(f.x, f.y + 0.6, f.z, col, 1, 12, 0.55);
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          const dx = t.x - f.x, dz = t.z - f.z, d = Math.hypot(dx, dz);
          if (d < 12) {
            t.zeroGTimer = 5;
            this.applyHit(f, t, 13, 21, dx / (d || 1), 1.15, dz / (d || 1), aid, false);
          }
        }
        break;
      case "A-005":
        this.vfx.spawnRing(f.x, f.y + 0.8, f.z, col, 0.8, 14, 0.55);
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          const dx = t.x - f.x, dz = t.z - f.z, d = Math.hypot(dx, dz);
          if (d < 13) {
            t.zeroGTimer = 3.5;
            this.applyHit(f, t, 24, 28, dx / (d || 1), 0.78, dz / (d || 1), aid, true);
          }
        }
        for (let k = 0; k < 6; k++) {
          const ang = k / 6 * Math.PI * 2;
          this.spawnProjectile(f, aid, "wave", Math.sin(ang), 0, Math.cos(ang), 22, 16, 20, col);
        }
        break;
      case "A-006": {
        let best = null;
        let bestD = 22;
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          const d = Math.hypot(t.x - f.x, t.z - f.z);
          if (d < bestD) {
            bestD = d;
            best = t;
          }
        }
        if (best) {
          f.x = best.x - Math.sin(best.yaw) * 2;
          f.y = best.y + 0.2;
          f.z = best.z - Math.cos(best.yaw) * 2;
          f.invulnTimer = 0.8;
          this.applyHit(f, best, 24, 24, Math.sin(best.yaw), 0.6, Math.cos(best.yaw), aid, false);
          this.vfx.spawnBurst(best.x, best.y + 1.2, best.z, col, 20, 10);
        }
        break;
      }
      case "A-007": {
        const exitPos = new THREE4.Vector3(f.x + fx * 15, f.y + 7.5, f.z + fz * 15);
        this.vfx.spawnRing(exitPos.x, exitPos.y, exitPos.z, col, 0.5, 6, 0.5);
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          if (Math.hypot(t.x - f.x, t.z - f.z) < 9.5) {
            t.x = exitPos.x;
            t.y = exitPos.y;
            t.z = exitPos.z;
            this.applyHit(f, t, 15, 22, fx, 0.4, fz, aid, false);
          }
        }
        break;
      }
      case "A-008":
        f.phaseSafeTimer = 2.4;
        f.invulnTimer = 2.4;
        f.vx += fx * 18;
        f.vz += fz * 18;
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          const dx = t.x - f.x, dz = t.z - f.z, d = Math.hypot(dx, dz);
          if (d < 8.5) this.applyHit(f, t, 16, 20, dx / (d || 1), 0.6, dz / (d || 1), aid, false);
        }
        break;
      case "A-009": {
        const copied = f.copiedAnomalyId && f.copiedAnomalyId !== "A-009" ? f.copiedAnomalyId : "A-013";
        this.performAbility(f, aimYaw, copied);
        const bonusPool = ["A-010", "A-014", "A-020", "A-004"];
        const bonus = bonusPool[Math.floor(Math.random() * bonusPool.length)];
        this.performAbility(f, aimYaw, bonus);
        break;
      }
      case "A-010":
        this.spawnZone(f.id, "ice", f.x, f.y + 0.08, f.z, 11.5, 9.5, new THREE4.Vector3(), col);
        for (const off of [-0.5, -0.25, 0, 0.25, 0.5]) {
          const ang = Math.atan2(fx, fz) + off;
          this.spawnProjectile(f, aid, "cryo", Math.sin(ang), 0, Math.cos(ang), 24, 14, 19, col);
        }
        break;
      case "A-011":
        this.vfx.spawnRing(f.x, f.y + 1, f.z, col, 1, 18, 0.45);
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          const dx = t.x - f.x, dz = t.z - f.z, dist = Math.hypot(dx, dz);
          if (dist < 22 && dx / (dist || 1) * fx + dz / (dist || 1) * fz > 0.1) {
            const mult = Math.max(1, Math.min(2.6, dist / 5.5));
            this.applyHit(f, t, 15 * mult, 16 * mult, dx / (dist || 1), 0.5, dz / (dist || 1), aid, false);
          }
        }
        break;
      case "A-012":
        f.umbrellaTimer = 5.5;
        f.vy = 14.5;
        f.grounded = false;
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          const dx = t.x - f.x, dz = t.z - f.z, d = Math.hypot(dx, dz);
          if (d < 9) this.applyHit(f, t, 15, 20, dx / (d || 1), 0.85, dz / (d || 1), aid, false);
        }
        break;
      case "A-013":
        this.vfx.spawnRing(f.x, f.y + 0.9, f.z, col, 1, 12.5, 0.5);
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          const dx = t.x - f.x, dz = t.z - f.z, d = Math.hypot(dx, dz);
          if (d < 12) this.applyHit(f, t, 19, 26, dx / (d || 1), 0.65, dz / (d || 1), aid, false);
        }
        for (let k = 0; k < 4; k++) {
          const ang = k / 4 * Math.PI * 2;
          this.spawnProjectile(f, aid, "wave", Math.sin(ang), 0, Math.cos(ang), 22, 13, 18, col);
        }
        break;
      case "A-014":
        this.vfx.spawnRing(f.x, f.y + 1, f.z, col, 1, 14, 0.5);
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          const dx = t.x - f.x, dz = t.z - f.z, d = Math.hypot(dx, dz);
          if (d < 14 && d > 0.2) {
            this.applyHit(f, t, 16, 28, dx / d, 0.62, dz / d, aid, false);
          }
        }
        break;
      case "A-015": {
        const candidates = [...this.map?.platforms ?? [], ...this.chalkPlatforms];
        let erased = 0;
        for (const p of candidates) {
          if (!p.erasable || p.erasedTimer > 0) continue;
          if (Math.hypot(p.x - (f.x + fx * 7), p.z - (f.z + fz * 7)) < 13 && erased < 2) {
            p.erasedTimer = 6;
            erased++;
            this.vfx.spawnBurst(p.x, p.y + 0.5, p.z, col, 16, 7);
          }
        }
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          if (Math.hypot(t.x - f.x, t.z - f.z) < 11) {
            t.reflectTimer = 0;
            t.umbrellaTimer = 0;
            this.applyHit(f, t, 14, 18, fx, 0.5, fz, aid, false);
          }
        }
        break;
      }
      case "A-016":
        this.spawnChalkPlatform(f.x + fx * 3.5, f.y + 1.2, f.z + fz * 3.5, 12);
        this.spawnChalkPlatform(f.x + fx * 7.8, f.y + 3.4, f.z + fz * 7.8, 12);
        f.vy = Math.max(f.vy, 11.5);
        break;
      case "A-017":
        for (const off of [-0.32, 0, 0.32]) {
          const ang = Math.atan2(fx, fz) + off;
          this.spawnProjectile(f, aid, "remote", Math.sin(ang), 0, Math.cos(ang), 21, 13, 16, col);
        }
        break;
      case "A-018": {
        let count = 0;
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id || count >= 3) continue;
          if (Math.hypot(t.x - f.x, t.z - f.z) < 16) {
            this.createTether(f, t, 7, 5.5);
            count++;
          }
        }
        break;
      }
      case "A-019":
        for (const side of [-1.8, 1.8]) {
          this.spawnFighter(`clone_${f.id}_${Math.floor(this.simTime * 10)}_${side}`, `${f.name} [\u899A\u9192\u5206\u8EAB]`, false, "A-001", 0, {
            isClone: true,
            isAwakened: true,
            ownerId: f.id,
            pos: new THREE4.Vector3(f.x + fx * 1.8 - fz * side, f.y + 0.5, f.z + fz * 1.8 + fx * side)
          });
        }
        break;
      case "A-020":
        this.spawnZone(f.id, "gravity", f.x + fx * 7.5, f.y + 1.8, f.z + fz * 7.5, 9, 7, new THREE4.Vector3(fx * 24, 42, fz * 24), col);
        break;
      case "A-X01":
        f.reflectTimer = 3.5;
        f.reflectMulti = true;
        for (let k = 0; k < 6; k++) {
          const ang = Math.atan2(fx, fz) + (k - 2.5) * 0.28;
          this.spawnProjectile(f, aid, "mirror_bolt", Math.sin(ang), 0, Math.cos(ang), 28, 17, 19, col);
        }
        break;
      case "A-X02":
        this.spawnZone(f.id, "singularity", f.x + fx * 8.5, f.y + 2, f.z + fz * 8.5, 16, 5.2, new THREE4.Vector3(), col);
        break;
      case "A-X03":
        if (!f.bookmarkPos) {
          f.bookmarkPos = new THREE4.Vector3(f.x, f.y, f.z);
          f.bookmarkTimer = 25;
          f.abilityCd = 0.8;
          if (f.isPlayer) this.events.onToast("\u6539\u7AC4\u3055\u308C\u305F\u6B74\u53F2\uFF1A\u5EA7\u6A19\u523B\u5370");
        } else {
          const oldX = f.x, oldY = f.y, oldZ = f.z;
          f.x = f.bookmarkPos.x;
          f.y = f.bookmarkPos.y + 0.3;
          f.z = f.bookmarkPos.z;
          f.vx = 0;
          f.vy = 0;
          f.vz = 0;
          f.hp = f.maxHp;
          f.bookmarkPos = null;
          f.bookmarkTimer = 0;
          this.vfx.spawnRing(oldX, oldY + 0.8, oldZ, col, 0.6, 8, 0.45);
          this.vfx.spawnRing(f.x, f.y + 0.8, f.z, col, 0.6, 8.5, 0.45);
          for (const t of this.fighters) {
            if (!t.alive || t.id === f.id) continue;
            const d1 = Math.hypot(t.x - f.x, t.z - f.z);
            const d2 = Math.hypot(t.x - oldX, t.z - oldZ);
            if (d1 < 8 || d2 < 8) this.applyHit(f, t, 20, 24, fx, 0.65, fz, aid, false);
          }
        }
        break;
      case "A-X04":
        f.superKnockbackReady = true;
        this.spawnProjectile(f, aid, "wave", fx, 0, fz, 28, 22, 32, col);
        if (f.isPlayer) this.events.onToast("\u4E00\u4E07\u500D\u30DC\u30BF\u30F3\u89E3\u653E\uFF01");
        break;
      case "A-X05": {
        let best = null;
        let bestD = 30;
        for (const t of this.fighters) {
          if (!t.alive || t.id === f.id) continue;
          const d = Math.hypot(t.x - f.x, t.z - f.z);
          if (d < bestD) {
            bestD = d;
            best = t;
          }
        }
        if (best) {
          const tx = best.x, ty = best.y, tz = best.z;
          best.x = f.x;
          best.y = f.y;
          best.z = f.z;
          best.vy = -16;
          best.invertControlTimer = 5;
          f.x = tx;
          f.y = ty + 0.5;
          f.z = tz;
          f.vy = 6;
          this.vfx.spawnRing(f.x, f.y + 1, f.z, col, 0.5, 6, 0.45);
          this.vfx.spawnRing(best.x, best.y + 1, best.z, col, 0.5, 6, 0.45);
          if (f.isPlayer) this.events.onToast("SYSTEM_OVERRIDE // \u5F37\u5236\u5EA7\u6A19\u6539\u7AC4");
        }
        break;
      }
      case "A-X06": {
        const baseAng = Math.atan2(fx, fz);
        f.starShotTimer = 3;
        for (let k = 0; k < 5; k++) {
          const randDeg = (Math.random() * 20 - 10) * (Math.PI / 180);
          const a = baseAng + randDeg;
          this.spawnProjectile(
            f,
            aid,
            "star_awk",
            Math.sin(a),
            0,
            Math.cos(a),
            18,
            8,
            9,
            16777215,
            0,
            { life: 3.1, maxDist: 7.2, scale: 1.05 }
          );
        }
        if (f.isPlayer) this.events.onToast("STAR SHOT\u5C55\u958B \u2014 [E]\u518D\u767A\u52D5\u3067CRYSTAL BURST\uFF01");
        break;
      }
      case "A-021": {
        const slowPct = 10 + Math.floor(Math.random() * 41);
        this.spawnProjectile(
          f,
          aid,
          "dice_awk",
          fx,
          0.02,
          fz,
          26,
          8,
          12,
          col,
          0,
          { diceSlowPct: slowPct, life: 3 }
        );
        this.vfx.spawnRing(f.x + fx * 1.1, f.y + 1.1, f.z + fz * 1.1, 16436245, 0.35, 3.2, 0.28);
        break;
      }
      case "A-X07": {
        const tubIdx = this.bathtubs.findIndex((b) => b.ownerId === f.id && !b.isFusionUnlock);
        if (tubIdx < 0) {
          f.abilityCd = 0.5;
          if (f.isPlayer) this.events.onToast("\u53EC\u559A\u4E2D\u306E\u6D74\u69FD\u304C\u3042\u308A\u307E\u305B\u3093\uFF08\u5148\u306B[Q]\u3067\u6D74\u69FD\u3092\u53EC\u559A\uFF09");
          break;
        }
        const tub = this.bathtubs[tubIdx];
        const wCol = getBathColorForTemp(tub.temp);
        const baseAng = Math.atan2(fx, fz);
        for (const off of [-0.34, 0, 0.34]) {
          const a = baseAng + off;
          this.spawnProjectile(
            f,
            aid,
            "bath_wave",
            Math.sin(a),
            0,
            Math.cos(a),
            24,
            12,
            22,
            wCol,
            0,
            { ox: tub.x + Math.sin(a) * 1.2, oy: tub.y + 1, oz: tub.z + Math.cos(a) * 1.2, bathTemp: tub.temp, scale: 1.7, life: 2.5 }
          );
        }
        this.spawnWaterPuddle(f.id, tub.x + fx * 4, tub.y, tub.z + fz * 4, 4, 16);
        this.vfx.spawnBurst(tub.x, tub.y + 1.1, tub.z, wCol, 28, 12);
        this.dynamicGroup.remove(tub.mesh);
        this.bathtubs.splice(tubIdx, 1);
        if (f.isPlayer) this.events.onToast(`\u899A\u9192\u304A\u6E6F\u3076\u3061\u307E\u3051\uFF1A\u5E83\u57DF\u6C34\u6D41\u767A\u5C04\uFF01 (${tub.temp}\u2103)`);
        break;
      }
    }
  }
  spawnChalkPlatform(cx, cy, cz, life) {
    if (this.chalkPlatforms.length >= 8) {
      const old = this.chalkPlatforms.shift();
      if (old?.mesh) this.dynamicGroup.remove(old.mesh);
    }
    const mesh = new THREE4.Mesh(
      new THREE4.BoxGeometry(4.4, 0.5, 4.4),
      new THREE4.MeshStandardMaterial({
        color: 16777215,
        emissive: 14217471,
        emissiveIntensity: 0.55,
        roughness: 0.4
      })
    );
    mesh.position.set(cx, cy, cz);
    this.dynamicGroup.add(mesh);
    this.chalkPlatforms.push({
      id: `chalk_${Date.now()}_${Math.random()}`,
      x: cx,
      y: cy,
      z: cz,
      w: 4.4,
      h: 0.5,
      d: 4.4,
      erasable: true,
      erasedTimer: 0,
      corruptedTimer: 0,
      isTemporary: true,
      tempLife: life,
      mesh
    });
    this.vfx.spawnBurst(cx, cy, cz, 16777215, 10, 4);
  }
  createTether(a, b, life, maxDist) {
    const geo = new THREE4.BufferGeometry().setFromPoints([
      new THREE4.Vector3(a.x, a.y + 1, a.z),
      new THREE4.Vector3(b.x, b.y + 1, b.z)
    ]);
    const line = new THREE4.Line(geo, new THREE4.LineBasicMaterial({ color: 16747586 }));
    this.dynamicGroup.add(line);
    this.tethers.push({ aId: a.id, bId: b.id, life, maxDist, line });
    this.vfx.spawnFloatingText(b.x, b.y + 2.2, b.z, "\u62D8\u675F\u63A5\u7D9A", "#ff8c42");
  }
  spawnZone(ownerId, kind, x, y, z, radius, life, gravityDir, colorHex) {
    let mesh;
    if (kind === "ice" || kind === "flash_freeze") {
      mesh = new THREE4.Mesh(
        new THREE4.CylinderGeometry(radius, radius, 0.14, 24),
        new THREE4.MeshStandardMaterial({
          color: colorHex,
          emissive: colorHex,
          emissiveIntensity: kind === "flash_freeze" ? 0.85 : 0.45,
          transparent: true,
          opacity: kind === "flash_freeze" ? 0.62 : 0.48,
          roughness: 0.1,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -1
        })
      );
      y += 0.04 + this.zones.length % 6 * 0.018;
    } else if (kind === "singularity") {
      mesh = new THREE4.Mesh(
        new THREE4.IcosahedronGeometry(1.1, 1),
        new THREE4.MeshBasicMaterial({ color: 328200 })
      );
      const halo = new THREE4.Mesh(
        new THREE4.TorusGeometry(1.8, 0.12, 8, 24),
        new THREE4.MeshBasicMaterial({ color: colorHex })
      );
      mesh.add(halo);
    } else {
      mesh = new THREE4.Mesh(
        new THREE4.SphereGeometry(radius, 18, 12),
        new THREE4.MeshBasicMaterial({
          color: colorHex,
          transparent: true,
          opacity: 0.18,
          wireframe: true
        })
      );
    }
    mesh.position.set(x, y, z);
    this.dynamicGroup.add(mesh);
    this.zones.push({ ownerId, kind, x, y, z, radius, life, maxLife: life, gravityDir, mesh });
  }
  registerPullSource(target, sourceId) {
    if (!target.isPlayer) return;
    target.pullSources.set(sourceId, this.simTime);
    if (target.pullSources.size >= 3) {
      this.events.onUnlockAnomaly("A-X02");
    }
  }
  applyHit(attacker, target, damage, baseKnockback, dirX, dirY, dirZ, anomalyId, viaButton, hitTag = "normal") {
    if (this.mode === "LOBBY") return;
    if (!target.alive || target.invulnTimer > 0) return;
    const dmgReduce = target.dmgReduceTimer > 0 ? target.dmgReduceMult : 1;
    const finalDamage = damage * dmgReduce;
    if (target.hp - finalDamage <= 0 && target.equippedSupport === "SUP_SAFETY" && target.supportSafetyCd <= 0) {
      target.hp = 1;
      target.supportSafetyCd = 30;
      target.invulnTimer = Math.max(target.invulnTimer, 0.8);
      this.vfx.spawnRing(target.x, target.y + 1, target.z, 3462041, 0.4, 4.2, 0.35);
      this.vfx.spawnFloatingText(target.x, target.y + 2.3, target.z, "\u5B89\u5168\u88C5\u7F6E\u767A\u52D5\uFF01 HP1\u8010\u3048", "#34d399");
    } else {
      target.hp = Math.max(0, target.hp - finalDamage);
    }
    target.damageTaken += finalDamage;
    target.copiedAnomalyId = anomalyId;
    if (attacker) {
      target.lastHitBy = attacker.isClone && attacker.ownerId ? attacker.ownerId : attacker.id;
      target.lastHitTime = this.simTime;
      target.lastHitAnomaly = anomalyId;
      target.lastHitByButton = viaButton;
      target.lastHitTag = hitTag;
    }
    const damageMult = 1 + target.damageTaken / 100 * 1.35;
    const disasterMult = this.activeDisaster === "GRAVITY_COLLAPSE" ? 1.45 : 1;
    const bootsMult = target.equippedSupport === "SUP_BOOTS" ? 0.88 : 1;
    const totalKb = baseKnockback * damageMult * disasterMult * bootsMult;
    target.vx += dirX * totalKb;
    target.vy = Math.max(target.vy, dirY * totalKb * 0.55 + 3.5);
    target.vz += dirZ * totalKb;
    target.grounded = false;
    target.knockbackTimer = Math.min(0.85, 0.25 + totalKb * 0.015);
    target.ukemiWindow = target.equippedSupport === "SUP_BOOTS" ? 0.3 : 0.2;
    const heavy = totalKb > 22;
    this.vfx.spawnBurst(target.x, target.y + 1.1, target.z, heavy ? 15082543 : 16777215, heavy ? 16 : 8, heavy ? 11 : 7);
    this.vfx.spawnRing(target.x, target.y + 1, target.z, heavy ? 15082543 : 16777215, 0.4, heavy ? 4.5 : 2.6, 0.3);
    this.vfx.spawnFloatingText(target.x, target.y + 2.1, target.z, `-${Math.round(finalDamage)}`, heavy ? "#ff4752" : "#ffffff");
    if (attacker?.isPlayer || target.isPlayer) {
      this.audio.playHit(heavy);
      this.vfx.addShake(heavy ? 0.55 : 0.22);
      if (heavy) this.vfx.triggerHitstop(0.045);
    }
    if (target.hp <= 0) {
      this.eliminateFighter(target, false);
    }
  }
  eliminateFighter(victim, isRingOut) {
    if (!victim.alive) return;
    victim.alive = false;
    victim.deaths++;
    victim.streakKills = 0;
    victim.bountyStreak = 0;
    victim.lowHpKills = 0;
    if (victim.isPlayer) {
      victim.diceConsecSix = 0;
      victim.diceBetQUses = 0;
      victim.diceBetKills = 0;
      this.events.onDiceQuestProgress("bet_reset", 0);
      if (this.mode === "BOSS_RIFT") {
        this.bossFightDeaths++;
      }
    }
    victim.respawnTimer = victim.isPlayer ? 2 : 2.8;
    victim.root.visible = false;
    this.vfx.spawnBurst(victim.x, Math.max(victim.y + 1, -8), victim.z, 15082543, 26, 14, 1.35, 0.65);
    this.vfx.spawnRing(victim.x, Math.max(victim.y + 1, -8), victim.z, 15082543, 1, 9.5, 0.5);
    let killer;
    if (victim.lastHitBy && this.simTime - victim.lastHitTime < 9) {
      killer = this.fighters.find((f) => f.id === victim.lastHitBy);
    }
    if (killer && killer.id !== victim.id) {
      killer.kills++;
      killer.streakKills++;
      const prevSameKill = killer.recentVictimKills.get(victim.id) ?? -999;
      const isCollusionRepeat = this.simTime - prevSameKill < 25;
      killer.recentVictimKills.set(victim.id, this.simTime);
      if (!isCollusionRepeat) {
        killer.bountyStreak++;
        const tier = getBountyTier(killer.bountyStreak);
        if (tier && [5, 10, 20, 30, 50].includes(killer.bountyStreak)) {
          this.events.onToast(`\u8CDE\u91D1\u9996\u6307\u5B9A // ${killer.name} [${tier.rank}] \u5831\u916C\u500D\u7387 x${tier.multiplier.toFixed(1)}`);
        }
      }
      const aid = victim.lastHitAnomaly ?? killer.anomalyId;
      const aName = killer.isAwakened ? AWAKENING_MAP[aid]?.awakenedName ?? ANOMALY_MAP[aid]?.name ?? aid : ANOMALY_MAP[aid]?.name ?? aid;
      if (killer.isPlayer) {
        const bountyMult = getBountyTier(victim.bountyStreak)?.multiplier ?? 1;
        let xpGain = Math.round(25 * bountyMult);
        if (victim.isResearchTarget) {
          victim.isResearchTarget = false;
          xpGain += 55;
          this.events.onToast(`\u7814\u7A76\u5BFE\u8C61 ${victim.name} \u3092\u6483\u7834\uFF01 \u7279\u5225\u7814\u7A76\u30DC\u30FC\u30CA\u30B9 XP +55`);
        }
        this.events.onMasteryXp(aid, xpGain);
        if (victim.lastHitByButton) {
          this.playerButtonKillTimes.push(this.simTime);
          this.playerButtonKillTimes = this.playerButtonKillTimes.filter((t) => this.simTime - t <= 3.5);
          if (this.playerButtonKillTimes.length >= 2) {
            this.events.onUnlockAnomaly("A-X04");
          }
        }
        if (aid === "A-X06") {
          if (victim.lastHitTag === "x_slash") this.events.onXSlashKill();
          if (victim.lastHitTag === "star_interact") this.events.onStarInteractKill();
          if (killer.hp <= 10 && killer.alive) {
            killer.lowHpKills++;
            this.events.onLowHpSurvivalKills(killer.lowHpKills);
          }
        }
        if (killer.anomalyId === "A-021" && !killer.isAwakened) {
          if (this.simTime - killer.diceOneHurtTime <= 10) {
            this.events.onDiceQuestProgress("one_revenge", 1);
          }
          if (victim.slowTimer > 0 && victim.slowFromDice30 && victim.slowSourceId === killer.id) {
            this.events.onDiceQuestProgress("max_slow_ko", 1);
          }
          if (!killer.lastDiceWasAwakened && killer.lastDiceRoll !== null && killer.lastDiceRoll >= 1 && killer.lastDiceRoll <= 6 && this.simTime - killer.lastDiceRollTime <= 10) {
            this.events.onDiceQuestProgress("face_ko", killer.lastDiceRoll);
          }
          killer.diceBetKills++;
          this.events.onDiceQuestProgress("bet_update", Math.min(30, killer.diceBetQUses) + Math.min(20, killer.diceBetKills));
        }
      }
      this.events.onKill(killer.name, victim.name, aName, killer.isPlayer, aid, victim.lastHitByButton, isRingOut, killer.streakKills);
    } else {
      this.events.onKill("VOID", victim.name, isRingOut ? "\u5834\u5916\u843D\u4E0B" : "\u7570\u5E38\u5D29\u58CA", false, "VOID", false, isRingOut, 0);
    }
    if (victim.isPlayer || killer?.isPlayer) {
      this.audio.playRingOut();
      this.vfx.addShake(0.6);
    }
  }
  respawnFighter(f) {
    const sp = this.map ? this.map.spawns[Math.floor(Math.random() * this.map.spawns.length)] : new THREE4.Vector3(0, 3, 0);
    f.x = sp.x;
    f.y = sp.y + 1.2;
    f.z = sp.z;
    f.vx = 0;
    f.vy = 0;
    f.vz = 0;
    f.hp = f.maxHp;
    f.damageTaken = 0;
    f.alive = true;
    f.invulnTimer = 1.6;
    f.zeroGTimer = 0;
    f.invertControlTimer = 0;
    f.reflectTimer = 0;
    f.slowTimer = 0;
    f.slowStrength = 0;
    f.sealTimer = 0;
    f.airDashUsed = false;
    f.ledgeGrabTimer = 0;
    f.ledgeGrabPos = null;
    f.consecutiveLedgeGrabs = 0;
    f.history = [];
    this.vfx.spawnRing(f.x, f.y + 0.3, f.z, 16777215, 0.4, 3.2, 0.35);
  }
  computeBotIntent(f, dt) {
    f.aiDecisionTimer -= dt;
    if (f.aiDecisionTimer <= 0) {
      f.aiDecisionTimer = 0.45 + Math.random() * 0.65;
      f.aiStrafeDir = Math.random() < 0.5 ? 1 : -1;
      let nearest = null;
      let bestD = 999;
      for (const other of this.fighters) {
        if (!other.alive || other.id === f.id) continue;
        if (f.isClone && other.id === f.ownerId) continue;
        const d = Math.hypot(other.x - f.x, other.z - f.z);
        if (d < bestD) {
          bestD = d;
          nearest = other;
        }
      }
      f.aiTargetId = nearest?.id ?? null;
    }
    const distFromCenter = Math.hypot(f.x, f.z);
    if (distFromCenter > 26 || f.y < -1.5) {
      return {
        moveX: -f.x / (distFromCenter || 1),
        moveZ: -f.z / (distFromCenter || 1),
        jump: f.grounded && f.y < 0.2,
        dash: f.dashCd <= 0 && f.y < -1,
        attack: false,
        ability: f.anomalyId === "A-003" && f.y < -2,
        qSkill: false
      };
    }
    const target = this.fighters.find((t) => t.id === f.aiTargetId && t.alive);
    if (!target) {
      return { moveX: 0, moveZ: 0, jump: false, dash: false, attack: false, ability: false, qSkill: false };
    }
    const dx = target.x - f.x;
    const dz = target.z - f.z;
    const dist = Math.hypot(dx, dz) || 1;
    const nx = dx / dist;
    const nz = dz / dist;
    const passive = this.mode === "TRAINING" && !f.isClone && f.damageTaken === 0;
    if (passive) {
      return { moveX: 0, moveZ: 0, jump: false, dash: false, attack: false, ability: false, qSkill: false };
    }
    const moveX = dist > 2.6 ? nx + -nz * 0.25 * f.aiStrafeDir : -nz * f.aiStrafeDir;
    const moveZ = dist > 2.6 ? nz + nx * 0.25 * f.aiStrafeDir : nx * f.aiStrafeDir;
    const attack = dist < 3.4 && f.attackCd <= 0;
    const ability = dist < 11.5 && f.abilityCd <= 0 && Math.random() < 0.04;
    const qSkill = (f.anomalyId === "A-021" || f.anomalyId === "A-X07" || f.anomalyId === "A-X06") && f.qCd <= 0 && Math.random() < 0.025;
    const dash = dist > 9 && dist < 16 && f.dashCd <= 0 && Math.random() < 0.02;
    const jump = f.grounded && (target.y > f.y + 1 || Math.random() < 8e-3);
    return { moveX, moveZ, jump, dash, attack, ability, qSkill };
  }
};

// public/anomaly/src/maps.ts
import * as THREE5 from "three";
var MapBuilder = class {
  texLoader = new THREE5.TextureLoader();
  textures = {};
  pylonTemplate = null;
  constructor() {
    this.textures.facility = this.loadTiled("assets/textures/facility_floor.png", 1);
    this.textures.void = this.loadTiled("assets/textures/void_stone.png", 1);
    this.textures.city = this.loadTiled("assets/textures/city_asphalt.png", 1);
  }
  setPylonTemplate(obj) {
    this.pylonTemplate = obj;
  }
  getFacilityTexture() {
    return this.textures.facility;
  }
  getPylonTemplate() {
    return this.pylonTemplate;
  }
  loadTiled(path, repeat) {
    const tex = typeof document === "undefined" ? new THREE5.Texture() : this.texLoader.load(path);
    tex.colorSpace = THREE5.SRGBColorSpace;
    tex.wrapS = THREE5.RepeatWrapping;
    tex.wrapT = THREE5.RepeatWrapping;
    tex.repeat.set(repeat, repeat);
    return tex;
  }
  makeTexturedMat(baseTex, repeatX, repeatZ, tint = 16777215, roughness = 0.72, metalness = 0.18) {
    const tex = baseTex.clone();
    tex.needsUpdate = true;
    tex.wrapS = THREE5.RepeatWrapping;
    tex.wrapT = THREE5.RepeatWrapping;
    tex.repeat.set(Math.max(1, repeatX), Math.max(1, repeatZ));
    return new THREE5.MeshStandardMaterial({
      map: tex,
      color: tint,
      roughness,
      metalness
    });
  }
  addPlatform(group, platforms, id, x, y, z, w, h, d, mat, opts) {
    const geo = new THREE5.BoxGeometry(w, h, d);
    const mesh = new THREE5.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    mesh.castShadow = true;
    if (opts?.edgeTrimColor !== void 0) {
      const trimMat = new THREE5.MeshStandardMaterial({
        color: opts.edgeTrimColor,
        emissive: opts.edgeTrimColor,
        emissiveIntensity: 0.55,
        roughness: 0.35
      });
      const trimGeo = new THREE5.BoxGeometry(w + 0.14, 0.14, d + 0.14);
      const trim = new THREE5.Mesh(trimGeo, trimMat);
      trim.position.y = h * 0.5 - 0.08;
      mesh.add(trim);
    }
    group.add(mesh);
    const box = {
      id,
      x,
      y,
      z,
      w,
      h,
      d,
      erasable: opts?.erasable ?? true,
      erasedTimer: 0,
      corruptedTimer: 0,
      isHiddenGoal: opts?.isHiddenGoal ?? false,
      mesh
    };
    platforms.push(box);
    return box;
  }
  addPylon(group, x, y, z, scale = 1) {
    if (this.pylonTemplate) {
      const clone = this.pylonTemplate.clone(true);
      clone.position.set(x, y, z);
      clone.scale.setScalar(scale);
      clone.traverse((c) => {
        if (c.isMesh) {
          c.castShadow = true;
          c.receiveShadow = true;
        }
      });
      group.add(clone);
    } else {
      const m = new THREE5.Mesh(
        new THREE5.BoxGeometry(0.8 * scale, 2.8 * scale, 0.8 * scale),
        new THREE5.MeshStandardMaterial({ color: 2501427, roughness: 0.4, metalness: 0.6 })
      );
      m.position.set(x, y + 1.4 * scale, z);
      m.castShadow = true;
      group.add(m);
    }
  }
  addHiddenSpaceBeacon(group, platforms, pos) {
    const mat = new THREE5.MeshStandardMaterial({
      color: 1444372,
      emissive: 16711765,
      emissiveIntensity: 0.9,
      roughness: 0.25
    });
    this.addPlatform(group, platforms, "hidden_error_node", pos.x, pos.y - 0.5, pos.z, 5.5, 1, 5.5, mat, {
      erasable: false,
      isHiddenGoal: true,
      edgeTrimColor: 16711765
    });
    const ring = new THREE5.Mesh(
      new THREE5.TorusGeometry(2.1, 0.12, 10, 28),
      new THREE5.MeshBasicMaterial({ color: 16711765 })
    );
    ring.position.set(pos.x, pos.y + 1.8, pos.z);
    ring.name = "hiddenBeaconRing";
    group.add(ring);
  }
  build(mapId) {
    const group = new THREE5.Group();
    const platforms = [];
    const spawns = [];
    if (mapId === "CONTAINMENT_FACILITY") {
      const mainMat = this.makeTexturedMat(this.textures.facility, 6, 6, 14212838, 0.65, 0.28);
      this.addPlatform(group, platforms, "fac_core", 0, -1, 0, 28, 2, 28, mainMat, {
        erasable: false,
        edgeTrimColor: 15082543
      });
      const wingMat = this.makeTexturedMat(this.textures.facility, 3, 2, 12831960, 0.62, 0.3);
      const wingCoords = [
        [0, -0.4, -22, 14, 12],
        // Observation Deck (North)
        [0, -1, 22, 14, 12],
        // Lab Bay (South)
        [-22, -0.7, 0, 12, 14],
        // Containment Chamber W
        [22, -0.7, 0, 12, 14]
        // Hazard Sector E
      ];
      wingCoords.forEach(([x, y, z, w, d], i) => {
        this.addPlatform(group, platforms, `fac_wing_${i}`, x, y, z, w, 1.8, d, wingMat, {
          erasable: true,
          edgeTrimColor: i === 3 ? 16731469 : 13687008
        });
      });
      const bridgeMat = new THREE5.MeshStandardMaterial({ color: 3159874, roughness: 0.45, metalness: 0.65 });
      this.addPlatform(group, platforms, "fac_br_n", 0, -0.7, -15, 5.5, 0.8, 4.5, bridgeMat, { erasable: true });
      this.addPlatform(group, platforms, "fac_br_s", 0, -1, 15, 5.5, 0.8, 4.5, bridgeMat, { erasable: true });
      this.addPlatform(group, platforms, "fac_br_w", -15, -0.85, 0, 4.5, 0.8, 5.5, bridgeMat, { erasable: true });
      this.addPlatform(group, platforms, "fac_br_e", 15, -0.85, 0, 4.5, 0.8, 5.5, bridgeMat, { erasable: true });
      const deckMat = new THREE5.MeshStandardMaterial({ color: 2435892, roughness: 0.4, metalness: 0.7 });
      this.addPlatform(group, platforms, "fac_upper_n", 0, 3.2, -24, 14, 0.9, 5, deckMat, {
        erasable: false,
        edgeTrimColor: 15082543
      });
      this.addPlatform(group, platforms, "fac_step_1", -6.5, 1, -19.5, 3.2, 0.6, 3.2, deckMat, { erasable: true });
      this.addPlatform(group, platforms, "fac_step_2", -6.5, 2.1, -22, 3.2, 0.6, 3.2, deckMat, { erasable: true });
      const pylonPts = [
        [-11, 0, -11],
        [11, 0, -11],
        [-11, 0, 11],
        [11, 0, 11],
        [-25, 0.2, -4],
        [25, 0.2, 4],
        [0, 3.65, -25.5]
      ];
      pylonPts.forEach(([x, y, z]) => this.addPylon(group, x, y, z, 1.15));
      const wallMat = new THREE5.MeshStandardMaterial({ color: 1316896, roughness: 0.8, metalness: 0.35 });
      for (let i = 0; i < 8; i++) {
        const ang = i / 8 * Math.PI * 2;
        const pillar = new THREE5.Mesh(new THREE5.BoxGeometry(6, 38, 6), wallMat);
        pillar.position.set(Math.cos(ang) * 46, 4, Math.sin(ang) * 46);
        group.add(pillar);
      }
      const hiddenGoalPos2 = new THREE5.Vector3(0, 11.5, -26);
      this.addHiddenSpaceBeacon(group, platforms, hiddenGoalPos2);
      for (let i = 0; i < 16; i++) {
        const ang = i / 16 * Math.PI * 2;
        const r = i % 2 === 0 ? 9.5 : 19.5;
        spawns.push(new THREE5.Vector3(Math.cos(ang) * r, 2.2, Math.sin(ang) * r));
      }
      return {
        id: mapId,
        group,
        platforms,
        spawns,
        voidY: -14,
        skyColor: 1185309,
        fogColor: 1185309,
        fogDensity: 0.011,
        hiddenGoalPos: hiddenGoalPos2,
        gravityCycle: false
      };
    }
    if (mapId === "VOID_ISLANDS") {
      const stoneMain = this.makeTexturedMat(this.textures.void, 4, 4, 13817566, 0.82, 0.12);
      const stoneSat = this.makeTexturedMat(this.textures.void, 2, 2, 12765137, 0.84, 0.12);
      this.addPlatform(group, platforms, "void_center", 0, -1.5, 0, 20, 3, 20, stoneMain, {
        erasable: false,
        edgeTrimColor: 15082543
      });
      for (let i = 0; i < 6; i++) {
        const ang = i / 6 * Math.PI * 2 + 0.3;
        const dist = 21.5;
        const ix = Math.cos(ang) * dist;
        const iz = Math.sin(ang) * dist;
        const iy = i % 2 === 0 ? 0.5 : -0.6;
        this.addPlatform(group, platforms, `void_isl_${i}`, ix, iy - 1.2, iz, 11, 2.4, 11, stoneSat, {
          erasable: true,
          edgeTrimColor: i % 2 === 0 ? 16777215 : 15082543
        });
        this.addPylon(group, ix, iy, iz, 1);
        const bx = Math.cos(ang) * 13.5;
        const bz = Math.sin(ang) * 13.5;
        const brMat = new THREE5.MeshStandardMaterial({
          color: 2764602,
          emissive: 15082543,
          emissiveIntensity: 0.3,
          roughness: 0.4
        });
        this.addPlatform(group, platforms, `void_br_${i}`, bx, iy * 0.5 - 0.5, bz, 4.2, 0.7, 4.2, brMat, {
          erasable: true
        });
      }
      const monoMat = new THREE5.MeshStandardMaterial({ color: 1645862, roughness: 0.8 });
      for (let i = 0; i < 12; i++) {
        const ang = i / 12 * Math.PI * 2;
        const m = new THREE5.Mesh(new THREE5.BoxGeometry(4, 14 + i % 3 * 6, 4), monoMat);
        m.position.set(Math.cos(ang) * 44, -6 + i % 4 * 5, Math.sin(ang) * 44);
        m.rotation.set(0.1 * i, ang, 0.08 * i);
        group.add(m);
      }
      const voidGrid = new THREE5.GridHelper(120, 30, 15082543, 2495514);
      voidGrid.position.y = -13.5;
      group.add(voidGrid);
      const hiddenGoalPos2 = new THREE5.Vector3(0, 12, 0);
      this.addHiddenSpaceBeacon(group, platforms, hiddenGoalPos2);
      for (let i = 0; i < 16; i++) {
        const ang = i / 16 * Math.PI * 2;
        const r = i < 8 ? 7.5 : 21.5;
        spawns.push(new THREE5.Vector3(Math.cos(ang) * r, 2.5, Math.sin(ang) * r));
      }
      return {
        id: mapId,
        group,
        platforms,
        spawns,
        voidY: -14,
        skyColor: 790036,
        fogColor: 1053468,
        fogDensity: 0.012,
        hiddenGoalPos: hiddenGoalPos2,
        gravityCycle: false
      };
    }
    const cityMain = this.makeTexturedMat(this.textures.city, 5, 5, 14410476, 0.7, 0.22);
    const cityDeck = this.makeTexturedMat(this.textures.city, 3, 3, 12502996, 0.68, 0.25);
    this.addPlatform(group, platforms, "city_plaza", 0, -1.2, 0, 26, 2.4, 26, cityMain, {
      erasable: false,
      edgeTrimColor: 16777215
    });
    const roofs = [
      [-19, 1.2, -14, 12, 12],
      [19, 1.2, -14, 12, 12],
      [-19, 0.4, 15, 12, 12],
      [19, 0.4, 15, 12, 12]
    ];
    roofs.forEach(([x, y, z, w, d], i) => {
      this.addPlatform(group, platforms, `city_roof_${i}`, x, y - 1, z, w, 2, d, cityDeck, {
        erasable: true,
        edgeTrimColor: 15082543
      });
      this.addPylon(group, x + (i % 2 === 0 ? -3.5 : 3.5), y, z, 1.1);
    });
    const skyMat = new THREE5.MeshStandardMaterial({ color: 2896704, roughness: 0.45, metalness: 0.55 });
    this.addPlatform(group, platforms, "city_sky_n", 0, 1.6, -16, 24, 0.8, 5, skyMat, { erasable: true, edgeTrimColor: 15082543 });
    this.addPlatform(group, platforms, "city_sky_s", 0, 0.8, 16, 24, 0.8, 5, skyMat, { erasable: true });
    this.addPlatform(group, platforms, "city_step_w", -13, 0.4, -7, 4, 0.7, 4, skyMat, { erasable: true });
    this.addPlatform(group, platforms, "city_step_e", 13, 0.4, -7, 4, 0.7, 4, skyMat, { erasable: true });
    const bldgMat = new THREE5.MeshStandardMaterial({ color: 1382948, roughness: 0.75, metalness: 0.35 });
    for (let i = 0; i < 12; i++) {
      const ang = i / 12 * Math.PI * 2;
      const dist = 42 + i % 3 * 6;
      const h = 24 + i % 4 * 8;
      const tower = new THREE5.Mesh(new THREE5.BoxGeometry(7, h, 7), bldgMat);
      tower.position.set(Math.cos(ang) * dist, i % 2 === 0 ? -4 : 26, Math.sin(ang) * dist);
      group.add(tower);
    }
    const hiddenGoalPos = new THREE5.Vector3(0, 11.5, -16);
    this.addHiddenSpaceBeacon(group, platforms, hiddenGoalPos);
    for (let i = 0; i < 16; i++) {
      const ang = i / 16 * Math.PI * 2;
      const r = i % 2 === 0 ? 8.5 : 18;
      spawns.push(new THREE5.Vector3(Math.cos(ang) * r, 3, Math.sin(ang) * r));
    }
    return {
      id: mapId,
      group,
      platforms,
      spawns,
      voidY: -15,
      skyColor: 1251620,
      fogColor: 1449259,
      fogDensity: 0.01,
      hiddenGoalPos,
      gravityCycle: true
    };
  }
};

// public/anomaly/src/platform.ts
var SAVE_KEY = "anomaly_battle_save_v1";
var DEFAULT_SAVE = {
  schemaVersion: 3,
  totalKills: 0,
  totalWins: 0,
  totalMatches: 0,
  unlockedAnomalies: [
    "A-001",
    "A-002",
    "A-003",
    "A-004",
    "A-005",
    "A-006",
    "A-007",
    "A-008",
    "A-009",
    "A-010",
    "A-011",
    "A-012",
    "A-013",
    "A-014",
    "A-015",
    "A-016",
    "A-017",
    "A-018",
    "A-019",
    "A-020",
    "A-021"
  ],
  awakenedAnomalies: [],
  awakenedFormEnabled: {},
  questProgress: {},
  anomalyUses: {},
  anomalyKills: {},
  anomalyXp: {},
  achievements: [],
  discoveredFusions: [],
  equippedAnomaly: "A-001",
  equippedSupport: "NONE",
  equippedTitle: "\u88AB\u9A13\u4F53\u5019\u88DC",
  clockSurvivals: 0,
  maxReflectChain: 0,
  diceFaceKills: {},
  bathTempHistory: [],
  rental: {
    dateKey: "",
    anomalyId: null,
    remainingSec: 0
  },
  settings: {
    quality: 3,
    bgmVolume: 0.45,
    sfxVolume: 0.7,
    cpuFill: true,
    maxPlayers: 10,
    mouseSensitivity: 1
  }
};
var memFallback = /* @__PURE__ */ new Map();
function readLocalFallback() {
  try {
    const raw = window.localStorage?.getItem(SAVE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    const mem = memFallback.get(SAVE_KEY);
    if (mem) return JSON.parse(mem);
  }
  return null;
}
function writeLocalFallback(data) {
  const str = JSON.stringify(data);
  memFallback.set(SAVE_KEY, str);
  try {
    window.localStorage?.setItem(SAVE_KEY, str);
  } catch {
  }
}
function hydrateSave(raw) {
  const base = JSON.parse(JSON.stringify(DEFAULT_SAVE));
  if (!raw || typeof raw !== "object") return base;
  const r = raw;
  const settings = r.settings && typeof r.settings === "object" ? r.settings : {};
  const unlocked = Array.isArray(r.unlockedAnomalies) ? Array.from(/* @__PURE__ */ new Set([...base.unlockedAnomalies, ...r.unlockedAnomalies.filter((x) => typeof x === "string")])) : [...base.unlockedAnomalies];
  const awakened = Array.isArray(r.awakenedAnomalies) ? Array.from(new Set(r.awakenedAnomalies.filter((x) => typeof x === "string"))) : [];
  const questProgress = {};
  if (r.questProgress && typeof r.questProgress === "object") {
    for (const [k, v] of Object.entries(r.questProgress)) {
      if (Number.isFinite(v)) questProgress[k] = Math.max(0, Number(v));
    }
  }
  const awakenedFormEnabled = {};
  if (r.awakenedFormEnabled && typeof r.awakenedFormEnabled === "object") {
    for (const [k, v] of Object.entries(r.awakenedFormEnabled)) {
      awakenedFormEnabled[k] = Boolean(v);
    }
  }
  const anomalyXp = {};
  if (r.anomalyXp && typeof r.anomalyXp === "object") {
    for (const [k, v] of Object.entries(r.anomalyXp)) {
      if (Number.isFinite(v)) anomalyXp[k] = Math.max(0, Number(v));
    }
  }
  const diceFaceKills = {};
  if (r.diceFaceKills && typeof r.diceFaceKills === "object") {
    for (const [k, v] of Object.entries(r.diceFaceKills)) {
      if (Number.isFinite(v)) diceFaceKills[k] = Math.max(0, Number(v));
    }
  }
  const bathTempHistory = Array.isArray(r.bathTempHistory) ? Array.from(new Set(r.bathTempHistory.filter((n) => Number.isFinite(n) && n >= 1 && n <= 100).map((n) => Math.round(n)))) : [];
  const discoveredFusions = Array.isArray(r.discoveredFusions) ? Array.from(new Set(r.discoveredFusions.filter((x) => typeof x === "string"))) : [];
  const rentalRaw = r.rental && typeof r.rental === "object" ? r.rental : base.rental;
  const today = getTodayDateKey();
  const rental = rentalRaw.dateKey === today ? {
    dateKey: today,
    anomalyId: typeof rentalRaw.anomalyId === "string" ? rentalRaw.anomalyId : null,
    remainingSec: Number.isFinite(rentalRaw.remainingSec) ? Math.max(0, Number(rentalRaw.remainingSec)) : 0
  } : { dateKey: "", anomalyId: null, remainingSec: 0 };
  const validSupports = [
    "NONE",
    "SUP_PARACHUTE",
    "SUP_SAFETY",
    "SUP_BATTERY",
    "SUP_DETECTOR",
    "SUP_BOOTS",
    "SUP_LENS"
  ];
  const equippedSupport = typeof r.equippedSupport === "string" && validSupports.includes(r.equippedSupport) ? r.equippedSupport : "NONE";
  return {
    schemaVersion: 3,
    totalKills: Number.isFinite(r.totalKills) ? Math.max(0, r.totalKills) : 0,
    totalWins: Number.isFinite(r.totalWins) ? Math.max(0, r.totalWins) : 0,
    totalMatches: Number.isFinite(r.totalMatches) ? Math.max(0, r.totalMatches) : 0,
    unlockedAnomalies: unlocked,
    awakenedAnomalies: awakened,
    awakenedFormEnabled,
    questProgress,
    anomalyUses: r.anomalyUses && typeof r.anomalyUses === "object" ? { ...r.anomalyUses } : {},
    anomalyKills: r.anomalyKills && typeof r.anomalyKills === "object" ? { ...r.anomalyKills } : {},
    anomalyXp,
    achievements: Array.isArray(r.achievements) ? [...r.achievements] : [],
    discoveredFusions,
    equippedAnomaly: typeof r.equippedAnomaly === "string" && unlocked.includes(r.equippedAnomaly) ? r.equippedAnomaly : "A-001",
    equippedSupport,
    equippedTitle: typeof r.equippedTitle === "string" ? r.equippedTitle : base.equippedTitle,
    clockSurvivals: Number.isFinite(r.clockSurvivals) ? Math.max(0, r.clockSurvivals) : 0,
    maxReflectChain: Number.isFinite(r.maxReflectChain) ? Math.max(0, r.maxReflectChain) : 0,
    diceFaceKills,
    bathTempHistory,
    rental,
    settings: {
      quality: Number.isFinite(settings.quality) ? Math.min(5, Math.max(1, Math.round(settings.quality))) : base.settings.quality,
      bgmVolume: Number.isFinite(settings.bgmVolume) ? Math.min(1, Math.max(0, settings.bgmVolume)) : base.settings.bgmVolume,
      sfxVolume: Number.isFinite(settings.sfxVolume) ? Math.min(1, Math.max(0, settings.sfxVolume)) : base.settings.sfxVolume,
      cpuFill: typeof settings.cpuFill === "boolean" ? settings.cpuFill : base.settings.cpuFill,
      maxPlayers: Number.isFinite(settings.maxPlayers) ? Math.min(16, Math.max(2, Math.round(settings.maxPlayers))) : base.settings.maxPlayers,
      mouseSensitivity: Number.isFinite(settings.mouseSensitivity) ? Math.min(2.5, Math.max(0.3, settings.mouseSensitivity)) : base.settings.mouseSensitivity
    }
  };
}
async function loadSaveData() {
  try {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage) {
      const loaded = await Promise.race([
        pfStorage.get(SAVE_KEY, null),
        new Promise((resolve) => setTimeout(() => resolve(null), 600))
      ]);
      if (loaded) return hydrateSave(loaded);
    }
  } catch {
  }
  return hydrateSave(readLocalFallback());
}
function persistSaveData(data) {
  writeLocalFallback(data);
  try {
    window.pillowfort?.storage?.set(SAVE_KEY, data).catch(() => {
    });
  } catch {
  }
}
function registerAutoSave(getSnapshot) {
  try {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage?.onAutoSave) {
      return pfStorage.onAutoSave(
        () => ({ [SAVE_KEY]: getSnapshot() }),
        { intervalMs: 12e3 }
      );
    }
  } catch {
  }
  return () => {
  };
}
function isTouchDevice() {
  if (typeof window === "undefined") return false;
  const coarse = Boolean(
    window.matchMedia && (window.matchMedia("(pointer: coarse)").matches || window.matchMedia("(any-pointer: coarse)").matches)
  );
  const ipadDesktopMode = typeof navigator !== "undefined" && navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  return coarse || ipadDesktopMode || "ontouchstart" in window && navigator.maxTouchPoints > 0;
}

// public/anomaly/src/ui.ts
var TerminalUI = class {
  root;
  save;
  room;
  cb;
  screen = "playing";
  inLobby = true;
  activeModal = null;
  anomalySubTab = "LOADOUT";
  selectedAwakeningId = "A-001";
  previewLockedAwakening = false;
  scoreboardOpen = false;
  lobbyHudEl;
  lobbyInteractBtnEl;
  hudEl;
  modalEl;
  scoreboardEl;
  touchEl;
  crosshairEl;
  killfeedEl;
  trainingBarEl;
  diceHudPanelEl;
  diceRollCalloutEl;
  bathChoiceBarEl;
  hpFillEl;
  hpTextEl;
  kbTextEl;
  anomalyBadgeEl;
  qCdEl;
  abilityCdEl;
  dashCdEl;
  touchAbilityBtnEl;
  touchQBtnEl;
  bossBarEl;
  bossFillEl;
  bossMetaEl;
  modeTextEl;
  koTextEl;
  streakTextEl;
  aliveTextEl;
  disasterBannerEl;
  awakenedBannerEl;
  toastBannerEl;
  toastTimer = 0;
  awakenedBannerTimer = 0;
  diceCalloutTimer = 0;
  touchActive = false;
  constructor(root, save, room, cb) {
    this.root = root;
    this.save = save;
    this.room = room;
    this.cb = cb;
    this.touchActive = isTouchDevice();
    this.selectedAwakeningId = save.equippedAnomaly;
    this.buildDom();
    this.renderVisibility();
  }
  buildDom() {
    this.root.innerHTML = `
      <div id="lobby-hud">
        <div class="lobby-top">
          <div class="lobby-status-card">
            <div class="mono" style="font-size:10px; letter-spacing:0.18em; color:var(--red);">CONTAINMENT LOBBY // EVOLUTION</div>
            <div id="lobby-equipped-name" style="font-size:16px; font-weight:700; color:var(--white);"></div>
            <div id="lobby-equipped-meta" class="mono" style="font-size:11px; color:var(--text-sub);"></div>
            <div style="display:flex; gap:10px; flex-wrap:wrap; font-size:11px; color:var(--text-sub); margin-top:2px;" class="mono">
              <span id="lobby-map-badge" style="color:#ff8a92;"></span>
              <span id="lobby-unlock-count"></span>
              <span id="lobby-awk-count"></span>
              <span id="lobby-support-badge" style="color:#38bdf8;"></span>
            </div>
          </div>
          <div class="lobby-quick-nav">
            <button class="term-btn primary" data-modal="ROOM">\u30AA\u30F3\u30E9\u30A4\u30F3\u5BFE\u6226</button>
            <button class="term-btn" data-modal="PLAY">\u51FA\u6483\u8A2D\u5B9A</button>
            <button class="term-btn primary" data-modal="ANOMALY" data-subtab="LOADOUT">\u88C5\u5099\u9078\u629E</button>
            <button class="term-btn" data-modal="ANOMALY" data-subtab="AWAKENING" style="border-color:#9b4dff;">\u7570\u5E38\u899A\u9192</button>
            <button class="term-btn" data-modal="RESEARCH_LOG" style="border-color:#c084fc;">\u7814\u7A76\u30ED\u30B0</button>
            <button class="term-btn" data-modal="SUPPORT" style="border-color:#38bdf8;">\u88DC\u52A9\u88C5\u5099</button>
            <button class="term-btn" data-modal="RENTAL" style="border-color:#fbbf24;">\u30EC\u30F3\u30BF\u30EB</button>
            <button class="term-btn" data-modal="MASTERY">\u30DE\u30B9\u30BF\u30EA\u30FC</button>
            <button class="term-btn" data-modal="CODEX">\u56F3\u9451</button>
            <button class="term-btn" data-modal="SETTINGS">\u8A2D\u5B9A</button>
          </div>
        </div>

        <div class="lobby-bottom-wrap">
          <button class="term-btn primary hidden" id="lobby-interact-btn"></button>
          <div class="lobby-bottom-bar">
            <span id="lobby-controls-hint" class="mono" style="font-size:11px; color:var(--text-sub);"></span>
            <span id="lobby-player-title" class="mono" style="font-size:11px; color:var(--white);"></span>
          </div>
        </div>
      </div>

      <div class="hud-center-alerts">
        <div id="hud-boss-bar" class="hidden" style="width:100%; background:rgba(12,8,20,0.92); border:1px solid #a855f7; border-left:5px solid #e9d5ff; padding:8px 14px; box-shadow:0 0 26px rgba(168,85,247,0.5);">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:5px;">
            <span style="font-size:14px; font-weight:700; color:#ffffff; letter-spacing:0.08em;">\u865A\u7121\u306E\u5B88\u8B77\u8005 // THE VOID WARDEN</span>
            <span id="hud-boss-meta" class="mono" style="font-size:12px; color:#d8b4fe;">PHASE 1 // 600/600</span>
          </div>
          <div class="hp-bar-track" style="height:10px; border-color:rgba(168,85,247,0.6);">
            <div id="hud-boss-fill" class="hp-bar-fill" style="width:100%; background:linear-gradient(90deg, #7e22ce 0%, #c084fc 60%, #ffffff 100%);"></div>
          </div>
        </div>
        <div id="hud-awakened-banner" class="hidden" style="width:100%; background:linear-gradient(90deg, rgba(16,18,24,0.96), rgba(180,18,32,0.94), rgba(16,18,24,0.96)); border:2px solid #ffffff; padding:12px 20px; text-align:center; box-shadow:0 0 36px rgba(230,36,47,0.85);">
          <div class="mono" style="font-size:12px; letter-spacing:0.28em; color:#ffd6d9;">CRITICAL EVOLUTION</div>
          <div style="font-size:24px; font-weight:700; letter-spacing:0.14em; color:#ffffff;">ANOMALY AWAKENED</div>
          <div id="hud-awakened-sub" style="font-size:13px; color:#f0f4f8; margin-top:4px;"></div>
        </div>
        <div id="dice-roll-callout" class="hidden"></div>
        <div id="bath-choice-bar" class="hidden"></div>
        <div id="hud-disaster" class="disaster-banner hidden"></div>
        <div id="hud-toast" class="toast-banner hidden"></div>
      </div>

      <div id="dice-hud-panel" class="hidden"></div>
      <div id="crosshair" class="hidden"></div>
      <div id="killfeed" class="hidden"></div>

      <div id="battle-hud" class="hidden">
        <div class="hud-top">
          <div class="hud-stat-box">
            <div>
              <div class="hud-metric-label">MODE</div>
              <div class="hud-metric-val" id="hud-mode" style="font-size:14px;">FREE BATTLE</div>
            </div>
            <div>
              <div class="hud-metric-label">KO</div>
              <div class="hud-metric-val" id="hud-ko" style="color:var(--red);">0</div>
            </div>
            <div>
              <div class="hud-metric-label">STREAK</div>
              <div class="hud-metric-val" id="hud-streak">0</div>
            </div>
            <div>
              <div class="hud-metric-label">ACTIVE</div>
              <div class="hud-metric-val" id="hud-alive">10</div>
            </div>
          </div>
          <div class="hud-top-right">
            <button class="term-btn" id="hud-btn-anomaly" style="padding:6px 12px; font-size:12px;">\u7570\u5E38\u7269\u54C1 / \u899A\u9192</button>
            <button class="term-btn" id="hud-btn-score" style="padding:6px 12px; font-size:12px;">\u6226\u6CC1 [TAB]</button>
            <button class="term-btn primary" id="hud-btn-menu" style="padding:6px 12px; font-size:12px;">\u30ED\u30D3\u30FC\u3078\u623B\u308B</button>
          </div>
        </div>

        <div class="hud-bottom">
          <div class="hud-combat-dock">
            <div class="hp-row">
              <span class="mono" style="font-size:12px; color:var(--text-sub); min-width:74px;" id="hud-hp-text">HP 100/100</span>
              <div class="hp-bar-track"><div class="hp-bar-fill" id="hud-hp-fill" style="width:100%;"></div></div>
              <span class="mono" style="font-size:12px; color:#ffb84d; min-width:84px; text-align:right;" id="hud-kb-text">\u5439\u98DB\u7387 100%</span>
            </div>
            <div class="dock-meta-row">
              <div id="hud-anomaly-badge" style="font-size:14px; font-weight:700;"></div>
              <div style="display:flex; gap:6px; flex-wrap:wrap;">
                <div class="cd-pill ready hidden" id="hud-q-cd">\u30B9\u30AD\u30EB [Q]: READY</div>
                <div class="cd-pill ready" id="hud-ability-cd">\u80FD\u529B [E]: READY</div>
                <div class="cd-pill ready" id="hud-dash-cd">\u75BE\u8D70 [SHIFT]: READY</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div id="training-bar" class="training-bar hidden">
        <div class="term-panel" style="padding:8px 10px; display:flex; flex-direction:column; gap:6px; max-width:210px;">
          <div class="mono" style="font-size:11px; color:var(--red);">TRAINING TERMINAL</div>
          <div style="font-size:10px; color:var(--text-sub);">\u203B \u899A\u9192\u30AF\u30A8\u30B9\u30C8\u9032\u884C\u4E0D\u53EF</div>
          <button class="term-btn" id="tr-btn-swap" style="min-height:32px; padding:4px 10px; font-size:12px;">\u7570\u5E38\u7269\u54C1 / \u899A\u9192\u5207\u66FF</button>
          <button class="term-btn" id="tr-btn-disaster" style="min-height:32px; padding:4px 10px; font-size:12px;">\u7570\u5E38\u707D\u5BB3\u30C6\u30B9\u30C8\u767A\u52D5</button>
          <button class="term-btn" id="tr-btn-puddle" style="min-height:32px; padding:4px 10px; font-size:12px; border-color:#38bdf8;">\u6C34\u305F\u307E\u308A\u751F\u6210 (\u878D\u5408)</button>
        </div>
      </div>

      <div id="touch-controls" class="hidden">
        <div class="touch-joystick-zone" id="touch-joy">
          <div class="touch-joystick-knob" id="touch-joy-knob"></div>
        </div>
        <div class="touch-look-zone" id="touch-look"></div>
        <div class="touch-buttons-cluster">
          <button class="touch-action-btn accent-purple hidden" id="tbtn-q">\u30B9\u30AD\u30EB
[Q]</button>
          <button class="touch-action-btn" id="tbtn-ukemi">\u53D7\u3051\u8EAB</button>
          <button class="touch-action-btn" id="tbtn-jump">\u8DF3\u8E8D</button>
          <button class="touch-action-btn" id="tbtn-ability">\u80FD\u529B
[E]</button>
          <button class="touch-action-btn" id="tbtn-dash">\u75BE\u8D70</button>
          <button class="touch-action-btn primary" id="tbtn-attack">\u901A\u5E38
\u653B\u6483</button>
        </div>
      </div>

      <div id="scoreboard-overlay" class="modal-backdrop hidden" style="pointer-events:none;">
        <div class="term-panel modal-window" style="max-width:780px;">
          <div class="modal-header">
            <div class="modal-title"><span class="accent-bar"></span>\u6226\u6CC1\u30B9\u30B3\u30A2\u30DC\u30FC\u30C9</div>
            <span class="mono" style="font-size:12px; color:var(--text-sub);">TAB\u30AD\u30FC\u3067\u5207\u66FF</span>
          </div>
          <div class="modal-body" id="scoreboard-body"></div>
        </div>
      </div>

      <div id="modal-container" class="modal-backdrop hidden"></div>
    `;
    this.lobbyHudEl = this.root.querySelector("#lobby-hud");
    this.lobbyInteractBtnEl = this.root.querySelector("#lobby-interact-btn");
    this.hudEl = this.root.querySelector("#battle-hud");
    this.modalEl = this.root.querySelector("#modal-container");
    this.scoreboardEl = this.root.querySelector("#scoreboard-overlay");
    this.touchEl = this.root.querySelector("#touch-controls");
    this.crosshairEl = this.root.querySelector("#crosshair");
    this.killfeedEl = this.root.querySelector("#killfeed");
    this.trainingBarEl = this.root.querySelector("#training-bar");
    this.diceHudPanelEl = this.root.querySelector("#dice-hud-panel");
    this.diceRollCalloutEl = this.root.querySelector("#dice-roll-callout");
    this.bathChoiceBarEl = this.root.querySelector("#bath-choice-bar");
    this.hpFillEl = this.root.querySelector("#hud-hp-fill");
    this.hpTextEl = this.root.querySelector("#hud-hp-text");
    this.kbTextEl = this.root.querySelector("#hud-kb-text");
    this.anomalyBadgeEl = this.root.querySelector("#hud-anomaly-badge");
    this.qCdEl = this.root.querySelector("#hud-q-cd");
    this.abilityCdEl = this.root.querySelector("#hud-ability-cd");
    this.dashCdEl = this.root.querySelector("#hud-dash-cd");
    this.touchAbilityBtnEl = this.root.querySelector("#tbtn-ability");
    this.touchQBtnEl = this.root.querySelector("#tbtn-q");
    this.bossBarEl = this.root.querySelector("#hud-boss-bar");
    this.bossFillEl = this.root.querySelector("#hud-boss-fill");
    this.bossMetaEl = this.root.querySelector("#hud-boss-meta");
    this.modeTextEl = this.root.querySelector("#hud-mode");
    this.koTextEl = this.root.querySelector("#hud-ko");
    this.streakTextEl = this.root.querySelector("#hud-streak");
    this.aliveTextEl = this.root.querySelector("#hud-alive");
    this.disasterBannerEl = this.root.querySelector("#hud-disaster");
    this.awakenedBannerEl = this.root.querySelector("#hud-awakened-banner");
    this.toastBannerEl = this.root.querySelector("#hud-toast");
    this.root.querySelectorAll("[data-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.cb.onClickSfx();
        const sub = btn.dataset.subtab;
        if (sub) this.anomalySubTab = sub;
        this.openModal(btn.dataset.modal);
      });
    });
    this.lobbyInteractBtnEl.addEventListener("click", () => {
      this.cb.onClickSfx();
      this.cb.onLobbyInteract();
    });
    this.root.querySelector("#hud-btn-anomaly").addEventListener("click", () => {
      this.cb.onClickSfx();
      this.openModal("ANOMALY");
    });
    this.root.querySelector("#hud-btn-score").addEventListener("click", () => {
      this.cb.onClickSfx();
      this.scoreboardOpen = !this.scoreboardOpen;
      this.scoreboardEl.classList.toggle("hidden", !this.scoreboardOpen);
    });
    this.root.querySelector("#hud-btn-menu").addEventListener("click", () => {
      this.cb.onClickSfx();
      this.cb.onReturnToLobby();
    });
    this.root.querySelector("#tr-btn-swap").addEventListener("click", () => {
      this.cb.onClickSfx();
      this.openModal("ANOMALY");
    });
    this.root.querySelector("#tr-btn-disaster").addEventListener("click", () => {
      this.cb.onClickSfx();
      const pick = DISASTERS[Math.floor(Math.random() * DISASTERS.length)];
      this.cb.onTriggerDisaster(pick.id);
    });
    this.root.querySelector("#tr-btn-puddle").addEventListener("click", () => {
      this.cb.onClickSfx();
      this.cb.onSpawnWaterPuddle();
    });
    this.setupTouchHandlers();
    this.refreshTitleCard();
  }
  setupTouchHandlers() {
    document.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("dblclick", (e) => e.preventDefault());
    document.addEventListener("selectstart", (e) => {
      const target = e.target;
      if (target && target.tagName === "INPUT") return;
      e.preventDefault();
    });
    const preventGesture = (e) => e.preventDefault();
    document.addEventListener("gesturestart", preventGesture, { passive: false });
    document.addEventListener("gesturechange", preventGesture, { passive: false });
    document.addEventListener("gestureend", preventGesture, { passive: false });
    document.addEventListener(
      "touchstart",
      (e) => {
        if (!this.touchActive) {
          this.touchActive = true;
          this.renderVisibility();
        }
        if (e.touches.length > 1) {
          e.preventDefault();
        }
      },
      { passive: false }
    );
    document.addEventListener(
      "touchmove",
      (e) => {
        if (e.touches.length > 1) {
          e.preventDefault();
        }
      },
      { passive: false }
    );
    let lastTouchEnd = 0;
    document.addEventListener(
      "touchend",
      (e) => {
        const now = Date.now();
        const target = e.target;
        const inModalScroll = Boolean(target?.closest(".modal-body"));
        if (!inModalScroll && now - lastTouchEnd <= 350) {
          e.preventDefault();
        }
        lastTouchEnd = now;
      },
      { passive: false }
    );
    const joyZone = this.root.querySelector("#touch-joy");
    const joyKnob = this.root.querySelector("#touch-joy-knob");
    let joyPointerId = null;
    const maxR = 44;
    const updateJoy = (clientX, clientY) => {
      const rect = joyZone.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = dx / dist * maxR;
        dy = dy / dist * maxR;
      }
      joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
      this.cb.onTouchInput({ moveX: dx / maxR, moveZ: -dy / maxR });
    };
    joyZone.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      this.touchActive = true;
      joyPointerId = e.pointerId;
      try {
        joyZone.setPointerCapture(e.pointerId);
      } catch {
      }
      updateJoy(e.clientX, e.clientY);
    });
    joyZone.addEventListener("pointermove", (e) => {
      if (e.pointerId !== joyPointerId) return;
      e.preventDefault();
      updateJoy(e.clientX, e.clientY);
    });
    const resetJoy = (e) => {
      if (e.pointerId !== joyPointerId) return;
      joyPointerId = null;
      joyKnob.style.transform = "translate(0px, 0px)";
      this.cb.onTouchInput({ moveX: 0, moveZ: 0 });
    };
    joyZone.addEventListener("pointerup", resetJoy);
    joyZone.addEventListener("pointercancel", resetJoy);
    const lookZone = this.root.querySelector("#touch-look");
    let lookPointerId = null;
    let lastX = 0;
    let lastY = 0;
    lookZone.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      this.touchActive = true;
      lookPointerId = e.pointerId;
      lastX = e.clientX;
      lastY = e.clientY;
      try {
        lookZone.setPointerCapture(e.pointerId);
      } catch {
      }
    });
    lookZone.addEventListener("pointermove", (e) => {
      if (e.pointerId !== lookPointerId) return;
      e.preventDefault();
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      this.cb.onTouchLookDelta(dx, dy);
    });
    const endLook = (e) => {
      if (e.pointerId === lookPointerId) lookPointerId = null;
    };
    lookZone.addEventListener("pointerup", endLook);
    lookZone.addEventListener("pointercancel", endLook);
    const bindBtn = (id, key) => {
      const btn = this.root.querySelector(id);
      btn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        this.cb.onTouchInput({ [key]: true });
      });
      const up = (e) => {
        e.preventDefault();
        this.cb.onTouchInput({ [key]: false });
      };
      btn.addEventListener("pointerup", up);
      btn.addEventListener("pointercancel", up);
    };
    bindBtn("#tbtn-attack", "attack");
    bindBtn("#tbtn-ability", "ability");
    bindBtn("#tbtn-q", "qSkill");
    bindBtn("#tbtn-jump", "jump");
    bindBtn("#tbtn-dash", "dash");
    bindBtn("#tbtn-ukemi", "ukemi");
  }
  setScreen(screen) {
    this.screen = screen;
    if (screen === "playing") {
      this.activeModal = null;
      this.scoreboardOpen = false;
    }
    this.refreshTitleCard();
    this.renderVisibility();
  }
  setLobbyMode(inLobby) {
    this.inLobby = inLobby;
    this.screen = "playing";
    this.activeModal = null;
    this.scoreboardOpen = false;
    if (!inLobby) {
      this.setLobbyPrompt(null);
    }
    this.refreshTitleCard();
    this.renderVisibility();
  }
  setLobbyPrompt(label, accentHex = "#e6242f") {
    if (!label || !this.inLobby) {
      this.lobbyInteractBtnEl.classList.add("hidden");
      return;
    }
    this.lobbyInteractBtnEl.textContent = label;
    this.lobbyInteractBtnEl.style.borderColor = accentHex;
    this.lobbyInteractBtnEl.style.background = accentHex === "#b366ff" ? "rgba(155, 77, 255, 0.88)" : "var(--red)";
    this.lobbyInteractBtnEl.classList.remove("hidden");
  }
  refreshTitleCard() {
    const def = ANOMALY_MAP[this.save.equippedAnomaly] || ANOMALIES[0];
    const isAwk = this.save.awakenedAnomalies.includes(def.id) && Boolean(this.save.awakenedFormEnabled[def.id]);
    const awk = AWAKENING_MAP[def.id];
    const nameEl = this.root.querySelector("#lobby-equipped-name");
    const metaEl = this.root.querySelector("#lobby-equipped-meta");
    const mapEl = this.root.querySelector("#lobby-map-badge");
    const titleEl = this.root.querySelector("#lobby-player-title");
    const unlockEl = this.root.querySelector("#lobby-unlock-count");
    const awkEl = this.root.querySelector("#lobby-awk-count");
    const hintEl = this.root.querySelector("#lobby-controls-hint");
    if (nameEl) {
      nameEl.textContent = isAwk && awk ? `${def.code} [\u899A\u9192] ${awk.awakenedName}` : `${def.code} ${def.name}`;
    }
    if (metaEl) {
      metaEl.textContent = isAwk && awk ? `\u899A\u9192\u80FD\u529B: ${awk.awakenedAbilityName}` : `\u5371\u967A\u5EA6: ${def.risk} // \u80FD\u529B: ${def.abilityName}`;
    }
    if (mapEl) {
      const mInfo = MAP_INFO[this.room.mapId];
      mapEl.textContent = `\u51FA\u6483MAP: ${mInfo.code.split("//")[1]?.trim() ?? mInfo.name}`;
    }
    if (titleEl) titleEl.textContent = `\u79F0\u53F7: ${this.save.equippedTitle} // \u7D2F\u8A08KO: ${this.save.totalKills}`;
    if (unlockEl) unlockEl.textContent = `\u89E3\u653E: ${this.save.unlockedAnomalies.length}/${ANOMALIES.length}`;
    if (awkEl) awkEl.textContent = `\u899A\u9192: ${this.save.awakenedAnomalies.length}/${ANOMALIES.length}`;
    const supEl = this.root.querySelector("#lobby-support-badge");
    if (supEl) {
      const sDef = SUPPORT_MAP[this.save.equippedSupport] ?? SUPPORT_ITEMS[0];
      supEl.textContent = `\u88DC\u52A9: ${sDef.name}`;
    }
    if (hintEl) {
      hintEl.textContent = this.touchActive ? "\u5DE6\u30B9\u30C6\u30A3\u30C3\u30AF\u79FB\u52D5 / \u53F3\u30C9\u30E9\u30C3\u30B0\u8996\u70B9 / \u5916\u5468\u30DD\u30C3\u30C9\u306B\u8FD1\u3065\u3044\u3066\u88C5\u5099 / \u5965\u306E\u30B2\u30FC\u30C8\u304B\u3089\u51FA\u6483" : "WASD\u79FB\u52D5 / \u30C9\u30E9\u30C3\u30B0\u8996\u70B9 / Space\u8DF3\u8E8D / Shift\u75BE\u8D70 / \u5916\u5468\u30DD\u30C3\u30C9\u3067\u88C5\u5099 / \u7AEF\u672B\u524D\u3067[E] / \u5965\u306E\u30B2\u30FC\u30C8\u3067\u51FA\u6483";
    }
  }
  renderVisibility() {
    const isPlaying = this.screen === "playing";
    const isBattle = isPlaying && !this.inLobby;
    const hasModal = this.activeModal !== null;
    this.lobbyHudEl.classList.toggle("hidden", !isPlaying || !this.inLobby || hasModal);
    this.hudEl.classList.toggle("hidden", !isBattle || hasModal);
    this.crosshairEl.classList.toggle("hidden", !isBattle || hasModal);
    this.killfeedEl.classList.toggle("hidden", !isBattle || hasModal);
    this.trainingBarEl.classList.toggle("hidden", !isBattle || this.room.mode !== "TRAINING" || hasModal);
    this.touchEl.classList.toggle("hidden", !isPlaying || !this.touchActive || hasModal);
    this.modalEl.classList.toggle("hidden", !hasModal);
    this.scoreboardEl.classList.toggle("hidden", !isBattle || !this.scoreboardOpen || hasModal);
    if (!isBattle || hasModal) {
      this.diceHudPanelEl.classList.add("hidden");
      this.bathChoiceBarEl.classList.add("hidden");
    }
  }
  openModal(tab) {
    this.activeModal = tab;
    if (tab === null) {
      this.modalEl.innerHTML = "";
      this.renderVisibility();
      return;
    }
    if (tab === "ANOMALY") {
      this.selectedAwakeningId = this.save.equippedAnomaly;
    }
    this.renderModalContent(tab);
    this.renderVisibility();
  }
  renderModalContent(tab) {
    const titles = {
      PLAY: "\u51FA\u6483\u8A2D\u5B9A // \u30E2\u30FC\u30C9 & \u30DE\u30C3\u30D7\u9078\u629E",
      ANOMALY: "\u7570\u5E38\u7269\u54C1 & \u7570\u5E38\u899A\u9192 // LOADOUT & AWAKENING",
      CODEX: "\u7570\u5E38\u7269\u54C1\u53CE\u5BB9\u56F3\u9451 // ANOMALY CODEX",
      RESEARCH_LOG: "\u7570\u5E38\u7814\u7A76\u30ED\u30B0 // ANOMALY RESEARCH LOG",
      SUPPORT: "\u88DC\u52A9\u7570\u5E38\u7269\u54C1 // SUPPORT ANOMALIES",
      RENTAL: "\u7570\u5E38\u7269\u54C1\u30EC\u30F3\u30BF\u30EB // DAILY RENTAL (5\u5206)",
      ACHIEVEMENTS: "\u53CE\u5BB9\u5B9F\u7E3E & \u79F0\u53F7 // ACHIEVEMENTS",
      MASTERY: "\u7570\u5E38\u7269\u54C1\u30DE\u30B9\u30BF\u30EA\u30FC // MASTERY LV.100",
      RANKING: "\u7814\u7A76\u65BD\u8A2D\u30E9\u30F3\u30AD\u30F3\u30B0 // RANKING",
      SETTINGS: "\u30B7\u30B9\u30C6\u30E0\u7AEF\u672B\u8A2D\u5B9A // SETTINGS",
      ROOM: "\u30AA\u30F3\u30E9\u30A4\u30F3\u30EB\u30FC\u30E0 // ONLINE BATTLE"
    };
    let bodyHtml = "";
    if (tab === "PLAY") {
      const modes = [
        { id: "FREE_BATTLE", label: "FREE BATTLE (\u30E1\u30A4\u30F3)", desc: "\u6642\u9593\u5236\u9650\u306A\u3057\u30FB\u7121\u9650\u30EA\u30B9\u30DD\u30FC\u30F3\u30FB\u7570\u5E38\u707D\u5BB3\u3042\u308A\u3002\u899A\u9192\u30AF\u30A8\u30B9\u30C8\u9032\u884C\u5BFE\u8C61\u3002" },
        { id: "TRAINING", label: "TRAINING (\u691C\u8A3C\u7528)", desc: "\u7570\u5E38\u7269\u54C1\u30FB\u76F8\u4E92\u4F5C\u7528\u30FB\u7570\u5E38\u707D\u5BB3\u3092\u81EA\u7531\u306B\u691C\u8A3C\u3002\u899A\u9192\u30AF\u30A8\u30B9\u30C8\u306F\u9032\u884C\u3057\u307E\u305B\u3093\u3002" }
      ];
      const maps = ["CONTAINMENT_FACILITY", "VOID_ISLANDS", "REVERSE_CITY"];
      bodyHtml = `
        <div style="display:grid; gap:16px;">
          <div>
            <div class="hud-metric-label" style="margin-bottom:8px;">GAME MODE (\u30ED\u30FC\u30AB\u30EBCPU\u5BFE\u6226)</div>
            <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(260px,1fr)); gap:10px;">
              ${modes.map((m) => `
                <div class="anomaly-card ${this.room.mode === m.id ? "selected" : ""}" data-pick-mode="${m.id}">
                  <div style="font-size:16px; font-weight:700;">${m.label}</div>
                  <div style="font-size:12px; color:var(--text-sub);">${m.desc}</div>
                </div>
              `).join("")}
            </div>
          </div>
          <div>
            <div class="hud-metric-label" style="margin-bottom:8px;">ARENA MAP</div>
            <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); gap:10px;">
              ${maps.map((mid) => `
                <div class="anomaly-card ${this.room.mapId === mid ? "selected" : ""}" data-pick-map="${mid}">
                  <div class="mono" style="font-size:11px; color:var(--red);">${MAP_INFO[mid].code}</div>
                  <div style="font-size:16px; font-weight:700;">${MAP_INFO[mid].name}</div>
                  <div style="font-size:12px; color:var(--text-sub);">${MAP_INFO[mid].desc}</div>
                </div>
              `).join("")}
            </div>
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; border-top:1px solid var(--border-dim); padding-top:12px;">
            <div class="mono" style="font-size:12px; color:var(--text-sub);">
              \u30ED\u30FC\u30AB\u30EBCPU\u5BFE\u6226\u67A0: \u6700\u5927${this.save.settings.maxPlayers}\u540D / CPU\u88DC\u5145: ${this.save.settings.cpuFill ? "ON" : "OFF"}
            </div>
            <button class="term-btn primary" id="modal-launch-match">\u3053\u306E\u8A2D\u5B9A\u3067\u51FA\u6483\u3059\u308B</button>
          </div>
        </div>
      `;
    } else if (tab === "ANOMALY") {
      const subBar = `
        <div style="display:flex; gap:8px; margin-bottom:14px; border-bottom:1px solid var(--border-dim); padding-bottom:10px;">
          <button class="term-btn ${this.anomalySubTab === "LOADOUT" ? "primary" : ""}" id="subtab-loadout">\u901A\u5E38\u4E00\u89A7 / LOADOUT</button>
          <button class="term-btn ${this.anomalySubTab === "AWAKENING" ? "primary" : ""}" id="subtab-awakening">AWAKENING // \u7570\u5E38\u899A\u9192</button>
        </div>
      `;
      if (this.anomalySubTab === "LOADOUT") {
        bodyHtml = subBar + `
          <div style="margin-bottom:10px; font-size:12px; color:var(--text-sub);">
            \u88C5\u5099\u3057\u305F\u3044\u7570\u5E38\u7269\u54C1\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044\uFF08\u901A\u5E3820\u7A2E\uFF0B\u96A0\u30575\u7A2E\uFF09\u3002\u899A\u9192\u6E08\u307F\u306E\u7570\u5E38\u7269\u54C1\u306F AWAKENING \u30BF\u30D6\u3067\u901A\u5E38\u5F62\u614B\u30FB\u899A\u9192\u5F62\u614B\u3092\u5207\u66FF\u3067\u304D\u307E\u3059\u3002
          </div>
          <div class="anomaly-grid">
            ${ANOMALIES.map((a) => {
          const unlocked = this.save.unlockedAnomalies.includes(a.id);
          const awakened = this.save.awakenedAnomalies.includes(a.id);
          const awkActive = awakened && Boolean(this.save.awakenedFormEnabled[a.id]);
          const awkDef = AWAKENING_MAP[a.id];
          const selected = this.save.equippedAnomaly === a.id;
          const title = unlocked ? awkActive && awkDef ? `[\u899A\u9192] ${awkDef.awakenedName}` : a.name : "UNKNOWN";
          const desc = unlocked ? awkActive && awkDef ? `${awkDef.awakenedAbilityName}\uFF1A${awkDef.awakenedAbilityDesc}` : `${a.abilityName}\uFF1A${a.abilityDesc}` : `\u672A\u767A\u898B\u306E\u7570\u5E38\u7269\u54C1 // \u89E3\u653E\u6761\u4EF6\uFF1A${a.unlockDesc}`;
          return `
                <div class="anomaly-card ${selected ? "selected" : ""} ${unlocked ? "" : "locked"}" data-equip="${unlocked ? a.id : ""}">
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                    <span class="mono" style="font-size:11px; color:var(--text-sub);">${a.code} ${awakened ? "// AWAKENED" : ""}</span>
                    <span class="risk-tag risk-${unlocked ? a.risk : "UNKNOWN"}">${unlocked ? a.risk : "UNKNOWN"}</span>
                  </div>
                  <div style="font-size:16px; font-weight:700; color:${awkActive ? "#ff5b64" : "var(--white)"};">${title}</div>
                  <div style="font-size:12px; color:var(--text-sub); line-height:1.45;">${desc}</div>
                  ${unlocked ? `<div class="mono" style="font-size:11px; color:#d0d8e2; margin-top:auto;">\u899A\u9192\u9054\u6210\u7387: ${getAwakeningCompletionPercent(a.id, this.save)}%</div>` : ""}
                </div>
              `;
        }).join("")}
          </div>
        `;
      } else {
        const curA = ANOMALY_MAP[this.selectedAwakeningId] || ANOMALIES[0];
        const unlocked = this.save.unlockedAnomalies.includes(curA.id);
        const awakened = this.save.awakenedAnomalies.includes(curA.id);
        const awkEnabled = awakened && Boolean(this.save.awakenedFormEnabled[curA.id]);
        const awkDef = AWAKENING_MAP[curA.id];
        const pct = getAwakeningCompletionPercent(curA.id, this.save);
        bodyHtml = subBar + `
          <div style="font-size:11px; color:var(--text-sub); margin-bottom:10px;" class="mono">
            \u203B \u899A\u9192\u30AF\u30A8\u30B9\u30C8\u306F FREE BATTLE\uFF08\u30ED\u30FC\u30AB\u30EBCPU\u5BFE\u6226\uFF09\u3067\u9032\u884C\u3057\u307E\u3059\u3002TRAINING \u3067\u306F\u9032\u884C\u3057\u307E\u305B\u3093\u3002\u7570\u5E38\u7269\u54C1\u306E\u89E3\u653E\u6761\u4EF6\u3068\u899A\u9192\u30AF\u30A8\u30B9\u30C8\u306F\u5225\u7BA1\u7406\u3067\u3059\u3002
          </div>
          <div style="display:grid; grid-template-columns:minmax(220px, 270px) 1fr; gap:14px;">
            <div style="display:flex; flex-direction:column; gap:6px; max-height:460px; overflow-y:auto; padding-right:4px;">
              ${ANOMALIES.map((a) => {
          const isUnl = this.save.unlockedAnomalies.includes(a.id);
          const isAwk = this.save.awakenedAnomalies.includes(a.id);
          const p = getAwakeningCompletionPercent(a.id, this.save);
          return `
                  <button class="term-btn ${this.selectedAwakeningId === a.id ? "active" : ""}" data-awk-pick="${a.id}" style="justify-content:space-between; width:100%; padding:8px 10px; font-size:12px;">
                    <span>${a.code} ${isUnl ? a.name : "UNKNOWN"}</span>
                    <span class="mono" style="color:${isAwk ? "#ff4752" : "var(--text-sub)"};">${isAwk ? "\u899A\u9192\u6E08" : `${p}%`}</span>
                  </button>
                `;
        }).join("")}
            </div>

            <div class="anomaly-card" style="gap:12px;">
              ${!unlocked ? `
                <div style="font-size:18px; font-weight:700;">${curA.code} // UNKNOWN</div>
                <div style="font-size:13px; color:var(--text-sub);">\u3053\u306E\u96A0\u3057\u7570\u5E38\u7269\u54C1\u306F\u672A\u89E3\u653E\u3067\u3059\u3002\u307E\u305A\u672C\u4F53\u3092\u89E3\u653E\u3057\u3066\u304F\u3060\u3055\u3044\u3002</div>
                <div class="anomaly-card" style="border-left:3px solid #e280ff;">
                  <div class="mono" style="font-size:11px; color:#e280ff;">\u7570\u5E38\u7269\u54C1 \u89E3\u653E\u6761\u4EF6</div>
                  <div style="font-size:13px;">${curA.unlockDesc}</div>
                </div>
              ` : `
                <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:10px;">
                  <div>
                    <div class="mono" style="font-size:11px; color:var(--red);">${curA.code} ${curA.name} -> AWAKENING</div>
                    <div style="font-size:22px; font-weight:700; color:${awkDef.auraHex};">${awkDef.awakenedName}</div>
                  </div>
                  <div style="display:flex; gap:8px; flex-wrap:wrap;">
                    ${awakened ? `
                      <button class="term-btn ${!awkEnabled ? "active" : ""}" id="awk-form-normal">\u901A\u5E38\u5F62\u614B</button>
                      <button class="term-btn ${awkEnabled ? "primary" : ""}" id="awk-form-awakened">\u899A\u9192\u5F62\u614B</button>
                    ` : `
                      <button class="term-btn ${this.previewLockedAwakening ? "active" : ""}" id="awk-preview-btn">
                        ${this.previewLockedAwakening ? "\u30D7\u30EC\u30D3\u30E5\u30FC\u8868\u793A\u4E2D" : "\u899A\u9192\u30D7\u30EC\u30D3\u30E5\u30FC"}
                      </button>
                    `}
                  </div>
                </div>

                <div>
                  <div style="display:flex; justify-content:space-between; font-size:12px; margin-bottom:4px;" class="mono">
                    <span>\u899A\u9192\u9054\u6210\u7387</span>
                    <span style="color:${awakened ? "#ff4752" : "var(--white)"};">${pct}% ${awakened ? "// AWAKENED" : ""}</span>
                  </div>
                  <div class="hp-bar-track" style="height:10px;">
                    <div class="hp-bar-fill" style="width:${pct}%; background:${awkDef.auraHex};"></div>
                  </div>
                </div>

                <div class="anomaly-card" style="border-left:3px solid ${awkDef.auraHex}; background:rgba(255,255,255,0.03);">
                  <div class="mono" style="font-size:11px; color:${awkDef.auraHex};">
                    ${awakened || this.previewLockedAwakening ? `\u899A\u9192\u56FA\u6709\u80FD\u529B // ${awkDef.awakenedAbilityName} (CT ${awkDef.cooldown}s)` : "\u899A\u9192\u56FA\u6709\u80FD\u529B (\u30D7\u30EC\u30D3\u30E5\u30FC\u30DC\u30BF\u30F3\u3067\u78BA\u8A8D\u53EF\u80FD)"}
                  </div>
                  <div style="font-size:13px; line-height:1.5;">
                    ${awakened || this.previewLockedAwakening ? awkDef.awakenedAbilityDesc : "\u5168\u899A\u9192\u30AF\u30A8\u30B9\u30C8\u9054\u6210\u3067\u65B0\u305F\u306A\u6226\u95D8\u30B9\u30BF\u30A4\u30EB\u304C\u89E3\u653E\u3055\u308C\u307E\u3059\u3002"}
                  </div>
                  ${awakened || this.previewLockedAwakening ? `<div style="font-size:11px; color:var(--text-sub); margin-top:4px;">\u899A\u9192\u5916\u898B: ${awkDef.appearanceDesc}</div>` : ""}
                </div>

                <div>
                  <div class="hud-metric-label" style="margin-bottom:6px;">AWAKENING QUESTS (\u5168\u9054\u6210\u3067\u6C38\u7D9A\u89E3\u653E)</div>
                  <div style="display:grid; gap:8px;">
                    ${awkDef.quests.map((q) => {
          const cur = Math.min(q.target, this.save.questProgress[q.id] ?? 0);
          const done = awakened || cur >= q.target;
          return `
                        <div style="background:rgba(12,15,20,0.75); border:1px solid ${done ? "var(--red)" : "var(--border-dim)"}; padding:8px 10px;">
                          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                            <span style="font-size:13px;"><span class="risk-tag risk-IRREGULAR" style="margin-right:6px;">${q.category}</span>${q.label}</span>
                            <span class="mono" style="font-size:12px; color:${done ? "#ff5b64" : "var(--text-sub)"};">${done ? "[\u9054\u6210\u6E08]" : `${cur} / ${q.target}`}</span>
                          </div>
                        </div>
                      `;
        }).join("")}
                  </div>
                </div>
              `}
            </div>
          </div>
        `;
      }
    } else if (tab === "CODEX") {
      bodyHtml = `
        <div style="margin-bottom:10px; font-size:12px; color:var(--text-sub);">
          \u53CE\u5BB9\u78BA\u8A8D\u6E08\u307F: ${this.save.unlockedAnomalies.length} / ${ANOMALIES.length} // \u899A\u9192\u6E08\u307F: ${this.save.awakenedAnomalies.length} / ${ANOMALIES.length}
        </div>
        <div class="anomaly-grid">
          ${ANOMALIES.map((a) => {
        const unlocked = this.save.unlockedAnomalies.includes(a.id);
        const awakened = this.save.awakenedAnomalies.includes(a.id);
        const awk = AWAKENING_MAP[a.id];
        return `
              <div class="anomaly-card ${unlocked ? "" : "locked"}">
                <div style="display:flex; justify-content:space-between;">
                  <span class="mono" style="font-size:11px; color:var(--red);">${a.code}</span>
                  <span class="risk-tag risk-${unlocked ? a.risk : "UNKNOWN"}">${unlocked ? a.risk : "UNKNOWN"}</span>
                </div>
                <div style="font-size:16px; font-weight:700;">${unlocked ? a.name : "UNKNOWN"}</div>
                ${unlocked ? `
                  <div style="font-size:12px; color:var(--text-main);">${a.description}</div>
                  <div style="font-size:11px; color:var(--text-sub);">\u5916\u898B: ${a.appearance}</div>
                  <div style="font-size:11px; color:var(--text-sub);">\u901A\u5E38: ${a.normalAttackName} / \u80FD\u529B: ${a.abilityName}</div>
                  <div style="font-size:11px; color:#ffb84d;">\u526F\u4F5C\u7528: ${a.demerit}</div>
                  ${awakened && awk ? `<div style="font-size:11px; color:${awk.auraHex}; border-top:1px solid var(--border-dim); padding-top:4px;">\u899A\u9192\u5F62\u614B: ${awk.awakenedName} (${awk.awakenedAbilityName})</div>` : ""}
                ` : `
                  <div style="font-size:12px; color:var(--text-sub);">\u30C7\u30FC\u30BF\u672A\u89E3\u6790\u3002\u7279\u5B9A\u306E\u7570\u5E38\u6761\u4EF6\u3092\u6E80\u305F\u3059\u3053\u3068\u3067\u53CE\u5BB9\u8A18\u9332\u304C\u89E3\u653E\u3055\u308C\u307E\u3059\u3002</div>
                  <div style="font-size:11px; color:#e280ff;">\u89E3\u653E\u6761\u4EF6: ${a.unlockDesc}</div>
                `}
              </div>
            `;
      }).join("")}
        </div>
      `;
    } else if (tab === "RESEARCH_LOG") {
      const discovered = this.save.discoveredFusions;
      bodyHtml = `
        <div style="margin-bottom:12px; font-size:12px; color:var(--text-sub);" class="mono">
          \u7570\u5E38\u878D\u5408 \u767A\u898B\u8A18\u9332: ${discovered.length} / ${FUSIONS.length} // \u7D44\u307F\u5408\u308F\u305B\u306B\u3088\u308B\u7570\u5E38\u73FE\u8C61\u3092\u6C38\u7D9A\u8A18\u9332\u3057\u307E\u3059\u3002
        </div>
        <div style="display:grid; gap:10px;">
          ${FUSIONS.map((f) => {
        const found = discovered.includes(f.id);
        return `
              <div class="anomaly-card ${found ? "selected" : "locked"}" style="border-left:4px solid ${found ? "#c084fc" : "var(--border-dim)"};">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                  <span class="mono" style="font-size:11px; color:${found ? "#c084fc" : "var(--text-sub)"};">${f.code} // ${found ? "DISCOVERED" : "UNDISCOVERED"}</span>
                  <span class="mono" style="font-size:11px; color:var(--text-sub);">${found ? f.formula : "??? \xD7 ???"}</span>
                </div>
                <div style="font-size:16px; font-weight:700; color:${found ? "#ffffff" : "var(--text-sub)"};">${found ? f.name : "\u672A\u767A\u898B\u306E\u7570\u5E38\u878D\u5408"}</div>
                <div style="font-size:12px; color:var(--text-main); line-height:1.45;">${found ? f.effectDesc : `\u7814\u7A76\u30D2\u30F3\u30C8: ${f.hint}`}</div>
              </div>
            `;
      }).join("")}
        </div>
      `;
    } else if (tab === "SUPPORT") {
      bodyHtml = `
        <div style="margin-bottom:12px; font-size:12px; color:var(--text-sub);">
          \u88DC\u52A9\u7570\u5E38\u7269\u54C1\u30921\u3064\u88C5\u5099\u3067\u304D\u307E\u3059\uFF08\u51686\u7A2E\uFF09\u3002\u6226\u5834\u3067\u306E\u751F\u5B58\u30FB\u5FA9\u5E30\u30FB\u7D22\u6575\u30FB\u7814\u7A76\u52B9\u7387\u3092\u88DC\u52A9\u3057\u307E\u3059\u3002
        </div>
        <div class="anomaly-grid">
          ${SUPPORT_ITEMS.map((s) => {
        const equipped = this.save.equippedSupport === s.id;
        return `
              <div class="anomaly-card ${equipped ? "selected" : ""}" data-pick-support="${s.id}">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                  <span class="mono" style="font-size:11px; color:#38bdf8;">${s.code}</span>
                  <span class="mono" style="font-size:11px; color:${equipped ? "#34d399" : "var(--text-sub)"};">${equipped ? "[\u88C5\u5099\u4E2D]" : "\u9078\u629E\u53EF"}</span>
                </div>
                <div style="font-size:16px; font-weight:700;">${s.name}</div>
                <div style="font-size:12px; color:var(--text-main);">${s.desc}</div>
                <div class="mono" style="font-size:11px; color:var(--text-sub); margin-top:auto;">${s.detail}</div>
              </div>
            `;
      }).join("")}
        </div>
      `;
    } else if (tab === "RENTAL") {
      const today = getTodayDateKey();
      const activeRental = this.save.rental.dateKey === today && this.save.rental.anomalyId ? this.save.rental : null;
      const rentable = ANOMALIES.filter((a) => !a.isHidden);
      bodyHtml = `
        <div class="anomaly-card" style="margin-bottom:12px; border-left:3px solid #fbbf24;">
          <div style="font-size:14px; font-weight:700;">\u7570\u5E38\u7269\u54C1\u30C7\u30A4\u30EA\u30FC\u30EC\u30F3\u30BF\u30EB\uFF081\u65E51\u7A2E\u30FB5\u5206\u9593\uFF09</div>
          <div style="font-size:12px; color:var(--text-sub); line-height:1.5;">
            \u901A\u5E38\u7570\u5E38\u7269\u54C1\u30921\u65E51\u7A2E\u3001\u6226\u5834\u6EDE\u5728\u6642\u95935\u5206\u9593\uFF08300\u79D2\uFF09\u30EC\u30F3\u30BF\u30EB\u8A66\u7528\u3067\u304D\u307E\u3059\u3002\u30ED\u30D3\u30FC\u5F85\u6A5F\u4E2D\u306F\u6642\u9593\u304C\u6E1B\u5C11\u3057\u307E\u305B\u3093\u3002\u96A0\u3057\u7570\u5E38\u7269\u54C1\u306F\u30EC\u30F3\u30BF\u30EB\u5BFE\u8C61\u5916\u3067\u3059\u3002
          </div>
          <div class="mono" style="font-size:12px; color:#fbbf24; margin-top:4px;">
            ${activeRental ? `\u672C\u65E5\u306E\u30EC\u30F3\u30BF\u30EB: ${ANOMALY_MAP[activeRental.anomalyId]?.name ?? activeRental.anomalyId} // \u6B8B\u308A\u6226\u5834\u6642\u9593 ${Math.ceil(activeRental.remainingSec)}\u79D2` : "\u672C\u65E5\u306E\u30EC\u30F3\u30BF\u30EB\u67A0: \u5229\u7528\u53EF\u80FD (0/1)"}
          </div>
        </div>
        <div class="anomaly-grid">
          ${rentable.map((a) => {
        const isRented = activeRental?.anomalyId === a.id && activeRental.remainingSec > 0;
        const disabled = Boolean(activeRental);
        return `
              <div class="anomaly-card ${isRented ? "selected" : ""}">
                <div style="display:flex; justify-content:space-between;">
                  <span class="mono" style="font-size:11px; color:var(--text-sub);">${a.code}</span>
                  <span class="risk-tag risk-${a.risk}">${a.risk}</span>
                </div>
                <div style="font-size:15px; font-weight:700;">${a.name}</div>
                <div style="font-size:11px; color:var(--text-sub);">${a.abilityName}</div>
                <button class="term-btn ${isRented ? "primary" : ""}" data-rent-id="${a.id}" ${disabled && !isRented ? 'disabled style="opacity:0.45; cursor:not-allowed;"' : ""} style="margin-top:auto; min-height:32px; font-size:12px;">
                  ${isRented ? "\u30EC\u30F3\u30BF\u30EB\u88C5\u5099\u4E2D" : disabled ? "\u672C\u65E5\u67A0\u4F7F\u7528\u6E08" : "5\u5206\u9593\u30EC\u30F3\u30BF\u30EB"}
                </button>
              </div>
            `;
      }).join("")}
        </div>
      `;
    } else if (tab === "ACHIEVEMENTS") {
      bodyHtml = `
        <div style="display:grid; gap:10px;">
          ${ACHIEVEMENTS.map((ac) => {
        const done = this.save.achievements.includes(ac.id);
        const activeTitle = this.save.equippedTitle === ac.rewardTitle;
        return `
              <div class="anomaly-card ${done ? "selected" : "locked"}" style="flex-direction:row; justify-content:space-between; align-items:center;">
                <div>
                  <div style="font-size:15px; font-weight:700;">${ac.title} ${done ? "[\u9054\u6210\u6E08]" : "[\u672A\u9054\u6210]"}</div>
                  <div style="font-size:12px; color:var(--text-sub);">${ac.description} // \u5831\u916C\u79F0\u53F7: ${ac.rewardTitle}</div>
                </div>
                ${done ? `<button class="term-btn ${activeTitle ? "primary" : ""}" data-set-title="${ac.rewardTitle}">${activeTitle ? "\u88C5\u5099\u4E2D" : "\u79F0\u53F7\u3092\u88C5\u5099"}</button>` : ""}
              </div>
            `;
      }).join("")}
        </div>
      `;
    } else if (tab === "MASTERY") {
      bodyHtml = `
        <div class="anomaly-card" style="margin-bottom:12px; border-left:3px solid #34d399;">
          <div style="font-size:13px; font-weight:700;">\u7570\u5E38\u7269\u54C1\u30DE\u30B9\u30BF\u30EA\u30FC\uFF08\u5168\u7269\u54C1 LV.100\u5BFE\u5FDC / \u30B9\u30C6\u30FC\u30BF\u30B9\u5F37\u5316\u306A\u3057\uFF09</div>
          <div class="mono" style="font-size:11px; color:var(--text-sub); margin-top:4px;">
            \u30DE\u30A4\u30EB\u30B9\u30C8\u30FC\u30F3\u5831\u916C: ${MASTERY_MILESTONES.map((m) => `LV.${m.level}[${m.rewardName}]`).join(" / ")}
          </div>
        </div>
        <table class="term-table">
          <thead><tr><th>\u7BA1\u7406\u756A\u53F7</th><th>\u540D\u79F0</th><th>\u4F7F\u7528</th><th>\u6483\u7834</th><th>\u899A\u9192</th><th>\u30DE\u30B9\u30BF\u30EA\u30FC</th><th>\u5230\u9054\u5831\u916C</th></tr></thead>
          <tbody>
            ${ANOMALIES.filter((a) => this.save.unlockedAnomalies.includes(a.id)).map((a) => {
        const uses = this.save.anomalyUses[a.id] ?? 0;
        const kills = this.save.anomalyKills[a.id] ?? 0;
        const xp = this.save.anomalyXp[a.id] ?? uses * 10 + kills * 25;
        const { level, currentXp, nextXp } = getMasteryLevel(xp);
        const isAwk = this.save.awakenedAnomalies.includes(a.id);
        const unlockedRewards = MASTERY_MILESTONES.filter((m) => level >= m.level).map((m) => `LV.${m.level}`).join(", ") || "-";
        return `<tr>
                <td class="mono">${a.code}</td>
                <td>${a.name}</td>
                <td class="mono">${uses}</td>
                <td class="mono">${kills}</td>
                <td class="mono" style="color:${isAwk ? "#ff4752" : "var(--text-sub)"};">${isAwk ? "AWAKENED" : `${getAwakeningCompletionPercent(a.id, this.save)}%`}</td>
                <td class="mono" style="color:#34d399;">LV.${level} (${level < 100 ? `${currentXp}/${nextXp}` : "MAX"})</td>
                <td class="mono" style="font-size:11px; color:var(--text-sub);">${unlockedRewards}</td>
              </tr>`;
      }).join("")}
          </tbody>
        </table>
      `;
    } else if (tab === "RANKING") {
      const rows = [
        { name: "YOU // \u7814\u7A76\u54E101", kills: this.save.totalKills, awakened: this.save.awakenedAnomalies.length, title: this.save.equippedTitle, isPlayer: true },
        { name: "CPU-\u4E3B\u4EFBZ", kills: 48, awakened: 6, title: "\u81E8\u754C\u5236\u5FA1\u8005", isPlayer: false },
        { name: "CPU-\u7814\u7A76\u54E1K", kills: 32, awakened: 4, title: "\u73FE\u8C61\u89E3\u6790\u8005", isPlayer: false },
        { name: "CPU-\u53CE\u5BB9\u54E1S", kills: 20, awakened: 2, title: "\u53CE\u5BB9\u5B9F\u52D9\u8005", isPlayer: false },
        { name: "CPU-\u89B3\u6E2C\u54E1R", kills: 12, awakened: 1, title: "\u899A\u9192\u9069\u5408\u8005", isPlayer: false }
      ].sort((a, b) => b.kills - a.kills);
      bodyHtml = `
        <div style="margin-bottom:10px; font-size:12px; color:var(--text-sub);">
          \u65BD\u8A2D\u5185\u30ED\u30FC\u30AB\u30EB\u6226\u7E3E\u30E9\u30F3\u30AD\u30F3\u30B0\uFF08\u7D2F\u8A08\u6483\u7834\u6570\u30FB\u7570\u5E38\u899A\u9192\u6570\u57FA\u6E96\uFF09
        </div>
        <table class="term-table">
          <thead><tr><th>\u9806\u4F4D</th><th>\u6226\u95D8\u54E1</th><th>\u79F0\u53F7</th><th>\u7D2F\u8A08\u6483\u7834\u6570</th><th>\u7570\u5E38\u899A\u9192\u6570</th></tr></thead>
          <tbody>
            ${rows.map((r, i) => `
              <tr style="${r.isPlayer ? "background:rgba(230,36,47,0.16); font-weight:700;" : ""}">
                <td class="mono">#${i + 1}</td>
                <td>${r.name}</td>
                <td>${r.title}</td>
                <td class="mono" style="color:var(--red);">${r.kills}</td>
                <td class="mono">${r.awakened} / ${ANOMALIES.length}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      `;
    } else if (tab === "SETTINGS") {
      const s = this.save.settings;
      bodyHtml = `
        <div style="display:grid; gap:14px; max-width:600px;">
          <div class="anomaly-card" style="flex-direction:row; justify-content:space-between; align-items:center; border-left:3px solid #38bdf8;">
            <div>
              <div>\u4EEE\u60F3\u30B9\u30C6\u30A3\u30C3\u30AF / \u30BF\u30C3\u30C1\u64CD\u4F5C (iPad\u30FB\u30BF\u30D6\u30EC\u30C3\u30C8\u5BFE\u5FDC)</div>
              <div style="font-size:11px; color:var(--text-sub);">iPad\u3084\u30BF\u30C3\u30C1\u7AEF\u672B\u3067\u4EEE\u60F3\u30B8\u30E7\u30A4\u30B9\u30C6\u30A3\u30C3\u30AF\u3068\u30B9\u30AD\u30EB\u30DC\u30BF\u30F3\u3092\u8868\u793A\u3057\u307E\u3059</div>
            </div>
            <button class="term-btn ${this.touchActive ? "primary" : ""}" id="set-touch-toggle">${this.touchActive ? "ON" : "OFF"}</button>
          </div>
          <div class="anomaly-card">
            <div style="display:flex; justify-content:space-between;">
              <span>\u63CF\u753B\u54C1\u8CEA (1:\u8EFD\u91CF \u301C 5:\u6700\u9AD8 / iPad\u6700\u9069\u5316\u5BFE\u5FDC)</span>
              <strong class="mono" id="set-qual-val">LEVEL ${s.quality}</strong>
            </div>
            <input type="range" id="set-qual" min="1" max="5" step="1" value="${s.quality}" />
          </div>
          <div class="anomaly-card">
            <div style="display:flex; justify-content:space-between;">
              <span>BGM\u97F3\u91CF</span>
              <strong class="mono" id="set-bgm-val">${Math.round(s.bgmVolume * 100)}%</strong>
            </div>
            <input type="range" id="set-bgm" min="0" max="100" step="5" value="${Math.round(s.bgmVolume * 100)}" />
          </div>
          <div class="anomaly-card">
            <div style="display:flex; justify-content:space-between;">
              <span>\u52B9\u679C\u97F3 (SFX) \u97F3\u91CF</span>
              <strong class="mono" id="set-sfx-val">${Math.round(s.sfxVolume * 100)}%</strong>
            </div>
            <input type="range" id="set-sfx" min="0" max="100" step="5" value="${Math.round(s.sfxVolume * 100)}" />
          </div>
          <div class="anomaly-card" style="flex-direction:row; justify-content:space-between; align-items:center;">
            <div>
              <div>\u30ED\u30FC\u30AB\u30EBCPU\u81EA\u52D5\u88DC\u5145</div>
              <div style="font-size:11px; color:var(--text-sub);">OFF\u306B\u3059\u308B\u3068\u5358\u72EC\u72B6\u614B\u306B\u306A\u308A\u307E\u3059</div>
            </div>
            <button class="term-btn ${s.cpuFill ? "primary" : ""}" id="set-cpu-toggle">${s.cpuFill ? "ON" : "OFF"}</button>
          </div>
          <div class="anomaly-card">
            <div style="display:flex; justify-content:space-between;">
              <span>\u30ED\u30FC\u30AB\u30EB\u6700\u5927\u53C2\u52A0\u4EBA\u6570 (2 \u301C 16\u4EBA)</span>
              <strong class="mono" id="set-maxp-val">${s.maxPlayers}\u540D</strong>
            </div>
            <input type="range" id="set-maxp" min="2" max="16" step="1" value="${s.maxPlayers}" />
          </div>
        </div>
      `;
    } else if (tab === "ROOM") {
      bodyHtml = `
        <div style="display:grid; gap:14px; max-width:640px;">
          <div class="anomaly-card" style="border-left:3px solid var(--red);">
            <div style="font-size:14px; font-weight:700;">\u30ED\u30FC\u30AB\u30EBCPU\u5BFE\u6226 / \u30AA\u30F3\u30E9\u30A4\u30F3\u30DE\u30EB\u30C1\u30D7\u30EC\u30A4\u306E\u533A\u5206</div>
            <div style="font-size:12px; color:var(--text-sub); line-height:1.5;">
              \u30AA\u30F3\u30E9\u30A4\u30F3\uFF1A\u5225\u7AEF\u672B\u3068\u30EB\u30FC\u30E0\u30B3\u30FC\u30C9\u3067\u63A5\u7D9A\u3002\u6700\u592716\u4EBA\u3001CPU\u88DC\u5145\u306F\u8A2D\u5B9A\u306B\u5F93\u3044\u307E\u3059\u3002\u30AA\u30F3\u30E9\u30A4\u30F3\u306E\u6483\u7834\u30FB\u899A\u9192\u9032\u6357\u306F\u30ED\u30FC\u30AB\u30EB\u4FDD\u5B58\u306B\u53CD\u6620\u3057\u307E\u305B\u3093\u3002
            </div>
          </div>
          <div class="anomaly-card">
            <div class="hud-metric-label">ONLINE ROOM</div>
            <div style="display:flex; flex-wrap:wrap; gap:10px; align-items:center; margin-top:6px;">
              <button class="term-btn primary" id="room-create-btn">\u30AA\u30F3\u30E9\u30A4\u30F3\u30EB\u30FC\u30E0\u4F5C\u6210</button>
              <input id="room-code-input" placeholder="8\u6841\u30EB\u30FC\u30E0\u30B3\u30FC\u30C9" maxlength="8" autocomplete="off" style="background:#0c0f14;color:#fff;border:1px solid var(--border-strong);padding:8px 12px;width:160px;" />
              <button class="term-btn primary" id="room-join-btn">\u53C2\u52A0</button>
              <button class="term-btn" id="room-start-btn">\u30ED\u30FC\u30AB\u30EBCPU\u5BFE\u6226</button>
            </div>
            <div style="margin-top:8px">\u30DE\u30C3\u30D7\u30FB\u4EBA\u6570\u30FBCPU\u88DC\u5145\u306F\u51FA\u6483\u8A2D\u5B9A\uFF0F\u8A2D\u5B9A\u3067\u5909\u66F4\u3067\u304D\u307E\u3059\u3002\u4F5C\u6210\u5F8C\u306FHUD\u306B\u30EB\u30FC\u30E0\u30B3\u30FC\u30C9\u3092\u8868\u793A\u3057\u307E\u3059\u3002</div>
          </div>
        </div>
      `;
    }
    const quickTabs = [
      { id: "ROOM", label: "\u30AA\u30F3\u30E9\u30A4\u30F3" },
      { id: "PLAY", label: "\u51FA\u6483" },
      { id: "ANOMALY", label: "\u88C5\u5099/\u899A\u9192" },
      { id: "RESEARCH_LOG", label: "\u7814\u7A76\u30ED\u30B0" },
      { id: "SUPPORT", label: "\u88DC\u52A9\u88C5\u5099" },
      { id: "RENTAL", label: "\u30EC\u30F3\u30BF\u30EB" },
      { id: "MASTERY", label: "\u30DE\u30B9\u30BF\u30EA\u30FC" },
      { id: "CODEX", label: "\u56F3\u9451" },
      { id: "ACHIEVEMENTS", label: "\u5B9F\u7E3E" },
      { id: "SETTINGS", label: "\u8A2D\u5B9A" }
    ];
    this.modalEl.innerHTML = `
      <div class="term-panel modal-window">
        <div class="modal-header">
          <div class="modal-title"><span class="accent-bar"></span>${titles[tab]}</div>
          <button class="term-btn" id="modal-close-btn" style="min-height:34px; padding:6px 14px;">\u9589\u3058\u308B [ESC]</button>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:6px; padding:8px 18px; border-bottom:1px solid var(--border-dim); background:rgba(0,0,0,0.22);">
          ${quickTabs.map((qt) => `
            <button class="term-btn ${tab === qt.id ? "active" : ""}" data-switch-tab="${qt.id}" style="min-height:30px; padding:4px 10px; font-size:12px;">${qt.label}</button>
          `).join("")}
        </div>
        <div class="modal-body">${bodyHtml}</div>
      </div>
    `;
    this.modalEl.querySelector("#modal-close-btn").addEventListener("click", () => {
      this.cb.onClickSfx();
      this.openModal(null);
    });
    this.modalEl.querySelectorAll("[data-switch-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.cb.onClickSfx();
        this.openModal(btn.dataset.switchTab);
      });
    });
    if (tab === "PLAY") {
      this.modalEl.querySelectorAll("[data-pick-mode]").forEach((el) => {
        el.addEventListener("click", () => {
          this.cb.onClickSfx();
          this.room.mode = el.dataset.pickMode;
          this.renderModalContent("PLAY");
        });
      });
      this.modalEl.querySelectorAll("[data-pick-map]").forEach((el) => {
        el.addEventListener("click", () => {
          this.cb.onClickSfx();
          this.room.mapId = el.dataset.pickMap;
          this.renderModalContent("PLAY");
        });
      });
      this.modalEl.querySelector("#modal-launch-match").addEventListener("click", () => {
        this.cb.onClickSfx();
        this.cb.onStartMatch(this.room.mode, this.room.mapId);
      });
    } else if (tab === "ANOMALY") {
      this.modalEl.querySelector("#subtab-loadout")?.addEventListener("click", () => {
        this.cb.onClickSfx();
        this.anomalySubTab = "LOADOUT";
        this.renderModalContent("ANOMALY");
      });
      this.modalEl.querySelector("#subtab-awakening")?.addEventListener("click", () => {
        this.cb.onClickSfx();
        this.anomalySubTab = "AWAKENING";
        this.renderModalContent("ANOMALY");
      });
      this.modalEl.querySelectorAll("[data-equip]").forEach((el) => {
        const id = el.dataset.equip;
        if (!id) return;
        el.addEventListener("click", () => {
          this.cb.onClickSfx();
          this.selectedAwakeningId = id;
          this.cb.onSelectAnomaly(id);
          this.refreshTitleCard();
          this.renderModalContent("ANOMALY");
        });
      });
      this.modalEl.querySelectorAll("[data-awk-pick]").forEach((el) => {
        el.addEventListener("click", () => {
          this.cb.onClickSfx();
          this.selectedAwakeningId = el.dataset.awkPick;
          this.previewLockedAwakening = false;
          this.renderModalContent("ANOMALY");
        });
      });
      this.modalEl.querySelector("#awk-form-normal")?.addEventListener("click", () => {
        this.cb.onClickSfx();
        this.cb.onToggleAwakenedForm(this.selectedAwakeningId, false);
        this.refreshTitleCard();
        this.renderModalContent("ANOMALY");
      });
      this.modalEl.querySelector("#awk-form-awakened")?.addEventListener("click", () => {
        this.cb.onClickSfx();
        this.cb.onToggleAwakenedForm(this.selectedAwakeningId, true);
        this.refreshTitleCard();
        this.renderModalContent("ANOMALY");
      });
      this.modalEl.querySelector("#awk-preview-btn")?.addEventListener("click", () => {
        this.cb.onClickSfx();
        this.previewLockedAwakening = !this.previewLockedAwakening;
        this.renderModalContent("ANOMALY");
      });
    } else if (tab === "SUPPORT") {
      this.modalEl.querySelectorAll("[data-pick-support]").forEach((el) => {
        el.addEventListener("click", () => {
          this.cb.onClickSfx();
          this.cb.onSelectSupport(el.dataset.pickSupport);
          this.refreshTitleCard();
          this.renderModalContent("SUPPORT");
        });
      });
    } else if (tab === "RENTAL") {
      this.modalEl.querySelectorAll("[data-rent-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (btn.disabled) return;
          this.cb.onClickSfx();
          this.cb.onRentAnomaly(btn.dataset.rentId);
          this.refreshTitleCard();
          this.renderModalContent("RENTAL");
        });
      });
    } else if (tab === "ACHIEVEMENTS") {
      this.modalEl.querySelectorAll("[data-set-title]").forEach((el) => {
        el.addEventListener("click", () => {
          this.cb.onClickSfx();
          this.save.equippedTitle = el.dataset.setTitle;
          this.cb.onUpdateSettings();
          this.refreshTitleCard();
          this.renderModalContent("ACHIEVEMENTS");
        });
      });
    } else if (tab === "SETTINGS") {
      const touchBtn = this.modalEl.querySelector("#set-touch-toggle");
      touchBtn?.addEventListener("click", () => {
        this.cb.onClickSfx();
        this.touchActive = !this.touchActive;
        this.renderVisibility();
        this.refreshTitleCard();
        this.renderModalContent("SETTINGS");
      });
      const qualInput = this.modalEl.querySelector("#set-qual");
      const bgmInput = this.modalEl.querySelector("#set-bgm");
      const sfxInput = this.modalEl.querySelector("#set-sfx");
      const maxpInput = this.modalEl.querySelector("#set-maxp");
      const cpuBtn = this.modalEl.querySelector("#set-cpu-toggle");
      qualInput.addEventListener("input", () => {
        this.save.settings.quality = Number(qualInput.value);
        this.modalEl.querySelector("#set-qual-val").textContent = `LEVEL ${this.save.settings.quality}`;
        this.cb.onUpdateSettings();
      });
      bgmInput.addEventListener("input", () => {
        this.save.settings.bgmVolume = Number(bgmInput.value) / 100;
        this.modalEl.querySelector("#set-bgm-val").textContent = `${bgmInput.value}%`;
        this.cb.onUpdateSettings();
      });
      sfxInput.addEventListener("input", () => {
        this.save.settings.sfxVolume = Number(sfxInput.value) / 100;
        this.modalEl.querySelector("#set-sfx-val").textContent = `${sfxInput.value}%`;
        this.cb.onUpdateSettings();
      });
      maxpInput.addEventListener("input", () => {
        this.save.settings.maxPlayers = Number(maxpInput.value);
        this.room.maxPlayers = this.save.settings.maxPlayers;
        this.modalEl.querySelector("#set-maxp-val").textContent = `${this.save.settings.maxPlayers}\u540D`;
        this.cb.onUpdateSettings();
      });
      cpuBtn.addEventListener("click", () => {
        this.cb.onClickSfx();
        this.save.settings.cpuFill = !this.save.settings.cpuFill;
        this.room.cpuFill = this.save.settings.cpuFill;
        this.cb.onUpdateSettings();
        this.renderModalContent("SETTINGS");
      });
    } else if (tab === "ROOM") {
      const input = this.modalEl.querySelector("#room-code-input");
      this.modalEl.querySelector("#room-create-btn").addEventListener("click", () => {
        this.cb.onClickSfx();
        this.cb.onOnline("create", "");
      });
      this.modalEl.querySelector("#room-join-btn").addEventListener("click", () => {
        this.cb.onClickSfx();
        this.cb.onOnline("join", input.value.trim().toUpperCase());
      });
      this.modalEl.querySelector("#room-start-btn").addEventListener("click", () => {
        this.cb.onClickSfx();
        this.cb.onStartMatch("FREE_BATTLE", this.room.mapId);
      });
    }
  }
  showToast(msg, duration = 3.2) {
    this.toastBannerEl.textContent = msg;
    this.toastBannerEl.classList.remove("hidden");
    this.toastTimer = duration;
  }
  showAwakenedBanner(awakenedName, abilityName) {
    const sub = this.root.querySelector("#hud-awakened-sub");
    if (sub) sub.textContent = `${awakenedName} // \u899A\u9192\u80FD\u529B\u300C${abilityName}\u300D\u89E3\u653E`;
    this.awakenedBannerEl.classList.remove("hidden");
    this.awakenedBannerTimer = 4.2;
  }
  showDiceRollCallout(roll, isAwakened, label, tier) {
    const form = isAwakened ? "1D100" : "1D6";
    const header = tier === "crit" ? "CRITICAL 100 // \u5927\u6210\u529F\u300C\u904B\u547D\u306E\u795D\u798F\u300D" : tier === "fumble" ? "FUMBLE // \u5927\u5931\u6557" : `DESTINY DICE // ${form} \u62BD\u9078\u7D50\u679C`;
    const numColor = tier === "crit" ? "#facc15" : tier === "fumble" || tier === "bad" ? "#ff4752" : "#ffffff";
    this.diceRollCalloutEl.className = tier === "crit" ? "tier-crit" : tier === "fumble" ? "tier-fumble" : "";
    this.diceRollCalloutEl.innerHTML = `
      <div class="mono" style="font-size:11px; letter-spacing:0.2em; color:#e9d5ff;">${header}</div>
      <div class="mono" style="font-size:34px; font-weight:700; color:${numColor}; line-height:1.1; margin:2px 0;">${roll}</div>
      <div style="font-size:14px; font-weight:700; color:#ffffff;">${label}</div>
    `;
    this.diceRollCalloutEl.classList.remove("hidden");
    this.diceCalloutTimer = tier === "crit" || tier === "fumble" ? 3.8 : 2.6;
  }
  addKillfeed(line) {
    const item = document.createElement("div");
    item.className = "killfeed-item";
    item.textContent = line;
    this.killfeedEl.prepend(item);
    while (this.killfeedEl.children.length > 5) {
      this.killfeedEl.lastElementChild?.remove();
    }
    setTimeout(() => item.remove(), 5500);
  }
  lastBathChoiceSig = "";
  updateHud(dt, data) {
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) this.toastBannerEl.classList.add("hidden");
    }
    if (this.awakenedBannerTimer > 0) {
      this.awakenedBannerTimer -= dt;
      if (this.awakenedBannerTimer <= 0) this.awakenedBannerEl.classList.add("hidden");
    }
    if (this.diceCalloutTimer > 0) {
      this.diceCalloutTimer -= dt;
      if (this.diceCalloutTimer <= 0) this.diceRollCalloutEl.classList.add("hidden");
    }
    if (data.boss && data.boss.active && !this.inLobby) {
      this.bossBarEl.classList.remove("hidden");
      const bpct = Math.max(0, Math.min(100, data.boss.hp / Math.max(1, data.boss.maxHp) * 100));
      this.bossFillEl.style.width = `${bpct}%`;
      this.bossMetaEl.textContent = `PHASE ${data.boss.phase} // ${Math.round(data.boss.hp)}/${data.boss.maxHp}`;
    } else {
      this.bossBarEl.classList.add("hidden");
    }
    if (this.screen !== "playing" || this.inLobby) {
      this.diceHudPanelEl.classList.add("hidden");
      this.bathChoiceBarEl.classList.add("hidden");
      return;
    }
    const pct = Math.max(0, Math.min(100, data.hp / Math.max(1, data.maxHp) * 100));
    this.hpFillEl.style.width = `${pct}%`;
    this.hpTextEl.textContent = `HP ${Math.round(data.hp)}/${data.maxHp}`;
    const kbPct = Math.round(100 + data.damageTaken * 1.35);
    this.kbTextEl.textContent = `\u5439\u98DB\u7387 ${kbPct}%`;
    const def = ANOMALY_MAP[data.anomalyId] || ANOMALIES[0];
    const awk = AWAKENING_MAP[data.anomalyId];
    if (data.isAwakened && awk) {
      this.anomalyBadgeEl.innerHTML = `<span class="mono" style="color:${awk.auraHex};">[\u899A\u9192] ${def.code}</span> ${awk.awakenedName} <span class="risk-tag risk-CRITICAL">AWAKENED</span>`;
    } else {
      this.anomalyBadgeEl.innerHTML = `<span class="mono" style="color:var(--red);">${def.code}</span> ${def.name} <span class="risk-tag risk-${def.risk}">${def.risk}</span>`;
    }
    const isKnife = data.anomalyId === "A-X06";
    const isDice = data.anomalyId === "A-021";
    const isBath = data.anomalyId === "A-X07";
    const hasQ = isKnife || isDice || isBath;
    this.qCdEl.classList.toggle("hidden", !hasQ);
    this.touchQBtnEl.classList.toggle("hidden", !hasQ);
    if (hasQ) {
      const qLabel = isKnife ? "X\u30B9\u30E9\u30C3\u30B7\u30E5" : isDice ? data.isAwakened ? "\u904B\u547D\u62BD\u90781D100" : "\u62BD\u90781D6" : data.isAwakened ? "\u6E29\u6CC9\u30AC\u30C1\u30E3" : "\u6D74\u69FD\u53EC\u559A";
      const touchQLabel = isKnife ? "X\u65AC\u6483\n[Q]" : isDice ? data.isAwakened ? "1D100\n[Q]" : "\u62BD\u9078\n[Q]" : "\u6D74\u69FD\n[Q]";
      this.touchQBtnEl.textContent = data.qCd > 0.05 ? `${touchQLabel}
${data.qCd.toFixed(0)}s` : touchQLabel;
      if (data.qCd > 0.05) {
        this.qCdEl.textContent = `${qLabel} [Q]: ${data.qCd.toFixed(1)}s`;
        this.qCdEl.classList.remove("ready");
      } else {
        this.qCdEl.textContent = `${qLabel} [Q]: READY`;
        this.qCdEl.classList.add("ready");
      }
    }
    if (isKnife && data.isAwakened && data.starShotTimer > 0.05) {
      this.abilityCdEl.textContent = `CRYSTAL BURST [E]: ${data.starShotTimer.toFixed(1)}s`;
      this.abilityCdEl.classList.add("ready");
      this.abilityCdEl.style.borderColor = "#ffffff";
      this.abilityCdEl.style.background = "rgba(168, 85, 247, 0.55)";
      this.touchAbilityBtnEl.textContent = `CRYSTAL
${data.starShotTimer.toFixed(1)}s`;
    } else {
      this.abilityCdEl.style.borderColor = "";
      this.abilityCdEl.style.background = "";
      const eLabel = isKnife ? "\u30B9\u30BF\u30FC\u30B7\u30E7\u30C3\u30C8" : isDice ? data.isAwakened ? "\u904B\u547D\u6295\u64F2" : "\u6295\u64F2" : isBath ? "\u304A\u6E6F\u3076\u3061\u307E\u3051" : "\u80FD\u529B";
      const touchELabel = isKnife ? "\u30B9\u30BF\u30FC\n[E]" : isDice ? "\u6295\u64F2\n[E]" : isBath ? "\u304A\u6E6F\n[E]" : "\u80FD\u529B\n[E]";
      this.touchAbilityBtnEl.textContent = data.abilityCd > 0.05 ? `${touchELabel}
${data.abilityCd.toFixed(0)}s` : touchELabel;
      if (data.abilityCd > 0.05) {
        this.abilityCdEl.textContent = `${eLabel} [E]: ${data.abilityCd.toFixed(1)}s`;
        this.abilityCdEl.classList.remove("ready");
      } else {
        this.abilityCdEl.textContent = `${eLabel} [E]: READY`;
        this.abilityCdEl.classList.add("ready");
      }
    }
    if (data.dashCd > 0.05) {
      this.dashCdEl.textContent = `\u75BE\u8D70 [SHIFT]: ${data.dashCd.toFixed(1)}s`;
      this.dashCdEl.classList.remove("ready");
    } else {
      this.dashCdEl.textContent = `\u75BE\u8D70 [SHIFT]: READY`;
      this.dashCdEl.classList.add("ready");
    }
    if (data.diceHud && this.activeModal === null) {
      this.diceHudPanelEl.classList.remove("hidden");
      const diceAwkPct = getAwakeningCompletionPercent("A-021", this.save);
      const diceAwk = AWAKENING_MAP["A-021"];
      const qSummary = diceAwk ? diceAwk.quests.map((q, idx) => {
        const cur = Math.min(q.target, this.save.questProgress[q.id] ?? 0);
        return `Q${idx + 1}:${cur}/${q.target}`;
      }).join(" ") : "";
      const buffsHtml = data.diceHud.buffs.length > 0 ? data.diceHud.buffs.map(
        (b) => `<div class="mono" style="font-size:11px; color:${b.positive ? "#34d399" : "#ff4752"};">${b.label} (${b.remaining.toFixed(1)}s)</div>`
      ).join("") : `<div class="mono" style="font-size:11px; color:var(--text-sub);">\u767A\u52D5\u4E2D\u52B9\u679C: \u306A\u3057</div>`;
      this.diceHudPanelEl.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span class="mono" style="font-size:11px; color:#c084fc; font-weight:700;">DESTINY DICE // ${data.diceHud.form}</span>
          <span class="mono" style="font-size:10px; color:var(--text-sub);">\u899A\u9192 ${diceAwkPct}%</span>
        </div>
        <div style="font-size:12px; color:#ffffff;">
          \u6700\u7D42\u51FA\u76EE: <strong class="mono" style="color:#facc15;">${data.diceHud.lastRoll ?? "-"}</strong>
          <span style="font-size:11px; color:var(--text-sub);">${data.diceHud.lastRollLabel || "\u672A\u62BD\u9078"}</span>
        </div>
        ${buffsHtml}
        <div class="mono" style="font-size:10px; color:var(--text-sub); border-top:1px solid var(--border-dim); padding-top:4px;">
          Q:${data.diceHud.qCd > 0.05 ? `${data.diceHud.qCd.toFixed(1)}s` : "READY"} / E:${data.diceHud.eCd > 0.05 ? `${data.diceHud.eCd.toFixed(1)}s` : "READY"}
        </div>
        <div class="mono" style="font-size:9px; color:#a5b4fc; line-height:1.35;">${qSummary}</div>
      `;
    } else {
      this.diceHudPanelEl.classList.add("hidden");
    }
    if (data.bathChoice && data.bathChoice.active && this.activeModal === null) {
      const sig = `${data.bathChoice.tempA}_${data.bathChoice.tempB}`;
      this.bathChoiceBarEl.classList.remove("hidden");
      if (this.lastBathChoiceSig !== sig) {
        this.lastBathChoiceSig = sig;
        this.bathChoiceBarEl.innerHTML = `
          <div class="mono" style="font-size:11px; color:#38bdf8; letter-spacing:0.12em;">\u6E29\u6CC9\u30AC\u30C1\u30E3 // \u4F7F\u7528\u3059\u308B\u6C34\u6E29\u3092\u9078\u629E (${Math.ceil(data.bathChoice.remaining)}s)</div>
          <div style="display:flex; gap:10px;">
            <button class="term-btn primary" id="bath-pick-0">[1] ${data.bathChoice.tempA}\u2103</button>
            <button class="term-btn primary" id="bath-pick-1">[2] ${data.bathChoice.tempB}\u2103</button>
          </div>
        `;
        this.bathChoiceBarEl.querySelector("#bath-pick-0")?.addEventListener("click", () => {
          this.cb.onClickSfx();
          this.cb.onChooseBathTemp(0);
        });
        this.bathChoiceBarEl.querySelector("#bath-pick-1")?.addEventListener("click", () => {
          this.cb.onClickSfx();
          this.cb.onChooseBathTemp(1);
        });
      }
    } else {
      this.lastBathChoiceSig = "";
      this.bathChoiceBarEl.classList.add("hidden");
    }
    this.modeTextEl.textContent = data.mode.replace("_", " ");
    this.koTextEl.textContent = String(data.kills);
    this.streakTextEl.textContent = String(data.streakKills);
    this.aliveTextEl.textContent = String(data.activeCount);
    if (data.activeDisaster) {
      const dis = DISASTERS.find((d) => d.id === data.activeDisaster);
      this.disasterBannerEl.classList.remove("hidden");
      this.disasterBannerEl.innerHTML = `
        <div>
          <div class="mono" style="font-size:11px; letter-spacing:0.14em;">WARNING // ${dis?.code ?? ""}</div>
          <div style="font-size:15px; font-weight:700;">${dis?.name ?? data.activeDisaster} \u2014 ${dis?.description ?? ""}</div>
        </div>
        <div class="mono" style="font-size:18px; font-weight:700;">${Math.ceil(data.disasterTimer)}s</div>
      `;
    } else {
      this.disasterBannerEl.classList.add("hidden");
    }
    if (this.scoreboardOpen) {
      const body = this.root.querySelector("#scoreboard-body");
      if (body) {
        body.innerHTML = `
          <table class="term-table">
            <thead><tr><th>#</th><th>\u6226\u95D8\u54E1</th><th>\u8CDE\u91D1\u9996</th><th>\u7570\u5E38\u7269\u54C1</th><th>HP</th><th>KO</th><th>\u88AB\u6483\u7834</th></tr></thead>
            <tbody>
              ${data.board.map((b, i) => `
                <tr style="${b.isPlayer ? "background:rgba(230,36,47,0.2); font-weight:700;" : ""}">
                  <td class="mono">${i + 1}</td>
                  <td>${b.name}</td>
                  <td class="mono" style="color:#ffd60a;">${b.bountyRank ?? "-"}</td>
                  <td>${b.isAwakened ? `[\u899A\u9192] ${AWAKENING_MAP[b.anomalyId]?.awakenedName ?? b.anomalyId}` : ANOMALY_MAP[b.anomalyId]?.name ?? b.anomalyId}</td>
                  <td class="mono">${b.alive ? `${b.hp}/${b.maxHp}` : "RESPAWN"}</td>
                  <td class="mono" style="color:var(--red);">${b.kills}</td>
                  <td class="mono">${b.deaths}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        `;
      }
    }
  }
};

// public/anomaly/src/vfx.ts
import * as THREE6 from "three";
var VfxSystem = class {
  maxParticles = 320;
  particles = [];
  instanced;
  dummy = new THREE6.Object3D();
  tmpColor = new THREE6.Color();
  rings = [];
  floatingTexts = [];
  shakeIntensity = 0;
  hitstopTimer = 0;
  slowMoTimer = 0;
  quality = 3;
  constructor(scene) {
    const geo = new THREE6.BoxGeometry(0.22, 0.22, 0.22);
    const mat = new THREE6.MeshBasicMaterial({ color: 16777215 });
    this.instanced = new THREE6.InstancedMesh(geo, mat, this.maxParticles);
    this.instanced.instanceMatrix.setUsage(THREE6.DynamicDrawUsage);
    this.instanced.frustumCulled = false;
    for (let i = 0; i < this.maxParticles; i++) {
      this.particles.push({
        active: false,
        x: 0,
        y: -999,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        life: 0,
        maxLife: 0.5,
        scale: 0,
        r: 1,
        g: 1,
        b: 1
      });
      this.dummy.position.set(0, -999, 0);
      this.dummy.scale.set(0, 0, 0);
      this.dummy.updateMatrix();
      this.instanced.setMatrixAt(i, this.dummy.matrix);
      this.instanced.setColorAt(i, this.tmpColor.setRGB(1, 1, 1));
    }
    this.instanced.instanceMatrix.needsUpdate = true;
    if (this.instanced.instanceColor) this.instanced.instanceColor.needsUpdate = true;
    scene.add(this.instanced);
    const ringGeo = new THREE6.RingGeometry(0.75, 1, 24);
    ringGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 18; i++) {
      const rMat = new THREE6.MeshBasicMaterial({
        color: 15082543,
        side: THREE6.DoubleSide,
        transparent: true,
        opacity: 0.9,
        depthWrite: false
      });
      const mesh = new THREE6.Mesh(ringGeo, rMat);
      mesh.visible = false;
      scene.add(mesh);
      this.rings.push({
        mesh,
        active: false,
        life: 0,
        maxLife: 0.4,
        startScale: 0.5,
        endScale: 5
      });
    }
  }
  setQuality(q) {
    this.quality = Math.max(1, Math.min(5, q));
  }
  addShake(amount) {
    this.shakeIntensity = Math.min(1.8, Math.max(this.shakeIntensity, amount));
  }
  triggerHitstop(sec) {
    this.hitstopTimer = Math.max(this.hitstopTimer, sec);
  }
  triggerSlowMo(sec) {
    this.slowMoTimer = Math.max(this.slowMoTimer, sec);
  }
  spawnBurst(x, y, z, colorHex, count, speed = 7, scale = 1, life = 0.45) {
    const scaledCount = Math.max(2, Math.round(count * (0.4 + this.quality * 0.18)));
    this.tmpColor.setHex(colorHex);
    let spawned = 0;
    for (let i = 0; i < this.maxParticles && spawned < scaledCount; i++) {
      const p = this.particles[i];
      if (!p.active) {
        p.active = true;
        p.x = x;
        p.y = y;
        p.z = z;
        const theta = Math.random() * Math.PI * 2;
        const phi = (Math.random() - 0.25) * Math.PI;
        const spd = speed * (0.4 + Math.random() * 0.8);
        p.vx = Math.cos(theta) * Math.cos(phi) * spd;
        p.vy = Math.sin(phi) * spd + speed * 0.35;
        p.vz = Math.sin(theta) * Math.cos(phi) * spd;
        p.life = life * (0.7 + Math.random() * 0.5);
        p.maxLife = p.life;
        p.scale = scale * (0.65 + Math.random() * 0.65);
        p.r = this.tmpColor.r;
        p.g = this.tmpColor.g;
        p.b = this.tmpColor.b;
        spawned++;
      }
    }
  }
  spawnRing(x, y, z, colorHex, startScale = 0.6, endScale = 5.5, duration = 0.38) {
    for (const r of this.rings) {
      if (!r.active) {
        r.active = true;
        r.life = duration;
        r.maxLife = duration;
        r.startScale = startScale;
        r.endScale = endScale;
        r.mesh.position.set(x, y, z);
        r.mesh.scale.setScalar(startScale);
        const mat = r.mesh.material;
        mat.color.setHex(colorHex);
        mat.opacity = 0.92;
        r.mesh.visible = true;
        return;
      }
    }
  }
  spawnFloatingText(x, y, z, text, color = "#ffffff") {
    if (this.floatingTexts.length > 24) this.floatingTexts.shift();
    this.floatingTexts.push({ x, y, z, text, color, life: 0.9, maxLife: 0.9 });
  }
  update(dt) {
    this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 3.8);
    if (this.hitstopTimer > 0) this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
    if (this.slowMoTimer > 0) this.slowMoTimer = Math.max(0, this.slowMoTimer - dt);
    let dirty = false;
    for (let i = 0; i < this.maxParticles; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      dirty = true;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        this.dummy.position.set(0, -999, 0);
        this.dummy.scale.set(0, 0, 0);
        this.dummy.updateMatrix();
        this.instanced.setMatrixAt(i, this.dummy.matrix);
        continue;
      }
      p.vy -= 14 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      const t = Math.max(0, p.life / p.maxLife);
      const s = p.scale * t;
      this.dummy.position.set(p.x, p.y, p.z);
      this.dummy.rotation.set(p.life * 6, p.life * 4, 0);
      this.dummy.scale.set(s, s, s);
      this.dummy.updateMatrix();
      this.instanced.setMatrixAt(i, this.dummy.matrix);
      this.instanced.setColorAt(i, this.tmpColor.setRGB(p.r, p.g, p.b));
    }
    if (dirty) {
      this.instanced.instanceMatrix.needsUpdate = true;
      if (this.instanced.instanceColor) this.instanced.instanceColor.needsUpdate = true;
    }
    for (const r of this.rings) {
      if (!r.active) continue;
      r.life -= dt;
      if (r.life <= 0) {
        r.active = false;
        r.mesh.visible = false;
        continue;
      }
      const p = 1 - r.life / r.maxLife;
      const sc = r.startScale + (r.endScale - r.startScale) * p;
      r.mesh.scale.setScalar(sc);
      r.mesh.material.opacity = (1 - p) * 0.88;
    }
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= dt;
      ft.y += dt * 1.4;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }
  }
};

// public/anomaly/src/main.ts
var AnomalyBattleApp = class {
  canvas;
  hudCanvas;
  hudCtx;
  renderer;
  scene;
  camera;
  dirLight;
  hemiLight;
  timer = new THREE7.Timer();
  audio = new AudioEngine();
  vfx;
  mapBuilder = new MapBuilder();
  lobby = new LobbyWorld();
  sim;
  ui;
  online = null;
  onlineCode = "";
  onlineHumans = 0;
  onlineBath = null;
  startOnline(action, code) {
    this.online?.close();
    this.online = new OnlineBattle(
      (m) => {
        if (this.onlineCode !== m.code || this.inLobby) {
          this.audio.unlock();
          this.inLobby = false;
          this.activeLobbyTerminal = null;
          this.room.mode = "FREE_BATTLE";
          this.room.mapId = m.map;
          this.loadMap(m.map);
          this.sim.startMatch(this.currentMap, "FREE_BATTLE", this.save.equippedAnomaly, false, 1, false);
          this.cameraYaw = Math.PI;
          this.cameraPitch = 0.28;
          this.ui.setLobbyMode(false);
        }
        this.onlineCode = m.code;
        this.room.roomCode = m.code;
        this.sim.applyOnlineSnapshot(m.state, m.id);
        this.onlineLocalId = m.id;
        this.ui.showToast("ONLINE // " + m.code, 4);
      },
      (m) => {
        this.onlineHumans = m.humans;
        this.onlineBath = m.bath;
        this.sim.applyOnlineSnapshot(m.state, this.onlineLocalId);
        for (const ev of m.events ?? []) {
          const a = ev.args;
          if (ev.kind === "kill") this.ui.addKillfeed(a[0] + " [" + a[2] + "] -> " + a[1]);
          else if (ev.kind === "toast") this.ui.showToast(String(a[0]), 2.5);
          else if (ev.kind === "ring") this.vfx.spawnRing(...a);
          else if (ev.kind === "burst") this.vfx.spawnBurst(...a);
          else if (ev.kind === "text") this.vfx.spawnFloatingText(...a);
        }
      },
      (text) => this.ui.showToast(text, 4),
      () => {
        if (!this.inLobby) this.enterLobby();
      }
    );
    this.online.start({ type: action, code, map: this.room.mapId, max: this.save.settings.maxPlayers, cpu: this.save.settings.cpuFill, anomalyId: this.save.equippedAnomaly, awakened: this.isAwakenedActive(this.save.equippedAnomaly), support: this.save.equippedSupport });
  }
  onlineLocalId = "";
  stopOnline() {
    this.online?.close();
    this.online = null;
    this.onlineCode = "";
    this.onlineHumans = 0;
    this.onlineLocalId = "";
    this.onlineBath = null;
  }
  save = JSON.parse(JSON.stringify(DEFAULT_SAVE));
  room = {
    roomCode: "ANM-1100",
    mode: "FREE_BATTLE",
    mapId: "VOID_ISLANDS",
    maxPlayers: 10,
    cpuFill: true
  };
  currentMap = null;
  inLobby = true;
  activeLobbyTerminal = null;
  paused = false;
  accumulator = 0;
  keys = /* @__PURE__ */ new Set();
  mouseAttackQueued = false;
  mouseAbilityQueued = false;
  mouseQQueued = false;
  cameraYaw = 0;
  cameraPitch = 0.22;
  isDraggingCamera = false;
  lastMouseX = 0;
  lastMouseY = 0;
  touchOut = {
    moveX: 0,
    moveZ: 0,
    jump: false,
    dash: false,
    ukemi: false,
    attack: false,
    ability: false,
    qSkill: false
  };
  prevGpButtons = [];
  recentPlayerKillTimes = [];
  tmpVec = new THREE7.Vector3();
  constructor() {
    this.canvas = document.getElementById("game-canvas");
    this.hudCanvas = document.getElementById("hud-canvas");
    this.hudCtx = this.hudCanvas.getContext("2d");
    this.renderer = new THREE7.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: "high-performance"
    });
    this.renderer.outputColorSpace = THREE7.SRGBColorSpace;
    this.renderer.toneMapping = THREE7.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE7.PCFShadowMap;
    this.scene = new THREE7.Scene();
    this.scene.background = new THREE7.Color(790036);
    this.scene.fog = new THREE7.FogExp2(1053468, 0.012);
    this.camera = new THREE7.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.2, 220);
    this.hemiLight = new THREE7.HemisphereLight(14411509, 2761776, 1.45);
    this.scene.add(this.hemiLight);
    this.dirLight = new THREE7.DirectionalLight(16774378, 2.5);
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
    const rimLight = new THREE7.DirectionalLight(15082543, 0.7);
    rimLight.position.set(-28, 16, -24);
    this.scene.add(rimLight);
    this.vfx = new VfxSystem(this.scene);
    this.sim = new BattleSimulation(this.scene, this.vfx, this.audio, {
      onKill: (killer, victim, aName, isPlayerKiller, aid, _viaBtn, isRingOut, streakKills) => {
        this.ui.addKillfeed(`${killer} [${aName}] -> ${victim}`);
        if (isPlayerKiller) {
          this.save.totalKills++;
          this.save.anomalyKills[aid] = (this.save.anomalyKills[aid] ?? 0) + 1;
          this.advanceQuest(aid, "cumulative_ko", 1);
          if (isRingOut) this.advanceQuest(aid, "ringout_ko", 1);
          this.advanceQuestMax(aid, "survival_ko", streakKills);
          this.recentPlayerKillTimes.push(this.sim.simTime);
          this.recentPlayerKillTimes = this.recentPlayerKillTimes.filter((t) => this.sim.simTime - t <= 6);
          if (this.recentPlayerKillTimes.length >= 2) {
            this.recentPlayerKillTimes = [];
            this.advanceQuest(aid, "multi_ko_window", 1);
          }
          this.checkAchievements();
          persistSaveData(this.save);
        }
      },
      onAbilityUse: (aid) => {
        this.advanceQuest(aid, "ability_uses", 1);
      },
      onReflectHit: (aid) => {
        this.advanceQuest(aid, "reflect_hits", 1);
      },
      onHiddenNodeReached: (aid) => {
        this.advanceQuest(aid, "hidden_node", 1);
      },
      onUnlockAnomaly: (aid) => {
        if (!this.save.unlockedAnomalies.includes(aid)) {
          this.save.unlockedAnomalies.push(aid);
          this.audio.playUnlock();
          const def = ANOMALY_MAP[aid];
          this.ui.showToast(`\u96A0\u3057\u7570\u5E38\u7269\u54C1\u89E3\u653E // ${def?.code ?? aid}: ${def?.name ?? aid}`, 5);
          this.checkAchievements();
          persistSaveData(this.save);
          this.ui.refreshTitleCard();
        }
      },
      onInteraction: (label) => {
        this.ui.showToast(`\u76F8\u4E92\u4F5C\u7528 // ${label}`, 2.6);
        const p = this.sim.getPlayer();
        if (p) this.advanceQuest(p.anomalyId, "interaction", 1);
        this.grantAchievement("INTERACTION_MASTER");
      },
      onFusionDiscovered: (id) => {
        if (!this.save.discoveredFusions.includes(id)) {
          this.save.discoveredFusions.push(id);
          this.audio.playFusion();
          const fDef = FUSION_MAP[id];
          this.ui.showToast(`\u7570\u5E38\u878D\u5408\u767A\u898B // ${fDef.code}: ${fDef.name} (\u7814\u7A76\u30ED\u30B0\u306B\u8A18\u9332)`, 4.5);
          persistSaveData(this.save);
          this.syncWindowGameState();
        }
      },
      onMasteryXp: (aid, amount) => {
        if (this.sim.mode === "LOBBY") return;
        const mult = this.save.equippedSupport === "SUP_LENS" ? 1.25 : 1;
        const prevXp = this.save.anomalyXp[aid] ?? 0;
        const prevLv = getMasteryLevel(prevXp).level;
        const nextXp = prevXp + Math.round(amount * mult);
        this.save.anomalyXp[aid] = nextXp;
        const nextLv = getMasteryLevel(nextXp).level;
        if (nextLv > prevLv) {
          const milestone = MASTERY_MILESTONES.find((m) => m.level === nextLv);
          if (milestone) {
            this.audio.playUnlock();
            this.ui.showToast(`\u30DE\u30B9\u30BF\u30EA\u30FC LV.${nextLv} \u9054\u6210 // \u5831\u916C\u300C${milestone.rewardName}\u300D\u7372\u5F97`, 4);
          }
        }
      },
      onDiceRoll: (roll, isAwakened, label, tier) => {
        this.ui.showDiceRollCallout(roll, isAwakened, label, tier);
      },
      onDiceQuestProgress: (kind, val) => {
        if (this.sim.mode !== "FREE_BATTLE" || this.ui.screen !== "playing") return;
        if (kind === "consec_six") {
          this.advanceQuestMax("A-021", "dice_consec_six", val);
        } else if (kind === "one_revenge") {
          this.advanceQuest("A-021", "dice_one_revenge", val);
        } else if (kind === "max_slow_ko") {
          this.advanceQuest("A-021", "dice_max_slow_ko", val);
        } else if (kind === "face_ko") {
          const k = String(val);
          this.save.diceFaceKills[k] = Math.min(10, (this.save.diceFaceKills[k] ?? 0) + 1);
          const completedFaces = ["1", "2", "3", "4", "5", "6"].filter((f) => (this.save.diceFaceKills[f] ?? 0) >= 10).length;
          this.advanceQuestMax("A-021", "dice_all_faces_ko", completedFaces);
          persistSaveData(this.save);
        } else if (kind === "bet_update") {
          this.advanceQuestMax("A-021", "dice_deathless_bet", val);
        } else if (kind === "bet_reset") {
          const cur = this.save.questProgress["A-021_q5"] ?? 0;
          if (cur < 50 && !this.save.awakenedAnomalies.includes("A-021")) {
            this.save.questProgress["A-021_q5"] = 0;
            persistSaveData(this.save);
          }
        }
      },
      onBathQuestProgress: (kind, val) => {
        if (this.sim.mode !== "FREE_BATTLE" || this.ui.screen !== "playing") return;
        if (kind === "boil_100") {
          this.advanceQuest("A-X07", "bath_boil_100", val);
        } else if (kind === "cold_slow") {
          this.advanceQuest("A-X07", "bath_cold_slow", val);
        } else if (kind === "heal_others") {
          this.advanceQuest("A-X07", "bath_heal_others", val);
        } else if (kind === "explode_5ko") {
          this.advanceQuest("A-X07", "bath_explode_5ko", val);
        } else if (kind === "temp_seen") {
          if (!this.save.bathTempHistory.includes(val)) {
            this.save.bathTempHistory.push(val);
            this.advanceQuestMax("A-X07", "bath_all_temps", this.save.bathTempHistory.length);
            persistSaveData(this.save);
          }
        }
      },
      onToast: (msg) => {
        this.ui.showToast(msg, 2.8);
      },
      onDisasterStart: (id) => {
        const dis = DISASTERS.find((d2) => d2.id === id);
        this.ui.showToast(`\u7570\u5E38\u707D\u5BB3\u8B66\u5831 // ${dis?.name ?? id}`, 3.5);
      },
      onDisasterEnd: () => {
        this.ui.showToast("\u7570\u5E38\u707D\u5BB3\u304C\u53CE\u675F\u3057\u307E\u3057\u305F", 2.2);
      },
      onMiniEventStart: () => {
        this.syncWindowGameState();
      },
      onMiniEventEnd: () => {
        this.syncWindowGameState();
      },
      onClockSurvive: () => {
        this.save.clockSurvivals++;
        this.advanceQuest("A-003", "clock_survive", 1);
        if (this.save.clockSurvivals >= 5 && !this.save.unlockedAnomalies.includes("A-X03")) {
          this.save.unlockedAnomalies.push("A-X03");
          this.audio.playUnlock();
          this.ui.showToast("\u96A0\u3057\u7570\u5E38\u7269\u54C1\u89E3\u653E // A-X03: \u5B58\u5728\u3057\u306A\u3044\u8A18\u9332", 5);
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
        this.advanceQuest("A-X06", "x_slash_ko", 1);
      },
      onStarTripleHit: () => {
        this.advanceQuest("A-X06", "star_triple_hit", 1);
      },
      onLowHpSurvivalKills: (count) => {
        this.advanceQuestMax("A-X06", "low_hp_survival_ko", count);
      },
      onStarInteractKill: () => {
        this.advanceQuest("A-X06", "star_interact_ko", 1);
      },
      onEnterVoidRift: () => {
        this.enterVoidRift();
      },
      onVoidWardenDefeated: (withRoaringKnife, deathless) => {
        this.audio.playUnlock();
        if (!this.save.unlockedAnomalies.includes("A-X06")) {
          this.save.unlockedAnomalies.push("A-X06");
          this.ui.showToast("\u96A0\u3057\u7570\u5E38\u7269\u54C1\u89E3\u653E // A-X06: \u5486\u54EE\u306E\u30CA\u30A4\u30D5 \u7372\u5F97\uFF01", 5.5);
        } else {
          this.ui.showToast("\u865A\u7121\u306E\u5B88\u8B77\u8005 \u8A0E\u4F10\u5B8C\u4E86\uFF01", 4);
        }
        if (withRoaringKnife) {
          this.advanceQuestForce("A-X06", "void_warden_ko", 1);
          if (deathless) {
            this.advanceQuestForce("A-X06", "void_warden_deathless", 1);
          }
        }
        this.checkAchievements();
        persistSaveData(this.save);
        this.ui.refreshTitleCard();
        setTimeout(() => {
          if (this.sim.mode === "BOSS_RIFT") this.enterLobby();
        }, 3500);
      }
    });
    this.ui = new TerminalUI(document.getElementById("ui-root"), this.save, this.room, {
      onStartMatch: (mode, mapId) => this.startMatch(mode, mapId),
      onOnline: (action, code) => this.startOnline(action, code),
      onReturnToLobby: () => this.enterLobby(),
      onLobbyInteract: () => this.interactLobbyTerminal(),
      onSelectAnomaly: (id) => {
        if (this.online?.active) {
          this.ui.showToast("\u88C5\u5099\u5909\u66F4\u306F\u30ED\u30D3\u30FC\u3067\u884C\u3063\u3066\u304F\u3060\u3055\u3044");
          return;
        }
        this.save.equippedAnomaly = id;
        const isAwk = this.isAwakenedActive(id);
        this.sim.setPlayerAnomaly(id, isAwk);
        this.save.anomalyUses[id] = (this.save.anomalyUses[id] ?? 0) + 1;
        persistSaveData(this.save);
        this.ui.refreshTitleCard();
        this.ui.showToast(`\u7570\u5E38\u7269\u54C1\u88C5\u5099: ${ANOMALY_MAP[id]?.name ?? id}${isAwk ? " [\u899A\u9192]" : ""}`, 2);
      },
      onSelectSupport: (id) => {
        if (this.online?.active) {
          this.ui.showToast("\u88C5\u5099\u5909\u66F4\u306F\u30ED\u30D3\u30FC\u3067\u884C\u3063\u3066\u304F\u3060\u3055\u3044");
          return;
        }
        this.save.equippedSupport = id;
        this.sim.setPlayerSupport(id);
        persistSaveData(this.save);
        this.ui.refreshTitleCard();
        this.ui.showToast(`\u88DC\u52A9\u7570\u5E38\u7269\u54C1\u88C5\u5099: ${SUPPORT_MAP[id]?.name ?? id}`, 2);
      },
      onRentAnomaly: (id) => {
        const def = ANOMALY_MAP[id];
        if (!def || def.isHidden) return;
        const today = getTodayDateKey();
        if (this.save.rental.dateKey === today && this.save.rental.anomalyId && this.save.rental.anomalyId !== id) {
          this.ui.showToast("\u672C\u65E5\u306E\u30EC\u30F3\u30BF\u30EB\u67A0\u306F\u3059\u3067\u306B\u4F7F\u7528\u6E08\u307F\u3067\u3059", 2.4);
          return;
        }
        if (this.save.rental.dateKey !== today || !this.save.rental.anomalyId) {
          this.save.rental = { dateKey: today, anomalyId: id, remainingSec: 300 };
        }
        this.save.equippedAnomaly = id;
        this.sim.setPlayerAnomaly(id, this.isAwakenedActive(id));
        persistSaveData(this.save);
        this.ui.refreshTitleCard();
        this.ui.showToast(`\u30EC\u30F3\u30BF\u30EB\u958B\u59CB: ${def.name} (\u6226\u5834\u6642\u95935\u5206\u9593)`, 2.8);
      },
      onToggleAwakenedForm: (id, enabled) => {
        if (this.online?.active) {
          this.ui.showToast("\u899A\u9192\u5207\u66FF\u306F\u30ED\u30D3\u30FC\u3067\u884C\u3063\u3066\u304F\u3060\u3055\u3044");
          return;
        }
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
        if (this.online?.active) this.online.bath(idx);
        else this.sim.chooseBathTemp(idx);
      },
      onSpawnWaterPuddle: () => {
        this.sim.spawnWaterPuddleAhead();
      },
      onTouchInput: (patch) => {
        this.audio.unlock();
        Object.assign(this.touchOut, patch);
      },
      onTouchLookDelta: (dx, dy) => {
        const sens = 55e-4 * this.save.settings.mouseSensitivity;
        this.cameraYaw -= dx * sens;
        this.cameraPitch = Math.max(-0.35, Math.min(1.05, this.cameraPitch + dy * sens));
      },
      onClickSfx: () => {
        this.audio.unlock();
        this.audio.playClick();
      }
    });
    this.bindEvents();
    this.handleResize();
    this.registerWindowGame();
    this.enterLobby();
    this.bootAsync();
    this.loop();
  }
  isAwakenedActive(id) {
    return this.save.awakenedAnomalies.includes(id) && Boolean(this.save.awakenedFormEnabled[id]);
  }
  toggleAwakenedForm(id, enabled) {
    if (!this.save.awakenedAnomalies.includes(id)) return false;
    const next = enabled !== void 0 ? enabled : !this.save.awakenedFormEnabled[id];
    this.save.awakenedFormEnabled[id] = next;
    if (this.save.equippedAnomaly === id) {
      this.sim.setPlayerAnomaly(id, next);
    }
    persistSaveData(this.save);
    this.ui.refreshTitleCard();
    this.syncWindowGameState();
    return next;
  }
  advanceQuest(anomalyId, kind, delta) {
    if (this.sim.mode !== "FREE_BATTLE" || this.ui.screen !== "playing") return;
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
          this.ui.showToast(`\u899A\u9192\u30AF\u30A8\u30B9\u30C8\u9054\u6210: ${q.label}`, 3);
        }
      }
    }
    if (changed) {
      this.checkAwakeningCompletion(anomalyId);
      persistSaveData(this.save);
    }
  }
  advanceQuestMax(anomalyId, kind, val) {
    if (this.sim.mode !== "FREE_BATTLE" || this.ui.screen !== "playing") return;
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
          this.ui.showToast(`\u899A\u9192\u30AF\u30A8\u30B9\u30C8\u9054\u6210: ${q.label}`, 3);
        }
      }
    }
    if (changed) {
      this.checkAwakeningCompletion(anomalyId);
      persistSaveData(this.save);
    }
  }
  checkAwakeningCompletion(anomalyId) {
    if (this.save.awakenedAnomalies.includes(anomalyId)) return;
    if (!areAllAwakeningQuestsDone(anomalyId, this.save)) return;
    this.save.awakenedAnomalies.push(anomalyId);
    this.save.awakenedFormEnabled[anomalyId] = true;
    const awk = AWAKENING_MAP[anomalyId];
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
  async bootAsync() {
    const loaded = await loadSaveData();
    Object.assign(this.save, loaded);
    this.room.maxPlayers = this.save.settings.maxPlayers;
    this.room.cpuFill = this.save.settings.cpuFill;
    this.applySettings();
    this.ui.refreshTitleCard();
    registerAutoSave(() => this.save);
    const loader = new GLTFLoader();
    await Promise.all([
      new Promise((resolve) => {
        loader.load(
          "assets/models/researcher.glb",
          (gltf) => {
            this.sim.setResearcherTemplate(gltf.scene);
            resolve();
          },
          void 0,
          () => resolve()
        );
      }),
      new Promise((resolve) => {
        loader.load(
          "assets/models/anomaly_pylon.glb",
          (gltf) => {
            this.mapBuilder.setPylonTemplate(gltf.scene);
            resolve();
          },
          void 0,
          () => resolve()
        );
      })
    ]);
    if (this.inLobby) {
      this.enterLobby();
    }
    try {
      await this.renderer.compileAsync(this.scene, this.camera);
    } catch {
    }
  }
  attachBuiltMap(built) {
    if (this.currentMap) {
      this.scene.remove(this.currentMap.group);
    }
    this.currentMap = built;
    this.scene.add(this.currentMap.group);
    this.scene.background = new THREE7.Color(this.currentMap.skyColor);
    this.scene.fog = new THREE7.FogExp2(this.currentMap.fogColor, this.currentMap.fogDensity);
  }
  loadMap(mapId) {
    this.attachBuiltMap(this.mapBuilder.build(mapId));
  }
  enterLobby() {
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
      "LOBBY",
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
  interactLobbyTerminal() {
    if (!this.inLobby || !this.activeLobbyTerminal) return;
    if (document.pointerLockElement) document.exitPointerLock?.();
    const id = this.activeLobbyTerminal.id;
    if (id === "EQUIPMENT") {
      this.ui.anomalySubTab = "LOADOUT";
      this.ui.openModal("ANOMALY");
    } else if (id === "RESEARCH") {
      this.ui.anomalySubTab = "AWAKENING";
      this.ui.openModal("ANOMALY");
    } else if (id === "RESEARCH_LOG") {
      this.ui.openModal("RESEARCH_LOG");
    } else if (id === "SUPPORT") {
      this.ui.openModal("SUPPORT");
    } else if (id === "RENTAL") {
      this.ui.openModal("RENTAL");
    } else if (id === "MASTERY") {
      this.ui.openModal("MASTERY");
    }
  }
  advanceQuestForce(anomalyId, kind, delta) {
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
          this.ui.showToast(`\u899A\u9192\u30AF\u30A8\u30B9\u30C8\u9054\u6210: ${q.label}`, 3);
        }
      }
    }
    if (changed) {
      this.checkAwakeningCompletion(anomalyId);
      persistSaveData(this.save);
    }
  }
  enterVoidRift() {
    this.audio.unlock();
    this.inLobby = false;
    this.activeLobbyTerminal = null;
    const riftMap = buildVoidRiftArena(this.mapBuilder.getFacilityTexture());
    this.attachBuiltMap(riftMap);
    this.sim.startMatch(
      riftMap,
      "BOSS_RIFT",
      this.save.equippedAnomaly,
      this.isAwakenedActive(this.save.equippedAnomaly),
      1,
      false,
      this.save.equippedSupport
    );
    this.cameraYaw = 0;
    this.cameraPitch = 0.12;
    this.ui.setLobbyMode(false);
    this.ui.showToast("\u865A\u7121\u306E\u88C2\u3051\u76EE // \u865A\u7121\u306E\u5B88\u8B77\u8005 (THE VOID WARDEN) \u51FA\u73FE\uFF01", 4);
    this.syncWindowGameState();
  }
  startMatch(mode, mapId) {
    this.stopOnline();
    if (mode === "LOBBY") {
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
    this.save.anomalyUses[this.save.equippedAnomaly] = (this.save.anomalyUses[this.save.equippedAnomaly] ?? 0) + 1;
    persistSaveData(this.save);
    this.sim.startMatch(
      this.currentMap,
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
  applySettings() {
    const q = this.save.settings.quality;
    const dprCaps = [0.8, 1, 1.35, 1.7, 2];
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
  grantAchievement(id) {
    if (this.save.achievements.includes(id)) return;
    const def = ACHIEVEMENTS.find((a) => a.id === id);
    if (!def) return;
    this.save.achievements.push(id);
    this.ui.showToast(`\u5B9F\u7E3E\u89E3\u9664: ${def.title} (\u79F0\u53F7\u300C${def.rewardTitle}\u300D\u7372\u5F97)`, 3.8);
    persistSaveData(this.save);
  }
  checkAchievements() {
    if (this.save.totalKills >= 1) this.grantAchievement("FIRST_KO");
    if (this.save.totalKills >= 10) this.grantAchievement("KO_10");
    if (this.save.totalKills >= 50) this.grantAchievement("KO_50");
    if (this.save.awakenedAnomalies.length >= 1) this.grantAchievement("FIRST_AWAKEN");
    if (this.save.awakenedAnomalies.length >= 5) this.grantAchievement("AWAKEN_5");
    const hiddenIds = ["A-X01", "A-X02", "A-X03", "A-X04", "A-X05", "A-X06", "A-X07"];
    const unlockedHidden = hiddenIds.filter((id) => this.save.unlockedAnomalies.includes(id)).length;
    if (unlockedHidden >= 1) this.grantAchievement("UNLOCK_HIDDEN");
    if (unlockedHidden >= hiddenIds.length) this.grantAchievement("ALL_HIDDEN");
  }
  hasDedicatedQSkill(aid) {
    return aid === "A-X06" || aid === "A-021" || aid === "A-X07";
  }
  bindEvents() {
    window.addEventListener("resize", () => this.handleResize());
    this.canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      this.paused = true;
    });
    this.canvas.addEventListener("webglcontextrestored", () => {
      this.paused = false;
    });
    window.addEventListener("keydown", (e) => {
      if (e.code === "Tab" && this.ui.screen === "playing") {
        e.preventDefault();
        this.ui.scoreboardOpen = true;
        this.ui.renderVisibility();
        return;
      }
      if (e.code === "Escape") {
        if (this.ui.activeModal !== null) this.ui.openModal(null);
        return;
      }
      this.keys.add(e.code);
      if (this.ui.screen === "playing" && this.ui.activeModal === null) {
        if (e.code === "Digit1" && this.sim.pendingBathChoice?.active) {
          this.sim.chooseBathTemp(0);
          return;
        }
        if (e.code === "Digit2" && this.sim.pendingBathChoice?.active) {
          this.sim.chooseBathTemp(1);
          return;
        }
        if (e.code === "KeyE") {
          if (this.inLobby && this.activeLobbyTerminal) {
            this.audio.unlock();
            this.audio.playClick();
            this.interactLobbyTerminal();
          } else {
            this.mouseAbilityQueued = true;
          }
        } else if (e.code === "KeyQ") {
          const p = this.sim.getPlayer();
          if (this.hasDedicatedQSkill(p?.anomalyId)) {
            this.mouseQQueued = true;
          } else {
            this.mouseAbilityQueued = true;
          }
        }
      }
    });
    window.addEventListener("keyup", (e) => {
      if (e.code === "Tab") {
        this.ui.scoreboardOpen = false;
        this.ui.renderVisibility();
      }
      this.keys.delete(e.code);
    });
    this.canvas.addEventListener("mousedown", (e) => {
      this.audio.unlock();
      if (this.ui.screen !== "playing" || this.ui.activeModal !== null) return;
      if (e.button === 0) {
        this.mouseAttackQueued = true;
        this.isDraggingCamera = true;
        this.lastMouseX = e.clientX;
        this.lastMouseY = e.clientY;
        if (!document.pointerLockElement && this.canvas.requestPointerLock) {
          try {
            this.canvas.requestPointerLock();
          } catch {
          }
        }
      } else if (e.button === 2) {
        this.isDraggingCamera = true;
        this.lastMouseX = e.clientX;
        this.lastMouseY = e.clientY;
      }
    });
    window.addEventListener("mouseup", () => {
      this.isDraggingCamera = false;
    });
    window.addEventListener("mousemove", (e) => {
      if (this.ui.screen !== "playing" || this.ui.activeModal !== null) return;
      const sens = 32e-4 * this.save.settings.mouseSensitivity;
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
  handleResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / Math.max(1, h);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this.hudCanvas.width = w;
    this.hudCanvas.height = h;
  }
  sampleInput() {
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
    if (this.ui.screen === "playing" && this.ui.activeModal === null) {
      if (this.keys.has("KeyW") || this.keys.has("ArrowUp")) moveZ += 1;
      if (this.keys.has("KeyS") || this.keys.has("ArrowDown")) moveZ -= 1;
      if (this.keys.has("KeyD") || this.keys.has("ArrowRight")) moveX += 1;
      if (this.keys.has("KeyA") || this.keys.has("ArrowLeft")) moveX -= 1;
      if (this.keys.has("Space")) jumpPressed = true;
      if (this.keys.has("ShiftLeft") || this.keys.has("ShiftRight")) dashPressed = true;
      if (this.keys.has("KeyC") || this.keys.has("KeyR")) ukemiPressed = true;
      if (this.keys.has("KeyJ") || this.keys.has("KeyF")) attackPressed = true;
      if (this.keys.has("KeyE")) abilityPressed = true;
      if (this.keys.has("KeyQ")) {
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
        if (b2 && !this.prevGpButtons[2] || rb && !this.prevGpButtons[5]) attackPressed = true;
        if (b3 && !this.prevGpButtons[3]) abilityPressed = true;
        if (lb && !this.prevGpButtons[4]) qPressed = true;
        this.prevGpButtons = [b0, b1, b2, b3, lb, rb];
      }
    } else {
      moveX = 0;
      moveZ = 0;
      jumpPressed = false;
      dashPressed = false;
      ukemiPressed = false;
      attackPressed = false;
      abilityPressed = false;
      qPressed = false;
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
      cameraPitch: this.cameraPitch
    };
  }
  updateCamera(dt) {
    const player = this.sim.getPlayer();
    if (this.ui.screen !== "playing" || !player) {
      const t = performance.now() * 22e-5;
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
    const desiredPos = new THREE7.Vector3(player.x + offsetX + sx, targetY + offsetY + sy, player.z + offsetZ);
    this.camera.position.lerp(desiredPos, Math.min(1, dt * 16));
    this.camera.lookAt(player.x, targetY, player.z);
    this.dirLight.position.set(player.x + 22, player.y + 38, player.z + 18);
    this.dirLight.target.position.set(player.x, player.y, player.z);
    this.dirLight.target.updateMatrixWorld();
  }
  renderHudCanvas() {
    const ctx = this.hudCtx;
    const w = this.hudCanvas.width;
    const h = this.hudCanvas.height;
    ctx.clearRect(0, 0, w, h);
    if (this.ui.screen !== "playing" || this.ui.activeModal !== null) return;
    ctx.textAlign = "center";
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
          const isMajor = lb.emphasis === "portal" || lb.emphasis === "terminal";
          const isNear = lb.emphasis === "stand_near" || lb.emphasis === "map";
          const titleFont = isMajor ? "700 13px ChakraPetch, sans-serif" : isNear ? "700 12px ChakraPetch, sans-serif" : "700 10px ChakraPetch, sans-serif";
          const subFont = "400 10px SpaceMono, sans-serif";
          ctx.font = titleFont;
          const titleW = ctx.measureText(lb.title).width;
          ctx.font = subFont;
          const subW = lb.subtitle ? ctx.measureText(lb.subtitle).width : 0;
          const boxW = Math.max(titleW, subW) + 18;
          const boxH = lb.subtitle ? isMajor ? 38 : 34 : 22;
          ctx.fillStyle = lb.active ? "rgba(26, 12, 16, 0.9)" : "rgba(10, 13, 19, 0.82)";
          ctx.fillRect(sx - boxW / 2, sy - boxH / 2, boxW, boxH);
          ctx.strokeStyle = lb.accent;
          ctx.lineWidth = isMajor || lb.active ? 2 : 1;
          ctx.strokeRect(sx - boxW / 2, sy - boxH / 2, boxW, boxH);
          ctx.fillStyle = lb.accent;
          ctx.fillRect(sx - boxW / 2, sy - boxH / 2, 4, boxH);
          ctx.font = titleFont;
          ctx.fillStyle = "#f2f6fb";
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
        ctx.fillStyle = "rgba(10, 12, 16, 0.78)";
        ctx.fillRect(sx - barW / 2 - 1, sy - barH / 2 - 1, barW + 2, barH + 2);
        ctx.fillStyle = f.isBoss ? "#ff0044" : f.isResearchTarget ? "#34d399" : "#e6242f";
        ctx.fillRect(sx - barW / 2, sy - barH / 2, barW * Math.max(0, f.hp / f.maxHp), barH);
        const bounty = getBountyTier(f.bountyStreak);
        ctx.font = "700 11px ChakraPetch, sans-serif";
        ctx.fillStyle = bounty ? bounty.colorHex : f.isResearchTarget ? "#34d399" : "#eef2f7";
        const tag = bounty ? `[\u8CDE\u91D1\u9996:${bounty.rank}] ` : f.isResearchTarget ? "[\u7814\u7A76\u5BFE\u8C61] " : "";
        ctx.fillText(`${tag}${f.name}`, sx, sy - 7);
        if (player && player.equippedSupport === "SUP_LENS") {
          const slowStk = f.resistances.slow.stacks;
          ctx.font = "400 10px SpaceMono, sans-serif";
          ctx.fillStyle = "#38bdf8";
          ctx.fillText(`HP:${Math.round(f.hp)} \u8010\u6027:${slowStk}/3`, sx, sy + 13);
        }
      }
      for (const tub of this.sim.bathtubs) {
        this.tmpVec.set(tub.x, tub.y + 2.35, tub.z);
        this.tmpVec.project(this.camera);
        if (this.tmpVec.z > 1) continue;
        const sx = (this.tmpVec.x * 0.5 + 0.5) * w;
        const sy = (-this.tmpVec.y * 0.5 + 0.5) * h;
        if (sx < -100 || sx > w + 100 || sy < -50 || sy > h + 50) continue;
        const label = tub.isFusionUnlock ? "\u7570\u5E38\u306A\u6D74\u69FD [\u89E6\u308C\u3066\u89E3\u653E]" : `\u6C34\u6E29 ${tub.temp}\u2103 (${Math.ceil(tub.life)}s)`;
        const borderCol = tub.isFusionUnlock ? "#c084fc" : tub.temp >= 100 ? "#ff0044" : tub.temp <= 20 ? "#60d5ff" : tub.temp >= 36 && tub.temp <= 42 ? "#34d399" : "#fbbf24";
        ctx.font = "700 13px SpaceMono, sans-serif";
        const tw = ctx.measureText(label).width + 18;
        ctx.fillStyle = "rgba(10, 13, 20, 0.88)";
        ctx.fillRect(sx - tw / 2, sy - 14, tw, 24);
        ctx.strokeStyle = borderCol;
        ctx.lineWidth = 2;
        ctx.strokeRect(sx - tw / 2, sy - 14, tw, 24);
        ctx.fillStyle = "#ffffff";
        ctx.fillText(label, sx, sy + 2);
      }
      if (player && player.equippedSupport === "SUP_DETECTOR") {
        for (const obj of this.sim.miniEventObjects) {
          this.tmpVec.set(obj.x, obj.y + 1.4, obj.z);
          this.tmpVec.project(this.camera);
          if (this.tmpVec.z > 1) continue;
          const sx = (this.tmpVec.x * 0.5 + 0.5) * w;
          const sy = (-this.tmpVec.y * 0.5 + 0.5) * h;
          const dist = Math.hypot(obj.x - player.x, obj.z - player.z);
          ctx.font = "700 11px SpaceMono, sans-serif";
          ctx.fillStyle = "#38bdf8";
          ctx.fillText(`[\u63A2\u77E5 ${dist.toFixed(0)}m]`, sx, sy);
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
      ctx.font = "700 16px SpaceMono, sans-serif";
      ctx.fillStyle = "#000000";
      ctx.fillText(ft.text, sx + 1, sy + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, sx, sy);
    }
    ctx.globalAlpha = 1;
  }
  stepFixed(dt) {
    const input = this.sampleInput();
    if (this.online?.active) {
      this.online.input(input);
      this.sim.interpolateOnline(dt);
      this.vfx.update(dt);
      return;
    }
    this.sim.step(dt, input);
    this.vfx.update(dt);
    if (this.sim.mode === "FREE_BATTLE" && this.save.rental.anomalyId && this.save.rental.anomalyId === this.save.equippedAnomaly && this.save.rental.remainingSec > 0) {
      this.save.rental.remainingSec = Math.max(0, this.save.rental.remainingSec - dt);
      if (this.save.rental.remainingSec <= 0) {
        this.save.rental.remainingSec = 0;
        this.ui.showToast("\u30EC\u30F3\u30BF\u30EB\u671F\u9593(5\u5206)\u304C\u7D42\u4E86\u3057\u307E\u3057\u305F", 3);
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
            `[E] / \u30BF\u30C3\u30D7: ${res.nearestTerminal.title} \u3092\u958B\u304F`,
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
                  `\u7570\u5E38\u7269\u54C1\u88C5\u5099: ${def.code} ${def.name}${isAwk ? " [\u899A\u9192]" : ""}`,
                  2.2
                );
              }
            } else {
              this.ui.showToast(`\u672A\u89E3\u653E // ${def.code}: ${def.unlockDesc}`, 3.2);
            }
          }
        }
        if (res.steppedMapId) {
          this.room.mapId = res.steppedMapId;
          this.audio.playClick();
          this.vfx.spawnRing(p.x, p.y + 0.25, p.z, 15082543, 0.4, 2.8, 0.35);
          this.ui.refreshTitleCard();
          this.ui.showToast(`\u51FA\u6483\u30DE\u30C3\u30D7\u8A2D\u5B9A: ${MAP_INFO[res.steppedMapId].code}`, 2.2);
        }
        if (res.triggeredPortal) {
          this.audio.playUnlock();
          this.ui.showToast(
            res.triggeredPortal === "FREE_BATTLE" ? `FREE BATTLE \u51FA\u6483 // ${MAP_INFO[this.room.mapId].name}` : "TRAINING \u691C\u8A3C\u30A2\u30EA\u30FC\u30CA\u3078\u8EE2\u9001",
            2.4
          );
          this.startMatch(res.triggeredPortal, this.room.mapId);
          return;
        }
      }
    }
    this.syncWindowGameState();
  }
  syncWindowGameState() {
    const p = this.sim.getPlayer();
    if (!window.game) return;
    const myTub = p ? this.sim.bathtubs.find((b) => b.ownerId === p.id && !b.isFusionUnlock) : void 0;
    window.game.state = {
      version: "2.0",
      screen: this.ui.screen,
      inLobby: this.inLobby,
      score: p?.kills ?? 0,
      lives: p?.alive ? 1 : 0,
      mode: this.sim.mode,
      mapId: this.currentMap?.id ?? "LOBBY",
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
        bountyRank: p ? getBountyTier(p.bountyStreak)?.rank ?? null : null,
        airDashUsed: p?.airDashUsed ?? false,
        ledgeGrabbing: (p?.ledgeGrabTimer ?? 0) > 0,
        lastDiceRoll: p?.lastDiceRoll ?? null,
        activeBathTemp: myTub?.temp ?? null,
        alive: p?.alive ?? false
      },
      boss: this.sim.voidWarden.active ? {
        active: true,
        name: this.sim.voidWarden.name,
        hp: Math.round(this.sim.voidWarden.hp),
        maxHp: this.sim.voidWarden.maxHp,
        phase: this.sim.voidWarden.phase
      } : null,
      unlockedCount: this.save.unlockedAnomalies.length,
      awakenedCount: this.save.awakenedAnomalies.length,
      discoveredFusionCount: this.save.discoveredFusions.length,
      quality: this.save.settings.quality
    };
  }
  registerWindowGame() {
    window.game = {
      state: {
        version: "2.0",
        screen: "playing",
        inLobby: true,
        score: 0,
        lives: 1,
        mode: "LOBBY",
        mapId: "LOBBY",
        selectedMapId: this.room.mapId,
        activeDisaster: null,
        activeMiniEvent: null,
        fighterCount: 1,
        player: {
          x: 0,
          y: 1.5,
          z: 15.5,
          hp: 100,
          maxHp: 100,
          anomalyId: "A-001",
          isAwakened: false,
          equippedSupport: "NONE",
          abilityCooldown: 0,
          qCooldown: 0,
          starShotTimer: 0,
          kills: 0,
          deaths: 0,
          streakKills: 0,
          bountyRank: null,
          airDashUsed: false,
          ledgeGrabbing: false,
          lastDiceRoll: null,
          activeBathTemp: null,
          alive: true
        },
        boss: null,
        unlockedCount: this.save.unlockedAnomalies.length,
        awakenedCount: this.save.awakenedAnomalies.length,
        discoveredFusionCount: this.save.discoveredFusions.length,
        quality: this.save.settings.quality
      },
      sim: (seconds) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        for (let i = 0; i < steps; i++) this.stepFixed(1 / 60);
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      enterLobby: () => {
        this.enterLobby();
      },
      enterVoidRift: () => {
        this.enterVoidRift();
      },
      movePlayerTo: (x, z) => {
        this.sim.teleportPlayer(x, 0.5, z);
        this.stepFixed(1 / 60);
      },
      startMatch: (mode, mapId) => {
        this.startMatch(mode ?? this.room.mode, mapId ?? this.room.mapId);
      },
      setAnomaly: (id) => {
        this.save.equippedAnomaly = id;
        this.sim.setPlayerAnomaly(id, this.isAwakenedActive(id));
        this.ui.refreshTitleCard();
        this.syncWindowGameState();
      },
      setSupport: (id) => {
        this.save.equippedSupport = id;
        this.sim.setPlayerSupport(id);
        this.ui.refreshTitleCard();
        this.syncWindowGameState();
      },
      toggleAwakenedForm: (id, enabled) => this.toggleAwakenedForm(id, enabled),
      completeAwakeningForTest: (id) => {
        const awk = AWAKENING_MAP[id];
        if (!awk) return;
        for (const q of awk.quests) this.save.questProgress[q.id] = q.target;
        this.checkAwakeningCompletion(id);
      },
      unlockAnomalyForTest: (id) => {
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
          if (p.anomalyId === "A-X06" && p.isAwakened && p.starShotTimer > 0) {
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
      triggerDisaster: (id) => {
        this.sim.triggerDisaster(id);
        this.syncWindowGameState();
      },
      triggerMiniEvent: (id) => {
        this.sim.triggerMiniEvent(id);
        this.syncWindowGameState();
      },
      chooseBathTemp: (index) => {
        this.sim.chooseBathTemp(index);
        this.syncWindowGameState();
      },
      spawnWaterPuddleAhead: () => {
        this.sim.spawnWaterPuddleAhead();
      },
      openModal: (tab) => {
        this.ui.openModal(tab ?? null);
      }
    };
  }
  loop = (time) => {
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
      bathChoice: this.online?.active ? this.onlineBath : this.sim.getBathChoiceState(),
      boss: this.sim.voidWarden.active ? {
        active: true,
        hp: this.sim.voidWarden.hp,
        maxHp: this.sim.voidWarden.maxHp,
        phase: this.sim.voidWarden.phase
      } : null,
      board: this.sim.getScoreboard()
    });
    if (this.online?.active) {
      const el = document.getElementById("hud-mode");
      if (el) el.textContent = "ONLINE " + this.onlineCode + " / " + this.onlineHumans + "\u4EBA";
    }
  };
};
new AnomalyBattleApp();
