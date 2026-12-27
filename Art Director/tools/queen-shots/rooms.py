# python tools/queen-shots/rooms.py   the rooms on one page, each with its name under it; made for a phone (two across)
from PIL import Image, ImageDraw, ImageFont
import os
R=[('p-hall','The lobby'),('p-din','The restaurant'),('q-kit','The kitchen'),('q-sal','The saloon and its bar'),('p-off','The office (one bookcase is a door)'),('p-su2',"The colonel's rooms, top floor"),('p-g1','A good bedroom, first floor'),('p-g3','A poor bedroom, second floor'),('p-h2','An upstairs hallway'),('p-bal','The balcony outside'),('q-win','The wine cellar'),('sto','The storage'),('p-eng','The engine room (the boiler)'),('q-vau','The vault, behind bars')]
W,H,L,G=800,450,46,12; n=(len(R)+1)//2; S=Image.new('RGB',(W*2+G*3,(H+L+G)*n+G),'#1d2422'); d=ImageDraw.Draw(S); f=ImageFont.truetype('C:/Windows/Fonts/georgiab.ttf',27)
for i,(p,t) in enumerate(R):
    x=G+(i%2)*(W+G); y=G+(i//2)*(H+L+G); S.paste(Image.open(f'work/game/{p}.png').convert('RGB').resize((W,H),Image.LANCZOS),(x,y)); d.text((x+6,y+H+7),f'{i+1}. {t}',font=f,fill='#f0e2c0')
S.save('work/game/rooms-big.jpg',quality=88); q=70; s=S.resize((S.width*3//4,S.height*3//4),Image.LANCZOS)
while True:
    s.save('out/canyon-queen/rooms.jpg',quality=q,optimize=True)
    if os.path.getsize('out/canyon-queen/rooms.jpg')<330000 or q<40: break
    q-=4
print(q,os.path.getsize('out/canyon-queen/rooms.jpg'),os.path.getsize('work/game/rooms-big.jpg'))
