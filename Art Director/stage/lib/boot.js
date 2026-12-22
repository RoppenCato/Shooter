// What every page of the stage starts with: its errors go to the terminal, and it can save a canvas as a picture.
// Virgil, AD, 2026-12-22.

export function log(...parts) {
  const line = parts.map((p) => (typeof p === 'string' ? p : JSON.stringify(p))).join(' ');
  console.log(line);
  return fetch('/log', { method: 'POST', body: line }).catch(() => {});
}

window.addEventListener('error', (e) => { log('ERROR', e.message, (e.filename || '') + ':' + e.lineno); });
window.addEventListener('unhandledrejection', (e) => { log('REJECTED', String(e.reason && e.reason.stack ? e.reason.stack : e.reason)); });

/** Saves a canvas under work\ or out\ of the studio. `file` like "work/stills/1.png". */
export async function save(canvas, file, type = 'image/png', quality) {
  const blob = await new Promise((ok) => canvas.toBlob(ok, type, quality));
  await fetch('/save?file=' + encodeURIComponent(file), { method: 'POST', body: blob });
}

/** Tells tools\shot.js the page is finished, so it closes the browser. */
export function done() { return fetch('/done', { method: 'POST' }).catch(() => {}); }

/** The page's own settings from its address: ?time=golden&hand=2 gives { time: 'golden', hand: '2' }. */
export function query() { return Object.fromEntries(new URLSearchParams(location.search)); }

/** A random number maker that gives the same numbers every run for the same seed. */
export function rng(seed = 1) {
  let a = seed >>> 0;
  const f = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.range = (lo, hi) => lo + (hi - lo) * f();
  f.pick = (list) => list[Math.floor(f() * list.length)];
  f.sign = () => (f() < 0.5 ? -1 : 1);
  return f;
}
