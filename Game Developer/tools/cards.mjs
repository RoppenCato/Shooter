// The little pictures of the weapons for the page where they are chosen and the bar in play (assets/menu/weapons/<id>.webp).
//   1. node tools/cards.mjs          takes the pictures in (only from this computer), and ends by itself after ten minutes
//   2. in the browser pane, on the game's page: await (await import('/tools/cards-page.js')).all()
// To be run again when a weapon gets a new shape.

import http from 'node:http';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const out = fileURLToPath(new URL('../assets/menu/weapons/', import.meta.url));
mkdirSync(out, { recursive: true });
http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const id = /^\/([a-z]{2,20})$/.exec(req.url)?.[1];
  if (req.method !== 'POST' || !id) return void res.writeHead(404).end();
  const parts = [];
  req.on('data', (d) => parts.push(d));
  req.on('end', () => {
    const data = Buffer.from(Buffer.concat(parts).toString().replace(/^data:image\/webp;base64,/, ''), 'base64');
    if (data.subarray(0, 4).toString() !== 'RIFF' || data.length > 60000) return void res.writeHead(400).end();
    writeFileSync(`${out}${id}.webp`, data);
    console.log(id, data.length);
    res.end('ok');
  });
}).listen(5199, '127.0.0.1', () => console.log(`taking pictures into ${out}`));
setTimeout(() => process.exit(0), 600000);
