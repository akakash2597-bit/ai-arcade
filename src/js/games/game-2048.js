/**
 * 2048 — Sliding Neon Number Merger
 */

import { attachSwipe } from './shared/engine.js';

const TILE_COLORS = {
  2: 'rgba(0, 240, 255, 0.14)',
  4: 'rgba(59, 130, 246, 0.24)',
  8: 'rgba(139, 92, 246, 0.34)',
  16: 'rgba(236, 72, 153, 0.38)',
  32: 'rgba(255, 46, 147, 0.48)',
  64: 'rgba(245, 158, 11, 0.48)',
  128: 'rgba(16, 185, 129, 0.45)',
  256: 'rgba(0, 240, 255, 0.52)',
  512: 'rgba(139, 92, 246, 0.62)',
  1024: 'rgba(245, 158, 11, 0.68)',
  2048: 'rgba(16, 185, 129, 0.78)'
};

export function mount2048(container, api) {
  let grid = Array.from({ length: 4 }, () => Array(4).fill(0));
  let prevState = null;
  let score = api.initialScore || 0;
  let won2048 = false;

  container.innerHTML = `
    <div class="game-toolbar">
      <button type="button" class="mode-chip" id="g2048-undo">↩ Undo</button>
      <button type="button" class="mode-chip" id="g2048-reset">↻ New Grid</button>
    </div>
    <div class="grid-2048" id="g2048-board" role="grid" aria-label="2048 game board"></div>
    <p id="g2048-status" class="section-subtitle" aria-live="polite">Swipe or use Arrow keys / WASD to merge tiles to 2048.</p>
    <div class="touch-dpad" aria-label="Directional controls">
      <button type="button" class="dpad-btn dpad-btn--up" data-dir="up" aria-label="Slide Up">▲</button>
      <button type="button" class="dpad-btn dpad-btn--left" data-dir="left" aria-label="Slide Left">◀</button>
      <button type="button" class="dpad-btn dpad-btn--down" data-dir="down" aria-label="Slide Down">▼</button>
      <button type="button" class="dpad-btn dpad-btn--right" data-dir="right" aria-label="Slide Right">▶</button>
    </div>
  `;

  const boardEl = container.querySelector('#g2048-board');
  const statusEl = container.querySelector('#g2048-status');

  function spawnTile() {
    const empty = [];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (grid[r][c] === 0) empty.push([r, c]);
      }
    }
    if (empty.length === 0) return;
    const [r, c] = empty[Math.floor(Math.random() * empty.length)];
    grid[r][c] = Math.random() < 0.9 ? 2 : 4;
  }

  function slideRowLeft(row) {
    const filtered = row.filter((v) => v !== 0);
    const merged = [];
    let gained = 0;
    for (let i = 0; i < filtered.length; i++) {
      if (filtered[i] === filtered[i + 1]) {
        const val = filtered[i] * 2;
        merged.push(val);
        gained += val;
        if (val === 2048 && !won2048) {
          won2048 = true;
          api.sound.win();
          statusEl.textContent = '2048 Reached! Keep merging for a massive high score.';
        }
        i += 1;
      } else {
        merged.push(filtered[i]);
      }
    }
    while (merged.length < 4) merged.push(0);
    return { row: merged, gained };
  }

  function hasMoves() {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (grid[r][c] === 0) return true;
        if (c < 3 && grid[r][c] === grid[r][c + 1]) return true;
        if (r < 3 && grid[r][c] === grid[r + 1][c]) return true;
      }
    }
    return false;
  }

  function move(dir) {
    if (api.isPaused?.()) return;
    const snapshot = { grid: grid.map((r) => [...r]), score };
    let moved = false;
    let totalGained = 0;

    const transpose = (m) => m[0].map((_, c) => m.map((r) => r[c]));
    const reverseRows = (m) => m.map((r) => [...r].reverse());

    let work = grid.map((r) => [...r]);
    if (dir === 'right') work = reverseRows(work);
    else if (dir === 'up') work = transpose(work);
    else if (dir === 'down') work = reverseRows(transpose(work));

    const nextWork = work.map((r) => {
      const res = slideRowLeft(r);
      totalGained += res.gained;
      if (res.row.some((v, idx) => v !== r[idx])) moved = true;
      return res.row;
    });

    let restored = nextWork;
    if (dir === 'right') restored = reverseRows(nextWork);
    else if (dir === 'up') restored = transpose(nextWork);
    else if (dir === 'down') restored = transpose(reverseRows(nextWork));

    if (!moved) return;
    prevState = snapshot;
    grid = restored;
    score += totalGained;
    api.setScore(score);
    if (totalGained > 0) api.sound.score();
    else api.sound.click();

    spawnTile();
    render();
    if (!hasMoves()) {
      api.sound.gameOver();
      statusEl.textContent = `No moves left! Final Score: ${score} pts.`;
      api.completeGame?.({
        outcome: won2048 ? 'victory' : 'gameover',
        title: won2048 ? '2048 Master!' : 'No Moves Left',
        subtitle: `Highest tile: ${Math.max(...grid.flat())}.`,
        score,
        stats: [{ label: 'Max Tile', value: Math.max(...grid.flat()) }]
      });
    }
  }

  let tileNodes = [];
  function render() {
    const flat = grid.flat();
    if (tileNodes.length !== 16) {
      boardEl.innerHTML = flat.map(() => '<div class="tile-2048"></div>').join('');
      tileNodes = [...boardEl.querySelectorAll('.tile-2048')];
    }
    flat.forEach((val, idx) => {
      const node = tileNodes[idx];
      node.style.background = TILE_COLORS[val] || 'rgba(255,255,255,0.04)';
      node.textContent = val > 0 ? String(val) : '';
    });
  }

  function reset(resetClock = false) {
    grid = Array.from({ length: 4 }, () => Array(4).fill(0));
    prevState = null;
    score = 0;
    won2048 = false;
    if (resetClock) api.resetTimer?.();
    api.setScore(0);
    statusEl.textContent = 'Swipe or use Arrow keys / WASD to merge tiles to 2048.';
    spawnTile();
    spawnTile();
    render();
  }

  const onKeyDown = (e) => {
    const map = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down' };
    if (map[e.code]) {
      e.preventDefault();
      move(map[e.code]);
    }
  };

  window.addEventListener('keydown', onKeyDown);
  const detachSwipe = attachSwipe(boardEl, move);

  container.querySelectorAll('[data-dir]').forEach((b) => {
    b.addEventListener('click', () => move(b.getAttribute('data-dir')));
  });

  container.querySelector('#g2048-undo').addEventListener('click', () => {
    if (!prevState) return;
    grid = prevState.grid;
    score = prevState.score;
    prevState = null;
    api.setScore(score);
    api.sound.click();
    render();
  });

  container.querySelector('#g2048-reset').addEventListener('click', () => {
    api.sound.click();
    reset(true);
  });

  reset();

  return {
    destroy() {
      window.removeEventListener('keydown', onKeyDown);
      detachSwipe();
    }
  };
}
