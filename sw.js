/**
 * AI Arcade — Offline Service Worker (Stale-While-Revalidate + App Shell Precache)
 */

const CACHE_NAME = 'ai-arcade-v10';

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/icons/favicon.svg',
  './assets/images/og-preview.svg',
  './src/styles/tokens.css',
  './src/styles/base.css',
  './src/styles/components.css',
  './src/styles/games.css',
  './src/js/main.js',
  './src/js/landing.js',
  './src/js/data/games.js',
  './src/js/data/achievements.js',
  './src/js/utils/dom.js',
  './src/js/utils/i18n.js',
  './src/js/utils/searchIndex.js',
  './src/js/utils/sound.js',
  './src/js/utils/storage.js',
  './src/js/utils/analytics.js',
  './src/js/utils/achievementEngine.js',
  './src/js/components/Navbar.js',
  './src/js/components/Hero.js',
  './src/js/components/DailyChallengeBanner.js',
  './src/js/components/SearchBar.js',
  './src/js/components/CategoryPills.js',
  './src/js/components/ContinuePlayingSection.js',
  './src/js/components/FavoritesSection.js',
  './src/js/components/FeaturedCarousel.js',
  './src/js/components/PopularCategories.js',
  './src/js/components/GameCard.js',
  './src/js/components/GameModal.js',
  './src/js/components/AchievementsSection.js',
  './src/js/components/ProfileSection.js',
  './src/js/components/SettingsModal.js',
  './src/js/components/VictoryScreen.js',
  './src/js/components/AboutSection.js',
  './src/js/components/Footer.js',
  './src/js/games/registry.js',
  './src/js/games/shared/engine.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  event.respondWith(
    caches.open(CACHE_NAME).then((cache) =>
      cache.match(request).then((cached) => {
        const networkFetch = fetch(request)
          .then((response) => {
            if (response && response.status === 200 && response.type === 'basic') {
              cache.put(request, response.clone());
            }
            return response;
          })
          .catch(() => null);

        if (cached) {
          return cached;
        }
        return networkFetch.then((res) => {
          if (res) return res;
          if (request.mode === 'navigate') {
            return cache.match('./index.html');
          }
          return new Response('', { status: 503, statusText: 'Offline' });
        });
      })
    )
  );
});
