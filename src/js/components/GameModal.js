/**
 * AI Arcade — Instant Zero-Reload Game Stage Dialog
 * Includes Pause Menu, Difficulty, Game Timer, Statistics, Auto-Save/Resume,
 * Completion / Victory Screen, and game_complete analytics.
 */

import { escapeHtml, formatDuration, formatRelativeTime, showToast } from '../utils/dom.js';
import {
  addPlaySeconds,
  addPlayerXp,
  clearAutoSave,
  getAutoSave,
  getGameHistory,
  getGameStats,
  getHighScore,
  getSettings,
  isFavorite,
  recordGameHistory,
  saveAutoSave,
  saveHighScore,
  saveSettings
} from '../utils/storage.js';
import { evaluateAchievements } from '../utils/achievementEngine.js';
import { trackEvent } from '../utils/analytics.js';
import { sound } from '../utils/sound.js';
import { renderVictoryOverlay } from './VictoryScreen.js';

export class GameStage {
  constructor({ dialogEl, rootEl, gameLoaders, getRandomGame, onScoreUpdated, onOpenSettings, onToggleFavorite, onLaunchGame, onClose }) {
    this.dialogEl = dialogEl;
    this.rootEl = rootEl;
    this.gameLoaders = gameLoaders;
    this.getRandomGame = getRandomGame;
    this.onScoreUpdated = onScoreUpdated;
    this.onOpenSettings = onOpenSettings;
    this.onToggleFavorite = onToggleFavorite;
    this.onLaunchGame = onLaunchGame;
    this.onClose = onClose;

    this.activeController = null;
    this.currentGame = null;
    this.currentScore = 0;
    this.elapsedSeconds = 0;
    this.paused = false;
    this.completed = false;
    this.isNewBestRun = false;
    this.difficulty = getSettings().defaultDifficulty || 'Normal';
    this.timerInterval = null;
    this.autosaveInterval = null;
    this.sessionLogged = false;
    this.runUnlockedAchievements = [];

    this.dialogEl.addEventListener('close', () => {
      this.finalizeAndTeardown();
      this.onClose?.();
    });

    this.dialogEl.addEventListener('click', (event) => {
      if (event.target === this.dialogEl) {
        this.close();
      }
    });
  }

  open(game) {
    if (!game) return;
    this.finalizeAndTeardown();

    this.currentGame = game;
    this.currentScore = 0;
    this.elapsedSeconds = 0;
    this.paused = false;
    this.completed = false;
    this.isNewBestRun = false;
    this.sessionLogged = false;
    this.runUnlockedAchievements = [];

    const saved = getAutoSave(game.id);
    if (saved?.difficulty) {
      this.difficulty = saved.difficulty;
    }

    const best = getHighScore(game.id);
    const soundOn = sound.isEnabled();
    const fav = isFavorite(game.id);

    this.rootEl.innerHTML = `
      <header class="stage-header">
        <div class="stage-title-group">
          <span class="badge badge--ai">${escapeHtml(game.category)}</span>
          <h2 id="stage-game-title" class="stage-title">${escapeHtml(game.title)}</h2>
        </div>

        <div class="stage-hud" aria-live="polite">
          <span class="hud-pill">Score: <strong id="hud-score">0</strong></span>
          <span class="hud-pill">Best: <strong id="hud-best">${best}</strong></span>
          <span class="hud-pill">Time: <strong id="hud-timer">00:00</strong></span>
        </div>

        <div class="stage-controls">
          <select id="stage-difficulty" class="glass-input" style="padding:0.36rem 0.55rem; font-size:0.8rem;" aria-label="Game difficulty">
            <option value="Easy" ${this.difficulty === 'Easy' ? 'selected' : ''}>Easy</option>
            <option value="Normal" ${this.difficulty === 'Normal' ? 'selected' : ''}>Normal</option>
            <option value="Hard" ${this.difficulty === 'Hard' ? 'selected' : ''}>Hard</option>
          </select>
          <button type="button" class="btn btn--glass btn--sm" id="stage-fav-btn" aria-pressed="${fav}" aria-label="Toggle favorite">${fav ? '♥' : '♡'}</button>
          <button type="button" class="btn btn--glass btn--sm" id="stage-share-btn" aria-label="Share challenge link">📤</button>
          <button type="button" class="btn btn--glass btn--sm" id="stage-stats-btn" aria-expanded="false">📊 Stats</button>
          <button type="button" class="btn btn--glass btn--sm" id="stage-pause-btn">⏸ Pause</button>
          <button type="button" class="btn btn--glass btn--sm" id="stage-sound-btn" aria-pressed="${soundOn}">${soundOn ? '🔊' : '🔇'}</button>
          <button type="button" class="btn btn--glass btn--sm" id="stage-restart-btn" aria-label="Restart game">↻</button>
          <button type="button" class="btn btn--glass btn--sm" id="stage-fullscreen-btn" aria-label="Toggle fullscreen">⛶</button>
          <button type="button" class="btn btn--primary btn--sm" id="stage-close-btn">✕ Back</button>
        </div>
      </header>

      <div class="stage-body">
        <div class="stage-instructions">
          <span><strong>Controls:</strong> ${escapeHtml(game.controls)}</span>
          <span id="autosave-status-label"><strong>Auto-Save:</strong> Active</span>
        </div>

        ${saved && saved.score > 0 ? `
          <div class="stage-instructions" id="autosave-banner" style="border-color: rgba(0,240,255,0.35);">
            <span>Saved session found: <strong>${saved.score} pts</strong> (${formatDuration(saved.elapsedSec)})</span>
            <div style="display:flex; gap:0.45rem;">
              <button type="button" class="btn btn--primary btn--sm" id="resume-autosave-btn">Resume Score</button>
              <button type="button" class="btn btn--glass btn--sm" id="dismiss-autosave-btn">Fresh Start</button>
            </div>
          </div>
        ` : ''}

        <div class="stage-stats-drawer glass" id="stage-stats-drawer" hidden></div>

        <div id="stage-mount" style="width:100%; display:flex; flex-direction:column; align-items:center; gap:0.85rem;">
          <p class="section-subtitle">Loading game engine...</p>
        </div>

        <div class="stage-pause-overlay" id="stage-pause-overlay" hidden>
          <div class="stage-pause-card glass">
            <span class="badge badge--ai" style="margin-inline:auto;">Game Paused</span>
            <h3 class="game-card__title" style="font-size:1.35rem;">${escapeHtml(game.title)}</h3>
            <p class="section-subtitle">Timer paused at <strong id="pause-timer-readout">00:00</strong>. Your progress is auto-saved.</p>
            <div style="display:flex; flex-direction:column; gap:0.55rem;">
              <button type="button" class="btn btn--primary" id="pause-resume-btn">▶ Resume Game</button>
              <button type="button" class="btn btn--glass" id="pause-restart-btn">↻ Restart Match</button>
              <button type="button" class="btn btn--glass" id="pause-settings-btn">⚙ Settings</button>
              <button type="button" class="btn btn--glass" id="pause-exit-btn">Save &amp; Exit</button>
            </div>
          </div>
        </div>

        <div class="stage-victory-overlay" id="stage-victory-overlay" hidden></div>
      </div>
    `;

    this.bindStageControls(game, saved);
    if (!this.dialogEl.open) {
      this.dialogEl.showModal();
    }
    this.mountGame(game, 0);
  }

  async shareScore(game) {
    const shareScore = Math.max(this.currentScore, getHighScore(game.id));
    const url = `${window.location.origin}${window.location.pathname}#play/${game.id}?target=${shareScore}`;
    const text = `Can you beat my ${shareScore} ${game.scoreUnit} score in ${game.title} on AI Arcade?`;
    if (navigator.share) {
      try {
        await navigator.share({ title: `${game.title} — AI Arcade`, text, url });
        return;
      } catch {
        // Fall back to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(`${text} ${url}`);
      showToast('Challenge link copied to clipboard!');
    } catch {
      showToast('Share URL ready in address bar!');
    }
  }

  bindStageControls(game, saved) {
    const mountEl = this.rootEl.querySelector('#stage-mount');
    const scoreEl = this.rootEl.querySelector('#hud-score');
    const bestEl = this.rootEl.querySelector('#hud-best');
    const soundBtn = this.rootEl.querySelector('#stage-sound-btn');
    const favBtn = this.rootEl.querySelector('#stage-fav-btn');
    const statsBtn = this.rootEl.querySelector('#stage-stats-btn');
    const statsDrawer = this.rootEl.querySelector('#stage-stats-drawer');
    const diffSelect = this.rootEl.querySelector('#stage-difficulty');

    diffSelect.addEventListener('change', (e) => {
      this.difficulty = e.target.value;
      saveSettings({ defaultDifficulty: this.difficulty });
      sound.click();
      this.restartCurrentGame();
    });

    favBtn.addEventListener('click', () => {
      const nextFav = this.onToggleFavorite?.(game.id);
      favBtn.setAttribute('aria-pressed', String(Boolean(nextFav)));
      favBtn.textContent = nextFav ? '♥' : '♡';
    });

    this.rootEl.querySelector('#stage-share-btn')?.addEventListener('click', () => this.shareScore(game));

    statsBtn.addEventListener('click', () => {
      const open = statsDrawer.hidden;
      statsDrawer.hidden = !open;
      statsBtn.setAttribute('aria-expanded', String(open));
      if (open) this.renderStatsDrawer(statsDrawer, game);
    });

    soundBtn.addEventListener('click', () => {
      const enabled = sound.toggle();
      soundBtn.setAttribute('aria-pressed', String(enabled));
      soundBtn.textContent = enabled ? '🔊' : '🔇';
      this.onScoreUpdated?.();
    });

    this.rootEl.querySelector('#stage-pause-btn').addEventListener('click', () => {
      if (!this.completed) this.setPaused(!this.paused);
    });

    this.rootEl.querySelector('#pause-resume-btn').addEventListener('click', () => this.setPaused(false));
    this.rootEl.querySelector('#pause-restart-btn').addEventListener('click', () => {
      this.setPaused(false);
      this.restartCurrentGame();
    });
    this.rootEl.querySelector('#pause-settings-btn').addEventListener('click', () => {
      this.onOpenSettings?.();
    });
    this.rootEl.querySelector('#pause-exit-btn').addEventListener('click', () => {
      if (!this.completed) {
        saveAutoSave(game.id, { score: this.currentScore, elapsedSec: this.elapsedSeconds, difficulty: this.difficulty });
      }
      this.close();
    });

    this.rootEl.querySelector('#stage-restart-btn').addEventListener('click', () => {
      sound.click();
      this.restartCurrentGame();
    });

    this.rootEl.querySelector('#stage-fullscreen-btn').addEventListener('click', () => {
      if (!document.fullscreenElement) {
        this.dialogEl.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    });

    this.rootEl.querySelector('#stage-close-btn').addEventListener('click', () => this.close());

    if (saved) {
      this.rootEl.querySelector('#resume-autosave-btn')?.addEventListener('click', () => {
        this.rootEl.querySelector('#autosave-banner')?.remove();
        this.elapsedSeconds = saved.elapsedSec || 0;
        this.mountGame(game, saved.score || 0);
      });
      this.rootEl.querySelector('#dismiss-autosave-btn')?.addEventListener('click', () => {
        clearAutoSave(game.id);
        this.rootEl.querySelector('#autosave-banner')?.remove();
      });
    }

    this.stageRefs = { mountEl, scoreEl, bestEl };
  }

  restartCurrentGame() {
    if (!this.currentGame) return;
    this.paused = false;
    this.completed = false;
    this.isNewBestRun = false;
    this.sessionLogged = false;
    this.elapsedSeconds = 0;
    this.runUnlockedAchievements = [];
    clearAutoSave(this.currentGame.id);

    const pauseOverlay = this.rootEl.querySelector('#stage-pause-overlay');
    const victoryOverlay = this.rootEl.querySelector('#stage-victory-overlay');
    const pauseBtn = this.rootEl.querySelector('#stage-pause-btn');
    const autosaveLabel = this.rootEl.querySelector('#autosave-status-label');
    if (pauseOverlay) pauseOverlay.hidden = true;
    if (victoryOverlay) {
      victoryOverlay.hidden = true;
      victoryOverlay.innerHTML = '';
    }
    if (pauseBtn) {
      pauseBtn.disabled = false;
      pauseBtn.textContent = '⏸ Pause';
    }
    if (autosaveLabel) autosaveLabel.innerHTML = '<strong>Auto-Save:</strong> Active';

    this.mountGame(this.currentGame, 0);
  }

  renderStatsDrawer(drawer, game) {
    const stats = getGameStats(game.id);
    const best = getHighScore(game.id);
    const history = getGameHistory(game.id).slice(0, 5);

    drawer.innerHTML = `
      <div class="profile-stats-grid">
        <div class="stat-chip">
          <div class="stat-chip__value">${stats.plays}</div>
          <div class="stat-chip__label">Sessions</div>
        </div>
        <div class="stat-chip">
          <div class="stat-chip__value">${best}</div>
          <div class="stat-chip__label">Best Score</div>
        </div>
        <div class="stat-chip">
          <div class="stat-chip__value">${stats.lastScore}</div>
          <div class="stat-chip__label">Last Score</div>
        </div>
        <div class="stat-chip">
          <div class="stat-chip__value">${formatDuration(stats.totalSeconds)}</div>
          <div class="stat-chip__label">Time Played</div>
        </div>
      </div>

      <div>
        <strong style="font-size:0.84rem;">Game History</strong>
        ${history.length > 0 ? `
          <div class="history-list" style="margin-top:0.4rem;">
            ${history.map((h) => `
              <div class="history-item">
                <span>${escapeHtml(h.difficulty)} • ${h.score} pts</span>
                <span>${formatDuration(h.durationSec)} • ${escapeHtml(formatRelativeTime(h.timestamp))}</span>
              </div>
            `).join('')}
          </div>
        ` : '<p class="trending-meta" style="margin-top:0.35rem;">No completed runs recorded for this game yet.</p>'}
      </div>
    `;
  }

  setPaused(paused) {
    if (this.completed) return;
    this.paused = Boolean(paused);
    const overlay = this.rootEl.querySelector('#stage-pause-overlay');
    const pauseBtn = this.rootEl.querySelector('#stage-pause-btn');
    const readout = this.rootEl.querySelector('#pause-timer-readout');
    if (overlay) overlay.hidden = !this.paused;
    if (pauseBtn) pauseBtn.textContent = this.paused ? '▶ Resume' : '⏸ Pause';
    if (readout) readout.textContent = formatDuration(this.elapsedSeconds);
    if (this.paused && this.currentGame) {
      saveAutoSave(this.currentGame.id, {
        score: this.currentScore,
        elapsedSec: this.elapsedSeconds,
        difficulty: this.difficulty
      });
      this.rootEl.querySelector('#pause-resume-btn')?.focus();
    }
    sound.click();
  }

  completeGame({ outcome = 'victory', title, subtitle, score = this.currentScore, stats = [] } = {}) {
    if (!this.currentGame || this.completed) return;

    this.completed = true;
    this.paused = false;
    this.stopTimers();

    const finalScore = Math.max(0, Math.floor(Number(score) || 0));
    this.currentScore = finalScore;
    const scoreEl = this.rootEl.querySelector('#hud-score');
    const bestEl = this.rootEl.querySelector('#hud-best');
    if (scoreEl) scoreEl.textContent = String(finalScore);

    const bestRes = saveHighScore(this.currentGame.id, finalScore);
    if (bestRes.isNewBest) this.isNewBestRun = true;
    if (bestEl) bestEl.textContent = String(bestRes.best);

    // Clear auto-save so finished games are never offered as an unfinished resume
    clearAutoSave(this.currentGame.id);
    const autosaveLabel = this.rootEl.querySelector('#autosave-status-label');
    const pauseBtn = this.rootEl.querySelector('#stage-pause-btn');
    if (autosaveLabel) autosaveLabel.innerHTML = '<strong>Run Status:</strong> Completed';
    if (pauseBtn) pauseBtn.disabled = true;

    // Log play time, match history, and analytics event once
    if (!this.sessionLogged) {
      this.sessionLogged = true;
      addPlaySeconds(this.currentGame.id, this.elapsedSeconds);
      recordGameHistory({
        gameId: this.currentGame.id,
        score: finalScore,
        durationSec: Math.max(1, this.elapsedSeconds),
        difficulty: this.difficulty
      });
    }

    trackEvent('game_complete', {
      gameId: this.currentGame.id,
      score: finalScore,
      durationSec: this.elapsedSeconds,
      difficulty: this.difficulty,
      outcome
    });

    const newlyUnlocked = evaluateAchievements((ach) => {
      showToast(`🏆 Achievement Unlocked: ${ach.title}`, { variant: 'achievement' });
    });
    this.runUnlockedAchievements.push(...newlyUnlocked);

    const xpGained = (outcome === 'victory' ? 40 : 15) + Math.min(120, Math.floor(finalScore / 15)) + Math.min(30, Math.floor(this.elapsedSeconds / 15));
    const totalXp = addPlayerXp(xpGained);

    this.onScoreUpdated?.({ gameId: this.currentGame.id, score: finalScore, isNewBest: this.isNewBestRun });

    const victoryOverlay = this.rootEl.querySelector('#stage-victory-overlay');
    if (victoryOverlay) {
      victoryOverlay.hidden = false;
      renderVictoryOverlay(victoryOverlay, {
        game: this.currentGame,
        outcome,
        title,
        subtitle,
        score: finalScore,
        bestScore: bestRes.best,
        isNewBest: this.isNewBestRun,
        elapsedSeconds: this.elapsedSeconds,
        xpGained,
        totalXp,
        unlockedAchievements: this.runUnlockedAchievements,
        extraStats: stats,
        onPlayAgain: () => {
          sound.click();
          this.restartCurrentGame();
        },
        onNextRandom: () => {
          const next = this.getRandomGame?.(this.currentGame.id);
          if (next) {
            sound.click();
            if (this.onLaunchGame) {
              this.onLaunchGame(next.id);
            } else {
              this.open(next);
            }
          }
        },
        onShareScore: () => this.shareScore(this.currentGame),
        onReturnHome: () => {
          sound.click();
          this.close();
        }
      });
    }
  }

  async mountGame(game, initialScore = 0) {
    this.teardownActiveGame();
    this.stopTimers();

    this.completed = false;
    this.paused = false;
    this.sessionLogged = false;
    const { mountEl, scoreEl, bestEl } = this.stageRefs;
    this.currentScore = initialScore;
    scoreEl.textContent = String(initialScore);

    const loader = this.gameLoaders[game.id];
    if (!loader) {
      mountEl.innerHTML = '<p>Game module failed to load.</p>';
      return;
    }

    try {
      const factory = await loader();
      if (!this.currentGame || this.currentGame.id !== game.id) return;

      const api = {
        setScore: (value) => {
          if (this.completed) return;
          const numeric = Math.max(0, Math.floor(Number(value) || 0));
          this.currentScore = numeric;
          scoreEl.textContent = String(numeric);
          const result = saveHighScore(game.id, numeric);
          if (result.isNewBest) this.isNewBestRun = true;
          bestEl.textContent = String(result.best);
          this.onScoreUpdated?.({ gameId: game.id, score: numeric, isNewBest: result.isNewBest });
        },
        addScore: (delta) => {
          api.setScore(this.currentScore + delta);
        },
        getBest: () => getHighScore(game.id),
        isPaused: () => this.paused || this.completed,
        isCompleted: () => this.completed,
        getDifficulty: () => this.difficulty,
        completeGame: (payload) => this.completeGame(payload),
        resetTimer: () => {
          this.elapsedSeconds = 0;
          this.completed = false;
          this.sessionLogged = false;
          const timerEl = this.rootEl.querySelector('#hud-timer');
          if (timerEl) timerEl.textContent = '00:00';
          this.startTimers(game);
        },
        initialScore,
        sound
      };

      this.activeController = factory(mountEl, api);
      this.startTimers(game);
    } catch {
      mountEl.innerHTML = '<p>Could not initialize game module.</p>';
    }
  }

  startTimers(game) {
    this.stopTimers();
    const timerEl = this.rootEl.querySelector('#hud-timer');
    if (timerEl) timerEl.textContent = formatDuration(this.elapsedSeconds);

    this.timerInterval = setInterval(() => {
      if (this.paused || this.completed) return;
      this.elapsedSeconds += 1;
      if (timerEl) timerEl.textContent = formatDuration(this.elapsedSeconds);
    }, 1000);

    this.autosaveInterval = setInterval(() => {
      if (!this.paused && !this.completed && this.currentGame) {
        saveAutoSave(game.id, {
          score: this.currentScore,
          elapsedSec: this.elapsedSeconds,
          difficulty: this.difficulty
        });
      }
    }, 5000);
  }

  stopTimers() {
    clearInterval(this.timerInterval);
    clearInterval(this.autosaveInterval);
    this.timerInterval = null;
    this.autosaveInterval = null;
  }

  teardownActiveGame() {
    if (this.activeController && typeof this.activeController.destroy === 'function') {
      this.activeController.destroy();
    }
    this.activeController = null;
  }

  finalizeAndTeardown() {
    this.stopTimers();
    if (this.currentGame && !this.sessionLogged && !this.completed && (this.elapsedSeconds > 0 || this.currentScore > 0)) {
      this.sessionLogged = true;
      addPlaySeconds(this.currentGame.id, this.elapsedSeconds);
      recordGameHistory({
        gameId: this.currentGame.id,
        score: this.currentScore,
        durationSec: Math.max(1, this.elapsedSeconds),
        difficulty: this.difficulty
      });
      saveAutoSave(this.currentGame.id, {
        score: this.currentScore,
        elapsedSec: this.elapsedSeconds,
        difficulty: this.difficulty
      });
    }
    this.teardownActiveGame();
  }

  close() {
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
    if (this.dialogEl.open) {
      this.dialogEl.close();
    }
  }
}
