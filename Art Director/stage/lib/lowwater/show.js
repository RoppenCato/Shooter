// Lays one look of Low Water into the running game (my own copy of it), for the stills.   Virgil, AD, 2026-12-28.
import { lay } from '../souls/show.js';
export async function open(kind, part = 'dry') { const v = Date.now(), { look } = await import(`./looks.js?${v}`), { ground } = await import('./town.js'); return lay(look(kind, part === 'flood'), { id: `low-${kind}-${part}`, yO: ground }); }
