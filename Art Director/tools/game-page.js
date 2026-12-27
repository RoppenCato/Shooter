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

export const HOME = new URL('..', import.meta.url).href; // the studio's folder on the stage's server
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

/** Draws one frame (n: some more first) and saves it as it is, with nothing moved. type 'jpg': small ones, for a film; dt: a frame's length. */
export async function snap(name, n = 1, type = 'png', dt = 1 / 60) {
  const d = dev(), was = d.paused; d.paused = false; d.frames(n, dt); d.paused = true; // the game's own clock stands still while the picture is saved
  const c = d.view.renderer.domElement, blob = type === 'jpg' ? new Blob([Uint8Array.from(atob(c.toDataURL('image/jpeg', 0.93).slice(23)), (k) => k.charCodeAt(0))]) : await new Promise((ok) => c.toBlob(ok, 'image/png')); // toBlob waits for an idle moment, a second and more when another Chrome is busy
  await fetch(`${HOME}save?file=work/game/${name}.${type}`, { method: 'POST', mode: 'no-cors', body: new Blob([await blob.arrayBuffer()]) });
  d.paused = was;
}
/** Turns the player's eyes on an enemy: at `up` metres over his feet (1.62 the head, 1.2 the chest). */
export function lookAt(e, up = 1.2) { const p = dev().game().player, x = e.x - p.x, z = e.z - p.z; dev().place(p.x, p.z, (Math.atan2(-x, -z) * 180) / Math.PI, (Math.atan2(e.y + up - p.y - (p.eye ?? 1.65), Math.hypot(x, z)) * 180) / Math.PI); }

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

/**
 * The thrown paint (out/effects) in the running game, in place of the game's own smoke and blood: every shot from now
 * on is drawn by thrownpaint.js. Returns { paint, frame } : frame() draws one frame of a 60th, holding the world as the
 * headshot asks. `file` tries the module from stage/lib instead of out/. Nothing on disk is touched.
 */
export async function thrownPaint(file = 'out/effects/thrownpaint.js') {
  const T = await three(), d = dev(), V = d.view, R = V.renderer, now = Date.now(), src = (n) => performance.getEntriesByType('resource').map((e) => e.name).find((x) => n.test(x));
  const text = (await (await fetch(`${HOME}${file}?${now}`)).text()).replace("from 'three'", `from '${src(/\/deps\/three\.js(\?|$)/)}'`);
  const { makeThrownPaint } = await import(/* @vite-ignore */ URL.createObjectURL(new Blob([text], { type: 'text/javascript' })));
  const { raycast } = await import(/* @vite-ignore */ src(/\/src\/sim\/collide\.js/)), { skyLit } = await import(/* @vite-ignore */ src(/\/src\/view\/batch\.js/));
  const cells = await (await fetch(`${HOME}out/effects/effects.json?${now}`)).json(), map = await new T.TextureLoader().loadAsync(`${HOME}out/effects/paint.webp?${now}`); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
  const def = V.scene.fog, sun = V.scene.children.find((o) => o.isDirectionalLight), hemi = V.scene.children.find((o) => o.isHemisphereLight);
  const lit = sun.color.clone().multiplyScalar((sun.intensity / Math.PI) * 0.55).add(hemi.color.clone().multiplyScalar(hemi.intensity / Math.PI)), top = Math.max(lit.r, lit.g, lit.b); if (top > 1.5) lit.multiplyScalar(1.5 / top);
  const paint = makeThrownPaint(V.scene, { map, cells: cells.sheet, light: () => [lit.r, lit.g, lit.b], dress: skyLit,
    ray: (f, w, far) => { const h = raycast(d.game().world, ...f, ...w, far); return h ? { point: [f[0] + w[0] * h.t, f[1] + w[1] * h.t, f[2] + w[2] * h.t], normal: [h.nx, h.ny, h.nz] } : null; } });
  paint.setAir(def.color, def.density);
  let live = false, queue = [], feel = null, felt = 9, hold = 0, step = 1 / 60; const wide = V.camera, was = V.onEvents, falls = [];
  V.onEvents = (events, g) => { for (const e of events) { if (e.type === 'shot' || e.type === 'knifeHit') queue.push(e); if (e.type === 'enemyDied') falls.push({ e: g.enemies.find((x) => x.id === e.id), t: 0.45 }); } return was.call(V, events.map((e) => (e.type === 'shot' ? { ...e, hits: e.hits.filter((h) => h.kind === 'world') } : e)), g); };
  R.plainRender ??= R.render; R.render = function (scene, camera) {
    if (scene === V.scene && camera === wide) {
      const eye = camera.getWorldPosition(new T.Vector3()), right = new T.Vector3().setFromMatrixColumn(camera.matrixWorld, 0), up = new T.Vector3().setFromMatrixColumn(camera.matrixWorld, 1), ahead = new T.Vector3().setFromMatrixColumn(camera.matrixWorld, 2).negate();
      let first = false;
      for (const e of queue) { const from = eye.clone().addScaledVector(ahead, 0.8).addScaledVector(right, 0.13).addScaledVector(up, -0.1); if (e.type === 'shot') paint.shot({ from, dir: e.dir, right, up, to: e.hits[0]?.point, big: { shotgun: 1.5, sawnoff: 1.65 }[e.weapon] ?? 1 }); const f = paint.struck(e.hits ?? [e], e.dir, eye); if (f) { feel = f; felt = 0; hold = f.hold; } first = true; }
      queue = []; paint.update(first ? 1 / 120 : live ? step : 0, camera); live = false;
      if (feel) { camera.fov -= feel.punch * Math.exp(-(Math.max(0, felt - feel.hold) / feel.back) * 3.4); camera.updateProjectionMatrix(); }
      for (const m of V.scene.children) if (m.isPoints) m.visible = false; // the game's own smoke
    } else if (scene !== V.scene) scene.traverse?.((o) => { if (o.isSprite || (o.isMesh && o.material?.blending === T.AdditiveBlending)) o.visible = false; }); // and its own flash
    return R.plainRender(scene, camera);
  };
  const frame = () => { d.paused = hold > 0; live = true; d.frames(1); if (hold > 0) hold -= step; felt += step; d.paused = true; for (const f of falls) { if (f.t > 0 && (f.t -= step) <= 0) paint.fell(f.e.x, f.e.y, f.e.z); } };
  return { paint, frame };
}

/**
 * A room of one of the houses with rooms (stage\lib\houses), seen from the free place nearest one of its corners (from: 'sw', 'ne' ..) across to the
 * other. file: its name in work/game; look: degrees up or down. Without a room's name it returns the names.
 */
export async function room(house, name, from = 'sw', file = `${house}-${name}`, look = -8, floor = null) {
  const T = window.town.towns.find((q) => q.h.id === house), P = T.e.plan; if (!name) return P.rooms.map((r) => `${r.name}@${r.floor}`).join(' ');
  const r = P.rooms.find((q) => q.name === name && (floor === null || q.floor === floor)); if (!r) throw new Error(`no room ${name} in ${house}`);
  const [x0, z0, x1, z1] = r.rect, W = x1 - x0, D = z1 - z0, cx = from.includes('w') ? x0 : from.includes('e') ? x1 : (x0 + x1) / 2, cz = from.includes('n') ? z0 : from.includes('s') ? z1 : (z0 + z1) / 2, y = r.y; let best = null;
  for (let i = 0; i <= 24; i++) for (let j = 0; j <= 24; j++) { const x = x0 + 0.5 + ((W - 1) * i) / 24, z = z0 + 0.5 + ((D - 1) * j) / 24; if (P.boxes.some((b) => b[3] > x - 0.32 && b[0] < x + 0.32 && b[5] > z - 0.32 && b[2] < z + 0.32 && b[4] > y + 0.05 && b[1] < y + 1.8)) continue; if (P.things.some((q) => Math.abs(q.x - x) < 0.5 && Math.abs(q.z - z) < 0.5 && Math.abs(q.y - y) < 1.2)) continue; const d = Math.hypot(x - cx, z - cz); if (!best || d < best.d) best = { x, z, d }; }
  if (!best) throw new Error(`no free place in ${name}`); const tx = from.includes('w') ? x1 : from.includes('e') ? x0 : (x0 + x1) / 2, tz = from.includes('n') ? z1 : from.includes('s') ? z0 : (z0 + z1) / 2, c = T.cos, s = T.sin, put = (x, z) => [T.h.at[0] + x * c + z * s, T.h.at[1] - x * s + z * c], [px, pz] = put(best.x, best.z), [qx, qz] = put(tx, tz);
  return shot(file, [px, pz, (Math.atan2(-(qx - px), -(qz - pz)) * 180) / Math.PI, look, y]);
}

/** Where the studio folder is served from: g.studio + "/out/..." is a file of mine, to try in the running game. */
export const studio = new URL(import.meta.url).origin;
