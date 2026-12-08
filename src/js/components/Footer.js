/**
 * AI Arcade — Footer Component
 */

import { CATEGORIES } from '../data/games.js';
import { escapeHtml } from '../utils/dom.js';

export function renderFooter(container, { onNavigate, onSelectCategory }) {
  const year = new Date().getFullYear();

  container.innerHTML = `
    <div class="container">
      <div class="footer-grid">
        <div>
          <a class="brand-link" href="#home" data-footer-nav="home">
            <img class="brand-logo" src="assets/icons/favicon.svg" alt="" width="34" height="34">
            <span>AI <span class="brand-text-accent">Arcade</span></span>
          </a>
          <p class="section-subtitle" style="margin-top:0.75rem; max-width:34ch;">
            Next-gen dark glassmorphism browser arcade built with pure HTML5, CSS3, and Vanilla JavaScript.
          </p>
        </div>

        <div>
          <h3 class="footer-heading">Navigation</h3>
          <ul class="footer-list">
            <li><a href="#home" data-footer-nav="home">Home</a></li>
            <li><a href="#games" data-footer-nav="games">Games</a></li>
            <li><a href="#categories" data-footer-nav="categories">Categories</a></li>
            <li><a href="#achievements" data-footer-nav="achievements">Achievements</a></li>
            <li><a href="#profile" data-footer-nav="profile">Profile</a></li>
            <li><a href="#about" data-footer-nav="about">About</a></li>
          </ul>
        </div>

        <div>
          <h3 class="footer-heading">Categories</h3>
          <ul class="footer-list">
            ${CATEGORIES.filter((c) => c.id !== 'all').map((cat) => `
              <li><a href="#categories" data-footer-category="${escapeHtml(cat.id)}">${escapeHtml(cat.label)}</a></li>
            `).join('')}
          </ul>
        </div>

        <div>
          <h3 class="footer-heading">Quick Keys</h3>
          <ul class="footer-list">
            <li><code>/</code> Focus game search</li>
            <li><code>Esc</code> Exit active game stage</li>
            <li><code>Space</code> Pause / Fire in arcade games</li>
            <li><code>WASD / Arrows</code> Move</li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <span>© ${year} AI Arcade. All games run locally in your browser.</span>
        <span>HTML5 • CSS3 • Vanilla ES Modules</span>
      </div>
    </div>
  `;

  container.querySelectorAll('[data-footer-nav]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      onNavigate?.(link.getAttribute('data-footer-nav'));
    });
  });

  container.querySelectorAll('[data-footer-category]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      onSelectCategory?.(link.getAttribute('data-footer-category'));
    });
  });
}
