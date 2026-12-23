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
  if (place) { d.place(...place); d.step(2); d.paused = false; d.frames(40); d.paused = true; d.place(...place); } // time runs a moment, so the light settles on the gun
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

/**
 * Puts the things of out/things (crates, barrels, chairs, carts, bottles, glasses, window glass) into the running game in
 * place of what it draws, under the game's own light. Call it with the things standing still: what is seen is where they
 * stood when it was called. `level` things only; the marks and the broken pieces are the game's own still.
 */
export async function things() {
  const T = await three(), d = dev(), names = performance.getEntriesByType('resource').map((e) => e.name);
  const { GLTFLoader } = await import(/* @vite-ignore */ names.find((n) => /GLTFLoader/.test(n)));
  const { glassy } = await import(`${HOME}stage/lib/glass.js`), data = await (await fetch(`${HOME}out/things/things.json?${Date.now()}`)).json();
  const glb = await new GLTFLoader().parseAsync(await (await fetch(`${HOME}out/things/things.glb?${Date.now()}`)).arrayBuffer(), '');
  const geo = {}, map = {}; glb.scene.traverse((o) => { if (o.isMesh) { geo[o.name] = o.geometry; map[o.material.name] = o.material.map; } });
  let group = null; d.view.scene.traverse((o) => { if (o.name === 'things' && o.isGroup && !o.userData.studio) group = o; });
  d.view.scene.getObjectByName('studio')?.removeFromParent();
  const out = new T.Group(); out.name = 'studio'; const count = {}, m = new T.Matrix4(), m2 = new T.Matrix4(), q = new T.Matrix4(), seen = new Set();
  const paint = (from, name) => { const mat = from.clone(); mat.map = map[name]; mat.color.set('#fff'); const own = from.onBeforeCompile; mat.onBeforeCompile = (s, r) => { own.call(mat, s, r); if (name === 'glass') glassy(s, data.glassLight); }; mat.customProgramCacheKey = () => `studio-${name}`; return mat; };
  const add = (g0, mat, src, list, tint, local) => { const g = g0.clone(), sky = new Float32Array(list.length).fill(1), from = src.geometry.attributes.skyVis; list.forEach((i, n) => { sky[n] = from ? from.getX(i) : 1; }); g.setAttribute('skyVis', new T.InstancedBufferAttribute(sky, 1)); const im = new T.InstancedMesh(g, mat, list.length); list.forEach((i, n) => { src.getMatrixAt(i, m); if (local) m.multiply(local(i)); im.setMatrixAt(n, m); im.setColorAt(n, tint(i)); }); im.castShadow = src.castShadow; im.receiveShadow = true; im.frustumCulled = false; out.add(im); };
  const often = Object.entries(data.bottles.often).flatMap(([k, n]) => Array(n).fill(data.bottles.colours[k])), white = (i) => new T.Color().setScalar([1, 0.93, 1.07, 0.97, 1.04, 0.9][i % 6]);
  for (const src of [...group.children]) {
    const kind = (src.name.split(':')[1] ?? '').trim(); if (!src.isInstancedMesh || kind === 'pieces') continue;
    if (kind === 'panes') { const t = await new T.TextureLoader().loadAsync(`${HOME}out/things/panes.webp?${Date.now()}`); t.colorSpace = T.SRGBColorSpace; src.material.map = t; src.material.needsUpdate = true; continue; }
    src.visible = false; if (seen.has(kind)) continue; seen.add(kind); count[kind] = src.count;
    const all = Array.from({ length: src.count }, (_, i) => i), turn = (i) => q.makeRotationY(kind === 'crate' ? ((i * 7) % 4) * Math.PI / 2 : kind === 'barrel' ? i * 1.7 : 0);
    if (kind === 'bottle') { const mat = paint(src.material, 'glass'); data.bottles.shapes.forEach((s, k) => add(geo[s], mat, src, all.filter((i) => (i * 5 + (i >> 2)) % 3 === k), (i) => new T.Color(often[(i * 7) % often.length]), (i) => q.makeRotationY(((i * 1.7) % 1) - 0.5))); }
    else if (kind === 'glass') add(geo.glass, paint(src.material, 'glass'), src, all, () => new T.Color(data.bottles.glass));
    else { const mat = paint(src.material, 'things'); add(geo[kind], mat, src, all, white, turn); if (kind === 'cart') for (const at of data.cart.at) add(geo['cart-wheel'], mat, src, all, white, () => m2.makeTranslation(...at)); }
  }
  d.view.scene.add(out); d.frames(2); return count;
}
