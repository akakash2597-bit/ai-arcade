/**
 * Reversi — 8x8 Positional Strategy vs AI
 */

const WEIGHTS = [
  [99, -8, 8, 6, 6, 8, -8, 99],
  [-8, -24, -4, -3, -3, -4, -24, -8],
  [8, -4, 7, 4, 4, 7, -4, 8],
  [6, -3, 4, 0, 0, 4, -3, 6],
  [6, -3, 4, 0, 0, 4, -3, 6],
  [8, -4, 7, 4, 4, 7, -4, 8],
  [-8, -24, -4, -3, -3, -4, -24, -8],
  [99, -8, 8, 6, 6, 8, -8, 99]
];

export function mountReversi(container, api) {
  let board = [];
  let locked = false;
  let aiTimer = null;

  container.innerHTML = `
    <div class="game-toolbar">
      <span class="hud-pill">You: <strong id="rev-p">2</strong></span>
      <span class="hud-pill">AI: <strong id="rev-a">2</strong></span>
      <button type="button" class="mode-chip" id="rev-reset">↻ New Match</button>
    </div>
    <div class="board-grid" id="rev-grid" style="grid-template-columns:repeat(8, minmax(0, 1fr)); width:min(100%, 380px);" role="grid" aria-label="Reversi board"></div>
    <p id="rev-status" class="section-subtitle" aria-live="polite">Your turn (Cyan) — place a disc to flank magenta discs.</p>
  `;

  const gridEl = container.querySelector('#rev-grid');
  const pEl = container.querySelector('#rev-p');
  const aEl = container.querySelector('#rev-a');
  const statusEl = container.querySelector('#rev-status');

  const DIRS = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];

  function getFlips(r, c, player) {
    if (board[r][c]) return [];
    const opp = player === 'P' ? 'A' : 'P';
    const flips = [];
    for (const [dr, dc] of DIRS) {
      const line = [];
      let nr = r + dr;
      let nc = c + dc;
      while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && board[nr][nc] === opp) {
        line.push([nr, nc]);
        nr += dr;
        nc += dc;
      }
      if (line.length > 0 && nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && board[nr][nc] === player) {
        flips.push(...line);
      }
    }
    return flips;
  }

  function validMovesFor(player) {
    const moves = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const flips = getFlips(r, c, player);
        if (flips.length > 0) moves.push({ r, c, flips });
      }
    }
    return moves;
  }

  function updateCounts() {
    let p = 0;
    let a = 0;
    board.flat().forEach((v) => { if (v === 'P') p += 1; if (v === 'A') a += 1; });
    pEl.textContent = String(p);
    aEl.textContent = String(a);
    api.setScore(p * 10);
    return { p, a };
  }

  function finishGame() {
    locked = true;
    const { p, a } = updateCounts();
    if (p > a) {
      api.sound.win();
      statusEl.textContent = `Victory! You won ${p} to ${a}.`;
      api.completeGame?.({
        outcome: 'victory',
        title: 'Reversi Victory!',
        subtitle: `Outflanked AI ${p} to ${a}.`,
        score: p * 10,
        stats: [{ label: 'You', value: p }, { label: 'AI', value: a }]
      });
    } else if (a > p) {
      api.sound.gameOver();
      statusEl.textContent = `AI won ${a} to ${p}.`;
      api.completeGame?.({
        outcome: 'gameover',
        title: 'AI Won the Board',
        subtitle: `Final disc count: ${p} - ${a}.`,
        score: p * 10,
        stats: [{ label: 'You', value: p }, { label: 'AI', value: a }]
      });
    } else {
      statusEl.textContent = `Draw ${p} - ${a}!`;
      api.completeGame?.({ outcome: 'complete', title: 'Draw Match', subtitle: `Tied at ${p} discs each.`, score: p * 10 });
    }
  }

  function runAiTurn() {
    if (api.isPaused?.()) return;
    const aiMoves = validMovesFor('A');
    if (aiMoves.length === 0) {
      if (validMovesFor('P').length === 0) { finishGame(); return; }
      locked = false;
      statusEl.textContent = 'AI had no valid move — your turn!';
      render();
      return;
    }

    aiMoves.sort((m1, m2) => (WEIGHTS[m2.r][m2.c] + m2.flips.length * 2) - (WEIGHTS[m1.r][m1.c] + m1.flips.length * 2));
    const best = aiMoves[0];
    board[best.r][best.c] = 'A';
    best.flips.forEach(([fr, fc]) => { board[fr][fc] = 'A'; });
    api.sound.hit();
    updateCounts();

    if (validMovesFor('P').length === 0) {
      if (validMovesFor('A').length === 0) { finishGame(); render(); return; }
      statusEl.textContent = 'No moves for you — AI plays again.';
      render();
      aiTimer = setTimeout(runAiTurn, 360);
    } else {
      locked = false;
      statusEl.textContent = 'Your turn (Cyan).';
      render();
    }
  }

  function tapCell(r, c) {
    if (locked || api.isPaused?.()) return;
    const flips = getFlips(r, c, 'P');
    if (flips.length === 0) return;

    board[r][c] = 'P';
    flips.forEach(([fr, fc]) => { board[fr][fc] = 'P'; });
    api.sound.score();
    updateCounts();
    render();

    locked = true;
    statusEl.textContent = 'AI thinking...';
    aiTimer = setTimeout(runAiTurn, 280);
  }

  function render() {
    const hints = locked ? [] : validMovesFor('P');
    let html = '';
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const v = board[r][c];
        const isHint = hints.some((m) => m.r === r && m.c === c);
        const dot = v === 'P' ? '#00f0ff' : (v === 'A' ? '#ff2e93' : (isHint ? 'rgba(0,240,255,0.22)' : 'transparent'));
        html += `<button type="button" class="board-cell" data-r="${r}" data-c="${c}" aria-label="Cell ${r + 1},${c + 1}">
          <span style="width:72%; height:72%; border-radius:50%; background:${dot};"></span>
        </button>`;
      }
    }
    gridEl.innerHTML = html;
    gridEl.querySelectorAll('.board-cell').forEach((btn) => {
      btn.addEventListener('click', () => tapCell(Number(btn.getAttribute('data-r')), Number(btn.getAttribute('data-c'))));
    });
  }

  function reset() {
    clearTimeout(aiTimer);
    board = Array.from({ length: 8 }, () => Array(8).fill(null));
    board[3][3] = 'A';
    board[3][4] = 'P';
    board[4][3] = 'P';
    board[4][4] = 'A';
    locked = false;
    statusEl.textContent = 'Your turn (Cyan) — place a disc to flank magenta discs.';
    updateCounts();
    render();
  }

  container.querySelector('#rev-reset').addEventListener('click', () => {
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
