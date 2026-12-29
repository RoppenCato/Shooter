// The two shotguns, from one bench. The coach gun: a double barrel of browned twisted steel, back-action locks with a
// coyote after a hare (the sawn-off: a scorpion), two rabbit-ear hammers, dark walnut cut with checks and set with brass tacks. The sawn-off: the same gun
// after a hacksaw, its stock cut to a grip and wound with leather, held in one hand.
// The game knows them as `shotgun` and `sawnoff`.   Virgil, AD, 2026-12-24.
import * as THREE from 'three';
import * as K0 from './arms-kit.js';
import { paint as wearing } from './gun.js';
const { Sheet, PAINT, WOODS, HIDE, bench, limb, side, extrude, turned, block, wears, K, add3, bump, ring, breathe, clamp, mix, mixPose, PINCH, inFingers, V } = K0;

const HINGE = [0, -27, 40], HAM = (sx) => [sx * 22.6, -10, -36], TRIG = [[0, -31, -56], [0, -31, -74]], TOP = [0, 15, -26];
const STEEL_BLACK = '#1b2028', dark = (g) => wearing(g, () => -0.92), worn = (g, w) => wearing(g, () => w);
const line = (z) => (z > -84 ? -19 : -19 - (-84 - z) * 0.27);

const drawn = (g) => ({
  /** A shape of curves: a point, then a bend and a point, and so on round. */
  shape(...p) { g.beginPath(); g.moveTo(...p[0]); for (let i = 1; i < p.length; i += 2) g.quadraticCurveTo(...p[i], ...p[(i + 1) % p.length]); g.fill(); },
  line(w, ...p) { g.lineWidth = w; g.beginPath(); p.forEach(([z, y], i) => (i ? g.lineTo(z, y) : g.moveTo(z, y))); g.stroke(); },
});
/** A coyote stretched in the run, and the hare ahead of him. */
function chase(g, lit, dark) {
  const { shape, line } = drawn(g); g.fillStyle = g.strokeStyle = lit; g.lineCap = g.lineJoin = 'round'; g.save(); g.translate(-62, -14.6); g.scale(0.9, 0.96); g.translate(64.4, 14);
  shape([-78, -11.4], [-74, -7.6], [-66, -8.8], [-59, -9.4], [-54.6, -5.8], [-54.8, -2.8], [-53, -1], [-51.8, -3], [-50.4, -4], [-47, -5.6], [-42.6, -8], [-44, -9.8], [-49, -9.8], [-52, -12], [-54.6, -17], [-60, -17.4], [-67, -15.2], [-73, -18.4], [-78, -11.4]); // body, neck and head
  shape([-76, -9.4], [-83, -5.4], [-92, -8.6], [-85, -11], [-76, -12.4]); // the tail, straight behind
  line(2.3, [-56.6, -13.4], [-50, -16.6], [-44, -20.6]); line(2, [-58.4, -14], [-53.6, -19.4], [-49, -23.4]); line(2.6, [-75, -13], [-79.4, -17.4], [-78, -21.4], [-85, -23.6]); line(2.2, [-72.6, -14], [-73, -19.6], [-77.4, -25]);
  g.strokeStyle = dark; line(0.8, [-72, -11], [-64, -11.4], [-58, -10.6]); g.fillStyle = dark; g.beginPath(); g.arc(-49.4, -6.4, 0.75, 0, 7); g.fill();
  g.restore(); g.fillStyle = g.strokeStyle = lit; g.lineCap = g.lineJoin = 'round'; shape([-24, -15.6], [-21, -9.8], [-14.6, -11.6], [-12, -10.4], [-9, -11.6], [-6.6, -14], [-9.4, -15.4], [-13, -17.6], [-19, -18], [-24, -19], [-24, -15.6]); line(1.8, [-12, -10.8], [-17.6, -5.4]); line(1.6, [-11, -10.8], [-14.6, -4.2]); line(1.8, [-22.4, -16.8], [-27, -21], [-24, -23]); line(1.6, [-13, -16], [-8.6, -20.6]);
  line(1.3, [-88, -27], [-60, -27.4], [-30, -27], [-2, -24.8]); g.lineWidth = 1.2; for (const z of [-64, -38, -31]) { line(1.2, [z, -27], [z - 2.4, -23]); line(1.2, [z, -27], [z + 0.6, -22]); line(1.2, [z, -27], [z + 3, -23.6]); }
}
/** A scorpion with his sting up, and the sun he sits in. */
function scorpion(g, lit, dark) {
  const { shape, line } = drawn(g); g.fillStyle = g.strokeStyle = lit; g.lineCap = g.lineJoin = 'round'; g.save(); g.translate(-60, -15.6); g.scale(0.86, 0.86); g.translate(62, 14.6);
  shape([-72, -17], [-68, -11.6], [-60, -12.4], [-53, -13], [-52, -17], [-54, -21.4], [-61, -21.6], [-69, -21.6], [-72, -17]);
  const T = [[-73, -17.4], [-78.4, -15.6], [-81.2, -11.4], [-80, -6.8], [-75.6, -3.8], [-70.4, -3.6]]; T.forEach(([z, y], i) => { g.beginPath(); g.arc(z, y, 3 - i * 0.18, 0, 7); g.fill(); }); shape([-71, -1], [-65, -1.4], [-63, -7.4], [-66.6, -5.6], [-71, -5.6]); // the tail over his back, and the sting
  for (const [a, b, c] of [[-66, -70, -73], [-62, -64.6, -66], [-58, -57.4, -57], [-55, -51, -49]]) line(1.5, [a, -20], [b, -24.4], [c, -28.4]);
  line(2, [-54, -14.6], [-49, -10], [-46, -10.6]); line(2, [-54, -18.6], [-49, -21.6], [-46, -20.6]); shape([-47.4, -12.6], [-45, -5.6], [-38.4, -7], [-42, -9.4], [-41, -10.6], [-38, -13], [-41, -14.6], [-45, -14], [-47.4, -12.6]); shape([-47, -21.6], [-45, -16.6], [-39, -17.4], [-42, -19.8], [-41, -21], [-38.4, -23.4], [-41.6, -24.6], [-45, -24], [-47, -21.6]);
  g.strokeStyle = dark; for (const z of [-67.4, -63.8, -60.2]) line(0.8, [z, -12.8], [z + 0.9, -17], [z, -20.8]); g.fillStyle = dark; g.beginPath(); g.arc(-54.6, -15.8, 0.8, 0, 7); g.arc(-54.6, -18.2, 0.8, 0, 7); g.fill();
  g.restore(); g.fillStyle = g.strokeStyle = lit; g.lineCap = 'round'; g.beginPath(); g.arc(-14, -13.4, 4.6, 0, 7); g.fill(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + 0.2; line(1.5, [-14 + Math.cos(a) * 6.6, -13.4 + Math.sin(a) * 6.6], [-14 + Math.cos(a) * 9.6, -13.4 + Math.sin(a) * 9.6]); }
}

function paint(cut) {
  const S = new Sheet(cut ? 1881 : 1878, { hull: '#8f7746', hullDark: '#6f5a35' });
  if (cut) S.region('stock', [-176, -76], [-132, 4], [0, 0, 420, 420], (g, R, b) => {
    PAINT.wood(g, R, { ...b }, WOODS.dark, { line: () => -60, n: 40 });
    // leather wound round it, crossing down the grip, and the sawn end bare
    g.save(); g.beginPath(); g.moveTo(-104, 6); g.lineTo(-180, 6); g.lineTo(-190, -104); g.lineTo(-96, -96); g.fill(); g.clip(); g.fillStyle = HIDE.base; g.fillRect(-190, -140, 130, 160);
    for (let y = 10; y > -120; y -= 11.5) { g.fillStyle = R() < 0.5 ? HIDE.base : HIDE.light; g.beginPath(); g.moveTo(-190, y - 10); g.lineTo(-80, y + 7); g.lineTo(-80, y - 4.5); g.lineTo(-190, y - 21); g.fill(); g.strokeStyle = HIDE.dark; g.lineWidth = 1.7; g.beginPath(); g.moveTo(-190, y - 10); g.lineTo(-80, y + 7); g.stroke(); g.strokeStyle = HIDE.worn; g.lineWidth = 0.7; g.beginPath(); g.moveTo(-190, y - 11.8); g.lineTo(-80, y + 5.2); g.stroke(); }
    g.restore();
  });
  else S.region('stock', [-290, -76], [-104, 2], [0, 0, 700, 347], (g, R, b) => {
    PAINT.wood(g, R, b, WOODS.dark, { line, n: 76 });
    g.save(); g.beginPath(); g.moveTo(-112, -12); g.lineTo(-184, -30); g.lineTo(-196, -40); g.lineTo(-184, -56); g.lineTo(-114, -42); g.lineTo(-104, -27); g.closePath(); g.fillStyle = 'rgba(30,18,16,0.35)'; g.fill(); g.clip(); PAINT.checks(g, [-200, -100, -60, -8], 3.4, 'rgba(24,14,13,0.75)', 0.55, 1.6); g.restore();
    g.strokeStyle = '#6b5045'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-112, -12); g.lineTo(-184, -30); g.lineTo(-196, -40); g.lineTo(-184, -56); g.lineTo(-114, -42); g.lineTo(-104, -27); g.closePath(); g.stroke();
    // brass tacks: a star and a row, as men on the plains set them
    const tack = (z, y, r = 1.9) => { g.fillStyle = 'rgba(20,12,12,0.6)'; g.beginPath(); g.arc(z + 0.4, y - 0.6, r + 0.5, 0, 7); g.fill(); g.fillStyle = '#a88a55'; g.beginPath(); g.arc(z, y, r, 0, 7); g.fill(); g.fillStyle = '#d9c48c'; g.beginPath(); g.arc(z - 0.5, y + 0.6, r * 0.4, 0, 7); g.fill(); };
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.3; tack(-242 + Math.cos(a) * 10, -58 + Math.sin(a) * 10); } tack(-242, -58, 2.4); for (let i = 0; i < 7; i++) tack(-206 - i * 12, -32 - i * 3.3 + 0.6 * Math.sin(i));
    g.fillStyle = 'rgba(16,10,12,0.42)'; for (const [z, w] of [[-126, 8], [-144, 8], [-161, 7]]) { g.beginPath(); g.ellipse(z, line(z) - 6, w, 22, 0.5, 0, 7); g.fill(); }
  });
  S.region('fore', [44, cut ? 160 : 256], [-42, -2], cut ? [420, 0, 604, 208] : [0, 347, 700, 132], (g, R, b) => {
    PAINT.wood(g, R, b, WOODS.dark, { line: () => -22, n: 30 });
    if (cut) { g.save(); g.beginPath(); g.rect(84, -50, 44, 60); g.clip(); PAINT.wrap(g, R, { z0: 84, z1: 128, y0: -42, y1: -2, w: 44, h: 40 }, HIDE, { width: 9 }); g.restore(); g.fillStyle = 'rgba(16,10,10,0.6)'; g.fillRect(82, -42, 2.4, 40); g.fillRect(127, -42, 2.4, 40); }
    else { g.save(); g.beginPath(); g.rect(92, -36, 104, 25); g.clip(); PAINT.checks(g, [90, 200, -36, -11], 3.4, 'rgba(24,14,13,0.75)', 0.55, 1.6); g.restore(); g.strokeStyle = '#6b5045'; g.lineWidth = 0.8; g.strokeRect(92, -36, 104, 25); }
  });
  S.region('lock', [-112, 48], [-44, 20], [0, cut ? 420 : 479, 700, 280], (g, R, b) => {
    PAINT.cased(g, R, b, { size: 38, colors: ['#4b5a62', '#5a6a70', '#75695a', '#5d555a'], step: 0.6 });
    const ink = '#22262d'; g.strokeStyle = ink; g.lineWidth = 0.7; g.beginPath(); g.moveTo(0, 4); g.lineTo(-52, 5); g.quadraticCurveTo(-86, -2, -106, -19); g.quadraticCurveTo(-84, -34, -44, -33); g.lineTo(0, -30); g.closePath(); g.stroke();
    // a dark field cut into the plate, and on it, bright: on the coach gun a coyote after a hare, on the sawn-off a scorpion (dark lines on grey were only scratches)
    g.save(); g.beginPath(); g.moveTo(-3, 0.6); g.lineTo(-52, 1.4); g.quadraticCurveTo(-78, -3, -89.6, -18); g.quadraticCurveTo(-78, -29.6, -46, -29.4); g.lineTo(-3, -26.6); g.closePath(); g.fillStyle = '#2c3137'; g.fill(); g.strokeStyle = '#a7b2b3'; g.lineWidth = 0.9; g.stroke(); g.clip(); (cut ? scorpion : chase)(g, '#bcc6c5', '#2c3137'); g.restore();
    g.fillStyle = 'rgba(200,212,212,0.4)'; g.fillRect(-60, 7, 60, 1.6); g.fillRect(4, -14.5, 40, 1.4);
    for (const [z, y, r] of [[-36, -10, 4.4], [-94, -18, 2.6], [12, -26, 2.8], [40, -27, 4.6]]) { g.fillStyle = 'rgba(16,18,24,0.6)'; g.beginPath(); g.arc(z, y, r + 0.9, 0, 7); g.fill(); g.fillStyle = '#76848b'; g.beginPath(); g.arc(z, y, r, 0, 7); g.fill(); g.strokeStyle = '#20242c'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(z - r * 0.7, y - r * 0.6); g.lineTo(z + r * 0.7, y + r * 0.6); g.stroke(); }
  });
  const L = cut ? 262 : 640, y0 = cut ? 700 : 759;
  S.region('barrel', [0, L], [-15, 15], [0, y0, 1024, cut ? 150 : 110], (g, R, b) => {
    PAINT.twist(g, R, b); g.fillStyle = 'rgba(180,170,160,0.35)'; for (let z = 0; z < L; z += 70) g.fillRect(z + R.range(0, 30), 6.5, 34, 0.7);
    if (cut) { g.fillStyle = '#7d8588'; g.beginPath(); g.moveTo(L, 15); g.lineTo(L - 5, 15); g.lineTo(L - 3, 8); g.lineTo(L - 7, 2); g.lineTo(L - 3, -4); g.lineTo(L - 6, -15); g.lineTo(L, -15); g.fill(); } // bright where the saw and the file went
    else { g.fillStyle = '#6c625a'; g.fillRect(L - 12, -15, 12, 30); }
    g.fillStyle = STEEL_BLACK; g.globalAlpha = 0.5; g.fillRect(0, -15, 4, 30); g.globalAlpha = 1;
  });
  S.region('case', [-70, 0], [-26, 46], [700, cut ? 420 : 0, 324, 333], (g, R, b) => PAINT.cased(g, R, b, { size: 30, step: 0.5 }));
  return S;
}

/** A shell about its own head, the mouth towards +z: a brass foot and a paper case, folded over or burnt open. */
function shell(open) {
  const n = 14, parts = [wears('#primer', turned([[[2.6, -0.05], [0, -0.05]]], 8)), wears('#rim', turned([[[11.2, 0], [2.6, 0]]], n)), wears('#case', turned([[[11.2, 0], [11.2, 1.8], [10.2, 2]], [[10.2, 2], [10.2, 17]]], n)), wears('#hull', turned([[[9.9, 17], [9.9, 58]]], n))];
  parts.push(open ? wears('#dark', turned([[[9.7, 58], [0, 46]]], n)) : wears('#hullDark', turned([[[9.9, 58], [8.4, 59.5], [0, 57.6]]], n)));
  return parts;
}

function build(cut) {
  const B = bench(paint(cut)), L = cut ? 262 : 640;
  B.node('barrels', HINGE); B.node('hammer0', HAM(-1)); B.node('hammer1', HAM(1)); B.node('trigger0', TRIG[0]); B.node('trigger1', TRIG[1]); B.node('toplever', TOP);
  // ---- the barrels, side by side, drawing together towards the muzzle
  const lean = (g, sx) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + sx * (12.7 - 1.9 * (p.getZ(i) / 640))); return g; };
  const tubes = [-1, 1].flatMap((sx) => [wears('barrel', lean(turned([[[13.6, 0], [13.4, 40], [11.9, 130], [10.9, 300], [10.6, 640]].filter(([, z]) => z < L).concat([[cut ? 11.1 : 10.6, L]])], 16), sx)),
    lean(turned([[[cut ? 11.1 : 10.6, L, 0.9], [9.0, L + 0.4, 0.9]], [[9.0, L + 0.4, -0.7], [0, L - 6, -0.95]]], 16), sx), dark(lean(turned([[[10.4, -0.15], [0, -0.15]]], 14), sx)), lean(turned([[[13.6, 0, 0.35], [10.4, -0.1, 0.5]]], 14), sx)]);
  B.add('barrels', 'steel', ...tubes, wears('barrel', side([[1, 5], [1, 14], [60, 13], [130, 12.1], [L - 1, cut ? 11.6 : 10.9], [L - 1, 5]], 7, { bevel: 0.5 })), wears('barrel', side([[1, -5], [1, -13], [130, -11], [L - 1, -9.6], [L - 1, -5]], 7, { bevel: 0.5 })), wears('lock', block([-10, -27, 4], [10, -12, 40])));
  if (!cut) B.add('barrels', 'brass', wears('#brassWorn', new THREE.SphereGeometry(2.4, 8, 6).translate(0, 12.4, L - 10)));
  B.add('barrels', 'walnut', wears('fore', limb(cut ? [[50, -21, 14, 18.5, 3], [58, -22, 15.5, 19.8, 2.8], [120, -21.5, 14.5, 18.6, 2.7], [150, -18, 10, 15, 2.5], [158, -15, 6, 11, 2.3]] : [[50, -21, 14, 18.5, 3], [58, -22, 15.5, 19.8, 2.8], [150, -22, 14.8, 18.6, 2.7], [215, -19.5, 12, 16.4, 2.5], [246, -16.5, 8.5, 13, 2.4], [254, -14, 5, 9, 2.2]], { sides: 14 })));
  // ---- the action
  const ball = (sx) => turned([[[0, -17], [6, -15.8], [11, -12], [13.8, -6], [14.2, 0]], [[14.2, 0, 0.4], [0, 0, 0.1]]], 14).translate(sx * 12.7, 0.4, -0.6);
  const plate = (sx) => { const g = side([[1, 4.5], [-50, 5.5], [-72, 2], [-92, -7.5], [-107, -19], [-93, -28], [-70, -33.5], [-40, -33.5], [1, -30.5]], 3, { bevel: 0.8, wear: 0.7 }); g.translate(sx * 21.2, 0, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + (sx * 6.4 * Math.max(0, -p.getZ(i) - 20)) / -86); return g; };
  B.add('gun', 'steel', wears('lock', ball(1)), wears('lock', ball(-1)), wears('lock', plate(1)), wears('lock', plate(-1)),
    wears('lock', limb([[-0.8, -13, 21, 20.4, 4], [-20, -13, 20.5, 20.4, 4], [-50, -14.5, 18.6, 17.4, 3.6], [-84, -19, 16.6, 14, 3]], { sides: 14 })), wears('lock', block([-19.5, -35, -1], [19.5, -16.5, 44])),
    wears('lock', side(cut ? [[-50, 1], [-80, -1.2], [-98, -5], [-107, -10.5], [-106, -13], [-96, -9], [-50, -4]] : [[-50, 1], [-84, -1.6], [-130, -10.5], [-130, -12.6], [-84, -4.6], [-50, -3]], 12, { bevel: 0.6 })),
    ...[1, -1].map((sx) => turned([[[3.4, 0], [3.2, 5], [2.2, 6.5, 0.7]], [[2.2, 6.5, 0.7], [0, 7, 0.7]]], 8).rotateX(-Math.PI * 0.28 - Math.PI / 2 + Math.PI / 2).translate(sx * 15.5, 9.5, -11)));
  const bow = [[-47, -38], [-88, -39], [-90, -50], [-83, -60], [-68, -65], [-54, -61], [-47, -51]];
  B.add('gun', 'steel', wears('case', side([[-41, -34], [-86, -33], [-126, cut ? -44 : -41.5], [-126, cut ? -46 : -43.6], [-94, -39.6], [-94, -51], [-85.5, -63.5], [-68, -69], [-51, -64.4], [-43, -52]], 11, { holes: [bow], bevel: 1.6, wear: 0.7, crease: 40 })));
  B.add('toplever', 'steel', wears('case', limb([[-22, 15, 2.6, 5, 2.4], [-34, 15.4, 3, 6.4, 2.4], [-48, 14.6, 2.8, 4.8, 2.4], [-62, 13.4, 3.4, 6.6, 2.4], [-70, 12.6, 2.6, 5.4, 2.4]], { sides: 10, wear: (i) => (i > 2 ? 0.5 : 0) })));
  // ---- hammers and triggers
  for (const [i, sx] of [[0, -1], [1, 1]]) {
    B.add(`hammer${i}`, 'steel', wears('case', side([[-44, -13], [-44.5, -4], [-41, 8], [-41, 18], [-46, 27], [-54, 35], [-62, 40.5], [-64.5, 38.8], [-59, 30], [-52, 20], [-48.5, 10], [-49, 6]].slice(0, 7).concat([[-60, 43.4], [-50, 38.5], [-41, 31], [-33, 27.5], [-23, 27.5], [-15.5, 23.5], [-12.5, 17], [-13.4, 12.4], [-18, 11.6], [-22.5, 15], [-28.5, 14], [-30.5, 6], [-28, -4], [-27, -13], [-31, -18.5], [-39, -18.5]]), 7.4, { bevel: 1.2, bevelSegments: 2, wear: 0.75, crease: 44 }).translate(sx * 22.6 * 1.13, 0, 0)));
    B.add(`trigger${i}`, 'steel', side([[TRIG[i][2] + 3, -31], [TRIG[i][2] - 5, -31], [TRIG[i][2] - 5.5, -40], [TRIG[i][2] - 3, -49], [TRIG[i][2] + 2, -57], [TRIG[i][2] + 4.4, -56.4], [TRIG[i][2] + 1.4, -48], [TRIG[i][2] + 0.6, -40]], 5.6, { bevel: 0.7, wear: 0.6, x: i ? 3 : -3 }));
  }
  // ---- wood
  if (cut) B.add('gun', 'walnut', wears('stock', limb([[-82, -19.5, 17.8, 14.4, 2.8], [-102, -25, 18.4, 15.4, 2.5], [-119, -36, 18.6, 16.2, 2.4], [-132, -52, 18.4, 16.6, 2.4], [-141, -72, 18.4, 16.8, 2.4], [-147, -94, 19, 17, 2.5], [-151, -116, 20.5, 17.4, 2.6]], { sides: 14, endFlat: false })), wears('#hull', endCap([-151, -116], [-147, -94], 20.5, 17.4)));
  else B.add('gun', 'walnut', wears('stock', limb([[-82, -19.5, 17.4, 14.2, 2.8], [-108, -24, 17.8, 14.6, 2.5], [-145, -32, 18.4, 15.2, 2.3], [-178, -40.5, 20.5, 16, 2.3], [-214, -50, 26, 17.6, 2.5], [-262, -61, 35, 19.4, 2.7], [-350, -76, 47, 20.6, 2.8], [-450, -90, 56, 20, 2.8]], { sides: 14 })));
  if (!cut) B.add('gun', 'steel', limb([[-450, -90, 56.4, 20.3, 2.8], [-457, -91, 56, 19.5, 2.8]], { sides: 14, wear: () => 0.4 }));
  return B;
}
/** The raw end of the sawn grip: a flat disc across it. */
function endCap([z, y], [z1, y1], h, w) {
  const T = V(0, y - y1, z - z1).normalize(), u = V(1, 0, 0), v = V().crossVectors(T, u), g = new THREE.CircleGeometry(1, 14), m = new THREE.Matrix4().makeBasis(u.clone().multiplyScalar(w), v.clone().multiplyScalar(h), T); m.setPosition(0, y + T.y * 0.2, z + T.z * 0.2); g.applyMatrix4(m); g.computeVertexNormals(); return g;
}

// ---------------------------------------------------------------------------------------------------------- the clips
const BIG = K0.POINT; // how a hand holds a shell
const clear = { f: [[14, 34, 16, 4], [30, 60, 34, 1], [36, 62, 34, -3], [40, 60, 30, -6]], t: [-4, 16, -30, 8, 14] };
const flyOut = (t, t0, v, spin) => ({ t: t - t0, v, spin, axis: [1, 0.15, 0.25], life: 0.62 });
const hams = (s, a, b) => { s.part.hammer0 = a; s.part.hammer1 = b; };

/** One barrel or both: how hard the gun comes back. i: which hammers fall; before: how the hammers stood. */
function shot(len, much, which, before, after, one) {
  return { len, moments: { shot: 0 }, fn(s, t) {
    const both = which === 2, sx = which === 1 ? 1 : -1, k = K(t, [[0, 0], [0.036, 1, 'snap'], [0.07, 0.96], [0.3, -0.06, 'smooth'], [len, 0, 'smooth']]), back = K(t, [[0, 0], [0.034, 1, 'snap'], [0.09, 0.8], [0.27, -0.08, 'smooth'], [len, 0, 'smooth']]);
    s.squeeze = K(t, [[0, 1], [0.07, 1], [0.14, 0, 'smooth']]); s.part[which === 1 ? 'trigger1' : 'trigger0'] = s.squeeze; if (both) s.part.trigger1 = s.squeeze;
    s.pitch = (one ? 17 : 8.5) * much * k; s.roll = (both ? -3 : 3.4 * sx) * much * k; s.yaw = (one ? 2.5 : -1.6 * sx) * much * k;
    s.gp = [0.004 * sx * much * k, (one ? 0.020 : 0.012) * much * k, (one ? -0.055 : -0.058) * much * back];
    s.elbR = [0, (one ? -0.03 : 0.012) * much * bump(t, 0.017, 0.07, 0.32), -0.03 * much * k]; s.elbL = [0, -0.025 * much * bump(t, 0.017, 0.07, 0.3), -0.03 * k];
    s.loose = 0.5 * much * bump(t, 0, 0.04, 0.2); s.pitch += 0.8 * much * ring(t, 0.05, 11, 16);
    hams(s, both || which === 0 ? 0 : before[0], both || which === 1 ? 0 : before[1]); if (after) hams(s, ...after);
  } };
}
/** The gun held with some of its hammers down, breathing. */
const held = (a, b) => { const c = breathe(2.4); return { ...c, fn(s, t) { c.fn(s, t); hams(s, a, b); } }; };
const dryClip = (one) => ({ len: 0.4, moments: { click: 0 }, fn(s, t) {
  hams(s, 0, 0); s.squeeze = K(t, [[0, 1], [0.08, 1], [0.14, 0, 'smooth']]); s.part.trigger0 = s.squeeze; s.part.trigger1 = s.squeeze;
  const look = K(t, [[0.09, 0], [0.19, 1, 'back'], [0.28, 0.92], [0.4, 0, 'smooth']]); s.pitch = K(t, [[0, 0], [0.025, -2, 'snap'], [0.09, 0, 'smooth']]) + (one ? 12 : 4) * look; s.roll = (one ? 24 : 15) * look; s.yaw = (one ? -10 : -5) * look; s.gp = [0.012 * look, 0.01 * look, -0.012 * look]; s.elbR = [0, 0.012 * look, 0];
} });

// ---- the long gun
export const LONG = { gp: [0.026, 0.022, -0.012], yaw: 7, pitch: 31, roll: 8 }; // broken over the left hand: the breech turned up to the eye
const BELT = { eye: [-0.10, -0.25, -0.16], q: [18, 12, -40], pose: BIG.hold };
const toLong = (s, w) => { s.gp = mix([0, 0, 0], LONG.gp, w); s.yaw = LONG.yaw * w; s.pitch = LONG.pitch * w; s.roll = LONG.roll * w; };
/** Two shells, or one: opened at 0.15, the empties out at 0.25, the new ones in at 0.60 and 0.75, shut at 1.05, the hammers back at 1.25. */
const longReload = (one) => ({ len: 1.5, moments: one ? { open: 0.15, out: 0.25, in: 0.75, shut: 1.05, cocked: 1.25 } : { open: 0.15, out: 0.25, in: 0.6, in2: 0.75, shut: 1.05, cocked: 1.25 }, fn(s, t) {
  toLong(s, K(t, [[0.02, 0], [0.2, 1.05, 'smooth'], [0.3, 1, 'smooth'], [0.98, 1], [1.06, 0.72, 'in2'], [1.3, 0, 'smooth']]));
  s.part.barrels = K(t, [[0.07, 0], [0.15, 0.55, 'in2'], [0.225, 1.08, 'out'], [0.29, 0.97, 'smooth'], [0.36, 1, 'smooth'], [0.93, 1], [1.05, 0, 'in2']]);
  s.part.toplever = K(t, [[0.015, 0], [0.07, 1, 'out'], [0.3, 0.75], [1.03, 0.75], [1.06, 0, 'snap']]);
  const h = K(t, [[1.12, 0], [1.25, 1, 'in2']]); hams(s, h, one ? Math.max(one === 'keep' ? 1 : 0, 1) : h);
  const thud = bump(t, 0.215, 0.24, 0.4), clack = bump(t, 1.04, 1.06, 1.2), in1 = one ? 0 : bump(t, 0.55, 0.6, 0.7), in2 = bump(t, 0.7, 0.75, 0.88);
  s.pitch += -3.5 * thud + 4.5 * clack - 1.8 * (in1 + in2) + K(t, [[0.86, 0], [0.95, -4, 'smooth'], [1.06, 2.5, 'in2'], [1.3, 0, 'smooth']]); s.gp = add3(s.gp, [0, -0.008 * thud - 0.004 * (in1 + in2) + 0.006 * clack, 0.005 * (in1 + in2)]); s.roll += -3 * clack + 1.2 * ring(t, 1.05, 9, 14);
  // the thumb throws the lever over, the hand goes to the belt, drops one shell in, rolls up the other, and comes back to the wood
  const A = one ? 0.75 : 0.6, S0 = { g: 'load0', pose: BIG.hold }, S1 = { g: 'load1', pose: BIG.hold }, far = (g, x) => ({ g, off: [-6, 16, -46], ...x }), inn = (g) => ({ g, pose: BIG.push });
  s.R = [[0.06, { g: 'wrist', to: [clear, 0.35 * bump(t, 0, 0.05, 0.1)] }], [0.12, { g: 'wrist', off: [-24, 4, -20], pose: clear }], [0.29, BELT, 'smooth', [-0.03, 0, -0.02]], [0.35, BELT], [A - 0.09, far('load0', { pose: BIG.hold }), 'smooth', [-0.02, 0.02, -0.03]], [A, inn('load0'), 'in2']]
    .concat(one ? [] : [[0.665, far(t < 0.665 ? 'load0' : 'load1', { off: [-6, 14, -40], pose: BIG.open }), 'smooth'], [0.69, far('load1', { off: [-6, 14, -40], pose: BIG.hold }), 'smooth'], [0.75, inn('load1'), 'in2']])
    .concat([[0.8, inn(one ? 'load0' : 'load1')], [0.88, { g: one ? 'load0' : 'load1', off: [-20, 26, -44], pose: clear }, 'smooth'], [1.07, 'wrist', 'smooth', [-0.02, 0.01, 0]], [1.12, 'wrist'], [1.18, { g: 'wrist', to: [thumbUp, 1] }, 'smooth'], [1.25, { g: 'wrist', to: [thumbBack, 1] }, 'in2'], [1.34, 'wrist', 'smooth']]);
  s.show.in0 = t > 0.31 && t < A; s.in0 = { at: 0 }; s.show.in1 = !one && t > 0.31 && t < 0.75; s.in1 = { from: 1 - K(t, [[0.615, 0], [0.7, 1, 'smooth']]) };
  s.show.seated0 = t < 0.25 || t >= A; s.show.seated1 = one ? true : t < 0.25 || t >= 0.75; s.seat = K(t, [[0.17, 0], [0.24, 1, 'snap'], [0.3, 0, 'smooth']]); s.sink0 = K(t, [[A, 1], [A + 0.05, 0, 'out']]); s.sink1 = one ? 0 : K(t, [[0.75, 1], [0.8, 0, 'out']]); if (t < 0.25) { s.sink0 = 0.35 * s.seat; s.sink1 = one ? 0 : 0.35 * s.seat; }
  s.fly.out0 = flyOut(t, 0.25, [-0.75, 1.5, -0.62], 15); if (!one) s.fly.out1 = flyOut(t, 0.262, [-0.38, 1.7, -0.5], -13);
  s.elbL = [0, -0.02 * thud, 0];
} });
const thumbUp = { f: [[-6, 20, 20, -4], [58, 87, 48, 1], [57, 85, 47, -3], [56, 83, 46, -6]], t: [-14, 14, -30, 16, 22] }, thumbBack = { f: thumbUp.f, t: [4, 8, -40, 34, 34] };

// ---- the sawn-off: one hand, everything by the wrist
export const SHORT = { gp: [-0.01, 0.015, 0.035], yaw: -20, pitch: 10, roll: 28 }, AWAY = { eye: [0.17, -0.235, -0.03], q: [-62, -12, 66], pose: BIG.hold };
const shortReload = (one) => ({ len: 1.2, moments: one ? { open: 0.15, out: 0.25, in: 0.6, shut: 0.78, cocked: 0.95 } : { open: 0.15, out: 0.25, in: 0.45, in2: 0.6, shut: 0.78, cocked: 0.95 }, fn(s, t) {
  const w = K(t, [[0.05, 0], [0.3, 1, 'smooth'], [0.66, 1], [0.8, 0.8, 'smooth'], [1.1, 0, 'smooth']]); s.gp = mix([0, 0, 0], SHORT.gp, w); s.yaw = SHORT.yaw * w; s.pitch = SHORT.pitch * w; s.roll = SHORT.roll * w;
  // a flick down and it falls open; the muzzle thrown up and the empties slide out over the thumb; a flick up and it is shut
  s.pitch += K(t, [[0, 0], [0.05, 9, 'smooth'], [0.13, -13, 'in2'], [0.24, 27, 'smooth'], [0.34, 3, 'smooth'], [0.42, 0, 'smooth'], [0.64, 0], [0.7, -15, 'smooth'], [0.78, 13, 'in2'], [0.87, -3, 'smooth'], [1.0, 0, 'smooth']]); s.gp = add3(s.gp, [0, K(t, [[0, 0], [0.05, 0.014, 'smooth'], [0.14, -0.014, 'in2'], [0.25, 0.012, 'smooth'], [0.38, 0, 'smooth'], [0.64, 0], [0.7, -0.018, 'smooth'], [0.78, 0.016, 'in2'], [0.92, 0, 'smooth']]), 0]);
  s.part.barrels = K(t, [[0.09, 0], [0.15, 0.6, 'in2'], [0.21, 1.12, 'out'], [0.27, 0.94, 'smooth'], [0.33, 1, 'smooth'], [0.7, 1], [0.78, 0, 'in2']]); s.part.toplever = K(t, [[0.01, 0], [0.07, 1, 'out'], [0.3, 0.75], [0.77, 0.75], [0.79, 0, 'snap']]);
  const h = K(t, [[0.85, 0], [0.95, 1, 'in2']]); hams(s, h, one ? 1 : h);
  const A = one ? 0.6 : 0.45, in1 = one ? 0 : bump(t, 0.4, 0.45, 0.54), in2 = bump(t, 0.55, 0.6, 0.7), clack = bump(t, 0.77, 0.79, 0.92), cock = bump(t, 0.86, 0.95, 1.08, 'in2');
  s.pitch += -2.5 * (in1 + in2) + 2.5 * clack + 4 * cock; s.roll += 1.5 * ring(t, 0.78, 9, 14) - 4 * cock; s.gp = add3(s.gp, [0, -0.005 * (in1 + in2), 0.004 * (in1 + in2)]);
  const inn = (g) => ({ g, pose: BIG.push }), far = (g, pose) => ({ g, off: [10, 14, -42], pose });
  s.L = [[0.2, AWAY], [A - 0.07, far('left0', BIG.hold), 'smooth', [0.02, 0, -0.02]], [A, inn('left0'), 'in2']].concat(one ? [] : [[0.51, far(t < 0.51 ? 'left0' : 'left1', BIG.open), 'smooth'], [0.535, far('left1', BIG.hold), 'smooth'], [0.6, inn('left1'), 'in2']]).concat([[0.63, inn(one ? 'left0' : 'left1')], [0.76, { ...AWAY, eye: [0.15, -0.20, 0.0] }, 'smooth'], [1.0, AWAY, 'smooth']]);
  s.R = [[0, { g: 'grip', to: [oneUp, K(t, [[0, 0], [0.03, 1, 'smooth'], [0.1, 0.6], [0.2, 0, 'smooth']])] }], [0.82, 'grip'], [0.87, { g: 'grip', to: [oneUp, 1] }, 'smooth'], [0.95, { g: 'grip', to: [oneBack, 1] }, 'in2'], [1.04, 'grip', 'smooth']];
  s.show.in0 = t > 0.2 && t < A; s.in0 = { at: 0 }; s.show.in1 = !one && t > 0.2 && t < 0.6; s.in1 = { from: 1 - K(t, [[0.465, 0], [0.55, 1, 'smooth']]) };
  s.show.seated0 = t < 0.25 || t >= A; s.show.seated1 = one ? true : t < 0.25 || t >= 0.6; s.sink0 = t < 0.25 ? 0.4 * K(t, [[0.17, 0], [0.25, 1, 'in2']]) : K(t, [[A, 1], [A + 0.05, 0, 'out']]); s.sink1 = one ? 0 : t < 0.25 ? s.sink0 : K(t, [[0.6, 1], [0.65, 0, 'out']]);
  s.fly.out0 = flyOut(t, 0.25, [-1.7, 0.95, -0.5], 13); if (!one) s.fly.out1 = flyOut(t, 0.265, [-1.35, 1.35, -0.3], -11);
  s.elbR = [0, -0.02 * bump(t, 0.12, 0.24, 0.4), 0];
} });
const oneUp = { f: [[24, 61, 26, 0], [71, 89, 47, 0], [71, 89, 47, 1], [66, 80, 50, 3]], t: [-17.7, 45, -60, 18, 28] }, oneBack = { f: oneUp.f, t: [-6, 26, -46, 36, 50] };

const seatOf = (key, sx) => ({ on: 'barrels', at: [sx * 12.7 - HINGE[0], -HINGE[1], -HINGE[2]], move(n, v, s) { n.position.set(sx * 0.0127, 0.027, -0.0405 - 0.020 * (s[key] ?? 0)); } });
const props = (hand) => (B) => ({
  seated0: { node: B.loose('seated0', 'brass', ...shell(false)), ...seatOf('sink0', -1) }, seated1: { node: B.loose('seated1', 'brass', ...shell(false)), ...seatOf('sink1', 1) },
  in0: inFingers(B.loose('in0', 'brass', ...shell(false)), hand, 6, 'in0', BIG), in1: inFingers(B.loose('in1', 'brass', ...shell(false)), hand, 6, 'in1', BIG),
  out0: { node: B.loose('out0', 'brass', ...shell(true)), fly: 'chamber0' }, out1: { node: B.loose('out1', 'brass', ...shell(true)), fly: 'chamber1' },
});
const move = {
  barrels: (n, v) => { n.barrels.rotation.x = 0.68 * v; }, hammer0: (n, v) => { n.hammer0.rotation.x = -0.72 * v; }, hammer1: (n, v) => { n.hammer1.rotation.x = -0.72 * v; },
  trigger0: (n, v) => { n.trigger0.rotation.x = 0.2 * v; }, trigger1: (n, v) => { n.trigger1.rotation.x = 0.2 * v; }, toplever: (n, v) => { n.toplever.rotation.y = 0.42 * v; },
};
const marks = (L) => ({ muzzle: ['barrels', [0, 0, L]], muzzle0: ['barrels', [-11, 0, L]], muzzle1: ['barrels', [11, 0, L]], chamber0: ['barrels', [-12.7, 0, -30]], chamber1: ['barrels', [12.7, 0, -30]] });
const loadAt = (side, x, spin) => ({ side, on: 'barrels', pinch: { head: [x, 0, -34], way: [0, 0, 1], spin, by: BIG }, pose: BIG.hold });
const holds = { 2: 'idle', 1: 'idle1', 0: 'idle0' };
/** Every clip shows the shells in their chambers unless it says otherwise. */
const loaded = (clips) => Object.fromEntries(Object.entries(clips).map(([k, c]) => [k, { ...c, fn(s, t) { s.show.seated0 = s.show.seated1 = true; c.fn(s, t); } }]));

export const shotgun = {
  id: 'shotgun', name: 'the coach gun', hold: [0, -31, -148], build: () => build(false), rest: { at: [0.140, -0.180, -0.335], turn: [0.05, 0.10, 0.03] },
  marks: marks(642), start: { R: 'wrist', L: 'fore' }, elbow: { R: [-0.15, -0.23, -0.30] }, move, props: props('R'), holds,
  grips: {
    wrist: { side: 'R', trigger: true, k: [-38, -49, -142], fingers: [0.16, -0.5, 0.85], back: [-0.98, 0.08, 0.2], pose: { f: [[-6, 20, 22, -3], [58, 87, 48, 1], [57, 85, 47, -3], [56, 83, 46, -6]], t: [-3, 4, -36, 38, 41] }, solve: { skip: ['trigger0', 'trigger1', 'hammer0', 'hammer1'], from: [-6, 6, 6], trig: [-2, -48, -55], thumb: { at: [9, -11, -140], up: [0.35, 0.93, 0] } } },
    fore: { side: 'L', on: 'barrels', k: [12, -52, 135], fingers: [-0.72, 0.05, 0.62], back: [0.12, -1, 0], pose: { f: [[-2, 11, 18, 4], [6, 58, 67, 1], [19, 78, 42, -3], [24, 65, 36, -6]], t: [21, -22, -81, 4, -16] }, solve: { from: [-8, 4, 4], thumb: { at: [20, -14, 165], up: [0.97, 0.2, 0] } } },
    load0: loadAt('R', -12.7, 0), load1: loadAt('R', 12.7, 0),
  },
  clips: loaded({ idle: held(1, 1), idle1: held(0, 1), idle0: held(0, 0), fire: shot(0.45, 1, 0, [1, 1], [0, 1]), fireB: shot(0.45, 1, 1, [0, 1], [0, 0]), alt: shot(0.55, 1.75, 2, [1, 1], [0, 0]), dry: dryClip(false),
    draw: { len: 0.42, moments: { cocked: 0.24 }, fn(s, t) {
      s.gp = K(t, [[0, [-0.03, -0.11, -0.05]], [0.05, [-0.018, -0.032, -0.05], 'out'], [0.19, [0.004, 0.012, -0.01], 'smooth'], [0.3, [0, -0.003, 0.004], 'smooth'], [0.42, [0, 0, 0], 'smooth']]);
      s.pitch = K(t, [[0, -38], [0.05, -25, 'out'], [0.2, 6, 'smooth'], [0.31, -1.5, 'smooth'], [0.42, 0, 'smooth']]); s.roll = K(t, [[0, 34], [0.2, 5, 'smooth'], [0.34, 0, 'smooth']]); s.yaw = K(t, [[0, 24], [0.2, -2, 'smooth'], [0.34, 0, 'smooth']]);
      const h = K(t, [[0.12, 0], [0.24, 1, 'in2']]); hams(s, h, h); s.R = [[0.1, 'wrist'], [0.15, { g: 'wrist', to: [thumbUp, 1] }, 'smooth'], [0.24, { g: 'wrist', to: [thumbBack, 1] }, 'in2'], [0.34, 'wrist', 'smooth']]; s.elbR = K(t, [[0, [-0.03, -0.08, 0]], [0.2, [0, 0, 0], 'smooth']]); s.elbL = K(t, [[0, [0, -0.08, 0]], [0.2, [0, 0, 0], 'smooth']]);
    } }, reload: longReload(false), reloadOne: longReload(true) }),
};
export const sawnoff = {
  id: 'sawnoff', name: 'the sawn-off', hold: [0, -66, -134], build: () => build(true), rest: { at: [0.140, -0.165, -0.40], turn: [0.07, 0.13, 0.02] },
  marks: marks(264), start: { R: 'grip', L: 'away' }, elbow: { R: [-0.13, -0.24, -0.34] }, lead: 0, move, props: props('L'), holds,
  grips: {
    grip: { side: 'R', trigger: true, k: [-36, -72, -122], fingers: [-0.23, -0.34, 0.91], back: [-0.97, 0, -0.24], pose: { f: [[24, 61, 26, 0], [71, 89, 47, 0], [71, 89, 47, 1], [66, 80, 50, 3]], t: [34, 3, -120, 21, 7] }, solve: { skip: ['trigger0', 'trigger1', 'hammer0', 'hammer1'], trig: [-1, -49, -54], thumb: { at: [15, -30, -104], up: [1, 0.15, 0] } } },
    away: { side: 'L', fixed: true, on: 'gun', k: [0, 0, 0], fingers: [0, 0, 1], back: [0, 1, 0], pose: BIG.hold },
    left0: loadAt('L', -12.7, 44), left1: loadAt('L', 12.7, 44),
  },
  clips: Object.fromEntries(Object.entries(loaded({ idle: held(1, 1), idle1: held(0, 1), idle0: held(0, 0), fire: shot(0.4, 1.05, 0, [1, 1], [0, 1], true), fireB: shot(0.4, 1.05, 1, [0, 1], [0, 0], true), alt: shot(0.45, 1.7, 2, [1, 1], [0, 0], true), dry: dryClip(true),
    draw: { len: 0.3, moments: { cocked: 0.2 }, fn(s, t) {
      s.gp = K(t, [[0, [-0.04, -0.10, -0.05]], [0.045, [-0.03, -0.03, -0.045], 'out'], [0.12, [-0.005, 0.014, -0.012], 'smooth'], [0.19, [0.002, 0.002, 0.004], 'smooth'], [0.28, [0, 0, 0], 'smooth']]);
      s.pitch = K(t, [[0, -58], [0.045, -46, 'smooth'], [0.125, 9, 'smooth'], [0.2, -2, 'smooth'], [0.3, 0, 'smooth']]); s.roll = K(t, [[0, -36], [0.07, -24, 'smooth'], [0.15, 6, 'smooth'], [0.26, 0, 'smooth']]); s.yaw = K(t, [[0, -18], [0.14, 2, 'smooth'], [0.24, 0, 'smooth']]);
      const h = K(t, [[0.08, 0], [0.2, 1, 'in2']]); hams(s, h, h); s.R = [[0.04, 'grip'], [0.09, { g: 'grip', to: [oneUp, 1] }, 'smooth'], [0.2, { g: 'grip', to: [oneBack, 1] }, 'in2'], [0.28, 'grip', 'smooth']]; s.elbR = K(t, [[0, [-0.05, -0.05, -0.03]], [0.15, [0, 0.015, 0], 'smooth'], [0.28, [0, 0, 0], 'smooth']]);
    } }, reload: shortReload(false), reloadOne: shortReload(true) })).map(([k, c]) => [k, { ...c, fn(s, t) { s.L = [[0, AWAY]]; c.fn(s, t); } }])),
};
