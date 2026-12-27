# bash work/hotel/diff.sh part "x,z,yaw,pitch,y"   the same view without and with a part forced on
cd "/c/dev/Shooter/Art Director"; P=$1; bash work/hotel/try.sh "for (const D of d.game().doors) D.open=true; d.paused=false; d.frames(60); d.paused=true; const [x,z,yaw,p,y]=[$2]; const s=d.view.scene; let on=false; s.onBeforeRender=()=>{ if(on) s.traverse(o=>{ if(o.name==='hotel:$P') o.visible=true; }); }; d.place(x,z-43,yaw,p,y+20); d.frames(2,0); await g.shot('da',[x,z-43,yaw,p,y+20]).catch(()=>{}); on=true; d.frames(1,0); await g.shot('db',[x,z-43,yaw,p,y+20]).catch(()=>{});" 2 800 da db
python - <<'Q'
from PIL import Image, ImageChops
import numpy as np
a=Image.open('work/game/da.png').convert('RGB'); b=Image.open('work/game/db.png').convert('RGB'); d=np.asarray(ImageChops.difference(a,b)).sum(2)>60; ys,xs=np.where(d); print(len(xs), xs.min() if len(xs) else None, xs.max() if len(xs) else None, ys.min() if len(ys) else None, ys.max() if len(ys) else None)
if len(xs):
  B=(max(0,xs.min()-60),max(0,ys.min()-60),min(a.width,xs.max()+60),min(a.height,ys.max()+60)); w=700; h=int(w*(B[3]-B[1])/(B[2]-B[0])); o=Image.new('RGB',(w*2+6,h)); o.paste(a.crop(B).resize((w,h)),(0,0)); o.paste(b.crop(B).resize((w,h)),(w+6,0)); o.save('work/game/diff.jpg',quality=88)
Q
