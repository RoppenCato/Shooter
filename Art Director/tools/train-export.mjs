// Writes the train's rooms as the game reads them into out\train-rooms (it goes to the game's assets\models\train), and the painter's files
// they share with the houses (assets\models\houses).      node tools/train-export.mjs [--try]      --try: also into my own copy of the game
import { copyFileSync, mkdirSync, existsSync } from 'node:fs';
const T = ['inside', 'rooms', 'plans'], H = ['houses', 'furniture', 'leaves', 'mesh', 'sizes', 'shell', 'layers', 'wear'], game = 'work/houses/game/assets/models';
mkdirSync('out/train-rooms/houses', { recursive: true });
for (const f of T) copyFileSync(`stage/lib/train/${f}.js`, `out/train-rooms/${f}.js`);
for (const f of H) for (const d of ['out/train-rooms/houses', 'out/houses']) copyFileSync(`stage/lib/houses/${f}.js`, `${d}/${f}.js`);
if (process.argv.includes('--try')) { mkdirSync(`${game}/train`, { recursive: true }); for (const f of [...T.map((n) => `${n}.js`), 'light.bin']) if (existsSync(`out/train-rooms/${f}`)) copyFileSync(`out/train-rooms/${f}`, `${game}/train/${f}`); for (const f of H) copyFileSync(`stage/lib/houses/${f}.js`, `${game}/houses/${f}.js`); }
console.log('written');
