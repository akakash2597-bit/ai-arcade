/**
 * AI Arcade — Zero-Dependency Web Audio Synth & Ambient Music Engine
 */

import { getSettings, saveSettings } from './storage.js';

class SoundEngine {
  constructor() {
    const settings = getSettings();
    this.enabled = settings.soundEnabled;
    this.musicEnabled = settings.musicEnabled;
    this.ctx = null;
    this.musicInterval = null;
    this.chordStep = 0;
  }

  isEnabled() {
    return this.enabled;
  }

  isMusicEnabled() {
    return this.musicEnabled;
  }

  toggle() {
    this.enabled = !this.enabled;
    saveSettings({ soundEnabled: this.enabled });
    if (this.enabled) {
      this.playTone(580, 0.06, 'sine', 0.08);
    }
    return this.enabled;
  }

  setEnabled(val) {
    this.enabled = Boolean(val);
    saveSettings({ soundEnabled: this.enabled });
  }

  setMusicEnabled(val) {
    this.musicEnabled = Boolean(val);
    saveSettings({ musicEnabled: this.musicEnabled });
    if (this.musicEnabled) {
      this.startMusic();
    } else {
      this.stopMusic();
    }
  }

  ensureContext(force = false) {
    if (!this.enabled && !force) return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone(freq, duration = 0.09, type = 'triangle', volume = 0.1) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  startMusic() {
    if (this.musicInterval || !this.musicEnabled) return;
    const chords = [
      [130.81, 196.0, 246.94],
      [110.0, 164.81, 220.0],
      [146.83, 220.0, 261.63],
      [123.47, 196.0, 246.94]
    ];

    const playPad = () => {
      if (!this.musicEnabled) return;
      const ctx = this.ensureContext(true);
      if (!ctx) return;
      const notes = chords[this.chordStep % chords.length];
      this.chordStep += 1;
      const now = ctx.currentTime;
      notes.forEach((freq) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.018, now + 0.5);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 2.5);
      });
    };

    playPad();
    this.musicInterval = setInterval(playPad, 2500);
  }

  stopMusic() {
    if (this.musicInterval) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
  }

  click() {
    this.playTone(520, 0.05, 'sine', 0.06);
  }

  score() {
    this.playTone(660, 0.08, 'triangle', 0.09);
    setTimeout(() => this.playTone(880, 0.1, 'triangle', 0.08), 55);
  }

  hit() {
    this.playTone(320, 0.06, 'square', 0.05);
  }

  win() {
    [523, 659, 784, 1046].forEach((freq, i) => {
      setTimeout(() => this.playTone(freq, 0.14, 'triangle', 0.09), i * 80);
    });
  }

  achievement() {
    [587, 740, 880, 1175].forEach((freq, i) => {
      setTimeout(() => this.playTone(freq, 0.16, 'sine', 0.09), i * 75);
    });
  }

  gameOver() {
    this.playTone(240, 0.18, 'sawtooth', 0.07);
    setTimeout(() => this.playTone(160, 0.25, 'sawtooth', 0.07), 130);
  }
}

export const sound = new SoundEngine();
