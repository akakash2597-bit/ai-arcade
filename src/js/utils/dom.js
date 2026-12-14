/**
 * AI Arcade — DOM & Formatting Helpers
 */

export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatRelativeTime(timestamp) {
  const ts = Number(timestamp);
  if (!Number.isFinite(ts) || ts <= 0) return 'Just now';

  const now = Date.now();
  const diffSec = Math.max(0, Math.floor((now - ts) / 1000));
  if (diffSec < 60) return 'Just now';

  const mins = Math.floor(diffSec / 60);
  if (mins < 60) {
    return mins === 1 ? '1 minute ago' : `${mins} minutes ago`;
  }

  const hrs = Math.floor(mins / 60);
  if (hrs < 24) {
    // Check if timestamp crossed midnight into yesterday while < 24h?
    // Keep < 24h as hours unless calendar day differs by 1 and >= 12h, or simple standard thresholds:
    const nowDay = new Date(now);
    const tsDay = new Date(ts);
    const startOfToday = new Date(nowDay.getFullYear(), nowDay.getMonth(), nowDay.getDate()).getTime();
    const startOfTsDay = new Date(tsDay.getFullYear(), tsDay.getMonth(), tsDay.getDate()).getTime();
    const calDays = Math.round((startOfToday - startOfTsDay) / 86400000);
    if (calDays === 1 && hrs >= 12) return 'Yesterday';
    return hrs === 1 ? '1 hour ago' : `${hrs} hours ago`;
  }

  const nowDay = new Date(now);
  const tsDay = new Date(ts);
  const startOfToday = new Date(nowDay.getFullYear(), nowDay.getMonth(), nowDay.getDate()).getTime();
  const startOfTsDay = new Date(tsDay.getFullYear(), tsDay.getMonth(), tsDay.getDate()).getTime();
  const days = Math.max(1, Math.round((startOfToday - startOfTsDay) / 86400000));

  if (days === 1) return 'Yesterday';
  return `${days} days ago`;
}

export function formatCompactNumber(num) {
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  }
  return String(num);
}

export function formatDuration(seconds) {
  const total = Math.max(0, Math.floor(Number(seconds) || 0));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function showToast(message, { variant = 'default' } = {}) {
  const region = document.getElementById('toast-region');
  if (!region) return;
  const el = document.createElement('div');
  el.className = variant === 'achievement' ? 'toast toast--achievement' : 'toast';
  el.textContent = message;
  region.appendChild(el);
  setTimeout(() => {
    el.remove();
  }, 3400);
}

/**
 * Triggers a lightweight ripple wave inside `.btn-ripple` elements while respecting reduced-motion settings.
 */
export function triggerRipple(button, event) {
  if (!button) return;
  if (document.documentElement.getAttribute('data-animations') === 'reduced') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

  const rect = button.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  const x = (event?.clientX ? event.clientX - rect.left : rect.width / 2) - size / 2;
  const y = (event?.clientY ? event.clientY - rect.top : rect.height / 2) - size / 2;

  const wave = document.createElement('span');
  wave.className = 'btn-ripple-wave';
  wave.style.width = `${size}px`;
  wave.style.height = `${size}px`;
  wave.style.left = `${x}px`;
  wave.style.top = `${y}px`;
  button.appendChild(wave);
  wave.addEventListener('animationend', () => wave.remove(), { once: true });
}
