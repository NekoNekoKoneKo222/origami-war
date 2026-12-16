export class AudioEngine {
  private ctx: AudioContext | null = null;
  private bgmEl: HTMLAudioElement | null = null;
  private bgmVolume = 0.45;
  private sfxVolume = 0.7;
  private unlocked = false;

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.unlocked) {
      this.unlocked = true;
      this.initBgm();
    }
    if (this.bgmEl && this.bgmEl.paused && this.bgmVolume > 0.01) {
      this.bgmEl.play().catch(() => {});
    }
  }

  private initBgm(): void {
    if (this.bgmEl) return;
    try {
      const audio = new Audio('assets/audio/bgm_terminal.mp3');
      audio.loop = true;
      audio.volume = this.bgmVolume;
      audio.preload = 'auto';
      this.bgmEl = audio;
      audio.play().catch(() => {});
    } catch {
      // Ignore audio load errors
    }
  }

  public setVolumes(bgm: number, sfx: number): void {
    this.bgmVolume = Math.max(0, Math.min(1, bgm));
    this.sfxVolume = Math.max(0, Math.min(1, sfx));
    if (this.bgmEl) {
      this.bgmEl.volume = this.bgmVolume;
      if (this.bgmVolume <= 0.01) {
        this.bgmEl.pause();
      } else if (this.unlocked && this.bgmEl.paused) {
        this.bgmEl.play().catch(() => {});
      }
    }
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'sawtooth',
    gainScale = 0.25,
    delay = 0
  ): void {
    if (!this.ctx || this.sfxVolume <= 0.01) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(30, freqStart), now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), now + duration);
    const vol = gainScale * this.sfxVolume;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playNoise(duration: number, gainScale = 0.2, filterFreq = 1200): void {
    if (!this.ctx || this.sfxVolume <= 0.01) return;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.4));
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    const gain = this.ctx.createGain();
    gain.gain.value = gainScale * this.sfxVolume;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start();
  }

  public playClick(): void {
    this.playTone(760, 520, 0.055, 'square', 0.14);
  }

  public playJump(): void {
    this.playTone(170, 420, 0.14, 'triangle', 0.2);
  }

  public playDash(): void {
    this.playNoise(0.14, 0.22, 1600);
    this.playTone(320, 140, 0.12, 'sawtooth', 0.15);
  }

  public playAttack(): void {
    this.playNoise(0.09, 0.18, 2200);
    this.playTone(280, 110, 0.1, 'triangle', 0.2);
  }

  public playHit(heavy = false): void {
    if (heavy) {
      this.playNoise(0.22, 0.4, 700);
      this.playTone(180, 42, 0.24, 'sawtooth', 0.36);
      this.playTone(620, 220, 0.14, 'square', 0.2, 0.02);
    } else {
      this.playNoise(0.11, 0.25, 1100);
      this.playTone(240, 75, 0.13, 'sawtooth', 0.28);
    }
  }

  public playRingOut(): void {
    this.playNoise(0.45, 0.35, 500);
    this.playTone(440, 55, 0.5, 'sawtooth', 0.3);
    this.playTone(880, 220, 0.32, 'square', 0.18, 0.06);
  }

  public playSiren(): void {
    for (let i = 0; i < 3; i++) {
      this.playTone(460, 880, 0.32, 'sawtooth', 0.24, i * 0.42);
      this.playTone(880, 460, 0.12, 'sawtooth', 0.18, i * 0.42 + 0.3);
    }
  }

  public playUnlock(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      this.playTone(f, f * 1.01, 0.26, 'triangle', 0.26, idx * 0.09);
    });
  }

  public playVictory(): void {
    const notes = [392, 523.25, 659.25, 783.99];
    notes.forEach((f, idx) => {
      this.playTone(f, f, 0.45, 'sawtooth', 0.2, idx * 0.12);
    });
  }

  public duckBgm(durationSec = 2.6): void {
    if (!this.bgmEl || this.bgmVolume <= 0.01) return;
    const prev = this.bgmVolume;
    this.bgmEl.volume = Math.max(0.04, prev * 0.22);
    setTimeout(() => {
      if (this.bgmEl) this.bgmEl.volume = this.bgmVolume;
    }, Math.round(durationSec * 1000));
  }

  public playAwakening(): void {
    this.playNoise(0.55, 0.36, 900);
    this.playTone(110, 55, 0.7, 'sawtooth', 0.32, 0.0);
    const chord = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5];
    chord.forEach((f, idx) => {
      this.playTone(f, f * 1.015, 0.65, idx % 2 === 0 ? 'sawtooth' : 'triangle', 0.2, 0.08 + idx * 0.075);
    });
  }

  public playAbility(anomalyId: string): void {
    switch (anomalyId) {
      case 'A-002':
      case 'A-X01':
        this.playTone(900, 1600, 0.18, 'sine', 0.24);
        this.playTone(1350, 2100, 0.15, 'triangle', 0.16, 0.04);
        break;
      case 'A-003':
      case 'A-X03':
        this.playTone(980, 240, 0.32, 'sine', 0.25);
        this.playTone(490, 980, 0.22, 'triangle', 0.18, 0.1);
        break;
      case 'A-004':
        this.playTone(300, 920, 0.28, 'sine', 0.22);
        break;
      case 'A-005':
      case 'A-X04':
        this.playTone(150, 950, 0.15, 'square', 0.28);
        this.playNoise(0.24, 0.3, 900);
        break;
      case 'A-007':
        this.playTone(420, 1280, 0.25, 'sine', 0.22);
        this.playTone(840, 420, 0.2, 'triangle', 0.18, 0.08);
        break;
      case 'A-010':
        this.playNoise(0.28, 0.25, 3600);
        this.playTone(1200, 600, 0.25, 'sine', 0.18);
        break;
      case 'A-013':
        this.playNoise(0.32, 0.38, 1400);
        this.playTone(140, 420, 0.28, 'sawtooth', 0.32);
        break;
      case 'A-014':
      case 'A-020':
      case 'A-X02':
        this.playTone(120, 320, 0.38, 'sawtooth', 0.28);
        this.playTone(240, 80, 0.38, 'sine', 0.24, 0.05);
        break;
      case 'A-X05':
        this.playTone(1400, 180, 0.12, 'square', 0.26);
        this.playTone(220, 1500, 0.12, 'square', 0.26, 0.1);
        break;
      case 'A-021':
        this.playDiceRoll();
        break;
      case 'A-X07':
        this.playWaterSplash();
        break;
      default:
        this.playTone(460, 780, 0.2, 'triangle', 0.24);
        break;
    }
  }

  public playDiceRoll(): void {
    const freqs = [360, 480, 620, 740, 520];
    freqs.forEach((f, i) => {
      this.playTone(f, f * 1.15, 0.055, 'triangle', 0.18, i * 0.045);
    });
  }

  public playDiceCrit100(): void {
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
    chord.forEach((f, idx) => {
      this.playTone(f, f * 1.02, 0.55, 'triangle', 0.24, idx * 0.06);
    });
    this.playTone(261.63, 523.25, 0.4, 'sawtooth', 0.18, 0.02);
  }

  public playDiceFumble1(): void {
    this.playTone(220, 75, 0.35, 'sawtooth', 0.3);
    this.playTone(155, 58, 0.42, 'square', 0.22, 0.12);
    this.playNoise(0.25, 0.25, 420);
  }

  public playWaterSplash(): void {
    this.playNoise(0.28, 0.28, 1800);
    this.playTone(320, 680, 0.22, 'sine', 0.2);
  }

  public playFusion(): void {
    const notes = [440, 554.37, 659.25, 880, 1108.73];
    notes.forEach((f, idx) => {
      this.playTone(f, f * 1.04, 0.38, 'triangle', 0.24, idx * 0.07);
    });
  }

  public playUkemi(): void {
    this.playTone(580, 1040, 0.12, 'sine', 0.24);
    this.playNoise(0.08, 0.16, 2600);
  }
}

