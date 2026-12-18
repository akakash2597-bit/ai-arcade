/**
 * Minesweeper — Classic Logic Sweeper with Safe First Click & Mobile Flag Mode
 */

export function mountMinesweeper(container, api) {
  const cfg = { Easy: { size: 8, mines: 10 }, Normal: { size: 9, mines: 14 }, Hard: { size: 10, mines: 20 } }[api.getDifficulty?.()] || { size: 9, mines: 14 };
  const SIZE = cfg.size;
  const MINES = cfg.mines;

  let mines = [];
  let revealed = [];
  let flagged = [];
  let firstClick = true;
  let flagMode = false;
  let gameOver = false;
  let score = api.initialScore || 0;

  container.innerHTML = `
    <div class="game-toolbar">
      <span class="hud-pill">Mines Left: <strong id="ms-left">${MINES}</strong></span>
      <button type="button" class="mode-chip" id="ms-flag-mode" aria-pressed="false">🚩 Flag Mode: OFF</button>
      <button type="button" class="mode-chip" id="ms-reset">↻ New Field</button>
    </div>
    <div class="board-grid" id="ms-grid" style="grid-template-columns:repeat(${SIZE}, minmax(0, 1fr)); width:min(100%, 400px);" role="grid" aria-label="Minesweeper field"></div>
    <p id="ms-status" class="section-subtitle" aria-live="polite">Tap to reveal cells. Right-click or toggle Flag Mode to mark mines.</p>
  `;

  const gridEl = container.querySelector('#ms-grid');
  const leftEl = container.querySelector('#ms-left');
  const statusEl = container.querySelector('#ms-status');
  const flagBtn = container.querySelector('#ms-flag-mode');

  function neighbors(r, c) {
    const list = [];
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE) list.push([nr, nc]);
      }
    }
    return list;
  }

  function countAdj(r, c) {
    return neighbors(r, c).filter(([nr, nc]) => mines[nr][nc]).length;
  }

  function placeMines(safeR, safeC) {
    let placed = 0;
    while (placed < MINES) {
      const r = Math.floor(Math.random() * SIZE);
      const c = Math.floor(Math.random() * SIZE);
      if ((Math.abs(r - safeR) <= 1 && Math.abs(c - safeC) <= 1) || mines[r][c]) continue;
      mines[r][c] = true;
      placed += 1;
    }
  }

  function floodReveal(startR, startC) {
    const queue = [[startR, startC]];
    while (queue.length > 0) {
      const [r, c] = queue.shift();
      if (revealed[r][c] || flagged[r][c]) continue;
      revealed[r][c] = true;
      score += 10;
      if (countAdj(r, c) === 0) {
        neighbors(r, c).forEach(([nr, nc]) => {
          if (!revealed[nr][nc] && !mines[nr][nc]) queue.push([nr, nc]);
        });
      }
    }
  }

  function checkWin() {
    let safeUnrevealed = 0;
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (!mines[r][c] && !revealed[r][c]) safeUnrevealed += 1;
      }
    }
    if (safeUnrevealed === 0) {
      gameOver = true;
      score += 200;
      api.setScore(score);
      api.sound.win();
      statusEl.textContent = `Field Cleared! Score: ${score} pts.`;
      api.completeGame?.({
        outcome: 'victory',
        title: 'Minefield Cleared!',
        subtitle: `Swept all ${MINES} mines cleanly.`,
        score,
        stats: [{ label: 'Mines', value: MINES }]
      });
    }
  }

  function toggleFlag(r, c) {
    if (revealed[r][c] || gameOver) return;
    flagged[r][c] = !flagged[r][c];
    const flagCount = flagged.flat().filter(Boolean).length;
    leftEl.textContent = String(Math.max(0, MINES - flagCount));
    api.sound.click();
    render();
  }

  function reveal(r, c) {
    if (gameOver || flagged[r][c] || revealed[r][c]) return;
    if (firstClick) {
      firstClick = false;
      placeMines(r, c);
    }
    if (mines[r][c]) {
      gameOver = true;
      for (let i = 0; i < SIZE; i++) {
        for (let j = 0; j < SIZE; j++) {
          if (mines[i][j]) revealed[i][j] = true;
        }
      }
      api.sound.gameOver();
      statusEl.textContent = 'Boom! Mine triggered.';
      render();
      api.completeGame?.({
        outcome: 'gameover',
        title: 'Mine Detonated',
        subtitle: 'Better luck on the next sweep!',
        score
      });
      return;
    }
    floodReveal(r, c);
    api.setScore(score);
    api.sound.score();
    checkWin();
    render();
  }

  let cellNodes = [];
  function ensureGrid() {
    if (cellNodes.length === SIZE * SIZE) return;
    let html = '';
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        html += `<button type="button" class="board-cell" data-r="${r}" data-c="${c}" style="font-size:0.86rem;"></button>`;
      }
    }
    gridEl.innerHTML = html;
    cellNodes = [...gridEl.querySelectorAll('.board-cell')];
    cellNodes.forEach((btn) => {
      const r = Number(btn.getAttribute('data-r'));
      const c = Number(btn.getAttribute('data-c'));
      btn.addEventListener('click', () => {
        if (api.isPaused?.() || gameOver) return;
        if (flagMode) toggleFlag(r, c);
        else reveal(r, c);
      });
      btn.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        if (!api.isPaused?.() && !gameOver) toggleFlag(r, c);
      });
    });
  }

  function render() {
    ensureGrid();
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const btn = cellNodes[r * SIZE + c];
        const isRev = revealed[r][c];
        const isMine = isRev && mines[r][c];
        const count = isRev && !isMine ? countAdj(r, c) : 0;
        const label = isMine ? '💣' : (isRev ? (count || '') : (flagged[r][c] ? '🚩' : ''));
        const bg = isMine ? 'rgba(255,46,147,0.3)' : (isRev ? 'rgba(0,240,255,0.08)' : 'rgba(255,255,255,0.06)');
        btn.style.background = bg;
        btn.textContent = String(label);
        btn.disabled = gameOver;
        btn.setAttribute('aria-label', `Cell ${r + 1},${c + 1}: ${label || 'hidden'}`);
      }
    }
  }

  function reset(resetClock = false) {
    mines = Array.from({ length: SIZE }, () => Array(SIZE).fill(false));
    revealed = Array.from({ length: SIZE }, () => Array(SIZE).fill(false));
    flagged = Array.from({ length: SIZE }, () => Array(SIZE).fill(false));
    firstClick = true;
    gameOver = false;
    score = 0;
    leftEl.textContent = String(MINES);
    statusEl.textContent = 'Tap to reveal cells. Right-click or toggle Flag Mode to mark mines.';
    if (resetClock) api.resetTimer?.();
    api.setScore(0);
    render();
  }

  flagBtn.addEventListener('click', () => {
    flagMode = !flagMode;
    flagBtn.setAttribute('aria-pressed', String(flagMode));
    flagBtn.classList.toggle('is-active', flagMode);
    flagBtn.textContent = `🚩 Flag Mode: ${flagMode ? 'ON' : 'OFF'}`;
  });

  container.querySelector('#ms-reset').addEventListener('click', () => {
    api.sound.click();
    reset(true);
  });

  reset();
  return { destroy() {} };
}
