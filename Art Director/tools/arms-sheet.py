"""Still sheets of the new guns, from the film's frames (stage\\arms-film.html) and the guns alone (stage\\arms.html?gun=..&alone=1; the long guns &d=2.1&z=0.2&tag=far).
    python tools/arms-sheet.py        out\\armoury\\sheet.jpg and out\\<gun>\\<gun>.jpg      Virgil, AD, 2026-12-24."""
from PIL import Image, ImageDraw, ImageFont
import os
f = lambda s: ImageFont.truetype('C:/Windows/Fonts/georgiab.ttf', s)
fr = lambda g, t: Image.open(f'work/fx/arms-{g}/{int(t * 60) + 1:04d}.jpg')
def put(c, im, x, y, w, h, text=None, size=20):
    c.paste(im.resize((w, h), Image.LANCZOS), (x, y))
    if text: d = ImageDraw.Draw(c); L = d.textlength(text, f(size)); d.rectangle([x, y, x + L + 18, y + size + 14], fill=(20, 14, 10)); d.text((x + 9, y + 5), text, font=f(size), fill=(246, 236, 210))
def save(c, path, top=290000):
    q = 90
    while True:
        c.save(path, quality=q, optimize=True)
        if os.path.getsize(path) <= top or q < 45: break
        q -= 4
    print(path, os.path.getsize(path) // 1000, 'KB, quality', q)
G = {'rifle': [(0.55, 'held'), (1.42, 'the shot'), (2.7, 'right click: at the eye'), (3.72, 'the lever'), (5.62, 'a round through the gate')],
     'shotgun': [(0.55, 'held'), (0.82, 'one barrel'), (4.52, 'both barrels'), (2.62, 'the empties'), (3.0, 'two shells')],
     'sawnoff': [(0.5, 'held, one hand'), (0.72, 'one barrel'), (3.42, 'both barrels'), (1.9, 'flicked open'), (2.12, 'two shells')],
     'longrifle': [(0.75, 'held'), (1.28, 'to the eye'), (2.4, 'right click: through the glass'), (2.93, 'the shot'), (4.05, 'one long round')],
     'knife': [(0.6, 'held'), (1.03, 'the slash'), (1.58, 'the backhand'), (2.87, 'right click: thrown'), (2.96, 'in the air')]}
for g, m in G.items():
    c = Image.new('RGB', (1440, 1215), (20, 14, 10)); far = f'work/arms/{g}-alone-far.jpg'; a = Image.open(far if os.path.exists(far) else f'work/arms/{g}-alone.jpg')
    put(c, a.crop((64, 36, 896, 504)), 0, 0, 720, 405, 'alone')
    for i, (t, n) in enumerate(m, 1): put(c, fr(g, t), (i % 2) * 720, (i // 2) * 405, 720, 405, n)
    save(c, f'out/{g}/{g}.jpg')
c = Image.new('RGB', (1600, 1350), (20, 14, 10)); N = {'rifle': 'rifle', 'shotgun': 'shotgun', 'sawnoff': 'sawn-off shotgun', 'longrifle': 'sniper', 'knife': 'knife'}
for i, (g, t) in enumerate([('rifle', .55), ('shotgun', .55), ('sawnoff', .5), ('longrifle', .75), ('longrifle', 2.4), ('knife', .6)]): put(c, fr(g, t), (i % 2) * 800, (i // 2) * 450, 800, 450, 'sniper, right click' if i == 4 else N[g], 26)
save(c, 'out/armoury/sheet.jpg')
