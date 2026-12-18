/**
 * Cyber Pong: Neural Duel — Adaptive AI Paddle Match
 */

export function mountCyberPong(container, api) {
  const W = 720;
  const H = 480;
  const PADDLE_W = 14;
  const PADDLE_H = 92;
  const WIN_GOALS = 7;

  const globalDiffMap = { Easy: 'chill', Normal: 'adaptive', Hard: 'neural' };
  let difficulty = globalDiffMap[api.getDifficulty?.()] || 'adaptive';
  let playerY = H / 2 - PADDLE_H / 2;
  let aiY = H / 2 - PADDLE_H / 2;
  let playerGoals = 0;
  let aiGoals = 0;
  let rallyCount = 0;
  let score = api.initialScore || 0;
  let running = true;
  let rafId = 0;
  const keys = new Set();

  let ball = { x: W / 2, y: H / 2, vx: 5.4, vy: 2.8, r: 9 };
  const sparks = [];

  container.innerHTML = `
    <div class="game-toolbar">
      <button type="button" class="mode-chip" data-diff="chill">Chill AI</button>
      <button type="button" class="mode-chip is-active" data-diff="adaptive">Adaptive AI</button>
      <button type="button" class="mode-chip" data-diff="neural">Overdrive AI</button>
    </div>

    <div class="arcade-canvas-wrap">
      <canvas class="arcade-canvas" width="${W}" height="${H}" aria-label="Cyber Pong game canvas"></canvas>
      <div class="game-overlay-banner" hidden>
        <h3 class="banner-title">Match Complete</h3>
        <p class="banner-desc"></p>
        <button type="button" class="btn btn--primary btn--sm banner-retry">Rematch</button>
      </div>
    </div>
  `;

  const canvas = container.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const banner = container.querySelector('.game-overlay-banner');
  const bannerTitle = container.querySelector('.banner-title');
  const bannerDesc = container.querySelector('.banner-desc');

  function emitSparks(x, y, color) {
    for (let i = 0; i < 10; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.5 + Math.random() * 3.5;
      sparks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1, color });
    }
  }

  function resetBall(towardsPlayer) {
    ball.x = W / 2;
    ball.y = H / 2;
    const speed = 5.4 + Math.min(2.4, rallyCount * 0.12);
    ball.vx = towardsPlayer ? -speed : speed;
    ball.vy = (Math.random() * 4.4 - 2.2) || 1.8;
  }

  function resetMatch() {
    playerY = H / 2 - PADDLE_H / 2;
    aiY = H / 2 - PADDLE_H / 2;
    playerGoals = 0;
    aiGoals = 0;
    rallyCount = 0;
    score = 0;
    running = true;
    banner.hidden = true;
    api.setScore(0);
    resetBall(false);
  }

  function update() {
    if (!running) return;

    if (keys.has('ArrowUp') || keys.has('KeyW')) playerY -= 7.2;
    if (keys.has('ArrowDown') || keys.has('KeyS')) playerY += 7.2;
    playerY = Math.max(12, Math.min(H - PADDLE_H - 12, playerY));

    // AI Paddle tracking
    const aiSpeedMap = {
      chill: 3.7,
      adaptive: 4.8 + Math.min(2.2, playerGoals * 0.35),
      neural: 6.9
    };
    const aiCenter = aiY + PADDLE_H / 2;
    const targetY = ball.vx > 0 ? ball.y : H / 2;
    const aiStep = aiSpeedMap[difficulty];
    if (Math.abs(targetY - aiCenter) > 8) {
      aiY += targetY > aiCenter ? aiStep : -aiStep;
    }
    aiY = Math.max(12, Math.min(H - PADDLE_H - 12, aiY));

    ball.x += ball.vx;
    ball.y += ball.vy;

    if (ball.y - ball.r <= 8 || ball.y + ball.r >= H - 8) {
      ball.vy *= -1;
      ball.y = Math.max(8 + ball.r, Math.min(H - 8 - ball.r, ball.y));
      api.sound.hit();
    }

    // Left paddle (Player)
    if (ball.vx < 0 && ball.x - ball.r <= 34 + PADDLE_W && ball.x - ball.r >= 24) {
      if (ball.y >= playerY - 6 && ball.y <= playerY + PADDLE_H + 6) {
        const hitPos = (ball.y - (playerY + PADDLE_H / 2)) / (PADDLE_H / 2);
        const speed = Math.min(11.5, Math.hypot(ball.vx, ball.vy) * 1.05);
        ball.vx = Math.abs(Math.cos(hitPos * 0.85) * speed);
        ball.vy = Math.sin(hitPos * 0.85) * speed;
        rallyCount += 1;
        score += 10;
        api.setScore(score);
        api.sound.score();
        emitSparks(ball.x, ball.y, '#00f0ff');
      }
    }

    // Right paddle (AI)
    if (ball.vx > 0 && ball.x + ball.r >= W - 34 - PADDLE_W && ball.x + ball.r <= W - 24) {
      if (ball.y >= aiY - 6 && ball.y <= aiY + PADDLE_H + 6) {
        const hitPos = (ball.y - (aiY + PADDLE_H / 2)) / (PADDLE_H / 2);
        const speed = Math.min(11.5, Math.hypot(ball.vx, ball.vy) * 1.04);
        ball.vx = -Math.abs(Math.cos(hitPos * 0.85) * speed);
        ball.vy = Math.sin(hitPos * 0.85) * speed;
        api.sound.hit();
        emitSparks(ball.x, ball.y, '#ff2e93');
      }
    }

    // Scoring
    if (ball.x < -12) {
      aiGoals += 1;
      api.sound.gameOver();
      if (aiGoals >= WIN_GOALS) {
        running = false;
        api.completeGame?.({
          outcome: 'gameover',
          title: 'AI Won the Set',
          subtitle: `Final match score ${playerGoals} - ${aiGoals}.`,
          score,
          stats: [{ label: 'Rallies', value: rallyCount }]
        });
      } else {
        resetBall(false);
      }
    } else if (ball.x > W + 12) {
      playerGoals += 1;
      score += 50;
      api.setScore(score);
      api.sound.win();
      if (playerGoals >= WIN_GOALS) {
        running = false;
        api.completeGame?.({
          outcome: 'victory',
          title: 'Victory Over Neural AI!',
          subtitle: `You won ${playerGoals} - ${aiGoals}!`,
          score,
          stats: [{ label: 'Rallies', value: rallyCount }]
        });
      } else {
        resetBall(true);
      }
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx;
      s.y += s.vy;
      s.life -= 0.04;
      if (s.life <= 0) sparks.splice(i, 1);
    }
  }

  function draw() {
    ctx.fillStyle = '#050814';
    ctx.fillRect(0, 0, W, H);

    // Center net
    ctx.strokeStyle = 'rgba(139, 92, 246, 0.35)';
    ctx.setLineDash([10, 10]);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(W / 2, 16);
    ctx.lineTo(W / 2, H - 16);
    ctx.stroke();
    ctx.setLineDash([]);

    // Set Scoreboard
    ctx.font = '800 38px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(0, 240, 255, 0.38)';
    ctx.fillText(String(playerGoals), W * 0.25, 58);
    ctx.fillStyle = 'rgba(255, 46, 147, 0.38)';
    ctx.fillText(String(aiGoals), W * 0.75, 58);

    // Paddles
    ctx.fillStyle = '#00f0ff';
    ctx.beginPath();
    ctx.roundRect(24, playerY, PADDLE_W, PADDLE_H, 7);
    ctx.fill();

    ctx.fillStyle = '#ff2e93';
    ctx.beginPath();
    ctx.roundRect(W - 24 - PADDLE_W, aiY, PADDLE_W, PADDLE_H, 7);
    ctx.fill();

    // Ball
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
    ctx.fill();

    // Sparks
    sparks.forEach((s) => {
      ctx.globalAlpha = s.life;
      ctx.fillStyle = s.color;
      ctx.fillRect(s.x, s.y, 4, 4);
    });
    ctx.globalAlpha = 1;
  }

  function loop() {
    if (!api.isPaused?.()) {
      update();
    }
    draw();
    rafId = requestAnimationFrame(loop);
  }

  const movePaddleToClientY = (clientY) => {
    const rect = canvas.getBoundingClientRect();
    const scaleY = H / rect.height;
    const y = (clientY - rect.top) * scaleY - PADDLE_H / 2;
    playerY = Math.max(12, Math.min(H - PADDLE_H - 12, y));
  };

  const onPointerMove = (e) => {
    if (!api.isPaused?.()) movePaddleToClientY(e.clientY);
  };
  const onKeyDown = (e) => {
    if (['ArrowUp', 'ArrowDown', 'KeyW', 'KeyS'].includes(e.code)) {
      e.preventDefault();
      keys.add(e.code);
    }
  };
  const onKeyUp = (e) => keys.delete(e.code);

  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerdown', onPointerMove);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  container.querySelectorAll('[data-diff]').forEach((btn) => {
    btn.addEventListener('click', () => {
      difficulty = btn.getAttribute('data-diff');
      container.querySelectorAll('[data-diff]').forEach((b) => b.classList.toggle('is-active', b === btn));
      api.sound.click();
      resetMatch();
    });
  });

  container.querySelector('.banner-retry').addEventListener('click', () => {
    api.sound.click();
    resetMatch();
  });

  rafId = requestAnimationFrame(loop);

  return {
    destroy() {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    }
  };
}
