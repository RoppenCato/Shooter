// The gun's own picture: one square of paint in four quarters, each a drawing of the gun from its side.
//   top left      the frame, the hammer and the gate: case-hardened steel, blue and straw and plum in swirls
//   top right     the walnut: grain, wear, six notches, a chipped corner
//   bottom left   the brass: rubbed bright and tarnished dark
//   bottom right  the barrel (holster wear, soot at the cylinder), over it the cylinder unrolled, and a strip of plain steel from black to worn bright
// Cut into the steel and laid in with straw-coloured gold, rubbed away where a hand and a holster go: swallows, one on each land of the cylinder, and a vine (2026-12-29).
// Both sides of the gun wear the same drawing. Flat shapes with firm edges, as the look has it.
// Virgil, AD, 2026-12-23.
import * as THREE from 'three';
import { rng } from './boot.js';

export const SIZE = 1024, H = SIZE / 2;
const BOX = { z: -122, y: -118, s: 148 }; // a quarter shows 148 mm: from this far back and this far down
const TUBE = { z: -20, y: -24, s: 194 }; // the barrel's quarter, smaller
const ROLL = { z: 6, y: 32, r: 20.8 }; // the cylinder unrolled in it: round it to the right (mm), from its back (0) to its front (41) upwards
/** Where a spot of the cylinder lies: a its angle (it may run past a full turn), l how far from its back (mm). */
export const rollUV = (a, l) => pictureUV('barrel', ROLL.z + a * ROLL.r, ROLL.y + l);

/** Where on the picture a spot of the gun lies (mm: z forward, y up). part: 'frame', 'walnut', 'brass' or 'barrel'. */
export function pictureUV(part, z, y) {
  const b = part === 'barrel' ? TUBE : BOX, q = { frame: [0, 0], walnut: [1, 0], brass: [0, 1], barrel: [1, 1] }[part];
  const u = Math.min(0.995, Math.max(0.005, (z - b.z) / b.s)), v = Math.min(0.995, Math.max(0.005, (y - b.y) / b.s));
  return [(q[0] + u) / 2, 1 - (q[1] + 1 - v) / 2];
}
/** Plain steel, from black (-1) through blued (0) to worn bright (1): a strip at the top of the barrel's quarter. */
export function steelUV(w) { return [0.5 + 0.5 * (0.02 + 0.96 * (Math.min(1, Math.max(-1, w)) * 0.5 + 0.5)), 1 - (0.5 + 0.5 * 0.05)]; }

/** The gold in the cuts, and one swallow in it: r the reach of a wing (mm), flying along +y. */
const GOLD = '#ffb440', CUT = '#151a22'; /* far stronger than it is to look: the steel mirrors a blue sky, and that greys it */
function swallow(g, x, y, r, turn = 0, ink = GOLD) {
  g.save(); g.translate(x, y); g.rotate(turn); g.scale(r / 10, r / 10);
  const bird = (k) => { g.fillStyle = k; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, 5); g.quadraticCurveTo(s * 4.2, 6.4, s * 10, -1.4); g.quadraticCurveTo(s * 5, 2.0, s * 1.4, -1.2); g.lineTo(s * 0.5, -3.4); g.quadraticCurveTo(s * 1.6, -7.5, s * 4.4, -11.6); g.quadraticCurveTo(s * 1.4, -9, 0, -5.4); g.fill(); } g.beginPath(); g.ellipse(0, 2.4, 1.75, 5.2, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(-1, 6.6); g.lineTo(0, 9.4); g.lineTo(1, 6.6); g.fill(); };
  g.save(); g.translate(0.55, -0.55); bird(CUT); g.restore(); bird(ink);
  g.strokeStyle = CUT; g.lineWidth = 0.42; for (const s of [-1, 1]) for (const [a, b] of [[2.6, 3.2], [4.4, 2.6], [6.2, 1.5]]) { g.beginPath(); g.moveTo(s * a, b + 0.6); g.lineTo(s * (a + 0.9), b - 1.3); g.stroke(); } // the long feathers
  g.beginPath(); g.moveTo(-0.9, 0.4); g.quadraticCurveTo(0, 1.4, 0.9, 0.4); g.stroke(); g.restore();
}
/** A tendril with leaves: from (x, y) it curls up r mm wide, to the one side or the other (d). */
function tendril(g, x, y, r, d, ink = GOLD) {
  const run = (k, w, o) => { g.strokeStyle = k; g.fillStyle = k; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 30; i++) { const t = i / 30, a = d * t * 7.4 + 0.5, q = r * (1 - 0.84 * t), X = x + o + Math.cos(a) * q, Y = y - o + Math.sin(a) * q; if (i) g.lineTo(X, Y); else g.moveTo(X, Y); } g.stroke(); for (let i = 0; i < 6; i++) { const a = d * i * 0.8 + 0.5, q = r * (1 - 0.09 * i); g.save(); g.translate(x + o + Math.cos(a) * q, y - o + Math.sin(a) * q); g.rotate(a + d); g.beginPath(); g.ellipse(r * 0.17, 0, r * 0.25, r * 0.1, 0, 0, 7); g.fill(); g.restore(); } g.lineCap = 'butt'; };
  run(CUT, 1.15, 0.3); run(ink, 0.85, 0);
}

/** Small plain colours for the cartridges. */
const SWATCH = { case: '#a68a58', rim: '#86693f', primer: '#a9674a', lead: '#8d939a', leadDark: '#5f656e', dark: '#17151a', gate: '#7c8a90' };
export function swatchUV(name) { const i = Object.keys(SWATCH).indexOf(name); return [0.5 + 0.5 * (0.08 + i * 0.12), 1 - (0.5 + 0.5 * 0.35)]; }

export const STEEL = { black: '#1b2028', blue: '#3f4b58', worn: '#8d9aa4' };
const CASE = ['#3d505b', '#4a5e69', '#6b6352', '#544d52']; // blue steel, a lighter blue, straw, plum: close in value, so the frame stays one thing
const WOOD = { base: '#4d3026', dark: '#35211b', light: '#644234', worn: '#775545', cut: '#22140f' };
const BRASS = { base: '#80694a', light: '#8d7550', dark: '#66513d', worn: '#a5906a' };

const h2 = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
function noise(x, y) { const X = Math.floor(x), Y = Math.floor(y), f = (t) => t * t * (3 - 2 * t), u = f(x - X), v = f(y - Y), l = (a, b, t) => a + (b - a) * t; return l(l(h2(X, Y), h2(X + 1, Y), u), l(h2(X, Y + 1), h2(X + 1, Y + 1), u), v); }

export function paintGun() {
  const c = document.createElement('canvas'); c.width = c.height = SIZE;
  const g = c.getContext('2d'), R = rng(1873), px = H / BOX.s;
  const quarter = (qx, qy, b, draw) => { g.save(); g.beginPath(); g.rect(qx * H, qy * H, H, H); g.clip(); g.translate(qx * H, qy * H + H); const s = H / b.s; g.scale(s, -s); g.translate(-b.z, -b.y); draw(s); g.restore(); };
  const blob = (x, y, r, rough = 0.3, n = 11) => { g.beginPath(); for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, k = r * (1 - rough / 2 + rough * h2(i % n, x * 3.1 + y)); const X = x + Math.cos(a) * k, Y = y + Math.sin(a) * k; if (i) g.lineTo(X, Y); else g.moveTo(X, Y); } g.fill(); };

  // ---- the case-hardened frame: a warped noise cut into flat colours, like oil on water
  const im = g.createImageData(H, H), col = CASE.map((h) => new THREE.Color(h).convertLinearToSRGB()).map((k) => [k.r * 255, k.g * 255, k.b * 255]);
  for (let y = 0; y < H; y++) for (let x = 0; x < H; x++) {
    const X = x / px / 34, Y = y / px / 34, wx = noise(X * 1.1 + 3, Y * 1.1) * 2.3, wy = noise(X * 1.1, Y * 1.1 + 9) * 2.3, v = noise(X + wx * 0.6, Y * 1.3 + wy * 0.6);
    const soft = (a, b, e) => { const t = Math.min(1, Math.max(0, (v - e) / 0.05 + 0.5)); return a.map((c, n) => c + (b[n] - c) * t); }; // soft where one colour runs into the next
    const C = v < 0.42 ? soft(col[0], col[1], 0.34) : v < 0.58 ? soft(col[1], col[2], 0.5) : soft(col[2], col[3], 0.66);
    im.data.set([C[0], C[1], C[2], 255], (y * H + x) * 4);
  }
  g.putImageData(im, 0, 0);
  quarter(0, 0, BOX, () => {
    // oil and shade gathered where parts meet: under the top strap, round the window of the cylinder, along the wood
    g.lineJoin = 'round'; g.strokeStyle = 'rgba(16,18,26,0.42)'; g.lineWidth = 5; g.strokeRect(-43.5, -37, 45.8, 46.6);
    g.beginPath(); g.moveTo(-70, -12); g.lineTo(-60, -47); g.lineTo(-4, -47); g.stroke();
    for (const [z, y, r] of [[-60.5, -20.5, 4.2], [-43.5, -40, 3.4], [-29, -40.5, 3.4], [-65.6, -7.4, 3]]) { g.fillStyle = 'rgba(16,18,26,0.5)'; g.beginPath(); g.arc(z, y, r, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(20,14,24,0.38)'; g.save(); g.translate(-56, -41); g.rotate(0.1); g.beginPath(); g.ellipse(0, 0, 17, 7, 0, 0, 7); g.fill(); g.restore(); // under the thumb
    g.fillStyle = 'rgba(200,214,214,0.55)'; { tendril(g, -54.5, -27, 5.6, -1); tendril(g, -53.5, -12.5, 4.6, 1); tendril(g, 8, -31, 4.6, 1); tendril(g, 12.4, -19.5, 3.2, -1); g.strokeStyle = GOLD; g.lineWidth = 0.9; g.beginPath(); g.moveTo(-47, 10.7); g.lineTo(16, 10.7); g.stroke(); } // the vine, and a line of gold along the top strap
    g.fillStyle = 'rgba(200,214,214,0.55)'; for (const [z, y, w] of [[-52, -30, 7], [-20, 11, 12], [4, -30, 6]]) { g.save(); g.translate(z, y); g.rotate(0.12); g.fillRect(-w / 2, -0.35, w, 0.7); g.restore(); } // scratches
  });

  // ---- the walnut
  quarter(1, 0, BOX, () => {
    g.fillStyle = WOOD.base; g.fillRect(BOX.z, BOX.y, BOX.s, BOX.s);
    // the grain runs down the grip, bending with it
    for (let i = 0; i < 74; i++) {
      const o = -34 + i * 1.02 + R.range(-0.4, 0.4), w = R.range(0.35, 1.5);
      g.strokeStyle = R() < 0.62 ? WOOD.dark : WOOD.light; g.globalAlpha = R.range(0.35, 0.85); g.lineWidth = w; g.beginPath();
      const a = R.range(0, 0.4), b = R.range(0.6, 1); for (let k = 0; k <= 12; k++) { const t = a + ((b - a) * k) / 12, y = -8 - 108 * t, z = -66 - 26 * t ** 0.8 + 6 * t * t + o * (0.62 + 0.5 * t) + 1.1 * Math.sin(t * 7 + i * 0.8); if (k) g.lineTo(z, y); else g.moveTo(z, y); } g.stroke();
    }
    g.globalAlpha = 1;
    g.fillStyle = WOOD.worn; g.globalAlpha = 0.55; blob(-96, -88, 11, 0.5, 13); g.globalAlpha = 0.4; blob(-82, -60, 7, 0.5, 11); g.globalAlpha = 1; // rubbed pale by the palm
    g.strokeStyle = 'rgba(26,13,10,0.6)'; g.lineWidth = 5; g.beginPath(); g.moveTo(-70, -14); g.lineTo(-59, -48); g.stroke(); // shade under the frame
    // the shade the fingers and the frame lay on it: the game draws no shadows on the gun
    g.fillStyle = 'rgba(24,12,16,0.42)'; for (const [z, y, w] of [[-83, -66, 14], [-92, -81.5, 14], [-68, -109, 11]]) { g.save(); g.translate(z, y); g.rotate(0.25); g.beginPath(); g.ellipse(0, 0, w, 7.2, 0, 0, 7); g.fill(); g.restore(); }
    // six notches near the butt: short, even, cut clean with a knife
    for (let i = 0; i < 6; i++) { const z = -104.5 + i * 4.8, y = -98.5 - i * 0.8, l = 4.6; g.strokeStyle = WOOD.cut; g.lineWidth = 1.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(z, y); g.lineTo(z + 1, y + l); g.stroke(); }
    g.lineCap = 'butt';
    g.fillStyle = '#93684a'; g.beginPath(); g.moveTo(-63, -113); g.lineTo(-71, -113.5); g.lineTo(-69, -107.5); g.lineTo(-65.5, -105.5); g.fill(); // the chipped toe
  });

  // ---- the brass
  quarter(0, 1, BOX, () => {
    g.fillStyle = BRASS.base; g.fillRect(BOX.z, BOX.y, BOX.s, BOX.s);
    for (let i = 0; i < 46; i++) { g.fillStyle = R() < 0.55 ? BRASS.dark : BRASS.light; g.globalAlpha = R.range(0.2, 0.45); blob(R.range(-122, 26), R.range(-118, 30), R.range(1.2, 6), 0.7, 9); }
    g.globalAlpha = 0.8; g.strokeStyle = BRASS.dark; g.lineWidth = 3.4; g.beginPath(); g.moveTo(-62, -47.6); g.lineTo(-6, -47.6); g.stroke();
    g.globalAlpha = 0.85; g.fillStyle = BRASS.worn; blob(-40, -72, 7, 0.4); blob(-88, -34, 5, 0.5); blob(-112, -99, 5, 0.5); g.globalAlpha = 1; // where a thumb and a holster rub
  });

  // ---- the barrel and its rod: blued, rubbed bright at the muzzle by the holster, sooty at the cylinder
  quarter(1, 1, TUBE, () => {
    g.fillStyle = STEEL.blue; g.fillRect(TUBE.z, TUBE.y, TUBE.s, TUBE.s);
    g.fillStyle = '#495664'; for (let i = 0; i < 12; i++) { g.globalAlpha = 0.45; g.save(); g.translate(R.range(10, 160), R.range(-14, 9)); g.scale(3.2, 0.5); blob(0, 0, R.range(1.5, 5), 0.5); g.restore(); }
    g.globalAlpha = 1; g.fillStyle = '#55636c'; g.beginPath(); g.moveTo(166, 12); g.lineTo(166, -16); g.lineTo(150, -16); g.lineTo(156, -9); g.lineTo(147, -3); g.lineTo(154, 2); g.lineTo(149, 7); g.lineTo(155, 12); g.fill();
    g.fillStyle = STEEL.worn; g.beginPath(); g.moveTo(166, 12); g.lineTo(166, -16); g.lineTo(160, -16); g.lineTo(162.5, -6); g.lineTo(159.5, 0); g.lineTo(162, 12); g.fill();
    g.fillStyle = STEEL.black; g.globalAlpha = 0.85; g.beginPath(); g.moveTo(0, 12); g.lineTo(9, 10); g.lineTo(14, 6); g.lineTo(8, 2); g.lineTo(17, -3); g.lineTo(10, -8); g.lineTo(13, -14); g.lineTo(0, -16); g.fill(); g.globalAlpha = 1;
  });
  quarter(1, 1, TUBE, () => { // on the barrel: a vine out of the frame, and two rings at the muzzle
    g.strokeStyle = GOLD; for (const [z, w] of [[19.8, 1.4], [22.4, 0.7], [138, 0.7], [141, 1.6]]) { g.lineWidth = w; g.beginPath(); g.moveTo(z, -12); g.lineTo(z, 12); g.stroke(); }
    let k = 0; for (const [z, q] of [[29.5, 5.8], [41, 5.4], [51.5, 4.6], [60.4, 3.7], [67.4, 2.7]]) { k++; tendril(g, z, k % 2 ? 1 : -0.4, q, k % 2 ? 1 : -1); }
    g.fillStyle = STEEL.blue; for (let i = 0; i < 26; i++) { g.globalAlpha = 0.85; blob(R.range(22, 70), R.range(-7, 7), R.range(0.3, 0.8), 0.6, 7); } g.globalAlpha = 1; // the gold is gone in places
  });
  quarter(1, 1, TUBE, () => { // the cylinder, unrolled
    const C = ROLL.r * Math.PI * 2, W = C / 6, F = 5.26, X = (u) => ROLL.z + u, Y = (l) => ROLL.y + l; g.save(); g.beginPath(); g.rect(X(-4), Y(-1.5), C + 7, 44); g.clip();
    g.fillStyle = STEEL.blue; g.fillRect(X(-4), Y(-2), C + 8, 46);
    for (let i = 0; i < 26; i++) { g.fillStyle = i % 2 ? '#4a5765' : '#36414d'; g.globalAlpha = 0.5; g.save(); g.translate(X(R.range(0, C)), Y(R.range(1, 40))); g.scale(1, 2.2); blob(0, 0, R.range(1, 3), 0.5); g.restore(); } g.globalAlpha = 1;
    for (let k = -1; k <= 6; k++) { const m = k * W; // a flute: its middle at m; between two of them a land
      g.fillStyle = '#323c48'; g.beginPath(); g.moveTo(X(m - F), Y(44)); g.lineTo(X(m - F), Y(24)); g.quadraticCurveTo(X(m - F), Y(15), X(m), Y(13.6)); g.quadraticCurveTo(X(m + F), Y(15), X(m + F), Y(24)); g.lineTo(X(m + F), Y(44)); g.fill();
      g.strokeStyle = '#8794a0'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(X(m - F), Y(44)); g.lineTo(X(m - F), Y(24)); g.quadraticCurveTo(X(m - F), Y(15), X(m), Y(13.6)); g.quadraticCurveTo(X(m + F), Y(15), X(m + F), Y(24)); g.lineTo(X(m + F), Y(44)); g.stroke();
      const c = m + W / 2; swallow(g, X(c), Y(26.4), 5.7, (h2(k + 7, 3) - 0.5) * 0.5); for (const s of [-1, 1]) { g.strokeStyle = GOLD; g.lineWidth = 0.5; g.beginPath(); g.moveTo(X(c), Y(37.4)); g.quadraticCurveTo(X(c + s * 2.4), Y(38.4), X(c + s * 4.4), Y(35.8)); g.stroke(); }
      tendril(g, X(m - 4.6), Y(7.1), 3.3, 1); tendril(g, X(m + 3.4), Y(7.1), 3.1, -1); } // on the round band at the back
    for (const [l, w] of [[2.3, 1.0], [12.0, 1.0]]) { g.fillStyle = GOLD; g.fillRect(X(-4), Y(l - w / 2), C + 8, w); }
    g.strokeStyle = '#8c98a2'; g.lineWidth = 0.35; g.globalAlpha = 0.7; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(X(k * W + 7 + 2 * h2(k, 5)), Y(4)); g.lineTo(X(k * W + 10 + 3 * h2(k, 8)), Y(5.2)); g.stroke(); } // the bolt has scored it as it turned
    g.globalAlpha = 0.8; for (let i = 0; i < 60; i++) { g.fillStyle = STEEL.blue; blob(X(R.range(0, C)), Y(R.range(0, 40)), R.range(0.25, 0.8), 0.7, 7); } g.globalAlpha = 1; // the gold is gone in places
    g.fillStyle = '#7d8b96'; g.fillRect(X(-4), Y(40.2), C + 8, 1.6); g.fillRect(X(-4), Y(-1.5), C + 8, 1.9); // its two rims, rubbed bright
    g.restore();
  });
  // ---- the strip of plain steel
  const grad = g.createLinearGradient(H, 0, SIZE, 0), at = (w) => 0.02 + 0.96 * (w * 0.5 + 0.5); grad.addColorStop(at(-1), '#0c0e12'); grad.addColorStop(at(-0.5), STEEL.black); grad.addColorStop(at(0), STEEL.blue); grad.addColorStop(at(0.5), '#56636c'); grad.addColorStop(at(1), STEEL.worn);
  g.fillStyle = grad; g.fillRect(H, H, H, H * 0.1);

  Object.values(SWATCH).forEach((k, i) => { g.fillStyle = k; g.fillRect(H + H * (0.02 + i * 0.12), H * 1.29, H * 0.12, H * 0.12); });

  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.name = 'gun'; t.flipY = true;
  return t;
}
let kept = null;
export function gunPicture() { return (kept ??= paintGun()); }
