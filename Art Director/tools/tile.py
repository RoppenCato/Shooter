"""Puts pictures side by side on one sheet, to look at a moment-by-moment row at once.
   python tools/tile.py out.jpg columns width a.jpg b.jpg ...      (Virgil, AD, 2026-12-24)"""
import sys
from PIL import Image
out, cols, w, *files = sys.argv[1:]
cols, w = int(cols), int(w)
ims = [Image.open(f).convert('RGB') for f in files]
ims = [i.resize((w, round(i.height * w / i.width)), Image.LANCZOS) for i in ims]
h = max(i.height for i in ims); rows = -(-len(ims) // cols)
s = Image.new('RGB', (cols * w + (cols - 1) * 6, rows * h + (rows - 1) * 6), (17, 17, 17))
for k, i in enumerate(ims): s.paste(i, ((k % cols) * (w + 6), (k // cols) * (h + 6)))
s.save(out, quality=88)
