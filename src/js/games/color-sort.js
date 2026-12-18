/**
 * Color Sort — Liquid Tube Sorting Puzzle
 */

import { shuffleArray } from './shared/engine.js';

const PALETTE = ['#00f0ff', '#ff2e93', '#8b5cf6', '#10b981', '#f59e0b', '#3b82f6'];

export function mountColorSort(container, api) {
  const colorCount = { Easy: 3, Normal: 4, Hard: 5 }[api.getDifficulty?.()] || 4;
  let tubes = [];
  let selected = -1;
  let history = [];
  let level = 1;
  let score = api.initialScore || 0;
  let levelTimer = null;

  container.innerHTML = `
    <div class="game-toolbar">
      <span class="hud-pill">Level: <strong id="cs-lvl">1</strong></span>
      <button type="button" class="mode-chip" id="cs-undo">↩ Undo</button>
      <button type="button" class="mode-chip" id="cs-reset">↻ Restart Level</button>
    </div>
    <div class="tubes-row" id="cs-tubes" role="group" aria-label="Color sorting tubes"></div>
    <p id="cs-status" class="section-subtitle" aria-live="polite">Tap a tube to pick up the top color, then tap a matching or empty tube.</p>
  `;

  const tubesEl = container.querySelector('#cs-tubes');
  const lvlEl = container.querySelector('#cs-lvl');
  const statusEl = container.querySelector('#cs-status');

  function setupLevel() {
    const pool = [];
    for (let i = 0; i < colorCount; i++) {
      for (let k = 0; k < 4; k++) pool.push(PALETTE[i]);
    }
    const shuffled = shuffleArray(pool);
    tubes = [];
    for (let i = 0; i < colorCount; i++) {
      tubes.push(shuffled.slice(i * 4, i * 4 + 4));
    }
    tubes.push([], []); // 2 empty helper tubes
    selected = -1;
    history = [];
    statusEl.textContent = 'Tap a tube to pick up the top color, then tap a matching or empty tube.';
    render();
  }

  function isSolved() {
    return tubes.every((t) => t.length === 0 || (t.length === 4 && t.every((c) => c === t[0])));
  }

  function tapTube(idx) {
    if (api.isPaused?.()) return;
    if (selected === -1) {
      if (tubes[idx].length === 0) return;
      selected = idx;
      api.sound.click();
      render();
      return;
    }

    if (selected === idx) {
      selected = -1;
      render();
      return;
    }

    const src = tubes[selected];
    const dst = tubes[idx];
    const topColor = src[src.length - 1];

    if (dst.length < 4 && (dst.length === 0 || dst[dst.length - 1] === topColor)) {
      history.push(tubes.map((t) => [...t]));
      while (src.length > 0 && src[src.length - 1] === topColor && dst.length < 4) {
        dst.push(src.pop());
      }
      selected = -1;
      api.sound.score();
      if (isSolved()) {
        level += 1;
        score += 150;
        lvlEl.textContent = String(level);
        api.setScore(score);
        api.sound.win();
        if (level > 3) {
          statusEl.textContent = `All 3 Stages Sorted! Score: ${score} pts.`;
          api.completeGame?.({
            outcome: 'victory',
            title: 'Color Master!',
            subtitle: 'Sorted 3 multi-tube stages cleanly.',
            score,
            stats: [{ label: 'Stages', value: 3 }]
          });
        } else {
          statusEl.textContent = `Level Cleared! Loading Level ${level}...`;
          levelTimer = setTimeout(() => setupLevel(), 650);
        }
      }
    } else {
      selected = tubes[idx].length > 0 ? idx : -1;
      api.sound.hit();
    }
    render();
  }

  function render() {
    tubesEl.innerHTML = tubes.map((tube, idx) => `
      <button
        type="button"
        class="color-tube ${selected === idx ? 'is-selected' : ''}"
        data-tube="${idx}"
        aria-label="Tube ${idx + 1} with ${tube.length} layers"
      >
        ${tube.map((color) => `<span class="color-layer" style="background:${color};"></span>`).join('')}
      </button>
    `).join('');

    tubesEl.querySelectorAll('[data-tube]').forEach((btn) => {
      btn.addEventListener('click', () => tapTube(Number(btn.getAttribute('data-tube'))));
    });
  }

  container.querySelector('#cs-undo').addEventListener('click', () => {
    if (history.length === 0) return;
    tubes = history.pop();
    selected = -1;
    api.sound.click();
    render();
  });

  container.querySelector('#cs-reset').addEventListener('click', () => {
    api.sound.click();
    setupLevel();
  });

  setupLevel();
  return {
    destroy() {
      clearTimeout(levelTimer);
    }
  };
}
