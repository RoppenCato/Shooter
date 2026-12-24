// A coat of paint for each of the old wooden buildings, so the street reads as shops and not as one brown row (Robin's look 2:
// bold flat shapes, quiet colours, only the sky and the one red strong). wall: the boards; trim: the frames, the corners, the
// posts. The boards keep their own grain: the coat is a tint over the game's painted planks. Virgil, AD, 2026-12-24. Mine.
const COATS = {
  'bitter-wells': {
    store: { wall: '#d3b67c', trim: '#f5e2c4' }, // butter
    saloon: { wall: '#9db4bd', trim: '#f2e0c0' }, // slate blue
    assay: { wall: '#93a07c', trim: '#f0dfc2' }, // sage
    stable: { wall: '#b08d58', trim: '#f2e0c0' }, // barn ochre
    freight: { wall: '#a69a83', trim: '#5f7a7c' }, // weathered, its trim the hotel's green
  },
};
const lin = (h) => [1, 3, 5].map((i) => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
const over = (h, base) => { const a = lin(h), b = lin(base); return a.map((v, i) => v / b[i]); };
/** The tints of a building's coat over the game's boards (planks) and dark wood (trim), or null. base: what those two look like bare. */
export function coatOf(level, building, base) { const c = COATS[level]?.[building]; return c ? { wall: over(c.wall, base.planks), trim: over(c.trim, base.trim) } : null; }
