/**
 * Reflex Pulse Lab — AI-Paced Precision Reaction Trainer
 */

export function mountReflexPulse(container, api) {
  const ttlFactor = { Easy: 1.35, Normal: 1, Hard: 0.72 }[api.getDifficulty?.()] || 1;
  const DURATION = 30;
  let timeLeft = DURATION;
  let score = api.initialScore || 0;
  let streak = 0;
  let hits = 0;
  let reactionSamples = [];
  let targetSpawnedAt = performance.now();
  let running = true;
  let timerId = null;
  let decayTimer = null;

  container.innerHTML = `
    <div class="stage-hud" aria-live="polite">
      <span class="hud-pill">Time: <strong id="rf-time">${DURATION}s</strong></span>
      <span class="hud-pill">Streak: <strong id="rf-streak">0x</strong></span>
      <span class="hud-pill">Avg: <strong id="rf-avg">-- ms</strong></span>
    </div>

    <div class="reflex-arena" id="rf-arena" aria-label="Reflex Pulse target arena">
      <button type="button" class="reflex-target" id="rf-target" aria-label="Hit target"></button>
      <div class="game-overlay-banner" id="rf-banner" hidden>
        <h3 class="banner-title">Calibration Complete</h3>
        <p class="banner-desc" id="rf-summary"></p>
        <button type="button" class="btn btn--primary btn--sm" id="rf-retry">Run Another Burst</button>
      </div>
    </div>
  `;

  const arena = container.querySelector('#rf-arena');
  const target = container.querySelector('#rf-target');
  const timeEl = container.querySelector('#rf-time');
  const streakEl = container.querySelector('#rf-streak');
  const avgEl = container.querySelector('#rf-avg');
  const banner = container.querySelector('#rf-banner');
  const summaryEl = container.querySelector('#rf-summary');

  function placeTarget() {
    if (!running) return;
    clearTimeout(decayTimer);

    const size = Math.max(32, 58 - Math.min(24, streak * 2));
    target.style.width = `${size}px`;
    target.style.height = `${size}px`;
    target.style.left = `${14 + Math.random() * 72}%`;
    target.style.top = `${16 + Math.random() * 68}%`;
    target.hidden = false;
    targetSpawnedAt = performance.now();

    const ttl = Math.max(680, (2200 - streak * 70) * ttlFactor);
    decayTimer = setTimeout(() => {
      if (!running) return;
      if (api.isPaused?.()) {
        placeTarget();
        return;
      }
      streak = 0;
      streakEl.textContent = '0x';
      placeTarget();
    }, ttl);
  }

  function finishSession() {
    running = false;
    clearInterval(timerId);
    clearTimeout(decayTimer);
    target.hidden = true;
    const avg = reactionSamples.length
      ? Math.round(reactionSamples.reduce((a, b) => a + b, 0) / reactionSamples.length)
      : 0;
    api.sound.win();
    summaryEl.textContent = `Hits: ${hits} • Final Score: ${score} pts • Avg Reaction: ${avg || '--'} ms`;
    api.completeGame?.({
      outcome: 'complete',
      title: 'Calibration Complete',
      subtitle: `${hits} hits with ${avg || '--'} ms average reaction speed.`,
      score,
      stats: [{ label: 'Hits', value: hits }, { label: 'Avg ms', value: avg || '--' }]
    });
  }

  function startSession() {
    clearInterval(timerId);
    clearTimeout(decayTimer);
    timeLeft = DURATION;
    score = 0;
    streak = 0;
    hits = 0;
    reactionSamples = [];
    running = true;
    banner.hidden = true;
    timeEl.textContent = `${DURATION}s`;
    streakEl.textContent = '0x';
    avgEl.textContent = '-- ms';
    api.setScore(0);
    placeTarget();

    timerId = setInterval(() => {
      if (api.isPaused?.()) return;
      timeLeft -= 1;
      timeEl.textContent = `${Math.max(0, timeLeft)}s`;
      if (timeLeft <= 0) {
        finishSession();
      }
    }, 1000);
  }

  target.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    if (!running || api.isPaused?.()) return;
    const rt = Math.round(performance.now() - targetSpawnedAt);
    reactionSamples.push(rt);
    hits += 1;
    streak += 1;
    const speedBonus = Math.max(10, Math.round((1200 - Math.min(1000, rt)) / 20));
    score += (20 + speedBonus) * Math.min(5, streak);
    api.setScore(score);
    api.sound.score();

    const avg = Math.round(reactionSamples.reduce((a, b) => a + b, 0) / reactionSamples.length);
    streakEl.textContent = `${streak}x`;
    avgEl.textContent = `${avg} ms`;
    placeTarget();
  });

  arena.addEventListener('pointerdown', (e) => {
    if (!running || api.isPaused?.() || e.target === target) return;
    streak = 0;
    streakEl.textContent = '0x';
    api.sound.hit();
  });

  container.querySelector('#rf-retry').addEventListener('click', () => {
    api.sound.click();
    startSession();
  });

  startSession();

  return {
    destroy() {
      clearInterval(timerId);
      clearTimeout(decayTimer);
    }
  };
}
