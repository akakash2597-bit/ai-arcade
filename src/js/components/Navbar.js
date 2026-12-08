/**
 * AI Arcade — Reusable Navbar Component
 */

import { getProfile } from '../utils/storage.js';
import { escapeHtml } from '../utils/dom.js';
import { t } from '../utils/i18n.js';

const NAV_ITEMS = [
  { id: 'home', key: 'nav_home', href: '#home' },
  { id: 'games', key: 'nav_games', href: '#games' },
  { id: 'categories', key: 'nav_categories', href: '#categories' },
  { id: 'achievements', key: 'nav_achievements', href: '#achievements' },
  { id: 'about', key: 'nav_about', href: '#about' }
];

export function renderNavbar(container, { activeNav = 'home', soundEnabled = true, onNavigate, onToggleSound, onOpenSettings }) {
  const profile = getProfile();

  container.innerHTML = `
    <div class="container nav-bar">
      <a class="brand-link" href="#home" data-nav="home" aria-label="AI Arcade Home">
        <img class="brand-logo" src="assets/icons/favicon.svg" alt="" width="34" height="34">
        <span>AI <span class="brand-text-accent">Arcade</span></span>
      </a>

      <nav class="nav-links" id="primary-nav" aria-label="Primary navigation">
        ${NAV_ITEMS.map((item) => `
          <a
            href="${item.href}"
            class="nav-link ${activeNav === item.id ? 'is-active' : ''}"
            data-nav="${item.id}"
            ${activeNav === item.id ? 'aria-current="page"' : ''}
          >${escapeHtml(t(item.key))}</a>
        `).join('')}
      </nav>

      <div class="nav-actions">
        <button
          type="button"
          class="nav-badge-btn"
          id="nav-profile-btn"
          data-nav="profile"
          aria-label="Open player profile"
          title="${escapeHtml(profile.username)}"
        >
          <span aria-hidden="true">${escapeHtml(profile.avatar)}</span>
          <span class="btn-label" style="display:none;">${escapeHtml(profile.username)}</span>
        </button>

        <button
          type="button"
          class="nav-badge-btn"
          id="nav-settings-btn"
          aria-label="Open settings"
          title="Settings"
        >
          <span aria-hidden="true">⚙</span>
        </button>

        <button
          type="button"
          class="sound-pill"
          id="nav-sound-toggle"
          aria-pressed="${soundEnabled}"
          aria-label="Toggle sound effects"
        >
          <span aria-hidden="true">${soundEnabled ? '🔊' : '🔇'}</span>
          <span>${soundEnabled ? 'SFX On' : 'Muted'}</span>
        </button>

        <button
          type="button"
          class="nav-toggle"
          id="nav-menu-toggle"
          aria-expanded="false"
          aria-controls="primary-nav"
          aria-label="Toggle navigation menu"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h16"/>
          </svg>
        </button>
      </div>
    </div>
  `;

  const navList = container.querySelector('#primary-nav');
  const menuBtn = container.querySelector('#nav-menu-toggle');
  const soundBtn = container.querySelector('#nav-sound-toggle');

  const closeMenu = () => {
    navList.classList.remove('is-open');
    menuBtn.setAttribute('aria-expanded', 'false');
  };

  menuBtn.addEventListener('click', () => {
    const isOpen = navList.classList.toggle('is-open');
    menuBtn.setAttribute('aria-expanded', String(isOpen));
  });

  container.querySelectorAll('[data-nav]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const targetId = link.getAttribute('data-nav');
      closeMenu();
      onNavigate?.(targetId);
    });
  });

  soundBtn.addEventListener('click', () => {
    onToggleSound?.();
  });

  container.querySelector('#nav-settings-btn')?.addEventListener('click', () => {
    onOpenSettings?.();
  });

  return {
    setActive(id) {
      container.querySelectorAll('.nav-link').forEach((el) => {
        const isCurrent = el.getAttribute('data-nav') === id;
        el.classList.toggle('is-active', isCurrent);
        if (isCurrent) el.setAttribute('aria-current', 'page');
        else el.removeAttribute('aria-current');
      });
    },
    setSound(enabled) {
      soundBtn.setAttribute('aria-pressed', String(enabled));
      soundBtn.innerHTML = `<span aria-hidden="true">${enabled ? '🔊' : '🔇'}</span><span>${enabled ? 'SFX On' : 'Muted'}</span>`;
    }
  };
}
