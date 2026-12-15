"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SoundEngine = void 0;
class SoundEngine {
    ctx = null;
    bgmEl = null;
    bgmVolume = 0.4;
    sfxVolume = 0.7;
    muted = false;
    unlocked = false;
    unlock() {
        if (this.unlocked) {
            if (this.ctx && this.ctx.state === 'suspended') {
                this.ctx.resume().catch(() => { });
            }
            if (this.bgmEl && this.bgmEl.paused && !this.muted && this.bgmVolume > 0.01) {
                this.bgmEl.play().catch(() => { });
            }
            return;
        }
        this.unlocked = true;
        try {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (AC) {
                this.ctx = new AC();
                if (this.ctx.state === 'suspended')
                    this.ctx.resume().catch(() => { });
            }
        }
        catch {
            this.ctx = null;
        }
        try {
            this.bgmEl = new Audio('assets/audio/bgm_battle.mp3');
            this.bgmEl.loop = true;
            this.bgmEl.volume = this.muted ? 0 : this.bgmVolume;
            this.bgmEl.play().catch(() => { });
        }
        catch {
            this.bgmEl = null;
        }
    }
    setVolumes(bgm, sfx, muted) {
        this.bgmVolume = Math.max(0, Math.min(1, bgm));
        this.sfxVolume = Math.max(0, Math.min(1, sfx));
        this.muted = muted;
        if (this.bgmEl) {
            this.bgmEl.volume = this.muted ? 0 : this.bgmVolume;
            if (!this.muted && this.bgmVolume > 0.01 && this.unlocked && this.bgmEl.paused) {
                this.bgmEl.play().catch(() => { });
            }
            else if (this.muted || this.bgmVolume <= 0.01) {
                this.bgmEl.pause();
            }
        }
    }
    play(kind, weapon) {
        if (this.muted || this.sfxVolume <= 0.01 || !this.ctx || this.ctx.state !== 'running')
            return;
        const now = this.ctx.currentTime;
        const vol = this.sfxVolume * 0.28;
        switch (kind) {
            case 'ui_click':
                this.tone(now, 'triangle', 680, 960, 0.07, vol * 0.6);
                break;
            case 'attack':
                this.playWeaponAttack(now, weapon || 'dragon', vol);
                break;
            case 'hit':
                this.tone(now, 'sawtooth', 190, 72, 0.09, vol * 0.9);
                this.noise(now, 0.06, vol * 0.55, 900);
                break;
            case 'special':
                this.tone(now, 'triangle', 420, 860, 0.16, vol * 0.85);
                this.tone(now + 0.05, 'sine', 640, 1080, 0.14, vol * 0.6);
                break;
            case 'super':
                this.tone(now, 'sawtooth', 150, 480, 0.32, vol * 1.15);
                this.tone(now + 0.04, 'triangle', 320, 740, 0.28, vol * 0.95);
                this.noise(now, 0.24, vol * 0.7, 650);
                break;
            case 'release':
                // Epic mythic awakening chord
                this.tone(now, 'sawtooth', 130.8, 261.6, 0.55, vol * 1.1);
                this.tone(now + 0.05, 'triangle', 196.0, 392.0, 0.55, vol * 0.9);
                this.tone(now + 0.1, 'sine', 261.6, 523.3, 0.6, vol * 0.85);
                this.noise(now, 0.35, vol * 0.5, 1200);
                break;
            case 'ko':
                this.tone(now, 'sawtooth', 260, 58, 0.36, vol * 1.1);
                this.noise(now, 0.26, vol * 0.8, 450);
                break;
            case 'pickup':
                this.tone(now, 'sine', 587, 880, 0.11, vol * 0.7);
                this.tone(now + 0.07, 'sine', 880, 1318, 0.14, vol * 0.65);
                break;
            case 'goal':
                this.tone(now, 'triangle', 523.2, 523.2, 0.16, vol);
                this.tone(now + 0.12, 'triangle', 659.2, 659.2, 0.16, vol);
                this.tone(now + 0.24, 'triangle', 784.0, 1046.5, 0.35, vol * 1.1);
                break;
            case 'wall_break':
                this.tone(now, 'square', 110, 40, 0.24, vol * 1.0);
                this.noise(now, 0.22, vol * 0.9, 500);
                break;
            case 'petrify':
                this.tone(now, 'square', 340, 140, 0.2, vol * 0.8);
                break;
            case 'heal':
                this.tone(now, 'sine', 440, 660, 0.2, vol * 0.65);
                break;
        }
    }
    playWeaponAttack(now, weapon, vol) {
        switch (weapon) {
            case 'dragon':
                this.tone(now, 'sawtooth', 210, 85, 0.17, vol * 0.95);
                this.noise(now, 0.12, vol * 0.5, 700);
                break;
            case 'phoenix':
                this.tone(now, 'triangle', 520, 880, 0.1, vol * 0.7);
                this.noise(now, 0.08, vol * 0.35, 1800);
                break;
            case 'ninetails':
                this.tone(now, 'sine', 780, 1240, 0.14, vol * 0.65);
                break;
            case 'kraken':
                this.tone(now, 'sawtooth', 160, 95, 0.18, vol * 0.85);
                this.noise(now, 0.11, vol * 0.45, 500);
                break;
            case 'cerberus':
                this.tone(now, 'square', 240, 90, 0.08, vol * 0.8);
                break;
            case 'medusa':
                this.tone(now, 'triangle', 640, 320, 0.11, vol * 0.75);
                break;
            case 'thunderbird':
                this.tone(now, 'sawtooth', 920, 340, 0.11, vol * 0.75);
                this.noise(now, 0.08, vol * 0.45, 2400);
                break;
            case 'leviathan':
                this.tone(now, 'sine', 300, 140, 0.18, vol * 0.8);
                this.noise(now, 0.15, vol * 0.45, 1100);
                break;
            case 'clock_1999':
                this.tone(now, 'triangle', 440, 220, 0.16, vol * 0.85);
                this.tone(now + 0.04, 'sine', 880, 660, 0.14, vol * 0.65);
                break;
            case 'white_eyes':
                this.tone(now, 'sawtooth', 320, 95, 0.13, vol * 0.85);
                this.noise(now, 0.1, vol * 0.55, 1500);
                break;
            case 'observer_zero':
                this.tone(now, 'sine', 980, 420, 0.12, vol * 0.75);
                break;
            case 'no_exit':
                this.tone(now, 'square', 280, 520, 0.18, vol * 0.65);
                this.noise(now, 0.12, vol * 0.4, 900);
                break;
            case 'dead_frequency':
                this.tone(now, 'sawtooth', 620, 180, 0.14, vol * 0.75);
                this.noise(now, 0.13, vol * 0.6, 2200);
                break;
            case 'red_room':
                this.tone(now, 'square', 520, 740, 0.08, vol * 0.65);
                this.tone(now + 0.05, 'triangle', 380, 290, 0.09, vol * 0.55);
                break;
            case 'moai':
                // Heavy resonant stone 'ゴンッ' impact
                this.tone(now, 'sine', 135, 48, 0.24, vol * 1.25);
                this.tone(now, 'triangle', 190, 62, 0.18, vol * 0.9);
                this.noise(now, 0.12, vol * 0.7, 360);
                break;
        }
    }
    tone(start, type, f0, f1, dur, gainVal) {
        if (!this.ctx)
            return;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(f0, start);
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), start + dur);
        g.gain.setValueAtTime(gainVal, start);
        g.gain.exponentialRampToValueAtTime(0.0008, start + dur);
        osc.connect(g);
        g.connect(this.ctx.destination);
        osc.start(start);
        osc.stop(start + dur + 0.01);
    }
    noise(start, dur, gainVal, filterHz) {
        if (!this.ctx)
            return;
        const sampleRate = this.ctx.sampleRate;
        const len = Math.max(1, Math.floor(sampleRate * dur));
        const buf = this.ctx.createBuffer(1, len, sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
            data[i] = (Math.random() * 2 - 1) * (1 - i / len);
        }
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const flt = this.ctx.createBiquadFilter();
        flt.type = 'lowpass';
        flt.frequency.setValueAtTime(filterHz, start);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(gainVal, start);
        g.gain.exponentialRampToValueAtTime(0.0008, start + dur);
        src.connect(flt);
        flt.connect(g);
        g.connect(this.ctx.destination);
        src.start(start);
    }
}
exports.SoundEngine = SoundEngine;
