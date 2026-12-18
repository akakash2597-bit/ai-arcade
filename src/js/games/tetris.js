/**
 * Tetris — Cyber Stacker with Ghost Preview, Hard Drop & Mobile D-Pad
 */

import { attachSwipe, createCanvasStage } from './shared/engine.js';

const COLS = 10;
const ROWS = 20;
const CELL = 24;
const SHAPES = [
  { m: [[1, 1, 1, 1]], c: '#00f0ff' },
  { m: [[1, 1], [1, 1]], c: '#f59e0b' },
  { m: [[0, 1, 0], [1, 1, 1]], c: '#8b5cf6' },
  { m: [[1, 0, 0], [1, 1, 1]], c: '#3b82f6' },
  { m: [[0, 0, 1], [1, 1, 1]], c: '#ff2e93' },
  { m: [[0, 1, 1], [1, 1, 0]], c: '#10b981' },
  { m: [[1, 1, 0], [0, 1, 1]], c: '#ef4444' }
];

export function mountTetris(container, api) {
  const diffSpeed = { Easy: 0.72, Normal: 0.55, Hard: 0.38 }[api.getDifficulty?.()] || 0.55;
  let board = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
  let score = api.initialScore || 0;
  let lines = 0;
  let level = 1;
  let dropAcc = 0;
  let running = true;
  let active = null;
  let nextPiece = null;

  const stage = createCanvasStage(container, api, {
    width: COLS * CELL + 120,
    height: ROWS * CELL,
    maxWidth: '460px',
    toolbarHtml: `
      <span class="hud-pill">Lines: <strong id="tet-lines">0</strong></span>
      <span class="hud-pill">Lv: <strong id="tet-lvl">1</strong></span>
      <button type="button" class="mode-chip" id="tet-rot">↻ Rotate</button>
      <button type="button" class="mode-chip" id="tet-drop">⬇ Drop</button>
    `,
    dpad: true,
    label: 'Tetris cyber board'
  });

  const linesEl = container.querySelector('#tet-lines');
  const lvlEl = container.querySelector('#tet-lvl');

  const randomShape = () => {
    const s = SHAPES[Math.floor(Math.random() * SHAPES.length)];
    return { m: s.m.map((r) => [...r]), c: s.c, x: 3, y: 0 };
  };

  function collides(piece, ox = 0, oy = 0, mat = piece.m) {
    for (let y = 0; y < mat.length; y++) {
      for (let x = 0; x < mat[y].length; x++) {
        if (!mat[y][x]) continue;
        const nx = piece.x + x + ox;
        const ny = piece.y + y + oy;
        if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
        if (ny >= 0 && board[ny][nx]) return true;
      }
    }
    return false;
  }

  function rotatePiece() {
    if (!running || !active) return;
    const rotated = active.m[0].map((_, idx) => active.m.map((r) => r[idx]).reverse());
    for (const kick of [0, -1, 1, -2, 2]) {
      if (!collides(active, kick, 0, rotated)) {
        active.m = rotated;
        active.x += kick;
        api.sound.click();
        return;
      }
    }
  }

  function lockPiece() {
    for (let y = 0; y < active.m.length; y++) {
      for (let x = 0; x < active.m[y].length; x++) {
        if (active.m[y][x]) {
          const by = active.y + y;
          if (by < 0) {
            running = false;
            api.sound.gameOver();
            api.completeGame?.({
              outcome: 'gameover',
              title: 'Stack Overflow',
              subtitle: `Cleared ${lines} lines to Level ${level}.`,
              score,
              stats: [{ label: 'Lines', value: lines }, { label: 'Level', value: level }]
            });
            return;
          }
          board[by][active.x + x] = active.c;
        }
      }
    }

    let cleared = 0;
    for (let y = ROWS - 1; y >= 0; y--) {
      if (board[y].every(Boolean)) {
        board.splice(y, 1);
        board.unshift(Array(COLS).fill(null));
        cleared += 1;
        y += 1;
      }
    }

    if (cleared > 0) {
      const table = [0, 100, 300, 500, 800];
      lines += cleared;
      level = 1 + Math.floor(lines / 8);
      score += table[cleared] * level;
      linesEl.textContent = String(lines);
      lvlEl.textContent = String(level);
      api.setScore(score);
      api.sound.score();
    } else {
      api.sound.hit();
    }

    active = nextPiece;
    active.x = Math.floor((COLS - active.m[0].length) / 2);
    active.y = 0;
    nextPiece = randomShape();

    if (collides(active)) {
      running = false;
      api.sound.gameOver();
      api.completeGame?.({
        outcome: 'gameover',
        title: 'Stack Overflow',
        subtitle: `Cleared ${lines} lines to Level ${level}.`,
        score,
        stats: [{ label: 'Lines', value: lines }, { label: 'Level', value: level }]
      });
    }
  }

  function move(dx, dy) {
    if (!running || !active) return false;
    if (!collides(active, dx, dy)) {
      active.x += dx;
      active.y += dy;
      return true;
    }
    if (dy > 0) lockPiece();
    return false;
  }

  function hardDrop() {
    if (!running || !active) return;
    let steps = 0;
    while (!collides(active, 0, 1)) {
      active.y += 1;
      steps += 1;
    }
    score += steps * 2;
    api.setScore(score);
    lockPiece();
  }

  function reset() {
    board = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    score = 0;
    lines = 0;
    level = 1;
    dropAcc = 0;
    running = true;
    active = randomShape();
    nextPiece = randomShape();
    linesEl.textContent = '0';
    lvlEl.textContent = '1';
    api.setScore(0);
    stage.hideBanner();
  }

  function update(dt) {
    if (!running) return;
    dropAcc += dt;
    const interval = Math.max(0.11, diffSpeed - (level - 1) * 0.045);
    if (dropAcc >= interval) {
      dropAcc = 0;
      move(0, 1);
    }
  }

  function draw(ctx) {
    const bw = COLS * CELL;
    const bh = ROWS * CELL;
    ctx.fillStyle = '#050814';
    ctx.fillRect(0, 0, bw + 120, bh);

    ctx.strokeStyle = 'rgba(42, 62, 118, 0.22)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= COLS; x++) {
      ctx.beginPath();
      ctx.moveTo(x * CELL, 0);
      ctx.lineTo(x * CELL, bh);
      ctx.stroke();
    }
    for (let y = 0; y <= ROWS; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * CELL);
      ctx.lineTo(bw, y * CELL);
      ctx.stroke();
    }

    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        if (board[y][x]) {
          ctx.fillStyle = board[y][x];
          ctx.fillRect(x * CELL + 1, y * CELL + 1, CELL - 2, CELL - 2);
        }
      }
    }

    if (active) {
      let ghostY = active.y;
      while (!collides({ ...active, y: ghostY }, 0, 1)) ghostY += 1;
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = active.c;
      active.m.forEach((row, ry) => {
        row.forEach((val, rx) => {
          if (val) ctx.fillRect((active.x + rx) * CELL + 1, (ghostY + ry) * CELL + 1, CELL - 2, CELL - 2);
        });
      });
      ctx.globalAlpha = 1;

      active.m.forEach((row, ry) => {
        row.forEach((val, rx) => {
          if (val) ctx.fillRect((active.x + rx) * CELL + 1, (active.y + ry) * CELL + 1, CELL - 2, CELL - 2);
        });
      });
    }

    // Next piece panel
    ctx.fillStyle = '#93a3c7';
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.fillText('NEXT', bw + 22, 34);
    if (nextPiece) {
      ctx.fillStyle = nextPiece.c;
      nextPiece.m.forEach((row, ry) => {
        row.forEach((val, rx) => {
          if (val) ctx.fillRect(bw + 20 + rx * 20, 52 + ry * 20, 18, 18);
        });
      });
    }
  }

  const onKeyDown = (e) => {
    if (api.isPaused?.()) return;
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') { e.preventDefault(); move(-1, 0); }
    else if (e.code === 'ArrowRight' || e.code === 'KeyD') { e.preventDefault(); move(1, 0); }
    else if (e.code === 'ArrowDown' || e.code === 'KeyS') { e.preventDefault(); move(0, 1); }
    else if (e.code === 'ArrowUp' || e.code === 'KeyW') { e.preventDefault(); rotatePiece(); }
    else if (e.code === 'Space') { e.preventDefault(); hardDrop(); }
  };

  window.addEventListener('keydown', onKeyDown);
  stage.addCleanup(() => window.removeEventListener('keydown', onKeyDown));
  stage.addCleanup(attachSwipe(stage.canvas, (d) => {
    if (d === 'left') move(-1, 0);
    if (d === 'right') move(1, 0);
    if (d === 'down') hardDrop();
    if (d === 'up') rotatePiece();
  }));
  stage.bindDpad((d) => {
    if (d === 'left') move(-1, 0);
    if (d === 'right') move(1, 0);
    if (d === 'down') move(0, 1);
    if (d === 'up') rotatePiece();
  });

  container.querySelector('#tet-rot').addEventListener('click', rotatePiece);
  container.querySelector('#tet-drop').addEventListener('click', hardDrop);
  stage.retryBtn.addEventListener('click', reset);

  reset();
  stage.startLoop(update, draw);
  return { destroy: () => stage.destroy() };
}
