// The carved figures of the crooked church, out of saints.bin (sculpted by tools/saints.mjs in the studio): Mary, the man on the cross, the angels, Death, six saints.
//   const S = readSaints(buffer)      S.mary = { P: places (metres), N: ways, id: which paint, deep: 0 in a fold to 1, T: triangles }
//   carve(m, S.mary, { robe: '#..', ... })      sets one into a mesh of the houses' paint (lake/parts.js), where m stands
// Virgil, AD, 2026-12-30.
const { max, min, abs } = Math;
export const NAMES = ['mary', 'christ', 'angel', 'judge', 'death', 'saint0', 'saint1', 'saint2', 'saint3', 'saint4', 'saint5'];
export const PAINTS = ['robe', 'mantle', 'skin', 'gold', 'hair', 'dark', 'wood', 'bone', 'cloth', 'book'];
export function readSaints(buffer, names = NAMES) {
  const h = new Uint16Array(buffer, 0, 1 + new Uint16Array(buffer, 0, 1)[0] * 2), S = {}; let at = h.length * 2;
  for (let i = 0; i < h[0]; i++) { const n = h[1 + i * 2], t = h[2 + i * 2], a = new Int16Array(buffer, at, n * 3); at += n * 6; const b = new Int8Array(buffer, at, n * 5); at += n * 5 + ((n * 5) % 2); const T = new Uint16Array(buffer, at, t * 3); at += t * 6;
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), id = new Uint8Array(n), deep = new Float32Array(n); for (let k = 0; k < n; k++) { for (let q = 0; q < 3; q++) { P[k * 3 + q] = a[k * 3 + q] / 8000 + (q === 1 ? 0.9 : 0); N[k * 3 + q] = b[k * 5 + q] / 127; } id[k] = b[k * 5 + 3]; deep[k] = b[k * 5 + 4] / 127; } S[names[i]] = { P, N, id, deep, T }; }
  return S;
}
