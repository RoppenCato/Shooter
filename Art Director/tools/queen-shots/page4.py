# the page of number 4: the reveal, then the hall three ways and the front near by
from PIL import Image, ImageDraw, ImageFont
g=8; W=1440; w=(W-g)//2; h=round(w*9/16); cap=84; F=lambda s,b=True: ImageFont.truetype('C:/Windows/Fonts/'+('georgiab.ttf' if b else 'georgia.ttf'),s)
I={n:Image.open(f'work/game/f-mansion-{i}.png').convert('RGB') for i,n in [('1','reveal'),('2','lobby'),('3','canyon'),('4','front'),('5','hall'),('6','stairs')]}
for n,im in I.items(): im.save(f'out/concepts-queen/4-{n}.jpg',quality=84,optimize=True,progressive=True)
s=Image.new('RGB',(W,810+cap+2*(h+g)),'#17130f'); d=ImageDraw.Draw(s); s.paste(I['reveal'].resize((W,810),Image.LANCZOS),(0,0)); d.ellipse((22,22,126,126),fill='#17130f',outline='#f2d9a0',width=4); d.text((74,73),'4',font=F(68),fill='#f2d9a0',anchor='mm')
d.text((20,810+42),'The old mansion',font=F(38),fill='#f2d9a0',anchor='lm'); d.text((400,810+44),'Brown brick below, old boards above. No two corners alike. Lamps lit.',font=F(27,False),fill='#d8cbb4',anchor='lm')
for i,n in enumerate(['lobby','hall','stairs','front']): s.paste(I[n].resize((w,h),Image.LANCZOS),((i%2)*(w+g),810+cap+(i//2)*(h+g)))
for q in range(76,30,-3):
    s.save('out/concepts-queen/sheet-4.jpg',quality=q,optimize=True,progressive=True)
    import os
    if os.path.getsize('out/concepts-queen/sheet-4.jpg')<300000: break
print(q)
