/**
 * AI Arcade — Unified Victory / Run Completion Screen Component
 * Renders animated completion overlay with Final Score, Final Time, Best Score,
 * estimated performance tier, unlocked achievements, XP gained, and action buttons.
 */

import { escapeHtml, formatDuration, triggerRipple } from '../utils/dom.js';

export function computePerformanceTier(score, outcome) {
  if (outcome === 'victory' || score >= 800) {
    return { tier: 'S-Tier • Master', badgeClass: 'badge--new' };
  }
  if (score >= 400) {
    return { tier: 'A-Tier • Pro', badgeClass: 'badge--ai' };
  }
  if (score >= 150) {
    return { tier: 'B-Tier • Skilled', badgeClass: 'badge--hot' };
  }
  return { tier: 'C-Tier • Challenger', badgeClass: 'badge--ai' };
}

export function renderVictoryOverlay(container, {
  game,
  outcome = 'victory',
  title,
  subtitle,
  score = 0,
  bestScore = 0,
  isNewBest = false,
  elapsedSeconds = 0,
  xpGained = 0,
  totalXp = 0,
  unlockedAchievements = [],
  extraStats = [],
  onPlayAgain,
  onNextRandom,
  onShareScore,
  onReturnHome
}) {
  const { tier, badgeClass } = computePerformanceTier(score, outcome);
  const heading = title || (outcome === 'victory' ? 'Victory!' : (outcome === 'gameover' ? 'Run Complete' : 'Session Complete'));
  const icon = outcome === 'victory' ? '🏆' : (outcome === 'gameover' ? '⚡' : '🎯');

  container.innerHTML = `
    <div class="victory-card glass" role="dialog" aria-labelledby="victory-heading" aria-modal="false">
      <div class="victory-burst" aria-hidden="true">${icon}</div>
      <div class="victory-badges">
        <span class="badge ${badgeClass}">${escapeHtml(tier)} (Estimated)</span>
        ${isNewBest ? '<span class="badge badge--new">★ New Personal Best!</span>' : ''}
      </div>

      <h3 id="victory-heading" class="victory-title">${escapeHtml(heading)}</h3>
      ${subtitle ? `<p class="section-subtitle">${escapeHtml(subtitle)}</p>` : ''}

      <div class="victory-stats-grid">
        <div class="stat-chip">
          <div class="stat-chip__value" style="color:var(--accent-cyan);">${score}</div>
          <div class="stat-chip__label">Final Score</div>
        </div>
        <div class="stat-chip">
          <div class="stat-chip__value">${formatDuration(elapsedSeconds)}</div>
          <div class="stat-chip__label">Final Time</div>
        </div>
        <div class="stat-chip">
          <div class="stat-chip__value" style="color:var(--accent-emerald);">${bestScore}</div>
          <div class="stat-chip__label">Best Score</div>
        </div>
        <div class="stat-chip">
          <div class="stat-chip__value" style="color:var(--accent-amber);">+${xpGained} XP</div>
          <div class="stat-chip__label">Total: ${totalXp} XP</div>
        </div>
      </div>

      ${extraStats.length > 0 ? `
        <div class="victory-extra-stats">
          ${extraStats.map((st) => `
            <span class="hud-pill">${escapeHtml(st.label)}: <strong>${escapeHtml(String(st.value))}</strong></span>
          `).join('')}
        </div>
      ` : ''}

      ${unlockedAchievements.length > 0 ? `
        <div class="victory-achievements">
          <strong style="font-size:0.82rem; color:var(--accent-amber);">Achievements Unlocked:</strong>
          <div class="victory-ach-list">
            ${unlockedAchievements.map((ach) => `
              <span class="badge badge--new">${escapeHtml(ach.icon)} ${escapeHtml(ach.title)}</span>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <div class="victory-actions">
        <button type="button" class="btn btn--primary btn-ripple" id="victory-play-again-btn">↻ Play Again</button>
        <button type="button" class="btn btn--glass btn-ripple" id="victory-next-random-btn">🎲 Next Random Game</button>
        <button type="button" class="btn btn--glass btn-ripple" id="victory-share-btn">📤 Share Score</button>
        <button type="button" class="btn btn--glass btn-ripple" id="victory-home-btn">🏠 Return Home</button>
      </div>
    </div>
  `;

  const playAgainBtn = container.querySelector('#victory-play-again-btn');
  playAgainBtn?.addEventListener('click', (e) => {
    triggerRipple(playAgainBtn, e);
    onPlayAgain?.();
  });

  container.querySelector('#victory-next-random-btn')?.addEventListener('click', (e) => {
    triggerRipple(e.currentTarget, e);
    onNextRandom?.();
  });

  container.querySelector('#victory-share-btn')?.addEventListener('click', (e) => {
    triggerRipple(e.currentTarget, e);
    onShareScore?.();
  });

  container.querySelector('#victory-home-btn')?.addEventListener('click', (e) => {
    triggerRipple(e.currentTarget, e);
    onReturnHome?.();
  });

  // Move keyboard focus safely to primary action
  playAgainBtn?.focus();
}
