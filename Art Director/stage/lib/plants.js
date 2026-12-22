// The plants of the Southwest as painted cards: sage, chamisa, dry grass. Each plant is three upright cards crossed,
// with one painted picture, lit as a round bush. Scattered by the level's own counts, never on a road or in a house,
// and thinly on over the open land round the town. Virgil, AD, 2026-12-22.

import * as THREE from 'three';
import { rng } from './boot.js';
import { canvas, hexToRgb, rgbCss, shift } from './paint.js';
import { taken } from './town.js';

function dab(g, R, x, y, len, wid, ang, c, a, hand) {
  g.strokeStyle = rgbCss(c, a); g.lineCap = 'round';
  if (hand === 'brush') { g.lineWidth = wid * 1.5; len *= 1.3; } else if (hand === 'bold') { g.lineWidth = wid * 1.9; len *= 1.2; } else g.lineWidth = wid;
  g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len); g.stroke();
}

function sagePicture(P, hand, seed) {
  const S = 256, c = canvas(S), g = c.getContext('2d'), R = rng(seed);
  const cols = [P.sage[0], P.sage[0], P.sage[1], P.sage[2], P.sage[3]].map(hexToRgb), dark = shift(hexToRgb(P.sage[3]), 0, 0.02, -0.13);
  // the bush: a low round dome of small soft leaves, dark inside and at the foot, pale on the crown
  const inside = (x, y) => ((x - 128) / 118) ** 2 + ((y - 246) / 150) ** 2 < 1 && y < 250;
  g.fillStyle = rgbCss(dark);
  g.beginPath(); g.ellipse(128, 246, 104, 128, 0, Math.PI, Math.PI * 2); g.fill();
  const n = hand === 'bold' ? 380 : 900;
  for (let i = 0; i < n; i++) {
    const x = R.range(8, 248), y = R.range(92, 250);
    if (!inside(x, y)) continue;
    const up = 1 - (y - 96) / 154;
    const c0 = up < 0.2 && R() < 0.7 ? dark : shift(R.pick(cols), R.range(-0.012, 0.012), R.range(-0.03, 0.03), (up - 0.45) * 0.2 + R.range(-0.05, 0.05));
    dab(g, R, x, y, R.range(4, 9), R.range(5, 8), R.range(0, 6.3), c0, 0.95, hand);
  }
  // a ragged crown: a few sprigs stand up out of the dome
  for (let i = 0; i < 26; i++) {
    const a = R.range(Math.PI * 1.12, Math.PI * 1.88), x = 128 + Math.cos(a) * 112, y = 246 + Math.sin(a) * 144;
    dab(g, R, x, y, R.range(8, 16), R.range(4, 6), a + R.range(-0.4, 0.4), shift(R.pick(cols), 0, 0, R.range(0.0, 0.08)), 0.95, hand);
  }
  return c;
}

function chamisaPicture(P, hand, seed) {
  const S = 256, c = canvas(S), g = c.getContext('2d'), R = rng(seed);
  const cols = P.chamisa.map(hexToRgb), green = cols[3], yellow = cols.slice(0, 3);
  const n = hand === 'bold' ? 260 : 560;
  // green-grey stems fanning up from the foot
  for (let i = 0; i < n * 0.5; i++) {
    const a = R.range(Math.PI * 1.08, Math.PI * 1.92), r = R.range(30, 100);
    dab(g, R, 128 + Math.cos(a) * r * 0.5, 240 + Math.sin(a) * r * 0.5, r * 0.6, R.range(3.5, 6), a, shift(green, 0, R.range(-0.04, 0.04), R.range(-0.1, 0.03)), 0.95, hand);
  }
  // the bloom: yellow, thick on the crown
  for (let i = 0; i < n; i++) {
    const a = R.range(Math.PI * 1.02, Math.PI * 1.98), r = 60 + Math.sqrt(R()) * 58;
    const x = 128 + Math.cos(a) * r * 0.98, y = 240 + Math.sin(a) * r * 0.92;
    dab(g, R, x, y, R.range(6, 14), R.range(5, 8.5), R.range(0, 6.3), shift(R.pick(yellow), R.range(-0.012, 0.012), R.range(-0.05, 0.05), R.range(-0.05, 0.07)), 0.95, hand);
  }
  return c;
}

function grassPicture(P, hand, seed) {
  const S = 256, c = canvas(S), g = c.getContext('2d'), R = rng(seed);
  const cols = P.grass.concat(P.hay).map(hexToRgb);
  const n = hand === 'bold' ? 40 : 70;
  for (let i = 0; i < n; i++) {
    const lean = R.range(-0.6, 0.6), len = R.range(100, 225), x0 = 128 + R.range(-34, 34);
    const c0 = shift(R.pick(cols), R.range(-0.01, 0.01), R.range(-0.05, 0.05), R.range(-0.1, 0.08));
    g.strokeStyle = rgbCss(c0, 1); g.lineCap = 'round';
    // a blade is thick at the foot and thin at the tip, and bends
    const steps = 6;
    let x = x0, y = 252;
    for (let s = 0; s < steps; s++) {
      const t = s / steps, a = -Math.PI / 2 + lean * (0.4 + t * 1.3);
      const nx = x + Math.cos(a) * (len / steps), ny = y + Math.sin(a) * (len / steps);
      g.lineWidth = (hand === 'soft' ? 6.5 : 9.5) * (1 - t * 0.72);
      g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke();
      x = nx; y = ny;
    }
  }
  return c;
}

function cards(w, h, n = 3) {
  // n upright cards crossed through one stem; the normals lean up and outward, so the bush is lit as a round thing
  const pos = [], uv = [], nor = [], idx = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI, cx = Math.cos(a), cz = Math.sin(a), b = pos.length / 3;
    for (const [sx, sy] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) {
      pos.push(cx * sx * w / 2, sy * h, cz * sx * w / 2);
      uv.push((sx + 1) / 2, sy);
      const v = new THREE.Vector3(cx * sx * 0.75, 0.55 + sy * 0.5, cz * sx * 0.75).normalize();
      nor.push(v.x, v.y, v.z);
    }
    idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
}

/**
 * Scatters the level's plants. Returns a group of three instanced meshes.
 * opts.far: how far out over the open land the thin scatter goes, in metres.
 */
export function buildPlants(level, kit, opts = {}) {
  const { far = 260 } = opts;
  const P = kit.P, hand = kit.hand, R = rng((level.seed ?? 1) + 17);
  const root = new THREE.Group(); root.name = 'plants';
  const [bx0, bz0, bx1, bz1] = level.bounds;
  const kinds = {
    sage: { pic: sagePicture, w: 1.3, h: 0.85, n: level.scatter?.sage ?? 300, size: [0.7, 1.45] },
    chamisa: { pic: chamisaPicture, w: 1.2, h: 0.95, n: level.scatter?.chamisa ?? 250, size: [0.7, 1.4] },
    grass: { pic: grassPicture, w: 0.75, h: 0.62, n: level.scatter?.grass ?? 900, size: [0.6, 1.3] },
  };
  for (const [name, k] of Object.entries(kinds)) {
    const t = new THREE.CanvasTexture(k.pic(P, hand, name.length * 31));
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const m = kit.make({ map: t, alphaTest: 0.5, side: THREE.DoubleSide });
    m.name = name;
    const spots = [];
    let guard = 0;
    while (spots.length < k.n && guard++ < k.n * 40) {
      const x = R.range(bx0, bx1), z = R.range(bz0, bz1);
      if (taken({ buildings: level.buildings, roads: [] }, x, z, name === 'grass' ? 0.15 : 0.5)) continue;
      // near the street only a few, small; out past the houses they grow thick
      const mid = Math.abs(x) < 5.6 && z > bz0 + 22;
      if (mid && R() < 0.93) continue;
      spots.push([x, z, R.range(k.size[0], k.size[1])]);
    }
    // the open land beyond
    const farN = Math.round(k.n * (name === 'grass' ? 2.2 : 3.2));
    for (let i = 0; i < farN; i++) {
      const a = R() * Math.PI * 2, r = 46 + Math.pow(R(), 0.8) * (far - 46);
      const x = Math.cos(a) * r, z = Math.sin(a) * r - 8;
      if (x > bx0 && x < bx1 && z > bz0 && z < bz1) continue;
      spots.push([x, z, R.range(k.size[0], k.size[1]) * (1 + r / 220)]);
    }
    const im = new THREE.InstancedMesh(cards(k.w, k.h), m, spots.length);
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), col = new THREE.Color();
    spots.forEach(([x, z, s], i) => {
      q.setFromAxisAngle(up, R() * Math.PI);
      M.compose(new THREE.Vector3(x, -0.02, z), q, new THREE.Vector3(s * R.range(0.85, 1.2), s * R.range(0.8, 1.25), s));
      im.setMatrixAt(i, M);
      const v = R.range(0.86, 1.1);
      im.setColorAt(i, col.setRGB(v * R.range(0.96, 1.04), v, v * R.range(0.94, 1.04)));
    });
    im.castShadow = name !== 'grass'; im.receiveShadow = true; im.name = name;
    im.frustumCulled = false;
    root.add(im);
  }
  return root;
}
