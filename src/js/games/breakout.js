/**
 * Breakout — Neon Brick Breaker with Particle Bursts
 */

import { createCanvasStage } from './shared/engine.js';

export function mountBreakout(container, api) {
  const W = 640;
  const H = 460;
  const speedScale = { Easy: 0.85, Normal: 1, Hard: 1.25 }[api.getDifficulty?.()] || 1;
  const ROWS = 5;
  const COLS = 9;
  const COLORS = ['#ff2e93', '#8b5cf6', '#3b82f6', '#00f0ff', '#10b981'];

  let score = api.initialScore || 0;
  let lives = 3;
  let level = 1;
  let running = true;
  let paddleX = W / 2 - 52;
  const paddleW = 104;
  const paddleH = 14;
  let ball = { x: W / 2, y: H - 64, vx: 230 * speedScale, vy: -260 * speedScale, r: 8 };
  let bricks = [];
  const sparks = [];
  const keys = new Set();

  const stage = createCanvasStage(container, api, {
    width: W,
    height: H,
    toolbarHtml: `
      <span class="hud-pill">Lives: <strong id="brk-lives">3</strong></span>
      <span class="hud-pill">Level: <strong id="brk-lvl">1</strong></span>
    `,
    label: 'Breakout neon brick breaker'
  });

  const livesEl = container.querySelector('#brk-lives');
  const lvlEl = container.querySelector('#brk-lvl');

  function buildBricks() {
    bricks = [];
    const bw = 62;
    const bh = 20;
    const gap = 6;
    const offsetX = (W - (COLS * bw + (COLS - 1) * gap)) / 2;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        bricks.push({
          x: offsetX + c * (bw + gap),
          y: 44 + r * (bh + gap),
          w: bw,
          h: bh,
          color: COLORS[r % COLORS.length],
          alive: true
        });
      }
    }
  }

  function resetBall() {
    ball.x = paddleX + paddleW / 2;
    ball.y = H - 56;
    const spd = (260 + (level - 1) * 28) * speedScale;
    ball.vx = (Math.random() > 0.5 ? 1 : -1) * spd * 0.72;
    ball.vy = -spd;
  }

  function resetAll() {
    score = 0;
    lives = 3;
    level = 1;
    running = true;
    paddleX = W / 2 - paddleW / 2;
    sparks.length = 0;
    livesEl.textContent = '3';
    lvlEl.textContent = '1';
    api.setScore(0);
    buildBricks();
    resetBall();
    stage.hideBanner();
  }

  function update(dt) {
    if (!running) return;
    if (keys.has('ArrowLeft') || keys.has('KeyA')) paddleX -= 460 * dt;
    if (keys.has('ArrowRight') || keys.has('KeyD')) paddleX += 460 * dt;
    paddleX = Math.max(8, Math.min(W - paddleW - 8, paddleX));

    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;

    if (ball.x - ball.r <= 0) { ball.x = ball.r; ball.vx = Math.abs(ball.vx); api.sound.hit(); }
    if (ball.x + ball.r >= W) { ball.x = W - ball.r; ball.vx = -Math.abs(ball.vx); api.sound.hit(); }
    if (ball.y - ball.r <= 0) { ball.y = ball.r; ball.vy = Math.abs(ball.vy); api.sound.hit(); }

    // Paddle bounce
    if (ball.vy > 0 && ball.y + ball.r >= H - 30 && ball.y - ball.r <= H - 14) {
      if (ball.x >= paddleX - 6 && ball.x <= paddleX + paddleW + 6) {
        const hit = (ball.x - (paddleX + paddleW / 2)) / (paddleW / 2);
        const speed = Math.min(540, Math.hypot(ball.vx, ball.vy) * 1.02);
        ball.vx = Math.sin(hit * 1.1) * speed;
        ball.vy = -Math.abs(Math.cos(hit * 1.1) * speed);
        api.sound.click();
      }
    }

    // Brick collision
    for (const b of bricks) {
      if (!b.alive) continue;
      if (ball.x + ball.r > b.x && ball.x - ball.r < b.x + b.w && ball.y + ball.r > b.y && ball.y - ball.r < b.y + b.h) {
        b.alive = false;
        ball.vy *= -1;
        score += 15 * level;
        api.setScore(score);
        api.sound.score();
        for (let i = 0; i < 8; i++) {
          sparks.push({ x: b.x + b.w / 2, y: b.y + b.h / 2, vx: (Math.random() - 0.5) * 180, vy: (Math.random() - 0.5) * 180, life: 1, color: b.color });
        }
        break;
      }
    }

    if (bricks.every((b) => !b.alive)) {
      level += 1;
      lvlEl.textContent = String(level);
      api.sound.win();
      buildBricks();
      resetBall();
    }

    if (ball.y - ball.r > H) {
      lives -= 1;
      livesEl.textContent = String(Math.max(0, lives));
      if (lives <= 0) {
        running = false;
        api.sound.gameOver();
        api.completeGame?.({
          outcome: 'gameover',
          title: 'Out of Shields',
          subtitle: `Cleared to Level ${level}.`,
          score,
          stats: [{ label: 'Level', value: level }]
        });
      } else {
        api.sound.hit();
        resetBall();
      }
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt * 2.4;
      if (s.life <= 0) sparks.splice(i, 1);
    }
  }

  function draw(ctx) {
    ctx.fillStyle = '#050814';
    ctx.fillRect(0, 0, W, H);

    bricks.forEach((b) => {
      if (!b.alive) return;
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.roundRect(b.x, b.y, b.w, b.h, 5);
      ctx.fill();
    });

    ctx.fillStyle = '#00f0ff';
    ctx.beginPath();
    ctx.roundRect(paddleX, H - 28, paddleW, paddleH, 7);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
    ctx.fill();

    sparks.forEach((s) => {
      ctx.globalAlpha = Math.max(0, s.life);
      ctx.fillStyle = s.color;
      ctx.fillRect(s.x, s.y, 4, 4);
    });
    ctx.globalAlpha = 1;
  }

  const onPointer = (e) => {
    if (api.isPaused?.()) return;
    const rect = stage.canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W - paddleW / 2;
    paddleX = Math.max(8, Math.min(W - paddleW - 8, x));
  };
  const onKeyDown = (e) => keys.add(e.code);
  const onKeyUp = (e) => keys.delete(e.code);

  stage.canvas.addEventListener('pointermove', onPointer);
  stage.canvas.addEventListener('pointerdown', onPointer);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  stage.addCleanup(() => {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
  });
  stage.retryBtn.addEventListener('click', resetAll);

  buildBricks();
  resetBall();
  stage.startLoop(update, draw);
  return { destroy: () => stage.destroy() };
}
