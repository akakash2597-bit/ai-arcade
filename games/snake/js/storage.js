/**
 * Safe localStorage wrapper for persisting high score and sound preferences.
 * Gracefully handles private browsing or restricted storage environments.
 */

import { CONFIG } from './config.js';

export function loadHighScore() {
  try {
    const raw = window.localStorage.getItem(CONFIG.STORAGE_KEYS.HIGH_SCORE);
    const parsed = Number.parseInt(raw || '0', 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

export function saveHighScore(score) {
  try {
    window.localStorage.setItem(CONFIG.STORAGE_KEYS.HIGH_SCORE, String(Math.max(0, Math.floor(score))));
  } catch {
    // Ignore quota or storage security exceptions
  }
}

export function loadSoundMuted() {
  try {
    return window.localStorage.getItem(CONFIG.STORAGE_KEYS.SOUND_MUTED) === 'true';
  } catch {
    return false;
  }
}

export function saveSoundMuted(muted) {
  try {
    window.localStorage.setItem(CONFIG.STORAGE_KEYS.SOUND_MUTED, String(Boolean(muted)));
  } catch {
    // Ignore storage failures
  }
}
