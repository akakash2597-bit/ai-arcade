/**
 * AI Arcade — Category Filter Pills Component
 */

import { escapeHtml } from '../utils/dom.js';

export function renderCategoryPills(container, { categories, games, activeCategory, onSelect }) {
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
  `;

  container.querySelectorAll('[data-category]').forEach((btn) => {
    btn.addEventListener('click', () => {
      onSelect?.(btn.getAttribute('data-category'));
    });
  });
}
