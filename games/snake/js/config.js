/**
 * Centralized game configuration constants for Snake.
 * Keeping dimensions, timing, and visual tokens in one place makes tuning trivial.
 */

export const CONFIG = {
  GRID_SIZE: 20,          // 20x20 logical board
  CANVAS_SIZE: 600,       // Internal high-DPI logical pixel canvas (30px per cell)
  BASE_STEP_MS: 125,      // Starting movement interval (ms per grid cell)
  MIN_STEP_MS: 62,        // Maximum speed cap (ms per grid cell)
  SPEED_RAMP_MS: 1.8,     // Speedup per food eaten
  FOOD_POINTS: 10,        // Standard orb score
  BONUS_POINTS: 30,       // Rare golden orb score
  BONUS_EVERY_N: 5,       // Spawn a timed golden bonus orb every N foods
  BONUS_LIFETIME_MS: 7000,// Golden orb expiration time

  STORAGE_KEYS: {
    HIGH_SCORE: 'snake_arcade_high_score_v1',
    SOUND_MUTED: 'snake_arcade_muted_v1'
  },

  COLORS: {
    BG: '#050814',
    GRID_LINE: 'rgba(42, 66, 122, 0.22)',
    HEAD: '#ffffff',
    BODY_START: '#00f0ff',
    BODY_END: '#10b981',
    FOOD: '#10b981',
    BONUS_FOOD: '#f59e0b',
    COLLISION_FLASH: '#ff3b6b'
  }
};

export const DIRECTIONS = {
  UP: { x: 0, y: -1 },
  DOWN: { x: 0, y: 1 },
  LEFT: { x: -1, y: 0 },
  RIGHT: { x: 1, y: 0 }
};
