// Which print stands for which of the game's papercut kinds (src/data/paper.js), how big it is beside his, and how it is
// drawn. What is not here (the fence, the flags, the lanterns, the house of shades' owl) is part of my own meshes or gone.
// Virgil, AD, 2026-12-27.
const P = (s, more = {}) => ({ s, coarse: 1.4, layers: 1.4, ...more });
export const KINDS = {
  gate: ['gate', 1.32, P(120, { coarse: 1.7, thick: 0.04, lampR: 0.085 })], ringmaster: ['ringmaster', 1, P(240)], strongman: ['strongman', 1, P(180)], elephant: ['elephant', 1, P(150)], giraffe: ['giraffe', 1.2, P(120, { self: 0.12 })], lion: ['lion', 1, P(150)], bear: ['bear', 1, P(150)], walker: ['walker', 1, P(200, { self: 0.1 })],
  moon: ['moon', 0.6, { s: 60, coarse: 1.8, thick: 0.05, self: 0.85, layers: 1 }], balloon: ['balloon', 1.05, P(80, { self: 0.4 })], duck: ['duck', 0.8, P(260)], hare: ['hare', 0.78, P(260)], buffalo: ['buffalo', 0.72, P(200)], bullseye: ['bullseye', 1, P(260)], 'card-gunman': ['gunman', 1, P(200)], finger: ['hand', 0.95, P(160, { key: 'handb' })],
  'pony-white': ['horse', 0.8, P(150)], 'pony-red': ['horse', 0.8, P(150)], 'pony-night': ['horse', 0.8, P(150)],
  'tree-red': ['treeRed', 1, P(70)], 'tree-gold': ['treeGold', 1, P(70)], 'tree-night': ['treeNight', 1, P(70)], cactus: ['cactus', 1, P(130)], bird: ['bird', 1, P(120, { self: 0.25 })], peacock: ['peacock', 1, P(110)], acrobat: ['acrobat', 1, P(120)],
  fiddler: ['fiddler', 1, P(200)], drummer: ['drummer', 1, P(200)], dancer: ['dancer', 1, P(200)], juggler: ['juggler', 1, P(180)], 'card-rifleman': ['rifle', 1, P(200)], 'card-quill': ['quill', 1, P(200)], star: ['star', 1, P(200, { self: 0.35 })], ship: ['ship', 1, P(120)], gears: ['gears', 1, P(140)], sun: ['sun', 1, P(110, { self: 0.2 })],
  whale: ['whale', 1, P(130)], cloud: ['cloud', 1, P(110, { self: 0.2 })], owl: ['owl', 1, P(160)],
};
