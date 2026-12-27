// Paints the menu's boards: opens boards.html in a Chrome without a window, which draws them with Virgil, AD's sign shop
// (shop.js here is a copy from his studio) and sends each one back as a file into assets/menu/signs.
//
//   node tools/boards/paint.mjs            all of them
//   node tools/boards/paint.mjs plank      only those whose name begins with this
//
// It stops only the Chrome it started. Wade, GD, 2026-12-27 (the way of working is Virgil, AD's tools/shot.js).

import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const GAME = resolve(fileURLToPath(import.meta.url), '../../..');
const OUT = join(GAME, 'assets', 'menu', 'signs');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.webp': 'image/webp', '.ttf': 'font/ttf' };
const chrome = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find((f) => f && existsSync(f));
if (!chrome) throw new Error('no Chrome or Edge found; set CHROME');
mkdirSync(OUT, { recursive: true });

let finish;
const done = new Promise((ok) => (finish = ok));
const server = createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (req.method === 'POST') {
    const parts = [];
    req.on('data', (c) => parts.push(c));
    req.on('end', () => {
      const body = Buffer.concat(parts);
      const name = url.searchParams.get('name') ?? '';
      if (url.pathname === '/save' && /^[a-z0-9-]+$/.test(name)) {
        writeFileSync(join(OUT, `${name}.webp`), body);
        console.log(`${name.padEnd(12)} ${url.searchParams.get('size').padEnd(12)} ${(body.length / 1024).toFixed(1)} KB`);
      } else if (url.pathname === '/log') console.log('[page]', body.toString('utf8'));
      else if (url.pathname === '/done') finish(body.toString('utf8'));
      res.end('ok');
    });
    return;
  }
  const full = resolve(GAME, `.${decodeURIComponent(url.pathname)}`);
  if (!full.startsWith(GAME + sep) || !existsSync(full) || statSync(full).isDirectory()) return void res.writeHead(404).end();
  res.writeHead(200, { 'Content-Type': TYPES[extname(full)] ?? 'application/octet-stream' });
  createReadStream(full).pipe(res);
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const profile = mkdtempSync(join(tmpdir(), 'boards-chrome-'));
const child = spawn(chrome, ['--headless=new', `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--mute-audio', `http://127.0.0.1:${server.address().port}/tools/boards/boards.html?only=${process.argv[2] ?? ''}`], { stdio: 'ignore' });
const timer = setTimeout(() => finish('gave up after 120 seconds'), 120000);
const said = await done;
clearTimeout(timer);
child.kill();
server.close();
if (said) {
  console.error(said);
  process.exitCode = 1;
}
setTimeout(() => {
  try {
    rmSync(profile, { recursive: true, force: true });
  } catch {
    // Chrome may still hold it
  }
  process.exit();
}, 900);
