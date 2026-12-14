/**
 * AI Arcade — Achievement Evaluation & Notification Engine
 */

import { ACHIEVEMENTS, getTodaysChallenge } from '../data/achievements.js';
import { GAMES } from '../data/games.js';
import {
  getAllScores,
  getDailyChallengeProgress,
  getFavorites,
  getProfile,
  getUniqueGamesPlayedCount,
  getUnlockedAchievements,
  markAchievementUnlocked
} from './storage.js';
import { sound } from './sound.js';

export function buildAchievementContext() {
  const profile = getProfile();
  profile.favorites = getFavorites().map((f) => f.id);
  const scores = getAllScores();
  const maxScore = Math.max(0, ...Object.values(scores).map(Number));
  const daily = getTodaysChallenge(GAMES);
  const dailyState = getDailyChallengeProgress(daily.date);

  return {
    profile,
    scores,
    maxScore,
    uniqueGamesPlayed: getUniqueGamesPlayedCount(),
    dailyCompleted: Boolean(dailyState.completed)
  };
}

export function getAchievementSnapshots() {
  const ctx = buildAchievementContext();
  const unlockedMap = getUnlockedAchievements();

  return ACHIEVEMENTS.map((ach) => {
    const current = Math.min(ach.target, Math.max(0, Math.floor(ach.measure(ctx))));
    const unlocked = Boolean(unlockedMap[ach.id]) || current >= ach.target;
    const pct = Math.round((current / ach.target) * 100);
    return {
      ...ach,
      current,
      unlocked,
      unlockedAt: unlockedMap[ach.id] || null,
      pct
    };
  });
}

export function evaluateAchievements(onUnlock) {
  const ctx = buildAchievementContext();
  const newlyUnlocked = [];

  for (const ach of ACHIEVEMENTS) {
    const progress = ach.measure(ctx);
    if (progress >= ach.target) {
      const added = markAchievementUnlocked(ach.id);
      if (added) {
        newlyUnlocked.push(ach);
        sound.achievement();
        onUnlock?.(ach);
      }
    }
  }
  return newlyUnlocked;
}
