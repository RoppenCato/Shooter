// The houses of his ranch for the game's houses.js: the plans are ranch.json's, the barn brings its own drawing.   Virgil, AD, 2026-12-27.
//   makeHouses({ plans: { ...HOUSES, ...ranchPlans(HOME) }, light: [.., [Object.keys(HOME), ranchLight]], .. })
import { drawBarn, castBarn } from './barn.js';
export const ranchPlans = (P) => ({ ...P, ...(P.barn ? { barn: { ...P.barn, build: drawBarn, cast: castBarn() } } : {}) });
