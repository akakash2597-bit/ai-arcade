/**
 * Checkers — 8x8 Classic Draughts vs Tactical AI
 */

export function mountCheckers(container, api) {
  let board = [];
  let selected = null;
  let validMoves = [];
  let locked = false;
  let score = api.initialScore || 0;
  let aiTimer = null;

  container.innerHTML = `
    <div class="game-toolbar">
      <button type="button" class="mode-chip" id="chk-reset">↻ New Match</button>
    </div>
    <div class="board-grid" id="chk-grid" style="grid-template-columns:repeat(8, minmax(0, 1fr)); width:min(100%, 380px);" role="grid" aria-label="Checkers board"></div>
    <p id="chk-status" class="section-subtitle" aria-live="polite">Your turn (Cyan). Tap a piece to see valid moves.</p>
  `;

  const gridEl = container.querySelector('#chk-grid');
  const statusEl = container.querySelector('#chk-status');

  const isPlayer = (p) => p && p.owner === 'P';
  const isAi = (p) => p && p.owner === 'A';

  function getPieceMoves(r, c, b = board) {
    const piece = b[r][c];
    if (!piece) return [];
    const dirs = piece.king
      ? [[-1, -1], [-1, 1], [1, -1], [1, 1]]
      : (piece.owner === 'P' ? [[-1, -1], [-1, 1]] : [[1, -1], [1, 1]]);

    const jumps = [];
    const steps = [];
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= 8 || nc < 0 || nc >= 8) continue;
      if (!b[nr][nc]) {
        steps.push({ toR: nr, toC: nc, capR: -1, capC: -1 });
      } else if (b[nr][nc].owner !== piece.owner) {
        const jr = nr + dr;
        const jc = nc + dc;
        if (jr >= 0 && jr < 8 && jc >= 0 && jc < 8 && !b[jr][jc]) {
          jumps.push({ toR: jr, toC: jc, capR: nr, capC: nc });
        }
      }
    }
    return jumps.length > 0 ? jumps : steps;
  }

  function applyMove(fromR, fromC, move) {
    const piece = board[fromR][fromC];
    board[fromR][fromC] = null;
    board[move.toR][move.toC] = piece;
    if (move.capR !== -1) {
      board[move.capR][move.capC] = null;
      if (piece.owner === 'P') {
        score += 30;
        api.setScore(score);
      }
    }
    if (piece.owner === 'P' && move.toR === 0) piece.king = true;
    if (piece.owner === 'A' && move.toR === 7) piece.king = true;
  }

  function allMovesFor(owner) {
    const all = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (board[r][c]?.owner === owner) {
          getPieceMoves(r, c).forEach((m) => all.push({ fromR: r, fromC: c, move: m }));
        }
      }
    }
    const captures = all.filter((item) => item.move.capR !== -1);
    return captures.length > 0 ? captures : all;
  }

  function aiTurn() {
    if (api.isPaused?.()) return;
    const options = allMovesFor('A');
    if (options.length === 0) {
      score += 150;
      api.setScore(score);
      api.sound.win();
      statusEl.textContent = `You Won! Final Score: ${score} pts.`;
      api.completeGame?.({ outcome: 'victory', title: 'Checkers Victory!', subtitle: 'AI has no remaining moves.', score });
      return;
    }
    options.sort((a, b) => (b.move.capR !== -1 ? 1 : 0) - (a.move.capR !== -1 ? 1 : 0));
    const chosen = options[0];
    applyMove(chosen.fromR, chosen.fromC, chosen.move);
    api.sound.hit();
    locked = false;

    if (allMovesFor('P').length === 0) {
      locked = true;
      api.sound.gameOver();
      statusEl.textContent = 'AI captured your remaining moves.';
      api.completeGame?.({ outcome: 'gameover', title: 'Out of Moves', subtitle: 'AI blocked your remaining pieces.', score });
    } else {
      statusEl.textContent = 'Your turn (Cyan).';
    }
    render();
  }

  function tapCell(r, c) {
    if (locked || api.isPaused?.()) return;

    const matchMove = validMoves.find((m) => m.toR === r && m.toC === c);
    if (selected && matchMove) {
      applyMove(selected.r, selected.c, matchMove);
      selected = null;
      validMoves = [];
      api.sound.score();
      render();

      if (allMovesFor('A').length === 0) {
        locked = true;
        score += 150;
        api.setScore(score);
        api.sound.win();
        statusEl.textContent = `Victory! Score: ${score} pts.`;
        api.completeGame?.({ outcome: 'victory', title: 'Checkers Victory!', subtitle: 'Captured all AI mobility!', score });
        return;
      }

      locked = true;
      statusEl.textContent = 'AI moving...';
      aiTimer = setTimeout(aiTurn, 280);
      return;
    }

    if (isPlayer(board[r][c])) {
      selected = { r, c };
      validMoves = getPieceMoves(r, c);
      api.sound.click();
      render();
    }
  }

  function render() {
    let html = '';
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const dark = (r + c) % 2 === 1;
        const piece = board[r][c];
        const isSel = selected && selected.r === r && selected.c === c;
        const isTarget = validMoves.some((m) => m.toR === r && m.toC === c);
        const bg = isSel ? 'rgba(0,240,255,0.28)' : (isTarget ? 'rgba(16,185,129,0.26)' : (dark ? 'rgba(16,24,52,0.9)' : 'rgba(255,255,255,0.05)'));
        let token = '';
        if (isPlayer(piece)) token = `<span style="color:#00f0ff; font-size:1.15rem;">${piece.king ? '♛' : '●'}</span>`;
        if (isAi(piece)) token = `<span style="color:#ff2e93; font-size:1.15rem;">${piece.king ? '♛' : '●'}</span>`;
        html += `<button type="button" class="board-cell" data-r="${r}" data-c="${c}" style="background:${bg};" aria-label="Square ${r + 1},${c + 1}">${token}</button>`;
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
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 8; c++) {
        if ((r + c) % 2 === 1) board[r][c] = { owner: 'A', king: false };
      }
    }
    for (let r = 5; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if ((r + c) % 2 === 1) board[r][c] = { owner: 'P', king: false };
      }
    }
    selected = null;
    validMoves = [];
    locked = false;
    score = 0;
    api.setScore(0);
    statusEl.textContent = 'Your turn (Cyan). Tap a piece to see valid moves.';
    render();
  }

  container.querySelector('#chk-reset').addEventListener('click', () => {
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
