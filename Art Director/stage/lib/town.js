// The stage's town: builds a level of the game (src\data\levels\*.js, read as it is) and dresses it: walls, false
// fronts, porches, doors, windows, signs, the things in the street, the ground. The sizes and places are the
// level's, so what stands here stands where the player meets it. How it looks is the studio's.
// Virgil, AD, 2026-12-22.

import * as THREE from 'three';
import { rng } from './boot.js';
import { paintSurface, canvas, hexToRgb, rgbCss, shift, mixRgb } from './paint.js';

// Metres one picture covers before it repeats.
const TILE = { planks: 2, darkWood: 2, floor: 1.75, adobe: 3.2, stone: 2.4, roof: 2.4, dirt: 4, road: 5, grass: 4.5, rock: 4, paint: 2, hay: 1.2 };
const WALL = 0.22, DOOR_H = 2.15;

/** The light of a toon surface: the same as plain light, in four clean steps. */
function toonRamp() {
  const v = [0, 0, 0, 0, 0.16, 0.4, 0.72, 1].map((x) => Math.round(x * 255));
  const t = new THREE.DataTexture(new Uint8Array(v), v.length, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
}

/** The materials of one hand: 'soft', 'bold' or 'brush'. */
export function makeKit(P, hand, opts = {}) {
  const texs = new Map(), mats = new Map();
  let ramp = null;
  const make = (params) => {
    if (hand === 'bold') { ramp ??= toonRamp(); return new THREE.MeshToonMaterial({ ...params, gradientMap: ramp }); }
    return new THREE.MeshLambertMaterial(params);
  };
  function tex(kind, o = {}) {
    const key = kind + JSON.stringify(o);
    if (!texs.has(key)) {
      const t = new THREE.CanvasTexture(paintSurface(kind, P, hand, opts.size ?? 1024, o));
      t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = opts.anisotropy ?? 8;
      texs.set(key, t);
    }
    return texs.get(key);
  }
  /** A painted surface. o.tint multiplies it; o.turned lays boards across instead of upright; the rest goes to the painter. */
  function mat(kind, o = {}) {
    const key = kind + JSON.stringify(o);
    if (!mats.has(key)) {
      const { tint, turned, ...paintOpts } = o;
      const m = make({ map: tex(kind, paintOpts), color: tint ?? '#ffffff' });
      m.name = kind; m.userData.tile = TILE[kind] ?? 2; m.userData.turned = !!turned;
      mats.set(key, m);
    }
    return mats.get(key);
  }
  function flat(hex, name = 'flat', extra = {}) {
    const key = 'flat' + hex + name + JSON.stringify(extra);
    if (!mats.has(key)) { const m = make({ color: hex, ...extra }); m.name = name; mats.set(key, m); }
    return mats.get(key);
  }
  return { P, hand, tex, mat, flat, make };
}

/** Gives a shape picture coordinates from where it stands, so neighbouring pieces carry one unbroken surface. */
export function uvWorld(g, tile = 2, turned = false) {
  const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i)), nz = Math.abs(n.getZ(i));
    let u, v;
    if (ny >= nx && ny >= nz) { u = p.getX(i); v = p.getZ(i); } else if (nx > nz) { u = p.getZ(i); v = p.getY(i); } else { u = p.getX(i); v = p.getY(i); }
    if (turned) [u, v] = [v, u];
    uv.setXY(i, u / tile, v / tile);
  }
  return g;
}

/** A box from corner to corner. */
export function slab(parent, mat, x0, y0, z0, x1, y1, z1, o = {}) {
  const g = new THREE.BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0));
  g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  uvWorld(g, o.tile ?? mat.userData.tile ?? 2, o.turned ?? mat.userData.turned);
  const m = new THREE.Mesh(g, mat);
  m.castShadow = o.cast !== false; m.receiveShadow = true;
  parent.add(m);
  return m;
}

function mesh(parent, geo, mat, o = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = o.cast !== false; m.receiveShadow = true;
  if (o.at) m.position.set(...o.at);
  if (o.rot) m.rotation.set(...o.rot);
  if (o.scale) m.scale.set(...(Array.isArray(o.scale) ? o.scale : [o.scale, o.scale, o.scale]));
  parent.add(m);
  return m;
}

// --- signs ---------------------------------------------------------------------------------------------------------

/** A painted sign: letters of the time on a board, the paint thinned by sun. (The letters are Georgia, a stand-in.) */
function signTexture(text, o) {
  const h = 256, pad = 40;
  const probe = canvas(8).getContext('2d');
  const font = `700 ${Math.round(h * 0.62)}px Georgia, 'Times New Roman', serif`;
  probe.font = font;
  const spacing = h * 0.07;
  const tw = [...text].reduce((a, ch) => a + probe.measureText(ch).width + spacing, 0) * (o.wide ?? 1.12);
  const w = Math.ceil(tw + pad * 2);
  const c = canvas(w, h);
  const g = c.getContext('2d');
  const R = rng(text.length * 77 + 5);
  const bg = hexToRgb(o.board), ink = hexToRgb(o.ink);
  if (o.board !== 'none') {
    g.fillStyle = rgbCss(bg); g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { g.fillStyle = rgbCss(shift(bg, 0, 0, R.range(-0.06, 0.06)), 0.5); g.fillRect(0, R() * h, w, R.range(1, 5)); }
    g.strokeStyle = rgbCss(ink, 0.85); g.lineWidth = 6; g.strokeRect(12, 12, w - 24, h - 24);
  }
  g.font = font; g.textBaseline = 'middle';
  g.save();
  g.translate(pad, h / 2 + 6); g.scale(o.wide ?? 1.12, 1);
  let x = 0;
  for (const ch of text) {
    if (o.shade) { g.fillStyle = rgbCss(hexToRgb(o.shade), 0.9); g.fillText(ch, x + 5, 6); }
    g.fillStyle = rgbCss(ink); g.fillText(ch, x, 0);
    x += g.measureText(ch).width + spacing;
  }
  g.restore();
  // the sun and the wind have been at it
  g.globalCompositeOperation = o.board === 'none' ? 'destination-out' : 'source-atop';
  for (let i = 0; i < 260; i++) {
    g.fillStyle = o.board === 'none' ? `rgba(0,0,0,${R.range(0.15, 0.5)})` : rgbCss(shift(bg, 0, 0, R.range(-0.05, 0.05)), R.range(0.12, 0.4));
    g.fillRect(R() * w, R() * h, R.range(1.5, 4), R.range(8, 60));
  }
  g.globalCompositeOperation = 'source-over';
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return { tex: t, aspect: w / h };
}

// --- a building ----------------------------------------------------------------------------------------------------

// How each house of Bitter Wells is dressed (mine). A house not named here goes by its kind.
const DRESS = {
  store: { front: ['paint', { colour: '#cdb98a', turned: true, across: 9 }], trim: '#5d4c32', door: '#4f5a4a', sign: { board: '#e6dcc0', ink: '#2e2019' } },
  saloon: { front: ['planks', { tint: '#c9b9a0', turned: true }], trim: '#3a2a1e', door: '#4b3327', sign: { board: '#3a2a1e', ink: '#e6dcc0', shade: '#120708' }, batwing: true },
  assay: { front: ['planks', {}], trim: '#5d4c32', door: '#4b3327', sign: { board: '#e6dcc0', ink: '#2e2019' } },
  sheriff: { trim: '#4f8a8c', door: '#3f7479', sign: { board: '#5d4c32', ink: '#e6dcc0' }, vigas: true },
  bank: { trim: '#a5a59a', door: '#2f4538', sign: { board: '#22302a', ink: '#c9a24a', shade: '#120708' } },
  hotel: { front: ['paint', { colour: '#8fa39b', turned: true, across: 9, worn: 0.7 }], trim: '#e6dcc0', door: '#5a3320', sign: { board: '#e6dcc0', ink: '#2d4c6a', shade: '#c7bea0' }, storeys: 2 },
  freight: { front: ['darkWood', { tint: '#d8cbb8' }], side: ['darkWood', { tint: '#d8cbb8' }], trim: '#3a2a1e', door: '#3a2a1e', sign: { board: 'none', ink: '#e6dcc0' } },
  stable: { front: ['planks', { tint: '#d9c9ae' }], trim: '#5d4c32', door: '#4b3327', sign: { board: 'none', ink: '#e6dcc0' } },
};

function building(root, kit, b, sunWay) {
  const P = kit.P;
  const [cx, cz] = b.at, [w, d] = b.size;
  const floor = b.floor ?? (b.kind === 'adobe' || b.kind === 'stone' ? 0 : 0.3);
  const x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - d / 2, z1 = cz + d / 2, top = floor + b.height;
  const dress = DRESS[b.id] ?? {};
  const wallKind = b.kind === 'adobe' ? 'adobe' : b.kind === 'stone' ? 'stone' : 'planks';
  const sideMat = kit.mat(...(dress.side ?? [wallKind, {}]));
  const frontMat = kit.mat(...(dress.front ?? [wallKind, {}]));
  const trim = kit.flat(dress.trim ?? P.darkWood[2], 'trim');
  const R = rng(Math.round(cx * 13 + cz * 7 + 99));
  const G = new THREE.Group(); G.name = b.id; root.add(G);
  const out = { n: [0, -1], s: [0, 1], w: [-1, 0], e: [1, 0] }; // the way each side faces

  // The inside is dark: a box that swallows the light, seen through doors and windows.
  const dark = new THREE.Mesh(new THREE.BoxGeometry(w - WALL * 2 - 0.02, b.height - 0.02, d - WALL * 2 - 0.02), new THREE.MeshBasicMaterial({ color: '#1f1612', side: THREE.BackSide }));
  dark.position.set(cx, floor + b.height / 2, cz); G.add(dark);
  if (floor > 0) slab(G, kit.mat('floor'), x0, 0, z0, x1, floor, z1);

  for (const side of ['n', 's', 'w', 'e']) {
    const alongX = side === 'n' || side === 's';
    const a0 = alongX ? x0 : z0, a1 = alongX ? x1 : z1, mid = alongX ? cx : cz;
    const f0 = side === 'n' ? z0 : side === 's' ? z1 - WALL : side === 'w' ? x0 : x1 - WALL, f1 = f0 + WALL;
    const isFront = side === b.front;
    const m = isFront ? frontMat : sideMat;
    const [ox, oz] = out[side];
    const face = side === 'n' || side === 'w' ? f0 : f1; // the outer face of this wall
    // a box on this wall: along the wall from u0 to u1, up from v0 to v1, standing out from t0 to t1 past the outer face
    const on = (mat, u0, u1, v0, v1, t0, t1, o) => {
      const p0 = face + (side === 'n' || side === 'w' ? -t1 : t0), p1 = face + (side === 'n' || side === 'w' ? -t0 : t1);
      return alongX ? slab(G, mat, u0, v0, p0, u1, v1, p1, o) : slab(G, mat, p0, v0, u0, p1, v1, u1, o);
    };
    const put = (u0, u1, v0, v1, mat = m) => { if (u1 - u0 > 0.02 && v1 - v0 > 0.02) (alongX ? slab(G, mat, u0, v0, f0, u1, v1, f1) : slab(G, mat, f0, v0, u0, f1, v1, u1)); };
    const holes = [];
    for (const o of b.doors ?? []) if (o.side === side) holes.push({ c: mid + (o.offset ?? 0), half: (o.width ?? 1.2) / 2, bottom: floor, top: floor + DOOR_H, door: o });
    for (const o of b.windows ?? []) if (o.side === side) holes.push({ c: mid + (o.offset ?? 0), half: (o.width ?? 1.1) / 2, bottom: floor + (o.sill ?? 0.95), top: floor + (o.top ?? 2.05) });
    // a second row of windows upstairs, for show
    if (dress.storeys === 2 && isFront) for (const off of [-3.6, 0, 3.6]) holes.push({ c: mid + off, half: 0.5, bottom: floor + 3.75, top: floor + 5.15 });
    holes.sort((p, q) => p.c - q.c || p.bottom - q.bottom);
    const ground = holes.filter((h) => h.bottom < floor + 3);
    let u = a0;
    for (const o of ground) {
      put(u, o.c - o.half, floor, top);
      put(o.c - o.half, o.c + o.half, floor, o.bottom);
      const above = holes.find((h) => h.bottom >= floor + 3 && Math.abs(h.c - o.c) < 0.01);
      if (above) { put(o.c - o.half, o.c + o.half, o.top, above.bottom); put(o.c - o.half, o.c + o.half, above.top, top); } else put(o.c - o.half, o.c + o.half, o.top, top);
      u = o.c + o.half;
    }
    put(u, a1, floor, top);
    // upstairs windows that have no window under them are laid on the wall as frames with dark glass
    const lone = holes.filter((h) => h.bottom >= floor + 3 && !ground.some((q) => Math.abs(q.c - h.c) < 0.01));

    for (const h of holes) {
      const isLone = lone.includes(h);
      // the frame: two jambs, a head and, for a window, a sill
      const fw = 0.09, proud = 0.05;
      on(trim, h.c - h.half - fw, h.c - h.half, h.bottom, h.top + fw, 0, proud);
      on(trim, h.c + h.half, h.c + h.half + fw, h.bottom, h.top + fw, 0, proud);
      on(trim, h.c - h.half - fw, h.c + h.half + fw, h.top, h.top + fw + (b.kind === 'stone' ? 0.14 : 0.03), 0, proud + 0.03);
      if (!h.door) {
        on(trim, h.c - h.half - fw - 0.04, h.c + h.half + fw + 0.04, h.bottom - 0.07, h.bottom, 0, proud + 0.07);
        // glass: dark, with the sky in it; a window that faces the sun flares
        const facing = Math.max(0, ox * sunWay.x + oz * sunWay.z);
        const glass = new THREE.MeshBasicMaterial({ map: glassTexture(kit, facing), transparent: !isLone, opacity: isLone ? 1 : 0.86 });
        const depth = isLone ? 0.01 : -WALL * 0.5;
        const gm = on(glass, h.c - h.half, h.c + h.half, h.bottom, h.top, depth - 0.012, depth, { cast: false });
        gm.receiveShadow = false;
        // the bars between the panes
        on(trim, h.c - 0.022, h.c + 0.022, h.bottom, h.top, depth, depth + 0.035, { cast: false });
        on(trim, h.c - h.half, h.c + h.half, (h.bottom + h.top) / 2 - 0.022, (h.bottom + h.top) / 2 + 0.022, depth, depth + 0.035, { cast: false });
      } else if (dress.batwing && h.door.open) {
        // swing doors: two short leaves at chest height
        const leaf = kit.mat('paint', { colour: '#7a6a52', across: 10 });
        on(leaf, h.c - h.half + 0.03, h.c - 0.03, floor + 0.55, floor + 1.6, -0.12, -0.08);
        on(leaf, h.c + 0.03, h.c + h.half - 0.03, floor + 0.55, floor + 1.6, -0.12, -0.08);
      } else if (!h.door.open) {
        const leaf = kit.mat('paint', { colour: dress.door ?? '#4b3327', across: 10, worn: 0.6 });
        on(leaf, h.c - h.half, h.c + h.half, h.bottom, h.top, -0.1, -0.05);
        on(trim, h.c - h.half + 0.1, h.c + h.half - 0.1, h.bottom + 0.95, h.bottom + 1.03, -0.05, -0.03, { cast: false }); // the middle rail
        on(kit.flat('#b08a3e', 'brass'), h.c + h.half - 0.2, h.c + h.half - 0.13, h.bottom + 1.0, h.bottom + 1.07, -0.05, 0.0, { cast: false });
        if (h.door.locked) on(kit.flat('#2a2f36', 'steel'), h.c - h.half - 0.02, h.c + h.half + 0.02, h.bottom + 1.15, h.bottom + 1.27, -0.05, 0.02); // an iron bar across it
      }
    }

    if (isFront) {
      const ff = b.falseFront ?? 0;
      if (ff > 0) put(a0, a1, top, top + ff);
      const head = top + ff;
      // corner boards, a board along the foot, a cornice along the head
      if (b.kind === 'wood') {
        on(trim, a0, a0 + 0.14, floor, head, 0, 0.035); on(trim, a1 - 0.14, a1, floor, head, 0, 0.035);
        on(trim, a0, a1, floor, floor + 0.16, 0, 0.03);
        on(trim, a0 - 0.12, a1 + 0.12, head - 0.16, head, 0, 0.14); on(trim, a0 - 0.18, a1 + 0.18, head, head + 0.07, -WALL, 0.2);
        if (ff >= 1.2) on(trim, a0, a1, top - 0.05, top + 0.07, 0, 0.06);
      } else if (b.kind === 'stone') {
        const cap = kit.mat('stone', { tint: '#f1ead8' });
        on(cap, a0 - 0.08, a1 + 0.08, head - 0.28, head, 0, 0.12); on(cap, a0 - 0.14, a1 + 0.14, head, head + 0.1, -WALL, 0.2);
        on(cap, a0 - 0.04, a1 + 0.04, floor, floor + 0.35, 0, 0.07);
      } else if (dress.vigas) {
        // the roof beams come through the wall, as they do in adobe
        const log = kit.mat('darkWood', {});
        for (let v = a0 + 0.7; v < a1 - 0.4; v += 1.15) {
          const g = new THREE.CylinderGeometry(0.085, 0.085, 0.55, 8); g.rotateX(Math.PI / 2); if (!alongX) g.rotateY(Math.PI / 2);
          const at = alongX ? [v, top - 0.3, face + oz * 0.2] : [face + ox * 0.2, top - 0.3, v];
          mesh(G, g, log, { at });
        }
      }
      // the sign
      if (b.sign) {
        const sd = dress.sign ?? { board: '#e6dcc0', ink: '#2e2019' };
        const s = signTexture(b.sign, sd);
        const len = a1 - a0;
        let sh = ff >= 1 ? Math.min(ff * 0.6, 1.0) : 0.4;
        let sw = Math.min(len * 0.82, sh * s.aspect); sh = sw / s.aspect;
        const sy = ff >= 1 ? top + ff * 0.5 - (b.kind === 'wood' ? 0.06 : 0.1) : ff > 0 ? top + ff * 0.5 - 0.02 : top - 0.55;
        const sm = new THREE.MeshLambertMaterial({ map: s.tex, transparent: sd.board === 'none', alphaTest: sd.board === 'none' ? 0.35 : 0 });
        const g = new THREE.PlaneGeometry(sw, sh);
        const pm = new THREE.Mesh(g, sm);
        const lift = sd.board === 'none' ? 0.012 : 0.07;
        pm.position.set(alongX ? mid : face + ox * lift, sy, alongX ? face + oz * lift : mid);
        pm.rotation.y = side === 's' ? 0 : side === 'n' ? Math.PI : side === 'e' ? Math.PI / 2 : -Math.PI / 2;
        pm.receiveShadow = true; G.add(pm);
        if (sd.board !== 'none') on(trim, mid - sw / 2 - 0.05, mid + sw / 2 + 0.05, sy - sh / 2 - 0.05, sy + sh / 2 + 0.05, 0, 0.055);
      }
    }
  }

  // the roof: flat, as the game has it, with a small overhang
  slab(G, kit.mat(b.kind === 'adobe' ? 'adobe' : 'roof', b.kind === 'adobe' ? { tint: '#d9cdbd' } : {}), x0 - 0.25, top, z0 - 0.25, x1 + 0.25, top + 0.2, z1 + 0.25);

  if (b.porch) {
    const p = b.porch, dep = p.depth ?? 2.2;
    const r = p.side === 'n' ? [x0, z0 - dep, x1, z0] : p.side === 's' ? [x0, z1, x1, z1 + dep] : p.side === 'w' ? [x0 - dep, z0, x0, z1] : [x1, z0, x1 + dep, z1];
    if (floor > 0) {
      slab(G, kit.mat('floor', { turned: p.side === 'n' || p.side === 's' }), r[0], floor - 0.06, r[1], r[2], floor, r[3]);
      slab(G, kit.mat('darkWood'), r[0] + 0.04, 0, r[1] + 0.04, r[2] - 0.04, floor - 0.06, r[3] - 0.04);
    }
    if (p.roof !== false) {
      const py = floor + 2.6;
      slab(G, kit.mat('roof'), r[0] - 0.15, py, r[1] - 0.15, r[2] + 0.15, py + 0.12, r[3] + 0.15);
      const alongX = p.side === 'n' || p.side === 's';
      const len = alongX ? w : d, count = Math.max(2, Math.round(len / 3.2) + 1);
      const post = b.kind === 'adobe' ? kit.mat('darkWood') : kit.mat('planks', { tint: '#e9dcc4' });
      const [ox, oz] = out[p.side];
      // the beam the roof's edge rests on
      if (alongX) slab(G, trim, r[0], py - 0.16, (p.side === 'n' ? r[1] : r[3]) - 0.17 * (p.side === 's' ? 1 : -1) - 0.07, r[2], py, (p.side === 'n' ? r[1] : r[3]) - 0.17 * (p.side === 's' ? 1 : -1) + 0.07);
      else slab(G, trim, (p.side === 'w' ? r[0] : r[2]) - 0.17 * (p.side === 'e' ? 1 : -1) - 0.07, py - 0.16, r[1], (p.side === 'w' ? r[0] : r[2]) - 0.17 * (p.side === 'e' ? 1 : -1) + 0.07, py, r[3]);
      for (let k = 0; k < count; k++) {
        const t = k / (count - 1);
        const u = (alongX ? x0 : z0) + 0.12 + t * (len - 0.24);
        const px = alongX ? u : p.side === 'w' ? r[0] + 0.1 : r[2] - 0.1;
        const pz = alongX ? (p.side === 'n' ? r[1] + 0.1 : r[3] - 0.1) : u;
        slab(G, post, px - 0.075, floor, pz - 0.075, px + 0.075, py - 0.16, pz + 0.075);
        slab(G, trim, px - 0.1, floor, pz - 0.1, px + 0.1, floor + 0.1, pz + 0.1);
        // a brace each way under the beam
        for (const s of [-1, 1]) {
          if ((k === 0 && s < 0) || (k === count - 1 && s > 0)) continue;
          const g = new THREE.BoxGeometry(0.06, 0.5, 0.06);
          const br = mesh(G, g, trim, { at: [px + (alongX ? s * 0.17 : 0), py - 0.34, pz + (alongX ? 0 : s * 0.17)] });
          if (alongX) br.rotation.z = -s * 0.78; else br.rotation.x = s * 0.78;
        }
      }
      void ox; void oz;
    }
  }
  void R;
  return G;
}

const glassCache = new Map();
function glassTexture(kit, facing) {
  const key = Math.round(facing * 4);
  if (!glassCache.has(key)) {
    const c = canvas(64, 128), g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 128);
    const f = key / 4;
    gr.addColorStop(0, rgbCss(mixRgb(hexToRgb('#1d5a6e'), hexToRgb('#ffe9b8'), f * 0.75)));
    gr.addColorStop(0.55, rgbCss(mixRgb(hexToRgb('#31606a'), hexToRgb('#f3c98a'), f * 0.8)));
    gr.addColorStop(1, rgbCss(mixRgb(hexToRgb('#1c2224'), hexToRgb('#7a5a36'), f * 0.6)));
    g.fillStyle = gr; g.fillRect(0, 0, 64, 128);
    g.fillStyle = 'rgba(255,255,255,0.10)'; g.beginPath(); g.moveTo(0, 90); g.lineTo(64, 20); g.lineTo(64, 50); g.lineTo(0, 120); g.fill();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    glassCache.set(key, t);
  }
  return glassCache.get(key);
}

// --- the things in the street ---------------------------------------------------------------------------------------

function wheel(kit, r) {
  const G = new THREE.Group();
  const wood = kit.mat('planks', { tint: '#d9c6a6' }), iron = kit.flat('#3a3632', 'iron');
  mesh(G, new THREE.TorusGeometry(r, 0.035, 6, 20), wood);
  mesh(G, new THREE.TorusGeometry(r + 0.03, 0.014, 4, 20), iron);
  const hub = new THREE.CylinderGeometry(0.085, 0.085, 0.2, 10); hub.rotateX(Math.PI / 2); mesh(G, hub, wood);
  for (let i = 0; i < 12; i++) {
    const g = new THREE.BoxGeometry(0.035, r, 0.03); g.translate(0, r / 2, 0);
    mesh(G, g, wood, { rot: [0, 0, (i / 12) * Math.PI * 2] });
  }
  return G;
}

const PROP = {
  barrel(kit, R) {
    const G = new THREE.Group();
    const pts = [[0.24, 0], [0.275, 0.07], [0.325, 0.3], [0.335, 0.48], [0.325, 0.66], [0.275, 0.88], [0.24, 0.95]].map(([x, y]) => new THREE.Vector2(x, y));
    const g = new THREE.LatheGeometry(pts, 14);
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 1.0, uv.getY(i) * 0.5);
    mesh(G, g, kit.mat('planks', { tint: R.pick(['#c9b9a0', '#b8a48a', '#d8c8ae']) }));
    const iron = kit.flat('#3a3632', 'iron');
    for (const [y, r] of [[0.1, 0.287], [0.3, 0.33], [0.66, 0.33], [0.86, 0.287]]) mesh(G, new THREE.CylinderGeometry(r + 0.004, r + 0.004, 0.035, 14, 1, true), iron, { at: [0, y, 0] });
    mesh(G, new THREE.CircleGeometry(0.245, 14), kit.mat('darkWood'), { at: [0, 0.92, 0], rot: [-Math.PI / 2, 0, 0] });
    G.rotation.y = R() * 6;
    return G;
  },
  crate(kit, R) {
    const G = new THREE.Group();
    const m = kit.mat('planks', { tint: R.pick(['#d8c8ae', '#c9b9a0', '#e0d2bb']) }), fr = kit.mat('planks', { tint: '#a89880', turned: true });
    slab(G, m, -0.42, 0.03, -0.42, 0.42, 0.87, 0.42, { tile: 0.9 });
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) slab(G, fr, a * 0.45 - 0.04, 0, b * 0.45 - 0.04, a * 0.45 + 0.04, 0.9, b * 0.45 + 0.04);
    for (const y of [0.04, 0.86]) for (const s of [-1, 1]) { slab(G, fr, -0.45, y - 0.04, s * 0.45 - 0.03, 0.45, y + 0.04, s * 0.45 + 0.03); slab(G, fr, s * 0.45 - 0.03, y - 0.04, -0.45, s * 0.45 + 0.03, y + 0.04, 0.45); }
    G.rotation.y = R.range(-0.12, 0.12);
    return G;
  },
  trough(kit) {
    const G = new THREE.Group(), m = kit.mat('planks', { tint: '#b8a890', turned: true });
    slab(G, m, -1, 0.12, -0.35, 1, 0.2, 0.35);
    for (const s of [-1, 1]) { slab(G, m, -1, 0.12, s * 0.35 - 0.03, 1, 0.55, s * 0.35 + 0.03); slab(G, m, s * 1 - 0.03, 0.12, -0.35, s * 1 + 0.03, 0.55, 0.35); slab(G, kit.mat('darkWood'), s * 0.7 - 0.06, 0, -0.38, s * 0.7 + 0.06, 0.12, 0.38); }
    const water = new THREE.Mesh(new THREE.PlaneGeometry(1.94, 0.64), new THREE.MeshBasicMaterial({ color: '#2f6d7c' }));
    water.rotation.x = -Math.PI / 2; water.position.y = 0.47; G.add(water);
    return G;
  },
  hitch(kit) {
    const G = new THREE.Group(), m = kit.mat('planks', { tint: '#c4b49c' });
    for (const s of [-1, 1]) mesh(G, new THREE.CylinderGeometry(0.06, 0.07, 1.05, 8), m, { at: [s * 1.15, 0.525, 0] });
    const rail = new THREE.CylinderGeometry(0.05, 0.05, 2.6, 8); rail.rotateZ(Math.PI / 2); mesh(G, rail, m, { at: [0, 0.95, 0] });
    return G;
  },
  hay(kit) {
    const G = new THREE.Group();
    slab(G, kit.mat('hay'), -0.65, 0, -0.4, 0.65, 0.8, 0.4);
    for (const x of [-0.3, 0.3]) slab(G, kit.flat('#7a6a4a', 'twine'), x - 0.012, -0.002, -0.405, x + 0.012, 0.805, 0.405, { cast: false });
    return G;
  },
  wagon(kit) {
    const G = new THREE.Group(), m = kit.mat('planks', { tint: '#bfae94', turned: true }), dk = kit.mat('darkWood');
    slab(G, m, -1.6, 0.78, -0.6, 1.6, 0.86, 0.6);
    for (const s of [-1, 1]) { slab(G, m, -1.6, 0.86, s * 0.6 - 0.025, 1.6, 1.3, s * 0.6 + 0.025); slab(G, m, s * 1.6 - 0.025, 0.86, -0.6, s * 1.6 + 0.025, 1.3, 0.6); }
    for (const x of [-1.2, -0.4, 0.4, 1.2]) for (const s of [-1, 1]) slab(G, dk, x - 0.035, 0.8, s * 0.64 - 0.02, x + 0.035, 1.34, s * 0.64 + 0.02);
    slab(G, m, 0.95, 1.3, -0.62, 1.4, 1.36, 0.62); slab(G, m, 0.92, 1.36, -0.62, 0.98, 1.66, 0.62); // the seat
    for (const [x, r] of [[-1.05, 0.62], [1.1, 0.5]]) {
      const ax = new THREE.CylinderGeometry(0.045, 0.045, 1.62, 8); ax.rotateX(Math.PI / 2); mesh(G, ax, dk, { at: [x, r, 0] });
      slab(G, dk, x - 0.07, r, -0.5, x + 0.07, 0.78, 0.5);
      for (const s of [-1, 1]) { const wh = wheel(kit, r - 0.03); wh.position.set(x, r, s * 0.78); G.add(wh); }
    }
    const tongue = new THREE.BoxGeometry(2.3, 0.06, 0.08); mesh(G, tongue, dk, { at: [2.6, 0.32, 0], rot: [0, 0, -0.16] });
    return G;
  },
  well(kit) {
    const G = new THREE.Group(), st = kit.mat('stone');
    const ring = new THREE.CylinderGeometry(0.85, 0.88, 0.9, 16, 1, true);
    mesh(G, ring, st); mesh(G, new THREE.CylinderGeometry(0.62, 0.62, 0.9, 16, 1, true), kit.flat('#2a2420', 'dark', { side: THREE.BackSide }), { cast: false });
    mesh(G, new THREE.RingGeometry(0.62, 0.86, 16), st, { at: [0, 0.9, 0], rot: [-Math.PI / 2, 0, 0] });
    const wd = kit.mat('planks', { tint: '#b8a890' });
    for (const s of [-1, 1]) slab(G, wd, s * 0.78 - 0.06, 0.6, -0.06, s * 0.78 + 0.06, 2.25, 0.06);
    for (const s of [-1, 1]) { const g = new THREE.BoxGeometry(1.95, 0.05, 0.75); mesh(G, g, kit.mat('roof'), { at: [0, 2.42, s * 0.3], rot: [s * 0.55, 0, 0] }); }
    const roller = new THREE.CylinderGeometry(0.06, 0.06, 1.6, 8); roller.rotateZ(Math.PI / 2); mesh(G, roller, kit.mat('darkWood'), { at: [0, 1.75, 0] });
    mesh(G, new THREE.CylinderGeometry(0.012, 0.012, 0.75, 4), kit.flat('#8a7a5a', 'rope'), { at: [0.1, 1.38, 0] });
    mesh(G, new THREE.CylinderGeometry(0.15, 0.12, 0.26, 10), kit.mat('planks', { tint: '#a89880' }), { at: [0.1, 0.98, 0] });
    return G;
  },
  privy(kit) {
    const G = new THREE.Group(), m = kit.mat('planks', { tint: '#c9b9a0' });
    slab(G, m, -0.65, 0, -0.65, 0.65, 2.2, 0.65);
    const roof = new THREE.BoxGeometry(1.5, 0.06, 1.55); mesh(G, roof, kit.mat('roof'), { at: [0, 2.27, 0], rot: [0.14, 0, 0] });
    slab(G, kit.mat('darkWood'), -0.35, 0.05, 0.65, 0.35, 1.9, 0.68);
    return G;
  },
  lamppost(kit) {
    const G = new THREE.Group(), m = kit.mat('darkWood'), iron = kit.flat('#3a3632', 'iron');
    slab(G, m, -0.07, 0, -0.07, 0.07, 2.75, 0.07); slab(G, m, -0.1, 0, -0.1, 0.1, 0.5, 0.1);
    slab(G, m, -0.04, 2.5, -0.04, 0.42, 2.58, 0.04);
    mesh(G, new THREE.CylinderGeometry(0.008, 0.008, 0.14, 4), iron, { at: [0.36, 2.44, 0] });
    mesh(G, new THREE.CylinderGeometry(0.075, 0.055, 0.2, 6), new THREE.MeshBasicMaterial({ color: '#d9c08a', transparent: true, opacity: 0.75 }), { at: [0.36, 2.27, 0], cast: false });
    mesh(G, new THREE.ConeGeometry(0.11, 0.08, 6), iron, { at: [0.36, 2.41, 0] });
    mesh(G, new THREE.CylinderGeometry(0.06, 0.07, 0.03, 6), iron, { at: [0.36, 2.16, 0] });
    return G;
  },
  watertower(kit) {
    const G = new THREE.Group(), m = kit.mat('darkWood', { tint: '#d8cbb8' });
    for (const a of [-1, 1]) for (const b of [-1, 1]) slab(G, m, a * 1.4 - 0.13, 0, b * 1.4 - 0.13, a * 1.4 + 0.13, 5.2, b * 1.4 + 0.13);
    for (const y of [1.6, 3.4]) for (const s of [-1, 1]) { slab(G, m, -1.4, y, s * 1.4 - 0.05, 1.4, y + 0.14, s * 1.4 + 0.05); slab(G, m, s * 1.4 - 0.05, y, -1.4, s * 1.4 + 0.05, y + 0.14, 1.4); }
    for (const s of [-1, 1]) { const g = new THREE.BoxGeometry(0.08, 3.4, 0.08); mesh(G, g, m, { at: [0, 2.5, s * 1.42], rot: [0, 0, s * 0.95] }); mesh(G, g.clone(), m, { at: [s * 1.42, 2.5, 0], rot: [s * 0.95, 0, 0] }); }
    slab(G, m, -1.75, 5.2, -1.75, 1.75, 5.36, 1.75);
    const tank = new THREE.CylinderGeometry(1.68, 1.6, 2.5, 20, 1, false);
    const uv = tank.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 5.2, uv.getY(i) * 1.25);
    mesh(G, tank, kit.mat('planks', { tint: '#bfae94' }), { at: [0, 6.61, 0] });
    for (const y of [5.7, 6.6, 7.5]) mesh(G, new THREE.CylinderGeometry(1.7, 1.7, 0.06, 20, 1, true), kit.flat('#3a3632', 'iron'), { at: [0, y, 0] });
    mesh(G, new THREE.ConeGeometry(1.95, 0.9, 20), kit.mat('roof'), { at: [0, 8.3, 0] });
    return G;
  },
  fence(kit, R, p) {
    const G = new THREE.Group(), m = kit.mat('planks', { tint: '#c4b49c' });
    const [sx, sy, sz] = p.size ?? [3, 1.1, 0.12];
    const alongX = sx >= sz, len = alongX ? sx : sz, n = Math.max(2, Math.round(len / 2) + 1);
    for (let i = 0; i < n; i++) { const u = -len / 2 + (i / (n - 1)) * len; slab(G, m, (alongX ? u : 0) - 0.06, 0, (alongX ? 0 : u) - 0.06, (alongX ? u : 0) + 0.06, sy + 0.1, (alongX ? 0 : u) + 0.06); }
    for (const y of [0.45, 0.95]) if (alongX) slab(G, m, -len / 2, y, -0.025, len / 2, y + 0.11, 0.025, { turned: true }); else slab(G, m, -0.025, y, -len / 2, 0.025, y + 0.11, len / 2, { turned: true });
    return G;
  },
  rock(kit, R, p) {
    const [sx, sy, sz] = p.size ?? [2, 1.5, 2];
    let g = new THREE.IcosahedronGeometry(0.5, 2);
    const pos = g.attributes.position;
    const k = R.range(0, 9);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const n = 1 + 0.22 * Math.sin(x * 9 + k) * Math.sin(y * 7 + k * 2) + 0.16 * Math.sin(z * 11 + k * 3 + y * 5);
      pos.setXYZ(i, x * n * sx, Math.max(-0.12, y) * n * sy * 1.25 + sy * 0.1, z * n * sz);
    }
    g = g.toNonIndexed(); g.computeVertexNormals(); uvWorld(g, 4);
    const G = new THREE.Group(); mesh(G, g, kit.mat('rock')); G.rotation.y = R() * 6;
    return G;
  },
};

// --- the ground ----------------------------------------------------------------------------------------------------

const SPAN = 220; // metres the ground's own map covers, the town in its middle

/** The ground's big map: where the street is, where wheels have run, where the grass begins. */
function groundMap(level, kit, R) {
  const S = 2048, c = canvas(S), g = c.getContext('2d'), P = kit.P;
  const px = (m) => (m / SPAN) * S, X = (x) => (x / SPAN + 0.5) * S, Z = (z) => (z / SPAN + 0.5) * S;
  const dirt = hexToRgb(P.dirt[0]), grass = hexToRgb(P.grass[3]), road = hexToRgb(P.road[0]);
  g.fillStyle = rgbCss(mixRgb(dirt, grass, 0.45)); g.fillRect(0, 0, S, S);
  // the open land: patches of gold grass, bare dirt, grey-green where sage grows
  for (let i = 0; i < 520; i++) {
    const x = R() * S, y = R() * S, r = px(R.range(4, 16));
    const c0 = R() < 0.5 ? hexToRgb(R.pick(P.grass)) : R() < 0.6 ? hexToRgb(R.pick(P.dirt)) : mixRgb(hexToRgb(P.sage[0]), dirt, 0.6);
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, rgbCss(c0, 0.5)); gr.addColorStop(1, rgbCss(c0, 0));
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // the town's own ground: trodden, paler, bare
  const [bx0, bz0, bx1, bz1] = level.bounds;
  g.filter = `blur(${px(5)}px)`;
  g.fillStyle = rgbCss(mixRgb(dirt, road, 0.5), 0.85);
  g.fillRect(X(bx0 + 14), Z(bz0 + 4), px(bx1 - bx0 - 28), px(bz1 - bz0 - 6));
  g.filter = 'none';
  // the roads
  for (const r of level.roads ?? []) {
    const [ax, az] = r.from, [cx, cz] = r.to;
    g.save();
    g.filter = `blur(${px(0.9)}px)`;
    g.strokeStyle = rgbCss(road, 0.95); g.lineWidth = px(r.width); g.lineCap = 'butt';
    g.beginPath(); g.moveTo(X(ax), Z(az)); g.lineTo(X(cx), Z(cz)); g.stroke();
    g.filter = 'none';
    // wheel ruts and the hoof-worn middle
    const len = Math.hypot(cx - ax, cz - az), ux = (cx - ax) / len, uz = (cz - az) / len, nx = -uz, nz = ux;
    const RR = rng(Math.round(len * 10));
    for (let k = 0; k < 9; k++) {
      const off = RR.range(-r.width * 0.36, r.width * 0.36);
      for (const tw of [-0.72, 0.72]) {
        g.strokeStyle = rgbCss(shift(road, 0, 0.03, RR.range(-0.17, -0.08)), RR.range(0.4, 0.7)); g.lineWidth = px(RR.range(0.12, 0.22));
        g.beginPath();
        for (let s = 0; s <= len; s += 2) {
          const wob = Math.sin(s * 0.05 + k) * 0.5 + Math.sin(s * 0.13 + k * 2) * 0.2;
          const x = ax + ux * s + nx * (off + tw + wob), z = az + uz * s + nz * (off + tw + wob);
          if (s === 0) g.moveTo(X(x), Z(z)); else g.lineTo(X(x), Z(z));
        }
        g.stroke();
      }
    }
    for (let k = 0; k < len * r.width * 1.3; k++) {
      const s = RR() * len, o = RR.range(-0.5, 0.5) * r.width;
      g.fillStyle = rgbCss(shift(road, 0, 0, RR.range(-0.15, 0.06)), RR.range(0.3, 0.6));
      g.beginPath(); g.ellipse(X(ax + ux * s + nx * o), Z(az + uz * s + nz * o), px(RR.range(0.06, 0.16)), px(RR.range(0.05, 0.12)), RR() * 3, 0, 7); g.fill();
    }
    g.restore();
  }
  // darker, damper earth at the foot of every wall and round the troughs
  for (const b of level.buildings ?? []) {
    const [cx, cz] = b.at, [w, d] = b.size;
    g.filter = `blur(${px(0.7)}px)`;
    g.strokeStyle = rgbCss(shift(dirt, 0, 0.02, -0.12), 0.5); g.lineWidth = px(1.1);
    g.strokeRect(X(cx - w / 2), Z(cz - d / 2), px(w), px(d));
    g.filter = 'none';
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

function averageColour(cnv) {
  const s = canvas(8), g = s.getContext('2d');
  g.drawImage(cnv, 0, 0, 8, 8);
  const d = g.getImageData(0, 0, 8, 8).data;
  let r = 0, gg = 0, b = 0;
  for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; }
  const n = d.length / 4;
  return new THREE.Color().setRGB(r / n / 255, gg / n / 255, b / n / 255, THREE.SRGBColorSpace);
}

function ground(root, level, kit, R) {
  const detail = kit.tex('dirt');
  const avg = averageColour(detail.image);
  const m = kit.make({ map: groundMap(level, kit, R) });
  m.name = 'ground';
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uDetail = { value: detail };
    sh.uniforms.uAvg = { value: avg };
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D uDetail;\nuniform vec3 uAvg;')
      .replace('#include <map_fragment>', `#include <map_fragment>\n  diffuseColor.rgb *= mix(vec3(1.0), texture2D(uDetail, vMapUv * ${(SPAN / TILE.dirt).toFixed(1)}).rgb / uAvg, 0.7);`);
  };
  const g = new THREE.PlaneGeometry(6000, 6000, 1, 1);
  g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / SPAN + 0.5, p.getZ(i) / SPAN + 0.5);
  const mesh0 = new THREE.Mesh(g, m);
  mesh0.receiveShadow = true; mesh0.name = 'ground';
  root.add(mesh0);
}

/** True where nothing may be scattered: on a road, in or right beside a house. */
export function taken(level, x, z, margin = 0.6) {
  for (const r of level.roads ?? []) {
    const [ax, az] = r.from, [cx, cz] = r.to;
    const len2 = (cx - ax) ** 2 + (cz - az) ** 2;
    const t = Math.max(0, Math.min(1, ((x - ax) * (cx - ax) + (z - az) * (cz - az)) / len2));
    if (Math.hypot(x - (ax + t * (cx - ax)), z - (az + t * (cz - az))) < r.width / 2 + margin) return true;
  }
  for (const b of level.buildings ?? []) {
    const dep = b.porch ? (b.porch.depth ?? 2.2) : 0;
    if (Math.abs(x - b.at[0]) < b.size[0] / 2 + dep + margin && Math.abs(z - b.at[1]) < b.size[1] / 2 + dep + margin) return true;
  }
  return false;
}

/**
 * Builds a level. opts.sunWay: the way to the sun (a Vector3), so windows that face it can flare.
 * Returns the group; the plants are scattered by plants.js.
 */
export function buildTown(level, kit, opts = {}) {
  const root = new THREE.Group();
  root.name = level.id;
  const R = rng(level.seed ?? 1);
  const sunWay = opts.sunWay ?? new THREE.Vector3(-1, 0.4, 0.3).normalize();
  ground(root, level, kit, R);
  for (const b of level.buildings ?? []) building(root, kit, b, sunWay);
  for (const p of level.props ?? []) {
    const make = PROP[p.kind];
    if (!make) continue;
    const G = make(kit, R, p);
    const h = new THREE.Group();
    h.add(G);
    h.position.set(p.at[0], p.y ?? 0, p.at[1]);
    if (p.rot) h.rotation.y = (p.rot * Math.PI) / 180;
    h.name = p.kind;
    root.add(h);
  }
  return root;
}
