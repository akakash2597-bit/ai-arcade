/**
 * AI Arcade — Cached Search Index & Safe Text Highlighting
 * Precomputes normalized search fields once to eliminate per-keystroke allocations.
 */

import { escapeHtml } from './dom.js';

let cachedIndex = null;
let cachedSourceRef = null;

/**
 * Builds or returns the memoized lowercase search index for the game catalog.
 */
export function getSearchIndex(games) {
  if (cachedIndex && cachedSourceRef === games) {
    return cachedIndex;
  }

  cachedSourceRef = games;
  cachedIndex = games.map((game) => {
    const keywords = Array.isArray(game.keywords) ? game.keywords : [];
    const tags = Array.isArray(game.tags) ? game.tags : [];
    return {
      game,
      titleLower: game.title.toLowerCase(),
      categoryLower: game.category.toLowerCase(),
      tagsLower: tags.map((t) => t.toLowerCase()),
      keywordsLower: keywords.map((k) => k.toLowerCase()),
      descLower: game.description.toLowerCase(),
      aiLower: (game.aiBadge || '').toLowerCase()
    };
  });

  return cachedIndex;
}

/**
 * Searches games across title, category, tags, and keywords (case-insensitive, partial match).
 * Returns results sorted by match relevance.
 */
export function searchGamesIndex(games, rawQuery) {
  const normalized = String(rawQuery || '').trim().toLowerCase();
  if (!normalized) return [];

  const tokens = normalized.split(/\s+/).filter(Boolean);
  const index = getSearchIndex(games);
  const scored = [];

  for (const entry of index) {
    let totalScore = 0;
    let allTokensMatched = true;

    for (const token of tokens) {
      let tokenScore = 0;

      if (entry.titleLower === token) tokenScore += 120;
      else if (entry.titleLower.startsWith(token)) tokenScore += 90;
      else if (entry.titleLower.includes(token)) tokenScore += 65;

      if (entry.categoryLower.includes(token)) tokenScore += 40;
      if (entry.tagsLower.some((tag) => tag.includes(token))) tokenScore += 35;
      if (entry.keywordsLower.some((kw) => kw.includes(token))) tokenScore += 30;
      if (entry.aiLower.includes(token)) tokenScore += 22;
      if (entry.descLower.includes(token)) tokenScore += 12;

      if (tokenScore === 0) {
        allTokensMatched = false;
        break;
      }
      totalScore += tokenScore;
    }

    if (allTokensMatched) {
      scored.push({ game: entry.game, score: totalScore });
    }
  }

  scored.sort((a, b) => b.score - a.score || b.game.plays - a.game.plays);
  return scored.map((item) => item.game);
}

/**
 * Escapes HTML and highlights partial case-insensitive token matches with <mark>.
 */
export function highlightMatchedText(text, rawQuery) {
  const source = String(text || '');
  const tokens = String(rawQuery || '')
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);

  if (tokens.length === 0) {
    return escapeHtml(source);
  }

  const escapedRegexParts = tokens
    .sort((a, b) => b.length - a.length)
    .map((tok) => tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

  const pattern = new RegExp(`(${escapedRegexParts.join('|')})`, 'gi');
  let output = '';
  let lastIndex = 0;

  for (const match of source.matchAll(pattern)) {
    const idx = match.index ?? 0;
    if (idx > lastIndex) {
      output += escapeHtml(source.slice(lastIndex, idx));
    }
    output += `<mark class="search-highlight">${escapeHtml(match[0])}</mark>`;
    lastIndex = idx + match[0].length;
  }

  if (lastIndex < source.length) {
    output += escapeHtml(source.slice(lastIndex));
  }

  return output;
}
