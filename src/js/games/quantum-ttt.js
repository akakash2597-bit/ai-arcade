/**
 * Quantum Tic-Tac-Toe — Minimax Neural AI vs Player
 */

const WIN_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6]
];

function evaluateWinner(board) {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  if (board.every(Boolean)) return { winner: 'draw', line: [] };
  return null;
}

function minimax(board, depth, isMaximizing) {
  const res = evaluateWinner(board);
  if (res) {
    if (res.winner === 'O') return 10 - depth;
    if (res.winner === 'X') return depth - 10;
    return 0;
  }

  let best = isMaximizing ? -Infinity : Infinity;
  for (let i = 0; i < 9; i++) {
    if (!board[i]) {
      board[i] = isMaximizing ? 'O' : 'X';
      const val = minimax(board, depth + 1, !isMaximizing);
      board[i] = null;
      best = isMaximizing ? Math.max(best, val) : Math.min(best, val);
    }
  }
  return best;
}

function bestAiMove(board, mode) {
  const empty = [];
  for (let i = 0; i < 9; i++) {
    if (!board[i]) empty.push(i);
  }
  if (empty.length === 0) return -1;

  if (mode === 'tactical' && Math.random() < 0.35) {
    return empty[Math.floor(Math.random() * empty.length)];
  }

  let bestVal = -Infinity;
  let move = empty[0];
  for (const idx of empty) {
    board[idx] = 'O';
    const val = minimax(board, 0, false);
    board[idx] = null;
    if (val > bestVal) {
      bestVal = val;
      move = idx;
    }
  }
  return move;
}

export function mountQuantumTtt(container, api) {
  let mode = api.getDifficulty?.() === 'Easy' ? 'tactical' : 'minimax';
  let board = Array(9).fill(null);
  let locked = false;
  let wins = api.initialScore || 0;
  let draws = 0;
  let losses = 0;
  let aiTimer = null;

  container.innerHTML = `
    <div class="game-toolbar">
      <button type="button" class="mode-chip ${mode === 'minimax' ? 'is-active' : ''}" data-ai="minimax">Unbeatable Minimax</button>
      <button type="button" class="mode-chip ${mode === 'tactical' ? 'is-active' : ''}" data-ai="tactical">Tactical (Balanced)</button>
    </div>

    <div class="stage-hud" aria-live="polite">
      <span class="hud-pill">You (X): <strong id="ttt-wins">0</strong></span>
      <span class="hud-pill">Draws: <strong id="ttt-draws">0</strong></span>
      <span class="hud-pill">AI (O): <strong id="ttt-losses">0</strong></span>
    </div>

    <div class="ttt-board" role="grid" aria-label="Tic-Tac-Toe board">
      ${Array.from({ length: 9 }, (_, i) => `
        <button type="button" class="ttt-cell" data-cell="${i}" aria-label="Cell ${i + 1}"></button>
      `).join('')}
    </div>

    <p id="ttt-status" class="section-subtitle" aria-live="polite">Your turn — place X anywhere.</p>
    <button type="button" class="btn btn--glass btn--sm" id="ttt-next-round">New Round</button>
  `;

  const cells = [...container.querySelectorAll('.ttt-cell')];
  const statusEl = container.querySelector('#ttt-status');
  const winsEl = container.querySelector('#ttt-wins');
  const drawsEl = container.querySelector('#ttt-draws');
  const lossesEl = container.querySelector('#ttt-losses');

  function renderBoard(winLine = []) {
    cells.forEach((btn, idx) => {
      const val = board[idx];
      btn.textContent = val || '';
      btn.classList.toggle('is-x', val === 'X');
      btn.classList.toggle('is-o', val === 'O');
      btn.classList.toggle('is-win', winLine.includes(idx));
      btn.disabled = Boolean(val) || locked;
      btn.setAttribute('aria-label', `Cell ${idx + 1}: ${val || 'empty'}`);
    });
  }

  function resetRound() {
    clearTimeout(aiTimer);
    board = Array(9).fill(null);
    locked = false;
    statusEl.textContent = 'Your turn — place X anywhere.';
    renderBoard();
  }

  function checkEndState() {
    const res = evaluateWinner(board);
    if (!res) return false;
    locked = true;
    renderBoard(res.line);

    if (res.winner === 'X') {
      wins += 1;
      winsEl.textContent = String(wins);
      api.setScore(wins);
      api.sound.win();
      statusEl.textContent = 'You defeated the AI!';
      api.completeGame?.({
        outcome: 'victory',
        title: 'AI Defeated!',
        subtitle: `Score: ${wins} wins (${draws} draws, ${losses} losses).`,
        score: wins
      });
    } else if (res.winner === 'O') {
      losses += 1;
      lossesEl.textContent = String(losses);
      api.sound.gameOver();
      statusEl.textContent = 'Minimax AI wins this round.';
    } else {
      draws += 1;
      drawsEl.textContent = String(draws);
      api.sound.hit();
      statusEl.textContent = 'Quantum Equilibrium — Draw!';
    }
    return true;
  }

  cells.forEach((cell) => {
    cell.addEventListener('click', () => {
      const idx = Number(cell.getAttribute('data-cell'));
      if (locked || board[idx] || api.isPaused?.()) return;

      board[idx] = 'X';
      api.sound.click();
      renderBoard();

      if (checkEndState()) return;

      locked = true;
      statusEl.textContent = 'AI calculating optimal move...';
      renderBoard();

      aiTimer = setTimeout(() => {
        if (api.isPaused?.()) return;
        const move = bestAiMove(board, mode);
        if (move !== -1) {
          board[move] = 'O';
          api.sound.hit();
        }
        locked = false;
        if (!checkEndState()) {
          statusEl.textContent = 'Your turn — place X.';
          renderBoard();
        }
      }, 240);
    });
  });

  container.querySelector('#ttt-next-round').addEventListener('click', () => {
    api.sound.click();
    resetRound();
  });

  container.querySelectorAll('[data-ai]').forEach((btn) => {
    btn.addEventListener('click', () => {
      mode = btn.getAttribute('data-ai');
      container.querySelectorAll('[data-ai]').forEach((b) => b.classList.toggle('is-active', b === btn));
      api.sound.click();
      resetRound();
    });
  });

  renderBoard();

  return {
    destroy() {
      clearTimeout(aiTimer);
    }
  };
}
