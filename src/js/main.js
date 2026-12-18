/**
 * AI Arcade — Main Application Controller (Zero-Reload SPA + PWA)
 */

import { CATEGORIES, GAMES, getGameById } from './data/games.js';
import { getTodaysChallenge } from './data/achievements.js';
import { GAME_LOADERS } from './games/registry.js';
import {
  getSettings,
  recordRecentlyPlayed,
  toggleFavorite,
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
  createTrendingCardMarkup,
  syncFavoriteButtonState
} from './components/GameCard.js';
import { renderContinuePlayingSection, resetContinuePlayingCache } from './components/ContinuePlayingSection.js';
import { renderFavoritesSection, resetFavoritesCache } from './components/FavoritesSection.js';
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
  main: document.getElementById('main-content'),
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
  favorites: document.getElementById('favorites-section'),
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
  if (els.main?.hasAttribute('data-searching') && sectionId !== 'home') {
    searchApi?.clear?.();
  }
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
  const unlocked = evaluateAchievements((ach) => {
    showToast(`🏆 Achievement Unlocked: ${ach.title}`, { variant: 'achievement' });
  });
  return unlocked;
}

function handleToggleFavorite(gameId) {
  const game = getGameById(gameId);
  const added = toggleFavorite(game || gameId);
  sound.click();
  syncFavoriteButtonState(gameId, added, { animate: true });
  showToast(added ? 'Added to My Favorites ♥' : 'Removed from Favorites');
  const unlocked = notifyAchievements();
  renderFavorites();
  renderProfile();
  if (unlocked.length > 0) {
    renderHeroSection();
    renderAchievements();
  }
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
  const newGames = GAMES.filter((g) => g.isNew).slice(0, 6);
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
  const trendingGames = [...GAMES].sort((a, b) => a.trendingRank - b.trendingRank).slice(0, 6);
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
  renderContinuePlayingSection(els.recent, {
    getGameById,
    onPlayGame: launchGame,
    onToggleFavorite: handleToggleFavorite,
    onCleared: () => {
      showToast('Continue Playing history cleared');
    }
  });
}

function renderFavorites() {
  renderFavoritesSection(els.favorites, {
    getGameById,
    onPlayGame: launchGame,
    onRemoved: (id) => {
      syncFavoriteButtonState(id, false, { animate: true });
      showToast('Removed from My Favorites');
      renderProfile();
      renderAchievements();
    },
    onCleared: () => {
      GAMES.forEach((g) => syncFavoriteButtonState(g.id, false, { animate: false }));
      showToast('My Favorites collection cleared');
      renderProfile();
      renderAchievements();
    }
  });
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
    games: GAMES,
    query: state.searchQuery,
    onSearchStateChange: (trimmed, isActive) => {
      state.searchQuery = trimmed;
      if (isActive) {
        els.main?.setAttribute('data-searching', 'true');
      } else {
        els.main?.removeAttribute('data-searching');
      }
    },
    onPlayGame: launchGame,
    onToggleFavorite: handleToggleFavorite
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
    activeDifficulty: state.activeDifficulty,
    activeTag: state.activeTag,
    onSelect: (categoryId) => {
      state.activeCategory = categoryId;
      sound.click();
      renderCategoriesSection();
      renderCatalog();
    },
    onSelectDifficulty: (diff) => {
      state.activeDifficulty = diff;
      sound.click();
      renderCategoriesSection();
      renderCatalog();
    },
    onSelectTag: (tag) => {
      state.activeTag = tag;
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
  renderFavorites();
  renderAchievements();
  renderProfile();
  navApi?.setSound(sound.isEnabled());
}

function resetFilters() {
  state.activeCategory = 'all';
  state.activeDifficulty = 'all';
  state.activeTag = 'all';
  state.searchQuery = '';
  els.main?.removeAttribute('data-searching');
  searchApi?.clear?.();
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
  getRandomGame: (excludeId) => {
    const pool = GAMES.filter((g) => g.id !== excludeId);
    return pool[Math.floor(Math.random() * pool.length)] || GAMES[0];
  },
  onLaunchGame: (id) => launchGame(id),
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
  recordRecentlyPlayed(game);
  notifyAchievements();
  // Defer full background DOM rebuild until stage closes; update only Continue Playing cleanly
  renderRecent();
  history.replaceState(null, '', `#play/${game.id}`);
  stage.open(game);
  if (targetChallengeScore !== null && targetChallengeScore > 0) {
    showToast(`🏆 Friend Challenge: Beat ${targetChallengeScore} ${game.scoreUnit}!`);
  }
}

function renderAll() {
  resetContinuePlayingCache();
  resetFavoritesCache();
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
  renderFavorites();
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
const initialSearchQuery = new URLSearchParams(window.location.search).get('q');
if (initialSearchQuery && initialSearchQuery.trim()) {
  state.searchQuery = initialSearchQuery.trim();
}
renderAll();

// Keyboard Shortcuts (Ctrl+K, /, Esc, Pause)
window.addEventListener('keydown', (e) => {
  const activeTag = document.activeElement?.tagName;
  if (els.dialog.open) {
    // Never hijack 'p' while user is typing in an input inside a game (e.g., Typing Speed Test)
    if (e.key.toLowerCase() === 'p' && activeTag !== 'INPUT' && activeTag !== 'TEXTAREA') {
      stage.setPaused(!stage.paused);
    }
    return;
  }

  const isTypingInOtherInput =
    document.activeElement?.tagName === 'INPUT' &&
    document.activeElement?.id !== 'arcade-search-input';

  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    document.getElementById('universal-search-section')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    searchApi?.focus();
    return;
  }

  if (e.key === '/' && !isTypingInOtherInput && document.activeElement?.tagName !== 'TEXTAREA') {
    e.preventDefault();
    document.getElementById('universal-search-section')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    searchApi?.focus();
    return;
  }

  if (e.key === 'Escape' && searchApi?.getValue()?.trim()) {
    e.preventDefault();
    searchApi.clear();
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

// Refresh relative timestamps when user returns to tab without rebuilding DOM
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    renderRecent();
  }
});

// Register Offline PWA Service Worker
if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.protocol === 'http:')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
