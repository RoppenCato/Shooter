// The five keys as small signs for the corner of the screen: the same bows, bits and tags as the ones he picks up (found.glb), so what hangs there is what he found.   Virgil, AD, 2026-12-28.
//   el.innerHTML = keySign('gold')        24 by 40, `width`/`height` in em by the CSS of what holds it
const E = 'fill="none" stroke-linejoin="round"', K = { brass: '#d9a441', iron: '#8d9ba6', gate: '#c48d58', silver: '#d5dee2', gold: '#ffc83d' };
const D = {
  brass: `<circle cx="11" cy="8" r="5.6" ${E} stroke-width="2.6"/><path d="M9.8 13.4h2.4V38H9.8zM12 28.5h6.4v3.4h-3v1.8h3V37H12z"/><path class="t" fill="#f0c264" d="M20 15.5a3.6 3.6 0 1 0 .01 0z"/>`,
  iron: `<path ${E} stroke-width="2.8" d="M7 2.6h11v11H7z"/><path d="M10.9 14.4h3.2V38h-3.2zM14 27h4.6v3H14zM14 32.4h7v3.2h-7z"/><path class="t" fill="#b98048" d="M1.6 16.5h4.6V30H1.6z"/>`,
  gate: `<circle cx="12.5" cy="8.4" r="7" ${E} stroke-width="2.2"/><path d="M11.3 15.6h2.4V39h-2.4zM13.5 29h2v2.4h5v3h-5V37h-2z"/><path class="t" fill="#86583a" d="M4 12.6l4 .8-.8 14-2-2-2.400 1.600z"/>`,
  silver: `<g ${E} stroke-width="2"><circle cx="11" cy="4.600" r="3.200"/><circle cx="7.200" cy="11" r="3.200"/><circle cx="14.800" cy="11" r="3.200"/></g><path d="M9.900 14.500h2.200V38H9.900zM12 27h5.500v2H12zM12 31h5.500v2H12zM12 35h5.500v2H12z"/><path class="t" fill="#5d9bad" d="M17.600 16.500h5.200v8L20.200 28l-2.600-3.500z"/>`,
  gold: `<path d="M5.500 13.600L3.600 3.400l5 4.200L12 1.600l3.400 6 5-4.200-1.900 10.200z"/><path d="M10.800 14h2.400v24h-2.400zM13 27.500h5v2.600l-2.600 1.700 2.600 1.700v2.700h-5zM11 27.500H6v2.600l2.600 1.700L6 33.500v2.700h5z"/><path class="t" fill="#f0e4c2" d="M.8 16.500h6v8.600h-6z"/><path fill="#4a7a62" stroke="none" d="M3.800 18l.8 1.900 2 .1-1.500 1.300.5 2-1.800-1.100L2 23.300l.5-2L1 20l2-.1z"/>`,
};
/** The sign of a key by its name in the game (`brass`, `iron`, `gate`, `silver`, `gold`), as a piece of svg; nothing for one it does not know. */
export const keySign = (id) => (D[id] ? `<svg viewBox="0 0 24 40" fill="${K[id]}" stroke="${K[id]}" stroke-width="0" aria-hidden="true">${D[id]}</svg>` : '');
