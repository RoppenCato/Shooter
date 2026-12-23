// The six-shooter's cartridge, its head at the origin and its nose towards +z: brass case, rim, primer, lead. An empty
// case has no lead and a dark mouth. One thing to draw, on the gun's own picture.   Virgil, AD, 2026-12-23.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { swatchUV, gunPicture } from './gunpicture.js';
import { stepPaint } from './steppaint.js';

export const ROUND = 41.3; // from its head to its nose, mm
const MM = 0.001;
function lathe(pts, sides, colour) {
  const g = new THREE.LatheGeometry(pts.map(([r, z]) => new THREE.Vector2(r, z)), sides), n = g.attributes.position.count, uv = swatchUV(colour);
  g.rotateX(Math.PI / 2); g.scale(MM, MM, MM);
  for (let i = 0; i < n; i++) g.attributes.uv.setXY(i, ...uv);
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3));
  return g;
}
export function cartridgeGeometry(empty, sides = 14) {
  const parts = [lathe([[0, -0.05], [2.4, -0.05]], Math.min(8, sides), 'primer'), lathe([[2.4, 0], [6.3, 0]], sides, 'rim'), lathe([[6.3, 0], [6.3, 1.5], [5.4, 1.7]], sides, 'case'), lathe([[5.4, 1.7], [5.5, 32.5]], sides, 'case')];
  if (empty) parts.push(lathe([[5.5, 32.5], [4.7, 32.3]], sides, 'rim'), lathe([[4.7, 32.3], [0, 26]], sides, 'dark'));
  else parts.push(lathe([[5.4, 32.5], [5.2, 36.4], [4.0, 39.4], [1.9, 41.1], [0, ROUND]], sides, 'lead'));
  return mergeGeometries(parts, false);
}
export function cartridge(empty, sides, mat) {
  const m = new THREE.Mesh(cartridgeGeometry(empty, sides), mat ?? stepPaint({ name: 'brass', map: gunPicture(), vertexColors: true, steps: [['#5a4650', -1], ['#6a5450', -0.3], ['#a88f78', 0.1], ['#ffffff', 0.45]], shine: { color: '#8a7038', from: 0.985, second: 0.93 } }));
  return m;
}
