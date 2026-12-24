"""The view through the buffalo rifle's telescope: a square picture with a clear round hole, laid over the game's own view.
    python tools/scope.py        out/longrifle/scope.png
Drawn twice as large and made smaller, so the edges are smooth. Virgil, AD, 2026-12-24."""
from PIL import Image, ImageDraw, ImageFilter
import numpy as np, sys
N, S = 1080, 2160; GLASS = 0.86; R = S * GLASS / 2; C = S / 2
y, x = np.mgrid[0:S, 0:S]; dx, dy = x - C + .5, y - C + .5; r = np.hypot(dx, dy); a = np.arctan2(dy, dx)
rgb = np.zeros((S, S, 3), float); al = np.zeros((S, S), float)
def ring(r0, r1, c, alpha=255):
    m = (r >= r0) & (r < r1); rgb[m] = c; al[m] = alpha
ring(0, R, (18, 14, 20), 0)
# the shade the tube throws on the glass: two flat steps, a little off the middle, as when the eye is not quite behind it
off = np.hypot(dx + R * .02, dy + R * .035)
for f, k in ((.90, 34), (.945, 82), (.978, 150)):
    m = (off >= R * f) & (r < R); al[m] = k
ring(R, S, (13, 11, 16))
# the brass ring inside, in flat steps: lit from the upper right as the gun is, plum in the shade
lit = np.cos(a + np.pi * .27); r0, r1 = R, R * 1.045
for lo, c in ((-2, (44, 28, 26)), (-.25, (84, 58, 36)), (.35, (140, 104, 56)), (.80, (206, 168, 98))):
    m = (r >= r0) & (r < r1) & (lit > lo); rgb[m] = c
m = (r >= R * 1.018) & (r < R * 1.024); rgb[m] = rgb[m] * .45
m = (r >= r1) & (r < R * 1.10); rgb[m] = (24, 19, 23)
im = Image.fromarray(np.dstack([rgb, al]).astype('uint8'), 'RGBA')
# the wires: a fine cross, thick towards the rim, and three marks under the middle for the drop
W = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(W); ink = (16, 12, 18, 255)
def bar(x0, y0, x1, y1): d.rectangle([C + x0, C + y0, C + x1, C + y1], fill=ink)
t, T, g, far = 1.6, 7, R * .012, R * .34
for s in (-1, 1):
    bar(*sorted((s * g, s * R * .99))[:1], -t, sorted((s * g, s * R * .99))[1], t); bar(-t, sorted((s * g, s * R * .99))[0], t, sorted((s * g, s * R * .99))[1])
    a0, a1 = sorted((s * far, s * R * .99)); bar(a0, -T, a1, T)
    if s > 0: bar(-T, a0, T, a1)
    p = C + s * far; d.polygon([(p, C - T), (p, C + T), (p - s * R * .05, C)], fill=ink)
d.polygon([(C - T, C + far), (C + T, C + far), (C, C + far - R * .05)], fill=ink)
for i, w in ((1, .040), (2, .030), (3, .020)): bar(-R * w, i * R * .085 - t, R * w, i * R * .085 + t)
hole = Image.fromarray(((r < R) * 255).astype('uint8')); im.paste(W, (0, 0), Image.composite(W.split()[3], Image.new('L', (S, S), 0), hole))
out = im.resize((N, N), Image.LANCZOS); path = sys.argv[1] if len(sys.argv) > 1 else 'out/longrifle/scope.png'; out.save(path, optimize=True)
import os; print(path, os.path.getsize(path), 'bytes; the glass takes', GLASS, 'of the height')
