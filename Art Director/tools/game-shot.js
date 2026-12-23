// Photographs the running game from the command line: opens it in a Chrome without a window, runs a few lines in its page
// with tools\game-page.js at hand (as g), and closes. No file of the game is touched. The game's dev server must be up
// (http://localhost:5180). Virgil, AD, 2026-12-23.
//
//   node tools/game-shot.js "await g.things(); await g.shot('bar', [-15.6, 3.5, 90, -6])" [--level bitter-wells] [--size 1920x1080]
//
// The pictures land in work\game\. What the lines return is printed.
const { spawn } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path'), net = require('net');
const args = process.argv.slice(2), opt = (n, d) => (args.includes('--' + n) ? args[args.indexOf('--' + n) + 1] : d);
const code = args[0], level = opt('level', 'bitter-wells'), size = opt('size', '1280x720').split('x'), wait = Number(opt('wait', 60));
const free = () => new Promise((ok) => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => ok(p)); }); });
const nap = (ms) => new Promise((ok) => setTimeout(ok, ms));

(async () => {
  const port = await free(), stage = await free(), profile = fs.mkdtempSync(path.join(os.tmpdir(), 'game-chrome-'));
  const server = spawn(process.execPath, [path.join(__dirname, 'shot.js'), '--serve'], { env: { ...process.env, STAGE_PORT: String(stage) }, stdio: 'ignore' });
  const chrome = spawn(process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--user-data-dir=' + profile, '--no-first-run', '--mute-audio', '--hide-scrollbars', `--window-size=${size.join(',')}`, '--ignore-gpu-blocklist', '--enable-webgl', '--use-angle=d3d11', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--remote-debugging-port=' + port, `http://localhost:5180/?mute=1&drive=1&level=${level}`], { stdio: 'ignore' });
  let out = 1;
  try {
    let page = null;
    for (let i = 0; i < 60 && !page; i++) { await nap(200); try { page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page' && t.url.includes('5180')); } catch (e) { /* not up yet */ } }
    if (!page) throw new Error('Chrome did not open the game');
    const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
    let n = 0; const waiting = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (waiting.has(d.id)) { waiting.get(d.id)(d); waiting.delete(d.id); } };
    const send = (method, params = {}) => new Promise((ok) => { waiting.set(++n, ok); ws.send(JSON.stringify({ id: n, method, params })); });
    await send('Emulation.setDeviceMetricsOverride', { width: +size[0], height: +size[1], deviceScaleFactor: 1, mobile: false });
    const expression = `(async () => { for (let i = 0; i < 100 && !window.dev?.view?.scene; i++) await new Promise((ok) => setTimeout(ok, 100)); await new Promise((ok) => setTimeout(ok, 1200)); const g = await import('http://localhost:${stage}/tools/game-page.js'); return await (async () => { ${code} })(); })()`;
    const r = await Promise.race([send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }), nap(wait * 1000).then(() => ({ late: true }))]);
    if (r.late) throw new Error(`nothing after ${wait} seconds`);
    if (!r.result) throw new Error('the page was loaded again while it was working (the game was just changed): run it once more');
    if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description ?? r.result.exceptionDetails.text);
    if (r.result.result.value !== undefined) console.log(typeof r.result.result.value === 'string' ? r.result.result.value : JSON.stringify(r.result.result.value));
    out = 0;
  } catch (e) { console.error(String(e.message ?? e)); }
  chrome.kill(); server.kill(); await nap(500); try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) { /* Chrome may still hold it */ }
  process.exit(out);
})();
