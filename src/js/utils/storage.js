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
  GAME_STATS: 'ai_arcade_gamestats_v1'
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

export function getRecentlyPlayed() {
  const list = readJson(KEYS.RECENT, []);
  return Array.isArray(list) ? list : [];
}

export function recordRecentlyPlayed(gameId) {
  const list = getRecentlyPlayed().filter((entry) => entry.id !== gameId);
  list.unshift({ id: gameId, playedAt: Date.now() });
  writeJson(KEYS.RECENT, list.slice(0, 6));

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
    favorites: Array.isArray(stored?.favorites) ? stored.favorites : []
  };
}

export function updateProfile(patch) {
  const next = { ...getProfile(), ...patch };
  writeJson(KEYS.PROFILE, next);
  return next;
}

export function toggleFavoriteGame(gameId) {
  const profile = getProfile();
  const exists = profile.favorites.includes(gameId);
  profile.favorites = exists
    ? profile.favorites.filter((id) => id !== gameId)
    : [...profile.favorites, gameId];
  writeJson(KEYS.PROFILE, profile);
  return !exists;
}

export function isFavoriteGame(gameId) {
  return getProfile().favorites.includes(gameId);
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
