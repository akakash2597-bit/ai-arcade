/**
 * AI Arcade — My Favorites / Collection Section Component
 * Displays user-saved favorites newest-first with zero unnecessary re-renders,
 * lazy-loaded artwork, Play + Remove Favorite controls, and reduced-motion support.
 */

import { clearFavorites, getFavorites, getSettings, removeFavorite } from '../utils/storage.js';
import { escapeHtml, formatRelativeTime, triggerRipple } from '../utils/dom.js';
import { t } from '../utils/i18n.js';

let lastFavoritesSignature = '';

function getFallbackSvgUri(game) {
  if (!game?.artSvg) return 'assets/icons/favicon.svg';
  const compact = game.artSvg.replace(/\s+/g, ' ').trim();
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(compact)}`;
}

function buildFavoritesSignature(entries, lang) {
  const listPart = entries.map((e) => `${e.id}:${e.favoritedAt}`).join('|');
  return `${lang}::${listPart}`;
}

export function resetFavoritesCache() {
  lastFavoritesSignature = '';
}

export function renderFavoritesSection(container, { getGameById, onPlayGame, onRemoved, onCleared } = {}) {
  if (!container) return;

  const entries = getFavorites()
    .map((entry) => {
      const catalogGame = getGameById?.(entry.id);
      if (!catalogGame && !entry.title) return null;
      return {
        id: entry.id,
        title: entry.title || catalogGame.title,
        category: entry.category || catalogGame.category,
        image: entry.image || getFallbackSvgUri(catalogGame),
        favoritedAt: entry.favoritedAt
      };
    })
    .filter(Boolean);

  const lang = getSettings().language || 'en';
  const signature = buildFavoritesSignature(entries, lang);

  if (signature === lastFavoritesSignature && container.children.length > 0) {
    return;
  }
  lastFavoritesSignature = signature;

  container.innerHTML = `
    <div class="container">
      <div class="section-header">
        <div>
          <span class="section-kicker">Your Collection</span>
          <h2 id="favorites-heading" class="section-title">${escapeHtml(t('favorites_title'))} (${entries.length})</h2>
        </div>

        ${entries.length > 0 ? `
          <button
            type="button"
            class="btn btn--glass btn--sm btn-ripple"
            id="favorites-clear-btn"
            aria-label="Clear all favorite games"
          >
            Clear Collection
          </button>
        ` : ''}
      </div>

      ${entries.length > 0 ? `
        <div class="games-grid" role="list" aria-label="Favorite games collection">
          ${entries.map((entry, idx) => `
            <article
              class="game-card glass favorite-card"
              role="listitem"
              data-favorite-card="${escapeHtml(entry.id)}"
              style="animation-delay:${Math.min(idx, 5) * 40}ms;"
            >
              <div class="game-card__media">
                <img
                  class="game-card__art favorite-card__img"
                  src="${escapeHtml(entry.image)}"
                  alt="${escapeHtml(entry.title)} cover artwork"
                  width="400"
                  height="250"
                  loading="lazy"
                  decoding="async"
                >
                <div class="game-card__badges">
                  <span class="badge badge--ai">${escapeHtml(entry.category)}</span>
                  <span class="badge badge--hot" aria-hidden="true">♥ Favorite</span>
                </div>
              </div>

              <div class="game-card__body">
                <div class="game-card__top">
                  <div>
                    <h3 class="game-card__title">${escapeHtml(entry.title)}</h3>
                    <span class="trending-meta">Saved ${escapeHtml(formatRelativeTime(entry.favoritedAt))}</span>
                  </div>
                </div>

                <div class="game-card__footer" style="gap:0.5rem; flex-wrap:wrap;">
                  <button
                    type="button"
                    class="btn btn--primary btn--sm btn-ripple"
                    data-fav-play="${escapeHtml(entry.id)}"
                    aria-label="Play ${escapeHtml(entry.title)}"
                  >
                    ▶ Play
                  </button>
                  <button
                    type="button"
                    class="btn btn--glass btn--sm btn-ripple fav-remove-btn"
                    data-fav-remove="${escapeHtml(entry.id)}"
                    aria-label="Remove ${escapeHtml(entry.title)} from favorites"
                  >
                    <span class="fav-btn__heart" aria-hidden="true">♡</span>
                    <span>Remove Favorite</span>
                  </button>
                </div>
              </div>
            </article>
          `).join('')}
        </div>
      ` : `
        <div class="continue-empty glass" role="status">
          <div class="continue-empty__illustration" aria-hidden="true">
            <svg width="56" height="56" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M32 50s-18-11.2-18-24.5C14 18.6 19.4 14 25.4 14c3.6 0 5.6 1.8 6.6 3.5 1-1.7 3-3.5 6.6-3.5C44.6 14 50 18.6 50 25.5 50 38.8 32 50 32 50Z" stroke="url(#favEmptyGrad)" stroke-width="2.6" fill="rgba(255,46,147,0.08)" stroke-linejoin="round"/>
              <defs>
                <linearGradient id="favEmptyGrad" x1="14" y1="14" x2="50" y2="50" gradientUnits="userSpaceOnUse">
                  <stop stop-color="#ff2e93"/>
                  <stop offset="1" stop-color="#8b5cf6"/>
                </linearGradient>
              </defs>
            </svg>
          </div>
          <h3 class="empty-state__title">No favorite games yet.</h3>
          <p class="section-subtitle">Click the ♡ Favorite button on any game card to save it to your collection.</p>
        </div>
      `}
    </div>
  `;

  container.querySelectorAll('[data-fav-play]').forEach((btn) => {
    btn.addEventListener('click', (event) => {
      triggerRipple(btn, event);
      onPlayGame?.(btn.getAttribute('data-fav-play'));
    });
  });

  container.querySelectorAll('[data-fav-remove]').forEach((btn) => {
    btn.addEventListener('click', (event) => {
      triggerRipple(btn, event);
      const id = btn.getAttribute('data-fav-remove');
      const card = container.querySelector(`[data-favorite-card="${CSS.escape(id)}"]`);
      const finalizeRemove = () => {
        removeFavorite(id);
        lastFavoritesSignature = '';
        renderFavoritesSection(container, { getGameById, onPlayGame, onRemoved, onCleared });
        onRemoved?.(id);
      };

      const reduced =
        document.documentElement.getAttribute('data-animations') === 'reduced' ||
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

      if (card && !reduced) {
        card.classList.add('is-removing');
        setTimeout(finalizeRemove, 180);
      } else {
        finalizeRemove();
      }
    });
  });

  container.querySelector('#favorites-clear-btn')?.addEventListener('click', (event) => {
    triggerRipple(event.currentTarget, event);
    clearFavorites();
    lastFavoritesSignature = '';
    renderFavoritesSection(container, { getGameById, onPlayGame, onRemoved, onCleared });
    onCleared?.();
  });
}
