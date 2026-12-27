// The studio's camera: opens a page of the stage in Chrome without a window, lets the page save its own pictures,
// and closes. The page draws with three.js, the game's own engine, so a picture here is what the game can show.
//
//   node tools/shot.js "stage/street.html?time=golden&hand=1"      the page saves what it likes under work\ or out\
//   node tools/shot.js "stage/street.html" --wait 60                seconds to wait before giving up (default 90)
//   node tools/shot.js --serve                                      only the server, to open a page in a browser:
//                                                                   http://localhost:4610/stage/street.html
//
// What the server gives a page:
//   /...            the studio folder (C:\dev\Shooter\Art Director), read only
//   /three/...      three.js from the game's node_modules (the same version the game runs)
//   /game/...       the game's src\ folder, read only (the levels and the look as data)
//   POST /save?file=work/x/y.png   the body is written to that file; only under work\, out\ or stage\assets\
//   POST /log       a line for this terminal (the page's errors come here)
//   POST /done      the page is finished; Chrome is closed
//
// Chrome is found under Program Files (or CHROME in the environment). Nothing is installed. Virgil, AD, 2026-12-22.

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');

const STUDIO = path.resolve(__dirname, '..');
const GAME = path.resolve(STUDIO, '..', 'Game Developer');
const PORT = Number(process.env.STAGE_PORT || 4610);
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
  '.glb': 'model/gltf-binary', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.wasm': 'application/wasm',
};

function inside(root, rel) {
  const full = path.resolve(root, '.' + path.sep + rel);
  return full === root || full.startsWith(root + path.sep) ? full : null;
}

function serve(onDone, port = PORT) {
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const p = decodeURIComponent(url.pathname);
    if (req.method === 'POST') {
      const chunks = [];
      req.on('data', (c) => chunks.push(c));
      req.on('end', () => {
        const body = Buffer.concat(chunks);
        if (p === '/save') {
          const rel = (url.searchParams.get('file') || '').replace(/\\/g, '/');
          const full = inside(STUDIO, rel);
          if (!full || !/^(work|out|stage\/assets)\//.test(rel)) { res.writeHead(403); res.end('only under work/, out/ or stage/assets/'); return; }
          fs.mkdirSync(path.dirname(full), { recursive: true });
          fs.writeFileSync(full, body);
          console.log('saved', rel, body.length, 'bytes');
          res.writeHead(200); res.end('ok');
        } else if (p === '/log') {
          const said = body.toString('utf8');
          console.log('[page]', said);
          res.writeHead(200); res.end('ok');
          if (onDone && /^(ERROR Uncaught|REJECTED)/.test(said)) setTimeout(() => onDone('broken'), 1500); // a page that broke will never say it is done
        } else if (p === '/done') {
          res.writeHead(200); res.end('ok');
          if (onDone) onDone();
        } else { res.writeHead(404); res.end(); }
      });
      return;
    }
    let full = null;
    if (p.startsWith('/three/')) full = inside(path.join(GAME, 'node_modules', 'three'), p.slice(7));
    else if (p.startsWith('/game/')) full = inside(path.join(GAME, 'src'), p.slice(6));
    else if (p.startsWith('/assets/')) full = inside(path.join(GAME, 'assets'), p.slice(8)); // the game's code reads some of its files from there
    else full = inside(STUDIO, p.slice(1));
    if (!full || !fs.existsSync(full) || fs.statSync(full).isDirectory()) { if (/\.(js|json)$/.test(p)) console.log('[missing]', p); res.writeHead(404); res.end('not found: ' + p); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(full).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': '*' });
    fs.createReadStream(full).pipe(res);
  });
  return new Promise((ok, fail) => { server.on('error', fail); server.listen(port, '127.0.0.1', () => ok(server)); });
}

function findChrome() {
  const places = [
    process.env.CHROME,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  ].filter(Boolean);
  return places.find((f) => fs.existsSync(f));
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes('--serve')) {
    await serve(null);
    console.log('the stage is at http://localhost:' + PORT + '/stage/');
    return;
  }
  const page = args.find((a) => !a.startsWith('--'));
  if (!page) { console.log('node tools/shot.js "stage/page.html?query" [--wait seconds]'); process.exit(1); }
  const wait = args.includes('--wait') ? Number(args[args.indexOf('--wait') + 1]) : 90;
  const chrome = findChrome();
  if (!chrome) { console.error('no Chrome or Edge found; set CHROME'); process.exit(1); }

  let finish;
  const done = new Promise((ok) => { finish = ok; });
  const server = await serve((how) => finish(how ?? 'done'), 0); // any free port, so several shots can run at once
  const port = server.address().port;
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'stage-chrome-'));
  const child = spawn(chrome, [
    '--headless=new', '--user-data-dir=' + profile, '--no-first-run', '--no-default-browser-check', '--mute-audio',
    '--hide-scrollbars', '--window-size=1920,1080', '--ignore-gpu-blocklist', '--enable-webgl', '--use-angle=d3d11',
    '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-extensions',
    'http://localhost:' + port + '/' + page.replace(/^\//, ''),
  ], { stdio: 'ignore' });
  const timer = setTimeout(() => finish('timeout'), wait * 1000);
  const how = await done;
  clearTimeout(timer);
  child.kill();
  server.close();
  setTimeout(() => { try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) { /* Chrome may still hold it */ } }, 800);
  if (how === 'timeout') { console.error('gave up after', wait, 'seconds: the page never said it was done'); process.exitCode = 2; }
  if (how === 'broken') { console.error('stopped: the page broke (see above)'); process.exitCode = 3; }
  setTimeout(() => process.exit(), 1200);
}

main().catch((e) => { console.error(e); process.exit(1); });
