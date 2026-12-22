// Photographs the game itself, and tries a look file in it, without touching a file of the game. Virgil, AD, 2026-12-22.
//
// It runs inside the game's own dev page, loaded from the stage's server. Nothing of the game is changed on disk:
// what it does lasts until the page is loaded again.
//
//   1. node tools/shot.js --serve                 the stage's server, on http://localhost:4610
//   2. in the browser pane, open the game with its test handles, at the size wanted (1280 by 720):
//        http://localhost:5180/?mute=1&drive=1&level=bitter-wells
//   3. run in that page:
//        const g = await import('http://localhost:4610/tools/game-page.js');
//        await g.shot('porch', [-7.9, 9, 0, 0]);     saves work/game/porch.png; the place is dev.place's x, z, yaw, pitch
//        g.sky('night');                             the same level under another time of day
//        await g.tone(true);                         out/look/tone.js with look.json's numbers; g.tone(false) puts three.js's own back
//
// Good places in Bitter Wells: the saloon's room [-11, 7, 45, 0]; under its porch [-7.9, 9, 0, 0]; the street
// [3.5, 14, 50, 2]. Yaw 0 looks north, 90 west.

const HOME = new URL('..', import.meta.url).href;
const dev = () => {
  if (!window.dev) throw new Error('no window.dev: open the game with ?drive=1');
  return window.dev;
};

/** The game's own copy of three.js (the very one the page runs on, so its shader text can be changed). */
export async function three() {
  const url = performance.getEntriesByType('resource').map((e) => e.name).find((n) => /\/deps\/three\.js(\?|$)/.test(n));
  if (!url) throw new Error('the page has not loaded three.js from the dev server');
  return import(/* @vite-ignore */ url);
}

/** Stands the player somewhere and saves what the game draws as work/game/<name>.png. */
export async function shot(name, place) {
  const d = dev();
  d.paused = true;
  d.god = true;
  d.view.resize();
  if (place) { d.place(...place); d.step(2); }
  d.frames(3);
  const c = d.view.renderer.domElement;
  const blob = await new Promise((ok) => c.toBlob(ok, 'image/png'));
  await fetch(`${HOME}save?file=work/game/${name}.png`, { method: 'POST', mode: 'no-cors', body: new Blob([await blob.arrayBuffer()]) });
  return `work/game/${name}.png ${c.width}x${c.height}`;
}

/** Another time of day on the same level: 'golden', 'dusk', 'night', 'noon'. */
export function sky(id) {
  dev().sky(id);
  dev().frames(3);
}

/** The studio's tone.js with the look file's numbers (or `darks` given here); tone(false) is three.js's own Neutral. */
export async function tone(on = true, darks = null) {
  const T = await three();
  const { installTone } = await import(`${HOME}out/look/tone.js`);
  const look = await (await fetch(`${HOME}out/look/look.json`)).json();
  const used = installTone(T, dev().view.renderer, on ? (darks ? { map: 'neutral', darks } : look.tone) : null);
  dev().frames(2);
  return used;
}
