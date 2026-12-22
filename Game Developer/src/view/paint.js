// The paint: every surface's texture, painted in code with loose strokes in the colours measured from Robin's
// five paintings (src/data/skies.js). These are Wade, GD's stand-ins until Virgil, AD delivers real painted
// textures; they tile, and each covers two metres of wall or ground unless the material says otherwise.

import * as THREE from 'three';
import { makeRng, next, range, hash } from '../sim/rand.js';
import { PALETTE } from '../data/skies.js';

const S = 512;

function pick(rng, list) {
  return list[Math.floor(next(rng) * list.length)];
}

function fill(ctx, colour) {
  ctx.globalAlpha = 1;
  ctx.fillStyle = colour;
  ctx.fillRect(0, 0, S, S);
}

/** Loose strokes of paint over the whole square, wrapped round its edges so the texture tiles. */
function strokes(ctx, rng, colours, count, w, h, alpha, angle = null) {
  for (let i = 0; i < count; i++) {
    const x = next(rng) * S;
    const y = next(rng) * S;
    const rw = range(rng, w[0], w[1]);
    const rh = range(rng, h[0], h[1]);
    const a = angle === null ? next(rng) * Math.PI : angle + range(rng, -0.06, 0.06);
    const reach = Math.max(rw, rh);
    ctx.globalAlpha = alpha * range(rng, 0.35, 1);
    ctx.fillStyle = pick(rng, colours);
    for (const ox of [-S, 0, S]) {
      if (x + ox < -reach || x + ox > S + reach) continue;
      for (const oy of [-S, 0, S]) {
        if (y + oy < -reach || y + oy > S + reach) continue;
        ctx.save();
        ctx.translate(x + ox, y + oy);
        ctx.rotate(a);
        ctx.beginPath();
        ctx.ellipse(0, 0, rw, rh, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }
  ctx.globalAlpha = 1;
}

function line(ctx, colour, alpha, x, y, w, h) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = colour;
  ctx.fillRect(x, y, w, h);
  ctx.globalAlpha = 1;
}

/** Boards lying across the square (clapboard), `n` of them up its height. */
function boardsAcross(ctx, rng, colours, n, grain) {
  const bh = S / n;
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = pick(rng, colours);
    ctx.fillRect(0, i * bh, S, bh + 1);
  }
  strokes(ctx, rng, grain, 900, [30, 150], [0.8, 3.2], 0.3, 0);
  strokes(ctx, rng, grain, 160, [10, 40], [4, 12], 0.14, 0);
  for (let i = 0; i < n; i++) {
    line(ctx, '#1c120a', 0.6, 0, i * bh, S, 3); // the shadow under the lap of the board above
    line(ctx, '#fff0d0', 0.1, 0, i * bh + 3, S, 2);
    for (let k = 0; k < 2; k++) {
      const x = Math.floor(next(rng) * S);
      line(ctx, '#1c120a', 0.5, x, i * bh, 2, bh); // where two boards butt
      line(ctx, '#120b06', 0.7, x + 5, i * bh + bh * 0.3, 3, 3); // nails
      line(ctx, '#120b06', 0.7, x + 5, i * bh + bh * 0.72, 3, 3);
    }
  }
}

/** Boards standing up the square, `n` of them across. */
function boardsUp(ctx, rng, colours, n, grain) {
  const bw = S / n;
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = pick(rng, colours);
    ctx.fillRect(i * bw, 0, bw + 1, S);
  }
  strokes(ctx, rng, grain, 900, [0.8, 3.2], [30, 150], 0.3, 0);
  strokes(ctx, rng, grain, 140, [4, 12], [10, 40], 0.14, 0);
  for (let i = 0; i < n; i++) {
    line(ctx, '#1c120a', 0.55, i * bw, 0, 3, S);
    line(ctx, '#fff0d0', 0.08, i * bw + 3, 0, 2, S);
  }
}

const MAKERS = {
  // Pale and plain: the ground's colour comes from the vertices (dirt, road, dry grass), this is only its grain.
  ground(ctx, rng) {
    fill(ctx, '#d8d0c0');
    strokes(ctx, rng, ['#e9e2d2', '#cbc2b0', '#bfb5a0', '#f2ecdf'], 700, [8, 46], [5, 26], 0.33);
    strokes(ctx, rng, ['#a99f8a', '#f6f1e6', '#8f8674'], 1700, [0.8, 3.2], [0.8, 2.6], 0.55);
    strokes(ctx, rng, ['#b8ad96'], 60, [30, 90], [1, 2.4], 0.25, 0.2);
  },
  planks(ctx, rng) {
    boardsAcross(ctx, rng, PALETTE.planks, 8, [...PALETTE.planks, '#a08a62', '#4a3b28', '#b39a6c']);
    strokes(ctx, rng, ['#c9b48a', '#3a2c1c'], 40, [12, 50], [8, 30], 0.1);
  },
  floor(ctx, rng) {
    boardsUp(ctx, rng, PALETTE.floor, 8, [...PALETTE.floor, '#a89068', '#4f402c']);
    strokes(ctx, rng, ['#c2ad85', '#40311f'], 50, [10, 40], [10, 40], 0.1);
  },
  darkWood(ctx, rng) {
    boardsUp(ctx, rng, PALETTE.darkWood, 5, [...PALETTE.darkWood, '#6f5338', '#2a1c12']);
  },
  door(ctx, rng) {
    boardsUp(ctx, rng, ['#5d4630', '#69503a', '#54402c'], 4, ['#7d6245', '#3a2a1c', '#8a6e4c']);
    line(ctx, '#2a1c12', 0.45, 0, S * 0.14, S, 16);
    line(ctx, '#2a1c12', 0.45, 0, S * 0.82, S, 16);
  },
  adobe(ctx, rng) {
    fill(ctx, PALETTE.adobe[0]);
    strokes(ctx, rng, PALETTE.adobe, 500, [14, 70], [10, 50], 0.3);
    strokes(ctx, rng, ['#e2cfa0', '#8a6a48', '#f0dcb4'], 1300, [0.8, 3], [0.6, 2], 0.45);
    strokes(ctx, rng, ['#9a7650'], 26, [20, 80], [0.8, 1.8], 0.4); // cracks in the plaster
    strokes(ctx, rng, ['#a3805a'], 50, [6, 20], [30, 110], 0.08, 0); // rain streaks
  },
  stone(ctx, rng) {
    fill(ctx, '#b9b3a2');
    const rows = 5;
    const rh = S / rows;
    for (let r = 0; r < rows; r++) {
      let x = r % 2 ? -S / 6 : 0;
      while (x < S) {
        const w = range(rng, S / 4.2, S / 2.6);
        ctx.globalAlpha = 1;
        ctx.fillStyle = pick(rng, PALETTE.stone);
        ctx.fillRect(x + 3, r * rh + 3, w - 6, rh - 6);
        x += w;
      }
    }
    strokes(ctx, rng, [...PALETTE.stone, '#b3ad9c', '#6c6f66'], 700, [5, 30], [4, 20], 0.25);
    strokes(ctx, rng, ['#d2ccba', '#5f625a'], 900, [0.8, 2.6], [0.8, 2.6], 0.4);
  },
  roof(ctx, rng) {
    const rows = 8;
    const rh = S / rows;
    for (let r = 0; r < rows; r++) {
      let x = r % 2 ? -22 : 0;
      while (x < S) {
        const w = range(rng, 34, 58);
        ctx.globalAlpha = 1;
        ctx.fillStyle = pick(rng, PALETTE.roof);
        ctx.fillRect(x, r * rh, w - 2, rh);
        x += w;
      }
      line(ctx, '#140e0a', 0.6, 0, r * rh + rh - 4, S, 4);
    }
    strokes(ctx, rng, [...PALETTE.roof, '#7a6654', '#2c241c'], 800, [1, 3], [10, 40], 0.28, 0);
  },
  rock(ctx, rng) {
    fill(ctx, PALETTE.rock[0]);
    for (let y = 0; y < S; y += range(rng, 18, 54)) {
      ctx.globalAlpha = range(rng, 0.25, 0.6);
      ctx.fillStyle = pick(rng, [...PALETTE.rock, '#c79a78', '#8a5f4c']);
      ctx.fillRect(0, y, S, range(rng, 10, 40)); // the layers of the sandstone
    }
    strokes(ctx, rng, [...PALETTE.rock, '#cfa582', '#6f4a3c'], 700, [20, 110], [3, 14], 0.28, 0);
    strokes(ctx, rng, ['#5a3c32'], 70, [1, 2.4], [14, 70], 0.35, 0);
    strokes(ctx, rng, ['#d8b594', '#6a473a'], 900, [0.8, 3], [0.8, 3], 0.4);
  },
  hay(ctx, rng) {
    fill(ctx, PALETTE.hay[1]);
    strokes(ctx, rng, [...PALETTE.hay, '#a88d3c', '#f2df9a', '#8a7230'], 2600, [8, 34], [0.6, 1.6], 0.6, 0.05);
    strokes(ctx, rng, ['#8a7230', '#f2df9a'], 500, [6, 20], [0.6, 1.4], 0.5);
  },
  cloth(ctx, rng) {
    fill(ctx, PALETTE.cloth[0]);
    strokes(ctx, rng, PALETTE.cloth, 300, [20, 90], [12, 60], 0.3);
    for (let i = 0; i < S; i += 4) {
      line(ctx, '#8f866c', 0.1, i, 0, 1, S);
      line(ctx, '#8f866c', 0.1, 0, i, S, 1);
    }
    strokes(ctx, rng, ['#9a8f70', '#ded6bc'], 40, [10, 50], [20, 90], 0.14);
  },
  iron(ctx, rng) {
    fill(ctx, '#2c2824');
    strokes(ctx, rng, ['#3a342e', '#201c19', '#4a3a2c'], 500, [3, 22], [2, 14], 0.35);
  },
  bark(ctx, rng) {
    fill(ctx, '#6f6253');
    strokes(ctx, rng, ['#857767', '#564a3d', '#9a8c78', '#40362c'], 1100, [1.5, 6], [20, 110], 0.4, 0);
  },
  plain(ctx) {
    fill(ctx, '#ffffff');
  },
};

/** Every tiling texture the level is painted with. */
export function makePaint(renderer) {
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const out = {};
  for (const [name, make] of Object.entries(MAKERS)) {
    const c = document.createElement('canvas');
    c.width = c.height = name === 'plain' ? 4 : S;
    make(c.getContext('2d'), makeRng(hash(`paint:${name}`)));
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = aniso;
    out[name] = t;
  }
  return out;
}

const SIGN_FONT = '"Playbill", "Rockwell Condensed", "Rockwell", "Bookman Old Style", Georgia, serif';

/** A painted signboard: cream boards, dark letters, a thin rule round it, worn by the weather. */
export function signTexture(text) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 192;
  const ctx = c.getContext('2d');
  const rng = makeRng(hash(`sign:${text}`));
  ctx.fillStyle = '#d9cfae';
  ctx.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 260; i++) {
    ctx.globalAlpha = range(rng, 0.05, 0.22);
    ctx.fillStyle = pick(rng, ['#c2b48c', '#e8dfc2', '#a8996e', '#8f7f58']);
    ctx.fillRect(next(rng) * c.width, next(rng) * c.height, range(rng, 30, 240), range(rng, 1, 5));
  }
  ctx.globalAlpha = 0.85;
  ctx.strokeStyle = '#3a1c14';
  ctx.lineWidth = 6;
  ctx.strokeRect(12, 12, c.width - 24, c.height - 24);
  ctx.globalAlpha = 0.92;
  ctx.fillStyle = '#34160f';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let size = 128;
  ctx.font = `bold ${size}px ${SIGN_FONT}`;
  const wide = ctx.measureText(text).width;
  if (wide > c.width - 90) {
    size = Math.floor((size * (c.width - 90)) / wide);
    ctx.font = `bold ${size}px ${SIGN_FONT}`;
  }
  ctx.fillText(text, c.width / 2, c.height / 2 + 6);
  for (let i = 0; i < 900; i++) {
    ctx.globalAlpha = range(rng, 0.1, 0.5);
    ctx.fillStyle = '#d9cfae';
    ctx.fillRect(next(rng) * c.width, next(rng) * c.height, range(rng, 1, 5), range(rng, 1, 3)); // paint flaked off
  }
  ctx.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** A soft round dab: smoke, dust, a glow. */
export function dabTexture(hard = 0.0) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(Math.max(0.01, hard), 'rgba(255,255,255,0.9)');
  g.addColorStop(0.55 + hard * 0.3, 'rgba(255,255,255,0.32)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace;
  return t;
}

/** The flash at a muzzle: a ragged star of fire. */
export function flashTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  const rng = makeRng(77);
  ctx.translate(64, 64);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + range(rng, -0.2, 0.2);
    const len = range(rng, 34, 62);
    const g = ctx.createLinearGradient(0, 0, Math.cos(a) * len, Math.sin(a) * len);
    g.addColorStop(0, 'rgba(255,255,255,0.95)');
    g.addColorStop(0.4, 'rgba(255,214,140,0.7)');
    g.addColorStop(1, 'rgba(255,140,40,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a - 0.2) * len * 0.5, Math.sin(a - 0.2) * len * 0.5);
    ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
    ctx.lineTo(Math.cos(a + 0.2) * len * 0.5, Math.sin(a + 0.2) * len * 0.5);
    ctx.closePath();
    ctx.fill();
  }
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 30);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(1, 'rgba(255,200,120,0)');
  ctx.fillStyle = g;
  ctx.fillRect(-64, -64, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Blades of dry grass on a clear ground, for the tufts. */
export function grassTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  const rng = makeRng(4242);
  ctx.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const x = range(rng, 14, 114);
    const lean = range(rng, -26, 26);
    const top = range(rng, 6, 70);
    ctx.strokeStyle = pick(rng, ['#f4efe2', '#e2dac6', '#ffffff', '#cfc6ae']);
    ctx.lineWidth = range(rng, 1.6, 3.4);
    ctx.beginPath();
    ctx.moveTo(x, 128);
    ctx.quadraticCurveTo(x + lean * 0.2, 128 - (128 - top) * 0.6, x + lean, top);
    ctx.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
