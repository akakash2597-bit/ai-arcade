/**
 * AI Arcade — Shared Game Engine Helpers
 * Eliminates boilerplate across Canvas, Grid, Touch D-Pad, and Swipe games.
 */

export function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function attachSwipe(element, onSwipe, threshold = 22) {
  let origin = null;

  const onStart = (e) => {
    const t = e.touches?.[0];
    if (t) origin = { x: t.clientX, y: t.clientY };
  };

  const onEnd = (e) => {
    if (!origin) return;
    const t = e.changedTouches?.[0];
    if (!t) return;
    const dx = t.clientX - origin.x;
    const dy = t.clientY - origin.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) >= threshold) {
      if (Math.abs(dx) > Math.abs(dy)) {
        onSwipe(dx > 0 ? 'right' : 'left');
      } else {
        onSwipe(dy > 0 ? 'down' : 'up');
      }
    }
    origin = null;
  };

  element.addEventListener('touchstart', onStart, { passive: true });
  element.addEventListener('touchend', onEnd, { passive: true });

  return () => {
    element.removeEventListener('touchstart', onStart);
    element.removeEventListener('touchend', onEnd);
  };
}

/**
 * Mounts a responsive Canvas stage with Game Over overlay, optional toolbar,
 * optional mobile D-pad, pause awareness, and automatic RAF cleanup.
 */
export function createCanvasStage(container, api, {
  width = 640,
  height = 480,
  square = false,
  maxWidth = square ? '460px' : '680px',
  toolbarHtml = '',
  dpad = false,
  retryLabel = 'Play Again',
  label = 'Arcade game canvas'
}) {
  container.innerHTML = `
    ${toolbarHtml ? `<div class="game-toolbar">${toolbarHtml}</div>` : ''}
    <div class="arcade-canvas-wrap" style="max-width:${maxWidth};">
      <canvas
        class="arcade-canvas ${square ? 'arcade-canvas--square' : ''}"
        width="${width}"
        height="${height}"
        aria-label="${label}"
      ></canvas>
      <div class="game-overlay-banner" hidden>
        <h3 class="banner-title">Game Over</h3>
        <p class="banner-desc"></p>
        <button type="button" class="btn btn--primary btn--sm banner-retry">${retryLabel}</button>
      </div>
    </div>
    ${dpad ? `
      <div class="touch-dpad" aria-label="Directional controls">
        <button type="button" class="dpad-btn dpad-btn--up" data-dir="up" aria-label="Up">▲</button>
        <button type="button" class="dpad-btn dpad-btn--left" data-dir="left" aria-label="Left">◀</button>
        <button type="button" class="dpad-btn dpad-btn--down" data-dir="down" aria-label="Down">▼</button>
        <button type="button" class="dpad-btn dpad-btn--right" data-dir="right" aria-label="Right">▶</button>
      </div>
    ` : ''}
  `;

  const canvas = container.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const banner = container.querySelector('.game-overlay-banner');
  const bannerTitle = container.querySelector('.banner-title');
  const bannerDesc = container.querySelector('.banner-desc');
  const retryBtn = container.querySelector('.banner-retry');

  let rafId = 0;
  let lastTs = performance.now();
  const cleanups = [];

  return {
    canvas,
    ctx,
    retryBtn,
    showBanner(title, desc) {
      bannerTitle.textContent = title;
      bannerDesc.textContent = desc;
      banner.hidden = false;
    },
    hideBanner() {
      banner.hidden = true;
    },
    bindDpad(onDir) {
      container.querySelectorAll('[data-dir]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (!api.isPaused?.()) onDir(btn.getAttribute('data-dir'));
        });
      });
    },
    bindPointer(type, handler) {
      const wrapped = (e) => {
        if (!api.isPaused?.()) handler(e);
      };
      canvas.addEventListener(type, wrapped);
      cleanups.push(() => canvas.removeEventListener(type, wrapped));
    },
    addCleanup(fn) {
      if (typeof fn === 'function') cleanups.push(fn);
    },
    startLoop(updateFn, drawFn) {
      lastTs = performance.now();
      const tick = (now) => {
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
        lastTs = now;
        if (!api.isPaused?.()) {
          updateFn(dt, now);
        }
        drawFn(ctx, now);
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    },
    destroy() {
      cancelAnimationFrame(rafId);
      cleanups.forEach((fn) => fn());
    }
  };
}
