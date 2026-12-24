"""A film of older gun files against the new ones: before on top, now below, each reload at its real speed and then
at half speed.   python tools/before-after.py work/before-arm out/armoury/arm-before-after.mp4 [gun gun ...]
The older .glb and .json lie in the first folder. --cut: only put the film together from the frames that are there. Two pages at a time. Virgil, AD, 2026-12-24."""
import glob, os, shutil, subprocess, sys, concurrent.futures as cf
FF = r'C:\dev\ffmpeg\bin\ffmpeg.exe'; old, dest = sys.argv[1:3]; cut_only = '--cut' in sys.argv; GUNS = [a for a in sys.argv[3:] if a != '--cut'] or ['six-shooter', 'rifle', 'shotgun', 'sawnoff', 'longrifle']
def shoot(job):
    g, tag, f = job; shutil.rmtree(f'work/fx/ba-{g}-{tag}', ignore_errors=True)
    r = subprocess.run(['node', 'tools/shot.js', f'stage/arms-before-after.html?gun={g}&tag={tag}&file=/{f}', '--wait', '300'], capture_output=True, text=True, encoding='utf8'); print(r.stdout.strip().split('\n')[-1], flush=True)
with cf.ThreadPoolExecutor(2) as ex: cut_only or list(ex.map(shoot, [(g, t, f) for g in GUNS for t, f in (('before', f'{old}/{g}.glb'), ('now', f'out/{g}/{g}.glb'))]))
inputs, chains, k = [], [], 0
for g in GUNS:
    a, b = (len(glob.glob(f'work/fx/ba-{g}-{t}/*.jpg')) for t in ('before', 'now')); assert a == b and a, (g, a, b)
    for speed in (1, 2):
        inputs += ['-framerate', str(60 // speed), '-i', f'work/fx/ba-{g}-before/%04d.jpg', '-framerate', str(60 // speed), '-i', f'work/fx/ba-{g}-now/%04d.jpg']
        chains.append(f'[{2 * k}][{2 * k + 1}]vstack,fps=60,setsar=1[v{k}]'); k += 1
cut = ';'.join(chains) + ';' + ''.join(f'[v{i}]' for i in range(k)) + f'concat=n={k}[v]'
subprocess.run([FF, '-v', 'error', '-y', *inputs, '-filter_complex', cut, '-map', '[v]', '-c:v', 'libx264', '-crf', '23', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', dest], check=True); print(dest, os.path.getsize(dest))
