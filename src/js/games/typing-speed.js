/**
 * Typing Speed Test — Multi-Line Word Wrapping, Word/Char Highlight,
 * Error Tracking, Clean Completion & Victory Summary
 */

import { shuffleArray } from './shared/engine.js';

const WORDS = [
  'cyber', 'neural', 'arcade', 'vector', 'quantum', 'matrix', 'pulse', 'laser',
  'shader', 'pixel', 'binary', 'orbit', 'signal', 'drift', 'turbo', 'fusion',
  'engine', 'reflex', 'syntax', 'module', 'stream', 'beacon', 'photon', 'cipher'
];

export function mountTypingSpeed(container, api) {
  const DURATION = { Easy: 60, Normal: 45, Hard: 35 }[api.getDifficulty?.()] || 45;
  let wordsList = [];
  let promptText = '';
  let startedAt = 0;
  let elapsedSec = 0;
  let timeLeft = DURATION;
  let errors = 0;
  let timerId = null;
  let finished = false;
  let lastInputLen = 0;

  container.innerHTML = `
    <div class="stage-hud" aria-live="polite">
      <span class="hud-pill">Time: <strong id="ty-time">${DURATION}s</strong></span>
      <span class="hud-pill">WPM: <strong id="ty-wpm">0</strong></span>
      <span class="hud-pill">Accuracy: <strong id="ty-acc">100%</strong></span>
      <span class="hud-pill">Errors: <strong id="ty-err">0</strong></span>
    </div>
    <div class="typing-box glass">
      <div class="typing-prompt" id="ty-prompt" aria-label="Text to type"></div>
      <label class="sr-only" for="ty-input">Type the text above</label>
      <input
        id="ty-input"
        class="glass-input"
        type="text"
        placeholder="Start typing here..."
        autocomplete="off"
        autocorrect="off"
        autocapitalize="off"
        spellcheck="false"
      >
    </div>
    <button type="button" class="mode-chip" id="ty-reset">↻ New Sprint</button>
  `;

  const promptEl = container.querySelector('#ty-prompt');
  const inputEl = container.querySelector('#ty-input');
  const timeEl = container.querySelector('#ty-time');
  const wpmEl = container.querySelector('#ty-wpm');
  const accEl = container.querySelector('#ty-acc');
  const errEl = container.querySelector('#ty-err');

  function renderPrompt(typed) {
    let charOffset = 0;
    const htmlParts = [];

    wordsList.forEach((word, wIdx) => {
      const wordStart = charOffset;
      const wordEnd = wordStart + word.length;
      const isCurrentWord = typed.length >= wordStart && typed.length <= wordEnd;

      let wordHtml = `<span class="typing-word ${isCurrentWord ? 'is-current-word' : ''}" data-word-idx="${wIdx}">`;
      for (let i = 0; i < word.length; i++) {
        const globalIdx = wordStart + i;
        const ch = word[i];
        let cls = 'typing-char';
        if (globalIdx < typed.length) {
          cls += typed[globalIdx] === ch ? ' is-correct' : ' is-wrong';
        } else if (globalIdx === typed.length) {
          cls += ' is-current';
        }
        wordHtml += `<span class="${cls}">${ch}</span>`;
      }
      wordHtml += '</span>';
      htmlParts.push(wordHtml);

      // Render breakable space separator between words so natural wrapping works cleanly
      if (wIdx < wordsList.length - 1) {
        const spaceIdx = wordEnd;
        let spaceCls = 'typing-char typing-space';
        if (spaceIdx < typed.length) {
          spaceCls += typed[spaceIdx] === ' ' ? ' is-correct' : ' is-wrong';
        } else if (spaceIdx === typed.length) {
          spaceCls += ' is-current';
        }
        htmlParts.push(`<span class="${spaceCls}"> </span>`);
      }

      charOffset = wordEnd + 1;
    });

    promptEl.innerHTML = htmlParts.join('');
    const activeWordEl = promptEl.querySelector('.is-current-word');
    activeWordEl?.scrollIntoView({ block: 'nearest' });
  }

  function computeMetrics(typed) {
    let correct = 0;
    for (let i = 0; i < typed.length && i < promptText.length; i++) {
      if (typed[i] === promptText[i]) correct += 1;
    }
    const totalAttempted = correct + errors;
    const accuracy = totalAttempted > 0 ? Math.round((correct / totalAttempted) * 100) : 100;
    const elapsedMin = startedAt ? Math.max(0.05, elapsedSec / 60) : 0.05;
    const wpm = startedAt ? Math.round((correct / 5) / elapsedMin) : 0;
    const score = Math.max(0, Math.round(wpm * (accuracy / 100) * 5));
    return { correct, accuracy, wpm, score };
  }

  function finishSprint(completedAll) {
    if (finished) return;
    finished = true;
    clearInterval(timerId);
    inputEl.disabled = true;

    const typedText = inputEl.value.trim();
    const wordsTyped = typedText ? typedText.split(/\s+/).length : 0;
    const { accuracy, wpm, score } = computeMetrics(inputEl.value);
    api.setScore(score);
    api.sound.win();

    api.completeGame?.({
      outcome: completedAll ? 'victory' : 'complete',
      title: completedAll ? 'Sprint Complete!' : 'Time Up!',
      subtitle: `${wpm} WPM at ${accuracy}% accuracy with ${errors} ${errors === 1 ? 'error' : 'errors'}.`,
      score,
      stats: [
        { label: 'WPM', value: wpm },
        { label: 'Accuracy', value: `${accuracy}%` },
        { label: 'Errors', value: errors },
        { label: 'Words', value: `${wordsTyped}/${wordsList.length}` }
      ]
    });
  }

  function setup({ resetClock = false } = {}) {
    clearInterval(timerId);
    wordsList = shuffleArray(WORDS).slice(0, 20);
    promptText = wordsList.join(' ');
    startedAt = 0;
    elapsedSec = 0;
    timeLeft = DURATION;
    errors = 0;
    finished = false;
    lastInputLen = 0;
    inputEl.value = '';
    inputEl.disabled = false;
    timeEl.textContent = `${DURATION}s`;
    wpmEl.textContent = '0';
    accEl.textContent = '100%';
    errEl.textContent = '0';
    if (resetClock) api.resetTimer?.();
    api.setScore(0);
    renderPrompt('');

    timerId = setInterval(() => {
      if (!startedAt || finished || api.isPaused?.()) return;
      elapsedSec += 1;
      timeLeft -= 1;
      timeEl.textContent = `${Math.max(0, timeLeft)}s`;
      const { accuracy, wpm, score } = computeMetrics(inputEl.value);
      wpmEl.textContent = String(wpm);
      accEl.textContent = `${accuracy}%`;
      api.setScore(score);
      if (timeLeft <= 0) {
        finishSprint(false);
      }
    }, 1000);
  }

  inputEl.addEventListener('input', () => {
    if (finished || api.isPaused?.()) return;
    const val = inputEl.value;
    if (!startedAt && val.length > 0) {
      startedAt = performance.now();
      elapsedSec = 0;
    }

    // Count newly typed wrong characters cleanly
    if (val.length > lastInputLen) {
      for (let i = lastInputLen; i < val.length && i < promptText.length; i++) {
        if (val[i] !== promptText[i]) {
          errors += 1;
          api.sound.hit();
        }
      }
    }
    lastInputLen = val.length;
    errEl.textContent = String(errors);

    renderPrompt(val);
    const { accuracy, wpm, score } = computeMetrics(val);
    wpmEl.textContent = String(wpm);
    accEl.textContent = `${accuracy}%`;
    api.setScore(score);

    if (val.length >= promptText.length) {
      finishSprint(true);
    }
  });

  container.querySelector('#ty-reset').addEventListener('click', () => {
    api.sound.click();
    setup({ resetClock: true });
    inputEl.focus();
  });

  setup({ resetClock: false });
  return {
    destroy() {
      clearInterval(timerId);
    }
  };
}
