/**
 * Asteroid Blaster — Vector Starfighter & AI Wave Director
 */

export function mountAsteroidBlaster(container, api) {
  const W = 720;
  const H = 480;

  const diffScale = { Easy: 0.78, Normal: 1, Hard: 1.32 }[api.getDifficulty?.()] || 1;
  let running = true;
  let score = api.initialScore || 0;
  let wave = 1;
  let lives = 3;
  let autoFire = true;
  let fireCooldown = 0;
  let spawnTimer = 0;
  let rafId = 0;
  const keys = new Set();

  const ship = { x: W / 2, y: H - 56, r: 16 };
  const bullets = [];
  const asteroids = [];
  const particles = [];
  const stars = Array.from({ length: 55 }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    s: 0.7 + Math.random() * 1.8,
    v: 0.4 + Math.random() * 1.2
  }));

  container.innerHTML = `
    <div class="game-toolbar">
      <button type="button" class="mode-chip is-active" id="ab-autofire">Auto-Fire: ON</button>
      <span class="hud-pill">Wave: <strong id="ab-wave">1</strong></span>
      <span class="hud-pill">Shields: <strong id="ab-lives">3</strong></span>
    </div>

    <div class="arcade-canvas-wrap">
      <canvas class="arcade-canvas" width="${W}" height="${H}" aria-label="Asteroid Blaster canvas"></canvas>
      <div class="game-overlay-banner" hidden>
        <h3 class="banner-title">Hull Breached</h3>
        <p class="banner-desc"></p>
        <button type="button" class="btn btn--primary btn--sm banner-retry">Relaunch Fighter</button>
      </div>
    </div>
  `;

  const canvas = container.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const banner = container.querySelector('.game-overlay-banner');
  const bannerDesc = container.querySelector('.banner-desc');
  const waveEl = container.querySelector('#ab-wave');
  const livesEl = container.querySelector('#ab-lives');
  const autoFireBtn = container.querySelector('#ab-autofire');

  function spawnAsteroid() {
    const r = 16 + Math.random() * 20;
    const x = r + Math.random() * (W - r * 2);
    const vy = (1.6 + Math.random() * 1.5 + wave * 0.25) * diffScale;
    const vx = (Math.random() - 0.5) * 1.4;
    const sides = 6 + Math.floor(Math.random() * 3);
    const offsets = Array.from({ length: sides }, () => 0.75 + Math.random() * 0.4);
    asteroids.push({ x, y: -r - 10, vx, vy, r, rot: 0, vRot: (Math.random() - 0.5) * 0.05, offsets });
  }

  function explode(x, y, color, count = 12) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 1 + Math.random() * 4;
      particles.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, life: 1, color });
    }
  }

  function reset() {
    running = true;
    score = 0;
    wave = 1;
    lives = 3;
    ship.x = W / 2;
    ship.y = H - 56;
    bullets.length = 0;
    asteroids.length = 0;
    particles.length = 0;
    banner.hidden = true;
    waveEl.textContent = '1';
    livesEl.textContent = '3';
    api.setScore(0);
  }

  function update() {
    stars.forEach((st) => {
      st.y += st.v;
      if (st.y > H) {
        st.y = 0;
        st.x = Math.random() * W;
      }
    });

    if (!running) return;

    const moveSpeed = 6.2;
    if (keys.has('ArrowLeft') || keys.has('KeyA')) ship.x -= moveSpeed;
    if (keys.has('ArrowRight') || keys.has('KeyD')) ship.x += moveSpeed;
    if (keys.has('ArrowUp') || keys.has('KeyW')) ship.y -= moveSpeed;
    if (keys.has('ArrowDown') || keys.has('KeyS')) ship.y += moveSpeed;
    ship.x = Math.max(24, Math.min(W - 24, ship.x));
    ship.y = Math.max(60, Math.min(H - 28, ship.y));

    if (fireCooldown > 0) fireCooldown -= 1;
    if ((autoFire || keys.has('Space')) && fireCooldown === 0) {
      bullets.push({ x: ship.x, y: ship.y - 18, vy: -9.5 });
      fireCooldown = 11;
    }

    spawnTimer += 1;
    const spawnRate = Math.max(18, 48 - wave * 4);
    if (spawnTimer >= spawnRate) {
      spawnTimer = 0;
      spawnAsteroid();
    }

    for (let i = bullets.length - 1; i >= 0; i--) {
      bullets[i].y += bullets[i].vy;
      if (bullets[i].y < -16) bullets.splice(i, 1);
    }

    for (let i = asteroids.length - 1; i >= 0; i--) {
      const a = asteroids[i];
      a.x += a.vx;
      a.y += a.vy;
      a.rot += a.vRot;

      if (a.x < a.r || a.x > W - a.r) a.vx *= -1;
      if (a.y > H + a.r + 20) {
        asteroids.splice(i, 1);
        continue;
      }

      // Bullet hits
      let destroyed = false;
      for (let j = bullets.length - 1; j >= 0; j--) {
        const b = bullets[j];
        if (Math.hypot(b.x - a.x, b.y - a.y) < a.r + 5) {
          bullets.splice(j, 1);
          asteroids.splice(i, 1);
          destroyed = true;
          score += 20;
          wave = 1 + Math.floor(score / 250);
          waveEl.textContent = String(wave);
          api.setScore(score);
          api.sound.score();
          explode(a.x, a.y, '#ff2e93', 14);
          break;
        }
      }
      if (destroyed) continue;

      // Ship collision
      if (Math.hypot(ship.x - a.x, ship.y - a.y) < a.r + ship.r - 4) {
        asteroids.splice(i, 1);
        lives -= 1;
        livesEl.textContent = String(Math.max(0, lives));
        explode(ship.x, ship.y, '#00f0ff', 18);
        if (lives <= 0) {
          running = false;
          api.sound.gameOver();
          api.completeGame?.({
            outcome: 'gameover',
            title: 'Hull Breached',
            subtitle: `Survived until Wave ${wave}.`,
            score,
            stats: [{ label: 'Wave', value: wave }]
          });
        } else {
          api.sound.hit();
        }
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.035;
      if (p.life <= 0) particles.splice(i, 1);
    }
  }

  function draw() {
    ctx.fillStyle = '#050814';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    stars.forEach((st) => {
      ctx.fillRect(st.x, st.y, st.s, st.s);
    });

    // Bullets
    ctx.fillStyle = '#00f0ff';
    bullets.forEach((b) => {
      ctx.fillRect(b.x - 2, b.y - 10, 4, 14);
    });

    // Asteroids
    asteroids.forEach((a) => {
      ctx.save();
      ctx.translate(a.x, a.y);
      ctx.rotate(a.rot);
      ctx.strokeStyle = '#ff2e93';
      ctx.fillStyle = 'rgba(255, 46, 147, 0.14)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      const n = a.offsets.length;
      for (let i = 0; i < n; i++) {
        const ang = (i / n) * Math.PI * 2;
        const rad = a.r * a.offsets[i];
        const px = Math.cos(ang) * rad;
        const py = Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    // Ship
    if (running) {
      ctx.save();
      ctx.translate(ship.x, ship.y);
      ctx.strokeStyle = '#00f0ff';
      ctx.fillStyle = 'rgba(0, 240, 255, 0.22)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(15, 14);
      ctx.lineTo(0, 7);
      ctx.lineTo(-15, 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Particles
    particles.forEach((p) => {
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, 4, 4);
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

  const moveShipPointer = (e) => {
    if (api.isPaused?.()) return;
    const rect = canvas.getBoundingClientRect();
    ship.x = Math.max(24, Math.min(W - 24, ((e.clientX - rect.left) / rect.width) * W));
    ship.y = Math.max(60, Math.min(H - 28, ((e.clientY - rect.top) / rect.height) * H));
  };

  const onKeyDown = (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    keys.add(e.code);
  };
  const onKeyUp = (e) => keys.delete(e.code);

  canvas.addEventListener('pointermove', moveShipPointer);
  canvas.addEventListener('pointerdown', moveShipPointer);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  autoFireBtn.addEventListener('click', () => {
    autoFire = !autoFire;
    autoFireBtn.classList.toggle('is-active', autoFire);
    autoFireBtn.textContent = `Auto-Fire: ${autoFire ? 'ON' : 'OFF'}`;
    api.sound.click();
  });

  container.querySelector('.banner-retry').addEventListener('click', () => {
    api.sound.click();
    reset();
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
