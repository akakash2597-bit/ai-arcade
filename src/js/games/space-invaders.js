/**
 * Space Invaders — Classic Formation Alien Defense
 */

import { createCanvasStage } from './shared/engine.js';

export function mountSpaceInvaders(container, api) {
  const W = 640;
  const H = 460;
  const diffScale = { Easy: 0.8, Normal: 1, Hard: 1.3 }[api.getDifficulty?.()] || 1;

  let score = api.initialScore || 0;
  let wave = 1;
  let lives = 3;
  let running = true;
  let shipX = W / 2;
  let alienDir = 1;
  let alienSpeed = 38 * diffScale;
  let fireCd = 0;
  let enemyCd = 0.8;
  const bullets = [];
  const enemyBullets = [];
  let aliens = [];
  const keys = new Set();

  const stage = createCanvasStage(container, api, {
    width: W,
    height: H,
    toolbarHtml: `
      <span class="hud-pill">Wave: <strong id="si-wave">1</strong></span>
      <span class="hud-pill">Lives: <strong id="si-lives">3</strong></span>
    `,
    label: 'Space Invaders arcade canvas'
  });

  const waveEl = container.querySelector('#si-wave');
  const livesEl = container.querySelector('#si-lives');

  function spawnWave() {
    aliens = [];
    const rows = 4;
    const cols = 9;
    const colors = ['#ff2e93', '#8b5cf6', '#00f0ff', '#10b981'];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        aliens.push({ x: 80 + c * 54, y: 44 + r * 36, w: 30, h: 20, color: colors[r], alive: true });
      }
    }
    alienSpeed = (38 + (wave - 1) * 10) * diffScale;
    alienDir = 1;
  }

  function reset() {
    score = 0;
    wave = 1;
    lives = 3;
    running = true;
    shipX = W / 2;
    bullets.length = 0;
    enemyBullets.length = 0;
    waveEl.textContent = '1';
    livesEl.textContent = '3';
    api.setScore(0);
    spawnWave();
    stage.hideBanner();
  }

  function update(dt) {
    if (!running) return;
    if (keys.has('ArrowLeft') || keys.has('KeyA')) shipX -= 320 * dt;
    if (keys.has('ArrowRight') || keys.has('KeyD')) shipX += 320 * dt;
    shipX = Math.max(24, Math.min(W - 24, shipX));

    fireCd -= dt;
    if (fireCd <= 0) {
      bullets.push({ x: shipX, y: H - 44 });
      fireCd = 0.28;
    }

    for (let i = bullets.length - 1; i >= 0; i--) {
      bullets[i].y -= 440 * dt;
      if (bullets[i].y < -12) bullets.splice(i, 1);
    }

    let hitEdge = false;
    const living = aliens.filter((a) => a.alive);
    for (const a of living) {
      a.x += alienDir * alienSpeed * dt;
      if (a.x <= 16 || a.x + a.w >= W - 16) hitEdge = true;
      if (a.y + a.h >= H - 48) {
        running = false;
        api.sound.gameOver();
        api.completeGame?.({
          outcome: 'gameover',
          title: 'Invaders Landed',
          subtitle: `Defended through Wave ${wave}.`,
          score,
          stats: [{ label: 'Wave', value: wave }]
        });
        return;
      }
    }

    if (hitEdge) {
      alienDir *= -1;
      living.forEach((a) => { a.y += 16; });
    }

    enemyCd -= dt;
    if (enemyCd <= 0 && living.length > 0) {
      const shooter = living[Math.floor(Math.random() * living.length)];
      enemyBullets.push({ x: shooter.x + shooter.w / 2, y: shooter.y + shooter.h });
      enemyCd = Math.max(0.35, 1.15 - wave * 0.08);
    }

    for (let i = enemyBullets.length - 1; i >= 0; i--) {
      const eb = enemyBullets[i];
      eb.y += 230 * diffScale * dt;
      if (Math.abs(eb.x - shipX) < 16 && Math.abs(eb.y - (H - 28)) < 14) {
        enemyBullets.splice(i, 1);
        lives -= 1;
        livesEl.textContent = String(Math.max(0, lives));
        if (lives <= 0) {
          running = false;
          api.sound.gameOver();
          api.completeGame?.({
            outcome: 'gameover',
            title: 'Ship Destroyed',
            subtitle: `Defended through Wave ${wave}.`,
            score,
            stats: [{ label: 'Wave', value: wave }]
          });
          return;
        }
        api.sound.hit();
      } else if (eb.y > H + 10) {
        enemyBullets.splice(i, 1);
      }
    }

    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      for (const a of living) {
        if (b.x >= a.x && b.x <= a.x + a.w && b.y >= a.y && b.y <= a.y + a.h) {
          a.alive = false;
          bullets.splice(i, 1);
          score += 20;
          alienSpeed += 1.2;
          api.setScore(score);
          api.sound.score();
          break;
        }
      }
    }

    if (aliens.every((a) => !a.alive)) {
      wave += 1;
      waveEl.textContent = String(wave);
      api.sound.win();
      spawnWave();
    }
  }

  function draw(ctx) {
    ctx.fillStyle = '#050814';
    ctx.fillRect(0, 0, W, H);

    aliens.forEach((a) => {
      if (!a.alive) return;
      ctx.fillStyle = a.color;
      ctx.beginPath();
      ctx.roundRect(a.x, a.y, a.w, a.h, 5);
      ctx.fill();
      ctx.fillStyle = '#050814';
      ctx.fillRect(a.x + 6, a.y + 6, 5, 5);
      ctx.fillRect(a.x + a.w - 11, a.y + 6, 5, 5);
    });

    ctx.fillStyle = '#00f0ff';
    bullets.forEach((b) => ctx.fillRect(b.x - 2, b.y - 10, 4, 12));

    ctx.fillStyle = '#ff2e93';
    enemyBullets.forEach((b) => ctx.fillRect(b.x - 2, b.y, 4, 10));

    // Player Cannon
    ctx.fillStyle = '#00f0ff';
    ctx.beginPath();
    ctx.moveTo(shipX, H - 40);
    ctx.lineTo(shipX + 18, H - 18);
    ctx.lineTo(shipX - 18, H - 18);
    ctx.closePath();
    ctx.fill();
  }

  const onPointer = (e) => {
    if (api.isPaused?.()) return;
    const rect = stage.canvas.getBoundingClientRect();
    shipX = Math.max(24, Math.min(W - 24, ((e.clientX - rect.left) / rect.width) * W));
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
  stage.retryBtn.addEventListener('click', reset);

  spawnWave();
  stage.startLoop(update, draw);
  return { destroy: () => stage.destroy() };
}
