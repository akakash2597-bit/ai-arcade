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
  },
  ...buildExpandedCatalog()
];

function makeCoverSvg(bg1, bg2, accent, motifMarkup) {
  return `<svg viewBox="0 0 400 250" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="g_${accent.slice(1)}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient></defs><rect width="400" height="250" fill="url(#g_${accent.slice(1)})"/>${motifMarkup}</svg>`;
}

function buildExpandedCatalog() {
  return [
    {
      id: '2048',
      title: '2048',
      category: 'Puzzle',
      difficulty: 'Balanced',
      featured: true,
      isNew: true,
      trendingRank: 7,
      plays: 17300,
      rating: '4.9',
      aiBadge: 'Math Merge',
      scoreUnit: 'pts',
      controls: 'Arrow Keys / WASD / Swipe / D-Pad',
      description: 'Slide and merge matching neon number tiles on a 4x4 grid to reach the legendary 2048 tile.',
      tags: ['2048', 'puzzle', 'numbers', 'merge', 'retro'],
      keywords: ['tiles', 'math', 'sliding', 'logic', 'brain'],
      accent: '#00f0ff',
      secondary: '#8b5cf6',
      artSvg: makeCoverSvg('#071226', '#160d30', '#00f0ff', '<rect x="115" y="45" width="76" height="76" rx="12" fill="#00f0ff" fill-opacity="0.22" stroke="#00f0ff" stroke-width="3"/><rect x="209" y="45" width="76" height="76" rx="12" fill="#8b5cf6" fill-opacity="0.32" stroke="#8b5cf6" stroke-width="3"/><rect x="115" y="139" width="76" height="76" rx="12" fill="#ff2e93" fill-opacity="0.28" stroke="#ff2e93" stroke-width="3"/><rect x="209" y="139" width="76" height="76" rx="12" fill="#10b981" fill-opacity="0.32" stroke="#10b981" stroke-width="3"/><text x="247" y="186" text-anchor="middle" font-family="system-ui" font-size="24" font-weight="800" fill="#ffffff">2048</text>')
    },
    {
      id: 'sudoku',
      title: 'Sudoku',
      category: 'Puzzle',
      difficulty: 'Balanced',
      featured: false,
      isNew: true,
      trendingRank: 8,
      plays: 13800,
      rating: '4.8',
      aiBadge: 'Logic Solver',
      scoreUnit: 'pts',
      controls: 'Click cell + Digits 1–9 or On-Screen Pad',
      description: 'Solve randomized 9x9 cyber Sudoku grids with instant conflict detection and smart hints.',
      tags: ['sudoku', 'puzzle', 'numbers', 'logic', 'brain'],
      keywords: ['9x9', 'grid', 'daily', 'deduction', 'casual'],
      accent: '#00f0ff',
      secondary: '#10b981',
      artSvg: makeCoverSvg('#060c1f', '#101836', '#00f1ff', '<rect x="120" y="45" width="160" height="160" rx="10" fill="none" stroke="#00f0ff" stroke-width="3"/><path d="M173 45V205M227 45V205M120 98H280M120 152H280" stroke="#2c4482" stroke-width="2.5"/><text x="147" y="81" text-anchor="middle" font-family="system-ui" font-size="22" font-weight="800" fill="#ffffff">9</text><text x="253" y="185" text-anchor="middle" font-family="system-ui" font-size="22" font-weight="800" fill="#00f0ff">7</text>')
    },
    {
      id: 'minesweeper',
      title: 'Minesweeper',
      category: 'Puzzle',
      difficulty: 'Balanced',
      featured: false,
      isNew: true,
      trendingRank: 9,
      plays: 12900,
      rating: '4.8',
      aiBadge: 'Safe Start',
      scoreUnit: 'pts',
      controls: 'Tap to reveal • Right-click or Flag Mode to mark',
      description: 'Uncover safe cyber sectors using number clues and flag hidden mines before triggering a blast.',
      tags: ['minesweeper', 'puzzle', 'retro', 'logic'],
      keywords: ['mines', 'flags', 'classic', 'grid', 'deduction'],
      accent: '#ff2e93',
      secondary: '#00f0ff',
      artSvg: makeCoverSvg('#080d22', '#1b0d28', '#ff2e93', '<g stroke="#283a6e" stroke-width="2" fill="#10183a"><rect x="115" y="45" width="52" height="52" rx="6"/><rect x="174" y="45" width="52" height="52" rx="6"/><rect x="233" y="45" width="52" height="52" rx="6"/><rect x="115" y="104" width="52" height="52" rx="6"/><rect x="174" y="104" width="52" height="52" rx="6" fill="#ff2e93" fill-opacity="0.25"/><rect x="233" y="104" width="52" height="52" rx="6"/></g><circle cx="200" cy="130" r="14" fill="#ff2e93"/>')
    },
    {
      id: 'flappy-bird',
      title: 'Flappy Bird',
      category: 'Arcade',
      difficulty: 'Hardcore',
      featured: false,
      isNew: true,
      trendingRank: 10,
      plays: 16200,
      rating: '4.7',
      aiBadge: 'Pipe Runner',
      scoreUnit: 'pts',
      controls: 'Tap / Click / Space / Up Arrow to Flap',
      description: 'Thread a cyber drone through tight neon energy gates with crisp one-tap gravity physics.',
      tags: ['flappy', 'arcade', 'retro', 'reflex'],
      keywords: ['bird', 'fly', 'pipes', 'one tap', 'endless'],
      accent: '#10b981',
      secondary: '#00f0ff',
      artSvg: makeCoverSvg('#050a1a', '#0a1f2c', '#10b981', '<rect x="235" y="0" width="44" height="92" fill="#10b981"/><rect x="235" y="172" width="44" height="78" fill="#10b981"/><circle cx="140" cy="126" r="20" fill="#00f0ff"/><circle cx="148" cy="120" r="5" fill="#ffffff"/>')
    },
    {
      id: 'breakout',
      title: 'Breakout',
      category: 'Arcade',
      difficulty: 'Balanced',
      featured: false,
      isNew: true,
      trendingRank: 11,
      plays: 13400,
      rating: '4.8',
      aiBadge: 'Spin Physics',
      scoreUnit: 'pts',
      controls: 'Mouse / Touch drag or Arrow Keys / A / D',
      description: 'Smash layered neon brick walls with angled paddle rebounds and particle shatter combos.',
      tags: ['breakout', 'arcade', 'retro', 'paddle'],
      keywords: ['bricks', 'arkanoid', 'ball', 'classic', 'blocks'],
      accent: '#8b5cf6',
      secondary: '#ff2e93',
      artSvg: makeCoverSvg('#070b1e', '#170d2e', '#8b5cf6', '<rect x="60" y="44" width="62" height="18" rx="4" fill="#ff2e93"/><rect x="130" y="44" width="62" height="18" rx="4" fill="#8b5cf6"/><rect x="200" y="44" width="62" height="18" rx="4" fill="#00f0ff"/><rect x="270" y="44" width="62" height="18" rx="4" fill="#10b981"/><rect x="145" y="205" width="110" height="14" rx="7" fill="#00f0ff"/><circle cx="200" cy="138" r="10" fill="#ffffff"/>')
    },
    {
      id: 'tetris',
      title: 'Tetris',
      category: 'Arcade',
      difficulty: 'Balanced',
      featured: true,
      isNew: true,
      trendingRank: 12,
      plays: 19100,
      rating: '4.9',
      aiBadge: 'Ghost Drop',
      scoreUnit: 'pts',
      controls: 'Arrows / WASD / Swipe / D-Pad • Space: Drop',
      description: 'Rotate and stack falling cyber tetrominoes with ghost drop preview, wall kicks, and line combos.',
      tags: ['tetris', 'arcade', 'puzzle', 'retro'],
      keywords: ['blocks', 'tetromino', 'stack', 'lines', 'classic'],
      accent: '#00f0ff',
      secondary: '#f59e0b',
      artSvg: makeCoverSvg('#06091b', '#131033', '#00f2ff', '<g stroke="#050814" stroke-width="2"><rect x="150" y="70" width="28" height="28" fill="#00f0ff"/><rect x="178" y="70" width="28" height="28" fill="#00f0ff"/><rect x="206" y="70" width="28" height="28" fill="#00f0ff"/><rect x="178" y="98" width="28" height="28" fill="#00f0ff"/><rect x="122" y="154" width="28" height="28" fill="#ff2e93"/><rect x="150" y="154" width="28" height="28" fill="#ff2e93"/><rect x="150" y="126" width="28" height="28" fill="#ff2e93"/><rect x="178" y="126" width="28" height="28" fill="#ff2e93"/></g>')
    },
    {
      id: 'space-invaders',
      title: 'Space Invaders',
      category: 'Arcade',
      difficulty: 'Hardcore',
      featured: false,
      isNew: true,
      trendingRank: 13,
      plays: 12600,
      rating: '4.8',
      aiBadge: 'Wave Swarm',
      scoreUnit: 'pts',
      controls: 'Mouse / Touch / Arrow Keys / A / D',
      description: 'Defend Earth from descending alien formations across escalating neon invader waves.',
      tags: ['space', 'shooter', 'arcade', 'retro'],
      keywords: ['invaders', 'aliens', 'laser', 'galaga', 'classic'],
      accent: '#ff2e93',
      secondary: '#10b981',
      artSvg: makeCoverSvg('#050814', '#160c29', '#ff2f93', '<rect x="112" y="55" width="38" height="26" rx="5" fill="#ff2e93"/><rect x="181" y="55" width="38" height="26" rx="5" fill="#8b5cf6"/><rect x="250" y="55" width="38" height="26" rx="5" fill="#00f0ff"/><polygon points="200,175 224,215 176,215" fill="#00f0ff"/>')
    },
    {
      id: 'connect-four',
      title: 'Connect Four',
      category: 'Strategy',
      difficulty: 'Balanced',
      featured: false,
      isNew: true,
      trendingRank: 14,
      plays: 11200,
      rating: '4.7',
      aiBadge: 'Tactical AI',
      scoreUnit: 'wins',
      controls: 'Tap or click any column to drop a disc',
      description: 'Outthink a tactical AI opponent on a 7x6 neon grid by linking four glowing discs in a line.',
      tags: ['connect four', 'strategy', 'board', 'ai'],
      keywords: ['4 in a row', 'discs', 'tabletop', 'duel', 'logic'],
      accent: '#00f0ff',
      secondary: '#ff2e93',
      artSvg: makeCoverSvg('#070d24', '#0e173a', '#00f3ff', '<circle cx="135" cy="165" r="18" fill="#00f0ff"/><circle cx="178" cy="165" r="18" fill="#00f0ff"/><circle cx="221" cy="165" r="18" fill="#00f0ff"/><circle cx="264" cy="165" r="18" fill="#00f0ff"/><circle cx="178" cy="120" r="18" fill="#ff2e93"/><circle cx="221" cy="120" r="18" fill="#ff2e93"/>')
    },
    {
      id: 'checkers',
      title: 'Checkers',
      category: 'Strategy',
      difficulty: 'Balanced',
      featured: false,
      isNew: true,
      trendingRank: 15,
      plays: 9800,
      rating: '4.7',
      aiBadge: 'Capture AI',
      scoreUnit: 'pts',
      controls: 'Tap piece to highlight moves, tap square to jump',
      description: 'Play 8x8 cyber Checkers with forced captures, multi-jumps, and King promotions against AI.',
      tags: ['checkers', 'strategy', 'board', 'ai'],
      keywords: ['draughts', 'kings', 'chessboard', 'tabletop', 'classic'],
      accent: '#00f0ff',
      secondary: '#ff2e93',
      artSvg: makeCoverSvg('#070b1f', '#13193b', '#00f4ff', '<rect x="115" y="45" width="85" height="85" fill="#15204a"/><rect x="200" y="130" width="85" height="85" fill="#15204a"/><circle cx="157" cy="87" r="24" fill="#ff2e93"/><circle cx="242" cy="172" r="24" fill="#00f0ff"/>')
    },
    {
      id: 'reaction-test',
      title: 'Reaction Test',
      category: 'Reflex',
      difficulty: 'Casual',
      featured: false,
      isNew: true,
      trendingRank: 16,
      plays: 14800,
      rating: '4.8',
      aiBadge: '5-Round Lab',
      scoreUnit: 'pts',
      controls: 'Tap or click immediately when pad flashes GREEN',
      description: 'Benchmark your pure human reaction speed in milliseconds across a 5-round reflex test.',
      tags: ['reaction', 'reflex', 'speed', 'aim'],
      keywords: ['milliseconds', 'benchmark', 'click test', 'green', 'fast'],
      accent: '#10b981',
      secondary: '#00f0ff',
      artSvg: makeCoverSvg('#051412', '#091f28', '#10b981', '<circle cx="200" cy="125" r="64" fill="#10b981" fill-opacity="0.22" stroke="#10b981" stroke-width="4"/><text x="200" y="133" text-anchor="middle" font-family="system-ui" font-size="24" font-weight="800" fill="#ffffff">195ms</text>')
    },
    {
      id: 'typing-speed',
      title: 'Typing Speed Test',
      category: 'Reflex',
      difficulty: 'Balanced',
      featured: false,
      isNew: true,
      trendingRank: 17,
      plays: 11400,
      rating: '4.8',
      aiBadge: 'WPM Tracker',
      scoreUnit: 'pts',
      controls: 'Type the cyber word stream as fast and accurately as possible',
      description: 'Race a 45-second cyber word stream with live WPM, accuracy percentage, and character highlighting.',
      tags: ['typing', 'speed', 'reflex', 'words'],
      keywords: ['wpm', 'keyboard', 'accuracy', 'sprint', 'trainer'],
      accent: '#00f0ff',
      secondary: '#8b5cf6',
      artSvg: makeCoverSvg('#060b1f', '#151034', '#00f5ff', '<rect x="70" y="80" width="260" height="90" rx="14" fill="#0c1535" stroke="#00f0ff" stroke-width="2.5"/><text x="200" y="133" text-anchor="middle" font-family="monospace" font-size="26" font-weight="800" fill="#00f0ff">92 WPM_</text>')
    },
    {
      id: 'bubble-shooter',
      title: 'Bubble Shooter',
      category: 'Arcade',
      difficulty: 'Casual',
      featured: false,
      isNew: true,
      trendingRank: 18,
      plays: 13100,
      rating: '4.8',
      aiBadge: 'Cluster Pop',
      scoreUnit: 'pts',
      controls: 'Aim with mouse or touch, tap to fire orb',
      description: 'Bank glowing neon orbs off arena walls to pop clusters of 3+ matching bubbles.',
      tags: ['bubble', 'shooter', 'arcade', 'puzzle'],
      keywords: ['orbs', 'match 3', 'aim', 'pop', 'casual'],
      accent: '#ff2e93',
      secondary: '#00f0ff',
      artSvg: makeCoverSvg('#070b20', '#1b0f2f', '#ff3093', '<circle cx="145" cy="70" r="24" fill="#00f0ff"/><circle cx="195" cy="70" r="24" fill="#ff2e93"/><circle cx="245" cy="70" r="24" fill="#8b5cf6"/><circle cx="170" cy="112" r="24" fill="#ff2e93"/><circle cx="220" cy="112" r="24" fill="#10b981"/><circle cx="200" cy="198" r="18" fill="#ff2e93"/>')
    },
    {
      id: 'color-sort',
      title: 'Color Sort',
      category: 'Puzzle',
      difficulty: 'Casual',
      featured: false,
      isNew: true,
      trendingRank: 19,
      plays: 10900,
      rating: '4.8',
      aiBadge: 'Tube Puzzle',
      scoreUnit: 'pts',
      controls: 'Tap source tube, then tap matching or empty tube',
      description: 'Sort layered neon liquids into matching glass tubes with undo support and multi-level progression.',
      tags: ['color sort', 'puzzle', 'logic', 'casual'],
      keywords: ['tubes', 'water sort', 'relaxing', 'brain', 'levels'],
      accent: '#8b5cf6',
      secondary: '#10b981',
      artSvg: makeCoverSvg('#070b1e', '#121536', '#8b5df6', '<rect x="118" y="55" width="38" height="135" rx="12" fill="none" stroke="#ffffff" stroke-opacity="0.35" stroke-width="3"/><rect x="124" y="135" width="26" height="45" rx="6" fill="#00f0ff"/><rect x="181" y="55" width="38" height="135" rx="12" fill="none" stroke="#ffffff" stroke-opacity="0.35" stroke-width="3"/><rect x="187" y="135" width="26" height="45" rx="6" fill="#ff2e93"/><rect x="244" y="55" width="38" height="135" rx="12" fill="none" stroke="#ffffff" stroke-opacity="0.35" stroke-width="3"/><rect x="250" y="135" width="26" height="45" rx="6" fill="#10b981"/>')
    },
    {
      id: 'simon-says',
      title: 'Simon Says',
      category: 'Reflex',
      difficulty: 'Balanced',
      featured: false,
      isNew: true,
      trendingRank: 20,
      plays: 9400,
      rating: '4.7',
      aiBadge: 'Audio Synth',
      scoreUnit: 'pts',
      controls: 'Tap glowing synth pads or press keys 1–4',
      description: 'Memorize and repeat escalating Web Audio synth light sequences across four neon quadrants.',
      tags: ['simon says', 'memory', 'reflex', 'retro'],
      keywords: ['sequence', 'pattern', 'sound', 'audio', 'classic'],
      accent: '#00f0ff',
      secondary: '#ff2e93',
      artSvg: makeCoverSvg('#060a1c', '#150e2b', '#00f6ff', '<rect x="125" y="50" width="70" height="70" rx="14" fill="#00f0ff"/><rect x="205" y="50" width="70" height="70" rx="14" fill="#ff2e93"/><rect x="125" y="130" width="70" height="70" rx="14" fill="#8b5cf6"/><rect x="205" y="130" width="70" height="70" rx="14" fill="#10b981"/>')
    },
    {
      id: 'memory-match',
      title: 'Memory Match',
      category: 'Puzzle',
      difficulty: 'Balanced',
      featured: false,
      isNew: true,
      trendingRank: 21,
      plays: 10200,
      rating: '4.8',
      aiBadge: 'Timed Rush',
      scoreUnit: 'pts',
      controls: 'Tap or click cards to clear stages before timer hits 0',
      description: 'Race the countdown clock across escalating Memory Match stages with +18s time bonuses per clear.',
      tags: ['memory', 'puzzle', 'cards', 'match'],
      keywords: ['pairs', 'rush', 'flip', 'timer', 'brain'],
      accent: '#8b5cf6',
      secondary: '#00f0ff',
      artSvg: makeCoverSvg('#080c22', '#171036', '#8b5ef6', '<rect x="115" y="55" width="74" height="100" rx="12" fill="#10253a" stroke="#00f0ff" stroke-width="3"/><rect x="211" y="55" width="74" height="100" rx="12" fill="#23123c" stroke="#ff2e93" stroke-width="3"/><text x="152" y="116" text-anchor="middle" font-size="34">💎</text><text x="248" y="116" text-anchor="middle" font-size="34">💎</text>')
    },
    {
      id: 'stack-tower',
      title: 'Stack Tower',
      category: 'Arcade',
      difficulty: 'Casual',
      featured: false,
      isNew: true,
      trendingRank: 22,
      plays: 13700,
      rating: '4.8',
      aiBadge: 'Precision Timing',
      scoreUnit: 'pts',
      controls: 'Tap / Click / Space to drop sliding block',
      description: 'Drop sliding neon slabs with razor precision to build a towering skyscraper and chain perfect streaks.',
      tags: ['stack', 'tower', 'arcade', 'reflex'],
      keywords: ['one tap', 'timing', 'blocks', 'casual', 'endless'],
      accent: '#00f0ff',
      secondary: '#10b981',
      artSvg: makeCoverSvg('#06091b', '#0d1b30', '#00f7ff', '<rect x="120" y="175" width="160" height="24" rx="4" fill="#10b981"/><rect x="132" y="147" width="136" height="24" rx="4" fill="#00f0ff"/><rect x="144" y="119" width="112" height="24" rx="4" fill="#8b5cf6"/><rect x="156" y="91" width="88" height="24" rx="4" fill="#ff2e93"/>')
    },
    {
      id: 'number-merge',
      title: 'Number Merge',
      category: 'Puzzle',
      difficulty: 'Casual',
      featured: false,
      isNew: true,
      trendingRank: 23,
      plays: 9700,
      rating: '4.7',
      aiBadge: 'Chain Grid',
      scoreUnit: 'pts',
      controls: 'Tap any connected group of 2+ matching numbers',
      description: 'Tap matching adjacent number clusters to merge them into higher values as tiles cascade down.',
      tags: ['number merge', 'puzzle', 'numbers', 'match'],
      keywords: ['chain', 'math', 'cascade', 'blocks', 'casual'],
      accent: '#10b981',
      secondary: '#8b5cf6',
      artSvg: makeCoverSvg('#060b1d', '#0d1e2b', '#10b982', '<rect x="120" y="60" width="72" height="72" rx="12" fill="#00f0ff" fill-opacity="0.22" stroke="#00f0ff" stroke-width="2.5"/><rect x="208" y="60" width="72" height="72" rx="12" fill="#10b981" fill-opacity="0.26" stroke="#10b981" stroke-width="2.5"/><text x="156" y="106" text-anchor="middle" font-family="system-ui" font-size="28" font-weight="800" fill="#ffffff">4</text><text x="244" y="106" text-anchor="middle" font-family="system-ui" font-size="28" font-weight="800" fill="#10b981">5</text>')
    },
    {
      id: 'reversi',
      title: 'Reversi',
      category: 'Strategy',
      difficulty: 'Hardcore',
      featured: false,
      isNew: true,
      trendingRank: 24,
      plays: 8900,
      rating: '4.8',
      aiBadge: 'Positional AI',
      scoreUnit: 'pts',
      controls: 'Tap any highlighted square to flank AI discs',
      description: 'Outflank a corner-seeking positional AI in classic 8x8 Reversi / Othello strategy.',
      tags: ['reversi', 'strategy', 'board', 'ai'],
      keywords: ['othello', 'flip', 'discs', 'corners', 'tabletop'],
      accent: '#00f0ff',
      secondary: '#ff2e93',
      artSvg: makeCoverSvg('#060c1f', '#12183a', '#00f8ff', '<rect x="115" y="45" width="170" height="170" rx="10" fill="#0c1535" stroke="#2d4486" stroke-width="2"/><circle cx="170" cy="100" r="22" fill="#00f0ff"/><circle cx="230" cy="100" r="22" fill="#ff2e93"/><circle cx="170" cy="160" r="22" fill="#ff2e93"/><circle cx="230" cy="160" r="22" fill="#00f0ff"/>')
    },
    {
      id: 'sliding-puzzle',
      title: 'Sliding Puzzle',
      category: 'Puzzle',
      difficulty: 'Balanced',
      featured: false,
      isNew: true,
      trendingRank: 25,
      plays: 9200,
      rating: '4.7',
      aiBadge: '15-Puzzle',
      scoreUnit: 'pts',
      controls: 'Tap adjacent tiles, swipe, or use Arrow Keys',
      description: 'Solve guaranteed-solvable 4x4 15-puzzles in minimum moves for peak efficiency scores.',
      tags: ['sliding puzzle', 'puzzle', 'numbers', 'retro'],
      keywords: ['15 puzzle', 'tiles', 'logic', 'brain', 'classic'],
      accent: '#00f0ff',
      secondary: '#10b981',
      artSvg: makeCoverSvg('#070b1e', '#111b3b', '#00f9ff', '<g fill="#0e1b3d" stroke="#00f0ff" stroke-width="2"><rect x="120" y="50" width="50" height="50" rx="8"/><rect x="176" y="50" width="50" height="50" rx="8"/><rect x="232" y="50" width="50" height="50" rx="8"/><rect x="120" y="106" width="50" height="50" rx="8"/></g><text x="145" y="83" text-anchor="middle" font-family="system-ui" font-size="22" font-weight="800" fill="#ffffff">1</text><text x="201" y="83" text-anchor="middle" font-family="system-ui" font-size="22" font-weight="800" fill="#ffffff">2</text><text x="257" y="83" text-anchor="middle" font-family="system-ui" font-size="22" font-weight="800" fill="#00f0ff">3</text>')
    }
  ];
}

export function getGameById(id) {
  return GAMES.find((game) => game.id === id) || null;
}
