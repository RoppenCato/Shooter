// Everything in a level that never moves is gathered into one mesh per material: a few draws instead of
// thousands. Each corner also carries how much of the sky it sees, so the soft light from the sky does not reach
// under a roof: rooms are dim, porches shaded, and a wall is darker where it meets the eaves.

import * as THREE from 'three';
import { raycast } from '../sim/collide.js';

const UP = [
  [0, 1, 0],
  [0.62, 0.78, 0],
  [-0.62, 0.78, 0],
  [0, 0.78, 0.62],
  [0, 0.78, -0.62],
];

/**
 * The fill light under a roof: Virgil, AD's rule (2026-12-22). A roof hides the sky, not the sunlit street. With
 * c = how much sky a spot sees (0 under a roof, 1 in the open):
 *   the light from above = the sky's colour x c + the ground's colour x above x (1 - c)
 *   the light from below = the ground's colour x (below + (1 - below) x c)
 * and a face takes a blend of the two by how far it looks up. In the open that is the plain light of look.json.
 * Under a porch the floor goes a warm grey and no longer the sky's blue, the wall keeps its brightness, and a room
 * is a warm dim. above 0.6 and below 0.7 are his; look.json may carry them as fill.roof { above, below }.
 */
export const roofLight = { above: { value: 0.6 }, below: { value: 0.7 } };

/** Takes the two numbers from a time of day's fill, when Virgil, AD's file carries them. */
export function setRoofLight(fill) {
  roofLight.above.value = fill?.roof?.above ?? 0.6;
  roofLight.below.value = fill?.roof?.below ?? 0.7;
}

/** How much of the sky a point sees: 0 under a roof, 1 in the open. */
export function makeSkyProbe(world) {
  const cache = new Map();
  return (x, y, z) => {
    const key = `${Math.round(x * 4)},${Math.round(y * 4)},${Math.round(z * 4)}`;
    let v = cache.get(key);
    if (v === undefined) {
      let open = 0;
      for (const d of UP) {
        const h = raycast(world, x, y, z, d[0], d[1], d[2], 28);
        if (!h || h.box.mat === 'edge') open += 1;
      }
      v = open / UP.length;
      cache.set(key, v);
    }
    return v;
  };
}

const WHITE = [1, 1, 1];
const A = new THREE.Vector3();
const B = new THREE.Vector3();
const C = new THREE.Vector3();
const N = new THREE.Vector3();
const E1 = new THREE.Vector3();
const E2 = new THREE.Vector3();
const NM = new THREE.Matrix3();

export class Batch {
  constructor(probe) {
    this.probe = probe;
    this.parts = new Map();
  }

  part(mat) {
    let p = this.parts.get(mat);
    if (!p) {
      p = { pos: [], nor: [], uv: [], col: [], sky: [] };
      this.parts.set(mat, p);
    }
    return p;
  }

  /** A box in the world's own metres. o: { scale (metres a texture square covers), tint [r,g,b], sky (a fixed number) }. */
  box(mat, x0, y0, z0, x1, y1, z1, o = {}) {
    const p = this.part(mat);
    const s = o.scale ?? 2;
    const t = o.tint ?? WHITE;
    const faces = [
      [1, 0, 0, x1, y0, z1, x1, y0, z0, x1, y1, z0, x1, y1, z1],
      [-1, 0, 0, x0, y0, z0, x0, y0, z1, x0, y1, z1, x0, y1, z0],
      [0, 1, 0, x0, y1, z1, x1, y1, z1, x1, y1, z0, x0, y1, z0],
      [0, -1, 0, x0, y0, z0, x1, y0, z0, x1, y0, z1, x0, y0, z1],
      [0, 0, 1, x0, y0, z1, x1, y0, z1, x1, y1, z1, x0, y1, z1],
      [0, 0, -1, x1, y0, z0, x0, y0, z0, x0, y1, z0, x1, y1, z0],
    ];
    for (const f of faces) {
      if (f[1] === -1 && y0 <= 0.001) continue; // nobody sees under a thing that stands on the ground
      const cx = (f[3] + f[9]) / 2;
      const cy = (f[4] + f[10]) / 2;
      const cz = (f[5] + f[11]) / 2;
      const sky = [];
      for (let k = 0; k < 4; k++) {
        const x = f[3 + k * 3];
        const y = f[4 + k * 3];
        const z = f[5 + k * 3];
        if (o.sky !== undefined) sky.push(o.sky);
        else {
          // Probed from a little off the surface and a little in from the corner, so the wall it belongs to is not in the way.
          const dx = cx - x;
          const dy = cy - y;
          const dz = cz - z;
          const l = Math.hypot(dx, dy, dz) || 1;
          const pull = Math.min(0.14, l * 0.4);
          sky.push(this.probe(x + f[0] * 0.12 + (dx / l) * pull, y + f[1] * 0.12 + (dy / l) * pull + 0.03, z + f[2] * 0.12 + (dz / l) * pull));
        }
      }
      for (const k of [0, 1, 2, 0, 2, 3]) {
        const x = f[3 + k * 3];
        const y = f[4 + k * 3];
        const z = f[5 + k * 3];
        p.pos.push(x, y, z);
        p.nor.push(f[0], f[1], f[2]);
        if (f[0] !== 0) p.uv.push(z / s, y / s);
        else if (f[1] !== 0) p.uv.push(x / s, z / s);
        else p.uv.push(x / s, y / s);
        p.col.push(t[0], t[1], t[2]);
        p.sky.push(sky[k]);
      }
    }
  }

  /**
   * Any geometry, placed with a matrix. o: { scale, tint, sky (a fixed number, else probed once at `at`), at [x,y,z],
   * flat (hard edges), colour(y01) → [r,g,b] for a wash from the foot to the top }.
   */
  add(mat, geometry, matrix, o = {}) {
    const p = this.part(mat);
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    const pos = g.attributes.position;
    const nor = g.attributes.normal;
    const col = g.attributes.color;
    const s = o.scale ?? 2;
    const t = o.tint ?? WHITE;
    NM.getNormalMatrix(matrix);
    let sky = o.sky;
    if (sky === undefined) sky = o.at ? this.probe(o.at[0], o.at[1], o.at[2]) : 1;
    for (let i = 0; i < pos.count; i += 3) {
      A.fromBufferAttribute(pos, i).applyMatrix4(matrix);
      B.fromBufferAttribute(pos, i + 1).applyMatrix4(matrix);
      C.fromBufferAttribute(pos, i + 2).applyMatrix4(matrix);
      E1.subVectors(B, A);
      E2.subVectors(C, A);
      N.crossVectors(E1, E2).normalize();
      const ax = Math.abs(N.x);
      const ay = Math.abs(N.y);
      const az = Math.abs(N.z);
      const fx = N.x;
      const fy = N.y;
      const fz = N.z;
      for (let k = 0; k < 3; k++) {
        const v = k === 0 ? A : k === 1 ? B : C;
        p.pos.push(v.x, v.y, v.z);
        if (o.flat || !nor) p.nor.push(fx, fy, fz);
        else {
          N.fromBufferAttribute(nor, i + k).applyMatrix3(NM).normalize();
          p.nor.push(N.x, N.y, N.z);
        }
        if (ax >= ay && ax >= az) p.uv.push(v.z / s, v.y / s);
        else if (ay >= az) p.uv.push(v.x / s, v.z / s);
        else p.uv.push(v.x / s, v.y / s);
        let r = t[0];
        let gr = t[1];
        let b = t[2];
        if (col) {
          r *= col.getX(i + k);
          gr *= col.getY(i + k);
          b *= col.getZ(i + k);
        }
        p.col.push(r, gr, b);
        p.sky.push(sky);
      }
    }
    if (g !== geometry) g.dispose();
  }

  /** The finished meshes, one per material. */
  build(materials, { cast = true, receive = true } = {}) {
    const meshes = [];
    for (const [mat, p] of this.parts) {
      if (!p.pos.length) continue;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(p.pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(p.nor, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(p.uv, 2));
      g.setAttribute('color', new THREE.Float32BufferAttribute(p.col, 3));
      g.setAttribute('skyVis', new THREE.Float32BufferAttribute(p.sky, 1));
      g.computeBoundingSphere();
      const m = new THREE.Mesh(g, materials[mat] ?? materials.planks);
      m.castShadow = cast;
      m.receiveShadow = receive;
      m.name = `batch:${mat}`;
      meshes.push(m);
    }
    return meshes;
  }
}

const ROOF_PARS = 'uniform float roofAbove;\nuniform float roofBelow;';

/** three.js's own fill light, then the rule above in its place. c: the name of the number that says how much sky. */
const roofFill = (c) => `#include <lights_fragment_begin>
#if defined( RE_IndirectDiffuse ) && ( NUM_HEMI_LIGHTS > 0 )
{
  float skyC = clamp( ${c}, 0.0, 1.0 );
  float hemiW = 0.5 * dot( geometryNormal, hemisphereLights[ 0 ].direction ) + 0.5;
  vec3 fromAbove = hemisphereLights[ 0 ].skyColor * skyC + hemisphereLights[ 0 ].groundColor * roofAbove * ( 1.0 - skyC );
  vec3 fromBelow = hemisphereLights[ 0 ].groundColor * ( roofBelow + ( 1.0 - roofBelow ) * skyC );
  irradiance += mix( fromBelow, fromAbove, hemiW ) - getHemisphereLightIrradiance( hemisphereLights[ 0 ], geometryNormal );
}
#endif`;

/**
 * Makes a material take the fill light by the rule above. With no uniform, each corner's own number is used (the
 * batches above); with a uniform { value }, one number for the whole thing (a man, a door).
 */
export function skyLit(material, uniform = null) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.roofAbove = roofLight.above;
    shader.uniforms.roofBelow = roofLight.below;
    if (uniform) {
      shader.uniforms.skyVisAll = uniform;
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>\nuniform float skyVisAll;\n${ROOF_PARS}`)
        .replace('#include <lights_fragment_begin>', roofFill('skyVisAll'));
    } else {
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float skyVis;\nvarying float vSkyVis;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSkyVis = skyVis;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>\nvarying float vSkyVis;\n${ROOF_PARS}`)
        .replace('#include <lights_fragment_begin>', roofFill('vSkyVis'));
    }
  };
  material.customProgramCacheKey = () => (uniform ? 'roof-one' : 'roof-corner');
  return material;
}

/** A colour from the palette as three plain numbers in the renderer's own (linear) space. */
export function rgb(hex, k = 1) {
  const c = new THREE.Color(hex);
  return [c.r * k, c.g * k, c.b * k];
}
