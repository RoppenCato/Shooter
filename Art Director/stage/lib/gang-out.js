// Everything the outlaws are made of, put together for a page or for the file: the wardrobe, the guns, the wanted men.
// Virgil, AD, 2026-12-24.
import * as THREE from 'three';
import { cutAll, cutGuns } from './gang-parts.js';
import { cutWanted } from './gang-wanted.js';
import { BOSSES } from './gang-bosses.js';
export function wardrobe({ bosses = BOSSES.map((b) => b.name) } = {}) {
  return { pieces: cutAll(), guns: cutGuns(), bosses: BOSSES.filter((b) => bosses.includes(b.name)).map((m) => { const b = cutWanted(m), t = new THREE.CanvasTexture(b.canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { ...b, map: t }; }) };
}
