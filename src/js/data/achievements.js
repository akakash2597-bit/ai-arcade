/**
 * AI Arcade — Unlockable Achievements & Daily Challenge Definitions
 */

export const ACHIEVEMENTS = [
  {
    id: 'first-launch',
    title: 'First Boot',
    icon: '🚀',
    description: 'Launch your first game in AI Arcade.',
    target: 1,
    measure: (ctx) => ctx.profile.totalGamesPlayed
  },
  {
    id: 'explorer',
    title: 'Arcade Explorer',
    icon: '🧭',
    description: 'Try 3 different games from the catalog.',
    target: 3,
    measure: (ctx) => ctx.uniqueGamesPlayed
  },
  {
    id: 'marathon-5',
    title: 'Quarter Cruncher',
    icon: '🕹️',
    description: 'Complete 5 total game sessions.',
    target: 5,
    measure: (ctx) => ctx.profile.totalGamesPlayed
  },
  {
    id: 'high-roller',
    title: 'Cyber High Roller',
    icon: '💎',
    description: 'Reach a high score of 100+ in any score-based game.',
    target: 100,
    measure: (ctx) => ctx.maxScore
  },
  {
    id: 'snake-ace',
    title: 'Neon Serpent',
    icon: '🐍',
    description: 'Score 50+ points in Neon Snake AI.',
    target: 50,
    measure: (ctx) => ctx.scores['neon-snake'] || 0
  },
  {
    id: 'pong-duelist',
    title: 'Neural Challenger',
    icon: '🤖',
    description: 'Score 50+ points in Cyber Pong: Neural Duel.',
    target: 50,
    measure: (ctx) => ctx.scores['cyber-pong'] || 0
  },
  {
    id: 'curator',
    title: 'Curator',
    icon: '❤️',
    description: 'Add 2 games to your Favorite Games list.',
    target: 2,
    measure: (ctx) => ctx.profile.favorites.length
  },
  {
    id: 'daily-hero',
    title: 'Daily Striker',
    icon: '🏆',
    description: 'Complete today’s Daily Challenge target.',
    target: 1,
    measure: (ctx) => (ctx.dailyCompleted ? 1 : 0)
  }
];

export function getTodaysChallenge(games) {
  const today = new Date().toISOString().slice(0, 10);
  const seed = today.split('-').reduce((acc, n) => acc + Number(n), 0);
  const pool = games.filter((g) => g.scoreUnit === 'pts');
  const game = pool[seed % pool.length] || games[0];
  const targetScore = game.id === 'memory-matrix' ? 300 : 80;
  return {
    date: today,
    gameId: game.id,
    gameTitle: game.title,
    targetScore
  };
}
