/**
 * Neon Snake AI — Cyber grid snake with optional AI Rival Bot
 */

export function mountNeonSnake(container, api) {
  const GRID = 20;
  const CELL = 24;
  const SIZE = GRID * CELL;

  const diffStepMap = { Easy: 155, Normal: 125, Hard: 92 };
  const baseTickMs = diffStepMap[api.getDifficulty?.()] || 125;

  let aiEnabled = true;
  let running = true;
  let score = api.initialScore || 0;
  let tickMs = baseTickMs;
  let lastStep = 0;
  let rafId = 0;

  let snake = [{ x: 5, y: 10 }, { x: 4, y: 10 }, { x: 3, y: 10 }];
  let dir = { x: 1, y: 0 };
  let nextDir = { x: 1, y: 0 };

  let aiSnake = [{ x: 14, y: 10 }, { x: 15, y: 10 }, { x: 16, y: 10 }];
  let aiDir = { x: -1, y: 0 };
  let food = { x: 10, y: 6 };

  container.innerHTML = `
    <div class="game-toolbar">
      <button type="button" class="mode-chip is-active" data-mode="rival">VS Rival Bot AI</button>
      <button type="button" class="mode-chip" data-mode="solo">Solo Endless</button>
    </div>

    <div class="arcade-canvas-wrap" style="max-width:480px;">
      <canvas class="arcade-canvas arcade-canvas--square" width="${SIZE}" height="${SIZE}" aria-label="Neon Snake AI game board"></canvas>
      <div class="game-overlay-banner" hidden>
        <h3 class="banner-title">System Crash</h3>
        <p class="banner-desc"></p>
        <button type="button" class="btn btn--primary btn--sm banner-retry">Play Again</button>
      </div>
    </div>

    <div class="touch-dpad" aria-label="Directional controls">
      <button type="button" class="dpad-btn dpad-btn--up" data-dir="up" aria-label="Up">▲</button>
      <button type="button" class="dpad-btn dpad-btn--left" data-dir="left" aria-label="Left">◀</button>
      <button type="button" class="dpad-btn dpad-btn--down" data-dir="down" aria-label="Down">▼</button>
      <button type="button" class="dpad-btn dpad-btn--right" data-dir="right" aria-label="Right">▶</button>
    </div>
  `;

  const canvas = container.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const banner = container.querySelector('.game-overlay-banner');
  const bannerTitle = container.querySelector('.banner-title');
  const bannerDesc = container.querySelector('.banner-desc');

  function spawnFood() {
    const occupied = new Set([
      ...snake.map((p) => `${p.x},${p.y}`),
      ...(aiEnabled ? aiSnake.map((p) => `${p.x},${p.y}`) : [])
    ]);
    const free = [];
    for (let x = 0; x < GRID; x++) {
      for (let y = 0; y < GRID; y++) {
        if (!occupied.has(`${x},${y}`)) free.push({ x, y });
      }
    }
    if (free.length > 0) {
      food = free[Math.floor(Math.random() * free.length)];
    }
  }

  function resetState() {
    snake = [{ x: 5, y: 10 }, { x: 4, y: 10 }, { x: 3, y: 10 }];
    dir = { x: 1, y: 0 };
    nextDir = { x: 1, y: 0 };
    aiSnake = [{ x: 14, y: 10 }, { x: 15, y: 10 }, { x: 16, y: 10 }];
    aiDir = { x: -1, y: 0 };
    score = 0;
    tickMs = baseTickMs;
    running = true;
    banner.hidden = true;
    api.resetTimer?.();
    api.setScore(0);
    spawnFood();
  }

  function setDirection(dx, dy) {
    if (dx === -dir.x && dy === -dir.y) return;
    nextDir = { x: dx, y: dy };
  }

  function chooseAiDir() {
    const head = aiSnake[0];
    const options = [
      { x: 1, y: 0 },
      { x: -1, y: 0 },
      { x: 0, y: 1 },
      { x: 0, y: -1 }
    ].filter((d) => !(d.x === -aiDir.x && d.y === -aiDir.y));

    const blocked = new Set([
      ...snake.map((p) => `${p.x},${p.y}`),
      ...aiSnake.slice(0, -1).map((p) => `${p.x},${p.y}`)
    ]);

    const safe = options.filter((d) => {
      const nx = head.x + d.x;
      const ny = head.y + d.y;
      return nx >= 0 && nx < GRID && ny >= 0 && ny < GRID && !blocked.has(`${nx},${ny}`);
    });

    if (safe.length === 0) return aiDir;
    safe.sort((a, b) => {
      const distA = Math.abs(head.x + a.x - food.x) + Math.abs(head.y + a.y - food.y);
      const distB = Math.abs(head.x + b.x - food.x) + Math.abs(head.y + b.y - food.y);
      return distA - distB;
    });
    return safe[0];
  }

  function endGame(title, reason) {
    running = false;
    api.sound.gameOver();
    api.completeGame?.({
      outcome: 'gameover',
      title,
      subtitle: reason,
      score,
      stats: [{ label: 'Mode', value: aiEnabled ? 'VS Rival AI' : 'Solo' }]
    });
  }

  function step() {
    dir = nextDir;
    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

    if (head.x < 0 || head.x >= GRID || head.y < 0 || head.y >= GRID) {
      endGame('Grid Boundary Hit', 'You collided with the perimeter.');
      return;
    }

    const hitSelf = snake.slice(0, -1).some((seg) => seg.x === head.x && seg.y === head.y);
    const hitAi = aiEnabled && aiSnake.some((seg) => seg.x === head.x && seg.y === head.y);
    if (hitSelf || hitAi) {
      endGame('Collision Detected', hitAi ? 'Intercepted by the AI rival.' : 'You crossed your own trail.');
      return;
    }

    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) {
      score += 10;
      tickMs = Math.max(75, tickMs - 2);
      api.setScore(score);
      api.sound.score();
      spawnFood();
    } else {
      snake.pop();
    }

    if (aiEnabled) {
      aiDir = chooseAiDir();
      const aiHead = { x: aiSnake[0].x + aiDir.x, y: aiSnake[0].y + aiDir.y };
      const aiBlocked =
        aiHead.x < 0 ||
        aiHead.x >= GRID ||
        aiHead.y < 0 ||
        aiHead.y >= GRID ||
        snake.some((p) => p.x === aiHead.x && p.y === aiHead.y) ||
        aiSnake.slice(0, -1).some((p) => p.x === aiHead.x && p.y === aiHead.y);

      if (aiBlocked) {
        score += 25;
        api.setScore(score);
        api.sound.win();
        aiSnake = [{ x: 14, y: 10 }, { x: 15, y: 10 }, { x: 16, y: 10 }];
        aiDir = { x: -1, y: 0 };
      } else {
        aiSnake.unshift(aiHead);
        if (aiHead.x === food.x && aiHead.y === food.y) {
          api.sound.hit();
          spawnFood();
        } else {
          aiSnake.pop();
        }
      }
    }
  }

  function draw() {
    ctx.fillStyle = '#050814';
    ctx.fillRect(0, 0, SIZE, SIZE);

    ctx.strokeStyle = 'rgba(42, 62, 118, 0.25)';
    ctx.lineWidth = 1;
    for (let i = 1; i < GRID; i++) {
      const pos = i * CELL;
      ctx.beginPath();
      ctx.moveTo(pos, 0);
      ctx.lineTo(pos, SIZE);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, pos);
      ctx.lineTo(SIZE, pos);
      ctx.stroke();
    }

    // Energy Orb
    const fx = food.x * CELL + CELL / 2;
    const fy = food.y * CELL + CELL / 2;
    ctx.fillStyle = 'rgba(16, 185, 129, 0.28)';
    ctx.beginPath();
    ctx.arc(fx, fy, CELL * 0.52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.arc(fx, fy, CELL * 0.3, 0, Math.PI * 2);
    ctx.fill();

    // AI Snake
    if (aiEnabled) {
      aiSnake.forEach((seg, idx) => {
        ctx.fillStyle = idx === 0 ? '#ff6fb5' : '#ff2e93';
        ctx.fillRect(seg.x * CELL + 2, seg.y * CELL + 2, CELL - 4, CELL - 4);
      });
    }

    // Player Snake
    snake.forEach((seg, idx) => {
      ctx.fillStyle = idx === 0 ? '#ffffff' : '#00f0ff';
      ctx.fillRect(seg.x * CELL + 2, seg.y * CELL + 2, CELL - 4, CELL - 4);
    });
  }

  function loop(ts) {
    if (running && !api.isPaused?.() && ts - lastStep >= tickMs) {
      lastStep = ts;
      step();
    }
    draw();
    rafId = requestAnimationFrame(loop);
  }

  const onKeyDown = (e) => {
    if (api.isPaused?.()) return;
    const map = {
      ArrowUp: [0, -1],
      KeyW: [0, -1],
      ArrowDown: [0, 1],
      KeyS: [0, 1],
      ArrowLeft: [-1, 0],
      KeyA: [-1, 0],
      ArrowRight: [1, 0],
      KeyD: [1, 0]
    };
    const vec = map[e.code];
    if (vec) {
      e.preventDefault();
      setDirection(vec[0], vec[1]);
    }
  };

  let touchStart = null;
  const onTouchStart = (e) => {
    const t = e.touches[0];
    if (t) touchStart = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e) => {
    if (!touchStart) return;
    const t = e.changedTouches[0];
    if (!t) return;
    const dx = t.clientX - touchStart.x;
    const dy = t.clientY - touchStart.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) > 18) {
      if (Math.abs(dx) > Math.abs(dy)) setDirection(dx > 0 ? 1 : -1, 0);
      else setDirection(0, dy > 0 ? 1 : -1);
    }
    touchStart = null;
  };

  window.addEventListener('keydown', onKeyDown);
  canvas.addEventListener('touchstart', onTouchStart, { passive: true });
  canvas.addEventListener('touchend', onTouchEnd, { passive: true });

  container.querySelectorAll('[data-dir]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const d = btn.getAttribute('data-dir');
      if (d === 'up') setDirection(0, -1);
      if (d === 'down') setDirection(0, 1);
      if (d === 'left') setDirection(-1, 0);
      if (d === 'right') setDirection(1, 0);
    });
  });

  container.querySelectorAll('[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      aiEnabled = btn.getAttribute('data-mode') === 'rival';
      container.querySelectorAll('[data-mode]').forEach((b) => b.classList.toggle('is-active', b === btn));
      api.sound.click();
      resetState();
    });
  });

  container.querySelector('.banner-retry').addEventListener('click', () => {
    api.sound.click();
    resetState();
  });

  spawnFood();
  rafId = requestAnimationFrame(loop);

  return {
    destroy() {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
    }
  };
}
