# the hotel floor by floor: what is there (paper) and the new sections (green). Metres of the plan, north up.
from PIL import Image, ImageDraw, ImageFont
F=lambda s,b=True: ImageFont.truetype('C:/Windows/Fonts/'+('georgiab.ttf' if b else 'georgia.ttf'),s)
W,H=1440,2250; im=Image.new('RGB',(W,H),'#e9dcbc'); d=ImageDraw.Draw(im); INK='#3a2a1e'; PAPER='#d6c194'; NEW='#5f9a86'; OPEN='#c9d3a4'; S=13.6
def room(ox,oy,x0,z0,x1,z1,text,kind='old',size=22):
    c={'old':PAPER,'new':NEW,'open':OPEN,'hall':'#e3d2a6'}[kind]; b=(ox+x0*S,oy+z0*S,ox+x1*S,oy+z1*S); d.rectangle(b,fill=c,outline=INK,width=4 if kind!='open' else 2)
    if text: d.multiline_text(((b[0]+b[2])/2,(b[1]+b[3])/2),text,font=F(size),fill='#fdf3d8' if kind=='new' else INK,anchor='mm',align='center',spacing=3)
def link(ox,oy,*p,color='#b5762c'): d.line([(ox+x*S,oy+z*S) for x,z in p],fill=color,width=7,joint='curve')
def door(ox,oy,x,z,al='x'): a=1.0; b=(ox+(x-(a if al=='x' else .25))*S,oy+(z-(.25 if al=='x' else a))*S,ox+(x+(a if al=='x' else .25))*S,oy+(z+(.25 if al=='x' else a))*S); d.rectangle(b,fill='#f4b04a',outline=INK,width=2)
d.text((W/2,52),'The Canyon Queen, inside',font=F(50),fill=INK,anchor='mm')
d.rectangle((250,92,290,122),fill=PAPER,outline=INK,width=3); d.text((304,107),'is there already',font=F(26,False),fill=INK,anchor='lm'); d.rectangle((560,92,600,122),fill=NEW,outline=INK,width=3); d.text((614,107),'new',font=F(26,False),fill=INK,anchor='lm'); d.rectangle((860,92,900,122),fill='#f4b04a',outline=INK,width=3); d.text((914,107),'a way through',font=F(26,False),fill=INK,anchor='lm')
L,R=365,1080; T1,T2,T3=600,1300,1910
def head(x,y,t): d.text((x,y),t,font=F(34),fill=INK,anchor='mm')
# ground
o=(L,T1); head(L,165,'Ground floor')
room(*o,-9,-29,9,-13,'garden court\ntables, chairs, lamps\nover the canyon','open',20); room(*o,-23,-29,-9,-13,'library and\nlounge\n(two floors)','new',22); room(*o,9,-29,23,-13,'winter garden\nall glass\nseats, small bar','new',20)
room(*o,-23,-13,-13,-1,'kitchen'); room(*o,-13,-13,-9,-1,'stairs','hall',16); room(*o,9,-13,13,-1,'stairs','hall',16); room(*o,13,-13,23,-1,'office\n(hidden door)','old',17); room(*o,-23,-1,-9,13,'restaurant'); room(*o,9,-1,23,13,'saloon\nand its bar'); room(*o,-9,-13,9,13,'the lobby\n\n(you have\nseen this)'); room(*o,-23,13,23,16,'veranda: benches and tables','hall',18)
for x,z,a in [(-11,-13,'x'),(11,-13,'x'),(-9,-3.3,'z'),(9,-3.3,'z'),(-9,6,'z'),(9,6,'z'),(0,13,'x'),(-17,-13,'x'),(-13,-3,'z'),(13,-3,'z'),(-9,-24,'z'),(9,-24,'z'),(-17,-1,'x')]: door(*o,x,z,a)
# first floor
o=(R,T1); head(R,165,'First floor')
room(*o,-23,-29,-9,-13,'library gallery','new',24); room(*o,9,-29,23,-13,'treetops of the\nwinter garden','new',20)
room(*o,-9,-13,9,13,'galleries round\nthe lobby','hall'); room(*o,-23,-13,-19.4,-1,'small\nroom','new',13); room(*o,-19.4,-13,-13,-1,'big\nroom','new',20); room(*o,13,-13,23,-1,'family rooms\n(two joined)','new',17); room(*o,-13,-13,-9,-1,'stairs','hall',16); room(*o,9,-13,13,-1,'stairs','hall',16); room(*o,-23,1,-9,13,'ballroom\nwith a bar\n(two floors)','new',20); room(*o,9,1,18.2,13,'cards and\nbilliards','new',20); room(*o,18.2,1,23,13,'smoke\nlounge','new',14); room(*o,-23,-1,-9,1,'','hall'); room(*o,9,-1,23,1,'','hall')
for x,z,a in [(-11,-13,'x'),(-9,0,'z'),(9,0,'z'),(-16,1,'x'),(14,1,'x'),(-16.5,-1,'x'),(-21,-1,'x'),(17,-1,'x'),(11,-13,'x'),(-9,7,'z'),(9,7,'z'),(18.2,7,'z'),(20.6,1,'x')]: door(*o,x,z,a)
# second floor
o=(L,T2); head(L,T2-428,'Second floor')
room(*o,-23,-29,-9,-13,'the shut wing\ndust, boards,\na hole\nin the floor','new',22); room(*o,-9,-13,9,13,'galleries round\nthe lobby','hall'); room(*o,-23,-13,-13,-1,'2 guest\nrooms','old',20); room(*o,13,-13,23,-1,'2 guest\nrooms','old',20); room(*o,-13,-13,-9,-1,'stairs','hall',16); room(*o,9,-13,13,-1,'stairs','hall',16); room(*o,-23,1,-9,13,'balcony for\nthe band, over\nthe ballroom\n(was 3 rooms)','new',19); room(*o,9,1,23,13,"the colonel's\nrooms (locked)",'old',20); room(*o,-23,-1,-9,1,'','hall'); room(*o,9,-1,23,1,'','hall')
for x,z,a in [(-11,-13,'x'),(-9,0,'z'),(9,0,'z'),(-16,1,'x'),(16,1,'x'),(-17,-1,'x'),(17,-1,'x')]: door(*o,x,z,a)
# attic
o=(R,T2); head(R,T2-206,'Under the roof')
d.rectangle((R-23*S,T2-13*S,R+23*S,T2+13*S),fill='#dccda6',outline=INK,width=2); room(*o,-23,-13,-15.4,6.5,'the\nattic','new',24); room(*o,15.4,-13,23,13,'the\nattic','new',24); room(*o,-15.4,8,15.4,13,'crawl way behind the gables','new',20); room(*o,-23,6.5,-15.4,13.8,'tower\nroom','new',22); d.text((R,T2-40),'open roof walk',font=F(22,False),fill=INK,anchor='mm')
for x,z,a in [(-19,6.5,'x'),(-15.4,10.5,'z'),(15.4,10.5,'z'),(-15.4,-6,'z'),(15.4,-6,'z')]: door(*o,x,z,a)
# cellar
o=(W/2,T3); head(W/2,T3-375,'Under the ground'); room(*o,-23,-13,-9,13,'storage'); room(*o,-9,-13,9,13,'wine cellar'); room(*o,9,-1,23,13,'engine room'); room(*o,13,-13,23,-1,'the vault','old',20); room(*o,9,-13,13,-1,'','hall'); link(*o,(23,10),(30,10),(30,13)); d.multiline_text((o[0]+31*S,o[1]+15*S),'crawl: the coal chute\nup to the yard',font=F(20,False),fill=INK,anchor='mm',align='center')
for p,t,x,z in [([(-23,2),(-38,2)],'to the stable',-41,0),([(23,6),(38,6)],'to the bath house',42,4),([(0,-13),(0,-20)],'to the pavilion\nand a window in the cliff',0,-22.3),([(5,13),(5,18)],'to the gatehouse',12,18),([(0,-18),(-30,-18)],'to the chapel',-36,-18)]:
    link(*o,*p); d.multiline_text((o[0]+x*S,o[1]+z*S),t,font=F(20,False),fill=INK,anchor='mm',align='center')
d.text((W/2,H-32),"Virgil, AD, 2026-12-27. From Robin's list and my ideas; Wade, GD builds the layout.",font=F(24,False),fill=INK,anchor='mm')
im.save('out/canyon-queen/sections.jpg',quality=82,optimize=True)
