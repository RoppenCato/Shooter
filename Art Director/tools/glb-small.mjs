// Makes a .glb smaller without changing what is seen: the light's directions, the picture's places and the joints'
// weights are written in small whole numbers (KHR_mesh_quantization, which three.js reads by itself), the turns of the
// clips in 16 bits, and lists that are the same twice (the times of the clips) are kept once. Points stay as they were.
//
//   node tools/glb-small.mjs in.glb [out.glb]      without a second name the file is written over; it says what it saved
//                                                  and how far the worst number moved
// Virgil, AD, 2026-12-27.
import { readFileSync, writeFileSync } from 'node:fs';
const [, , IN, OUT = IN] = process.argv, file = readFileSync(IN), jl = file.readUInt32LE(12), J = JSON.parse(file.subarray(20, 20 + jl).toString('utf8')), bin = file.subarray(28 + jl, 28 + jl + file.readUInt32LE(20 + jl));
const T = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }, N = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
const view = (i) => { const v = J.bufferViews[i]; return bin.subarray(v.byteOffset ?? 0, (v.byteOffset ?? 0) + v.byteLength); };
const read = (i) => { const a = J.accessors[i], n = N[a.type], K = T[a.componentType], v = J.bufferViews[a.bufferView], src = view(a.bufferView), from = a.byteOffset ?? 0, step = v.byteStride ?? n * K.BYTES_PER_ELEMENT, out = new K(a.count * n); for (let k = 0; k < a.count; k++) out.set(new K(src.buffer.slice(src.byteOffset + from + k * step, src.byteOffset + from + k * step + n * K.BYTES_PER_ELEMENT)), k * n); return out; };
const job = new Map(); // which number does what
for (const m of J.meshes ?? []) for (const p of m.primitives) { job.set(p.indices, 'index'); for (const [k, i] of Object.entries(p.attributes)) job.set(i, k); }
for (const an of J.animations ?? []) for (const c of an.channels) { const s = an.samplers[c.sampler]; job.set(s.input, 'time'); job.set(s.output, c.target.path); }
let worst = {}; const note = (k, d) => { worst[k] = Math.max(worst[k] ?? 0, d); };
const small = (i) => {
  const a = J.accessors[i], what = job.get(i), x = read(i), base = { count: a.count, type: a.type, ...(a.min && (what === 'POSITION' || what === 'time') ? { min: a.min, max: a.max } : {}) };
  if (a.componentType !== 5126) {
    if (what === 'JOINTS_0' && Math.max(...x) < 256) return { ...base, data: Uint8Array.from(x), componentType: 5121, stride: 4 };
    if (what === 'index' && a.componentType === 5125 && x.reduce((m, v) => Math.max(m, v), 0) < 65535) return { ...base, data: Uint16Array.from(x), componentType: 5123 };
    return { ...base, data: x, componentType: a.componentType, ...(a.normalized ? { normalized: true } : {}) };
  }
  if (what === 'NORMAL') { const d = new Int8Array(a.count * 4); for (let k = 0; k < a.count; k++) for (let c = 0; c < 3; c++) { d[k * 4 + c] = Math.round(Math.max(-1, Math.min(1, x[k * 3 + c])) * 127); note(what, Math.abs(d[k * 4 + c] / 127 - x[k * 3 + c])); } return { ...base, data: d, componentType: 5120, normalized: true, stride: 4, quantized: true }; }
  if (what === 'TEXCOORD_0' && x.every((v) => v >= 0 && v <= 1)) { const d = Uint16Array.from(x, (v) => Math.round(v * 65535)); x.forEach((v, k) => note(what, Math.abs(d[k] / 65535 - v))); return { ...base, data: d, componentType: 5123, normalized: true, quantized: true }; }
  if (what === 'COLOR_0' && x.every((v) => v >= 0 && v <= 1)) { const n = N[a.type], d = new Uint8Array(a.count * 4).fill(255); for (let k = 0; k < a.count; k++) for (let c = 0; c < n; c++) { d[k * 4 + c] = Math.round(x[k * n + c] * 255); note(what, Math.abs(d[k * 4 + c] / 255 - x[k * n + c])); } return { ...base, type: 'VEC4', data: d, componentType: 5121, normalized: true }; }
  if (what === 'WEIGHTS_0') { const d = new Uint8Array(x.length); for (let k = 0; k < a.count; k++) { let s = 0, big = 0; for (let c = 0; c < 4; c++) { d[k * 4 + c] = Math.round(x[k * 4 + c] * 255); s += d[k * 4 + c]; if (d[k * 4 + c] > d[k * 4 + big]) big = c; } d[k * 4 + big] += 255 - s; for (let c = 0; c < 4; c++) note(what, Math.abs(d[k * 4 + c] / 255 - x[k * 4 + c])); } return { ...base, data: d, componentType: 5121, normalized: true, stride: 4 }; }
  if (what === 'rotation') { const d = Int16Array.from(x, (v) => Math.round(Math.max(-1, Math.min(1, v)) * 32767)); x.forEach((v, k) => note(what, Math.abs(d[k] / 32767 - v))); return { ...base, data: d, componentType: 5122, normalized: true }; }
  return { ...base, data: x, componentType: 5126 };
};
// ---- written again: each list once, the pictures as they are
const parts = [], views = [], accessors = [], same = new Map(), to = []; let at = 0, quantized = false;
const put = (bytes, extra = {}) => { const pad = (4 - (at % 4)) % 4; if (pad) { parts.push(Buffer.alloc(pad)); at += pad; } parts.push(bytes); views.push({ buffer: 0, byteOffset: at, byteLength: bytes.length, ...extra }); at += bytes.length; return views.length - 1; };
J.accessors.forEach((a, i) => {
  const { data, stride, quantized: q, ...rest } = small(i); if (q) quantized = true; const bytes = Buffer.from(data.buffer, data.byteOffset, data.byteLength), what = job.get(i), mesh = what === 'index' ? 34963 : /^[A-Z]/.test(what ?? '') ? 34962 : 0, key = `${rest.type}/${rest.componentType}/${mesh}/${bytes.toString('base64')}`;
  if (!same.has(key)) { accessors.push({ bufferView: put(bytes, { ...(stride ? { byteStride: stride } : {}), ...(mesh ? { target: mesh } : {}) }), ...rest }); same.set(key, accessors.length - 1); } to[i] = same.get(key);
});
for (const im of J.images ?? []) if (im.bufferView !== undefined) im.bufferView = put(Buffer.from(view(im.bufferView)));
for (const m of J.meshes ?? []) for (const p of m.primitives) { p.indices = to[p.indices]; for (const k of Object.keys(p.attributes)) p.attributes[k] = to[p.attributes[k]]; }
for (const s of J.skins ?? []) if (s.inverseBindMatrices !== undefined) s.inverseBindMatrices = to[s.inverseBindMatrices];
for (const an of J.animations ?? []) for (const s of an.samplers) { s.input = to[s.input]; s.output = to[s.output]; if (s.interpolation === 'LINEAR') delete s.interpolation; }
J.accessors = accessors; J.bufferViews = views; J.buffers = [{ byteLength: at + ((4 - (at % 4)) % 4) }]; if (at % 4) parts.push(Buffer.alloc(4 - (at % 4)));
if (quantized) for (const k of ['extensionsUsed', 'extensionsRequired']) J[k] = [...new Set([...(J[k] ?? []), 'KHR_mesh_quantization'])];
let js = Buffer.from(JSON.stringify(J)); js = Buffer.concat([js, Buffer.alloc((4 - (js.length % 4)) % 4, 32)]); const body = Buffer.concat(parts), head = Buffer.alloc(20), mid = Buffer.alloc(8);
head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(28 + js.length + body.length, 8); head.writeUInt32LE(js.length, 12); head.writeUInt32LE(0x4e4f534a, 16); mid.writeUInt32LE(body.length, 0); mid.writeUInt32LE(0x004e4942, 4);
writeFileSync(OUT, Buffer.concat([head, js, mid, body])); console.log(OUT, Math.round(file.length / 1024), 'KB ->', Math.round((28 + js.length + body.length) / 1024), 'KB; moved at most', Object.entries(worst).map(([k, v]) => `${k} ${v.toExponential(1)}`).join(', '));
