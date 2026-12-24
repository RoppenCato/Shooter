// Small sums the outlaws are built and moved with: places, turns, soft steps. Metres, degrees where a name says so.
// Virgil, AD, 2026-12-24.
import * as THREE from 'three';

export const DEG = Math.PI / 180, TAU = Math.PI * 2;
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (x, a = 0, b = 1) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const lerp = (a, b, t) => a + (b - a) * t;

/** A place and a turn. */
export class Frame {
  constructor(o, q = new THREE.Quaternion()) { this.o = o; this.q = q; }
  static turned(o, yaw = 0, pitch = 0, roll = 0) { return new Frame(o, new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch * DEG, yaw * DEG, roll * DEG, 'YXZ'))); }
  /** y and z ways given; x follows. */
  static ways(o, z, y) { const Z = z.clone().normalize(), X = y.clone().cross(Z).normalize(), Y = Z.clone().cross(X); return new Frame(o, new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z))); }
  at(x, y, z) { return V(x, y, z).applyQuaternion(this.q).add(this.o); }
  dir(x, y, z) { return V(x, y, z).applyQuaternion(this.q); }
  matrix(s = 1) { return new THREE.Matrix4().compose(this.o, this.q, V(s, s, s)); }
}
