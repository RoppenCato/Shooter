// The painted surfaces of the houses, by name: which picture each is, and how many metres one picture covers.
// The pictures are painted in surfaces.js, 512 px square, four across in surfaces.webp.  Virgil, AD, 2026-12-24.
const LIST = [
  // near white, to be tinted: the grain runs along u
  ['wood', 1.6], ['siding', 1.6], ['bead', 0.96], ['panel', 0.9, 0.95], ['plaster', 3.2], ['cloth', 1.2], ['metal', 0.8], ['tin', 1.2],
  // with their own colours
  ['boards', 1.6], ['adobe', 3.2], ['stone', 1.9], ['shingle', 1.6], ['tar', 3.2], ['oak', 1.76], ['plank', 1.6], ['tiles', 1.2], ['flags', 2.0], ['clay', 3.2], ['brick', 1.2],
  ['paperA', 0.96], ['paperB', 0.96], ['paperC', 0.96], ['news', 1.6],
  ['tuft', 0.64], ['quilt', 1.2], ['blanket', 1.2], ['books', 1.0, 0.7],
  // whole pictures: pieces of them are cut out by name (CUT)
  ['rugs1', 1], ['rugs2', 1], ['art1', 1], ['art2', 1], ['odds', 1],
];
export const LAYERS = LIST.map(([name, metres, high]) => ({ name, metres, high: high ?? metres }));
/** More surfaces, that only the circus' sheet has (lib/circus/ink.js): they come after the houses' own, so the same mesh can wear both. */
export const MORE = [
  ['canvas', 2.4], ['stripes', 1.6], ['harlequin', 1.6], ['checker', 1.6], ['stars', 1.6], ['damask', 1.2], ['curtain', 1.6], ['gilt', 0.4], ['tunnel', 2.4], ['sawdust', 3.2], ['ground', 6.4], ['back', 1.6],
  // whole pictures
  ['swirl', 1], ['bulge', 1], ['pit', 1], ['rays', 1], ['faces', 1], ['doorsA', 1], ['bills', 1], ['cards', 1], ['eye', 1], ['pips', 1],
].map(([name, metres, high]) => ({ name, metres, high: high ?? metres }));
export const LAYER = Object.fromEntries([...LAYERS, ...MORE].map((l, i) => [l.name, { ...l, i }]));
/** Pieces of the whole pictures: [layer, u0, v0, u1, v1], v from the foot. */
export const CUT = {
  rugPersian: ['rugs1', 0, 0, 0.62, 1], rugWoven: ['rugs1', 0.64, 0, 1, 1], rugRound: ['rugs2', 0, 0.36, 0.64, 1], rugRunner: ['rugs2', 0.66, 0, 1, 1], rugBraid: ['rugs2', 0, 0, 0.64, 0.34],
  picMesa: ['art1', 0, 0.5, 0.5, 1], picHorse: ['art1', 0.5, 0.5, 1, 1], picLady: ['art1', 0, 0, 0.36, 0.5], picShip: ['art1', 0.36, 0, 0.72, 0.5], picFlowers: ['art1', 0.72, 0, 1, 0.5],
  map: ['art2', 0, 0.5, 0.6, 1], wanted: ['art2', 0.6, 0.5, 1, 1], notices: ['art2', 0, 0, 0.5, 0.5], timetable: ['art2', 0.5, 0, 1, 0.5],
  clock: ['odds', 0, 0.75, 0.25, 1], stove: ['odds', 0.25, 0.75, 0.75, 1], fire: ['odds', 0.75, 0.5, 1, 1], keys: ['odds', 0, 0.5, 0.5, 0.75], ledger: ['odds', 0.5, 0.5, 0.75, 0.75], tins: ['odds', 0, 0.25, 1, 0.5], cards: ['odds', 0, 0, 0.25, 0.25], safe: ['odds', 0.25, 0, 0.5, 0.25], keyboard: ['odds', 0.5, 0.12, 1, 0.25], glow: ['odds', 0.5, 0, 0.62, 0.11], felt: ['odds', 0.63, 0, 1, 0.11],
};
export const cut = (name) => { const c = CUT[name]; if (!c) throw new Error(`no picture "${name}"`); return { L: c[0], sub: c.slice(1) }; };
