/**
 * Zero-dependency Web Audio API synthesizer for arcade sound effects.
 * Generates crisp retro tones without external audio file requests.
 */

import { loadSoundMuted, saveSoundMuted } from './storage.js';

export class AudioManager {
  constructor() {
    this.muted = loadSoundMuted();
    this.ctx = null;
  }

  /** Lazily initializes and resumes the AudioContext after a user gesture. */
  ensureContext() {
    if (this.muted) return null;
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

  isMuted() {
    return this.muted;
  }

  toggleMute() {
    this.muted = !this.muted;
    saveSoundMuted(this.muted);
    if (!this.muted) {
      this.playClick();
    }
    return this.muted;
  }

  playTone(freq, duration = 0.08, type = 'triangle', volume = 0.09, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const startTime = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.01);
  }

  playClick() {
    this.playTone(540, 0.05, 'sine', 0.06);
  }

  playEat() {
    this.playTone(587.33, 0.07, 'triangle', 0.09, 0);
    this.playTone(880, 0.09, 'triangle', 0.08, 0.05);
  }

  playBonus() {
    this.playTone(659.25, 0.07, 'sine', 0.09, 0);
    this.playTone(987.77, 0.08, 'sine', 0.09, 0.06);
    this.playTone(1318.5, 0.12, 'triangle', 0.1, 0.12);
  }

  playPause() {
    this.playTone(440, 0.07, 'sine', 0.06, 0);
    this.playTone(330, 0.09, 'sine', 0.06, 0.06);
  }

  playResume() {
    this.playTone(330, 0.07, 'sine', 0.06, 0);
    this.playTone(523.25, 0.09, 'sine', 0.07, 0.06);
  }

  playNewBest() {
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      this.playTone(freq, 0.13, 'triangle', 0.09, idx * 0.07);
    });
  }

  playGameOver() {
    this.playTone(260, 0.16, 'sawtooth', 0.08, 0);
    this.playTone(196, 0.18, 'sawtooth', 0.08, 0.12);
    this.playTone(130.8, 0.28, 'sawtooth', 0.08, 0.25);
  }
}
