/**
 * AI Arcade — Lazy-Loaded Game Registry
 * Dynamically imports each game module only when launched for fast initial page load.
 */

export const GAME_LOADERS = {
  'neon-snake': async () => (await import('./neon-snake.js')).mountNeonSnake,
  'cyber-pong': async () => (await import('./cyber-pong.js')).mountCyberPong,
  'quantum-ttt': async () => (await import('./quantum-ttt.js')).mountQuantumTtt,
  'memory-matrix': async () => (await import('./memory-matrix.js')).mountMemoryMatrix,
  'asteroid-blaster': async () => (await import('./asteroid-blaster.js')).mountAsteroidBlaster,
  'reflex-pulse': async () => (await import('./reflex-pulse.js')).mountReflexPulse
};
