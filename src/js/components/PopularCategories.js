/**
 * AI Arcade — Popular Categories Section Component
 */

import { escapeHtml, formatCompactNumber } from '../utils/dom.js';
import { t } from '../utils/i18n.js';

export function renderPopularCategories(container, { categories, games, onSelectCategory }) {
  const realCategories = categories
    .filter((c) => c.id !== 'all')
    .map((cat) => {
      const matching = games.filter((g) => g.category === cat.id);
      const totalPlays = matching.reduce((sum, g) => sum + g.plays, 0);
      return {
        ...cat,
        count: matching.length,
        totalPlays
      };
    })
    .sort((a, b) => b.totalPlays - a.totalPlays);

  container.innerHTML = `
    <div class="container">
      <div class="section-header">
        <div>
          <span class="section-kicker">Browse By Genre</span>
          <h2 id="popular-cats-heading" class="section-title">${escapeHtml(t('popular_cats_title'))}</h2>
        </div>
        <p class="section-subtitle">Tap any genre to filter the arcade catalog instantly.</p>
      </div>

      <div class="popular-cat-grid">
        ${realCategories.map((cat) => `
          <button type="button" class="popular-cat-card glass" data-pop-cat="${escapeHtml(cat.id)}">
            <div style="display:flex; align-items:center; gap:0.85rem;">
              <span class="popular-cat-icon" aria-hidden="true">${cat.icon}</span>
              <div>
                <div class="game-card__title" style="font-size:1.02rem;">${escapeHtml(cat.label)}</div>
                <div class="trending-meta">${cat.count} ${cat.count === 1 ? 'game' : 'games'} • ${formatCompactNumber(cat.totalPlays)} plays</div>
              </div>
            </div>
            <span class="badge badge--ai">Explore →</span>
          </button>
        `).join('')}
      </div>
    </div>
  `;

  container.querySelectorAll('[data-pop-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      onSelectCategory?.(btn.getAttribute('data-pop-cat'));
    });
  });
}
