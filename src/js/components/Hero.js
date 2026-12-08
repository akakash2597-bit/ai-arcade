/**
 * AI Arcade — Hero Section Component (with Live Hero Statistics)
 */

import { escapeHtml } from '../utils/dom.js';
import { getHighScore, getProfile } from '../utils/storage.js';
import { getAchievementSnapshots } from '../utils/achievementEngine.js';
import { t } from '../utils/i18n.js';

export function renderHero(container, { spotlightGame, totalGames, onPlayGame, onBrowseGames }) {
  const bestScore = spotlightGame ? getHighScore(spotlightGame.id) : 0;
  const profile = getProfile();
  const achievements = getAchievementSnapshots();
  const unlocked = achievements.filter((a) => a.unlocked).length;

  container.innerHTML = `
    <div class="container">
      <div class="hero-card glass">
        <div>
          <span class="hero-badge">
            <span class="pulse-dot" aria-hidden="true"></span>
            ${escapeHtml(t('hero_badge'))}
          </span>

          <h1 id="hero-title" class="hero-title">
            Play Smarter at <span class="hero-gradient-text">AI Arcade</span>
          </h1>

          <p class="hero-subtitle">
            Launch handcrafted HTML5 arcade, puzzle, reflex, and neural AI duel games in milliseconds — right inside your browser with adaptive AI rivals and local high-score tracking.
          </p>

          <div class="hero-cta-row">
            <button type="button" class="btn btn--primary" id="hero-play-btn">
              <span aria-hidden="true">▶</span>
              Play ${spotlightGame ? escapeHtml(spotlightGame.title) : 'Featured Game'}
            </button>
            <button type="button" class="btn btn--glass" id="hero-browse-btn">
              ${escapeHtml(t('hero_cta_browse'))} (${totalGames})
            </button>
          </div>

          <div class="hero-stats" aria-label="Platform highlights">
            <div class="stat-chip">
              <div class="stat-chip__value">${totalGames} Native</div>
              <div class="stat-chip__label">HTML5 AI Titles</div>
            </div>
            <div class="stat-chip">
              <div class="stat-chip__value">${profile.totalGamesPlayed}</div>
              <div class="stat-chip__label">Sessions Played</div>
            </div>
            <div class="stat-chip">
              <div class="stat-chip__value">${unlocked}/${achievements.length}</div>
              <div class="stat-chip__label">Achievements</div>
            </div>
          </div>
        </div>

        ${spotlightGame ? `
          <aside class="hero-spotlight" aria-label="Spotlight Game">
            <div class="hero-spotlight__meta">
              <span class="badge badge--ai">✦ Spotlight • ${escapeHtml(spotlightGame.aiBadge)}</span>
              <span class="game-card__rating">★ ${escapeHtml(spotlightGame.rating)}</span>
            </div>

            <div class="hero-spotlight__preview">
              ${spotlightGame.artSvg}
            </div>

            <div>
              <h2 class="game-card__title">${escapeHtml(spotlightGame.title)}</h2>
              <p class="game-card__desc">${escapeHtml(spotlightGame.description)}</p>
            </div>

            <div class="hero-spotlight__meta">
              <span class="game-card__score">Best: <strong>${bestScore} ${escapeHtml(spotlightGame.scoreUnit)}</strong></span>
              <button type="button" class="btn btn--primary btn--sm" data-play-game="${escapeHtml(spotlightGame.id)}">
                Launch Now
              </button>
            </div>
          </aside>
        ` : ''}
      </div>
    </div>
  `;

  container.querySelector('#hero-play-btn')?.addEventListener('click', () => {
    if (spotlightGame) onPlayGame?.(spotlightGame.id);
  });

  container.querySelector('#hero-browse-btn')?.addEventListener('click', () => {
    onBrowseGames?.();
  });

  container.querySelectorAll('[data-play-game]').forEach((btn) => {
    btn.addEventListener('click', () => onPlayGame?.(btn.getAttribute('data-play-game')));
  });
}
