# The three outlaws as pictures for Robin: 1 to 3 and the before under 300 KB each, and one numbered sheet.
from PIL import Image, ImageDraw, ImageFont
import io
W='work/outlaw/'; O='out/concepts-outlaw/'
def save(im,name,cap=295_000):
    for q in range(94,40,-2):
        b=io.BytesIO(); im.save(b,'JPEG',quality=q,optimize=True,progressive=True,subsampling=0 if q>84 else 2)
        if b.tell()<cap: break
    open(O+name,'wb').write(b.getvalue()); print(name,im.size,b.tell(),'q',q)
for m,n in ((1,'1'),(2,'2'),(3,'3'),(0,'before')): save(Image.open(f'{W}{m}.png').convert('RGB'),n+'.jpg')
G=12; CW=632; H1=880; H2=420; H3=200
sheet=Image.new('RGB',(CW*3+G*2,H1+H2+H3+G*2),'#171a20'); d=ImageDraw.Draw(sheet)
F=ImageFont.truetype('C:/Windows/Fonts/georgiab.ttf',92)
for i,m in enumerate((1,2,3)):
    s=Image.open(f'{W}{m}.png').convert('RGB'); f=Image.open(f'{W}{m}-face.png').convert('RGB'); x=i*(CW+G)
    ch=750; cw=round(ch*CW/H1); sheet.paste(s.crop((650-cw//2,330,650-cw//2+cw,330+ch)).resize((CW,H1),Image.LANCZOS),(x,0))
    fw=1180; fh=round(fw*H2/CW); sheet.paste(f.crop((960-fw//2,40,960+fw//2,40+fh)).resize((CW,H2),Image.LANCZOS),(x,H1+G))
    sheet.paste(s.crop((1332-CW//2,395,1332-CW//2+CW,395+H3)),(x,H1+H2+G*2))
    d.text((x+26,8),str(m),font=F,fill='#f6ead0',stroke_width=5,stroke_fill='#1d1618')
save(sheet,'sheet.jpg')
