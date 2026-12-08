/**
 * AI Arcade — Main Application Controller (Zero-Reload SPA + PWA)
 */

import { CATEGORIES, GAMES, getGameById } from './data/games.js';
import { getTodaysChallenge } from './data/achievements.js';
import { GAME_LOADERS } from './games/registry.js';
import {
  getRecentlyPlayed,
  getSettings,
  recordRecentlyPlayed,
  toggleFavoriteGame,
  updateDailyChallengeProgress
} from './utils/storage.js';
import { sound } from './utils/sound.js';
import { evaluateAchievements } from './utils/achievementEngine.js';
import { observeWebVitals, trackEvent } from './utils/analytics.js';
import { escapeHtml, showToast } from './utils/dom.js';
import { t } from './utils/i18n.js';
import { renderNavbar } from './components/Navbar.js';
import { renderHero } from './components/Hero.js';
import { renderDailyChallengeBanner } from './components/DailyChallengeBanner.js';
import { renderSearchBar } from './components/SearchBar.js';
import { renderCategoryPills } from './components/CategoryPills.js';
import { renderFeaturedCarousel } from './components/FeaturedCarousel.js';
import { renderPopularCategories } from './components/PopularCategories.js';
import {
  bindCardEvents,
  bindPlayTriggers,
  createGameCardMarkup,
  createRecentCardMarkup,
  createTrendingCardMarkup
} from './components/GameCard.js';
import { GameStage } from './components/GameModal.js';
import { renderAchievementsSection } from './components/AchievementsSection.js';
import { renderProfileSection } from './components/ProfileSection.js';
import { SettingsModal } from './components/SettingsModal.js';
import { renderAboutSection } from './components/AboutSection.js';
import { renderFooter } from './components/Footer.js';

const state = {
  activeNav: 'home',
  activeCategory: 'all',
  activeDifficulty: 'all',
  activeTag: 'all',
  searchQuery: '',
  achievementFilter: 'all'
};

const els = {
  header: document.getElementById('site-header'),
  hero: document.getElementById('home'),
  daily: document.getElementById('daily-challenge-section'),
  search: document.getElementById('search-container'),
  categories: document.getElementById('category-container'),
  featured: document.getElementById('featured-section'),
  games: document.getElementById('games'),
  newReleases: document.getElementById('new-releases-section'),
  trending: document.getElementById('trending-section'),
  popularCats: document.getElementById('popular-categories-section'),
  recent: document.getElementById('recent-section'),
  achievements: document.getElementById('achievements'),
  profile: document.getElementById('profile'),
  about: document.getElementById('about'),
  footer: document.getElementById('site-footer'),
  dialog: document.getElementById('game-stage-dialog'),
  stageRoot: document.getElementById('game-stage-root'),
  settingsDialog: document.getElementById('settings-dialog')
};

let navApi = null;
let searchApi = null;

function applySettings(settings) {
  document.documentElement.setAttribute('data-theme', settings.theme || 'cyber');
  document.documentElement.setAttribute('data-animations', settings.animations || 'smooth');
  document.documentElement.lang = settings.language || 'en';
  sound.setEnabled(settings.soundEnabled);
  sound.setMusicEnabled(settings.musicEnabled);
}

function getFilteredGames() {
  const q = state.searchQuery.trim().toLowerCase();
  return GAMES.filter((game) => {
    if (state.activeCategory !== 'all' && game.category !== state.activeCategory) return false;
    if (state.activeDifficulty !== 'all' && game.difficulty !== state.activeDifficulty) return false;
    if (state.activeTag !== 'all' && !game.tags.includes(state.activeTag)) return false;
    if (!q) return true;
    const haystack = [game.title, game.category, game.difficulty, game.aiBadge, game.description, ...game.tags].join(' ').toLowerCase();
    return haystack.includes(q);
  });
}

function scrollToSection(sectionId) {
  state.activeNav = sectionId;
  navApi?.setActive(sectionId);
  const target = document.getElementById(sectionId);
  if (target) {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  if (window.location.hash !== `#${sectionId}`) {
    history.replaceState(null, '', `#${sectionId}`);
  }
}

function notifyAchievements() {
  evaluateAchievements((ach) => {
    showToast(`🏆 Achievement Unlocked: ${ach.title}`, { variant: 'achievement' });
  });
}

function handleToggleFavorite(gameId) {
  const added = toggleFavoriteGame(gameId);
  sound.click();
  showToast(added ? 'Added to Favorite Games ♥' : 'Removed from Favorites');
  notifyAchievements();
  refreshDynamicSections();
  return added;
}

function renderFeatured() {
  renderFeaturedCarousel(els.featured, {
    games: GAMES,
    onPlayGame: launchGame,
    onToggleFavorite: handleToggleFavorite
  });
}

function renderNewReleases() {
  const newGames = GAMES.filter((g) => g.isNew);
  els.newReleases.innerHTML = `
    <div class="container">
      <div class="section-header">
        <div>
          <span class="section-kicker">Freshly Deployed</span>
          <h2 id="new-releases-heading" class="section-title">${escapeHtml(t('new_releases_title'))}</h2>
        </div>
        <p class="section-subtitle">Latest HTML5 AI modules added to the arcade.</p>
      </div>
      <div class="games-grid">
        ${newGames.map((g) => createGameCardMarkup(g, { showNewBadge: true })).join('')}
      </div>
    </div>
  `;
  bindCardEvents(els.newReleases, { onPlayGame: launchGame, onToggleFavorite: handleToggleFavorite });
}

function renderCatalog() {
  const filtered = getFilteredGames();
  const isFiltered =
    state.activeCategory !== 'all' ||
    state.activeDifficulty !== 'all' ||
    state.activeTag !== 'all' ||
    state.searchQuery.trim().length > 0;
  const headingText = state.activeCategory === 'all' ? 'All Arcade Games' : `${state.activeCategory} Games`;

  els.games.innerHTML = `
    <div class="container">
      <div class="section-header">
        <div>
          <span class="section-kicker">${isFiltered ? 'Filtered Results' : 'Full Library'}</span>
          <h2 id="games-heading" class="section-title">${escapeHtml(headingText)} (${filtered.length})</h2>
        </div>
        ${isFiltered ? '<button type="button" class="btn btn--glass btn--sm" id="reset-filters-btn">Reset Filters</button>' : ''}
      </div>

      ${filtered.length > 0 ? `
        <div class="games-grid">
          ${filtered.map((g) => createGameCardMarkup(g)).join('')}
        </div>
      ` : `
        <div class="empty-state glass">
          <h3 class="empty-state__title">No matching games found</h3>
          <p>Try clearing your search query, difficulty, or tag filters.</p>
          <button type="button" class="btn btn--primary btn--sm" id="empty-reset-btn" style="margin-top:0.9rem;">Show All Games</button>
        </div>
      `}
    </div>
  `;

  bindCardEvents(els.games, { onPlayGame: launchGame, onToggleFavorite: handleToggleFavorite });
  els.games.querySelector('#reset-filters-btn')?.addEventListener('click', resetFilters);
  els.games.querySelector('#empty-reset-btn')?.addEventListener('click', resetFilters);
}

function renderTrending() {
  const trendingGames = [...GAMES].sort((a, b) => a.trendingRank - b.trendingRank);
  els.trending.innerHTML = `
    <div class="container">
      <div class="section-header">
        <div>
          <span class="section-kicker">Most Active Today</span>
          <h2 id="trending-heading" class="section-title">${escapeHtml(t('trending_title'))}</h2>
        </div>
        <p class="section-subtitle">Top-played AI Arcade titles right now.</p>
      </div>
      <div class="trending-grid">
        ${trendingGames.map((g, idx) => createTrendingCardMarkup(g, idx + 1)).join('')}
      </div>
    </div>
  `;
  bindPlayTriggers(els.trending, launchGame);
}

function renderRecent() {
  const recentEntries = getRecentlyPlayed()
    .map((entry) => ({ ...entry, game: getGameById(entry.id) }))
    .filter((entry) => Boolean(entry.game));

  els.recent.innerHTML = `
    <div class="container">
      <div class="section-header">
        <div>
          <span class="section-kicker">Your Local Sessions</span>
          <h2 id="recent-heading" class="section-title">${escapeHtml(t('recent_title'))}</h2>
        </div>
        <p class="section-subtitle">Pick up right where you left off — stored locally in your browser.</p>
      </div>

      ${recentEntries.length > 0 ? `
        <div class="trending-grid">
          ${recentEntries.map((entry) => createRecentCardMarkup(entry.game, entry.playedAt)).join('')}
        </div>
      ` : `
        <div class="empty-state glass">
          <h3 class="empty-state__title">No games played yet</h3>
          <p>Launch any title and your recent sessions and personal bests will appear here automatically.</p>
          <button type="button" class="btn btn--primary btn--sm" data-play-game="neon-snake" style="margin-top:0.9rem;">
            Play Neon Snake AI
          </button>
        </div>
      `}
    </div>
  `;

  bindPlayTriggers(els.recent, launchGame);
}

function renderAchievements() {
  renderAchievementsSection(els.achievements, {
    filter: state.achievementFilter,
    onFilterChange: (nextFilter) => {
      state.achievementFilter = nextFilter;
      renderAchievements();
    }
  });
}

function renderProfile() {
  renderProfileSection(els.profile, {
    games: GAMES,
    onUpdateProfile: (msg) => {
      showToast(msg);
      renderNavbarSection();
      renderProfile();
    },
    onPlayGame: launchGame,
    onToggleFavorite: handleToggleFavorite
  });
}

function renderNavbarSection() {
  navApi = renderNavbar(els.header, {
    activeNav: state.activeNav,
    soundEnabled: sound.isEnabled(),
    onNavigate: scrollToSection,
    onOpenSettings: () => settingsModal.open(),
    onToggleSound: () => {
      const enabled = sound.toggle();
      navApi.setSound(enabled);
      showToast(enabled ? 'Sound effects enabled' : 'Sound effects muted');
    }
  });
}

function renderSearchSection() {
  searchApi = renderSearchBar(els.search, {
    query: state.searchQuery,
    activeDifficulty: state.activeDifficulty,
    activeTag: state.activeTag,
    onSearch: (val) => {
      state.searchQuery = val;
      renderCatalog();
    },
    onSelectDifficulty: (diff) => {
      state.activeDifficulty = diff;
      sound.click();
      renderSearchSection();
      renderCatalog();
    },
    onSelectTag: (tag) => {
      state.activeTag = tag;
      sound.click();
      renderSearchSection();
      renderCatalog();
    }
  });
}

function renderHeroSection() {
  renderHero(els.hero, {
    spotlightGame: GAMES[0],
    totalGames: GAMES.length,
    onPlayGame: launchGame,
    onBrowseGames: () => scrollToSection('games')
  });
}

function renderDailySection() {
  renderDailyChallengeBanner(els.daily, {
    games: GAMES,
    onPlayGame: launchGame
  });
}

function renderCategoriesSection() {
  renderCategoryPills(els.categories, {
    categories: CATEGORIES,
    games: GAMES,
    activeCategory: state.activeCategory,
    onSelect: (categoryId) => {
      state.activeCategory = categoryId;
      sound.click();
      renderCategoriesSection();
      renderCatalog();
    }
  });
}

function refreshDynamicSections() {
  renderHeroSection();
  renderDailySection();
  renderFeatured();
  renderCatalog();
  renderNewReleases();
  renderRecent();
  renderAchievements();
  renderProfile();
  navApi?.setSound(sound.isEnabled());
}

function resetFilters() {
  state.activeCategory = 'all';
  state.activeDifficulty = 'all';
  state.activeTag = 'all';
  state.searchQuery = '';
  renderSearchSection();
  renderCategoriesSection();
  renderCatalog();
}

const settingsModal = new SettingsModal({
  dialogEl: els.settingsDialog,
  onApplySettings: (updated) => {
    applySettings(updated);
    renderAll();
  }
});

const stage = new GameStage({
  dialogEl: els.dialog,
  rootEl: els.stageRoot,
  gameLoaders: GAME_LOADERS,
  onOpenSettings: () => settingsModal.open(),
  onToggleFavorite: handleToggleFavorite,
  onScoreUpdated: (info) => {
    // Avoid re-rendering background homepage DOM on every score tick during 60 FPS gameplay
    if (info?.gameId) {
      const daily = getTodaysChallenge(GAMES);
      if (info.gameId === daily.gameId) {
        updateDailyChallengeProgress(daily.date, info.score, daily.targetScore);
      }
      if (info.isNewBest) {
        trackEvent('new_high_score', { gameId: info.gameId, score: info.score });
      }
    }
    notifyAchievements();
  },
  onClose: () => {
    trackEvent('game_stage_close', { score: stage.currentScore, elapsedSec: stage.elapsedSeconds });
    notifyAchievements();
    refreshDynamicSections();
    if (window.location.hash.startsWith('#play/')) {
      history.replaceState(null, '', `#${state.activeNav || 'home'}`);
    }
  }
});

function launchGame(gameId, targetChallengeScore = null) {
  const game = getGameById(gameId);
  if (!game) {
    showToast('Requested game could not be found.');
    return;
  }
  sound.click();
  trackEvent('game_launch', { gameId: game.id });
  recordRecentlyPlayed(game.id);
  notifyAchievements();
  refreshDynamicSections();
  history.replaceState(null, '', `#play/${game.id}`);
  stage.open(game);
  if (targetChallengeScore !== null && targetChallengeScore > 0) {
    showToast(`🏆 Friend Challenge: Beat ${targetChallengeScore} ${game.scoreUnit}!`);
  }
}

function renderAll() {
  renderNavbarSection();
  renderHeroSection();
  renderDailySection();
  renderSearchSection();
  renderCategoriesSection();
  renderFeatured();
  renderCatalog();
  renderNewReleases();
  renderTrending();
  renderPopularCategories(els.popularCats, {
    categories: CATEGORIES,
    games: GAMES,
    onSelectCategory: (catId) => {
      state.activeCategory = catId;
      renderCategoriesSection();
      renderCatalog();
      scrollToSection('games');
    }
  });
  renderRecent();
  renderAchievements();
  renderProfile();
  renderAboutSection(els.about);
  renderFooter(els.footer, {
    onNavigate: scrollToSection,
    onSelectCategory: (catId) => {
      state.activeCategory = catId;
      renderCategoriesSection();
      renderCatalog();
      scrollToSection('games');
    }
  });
}

// Initialize Settings & Render Full App
observeWebVitals();
trackEvent('session_start');
applySettings(getSettings());
renderAll();

// Keyboard Shortcuts
window.addEventListener('keydown', (e) => {
  if (e.key === '/' && !els.dialog.open && document.activeElement?.tagName !== 'INPUT') {
    e.preventDefault();
    searchApi?.focus();
  } else if (e.key === 'p' && els.dialog.open) {
    stage.setPaused(!stage.paused);
  }
});

// Handle initial hash route without reload (supports #play/<id>?target=<score>)
function handleInitialHash() {
  const hash = window.location.hash;
  if (hash.startsWith('#play/')) {
    const raw = hash.slice('#play/'.length);
    const [id, query] = raw.split('?');
    const params = new URLSearchParams(query || '');
    const targetScore = Number(params.get('target') || 0);
    if (getGameById(id)) {
      launchGame(id, targetScore > 0 ? targetScore : null);
    }
  } else if (['#home', '#games', '#categories', '#achievements', '#profile', '#about'].includes(hash)) {
    const section = hash.slice(1);
    state.activeNav = section;
    navApi?.setActive(section);
  }
}

handleInitialHash();

// Register Offline PWA Service Worker
if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.protocol === 'http:')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
