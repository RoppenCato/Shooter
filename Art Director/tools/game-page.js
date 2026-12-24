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
//        await g.weapon('shotgun');                  puts a weapon in the hands, loaded
//        await g.gunLight(({ room, lamp, T }) => ..., true);   tries a rule for the light on the gun and hands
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
 * Shows the things of out/things as they are now in the running game, in place of the copy it carries: every shape of
 * the game's that has a name of ours (things:crate, things:bottle-rye) takes our shape and our picture; the drinking
 * glasses and the window glass theirs too. Nothing on disk is touched. (Before 2026-12-23's commit e45db08 the game drew
 * stand-ins, and this laid ours over them.)
 */
export async function things() {
  const T = await three(), d = dev(), now = Date.now(), names = performance.getEntriesByType('resource').map((e) => e.name);
  const { GLTFLoader } = await import(/* @vite-ignore */ names.find((n) => /GLTFLoader/.test(n)));
  const data = await (await fetch(`${HOME}out/things/things.json?${now}`)).json();
  const glb = await new GLTFLoader().parseAsync(await (await fetch(`${HOME}out/things/things.glb?${now}`)).arrayBuffer(), '');
  const shape = {}; glb.scene.traverse((o) => { if (o.isMesh) shape[o.name] = o; });
  const panes = await new T.TextureLoader().loadAsync(`${HOME}out/things/panes.webp?${now}`); panes.colorSpace = T.SRGBColorSpace;
  const done = [], list = []; d.view.scene.traverse((o) => { if (o.isInstancedMesh && o.name.startsWith('things:')) list.push(o); });
  for (const m of list) {
    const name = m.name.split(':')[1], from = shape[name];
    if (name === 'panes') { m.material.map = panes; m.material.needsUpdate = true; done.push(name); }
    if (!from) continue;
    const g = from.geometry.clone(); for (const [k, a] of Object.entries(m.geometry.attributes)) if (a.isInstancedBufferAttribute) g.setAttribute(k, a);
    m.geometry = g; m.material.map = from.material.map; m.material.needsUpdate = true;
    if (name === 'glass') { for (let i = 0; i < m.count; i++) m.setColorAt(i, new T.Color(data.bottles.glass)); m.instanceColor.needsUpdate = true; }
    done.push(name);
  }
  d.frames(2); return done.join(' ');
}

/** Puts a weapon in the player's hands, loaded and drawn: 'revolver', 'rifle', 'shotgun', 'sawnoff', 'longrifle', 'knife'. */
export async function weapon(id) {
  const d = dev(), was = d.paused, src = performance.getEntriesByType('resource').map((e) => e.name).find((n) => /\/src\/sim\/weapons\.js/.test(n));
  const { giveWeapon } = await import(/* @vite-ignore */ src);
  giveWeapon(d.game().weapons, id);
  d.press('weapon', id); d.paused = false; d.god = true; d.frames(90); d.paused = was;
  return d.state().weapon;
}

/**
 * Tries a rule for the light on the gun and the hands in the running game: fn({ room, sun, hemi, lamp, night, T }) is
 * called just before the gun is drawn, after the game has set its lights. `lamp` is how near the eye is to a lit lamp
 * or fire, 0 to 1; `night` is what `stars` says. gunLight(null) stops. Nothing on disk is touched.
 */
export async function gunLight(fn, stars = false) {
  const T = await three(), d = dev(), R = d.view.renderer;
  R.plainRender ??= R.render; R.render = R.plainRender;
  if (!fn) return;
  const night = () => stars, at = new T.Vector3();
  R.render = function (scene, camera) {
    const room = scene !== d.view.scene && scene.children?.find((o) => o.isDirectionalLight && Math.abs(o.position.x + 0.55) < 1e-6 && Math.abs(o.position.y - 0.75) < 1e-6);
    if (room) {
      let lamp = 0; for (const l of d.view.scene.getObjectsByProperty('isPointLight', true)) if (l.intensity > 0 && l.distance > 10) lamp = Math.max(lamp, Math.min(1, l.intensity / 30) * Math.max(0, 1 - l.getWorldPosition(at).distanceTo(d.view.camera.position) / l.distance) ** 2); // the strongest one, not the sum
      fn({ room, sun: scene.children.find((o) => o.isDirectionalLight && o !== room), hemi: scene.children.find((o) => o.isHemisphereLight), lamp: Math.min(1, lamp), night: night(), T });
    }
    return R.plainRender(scene, camera);
  };
}
