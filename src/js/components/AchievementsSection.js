/**
 * AI Arcade — Achievements Page / Section Component
 */

import { getAchievementSnapshots } from '../utils/achievementEngine.js';
import { escapeHtml } from '../utils/dom.js';
import { t } from '../utils/i18n.js';

export function renderAchievementsSection(container, { filter = 'all', onFilterChange } = {}) {
  const all = getAchievementSnapshots();
  const unlockedCount = all.filter((a) => a.unlocked).length;
  const overallPct = Math.round((unlockedCount / all.length) * 100);

  const visible = all.filter((a) => {
    if (filter === 'unlocked') return a.unlocked;
    if (filter === 'locked') return !a.unlocked;
    return true;
  });

  container.innerHTML = `
    <div class="container">
      <div class="section-header">
        <div>
          <span class="section-kicker">Milestones &amp; Trophies</span>
          <h2 id="achievements-heading" class="section-title">${escapeHtml(t('achievements_title'))} (${unlockedCount}/${all.length})</h2>
        </div>

        <div class="filter-group" role="group" aria-label="Filter achievements">
          <button type="button" class="filter-chip" data-ach-filter="all" aria-pressed="${filter === 'all'}">All</button>
          <button type="button" class="filter-chip" data-ach-filter="unlocked" aria-pressed="${filter === 'unlocked'}">Unlocked</button>
          <button type="button" class="filter-chip" data-ach-filter="locked" aria-pressed="${filter === 'locked'}">In Progress</button>
        </div>
      </div>

      <div class="glass" style="padding:1rem 1.15rem; border-radius:var(--radius-md); margin-bottom:1rem;">
        <div style="display:flex; justify-content:space-between; font-size:0.86rem; margin-bottom:0.45rem;">
          <span>Overall Completion</span>
          <strong>${overallPct}%</strong>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${overallPct}%"></div>
        </div>
      </div>

      <div class="achievements-grid">
        ${visible.map((ach) => `
          <article class="achievement-card glass ${ach.unlocked ? 'is-unlocked' : ''}">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:0.75rem;">
              <div style="display:flex; align-items:center; gap:0.65rem;">
                <span style="font-size:1.45rem;" aria-hidden="true">${ach.icon}</span>
                <div>
                  <h3 class="game-card__title" style="font-size:1rem;">${escapeHtml(ach.title)}</h3>
                  <span class="trending-meta">${ach.current} / ${ach.target}</span>
                </div>
              </div>
              <span class="badge ${ach.unlocked ? 'badge--new' : 'badge--ai'}">
                ${ach.unlocked ? '✓ Unlocked' : `${ach.pct}%`}
              </span>
            </div>
            <p class="game-card__desc">${escapeHtml(ach.description)}</p>
            <div class="progress-track">
              <div class="progress-fill" style="width:${ach.pct}%"></div>
            </div>
          </article>
        `).join('')}
      </div>
    </div>
  `;

  container.querySelectorAll('[data-ach-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      onFilterChange?.(btn.getAttribute('data-ach-filter'));
    });
  });
}
