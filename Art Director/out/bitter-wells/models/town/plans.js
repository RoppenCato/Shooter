// The old houses of Bitter Wells for the game's houses.js: the plans are town.json's; each brings its own drawing.                    Virgil, AD, 2026-12-27.
//   makeHouses({ plans: { ...HOUSES, ...townPlans(TOWN) }, light: [.., [Object.keys(TOWN), townLight]], .. })
import { buildHouse } from '../houses/shell.js';
import { drawStable, castStable } from './stable.js';
import { drawSaloon } from './saloon.js';
import { drawFreight } from './freight.js';
import { drawStore } from './store.js';
import { drawBank } from './bank.js';
import { drawAssay } from './assay.js';
const DRAW = { 'bw-stable': drawStable }, ADD = { 'bw-saloon': drawSaloon, 'bw-freight': drawFreight, 'bw-store': drawStore, 'bw-bank': drawBank, 'bw-assay': drawAssay }, CAST = { 'bw-stable': castStable }; // drawn whole; or the houses' own hand and this on top
export const townPlans = (P) => Object.fromEntries(Object.entries(P).map(([id, q]) => [id, { ...q, ...(DRAW[id] ? { build: () => DRAW[id](q) } : ADD[id] ? { build: () => { const c = buildHouse(q); ADD[id](c, q); return c; } } : {}), ...(CAST[id] ? { cast: CAST[id](q) } : {}) }]));
