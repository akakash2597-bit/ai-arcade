/**
 * Reaction Test — Millisecond Neural Reflex Benchmark (5 Rounds)
 */

export function mountReactionTest(container, api) {
  const ROUNDS = 5;
  let phase = 'idle'; // idle | waiting | ready | done
  let greenAt = 0;
  let results = [];
  let waitTimer = null;

  container.innerHTML = `
    <div class="stage-hud" aria-live="polite">
      <span class="hud-pill">Round: <strong id="rt-round">0/${ROUNDS}</strong></span>
      <span class="hud-pill">Avg: <strong id="rt-avg">-- ms</strong></span>
    </div>
    <button type="button" class="reaction-pad glass" id="rt-pad" aria-label="Reaction Test Trigger Pad">
      <strong id="rt-title" style="font-size:1.55rem;">Tap to Start Test</strong>
      <span id="rt-sub" class="section-subtitle">Wait for the pad to flash GREEN, then tap immediately!</span>
    </button>
    <button type="button" class="mode-chip" id="rt-reset">↻ Reset Benchmark</button>
  `;

  const pad = container.querySelector('#rt-pad');
  const titleEl = container.querySelector('#rt-title');
  const subEl = container.querySelector('#rt-sub');
  const roundEl = container.querySelector('#rt-round');
  const avgEl = container.querySelector('#rt-avg');

  function startRound() {
    clearTimeout(waitTimer);
    phase = 'waiting';
    pad.style.background = 'rgba(255, 46, 147, 0.22)';
    pad.style.borderColor = '#ff2e93';
    titleEl.textContent = 'Wait for Green...';
    subEl.textContent = 'Do not tap too early.';

    const delay = 1100 + Math.random() * 2400;
    waitTimer = setTimeout(() => {
      if (api.isPaused?.()) { startRound(); return; }
      phase = 'ready';
      greenAt = performance.now();
      pad.style.background = 'rgba(16, 185, 129, 0.34)';
      pad.style.borderColor = '#10b981';
      titleEl.textContent = 'TAP NOW!';
      subEl.textContent = 'Go!';
    }, delay);
  }

  function reset() {
    clearTimeout(waitTimer);
    phase = 'idle';
    results = [];
    roundEl.textContent = `0/${ROUNDS}`;
    avgEl.textContent = '-- ms';
    pad.style.background = '';
    pad.style.borderColor = '';
    titleEl.textContent = 'Tap to Start Test';
    subEl.textContent = 'Wait for the pad to flash GREEN, then tap immediately!';
    api.setScore(0);
  }

  pad.addEventListener('pointerdown', () => {
    if (api.isPaused?.()) return;
    if (phase === 'idle' || phase === 'done') {
      if (phase === 'done') reset();
      startRound();
      return;
    }

    if (phase === 'waiting') {
      clearTimeout(waitTimer);
      phase = 'idle';
      api.sound.gameOver();
      pad.style.background = 'rgba(245, 158, 11, 0.22)';
      pad.style.borderColor = '#f59e0b';
      titleEl.textContent = 'Too Early!';
      subEl.textContent = 'Tap to retry this round.';
      return;
    }

    if (phase === 'ready') {
      const ms = Math.max(80, Math.round(performance.now() - greenAt));
      results.push(ms);
      const avg = Math.round(results.reduce((a, b) => a + b, 0) / results.length);
      roundEl.textContent = `${results.length}/${ROUNDS}`;
      avgEl.textContent = `${avg} ms`;
      api.sound.score();

      if (results.length >= ROUNDS) {
        phase = 'done';
        const score = Math.max(50, 1000 - avg);
        api.setScore(score);
        api.sound.win();
        pad.style.background = 'rgba(0, 240, 255, 0.2)';
        pad.style.borderColor = '#00f0ff';
        titleEl.textContent = `Avg: ${avg} ms`;
        subEl.textContent = `Score: ${score} pts • Tap to run another 5-round benchmark.`;
        api.completeGame?.({
          outcome: 'victory',
          title: 'Benchmark Complete!',
          subtitle: `5-round average reaction time: ${avg} ms.`,
          score,
          stats: [{ label: 'Avg Reaction', value: `${avg} ms` }, { label: 'Best Hit', value: `${Math.min(...results)} ms` }]
        });
      } else {
        phase = 'idle';
        pad.style.background = 'rgba(0, 240, 255, 0.16)';
        pad.style.borderColor = '#00f0ff';
        titleEl.textContent = `${ms} ms`;
        subEl.textContent = 'Tap for next round.';
      }
    }
  });

  container.querySelector('#rt-reset').addEventListener('click', reset);

  return {
    destroy() {
      clearTimeout(waitTimer);
    }
  };
}
