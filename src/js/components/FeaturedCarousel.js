/**
 * AI Arcade — Featured Game Carousel Component (Reuses GameCard)
 */

import { bindCardEvents, createGameCardMarkup } from './GameCard.js';
import { escapeHtml } from '../utils/dom.js';
import { t } from '../utils/i18n.js';

export function renderFeaturedCarousel(container, { games, onPlayGame, onToggleFavorite }) {
  const featuredGames = games.filter((g) => g.featured);

  container.innerHTML = `
    <div class="container">
      <div class="section-header">
        <div>
          <span class="section-kicker">Curated Picks</span>
          <h2 id="featured-heading" class="section-title">${escapeHtml(t('featured_title'))}</h2>
        </div>

        <div class="carousel-controls" aria-label="Carousel navigation">
          <button type="button" class="btn btn--glass btn--sm" id="carousel-prev" aria-label="Previous featured game">◀</button>
          <button type="button" class="btn btn--glass btn--sm" id="carousel-next" aria-label="Next featured game">▶</button>
        </div>
      </div>

      <div class="carousel-track" id="featured-track" tabindex="0" aria-label="Featured games carousel">
        ${featuredGames.map((g) => createGameCardMarkup(g, { highlightFeatured: true })).join('')}
      </div>

      <div class="carousel-dots" id="featured-dots" role="tablist" aria-label="Carousel slides">
        ${featuredGames.map((g, i) => `
          <button
            type="button"
            class="carousel-dot ${i === 0 ? 'is-active' : ''}"
            data-slide="${i}"
            aria-label="Go to ${escapeHtml(g.title)}"
          ></button>
        `).join('')}
      </div>
    </div>
  `;

  bindCardEvents(container, { onPlayGame, onToggleFavorite });

  const track = container.querySelector('#featured-track');
  const dots = [...container.querySelectorAll('.carousel-dot')];
  const cards = [...track.querySelectorAll('.game-card')];

  const scrollToSlide = (index) => {
    const safeIdx = Math.max(0, Math.min(cards.length - 1, index));
    const card = cards[safeIdx];
    if (card) {
      track.scrollTo({ left: card.offsetLeft - track.offsetLeft, behavior: 'smooth' });
    }
    dots.forEach((d, idx) => d.classList.toggle('is-active', idx === safeIdx));
  };

  let currentIndex = 0;
  container.querySelector('#carousel-prev')?.addEventListener('click', () => {
    currentIndex = (currentIndex - 1 + cards.length) % cards.length;
    scrollToSlide(currentIndex);
  });
  container.querySelector('#carousel-next')?.addEventListener('click', () => {
    currentIndex = (currentIndex + 1) % cards.length;
    scrollToSlide(currentIndex);
  });

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      currentIndex = Number(dot.getAttribute('data-slide') || 0);
      scrollToSlide(currentIndex);
    });
  });

  track.addEventListener('scroll', () => {
    if (!cards.length) return;
    const scrollPos = track.scrollLeft + 20;
    let nearest = 0;
    let minDiff = Infinity;
    cards.forEach((c, idx) => {
      const diff = Math.abs(c.offsetLeft - track.offsetLeft - scrollPos);
      if (diff < minDiff) {
        minDiff = diff;
        nearest = idx;
      }
    });
    currentIndex = nearest;
    dots.forEach((d, idx) => d.classList.toggle('is-active', idx === nearest));
  }, { passive: true });
}
