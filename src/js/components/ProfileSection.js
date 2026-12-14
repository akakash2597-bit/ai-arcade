/**
 * AI Arcade — Guest Player Profile Component
 */

import { AVATAR_OPTIONS, getFavorites, getGameHistory, getProfile, updateProfile } from '../utils/storage.js';
import { getAchievementSnapshots } from '../utils/achievementEngine.js';
import { escapeHtml, formatDuration, formatRelativeTime } from '../utils/dom.js';
import { t } from '../utils/i18n.js';
import { bindCardEvents, createGameCardMarkup } from './GameCard.js';

export function renderProfileSection(container, { games, onUpdateProfile, onPlayGame, onToggleFavorite }) {
  const profile = getProfile();
  const achievements = getAchievementSnapshots();
  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const hoursPlayed = (profile.totalPlaySeconds / 3600).toFixed(2);
  const favIds = new Set(getFavorites().map((f) => f.id));
  const favoriteGames = games.filter((g) => favIds.has(g.id));
  const recentHistory = getGameHistory().slice(0, 5);

  container.innerHTML = `
    <div class="container">
      <div class="section-header">
        <div>
          <span class="section-kicker">Guest Identity</span>
          <h2 id="profile-heading" class="section-title">${escapeHtml(t('profile_title'))}</h2>
        </div>
        <p class="section-subtitle">Local profile, stats, and favorite games stored directly on your device.</p>
      </div>

      <div class="profile-card glass">
        <div class="profile-identity">
          <div class="avatar-preview" aria-label="Selected avatar">${escapeHtml(profile.avatar)}</div>
          <div style="flex:1; min-width:220px;">
            <form class="profile-name-form" id="profile-name-form">
              <label class="sr-only" for="profile-username-input">Guest Username</label>
              <input
                id="profile-username-input"
                class="glass-input"
                type="text"
                maxlength="20"
                value="${escapeHtml(profile.username)}"
                placeholder="GuestPlayer"
              >
              <button type="submit" class="btn btn--primary btn--sm">Save Name</button>
            </form>

            <div class="avatar-picker" role="group" aria-label="Choose avatar">
              ${AVATAR_OPTIONS.map((av) => `
                <button
                  type="button"
                  class="avatar-option"
                  data-avatar="${escapeHtml(av)}"
                  aria-pressed="${profile.avatar === av}"
                  aria-label="Avatar ${escapeHtml(av)}"
                >${escapeHtml(av)}</button>
              `).join('')}
            </div>
          </div>
        </div>

        <div class="profile-stats-grid" aria-label="Player statistics">
          <div class="stat-chip">
            <div class="stat-chip__value">${profile.totalGamesPlayed}</div>
            <div class="stat-chip__label">Games Played</div>
          </div>
          <div class="stat-chip">
            <div class="stat-chip__value">${hoursPlayed} hrs</div>
            <div class="stat-chip__label">Hours Played</div>
          </div>
          <div class="stat-chip">
            <div class="stat-chip__value">${unlockedCount}/${achievements.length}</div>
            <div class="stat-chip__label">Achievements</div>
          </div>
          <div class="stat-chip">
            <div class="stat-chip__value">${favoriteGames.length}</div>
            <div class="stat-chip__label">Favorite Games</div>
          </div>
        </div>

        <div>
          <h3 class="game-card__title" style="margin-bottom:0.75rem;">Favorite Games</h3>
          ${favoriteGames.length > 0 ? `
            <div class="games-grid">
              ${favoriteGames.map((g) => createGameCardMarkup(g)).join('')}
            </div>
          ` : `
            <div class="empty-state glass" style="padding:1.25rem;">
              <p>Tap the ♥ icon on any game card to pin your favorites here.</p>
            </div>
          `}
        </div>

        <div>
          <h3 class="game-card__title" style="margin-bottom:0.65rem;">Recent Game History</h3>
          ${recentHistory.length > 0 ? `
            <div class="history-list">
              ${recentHistory.map((item) => {
                const game = games.find((g) => g.id === item.gameId);
                return `
                  <div class="history-item">
                    <span><strong>${escapeHtml(game ? game.title : item.gameId)}</strong> (${escapeHtml(item.difficulty)})</span>
                    <span>${item.score} pts • ${formatDuration(item.durationSec)} • ${escapeHtml(formatRelativeTime(item.timestamp))}</span>
                  </div>
                `;
              }).join('')}
            </div>
          ` : `
            <p class="section-subtitle">Complete or exit a game session to log your match history.</p>
          `}
        </div>
      </div>
    </div>
  `;

  bindCardEvents(container, { onPlayGame, onToggleFavorite });

  container.querySelector('#profile-name-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = container.querySelector('#profile-username-input');
    const clean = input.value.trim() || 'GuestPlayer';
    updateProfile({ username: clean });
    onUpdateProfile?.(`Username updated to ${clean}`);
  });

  container.querySelectorAll('[data-avatar]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const avatar = btn.getAttribute('data-avatar');
      updateProfile({ avatar });
      onUpdateProfile?.(`Avatar updated to ${avatar}`);
    });
  });
}
