/**
 * Sliding Puzzle — Guaranteed-Solvable 4x4 15-Puzzle
 */

import { attachSwipe, shuffleArray } from './shared/engine.js';

function isSolvable(tiles) {
  let inversions = 0;
  for (let i = 0; i < 16; i++) {
    for (let j = i + 1; j < 16; j++) {
      if (tiles[i] && tiles[j] && tiles[i] > tiles[j]) inversions += 1;
    }
  }
  const blankRowFromBottom = 4 - Math.floor(tiles.indexOf(0) / 4);
  return (inversions + blankRowFromBottom) % 2 === 1;
}

export function mountSlidingPuzzle(container, api) {
  let tiles = [];
  let moves = 0;
  let solved = false;

  container.innerHTML = `
    <div class="game-toolbar">
      <span class="hud-pill">Moves: <strong id="sp-moves">0</strong></span>
      <button type="button" class="mode-chip" id="sp-reset">↻ Shuffle</button>
    </div>
    <div class="grid-2048" id="sp-board" role="grid" aria-label="15 sliding puzzle grid"></div>
    <p id="sp-status" class="section-subtitle" aria-live="polite">Order tiles 1 to 15 by sliding into the blank slot.</p>
  `;

  const boardEl = container.querySelector('#sp-board');
  const movesEl = container.querySelector('#sp-moves');
  const statusEl = container.querySelector('#sp-status');

  function setup() {
    do {
      tiles = shuffleArray([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0]);
    } while (!isSolvable(tiles) || tiles.every((v, i) => v === (i === 15 ? 0 : i + 1)));
    moves = 0;
    solved = false;
    movesEl.textContent = '0';
    statusEl.textContent = 'Order tiles 1 to 15 by sliding into the blank slot.';
    api.setScore(0);
    render();
  }

  function slideIndex(idx) {
    if (solved || api.isPaused?.()) return;
    const blank = tiles.indexOf(0);
    const r1 = Math.floor(idx / 4);
    const c1 = idx % 4;
    const r2 = Math.floor(blank / 4);
    const c2 = blank % 4;

    if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return;
    [tiles[idx], tiles[blank]] = [tiles[blank], tiles[idx]];
    moves += 1;
    movesEl.textContent = String(moves);
    api.sound.click();

    if (tiles.every((v, i) => v === (i === 15 ? 0 : i + 1))) {
      solved = true;
      const pts = Math.max(100, 1200 - moves * 10);
      api.setScore(pts);
      api.sound.win();
      statusEl.textContent = `Puzzle Solved in ${moves} moves! Score: ${pts} pts.`;
      api.completeGame?.({
        outcome: 'victory',
        title: '15-Puzzle Solved!',
        subtitle: `Ordered all tiles in ${moves} moves.`,
        score: pts,
        stats: [{ label: 'Moves', value: moves }]
      });
    }
    render();
  }

  function slideDir(dir) {
    const blank = tiles.indexOf(0);
    const r = Math.floor(blank / 4);
    const c = blank % 4;
    if (dir === 'up' && r < 3) slideIndex((r + 1) * 4 + c);
    if (dir === 'down' && r > 0) slideIndex((r - 1) * 4 + c);
    if (dir === 'left' && c < 3) slideIndex(r * 4 + c + 1);
    if (dir === 'right' && c > 0) slideIndex(r * 4 + c - 1);
  }

  let tileNodes = [];
  function render() {
    if (tileNodes.length !== 16) {
      boardEl.innerHTML = tiles.map((_, i) => `<button type="button" class="tile-2048" data-idx="${i}"></button>`).join('');
      tileNodes = [...boardEl.querySelectorAll('[data-idx]')];
      tileNodes.forEach((btn) => {
        btn.addEventListener('click', () => slideIndex(Number(btn.getAttribute('data-idx'))));
      });
    }
    tiles.forEach((v, i) => {
      const btn = tileNodes[i];
      btn.style.background = v === 0 ? 'transparent' : (v === i + 1 ? 'rgba(16,185,129,0.22)' : 'rgba(0,240,255,0.14)');
      btn.style.borderColor = v === 0 ? 'transparent' : 'rgba(255,255,255,0.14)';
      btn.textContent = v ? String(v) : '';
      btn.disabled = v === 0 || solved;
      btn.setAttribute('aria-label', v === 0 ? 'Empty slot' : `Tile ${v}`);
    });
  }

  const onKeyDown = (e) => {
    if (solved || api.isPaused?.()) return;
    const map = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
    if (map[e.code]) {
      e.preventDefault();
      slideDir(map[e.code]);
    }
  };

  window.addEventListener('keydown', onKeyDown);
  const detachSwipe = attachSwipe(boardEl, slideDir);
  container.querySelector('#sp-reset').addEventListener('click', () => {
    api.sound.click();
    setup();
  });

  setup();
  return {
    destroy() {
      window.removeEventListener('keydown', onKeyDown);
      detachSwipe();
    }
  };
}
