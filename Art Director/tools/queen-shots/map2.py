# python tools/queen-shots/map2.py   the hotel floor by floor as it is built and drawn (parts 1 to 3): the old rooms (paper), the new ones (green). Metres of the plan, north up. Made for a phone.
from PIL import Image, ImageDraw, ImageFont
F=lambda s,b=True: ImageFont.truetype('C:/Windows/Fonts/'+('georgiab.ttf' if b else 'georgia.ttf'),s)
W,H=1440,2215; im=Image.new('RGB',(W,H),'#e9dcbc'); d=ImageDraw.Draw(im); INK='#3a2a1e'; PAPER='#d6c194'; NEW='#4f8a78'; OPEN='#c9d3a4'; S=13.6; AMB='#f4b04a'
def room(o,x0,z0,x1,z1,text,kind='old',size=20):
    c={'old':PAPER,'new':NEW,'open':OPEN,'hall':'#e3d2a6'}[kind]; b=(o[0]+x0*S,o[1]+z0*S,o[0]+x1*S,o[1]+z1*S); d.rectangle(b,fill=c,outline=INK,width=4 if kind!='open' else 2)
    if text: d.multiline_text(((b[0]+b[2])/2,(b[1]+b[3])/2),text,font=F(size),fill='#fdf3d8' if kind=='new' else INK,anchor='mm',align='center',spacing=3)
def link(o,*p): d.line([(o[0]+x*S,o[1]+z*S) for x,z in p],fill='#b5762c',width=7,joint='curve')
def door(o,x,z,al='x',c=AMB): a=1.0; b=(o[0]+(x-(a if al=='x' else .25))*S,o[1]+(z-(.25 if al=='x' else a))*S,o[0]+(x+(a if al=='x' else .25))*S,o[1]+(z+(.25 if al=='x' else a))*S); d.rectangle(b,fill=c,outline=INK,width=2)
def crawl(o,x,z): r=9; X,Y=o[0]+x*S,o[1]+z*S; d.ellipse((X-r,Y-r,X+r,Y+r),fill='#7a3fa0',outline='#fdf3d8',width=3)
d.text((W/2,52),'The Canyon Queen, inside',font=F(50),fill=INK,anchor='mm')
for x,c,t in [(110,PAPER,'was there'),(370,NEW,'new'),(560,AMB,'a door')]: d.rectangle((x,92,x+40,122),fill=c,outline=INK,width=3); d.text((x+54,107),t,font=F(26,False),fill=INK,anchor='lm')
d.ellipse((790,96,814,120),fill='#7a3fa0',outline=INK,width=2); d.text((828,107),'hidden: crawl, climb or push a wall',font=F(26,False),fill=INK,anchor='lm')
L,R=365,1080; T1,T2,T3=600,1220,1870
def head(x,y,t): d.text((x,y),t,font=F(34),fill=INK,anchor='mm')
o=(L,T1); head(L,165,'Ground floor')
room(o,-11,-27,11,-13,'the court\ntables, paper lanterns,\nsundial, two trees','open',20); room(o,-23,-20.4,-11,-13,'library','new',24); room(o,-23,-27,-11,-20.4,'shut rooms\n(boarded up)','new',20); room(o,11,-27,23,-13,'winter\ngarden\npond, palms,\nseats','new',21)
room(o,-23,-13,-13,-1,'kitchen'); room(o,-13,-13,-9,-1,'stairs','hall',15); room(o,9,-13,13,-1,'stairs','hall',15); room(o,13,-11.3,23,-1,'office'); room(o,13,-13,23,-11.3,'','new'); room(o,-23,-1,-9,13,'restaurant'); room(o,9,-1,23,13,'saloon\nand its bar'); room(o,-9,-13,9,13,'the lobby'); room(o,-23,13,23,16,'veranda: benches and tables','hall',18)
for x,z,a in [(-11.9,-13,'x'),(11.9,-13,'x'),(-9,-3.3,'z'),(9,-3.3,'z'),(-9,6,'z'),(9,6,'z'),(0,13,'x'),(-13,-3,'z'),(13,-3,'z'),(-11,-16.5,'z'),(11,-18.7,'z'),(-18,-1,'x'),(-23,-11.4,'z'),(23,6.25,'z')]: door(o,x,z,a)
for x,z in [(20.8,-11.9),(-21.2,-20.4),(20,-.3),(-22,-24.6)]: crawl(o,x,z)
o=(R,T1); head(R,165,'First floor')
room(o,-23,-27,-11,-13,'terrace\n(a man on\nwatch)','open',20); room(o,11,-27,23,-13,'terrace over\nthe garden','open',20); room(o,-9,-13,9,13,'galleries round\nthe lobby','hall'); room(o,-23,-13,-19.4,-1.2,'small\nroom','new',13); room(o,-19.4,-13,-13,-1.2,'big\nroom','new',20); room(o,13,-13,18,-1.2,'room','new',18); room(o,18,-13,23,-1.2,'room','new',18); room(o,-13,-13,-9,-1.2,'stairs','hall',15); room(o,9,-13,13,-1.2,'stairs','hall',15); room(o,-23,1.2,-9,13,'ballroom\nwith a bar\n(two floors)','new',21); room(o,9,1.2,18.2,13,'cards and\nbilliards','new',20); room(o,18.2,1.2,23,13,'smoking\nlounge','new',13); room(o,-23,-1.2,-9,1.2,'','hall'); room(o,9,-1.2,23,1.2,'','hall'); room(o,-23,13,23,16,'balcony all along the front','hall',18)
for x,z,a in [(-9,0,'z'),(9,0,'z'),(-16,1.2,'x'),(11.5,1.2,'x'),(-9,11.6,'z'),(9,8.6,'z'),(0,13,'x'),(-16,13,'x'),(20.6,13,'x'),(18,-2.8,'z'),(-16.2,-1.2,'x'),(-21,-1.2,'x'),(15.5,-1.2,'x'),(20.5,-1.2,'x'),(18.2,10.4,'z'),(20.6,1.2,'x')]: door(o,x,z,a)
for x,z in [(-22,-25.6),(-11,-25.4),(11,-25.4)]: crawl(o,x,z)
o=(L,T2); head(L,T2-230,'Second floor')
room(o,-9,-13,9,13,'galleries round\nthe lobby','hall'); room(o,-23,-13,-18,-1.2,'poor\nroom','old',18); room(o,-18,-13,-13,-1.2,'poor\nroom','old',18); room(o,13,-13,18,-1.2,'poor\nroom','old',18); room(o,18,-13,23,-1.2,'poor\nroom','old',18); room(o,-13,-13,-9,-1.2,'stairs','hall',15); room(o,9,-13,13,-1.2,'stairs','hall',15); room(o,-23,4.4,-9,13,'(down into\nthe ballroom)','open',18); room(o,-23,1.2,-9,4.4,"the band's balcony",'new',17); room(o,9,1.2,23,13,"the colonel's\nrooms (locked)",'old',20); room(o,-23,-1.2,-9,1.2,'','hall'); room(o,9,-1.2,23,1.2,'','hall')
for x,z,a in [(-9,0,'z'),(9,0,'z'),(-16,1.2,'x'),(16,1.2,'x'),(-15.5,-1.2,'x'),(-20.5,-1.2,'x'),(15.5,-1.2,'x'),(20.5,-1.2,'x')]: door(o,x,z,a)
for x,z in [(-12.4,-3.3),(20,10.4)]: crawl(o,x,z)
o=(R,T2); head(R,T2-230,'The roof')
d.rectangle((R-23*S,T2-13*S,R+23*S,T2+13*S),fill='#dccda6',outline=INK,width=2); room(o,-23,-13,-15.2,13,'steep\nroof','hall',18); room(o,15.2,-9.2,23,9.2,'the loft\n(my idea)','new',20); room(o,19.2,9.2,23,13,'','new'); room(o,-4.5,-1,4.5,8,'the glass roof\nof the lobby','hall',15); d.text((R+13.6*S,T2+11.2*S),'the lookout',font=F(19),fill=INK,anchor='mm'); d.text((R,T2-95),'open roof walk',font=F(22,False),fill=INK,anchor='mm')
for x,z,a in [(15.2,3,'z'),(21.7,9.2,'x')]: door(o,x,z,a)
for x,z in [(-12.4,-3.3),(20,10.8)]: crawl(o,x,z)
o=(W/2,T3); head(W/2,T3-385,'Under the ground'); room(o,-23,-13,-9,13,'storage'); room(o,-9,-13,9,13,'wine cellar'); room(o,9,-1,23,13,'engine room\nboiler, steam\nengine, coal','new',20); room(o,14,-13,23,-1,'the vault','old',20); room(o,9,-13,14,-1,'','hall'); link(o,(23,1.7),(28,1.7)); d.multiline_text((o[0]+36*S,o[1]+1.0*S),'the coal chute:\ncrawl, then a ladder\nup to the yard',font=F(20,False),fill=INK,anchor='mm',align='center'); crawl(o,25,1.7)
for p,t,x,z in [([(-23,2),(-32,2)],'to the stable',-38,2),([(23,8),(30,8)],'to the bath house',37,8),([(0,-13),(0,-18)],'to the pavilion and a window in the cliff',14,-18.6),([(0,13),(0,17)],'to the gatehouse',8,17),([(0,-17),(-20,-17)],'to the chapel',-25.5,-17)]:
    link(o,*p); d.multiline_text((o[0]+x*S,o[1]+z*S),t,font=F(20,False),fill=INK,anchor='mm',align='center')
d.text((W/2,H-32),"The layout: Wade, GD, from Robin's list. Drawn: Virgil, AD. 2026-12-27.",font=F(24,False),fill=INK,anchor='mm')
q=84; import os
while True:
    im.save('out/canyon-queen/sections.jpg',quality=q,optimize=True)
    if os.path.getsize('out/canyon-queen/sections.jpg')<290000: break
    q-=4
