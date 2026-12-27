// A length of timber or iron from one place to another, into a batch. Wade, GD.

import * as THREE from 'three';

const Z = new THREE.Vector3(0, 0, 1);
const unit = new THREE.BoxGeometry(1, 1, 1);

/** `w` wide, `h` high. `sky`: how much of the sky it sees; left out, it is looked up at its middle. */
export function beam(batch, mat, a, b, w, h, tint, sky) {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = d.length();
  if (len < 1e-4) return;
  const q = new THREE.Quaternion().setFromUnitVectors(Z, d.normalize());
  const m = new THREE.Matrix4().compose(new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), q, new THREE.Vector3(w, h, len));
  batch.add(mat, unit, m, { flat: true, tint, ...(sky === undefined ? { at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2] } : { sky }) });
}
