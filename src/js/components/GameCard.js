/**
 * AI Arcade — Reusable Game Card & Compact Card Renderers
 */

import { escapeHtml, formatCompactNumber, formatRelativeTime, triggerRipple } from '../utils/dom.js';
import { getHighScore, isFavorite } from '../utils/storage.js';

export function createFavoriteButtonMarkup(game, isFav) {
  return `
    <button
      type="button"
      class="fav-btn btn-ripple"
      data-fav-game="${escapeHtml(game.id)}"
      aria-pressed="${isFav}"
      aria-label="${isFav ? `Remove ${escapeHtml(game.title)} from favorites` : `Add ${escapeHtml(game.title)} to favorites`}"
      title="${isFav ? 'Remove from favorites' : 'Add to favorites'}"
    >
      <span class="fav-btn__heart" aria-hidden="true">${isFav ? '♥' : '♡'}</span>
      <span class="fav-btn__text">${isFav ? 'Favorited' : 'Favorite'}</span>
    </button>
  `;
}

export function syncFavoriteButtonState(gameId, isFav, { animate = true } = {}) {
  document.querySelectorAll(`[data-fav-game="${CSS.escape(gameId)}"]`).forEach((btn) => {
    btn.setAttribute('aria-pressed', String(isFav));
    const heart = btn.querySelector('.fav-btn__heart');
    const text = btn.querySelector('.fav-btn__text');
    if (heart) heart.textContent = isFav ? '♥' : '♡';
    if (text) text.textContent = isFav ? 'Favorited' : 'Favorite';
    btn.setAttribute('title', isFav ? 'Remove from favorites' : 'Add to favorites');

    if (animate) {
      btn.classList.remove('is-popping', 'is-unpopping');
      void btn.offsetWidth;
      btn.classList.add(isFav ? 'is-popping' : 'is-unpopping');
    }
  });
}

export function createGameCardMarkup(game, { highlightFeatured = false, showNewBadge = false } = {}) {
  const best = getHighScore(game.id);
  const fav = isFavorite(game.id);
  const badges = [];
  if (showNewBadge || game.isNew) {
    badges.push('<span class="badge badge--new">✦ NEW</span>');
  } else if (highlightFeatured || game.featured) {
    badges.push('<span class="badge badge--hot">★ Featured</span>');
  }
  badges.push(`<span class="badge badge--ai">${escapeHtml(game.aiBadge)}</span>`);

  return `
    <article class="game-card glass" data-game-id="${escapeHtml(game.id)}">
      <div class="game-card__media">
        <div class="game-card__art">${game.artSvg}</div>
        <div class="game-card__badges">
          <div style="display:flex; gap:0.35rem; flex-wrap:wrap;">${badges.join('')}</div>
          ${createFavoriteButtonMarkup(game, fav)}
        </div>
      </div>

      <div class="game-card__body">
        <div class="game-card__top">
          <div>
            <h3 class="game-card__title">${escapeHtml(game.title)}</h3>
            <span class="trending-meta">${escapeHtml(game.category)} • ${escapeHtml(game.difficulty)} • ${formatCompactNumber(game.plays)} plays</span>
          </div>
          <span class="game-card__rating" aria-label="Rating ${escapeHtml(game.rating)} out of 5">★ ${escapeHtml(game.rating)}</span>
        </div>

        <p class="game-card__desc">${escapeHtml(game.description)}</p>

        <div class="game-card__footer">
          <span class="game-card__score">Best: <strong>${best} ${escapeHtml(game.scoreUnit)}</strong></span>
          <button
            type="button"
            class="btn btn--primary btn--sm"
            data-play-game="${escapeHtml(game.id)}"
            aria-label="Play ${escapeHtml(game.title)} instantly"
          >
            Play Now
          </button>
        </div>
      </div>
    </article>
  `;
}

export function createTrendingCardMarkup(game, rank) {
  return `
    <article class="trending-card glass">
      <span class="trending-rank" aria-label="Rank ${rank}">#${rank}</span>
      <div class="trending-info">
        <h3 class="trending-title">${escapeHtml(game.title)}</h3>
        <div class="trending-meta">${escapeHtml(game.category)} • ${escapeHtml(game.aiBadge)} • ${formatCompactNumber(game.plays)} plays</div>
      </div>
      <button
        type="button"
        class="btn btn--glass btn--sm"
        data-play-game="${escapeHtml(game.id)}"
        aria-label="Launch ${escapeHtml(game.title)}"
      >
        Play
      </button>
    </article>
  `;
}

export function createRecentCardMarkup(game, lastPlayed) {
  const best = getHighScore(game.id);
  return `
    <article class="trending-card glass">
      <span class="trending-rank" aria-hidden="true">↺</span>
      <div class="trending-info">
        <h3 class="trending-title">${escapeHtml(game.title)}</h3>
        <div class="trending-meta">Last played: ${escapeHtml(formatRelativeTime(lastPlayed))} • Best: ${best} ${escapeHtml(game.scoreUnit)}</div>
      </div>
      <button
        type="button"
        class="btn btn--primary btn--sm"
        data-play-game="${escapeHtml(game.id)}"
        aria-label="Resume ${escapeHtml(game.title)}"
      >
        Play Again
      </button>
    </article>
  `;
}

export function bindPlayTriggers(root, onPlayGame) {
  root.querySelectorAll('[data-play-game]').forEach((btn) => {
    btn.addEventListener('click', () => {
      onPlayGame?.(btn.getAttribute('data-play-game'));
    });
  });
}

export function bindCardEvents(root, { onPlayGame, onToggleFavorite }) {
  bindPlayTriggers(root, onPlayGame);
  root.querySelectorAll('[data-fav-game]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      triggerRipple(btn, e);
      onToggleFavorite?.(btn.getAttribute('data-fav-game'));
    });
  });
}
