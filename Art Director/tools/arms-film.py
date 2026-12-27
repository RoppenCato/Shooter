"""The film of the new guns: the frames of stage\\arms-film.html with Hank, SD's sounds laid where the hand is.
    python tools/arms-film.py                     out\\armoury\\armoury.mp4 of all five, and out\\<gun>\\<gun>.mp4 of each
    python tools/arms-film.py heavy,pair,derringer,dynamite,lasso five-more      these guns, and all of them in out\\armoury\\five-more.mp4
    python tools/arms-film.py lasso-down,heavy-down ../outlaws/off-his-feet      fights that are not a gun's own: work\\fx\\<name>.mp4 each, and the whole where you say (from out\\armoury)
Every sound's loudest moment (peak_ms, from Hank, SD's own list) is put on the moment in the picture. Virgil, AD, 2026-12-24."""
import json, os, subprocess, sys, tempfile, concurrent.futures as cf
import numpy as np
FF = r'C:\dev\ffmpeg\bin\ffmpeg.exe'; SOUND = '../Sound Director/out/'; RATE = 48000
GUNS = sys.argv[1].split(',') if len(sys.argv) > 1 else ['rifle', 'shotgun', 'sawnoff', 'longrifle', 'knife']; WHOLE = sys.argv[2] if len(sys.argv) > 2 else 'armoury'
lib, cache = {}, {}
for w in ['wave-1-guns', 'wave-9-bosses', 'wave-2-guns', 'wave-10-weapons']:
    for k, v in json.load(open(f'{SOUND}{w}/game/{w}.json', encoding='utf8'))['sounds'].items(): lib[k] = {**v, 'from': f'{SOUND}{w}/game/'}
def wave(name, SND):
    if name not in cache:
        path = next(p for p in (SND + name, SND + 'sfx/' + name) if os.path.exists(p))
        raw = subprocess.run([FF, '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '1', '-ar', str(RATE), '-'], capture_output=True, check=True).stdout
        cache[name] = np.frombuffer(raw, np.float32)
    return cache[name]
def track(g):
    j = json.load(open(f'work/fx/arms-{g}/sounds.json')); out = np.zeros(int(j['seconds'] * RATE) + RATE * 3, np.float32)
    for s in j['sounds']:
        d = lib[s['name']]; k = int(s['k']) % len(d['files']); w = wave(d['files'][k], d['from']) * d['gain']; pk = d.get('peak_ms', 0); pk = pk[k] if isinstance(pk, list) else pk
        at = int((s['t'] - pk / 1000) * RATE); w = w[max(0, -at):]; at = max(0, at); n = min(len(w), len(out) - at); out[at:at + n] += w[:n]
    return out, int(j['seconds'] * RATE), j['fps']
def write(path, x):
    x = np.tanh(x * 0.8) / np.tanh(0.8 * 1.2); x = np.clip(x, -1, 1); open(path, 'wb').write(x.astype('<f4').tobytes())
film = lambda g: f'out/{g}/{g}.mp4' if os.path.isdir(f'out/{g}') else f'work/fx/{g}.mp4'
os.makedirs('out/armoury', exist_ok=True); tmp = tempfile.mkdtemp()
tracks = {g: track(g) for g in GUNS}; total = sum(tracks[g][1] for g in GUNS); whole = np.zeros(total + RATE * 3, np.float32); at = 0
for g in GUNS: x, n, fps = tracks[g]; whole[at:at + len(x)] += x[:len(whole) - at]; at += n; write(f'{tmp}/{g}.raw', x[:n])
write(f'{tmp}/all.raw', whole[:total])
def one(g):
    subprocess.run([FF, '-y', '-v', 'error', '-framerate', str(tracks[g][2]), '-i', f'work/fx/arms-{g}/%04d.jpg', '-f', 'f32le', '-ar', str(RATE), '-ac', '1', '-i', f'{tmp}/{g}.raw', '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', film(g)], check=True)
with cf.ThreadPoolExecutor(2) as ex: list(ex.map(one, GUNS))
open(f'{tmp}/list.txt', 'w').write(''.join(f"file '{os.path.abspath(film(g))}'\n".replace('\\', '/') for g in GUNS))
subprocess.run([FF, '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', f'{tmp}/list.txt', '-f', 'f32le', '-ar', str(RATE), '-ac', '1', '-i', f'{tmp}/all.raw', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', f'out/armoury/{WHOLE}.mp4'], check=True)
for f in [film(g) for g in GUNS] + [f'out/armoury/{WHOLE}.mp4']: print(f, round(os.path.getsize(f) / 1e6, 1), 'MB')
