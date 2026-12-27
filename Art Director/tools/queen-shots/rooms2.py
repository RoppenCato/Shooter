# python tools/queen-shots/rooms2.py   the new rooms on one page, each with its name under it; and the reveal, and the corner before and after. For a phone.
from PIL import Image, ImageDraw, ImageFont
import os
R=[('n-ball','The ballroom'),('n-band',"The band's balcony over it"),('n-card','Cards and billiards'),('n-smok','The smoking lounge'),('n-lib','The library'),('n-shut','The shut rooms behind the library'),('g2','The winter garden'),('n-terr','The terrace on its roof'),('n-cour','The court behind the house'),('n-bed','A big bedroom, first floor'),('n-eng','The engine room'),('n-coal','The coal chute: crawl in'),('lo','The loft, under the roof'),('n-look','The lookout, on the roof')]
f=lambda s: ImageFont.truetype('C:/Windows/Fonts/georgiab.ttf',s)
def put(S,name,top,q=78):
    while True:
        S.save(f'out/canyon-queen/{name}.jpg',quality=q,optimize=True)
        if os.path.getsize(f'out/canyon-queen/{name}.jpg')<top or q<36: break
        q-=3
    print(name,q,os.path.getsize(f'out/canyon-queen/{name}.jpg'))
W,H,L,G=800,450,46,12; n=(len(R)+1)//2; S=Image.new('RGB',(W*2+G*3,(H+L+G)*n+G),'#1d2422'); d=ImageDraw.Draw(S)
for i,(p,t) in enumerate(R):
    x=G+(i%2)*(W+G); y=G+(i//2)*(H+L+G); S.paste(Image.open(f'work/game/{p}.png').convert('RGB').resize((W,H),Image.LANCZOS),(x,y)); d.text((x+6,y+H+7),f'{i+1}. {t}',font=f(27),fill='#f0e2c0')
S.save('work/game/rooms-big.jpg',quality=88); put(S.resize((S.width*3//4,S.height*3//4),Image.LANCZOS),'rooms',330000)
if not os.path.exists('work/game/reveal-old.jpg'): Image.open('out/canyon-queen/reveal.jpg').save('work/game/reveal-old.jpg',quality=95)
a=Image.open('work/game/reveal-old.jpg').convert('RGB'); b=Image.open('work/game/n-reveal.png').convert('RGB'); put(b,'reveal',170000,84)
C=Image.new('RGB',(1212,560),'#1d2422'); d=ImageDraw.Draw(C)
for i,(q,box,t) in enumerate([(a,(700,120,980,350),'as you picked it'),(b,(700,170,980,400),'now, with a room in the corner')]): C.paste(q.crop(box).resize((594,488),Image.LANCZOS),(6+i*606,6)); d.text((12+i*606,508),t,font=f(28),fill='#f0e2c0')
put(C,'corner',120000)
