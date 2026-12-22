"""Measure the colours of a picture: its main colours with their share, and the colour of a named box.

Rule 11 of docs/rules.md: when Robin loves a thing, measure why. Used on his reference board (work/board/, never in
git) and on our own stills, so the two can be compared number by number.

  python tools/measure.py picture.png                 the 12 main colours, most first, and a swatch beside the picture
  python tools/measure.py picture.png --k 8           fewer colours
  python tools/measure.py picture.png --box 0,0,1,0.2 the mean and the 3 main colours of a box (x0,y0,x1,y1 as 0..1)

Needs Python with PIL and numpy. Virgil, AD, 2026-12-22.
"""
import sys
import colorsys
import numpy as np
from PIL import Image, ImageDraw


def hexof(c):
    return '#%02x%02x%02x' % tuple(int(round(v)) for v in c)


def describe(c):
    h, l, s = colorsys.rgb_to_hls(c[0] / 255, c[1] / 255, c[2] / 255)
    return 'hue %3d  sat %3d  light %3d' % (round(h * 360), round(s * 100), round(l * 100))


def kmeans(px, k, rounds=14, seed=3):
    rng = np.random.default_rng(seed)
    centres = px[rng.choice(len(px), k, replace=False)].astype(np.float64)
    for _ in range(rounds):
        d = ((px[:, None, :] - centres[None, :, :]) ** 2).sum(axis=2)
        lab = d.argmin(axis=1)
        for i in range(k):
            m = px[lab == i]
            if len(m):
                centres[i] = m.mean(axis=0)
    counts = np.bincount(lab, minlength=k)
    order = counts.argsort()[::-1]
    return centres[order], counts[order] / len(px)


def main():
    args = sys.argv[1:]
    if not args:
        print(__doc__)
        return
    path = args[0]
    k = int(args[args.index('--k') + 1]) if '--k' in args else 12
    im = Image.open(path).convert('RGB')
    if '--box' in args:
        x0, y0, x1, y1 = [float(v) for v in args[args.index('--box') + 1].split(',')]
        w, h = im.size
        im = im.crop((int(x0 * w), int(y0 * h), int(x1 * w), int(y1 * h)))
        k = 3
    small = im.copy()
    small.thumbnail((160, 160))
    px = np.asarray(small, dtype=np.float64).reshape(-1, 3)
    centres, share = kmeans(px, k)
    print(path, im.size, 'mean', hexof(px.mean(axis=0)))
    for c, s in zip(centres, share):
        print('  %s  %4.1f%%  %s' % (hexof(c), s * 100, describe(c)))
    if '--box' not in args:
        sw = Image.new('RGB', (k * 60, 60))
        d = ImageDraw.Draw(sw)
        for i, c in enumerate(centres):
            d.rectangle([i * 60, 0, i * 60 + 59, 59], fill=tuple(int(v) for v in c))
        out = path.rsplit('.', 1)[0] + '_swatch.png'
        sw.save(out)
        print('  swatch:', out)


if __name__ == '__main__':
    main()
