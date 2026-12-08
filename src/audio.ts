import { GameSettings } from './types';

class AudioManager {
  private ctx: AudioContext | null = null;
  private bgmWorkshop: HTMLAudioElement | null = null;
  private bgmBattle: HTMLAudioElement | null = null;
  private currentTrack: 'none' | 'workshop' | 'battle' = 'none';
  private unlocked = false;
  private settings: GameSettings = {
    playerName: 'オリガミ職人',
    bgmVolume: 0.42,
    sfxVolume: 0.65,
    muted: false,
    quality: 'auto',
  };

  public applySettings(s: GameSettings): void {
    this.settings = { ...s };
    this.syncBgmVolume();
  }

  public unlock(): void {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AC) {
        this.ctx = new AC();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.bgmWorkshop) {
      this.bgmWorkshop = new Audio('assets/audio/bgm_workshop.mp3');
      this.bgmWorkshop.loop = true;
      this.bgmWorkshop.preload = 'auto';
    }
    if (!this.bgmBattle) {
      this.bgmBattle = new Audio('assets/audio/bgm_battle.mp3');
      this.bgmBattle.loop = true;
      this.bgmBattle.preload = 'auto';
    }
    this.unlocked = true;
    this.syncBgmVolume();
    this.playBgm(this.currentTrack === 'none' ? 'workshop' : this.currentTrack);
  }

  public playBgm(track: 'workshop' | 'battle' | 'none'): void {
    this.currentTrack = track;
    if (!this.unlocked) return;
    const w = this.bgmWorkshop;
    const b = this.bgmBattle;
    if (!w || !b) return;

    if (track === 'none' || this.settings.muted) {
      w.pause();
      b.pause();
      return;
    }
    if (track === 'workshop') {
      b.pause();
      w.volume = Math.max(0, Math.min(1, this.settings.bgmVolume));
      w.play().catch(() => {});
    } else {
      w.pause();
      b.volume = Math.max(0, Math.min(1, this.settings.bgmVolume));
      b.play().catch(() => {});
    }
  }

  private syncBgmVolume(): void {
    const vol = this.settings.muted ? 0 : Math.max(0, Math.min(1, this.settings.bgmVolume));
    if (this.bgmWorkshop) this.bgmWorkshop.volume = vol;
    if (this.bgmBattle) this.bgmBattle.volume = vol;
    if (this.settings.muted) {
      this.bgmWorkshop?.pause();
      this.bgmBattle?.pause();
    } else if (this.unlocked && this.currentTrack !== 'none') {
      this.playBgm(this.currentTrack);
    }
  }

  private getSfxGain(): number {
    if (this.settings.muted) return 0;
    return Math.max(0, Math.min(1, this.settings.sfxVolume));
  }

  private playNoiseBurst(duration: number, freq: number, q: number, gainScale: number): void {
    if (!this.ctx || !this.unlocked) return;
    const g = this.getSfxGain() * gainScale;
    if (g <= 0.001) return;
    const now = this.ctx.currentTime;
    const bufferSize = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.45));
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq, now);
    filter.Q.setValueAtTime(q, now);

    const amp = this.ctx.createGain();
    amp.gain.setValueAtTime(g, now);
    amp.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(amp);
    amp.connect(this.ctx.destination);
    src.start(now);
    src.stop(now + duration);
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    gainScale: number
  ): void {
    if (!this.ctx || !this.unlocked) return;
    const g = this.getSfxGain() * gainScale;
    if (g <= 0.001) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);

    const amp = this.ctx.createGain();
    amp.gain.setValueAtTime(g, now);
    amp.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(amp);
    amp.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  public playUiClick(): void {
    this.playTone(540, 720, 0.06, 'triangle', 0.22);
    this.playNoiseBurst(0.035, 2200, 1.8, 0.14);
  }

  public playFold(): void {
    this.playNoiseBurst(0.14, 1600, 1.4, 0.35);
    this.playTone(280, 420, 0.09, 'triangle', 0.16);
  }

  public playCut(): void {
    this.playNoiseBurst(0.11, 3400, 2.4, 0.35);
    this.playTone(900, 320, 0.08, 'sawtooth', 0.12);
  }

  public playShoot(kind: 'light' | 'heavy' | 'melee' | 'bomb' = 'light'): void {
    if (kind === 'heavy') {
      this.playTone(190, 58, 0.22, 'sawtooth', 0.32);
      this.playNoiseBurst(0.16, 700, 1.1, 0.3);
    } else if (kind === 'bomb') {
      this.playTone(520, 180, 0.28, 'sine', 0.22);
      this.playNoiseBurst(0.14, 1400, 1.5, 0.2);
    } else if (kind === 'melee') {
      this.playNoiseBurst(0.12, 1200, 1.0, 0.36);
      this.playTone(320, 140, 0.12, 'triangle', 0.25);
    } else {
      this.playTone(620, 310, 0.1, 'triangle', 0.22);
      this.playNoiseBurst(0.08, 2600, 1.8, 0.2);
    }
  }

  public playHit(heavy = false): void {
    this.playNoiseBurst(heavy ? 0.2 : 0.1, heavy ? 800 : 1800, 1.2, heavy ? 0.42 : 0.26);
    this.playTone(heavy ? 140 : 240, 60, heavy ? 0.18 : 0.09, 'square', heavy ? 0.22 : 0.14);
  }

  public playPartBreak(): void {
    this.playNoiseBurst(0.28, 2100, 0.9, 0.52);
    this.playTone(420, 110, 0.24, 'sawtooth', 0.24);
  }

  public playTransform(): void {
    this.playNoiseBurst(0.22, 1800, 1.6, 0.38);
    this.playTone(330, 660, 0.18, 'triangle', 0.22);
    setTimeout(() => this.playTone(520, 880, 0.16, 'triangle', 0.2), 90);
  }

  public playPickup(): void {
    this.playTone(587, 880, 0.12, 'sine', 0.24);
    setTimeout(() => this.playTone(880, 1175, 0.14, 'sine', 0.2), 70);
  }

  public playCapture(): void {
    if (!this.unlocked) return;
    this.playTone(523, 659, 0.14, 'triangle', 0.26);
    setTimeout(() => this.playTone(659, 784, 0.16, 'triangle', 0.26), 110);
    setTimeout(() => this.playTone(784, 1046, 0.22, 'triangle', 0.28), 220);
  }
}

export const audio = new AudioManager();
