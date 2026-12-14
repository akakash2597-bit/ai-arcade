# AI Arcade — Performance & Lighthouse Audit

**Audited Files**: `index.html`, `sw.js`, `src/styles/base.css`, `src/styles/components.css`, `src/styles/games.css`, `src/js/main.js`, `src/js/components/ContinuePlayingSection.js`, `src/js/components/FavoritesSection.js`, `src/js/components/SearchBar.js`

---

## 1. Current Performance Strengths
- **Zero Frameworks / Zero Heavy Dependencies**: No React/Vue/bundler runtime; instant parse on desktop and mobile.
- **Lazy-Loaded Game Engines**: `src/js/games/registry.js` dynamically `import()`s each game module only on launch.
- **Inline SVG Artwork + Lazy Images**: Game covers avoid large raster network fetches, and Continue Playing / Favorites cards apply `loading="lazy"` and `decoding="async"`.
- **DOM Diff Guards**: `ContinuePlayingSection.js`, `FavoritesSection.js`, and `SearchBar.js` use signature caching and in-place heart synchronization (`syncFavoriteButtonState`) to avoid redundant DOM rebuilds.
- **Offline PWA (`sw.js`)**: `ai-arcade-v6` uses Stale-While-Revalidate + app shell precache, making repeat loads near-instant.

---

## 2. Bottlenecks & Prioritized Optimizations

### Issue 1: Non-Composited Background Animation (`gridDrift`) & Heavy Blur Overdraw
- **Observation**: In `src/styles/base.css` (lines 120–173), `.ambient-grid` animates `background-position: 48px 48px` continuously (`26s linear infinite`), while 3 `.ambient-orb` layers apply `filter: blur(90px)` with `will-change: transform`, stacked behind `backdrop-filter: blur(18px)` glass cards.
- **Why it matters**: `background-position` is **not GPU-composited** in Blink/WebKit—it forces continuous main-thread/raster paint work on every frame, hurting mobile battery, frame pacing during 60 FPS canvas games, and Lighthouse smoothness.
- **Recommendation**: Replace `background-position` animation with a static grid (or `transform: translate3d(...)` on an oversized pseudo-layer) and pause ambient orb animations automatically whenever `#game-stage-dialog[open]` is active (`body:has(#game-stage-dialog[open]) .ambient-orb { animation-play-state: paused; }`).
- **Business impact**: Keeps low-end mobile users playing longer without thermal throttling.
- **User impact**: Smoother 60 FPS gameplay inside Snake, Pong, and Asteroid Blaster on mobile.
- **SEO impact**: High — improves Core Web Vitals (`INP`) and lowers bounce rate.
- **Revenue impact**: Indirect (longer sessions = higher ad viewability/completions).
- **Estimated development time**: 1 hour
- **Priority**: **High**

### Issue 2: Synchronous `refreshDynamicSections()` Inside `launchGame()` Click Path
- **Observation**: In `src/js/main.js` (line 376), `launchGame()` calls `refreshDynamicSections()` (re-rendering Hero, Daily Banner, Featured Carousel, Catalog, New Releases, Continue Playing, Favorites, Achievements, and Profile) immediately before `stage.open(game)`.
- **Why it matters**: That work runs synchronously inside the user's `click` event handler, inflating **Interaction to Next Paint (INP)** right when the user expects an instant game launch.
- **Recommendation**: Inside `launchGame()`, call only `recordRecentlyPlayed(game)` and open `stage.open(game)` immediately; defer homepage section syncing (`refreshDynamicSections()`) until `stage.onClose` or `requestIdleCallback`.
- **Business impact**: Delivers true `< 50ms` click-to-play responsiveness on mobile.
- **User impact**: Game modal opens instantaneously with zero input lag.
- **SEO impact**: High — directly improves mobile `INP` (< 100ms).
- **Revenue impact**: Low–Medium (reduces abandonment during launch).
- **Estimated development time**: 1 hour
- **Priority**: **High**

### Issue 3: 4 Render-Blocking Stylesheets & Non-Critical `games.css` in `<head>`
- **Observation**: `index.html` (lines 42–45) loads `tokens.css`, `base.css`, `components.css`, and `games.css` as 4 sequential blocking `<link rel="stylesheet">` tags. `games.css` (~8.5 KB) styles only the hidden `<dialog>` stage and individual games.
- **Why it matters**: Each blocking CSS file adds round-trip latency before First Contentful Paint (FCP) and LCP on mobile 3G/4G.
- **Recommendation**: Load `games.css` asynchronously (`media="print" onload="this.media='all'"` with `<noscript>` fallback) or dynamically inject it on first `stage.open()`, and optionally bundle/minify the remaining 3 CSS files in the GitHub Actions deploy step.
- **Business impact**: Faster cold-load FCP/LCP for first-time search visitors.
- **User impact**: Page paints significantly faster on slow mobile networks.
- **SEO impact**: High (Core Web Vitals `LCP` & `FCP`).
- **Revenue impact**: Medium (faster landing = lower pre-paint bounce).
- **Estimated development time**: 1.5 hours
- **Priority**: **High**

### Issue 4: Render-Blocking GTM Script in `<head>`
- **Observation**: `index.html` line 5 loads `gtm.js?id=GTM-NPP8MQJ8` immediately in `<head>`.
- **Why it matters**: Third-party tag manager scripts consume network bandwidth and main-thread evaluation during the critical LCP window (and can drop Lighthouse Performance by 5–12 points once GA4/ad tags are attached inside GTM).
- **Recommendation**: Defer GTM initialization until `DOMContentLoaded` or first user interaction (`pointerdown` / `keydown` / `scroll`, with a `2500ms` `setTimeout` fallback) so Lighthouse LCP & TBT stay near 100.
- **Business impact**: Preserves 95–100 Lighthouse scores even with analytics and future tags enabled.
- **User impact**: Zero main-thread freeze during initial page render.
- **SEO impact**: High (`TBT` / `LCP`).
- **Revenue impact**: Neutral–Positive (keeps analytics accurate without hurting ad load speed).
- **Estimated development time**: 1 hour
- **Priority**: **High**

### Issue 5: Cold-Visit ES Module Waterfall & Eager `renderAll()` Below-the-Fold Work
- **Observation**: On first load, `main.js` triggers a multi-hop ES module waterfall (~25 files fetched before `renderAll()` runs) and immediately builds HTML for all 12 sections (`Achievements`, `Profile`, `About`, `Footer`, etc.).
- **Why it matters**: While `deferred-section` uses `content-visibility: auto`, JS still parses and generates all DOM strings upfront on boot. Additionally, `sw.js` precaches 34 individual files on install.
- **Recommendation**: Add `<link rel="modulepreload">` for top critical modules (`main.js`, `games.js`, `storage.js`, `Hero.js`, `SearchBar.js`) or run an optional zero-config `esbuild` bundle in CI during GitHub Pages deploy while keeping modular source files untouched in development.
- **Business impact**: Cuts cold-visit JS load latency by ~40–60% on high-latency mobile networks.
- **User impact**: Faster interactive readiness on first visit.
- **SEO impact**: Medium–High.
- **Revenue impact**: Medium.
- **Estimated development time**: 3 hours
- **Priority**: **Medium**

### Issue 6: `backdrop-filter` Layer Budget on Mobile Scrolling
- **Observation**: Nearly every card across Carousel, All Games, Trending, Continue Playing, Favorites, Achievements, and Navbar applies `.glass` (`backdrop-filter: blur(18px)`).
- **Why it matters**: Simultaneous overlapping `backdrop-filter` compositor surfaces can exceed mobile GPU memory budgets when scrolling large grids.
- **Recommendation**: Keep full `backdrop-filter` on sticky/overlay elements (`site-header`, `universal-search-section`, `game-stage-dialog`, `settings-dialog`) and reduce or remove `backdrop-filter` on dense scrolling catalog cards on `@media (max-width: 640px)` (keeping translucent dark surface + crisp border, visually identical!).
- **Business impact**: Smoother mobile scrolling with lower GPU memory footprint.
- **User impact**: Silky 60 FPS scroll performance on budget phones.
- **SEO impact**: Low–Medium (`INP`).
- **Revenue impact**: Low.
- **Estimated development time**: 1 hour
- **Priority**: **Low–Medium**

---

## 3. Target Lighthouse Benchmarks

| Metric | Current Risk Area | Target After Sprint |
| :--- | :--- | :--- |
| **Performance** | GTM + 4 CSS + `gridDrift` repaint | **95 – 100** |
| **Accessibility** | Strong baseline (`aria-*`, skip link, focus) | **100** |
| **Best Practices** | HTTPS, CSP/Permissions, zero console errors | **100** |
| **SEO** | Hash routing + empty SSR HTML | **100** |
