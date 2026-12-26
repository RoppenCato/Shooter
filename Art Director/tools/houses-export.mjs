// Writes the houses as the game reads them into out\houses: the plans (houses.json) and the files that draw them. Run after every change:
//   node tools/houses-export.mjs [--try]        --try: also into my own copy of the game (work\houses\game)
// The light (tools\houses-light.mjs) and the painted sheet (stage\houses-paint.html) are written there by their own tools.
import { copyFileSync, mkdirSync, writeFileSync, readdirSync } from 'node:fs';
import { plans } from '../stage/lib/houses/index.js';
mkdirSync('out/houses', { recursive: true });
const p = plans(), text = `{ "plans": {\n${Object.entries(p).map(([id, q]) => `${JSON.stringify(id)}: ${JSON.stringify({ ...q, drawn: true })}`).join(',\n')}\n} }\n`;
writeFileSync('out/houses/houses.json', text);
for (const f of ['houses', 'shell', 'mesh', 'furniture', 'leaves', 'layers', 'sizes', 'wear']) copyFileSync(`stage/lib/houses/${f}.js`, `out/houses/${f}.js`);
console.log((text.length / 1024).toFixed(0), 'KB', Object.values(p).map((q) => q.boxes.length).join(' + '), 'boxes');
if (process.argv.includes('--try')) for (const f of readdirSync('out/houses')) if (/\.(js|json|bin|webp|glb)$/.test(f)) copyFileSync(`out/houses/${f}`, `work/houses/game/assets/models/houses/${f}`);
