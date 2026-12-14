/**
 * AI Arcade — Lazy-Loaded Game Registry (25 Titles)
 * Dynamically imports each game module only when launched to stay within the initial load budget.
 */

export const GAME_LOADERS = {
  'neon-snake': async () => (await import('./neon-snake.js')).mountNeonSnake,
  'cyber-pong': async () => (await import('./cyber-pong.js')).mountCyberPong,
  'quantum-ttt': async () => (await import('./quantum-ttt.js')).mountQuantumTtt,
  'memory-matrix': async () => (await import('./memory-matrix.js')).mountMemoryMatrix,
  'asteroid-blaster': async () => (await import('./asteroid-blaster.js')).mountAsteroidBlaster,
  'reflex-pulse': async () => (await import('./reflex-pulse.js')).mountReflexPulse,

  '2048': async () => (await import('./game-2048.js')).mount2048,
  'sudoku': async () => (await import('./sudoku.js')).mountSudoku,
  'minesweeper': async () => (await import('./minesweeper.js')).mountMinesweeper,
  'flappy-bird': async () => (await import('./flappy-bird.js')).mountFlappyBird,
  'breakout': async () => (await import('./breakout.js')).mountBreakout,
  'tetris': async () => (await import('./tetris.js')).mountTetris,
  'space-invaders': async () => (await import('./space-invaders.js')).mountSpaceInvaders,
  'connect-four': async () => (await import('./connect-four.js')).mountConnectFour,
  'checkers': async () => (await import('./checkers.js')).mountCheckers,
  'reaction-test': async () => (await import('./reaction-test.js')).mountReactionTest,
  'typing-speed': async () => (await import('./typing-speed.js')).mountTypingSpeed,
  'bubble-shooter': async () => (await import('./bubble-shooter.js')).mountBubbleShooter,
  'color-sort': async () => (await import('./color-sort.js')).mountColorSort,
  'simon-says': async () => (await import('./simon-says.js')).mountSimonSays,
  'memory-match': async () => (await import('./memory-match.js')).mountMemoryMatch,
  'stack-tower': async () => (await import('./stack-tower.js')).mountStackTower,
  'number-merge': async () => (await import('./number-merge.js')).mountNumberMerge,
  'reversi': async () => (await import('./reversi.js')).mountReversi,
  'sliding-puzzle': async () => (await import('./sliding-puzzle.js')).mountSlidingPuzzle
};
