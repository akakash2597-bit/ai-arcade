/**
 * AI Arcade — Continue Playing / Recently Played Section Component
 * Renders localStorage-backed recent games with zero duplicate DOM re-renders,
 * lazy-loaded images, keyboard accessibility, and Play Again ripple animations.
 */

import { clearRecentlyPlayed, getRecentlyPlayed, getSettings, isFavorite } from '../utils/storage.js';
import { escapeHtml, formatRelativeTime, triggerRipple } from '../utils/dom.js';
import { createFavoriteButtonMarkup } from './GameCard.js';
import { t } from '../utils/i18n.js';

const INITIAL_VISIBLE_COUNT = 6;
let lastRenderedSignature = '';
let showAllEntries = false;

function getFallbackSvgUri(game) {
  if (!game?.artSvg) return 'assets/icons/favicon.svg';
  const compact = game.artSvg.replace(/\s+/g, ' ').trim();
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(compact)}`;
}

function buildSignature(entries, lang, expanded) {
  const listPart = entries.map((e) => `${e.id}:${e.lastPlayed}:${e.playCount}`).join('|');
  return `${lang}::${expanded ? 'all' : 'top'}::${listPart}`;
}

export function resetContinuePlayingCache() {
  lastRenderedSignature = '';
}

export function renderContinuePlayingSection(container, { getGameById, onPlayGame, onToggleFavorite, onCleared } = {}) {
  if (!container) return;

  const rawEntries = getRecentlyPlayed();
  const entries = rawEntries
    .map((entry) => {
      const catalogGame = getGameById?.(entry.id);
      if (!catalogGame && !entry.title) return null;
      return {
        id: entry.id,
        title: entry.title || catalogGame.title,
        category: entry.category || catalogGame.category,
        image: entry.image || getFallbackSvgUri(catalogGame),
        lastPlayed: entry.lastPlayed,
        playCount: entry.playCount || 1
      };
    })
    .filter(Boolean);

  const lang = getSettings().language || 'en';
  const signature = buildSignature(entries, lang, showAllEntries);

  // Skip full DOM rebuild if the underlying list & state did not change;
  // only refresh relative timestamps in-place.
  if (signature === lastRenderedSignature && container.children.length > 0) {
    container.querySelectorAll('[data-relative-ts]').forEach((el) => {
      const ts = Number(el.getAttribute('data-relative-ts'));
      el.textContent = `Last played: ${formatRelativeTime(ts)}`;
    });
    return;
  }
  lastRenderedSignature = signature;

  const visibleEntries = showAllEntries ? entries : entries.slice(0, INITIAL_VISIBLE_COUNT);
  const hasOverflow = entries.length > INITIAL_VISIBLE_COUNT;

  container.innerHTML = `
    <div class="container">
      <div class="section-header">
        <div>
          <span class="section-kicker">Pick Up Where You Left Off</span>
          <h2 id="recent-heading" class="section-title">${escapeHtml(t('recent_title'))}</h2>
        </div>

        ${entries.length > 0 ? `
          <div class="continue-header-actions">
            ${hasOverflow ? `
              <button type="button" class="btn btn--glass btn--sm" id="continue-toggle-all-btn">
                ${showAllEntries ? 'Show Less' : `View All (${entries.length})`}
              </button>
            ` : ''}
            <button
              type="button"
              class="btn btn--glass btn--sm"
              id="continue-clear-btn"
              aria-label="Clear recently played games"
            >
              Clear History
            </button>
          </div>
        ` : ''}
      </div>

      ${visibleEntries.length > 0 ? `
        <div class="continue-grid" role="list" aria-label="Recently played games">
          ${visibleEntries.map((entry, idx) => `
            <article
              class="continue-card glass"
              role="listitem"
              style="animation-delay:${Math.min(idx, 5) * 45}ms;"
            >
              <div class="continue-card__media">
                <img
                  class="continue-card__img"
                  src="${escapeHtml(entry.image)}"
                  alt="${escapeHtml(entry.title)} artwork"
                  width="160"
                  height="100"
                  loading="lazy"
                  decoding="async"
                >
                <div class="game-card__badges" style="justify-content:flex-end;">
                  ${createFavoriteButtonMarkup(entry, isFavorite(entry.id))}
                </div>
              </div>

              <div class="continue-card__body">
                <div class="continue-card__meta-row">
                  <span class="badge badge--ai">${escapeHtml(entry.category)}</span>
                  <span class="continue-card__plays" title="Total launches">
                    ${entry.playCount} ${entry.playCount === 1 ? 'play' : 'plays'}
                  </span>
                </div>

                <h3 class="continue-card__title">${escapeHtml(entry.title)}</h3>
                <p class="continue-card__time" data-relative-ts="${entry.lastPlayed}">
                  Last played: ${escapeHtml(formatRelativeTime(entry.lastPlayed))}
                </p>

                <button
                  type="button"
                  class="btn btn--primary btn--sm btn-ripple continue-card__cta"
                  data-continue-play="${escapeHtml(entry.id)}"
                  aria-label="Play ${escapeHtml(entry.title)} again"
                >
                  <span aria-hidden="true">▶</span>
                  <span>Play Again</span>
                </button>
              </div>
            </article>
          `).join('')}
        </div>
      ` : `
        <div class="continue-empty glass" role="status">
          <div class="continue-empty__illustration" aria-hidden="true">
            <svg width="56" height="56" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="6" y="16" width="52" height="34" rx="14" stroke="url(#cpEmptyGrad)" stroke-width="2.5" fill="rgba(0,240,255,0.06)"/>
              <path d="M21 29v8M17 33h8" stroke="#00f0ff" stroke-width="2.6" stroke-linecap="round"/>
              <circle cx="43" cy="30.5" r="2.3" fill="#ff2e93"/>
              <circle cx="48" cy="35.5" r="2.3" fill="#00f0ff"/>
              <defs>
                <linearGradient id="cpEmptyGrad" x1="6" y1="16" x2="58" y2="50" gradientUnits="userSpaceOnUse">
                  <stop stop-color="#00f0ff"/>
                  <stop offset="1" stop-color="#8b5cf6"/>
                </linearGradient>
              </defs>
            </svg>
          </div>
          <h3 class="empty-state__title">No recently played games yet.</h3>
          <p class="section-subtitle">Launch any game below to build your personal Continue Playing shelf.</p>
        </div>
      `}
    </div>
  `;

  container.querySelectorAll('[data-continue-play]').forEach((btn) => {
    btn.addEventListener('click', (event) => {
      triggerRipple(btn, event);
      const id = btn.getAttribute('data-continue-play');
      onPlayGame?.(id);
    });
  });

  container.querySelectorAll('[data-fav-game]').forEach((btn) => {
    btn.addEventListener('click', (event) => {
      event.stopPropagation();
      triggerRipple(btn, event);
      onToggleFavorite?.(btn.getAttribute('data-fav-game'));
    });
  });

  container.querySelector('#continue-toggle-all-btn')?.addEventListener('click', () => {
    showAllEntries = !showAllEntries;
    renderContinuePlayingSection(container, { getGameById, onPlayGame, onToggleFavorite, onCleared });
  });

  container.querySelector('#continue-clear-btn')?.addEventListener('click', () => {
    clearRecentlyPlayed();
    showAllEntries = false;
    lastRenderedSignature = '';
    renderContinuePlayingSection(container, { getGameById, onPlayGame, onToggleFavorite, onCleared });
    onCleared?.();
  });
}
