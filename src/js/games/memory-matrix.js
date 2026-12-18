/**
 * Neon Memory Matrix — Encrypted Cyber Pair Decoder
 */

const SYMBOLS = ['⚡', '🤖', '💎', '🚀', '🛸', '🔮', '🧬', '🎯'];

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function mountMemoryMatrix(container, api) {
  let cards = [];
  let flipped = [];
  let matched = 0;
  let moves = 0;
  let streak = 0;
  let score = api.initialScore || 0;
  let locked = false;
  let flipTimer = null;

  container.innerHTML = `
    <div class="stage-hud" aria-live="polite">
      <span class="hud-pill">Moves: <strong id="mem-moves">0</strong></span>
      <span class="hud-pill">Streak: <strong id="mem-streak">0x</strong></span>
      <span class="hud-pill">Pairs: <strong id="mem-pairs">0/8</strong></span>
    </div>
    <div class="memory-grid" id="mem-grid" aria-label="Memory cards grid"></div>
    <p id="mem-status" class="section-subtitle" aria-live="polite">Match all 8 cyber pairs with consecutive streaks!</p>
  `;

  const gridEl = container.querySelector('#mem-grid');
  const movesEl = container.querySelector('#mem-moves');
  const streakEl = container.querySelector('#mem-streak');
  const pairsEl = container.querySelector('#mem-pairs');
  const statusEl = container.querySelector('#mem-status');

  function setup() {
    clearTimeout(flipTimer);
    const deck = shuffle([...SYMBOLS, ...SYMBOLS]);
    cards = deck.map((symbol, index) => ({
      id: index,
      symbol,
      matched: false
    }));
    flipped = [];
    matched = 0;
    moves = 0;
    streak = 0;
    score = 0;
    locked = false;
    api.setScore(0);
    movesEl.textContent = '0';
    streakEl.textContent = '0x';
    pairsEl.textContent = '0/8';
    statusEl.textContent = 'Match all 8 cyber pairs with consecutive streaks!';

    gridEl.innerHTML = cards.map((card) => `
      <button type="button" class="memory-card" data-card-id="${card.id}" aria-label="Hidden cyber card ${card.id + 1}">
        <div class="memory-card__inner">
          <div class="memory-card__face memory-card__front">?</div>
          <div class="memory-card__face memory-card__back">${card.symbol}</div>
        </div>
      </button>
    `).join('');

    gridEl.querySelectorAll('.memory-card').forEach((btn) => {
      btn.addEventListener('click', () => handleFlip(Number(btn.getAttribute('data-card-id')), btn));
    });
  }

  function handleFlip(id, btn) {
    const card = cards[id];
    if (locked || api.isPaused?.() || card.matched || flipped.some((f) => f.id === id)) return;

    api.sound.click();
    btn.classList.add('is-flipped');
    btn.setAttribute('aria-label', `Card ${card.symbol}`);
    flipped.push({ id, btn, card });

    if (flipped.length < 2) return;

    moves += 1;
    movesEl.textContent = String(moves);
    const [first, second] = flipped;

    if (first.card.symbol === second.card.symbol) {
      first.card.matched = true;
      second.card.matched = true;
      first.btn.classList.add('is-matched');
      second.btn.classList.add('is-matched');
      matched += 1;
      streak += 1;
      score += 100 * streak;
      api.setScore(score);
      api.sound.score();

      streakEl.textContent = `${streak}x`;
      pairsEl.textContent = `${matched}/8`;
      flipped = [];

      if (matched === SYMBOLS.length) {
        const efficiencyBonus = Math.max(0, (24 - moves) * 25);
        score += efficiencyBonus;
        api.setScore(score);
        api.sound.win();
        statusEl.textContent = `Matrix decoded in ${moves} moves! (+${efficiencyBonus} efficiency bonus)`;
        api.completeGame?.({
          outcome: 'victory',
          title: 'Matrix Decoded!',
          subtitle: `Matched all 8 pairs in ${moves} moves.`,
          score,
          stats: [{ label: 'Moves', value: moves }, { label: 'Bonus', value: `+${efficiencyBonus}` }]
        });
      }
    } else {
      locked = true;
      streak = 0;
      streakEl.textContent = '0x';
      flipTimer = setTimeout(() => {
        first.btn.classList.remove('is-flipped');
        second.btn.classList.remove('is-flipped');
        first.btn.setAttribute('aria-label', `Hidden cyber card ${first.id + 1}`);
        second.btn.setAttribute('aria-label', `Hidden cyber card ${second.id + 1}`);
        flipped = [];
        locked = false;
      }, 650);
    }
  }

  setup();

  return {
    destroy() {
      clearTimeout(flipTimer);
    }
  };
}
