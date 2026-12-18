/**
 * Flappy Bird — Cyber Drone Pipe Flyer
 */

import { createCanvasStage } from './shared/engine.js';

export function mountFlappyBird(container, api) {
  const W = 480;
  const H = 480;
  const gapMap = { Easy: 152, Normal: 130, Hard: 108 };
  const pipeGap = gapMap[api.getDifficulty?.()] || 130;

  let bird = { x: 110, y: H / 2, vy: 0, r: 14 };
  let pipes = [];
  let spawnTimer = 0;
  let score = api.initialScore || 0;
  let running = true;
  let started = false;

  const stage = createCanvasStage(container, api, {
    width: W,
    height: H,
    square: true,
    label: 'Flappy Bird cyber arcade canvas'
  });

  function flap() {
    if (!running) return;
    started = true;
    bird.vy = -315;
    api.sound.click();
  }

  function reset() {
    bird = { x: 110, y: H / 2, vy: 0, r: 14 };
    pipes = [];
    spawnTimer = 0.8;
    score = 0;
    running = true;
    started = false;
    api.setScore(0);
    stage.hideBanner();
  }

  function spawnPipe() {
    const minTop = 56;
    const maxTop = H - pipeGap - 76;
    const topH = minTop + Math.random() * Math.max(40, maxTop - minTop);
    pipes.push({ x: W + 30, w: 56, topH, passed: false });
  }

  function crash() {
    running = false;
    api.sound.gameOver();
    api.completeGame?.({
      outcome: 'gameover',
      title: 'Drone Down',
      subtitle: `Cleared ${score} cyber gates.`,
      score,
      stats: [{ label: 'Gates', value: score }]
    });
  }

  function update(dt) {
    if (!running || !started) return;
    bird.vy += 880 * dt;
    bird.y += bird.vy * dt;

    if (bird.y - bird.r <= 0 || bird.y + bird.r >= H - 16) {
      crash();
      return;
    }

    spawnTimer += dt;
    if (spawnTimer >= 1.48) {
      spawnTimer = 0;
      spawnPipe();
    }

    for (let i = pipes.length - 1; i >= 0; i--) {
      const p = pipes[i];
      p.x -= 175 * dt;

      if (!p.passed && p.x + p.w < bird.x) {
        p.passed = true;
        score += 1;
        api.setScore(score);
        api.sound.score();
      }

      if (bird.x + bird.r > p.x && bird.x - bird.r < p.x + p.w) {
        if (bird.y - bird.r < p.topH || bird.y + bird.r > p.topH + pipeGap) {
          crash();
          return;
        }
      }

      if (p.x + p.w < -20) pipes.splice(i, 1);
    }
  }

  function draw(ctx) {
    ctx.fillStyle = '#050814';
    ctx.fillRect(0, 0, W, H);

    // Cyber Pipes
    pipes.forEach((p) => {
      ctx.fillStyle = '#10b981';
      ctx.fillRect(p.x, 0, p.w, p.topH);
      ctx.fillRect(p.x, p.topH + pipeGap, p.w, H - (p.topH + pipeGap) - 16);
      ctx.fillStyle = '#00f0ff';
      ctx.fillRect(p.x - 3, p.topH - 12, p.w + 6, 12);
      ctx.fillRect(p.x - 3, p.topH + pipeGap, p.w + 6, 12);
    });

    // Ground strip
    ctx.fillStyle = '#141e3c';
    ctx.fillRect(0, H - 16, W, 16);

    // Bird
    ctx.fillStyle = '#00f0ff';
    ctx.beginPath();
    ctx.arc(bird.x, bird.y, bird.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(bird.x + 5, bird.y - 4, 4, 0, Math.PI * 2);
    ctx.fill();

    if (!started && running) {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.font = '700 18px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Tap / Click / Space to Flap', W / 2, H / 2 - 42);
    }
  }

  const onPointer = (e) => {
    if (api.isPaused?.()) return;
    e.preventDefault();
    flap();
  };
  const onKeyDown = (e) => {
    if (api.isPaused?.()) return;
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
      e.preventDefault();
      flap();
    }
  };

  stage.canvas.addEventListener('pointerdown', onPointer);
  window.addEventListener('keydown', onKeyDown);
  stage.addCleanup(() => window.removeEventListener('keydown', onKeyDown));
  stage.retryBtn.addEventListener('click', reset);

  stage.startLoop(update, draw);
  return { destroy: () => stage.destroy() };
}
