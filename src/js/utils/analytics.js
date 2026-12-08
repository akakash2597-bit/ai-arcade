/**
 * AI Arcade — Lightweight First-Party Telemetry & Web Vitals Tracker
 * Stores local funnel metrics cleanly and exposes a pluggable flush hook for backend beacons.
 */

const TELEMETRY_KEY = 'ai_arcade_telemetry_v1';

function readTelemetry() {
  try {
    const raw = window.localStorage.getItem(TELEMETRY_KEY);
    return raw ? JSON.parse(raw) : { events: [], vitals: {} };
  } catch {
    return { events: [], vitals: {} };
  }
}

function writeTelemetry(data) {
  try {
    window.localStorage.setItem(TELEMETRY_KEY, JSON.stringify(data));
  } catch {
    // Ignore quota errors
  }
}

export function trackEvent(name, payload = {}) {
  const data = readTelemetry();
  data.events.unshift({
    name,
    payload,
    ts: Date.now()
  });
  data.events = data.events.slice(0, 100);
  writeTelemetry(data);
}

export function observeWebVitals() {
  if (typeof PerformanceObserver === 'undefined') return;
  try {
    const lcpObserver = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const last = entries[entries.length - 1];
      if (last) {
        const data = readTelemetry();
        data.vitals.lcpMs = Math.round(last.startTime);
        writeTelemetry(data);
      }
    });
    lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });
  } catch {
    // Unsupported metric in this browser
  }
}

export function getTelemetrySummary() {
  return readTelemetry();
}
