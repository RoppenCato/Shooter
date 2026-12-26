// Puts the train's plain arrays into the running game's picture, in the houses' own material (window.houses), for the stills.
// Virgil, AD, 2026-12-26.
export function shader(T, houses) {
  return (m, o = {}) => {
    const p = m.pack(), g = new T.BufferGeometry(), a = (n, arr, k, norm) => g.setAttribute(n, new T.BufferAttribute(arr, k, norm));
    // little light under the deck: what lies deeper is darker
    for (let i = 0; i < m.verts; i++) { const x = Math.abs(m.pos[i * 3]), y = m.pos[i * 3 + 1]; if (o.under && y < o.under) { const deep = Math.min(1, Math.max(0, (o.half - x) / 0.7)); p.light[i * 4] = 255 - 90 * deep - 30 * Math.min(1, (o.under - y) * 2); p.light[i * 4 + 2] = 255 - 80 * deep; } if (o.sky) p.light[i * 4] = o.sky(m.pos[i * 3], y, m.pos[i * 3 + 2]); }
    a('position', p.position, 3); a('normal', p.normal, 4, true); a('uv', p.uv, 2); a('paint', p.paint, 4); a('edge', p.edge, 4); a('still', p.light, 4); g.setIndex(new T.BufferAttribute(p.index, 1)); g.computeBoundingSphere();
    const mesh = new T.Mesh(g, houses.material); mesh.castShadow = o.cast ?? true; mesh.receiveShadow = true; mesh.userData.triangles = p.triangles; return mesh;
  };
}
/** The sun and the air of the stills: lower and from the side, so the train has a lit side. Set before the sky is set. */
export const NOON = { azimuth: 246, height: 41 };

/** A whole train in its land, in the running game: style lady, hauler or ironclad. Returns { group, show(on), triangles }. */
export async function scene({ T, d, base, style, land, only = null }) {
  const G = location.origin; // the game's own page
  const [{ ENGINES }, { wagon }, { LANDS, smoke, steam }, { CARS }, { text, lay, FACES }, { Mesh }, { stepped, skyLit, stepLit }, { makeLand }] = await Promise.all([import(base + 'stage/lib/train/engine.js'), import(base + 'stage/lib/train/wagons.js'), import(base + 'stage/lib/train/runland.js'), import(G + '/src/data/cars.js'), import(base + 'stage/lib/signs/letters.js'), import(base + 'stage/lib/houses/mesh.js'), import(G + '/src/view/batch.js'), import(G + '/assets/models/land/land.js')]);
  const put = shader(T, window.houses), group = new T.Group(), names = ['engine', 'tender', 'express', 'coach', 'flat', 'box', 'caboose'], count = {}; group.name = `train:${style}`; let front = -40.2; const at = {};
  for (const k of names) { const plan = CARS[`car-${k}`], z = front + plan.len / 2, words = []; at[k] = z; front += plan.len + 0.5; if (only && !only.includes(k)) continue; const m = k === 'engine' ? ENGINES[style]() : wagon(plan, style, words), o = put(m, { under: 1.12, half: 1.75 }); o.position.z = z; o.name = `train:${k}`; group.add(o); count[k] = o.userData.triangles;
    if (k === 'engine') { if (style === 'lady') { words.push({ text: '4', at: [0, 2.27, -4.085], w: 0.2, h: 0.24, face: 'n', tint: '#e0bd72', style: 'fork' }); for (const s of [-1, 1]) words.push({ text: 'NOON', at: [s * 1.665, 1.7, 4], w: 0.95, h: 0.3, face: s, tint: '#e0bd72', style: 'fork' }); } else if (style === 'hauler') words.push({ text: '9', at: [0, 2.3, -4.085], w: 0.22, h: 0.28, face: 'n', tint: '#c9b99a', style: 'block' }); }
    for (const w of words) { const F = FACES[w.style] ?? FACES.fork, L = text(w.text, F), wide = Math.min(w.w, L.w * w.h), h = w.h, S = 220, pad = 0.12, c = document.createElement('canvas'); c.width = Math.ceil((wide + 2 * pad) * S); c.height = Math.ceil((h + 2 * pad) * S); const g = c.getContext('2d'), sx = (wide * S) / L.w, sy = h * S; g.fillStyle = w.tint; g.translate(pad * S, pad * S);
      if (w.style === 'fork') { g.save(); g.translate(0.014 * S, 0.014 * S); g.fillStyle = 'rgba(42,26,20,0.75)'; g.fill(lay(L.polys, (x, y) => [x * sx, y * sy])); g.restore(); g.fillStyle = w.tint; } g.fill(lay(L.polys, (x, y) => [x * sx, y * sy])); if (w.worn) { g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 46; i++) { const r = (k) => { const v = Math.sin(i * 12.9 + k * 78.2) * 43758.5; return v - Math.floor(v); }; g.fillRect(r(1) * c.width, r(2) * c.height, 20 + r(3) * 60, 2 + r(4) * 7); } }
      const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8; const mat = stepLit(new T.MeshLambertMaterial({ map: tex, transparent: true, alphaTest: 0.35, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })), q = new T.Mesh(new T.PlaneGeometry(wide + 2 * pad, h + 2 * pad), mat); q.receiveShadow = true; q.position.set(w.at[0], w.at[1], w.at[2] + z); q.rotation.y = w.face === 'n' ? Math.PI : (w.face * Math.PI) / 2; group.add(q); } }
  const L = LANDS[land](), ground = put(L.mesh, { cast: land !== 'salt' }); ground.name = 'train:land'; group.add(ground); count.land = ground.userData.triangles;
  const S = new Mesh(), top = { lady: 5.1, hauler: 5.0, ironclad: 5.3 }[style]; smoke(S, top, at.engine - 2.98, L.smoke); const sm = put(S, { cast: false }); sm.name = 'train:smoke'; group.add(sm); count.smoke = sm.userData.triangles;
  // the plants, strewn by the game's own land from places of our own
  const lib = makeLand({ stepped, skyLit }); let n = 0; const rnd = () => { n += 1; const v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); }, W = L.wide ?? 110;
  const places = (inside, outside, room) => { if (room === 0) outside = Math.round(outside * (L.wild ?? 1)); const out = []; for (let tries = 0; out.length < inside + outside && tries < (inside + outside) * 4; tries++) { const x = (rnd() < 0.5 ? -1 : 1) * (4 + (W - 4) * rnd() ** 1.5), z = -230 + rnd() * 320; if (L.clear(x, z)) out.push([x, L.height(x, z), z]); } return out; };
  const plants = lib.build({ id: 'train', bounds: [-60, -230, 60, 90], view: { scatter: L.scatter, props: L.trees.map(([x, , z]) => ({ kind: 'tree', x, y: L.height(x, z) - 0.2, z })) } }, { places, quality: { scatter: 1 } }); group.add(plants.group);
  d.view.scene.add(group);
  /** The land gone z metres by, the smoke rolled on: for a film. Everything repeats every 240 m only in the game. */
  const go = (z, run) => { ground.position.z = z; plants.group.position.z = z; const S2 = new Mesh(); smoke(S2, top, at.engine - 2.98, { ...L.smoke, run }); const n2 = put(S2, { cast: false }); sm.geometry.dispose(); sm.geometry = n2.geometry; };
  return { group, plants, count, at, lib, go };
}
/** Hides the stand-in: the level's own boxes, its ground, and what hangs on them. */
export function bare(d, keep = /mesas/) { const s = d.view.scene; for (const c of s.children.find((c) => c.name.startsWith('level:')).children) c.visible = keep.test(c.name); for (const c of s.children) if (/^(pickups|houses|signs|dressing|horses)/.test(c.name)) c.visible = false; }
