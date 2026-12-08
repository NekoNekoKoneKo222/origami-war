import type { GameSettings } from './types';

export type SfxName =
  | 'hit_light'
  | 'hit_heavy'
  | 'jump'
  | 'special'
  | 'shield'
  | 'ko'
  | 'click'
  | 'dash';

export class AudioManager {
  private ctx: AudioContext | null = null;
  private bgmGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private bgmBuffer: AudioBuffer | null = null;
  private bgmSource: AudioBufferSourceNode | null = null;
  private sfxBuffers = new Map<SfxName, AudioBuffer>();
  private unlocked = false;
  private loadingStarted = false;
  private bgmVolume = 0.45;
  private sfxVolume = 0.75;
  private bgmWantPlay = false;

  constructor(settings: GameSettings) {
    this.bgmVolume = settings.bgmVolume;
    this.sfxVolume = settings.sfxVolume;
  }

  public initOnGesture(): void {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = this.bgmVolume;
      this.bgmGain.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxVolume;
      this.sfxGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.unlocked = true;

    if (!this.loadingStarted) {
      this.loadingStarted = true;
      void this.preloadAll();
    } else if (this.bgmWantPlay && this.bgmBuffer && !this.bgmSource) {
      this.playBgmBuffer();
    }
  }

  private async loadBuffer(url: string): Promise<AudioBuffer | null> {
    if (!this.ctx) return null;
    try {
      const res = await fetch(url);
      if (!res.ok) return null;
      const arr = await res.arrayBuffer();
      return await this.ctx.decodeAudioData(arr);
    } catch {
      return null;
    }
  }

  private async preloadAll(): Promise<void> {
    const names: SfxName[] = [
      'hit_light',
      'hit_heavy',
      'jump',
      'special',
      'shield',
      'ko',
      'click',
      'dash',
    ];
    const [bgmBuf, ...sfxBufs] = await Promise.all([
      this.loadBuffer('assets/audio/bgm_battle.mp3'),
      ...names.map((n) => this.loadBuffer(`assets/audio/sfx_${n}.wav`)),
    ]);

    if (bgmBuf) {
      this.bgmBuffer = bgmBuf;
      if (this.bgmWantPlay && !this.bgmSource) {
        this.playBgmBuffer();
      }
    }
    names.forEach((n, idx) => {
      const buf = sfxBufs[idx];
      if (buf) this.sfxBuffers.set(n, buf);
    });
  }

  private playBgmBuffer(): void {
    if (!this.ctx || !this.bgmGain || !this.bgmBuffer) return;
    this.stopBgmSourceOnly();
    const src = this.ctx.createBufferSource();
    src.buffer = this.bgmBuffer;
    src.loop = true;
    src.connect(this.bgmGain);
    src.start(0);
    this.bgmSource = src;
  }

  private stopBgmSourceOnly(): void {
    if (this.bgmSource) {
      try {
        this.bgmSource.stop();
        this.bgmSource.disconnect();
      } catch {
        // ignore
      }
      this.bgmSource = null;
    }
  }

  public applySettings(settings: GameSettings): void {
    this.bgmVolume = settings.bgmVolume;
    this.sfxVolume = settings.sfxVolume;
    if (this.bgmGain) this.bgmGain.gain.value = this.bgmVolume;
    if (this.sfxGain) this.sfxGain.gain.value = this.sfxVolume;
  }

  public startBgm(): void {
    this.bgmWantPlay = true;
    if (!this.unlocked) return;
    if (this.bgmBuffer && !this.bgmSource) {
      this.playBgmBuffer();
    }
  }

  public stopBgm(): void {
    this.bgmWantPlay = false;
    this.stopBgmSourceOnly();
  }

  public playSfx(name: SfxName, rate = 1.0): void {
    if (!this.unlocked || !this.ctx || !this.sfxGain || this.sfxVolume <= 0.01) return;
    const buf = this.sfxBuffers.get(name);
    if (!buf) return;
    try {
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = Math.max(0.6, Math.min(1.6, rate));
      src.connect(this.sfxGain);
      src.start(0);
    } catch {
      // ignore
    }
  }
}
