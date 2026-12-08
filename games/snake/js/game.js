/**
 * Core 60 FPS Snake Game Engine.
 * Combines fixed-timestep grid logic with sub-grid interpolation (lerp)
 * for buttery-smooth 60 FPS animation, particle bursts, and responsive state transitions.
 */

import { CONFIG, DIRECTIONS } from './config.js';
import { ParticleSystem } from './particles.js';
import { loadHighScore, saveHighScore } from './storage.js';

export class SnakeGame {
  constructor({ canvas, audio, onHudChange, onStateChange, onShake }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.audio = audio;
    this.onHudChange = onHudChange;
    this.onStateChange = onStateChange;
    this.onShake = onShake;

    this.cellSize = CONFIG.CANVAS_SIZE / CONFIG.GRID_SIZE;
    this.particles = new ParticleSystem();

    // Game state: 'ready' | 'playing' | 'paused' | 'gameover'
    this.status = 'ready';
    this.score = 0;
    this.highScore = loadHighScore();
    this.beatRecordThisRun = false;
    this.foodsEaten = 0;
    this.stepMs = CONFIG.BASE_STEP_MS;

    // Timing state for 60 FPS loop
    this.rafId = 0;
    this.lastFrameTime = 0;
    this.accumulator = 0;
    this.elapsedTime = 0;

    // Snake & Food state
    this.snake = [];
    this.prevSnake = [];
    this.dir = DIRECTIONS.RIGHT;
    this.inputQueue = [];
    this.food = { x: 14, y: 10 };
    this.bonusFood = null;

    this.resetBoardState();
    this.emitHud();
  }

  /** Resets snake, food, speed, and particles without changing high score. */
  resetBoardState() {
    const midY = Math.floor(CONFIG.GRID_SIZE / 2);
    this.snake = [
      { x: 6, y: midY },
      { x: 5, y: midY },
      { x: 4, y: midY }
    ];
    this.prevSnake = this.snake.map((seg) => ({ ...seg }));
    this.dir = DIRECTIONS.RIGHT;
    this.inputQueue = [];
    this.score = 0;
    this.beatRecordThisRun = false;
    this.foodsEaten = 0;
    this.stepMs = CONFIG.BASE_STEP_MS;
    this.accumulator = 0;
    this.bonusFood = null;
    this.particles.clear();
    this.spawnFood();
  }

  /** Starts the 60 FPS render loop (safe to call once at boot). */
  startLoop() {
    if (this.rafId) return;
    this.lastFrameTime = performance.now();
    const tick = (now) => {
      const rawDt = (now - this.lastFrameTime) / 1000;
      this.lastFrameTime = now;
      // Clamp dt to avoid huge jumps when returning from background tabs
      const dt = Math.min(rawDt, 0.05);
      this.elapsedTime += dt;

      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  stopLoop() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
  }

  startGame() {
    this.audio.ensureContext();
    this.resetBoardState();
    this.status = 'playing';
    this.audio.playResume();
    this.emitHud();
    this.onStateChange?.({ status: this.status });
  }

  restart() {
    this.audio.ensureContext();
    this.resetBoardState();
    this.status = 'playing';
    this.audio.playClick();
    this.emitHud();
    this.onStateChange?.({ status: this.status });
  }

  pause() {
    if (this.status !== 'playing') return;
    this.status = 'paused';
    this.audio.playPause();
    this.onStateChange?.({ status: this.status });
  }

  resume() {
    if (this.status !== 'paused') return;
    this.audio.ensureContext();
    this.status = 'playing';
    this.lastFrameTime = performance.now();
    this.audio.playResume();
    this.onStateChange?.({ status: this.status });
  }

  togglePause() {
    if (this.status === 'playing') {
      this.pause();
    } else if (this.status === 'paused') {
      this.resume();
    } else if (this.status === 'ready') {
      this.startGame();
    }
  }

  /**
   * Queues a turn direction (max 2 buffered turns) to prevent dropped inputs
   * or illegal 180-degree self-reversal within a single logic step.
   */
  queueDirection(nextDir) {
    if (this.status === 'ready') {
      this.startGame();
    }
    if (this.status !== 'playing') return;

    const lastPlanned = this.inputQueue.length > 0
      ? this.inputQueue[this.inputQueue.length - 1]
      : this.dir;

    const isOpposite = nextDir.x === -lastPlanned.x && nextDir.y === -lastPlanned.y;
    const isSame = nextDir.x === lastPlanned.x && nextDir.y === lastPlanned.y;
    if (isOpposite || isSame || this.inputQueue.length >= 2) return;

    this.inputQueue.push(nextDir);
  }

  spawnFood() {
    const occupied = new Set(this.snake.map((s) => `${s.x},${s.y}`));
    if (this.bonusFood) {
      occupied.add(`${this.bonusFood.x},${this.bonusFood.y}`);
    }

    const freeCells = [];
    for (let x = 0; x < CONFIG.GRID_SIZE; x++) {
      for (let y = 0; y < CONFIG.GRID_SIZE; y++) {
        if (!occupied.has(`${x},${y}`)) {
          freeCells.push({ x, y });
        }
      }
    }

    if (freeCells.length > 0) {
      this.food = freeCells[Math.floor(Math.random() * freeCells.length)];
    }
  }

  spawnBonusFood() {
    const occupied = new Set([
      ...this.snake.map((s) => `${s.x},${s.y}`),
      `${this.food.x},${this.food.y}`
    ]);

    const freeCells = [];
    for (let x = 0; x < CONFIG.GRID_SIZE; x++) {
      for (let y = 0; y < CONFIG.GRID_SIZE; y++) {
        if (!occupied.has(`${x},${y}`)) {
          freeCells.push({ x, y });
        }
      }
    }

    if (freeCells.length > 0) {
      const pos = freeCells[Math.floor(Math.random() * freeCells.length)];
      this.bonusFood = {
        x: pos.x,
        y: pos.y,
        remainingMs: CONFIG.BONUS_LIFETIME_MS
      };
    }
  }

  cellCenter(cell) {
    return {
      x: (cell.x + 0.5) * this.cellSize,
      y: (cell.y + 0.5) * this.cellSize
    };
  }

  update(dt) {
    // Particles keep animating smoothly during Game Over for dramatic impact
    if (this.status !== 'paused') {
      this.particles.update(dt);
    }

    if (this.status !== 'playing') return;

    const dtMs = dt * 1000;
    this.accumulator += dtMs;

    if (this.bonusFood) {
      this.bonusFood.remainingMs -= dtMs;
      if (this.bonusFood.remainingMs <= 0) {
        this.bonusFood = null;
      }
    }

    while (this.accumulator >= this.stepMs) {
      this.accumulator -= this.stepMs;
      const alive = this.stepLogic();
      if (!alive) {
        this.accumulator = 0;
        break;
      }
    }
  }

  stepLogic() {
    if (this.inputQueue.length > 0) {
      this.dir = this.inputQueue.shift();
    }

    this.prevSnake = this.snake.map((seg) => ({ ...seg }));
    const nextHead = {
      x: this.snake[0].x + this.dir.x,
      y: this.snake[0].y + this.dir.y
    };

    // Wall collision check
    if (
      nextHead.x < 0 ||
      nextHead.x >= CONFIG.GRID_SIZE ||
      nextHead.y < 0 ||
      nextHead.y >= CONFIG.GRID_SIZE
    ) {
      this.triggerGameOver('You crashed into the cyber boundary wall.');
      return false;
    }

    const willEatNormal = nextHead.x === this.food.x && nextHead.y === this.food.y;
    const willEatBonus = this.bonusFood && nextHead.x === this.bonusFood.x && nextHead.y === this.bonusFood.y;
    const willGrow = willEatNormal || willEatBonus;

    // Self-collision check (tail vacates unless snake grows this tick)
    const bodyToCheck = willGrow ? this.snake : this.snake.slice(0, -1);
    const hitSelf = bodyToCheck.some((seg) => seg.x === nextHead.x && seg.y === nextHead.y);
    if (hitSelf) {
      this.triggerGameOver('You collided with your own tail.');
      return false;
    }

    this.snake.unshift(nextHead);
    if (!willGrow) {
      this.snake.pop();
    }

    if (willEatNormal) {
      this.handleFoodCollected(this.food, CONFIG.FOOD_POINTS, CONFIG.COLORS.FOOD, false);
      this.foodsEaten += 1;
      this.stepMs = Math.max(CONFIG.MIN_STEP_MS, this.stepMs - CONFIG.SPEED_RAMP_MS);
      this.spawnFood();

      if (this.foodsEaten % CONFIG.BONUS_EVERY_N === 0 && !this.bonusFood) {
        this.spawnBonusFood();
      }
    } else if (willEatBonus) {
      this.handleFoodCollected(this.bonusFood, CONFIG.BONUS_POINTS, CONFIG.COLORS.BONUS_FOOD, true);
      this.bonusFood = null;
    }

    return true;
  }

  handleFoodCollected(cell, points, color, isBonus) {
    this.score += points;
    const center = this.cellCenter(cell);

    this.particles.emitBurst(center.x, center.y, color, isBonus ? 26 : 16, isBonus ? 1.25 : 1);
    this.particles.emitRing(center.x, center.y, color, isBonus ? 64 : 44);
    this.particles.emitText(center.x, center.y - 8, isBonus ? `+${points} BONUS!` : `+${points}`, color);

    let newRecord = false;
    if (this.score > this.highScore) {
      this.highScore = this.score;
      saveHighScore(this.highScore);
      if (!this.beatRecordThisRun) {
        this.beatRecordThisRun = true;
        newRecord = true;
      }
    }

    if (newRecord) {
      this.audio.playNewBest();
      this.particles.emitText(center.x, center.y - 26, 'NEW HIGH SCORE!', '#00f0ff');
    } else if (isBonus) {
      this.audio.playBonus();
    } else {
      this.audio.playEat();
    }

    this.emitHud();
  }

  triggerGameOver(reason) {
    this.status = 'gameover';
    this.audio.playGameOver();
    this.onShake?.();

    // Particle burst from snake head and alternating body segments
    const headCenter = this.cellCenter(this.snake[0]);
    this.particles.emitRing(headCenter.x, headCenter.y, CONFIG.COLORS.COLLISION_FLASH, 84);

    this.snake.forEach((seg, index) => {
      if (index % 2 === 0 || index === 0) {
        const c = this.cellCenter(seg);
        const color = index === 0 ? CONFIG.COLORS.COLLISION_FLASH : CONFIG.COLORS.BODY_START;
        this.particles.emitBurst(c.x, c.y, color, index === 0 ? 28 : 10, index === 0 ? 1.35 : 0.85);
      }
    });

    this.onStateChange?.({
      status: this.status,
      reason,
      score: this.score,
      highScore: this.highScore,
      isNewHighScore: this.beatRecordThisRun && this.score > 0
    });
  }

  emitHud() {
    const speedMultiplier = (CONFIG.BASE_STEP_MS / this.stepMs).toFixed(1);
    this.onHudChange?.({
      score: this.score,
      highScore: this.highScore,
      speedLabel: `${speedMultiplier}x`
    });
  }

  /** Renders the board, pulsing food, interpolated 60 FPS snake, and particles. */
  render() {
    const ctx = this.ctx;
    const size = CONFIG.CANVAS_SIZE;
    const cell = this.cellSize;

    // 1. Background & Subtle Grid
    ctx.fillStyle = CONFIG.COLORS.BG;
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = CONFIG.COLORS.GRID_LINE;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 1; i < CONFIG.GRID_SIZE; i++) {
      const p = i * cell;
      ctx.moveTo(p, 0);
      ctx.lineTo(p, size);
      ctx.moveTo(0, p);
      ctx.lineTo(size, p);
    }
    ctx.stroke();

    // 2. Standard Food Orb (smooth breathing pulse)
    this.drawOrb(this.food, CONFIG.COLORS.FOOD, 0.34, false);

    // 3. Timed Golden Bonus Orb
    if (this.bonusFood) {
      this.drawOrb(this.bonusFood, CONFIG.COLORS.BONUS_FOOD, 0.38, true);
    }

    // 4. Interpolated 60 FPS Snake Segments
    const interpAlpha = this.status === 'playing'
      ? Math.min(1, this.accumulator / this.stepMs)
      : 1;

    const total = this.snake.length;
    for (let i = total - 1; i >= 0; i--) {
      const curr = this.snake[i];
      const prev = this.prevSnake[i] || this.prevSnake[this.prevSnake.length - 1] || curr;

      const gx = prev.x + (curr.x - prev.x) * interpAlpha;
      const gy = prev.y + (curr.y - prev.y) * interpAlpha;
      const px = gx * cell;
      const py = gy * cell;

      const pad = i === 0 ? 2 : 3;
      const segSize = cell - pad * 2;
      const radius = i === 0 ? 9 : 7;

      if (i === 0) {
        ctx.fillStyle = this.status === 'gameover' ? CONFIG.COLORS.COLLISION_FLASH : CONFIG.COLORS.HEAD;
      } else {
        const ratio = i / Math.max(1, total - 1);
        ctx.fillStyle = ratio < 0.5 ? CONFIG.COLORS.BODY_START : CONFIG.COLORS.BODY_END;
      }

      ctx.beginPath();
      ctx.roundRect(px + pad, py + pad, segSize, segSize, radius);
      ctx.fill();

      // Draw directional eyes on the head
      if (i === 0) {
        this.drawHeadEyes(px + cell / 2, py + cell / 2);
      }
    }

    // 5. Particles & Floating Popups
    this.particles.draw(ctx);
  }

  drawOrb(gridPos, color, baseScale, isBonus) {
    const ctx = this.ctx;
    const center = this.cellCenter(gridPos);
    const pulse = 1 + Math.sin(this.elapsedTime * (isBonus ? 9 : 5)) * 0.12;
    const radius = this.cellSize * baseScale * pulse;

    // Outer glow halo
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.22;
    ctx.beginPath();
    ctx.arc(center.x, center.y, radius * 1.65, 0, Math.PI * 2);
    ctx.fill();

    // Solid core
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(center.x, center.y, radius, 0, Math.PI * 2);
    ctx.fill();

    // Inner specular highlight
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = 0.75;
    ctx.beginPath();
    ctx.arc(center.x - radius * 0.28, center.y - radius * 0.28, radius * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Bonus countdown arc
    if (isBonus && this.bonusFood) {
      const ratio = Math.max(0, this.bonusFood.remainingMs / CONFIG.BONUS_LIFETIME_MS);
      ctx.strokeStyle = CONFIG.COLORS.BONUS_FOOD;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(center.x, center.y, radius * 1.45, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
      ctx.stroke();
    }
  }

  drawHeadEyes(cx, cy) {
    const ctx = this.ctx;
    const forward = 4.5;
    const side = 4.5;

    let e1x = cx + this.dir.x * forward - this.dir.y * side;
    let e1y = cy + this.dir.y * forward + this.dir.x * side;
    let e2x = cx + this.dir.x * forward + this.dir.y * side;
    let e2y = cy + this.dir.y * forward - this.dir.x * side;

    ctx.fillStyle = '#050814';
    ctx.beginPath();
    ctx.arc(e1x, e1y, 2.3, 0, Math.PI * 2);
    ctx.arc(e2x, e2y, 2.3, 0, Math.PI * 2);
    ctx.fill();
  }
}
