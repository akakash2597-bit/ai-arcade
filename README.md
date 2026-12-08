# AI Arcade

A fast, zero-framework, offline-capable HTML5 browser game platform built with **HTML5**, **CSS3**, and **Vanilla JavaScript (ES Modules)**.

## Live Platform Features
- **Instant Zero-Reload Game Stage (`<dialog>`)** with lazy-loaded ES module games, Pause Menu, Difficulty selector (`Easy` / `Normal` / `Hard`), live Game Timer, Statistics & Game History drawer, Auto-Save / Resume, and Shareable Challenge links.
- **6 Built-in Playable Games**:
  - **Neon Snake AI** — Grid arcade snake with pathfinding Rival Bot AI.
  - **Cyber Pong: Neural Duel** — Adaptive AI paddle rally with spin physics.
  - **Asteroid Blaster** — 60 FPS vector space shooter with wave scaling.
  - **Quantum Tic-Tac-Toe** — Minimax & Tactical AI strategy board.
  - **Neon Memory Matrix** — 3D card flip puzzle with streak multipliers.
  - **Reflex Pulse Lab** — AI-paced precision reaction trainer.
  - Plus standalone **60 FPS Snake** edition at `games/snake/`.
- **Retention & Personalization**: Daily Challenge with multi-day streaks, 8 unlockable Achievements with progress bars & notifications, Guest Player Profile (avatar, username, stats, hours played, favorites), Search with Category/Difficulty/Tag filters, Settings modal (Theme, Web Audio Music & SFX, Animations, Language `en`/`es`/`fr`), and offline PWA support (`sw.js`).

## Local Development

Serve over HTTP (required for ES Modules and Service Worker):

```bash
python -m http.server 8080
```

Then open `http://localhost:8080`.
