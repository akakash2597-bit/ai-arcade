/**
 * AI Arcade — Progressive Instant-Play Launcher for Static SEO Game Landing Pages
 * Reuses the existing GameStage dialog and lazy-loaded GAME_LOADERS without altering game logic.
 */

import { GAMES, getGameById } from './data/games.js';
import { GAME_LOADERS } from './games/registry.js';
import { GameStage } from './components/GameModal.js';
import { getSettings, recordRecentlyPlayed, toggleFavorite } from './utils/storage.js';
import { sound } from './utils/sound.js';
import { showToast } from './utils/dom.js';

const settings = getSettings();
document.documentElement.setAttribute('data-theme', settings.theme || 'cyber');
document.documentElement.setAttribute('data-animations', settings.animations || 'smooth');

const dialogEl = document.getElementById('game-stage-dialog');
const stageRoot = document.getElementById('game-stage-root');

if (dialogEl && stageRoot) {
  const stage = new GameStage({
    dialogEl,
    rootEl: stageRoot,
    gameLoaders: GAME_LOADERS,
    getRandomGame: (excludeId) => {
      const pool = GAMES.filter((g) => g.id !== excludeId);
      return pool[Math.floor(Math.random() * pool.length)] || GAMES[0];
    },
    onLaunchGame: (id) => {
      const next = getGameById(id);
      if (next) {
        recordRecentlyPlayed(next);
        stage.open(next);
      }
    },
    onToggleFavorite: (gameId) => {
      const game = getGameById(gameId);
      const added = toggleFavorite(game || gameId);
      sound.click();
      showToast(added ? 'Added to My Favorites ♥' : 'Removed from Favorites');
      return added;
    }
  });

  document.querySelectorAll('[data-instant-launch]').forEach((trigger) => {
    trigger.addEventListener('click', (event) => {
      const gameId = trigger.getAttribute('data-instant-launch');
      const game = getGameById(gameId);
      if (!game) return;
      event.preventDefault();
      sound.click();
      recordRecentlyPlayed(game);
      stage.open(game);
    });
  });
}
