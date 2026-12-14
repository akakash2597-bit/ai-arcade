/**
 * AI Arcade — Game Catalog & Categories
 */

export const CATEGORIES = [
  { id: 'all', label: 'All Games', icon: '✦' },
  { id: 'Arcade', label: 'Arcade', icon: '⚡' },
  { id: 'AI Duel', label: 'AI Duel', icon: '🤖' },
  { id: 'Strategy', label: 'Strategy', icon: '♟️' },
  { id: 'Puzzle', label: 'Puzzle', icon: '🧩' },
  { id: 'Reflex', label: 'Reflex', icon: '🎯' }
];

export const DIFFICULTY_FILTERS = [
  { id: 'all', label: 'All Levels' },
  { id: 'Casual', label: 'Casual' },
  { id: 'Balanced', label: 'Balanced' },
  { id: 'Hardcore', label: 'Hardcore' }
];

export const POPULAR_TAGS = ['ai', 'arcade', 'puzzle', 'retro', 'reflex', 'strategy', 'shooter'];

export const GAMES = [
  {
    id: 'neon-snake',
    title: 'Neon Snake AI',
    category: 'Arcade',
    difficulty: 'Balanced',
    featured: true,
    isNew: true,
    trendingRank: 1,
    plays: 18420,
    rating: '4.9',
    aiBadge: 'Rival Bot AI',
    scoreUnit: 'pts',
    controls: 'Arrow keys / WASD / Swipe or D-Pad',
    description: 'Outmaneuver a pathfinding AI rival snake on a glowing cyber grid while chaining high-value energy orbs.',
    tags: ['snake', 'arcade', 'ai', 'grid', 'retro'],
    keywords: ['serpent', 'worm', 'endless', 'high score', 'bot', 'wasd', 'classic'],
    accent: '#00f0ff',
    secondary: '#8b5cf6',
    artSvg: `
      <svg viewBox="0 0 400 250" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="snBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#071226"/>
            <stop offset="100%" stop-color="#130a2a"/>
          </linearGradient>
        </defs>
        <rect width="400" height="250" fill="url(#snBg)"/>
        <g stroke="#1b2a52" stroke-width="1">
          <path d="M0 50H400M0 100H400M0 150H400M0 200H400"/>
          <path d="M80 0V250M160 0V250M240 0V250M320 0V250"/>
        </g>
        <path d="M70 175H170V105H275" fill="none" stroke="#00f0ff" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="275" cy="105" r="11" fill="#ffffff"/>
        <path d="M330 60H240V160H320" fill="none" stroke="#ff2e93" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/>
        <circle cx="195" cy="58" r="11" fill="#10b981"/>
        <circle cx="195" cy="58" r="20" fill="#10b981" opacity="0.22"/>
      </svg>`
  },
  {
    id: 'cyber-pong',
    title: 'Cyber Pong: Neural Duel',
    category: 'AI Duel',
    difficulty: 'Balanced',
    featured: true,
    isNew: false,
    trendingRank: 2,
    plays: 15980,
    rating: '4.8',
    aiBadge: 'Adaptive AI',
    scoreUnit: 'pts',
    controls: 'Mouse / Touch drag or W / S / Arrow keys',
    description: 'High-velocity neon rally against an adaptive neural paddle with spin physics and difficulty tiers.',
    tags: ['pong', 'ai', 'duel', 'paddle', 'retro'],
    keywords: ['ping pong', 'tennis', 'versus', '1v1', 'rally', 'physics'],
    accent: '#8b5cf6',
    secondary: '#00f0ff',
    artSvg: `
      <svg viewBox="0 0 400 250" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="400" height="250" fill="#080d22"/>
        <line x1="200" y1="16" x2="200" y2="234" stroke="#2c3d72" stroke-width="4" stroke-dasharray="10 10"/>
        <rect x="34" y="68" width="14" height="86" rx="7" fill="#00f0ff"/>
        <rect x="352" y="102" width="14" height="86" rx="7" fill="#ff2e93"/>
        <path d="M90 140 L215 95 L340 138" fill="none" stroke="#8b5cf6" stroke-width="3" stroke-dasharray="6 6" opacity="0.7"/>
        <circle cx="215" cy="95" r="12" fill="#ffffff"/>
        <circle cx="215" cy="95" r="26" fill="#00f0ff" opacity="0.2"/>
      </svg>`
  },
  {
    id: 'asteroid-blaster',
    title: 'Asteroid Blaster',
    category: 'Arcade',
    difficulty: 'Hardcore',
    featured: true,
    isNew: true,
    trendingRank: 3,
    plays: 14210,
    rating: '4.9',
    aiBadge: 'Wave Director',
    scoreUnit: 'pts',
    controls: 'Move: Mouse / Touch / Arrows • Fire: Auto or Space',
    description: 'Pilot a vector starfighter through dynamic AI-paced asteroid swarms with plasma bursts and particle trails.',
    tags: ['space', 'shooter', 'asteroids', 'arcade', 'ai'],
    keywords: ['spaceship', 'laser', 'starfighter', 'waves', 'galaga', 'action'],
    accent: '#ff2e93',
    secondary: '#00f0ff',
    artSvg: `
      <svg viewBox="0 0 400 250" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="400" height="250" fill="#060919"/>
        <g fill="#ffffff" opacity="0.55">
          <circle cx="52" cy="40" r="1.5"/><circle cx="140" cy="70" r="2"/><circle cx="310" cy="45" r="1.5"/>
          <circle cx="360" cy="180" r="2"/><circle cx="95" cy="200" r="1.5"/><circle cx="265" cy="215" r="1.8"/>
        </g>
        <polygon points="105,65 140,55 158,88 135,116 96,104" fill="none" stroke="#8b5cf6" stroke-width="4"/>
        <polygon points="278,52 325,68 318,116 266,110 254,75" fill="none" stroke="#ff2e93" stroke-width="4"/>
        <line x1="200" y1="158" x2="200" y2="96" stroke="#00f0ff" stroke-width="5" stroke-linecap="round"/>
        <polygon points="200,165 224,214 200,202 176,214" fill="#00f0ff" fill-opacity="0.22" stroke="#00f0ff" stroke-width="3.5" stroke-linejoin="round"/>
      </svg>`
  },
  {
    id: 'quantum-ttt',
    title: 'Quantum Tic-Tac-Toe',
    category: 'Strategy',
    difficulty: 'Balanced',
    featured: false,
    isNew: false,
    trendingRank: 4,
    plays: 11850,
    rating: '4.7',
    aiBadge: 'Minimax AI',
    scoreUnit: 'wins',
    controls: 'Tap or click any cell to place X',
    description: 'Challenge an unbeatable Minimax neural solver or switch to Tactical mode for balanced strategic matches.',
    tags: ['tic tac toe', 'strategy', 'minimax', 'board', 'ai'],
    keywords: ['noughts and crosses', 'xo', 'logic', 'turn based', 'puzzle'],
    accent: '#00f0ff',
    secondary: '#10b981',
    artSvg: `
      <svg viewBox="0 0 400 250" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="400" height="250" fill="#080e24"/>
        <g stroke="#293b6b" stroke-width="5" stroke-linecap="round">
          <line x1="160" y1="35" x2="160" y2="215"/>
          <line x1="240" y1="35" x2="240" y2="215"/>
          <line x1="95" y1="95" x2="305" y2="95"/>
          <line x1="95" y1="155" x2="305" y2="155"/>
        </g>
        <path d="M112 52L142 82M142 52L112 82" stroke="#00f0ff" stroke-width="6" stroke-linecap="round"/>
        <path d="M185 110L215 140M215 110L185 140" stroke="#00f0ff" stroke-width="6" stroke-linecap="round"/>
        <path d="M258 170L288 200M288 170L258 200" stroke="#00f0ff" stroke-width="6" stroke-linecap="round"/>
        <circle cx="273" cy="67" r="16" fill="none" stroke="#ff2e93" stroke-width="6"/>
        <circle cx="127" cy="185" r="16" fill="none" stroke="#ff2e93" stroke-width="6"/>
        <line x1="110" y1="50" x2="290" y2="202" stroke="#10b981" stroke-width="4" stroke-dasharray="7 6" opacity="0.8"/>
      </svg>`
  },
  {
    id: 'memory-matrix',
    title: 'Neon Memory Matrix',
    category: 'Puzzle',
    difficulty: 'Casual',
    featured: false,
    isNew: false,
    trendingRank: 5,
    plays: 9640,
    rating: '4.8',
    aiBadge: 'Combo Scorer',
    scoreUnit: 'pts',
    controls: 'Click or tap cards to match cyber pairs',
    description: 'Decode encrypted cyber pairs in minimum moves. Chain consecutive matches to multiply your neural score.',
    tags: ['memory', 'puzzle', 'cards', 'brain', 'match'],
    keywords: ['concentration', 'pairs', 'flip', 'training', 'casual', 'focus'],
    accent: '#8b5cf6',
    secondary: '#10b981',
    artSvg: `
      <svg viewBox="0 0 400 250" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="400" height="250" fill="#090c20"/>
        <g transform="translate(88, 34)">
          <rect x="0" y="0" width="66" height="82" rx="12" fill="#121b3d" stroke="#2d3e76" stroke-width="2"/>
          <rect x="78" y="0" width="66" height="82" rx="12" fill="#0c2b3c" stroke="#00f0ff" stroke-width="2.5"/>
          <rect x="156" y="0" width="66" height="82" rx="12" fill="#121b3d" stroke="#2d3e76" stroke-width="2"/>
          <rect x="0" y="96" width="66" height="82" rx="12" fill="#21143d" stroke="#8b5cf6" stroke-width="2.5"/>
          <rect x="78" y="96" width="66" height="82" rx="12" fill="#121b3d" stroke="#2d3e76" stroke-width="2"/>
          <rect x="156" y="96" width="66" height="82" rx="12" fill="#0c2b3c" stroke="#00f0ff" stroke-width="2.5"/>
          <circle cx="111" cy="41" r="14" fill="#00f0ff" opacity="0.85"/>
          <circle cx="189" cy="137" r="14" fill="#00f0ff" opacity="0.85"/>
          <polygon points="33,121 47,151 19,151" fill="#8b5cf6"/>
        </g>
      </svg>`
  },
  {
    id: 'reflex-pulse',
    title: 'Reflex Pulse Lab',
    category: 'Reflex',
    difficulty: 'Hardcore',
    featured: true,
    isNew: true,
    trendingRank: 6,
    plays: 10320,
    rating: '4.7',
    aiBadge: 'AI Pacing',
    scoreUnit: 'pts',
    controls: 'Tap or click glowing targets before decay',
    description: 'Test neural reaction speed in a 30-second precision burst. Targets shrink and accelerate as your streak climbs.',
    tags: ['reflex', 'aim', 'reaction', 'speed', 'ai'],
    keywords: ['aim trainer', 'clicker', 'precision', 'fast', 'flick', 'timer'],
    accent: '#10b981',
    secondary: '#00f0ff',
    artSvg: `
      <svg viewBox="0 0 400 250" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="400" height="250" fill="#070b1c"/>
        <circle cx="200" cy="125" r="88" fill="none" stroke="#1b2c52" stroke-width="2"/>
        <circle cx="200" cy="125" r="56" fill="none" stroke="#253b6e" stroke-width="2"/>
        <circle cx="200" cy="125" r="24" fill="#00f0ff" fill-opacity="0.25" stroke="#00f0ff" stroke-width="3"/>
        <circle cx="200" cy="125" r="8" fill="#ffffff"/>
        <circle cx="110" cy="76" r="14" fill="#10b981" fill-opacity="0.3" stroke="#10b981" stroke-width="2.5"/>
        <circle cx="298" cy="166" r="18" fill="#ff2e93" fill-opacity="0.25" stroke="#ff2e93" stroke-width="2.5"/>
      </svg>`
  }
];

export function getGameById(id) {
  return GAMES.find((game) => game.id === id) || null;
}
