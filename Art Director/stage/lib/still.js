// A still of a street in one of the three hands: the light of look.json, leaned the hand's way; the town, the plants,
// the outlaw, the gun in the hand; then the finish (glow, the brush filter, the edge darkening, the grain).
// Virgil, AD, 2026-12-22.

import * as THREE from 'three';
import { log, rng } from './boot.js';
import { applyLook } from './look.js';
import { paintClouds, paintLand } from './clouds.js';
import { makeKit, buildTown } from './town.js';
import { buildPlants } from './plants.js';
import { canvas } from './paint.js';

/** The three hands. `lean` is laid over the time of day from look.json: each hand leans the light its own way. */
export const HANDS = {
  // 0. The look file as it is, nothing leaned: what the game shows with plain shading. For judging look.json itself.
  0: { name: 'The look file as it is', paint: 'soft', clouds: 'soft', shadowSoft: 2, cloudSeed: 11, finish: { glow: 0.2, vignette: 0.15, grain: 0.02 } },
  // 1. Fine and real, after the first and fifth paintings: soft light, warm dusty air, a pale peach and green horizon,
  //    lavender in the clouds' undersides, careful detail.
  1: {
    name: 'The gallery oil', paint: 'soft', clouds: 'soft', shadowSoft: 3.6, cloudSeed: 11, bars: 7, pitch: 3,
    heroes: [[350, 5.5, 46, 20, 2], [40, 6, 34, 13, 1], [298, 6.5, 36, 15], [120, 8, 40, 20], [215, 8, 36, 18]],
    lean: { golden: {
      sun: { color: '#ffdfa6', power: 8.4 },
      sky: { top: '#0b5a76', mid: '#2a8fa3', low: '#a5cdbc', horizon: '#f0d6ac', glow: '#ffddb0' },
      clouds: { cover: 0.55, lit: '#ffe9c6', shade: '#8a8fa8', rim: '#fff4d4' },
      fill: { sky: '#8fb4ea', ground: '#c9a070', power: 2.2 },
      haze: { color: '#e2c9a4', density: 0.0052 },
    } },
    finish: { glow: 0.3, vignette: 0.22, grain: 0.05, brush: 2, warp: 1.5, filter: 'saturate(0.97) contrast(1.02)', strokes: { n: 9000, len: [8, 26], wid: [3, 8], alpha: 0.1, strength: 0.6 } },
  },
  // 2. Bold and simple, after the second painting: a deep teal sky down to the land, one great hard-lit cloud, flat
  //    shapes, shadows that go dark, clear air.
  2: {
    name: 'The big sky', paint: 'bold', clouds: 'bold', shadowSoft: 0.5, cloudSeed: 23, pitch: 7,
    heroes: [[354, 4.5, 58, 31, 2], [44, 6, 30, 14, 1], [296, 6, 30, 16, 1], [130, 8, 44, 26], [220, 8, 36, 20]],
    lean: { golden: {
      sun: { color: '#ffe9bc', power: 10.2 },
      sky: { top: '#01384f', mid: '#015f77', low: '#0a7f97', horizon: '#6fb7b9', glow: '#ffe0a8' },
      clouds: { cover: 0.32, lit: '#fff1d0', shade: '#3f6f86', rim: '#ffd9a0' },
      fill: { sky: '#6fa6e0', ground: '#9a6a44', power: 1.75 },
      haze: { color: '#c9c3a6', density: 0.0022 },
    } },
    finish: { glow: 0.1, vignette: 0.26, grain: 0.025, filter: 'saturate(1.14) contrast(1.1)' },
  },
  // 3. Loose and thick, after the fourth painting: a turquoise sky, violet in every shadow, yellow-green in the
  //    grass, and the whole picture laid in dabs of the brush.
  3: {
    name: 'The loose brush', paint: 'brush', clouds: 'brush', shadowSoft: 2.2, cloudSeed: 37,
    heroes: [[352, 5.5, 50, 25, 2], [42, 6, 34, 15, 1], [298, 7, 36, 17], [120, 8, 40, 22], [215, 8, 36, 20]],
    palette: { grass: ['#cdbf72', '#bfae5e', '#a6924d', '#e0cf70'], dirt: ['#c2a468', '#b08a4d', '#cdb87c', '#977847'], road: ['#d6c08a', '#c9b178', '#e0cd9c', '#b39a66'] },
    lean: { golden: {
      sun: { color: '#fff0c4', power: 9.2 },
      sky: { top: '#04507c', mid: '#0580a7', low: '#0b9ab4', horizon: '#9fd6cf', glow: '#fff0c0' },
      clouds: { cover: 0.5, lit: '#fff6e2', shade: '#7f93c4', rim: '#fff0c0' },
      fill: { sky: '#9a9ff2', ground: '#c9b060', power: 2.35 },
      haze: { color: '#cfd6c0', density: 0.0032 },
    } },
    finish: { glow: 0.14, vignette: 0.18, grain: 0.07, brush: 4, filter: 'saturate(1.12) contrast(1.03)', strokes: { n: 4200, len: [40, 120], wid: [10, 28], alpha: 0.16, strength: 0.75 } },
  },
};

function merge(a, b) {
  const out = structuredClone(a);
  for (const [k, v] of Object.entries(b ?? {})) out[k] = v && typeof v === 'object' && !Array.isArray(v) ? merge(out[k] ?? {}, v) : v;
  return out;
}

// The brush filter: every point takes the mean colour of the calmest of four patches beside it (Kuwahara). It turns
// soft slopes into flat dabs with firm edges, the way a loaded brush lays paint.
const BRUSH_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D uTex; uniform vec2 uPx; uniform float uR; uniform float uWarpAmt; uniform sampler2D uWarp;
varying vec2 vUv;
void main() {
  vec2 w = (texture2D(uWarp, vUv * vec2(3.0, 1.7)).rg - 0.5) * uPx * uWarpAmt;
  vec2 uv = vUv + w;
  vec3 best = vec3(0.0); float low = 1e9;
  for (int q = 0; q < 4; q++) {
    vec2 s = vec2(q == 0 || q == 2 ? -1.0 : 1.0, q < 2 ? -1.0 : 1.0);
    vec3 m = vec3(0.0), m2 = vec3(0.0); float n = 0.0;
    for (float i = 0.0; i <= 6.0; i += 1.0) for (float j = 0.0; j <= 6.0; j += 1.0) {
      if (i > uR || j > uR) continue;
      vec3 c = texture2D(uTex, uv + vec2(i, j) * s * uPx).rgb;
      m += c; m2 += c * c; n += 1.0;
    }
    m /= n; m2 = abs(m2 / n - m * m);
    float v = m2.r + m2.g + m2.b;
    if (v < low) { low = v; best = m; }
  }
  gl_FragColor = vec4(best, 1.0);
}`;

function noiseCanvas(size, seed, soft = 0) {
  const c = canvas(size), g = c.getContext('2d'), R = rng(seed);
  const d = g.createImageData(size, size);
  for (let i = 0; i < d.data.length; i += 4) { d.data[i] = R() * 255; d.data[i + 1] = R() * 255; d.data[i + 2] = R() * 255; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0);
  if (!soft) return c;
  const b = canvas(size), h = b.getContext('2d');
  h.filter = `blur(${soft}px)`;
  for (const dx of [-size, 0, size]) for (const dy of [-size, 0, size]) h.drawImage(c, dx, dy);
  return b;
}

function brushPass(renderer, src, radius, warpAmt = 5) {
  const tex = new THREE.CanvasTexture(src);
  tex.colorSpace = THREE.NoColorSpace; tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.generateMipmaps = false;
  const warp = new THREE.CanvasTexture(noiseCanvas(256, 9, 7));
  warp.wrapS = warp.wrapT = THREE.RepeatWrapping; warp.colorSpace = THREE.NoColorSpace;
  const scene = new THREE.Scene();
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: BRUSH_FRAG,
    uniforms: { uTex: { value: tex }, uPx: { value: new THREE.Vector2(1 / src.width, 1 / src.height) }, uR: { value: radius }, uWarp: { value: warp }, uWarpAmt: { value: warpAmt } },
    depthTest: false, depthWrite: false,
  }));
  quad.frustumCulled = false;
  scene.add(quad);
  const keep = renderer.toneMapping;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.autoUpdate = false;
  renderer.render(scene, new THREE.Camera());
  renderer.toneMapping = keep;
  renderer.shadowMap.autoUpdate = true;
}

/** The marks of the brush over a whole picture: many short strokes, a little lighter or darker than what is under them. */
function strokeCanvas(W, H, seed, o) {
  const c = canvas(W, H), g = c.getContext('2d'), R = rng(seed);
  g.fillStyle = 'rgb(128,128,128)'; g.fillRect(0, 0, W, H);
  g.lineCap = 'round';
  for (let i = 0; i < o.n; i++) {
    const x = R() * W, y = R() * H, high = y < H * 0.42;
    // in the sky the marks are broad and faint: thin strong ones there read as rain
    const len = R.range(o.len[0], o.len[1]) * (high ? 1.3 : 1), wid = R.range(o.wid[0], o.wid[1]) * (high ? 2.2 : 1), al = o.alpha * (high ? 0.4 : 1);
    // strokes lie flatter low in the picture (the ground) and turn freely higher up (walls, sky)
    const a = (y > H * 0.6 ? R.range(-0.3, 0.3) : high ? Math.sin(x * 0.0031 + y * 0.002) * 0.7 + R.range(-0.5, 0.5) : R.range(-1.2, 1.2)) + (R() < 0.5 ? Math.PI : 0);
    const v = R() < 0.5 ? 255 : 0;
    const n = Math.max(2, Math.round(wid / 3));
    for (let b = 0; b < n; b++) {
      const off = (b / (n - 1) - 0.5) * wid;
      g.strokeStyle = `rgba(${v},${v},${v},${R.range(0.02, al)})`;
      g.lineWidth = (wid / n) * 1.4;
      g.beginPath();
      g.moveTo(x - Math.sin(a) * off, y + Math.cos(a) * off);
      g.lineTo(x - Math.sin(a) * off + Math.cos(a) * len * R.range(0.8, 1), y + Math.cos(a) * off + Math.sin(a) * len * R.range(0.8, 1));
      g.stroke();
    }
  }
  return c;
}

/** The finish, laid over the rendered picture on a plain canvas. */
function finish(renderer, f, W, H) {
  const out = canvas(W, H), g = out.getContext('2d');
  g.drawImage(renderer.domElement, 0, 0);
  if (f.brush) {
    const src = canvas(W, H); src.getContext('2d').drawImage(out, 0, 0);
    brushPass(renderer, src, f.brush, f.warp ?? 5);
    g.drawImage(renderer.domElement, 0, 0);
  }
  if (f.filter) { const t = canvas(W, H); t.getContext('2d').drawImage(out, 0, 0); g.filter = f.filter; g.drawImage(t, 0, 0); g.filter = 'none'; }
  if (f.glow) {
    // what is bright spreads a little into what is beside it
    const t = canvas(W, H), h = t.getContext('2d');
    h.filter = `brightness(0.72) contrast(2.2) blur(${Math.round((22 * W) / 1920)}px)`;
    h.drawImage(out, 0, 0);
    g.globalCompositeOperation = 'screen'; g.globalAlpha = f.glow; g.drawImage(t, 0, 0);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  }
  if (f.vignette) {
    const gr = g.createRadialGradient(W / 2, H * 0.48, H * 0.45, W / 2, H * 0.5, W * 0.72);
    gr.addColorStop(0, 'rgba(20,10,8,0)'); gr.addColorStop(1, `rgba(20,10,8,${f.vignette})`);
    g.globalCompositeOperation = 'multiply'; g.fillStyle = '#fff';
    g.globalCompositeOperation = 'source-over'; g.fillStyle = gr; g.fillRect(0, 0, W, H);
  }
  if (f.strokes) {
    g.globalCompositeOperation = 'soft-light'; g.globalAlpha = f.strokes.strength ?? 1;
    g.drawImage(strokeCanvas(W, H, 21, f.strokes), 0, 0);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  }
  if (f.grain) {
    const n = noiseCanvas(256, 3);
    g.globalCompositeOperation = 'overlay'; g.globalAlpha = f.grain;
    g.fillStyle = g.createPattern(n, 'repeat'); g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  }
  return out;
}

async function optional(path, fn, q) {
  try { const m = await import(path); return m[fn](q); } catch (e) { log('not there yet:', path, String(e.message || e)); return null; }
}

/**
 * Builds the street as the player sees it, lit, with the outlaw and the gun in the hand, ready to be drawn: for a
 * still (shoot) or for frames of something that moves (stage/fx.html). size is the picture's, 1920 by 1080 for a still.
 */
export async function setStage({ look, level, hand, time, q = {}, size = [1920, 1080] }) {
  const [W, H] = size, P = { ...look.palette, ...(hand.palette ?? {}) };
  const sky = merge(look.skies[time], hand.lean?.[time] ?? hand.lean?.all ?? {});
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(W, H, false);
  const scene = new THREE.Scene();
  const kit = makeKit(P, hand.paint, { steps: hand.steps });
  const heroes = hand.heroes ?? [[352, 5.5, 50, 24, 2], [40, 6, 34, 15, 1], [298, 7, 36, 17], [120, 8, 40, 22], [215, 8, 36, 20]];
  const lit = applyLook(renderer, scene, sky, {
    clouds: paintClouds(sky, { hand: hand.clouds, heroes, seed: hand.cloudSeed ?? 11, bars: hand.bars ?? 0 }),
    land: paintLand(sky, { rock: P.rock }),
    middle: new THREE.Vector3(1, 0, -10), shadowBox: 56, shadowSize: 8192, shadowSoft: hand.shadowSoft,
  });
  const town = buildTown(level, kit, { sunWay: lit.sunWay });
  scene.add(town);
  scene.add(buildPlants(level, kit));

  const cam = new THREE.PerspectiveCamera(Number(q.fov ?? 60), W / H, 0.03, 6000);
  cam.rotation.order = 'YXZ';
  cam.position.set(Number(q.cx ?? 4.4), Number(q.cy ?? 1.65), Number(q.cz ?? 30.2));
  cam.rotation.y = (Number(q.yaw ?? 5) * Math.PI) / 180;
  cam.rotation.x = (Number(q.pitch ?? hand.pitch ?? 4) * Math.PI) / 180;
  scene.add(cam);

  let man = null, gun = null, hold = null;
  if (!q.plain) {
    man = await optional('./figure.js', 'buildOutlaw', q);
    if (man) {
      man.position.set(Number(q.ox ?? 4.1), 0, Number(q.oz ?? 22.3));
      man.rotation.y = Number(q.oyaw ?? 0.12);
      man.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      scene.add(man);
    }
    // 'hand' in the address is the still's hand (0 to 3); the gun's own 'hand' option (0: no hand) is asked for as 'gunhand'
    gun = await optional(`./${q.gunlib ?? 'gun'}.js`, 'buildGun', { ...q, hand: q.gunhand });
    if (gun) {
      hold = new THREE.Group();
      gun.rotation.y = Math.PI;
      hold.add(gun);
      const own = gun.userData.rest; // a gun that says itself where it is held (sixgun.js), in the game's gun camera
      hold.position.set(Number(q.gx ?? own?.at[0] ?? 0.15), Number(q.gy ?? own?.at[1] ?? -0.172), Number(q.gz ?? own?.at[2] ?? -0.40));
      hold.rotation.set(Number(q.grx ?? own?.turn[0] ?? 0.04), Number(q.gry ?? own?.turn[1] ?? 0.10), Number(q.grz ?? own?.turn[2] ?? 0));
      // for the stills the hand wears a leather glove (mine): the smooth stand-in hand reads as a glove, and bare skin
      // went orange in the low sun; the brass and the walnut are quietened the same way
      const tint = { skin: q.glove ?? '#4a372a', brass: q.brass ?? '#8c7238', walnut: q.walnut ?? '#4a2a1b' };
      gun.traverse((o) => { const n = o.material?.name; if (n && tint[n] && tint[n] !== '0') o.material.color.set(tint[n]); });
      if (own) { // as the game draws it: through a camera of 54 degrees of its own, and with no shadows on it or from it
        const lens = new THREE.Group(), k = Math.tan((cam.fov * Math.PI) / 360) / Math.tan((54 * Math.PI) / 360);
        lens.scale.set(k, k, 1); lens.add(hold); cam.add(lens);
      } else {
        gun.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
        cam.add(hold);
      }
    }
  }
  return { renderer, scene, cam, town, man, gun, hold, lit, sky, P, kit, hand, W, H };
}

/** The hand's finish over what the renderer has just drawn. Returns a plain canvas. */
export function finishStill(st) { return finish(st.renderer, st.hand.finish, st.W, st.H); }

/** Renders the still. Returns a canvas of 1920 by 1080. */
export async function shoot(args) {
  const st = await setStage(args);
  st.renderer.render(st.scene, st.cam);
  log('drawn:', st.renderer.info.render.triangles, 'triangles in', st.renderer.info.render.calls, 'calls');
  return finishStill(st);
}
