// The stone under All Souls, by how deep it lies: the crypts keep the game's own cut stone; the upper dungeon gets long old stones in crumbling courses over worn flags;
// the lower one field stones in black mortar, wet and green, over cobbles in mud. And what a hundred years have left there: webs in the corners, roots through the vaults,
// lime and moss, black water on the floor, soot over the candles, and what the shut in have scratched.
//   faceDepths(batch, mats, land, { files, data, dress, lamps })      just before batch.build(mats). batch: the level's (its list "stone"); mats: the level's materials, to
//     which six are added; land: level.land (its rooms: "caves"); files: { wall, floor, rough, mud, marks } where the pictures lie; data: marks.json; dress(material): the
//     game's fill light; lamps: [{ x, y, z }], for the soot. Gives back { faces, marks }: how many triangles changed their stone, and how many are new.
// It reads which faces are a room's walls, floor and roof; boxes that stand in a room (pillars, tombs, ribs) keep their cut stone. No box: nothing here stops a man or a ball.
// None of it belongs to one of Robin's three looks only.   Virgil, AD, 2026-12-28.
import * as THREE from 'three';
const { min, max, abs, sin, cos, floor, hypot, sign, PI, round } = Math;
const UNDER = 14.45, SPLIT = 8.75, HIGH = { vault: 0.75, crypt: 0.9, hall: 1.1, great: 2.8, drowned: 1.7, cell: 0.5, stair: 0.42 };
const METRES = { deepWall: 2.3, deepFloor: 2.5, deepRough: 2.5, deepMud: 2.2 };
const H = (a, b = 0, c = 0) => { let h = (Math.imul(round(a * 32), 374761393) ^ Math.imul(round(b * 32), 668265263) ^ Math.imul(round(c * 32), 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h = Math.imul(h ^ (h >>> 15), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const soft = (x, z) => { const i = floor(x), j = floor(z), a = x - i, b = z - j, f = a * a * (3 - 2 * a), g = b * b * (3 - 2 * b); return (H(i, j, 7) * (1 - f) + H(i + 1, j, 7) * f) * (1 - g) + (H(i, j + 1, 7) * (1 - f) + H(i + 1, j + 1, 7) * f) * g; };
const step = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** What is scratched where: [what, x, y, z], on the wall nearest to it that has room. */
const WORDS = [['say-ring', -13, 10.75, -12.4], ['say-names', -28, 10.8, -45], ['say-light', -18, 10.5, -50.4], ['hands', -13, 10.3, -54], ['hands', 14, 10.3, -50.4], ['hands', 10, 10.2, -6.6], ['say-count', 28, 3.9, -26], ['say-dead', 39.8, 3.7, -18], ['say-lid', -14, 4.0, 12], ['hands', 32, 3.8, -13]];

export function faceDepths(batch, mats, land, { files, data, dress = (m) => m, lamps = [] }) {
  const load = new THREE.TextureLoader(), map = (f, wrap = true) => { const t = load.load(f); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  for (const [name, f] of [['deepWall', 'wall'], ['deepFloor', 'floor'], ['deepRough', 'rough'], ['deepMud', 'mud']]) mats[name] = dress(new THREE.MeshLambertMaterial({ map: map(files[f]), vertexColors: true, side: THREE.DoubleSide }));
  mats.deepCut = dress(new THREE.MeshLambertMaterial({ map: mats.stone.map, vertexColors: true, side: THREE.DoubleSide })); // the pillars, ribs and slabs down there: the game's cut stone, without the night's cold
  mats.deepMarks = dress(new THREE.MeshLambertMaterial({ map: map(files.marks, false), vertexColors: true, side: THREE.DoubleSide, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  mats.deepRoot = dress(new THREE.MeshLambertMaterial({ vertexColors: true }));
  const caves = land.caves.filter((c) => c.y < UNDER), stone = batch.parts.get('stone'); if (!stone || !caves.length) return { faces: 0, marks: 0 };
  const E = 0.05, inside = (c, x, y, z, m = 0) => x > c.rect[0] - m && x < c.rect[2] + m && z > c.rect[1] - m && z < c.rect[3] + m && y > c.y - m && y < c.top + m, room = (x, y, z) => caves.find((c) => inside(c, x, y, z));

  // ---- Every face of a room goes from the game's stone to the stone of its depth.
  const kept = { pos: [], nor: [], uv: [], col: [], sky: [] }, walls = new Map(), floors = [], S = stone, A = [0, 0, 0], N = [0, 0, 0]; let faces = 0;
  for (let i = 0; i < S.pos.length / 9; i++) {
    const p = i * 9; for (let k = 0; k < 3; k++) { A[k] = (S.pos[p + k] + S.pos[p + 3 + k] + S.pos[p + 6 + k]) / 3; N[k] = S.nor[p + k]; }
    const sk = S.sky[i * 3]; let to = null, c = null, slope = false;
    const rib = sk > 0.035 && sk < 0.045; let cutStone = null;
    if (A[1] < 19 && (A[2] < land.face + 1 || A[1] < 9)) {
      c = room(A[0] + N[0] * E, A[1] + N[1] * E, A[2] + N[2] * E);
      if (c && c.look !== 'grave' && c.look !== 'hole') {
        const low = (c.look === 'great' || c.look === 'shaft' || c.look === 'stair' ? A[1] : c.y) < SPLIT, onX = abs(N[0]) > 0.95 && (abs(A[0] - c.rect[0]) < 0.02 || abs(A[0] - c.rect[2]) < 0.02), onZ = abs(N[2]) > 0.95 && (abs(A[2] - c.rect[1]) < 0.02 || abs(A[2] - c.rect[3]) < 0.02), roof = N[1] < -0.95 && abs(A[1] - c.top) < 0.02, foot = N[1] > 0.95 && (abs(A[1] - c.y) < 0.02 || c.look === 'stair' || c.look === 'shaft');
        slope = N[1] < -0.3 && N[1] > -0.95; const riser = c.look === 'stair' && abs(N[1]) < 0.05; if (rib) cutStone = low; else if (foot) to = low ? 'deepMud' : 'deepFloor'; else if (onX || onZ || roof || slope || riser) to = low ? 'deepRough' : 'deepWall';
        if (to === 'deepMud' && c.look === 'stair') to = 'deepRough'; if (!to && !rib) cutStone = low;
        if ((onX || onZ) && !riser && !rib) { const ax = onX ? 0 : 2, u = 2 - ax, key = `${ax}|${A[ax].toFixed(2)}|${sign(N[ax])}`, V = [0, 3, 6].map((o) => [S.pos[p + o + u], S.pos[p + o + 1]]), r = [min(...V.map((q) => q[0])), max(...V.map((q) => q[0])), min(...V.map((q) => q[1])), max(...V.map((q) => q[1]))]; if (!walls.has(key)) walls.set(key, { ax, at: A[ax], out: sign(N[ax]), rects: [], c, low, u0: 1e9, u1: -1e9 }); const w = walls.get(key); w.rects.push([...r, c]); w.u0 = min(w.u0, r[0]); w.u1 = max(w.u1, r[1]); }
        if (foot && !rib && c.look !== 'stair' && i % 2 === 0) floors.push([A[0], A[1], A[2], c, low]);
      }
    }
    const T = to ? batch.part(to) : cutStone === null ? kept : batch.part('deepCut'), tone = cutStone === null ? [1, 1, 1] : cutStone ? [1.02, 1.10, 0.98] : [1.34, 1.18, 0.94], m = METRES[to] ?? 1; faces += to ? 1 : 0;
    for (let k = 0; k < 3; k++) {
      const q = p + k * 3, x = S.pos[q], y = S.pos[q + 1], z = S.pos[q + 2]; T.pos.push(x, y, z); T.nor.push(S.nor[q], S.nor[q + 1], S.nor[q + 2]);
      if (!to) { T.uv.push(S.uv[(i * 3 + k) * 2], S.uv[(i * 3 + k) * 2 + 1]); T.col.push(S.col[q] * tone[0], S.col[q + 1] * tone[1], S.col[q + 2] * tone[2]); T.sky.push(S.sky[i * 3 + k]); continue; }
      const flat = abs(N[1]) > 0.95, along = abs(N[0]) > abs(N[2]) ? z : x; T.uv.push(...(flat ? [x / m, -z / m] : [along / m, y * (slope ? 1.35 : 1) / m]));
      const low = to === 'deepRough' || to === 'deepMud', n = 0.80 + 0.42 * soft(x * 0.45 + y * 0.3, z * 0.45 + y * 0.2), foot = flat ? 1 : 0.62 + 0.38 * step(0, 1.1, y - c.y), roof = flat && N[1] < 0 ? 0.62 : slope ? 0.86 : 1 - 0.25 * step(0.9, 0, c.top - y), wet = low && !flat ? 1 - step(0, 1.6, y - c.y) : 0, d = n * foot * roof * (low ? 1.42 : 1.18);
      T.col.push(d * (1 - 0.22 * wet) * (c.look === 'drowned' ? 0.8 : 1), d * (c.look === 'drowned' ? 1.02 : 1), d * (1 - 0.10 * wet)); T.sky.push(0.03);
    }
  }
  batch.parts.set('stone', kept);

  // ---- What is laid on them. A wall knows its pieces, so a mark never hangs over a door.
  const M = batch.part('deepMarks'), [sw, sh] = data.sheet; let marks = 0;
  const uvOf = (id) => { const [x, y, w, h] = data.marks[id].px; return (u, v) => [(x + 0.5 + u * (w - 1)) / sw, 1 - (y + 0.5 + v * (h - 1)) / sh]; };
  const four = (P, Q, n, tint = [1, 1, 1]) => { for (const i of [0, 1, 2, 0, 2, 3]) { M.pos.push(...P[i]); M.nor.push(...n); M.uv.push(...Q[i]); M.col.push(...tint); M.sky.push(0.03); } marks += 2; };
  const holds = (w, u, y) => w.rects.some((r) => u > r[0] - 0.01 && u < r[1] + 0.01 && y > r[2] - 0.01 && y < r[3] + 0.01), fits = (w, u0, u1, y0, y1) => { for (let i = 0; i <= 4; i++) for (let j = 0; j <= 3; j++) if (!holds(w, u0 + (u1 - u0) * i / 4, y0 + (y1 - y0) * j / 3)) return false; return true; };
  const point = (w, u, y, off = 0.012) => (w.ax === 0 ? [w.at + w.out * off, y, u] : [u, y, w.at + w.out * off]), normal = (w) => (w.ax === 0 ? [w.out, 0, 0] : [0, 0, w.out]), right = (w) => (w.ax === 0 ? -w.out : w.out); // which way along u is to the right, seen from the room
  const mark = (w, id, u, y, k = 1, o = {}) => { const [mw, mh] = data.marks[id].m, a = mw * k * (o.wide ?? 1) / 2, h = mh * k * (o.high ?? 1), s = right(w) * (o.flip ? -1 : 1), q = uvOf(id); four([point(w, u - a * s, y - h, o.off), point(w, u + a * s, y - h, o.off), point(w, u + a * s, y, o.off), point(w, u - a * s, y, o.off)], [q(0, 1), q(1, 1), q(1, 0), q(0, 0)], normal(w), o.tint); };
  const taken = [], said = []; const free = (x, y, z, r) => { if (taken.some((t) => hypot(t[0] - x, t[1] - y, t[2] - z) < r + t[3])) return false; taken.push([x, y, z, r]); return true; };
  for (const [id, x, y, z] of WORDS) { let best = null; const [mw, mh] = data.marks[id].m; for (const w of walls.values()) for (let u = w.u0 + mw / 2 + 0.1; u < w.u1 - mw / 2 - 0.1; u += 0.4) { const p = point(w, u, y), d = hypot(p[0] - x, p[1] - y, p[2] - z); if (d < (best?.d ?? 5) && fits(w, u - mw / 2, u + mw / 2, y - mh, y)) best = { w, u, d }; } if (best) { said.push([id, ...point(best.w, best.u, y - mh / 2, 1.6).map((v) => +v.toFixed(1)), best.w.ax === 0 ? (best.w.out > 0 ? 90 : 270) : best.w.out > 0 ? 0 : 180]); mark(best.w, id, best.u, y, 1, { tint: id === 'hands' || id === 'say-light' ? [1, 1, 1] : [0.92, 0.92, 0.92] }); free(...point(best.w, best.u, y - mh / 2), mw / 2); } }
  for (const w of walls.values()) {
    const cell = w.rects.find((r) => r[4].look === 'cell'); if (cell) { const c = cell[4], u = w.ax === 0 ? (c.rect[1] + c.rect[3]) / 2 : (c.rect[0] + c.rect[2]) / 2; if (H(w.at, w.out, 3) < 0.62) { const y = c.y + 1.75, d = 0.8 * (H(w.at, 5) - 0.5); if (fits(w, u + d - 0.65, u + d + 0.65, y - 0.94, y) && free(...point(w, u + d, y - 0.5), 0.7)) mark(w, 'days', u + d, y, 1); } }
    // moss at the foot, higher and lower as it likes; only down where it is wet
    if (w.low) { const [mw, mh] = data.marks.moss.m, q = uvOf('moss'), seen = new Set(); for (const [a, b, y0, , c] of w.rects) { const key = `${a.toFixed(2)}`; if (abs(y0 - c.y) > 0.02 || c.look === 'stair' || seen.has(key)) continue; seen.add(key); const cuts = [a, ...Array.from({ length: 9 }, (_, i) => (floor(a / mw) + i) * mw).filter((v) => v > a + 0.01 && v < b - 0.01), b]; for (let i = 0; i < cuts.length - 1; i++) { const [u0, u1] = [cuts[i], cuts[i + 1]], k = floor((u0 + u1) / 2 / mw), tall = (u) => { const p = point(w, u, c.y); return mh * 1.15 * step(c.look === 'drowned' ? 0.05 : 0.30, 0.75, soft(p[0] * 0.33 + 3, p[2] * 0.33 + p[1])); }, h0 = tall(u0), h1 = tall(u1); if (max(h0, h1) < 0.05) continue; const P = [point(w, u0, c.y, 0.008), point(w, u1, c.y, 0.008), point(w, u1, c.y + h1, 0.008), point(w, u0, c.y + h0, 0.008)]; four(P, [q(u0 / mw - k, 1), q(u1 / mw - k, 1), q(u1 / mw - k, 0), q(u0 / mw - k, 0)], normal(w)); } } }
    // lime and slime, from where the vault springs
    for (let u = w.u0 + 0.8; u < w.u1 - 0.6; u += 1.4 + 3.8 * H(u, w.at, 11)) { const at = w.rects.find((r) => u > r[0] && u < r[1]); if (!at) continue; const c = at[4], top = c.top - (HIGH[c.look] ?? 0) - 0.02, k = 0.55 + 0.65 * H(u, w.at, 12); if (H(u, w.at, 13) > (w.low ? 0.72 : 0.34)) continue; const h = min(2.6 * k, (top - c.y) * 0.92), a = 0.65 * k; if (fits(w, u - a, u + a, top - h, top - 0.02) && free(...point(w, u, top - h / 2), 0.5)) mark(w, 'drip', u, top, k, { high: h / (2.6 * k), flip: H(u, 14) < 0.5 }); }
    // a torn web, hanging out from the wall
    for (let u = w.u0 + 0.5; u < w.u1 - 0.4; u += 2.2 + 5 * H(u, w.at, 21)) { const at = w.rects.find((r) => u > r[0] && u < r[1]); if (!at || at[4].look === 'cell') continue; const c = at[4], top = c.top - (HIGH[c.look] ?? 0), l = 0.35 + 0.5 * H(u, w.at, 22), q = uvOf('rag'); if (!holds(w, u, top - 0.1) || top - c.y < 2.1) continue; const a = 0.5 * (H(u, 23) - 0.5), wide = 0.32 + 0.3 * H(u, 24), P = (k, y) => { const p = point(w, u + a * k, y, wide * k); return p; }; four([P(0, top - l), P(1, top - l * 0.8), P(1, top + (HIGH[c.look] ? wide * 0.9 : 0)), P(0, top)], [q(0, 1), q(1, 1), q(1, 0), q(0, 0)], normal(w), [0.78, 0.66, 0.50]); }
  }
  // soot over what burns by a wall
  for (const l of lamps) { if (l.y > UNDER) continue; for (const w of walls.values()) { const d = (w.ax === 0 ? l.x : l.z) - w.at, u = w.ax === 0 ? l.z : l.x; if (d * w.out < 0 || abs(d) > 0.75 || !holds(w, u, l.y)) continue; const k = 1.0 + 0.3 * H(u, w.at, 31); if (fits(w, u - 0.3, u + 0.3, l.y, l.y + 1.0)) mark(w, 'soot', u, min(l.y + 1.24 * k, l.y + 1.24 * k), k, { off: 0.016 }); } }
  // webs in the corners, under the vault
  { const q = uvOf('web'); for (const c of caves) { if (!HIGH[c.look] || c.look === 'stair') continue; const y = c.top - HIGH[c.look] - 0.06; for (const [ix, iz] of [[0, 1], [2, 1], [0, 3], [2, 3]]) { const x = c.rect[ix], z = c.rect[iz], sx = ix ? -1 : 1, sz = iz === 3 ? -1 : 1, r = 0.55 + 0.85 * H(x, z, 41); if (H(x, z, 42) > 0.8) continue; const wx = [...walls.values()].find((w) => w.ax === 0 && abs(w.at - x) < 0.02 && w.out === sx && holds(w, z + sz * 0.3, y - 0.2) && holds(w, z + sz * r * 0.9, y - 0.2)), wz = [...walls.values()].find((w) => w.ax === 2 && abs(w.at - z) < 0.02 && w.out === sz && holds(w, x + sx * 0.3, y - 0.2) && holds(w, x + sx * r * 0.9, y - 0.2)); if (!wx || !wz) continue; for (const [dy, k] of [[0, 1], [0.35 + 0.4 * H(x, z, 43), 0.6]]) { const O = [x, y - dy - r * 0.55 * k, z], a = [x + sx * r * k, y - dy, z], b = [x, y - dy, z + sz * r * k], d = [a[0], y - dy + r * 0.2 * k, b[2]]; four([O, a, d, b], [q(0, 1), q(1, 1), q(1, 0), q(0, 0)], [sx * 0.6, -0.5, sz * 0.6]); } } } }
  // black water on the lower floors, a little in the upper ones
  { const q = uvOf('pool'); for (const [x, y, z, c, low] of floors) { if (c.look === 'drowned' || (c.look === 'great' && hypot(x - (c.rect[0] + c.rect[2]) / 2, z - (c.rect[1] + c.rect[3]) / 2) < 6) || H(x, z, 51) > (low ? 0.10 : 0.018)) continue; const w = 0.7 + 1.7 * H(x, z, 52), d = w * (0.5 + 0.25 * H(x, z, 53)), t = PI * 2 * H(x, z, 54), P = (u, v) => { const a = (u - 0.5) * w, b = (v - 0.5) * d; return [x + a * cos(t) + b * sin(t), y + 0.012, z - a * sin(t) + b * cos(t)]; }, Q = [[0, 1], [1, 1], [1, 0], [0, 0]]; if (Q.some(([u, v]) => { const p = P(u, v); return !inside(c, p[0], y + 0.1, p[2]); }) || !free(x, y, z, w / 2)) continue; four(Q.map(([u, v]) => P(u, v)), Q.map(([u, v]) => q(u, v)), [0, 1, 0]); } }

  // ---- Roots through the vaults of the upper dungeon; stone that has grown down from the roof in the lower one.
  const R = batch.part('deepRoot'); let thin = 0; const strand = (pts, r0, tint) => { const n = pts.length - 1; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[i + 1], ra = r0 * (1 - 0.85 * i / n), rb = r0 * (1 - 0.85 * (i + 1) / n); for (let k = 0; k < 3; k++) { const s = k / 3 * 2 * PI, t = (k + 1) / 3 * 2 * PI, P = (p, r, q) => [p[0] + cos(q) * r, p[1], p[2] + sin(q) * r], V = [P(a, ra, s), P(a, ra, t), P(b, rb, t), P(b, rb, s)], m = [cos((s + t) / 2), 0, sin((s + t) / 2)], g = 0.8 + 0.3 * (k === 1); for (const j of [0, 1, 2, 0, 2, 3]) { R.pos.push(...V[j]); R.nor.push(...m); R.uv.push(0, 0); R.col.push(tint[0] * g, tint[1] * g, tint[2] * g); R.sky.push(0.05); } thin += 2; } } };
  for (const c of caves) {
    if (['none', 'door', 'grave', 'hole', 'stair', 'shaft'].includes(c.look)) continue; const low = c.y < SPLIT, [x0, z0, x1, z1] = c.rect, head = c.top - c.y, s = HIGH[c.look] ?? 0, n = floor((x1 - x0) * (z1 - z0) / (low ? 7 : 9));
    for (let i = 0; i < n; i++) { const x = x0 + s + 0.2 + (x1 - x0 - 2 * s - 0.4) * H(i, x0, 61), z = z0 + s + 0.2 + (z1 - z0 - 2 * s - 0.4) * H(i, z0, 62); if (x < x0 || z < z0 || x > x1 || z > z1 || caves.some((o) => o !== c && inside(o, x, c.top + 0.1, z))) continue; const room2 = head - 2.15; if (room2 < 0.15) continue;
      if (low) { if (H(i, x0, 63) > 0.7) continue; for (let k = 0; k < 1 + floor(3 * H(i, z0, 64)); k++) { const l = min(room2, 0.10 + 0.55 * H(i, k, 65) ** 2), X = x + 0.22 * (H(i, k, 66) - 0.5), Z = z + 0.22 * (H(i, k, 67) - 0.5); strand([[X, c.top + 0.02, Z], [X, c.top - l * 0.4, Z], [X, c.top - l, Z]], 0.05 + 0.05 * H(i, k, 68), [0.30, 0.34, 0.31]); } }
      else if (soft(x * 0.22 + 5, z * 0.22) > 0.42) for (let k = 0; k < 3 + floor(5 * H(i, z0, 71)); k++) { const l = min(room2, 0.25 + 1.1 * H(i, k, 72)), a = PI * 2 * H(i, k, 73), g = 0.05 + 0.20 * H(i, k, 74); let X = x + cos(a) * 0.12, Z = z + sin(a) * 0.12; const pts = [[X, c.top + 0.02, Z]]; for (let j = 1; j <= 4; j++) { X += cos(a + j * (H(k, j, 75) - 0.3) * 2) * g * 0.5; Z += sin(a + j * (H(k, j, 76) - 0.3) * 2) * g * 0.5; pts.push([X, c.top - l * j / 4, Z]); } strand(pts, 0.012 + 0.022 * H(i, k, 77), [0.17, 0.125, 0.085]); } }
  }
  return { faces, marks: marks + thin, words: said };
}
