// What lies about to be found, one shape a kind, by the names the game has for them (Wade, GD's src/data/pickups.js):
// the weapons, their ammunition, the tonic, the canteen, the keys. Real sizes, in metres, each round its own middle.
//
//   const F = foundThings();   F.shapes['weapon-heavy'] (a geometry), F.picture (a canvas), F.show['weapon-heavy'] { tilt, scale }
//
// The weapons are the guns of the hand themselves, made with half the sides and no slanted edges (gun.js, lowly), and
// their paint is read off their pictures into the corners of the shape. The boxes wear labels from one small picture.
// One paint for all of it: the picture times the colour of the corners.   Virgil, AD, 2026-12-27.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { ARMS } from './arms.js';
import { makeRig } from './arms-kit.js';
import { lowly } from './gun.js';
import { ironShape } from './harpoon/iron.js';

const TAU = Math.PI * 2, DEG = Math.PI / 180, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const INK = '#2b211b', BUFF = '#d9c491', GREEN = '#48573f', BLUE = '#2f5563', BRASS = '#c79a45', BRASSD = '#8d6a30', LEAD = '#878c90', PINE = '#b98a52', PINED = '#8f683c', IRON = '#66707a', PAPER = '#a5763f', CORD = '#cdb98a', FUSE = '#d8c79c', ROPE = '#bd9c5f', ROPED = '#7f6037', AMBER = '#9a5a1e', WOOL = '#58707a', STRAW = '#d3ab55';

// ------------------------------------------------------------------------------------------------------- the picture
const N = 512, AT = { white: [0, 0, 12, 12], rounds: [16, 0, 200, 84], roundsLid: [16, 88, 200, 128], shells: [220, 0, 200, 84], shellsLid: [220, 88, 200, 128], big: [16, 220, 220, 60], bigLid: [240, 220, 220, 110], crate: [16, 284, 220, 96], tonic: [424, 0, 88, 120], canyon: [240, 334, 120, 170], canteen: [364, 334, 146, 146], oil: [16, 384, 64, 124], oilbox: [84, 384, 152, 62] };
export function picture() {
  const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, N, N);
  const box = (k, paper, draw) => { const [x, y, w, h] = AT[k]; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); g.fillStyle = paper; g.fillRect(0, 0, w, h); draw(w, h); g.restore(); };
  const say = (t, x, y, size, w, ink = INK, font = 'Georgia, serif') => { g.save(); g.translate(x, y); g.fillStyle = ink; g.font = `900 ${size}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; const m = g.measureText(t).width; if (w) g.scale(Math.min(1.4, w / m), 1); g.fillText(t, 0, 0); g.restore(); };
  const rule = (x, y, w, h, ink) => { g.fillStyle = ink; g.fillRect(x, y, w, h); }, frame = (w, h, ink, d = 5, l = 3) => { g.strokeStyle = ink; g.lineWidth = l; g.strokeRect(d, d, w - 2 * d, h - 2 * d); };
  const cartridge = (x, y, l, h, ink) => { g.fillStyle = ink; g.beginPath(); g.moveTo(x, y - h * 0.62); g.lineTo(x + l * 0.06, y - h * 0.62); g.lineTo(x + l * 0.06, y - h / 2); g.lineTo(x + l * 0.62, y - h / 2); g.quadraticCurveTo(x + l * 0.94, y - h * 0.44, x + l, y); g.quadraticCurveTo(x + l * 0.94, y + h * 0.44, x + l * 0.62, y + h / 2); g.lineTo(x + l * 0.06, y + h / 2); g.lineTo(x + l * 0.06, y + h * 0.62); g.lineTo(x, y + h * 0.62); g.fill(); };
  // the six-shooter's, the lady's pistol's and the repeater's: buff paper, brown ink
  box('rounds', BUFF, (w, h) => { frame(w, h, INK); say('ROUNDS', w / 2, 36, 44, 168); rule(24, 60, w - 48, 3, INK); say('FOR RIFLE & PISTOL', w / 2, 70, 12, 140); });
  box('roundsLid', BUFF, (w, h) => { frame(w, h, INK); frame(w, h, INK, 11, 1.5); say('MESA', w / 2, 32, 26, 84); say('CARTRIDGE Co.', w / 2, 53, 14, 120); cartridge(46, 80, 108, 24, INK); say('FOR RIFLE & PISTOL', w / 2, 110, 13, 150); });
  // the shotguns': green
  box('shells', GREEN, (w, h) => { frame(w, h, BUFF); say('SHELLS', w / 2, 36, 44, 160, BUFF); rule(24, 60, w - 48, 3, BUFF); say('FOR SHOTGUNS', w / 2, 70, 12, 110, BUFF); });
  box('shellsLid', GREEN, (w, h) => { frame(w, h, BUFF); g.fillStyle = BUFF; g.beginPath(); g.ellipse(w / 2, 58, 74, 38, 0, 0, TAU); g.fill(); g.fillStyle = GREEN; g.beginPath(); g.moveTo(w / 2 - 50, 62); g.quadraticCurveTo(w / 2 - 14, 40, w / 2 + 14, 54); g.lineTo(w / 2 + 44, 34); g.lineTo(w / 2 + 34, 58); g.quadraticCurveTo(w / 2 + 20, 80, w / 2 - 20, 76); g.lineTo(w / 2 - 56, 82); g.lineTo(w / 2 - 38, 70); g.fill(); g.beginPath(); g.arc(w / 2 + 26, 47, 8, 0, TAU); g.fill(); say('QUAIL BRAND', w / 2, 110, 19, 140, BUFF); });
  // the buffalo rifle's and the heavy revolver's: blue
  box('big', BLUE, (w, h) => { frame(w, h, BUFF, 4, 2.5); say('HEAVY ROUNDS', w / 2, 31, 30, 186, BUFF); });
  box('bigLid', BLUE, (w, h) => { frame(w, h, BUFF); cartridge(24, 40, 172, 26, BUFF); say('HEAVY ROUNDS', w / 2, 82, 24, 160, BUFF); });
  box('crate', PINE, (w, h) => { for (let i = 0; i < 26; i++) { g.fillStyle = i % 3 ? PINED : '#cda067'; g.globalAlpha = 0.4; g.fillRect((i * 83) % w, (i * 37) % h, 30 + ((i * 29) % 60), 1.6); } g.globalAlpha = 1; rule(0, h / 2 - 1.5, w, 3, '#5b3f25'); say('CANYON QUEEN', w / 2, 24, 23, 176); say('DYNAMITE', w / 2, 71, 38, 184); });
  box('tonic', '#e6d6ab', (w, h) => { frame(w, h, INK, 4, 2); say('OLD HOLLOW', w / 2, 22, 12, 68); say('TONIC', w / 2, 48, 28, 72); g.fillStyle = INK; g.beginPath(); g.arc(w / 2, 82, 13, 0, TAU); g.fill(); g.fillStyle = '#e6d6ab'; for (let i = 0; i < 8; i++) { g.save(); g.translate(w / 2, 82); g.rotate((i * TAU) / 8); g.fillRect(-1.2, -11, 2.4, 7); g.restore(); } say('for the nerves', w / 2, 107, 10, 62); });
  box('canyon', PAPER, (w, h) => { for (let i = 0; i < 40; i++) { g.fillStyle = i % 2 ? '#8d6233' : '#bb8b51'; g.globalAlpha = 0.35; g.fillRect((i * 47) % w, (i * 71) % h, 5 + (i % 5) * 3, 3); } g.globalAlpha = 1; for (const x of [0, w / 2]) { g.fillStyle = '#e2d2a4'; g.fillRect(x + 5, 40, w / 2 - 10, 76); g.strokeStyle = INK; g.lineWidth = 1.6; g.strokeRect(x + 8, 43, w / 2 - 16, 70); say('No.1', x + w / 4, 84, 26, 40); say('CANYON', x + w / 4, 54, 9, 38); say('QUEEN', x + w / 4, 64, 9, 34); } });
  // lamp oil: one side of the bottle from its foot to its shoulder; the front of its crate
  box('oil', '#a87c34', (w, h) => { const y = (mm) => h * (1 - (mm + 50) / 170), side = (u0, u1, a, b, k) => rule(w * u0, y(b), w * (u1 - u0), y(a) - y(b), k); side(0, 1, 79, 120, '#86ae9c'); side(0, 1, -50, -38, '#7a581f'); side(0, 0.1, -50, 79, '#73531f'); side(0.9, 1, -50, 79, '#73531f'); side(0.14, 0.2, -36, 70, '#e6c273'); side(0, 0.1, 79, 120, '#64907f'); side(0.9, 1, 79, 120, '#64907f'); side(0.16, 0.24, 84, 104, '#eaf6e6'); side(0, 1, 75, 79, '#fbe9b4'); side(0.14, 0.86, 3, 68, '#d6c79b'); g.strokeStyle = '#26303a'; g.lineWidth = 1.4; g.strokeRect(w * 0.18, y(64), w * 0.64, y(7) - y(64)); say('LAMP', w / 2, y(55), 12, w * 0.54, '#26303a'); say('OIL', w / 2, y(40), 12, w * 0.4, '#26303a'); g.fillStyle = '#26303a'; g.beginPath(); g.ellipse(w / 2, y(20), 6, 4, 0, 0, TAU); g.fill(); g.fillRect(w / 2 - 5, y(12), 10, 2.4); g.fillRect(w / 2 - 1.4, y(20), 2.8, 6); g.beginPath(); g.moveTo(w / 2, y(34)); g.lineTo(w / 2 + 2.4, y(27)); g.lineTo(w / 2 - 2.4, y(27)); g.fill(); });
  box('oilbox', PINE, (w, h) => { for (let i = 0; i < 18; i++) { g.fillStyle = i % 3 ? PINED : '#cda067'; g.globalAlpha = 0.4; g.fillRect((i * 83) % w, (i * 37) % h, 24 + ((i * 29) % 40), 1.6); } g.globalAlpha = 1; say('LAMP OIL', w / 2, 24, 30, 130); say('MESA WORKS', w / 2, 47, 14, 92); });
  box('canteen', WOOL, (w, h) => { for (const [r, k] of [[70, '#4b6069'], [56, '#667f89'], [42, WOOL], [28, '#667f89'], [14, WOOL]]) { g.fillStyle = k; g.beginPath(); g.arc(w / 2, h / 2, r, 0, TAU); g.fill(); } });
  return c;
}
// ---------------------------------------------------------------------------------------------------------- the shapes
const uvOf = (k, u, v) => { const [x, y, w, h] = AT[k], e = 1.5; return [(x + e + u * (w - 2 * e)) / N, 1 - (y + e + (1 - v) * (h - 2 * e)) / N]; }, WHITE = uvOf('white', 0.5, 0.5);
/** A shape in one colour, or with a piece of the picture on the faces that `on` picks: (normal, uv, position) => [name, u, v] or null. */
function dress(g0, color, on = null, flat = true) {
  let g = g0.index ? g0.toNonIndexed() : g0; if (flat) { g.deleteAttribute('normal'); g.computeVertexNormals(); }
  const p = g.attributes.position, nn = g.attributes.normal, uv0 = g.attributes.uv, n = p.count, uv = new Float32Array(n * 2), col = new Float32Array(n * 3), k = new THREE.Color(color);
  for (let i = 0; i < n; i++) { const f = i - (i % 3), at = on?.([nn.getX(f), nn.getY(f), nn.getZ(f)], uv0 ? [uv0.getX(i), uv0.getY(i)] : [0, 0], [p.getX(i), p.getY(i), p.getZ(i)]); uv.set(at ? uvOf(at[0], at[1], at[2]) : WHITE, i * 2); col.set(at ? [1, 1, 1] : [k.r, k.g, k.b], i * 3); }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', p.clone()); out.setAttribute('normal', nn.clone()); out.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); out.setAttribute('color', new THREE.BufferAttribute(col, 3)); return out;
}
const box = (w, h, d, x, y, z, color, on, turn) => { const g = new THREE.BoxGeometry(w, h, d); if (turn) turn(g); g.translate(x, y, z); return dress(g, color, on); };
const rod = (r0, r1, h, x, y, z, color, n = 7, open = false) => dress(new THREE.CylinderGeometry(r1, r0, h, n, 1, open).translate(x, y + h / 2, z), color);
/** A carton with its lid thrown back: its front and its lid say what is in it. */
function carton(w, h, d, color, front, lid, dark) {
  const t = 0.004, out = [], face = (k) => (nn, uv) => (Math.abs(nn[2]) > 0.9 && nn[2] > 0 ? [k, uv[0], uv[1]] : null);
  out.push(box(w, h, t, 0, h / 2, d / 2 - t / 2, color, face(front)), box(w, h, t, 0, h / 2, -d / 2 + t / 2, color), box(t, h, d, -w / 2 + t / 2, h / 2, 0, color), box(t, h, d, w / 2 - t / 2, h / 2, 0, color), box(w - t, 0.004, d - t, 0, h * 0.62, 0, dark));
  const L = new THREE.BoxGeometry(w, d * 0.94, t); L.translate(0, d * 0.47, 0); const g = dress(L, color, (nn, uv) => (nn[2] > 0.9 ? [lid, uv[0], uv[1]] : null)); g.rotateX(-16 * DEG); g.translate(0, h - 0.004, -d / 2 + 0.002); out.push(g); return out;
}
const HOLD = { rounds: [4, 3, 0.0125], shells: [3, 2, 0.022] };
function heads(kind, w, h, d) { const [nx, nz, r] = HOLD[kind], out = []; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = ((i + 0.5) / nx - 0.5) * (w - 0.02), z = ((j + 0.5) / nz - 0.5) * (d - 0.016), up = 0.006 * ((i * 5 + j * 3) % 3); out.push(rod(r, r, 0.03, x, h - 0.022 + up, z, BRASS, 8), rod(r * 0.36, r * 0.36, 0.0012, x, h + 0.008 + up, z, BRASSD, 6)); } return out; }
/** A long round standing: case, neck and lead. */
const longRound = (x, y, z, lean) => { const g = mergeGeometries([[0.0125, 0.0125, 0.066, 0, BRASS], [0.0125, 0.0095, 0.010, 0.066, BRASS], [0.0092, 0.0085, 0.018, 0.076, LEAD], [0.0085, 0.0035, 0.016, 0.094, LEAD]].map(([a, b, l, up, k]) => rod(a, b, l, 0, up, 0, k, 7, up < 0.09))); g.rotateZ(lean); g.translate(x, y, z); return g; };
/** A stick of dynamite standing from y = 0, its label round it, its fuse bent over. */
function stick(L = 0.196, r = 0.0165, spin = 0, bend = 0.03) {
  const out = [], body = new THREE.CylinderGeometry(r, r, L, 8, 1, true).translate(0, L / 2, 0); out.push(dress(body, '#ffffff', (nn, uv) => ['canyon', uv[0], uv[1]]), rod(r, r * 0.45, 0.007, 0, L, 0, PAPER, 8), dress(new THREE.CylinderGeometry(r, r * 0.45, 0.006, 8).translate(0, -0.003, 0), PAPER));
  const pts = [[0, L + 0.004, 0], [bend * 0.3, L + 0.03, 0], [bend, L + 0.055, 0.004]]; out.push(tube(pts, 0.0028, 5, () => FUSE)); const g = mergeGeometries(out); g.rotateY(spin); return g;
}
/** A bottle of lamp oil standing round y = 0 as it stands in the hand (arms-oil.js), a rag in its neck. */
function bottleOil(spin = 0, tail = true) {
  const R = 0.029, c = 0.0075, out = [], ring = (y, r, k) => { const p = []; for (const [sx, sz] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) { const a = [sx * r, y, sz * (r - k)], b = [sx * (r - k), y, sz * r]; p.push(...(sx * sz > 0 ? [b, a] : [a, b])); } return p; }; // eight corners, to the right as one looks at it
  const band = (lo, hi, on, color) => { const pos = [], uv = []; for (let i = 0; i < 8; i++) { const [A, B, C, D] = [lo[i], lo[(i + 1) % 8], hi[(i + 1) % 8], hi[i]], [u0, u1] = i % 2 ? [0.1, 0.9] : [0.92, 1], v = (y) => (y * 1000 + 50) / 170; for (const [p, u] of [[A, u0], [B, u1], [C, u1], [A, u0], [C, u1], [D, u0]]) { pos.push(...p); uv.push(u, v(p[1])); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return dress(g, color, on ? (nn, q) => ['oil', q[0], Math.min(1, Math.max(0, q[1]))] : null); };
  const foot = ring(-0.05, R, c), top = ring(0.097, R, c), neck = ring(0.118, 0.0135, 0.0075), lip = ring(0.143, 0.0135, 0.0075); out.push(band(foot, top, true, '#ffffff'), band(top, neck, false, '#93bba8'), band(neck, lip, false, '#a3c9b5'), rod(0.0165, 0.0165, 0.008, 0, 0.136, 0, '#bfdcc9', 6, true), rod(0.0155, 0.0155, 0.004, 0, 0.125, 0, CORD, 6, true));
  out.push(dress(new THREE.CylinderGeometry(0.0125, 0.0145, 0.018, 6, 1, true).translate(0, 0.151, 0), '#a08a60'), dress(new THREE.ConeGeometry(0.0125, 0.024, 6, 1, true).translate(0.002, 0.172, 0), '#d2c5a4'));
  if (tail) out.push(box(0.003, 0.05, 0.022, 0.0245, 0.124, 0, '#c6b893', null, (g) => g.rotateZ(0.26)), box(0.022, 0.003, 0.02, 0.012, 0.149, 0, '#dcd0b0', null, (g) => g.rotateZ(-0.12)));
  const g = mergeGeometries(out); g.rotateY(spin); return g;
}
/** A cord through points, five-sided, its colour by the step and the side: so a rope shows its twist. */
function tube(pts, r, sides, color, shut = false) {
  const P = pts.map((p) => V(...p)), n = P.length, rings = P.map((p, i) => { const a = P[shut ? (i + n - 1) % n : Math.max(0, i - 1)], b = P[shut ? (i + 1) % n : Math.min(n - 1, i + 1)], T = b.clone().sub(a).normalize(), u = V(0, 0, 1).addScaledVector(T, -T.z); if (u.lengthSq() < 1e-4) u.set(1, 0, 0).addScaledVector(T, -T.x); u.normalize(); const v = T.clone().cross(u); return Array.from({ length: sides }, (_, j) => p.clone().addScaledVector(u, r * Math.cos((j / sides) * TAU)).addScaledVector(v, r * Math.sin((j / sides) * TAU))); });
  const by = new Map(), m = shut ? n : n - 1; for (let i = 0; i < m; i++) for (let j = 0; j < sides; j++) { const a = rings[i][j], b = rings[i][(j + 1) % sides], c = rings[(i + 1) % n][(j + 1) % sides], d = rings[(i + 1) % n][j], k = color(i, j); if (!by.has(k)) by.set(k, []); by.get(k).push(...[a, b, c, a, c, d].flatMap((p) => p.toArray())); }
  return mergeGeometries([...by].map(([k, xs]) => dress(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(xs, 3)), k)));
}
const strands = (i, j) => ((i + j) % 3 === 0 ? ROPED : ROPE);

// ------------------------------------------------------------------------------- the guns, read off those in the hand
const pixels = new Map(), look = (c) => { if (!pixels.has(c)) pixels.set(c, c.getContext('2d').getImageData(0, 0, c.width, c.height)); return pixels.get(c); };
const SKIP = /hand|arm$|round|case\d|case$|seated|spare|cigar|^in\d|^out\d|burning|line|coil|loop|sleeve|cuff|^[RL]_/;
/** The shape of a gun of the hand at rest, half its sides, its paint in its corners. light: the pictures are painted for the light on the hand; out here they need more. */
function gunShape(id, light = 1.55) {
  lowly(2); const root = makeRig(ARMS[id]); lowly(false); root.updateMatrixWorld(true); const out = [], back = root.matrixWorld.clone().invert();
  root.traverse((o) => { if (!o.isMesh || !o.material.map) return; for (let p = o; p && p !== root; p = p.parent) if ((id === 'pair' && /^(gate|rod)[RL]?$/.test(p.name)) || SKIP.test(p.name) && !/^gun|^barrels|^cylinder/.test(p.name)) return;
    const m = back.clone().multiply(o.matrixWorld), s = V().setFromMatrixScale(m); if (s.x < 0.1) return;
    const img = look(o.material.map.image), g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()), uv = g.attributes.uv, n = uv.count, col = new Float32Array(n * 3), white = new Float32Array(n * 2), c = new THREE.Color();
    for (let i = 0; i < n; i++) { // a small patch of the picture round the corner
      const u = uv.getX(i), v = uv.getY(i), X = Math.round(u * img.width), Y = Math.round((o.material.map.flipY ? 1 - v : v) * img.height); let r = 0, gg = 0, b = 0, k = 0;
      for (let y = -4; y <= 4; y += 2) for (let x = -4; x <= 4; x += 2) { const at = (Math.min(img.height - 1, Math.max(0, Y + y)) * img.width + Math.min(img.width - 1, Math.max(0, X + x))) * 4; r += img.data[at]; gg += img.data[at + 1]; b += img.data[at + 2]; k++; }
      c.setRGB(r / k / 255, gg / k / 255, b / k / 255, THREE.SRGBColorSpace); col.set([c.r, c.g, c.b].map((q) => Math.min(1, q * light)), i * 3); white.set(WHITE, i * 2);
    }
    const q = new THREE.BufferGeometry(); for (const k of ['position', 'normal']) q.setAttribute(k, g.attributes[k].clone()); q.setAttribute('uv', new THREE.BufferAttribute(white, 2)); q.setAttribute('color', new THREE.BufferAttribute(col, 3)); q.applyMatrix4(m); out.push(q);
  });
  return mergeGeometries(out);
}
/** The irons of a bundle without their rings (the last 21 pairs): too small to see, and there are four of them. */
const cutRing = (g) => { const n = g.attributes.position.count - 7 * 3 * 2 * 3, o = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'uv', 'color']) { const a = g.attributes[k]; o.setAttribute(k, new THREE.BufferAttribute(a.array.slice(0, n * a.itemSize), a.itemSize)); } return o; };
/** Rockets in a bunch: [how far it leans, how far forward, how it is turned about its stick], bound with string where they are held. */
function rockets(list, bound) { const one = gunShape('rocket', 1.3), out = list.map(([lean, z, turn]) => one.clone().rotateY(turn).translate(0, 0.06, z).rotateZ(-lean)); if (bound) out.push(tube(Array.from({ length: 14 }, (_, i) => { const a = (i / 13) * TAU * 2; return [Math.cos(a) * 0.017, -0.012 + i * 0.0011, 0.005 + Math.sin(a) * 0.016]; }), 0.0024, 4, strands)); return mergeGeometries(out); }
const middle = (g) => { g.computeBoundingBox(); const c = g.boundingBox.getCenter(V()); g.translate(-c.x, -c.y, -c.z); return g; };

const MAKE = {
  'weapon-rifle': () => gunShape('rifle'), 'weapon-shotgun': () => gunShape('shotgun'), 'weapon-sawnoff': () => gunShape('sawnoff'), 'weapon-longrifle': () => gunShape('longrifle'), 'weapon-heavy': () => gunShape('heavy', 1.25), 'weapon-derringer': () => gunShape('derringer', 1.0), knife: () => gunShape('knife'), 'weapon-axe': () => gunShape('axe'),
  // two of them, crossed: one behind the other, the grips down and out
  'weapon-revolver': () => onePistol()(true),
  'weapon-pair': () => { const pick = onePistol();
    const a = pick(true), b = pick(false); a.rotateX(-0.62).translate(0.024, 0, 0); b.rotateY(Math.PI).rotateX(0.62).translate(-0.024, 0, 0); return mergeGeometries([a, b]); },
  'weapon-lasso': () => { const out = []; for (let k = 0; k < 4; k++) { const R = 0.150 + 0.007 * ((k * 2) % 3), x = -0.021 + k * 0.014, n = 22; out.push(tube(Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU + k; return [x + 0.004 * Math.sin(a * 2 + k), R * Math.cos(a), R * 0.94 * Math.sin(a)]; }), 0.0085, 5, strands, true)); }
    for (let i = 0; i < 4; i++) out.push(tube(Array.from({ length: 7 }, (_, j) => { const a = (j / 7) * TAU; return [0.036 * Math.cos(a), 0.153 + 0.022 * Math.sin(a), -0.024 + i * 0.016]; }), 0.0085, 5, strands, true)); // the wraps that hold the coil together
    out.push(tube([[0.03, 0.15, 0.03], [0.036, 0.09, 0.05], [0.03, 0.02, 0.062], [0.034, -0.05, 0.055]], 0.0085, 5, strands)); out.push(dress(new THREE.TorusGeometry(0.017, 0.008, 5, 8).rotateY(Math.PI / 2).translate(0.034, -0.07, 0.052), '#7a4f31')); return mergeGeometries(out); },
  'weapon-dynamite': () => { const w = 0.34, h = 0.15, d = 0.22, t = 0.014, out = [], side = (nn, uv) => (Math.abs(nn[2]) > 0.9 ? ['crate', uv[0], uv[1]] : null); out.push(box(w, h, t, 0, h / 2, d / 2 - t / 2, PINED, side), box(w, h, t, 0, h / 2, -d / 2 + t / 2, PINED, side), box(t, h, d - 2 * t, -w / 2 + t / 2, h / 2, 0, PINED), box(t, h, d - 2 * t, w / 2 - t / 2, h / 2, 0, PINED), box(w - 2 * t, 0.01, d - 2 * t, 0, h * 0.60, 0, STRAW));
    for (let i = 0; i < 26; i++) { const a = i * 2.4, g = new THREE.BoxGeometry(0.05 + 0.03 * ((i * 7) % 3) / 2, 0.003, 0.005).rotateZ(0.25 * Math.sin(i * 3.1)).rotateY(a).translate((((i * 61) % 100) / 100 - 0.5) * (w - 0.08), h * 0.66 + 0.012 * ((i * 5) % 4) / 3, (((i * 37) % 100) / 100 - 0.5) * (d - 0.07)); out.push(dress(g, i % 3 ? STRAW : '#b98d3f')); }
    for (let i = 0; i < 4; i++) { const g = stick(0.19, 0.0175, 1.2 + i, 0.03); g.rotateZ(-Math.PI / 2 + 0.05); g.translate(-0.115 + 0.006 * i, h * 0.80 + 0.004 * (i % 2), -0.066 + i * 0.043); out.push(g); }
    for (const x of [-1, 1]) out.push(box(0.02, 0.028, d * 0.6, x * (w / 2 + 0.01), h * 0.62, 0, PINED)); return mergeGeometries(out); },
  'ammo-dynamite': () => { const out = [-1, 1].map((s) => stick(0.196, 0.0185, s > 0 ? 0.5 : -2.4, 0.034).translate(s * 0.0186, 0.002 * s, 0)); for (const y of [0.052, 0.140]) out.push(tube(Array.from({ length: 10 }, (_, j) => { const a = (j / 10) * TAU, c = Math.cos(a); return [(c > 0 ? 1 : -1) * 0.0186 * (Math.abs(c) > 0.2 ? 1 : 0) + 0.0205 * c, y, 0.0205 * Math.sin(a)]; }), 0.0032, 4, () => CORD, true)); const g = mergeGeometries(out); return g; },
  // a small open crate of three, standing in straw
  'weapon-oil': () => { const w = 0.27, h = 0.112, d = 0.112, t = 0.011, out = [], front = (nn, uv) => (Math.abs(nn[2]) > 0.9 ? ['oilbox', uv[0], uv[1]] : null); out.push(box(w, h, t, 0, h / 2, d / 2 - t / 2, PINED, front), box(w, h, t, 0, h / 2, -d / 2 + t / 2, PINED, front), box(t, h + 0.02, d - 2 * t, -w / 2 + t / 2, h / 2 + 0.01, 0, PINED), box(t, h + 0.02, d - 2 * t, w / 2 - t / 2, h / 2 + 0.01, 0, PINED), dress(new THREE.PlaneGeometry(w - 2 * t, d - 2 * t).rotateX(-Math.PI / 2).translate(0, h * 0.8, 0), STRAW));
    for (let i = 0; i < 6; i++) out.push(dress(new THREE.BoxGeometry(0.06, 0.003, 0.005).rotateZ(0.3 * Math.sin(i * 3.1)).rotateY(i * 2.4).translate((((i * 61) % 100) / 100 - 0.5) * (w - 0.08), h * 0.84 + 0.008 * (i % 3), (((i * 37) % 100) / 100 - 0.5) * (d - 0.05)), i % 3 ? STRAW : '#b98d3f'));
    [-0.078, 0.002, 0.079].forEach((x, i) => out.push(bottleOil([0.12, -0.2, 0.06][i], i !== 1).rotateZ([0.05, 0, -0.06][i]).translate(x, 0.066 + 0.004 * i, 0.002 * (i - 1)))); return mergeGeometries(out); },
  'ammo-oil': () => { const g = mergeGeometries([bottleOil(0.2).translate(0.036, 0, 0.004), bottleOil(2.9).translate(-0.036, 0, -0.004)]); return g; },
  'weapon-harpoon': () => gunShape('harpoon'),
  'weapon-quick': () => gunShape('quick', 1.25), 'weapon-marshal': () => gunShape('marshal', 1.25), 'weapon-nine': () => gunShape('nine', 1.25), 'weapon-thirty': () => gunShape('thirty'), 'weapon-broom': () => gunShape('broom'), 'weapon-hayfork': () => gunShape('hayfork'), 'weapon-hook': () => gunShape('hook'), 'weapon-anchor': () => gunShape('anchor'),
  'weapon-rocket': () => rockets([[-0.30, 0.0, -0.4], [0.02, 0.012, 0.5], [0.34, 0.004, 1.3]], true), 'ammo-rocket': () => rockets([[-0.13, 0, -0.3], [0.13, 0.006, 0.7]], true),
  // four irons in a bundle, their points up, tied twice with tarred cord
  'ammo-harpoon': () => { const out = [[-0.021, -0.015, 0, 0.3], [0.022, -0.014, 0.034, -0.9], [-0.016, 0.021, 0.05, 1.7], [0.019, 0.019, 0.012, 2.6]].map(([x, z, up, spin]) => { const g = ironShape(THREE, 5), n = g.attributes.position.count, w = new Float32Array(n * 2); for (let k = 0; k < n; k++) w.set(WHITE, k * 2); g.setAttribute('uv', new THREE.BufferAttribute(w, 2)); return cutRing(g).rotateX(-Math.PI / 2).rotateY(spin).rotateZ(up * 0.4 - 0.01).rotateX(0.008 - up * 0.3).translate(x, up, z); });
    for (const y of [-0.62, -0.80]) out.push(tube(Array.from({ length: 7 }, (_, j) => { const a = (j / 7) * TAU + y; return [0.047 * Math.cos(a), y + 0.004 * Math.sin(a * 2), 0.045 * Math.sin(a)]; }), 0.0085, 3, () => '#5a4a38', true)); return mergeGeometries(out.map((g) => { for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k); return g; })); },
  'ammo-revolver': () => { const w = 0.150, h = 0.072, d = 0.104; return mergeGeometries([...carton(w, h, d, BUFF, 'rounds', 'roundsLid', '#6b5433'), ...heads('rounds', w, h, d)]); },
  'ammo-shotgun': () => { const w = 0.156, h = 0.080, d = 0.110; return mergeGeometries([...carton(w, h, d, GREEN, 'shells', 'shellsLid', '#26331f'), ...heads('shells', w, h, d)]); },
  'ammo-longrifle': () => { const w = 0.182, h = 0.052, d = 0.062; return mergeGeometries([...carton(w, h, d, BLUE, 'big', 'bigLid', '#1c343d').slice(0, 5), ...[0, 1, 2, 3, 4].map((i) => longRound((i - 2) * 0.033, h * 0.62 - 0.02, 0, [0.05, -0.04, 0, 0.06, -0.07][i]))]); },
  tonic: () => { const out = [rod(0.030, 0.030, 0.100, 0, 0, 0, AMBER, 8), rod(0.030, 0.0125, 0.022, 0, 0.100, 0, '#b8722b', 8), rod(0.0115, 0.0115, 0.028, 0, 0.122, 0, AMBER, 8), rod(0.0155, 0.0155, 0.009, 0, 0.147, 0, '#7a4516', 8), rod(0.0095, 0.011, 0.018, 0, 0.156, 0, '#c29a66', 7)]; out.push(dress(new THREE.CylinderGeometry(0.0306, 0.0306, 0.074, 8, 1, true).translate(0, 0.050, 0), '#ffffff', (nn, uv) => ['tonic', (uv[0] * 2) % 1.0001, uv[1]])); return mergeGeometries(out); },
  canteen: () => { const face = (k) => (nn, uv, p) => (Math.abs(nn[2]) > 0.55 ? ['canteen', 0.5 + (p[0] / 0.098) * 0.48, 0.5 + (p[1] / 0.098) * 0.48] : null), n = 14, out = [];
    out.push(dress(new THREE.CylinderGeometry(0.096, 0.096, 0.026, n, 1, true).rotateX(Math.PI / 2), '#4b6069')); for (const s of [1, -1]) out.push(dress(new THREE.CylinderGeometry(s > 0 ? 0.060 : 0.096, s > 0 ? 0.096 : 0.060, 0.016, n, 1, false).rotateX(Math.PI / 2).translate(0, 0, s * 0.021), WOOL, face(s)));
    out.push(rod(0.014, 0.012, 0.022, 0, 0.092, 0, '#a9aeb0', 7), rod(0.010, 0.012, 0.016, 0, 0.114, 0, '#c29a66', 7), tube([[0.012, 0.126, 0], [0.026, 0.118, 0.006], [0.030, 0.10, 0.010], [0.026, 0.088, 0.012]], 0.0022, 4, () => '#8f979b'));
    out.push(tube(Array.from({ length: 15 }, (_, i) => { const a = -0.95 + (i / 14) * (Math.PI + 1.9); return [0.101 * Math.cos(a) * (Math.sin(a) > 0.4 ? 1 + (Math.sin(a) - 0.4) * 0.22 : 1), 0.101 * Math.sin(a) + (Math.sin(a) > 0.5 ? (Math.sin(a) - 0.5) * 0.17 : 0), 0]; }), 0.0085, 4, () => '#8a5a34')); return mergeGeometries(out); },
  'key-iron': () => key('iron'), 'key-brass': () => key('brass'), 'key-gate': () => key('gate'), 'key-silver': () => key('silver'), 'key-gold': () => key('gold'),
};
/** Five keys, each told by its shape alone: the ring of the bow, the cut of the bit, and what is tied to it. The same five signs stand in the corner of the screen (ways/keysigns.js). */
const TAG = { wood: '#b07a42', hide: '#7d5534', blue: '#4f8696', cream: '#eadcb4', green: '#4a7a62' };
const ring = (r, t, x, y, k, n = 10, sx = 1, sy = 1, sides = 4) => dress(new THREE.TorusGeometry(r, t, sides, n).scale(sx, sy, 1).translate(x, y, 0), k);
const flat = (pts, d, k, z = 0) => dress(new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), { depth: d, bevelEnabled: false }).translate(0, 0, z - d / 2), k);
/** What hangs from the bow on a bit of cord: from (x, y) down to the tag's own place. */
const cord = (x, y, x1, y1) => { const dx = x1 - x, dy = y1 - y, L = Math.hypot(dx, dy); return dress(new THREE.CylinderGeometry(0.0022, 0.0022, L, 4, 1, true).rotateZ(Math.atan2(-dx, dy)).translate((x + x1) / 2, (y + y1) / 2, 0.004), CORD); };
const KEYS = {
  // brass: a round ring, a broad bit cut once; a round disc of brass with a hole
  brass: () => [ring(0.026, 0.0058, 0, 0.076, BRASS, 12), rod(0.0095, 0.0095, 0.007, 0, 0.043, 0, BRASSD, 6), rod(0.0056, 0.0056, 0.106, 0, -0.06, 0, BRASS, 6), flat([[0.004, -0.056], [0.032, -0.056], [0.032, -0.042], [0.02, -0.042], [0.02, -0.034], [0.032, -0.034], [0.032, -0.02], [0.004, -0.02]], 0.006, BRASS), cord(0.02, 0.058, 0.042, 0.03), rod(0.019, 0.019, 0.005, 0, 0, 0, '#e0b45c', 9).rotateX(Math.PI / 2).translate(0.044, 0.008, 0.002)],
  // iron: a square bow, heavy, two flags on the bit; a block of wood, as a jailer has it
  iron: () => [ring(0.034, 0.0068, 0, 0.074, IRON, 4, 1, 1, 4).rotateZ(Math.PI / 4).translate(0.0523, 0.0217, 0), rod(0.0105, 0.0105, 0.012, 0, 0.036, 0, '#4c555e', 6), rod(0.0072, 0.0072, 0.1, 0, -0.06, 0, IRON, 6), flat([[0.005, -0.056], [0.034, -0.056], [0.034, -0.043], [0.005, -0.043]], 0.007, IRON), flat([[0.005, -0.035], [0.026, -0.035], [0.026, -0.022], [0.005, -0.022]], 0.007, IRON), cord(-0.02, 0.054, -0.036, 0.032), box(0.022, 0.062, 0.012, -0.038, 0.002, 0.003, TAG.wood), box(0.0225, 0.006, 0.0125, -0.038, 0.02, 0.003, '#7f542c')],
  // the gate's: the longest, a great open ring, a bit like a cross; a strap of hide through the ring
  gate: () => [ring(0.034, 0.0052, 0, 0.098, '#8c6a4a', 14), rod(0.0088, 0.0088, 0.008, 0, 0.055, 0, '#5f4632', 6), rod(0.0062, 0.0062, 0.148, 0, -0.092, 0, '#8c6a4a', 6), flat([[0.004, -0.084], [0.012, -0.084], [0.012, -0.071], [0.034, -0.071], [0.034, -0.057], [0.012, -0.057], [0.012, -0.044], [0.004, -0.044]], 0.006, '#8c6a4a'), box(0.016, 0.022, 0.017, -0.026, 0.079, 0, TAG.hide, null, (g) => g.rotateZ(-0.5)), flat([[-0.046, 0.074], [-0.03, 0.068], [-0.034, -0.004], [-0.045, 0.006], [-0.054, -0.002]], 0.004, TAG.hide, 0.006)],
  // silver: three small rings like a clover, a comb of three teeth; a blue plate with a pointed foot
  silver: () => [...[[-0.0155, 0.07], [0.0155, 0.07], [0, 0.095]].map(([x, y]) => ring(0.0135, 0.0045, x, y, '#a9b6bd', 7)), rod(0.0088, 0.0088, 0.006, 0, 0.046, 0, '#8f9ba2', 6), rod(0.005, 0.005, 0.108, 0, -0.06, 0, '#a9b6bd', 6), ...[-0.054, -0.04, -0.026].map((y) => flat([[0.003, y], [0.027, y], [0.027, y + 0.008], [0.003, y + 0.008]], 0.005, '#a9b6bd')), cord(0.022, 0.06, 0.04, 0.036), flat([[0.028, 0.036], [0.054, 0.036], [0.054, -0.004], [0.041, -0.018], [0.028, -0.004]], 0.005, TAG.blue, 0.003), flat([[0.034, 0.028], [0.048, 0.028], [0.048, 0.023], [0.034, 0.023]], 0.007, TAG.cream, 0.003)],
  // gold: a crown for a bow, teeth to both sides; a pale card with a star in green
  gold: () => { const K = '#f0b93e', star = Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 0.0045 : 0.0105; return [-0.042 + Math.cos(a) * r, 0.006 + Math.sin(a) * r]; }); return [flat([[-0.028, 0.052], [0.028, 0.052], [0.036, 0.1], [0.017, 0.079], [0, 0.108], [-0.017, 0.079], [-0.036, 0.1]], 0.008, K), box(0.062, 0.008, 0.0125, 0, 0.056, 0, '#c98f2a'), ...[[-0.036, 0.103], [0, 0.112], [0.036, 0.103]].map(([x, y]) => dress(new THREE.OctahedronGeometry(0.0078).translate(x, y, 0), '#ffe08a')), rod(0.0092, 0.0092, 0.007, 0, 0.042, 0, '#c98f2a', 6), rod(0.0056, 0.0056, 0.102, 0, -0.058, 0, K, 6), ...[-1, 1].map((s) => flat((s > 0 ? (p) => p : (p) => p.map(([x, y]) => [-x, y]).reverse())([[0.003, -0.054], [0.024, -0.054], [0.024, -0.043], [0.013, -0.036], [0.024, -0.029], [0.024, -0.018], [0.003, -0.018]]), 0.006, K)), cord(-0.026, 0.056, -0.04, 0.034), box(0.034, 0.05, 0.004, -0.042, 0.008, 0.003, TAG.cream), flat(star, 0.007, TAG.green, 0.003)]; },
};
const key = (id) => mergeGeometries(KEYS[id]());
/** The two six-shooters of the hand, taken apart: the left one or the right one. */
function onePistol() { const all = gunShape('pair'), p = all.attributes.position, pick = (left) => { const keep = []; for (let i = 0; i < p.count; i += 3) if ((p.getX(i) > 0) === left) keep.push(i, i + 1, i + 2); const g = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'uv', 'color']) { const a = all.attributes[k], s = a.itemSize, xs = new Float32Array(keep.length * s); keep.forEach((i, n) => { for (let j = 0; j < s; j++) xs[n * s + j] = a.array[i * s + j]; }); g.setAttribute(k, new THREE.BufferAttribute(xs, s)); } return middle(g); }; return pick; }
/** How it is shown while it floats and turns: tilt (radians about x, before the turn) and how many times its own size, so it is seen across a street. */
export const SHOW = { 'weapon-rifle': [-0.35, 1.0], 'weapon-shotgun': [-0.35, 1.1], 'weapon-sawnoff': [-0.35, 1.35], 'weapon-longrifle': [-0.35, 0.95], 'weapon-heavy': [-0.35, 1.7], 'weapon-revolver': [-0.35, 1.7], 'weapon-pair': [0, 1.45], 'weapon-derringer': [-0.35, 2.4], 'weapon-dynamite': [0, 1.15], 'weapon-lasso': [0, 1.25], 'weapon-axe': [-0.9, 1.15], knife: [-0.7, 1.5], 'ammo-revolver': [0, 1.5], 'ammo-shotgun': [0, 1.5], 'ammo-longrifle': [0, 1.4], 'ammo-dynamite': [0.3, 1.35], 'weapon-oil': [0, 1.2], 'ammo-oil': [0.12, 1.3], 'weapon-harpoon': [-0.35, 1.05], 'weapon-quick': [-0.35, 1.75], 'weapon-marshal': [-0.35, 1.45], 'weapon-nine': [-0.35, 1.7], 'weapon-thirty': [-0.35, 1.0], 'weapon-broom': [-0.6, 0.95], 'weapon-hayfork': [-0.6, 0.85], 'weapon-hook': [-0.7, 2.0], 'weapon-anchor': [-1.1, 0.95], 'weapon-rocket': [-0.25, 1.1], 'ammo-rocket': [-0.25, 0.95], 'ammo-harpoon': [0.3, 1.0], tonic: [0, 1.45], canteen: [0, 1.25], 'key-iron': [0, 2.1], 'key-brass': [0, 2.1], 'key-gate': [0, 1.8], 'key-silver': [0, 2.1], 'key-gold': [0, 2.1] };
/** Corners that differ by less than can be seen are made one: a third of the file. */
const weld = (g) => { for (const [k, n] of [['normal', 40], ['color', 48], ['position', 20000]]) { const a = g.attributes[k].array; for (let i = 0; i < a.length; i++) a[i] = Math.round(a[i] * n) / n; } const out = mergeVertices(g, 1e-5); out.normalizeNormals(); out.computeBoundingBox(); return out; };
export function foundThings() { const shapes = {}; for (const [k, make] of Object.entries(MAKE)) shapes[k] = weld(middle(make())); return { shapes, picture: picture() }; }
