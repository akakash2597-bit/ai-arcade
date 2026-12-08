/**
 * AI Arcade — About Section Component
 */

export function renderAboutSection(container) {
  container.innerHTML = `
    <div class="container">
      <div class="section-header">
        <div>
          <span class="section-kicker">Architecture &amp; Engine</span>
          <h2 id="about-heading" class="section-title">About AI Arcade</h2>
        </div>
        <p class="section-subtitle">Engineered for instant play, zero bloat, and adaptive client-side AI.</p>
      </div>

      <div class="about-grid">
        <article class="about-card glass">
          <div class="about-card__icon" aria-hidden="true">⚡</div>
          <h3 class="about-card__title">Instant Zero-Reload Launch</h3>
          <p class="about-card__body">
            Every game mounts inside an isolated top-layer stage using vanilla ES modules with clean teardown — zero page reloads or framework overhead.
          </p>
        </article>

        <article class="about-card glass">
          <div class="about-card__icon" aria-hidden="true">🤖</div>
          <h3 class="about-card__title">Adaptive AI Opponents</h3>
          <p class="about-card__body">
            Face Minimax solvers, pathfinding rival bots, predictive paddles, and dynamic wave directors tuned for engaging browser play.
          </p>
        </article>

        <article class="about-card glass">
          <div class="about-card__icon" aria-hidden="true">📱</div>
          <h3 class="about-card__title">Mobile-First Controls</h3>
          <p class="about-card__body">
            Play seamlessly across phones, tablets, and desktops with touch gestures, responsive on-screen D-pads, mouse tracking, and keyboard shortcuts.
          </p>
        </article>

        <article class="about-card glass">
          <div class="about-card__icon" aria-hidden="true">🔒</div>
          <h3 class="about-card__title">Privacy-First Persistence</h3>
          <p class="about-card__body">
            Your high scores, recently played history, and Web Audio sound preferences stay locally on your device with zero tracking cookies.
          </p>
        </article>
      </div>
    </div>
  `;
}
