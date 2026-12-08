type SfxKey =
  | 'jump'
  | 'dash'
  | 'coin'
  | 'checkpoint'
  | 'violation'
  | 'bounce'
  | 'warp'
  | 'goal'
  | 'click';

const SFX_PATHS: Record<SfxKey, string> = {
  jump: 'assets/audio/sfx_jump.wav',
  dash: 'assets/audio/sfx_dash.wav',
  coin: 'assets/audio/sfx_coin.wav',
  checkpoint: 'assets/audio/sfx_checkpoint.wav',
  violation: 'assets/audio/sfx_violation.wav',
  bounce: 'assets/audio/sfx_bounce.wav',
  warp: 'assets/audio/sfx_warp.wav',
  goal: 'assets/audio/sfx_goal.wav',
  click: 'assets/audio/sfx_click.wav',
};

export class SoundManager {
  private ctx: AudioContext | null = null;
  private buffers = new Map<SfxKey, AudioBuffer>();
  private bgmEl: HTMLAudioElement | null = null;
  private unlocked = false;
  public muted = false;

  public unlock(): void {
    if (this.unlocked) return;
    this.unlocked = true;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        this.preloadSfx();
      }
      this.bgmEl = new Audio('assets/audio/bgm_lab.mp3');
      this.bgmEl.loop = true;
      this.bgmEl.volume = 0.28;
      if (!this.muted) {
        this.bgmEl.play().catch(() => {});
      }
    } catch {
      // AudioContext unavailable in headless environments
    }
  }

  private async preloadSfx(): Promise<void> {
    if (!this.ctx) return;
    for (const [key, url] of Object.entries(SFX_PATHS) as Array<[SfxKey, string]>) {
      try {
        const res = await fetch(url);
        if (!res.ok) continue;
        const arr = await res.arrayBuffer();
        const buf = await this.ctx.decodeAudioData(arr);
        this.buffers.set(key, buf);
      } catch {
        // Ignore fetch/decode failures
      }
    }
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (this.bgmEl) {
      if (mute) {
        this.bgmEl.pause();
      } else if (this.unlocked) {
        this.bgmEl.play().catch(() => {});
      }
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public play(key: SfxKey, volume = 0.55): void {
    if (this.muted || !this.ctx) return;
    const buf = this.buffers.get(key);
    if (!buf) return;
    try {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const gain = this.ctx.createGain();
      gain.gain.value = volume;
      src.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(0);
    } catch {
      // Ignore playback errors
    }
  }
}

export const soundManager = new SoundManager();
