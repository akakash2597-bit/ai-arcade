/**
 * Connect Four — 7x6 Tactical Grid vs Smart AI
 */

export function mountConnectFour(container, api) {
  const ROWS = 6;
  const COLS = 7;
  let board = [];
  let locked = false;
  let wins = api.initialScore || 0;
  let aiTimer = null;

  container.innerHTML = `
    <div class="game-toolbar">
      <button type="button" class="mode-chip" id="c4-reset">↻ New Match</button>
    </div>
    <div class="board-grid" id="c4-grid" style="grid-template-columns:repeat(${COLS}, minmax(0, 1fr)); width:min(100%, 380px);" role="grid" aria-label="Connect Four board"></div>
    <p id="c4-status" class="section-subtitle" aria-live="polite">Your turn (Cyan) — tap any column to drop a disc.</p>
  `;

  const gridEl = container.querySelector('#c4-grid');
  const statusEl = container.querySelector('#c4-status');

  function getAvailableRow(col) {
    for (let r = ROWS - 1; r >= 0; r--) {
      if (!board[r][col]) return r;
    }
    return -1;
  }

  function checkWinner(player) {
    const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (board[r][c] !== player) continue;
        for (const [dr, dc] of dirs) {
          let count = 1;
          for (let k = 1; k < 4; k++) {
            const nr = r + dr * k;
            const nc = c + dc * k;
            if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && board[nr][nc] === player) count += 1;
            else break;
          }
          if (count === 4) return true;
        }
      }
    }
    return false;
  }

  function pickAiColumn() {
    const validCols = [];
    for (let c = 0; c < COLS; c++) {
      if (getAvailableRow(c) !== -1) validCols.push(c);
    }
    if (validCols.length === 0) return -1;

    // 1. Immediate win
    for (const c of validCols) {
      const r = getAvailableRow(c);
      board[r][c] = 'O';
      const win = checkWinner('O');
      board[r][c] = null;
      if (win) return c;
    }
    // 2. Block player win
    for (const c of validCols) {
      const r = getAvailableRow(c);
      board[r][c] = 'X';
      const block = checkWinner('X');
      board[r][c] = null;
      if (block) return c;
    }
    // 3. Center preference
    validCols.sort((a, b) => Math.abs(a - 3) - Math.abs(b - 3));
    return api.getDifficulty?.() === 'Easy' && Math.random() < 0.35
      ? validCols[Math.floor(Math.random() * validCols.length)]
      : validCols[0];
  }

  function dropDisc(col) {
    if (locked || api.isPaused?.()) return;
    const row = getAvailableRow(col);
    if (row === -1) return;

    board[row][col] = 'X';
    api.sound.click();
    render();

    if (checkWinner('X')) {
      locked = true;
      wins += 1;
      api.setScore(wins);
      api.sound.win();
      statusEl.textContent = 'Connect Four! You defeated the AI!';
      api.completeGame?.({
        outcome: 'victory',
        title: 'Connect Four Victory!',
        subtitle: 'You connected 4 discs before the AI.',
        score: wins
      });
      return;
    }

    if (board[0].every(Boolean)) {
      locked = true;
      statusEl.textContent = 'Draw! Board full.';
      api.completeGame?.({ outcome: 'complete', title: 'Draw Match', subtitle: 'Board filled with no 4-in-a-row.', score: wins });
      return;
    }

    locked = true;
    statusEl.textContent = 'AI thinking...';
    aiTimer = setTimeout(() => {
      if (api.isPaused?.()) return;
      const aiCol = pickAiColumn();
      if (aiCol !== -1) {
        const aiRow = getAvailableRow(aiCol);
        board[aiRow][aiCol] = 'O';
        api.sound.hit();
      }
      render();
      if (checkWinner('O')) {
        api.sound.gameOver();
        statusEl.textContent = 'AI connected four! Try again.';
        api.completeGame?.({ outcome: 'gameover', title: 'AI Connected Four', subtitle: 'Block diagonal threats earlier next round!', score: wins });
      } else if (board[0].every(Boolean)) {
        statusEl.textContent = 'Draw! Board full.';
        api.completeGame?.({ outcome: 'complete', title: 'Draw Match', subtitle: 'Board filled cleanly.', score: wins });
      } else {
        locked = false;
        statusEl.textContent = 'Your turn (Cyan).';
      }
    }, 260);
  }

  function render() {
    let html = '';
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const v = board[r][c];
        const disc = v === 'X' ? '#00f0ff' : (v === 'O' ? '#ff2e93' : 'rgba(255,255,255,0.06)');
        html += `<button type="button" class="board-cell" data-col="${c}" style="border-radius:50%; background:${disc};" aria-label="Row ${r + 1} Col ${c + 1}"></button>`;
      }
    }
    gridEl.innerHTML = html;
    gridEl.querySelectorAll('[data-col]').forEach((btn) => {
      btn.addEventListener('click', () => dropDisc(Number(btn.getAttribute('data-col'))));
    });
  }

  function reset() {
    clearTimeout(aiTimer);
    board = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    locked = false;
    statusEl.textContent = 'Your turn (Cyan) — tap any column to drop a disc.';
    render();
  }

  container.querySelector('#c4-reset').addEventListener('click', () => {
    api.sound.click();
    reset();
  });

  reset();
  return {
    destroy() {
      clearTimeout(aiTimer);
    }
  };
}
