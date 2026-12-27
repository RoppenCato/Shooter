# The numbered page of the three towns on the cliff and their stills, from work/game/cliff-1..3.png.   python tools/cliff-shots/page.py
from PIL import Image, ImageDraw, ImageFont
K=[('1','The town on stilts','Board houses on tall beams, lit caves in the rock behind. Just after sunrise.'),('2','The town in the rock','Built inside a great hollow, ice over the edge. Night, snow falling, every lamp lit.'),('3','The town on the crag','Wound round a rock of its own, on stone arches. A storm with one hole in it.')]
W=1200; H=675; g=8; cap=92; F=lambda s,b=True: ImageFont.truetype('C:/Windows/Fonts/'+('georgiab.ttf' if b else 'georgia.ttf'),s)
sheet=Image.new('RGB',(W,3*(H+cap)),'#17130f'); d=ImageDraw.Draw(sheet); y=0
for no,name,line in K:
    im=Image.open(f'work/game/cliff-{no}.png').convert('RGB'); im.save(f'out/concepts-cliff/{no}.jpg',quality=82,optimize=True,progressive=True); sheet.paste(im.resize((W,H),Image.LANCZOS),(0,y))
    d.ellipse((18,y+18,118,y+118),fill='#17130f',outline='#f2d9a0',width=4); d.text((68,y+66),no,font=F(66),fill='#f2d9a0',anchor='mm'); d.text((22,y+H+28),name,font=F(34),fill='#f2d9a0',anchor='lm'); d.text((22,y+H+66),line,font=F(25,False),fill='#d8cbb4',anchor='lm'); y+=H+cap
for q in range(80,30,-3):
    sheet.save('out/concepts-cliff/sheet.jpg',quality=q,optimize=True,progressive=True)
    import os
    if os.path.getsize('out/concepts-cliff/sheet.jpg')<298000: break
print(q)
