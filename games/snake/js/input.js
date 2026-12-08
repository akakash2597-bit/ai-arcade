/**
 * Unified Keyboard & Touch Input Controller.
 * Supports Arrow keys, WASD, canvas swipe gestures, on-screen D-Pad buttons,
 * and shortcut actions (Pause/Resume, Restart, Mute).
 */

import { DIRECTIONS } from './config.js';

const KEY_TO_DIR = {
  ArrowUp: DIRECTIONS.UP,
  KeyW: DIRECTIONS.UP,
  ArrowDown: DIRECTIONS.DOWN,
  KeyS: DIRECTIONS.DOWN,
  ArrowLeft: DIRECTIONS.LEFT,
  KeyA: DIRECTIONS.LEFT,
  ArrowRight: DIRECTIONS.RIGHT,
  KeyD: DIRECTIONS.RIGHT
};

export class InputController {
  constructor({ canvas, dpadButtons, onDirection, onPauseToggle, onRestart, onMuteToggle }) {
    this.canvas = canvas;
    this.dpadButtons = dpadButtons;
    this.onDirection = onDirection;
    this.onPauseToggle = onPauseToggle;
    this.onRestart = onRestart;
    this.onMuteToggle = onMuteToggle;

    this.swipeOrigin = null;
    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleTouchStart = this.handleTouchStart.bind(this);
    this.handleTouchMove = this.handleTouchMove.bind(this);
    this.handleTouchEnd = this.handleTouchEnd.bind(this);

    this.bindEvents();
  }

  bindEvents() {
    window.addEventListener('keydown', this.handleKeyDown);

    // Canvas swipe detection for mobile devices
    this.canvas.addEventListener('touchstart', this.handleTouchStart, { passive: true });
    this.canvas.addEventListener('touchmove', this.handleTouchMove, { passive: false });
    this.canvas.addEventListener('touchend', this.handleTouchEnd, { passive: true });

    // On-screen D-Pad buttons
    const dpadMap = {
      up: DIRECTIONS.UP,
      down: DIRECTIONS.DOWN,
      left: DIRECTIONS.LEFT,
      right: DIRECTIONS.RIGHT
    };

    this.dpadButtons.forEach((btn) => {
      const handler = (e) => {
        e.preventDefault();
        const dir = dpadMap[btn.getAttribute('data-dir')];
        if (dir) this.onDirection?.(dir);
      };
      btn.addEventListener('pointerdown', handler);
    });
  }

  handleKeyDown(event) {
    const dir = KEY_TO_DIR[event.code];
    if (dir) {
      event.preventDefault();
      this.onDirection?.(dir);
      return;
    }

    if (event.code === 'Space' || event.code === 'KeyP') {
      event.preventDefault();
      this.onPauseToggle?.();
    } else if (event.code === 'KeyR') {
      event.preventDefault();
      this.onRestart?.();
    } else if (event.code === 'KeyM') {
      event.preventDefault();
      this.onMuteToggle?.();
    }
  }

  handleTouchStart(event) {
    const touch = event.touches[0];
    if (touch) {
      this.swipeOrigin = { x: touch.clientX, y: touch.clientY };
    }
  }

  handleTouchMove(event) {
    if (!this.swipeOrigin) return;
    // Prevent accidental scroll while swiping on the game board
    event.preventDefault();
    const touch = event.touches[0];
    if (!touch) return;

    const dx = touch.clientX - this.swipeOrigin.x;
    const dy = touch.clientY - this.swipeOrigin.y;
    const threshold = 22;

    if (Math.max(Math.abs(dx), Math.abs(dy)) >= threshold) {
      if (Math.abs(dx) > Math.abs(dy)) {
        this.onDirection?.(dx > 0 ? DIRECTIONS.RIGHT : DIRECTIONS.LEFT);
      } else {
        this.onDirection?.(dy > 0 ? DIRECTIONS.DOWN : DIRECTIONS.UP);
      }
      // Reset origin so continuous swipes can chain turns cleanly
      this.swipeOrigin = { x: touch.clientX, y: touch.clientY };
    }
  }

  handleTouchEnd() {
    this.swipeOrigin = null;
  }

  destroy() {
    window.removeEventListener('keydown', this.handleKeyDown);
    this.canvas.removeEventListener('touchstart', this.handleTouchStart);
    this.canvas.removeEventListener('touchmove', this.handleTouchMove);
    this.canvas.removeEventListener('touchend', this.handleTouchEnd);
  }
}
