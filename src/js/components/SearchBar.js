/**
 * AI Arcade — Universal Instant Game Search Bar & Results Component
 * Supports debounced search, cached index lookup, matched text highlighting,
 * keyboard shortcuts (Ctrl+K, /, Esc, Arrow keys, Enter), and analytics tracking.
 */

import { escapeHtml, formatCompactNumber, triggerRipple } from '../utils/dom.js';
import { t } from '../utils/i18n.js';
import { getHighScore, isFavorite } from '../utils/storage.js';
import { highlightMatchedText, searchGamesIndex } from '../utils/searchIndex.js';
import { trackEvent } from '../utils/analytics.js';
import { createFavoriteButtonMarkup } from './GameCard.js';

const SEARCH_DEBOUNCE_MS = 120;

export function renderSearchBar(container, {
  games = [],
  query = '',
  onSearchStateChange,
  onPlayGame,
  onToggleFavorite
}) {
  container.innerHTML = `
    <div class="search-shell glass" role="search" aria-label="Universal game search">
      <svg class="search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="11" cy="11" r="8"/>
        <path d="m21 21-4.3-4.3"/>
      </svg>
      <label class="sr-only" for="arcade-search-input">Search AI Arcade games by title, category, tags, or keywords</label>
      <input
        id="arcade-search-input"
        class="search-input"
        type="search"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded="false"
        aria-controls="search-results-list"
        value="${escapeHtml(query)}"
        placeholder="${escapeHtml(t('search_placeholder'))}"
        autocomplete="off"
      >
      <span class="search-kbd-group" aria-hidden="true">
        <kbd class="search-kbd">Ctrl+K</kbd>
        <kbd class="search-kbd">/</kbd>
      </span>
      <button type="button" class="search-clear" id="search-clear-btn" ${query ? '' : 'hidden'}>Clear</button>
    </div>

    <div id="search-results-container" class="search-results-region" aria-live="polite" hidden></div>
  `;

  const input = container.querySelector('#arcade-search-input');
  const clearBtn = container.querySelector('#search-clear-btn');
  const resultsEl = container.querySelector('#search-results-container');

  let debounceTimer = null;
  let currentResults = [];
  let selectedIndex = -1;
  let lastRenderedSignature = '';
  let lastTrackedQuery = '';

  function updateSelectionVisuals() {
    const cards = resultsEl.querySelectorAll('[data-search-result-idx]');
    cards.forEach((card, idx) => {
      const isSelected = idx === selectedIndex;
      card.classList.toggle('is-search-selected', isSelected);
      card.setAttribute('aria-selected', String(isSelected));
      if (isSelected) {
        input.setAttribute('aria-activedescendant', card.id);
        card.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    });
    if (selectedIndex < 0) {
      input.removeAttribute('aria-activedescendant');
    }
  }

  function launchSearchResult(game, rank) {
    if (!game) return;
    trackEvent('search_result_clicked', {
      gameId: game.id,
      query: input.value.trim(),
      rank
    });
    onPlayGame?.(game.id);
  }

  function renderResults(rawQuery) {
    const trimmed = rawQuery.trim();
    const isActive = trimmed.length > 0;
    onSearchStateChange?.(trimmed, isActive);

    if (!isActive) {
      currentResults = [];
      selectedIndex = -1;
      lastRenderedSignature = '';
      resultsEl.hidden = true;
      resultsEl.innerHTML = '';
      input.setAttribute('aria-expanded', 'false');
      input.removeAttribute('aria-activedescendant');
      return;
    }

    const matches = searchGamesIndex(games, trimmed);
    const sig = `${trimmed.toLowerCase()}::${matches.map((g) => g.id).join(',')}`;

    if (trimmed.toLowerCase() !== lastTrackedQuery) {
      lastTrackedQuery = trimmed.toLowerCase();
      trackEvent('search_used', { query: trimmed, resultCount: matches.length });
    }

    if (sig === lastRenderedSignature && !resultsEl.hidden) {
      return;
    }

    lastRenderedSignature = sig;
    currentResults = matches;
    selectedIndex = matches.length > 0 ? 0 : -1;
    resultsEl.hidden = false;
    input.setAttribute('aria-expanded', 'true');

    if (matches.length === 0) {
      resultsEl.innerHTML = `
        <div class="continue-empty glass search-no-results" role="status">
          <div class="continue-empty__illustration" aria-hidden="true">
            <svg width="56" height="56" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="28" cy="28" r="16" stroke="url(#srEmptyGrad)" stroke-width="2.8" fill="rgba(0,240,255,0.06)"/>
              <path d="M40 40L52 52" stroke="#00f0ff" stroke-width="3" stroke-linecap="round"/>
              <path d="M23 23L33 33M33 23L23 33" stroke="#ff2e93" stroke-width="2.4" stroke-linecap="round"/>
              <defs>
                <linearGradient id="srEmptyGrad" x1="12" y1="12" x2="44" y2="44" gradientUnits="userSpaceOnUse">
                  <stop stop-color="#00f0ff"/>
                  <stop offset="1" stop-color="#8b5cf6"/>
                </linearGradient>
              </defs>
            </svg>
          </div>
          <h3 class="empty-state__title">No games found</h3>
          <p class="section-subtitle">No titles matched "${escapeHtml(trimmed)}". Try another title, category, tag, or keyword.</p>
          <button type="button" class="btn btn--primary btn--sm" id="search-empty-clear-btn" style="margin-top:0.5rem;">
            Clear Search (Esc)
          </button>
        </div>
      `;
      resultsEl.querySelector('#search-empty-clear-btn')?.addEventListener('click', () => clearSearch());
      return;
    }

    resultsEl.innerHTML = `
      <div class="search-results-header">
        <span class="section-kicker" style="margin:0;">
          Instant Results (${matches.length}) — Use ↑ ↓ and Enter to launch
        </span>
        <span class="trending-meta">Press Esc to return</span>
      </div>

      <div id="search-results-list" class="games-grid" role="listbox" aria-label="Search results">
        ${matches.map((game, idx) => {
          const fav = isFavorite(game.id);
          const best = getHighScore(game.id);
          const matchedTags = [...(game.tags || []), ...(game.keywords || [])]
            .filter((item) => trimmed.toLowerCase().split(/\s+/).some((tok) => item.toLowerCase().includes(tok)))
            .slice(0, 3);

          return `
            <article
              id="search-result-${escapeHtml(game.id)}"
              class="game-card glass search-result-card ${idx === 0 ? 'is-search-selected' : ''}"
              role="option"
              aria-selected="${idx === 0}"
              data-search-result-idx="${idx}"
              tabindex="-1"
            >
              <div class="game-card__media">
                <div class="game-card__art">${game.artSvg}</div>
                <div class="game-card__badges">
                  <span class="badge badge--ai">${highlightMatchedText(game.category, trimmed)}</span>
                  ${createFavoriteButtonMarkup(game, fav)}
                </div>
              </div>

              <div class="game-card__body">
                <div class="game-card__top">
                  <div>
                    <h3 class="game-card__title">${highlightMatchedText(game.title, trimmed)}</h3>
                    <span class="trending-meta">
                      ${highlightMatchedText(game.aiBadge, trimmed)} • ${formatCompactNumber(game.plays)} plays
                    </span>
                  </div>
                  <span class="game-card__rating">★ ${escapeHtml(game.rating)}</span>
                </div>

                <p class="game-card__desc">${highlightMatchedText(game.description, trimmed)}</p>

                ${matchedTags.length > 0 ? `
                  <div class="filter-group" style="margin-top:-0.15rem;">
                    ${matchedTags.map((tg) => `<span class="badge badge--hot">#${highlightMatchedText(tg, trimmed)}</span>`).join('')}
                  </div>
                ` : ''}

                <div class="game-card__footer">
                  <span class="game-card__score">Best: <strong>${best} ${escapeHtml(game.scoreUnit)}</strong></span>
                  <button
                    type="button"
                    class="btn btn--primary btn--sm btn-ripple"
                    data-search-play="${idx}"
                    aria-label="Play ${escapeHtml(game.title)}"
                  >
                    ▶ Play Now
                  </button>
                </div>
              </div>
            </article>
          `;
        }).join('')}
      </div>
    `;

    updateSelectionVisuals();

    resultsEl.querySelectorAll('[data-search-play]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        triggerRipple(btn, e);
        const idx = Number(btn.getAttribute('data-search-play'));
        launchSearchResult(currentResults[idx], idx + 1);
      });
    });

    resultsEl.querySelectorAll('[data-search-result-idx]').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('[data-fav-game]')) return;
        const idx = Number(card.getAttribute('data-search-result-idx'));
        selectedIndex = idx;
        updateSelectionVisuals();
        launchSearchResult(currentResults[idx], idx + 1);
      });
    });

    resultsEl.querySelectorAll('[data-fav-game]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        triggerRipple(btn, e);
        onToggleFavorite?.(btn.getAttribute('data-fav-game'));
      });
    });
  }

  function clearSearch({ keepFocus = false } = {}) {
    clearTimeout(debounceTimer);
    input.value = '';
    clearBtn.hidden = true;
    lastTrackedQuery = '';
    renderResults('');
    if (keepFocus) {
      input.focus();
    }
  }

  input.addEventListener('input', () => {
    const val = input.value;
    clearBtn.hidden = val.trim().length === 0;
    clearTimeout(debounceTimer);
    if (val.trim().length === 0) {
      lastTrackedQuery = '';
      renderResults('');
      return;
    }
    debounceTimer = setTimeout(() => {
      renderResults(input.value);
    }, SEARCH_DEBOUNCE_MS);
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (input.value.trim().length > 0) {
        e.preventDefault();
        clearSearch({ keepFocus: true });
      } else {
        input.blur();
      }
      return;
    }

    if (currentResults.length === 0) return;

    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      selectedIndex = (selectedIndex + 1) % currentResults.length;
      updateSelectionVisuals();
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      selectedIndex = (selectedIndex - 1 + currentResults.length) % currentResults.length;
      updateSelectionVisuals();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const targetIdx = selectedIndex >= 0 ? selectedIndex : 0;
      launchSearchResult(currentResults[targetIdx], targetIdx + 1);
    }
  });

  clearBtn.addEventListener('click', () => {
    clearSearch({ keepFocus: true });
  });

  if (query.trim().length > 0) {
    renderResults(query);
  }

  return {
    focus() {
      input.focus();
      input.select();
    },
    clear() {
      clearSearch();
    },
    getValue() {
      return input.value;
    },
    setValue(val) {
      input.value = val;
      clearBtn.hidden = val.trim().length === 0;
      renderResults(val);
    }
  };
}
