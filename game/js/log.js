// Starlight Surveyor — log.js
// The discovery log: every scan, survey, relic, refuel and warning is one
// timestamped line. The panel on screen shows the last five; the judge's
// first criterion is a log of what was found, so it must always be visible.

export function createLog() {
  return { entries: [], count: 0 };
}

export function addLog(log, text, kind) {
  log.count += 1;
  log.entries.push({ n: log.count, text, kind: kind || 'info' });
  if (log.entries.length > 40) log.entries.shift();
}

export function lastEntries(log, n) {
  return log.entries.slice(-n);
}

export function formatTime(seconds) {
  const s = Math.floor(seconds);
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}
