import { GameSettings, WeaponId } from '../types';

/**
 * Procedural Web Audio API electronic-rock synth BGM + crisp combat SFX.
 * Starts cleanly only after first user gesture (browser autoplay safe).
 */
export class AudioManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;

  private bgmTimer: number | null = null;
  private bgmStep = 0;
  private bgmPlaying = false;
  private intensityBoost = 0;
  private releaseLayerActive = false;

  private settings: GameSettings;

  constructor(settings: GameSettings) {
    this.settings = { ...settings };
  }

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.bgmGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.bgmGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this.applyVolumes();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  public updateSettings(settings: GameSettings): void {
    this.settings = { ...settings };
    this.applyVolumes();
  }

  private applyVolumes(): void {
    if (!this.ctx || !this.masterGain || !this.bgmGain || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(this.settings.muted ? 0 : 1, now, 0.02);
    this.bgmGain.gain.setTargetAtTime(this.settings.bgmVolume * 0.35, now, 0.03);
    this.sfxGain.gain.setTargetAtTime(this.settings.sfxVolume * 0.5, now, 0.02);
  }

  public startBGM(): void {
    this.unlock();
    if (this.bgmPlaying || !this.ctx) return;
    this.bgmPlaying = true;
    this.bgmStep = 0;
    // 138 BPM sixteenth-note electronic-rock sequencer
    const stepMs = (60 / 138 / 4) * 1000;
    this.bgmTimer = window.setInterval(() => this.tickBGM(), stepMs);
  }

  public stopBGM(): void {
    this.bgmPlaying = false;
    this.releaseLayerActive = false;
    if (this.bgmTimer !== null) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  public boostIntensity(): void {
    this.intensityBoost = 16;
  }

  public setReleaseLayer(active: boolean): void {
    this.releaseLayerActive = active;
  }

  private tickBGM(): void {
    if (!this.ctx || !this.bgmGain || this.ctx.state !== 'running' || this.settings.muted) return;
    const now = this.ctx.currentTime;
    const step = this.bgmStep % 32;
    this.bgmStep++;
    if (this.intensityBoost > 0) this.intensityBoost--;

    // Kick on 0, 4, 8, 12, 14, 16, 20, 24, 28
    if (step % 4 === 0 || step === 14 || step === 30) {
      this.synthKick(now);
    }
    // Snare on 4, 12, 20, 28
    if (step % 8 === 4) {
      this.synthSnare(now);
    }
    // Hi-hat on off-beats
    if (step % 2 === 1) {
      this.synthHat(now, step % 4 === 3 ? 0.14 : 0.07);
    }

    // Driving E-minor / cyber-rock synth bassline
    const bassNotes = [
      82.41, 82.41, 0, 82.41, 98.0, 0, 110.0, 98.0,
      82.41, 82.41, 0, 82.41, 123.47, 110.0, 98.0, 0,
      65.41, 65.41, 0, 65.41, 73.42, 0, 82.41, 73.42,
      73.42, 73.42, 98.0, 0, 110.0, 98.0, 92.5, 0,
    ];
    const bFreq = bassNotes[step];
    if (bFreq > 0) {
      this.synthBass(now, bFreq, 0.12);
    }

    // Arpeggio / lead synth
    const leadScale = [329.63, 392.0, 493.88, 587.33, 659.25, 587.33, 493.88, 392.0];
    if (step % 2 === 0 || this.intensityBoost > 0 || this.releaseLayerActive) {
      const note = leadScale[(step + Math.floor(this.bgmStep / 32)) % leadScale.length];
      const boosted = this.intensityBoost > 0 || this.releaseLayerActive;
      this.synthLead(now, note * (this.intensityBoost > 0 ? 1.5 : 1), 0.08, boosted ? 0.13 : 0.08);
    }

    // Dynamic Imagination Release harmonic shimmer layer (16th-note high octave pulse + power fifth)
    if (this.releaseLayerActive) {
      const shimmerScale = [659.25, 783.99, 987.77, 1174.66, 1318.51, 987.77, 783.99, 659.25];
      if (step % 2 === 1) {
        const sNote = shimmerScale[(step + Math.floor(this.bgmStep / 16)) % shimmerScale.length];
        this.synthReleasePad(now, sNote, 0.11, 0.09);
      }
      if (step % 8 === 0) {
        this.synthReleasePad(now, bFreq > 0 ? bFreq * 3 : 246.94, 0.28, 0.12);
      }
    }
  }

  private synthKick(t: number): void {
    if (!this.ctx || !this.bgmGain) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, t);
    osc.frequency.exponentialRampToValueAtTime(38, t + 0.11);
    g.gain.setValueAtTime(0.45, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    osc.connect(g).connect(this.bgmGain);
    osc.start(t);
    osc.stop(t + 0.13);
  }

  private synthSnare(t: number): void {
    if (!this.ctx || !this.bgmGain) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(210, t);
    osc.frequency.exponentialRampToValueAtTime(90, t + 0.09);
    g.gain.setValueAtTime(0.22, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    osc.connect(g).connect(this.bgmGain);
    osc.start(t);
    osc.stop(t + 0.11);
  }

  private synthHat(t: number, vol: number): void {
    if (!this.ctx || !this.bgmGain) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(6400 + Math.random() * 1400, t);
    g.gain.setValueAtTime(vol * 0.25, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.035);
    osc.connect(g).connect(this.bgmGain);
    osc.start(t);
    osc.stop(t + 0.04);
  }

  private synthBass(t: number, freq: number, dur: number): void {
    if (!this.ctx || !this.bgmGain) return;
    const osc = this.ctx.createOscillator();
    const filt = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, t);
    filt.type = 'lowpass';
    filt.frequency.setValueAtTime(520, t);
    filt.frequency.exponentialRampToValueAtTime(160, t + dur);
    g.gain.setValueAtTime(0.24, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(filt).connect(g).connect(this.bgmGain);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  private synthLead(t: number, freq: number, dur: number, vol: number): void {
    if (!this.ctx || !this.bgmGain) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g).connect(this.bgmGain);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  private synthReleasePad(t: number, freq: number, dur: number, vol: number): void {
    if (!this.ctx || !this.bgmGain) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g).connect(this.bgmGain);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  // ---- Combat SFX ----

  public playClick(): void {
    this.tone(720, 980, 0.06, 'sine', 0.16);
  }

  public playSwitch(): void {
    this.tone(420, 840, 0.1, 'triangle', 0.2);
  }

  public playDash(): void {
    this.tone(360, 120, 0.14, 'sawtooth', 0.16);
  }

  public playHit(isHeavy: boolean): void {
    if (isHeavy) {
      this.tone(180, 48, 0.18, 'sawtooth', 0.34);
      this.tone(520, 140, 0.1, 'square', 0.2);
    } else {
      this.tone(260, 90, 0.09, 'triangle', 0.22);
    }
  }

  public playReflect(): void {
    this.tone(880, 1760, 0.16, 'sine', 0.28);
    this.tone(1320, 1980, 0.12, 'triangle', 0.18);
  }

  public playParrySuccess(): void {
    this.tone(1046, 2093, 0.18, 'sine', 0.34);
    this.tone(1568, 2637, 0.14, 'triangle', 0.24);
    this.tone(523, 784, 0.1, 'square', 0.14);
  }

  public playParryFail(): void {
    this.tone(480, 140, 0.22, 'sawtooth', 0.22);
    this.tone(310, 95, 0.18, 'triangle', 0.18);
  }

  public playReleaseActivate(): void {
    this.boostIntensity();
    this.tone(330, 990, 0.28, 'sawtooth', 0.26);
    this.tone(495, 1320, 0.32, 'triangle', 0.24);
    this.tone(660, 1760, 0.26, 'sine', 0.2);
  }

  public playReleaseEnd(): void {
    this.tone(880, 330, 0.24, 'sine', 0.2);
    this.tone(660, 220, 0.22, 'triangle', 0.16);
  }

  public playSkill(weaponId: WeaponId): void {
    switch (weaponId) {
      case 'phone':
        this.tone(520, 1180, 0.18, 'square', 0.22);
        break;
      case 'umbrella':
        this.tone(440, 880, 0.2, 'sine', 0.24);
        break;
      case 'stopsign':
        this.tone(220, 110, 0.22, 'sawtooth', 0.3);
        break;
      case 'paintbrush':
        this.tone(380, 760, 0.18, 'triangle', 0.24);
        break;
      case 'railway':
        this.tone(587, 740, 0.24, 'sawtooth', 0.22);
        break;
      case 'enigma':
        this.tone(480, 960, 0.16, 'triangle', 0.22);
        this.tone(720, 360, 0.14, 'sine', 0.18);
        break;
      case 'eraser':
        this.tone(320, 140, 0.2, 'sine', 0.24);
        this.tone(640, 220, 0.16, 'triangle', 0.16);
        break;
      case 'handmirror':
        this.tone(780, 1560, 0.16, 'sine', 0.22);
        this.tone(1170, 1980, 0.12, 'triangle', 0.16);
        break;
      case 'mouse':
        this.tone(920, 1480, 0.08, 'square', 0.2);
        this.tone(1240, 1860, 0.08, 'square', 0.18);
        break;
      case 'laptop':
        this.tone(660, 1320, 0.09, 'square', 0.2);
        this.tone(990, 520, 0.12, 'sawtooth', 0.16);
        break;
      case 'glasses':
        this.tone(740, 1480, 0.08, 'sawtooth', 0.2);
        this.tone(1120, 440, 0.11, 'triangle', 0.18);
        break;
      case 'catheadband':
        this.playCatMeow(1.1);
        break;
      case 'flipbook':
        this.playAnimFlip();
        break;
      case 'headphones':
        this.playBassBoost();
        break;
      case 'blocks':
        this.playBlockPlace();
        break;
      case 'bowling':
        this.playBowlingRoll();
        break;
      case 'pocketwatch':
        this.playClockTick(0);
        break;
      case 'fishbowl':
        this.tone(420, 780, 0.14, 'sine', 0.18);
        this.tone(620, 1080, 0.12, 'sine', 0.14);
        break;
      case 'toolbox':
        this.playDemolitionSmash();
        break;
      case 'chemkit':
        this.playChemBubble();
        break;
      case 'toymousetrap':
        this.playMousetrapSnap();
        break;
      case 'redbutton':
        this.playSwitchClick();
        break;
      case 'slimejar':
        this.playSlimeSquish();
        break;
      case 'blankcards':
        this.playCardFlick();
        break;
      case 'deckcase':
        this.playDuelDraw();
        break;
      case 'kineticsneaker':
        this.playKineticKick();
        break;
      case 'drinkbottle':
        this.playDrinkFizz();
        break;
      case 'chalk':
        this.playChalkDraw();
        break;
      case 'flipphone':
        this.playRenMailSend();
        break;
      case 'stellarlantern':
        this.playLanternChime();
        break;
    }
  }

  public playLanternChime(): void {
    this.tone(523.25, 783.99, 0.12, 'sine', 0.18);
    this.tone(783.99, 1046.5, 0.18, 'triangle', 0.14);
  }

  public playLanternDoor(): void {
    this.tone(440, 659.25, 0.18, 'sine', 0.20);
    this.tone(659.25, 880, 0.24, 'triangle', 0.16);
  }

  public playLanternBreak(): void {
    this.tone(620, 220, 0.22, 'sawtooth', 0.18);
    this.tone(360, 140, 0.28, 'triangle', 0.16);
  }

  public playChalkDraw(): void {
    this.tone(720, 1280, 0.08, 'triangle', 0.16);
    this.tone(1140, 860, 0.09, 'sine', 0.12);
  }

  public playChalkEraser(): void {
    this.tone(240, 120, 0.16, 'sawtooth', 0.24);
    this.tone(420, 180, 0.14, 'triangle', 0.18);
  }

  public playRenMailSend(): void {
    this.tone(659.25, 987.77, 0.08, 'sine', 0.20);
    this.tone(987.77, 1318.5, 0.12, 'triangle', 0.18);
  }

  public playRenRingtone(): void {
    this.tone(783.99, 1046.5, 0.09, 'square', 0.16);
    this.tone(1046.5, 1318.5, 0.12, 'sine', 0.18);
  }

  public playRenCrosstalk(): void {
    this.tone(520, 920, 0.10, 'sawtooth', 0.18);
    this.tone(880, 340, 0.14, 'square', 0.16);
  }

  public playDrinkFizz(): void {
    this.tone(420, 1080, 0.10, 'sine', 0.20);
    this.tone(760, 1520, 0.08, 'triangle', 0.14);
  }

  public playKineticKick(): void {
    this.tone(180, 740, 0.09, 'sawtooth', 0.22);
    this.tone(620, 1280, 0.07, 'triangle', 0.16);
  }

  public playCardFlick(): void {
    this.tone(860, 1420, 0.06, 'triangle', 0.18);
    this.tone(540, 960, 0.08, 'sine', 0.12);
  }

  public playDuelDraw(): void {
    this.tone(520, 1180, 0.09, 'sawtooth', 0.16);
    this.tone(780, 1560, 0.08, 'triangle', 0.15);
  }

  public playMousetrapSnap(): void {
    this.tone(920, 260, 0.08, 'square', 0.22);
    this.tone(420, 140, 0.10, 'triangle', 0.16);
  }

  public playSwitchClick(): void {
    this.tone(680, 1180, 0.07, 'square', 0.2);
    this.tone(1040, 760, 0.09, 'triangle', 0.15);
  }

  public playSlimeSquish(): void {
    this.tone(240, 560, 0.13, 'sine', 0.22);
    this.tone(480, 290, 0.11, 'triangle', 0.16);
  }

  public playChemBubble(): void {
    this.tone(360, 880, 0.14, 'sine', 0.2);
    this.tone(540, 1240, 0.12, 'triangle', 0.16);
  }

  public playDemolitionSmash(): void {
    this.tone(160, 52, 0.24, 'sawtooth', 0.3);
    this.tone(280, 95, 0.16, 'square', 0.2);
  }

  public playScrapGain(): void {
    this.tone(460, 740, 0.08, 'triangle', 0.16);
    this.tone(720, 1020, 0.07, 'sine', 0.12);
  }

  public playBowlingRoll(): void {
    this.tone(125, 72, 0.24, 'triangle', 0.24);
    this.tone(190, 95, 0.16, 'sine', 0.16);
  }

  public playPinCrash(count = 1): void {
    const mult = Math.min(1.6, 1 + count * 0.08);
    this.tone(520 * mult, 220, 0.12, 'triangle', 0.24);
    this.tone(860 * mult, 340, 0.09, 'square', 0.16);
    this.tone(1240, 520, 0.07, 'sine', 0.14);
  }

  public playStrikeFanfare(isTurkey = false): void {
    this.boostIntensity();
    this.tone(523.25, 659.25, 0.14, 'triangle', 0.26);
    this.tone(659.25, 783.99, 0.18, 'triangle', 0.24);
    this.tone(783.99, isTurkey ? 1567.98 : 1046.5, 0.28, 'sine', 0.28);
  }

  public playClockTick(handStep = 0): void {
    const base = handStep === 0 ? 320 : handStep === 1 ? 560 : 940;
    this.tone(base, base * 1.45, 0.055, 'square', 0.16);
    this.tone(base * 2, base * 0.8, 0.05, 'triangle', 0.12);
  }

  public playTimeStop(): void {
    this.tone(640, 72, 0.34, 'sawtooth', 0.3);
    this.tone(320, 48, 0.38, 'sine', 0.28);
  }

  public playRewind(): void {
    this.tone(240, 960, 0.18, 'triangle', 0.24);
    this.tone(360, 1440, 0.22, 'sine', 0.2);
  }

  public playMidnightBell(): void {
    this.boostIntensity();
    this.tone(440, 438, 0.45, 'sine', 0.32);
    this.tone(880, 876, 0.38, 'triangle', 0.22);
    this.tone(1320, 1310, 0.26, 'sine', 0.16);
  }

  public playAnimFlip(): void {
    this.tone(480, 1180, 0.08, 'triangle', 0.22);
    this.tone(760, 1460, 0.09, 'square', 0.14);
  }

  public playAnimWord(): void {
    this.tone(240, 620, 0.09, 'sawtooth', 0.22);
    this.tone(520, 180, 0.11, 'square', 0.16);
  }

  public playMusicNote(rating: 'PERFECT' | 'GOOD' | 'NORMAL'): void {
    if (rating === 'PERFECT') {
      this.tone(587.33, 1174.66, 0.12, 'triangle', 0.26);
      this.tone(880, 1760, 0.14, 'sine', 0.22);
    } else if (rating === 'GOOD') {
      this.tone(523.25, 783.99, 0.11, 'triangle', 0.22);
    } else {
      this.tone(392.0, 493.88, 0.09, 'sine', 0.17);
    }
  }

  public playBassBoost(): void {
    this.tone(130, 42, 0.26, 'sawtooth', 0.34);
    this.tone(260, 75, 0.2, 'triangle', 0.24);
  }

  public playBpmSwitch(bpm: number): void {
    const f = bpm === 180 ? 880 : bpm === 90 ? 330 : 550;
    this.tone(f * 0.75, f, 0.12, 'square', 0.2);
    this.tone(f, f * 1.25, 0.12, 'triangle', 0.16);
  }

  public playBlockPlace(): void {
    this.tone(340, 520, 0.07, 'square', 0.22);
    this.tone(520, 680, 0.06, 'triangle', 0.18);
  }

  public playBlockBuild(): void {
    this.tone(260, 520, 0.12, 'square', 0.24);
    this.tone(520, 780, 0.14, 'triangle', 0.22);
    this.tone(780, 1040, 0.16, 'sine', 0.2);
  }

  public playCatMeow(pitch = 1.0): void {
    const p = Math.max(0.65, Math.min(1.6, pitch));
    this.tone(620 * p, 980 * p, 0.11, 'sine', 0.22);
    this.tone(940 * p, 540 * p, 0.16, 'triangle', 0.18);
  }

  public playCatPurr(): void {
    this.tone(92, 78, 0.28, 'sine', 0.22);
    this.tone(138, 118, 0.24, 'triangle', 0.15);
    this.tone(520, 680, 0.14, 'sine', 0.12);
  }

  public playCatScratch(step = 0): void {
    const base = 420 + step * 110;
    this.tone(base, base * 1.9, 0.065, 'sawtooth', 0.16);
    this.tone(base * 1.4, base * 0.55, 0.07, 'triangle', 0.14);
  }

  public playPitchSlash(pitchMult: number): void {
    const mult = Math.max(0.8, Math.min(2.2, pitchMult));
    this.tone(360 * mult, 780 * mult, 0.075 / Math.sqrt(mult), 'sawtooth', 0.18);
    this.tone(540 * mult, 220 * mult, 0.06 / Math.sqrt(mult), 'triangle', 0.14);
  }

  public playUploadSfx(): void {
    this.boostIntensity();
    this.tone(523.25, 1046.5, 0.14, 'triangle', 0.22);
    this.tone(783.99, 1567.98, 0.22, 'sine', 0.22);
  }

  public playGameStart(): void {
    this.boostIntensity();
    this.tone(523.25, 523.25, 0.09, 'square', 0.22);
    this.tone(659.25, 783.99, 0.16, 'square', 0.22);
    this.tone(1046.5, 1318.5, 0.26, 'triangle', 0.24);
  }

  public playGameOver(): void {
    this.tone(440, 220, 0.22, 'square', 0.2);
    this.tone(330, 146.8, 0.34, 'sawtooth', 0.18);
  }

  public playUpdateToast(): void {
    this.tone(587.33, 880, 0.11, 'sine', 0.2);
    this.tone(880, 1174.66, 0.16, 'triangle', 0.18);
  }

  public playUlt(): void {
    this.boostIntensity();
    this.tone(220, 880, 0.45, 'sawtooth', 0.34);
    this.tone(440, 1320, 0.38, 'square', 0.22);
  }

  public playKO(): void {
    this.tone(320, 62, 0.36, 'sawtooth', 0.36);
    this.tone(640, 960, 0.22, 'triangle', 0.2);
  }

  public playPickup(): void {
    this.tone(587, 1174, 0.16, 'sine', 0.24);
  }

  public playResonanceStart(): void {
    this.tone(440, 880, 0.18, 'square', 0.22);
    this.tone(554, 1108, 0.26, 'sawtooth', 0.18);
    this.tone(659, 1318, 0.34, 'triangle', 0.24);
  }

  public playResonanceEdit(): void {
    this.tone(740, 1280, 0.1, 'triangle', 0.16);
  }

  private tone(startHz: number, endHz: number, dur: number, type: OscillatorType, vol: number): void {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running' || this.settings.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startHz, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endHz), now + dur);
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g).connect(this.sfxGain);
    osc.start(tOrNow(now));
    osc.stop(now + dur + 0.02);
  }
}

function tOrNow(now: number): number {
  return now;
}
