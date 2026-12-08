/**
 * AI Arcade — Daily Challenge Banner Component
 */

import { getTodaysChallenge } from '../data/achievements.js';
import { getDailyChallengeProgress } from '../utils/storage.js';
import { escapeHtml } from '../utils/dom.js';
import { t } from '../utils/i18n.js';

export function renderDailyChallengeBanner(container, { games, onPlayGame }) {
  const challenge = getTodaysChallenge(games);
  const progress = getDailyChallengeProgress(challenge.date);
  const best = Math.min(challenge.targetScore, progress.bestProgress || 0);
  const pct = Math.round((best / challenge.targetScore) * 100);

  container.innerHTML = `
    <div class="container">
      <div class="daily-banner glass" aria-label="Daily Challenge">
        <div class="daily-banner__info">
          <span class="daily-banner__kicker">
            <span aria-hidden="true">⚡</span>
            ${escapeHtml(t('daily_kicker'))} • ${escapeHtml(challenge.date)} • 🔥 ${progress.streak || 0}d Streak
          </span>
          <h2 class="game-card__title">
            ${escapeHtml(challenge.gameTitle)} — Target ${challenge.targetScore} pts
          </h2>
          <p class="section-subtitle">
            ${progress.completed
              ? 'Challenge completed today! Trophy progress unlocked.'
              : `Score ${challenge.targetScore}+ points in a single run (${best}/${challenge.targetScore}).`}
          </p>
          <div class="progress-track" style="max-width:340px; margin-top:0.25rem;" aria-label="Daily challenge progress ${pct}%">
            <div class="progress-fill" style="width:${pct}%"></div>
          </div>
        </div>

        <div class="daily-banner__actions">
          <span class="badge ${progress.completed ? 'badge--new' : 'badge--ai'}">
            ${progress.completed ? '✓ Completed' : `${pct}% Complete`}
          </span>
          <button type="button" class="btn btn--primary btn--sm" data-play-game="${escapeHtml(challenge.gameId)}">
            ${progress.completed ? 'Replay Challenge' : 'Play Daily Challenge'}
          </button>
        </div>
      </div>
    </div>
  `;

  container.querySelector('[data-play-game]')?.addEventListener('click', () => {
    onPlayGame?.(challenge.gameId);
  });
}
