// The sky: a great dome painted by one small program. A teal sky that pales to the horizon, the sun and its rings,
// Virgil, AD's painted clouds (assets/look/clouds.webp: their shapes only) lit from where the sun stands, and at night the stars and the moon. The numbers come from the level's
// time of day (src/data/skies.js), so the Art Director changes a sky without touching this.

import * as THREE from 'three';
import cloudFile from '../../assets/look/clouds.webp?url';
import softFile from '../../assets/look/clouds-soft.webp?url';
import { AIR } from '../../assets/look/air.js';

const VERT = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = position;
  vec4 p = modelViewMatrix * vec4(position, 0.0);
  gl_Position = projectionMatrix * vec4(p.xyz, 1.0);
  gl_Position.z = gl_Position.w; // always behind everything
}
`;

const FRAG = /* glsl */ `
precision highp float;
uniform vec3 uTop, uMid, uLow, uHorizon, uGlow, uGround, uHaze;
uniform vec3 uSunDir, uSunColor, uMoonDir;
uniform vec3 uCloudLit, uCloudShade, uCloudRim;
uniform float uCover, uStars, uMoon, uTime, uSunDisc, uDrift;
uniform vec4 airU[6]; // the air (assets/look/air.js): the haze on the land's edge glows towards the sun as the land does
uniform sampler2D uSoft; // the same, smoothed over their single balls: for a sky whose clouds must be calm (clouds.calm in look.json, 0 to 1)
uniform float uCalm;
uniform sampler2D uClouds; // Virgil, AD's clouds: red and green which way a face looks, blue how free it stands, alpha how much
varying vec3 vDir;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x), mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
}
float ring(float a, float b) { return smoothstep(a + 0.35, a - 0.35, b); }

// One row of clouds laid over the sky: the light falls on them in three firm steps (a calm sky: on their broad form, softly), their feet melt into the air.
vec4 cloud(vec2 uv, vec3 d, vec2 flatD, float sd, float far) {
  vec4 t = texture2D(uClouds, uv);
  vec3 form = uCalm > 0.0 ? mix(t.rgb, texture2D(uSoft, uv).rgb, uCalm) : t.rgb;
  vec2 n = form.rg * 2.0 - 1.0;
  float nz = sqrt(max(0.0, 1.0 - dot(n, n)));
  vec3 L = vec3(dot(uSunDir.xz, vec2(-flatD.y, flatD.x)), uSunDir.y, -dot(uSunDir.xz, flatD));
  float l = dot(vec3(n, nz), L) * 0.5 + 0.56 + max(form.b - 0.9, -0.45) * 0.85;
  float w = 0.09 * uCalm, q = 0.3 * smoothstep(0.40 - w, 0.48 + w, l) + 0.38 * smoothstep(0.56 - w, 0.63 + w, l) + 0.32 * smoothstep(0.73 - w, 0.79 + w, l);
  vec3 c = mix(uCloudShade, uCloudLit, q);
  float a = smoothstep(0.42, 0.58, t.a) * smoothstep(0.0, 0.3, t.b);
  float edge = (1.0 - smoothstep(0.62, 0.98, t.a)) * smoothstep(0.35, 0.8, t.b);
  c = mix(c, uCloudRim * 1.35, edge * smoothstep(0.35, 0.95, sd) * 0.9); // against the sun a cloud has a bright edge
  c = mix(c, mix(uLow, uHorizon, 0.5), far);
  return vec4(c, a);
}

void main() {
  vec3 d = normalize(vDir);
  float h = d.y;
  float sd = max(dot(d, uSunDir), 0.0);

  // The sky itself: pale at the horizon, deep overhead.
  // (Virgil, AD's reading: the horizon's colour at the land's edge, low at 9 degrees up, mid at 28, top from 70.)
  vec3 col = mix(uHorizon, uLow, smoothstep(0.0, 0.156, h));
  col = mix(col, uMid, smoothstep(0.156, 0.47, h));
  col = mix(col, uTop, smoothstep(0.47, 0.94, h));
  // The sun's glow: wide and soft, then three flat rings round it, as on a poster.
  float low = 1.0 - smoothstep(0.0, 0.55, h);
  float off = degrees(acos(clamp(dot(d, uSunDir), -1.0, 1.0)));
  col += uGlow * pow(sd, 5.0) * 0.3 * low;
  col += uGlow * (0.05 * ring(17.0, off) + 0.09 * ring(10.0, off) + 0.2 * ring(5.0, off)) * uSunDisc;

  // The stars, the band of far stars, and the moon with its ring.
  if (uStars > 0.0 && h > 0.0) {
    for (int k = 0; k < 2; k++) {
      vec2 sp = d.xz / (h + 0.35) * (k == 0 ? 90.0 : 26.0);
      vec2 cell = floor(sp);
      float star = hash21(cell + float(k) * 17.0);
      vec2 o = fract(sp) - 0.5 - (vec2(hash21(cell + 3.1), hash21(cell + 7.7)) - 0.5) * 0.6;
      float tw = 0.7 + 0.3 * sin(uTime * 2.0 + star * 60.0);
      float s = smoothstep(k == 0 ? 0.11 : 0.05, 0.0, length(o)) * step(k == 0 ? 0.84 : 0.8, star) * tw;
      col += vec3(0.9, 1.0, 0.98) * s * uStars * (k == 0 ? 0.5 + star : 2.2) * smoothstep(0.0, 0.25, h);
    }
    float across = dot(d, normalize(vec3(0.62, 0.34, 0.5)));
    float band = exp(-across * across * 26.0) * (0.35 + 0.65 * smoothstep(0.3, 0.75, noise(d.xz * 5.0 + d.y * 3.0) * 0.65 + noise(d.zx * 13.0) * 0.35));
    col += vec3(0.20, 0.42, 0.42) * band * 0.34 * uStars * smoothstep(0.02, 0.4, h);
  }
  if (uMoon > 0.0) {
    float md = dot(d, uMoonDir), mo = degrees(acos(clamp(md, -1.0, 1.0)));
    float disc = smoothstep(1.75, 1.68, mo);
    float mottle = 0.84 + 0.16 * smoothstep(0.35, 0.6, noise(d.xz * 120.0));
    col += vec3(0.5, 0.85, 0.82) * (0.045 * ring(15.0, mo) + 0.07 * ring(8.0, mo) + 0.10 * ring(4.0, mo)) * uMoon;
    col = mix(col, vec3(1.0, 0.98, 0.88) * mottle * 1.7, disc * uMoon);
  }

  // The sun's disc, then the clouds over it: the small far ones that sit on the land's edge, and the great ones.
  col += uSunColor * smoothstep(1.55, 1.4, off) * 9.0 * uSunDisc;
  float el = degrees(asin(clamp(h, -1.0, 1.0)));
  if (el > -1.0 && el < 55.0 && uCover > 0.0) {
    vec2 flatD = normalize(d.xz);
    float az = atan(d.x, -d.z) / 6.2831853;
    if (el > 0.0 && el < 16.0) {
      vec4 f = cloud(vec2(az * 2.0 + uDrift * 1.2, 0.375 * clamp(el / 16.0, 0.004, 0.996)), d, flatD, sd, 0.5);
      col = mix(col, f.rgb, f.a * 0.92);
    }
    vec4 g = cloud(vec2(az + uDrift, 0.375 + 0.625 * clamp((el + 1.0) / 56.0, 0.002, 0.998)), d, flatD, sd, 0.0);
    col = mix(col, g.rgb, g.a * uCover);
  }

  // The far land and the haze that sits on it.
  vec3 haze = mix(uHaze, airU[1].rgb, pow(sd, airU[0].w) * airU[1].w);
  col = mix(col, haze, (1.0 - smoothstep(0.0, 0.085, abs(h))) * 0.85);
  if (h < 0.0) col = mix(haze, uGround, smoothstep(0.0, -0.05, h)); // dark at once, so no gap at the foot of a wall shines

  gl_FragColor = vec4(col, 1.0);
}
`;

/** Where the light comes from, as a direction pointing from the land towards the sun. */
export function sunVector(azimuth, height, out = new THREE.Vector3()) {
  const a = (azimuth * Math.PI) / 180;
  const e = (height * Math.PI) / 180;
  // Azimuth from north (-z) towards east (+x).
  return out.set(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)).normalize();
}

export function makeSky() {
  const uniforms = {
    uTop: { value: new THREE.Color() },
    uMid: { value: new THREE.Color() },
    uLow: { value: new THREE.Color() },
    uHorizon: { value: new THREE.Color() },
    uGlow: { value: new THREE.Color() },
    uGround: { value: new THREE.Color() },
    uHaze: { value: new THREE.Color() },
    uSunDir: { value: new THREE.Vector3(0, 1, 0) },
    uSunColor: { value: new THREE.Color() },
    uMoonDir: { value: new THREE.Vector3(0, 1, 0) },
    uCloudLit: { value: new THREE.Color() },
    uCloudShade: { value: new THREE.Color() },
    uCloudRim: { value: new THREE.Color() },
    uCover: { value: 0 },
    uStars: { value: 0 },
    uMoon: { value: 0 },
    uSunDisc: { value: 1 },
    uTime: { value: 0 },
    uDrift: { value: 0 },
    uClouds: { value: null },
    uSoft: { value: null },
    uCalm: { value: 0 },
    airU: { value: AIR },
  };
  // The picture holds directions, not colours: read as it is. Without it the sky stands clear.
  const read = (file) => new THREE.TextureLoader().loadAsync(file).then((t) => {
    t.wrapS = THREE.RepeatWrapping;
    t.minFilter = THREE.LinearFilter;
    t.generateMipmaps = false;
    t.premultiplyAlpha = false;
    return t;
  });
  const ready = read(cloudFile).then((t) => {
    uniforms.uClouds.value = t;
    uniforms.uCover.value = cover;
  }).catch(() => {});
  let cover = 0, calm = 0, soft = null;
  const material = new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG, side: THREE.BackSide, depthWrite: false, depthTest: true, fog: false });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  mesh.name = 'sky';

  /** Sets the dome to a time of day from src/data/skies.js. */
  let now = null;
  let dark = 0;
  function set(def) {
    now = def;
    dark = 0;
    uniforms.uTop.value.set(def.sky.top);
    uniforms.uMid.value.set(def.sky.mid);
    uniforms.uLow.value.set(def.sky.low ?? def.sky.horizon);
    uniforms.uHorizon.value.set(def.sky.horizon);
    uniforms.uGlow.value.set(def.sky.glow);
    uniforms.uGround.value.set(def.sky.ground);
    uniforms.uHaze.value.set(def.haze.color);
    uniforms.uCloudLit.value.set(def.clouds.lit);
    uniforms.uCloudShade.value.set(def.clouds.shade);
    uniforms.uCloudRim.value.set(def.clouds.rim);
    cover = def.clouds.much ?? 1;
    if (uniforms.uClouds.value) uniforms.uCover.value = cover;
    // Calm clouds need the second, small strip: fetched the first time a sky asks for it.
    calm = def.clouds.calm ?? 0;
    uniforms.uCalm.value = uniforms.uSoft.value ? calm : 0;
    if (calm > 0 && !soft) soft = read(softFile).then((t) => { uniforms.uSoft.value = t; uniforms.uCalm.value = calm; }).catch(() => {});
    uniforms.uStars.value = def.stars ?? 0;
    sunVector(def.sun.azimuth, def.sun.height, uniforms.uSunDir.value);
    uniforms.uSunColor.value.set(def.sun.color);
    // At night the "sun" is the moon: it lights the land, but no sun's disc is drawn.
    uniforms.uSunDisc.value = def.stars ? 0 : 1;
    if (def.moon) {
      sunVector(def.moon.azimuth, def.moon.height, uniforms.uMoonDir.value);
      uniforms.uMoon.value = 1;
    } else uniforms.uMoon.value = 0;
  }

  /** The storm comes over: the clouds lose their light and the sky its last clear strip (0 to 1, after `set`). */
  function storm(k) {
    if (k === dark || !now) return;
    dark = k;
    uniforms.uCloudLit.value.set(now.clouds.lit).lerp(uniforms.uCloudShade.value, 0.72 * k);
    uniforms.uCloudRim.value.set(now.clouds.rim).lerp(uniforms.uCloudShade.value, 0.45 * k);
    uniforms.uHorizon.value.set(now.sky.horizon).lerp(uniforms.uLow.value, 0.6 * k);
    uniforms.uHaze.value.set(now.haze.color).lerp(uniforms.uLow.value, 0.6 * k);
  }

  return { mesh, uniforms, set, storm, ready };
}
