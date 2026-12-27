// The rest of the circus' cast as old prints: the trees, the players, the men who snap up. Their cuts, pins and moves are Wade, GD's
import './prints2.js';
// papercut figures (the game's src/data/paper.js), so what a man can hide behind stays the same; here they get their
// engraved lines, folds and the prints' own colours.  Virgil, AD, 2026-12-27.
import { CAST, Q, billow, frond, scroll } from './prints.js';
import { PAPER } from '/game/data/paper.js';
import { loops } from '/game/data/card.js';
import { area, within, min, max, PI, sin, star, ring, leaf, smooth, tube, abs } from './scissors.js';
/** His colours and what they become on the old paper. */
const TO = { '#101a26': Q.ink, '#17304a': Q.night, '#2a5674': '#35608a', '#2f7f7c': Q.teal, '#8fb7b0': '#86a8a0', '#5d8a9c': Q.sky, '#35566b': Q.deep, '#f4e4c1': Q.ivory, '#fff6e0': Q.ivory, '#d8b27c': '#cfa86c', '#e3a42f': Q.gilt, '#d4702a': '#cf7a3a', '#bd3527': '#96303a', '#7c2430': Q.wine, '#dd8d78': Q.rose, '#4b2a4a': Q.plum, '#5f8045': Q.olive, '#2d5344': Q.leaf, '#5a3a2a': Q.brown, '#e8b98c': Q.fair };
const mid = (l) => [l.reduce((a, e) => a + e[0], 0) / l.length, l.reduce((a, e) => a + e[1], 0) / l.length];
/** One of his figures, engraved. o: c other colours by part index or colour, more(i, part, l) pieces drawn on top, set sizes of the lines. */
export function engraved(kind, o = {}) {
  const F = PAPER[kind], k = max(F.w, F.h) / 5, unit = max(F.w, F.h) * 0.016, by = new Map(F.parts.filter((q) => q.id).map((q) => [q.id, q])), move = (q) => (q && (q.swing || q.turn || q.slide) ? { pin: q.pin ?? [0, 0], swing: q.swing && { ...q.swing, phase: (q.swing.phase ?? 0) / (2 * PI) }, turn: q.turn, slide: q.slide } : {}), cards = [];
  F.parts.forEach((q, n) => {
    const all = loops(q.d, unit), sets = q.solid ? all.map((l) => [l, []]) : [[all[0], all.slice(1)]], pieces = [];
    for (const [l, holes] of sets) { const xs = l.map((e) => e[0]), ys = l.map((e) => e[1]), W = max(...xs) - min(...xs), H = max(...ys) - min(...ys), slim = H > W * 2.2 || W > H * 2.2; pieces.push({ c: o.c?.[n] ?? o.c?.[q.color] ?? TO[q.color] ?? q.color, l, holes, a: slim ? (H > W ? 1.45 : 0.1) : 0.85, wrap: slim ? 0.6 : 0, bend: slim ? 0.3 : 0.9, dark: q.z === 0 ? 0.24 : 0.08, ...(o.how?.(n, q, l, W, H) ?? {}) }); }
    for (const [d, color] of q.ink ?? []) { const L = loops(d, unit * 0.6), c = o.c?.[color] ?? TO[color] ?? color, small = Math.sqrt(abs(area(L[0]))); if (c === Q.ink || small < 0.06 * k) pieces.push({ c, l: L[0], holes: L.slice(1), line: small < 0.1 ? 0.003 : undefined, dark: c === Q.ink ? 0.7 : 0.1, pitch: 0.012 * max(1, k) }); else pieces.push({ c, l: L[0], holes: L.slice(1), a: 1.2, dark: 0.1 }); }
    pieces.push(...(o.more?.(n, q, all[0]) ?? []).map((e) => ({ dark: 0.1, ...e }))); const parent = by.get(q.in), own = move(q), on = move(parent);
    cards.push({ cut: sets.map((s) => s[0]), holes: q.solid ? [] : sets[0][1], pieces, z: q.z, ...own, ...(on.pin ? (own.pin ? { on } : on) : {}) });
  });
  return { name: kind, w: F.w, h: F.h, hang: F.hang, pitch: 0.036 * k ** 0.6, border: 0.016 * k ** 0.6, line: 0.0105 * k ** 0.5, rim: 0.008 * k ** 0.5, cards, ...o.set };
}
const leaves = (l, c, k = 1) => { const B = [min(...l.map((e) => e[0])), min(...l.map((e) => e[1])), max(...l.map((e) => e[0])), max(...l.map((e) => e[1]))], out = [], m = mid(l); for (let y = B[1] + 0.1, j = 0; y < B[3]; y += 0.3 * k, j++) for (let x = B[0] + (j % 2 ? 0.1 : 0.28) * k; x < B[2]; x += 0.36 * k) { const px = x + 0.07 * sin(j * 3 + x * 7), a = Math.atan2(y - m[1], px - m[0]) + 0.4 * sin(x * 5 + y * 3), q = leaf(px, y, a, 0.3 * k, 0.15 * k); if (q.every((e) => within(l, e))) out.push({ c, l: q, line: 0.007, bend: 0.4, a: a + 1.2, pitch: 0.026 }); } return out; };
const tree = (kind, main, two) => () => engraved(kind, { more: (n, q, l) => (n ? leaves(l, [main, two][n % 2]) : []) });
const lady = { set: { pitch: 0.018, border: 0.01, line: 0.0052, rim: 0.004 } };
Object.assign(CAST, {
  treeRed: tree('tree-red', '#a8434a', Q.gold), treeGold: tree('tree-gold', Q.gilt, '#cf7a3a'), treeNight: tree('tree-night', Q.teal, Q.sky),
  cactus: () => engraved('cactus'), bird: () => engraved('bird', { c: { '#17304a': Q.teal, '#101a26': Q.deep, '#2a5674': Q.teal } }), peacock: () => engraved('peacock'), acrobat: () => engraved('acrobat', { set: { pitch: 0.02, border: 0.012, line: 0.006, rim: 0.004 } }),
  fiddler: () => engraved('fiddler', lady), drummer: () => engraved('drummer', lady), dancer: () => engraved('dancer', lady), juggler: () => engraved('juggler', lady), rifle: () => engraved('card-rifleman', lady), quill: () => engraved('card-quill', lady), star: () => engraved('star'), ship: () => engraved('ship'), gears: () => engraved('gears'), sun: () => engraved('sun'),
});
/** The frame of the paper theatre alone, with its curtains: for a stage one can stand on. */
CAST.theatrearch = () => { const f = CAST.theatre(), from = f.cards.findIndex((c) => c.z > -0.5); return { ...f, name: 'theatrearch', cards: f.cards.slice(from).map((c) => (c.same === undefined ? c : { ...c, same: c.same - from })) }; };
Object.assign(CAST, { whale: () => engraved('whale'), owl: () => engraved('owl') });
export { CAST };
