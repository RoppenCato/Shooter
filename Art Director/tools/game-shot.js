// Photographs the running game from the command line: opens it in a Chrome without a window, runs a few lines in its page
// with tools\game-page.js at hand (as g), and closes. No file of the game is touched. The game's dev server must be up
// (http://localhost:5180). Virgil, AD, 2026-12-23.
//
//   node tools/game-shot.js "await g.things(); await g.shot('bar', [-15.6, 3.5, 90, -6])" [--level bitter-wells] [--size 1920x1080]
//   --port 5199: a game served on another port
//   --q low: the game's picture setting (low, medium, high)     --soft: drawn without the graphics card, as a weak laptop does it (slow: for measuring)
//   --men: with the outlaws of out\outlaws in place of the game's own figures.js, and the paint of out\effects, only in this page
//   await pic('name') in the lines: the whole page, the menus and the slips over the picture too, into work\game\name.jpg
//   --try: with the guns as they lie in out\ (their .glb files), in place of the ones the game has
//
// The pictures land in work\game\. What the lines return is printed.
const { spawn } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path'), net = require('net');
const args = process.argv.slice(2), opt = (n, d) => (args.includes('--' + n) ? args[args.indexOf('--' + n) + 1] : d);
const code = args[0], level = opt('level', 'bitter-wells'), size = opt('size', '1280x720').split('x'), wait = Number(opt('wait', 60)), PORT = opt('port', '5180');
const free = () => new Promise((ok) => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => ok(p)); }); });
const nap = (ms) => new Promise((ok) => setTimeout(ok, ms));

(async () => {
  const port = await free(), stage = await free(), profile = fs.mkdtempSync(path.join(os.tmpdir(), 'game-chrome-'));
  const server = spawn(process.execPath, [path.join(__dirname, 'shot.js'), '--serve'], { env: { ...process.env, STAGE_PORT: String(stage) }, stdio: 'ignore' });
  const chrome = spawn(process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--user-data-dir=' + profile, '--no-first-run', '--mute-audio', '--hide-scrollbars', `--window-size=${size.join(',')}`, '--ignore-gpu-blocklist', '--enable-webgl', args.includes('--soft') ? '--use-angle=swiftshader' : '--use-angle=d3d11', ...(args.includes('--soft') ? ['--enable-unsafe-swiftshader'] : []), '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--remote-debugging-port=' + port, `http://localhost:${PORT}/?mute=1&drive=1&level=${level}${opt('q', '') && '&q=' + opt('q', '')}`], { stdio: 'ignore' });
  let out = 1;
  try {
    let page = null;
    for (let i = 0; i < 60 && !page; i++) { await nap(200); try { page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page' && t.url.includes(PORT)); } catch (e) { /* not up yet */ } }
    if (!page) throw new Error('Chrome did not open the game');
    const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
    let n = 0; const waiting = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (waiting.has(d.id)) { waiting.get(d.id)(d); waiting.delete(d.id); } };
    const send = (method, params = {}) => new Promise((ok) => { waiting.set(++n, ok); ws.send(JSON.stringify({ id: n, method, params })); });
    if (args.includes('--men')) { // out\outlaws laid over the game's figures.js as the page asks for it
      const own = path.join(__dirname, '..', 'out', 'outlaws'), before = ws.onmessage, game = await (await fetch(`http://localhost:${PORT}/src/view/view.js`)).text(), three = /from "([^"]*\/deps\/three\.js[^"]*)"/.exec(game)[1], loader = /from "([^"]*GLTFLoader[^"]*)"/.exec(await (await fetch(`http://localhost:${PORT}/src/view/arms.js`)).text())[1], given = new Set();
      ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.method !== 'Fetch.requestPaused') return before(m);
        const name = path.basename(new URL(d.params.request.url).pathname), file = name === 'thrownpaint.js' ? path.join(own, '..', 'effects', name) : path.join(own, name), requestId = d.params.requestId; if (!fs.existsSync(file)) return send('Fetch.continueRequest', { requestId }); given.add(name);
        const js = name.endsWith('.js'), body = js ? Buffer.from(fs.readFileSync(file, 'utf8').replaceAll("'three/addons/loaders/GLTFLoader.js'", `'${loader}'`).replaceAll("from 'three'", `from '${three}'`)) : fs.readFileSync(file);
        send('Fetch.fulfillRequest', { requestId, responseCode: 200, responseHeaders: [{ name: 'Content-Type', value: js ? 'text/javascript' : 'model/gltf-binary' }], body: body.toString('base64') }); };
      await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true }); await send('Fetch.enable', { patterns: ['figures', 'outlaws', 'gang-rig', 'gang-motion', 'gang-dress', 'gang-frame', 'gang-lie', 'thrownpaint','gang-down','gang-acts','gang-things'].map((n) => ({ urlPattern: `*/${n}*`, requestStage: 'Request' })) });
      await send('Page.enable'); await send('Page.reload', { ignoreCache: true }); await nap(1500); process.on('exit', () => console.log('laid over the game:', [...given].join(', ') || 'NOTHING'));
    }
    if (args.includes('--try')) { // the guns' files from out\ in place of the game's own, only in this page
      const given = new Set(), before = ws.onmessage;
      ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.method !== 'Fetch.requestPaused') return before(m);
        const id = path.basename(new URL(d.params.request.url).pathname, '.glb'), own = path.join(__dirname, '..', 'out', id, id + '.glb'), requestId = d.params.requestId;
        if (/[?&]import/.test(d.params.request.url) || !fs.existsSync(own)) return send('Fetch.continueRequest', { requestId }); given.add(id);
        send('Fetch.fulfillRequest', { requestId, responseCode: 200, responseHeaders: [{ name: 'Content-Type', value: 'model/gltf-binary' }], body: fs.readFileSync(own).toString('base64') }); };
      await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true }); await send('Fetch.enable', { patterns: [{ urlPattern: '*.glb*', requestStage: 'Request' }] });
      await send('Page.enable'); await send('Page.reload', { ignoreCache: true }); await nap(1500);
      process.on('exit', () => console.log('tried from out:', [...given].join(', ') || 'NOTHING'));
    }
    await send('Emulation.setDeviceMetricsOverride', { width: +size[0], height: +size[1], deviceScaleFactor: 1, mobile: false });
    { const before = ws.onmessage; await send('Runtime.enable'); await send('Runtime.addBinding', { name: '__pic' }); // await pic('name'): the whole page with its menus and slips, as it is seen, into work\\game\\name.jpg
      ws.onmessage = async (m) => { const d = JSON.parse(m.data); if (d.method !== 'Runtime.bindingCalled') return before(m); const file = path.join(__dirname, '..', 'work', 'game', d.params.payload + '.jpg'), r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 90 }); fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, Buffer.from(r.result.data, 'base64')); send('Runtime.evaluate', { expression: 'window.__seen()' }); }; }
    const expression = `(async () => { const pic = (n) => new Promise((ok) => { window.__seen = ok; setTimeout(() => window.__pic(n), 120); }); for (let i = 0; i < 100 && !window.dev?.view?.scene; i++) await new Promise((ok) => setTimeout(ok, 100)); await new Promise((ok) => setTimeout(ok, 1200)); const g = await import('http://localhost:${stage}/tools/game-page.js'); return await (async () => { ${code} })(); })()`;
    // the page must be the game's own before anything is asked of it: Chrome shows the address a moment before it opens
    for (let i = 0; i < 80; i++) { const at = await send('Runtime.evaluate', { expression: "location.port + document.readyState", returnByValue: true }); if (String(at.result?.result?.value).startsWith(PORT) && !String(at.result.result.value).endsWith('loading')) break; await nap(100); }
    const r = await Promise.race([send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }), nap(wait * 1000).then(() => ({ late: true }))]);
    if (r.late) throw new Error(`nothing after ${wait} seconds`);
    if (!r.result) throw new Error('the page was loaded again while it was working (the game was just changed): run it once more ' + JSON.stringify(r.error ?? r).slice(0, 300));
    if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description ?? r.result.exceptionDetails.text);
    if (r.result.result.value !== undefined) console.log(typeof r.result.result.value === 'string' ? r.result.result.value : JSON.stringify(r.result.result.value));
    out = 0;
  } catch (e) { console.error(String(e.message ?? e)); }
  chrome.kill(); server.kill(); await nap(500); try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) { /* Chrome may still hold it */ }
  process.exit(out);
})();
