/**
 * Bubble Shooter — Neon Orb Cluster Popper
 */

import { createCanvasStage } from './shared/engine.js';

export function mountBubbleShooter(container, api) {
  const W = 480;
  const H = 520;
  const R = 18;
  const COLORS = ['#00f0ff', '#ff2e93', '#8b5cf6', '#10b981', '#f59e0b'];

  let bubbles = [];
  let shot = null;
  let aimAngle = -Math.PI / 2;
  let nextColor = COLORS[0];
  let curColor = COLORS[1];
  let score = api.initialScore || 0;
  let running = true;

  const stage = createCanvasStage(container, api, {
    width: W,
    height: H,
    square: true,
    label: 'Bubble Shooter arcade canvas'
  });

  const randColor = () => COLORS[Math.floor(Math.random() * COLORS.length)];

  function seedTop() {
    bubbles = [];
    for (let row = 0; row < 5; row++) {
      const offset = row % 2 === 1 ? R : 0;
      for (let x = R + 16 + offset; x < W - R - 16; x += R * 2 + 2) {
        bubbles.push({ x, y: R + 16 + row * (R * 1.85), color: randColor() });
      }
    }
  }

  function shoot() {
    if (!running || shot) return;
    const speed = 560;
    shot = {
      x: W / 2,
      y: H - 36,
      vx: Math.cos(aimAngle) * speed,
      vy: Math.sin(aimAngle) * speed,
      color: curColor
    };
    curColor = nextColor;
    nextColor = randColor();
    api.sound.click();
  }

  function popConnected(origin) {
    const visited = new Set([origin]);
    const queue = [origin];
    while (queue.length > 0) {
      const cur = queue.shift();
      for (const b of bubbles) {
        if (!visited.has(b) && b.color === origin.color && Math.hypot(b.x - cur.x, b.y - cur.y) <= R * 2.45) {
          visited.add(b);
          queue.push(b);
        }
      }
    }
    if (visited.size >= 3) {
      bubbles = bubbles.filter((b) => !visited.has(b));
      score += visited.size * 25;
      api.setScore(score);
      api.sound.score();
    } else {
      api.sound.hit();
    }
  }

  function reset() {
    seedTop();
    shot = null;
    score = 0;
    running = true;
    curColor = randColor();
    nextColor = randColor();
    api.setScore(0);
    stage.hideBanner();
  }

  function update(dt) {
    if (!running || !shot) return;
    shot.x += shot.vx * dt;
    shot.y += shot.vy * dt;

    if (shot.x - R <= 8) { shot.x = 8 + R; shot.vx = Math.abs(shot.vx); }
    if (shot.x + R >= W - 8) { shot.x = W - 8 - R; shot.vx = -Math.abs(shot.vx); }

    const hitTop = shot.y - R <= 14;
    const hitBubble = bubbles.some((b) => Math.hypot(b.x - shot.x, b.y - shot.y) <= R * 1.9);

    if (hitTop || hitBubble) {
      const placed = { x: shot.x, y: Math.max(R + 14, shot.y), color: shot.color };
      bubbles.push(placed);
      shot = null;
      popConnected(placed);

      if (bubbles.length === 0) {
        score += 200;
        api.setScore(score);
        api.sound.win();
        seedTop();
      } else if (bubbles.some((b) => b.y + R >= H - 72)) {
        running = false;
        api.sound.gameOver();
        api.completeGame?.({
          outcome: 'gameover',
          title: 'Cluster Overrun',
          subtitle: 'Bubbles crossed the containment line.',
          score
        });
      }
    }
  }

  function draw(ctx) {
    ctx.fillStyle = '#050814';
    ctx.fillRect(0, 0, W, H);

    // Danger line
    ctx.strokeStyle = 'rgba(255, 46, 147, 0.35)';
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(0, H - 72);
    ctx.lineTo(W, H - 72);
    ctx.stroke();
    ctx.setLineDash([]);

    // Aim guide
    if (running) {
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.4)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(W / 2, H - 36);
      ctx.lineTo(W / 2 + Math.cos(aimAngle) * 110, H - 36 + Math.sin(aimAngle) * 110);
      ctx.stroke();
    }

    bubbles.forEach((b) => {
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x, b.y, R - 1, 0, Math.PI * 2);
      ctx.fill();
    });

    if (shot) {
      ctx.fillStyle = shot.color;
      ctx.beginPath();
      ctx.arc(shot.x, shot.y, R - 1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Current & Next orbs
    ctx.fillStyle = curColor;
    ctx.beginPath();
    ctx.arc(W / 2, H - 36, R, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = nextColor;
    ctx.beginPath();
    ctx.arc(W / 2 - 54, H - 28, R * 0.65, 0, Math.PI * 2);
    ctx.fill();
  }

  const updateAim = (e) => {
    if (api.isPaused?.()) return;
    const rect = stage.canvas.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const py = ((e.clientY - rect.top) / rect.height) * H;
    const angle = Math.atan2(py - (H - 36), px - W / 2);
    aimAngle = Math.max(-Math.PI + 0.18, Math.min(-0.18, angle));
  };

  stage.canvas.addEventListener('pointermove', updateAim);
  stage.canvas.addEventListener('pointerdown', (e) => { updateAim(e); shoot(); });
  stage.retryBtn.addEventListener('click', reset);

  seedTop();
  stage.startLoop(update, draw);
  return { destroy: () => stage.destroy() };
}
