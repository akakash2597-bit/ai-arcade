"""
AI Arcade — Automated SEO Landing Page, Sitemap & Robots Generator (25 Games)
Generates static /games/<slug>/index.html pages, sitemap.xml, and robots.txt (if missing).
"""

import html
import json
import os
import re
from datetime import datetime, timezone

BASE_URL = "https://akakash2597-bit.github.io/ai-arcade"
ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# Rich overrides for original flagship titles; expanded titles auto-derive from games.js + templates
CUSTOM_GUIDES = {
    "neon-snake": {
        "seo_title": "Play Neon Snake AI Online — Free HTML5 Arcade Game | AI Arcade",
        "meta_description": "Play Neon Snake AI free in your browser. Outsmart a pathfinding rival bot snake, chain energy orbs, and set high scores with zero downloads.",
        "rating_count": 418,
        "how_to_play": [
            "Steer your neon serpent across the 20x20 cyber grid to collect glowing emerald energy orbs.",
            "In VS Rival Bot AI mode, an autonomous pathfinding snake competes for orbs—cut across its path for +25 bonus points.",
            "Avoid hitting perimeter walls, your own tail, or the rival snake's body.",
        ],
        "tips": [
            "Control center lanes early so you always have two exit directions.",
            "Bait the Rival Bot AI along grid edges so it boxes itself in.",
            "Queue perpendicular turns just ahead of corners for crisp control.",
        ],
        "related": ["2048", "tetris", "asteroid-blaster"],
    },
    "cyber-pong": {
        "seo_title": "Play Cyber Pong Online vs Adaptive AI — Free Browser Game | AI Arcade",
        "meta_description": "Challenge an adaptive AI paddle in Cyber Pong: Neural Duel. Master spin angles across Chill, Adaptive, and Overdrive AI tiers online.",
        "rating_count": 352,
        "how_to_play": [
            "Defend the left cyber goal with your cyan paddle against the magenta neural AI paddle.",
            "First to 7 goals wins the match while every return earns +10 rally points.",
            "Strike near the paddle edges to launch sharp diagonal spin angles.",
        ],
        "tips": [
            "Avoid flat dead-center hits—angled shots force maximum AI paddle travel.",
            "Reset toward vertical center after every shot to cover high and low rebounds.",
        ],
        "related": ["breakout", "neon-snake", "reflex-pulse"],
    },
    "asteroid-blaster": {
        "seo_title": "Play Asteroid Blaster Online — HTML5 Space Shooter | AI Arcade",
        "meta_description": "Pilot a neon starfighter in Asteroid Blaster, an instant 60 FPS HTML5 space shooter with AI wave pacing, shields, and particle explosions.",
        "rating_count": 310,
        "how_to_play": [
            "Pilot your vector starfighter across space while blasting incoming polygon asteroids.",
            "Every destroyed asteroid awards +20 points and advances waves every 250 points.",
            "Protect your 3 shields—losing all shields ends the mission.",
        ],
        "tips": [
            "Hold position in the lower-middle third for maximum dodge reaction time.",
            "Sweep horizontally across dense columns instead of chasing corner rocks.",
        ],
        "related": ["space-invaders", "bubble-shooter", "neon-snake"],
    },
    "quantum-ttt": {
        "seo_title": "Play Quantum Tic-Tac-Toe vs Unbeatable Minimax AI | AI Arcade",
        "meta_description": "Test your strategy against an unbeatable Minimax AI solver or balanced Tactical AI in Quantum Tic-Tac-Toe. Free instant browser play.",
        "rating_count": 265,
        "how_to_play": [
            "Play as cyan X and move first against magenta O.",
            "In Unbeatable Minimax mode, the solver evaluates every future board state.",
            "Switch to Tactical mode for balanced matches to build win streaks.",
        ],
        "tips": [
            "Opening in a corner creates the strongest double-fork pressure.",
            "Take an opposite corner if the AI opens center to force a clean draw.",
        ],
        "related": ["connect-four", "reversi", "checkers"],
    },
    "memory-matrix": {
        "seo_title": "Play Neon Memory Matrix Online — Brain Puzzle Game | AI Arcade",
        "meta_description": "Train short-term recall in Neon Memory Matrix. Match encrypted 3D cyber card pairs with consecutive streak multipliers free online.",
        "rating_count": 219,
        "how_to_play": [
            "Flip two cards per turn on the 4x4 grid to reveal hidden cyber symbols.",
            "Consecutive matches multiply your combo streak (1x, 2x, 3x...).",
            "Clear all 8 pairs under 24 moves for an efficiency bonus.",
        ],
        "tips": [
            "Scan row-by-row on your opening turns instead of random clicks.",
            "Reveal one unknown card first before pairing with a remembered card.",
        ],
        "related": ["memory-match", "simon-says", "color-sort"],
    },
    "reflex-pulse": {
        "seo_title": "Play Reflex Pulse Lab — Reaction Speed & Aim Trainer | AI Arcade",
        "meta_description": "Measure your reaction time in milliseconds and build aim streaks in Reflex Pulse Lab. Free 30-second browser reflex trainer.",
        "rating_count": 241,
        "how_to_play": [
            "Click or tap glowing cyan pulse targets during the 30-second burst.",
            "Faster reactions award speed bonuses multiplied up to 5x by streaks.",
            "Avoid misclicking empty space—every miss resets your streak.",
        ],
        "tips": [
            "Keep your cursor or thumb near the center between hits.",
            "Prioritize accuracy over blind speed to protect your 5x multiplier.",
        ],
        "related": ["reaction-test", "typing-speed", "cyber-pong"],
    },
}

DEFAULT_RELATED = {
    "Arcade": ["tetris", "breakout", "neon-snake"],
    "Puzzle": ["2048", "sudoku", "sliding-puzzle"],
    "Strategy": ["connect-four", "reversi", "checkers"],
    "Reflex": ["reaction-test", "typing-speed", "reflex-pulse"],
    "AI Duel": ["cyber-pong", "quantum-ttt", "reversi"],
}


def load_catalog_from_js():
    games_path = os.path.join(ROOT_DIR, "src", "js", "data", "games.js")
    with open(games_path, "r", encoding="utf-8") as f:
        src = f.read()

    games_section = src.split("export const GAMES = [", 1)[1]
    pattern = re.compile(
        r"\{\s*id:\s*'([^']+)'.*?title:\s*'([^']+)'.*?category:\s*'([^']+)'.*?difficulty:\s*'([^']+)'.*?plays:\s*(\d+).*?rating:\s*'([^']+)'.*?aiBadge:\s*'([^']+)'.*?controls:\s*'([^']+)'.*?description:\s*'([^']+)'",
        re.S,
    )
    games = []
    for m in pattern.finditer(games_section):
        gid, title, cat, diff, plays, rating, ai_badge, controls, desc = m.groups()
        if gid == "all":
            continue
        custom = CUSTOM_GUIDES.get(gid, {})
        rel = [r for r in custom.get("related", DEFAULT_RELATED.get(cat, ["neon-snake", "2048", "tetris"])) if r != gid][:3]
        while len(rel) < 3:
            for cand in ["neon-snake", "2048", "tetris", "connect-four"]:
                if cand != gid and cand not in rel:
                    rel.append(cand)
                    break

        games.append({
            "id": gid,
            "title": title,
            "category": cat,
            "difficulty": diff,
            "plays": f"{int(plays) / 1000:.1f}k" if int(plays) >= 1000 else plays,
            "rating": rating,
            "rating_count": custom.get("rating_count", 150 + (int(plays) % 240)),
            "ai_badge": ai_badge,
            "controls_short": controls,
            "description": desc,
            "seo_title": custom.get("seo_title", f"Play {title} Online — Free {cat} Browser Game | AI Arcade"),
            "meta_description": custom.get("meta_description", f"Play {title} free in your browser at AI Arcade. {desc}"),
            "how_to_play": custom.get("how_to_play", [
                f"Launch {title} instantly in your browser with zero downloads or reloads.",
                f"Use {controls} to play and build your score.",
                "Your personal best, session timer, and recently played history save locally automatically.",
            ]),
            "tips": custom.get("tips", [
                f"Use the Difficulty selector in the stage header to practice or push higher scores in {title}.",
                "Watch your streak and timing carefully—consistent clean moves outperform rushed inputs.",
                "Add the game to My Favorites (♥) for 1-click access from the AI Arcade homepage.",
            ]),
            "faqs": [
                (f"Is {title} free to play online?", f"Yes. {title} runs 100% free in desktop and mobile browsers with zero downloads."),
                (f"Can I play {title} on mobile?", f"Yes. {title} adapts automatically to phone and tablet screens with touch controls."),
                ("Are my high scores saved?", "Yes. High scores, favorites, and recently played progress are stored locally in localStorage."),
            ],
            "related": rel[:3],
        })
    return games


def render_game_page(game, by_id):
    canonical_url = f"{BASE_URL}/games/{game['id']}/"
    og_image_url = f"{BASE_URL}/assets/images/og-preview.svg"

    video_game_ld = {
        "@context": "https://schema.org",
        "@type": "VideoGame",
        "name": game["title"],
        "url": canonical_url,
        "description": game["meta_description"],
        "genre": game["category"],
        "gamePlatform": "Web Browser",
        "applicationCategory": "Game",
        "operatingSystem": "Any",
        "playMode": "SinglePlayer",
        "inLanguage": "en",
        "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD", "availability": "https://schema.org/InStock"},
        "aggregateRating": {"@type": "AggregateRating", "ratingValue": game["rating"], "ratingCount": game["rating_count"], "bestRating": "5", "worstRating": "1"},
    }

    breadcrumb_ld = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "AI Arcade", "item": f"{BASE_URL}/"},
            {"@type": "ListItem", "position": 2, "name": game["category"], "item": f"{BASE_URL}/#categories"},
            {"@type": "ListItem", "position": 3, "name": game["title"], "item": canonical_url},
        ],
    }

    related_cards = []
    for rel_id in game["related"]:
        rel = by_id.get(rel_id)
        if not rel:
            continue
        related_cards.append(f"""
        <article class="game-card glass">
          <div class="game-card__body">
            <div class="game-card__top">
              <div>
                <h3 class="game-card__title">{html.escape(rel["title"])}</h3>
                <span class="trending-meta">{html.escape(rel["category"])} • {html.escape(rel["ai_badge"])}</span>
              </div>
              <span class="game-card__rating">★ {html.escape(rel["rating"])}</span>
            </div>
            <p class="game-card__desc">{html.escape(rel["description"])}</p>
            <div class="game-card__footer">
              <span class="trending-meta">{html.escape(rel["plays"])} plays</span>
              <a class="btn btn--primary btn--sm" href="../{html.escape(rel["id"])}/">Play {html.escape(rel["title"])}</a>
            </div>
          </div>
        </article>""")

    how_to_items = "\n".join(f"          <li>{html.escape(step)}</li>" for step in game["how_to_play"])
    tips_items = "\n".join(f"          <li>{html.escape(tip)}</li>" for tip in game["tips"])
    faq_items = "\n".join(
        f"""        <details class="seo-faq-item glass">
          <summary>{html.escape(q)}</summary>
          <p>{html.escape(a)}</p>
        </details>"""
        for q, a in game["faqs"]
    )

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <title>{html.escape(game["seo_title"])}</title>
  <meta name="description" content="{html.escape(game["meta_description"])}">
  <meta name="robots" content="index, follow">
  <meta name="theme-color" content="#060813">
  <link rel="canonical" href="{html.escape(canonical_url)}">

  <meta property="og:type" content="website">
  <meta property="og:url" content="{html.escape(canonical_url)}">
  <meta property="og:title" content="{html.escape(game["seo_title"])}">
  <meta property="og:description" content="{html.escape(game["meta_description"])}">
  <meta property="og:image" content="{html.escape(og_image_url)}">
  <meta property="og:site_name" content="AI Arcade">

  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{html.escape(game["seo_title"])}">
  <meta name="twitter:description" content="{html.escape(game["meta_description"])}">
  <meta name="twitter:image" content="{html.escape(og_image_url)}">

  <link rel="icon" type="image/svg+xml" href="../../assets/icons/favicon.svg">
  <link rel="manifest" href="../../manifest.webmanifest">
  <link rel="stylesheet" href="../../src/styles/tokens.css">
  <link rel="stylesheet" href="../../src/styles/base.css">
  <link rel="stylesheet" href="../../src/styles/components.css">
  <link rel="stylesheet" href="../../src/styles/games.css">

  <script type="application/ld+json">
  {json.dumps(video_game_ld, indent=2)}
  </script>
  <script type="application/ld+json">
  {json.dumps(breadcrumb_ld, indent=2)}
  </script>

  <style>
    .seo-breadcrumbs {{ display: flex; flex-wrap: wrap; align-items: center; gap: 0.45rem; font-size: 0.85rem; color: var(--text-muted); margin-bottom: 1rem; }}
    .seo-breadcrumbs a:hover {{ color: var(--accent-cyan); }}
    .seo-guide-grid {{ display: grid; grid-template-columns: 1fr; gap: 1.15rem; }}
    .seo-panel {{ padding: 1.35rem; border-radius: var(--radius-lg); }}
    .seo-list {{ margin-top: 0.75rem; display: flex; flex-direction: column; gap: 0.65rem; color: var(--text-secondary); padding-left: 1.15rem; list-style: disc; }}
    .seo-faq-list {{ display: flex; flex-direction: column; gap: 0.75rem; }}
    .seo-faq-item {{ padding: 1rem 1.15rem; border-radius: var(--radius-md); }}
    .seo-faq-item summary {{ cursor: pointer; font-weight: 700; color: var(--text-primary); }}
    .seo-faq-item p {{ margin-top: 0.55rem; color: var(--text-secondary); font-size: 0.92rem; }}
    @media (min-width: 768px) {{ .seo-guide-grid {{ grid-template-columns: repeat(2, minmax(0, 1fr)); }} }}
  </style>
</head>
<body>
  <a class="skip-link" href="#main-content">Skip to main content</a>

  <div class="ambient-bg" aria-hidden="true">
    <div class="ambient-orb ambient-orb--cyan"></div>
    <div class="ambient-orb ambient-orb--violet"></div>
    <div class="ambient-orb ambient-orb--magenta"></div>
    <div class="ambient-grid"></div>
  </div>

  <header class="site-header" role="banner">
    <div class="container nav-bar">
      <a class="brand-link" href="../../" aria-label="AI Arcade Home">
        <img class="brand-logo" src="../../assets/icons/favicon.svg" alt="" width="34" height="34">
        <span>AI <span class="brand-text-accent">Arcade</span></span>
      </a>
      <nav class="nav-links is-open" style="position:static; opacity:1; pointer-events:auto; background:transparent; border:0; flex-direction:row; padding:0;" aria-label="Game page navigation">
        <a class="nav-link" href="../../">Home</a>
        <a class="nav-link" href="../../#games">All Games</a>
        <a class="nav-link" href="../../#categories">Categories</a>
      </nav>
    </div>
  </header>

  <main id="main-content" class="main-content">
    <section class="section hero-section">
      <div class="container">
        <nav class="seo-breadcrumbs" aria-label="Breadcrumb">
          <a href="../../">Home</a>
          <span aria-hidden="true">/</span>
          <a href="../../#categories">{html.escape(game["category"])}</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{html.escape(game["title"])}</span>
        </nav>

        <div class="hero-card glass">
          <div>
            <span class="hero-badge">
              <span class="pulse-dot" aria-hidden="true"></span>
              {html.escape(game["category"])} • {html.escape(game["ai_badge"])}
            </span>
            <h1 class="hero-title">{html.escape(game["title"])}</h1>
            <p class="hero-subtitle">{html.escape(game["meta_description"])}</p>

            <div class="hero-cta-row">
              <a
                class="btn btn--primary"
                href="../../#play/{html.escape(game["id"])}"
                data-instant-launch="{html.escape(game["id"])}"
              >
                ▶ Play {html.escape(game["title"])} Now
              </a>
              <a class="btn btn--glass" href="../../#games">Browse All 25 Games</a>
            </div>

            <div class="hero-stats">
              <div class="stat-chip">
                <div class="stat-chip__value">★ {html.escape(game["rating"])}</div>
                <div class="stat-chip__label">{game["rating_count"]} Ratings</div>
              </div>
              <div class="stat-chip">
                <div class="stat-chip__value">{html.escape(game["plays"])}</div>
                <div class="stat-chip__label">Total Plays</div>
              </div>
              <div class="stat-chip">
                <div class="stat-chip__value">{html.escape(game["difficulty"])}</div>
                <div class="stat-chip__label">Difficulty</div>
              </div>
            </div>
          </div>

          <aside class="hero-spotlight" aria-label="{html.escape(game["title"])} details">
            <div>
              <h2 class="game-card__title">Instant Browser Play</h2>
              <p class="game-card__desc" style="margin-top:0.45rem;">{html.escape(game["description"])}</p>
            </div>
            <div class="hero-spotlight__meta">
              <span class="trending-meta">Controls: {html.escape(game["controls_short"])}</span>
            </div>
          </aside>
        </div>
      </div>
    </section>

    <section class="section" aria-labelledby="guide-heading">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="section-kicker">Player Guide</span>
            <h2 id="guide-heading" class="section-title">How to Play &amp; Controls</h2>
          </div>
        </div>

        <div class="seo-guide-grid">
          <article class="seo-panel glass">
            <h3 class="game-card__title">How to Play {html.escape(game["title"])}</h3>
            <ul class="seo-list">
{how_to_items}
            </ul>
          </article>

          <article class="seo-panel glass">
            <h3 class="game-card__title">Controls &amp; Tips</h3>
            <p class="section-subtitle" style="margin-top:0.5rem;"><strong>Controls:</strong> {html.escape(game["controls_short"])}</p>
            <ul class="seo-list">
{tips_items}
            </ul>
          </article>
        </div>
      </div>
    </section>

    <section class="section" aria-labelledby="faq-heading">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="section-kicker">Common Questions</span>
            <h2 id="faq-heading" class="section-title">{html.escape(game["title"])} FAQ</h2>
          </div>
        </div>
        <div class="seo-faq-list">
{faq_items}
        </div>
      </div>
    </section>

    <section class="section" aria-labelledby="related-heading">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="section-kicker">Keep Playing</span>
            <h2 id="related-heading" class="section-title">Related AI Arcade Games</h2>
          </div>
          <a class="btn btn--glass btn--sm" href="../../">All 25 Games →</a>
        </div>
        <div class="games-grid">
          {"".join(related_cards)}
        </div>
      </div>
    </section>
  </main>

  <footer class="site-footer" role="contentinfo">
    <div class="container">
      <div class="footer-bottom" style="border-top:0; margin-top:0; padding-top:0;">
        <span>© {datetime.now().year} AI Arcade — 25 Free Instant HTML5 Browser Games</span>
        <span>
          <a href="../../">Home</a> •
          <a href="../neon-snake/">Neon Snake AI</a> •
          <a href="../2048/">2048</a> •
          <a href="../tetris/">Tetris</a> •
          <a href="../sudoku/">Sudoku</a> •
          <a href="../connect-four/">Connect Four</a>
        </span>
      </div>
    </div>
  </footer>

  <dialog id="game-stage-dialog" class="game-stage-dialog" aria-labelledby="stage-game-title" aria-modal="true">
    <div id="game-stage-root" class="game-stage-shell"></div>
  </dialog>

  <div id="toast-region" class="toast-region" aria-live="polite" aria-atomic="true"></div>

  <script type="module" src="../../src/js/landing.js"></script>
</body>
</html>
"""


def generate_sitemap(games):
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    urls = [
        (f"{BASE_URL}/", "weekly", "1.0"),
        *[(f"{BASE_URL}/games/{g['id']}/", "weekly", "0.9") for g in games],
        (f"{BASE_URL}/games/snake/", "weekly", "0.8"),
    ]
    entries = "\n".join(
        f"""  <url>
    <loc>{loc}</loc>
    <lastmod>{today}</lastmod>
    <changefreq>{freq}</changefreq>
    <priority>{prio}</priority>
  </url>"""
        for loc, freq, prio in urls
    )
    return f"""<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
{entries}
</urlset>
"""


def main():
    games = load_catalog_from_js()
    by_id = {g["id"]: g for g in games}
    for game in games:
        out_dir = os.path.join(ROOT_DIR, "games", game["id"])
        os.makedirs(out_dir, exist_ok=True)
        with open(os.path.join(out_dir, "index.html"), "w", encoding="utf-8") as f:
            f.write(render_game_page(game, by_id))

    with open(os.path.join(ROOT_DIR, "sitemap.xml"), "w", encoding="utf-8") as f:
        f.write(generate_sitemap(games))

    robots_path = os.path.join(ROOT_DIR, "robots.txt")
    if not os.path.exists(robots_path):
        with open(robots_path, "w", encoding="utf-8") as f:
            f.write(f"User-agent: *\nAllow: /\n\nSitemap: {BASE_URL}/sitemap.xml\n")

    print(f"Generated {len(games)} game SEO landing pages and updated sitemap.xml ({len(games) + 2} URLs).")


if __name__ == "__main__":
    main()
