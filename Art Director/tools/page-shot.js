// A picture of a page of plain HTML (a menu, a card), as Chrome shows it.   Virgil, AD, 2026-12-27.
//   node tools/page-shot.js "stage/menu/1.html?page=levels" work/menu/1-levels.png [--size 1920x1080] [--wait ms]
const { spawn, spawnSync } = require('child_process'), path = require('path'), fs = require('fs'), os = require('os');
const [url, out] = process.argv.slice(2), opt = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const chrome = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find((p) => p && fs.existsSync(p)), port = 4630 + Math.floor(Math.random() * 60), full = path.resolve(out);
const server = spawn(process.execPath, [path.join(__dirname, 'shot.js'), '--serve'], { env: { ...process.env, STAGE_PORT: String(port) }, stdio: 'ignore' }), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'page-shot-')); fs.mkdirSync(path.dirname(full), { recursive: true });
setTimeout(() => {
  const r = spawnSync(chrome, ['--headless=new', '--hide-scrollbars', '--force-device-scale-factor=1', '--no-first-run', '--user-data-dir=' + dir, '--window-size=' + opt('size', '1920x1080').replace('x', ','), '--virtual-time-budget=' + opt('wait', '4000'), '--screenshot=' + full, `http://localhost:${port}/${url}`], { encoding: 'utf8', timeout: 60000 });
  const said = (r.stderr || '').split('\n').filter((l) => /CONSOLE|Uncaught/.test(l)).join('\n'); if (said) console.log(said); server.kill(); try { fs.rmSync(dir, { recursive: true, force: true }); } catch {} console.log(fs.existsSync(full) ? 'saved ' + out + ' ' + fs.statSync(full).size : 'NO PICTURE ' + (r.stderr || '').slice(-400));
}, 700);
