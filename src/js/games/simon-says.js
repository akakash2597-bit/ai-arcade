/**
 * Simon Says — Neural Pattern Memory Synth
 */

const PADS = [
  { id: 0, color: '#00f0ff', freq: 329.63, label: 'Cyan' },
  { id: 1, color: '#ff2e93', freq: 440.0, label: 'Magenta' },
  { id: 2, color: '#8b5cf6', freq: 554.37, label: 'Violet' },
  { id: 3, color: '#10b981', freq: 659.25, label: 'Emerald' }
];

export function mountSimonSays(container, api) {
  let sequence = [];
  let userIdx = 0;
  let playingBack = false;
  let score = api.initialScore || 0;
  const timers = [];

  container.innerHTML = `
    <div class="game-toolbar">
      <span class="hud-pill">Round: <strong id="sim-round">1</strong></span>
      <button type="button" class="mode-chip" id="sim-reset">↻ Restart</button>
    </div>
    <div class="simon-pad-grid" role="group" aria-label="Simon Says synth pads">
      ${PADS.map((p) => `
        <button
          type="button"
          class="simon-pad"
          data-pad="${p.id}"
          style="background:${p.color}; color:${p.color};"
          aria-label="${p.label} pad (${p.id + 1})"
        ></button>
      `).join('')}
    </div>
    <p id="sim-status" class="section-subtitle" aria-live="polite">Watch the neural sequence, then repeat it!</p>
  `;

  const roundEl = container.querySelector('#sim-round');
  const statusEl = container.querySelector('#sim-status');
  const padBtns = [...container.querySelectorAll('.simon-pad')];

  function clearTimers() {
    while (timers.length) clearTimeout(timers.pop());
  }

  function flashPad(id, duration = 280) {
    const btn = padBtns[id];
    const pad = PADS[id];
    if (!btn || !pad) return;
    btn.classList.add('is-lit');
    api.sound.playTone(pad.freq, duration / 1000, 'triangle', 0.11);
    timers.push(setTimeout(() => btn.classList.remove('is-lit'), duration));
  }

  function playSequence() {
    playingBack = true;
    userIdx = 0;
    statusEl.textContent = 'Watch closely...';
    const stepMs = { Easy: 580, Normal: 460, Hard: 340 }[api.getDifficulty?.()] || 460;

    sequence.forEach((padId, i) => {
      timers.push(setTimeout(() => {
        if (!api.isPaused?.()) flashPad(padId, stepMs * 0.62);
        if (i === sequence.length - 1) {
          timers.push(setTimeout(() => {
            playingBack = false;
            statusEl.textContent = 'Your turn! Repeat the pattern.';
          }, stepMs * 0.7));
        }
      }, 420 + i * stepMs));
    });
  }

  function nextRound() {
    sequence.push(Math.floor(Math.random() * 4));
    roundEl.textContent = String(sequence.length);
    playSequence();
  }

  function handlePadInput(id) {
    if (playingBack || api.isPaused?.()) return;
    flashPad(id, 200);

    if (sequence[userIdx] === id) {
      userIdx += 1;
      if (userIdx === sequence.length) {
        score += sequence.length * 25;
        api.setScore(score);
        statusEl.textContent = 'Sequence matched!';
        playingBack = true;
        timers.push(setTimeout(nextRound, 650));
      }
    } else {
      api.sound.gameOver();
      playingBack = true;
      statusEl.textContent = `Pattern broken at Round ${sequence.length}! Final Score: ${score} pts.`;
      api.completeGame?.({
        outcome: 'gameover',
        title: 'Sequence Broken',
        subtitle: `Reached Round ${sequence.length}.`,
        score,
        stats: [{ label: 'Round', value: sequence.length }]
      });
    }
  }

  function reset() {
    clearTimers();
    sequence = [];
    score = 0;
    api.resetTimer?.();
    api.setScore(0);
    nextRound();
  }

  const onKeyDown = (e) => {
    if (api.isPaused?.()) return;
    if (['1', '2', '3', '4'].includes(e.key)) {
      handlePadInput(Number(e.key) - 1);
    }
  };

  window.addEventListener('keydown', onKeyDown);
  padBtns.forEach((btn) => {
    btn.addEventListener('click', () => handlePadInput(Number(btn.getAttribute('data-pad'))));
  });
  container.querySelector('#sim-reset').addEventListener('click', reset);

  reset();
  return {
    destroy() {
      clearTimers();
      window.removeEventListener('keydown', onKeyDown);
    }
  };
}
