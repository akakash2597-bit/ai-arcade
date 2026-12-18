/**
 * Number Merge — Chain Group Tap & Gravity Merger
 */

export function mountNumberMerge(container, api) {
  const SIZE = 5;
  const COLORS = {
    1: 'rgba(0,240,255,0.18)',
    2: 'rgba(59,130,246,0.28)',
    3: 'rgba(139,92,246,0.34)',
    4: 'rgba(236,72,153,0.40)',
    5: 'rgba(245,158,11,0.45)',
    6: 'rgba(16,185,129,0.52)'
  };

  let grid = [];
  let score = api.initialScore || 0;
  let maxTile = 3;

  container.innerHTML = `
    <div class="game-toolbar">
      <span class="hud-pill">Highest: <strong id="nm-max">3</strong></span>
      <button type="button" class="mode-chip" id="nm-reset">↻ New Board</button>
    </div>
    <div class="board-grid" id="nm-grid" style="grid-template-columns:repeat(${SIZE}, minmax(0, 1fr)); width:min(100%, 350px);" role="grid" aria-label="Number merge grid"></div>
    <p id="nm-status" class="section-subtitle" aria-live="polite">Tap any group of 2+ matching adjacent numbers to merge them into +1.</p>
  `;

  const gridEl = container.querySelector('#nm-grid');
  const maxEl = container.querySelector('#nm-max');
  const statusEl = container.querySelector('#nm-status');

  const randVal = () => 1 + Math.floor(Math.random() * 4);

  function findGroup(startR, startC) {
    const val = grid[startR][startC];
    const visited = new Set([`${startR},${startC}`]);
    const queue = [[startR, startC]];
    const group = [];
    while (queue.length > 0) {
      const [r, c] = queue.shift();
      group.push([r, c]);
      [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].forEach(([nr, nc]) => {
        if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && grid[nr][nc] === val && !visited.has(`${nr},${nc}`)) {
          visited.add(`${nr},${nc}`);
          queue.push([nr, nc]);
        }
      });
    }
    return group;
  }

  function hasAnyGroup() {
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (findGroup(r, c).length >= 2) return true;
      }
    }
    return false;
  }

  function applyGravity() {
    for (let c = 0; c < SIZE; c++) {
      const col = [];
      for (let r = SIZE - 1; r >= 0; r--) {
        if (grid[r][c] !== 0) col.push(grid[r][c]);
      }
      while (col.length < SIZE) col.push(randVal());
      for (let r = SIZE - 1, i = 0; r >= 0; r--, i++) {
        grid[r][c] = col[i];
      }
    }
  }

  function tapCell(r, c) {
    if (api.isPaused?.()) return;
    const group = findGroup(r, c);
    if (group.length < 2) {
      api.sound.hit();
      return;
    }

    const nextVal = grid[r][c] + 1;
    group.forEach(([gr, gc]) => { grid[gr][gc] = 0; });
    grid[r][c] = nextVal;
    applyGravity();

    maxTile = Math.max(maxTile, nextVal);
    maxEl.textContent = String(maxTile);
    score += nextVal * group.length * 10;
    api.setScore(score);
    api.sound.score();
    render();

    if (!hasAnyGroup()) {
      api.sound.gameOver();
      statusEl.textContent = `No mergeable pairs left! Final Score: ${score} pts.`;
      api.completeGame?.({
        outcome: 'complete',
        title: 'Board Maxed Out!',
        subtitle: `Highest merged tile: ${maxTile}.`,
        score,
        stats: [{ label: 'Max Tile', value: maxTile }]
      });
    }
  }

  function setup() {
    grid = Array.from({ length: SIZE }, () => Array.from({ length: SIZE }, randVal));
    score = 0;
    maxTile = Math.max(...grid.flat());
    maxEl.textContent = String(maxTile);
    statusEl.textContent = 'Tap any group of 2+ matching adjacent numbers to merge them into +1.';
    api.setScore(0);
    render();
  }

  function render() {
    let html = '';
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const v = grid[r][c];
        const bg = COLORS[Math.min(6, v)] || 'rgba(0,240,255,0.55)';
        html += `<button type="button" class="board-cell" data-r="${r}" data-c="${c}" style="background:${bg}; font-size:1.15rem;" aria-label="Tile ${v}">${v}</button>`;
      }
    }
    gridEl.innerHTML = html;
    gridEl.querySelectorAll('.board-cell').forEach((btn) => {
      btn.addEventListener('click', () => tapCell(Number(btn.getAttribute('data-r')), Number(btn.getAttribute('data-c'))));
    });
  }

  container.querySelector('#nm-reset').addEventListener('click', () => {
    api.sound.click();
    setup();
  });

  setup();
  return { destroy() {} };
}
