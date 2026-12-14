"""
AI Arcade — Automated SEO Landing Page, Sitemap & Robots Generator
Generates static /games/<slug>/index.html pages, sitemap.xml, and robots.txt (if missing)
directly from the platform's game catalog and SEO metadata.
"""

import html
import json
import os
from datetime import datetime, timezone

BASE_URL = "https://akakash2597-bit.github.io/ai-arcade"
ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

GAMES_SEO = [
    {
        "id": "neon-snake",
        "title": "Neon Snake AI",
        "seo_title": "Play Neon Snake AI Online — Free HTML5 Arcade Game | AI Arcade",
        "meta_description": "Play Neon Snake AI free in your browser. Outsmart a pathfinding rival bot snake, chain energy orbs, and set high scores with zero downloads.",
        "category": "Arcade",
        "ai_badge": "Rival Bot AI",
        "rating": "4.9",
        "rating_count": 418,
        "plays": "18.4k",
        "difficulty": "Balanced",
        "controls_short": "Arrow Keys / WASD / Swipe / Touch D-Pad",
        "controls_rows": [
            ("Desktop Movement", "Arrow Keys or W / A / S / D"),
            ("Mobile Movement", "Swipe on board or tap on-screen D-Pad"),
            ("Mode Switch", "Toggle VS Rival Bot AI or Solo Endless"),
            ("Pause / Restart", "P key or stage header buttons"),
        ],
        "how_to_play": [
            "Steer your neon serpent across the 20x20 cyber grid to collect glowing emerald energy orbs.",
            "In VS Rival Bot AI mode, an autonomous pathfinding snake competes for the same orbs—cut across its path to force a crash for +25 bonus points.",
            "Avoid hitting the outer perimeter walls, your own growing tail, or the rival snake's body.",
            "Every orb speeds up the pace slightly while your score and local personal best update live.",
        ],
        "tips": [
            "Control the center lanes early so you always have two exit directions when the rival bot approaches an orb.",
            "Bait the Rival Bot AI along grid edges—when it boxes itself into a wall, you earn +25 bonus points safely.",
            "Queue turns slightly ahead of corners; rapid perpendicular key taps keep tight loops clean.",
        ],
        "faqs": [
            ("Is Neon Snake AI free to play?", "Yes. Neon Snake AI runs 100% free in any modern mobile or desktop browser with zero downloads."),
            ("Can I play Neon Snake without the AI rival?", "Yes. Use the mode toggle above the canvas to switch between VS Rival Bot AI and Solo Endless at any time."),
            ("Are my Neon Snake high scores saved?", "Yes. Your personal best and recently played history are saved automatically in localStorage."),
        ],
        "related": ["asteroid-blaster", "cyber-pong", "reflex-pulse"],
        "art_svg": """<svg viewBox="0 0 400 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Neon Snake AI preview artwork"><defs><linearGradient id="snBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#071226"/><stop offset="100%" stop-color="#130a2a"/></linearGradient></defs><rect width="400" height="250" fill="url(#snBg)"/><g stroke="#1b2a52" stroke-width="1"><path d="M0 50H400M0 100H400M0 150H400M0 200H400"/><path d="M80 0V250M160 0V250M240 0V250M320 0V250"/></g><path d="M70 175H170V105H275" fill="none" stroke="#00f0ff" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/><circle cx="275" cy="105" r="11" fill="#ffffff"/><path d="M330 60H240V160H320" fill="none" stroke="#ff2e93" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/><circle cx="195" cy="58" r="11" fill="#10b981"/><circle cx="195" cy="58" r="20" fill="#10b981" opacity="0.22"/></svg>""",
    },
    {
        "id": "cyber-pong",
        "title": "Cyber Pong: Neural Duel",
        "seo_title": "Play Cyber Pong Online vs Adaptive AI — Free Browser Game | AI Arcade",
        "meta_description": "Challenge an adaptive AI paddle in Cyber Pong: Neural Duel. Master spin angles across Chill, Adaptive, and Overdrive AI tiers online.",
        "category": "AI Duel",
        "ai_badge": "Adaptive AI",
        "rating": "4.8",
        "rating_count": 352,
        "plays": "15.9k",
        "difficulty": "Balanced",
        "controls_short": "Mouse / Touch Drag / W & S / Up & Down",
        "controls_rows": [
            ("Desktop Paddle", "Mouse pointer, W / S, or Up / Down Arrows"),
            ("Mobile Paddle", "Drag finger smoothly anywhere on the arena"),
            ("AI Difficulty", "Chill AI, Adaptive AI, or Overdrive AI"),
            ("Pause / Restart", "P key or stage header controls"),
        ],
        "how_to_play": [
            "Defend the left cyber goal with your cyan paddle against the magenta neural AI paddle.",
            "First player to reach 7 goals wins the match, while every paddle return earns +10 rally points and +50 bonus points per goal.",
            "Hit the ball near the top or bottom edge of your paddle to generate sharp diagonal spin angles.",
            "Ball velocity accelerates during long rallies, testing both your reaction speed and positioning.",
        ],
        "tips": [
            "Avoid hitting dead-center every rally—angled edge shots force the AI paddle to travel farther.",
            "Return toward vertical center after each shot so you can cover both high and low rebounds.",
            "Warm up on Adaptive AI before challenging Overdrive AI's near-instant tracking speed.",
        ],
        "faqs": [
            ("How does Adaptive AI work in Cyber Pong?", "In Adaptive mode, the AI paddle increases its tracking speed dynamically as you score more goals."),
            ("Does Cyber Pong work on touchscreens?", "Yes. Touch and drag directly on the canvas for zero-latency 1:1 paddle control."),
            ("What score wins a Cyber Pong set?", "Matches are played first to 7 goals, with rally points contributing to your high score."),
        ],
        "related": ["neon-snake", "reflex-pulse", "quantum-ttt"],
        "art_svg": """<svg viewBox="0 0 400 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Cyber Pong preview artwork"><rect width="400" height="250" fill="#080d22"/><line x1="200" y1="16" x2="200" y2="234" stroke="#2c3d72" stroke-width="4" stroke-dasharray="10 10"/><rect x="34" y="68" width="14" height="86" rx="7" fill="#00f0ff"/><rect x="352" y="102" width="14" height="86" rx="7" fill="#ff2e93"/><path d="M90 140 L215 95 L340 138" fill="none" stroke="#8b5cf6" stroke-width="3" stroke-dasharray="6 6" opacity="0.7"/><circle cx="215" cy="95" r="12" fill="#ffffff"/><circle cx="215" cy="95" r="26" fill="#00f0ff" opacity="0.2"/></svg>""",
    },
    {
        "id": "asteroid-blaster",
        "title": "Asteroid Blaster",
        "seo_title": "Play Asteroid Blaster Online — HTML5 Space Shooter | AI Arcade",
        "meta_description": "Pilot a neon starfighter in Asteroid Blaster, an instant 60 FPS HTML5 space shooter with AI wave pacing, shields, and particle explosions.",
        "category": "Arcade",
        "ai_badge": "Wave Director",
        "rating": "4.9",
        "rating_count": 310,
        "plays": "14.2k",
        "difficulty": "Hardcore",
        "controls_short": "Mouse / Touch / Arrows / WASD + Space",
        "controls_rows": [
            ("Ship Flight", "Mouse / Touch drag or Arrow Keys / WASD"),
            ("Plasma Cannon", "Auto-Fire (toggleable) or Spacebar"),
            ("Shields", "3 hull shields per run"),
            ("Difficulty", "Easy, Normal, or Hard wave speed"),
        ],
        "how_to_play": [
            "Pilot your vector starfighter across space while blasting incoming polygon asteroids.",
            "Each destroyed asteroid awards +20 points and advances the Wave Director every 250 points.",
            "Keep Auto-Fire enabled for mobile play or switch to manual Spacebar bursts for precision control.",
            "Protect your 3 shields—losing all shields ends the mission.",
        ],
        "tips": [
            "Stay near the lower-middle third of the screen to maximize reaction time against fast diagonal asteroids.",
            "Sweep horizontally across dense columns instead of chasing single corner rocks.",
            "Watch wall rebounds—asteroids bounce cleanly off the left and right edges.",
        ],
        "faqs": [
            ("Can I play Asteroid Blaster with one hand on mobile?", "Yes. Auto-Fire is active by default so you can steer smoothly with one finger."),
            ("How do waves scale in Asteroid Blaster?", "Every 250 points increases the wave counter, spawning asteroids faster with higher velocity."),
            ("Does Asteroid Blaster require WebGL?", "No, it runs smoothly at 60 FPS on standard HTML5 2D Canvas across any browser."),
        ],
        "related": ["neon-snake", "reflex-pulse", "cyber-pong"],
        "art_svg": """<svg viewBox="0 0 400 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Asteroid Blaster preview artwork"><rect width="400" height="250" fill="#060919"/><g fill="#ffffff" opacity="0.55"><circle cx="52" cy="40" r="1.5"/><circle cx="140" cy="70" r="2"/><circle cx="310" cy="45" r="1.5"/><circle cx="360" cy="180" r="2"/><circle cx="95" cy="200" r="1.5"/><circle cx="265" cy="215" r="1.8"/></g><polygon points="105,65 140,55 158,88 135,116 96,104" fill="none" stroke="#8b5cf6" stroke-width="4"/><polygon points="278,52 325,68 318,116 266,110 254,75" fill="none" stroke="#ff2e93" stroke-width="4"/><line x1="200" y1="158" x2="200" y2="96" stroke="#00f0ff" stroke-width="5" stroke-linecap="round"/><polygon points="200,165 224,214 200,202 176,214" fill="#00f0ff" fill-opacity="0.22" stroke="#00f0ff" stroke-width="3.5" stroke-linejoin="round"/></svg>""",
    },
    {
        "id": "quantum-ttt",
        "title": "Quantum Tic-Tac-Toe",
        "seo_title": "Play Quantum Tic-Tac-Toe vs Unbeatable Minimax AI | AI Arcade",
        "meta_description": "Test your strategy against an unbeatable Minimax AI solver or balanced Tactical AI in Quantum Tic-Tac-Toe. Free instant browser play.",
        "category": "Strategy",
        "ai_badge": "Minimax AI",
        "rating": "4.7",
        "rating_count": 265,
        "plays": "11.8k",
        "difficulty": "Balanced",
        "controls_short": "Click or Tap any Grid Cell",
        "controls_rows": [
            ("Place Mark (X)", "Click or tap any empty cell on the 3x3 grid"),
            ("AI Modes", "Unbeatable Minimax or Tactical (Balanced)"),
            ("Keyboard", "Tab + Enter / Space across cells"),
            ("Rematch", "Tap New Round button anytime"),
        ],
        "how_to_play": [
            "You play as cyan X and always move first against magenta O.",
            "In Unbeatable Minimax mode, the neural solver evaluates every future board state to block traps and punish mistakes.",
            "Switch to Tactical mode for balanced matches where you can outsmart the AI and rack up win streaks.",
            "Complete 3 marks horizontally, vertically, or diagonally to win the round.",
        ],
        "tips": [
            "Opening in a corner creates the strongest double-fork pressure against Tactical AI.",
            "If the AI takes the center square, respond in an opposite corner to force a clean draw against Minimax.",
            "Use the Difficulty selector in the stage header or the in-game toggle to switch between Tactical and Minimax.",
        ],
        "faqs": [
            ("Is the Minimax AI actually unbeatable?", "Yes. With optimal Minimax lookahead, the best possible outcome against perfect play is a draw—making it ideal for testing openings."),
            ("How can I win rounds in Quantum Tic-Tac-Toe?", "Switch to Tactical (Balanced) mode or set stage difficulty to Easy to create fork opportunities."),
            ("Are wins tracked automatically?", "Yes. Your win total and session history are stored locally in your browser."),
        ],
        "related": ["memory-matrix", "cyber-pong", "neon-snake"],
        "art_svg": """<svg viewBox="0 0 400 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Quantum Tic-Tac-Toe preview artwork"><rect width="400" height="250" fill="#080e24"/><g stroke="#293b6b" stroke-width="5" stroke-linecap="round"><line x1="160" y1="35" x2="160" y2="215"/><line x1="240" y1="35" x2="240" y2="215"/><line x1="95" y1="95" x2="305" y2="95"/><line x1="95" y1="155" x2="305" y2="155"/></g><path d="M112 52L142 82M142 52L112 82" stroke="#00f0ff" stroke-width="6" stroke-linecap="round"/><path d="M185 110L215 140M215 110L185 140" stroke="#00f0ff" stroke-width="6" stroke-linecap="round"/><path d="M258 170L288 200M288 170L258 200" stroke="#00f0ff" stroke-width="6" stroke-linecap="round"/><circle cx="273" cy="67" r="16" fill="none" stroke="#ff2e93" stroke-width="6"/><circle cx="127" cy="185" r="16" fill="none" stroke="#ff2e93" stroke-width="6"/><line x1="110" y1="50" x2="290" y2="202" stroke="#10b981" stroke-width="4" stroke-dasharray="7 6" opacity="0.8"/></svg>""",
    },
    {
        "id": "memory-matrix",
        "title": "Neon Memory Matrix",
        "seo_title": "Play Neon Memory Matrix Online — Brain Puzzle Game | AI Arcade",
        "meta_description": "Train short-term recall in Neon Memory Matrix. Match encrypted 3D cyber card pairs with consecutive streak multipliers free online.",
        "category": "Puzzle",
        "ai_badge": "Combo Scorer",
        "rating": "4.8",
        "rating_count": 219,
        "plays": "9.6k",
        "difficulty": "Casual",
        "controls_short": "Click / Tap Cards / Tab + Enter",
        "controls_rows": [
            ("Flip Card", "Click or tap any encrypted tile"),
            ("Keyboard", "Tab between tiles and press Enter / Space"),
            ("Scoring", "100 x Streak per matched pair + move bonus"),
            ("Restart", "↻ Restart button in stage header"),
        ],
        "how_to_play": [
            "Flip two cards per turn on the 4x4 Neon Memory Matrix to reveal hidden cyber symbols.",
            "Matching pairs remain unlocked and increase your combo streak multiplier (1x, 2x, 3x...).",
            "Missing a pair resets your streak back to 0x, so memorize symbol locations carefully.",
            "Clear all 8 pairs in under 24 moves to earn an extra efficiency bonus.",
        ],
        "tips": [
            "Scan cards row-by-row during your first 4 turns rather than jumping randomly across the grid.",
            "Always reveal one unfamiliar tile first before clicking a card whose partner you already know.",
            "Chaining 3+ consecutive pairs late in the board massively boosts your high score.",
        ],
        "faqs": [
            ("How is the Neon Memory Matrix score calculated?", "Each match awards 100 points multiplied by your current consecutive streak, plus 25 bonus points per move saved under 24 moves."),
            ("Is Neon Memory Matrix suitable for mobile phones?", "Yes. The 4x4 grid scales cleanly on all phone screens with smooth 3D card-flip animations."),
            ("Can I play offline?", "Yes. Once loaded, AI Arcade's Service Worker caches Neon Memory Matrix for offline play."),
        ],
        "related": ["quantum-ttt", "reflex-pulse", "neon-snake"],
        "art_svg": """<svg viewBox="0 0 400 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Neon Memory Matrix preview artwork"><rect width="400" height="250" fill="#090c20"/><g transform="translate(88, 34)"><rect x="0" y="0" width="66" height="82" rx="12" fill="#121b3d" stroke="#2d3e76" stroke-width="2"/><rect x="78" y="0" width="66" height="82" rx="12" fill="#0c2b3c" stroke="#00f0ff" stroke-width="2.5"/><rect x="156" y="0" width="66" height="82" rx="12" fill="#121b3d" stroke="#2d3e76" stroke-width="2"/><rect x="0" y="96" width="66" height="82" rx="12" fill="#21143d" stroke="#8b5cf6" stroke-width="2.5"/><rect x="78" y="96" width="66" height="82" rx="12" fill="#121b3d" stroke="#2d3e76" stroke-width="2"/><rect x="156" y="96" width="66" height="82" rx="12" fill="#0c2b3c" stroke="#00f0ff" stroke-width="2.5"/><circle cx="111" cy="41" r="14" fill="#00f0ff" opacity="0.85"/><circle cx="189" cy="137" r="14" fill="#00f0ff" opacity="0.85"/><polygon points="33,121 47,151 19,151" fill="#8b5cf6"/></g></svg>""",
    },
    {
        "id": "reflex-pulse",
        "title": "Reflex Pulse Lab",
        "seo_title": "Play Reflex Pulse Lab — Reaction Speed & Aim Trainer | AI Arcade",
        "meta_description": "Measure your reaction time in milliseconds and build aim streaks in Reflex Pulse Lab. Free 30-second browser reflex trainer on desktop and mobile.",
        "category": "Reflex",
        "ai_badge": "AI Pacing",
        "rating": "4.7",
        "rating_count": 241,
        "plays": "10.3k",
        "difficulty": "Hardcore",
        "controls_short": "Mouse Click / Touch Tap on Targets",
        "controls_rows": [
            ("Hit Target", "Click or tap glowing orbs before they expire"),
            ("Session Timer", "30-second precision burst"),
            ("Difficulty", "Easy (longer TTL), Normal, or Hard (fast decay)"),
            ("Metrics", "Live streak multiplier + Avg ms reaction time"),
        ],
        "how_to_play": [
            "Click or tap each glowing cyan pulse target as quickly as possible during the 30-second burst.",
            "Faster reactions award higher speed bonuses, multiplied up to 5x by consecutive hit streaks.",
            "As your streak rises, AI Pacing shrinks target sizes and shortens expiration timers.",
            "Avoid misclicking the empty arena background—every miss resets your streak to 0x.",
        ],
        "tips": [
            "Keep your cursor or thumb near the center of the arena between hits to minimize travel distance.",
            "Prioritize accuracy over blind speed; preserving a 5x streak yields far more points than reckless clicks.",
            "Track your Average Reaction ms readout to benchmark improvement across sessions.",
        ],
        "faqs": [
            ("What is a good average reaction time in Reflex Pulse Lab?", "Most players average 280–380 ms including cursor travel; scores below 250 ms indicate elite flick speed."),
            ("Can I use Reflex Pulse Lab on a smartphone?", "Yes. Touch taps register on pointerdown for zero-delay mobile reflex training."),
            ("Does difficulty affect target decay speed?", "Yes. Easy extends target visibility by 35%, while Hard shortens expiration windows for pro-level drills."),
        ],
        "related": ["asteroid-blaster", "cyber-pong", "neon-snake"],
        "art_svg": """<svg viewBox="0 0 400 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Reflex Pulse Lab preview artwork"><rect width="400" height="250" fill="#070b1c"/><circle cx="200" cy="125" r="88" fill="none" stroke="#1b2c52" stroke-width="2"/><circle cx="200" cy="125" r="56" fill="none" stroke="#253b6e" stroke-width="2"/><circle cx="200" cy="125" r="24" fill="#00f0ff" fill-opacity="0.25" stroke="#00f0ff" stroke-width="3"/><circle cx="200" cy="125" r="8" fill="#ffffff"/><circle cx="110" cy="76" r="14" fill="#10b981" fill-opacity="0.3" stroke="#10b981" stroke-width="2.5"/><circle cx="298" cy="166" r="18" fill="#ff2e93" fill-opacity="0.25" stroke="#ff2e93" stroke-width="2.5"/></svg>""",
    },
]

GAME_BY_ID = {g["id"]: g for g in GAMES_SEO}


def render_game_page(game):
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
        "offers": {
            "@type": "Offer",
            "price": "0",
            "priceCurrency": "USD",
            "availability": "https://schema.org/InStock",
        },
        "aggregateRating": {
            "@type": "AggregateRating",
            "ratingValue": game["rating"],
            "ratingCount": game["rating_count"],
            "bestRating": "5",
            "worstRating": "1",
        },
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
        rel = GAME_BY_ID[rel_id]
        related_cards.append(
            f"""
        <article class="game-card glass">
          <div class="game-card__media">
            <div class="game-card__art">{rel["art_svg"]}</div>
            <div class="game-card__badges">
              <span class="badge badge--ai">{html.escape(rel["category"])}</span>
              <span class="badge badge--hot">★ {html.escape(rel["rating"])}</span>
            </div>
          </div>
          <div class="game-card__body">
            <h3 class="game-card__title">{html.escape(rel["title"])}</h3>
            <p class="game-card__desc">{html.escape(rel["meta_description"])}</p>
            <div class="game-card__footer">
              <span class="trending-meta">{html.escape(rel["ai_badge"])}</span>
              <a class="btn btn--primary btn--sm" href="../{html.escape(rel["id"])}/">Play {html.escape(rel["title"])}</a>
            </div>
          </div>
        </article>"""
        )

    how_to_items = "\n".join(f"          <li>{html.escape(step)}</li>" for step in game["how_to_play"])
    controls_rows = "\n".join(
        f"            <tr><th scope=\"row\">{html.escape(k)}</th><td>{html.escape(v)}</td></tr>"
        for k, v in game["controls_rows"]
    )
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

  <!-- Open Graph / Social -->
  <meta property="og:type" content="website">
  <meta property="og:url" content="{html.escape(canonical_url)}">
  <meta property="og:title" content="{html.escape(game["seo_title"])}">
  <meta property="og:description" content="{html.escape(game["meta_description"])}">
  <meta property="og:image" content="{html.escape(og_image_url)}">
  <meta property="og:site_name" content="AI Arcade">

  <!-- Twitter Card -->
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
    .seo-breadcrumbs {{
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.45rem;
      font-size: 0.85rem;
      color: var(--text-muted);
      margin-bottom: 1rem;
    }}
    .seo-breadcrumbs a:hover {{ color: var(--accent-cyan); }}
    .seo-guide-grid {{
      display: grid;
      grid-template-columns: 1fr;
      gap: 1.15rem;
    }}
    .seo-panel {{
      padding: 1.35rem;
      border-radius: var(--radius-lg);
    }}
    .seo-list {{
      margin-top: 0.75rem;
      display: flex;
      flex-direction: column;
      gap: 0.65rem;
      color: var(--text-secondary);
      padding-left: 1.15rem;
      list-style: disc;
    }}
    .seo-controls-table {{
      width: 100%;
      border-collapse: collapse;
      margin-top: 0.75rem;
      font-size: 0.92rem;
    }}
    .seo-controls-table th,
    .seo-controls-table td {{
      padding: 0.6rem 0.5rem;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      text-align: left;
    }}
    .seo-controls-table th {{
      color: var(--accent-cyan);
      width: 38%;
    }}
    .seo-faq-list {{
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }}
    .seo-faq-item {{
      padding: 1rem 1.15rem;
      border-radius: var(--radius-md);
    }}
    .seo-faq-item summary {{
      cursor: pointer;
      font-weight: 700;
      color: var(--text-primary);
    }}
    .seo-faq-item p {{
      margin-top: 0.55rem;
      color: var(--text-secondary);
      font-size: 0.92rem;
    }}
    @media (min-width: 768px) {{
      .seo-guide-grid {{
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }}
    }}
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
              <a class="btn btn--glass" href="../../#games">Browse All 6 Games</a>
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

          <aside class="hero-spotlight" aria-label="{html.escape(game["title"])} preview">
            <div class="hero-spotlight__preview">
              {game["art_svg"]}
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
            <span class="section-kicker">Official Player Guide</span>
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
            <h3 class="game-card__title">Controls &amp; Modes</h3>
            <table class="seo-controls-table">
              <tbody>
{controls_rows}
              </tbody>
            </table>
          </article>
        </div>
      </div>
    </section>

    <section class="section" aria-labelledby="tips-heading">
      <div class="container">
        <div class="seo-panel glass">
          <span class="section-kicker">Pro Strategy</span>
          <h2 id="tips-heading" class="section-title" style="margin-bottom:0.5rem;">Tips to Beat {html.escape(game["title"])}</h2>
          <ul class="seo-list">
{tips_items}
          </ul>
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
          <a class="btn btn--glass btn--sm" href="../../">All Games →</a>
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
        <span>© {datetime.now().year} AI Arcade — Free Instant HTML5 Browser Games</span>
        <span>
          <a href="../../">Home</a> •
          <a href="../neon-snake/">Neon Snake AI</a> •
          <a href="../cyber-pong/">Cyber Pong</a> •
          <a href="../asteroid-blaster/">Asteroid Blaster</a> •
          <a href="../quantum-ttt/">Quantum Tic-Tac-Toe</a> •
          <a href="../memory-matrix/">Memory Matrix</a> •
          <a href="../reflex-pulse/">Reflex Pulse</a> •
          <a href="../snake/">60 FPS Snake</a>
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


def generate_sitemap():
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    urls = [
        (f"{BASE_URL}/", "weekly", "1.0"),
        *[
            (f"{BASE_URL}/games/{g['id']}/", "weekly", "0.9")
            for g in GAMES_SEO
        ],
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
    for game in GAMES_SEO:
        out_dir = os.path.join(ROOT_DIR, "games", game["id"])
        os.makedirs(out_dir, exist_ok=True)
        out_file = os.path.join(out_dir, "index.html")
        with open(out_file, "w", encoding="utf-8") as f:
            f.write(render_game_page(game))

    sitemap_path = os.path.join(ROOT_DIR, "sitemap.xml")
    with open(sitemap_path, "w", encoding="utf-8") as f:
        f.write(generate_sitemap())

    robots_path = os.path.join(ROOT_DIR, "robots.txt")
    if not os.path.exists(robots_path):
        with open(robots_path, "w", encoding="utf-8") as f:
            f.write(f"User-agent: *\nAllow: /\n\nSitemap: {BASE_URL}/sitemap.xml\n")

    print(f"Generated {len(GAMES_SEO)} game SEO landing pages and updated sitemap.xml.")


if __name__ == "__main__":
    main()
