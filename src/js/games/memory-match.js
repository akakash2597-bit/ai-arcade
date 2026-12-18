/**
 * Memory Match — Timed Multi-Stage Speed Card Rush
 */

import { shuffleArray } from './shared/engine.js';

const ICONS = ['🚀', '⚡', '🤖', '💎', '🛸', '🎯', '🔮', '🧬', '👑', '🔥'];

export function mountMemoryMatch(container, api) {
  let stageNum = 1;
  let timeLeft = 45;
  let score = api.initialScore || 0;
  let cards = [];
  let flipped = [];
  let matched = 0;
  let locked = false;
  let timerId = null;
  let flipTimer = null;

  container.innerHTML = `
    <div class="stage-hud" aria-live="polite">
      <span class="hud-pill">Stage: <strong id="mm-stage">1</strong></span>
      <span class="hud-pill">Time: <strong id="mm-time">45s</strong></span>
    </div>
    <div class="memory-grid" id="mm-grid" aria-label="Memory Match grid"></div>
    <p id="mm-status" class="section-subtitle" aria-live="polite">Beat the clock across escalating Memory Match boards!</p>
  `;

  const gridEl = container.querySelector('#mm-grid');
  const stageEl = container.querySelector('#mm-stage');
  const timeEl = container.querySelector('#mm-time');
  const statusEl = container.querySelector('#mm-status');

  function buildBoard() {
    clearTimeout(flipTimer);
    const pairCount = Math.min(10, 5 + stageNum);
    const deck = shuffleArray([...ICONS.slice(0, pairCount), ...ICONS.slice(0, pairCount)]);
    cards = deck.map((sym, idx) => ({ id: idx, sym, matched: false }));
    flipped = [];
    matched = 0;
    locked = false;
    stageEl.textContent = String(stageNum);

    gridEl.style.gridTemplateColumns = `repeat(${pairCount >= 8 ? 4 : 3}, minmax(0, 1fr))`;
    gridEl.innerHTML = cards.map((c) => `
      <button type="button" class="memory-card" data-id="${c.id}" aria-label="Hidden card ${c.id + 1}">
        <div class="memory-card__inner">
          <div class="memory-card__face memory-card__front">?</div>
          <div class="memory-card__face memory-card__back">${c.sym}</div>
        </div>
      </button>
    `).join('');

    gridEl.querySelectorAll('.memory-card').forEach((btn) => {
      btn.addEventListener('click', () => flip(Number(btn.getAttribute('data-id')), btn));
    });
  }

  function flip(id, btn) {
    const card = cards[id];
    if (locked || timeLeft <= 0 || api.isPaused?.() || card.matched || flipped.some((f) => f.id === id)) return;

    api.sound.click();
    btn.classList.add('is-flipped');
    flipped.push({ id, btn, card });
    if (flipped.length < 2) return;

    const [a, b] = flipped;
    if (a.card.sym === b.card.sym) {
      a.card.matched = true;
      b.card.matched = true;
      a.btn.classList.add('is-matched');
      b.btn.classList.add('is-matched');
      flipped = [];
      matched += 1;
      score += 60 * stageNum;
      api.setScore(score);
      api.sound.score();

      if (matched * 2 === cards.length) {
        stageNum += 1;
        timeLeft += 18;
        timeEl.textContent = `${timeLeft}s`;
        api.sound.win();
        statusEl.textContent = `Stage Cleared! +18s bonus time -> Stage ${stageNum}`;
        flipTimer = setTimeout(buildBoard, 500);
      }
    } else {
      locked = true;
      flipTimer = setTimeout(() => {
        a.btn.classList.remove('is-flipped');
        b.btn.classList.remove('is-flipped');
        flipped = [];
        locked = false;
      }, 480);
    }
  }

  timerId = setInterval(() => {
    if (api.isPaused?.() || timeLeft <= 0) return;
    timeLeft -= 1;
    timeEl.textContent = `${timeLeft}s`;
    if (timeLeft <= 0) {
      locked = true;
      api.sound.gameOver();
      statusEl.textContent = `Time Up! Reached Stage ${stageNum} • Score: ${score} pts.`;
      api.completeGame?.({
        outcome: 'complete',
        title: 'Memory Rush Complete!',
        subtitle: `Cleared through Stage ${stageNum}.`,
        score,
        stats: [{ label: 'Stage', value: stageNum }]
      });
    }
  }, 1000);

  buildBoard();
  return {
    destroy() {
      clearInterval(timerId);
      clearTimeout(flipTimer);
    }
  };
}
