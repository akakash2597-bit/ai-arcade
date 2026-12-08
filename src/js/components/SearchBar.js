/**
 * AI Arcade — Search Bar + Difficulty & Tag Filters Component
 */

import { DIFFICULTY_FILTERS, POPULAR_TAGS } from '../data/games.js';
import { escapeHtml } from '../utils/dom.js';
import { t } from '../utils/i18n.js';

export function renderSearchBar(container, {
  query = '',
  activeDifficulty = 'all',
  activeTag = 'all',
  onSearch,
  onSelectDifficulty,
  onSelectTag
}) {
  container.innerHTML = `
    <div class="search-shell glass" role="search">
      <svg class="search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="11" cy="11" r="8"/>
        <path d="m21 21-4.3-4.3"/>
      </svg>
      <label class="sr-only" for="arcade-search-input">Search AI Arcade games</label>
      <input
        id="arcade-search-input"
        class="search-input"
        type="search"
        value="${escapeHtml(query)}"
        placeholder="${escapeHtml(t('search_placeholder'))}"
        autocomplete="off"
      >
      <kbd class="search-kbd" aria-hidden="true">/</kbd>
      <button type="button" class="search-clear" id="search-clear-btn" ${query ? '' : 'hidden'}>Clear</button>
    </div>

    <div class="filter-subrow">
      <div class="filter-group" role="group" aria-label="Filter by difficulty">
        <span class="filter-label">Difficulty:</span>
        ${DIFFICULTY_FILTERS.map((diff) => `
          <button
            type="button"
            class="filter-chip"
            data-diff-filter="${escapeHtml(diff.id)}"
            aria-pressed="${activeDifficulty === diff.id}"
          >${escapeHtml(diff.label)}</button>
        `).join('')}
      </div>

      <div class="filter-group" role="group" aria-label="Filter by tag">
        <span class="filter-label">Tags:</span>
        <button type="button" class="filter-chip" data-tag-filter="all" aria-pressed="${activeTag === 'all'}">All</button>
        ${POPULAR_TAGS.map((tag) => `
          <button
            type="button"
            class="filter-chip"
            data-tag-filter="${escapeHtml(tag)}"
            aria-pressed="${activeTag === tag}"
          >#${escapeHtml(tag)}</button>
        `).join('')}
      </div>
    </div>
  `;

  const input = container.querySelector('#arcade-search-input');
  const clearBtn = container.querySelector('#search-clear-btn');

  input.addEventListener('input', () => {
    const val = input.value;
    clearBtn.hidden = val.trim().length === 0;
    onSearch?.(val);
  });

  clearBtn.addEventListener('click', () => {
    input.value = '';
    clearBtn.hidden = true;
    onSearch?.('');
    input.focus();
  });

  container.querySelectorAll('[data-diff-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      onSelectDifficulty?.(btn.getAttribute('data-diff-filter'));
    });
  });

  container.querySelectorAll('[data-tag-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tag = btn.getAttribute('data-tag-filter');
      onSelectTag?.(activeTag === tag && tag !== 'all' ? 'all' : tag);
    });
  });

  return {
    focus() {
      input.focus();
    },
    setValue(val) {
      input.value = val;
      clearBtn.hidden = val.trim().length === 0;
    }
  };
}
