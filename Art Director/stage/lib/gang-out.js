// Everything the outlaws are made of, put together for a page or for the file: the wardrobe, the guns, the wanted men.
// Virgil, AD, 2026-12-24.
import * as THREE from 'three';
import { cutAll, cutGuns } from './gang-parts.js';
import { cutWanted, WANTED } from './gang-wanted.js';
export function wardrobe({ bosses = WANTED.length } = {}) {
  return { pieces: cutAll(), guns: cutGuns(), bosses: WANTED.slice(0, bosses).map((m) => { const b = cutWanted(m), t = new THREE.CanvasTexture(b.canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { ...b, map: t }; }) };
}
