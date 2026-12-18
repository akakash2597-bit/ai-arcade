/**
 * Sudoku — Randomized 9x9 Logic Grid with In-Place DOM Updates,
 * Board Locking on Solve, Keyboard Arrow Nav, and Completion Hook
 */

import { shuffleArray } from './shared/engine.js';

const BASE_BOARD = [
  [5, 3, 4, 6, 7, 8, 9, 1, 2],
  [6, 7, 2, 1, 9, 5, 3, 4, 8],
  [1, 9, 8, 3, 4, 2, 5, 6, 7],
  [8, 5, 9, 7, 6, 1, 4, 2, 3],
  [4, 2, 6, 8, 5, 3, 7, 9, 1],
  [7, 1, 3, 9, 2, 4, 8, 5, 6],
  [9, 6, 1, 5, 3, 7, 2, 8, 4],
  [2, 8, 7, 4, 1, 9, 6, 3, 5],
  [3, 4, 5, 2, 8, 6, 1, 7, 9]
];

function generatePuzzle(cluesCount) {
  const digits = shuffleArray([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  const bandOrder = shuffleArray([0, 1, 2]);
  const stackOrder = shuffleArray([0, 1, 2]);

  const rowMap = bandOrder.flatMap((b) => shuffleArray([0, 1, 2]).map((r) => b * 3 + r));
  const colMap = stackOrder.flatMap((s) => shuffleArray([0, 1, 2]).map((c) => s * 3 + c));

  const solution = rowMap.map((r) => colMap.map((c) => digits[BASE_BOARD[r][c] - 1]));
  const puzzle = solution.map((r) => [...r]);

  const cells = shuffleArray(Array.from({ length: 81 }, (_, i) => i));
  const toRemove = 81 - cluesCount;
  for (let i = 0; i < toRemove; i++) {
    const idx = cells[i];
    puzzle[Math.floor(idx / 9)][idx % 9] = 0;
  }
  return { solution, puzzle };
}

export function mountSudoku(container, api) {
  const cluesMap = { Easy: 44, Normal: 36, Hard: 28 };
  const clues = cluesMap[api.getDifficulty?.()] || 36;

  let solution = [];
  let fixed = [];
  let board = [];
  let cellButtons = [];
  let selected = -1;
  let mistakes = 0;
  let completed = false;
  let score = api.initialScore || 0;

  container.innerHTML = `
    <div class="game-toolbar">
      <span class="hud-pill">Mistakes: <strong id="sud-err">0</strong></span>
      <button type="button" class="mode-chip" id="sud-hint">💡 Hint</button>
      <button type="button" class="mode-chip" id="sud-new">↻ New Puzzle</button>
    </div>
    <div class="sudoku-grid" id="sud-grid" role="grid" aria-label="9 by 9 Sudoku grid"></div>
    <div class="numpad-row" role="group" aria-label="Sudoku digits">
      ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button type="button" class="numpad-btn" data-num="${n}">${n}</button>`).join('')}
      <button type="button" class="numpad-btn" data-num="0" aria-label="Clear cell">⌫</button>
    </div>
    <p id="sud-status" class="section-subtitle" aria-live="polite">Select a blank cell and tap a digit 1–9.</p>
  `;

  const gridEl = container.querySelector('#sud-grid');
  const errEl = container.querySelector('#sud-err');
  const hintBtn = container.querySelector('#sud-hint');
  const statusEl = container.querySelector('#sud-status');
  const numButtons = [...container.querySelectorAll('[data-num]')];

  function createGridNodes() {
    let html = '';
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const idx = r * 9 + c;
        const boxBottom = (r === 2 || r === 5) ? 'box-bottom' : '';
        html += `<button type="button" class="sudoku-cell ${boxBottom}" data-idx="${idx}"></button>`;
      }
    }
    gridEl.innerHTML = html;
    cellButtons = [...gridEl.querySelectorAll('.sudoku-cell')];
    cellButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (completed || api.isPaused?.()) return;
        selected = Number(btn.getAttribute('data-idx'));
        updateGridDom();
      });
    });
  }

  function updateGridDom() {
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const idx = r * 9 + c;
        const btn = cellButtons[idx];
        if (!btn) continue;
        const val = board[r][c];
        const isFixed = fixed[r][c];
        const isConflict = val !== 0 && !isFixed && val !== solution[r][c];

        btn.textContent = val ? String(val) : '';
        btn.classList.toggle('is-fixed', isFixed);
        btn.classList.toggle('is-selected', !completed && selected === idx);
        btn.classList.toggle('is-conflict', isConflict);
        btn.classList.toggle('is-locked', completed);
        btn.disabled = completed;
        btn.setAttribute('aria-label', `Row ${r + 1} Col ${c + 1}: ${val || 'empty'}`);
      }
    }
    hintBtn.disabled = completed;
    numButtons.forEach((b) => { b.disabled = completed; });
  }

  function setup({ resetClock = false } = {}) {
    const data = generatePuzzle(clues);
    solution = data.solution;
    board = data.puzzle.map((r) => [...r]);
    fixed = data.puzzle.map((r) => r.map((v) => v !== 0));
    selected = -1;
    mistakes = 0;
    completed = false;
    score = resetClock ? 0 : (api.initialScore || 0);
    errEl.textContent = '0';
    if (resetClock) {
      api.resetTimer?.();
    }
    api.setScore(score);
    statusEl.textContent = 'Select a blank cell and tap a digit 1–9.';
    if (cellButtons.length === 0) createGridNodes();
    updateGridDom();
  }

  function completePuzzle() {
    completed = true;
    selected = -1;
    const mistakePenalty = Math.min(200, mistakes * 10);
    const completionBonus = Math.max(50, 250 - mistakePenalty);
    score += completionBonus;
    api.setScore(score);
    api.sound.win();
    statusEl.textContent = `Puzzle Solved! Final Score: ${score} pts.`;
    updateGridDom();
    api.completeGame?.({
      outcome: 'victory',
      title: 'Sudoku Solved!',
      subtitle: `Completed with ${mistakes} ${mistakes === 1 ? 'mistake' : 'mistakes'}.`,
      score,
      stats: [
        { label: 'Difficulty', value: api.getDifficulty?.() || 'Normal' },
        { label: 'Mistakes', value: mistakes }
      ]
    });
  }

  function placeNumber(num) {
    if (completed || api.isPaused?.() || selected < 0) return;
    const r = Math.floor(selected / 9);
    const c = selected % 9;
    if (fixed[r][c]) return;

    board[r][c] = num;
    if (num === 0) {
      api.sound.click();
      updateGridDom();
      return;
    }

    if (num === solution[r][c]) {
      score += 20;
      api.setScore(score);
      api.sound.score();
      if (board.every((row, ri) => row.every((v, ci) => v === solution[ri][ci]))) {
        completePuzzle();
        return;
      }
    } else {
      mistakes += 1;
      errEl.textContent = String(mistakes);
      api.sound.hit();
    }
    updateGridDom();
  }

  const onKeyDown = (e) => {
    if (completed || api.isPaused?.()) return;
    if (e.key >= '1' && e.key <= '9') {
      placeNumber(Number(e.key));
    } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
      placeNumber(0);
    } else if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
      if (selected < 0) selected = 0;
      let r = Math.floor(selected / 9);
      let c = selected % 9;
      if (e.key === 'ArrowUp') r = (r + 8) % 9;
      if (e.key === 'ArrowDown') r = (r + 1) % 9;
      if (e.key === 'ArrowLeft') c = (c + 8) % 9;
      if (e.key === 'ArrowRight') c = (c + 1) % 9;
      selected = r * 9 + c;
      updateGridDom();
      cellButtons[selected]?.focus();
    }
  };

  window.addEventListener('keydown', onKeyDown);

  numButtons.forEach((btn) => {
    btn.addEventListener('click', () => placeNumber(Number(btn.getAttribute('data-num'))));
  });

  hintBtn.addEventListener('click', () => {
    if (completed || api.isPaused?.()) return;
    for (let i = 0; i < 81; i++) {
      const r = Math.floor(i / 9);
      const c = i % 9;
      if (board[r][c] === 0) {
        selected = i;
        placeNumber(solution[r][c]);
        return;
      }
    }
  });

  container.querySelector('#sud-new').addEventListener('click', () => {
    api.sound.click();
    setup({ resetClock: true });
  });

  setup({ resetClock: false });
  return {
    destroy() {
      window.removeEventListener('keydown', onKeyDown);
    }
  };
}
