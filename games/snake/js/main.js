/**
 * Snake — Application Entry Point
 * Wires DOM elements, AudioManager, InputController, and the 60 FPS SnakeGame engine.
 */

import { AudioManager } from './audio.js';
import { SnakeGame } from './game.js';
import { InputController } from './input.js';

const dom = {
  boardFrame: document.getElementById('board-frame'),
  canvas: document.getElementById('snake-canvas'),
  scoreValue: document.getElementById('score-value'),
  highScoreValue: document.getElementById('high-score-value'),
  speedValue: document.getElementById('speed-value'),

  soundBtn: document.getElementById('sound-btn'),
  soundIcon: document.getElementById('sound-icon'),
  pauseBtn: document.getElementById('pause-btn'),
  pauseIcon: document.getElementById('pause-icon'),
  pauseText: document.getElementById('pause-text'),
  restartBtn: document.getElementById('restart-btn'),

  startOverlay: document.getElementById('start-overlay'),
  startPlayBtn: document.getElementById('start-play-btn'),

  pauseOverlay: document.getElementById('pause-overlay'),
  resumeBtn: document.getElementById('resume-btn'),
  pauseRestartBtn: document.getElementById('pause-restart-btn'),

  gameoverOverlay: document.getElementById('gameover-overlay'),
  gameoverBadge: document.getElementById('gameover-badge'),
  gameoverTitle: document.getElementById('gameover-title'),
  gameoverReason: document.getElementById('gameover-reason'),
  finalScore: document.getElementById('final-score'),
  finalHighScore: document.getElementById('final-high-score'),
  gameoverRestartBtn: document.getElementById('gameover-restart-btn'),

  dpadButtons: document.querySelectorAll('.dpad-btn')
};

const audio = new AudioManager();

function updateSoundUi(muted) {
  dom.soundBtn.setAttribute('aria-pressed', String(!muted));
  dom.soundIcon.textContent = muted ? '🔇' : '🔊';
}

function triggerBoardShake() {
  dom.boardFrame.classList.remove('is-shaking');
  // Force reflow so rapid consecutive restarts still replay the animation
  void dom.boardFrame.offsetWidth;
  dom.boardFrame.classList.add('is-shaking');
}

const game = new SnakeGame({
  canvas: dom.canvas,
  audio,
  onShake: triggerBoardShake,
  onHudChange: ({ score, highScore, speedLabel }) => {
    dom.scoreValue.textContent = String(score);
    dom.highScoreValue.textContent = String(highScore);
    dom.speedValue.textContent = speedLabel;
  },
  onStateChange: ({ status, reason, score, highScore, isNewHighScore }) => {
    dom.startOverlay.hidden = status !== 'ready';
    dom.pauseOverlay.hidden = status !== 'paused';
    dom.gameoverOverlay.hidden = status !== 'gameover';

    const isPaused = status === 'paused';
    dom.pauseIcon.textContent = isPaused ? '▶' : '⏸';
    dom.pauseText.textContent = isPaused ? 'Resume' : 'Pause';

    if (status === 'gameover') {
      dom.finalScore.textContent = String(score ?? 0);
      dom.finalHighScore.textContent = String(highScore ?? 0);
      dom.gameoverReason.textContent = reason || 'Game over.';

      if (isNewHighScore) {
        dom.gameoverBadge.textContent = '★ New High Score!';
        dom.gameoverBadge.className = 'overlay-tag overlay-tag--best';
        dom.gameoverTitle.textContent = 'Record Broken!';
      } else {
        dom.gameoverBadge.textContent = 'Game Over';
        dom.gameoverBadge.className = 'overlay-tag overlay-tag--danger';
        dom.gameoverTitle.textContent = 'Collision Detected';
      }
    }
  }
});

// Unified Touch + Keyboard Controls
new InputController({
  canvas: dom.canvas,
  dpadButtons: dom.dpadButtons,
  onDirection: (dir) => game.queueDirection(dir),
  onPauseToggle: () => game.togglePause(),
  onRestart: () => game.restart(),
  onMuteToggle: () => {
    const muted = audio.toggleMute();
    updateSoundUi(muted);
  }
});

// Button Event Wiring
dom.startPlayBtn.addEventListener('click', () => game.startGame());
dom.pauseBtn.addEventListener('click', () => game.togglePause());
dom.resumeBtn.addEventListener('click', () => game.resume());
dom.restartBtn.addEventListener('click', () => game.restart());
dom.pauseRestartBtn.addEventListener('click', () => game.restart());
dom.gameoverRestartBtn.addEventListener('click', () => game.restart());

dom.soundBtn.addEventListener('click', () => {
  const muted = audio.toggleMute();
  updateSoundUi(muted);
});

// Auto-pause cleanly if the player switches browser tabs
document.addEventListener('visibilitychange', () => {
  if (document.hidden && game.status === 'playing') {
    game.pause();
  }
});

// Initialize UI & Start 60 FPS loop
updateSoundUi(audio.isMuted());
game.startLoop();
