// The stage's light: reads one time of day from look.json (the shape of the game's src\data\skies.js) and makes the
// sky, the sun, the fill light and the haze from it. How each number is read here is written in out\look\NOTES.md,
// so the game can read it the same way. Virgil, AD, 2026-12-22.

import * as THREE from 'three';
import { installTone } from '../../out/look/tone.js';

// The look file's "tone" (the dark end of the tone mapping), kept from loadLook for applyLook. ?tone=stock on a
// page's address draws with three.js's own, for a before.
let TONE = null;

export const DEG = Math.PI / 180;

/** The way to the sun or the moon. Azimuth in degrees from north towards east, height above the land.
 *  In the game x is east, z is south and y is up, so north is -z. */
export function skyDir(azimuth, height) {
  const a = azimuth * DEG;
  const e = height * DEG;
  return new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e));
}

const col = (hex) => new THREE.Color(hex);

/** The painted strips of the sky are laid from these heights, in degrees. */
export const CLOUD_BAND = { el0: -1, el1: 47 };
export const LAND_BAND = { el0: -1.5, el1: 6.5 };

const SKY_VERT = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = position;
  vec4 p = modelViewMatrix * vec4(position, 0.0);
  gl_Position = projectionMatrix * vec4(p.xyz, 1.0);
  gl_Position.z = gl_Position.w; // always behind everything
}`;

const SKY_FRAG = /* glsl */ `
precision highp float;
varying vec3 vDir;
uniform vec3 uTop, uMid, uLow, uHorizon, uGround, uGlow, uSunColor, uMoonColor;
uniform vec3 uSunDir, uMoonDir;
uniform float uStars, uSunDisc, uMoonDisc, uGlowPower;
uniform sampler2D uClouds, uLand;
uniform float uHasClouds, uHasLand;
uniform vec4 uBands; // cloud el0, el1, land el0, el1
const float PI = 3.141592653589793;

float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }

void main() {
  vec3 d = normalize(vDir);
  float deg = asin(clamp(d.y, -1.0, 1.0)) * 180.0 / PI;
  float az = atan(d.x, -d.z); // 0 north, towards east
  float u = az / (2.0 * PI);
  // The strip wraps where north is. Read it with whichever of two countings is smooth here, or a thin line shows at the join.
  float uA = fract(u), uB = fract(u + 0.5) - 0.5;
  u = fwidth(uA) < fwidth(uB) ? uA : uB;

  // The sky's own colours: the land's edge at 0, "low" at 9 degrees, "mid" at 28, "top" from 70 up.
  vec3 c = uHorizon;
  c = mix(c, uLow, smoothstep(0.0, 9.0, deg));
  c = mix(c, uMid, smoothstep(7.0, 28.0, deg));
  c = mix(c, uTop, smoothstep(24.0, 70.0, deg));

  // The glow round the sun: wide and low along the land, tight round the disc.
  float cosA = max(dot(d, uSunDir), 0.0);
  float low = exp(-max(deg, 0.0) / 16.0);
  float g = (pow(cosA, 5.0) * 0.55 * low + pow(cosA, 40.0) * 0.5 + pow(cosA, 600.0) * 0.6) * uGlowPower;
  c = mix(c, uGlow, clamp(g, 0.0, 1.0));

  // Stars: small, of different strength, none near the land.
  if (uStars > 0.0) {
    vec3 q = d * 190.0;
    vec3 cell = floor(q);
    float h = hash(cell);
    vec3 f = fract(q) - 0.5 - (vec3(hash(cell + 3.1), hash(cell + 7.7), hash(cell + 11.3)) - 0.5) * 0.5;
    float star = smoothstep(0.3, 0.0, length(f)) * step(0.962, h);
    float big = step(0.996, h);
    c += vec3(0.75, 0.95, 0.92) * star * (0.35 + 0.65 * fract(h * 91.7)) * (1.0 + 2.0 * big) * uStars * smoothstep(2.0, 14.0, deg);
  }

  // The moon: a pale disc with a soft ring.
  if (uMoonDisc > 0.0) {
    float m = dot(d, uMoonDir);
    float disc = smoothstep(cos(1.05 * PI / 180.0), cos(0.92 * PI / 180.0), m);
    float ring = pow(max(m, 0.0), 900.0) * 0.35;
    c = mix(c, uMoonColor, clamp(disc * uMoonDisc + ring * uMoonDisc, 0.0, 1.0));
  }

  // The painted clouds.
  if (uHasClouds > 0.5) {
    float v = (deg - uBands.x) / (uBands.y - uBands.x);
    if (v > 0.0 && v < 1.0) {
      vec4 k = texture2D(uClouds, vec2(u, v));
      c = mix(c, k.rgb, k.a * smoothstep(1.0, 0.9, v));
    }
  }

  // The sun's disc, over the clouds' glow but under the land.
  float sunDisc = smoothstep(cos(1.25 * PI / 180.0), cos(0.95 * PI / 180.0), dot(d, uSunDir));
  c = mix(c, uSunColor, sunDisc * uSunDisc);

  // Under the land's edge.
  c = mix(c, uGround, smoothstep(0.0, -5.0, deg));

  // The painted far land: mesas and hills.
  if (uHasLand > 0.5) {
    float v = (deg - uBands.z) / (uBands.w - uBands.z);
    if (v > 0.0 && v < 1.0) {
      vec4 k = texture2D(uLand, vec2(u, v));
      c = mix(c, k.rgb, k.a);
    }
  }

  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

function strip(canvas) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.ClampToEdgeWrapping;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.anisotropy = 8;
  return t;
}

/**
 * Lights a scene with one time of day.
 * opts: clouds and land are canvases painted by clouds.js and land.js (optional); shadowBox is how far round the
 * middle the sun's shadows reach, in metres; tone is the renderer's tone mapping (Neutral keeps the chosen colours).
 */
export function applyLook(renderer, scene, sky, opts = {}) {
  const { clouds = null, land = null, shadowBox = 70, middle = new THREE.Vector3(0, 0, 0), shadowSize = 4096, shadowSoft = 2.5 } = opts;
  const out = {};

  if (opts.tone !== undefined) renderer.toneMapping = opts.tone;
  else installTone(THREE, renderer, TONE);
  renderer.toneMappingExposure = sky.exposure ?? 1;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const sunWay = skyDir(sky.sun.azimuth, sky.sun.height);
  const moon = sky.moon ? skyDir(sky.moon.azimuth, sky.moon.height) : null;
  // At night the game's "sun" is the moon: the disc drawn is the moon's, and no sun disc.
  const sunIsMoon = moon && moon.distanceTo(sunWay) < 0.05;

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(1, 64, 32),
    new THREE.ShaderMaterial({
      vertexShader: SKY_VERT,
      fragmentShader: SKY_FRAG,
      side: THREE.BackSide,
      depthWrite: false,
      depthTest: true,
      fog: false,
      uniforms: {
        uTop: { value: col(sky.sky.top) },
        uMid: { value: col(sky.sky.mid) },
        uLow: { value: col(sky.sky.low ?? sky.sky.horizon) },
        uHorizon: { value: col(sky.sky.horizon) },
        uGround: { value: col(sky.sky.ground) },
        uGlow: { value: col(sky.sky.glow) },
        uGlowPower: { value: sunIsMoon ? 0.5 : 1 },
        uSunColor: { value: col(sky.sun.color).lerp(col('#ffffff'), 0.55) },
        uMoonColor: { value: col(sky.moonColor ?? '#f4f1d8') },
        uSunDir: { value: sunWay },
        uMoonDir: { value: moon ?? new THREE.Vector3(0, -1, 0) },
        uStars: { value: sky.stars ?? 0 },
        uSunDisc: { value: sunIsMoon ? 0 : 1 },
        uMoonDisc: { value: moon ? 1 : 0 },
        uClouds: { value: clouds ? strip(clouds) : null },
        uLand: { value: land ? strip(land) : null },
        uHasClouds: { value: clouds ? 1 : 0 },
        uHasLand: { value: land ? 1 : 0 },
        uBands: { value: new THREE.Vector4(CLOUD_BAND.el0, CLOUD_BAND.el1, LAND_BAND.el0, LAND_BAND.el1) },
      },
    }),
  );
  dome.frustumCulled = false;
  dome.renderOrder = -10;
  dome.name = 'sky';
  scene.add(dome);
  out.dome = dome;

  const sun = new THREE.DirectionalLight(sky.sun.color, sky.sun.power);
  sun.position.copy(middle).addScaledVector(sunWay, 220);
  sun.target.position.copy(middle);
  sun.castShadow = true;
  sun.shadow.mapSize.set(shadowSize, shadowSize);
  const c = sun.shadow.camera;
  c.left = -shadowBox; c.right = shadowBox; c.top = shadowBox; c.bottom = -shadowBox; c.near = 20; c.far = 520;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = shadowSoft;
  scene.add(sun, sun.target);
  out.sun = sun;

  const fill = new THREE.HemisphereLight(sky.fill.sky, sky.fill.ground, sky.fill.power);
  scene.add(fill);
  out.fill = fill;

  scene.fog = new THREE.FogExp2(sky.haze.color, sky.haze.density);
  out.sunWay = sunWay;
  return out;
}

/** Loads the studio's look file. */
export async function loadLook(path = '/out/look/look.json') {
  const r = await fetch(path);
  if (!r.ok) throw new Error('no look file at ' + path);
  const look = await r.json();
  TONE = new URLSearchParams(location.search).get('tone') === 'stock' ? null : (look.tone ?? null);
  return look;
}
