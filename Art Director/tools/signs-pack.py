# The painted sheet of the signs, made small for the game:  python tools/signs-pack.py     (after stage/signs.html?view=atlas)
#   work/signs/atlas.png -> out/signs/signs.webp. Points with no paint take the colour beside them, so an edge never shows black.
# Virgil, AD, 2026-12-24.
from PIL import Image, ImageFilter
import numpy as np, os
im = Image.open('work/signs/atlas.png').convert('RGBA'); a = np.array(im); al = a[..., 3:4].astype(float) / 255; rgb = a[..., :3].astype(float)
fill = np.zeros_like(rgb); have = np.zeros(al.shape)
for r in (2, 6, 18):
    f = lambda v: np.array(Image.fromarray(np.clip(v, 0, 255).astype('uint8')).filter(ImageFilter.BoxBlur(r))).astype(float)
    w = f(np.repeat(al * 255, 3, 2)); c = f(rgb * al); ok = (w[..., :1] > 2) & (have == 0); fill = np.where(ok, c / np.maximum(w, 1) * 255, fill); have = np.where(ok, 1, have)
out = np.where(al > 0.5, rgb, np.clip(fill, 0, 255)); os.makedirs('out/signs', exist_ok=True)
Image.fromarray(np.dstack([out, a[..., 3:4]]).astype('uint8'), 'RGBA').save('out/signs/signs.webp', quality=72, method=6, exact=True, alpha_quality=80); print('signs.webp', os.path.getsize('out/signs/signs.webp') // 1024, 'KB')
