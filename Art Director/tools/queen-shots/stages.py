# lays my three packs one after the other on Wade, GD's newest commit, each as a commit of its own in work/hotel/pack
import subprocess, os, sys
os.chdir('C:/dev/Shooter/Art Director/work/hotel/pack'); G='../game/src/'
def sh(*a): r=subprocess.run(a,capture_output=True,text=True); return r.stdout+r.stderr
def rd(p): return open(p,encoding='utf8',newline='').read().replace('\r\n','\n')
def wr(p,s): open(p,'w',encoding='utf8',newline='\n').write(s)
def sub(p,reps):
    s=rd(p)
    for a,b in reps: assert s.count(a)==1,(p,s.count(a),a[:120]); s=s.replace(a,b)
    wr(p,s)
base=sh('git','log','--format=%H','--grep=^base$').split()[0]; sh('git','reset','--hard',base); sh('git','clean','-fdq','src','test')
# 1 the train's rooms
sh('git','apply','--reject','--whitespace=nowarn','../train-rooms.patch')
L=rd(G+'sim/level.js'); q="    queen: data.queen === true, // Virgil, AD draws the land, the bridge and the hotel (assets/models/queen/queen.js)\n"; air="    air: data.air ?? null, // for the ear alone: where the place's air changes (the rules read none of it)\n"
assert L.count(q)==1; wr('src/sim/level.js',L.replace(q,air)); sh('git','clean','-fdq','src','test'); print(sh('git','status','--short')); sh('git','add','-A','src','test'); sh('git','commit','-qm','train-rooms')
# 2 the light
sh('git','apply','--reject','--whitespace=nowarn','../look.patch'); sh('git','clean','-fdq','src','test')
wr('src/view/fx.js',rd(G+'view/fx.js')); W=rd(G+'view/world.js'); wi="import { mine } from '../../assets/models/queen/queen.js';\n"; wc="    if (level.queen && mine(b)) continue; // Virgil, AD's bridge\n"; assert W.count(wi)==1 and W.count(wc)==1; wr('src/view/world.js',W.replace(wi,'').replace(wc,''))
V=''.join(l for l in rd(G+'view/view.js').splitlines(True) if 'only in this copy' not in l); Q=[
("import { GRAND } from '../data/grand.js';\nimport { mansionPlans, QUEEN_LOOKS } from '../../assets/models/queen/plan4.js';\nimport { makeQueen, myTree } from '../../assets/models/queen/queen.js';\nimport queenLight from '../../assets/models/queen/light.bin?url';\n",''),
("  // Each light is read when the first plan it is for is built: not in the first load.\n  const cars = trainPlans(CARS);\n  const mansion = mansionPlans(GRAND);\n",''),
("plans: { ...HOUSES, ...cars, ...mansion }, map: housePaint, light: [[Object.keys(HOUSES), houseLight], [Object.keys(cars), trainLight], [Object.keys(mansion), queenLight]], looks: { ...LOOKS, ...QUEEN_LOOKS },","plans: { ...HOUSES, ...trainPlans(CARS) }, map: housePaint, light: [houseLight, trainLight], looks: LOOKS,"),
("  // Virgil, AD's land round the Canyon Queen (assets/models/queen).\n  const queen = makeQueen({ renderer, skyLit, paint: houses.own, plans: GRAND, sunVector });\n  let round = null;\n",''),
("      if (round) { scene.remove(round.group); round.dispose(); round = null; }\n",''),
("    const props = level.view.props; // the trees on the mesa of the Canyon Queen are Virgil, AD's own\n    if (level.queen) level.view.props = props.filter((p) => !myTree(p));\n",''),("    level.view.props = props;\n",''),
("    if (level.queen) { round = queen.build(level, world.group, def); scene.add(round.group); }\n",''),
]
v=V
for a,b in Q: assert v.count(a)==1,(v.count(a),a[:90]); v=v.replace(a,b)
r="round?.update(camera.position, town?.here);\n"; assert v.count(r)==2; v=''.join(l for l in v.splitlines(True) if r not in l); wr('src/view/view.js',v)
sh('git','add','-A','src','test'); print(sh('git','status','--short')); sh('git','commit','-qm','look')
# 3 the Canyon Queen
wr('src/view/view.js',V); wr('src/view/world.js',W); wr('src/view/mountain.js',rd(G+'view/mountain.js')); wr('src/data/skies.js',rd(G+'data/skies.js')); wr('src/data/grand.js',rd(G+'data/grand.js'))
sub('src/sim/level.js',[(air,air+q)]); sub('src/data/levels/canyon-queen.js',[("  sky: 'dusk',\n  haze: 0.4, // the canyons are seen far across\n","  sky: 'mansion',\n  queen: true, // Virgil, AD's land, bridge and small houses round it (assets/models/queen/queen.js)\n")])
sh('git','add','-A','src','test'); sh('git','commit','-qm','queen'); print(sh('git','log','--stat','--format=%s','-3'))
