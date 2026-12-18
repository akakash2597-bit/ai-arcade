/**
 * AI Arcade — Safe LocalStorage Persistence (Scores, Profile, Settings, History, Auto-Save, Achievements)
 */

const KEYS = {
  SCORES: 'ai_arcade_scores_v1',
  RECENT: 'ai_arcade_recent_v1',
  SOUND: 'ai_arcade_sound_v1',
  PLAYS: 'ai_arcade_plays_v1',
  PROFILE: 'ai_arcade_profile_v1',
  SETTINGS: 'ai_arcade_settings_v1',
  ACHIEVEMENTS: 'ai_arcade_achievements_v1',
  DAILY: 'ai_arcade_daily_v1',
  HISTORY: 'ai_arcade_history_v1',
  AUTOSAVE: 'ai_arcade_autosave_v1',
  GAME_STATS: 'ai_arcade_gamestats_v1',
  FAVORITES: 'ai_arcade_favorites_v1'
};

export const AVATAR_OPTIONS = ['🤖', '🦊', '👾', '🚀', '⚡', '🐉'];

function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing failures gracefully
  }
}

export function getAllScores() {
  return readJson(KEYS.SCORES, {});
}

export function getHighScore(gameId) {
  const scores = getAllScores();
  return Number(scores[gameId] || 0);
}

export function saveHighScore(gameId, score) {
  const numeric = Math.max(0, Math.floor(Number(score) || 0));
  const scores = getAllScores();
  const prev = Number(scores[gameId] || 0);
  if (numeric > prev) {
    scores[gameId] = numeric;
    writeJson(KEYS.SCORES, scores);
    return { isNewBest: true, best: numeric };
  }
  return { isNewBest: false, best: prev };
}

const MAX_RECENT_GAMES = 20;
const MAX_FAVORITE_GAMES = 100;
let recentMemoryCache = null;
let favoritesMemoryCache = null;

function svgMarkupToDataUri(svgMarkup) {
  if (!svgMarkup || typeof svgMarkup !== 'string') return '';
  if (svgMarkup.startsWith('data:') || svgMarkup.startsWith('http') || svgMarkup.startsWith('assets/')) {
    return svgMarkup;
  }
  const compact = svgMarkup.replace(/\s+/g, ' ').trim();
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(compact)}`;
}

function normalizeRecentEntry(entry) {
  if (!entry || !entry.id) return null;
  const lastPlayed = Number(entry.lastPlayed ?? entry.playedAt ?? Date.now());
  return {
    id: String(entry.id),
    title: entry.title ? String(entry.title) : '',
    image: entry.image ? String(entry.image) : '',
    category: entry.category ? String(entry.category) : '',
    lastPlayed: Number.isFinite(lastPlayed) ? lastPlayed : Date.now(),
    playCount: Math.max(1, Math.floor(Number(entry.playCount) || 1))
  };
}

/**
 * Returns the recently played games sorted newest-first.
 * Uses an in-memory cache to minimize localStorage reads.
 */
export function getRecentlyPlayed() {
  if (recentMemoryCache !== null) {
    return recentMemoryCache;
  }
  const raw = readJson(KEYS.RECENT, []);
  const normalized = (Array.isArray(raw) ? raw : [])
    .map(normalizeRecentEntry)
    .filter(Boolean)
    .sort((a, b) => b.lastPlayed - a.lastPlayed)
    .slice(0, MAX_RECENT_GAMES);
  recentMemoryCache = normalized;
  return recentMemoryCache;
}

/**
 * Saves or updates a launched game in localStorage (max 20 entries, newest first).
 * Accepts a full game object { id, title, category, artSvg/image } or a string id.
 */
export function saveRecentlyPlayed(gameOrId) {
  const isObj = gameOrId && typeof gameOrId === 'object';
  const gameId = isObj ? gameOrId.id : String(gameOrId || '');
  if (!gameId) return [];

  const currentList = getRecentlyPlayed();
  const existing = currentList.find((entry) => entry.id === gameId);
  const now = Date.now();

  const image = isObj
    ? (gameOrId.image || svgMarkupToDataUri(gameOrId.artSvg) || existing?.image || '')
    : (existing?.image || '');

  const updatedEntry = {
    id: gameId,
    title: isObj ? (gameOrId.title || existing?.title || gameId) : (existing?.title || gameId),
    image,
    category: isObj ? (gameOrId.category || existing?.category || 'Arcade') : (existing?.category || 'Arcade'),
    lastPlayed: now,
    playCount: existing ? existing.playCount + 1 : 1
  };

  const nextList = [
    updatedEntry,
    ...currentList.filter((entry) => entry.id !== gameId)
  ]
    .sort((a, b) => b.lastPlayed - a.lastPlayed)
    .slice(0, MAX_RECENT_GAMES);

  recentMemoryCache = nextList;
  writeJson(KEYS.RECENT, nextList);
  return nextList;
}

/**
 * Clears all recently played entries from localStorage and memory cache.
 */
export function clearRecentlyPlayed() {
  recentMemoryCache = [];
  try {
    window.localStorage.removeItem(KEYS.RECENT);
  } catch {
    writeJson(KEYS.RECENT, []);
  }
}

export function recordRecentlyPlayed(gameOrId) {
  const gameId = gameOrId && typeof gameOrId === 'object' ? gameOrId.id : String(gameOrId || '');
  saveRecentlyPlayed(gameOrId);

  const plays = readJson(KEYS.PLAYS, {});
  plays[gameId] = Number(plays[gameId] || 0) + 1;
  writeJson(KEYS.PLAYS, plays);

  const profile = getProfile();
  profile.totalGamesPlayed += 1;
  writeJson(KEYS.PROFILE, profile);

  const stats = readJson(KEYS.GAME_STATS, {});
  const current = stats[gameId] || { plays: 0, totalSeconds: 0, lastScore: 0 };
  current.plays += 1;
  stats[gameId] = current;
  writeJson(KEYS.GAME_STATS, stats);
}

export function getLocalPlayCount(gameId) {
  const plays = readJson(KEYS.PLAYS, {});
  return Number(plays[gameId] || 0);
}

export function getUniqueGamesPlayedCount() {
  const plays = readJson(KEYS.PLAYS, {});
  return Object.keys(plays).length;
}

/* Profile */
export function getProfile() {
  const stored = readJson(KEYS.PROFILE, null);
  return {
    username: stored?.username || 'GuestPlayer',
    avatar: stored?.avatar || '🤖',
    totalGamesPlayed: Number(stored?.totalGamesPlayed || 0),
    totalPlaySeconds: Number(stored?.totalPlaySeconds || 0),
    xp: Number(stored?.xp || 0),
    favorites: Array.isArray(stored?.favorites) ? stored.favorites : []
  };
}

export function addPlayerXp(xpDelta) {
  const clean = Math.max(0, Math.floor(Number(xpDelta) || 0));
  const profile = getProfile();
  profile.xp = (profile.xp || 0) + clean;
  writeJson(KEYS.PROFILE, profile);
  return profile.xp;
}

export function updateProfile(patch) {
  const next = { ...getProfile(), ...patch };
  writeJson(KEYS.PROFILE, next);
  return next;
}

function normalizeFavoriteEntry(entry) {
  if (!entry) return null;
  if (typeof entry === 'string') {
    return {
      id: entry,
      title: entry,
      image: '',
      category: 'Arcade',
      favoritedAt: Date.now()
    };
  }
  if (!entry.id) return null;
  const favoritedAt = Number(entry.favoritedAt ?? Date.now());
  return {
    id: String(entry.id),
    title: entry.title ? String(entry.title) : String(entry.id),
    image: entry.image ? String(entry.image) : '',
    category: entry.category ? String(entry.category) : 'Arcade',
    favoritedAt: Number.isFinite(favoritedAt) ? favoritedAt : Date.now()
  };
}

function syncProfileFavorites(list) {
  const profile = getProfile();
  profile.favorites = list.map((item) => item.id);
  writeJson(KEYS.PROFILE, profile);
}

/**
 * Returns favorite games sorted newest-first, using an in-memory cache.
 */
export function getFavorites() {
  if (favoritesMemoryCache !== null) {
    return favoritesMemoryCache;
  }

  let raw = readJson(KEYS.FAVORITES, null);
  // Migrate legacy profile.favorites IDs cleanly if new key has not been written yet
  if (raw === null) {
    const legacyIds = getProfile().favorites;
    raw = Array.isArray(legacyIds) && legacyIds.length > 0 ? legacyIds : [];
    if (raw.length > 0) {
      const migrated = raw
        .map(normalizeFavoriteEntry)
        .filter(Boolean)
        .slice(0, MAX_FAVORITE_GAMES);
      favoritesMemoryCache = migrated;
      writeJson(KEYS.FAVORITES, migrated);
      return favoritesMemoryCache;
    }
  }

  favoritesMemoryCache = (Array.isArray(raw) ? raw : [])
    .map(normalizeFavoriteEntry)
    .filter(Boolean)
    .sort((a, b) => b.favoritedAt - a.favoritedAt)
    .slice(0, MAX_FAVORITE_GAMES);
  return favoritesMemoryCache;
}

/**
 * Checks whether a game ID is currently in favorites.
 */
export function isFavorite(gameId) {
  return getFavorites().some((entry) => entry.id === gameId);
}

/**
 * Adds a game to favorites (newest first, capped at 100).
 */
export function addFavorite(gameOrId) {
  const isObj = gameOrId && typeof gameOrId === 'object';
  const gameId = isObj ? gameOrId.id : String(gameOrId || '');
  if (!gameId) return getFavorites();

  const current = getFavorites();
  const existing = current.find((entry) => entry.id === gameId);
  const image = isObj
    ? (gameOrId.image || svgMarkupToDataUri(gameOrId.artSvg) || existing?.image || '')
    : (existing?.image || '');

  const newEntry = {
    id: gameId,
    title: isObj ? (gameOrId.title || existing?.title || gameId) : (existing?.title || gameId),
    image,
    category: isObj ? (gameOrId.category || existing?.category || 'Arcade') : (existing?.category || 'Arcade'),
    favoritedAt: Date.now()
  };

  const next = [newEntry, ...current.filter((entry) => entry.id !== gameId)]
    .sort((a, b) => b.favoritedAt - a.favoritedAt)
    .slice(0, MAX_FAVORITE_GAMES);

  favoritesMemoryCache = next;
  writeJson(KEYS.FAVORITES, next);
  syncProfileFavorites(next);
  return next;
}

/**
 * Removes a game ID from favorites.
 */
export function removeFavorite(gameId) {
  const next = getFavorites().filter((entry) => entry.id !== gameId);
  favoritesMemoryCache = next;
  writeJson(KEYS.FAVORITES, next);
  syncProfileFavorites(next);
  return next;
}

/**
 * Toggles favorite status for a game and returns true if now favorited, false if removed.
 */
export function toggleFavorite(gameOrId) {
  const gameId = gameOrId && typeof gameOrId === 'object' ? gameOrId.id : String(gameOrId || '');
  if (!gameId) return false;
  if (isFavorite(gameId)) {
    removeFavorite(gameId);
    return false;
  }
  addFavorite(gameOrId);
  return true;
}

/**
 * Clears all stored favorites.
 */
export function clearFavorites() {
  favoritesMemoryCache = [];
  try {
    window.localStorage.removeItem(KEYS.FAVORITES);
  } catch {
    writeJson(KEYS.FAVORITES, []);
  }
  syncProfileFavorites([]);
}

export function toggleFavoriteGame(gameOrId) {
  return toggleFavorite(gameOrId);
}

export function isFavoriteGame(gameId) {
  return isFavorite(gameId);
}

export function addPlaySeconds(gameId, seconds) {
  const clean = Math.max(0, Math.floor(seconds));
  if (!clean) return;
  const profile = getProfile();
  profile.totalPlaySeconds += clean;
  writeJson(KEYS.PROFILE, profile);

  const stats = readJson(KEYS.GAME_STATS, {});
  const current = stats[gameId] || { plays: 1, totalSeconds: 0, lastScore: 0 };
  current.totalSeconds += clean;
  stats[gameId] = current;
  writeJson(KEYS.GAME_STATS, stats);
}

/* Settings */
export function getSettings() {
  const soundFallback = readJson(KEYS.SOUND, true) !== false;
  const stored = readJson(KEYS.SETTINGS, null);
  return {
    theme: stored?.theme || 'cyber',
    musicEnabled: Boolean(stored?.musicEnabled ?? false),
    soundEnabled: stored?.soundEnabled !== undefined ? Boolean(stored.soundEnabled) : soundFallback,
    animations: stored?.animations || 'smooth',
    language: stored?.language || 'en',
    defaultDifficulty: stored?.defaultDifficulty || 'Normal'
  };
}

export function saveSettings(patch) {
  const next = { ...getSettings(), ...patch };
  writeJson(KEYS.SETTINGS, next);
  writeJson(KEYS.SOUND, next.soundEnabled);
  return next;
}

export function getSoundEnabled() {
  return getSettings().soundEnabled;
}

export function setSoundEnabled(enabled) {
  saveSettings({ soundEnabled: Boolean(enabled) });
}

/* Achievements & Daily */
export function getUnlockedAchievements() {
  return readJson(KEYS.ACHIEVEMENTS, {});
}

export function markAchievementUnlocked(id) {
  const map = getUnlockedAchievements();
  if (map[id]) return false;
  map[id] = Date.now();
  writeJson(KEYS.ACHIEVEMENTS, map);
  return true;
}

export function getDailyChallengeProgress(date) {
  const stored = readJson(KEYS.DAILY, {});
  const streak = Number(stored.streak || 0);
  const lastCompletedDate = stored.lastCompletedDate || null;

  if (stored.date !== date) {
    // Preserve streak if yesterday was completed; reset to 0 if a day was missed
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    const activeStreak = lastCompletedDate === yesterday ? streak : 0;
    return {
      date,
      completed: false,
      bestProgress: 0,
      streak: activeStreak,
      lastCompletedDate
    };
  }
  return {
    date,
    completed: Boolean(stored.completed),
    bestProgress: Number(stored.bestProgress || 0),
    streak,
    lastCompletedDate
  };
}

export function updateDailyChallengeProgress(date, score, targetScore) {
  const cur = getDailyChallengeProgress(date);
  cur.bestProgress = Math.max(cur.bestProgress || 0, score);
  if (score >= targetScore && !cur.completed) {
    cur.completed = true;
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    cur.streak = cur.lastCompletedDate === yesterday ? (cur.streak || 0) + 1 : 1;
    cur.lastCompletedDate = date;
  }
  writeJson(KEYS.DAILY, cur);
  return cur;
}

/* Game History, Stats & Auto Save */
export function recordGameHistory({ gameId, score, durationSec, difficulty }) {
  const history = readJson(KEYS.HISTORY, []);
  history.unshift({
    gameId,
    score: Math.floor(Number(score) || 0),
    durationSec: Math.max(1, Math.floor(durationSec || 1)),
    difficulty: difficulty || 'Normal',
    timestamp: Date.now()
  });
  writeJson(KEYS.HISTORY, history.slice(0, 30));

  const stats = readJson(KEYS.GAME_STATS, {});
  const cur = stats[gameId] || { plays: 1, totalSeconds: 0, lastScore: 0 };
  cur.lastScore = Math.floor(Number(score) || 0);
  stats[gameId] = cur;
  writeJson(KEYS.GAME_STATS, stats);
}

export function getGameHistory(gameId = null) {
  const history = readJson(KEYS.HISTORY, []);
  if (!Array.isArray(history)) return [];
  return gameId ? history.filter((h) => h.gameId === gameId) : history;
}

export function getGameStats(gameId) {
  const stats = readJson(KEYS.GAME_STATS, {});
  return stats[gameId] || { plays: 0, totalSeconds: 0, lastScore: 0 };
}

export function saveAutoSave(gameId, snapshot) {
  const all = readJson(KEYS.AUTOSAVE, {});
  all[gameId] = { ...snapshot, savedAt: Date.now() };
  writeJson(KEYS.AUTOSAVE, all);
}

export function getAutoSave(gameId) {
  const all = readJson(KEYS.AUTOSAVE, {});
  return all[gameId] || null;
}

export function clearAutoSave(gameId) {
  const all = readJson(KEYS.AUTOSAVE, {});
  delete all[gameId];
  writeJson(KEYS.AUTOSAVE, all);
}
