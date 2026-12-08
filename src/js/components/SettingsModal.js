/**
 * AI Arcade — Platform Settings Modal (Theme, Music, Sound, Animations, Language)
 */

import { getSettings, saveSettings } from '../utils/storage.js';
import { SUPPORTED_LANGUAGES, t } from '../utils/i18n.js';
import { escapeHtml } from '../utils/dom.js';

export class SettingsModal {
  constructor({ dialogEl, onApplySettings }) {
    this.dialogEl = dialogEl;
    this.onApplySettings = onApplySettings;

    this.dialogEl.addEventListener('click', (e) => {
      if (e.target === this.dialogEl) this.close();
    });
  }

  open() {
    this.render();
    if (!this.dialogEl.open) {
      this.dialogEl.showModal();
    }
  }

  close() {
    if (this.dialogEl.open) {
      this.dialogEl.close();
    }
  }

  render() {
    const s = getSettings();

    this.dialogEl.innerHTML = `
      <header class="stage-header">
        <h2 class="stage-title">⚙ ${escapeHtml(t('settings_title'))}</h2>
        <button type="button" class="btn btn--primary btn--sm" id="settings-close-btn">Done</button>
      </header>

      <div class="settings-body">
        <div class="setting-row">
          <div>
            <strong>Theme</strong>
            <div class="trending-meta">Dark glassmorphism accent palette</div>
          </div>
          <select id="setting-theme" class="glass-input" aria-label="Theme">
            <option value="cyber" ${s.theme === 'cyber' ? 'selected' : ''}>Cyber Dark</option>
            <option value="violet" ${s.theme === 'violet' ? 'selected' : ''}>Midnight Violet</option>
            <option value="emerald" ${s.theme === 'emerald' ? 'selected' : ''}>Emerald Matrix</option>
          </select>
        </div>

        <div class="setting-row">
          <div>
            <strong>Ambient Music</strong>
            <div class="trending-meta">Generative Web Audio synth pad</div>
          </div>
          <button type="button" class="filter-chip" id="setting-music" aria-pressed="${s.musicEnabled}">
            ${s.musicEnabled ? 'On' : 'Off'}
          </button>
        </div>

        <div class="setting-row">
          <div>
            <strong>Sound Effects</strong>
            <div class="trending-meta">Arcade UI &amp; game SFX</div>
          </div>
          <button type="button" class="filter-chip" id="setting-sound" aria-pressed="${s.soundEnabled}">
            ${s.soundEnabled ? 'On' : 'Off'}
          </button>
        </div>

        <div class="setting-row">
          <div>
            <strong>Animations</strong>
            <div class="trending-meta">Smooth motion &amp; background drift</div>
          </div>
          <select id="setting-animations" class="glass-input" aria-label="Animations">
            <option value="smooth" ${s.animations === 'smooth' ? 'selected' : ''}>Smooth</option>
            <option value="reduced" ${s.animations === 'reduced' ? 'selected' : ''}>Reduced</option>
          </select>
        </div>

        <div class="setting-row">
          <div>
            <strong>Language</strong>
            <div class="trending-meta">Instant localization</div>
          </div>
          <select id="setting-language" class="glass-input" aria-label="Language">
            ${SUPPORTED_LANGUAGES.map((lang) => `
              <option value="${lang.id}" ${s.language === lang.id ? 'selected' : ''}>${escapeHtml(lang.label)}</option>
            `).join('')}
          </select>
        </div>
      </div>
    `;

    this.dialogEl.querySelector('#settings-close-btn').addEventListener('click', () => this.close());

    this.dialogEl.querySelector('#setting-theme').addEventListener('change', (e) => {
      const updated = saveSettings({ theme: e.target.value });
      this.onApplySettings?.(updated);
    });

    this.dialogEl.querySelector('#setting-animations').addEventListener('change', (e) => {
      const updated = saveSettings({ animations: e.target.value });
      this.onApplySettings?.(updated);
    });

    this.dialogEl.querySelector('#setting-language').addEventListener('change', (e) => {
      const updated = saveSettings({ language: e.target.value });
      this.onApplySettings?.(updated);
      this.render();
    });

    this.dialogEl.querySelector('#setting-music').addEventListener('click', () => {
      const cur = getSettings();
      const updated = saveSettings({ musicEnabled: !cur.musicEnabled });
      this.onApplySettings?.(updated);
      this.render();
    });

    this.dialogEl.querySelector('#setting-sound').addEventListener('click', () => {
      const cur = getSettings();
      const updated = saveSettings({ soundEnabled: !cur.soundEnabled });
      this.onApplySettings?.(updated);
      this.render();
    });
  }
}
