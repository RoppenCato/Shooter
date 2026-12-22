// The painted sky strips: the clouds, and the far land (mesas and hills). Each is one long picture that wraps
// once round the whole horizon: across is the compass (0 north on the left edge, east at a quarter), up is the
// height above the land in degrees. The sun's place lights them, so a strip is painted per time of day.
// Virgil, AD, 2026-12-22.

import { rng } from './boot.js';
import { CLOUD_BAND, LAND_BAND } from './look.js';

const hexToRgb = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const rgb = (c, a = 1) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a})`;
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const wrapDeg = (d) => ((((d + 180) % 360) + 360) % 360) - 180;

function scratch(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(2, Math.ceil(w));
  c.height = Math.max(2, Math.ceil(h));
  return c;
}

/**
 * One cumulus on its own canvas, painted the way a painter builds one: the whole shape first in one colour, then
 * one light across all of it, then each bulge given its lit face, then the underside, then the foot melting into
 * the air. w, h in pixels. lx, ly: where the light comes from in the picture (lx > 0 from the right, ly > 0 from
 * above). hand: 'soft' (many small soft bulges), 'bold' (few big clean ones), 'brush' (ragged dabs).
 */
function cumulus(R, w, h, lx, ly, cols, hand, towers, foot = 0.2) {
  const pad = Math.ceil(h * 0.34) + 8;
  const c = scratch(w + pad * 2, h + pad * 2);
  const g = c.getContext('2d');
  const base = pad + h;
  const puffs = [];
  const nT = towers ?? 1 + Math.floor(R() * 2.6);
  const big = hand === 'bold' ? 1.3 : 1;
  // A cumulus is a few big masses stacked up, each carrying smaller bulges on its upper edge, and those smaller ones.
  const add = (x, y, r, lvl) => {
    puffs.push({ x, y, r, lvl, ax: R.range(0.8, 1.22), rot: R.range(0, Math.PI) });
    if (lvl >= (hand === 'soft' ? 3 : 2)) return;
    const n = Math.round((lvl === 0 ? R.range(5, 8) : lvl === 1 ? R.range(2, 4) : R.range(1, 3)) / (hand === 'bold' ? 1.5 : 1));
    for (let i = 0; i < n; i++) {
      const a = R.range(-Math.PI * 1.05, Math.PI * 0.05);
      const rr = r * (lvl === 0 ? R.range(0.3, 0.52) : R.range(0.35, 0.55));
      add(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8, rr, lvl + 1);
    }
  };
  for (let t = 0; t < nT; t++) {
    const cx = pad + w * (nT === 1 ? R.range(0.42, 0.58) : (t + 0.5) / nT + R.range(-0.08, 0.08));
    const top = h * (t === 0 ? R.range(0.8, 0.9) : R.range(0.42, 0.72));
    const half = (w / nT) * R.range(0.3, 0.42);
    const levels = 4;
    for (let i = 0; i < levels; i++) {
      const f = i / (levels - 1);
      const r = h * (0.24 - f * 0.11) * R.range(0.85, 1.15) * big;
      const n = i === 0 ? 3 : i === 1 ? 2 : 1;
      for (let k = 0; k < n; k++) {
        const side = n === 1 ? R.range(-0.25, 0.25) : (k / (n - 1) - 0.5) * 2 + R.range(-0.2, 0.2);
        add(cx + side * half * (1 - f * 0.6), base - f * (top - r) - r * R.range(0.55, 0.8), r * (n > 1 && k !== 1 ? 0.85 : 1), 0);
      }
    }
  }
  // the skirt: low bulges out to both sides, so the cloud sits on a wide flat base
  const skirt = Math.round((w / h) * 5);
  for (let i = 0; i < skirt; i++) {
    const r = h * R.range(0.08, 0.14);
    add(pad + w * R.range(0.04, 0.96), base - r * R.range(0.55, 1.0), r, 1);
  }

  const { lit, shade, rim, body } = cols;
  const blob = (p, jag) => {
    g.beginPath();
    if (!jag) { if (hand === 'bold') g.arc(p.x, p.y, p.r, 0, Math.PI * 2); else g.ellipse(p.x, p.y, p.r * p.ax, p.r / p.ax, p.rot, 0, Math.PI * 2); return; }
    const n = 10;
    for (let k = 0; k <= n; k++) {
      const a = (k / n) * Math.PI * 2, rr = p.r * (k === n ? p.j0 : (k === 0 ? (p.j0 = R.range(0.84, 1.12)) : R.range(0.84, 1.12)));
      const x = p.x + Math.cos(a) * rr, y = p.y + Math.sin(a) * rr;
      if (k === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
  };
  // 1. The whole shape, one colour.
  g.fillStyle = rgb(body);
  for (const p of puffs) { blob(p, hand === 'brush'); g.fill(); }
  // 2. One light across the whole cloud.
  g.globalCompositeOperation = 'source-atop';
  const len = Math.hypot(lx, ly) || 1, ux = lx / len, uy = -ly / len;
  const mx = pad + w / 2, my = pad + h / 2, reach = (Math.abs(ux) * w + Math.abs(uy) * h) / 2;
  let gr = g.createLinearGradient(mx + ux * reach, my + uy * reach, mx - ux * reach, my - uy * reach);
  gr.addColorStop(0, rgb(lit, 0.9));
  gr.addColorStop(0.42, rgb(mix(lit, body, 0.6), 0.5));
  gr.addColorStop(0.62, rgb(shade, 0.25));
  gr.addColorStop(1, rgb(shade, 0.8));
  g.fillStyle = gr;
  g.fillRect(0, 0, c.width, c.height);
  // 3. Each bulge: shade on its far side and below, then its lit face with a clean edge on the light's side.
  for (const p of puffs) p.key = (p.x * ux + p.y * uy) / h + R.range(-0.3, 0.3);
  puffs.sort((a, b) => b.key - a.key).reverse();
  const hard = hand === 'bold' ? 0.62 : hand === 'brush' ? 0.5 : 0.3;
  for (const p of puffs) {
    const strong = p.lvl === 0 ? 1 : p.lvl === 1 ? 0.5 : p.lvl === 2 ? 0.28 : 0.16; // the big masses carry the form; the small bulges only hint
    gr = g.createRadialGradient(p.x - ux * p.r * 0.55, p.y - uy * p.r * 0.55 + p.r * 0.3, p.r * 0.1, p.x - ux * p.r * 0.4, p.y - uy * p.r * 0.4 + p.r * 0.2, p.r * 1.25);
    gr.addColorStop(0, rgb(shade, 0.46 * strong));
    gr.addColorStop(1, rgb(shade, 0));
    g.fillStyle = gr;
    g.fillRect(p.x - p.r * 2, p.y - p.r * 2, p.r * 4, p.r * 4);
    g.save();
    blob(p, false);
    g.clip();
    gr = g.createLinearGradient(p.x + ux * p.r, p.y + uy * p.r, p.x - ux * p.r * 0.5, p.y - uy * p.r * 0.5);
    gr.addColorStop(0, rgb(lit, 0.8 * strong));
    gr.addColorStop(hard, rgb(lit, 0.55 * strong));
    gr.addColorStop(1, rgb(lit, 0));
    g.fillStyle = gr;
    g.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
    g.restore();
  }
  // 4. The underside goes into shade.
  gr = g.createLinearGradient(0, base - h * 0.5, 0, base);
  gr.addColorStop(0, rgb(shade, 0));
  if (hand === 'bold') gr.addColorStop(0.42, rgb(shade, 0.62)); // one flat shadow under a bold cloud, not a pile of discs
  gr.addColorStop(0.75, rgb(shade, hand === 'bold' ? 0.88 : 0.7));
  gr.addColorStop(1, rgb(shade, hand === 'bold' ? 0.96 : 0.9));
  g.fillStyle = gr;
  g.fillRect(0, 0, c.width, c.height);
  // 5. The foot: flat, and melting into the air.
  g.globalCompositeOperation = 'destination-out';
  gr = g.createLinearGradient(0, base - h * foot, 0, base);
  gr.addColorStop(0, 'rgba(0,0,0,0)');
  gr.addColorStop(0.75, 'rgba(0,0,0,0.75)');
  gr.addColorStop(1, 'rgba(0,0,0,1)');
  g.fillStyle = gr;
  g.fillRect(0, base - h * foot, c.width, h * foot + 2);
  g.fillStyle = '#000';
  g.fillRect(0, base, c.width, c.height - base);
  g.globalCompositeOperation = 'source-over';
  return { canvas: c, pad, base };
}

/**
 * The cloud strip for one time of day.
 * sky: one entry of look.json. opts.heroes: where the big towers stand, as [azimuth, base height, width, height]
 * in degrees. opts.hand: 'soft', 'bold' or 'brush'. opts.width: 8192 for a still, 4096 for the game.
 */
export function paintClouds(sky, opts = {}) {
  const { width = 8192, hand = 'soft', seed = 11, heroes = null, cover = sky.clouds.cover } = opts;
  const ppd = width / 360;
  const height = Math.round((CLOUD_BAND.el1 - CLOUD_BAND.el0) * ppd);
  const out = scratch(width, height);
  const g = out.getContext('2d');
  const R = rng(seed);
  const yOf = (el) => height - (el - CLOUD_BAND.el0) * ppd;
  const xOf = (az) => (((az % 360) + 360) % 360) * ppd;

  const lit = hexToRgb(sky.clouds.lit), shade = hexToRgb(sky.clouds.shade), rimC = hexToRgb(sky.clouds.rim);
  const horizon = hexToRgb(sky.sky.horizon), low = hexToRgb(sky.sky.low ?? sky.sky.horizon), glow = hexToRgb(sky.sky.glow);
  const sunAz = sky.sun.azimuth, sunH = sky.sun.height;
  const night = (sky.stars ?? 0) > 0.5;

  function place(az, baseEl, wDeg, hDeg, far, towers, foot) {
    const rel = wrapDeg(sunAz - az);
    const side = Math.sin(rel * Math.PI / 180); // +1: the sun is to the right of this cloud
    const facing = Math.cos(rel * Math.PI / 180); // +1: the sun is behind this cloud, -1: it shines straight on it
    const lx = side * 0.95;
    const ly = Math.sin(sunH * Math.PI / 180) * 0.8 + 0.28;
    // Straight in the sun's light a cloud is all cream; with the sun behind it, it is dark with a bright edge.
    const front = Math.max(0, -facing);
    const back = Math.max(0, facing);
    let cl = mix(lit, glow, back * 0.35);
    let cs = mix(shade, mix(lit, shade, 0.45), front * 0.6);
    let body = mix(cl, cs, 0.3 + back * 0.3 - front * 0.12);
    // Far clouds take the colour of the air near the land.
    const air = mix(horizon, low, 0.5);
    cl = mix(cl, air, far * 0.55); cs = mix(cs, air, far * 0.75); body = mix(body, air, far * 0.65);
    const w = wDeg * ppd, h = hDeg * ppd;
    const cu = cumulus(R, w, h, lx, ly, { lit: cl, shade: cs, rim: mix(rimC, air, far * 0.5), body }, hand, towers, foot ?? 0.12);
    const x = xOf(az) - w / 2 - cu.pad;
    const y = yOf(baseEl) - cu.base;
    const soft = hand === 'soft' ? Math.max(0.6, ppd * 0.05) : hand === 'brush' ? 0 : 0.5;
    if (hand === 'soft') {
      // a frayed edge: the same cloud, blurred, underneath
      g.filter = `blur(${(ppd * 0.3).toFixed(1)}px)`;
      g.globalAlpha = 0.5;
      for (const dx of [0, -width, width]) g.drawImage(cu.canvas, x + dx, y);
    }
    g.filter = soft ? `blur(${soft}px)` : 'none';
    g.globalAlpha = night ? 0.8 : 1 - far * 0.18;
    for (const dx of [0, -width, width]) g.drawImage(cu.canvas, x + dx, y);
    g.filter = 'none';
    g.globalAlpha = 1;
  }

  // Long thin streaks high up and along the land: they catch the low light first.
  const streaks = Math.round(26 * (0.4 + cover));
  for (let i = 0; i < streaks; i++) {
    const az = R.range(0, 360), el = R.range(1.8, 11); R(); // low only: a long streak high up reads as one odd flat shape
    const len = R.range(10, 30) * ppd, th = R.range(0.18, 0.6) * ppd;
    const rel = wrapDeg(sunAz - az);
    const near = Math.max(0, Math.cos(rel * Math.PI / 180));
    const c = mix(mix(shade, lit, 0.45 + near * 0.3), el < 12 ? glow : lit, 0.35 + near * 0.4);
    const x = xOf(az), y = yOf(el);
    for (const dx of [0, -width, width]) {
      const gr = g.createLinearGradient(x + dx - len / 2, 0, x + dx + len / 2, 0);
      gr.addColorStop(0, rgb(c, 0)); gr.addColorStop(0.3, rgb(c, 0.5)); gr.addColorStop(0.7, rgb(c, 0.42)); gr.addColorStop(1, rgb(c, 0));
      g.fillStyle = gr;
      g.filter = `blur(${Math.max(1, th * 0.35)}px)`;
      g.beginPath();
      g.ellipse(x + dx, y, len / 2, th, R.range(-0.03, 0.03), 0, Math.PI * 2);
      g.fill();
    }
    g.filter = 'none';
  }

  // Bars of high cloud lying across the sky, grey-violet above and warm below: the sky of a low sun. Each bar is
  // many thin wisps laid side by side, never one clean shape.
  for (let b = 0; b < (opts.bars ?? 0); b++) {
    const az0 = R.range(0, 360), el0 = R.range(16, 38), span = R.range(30, 80), tilt = R.range(-0.05, 0.05);
    const top = mix(shade, lit, 0.3), under = mix(glow, lit, 0.3);
    const n = Math.round(R.range(26, 48));
    g.filter = `blur(${(ppd * 0.11).toFixed(1)}px)`;
    for (let i = 0; i < n; i++) {
      const t = R() - 0.5, lens = 1 - Math.abs(t) * 1.7;
      const az = az0 + t * span, el = el0 + t * span * tilt + R.range(-1, 1) * (0.5 + lens * 1.4);
      const len = R.range(5, 16) * ppd, th = R.range(0.1, 0.34) * ppd, x = xOf(az), y = yOf(el);
      const c = R() < 0.55 ? top : under;
      for (const dx of [0, -width, width]) {
        const gr = g.createLinearGradient(x + dx - len / 2, 0, x + dx + len / 2, 0);
        gr.addColorStop(0, rgb(c, 0)); gr.addColorStop(0.35, rgb(c, 0.42)); gr.addColorStop(0.7, rgb(c, 0.36)); gr.addColorStop(1, rgb(c, 0));
        g.fillStyle = gr;
        g.beginPath(); g.ellipse(x + dx, y, len / 2, th, tilt, 0, Math.PI * 2); g.fill();
      }
    }
    g.filter = 'none';
  }

  // The far row, small and pale, sitting on the air above the land.
  const farN = Math.round(22 * cover * 1.6);
  for (let i = 0; i < farN; i++) place(R.range(0, 360), R.range(1.6, 4.2), R.range(8, 18), R.range(1.6, 3.6), R.range(0.6, 0.85));
  // The middle clouds.
  const midN = Math.round(9 * cover * 1.7);
  const mids = [];
  for (let i = 0; i < midN; i++) mids.push([(i + R.range(0.1, 0.9)) * (360 / midN), R.range(4.5, 8), R.range(18, 32), R.range(5, 9.5)]);
  for (const m of mids) place(m[0], m[1], m[2], m[3], R.range(0.25, 0.42));
  // The towers.
  const big = heroes ?? [[R.range(0, 120), 9, 40, 26], [R.range(140, 240), 10, 34, 22], [R.range(260, 340), 9, 44, 30]].slice(0, Math.round(1 + cover * 3));
  for (const b of big) place(b[0], b[1], b[2], b[3], 0.06, b[4], 0.3);
  return out;
}

/**
 * The far land for one time of day: a far blue range, mesas and buttes, and low golden hills, lit from the sun's side.
 */
export function paintLand(sky, opts = {}) {
  const { width = 8192, seed = 5, rock = ['#a8705a', '#985b4b', '#b98a6a', '#7e5a48'], grass = '#b9a678', far = '#7d6f8e' } = opts;
  const ppd = width / 360;
  const height = Math.round((LAND_BAND.el1 - LAND_BAND.el0) * ppd);
  const out = scratch(width, height);
  const g = out.getContext('2d');
  const R = rng(seed);
  const y0 = height - (0 - LAND_BAND.el0) * ppd; // the land's edge
  const horizon = hexToRgb(sky.sky.horizon), hazeC = hexToRgb(sky.haze.color), sunC = hexToRgb(sky.sun.color), fillC = hexToRgb(sky.fill.sky);
  const sunAz = sky.sun.azimuth;
  const dark = Math.min(1, (sky.sun.power + sky.fill.power * 1.5) / 4.2); // how much light there is at all
  const tint = (c, light) => mix([c[0] * fillC[0] / 255, c[1] * fillC[1] / 255, c[2] * fillC[2] / 255].map((v) => v * 0.85), [c[0] * sunC[0] / 255, c[1] * sunC[1] / 255, c[2] * sunC[2] / 255].map((v) => v * 1.08), light).map((v) => v * (0.45 + 0.55 * dark));

  // A long far range: one soft blue-violet line of hills.
  function range(baseCol, lo, hi, rough, hazeAmt) {
    const c = mix(baseCol, mix(horizon, hazeC, 0.5), hazeAmt);
    g.fillStyle = rgb(c);
    g.beginPath();
    g.moveTo(0, height);
    const a = R.range(0, 9), b = R.range(0, 9), k1 = Math.round(R.range(3, 6)), k2 = Math.round(R.range(9, 15)), k3 = Math.round(R.range(22, 40));
    for (let x = 0; x <= width; x += 4) {
      const t = (x / width) * Math.PI * 2;
      const n = 0.5 + 0.28 * Math.sin(t * k1 + a) + 0.16 * Math.sin(t * k2 + b) + rough * 0.08 * Math.sin(t * k3 + a * 2);
      g.lineTo(x, y0 - (lo + (hi - lo) * Math.max(0, n)) * ppd);
    }
    g.lineTo(width, height);
    g.closePath();
    g.fill();
  }
  range(hexToRgb(far), 0.5, 1.7, 1, 0.5);

  // Mesas and buttes: a cliff band on top, a slope of fallen rock under it.
  const n = 16;
  for (let i = 0; i < n; i++) {
    const az = (i + R.range(0.15, 0.85)) * (360 / n);
    const butte = R() < 0.3;
    const wDeg = butte ? R.range(1.5, 4) : R.range(7, 19);
    const hDeg = butte ? R.range(2, 3.8) : R.range(1.6, 3.6);
    const hz = R.range(0.38, 0.6);
    const rel = wrapDeg(sunAz - az);
    const side = Math.sin(rel * Math.PI / 180); // the sun is to the right if > 0
    const air = mix(horizon, hazeC, 0.5);
    const base = hexToRgb(R.pick(rock));
    const litC = mix(tint(base, 1), air, hz), shC = mix(tint(mix(base, hexToRgb(far), 0.5), 0), air, hz + 0.08);
    const x = az * ppd, w = wDeg * ppd, h = hDeg * ppd, cliff = h * R.range(0.34, 0.5), skirt = h * R.range(0.9, 1.5);
    for (const dx of [0, -width, width]) {
      const cx = x + dx;
      // the slope
      let gr = g.createLinearGradient(cx - w / 2 - skirt, 0, cx + w / 2 + skirt, 0);
      const a = side > 0 ? shC : litC, b = side > 0 ? litC : shC;
      gr.addColorStop(0, rgb(mix(a, air, 0.15))); gr.addColorStop(0.45, rgb(mix(a, b, 0.4))); gr.addColorStop(1, rgb(mix(b, air, 0.15)));
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(cx - w / 2 - skirt, y0 + 2);
      g.lineTo(cx - w / 2 - 1, y0 - h + cliff);
      g.lineTo(cx + w / 2 + 1, y0 - h + cliff);
      g.lineTo(cx + w / 2 + skirt, y0 + 2);
      g.closePath();
      g.fill();
      // the cliff band, with a stepped top edge and a lit end
      gr = g.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
      gr.addColorStop(0, rgb(a)); gr.addColorStop(0.5, rgb(mix(a, b, 0.5))); gr.addColorStop(1, rgb(b));
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(cx - w / 2, y0 - h + cliff + 1);
      const R2 = rng(seed * 31 + i);
      let px = cx - w / 2, py = y0 - h + R2.range(0, cliff * 0.25);
      g.lineTo(px, py);
      while (px < cx + w / 2) {
        px = Math.min(cx + w / 2, px + R2.range(w * 0.08, w * 0.3));
        g.lineTo(px, py);
        py = y0 - h + R2.range(0, cliff * 0.3);
        if (px < cx + w / 2) g.lineTo(px, py);
      }
      g.lineTo(cx + w / 2, y0 - h + cliff + 1);
      g.closePath();
      g.fill();
      // strata: a few thin darker lines along the cliff
      g.strokeStyle = rgb(mix(shC, [0, 0, 0], 0.1), 0.28);
      g.lineWidth = Math.max(1, ppd * 0.035);
      for (let s = 1; s <= 2; s++) {
        g.beginPath();
        g.moveTo(cx - w / 2, y0 - h + cliff * (0.35 + s * 0.22));
        g.lineTo(cx + w / 2, y0 - h + cliff * (0.35 + s * 0.22));
        g.stroke();
      }
    }
  }
  // The low hills in front, in the land's own gold, with dots of sage.
  range(tint(hexToRgb(grass), 0.55), 0.12, 0.7, 1, 0.3);
  // Everything meets the land's edge softly.
  const gr = g.createLinearGradient(0, y0 - 0.4 * ppd, 0, y0 + 0.2 * ppd);
  gr.addColorStop(0, rgb(mix(horizon, hazeC, 0.5), 0));
  gr.addColorStop(1, rgb(mix(horizon, hazeC, 0.5), 0.55));
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = gr;
  g.fillRect(0, 0, width, height);
  g.globalCompositeOperation = 'source-over';
  return out;
}
