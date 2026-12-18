/**
 * Stack Tower — One-Tap Precision Timing Block Stacker
 */

import { createCanvasStage } from './shared/engine.js';

export function mountStackTower(container, api) {
  const W = 460;
  const H = 480;
  const BLOCK_H = 26;
  const baseSpeed = { Easy: 165, Normal: 215, Hard: 275 }[api.getDifficulty?.()] || 215;

  let blocks = [];
  let moving = null;
  let score = api.initialScore || 0;
  let streak = 0;
  let cameraY = 0;
  let running = true;

  const stage = createCanvasStage(container, api, {
    width: W,
    height: H,
    square: true,
    toolbarHtml: '<span class="hud-pill">Perfect Streak: <strong id="stk-streak">0x</strong></span>',
    label: 'Stack Tower timing canvas'
  });

  const streakEl = container.querySelector('#stk-streak');

  function colorFor(idx) {
    const hue = (180 + idx * 14) % 360;
    return `hsl(${hue}, 90%, 60%)`;
  }

  function spawnNext() {
    const top = blocks[blocks.length - 1];
    const dir = blocks.length % 2 === 0 ? 1 : -1;
    moving = {
      x: dir > 0 ? 10 : W - top.w - 10,
      y: top.y - BLOCK_H,
      w: top.w,
      vx: dir * (baseSpeed + Math.min(180, blocks.length * 4)),
      color: colorFor(blocks.length)
    };
  }

  function dropBlock() {
    if (!running || !moving) return;
    const top = blocks[blocks.length - 1];
    const delta = moving.x - top.x;

    if (Math.abs(delta) <= 6) {
      // Perfect alignment
      moving.x = top.x;
      streak += 1;
      score += 10 + streak * 5;
      api.sound.win();
    } else {
      const overlapLeft = Math.max(moving.x, top.x);
      const overlapRight = Math.min(moving.x + moving.w, top.x + top.w);
      const newW = overlapRight - overlapLeft;

      if (newW <= 2) {
        running = false;
        api.sound.gameOver();
        api.completeGame?.({
          outcome: 'gameover',
          title: 'Tower Toppled',
          subtitle: `Stacked ${blocks.length - 1} floors.`,
          score,
          stats: [{ label: 'Floors', value: blocks.length - 1 }]
        });
        return;
      }

      moving.x = overlapLeft;
      moving.w = newW;
      streak = 0;
      score += 10;
      api.sound.score();
    }

    streakEl.textContent = `${streak}x`;
    blocks.push({ ...moving });
    api.setScore(score);
    spawnNext();
  }

  function reset() {
    blocks = [{ x: W / 2 - 90, y: H - 50, w: 180, color: colorFor(0) }];
    score = 0;
    streak = 0;
    cameraY = 0;
    running = true;
    streakEl.textContent = '0x';
    api.setScore(0);
    stage.hideBanner();
    spawnNext();
  }

  function update(dt) {
    if (!running || !moving) return;
    moving.x += moving.vx * dt;
    if (moving.x <= 8) { moving.x = 8; moving.vx = Math.abs(moving.vx); }
    if (moving.x + moving.w >= W - 8) { moving.x = W - 8 - moving.w; moving.vx = -Math.abs(moving.vx); }

    const targetCam = Math.max(0, (blocks.length - 9) * BLOCK_H);
    cameraY += (targetCam - cameraY) * Math.min(1, dt * 7);
  }

  function draw(ctx) {
    ctx.fillStyle = '#050814';
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.translate(0, cameraY);

    blocks.forEach((b) => {
      ctx.fillStyle = b.color;
      ctx.fillRect(b.x, b.y, b.w, BLOCK_H - 2);
    });

    if (moving && running) {
      ctx.fillStyle = moving.color;
      ctx.fillRect(moving.x, moving.y, moving.w, BLOCK_H - 2);
    }
    ctx.restore();
  }

  const onPointer = (e) => {
    if (api.isPaused?.()) return;
    e.preventDefault();
    dropBlock();
  };
  const onKeyDown = (e) => {
    if (api.isPaused?.()) return;
    if (e.code === 'Space' || e.code === 'Enter' || e.code === 'ArrowDown') {
      e.preventDefault();
      dropBlock();
    }
  };

  stage.canvas.addEventListener('pointerdown', onPointer);
  window.addEventListener('keydown', onKeyDown);
  stage.addCleanup(() => window.removeEventListener('keydown', onKeyDown));
  stage.retryBtn.addEventListener('click', reset);

  reset();
  stage.startLoop(update, draw);
  return { destroy: () => stage.destroy() };
}
