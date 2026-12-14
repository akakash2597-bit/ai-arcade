/**
 * Typing Speed Test — Live WPM & Accuracy Sprint
 */

import { shuffleArray } from './shared/engine.js';

const WORDS = [
  'cyber', 'neural', 'arcade', 'vector', 'quantum', 'matrix', 'pulse', 'laser',
  'matrix', 'shader', 'pixel', 'binary', 'orbit', 'signal', 'drift', 'turbo',
  'fusion', 'engine', 'reflex', 'syntax', 'module', 'stream', 'beacon', 'photon'
];

export function mountTypingSpeed(container, api) {
  let promptText = '';
  let startedAt = 0;
  let timeLeft = 45;
  let timerId = null;
  let finished = false;

  container.innerHTML = `
    <div class="stage-hud" aria-live="polite">
      <span class="hud-pill">Time: <strong id="ty-time">45s</strong></span>
      <span class="hud-pill">WPM: <strong id="ty-wpm">0</strong></span>
      <span class="hud-pill">Accuracy: <strong id="ty-acc">100%</strong></span>
    </div>
    <div class="typing-box glass">
      <div class="typing-prompt" id="ty-prompt" aria-label="Text to type"></div>
      <label class="sr-only" for="ty-input">Type the text above</label>
      <input id="ty-input" class="glass-input" type="text" placeholder="Start typing here..." autocomplete="off" autocapitalize="off" spellcheck="false">
    </div>
    <button type="button" class="mode-chip" id="ty-reset">↻ New Sprint</button>
  `;

  const promptEl = container.querySelector('#ty-prompt');
  const inputEl = container.querySelector('#ty-input');
  const timeEl = container.querySelector('#ty-time');
  const wpmEl = container.querySelector('#ty-wpm');
  const accEl = container.querySelector('#ty-acc');

  function renderPrompt(typed) {
    let html = '';
    for (let i = 0; i < promptText.length; i++) {
      const ch = promptText[i];
      let cls = 'typing-char';
      if (i < typed.length) {
        cls += typed[i] === ch ? ' is-correct' : ' is-wrong';
      } else if (i === typed.length) {
        cls += ' is-current';
      }
      html += `<span class="${cls}">${ch === ' ' ? '&nbsp;' : ch}</span>`;
    }
    promptEl.innerHTML = html;
  }

  function updateMetrics(typed) {
    if (!startedAt && typed.length > 0) {
      startedAt = performance.now();
    }
    let correct = 0;
    for (let i = 0; i < typed.length; i++) {
      if (typed[i] === promptText[i]) correct += 1;
    }
    const accuracy = typed.length > 0 ? Math.round((correct / typed.length) * 100) : 100;
    const elapsedMin = startedAt ? Math.max(0.05, (performance.now() - startedAt) / 60000) : 0.05;
    const wpm = startedAt ? Math.round((correct / 5) / elapsedMin) : 0;

    wpmEl.textContent = String(wpm);
    accEl.textContent = `${accuracy}%`;
    const score = Math.round(wpm * (accuracy / 100) * 5);
    api.setScore(score);
  }

  function setup() {
    clearInterval(timerId);
    promptText = shuffleArray(WORDS).slice(0, 18).join(' ');
    startedAt = 0;
    timeLeft = 45;
    finished = false;
    inputEl.value = '';
    inputEl.disabled = false;
    timeEl.textContent = '45s';
    wpmEl.textContent = '0';
    accEl.textContent = '100%';
    api.setScore(0);
    renderPrompt('');

    timerId = setInterval(() => {
      if (!startedAt || finished || api.isPaused?.()) return;
      timeLeft -= 1;
      timeEl.textContent = `${Math.max(0, timeLeft)}s`;
      if (timeLeft <= 0) {
        finished = true;
        inputEl.disabled = true;
        api.sound.win();
      }
    }, 1000);
  }

  inputEl.addEventListener('input', () => {
    if (finished || api.isPaused?.()) return;
    const val = inputEl.value;
    renderPrompt(val);
    updateMetrics(val);
    if (val.length >= promptText.length) {
      finished = true;
      inputEl.disabled = true;
      api.sound.win();
    }
  });

  container.querySelector('#ty-reset').addEventListener('click', () => {
    api.sound.click();
    setup();
    inputEl.focus();
  });

  setup();
  return {
    destroy() {
      clearInterval(timerId);
    }
  };
}
