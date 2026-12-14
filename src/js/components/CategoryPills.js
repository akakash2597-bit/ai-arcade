/**
 * AI Arcade — Category, Difficulty & Tag Filter Pills Component
 */

import { DIFFICULTY_FILTERS, POPULAR_TAGS } from '../data/games.js';
import { escapeHtml } from '../utils/dom.js';

export function renderCategoryPills(container, {
  categories,
  games,
  activeCategory,
  activeDifficulty = 'all',
  activeTag = 'all',
  onSelect,
  onSelectDifficulty,
  onSelectTag
}) {
  const countFor = (catId) => {
    if (catId === 'all') return games.length;
    return games.filter((g) => g.category === catId).length;
  };

  container.innerHTML = `
    <div class="category-strip" role="group" aria-label="Game categories">
      ${categories.map((cat) => {
        const isActive = activeCategory === cat.id;
        return `
          <button
            type="button"
            class="category-pill"
            data-category="${escapeHtml(cat.id)}"
            aria-pressed="${isActive}"
          >
            <span aria-hidden="true">${cat.icon}</span>
            <span>${escapeHtml(cat.label)}</span>
            <span class="category-count">${countFor(cat.id)}</span>
          </button>
        `;
      }).join('')}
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

  container.querySelectorAll('[data-category]').forEach((btn) => {
    btn.addEventListener('click', () => {
      onSelect?.(btn.getAttribute('data-category'));
    });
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
}
