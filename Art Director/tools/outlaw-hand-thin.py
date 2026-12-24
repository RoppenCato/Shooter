# Thins the sculpted hand for a figure in the street:  node tools/blender.js tools/outlaw-hand-thin.py -- 700 out.json   (Virgil, AD, 2026-12-24)
import bpy, json, sys, os
args = sys.argv[sys.argv.index('--') + 1:]
want = int(args[0]); outf = args[1]
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
d = json.load(open(os.path.join(root, 'work', 'hand', 'fine.json')))
P = d['pos']; verts = [tuple(P[i:i + 3]) for i in range(0, len(P), 3)]
bpy.ops.wm.read_factory_settings(use_empty=True)
me = bpy.data.meshes.new('hand')
me.from_pydata(verts, [], [t for t in d['tri'] if not all(verts[i][2] < -24 for i in t)]); me.update()
ob = bpy.data.objects.new('hand', me); bpy.context.collection.objects.link(ob)
bpy.context.view_layer.objects.active = ob; ob.select_set(True)
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.delete_loose(); bpy.ops.object.mode_set(mode='OBJECT')
m = ob.modifiers.new('thin', 'DECIMATE'); m.ratio = want / len(me.polygons); m.use_collapse_triangulate = True
bpy.ops.object.modifier_apply(modifier='thin')
me = ob.data
json.dump({'pos': [round(c, 2) for v in me.vertices for c in v.co], 'tri': [list(p.vertices) for p in me.polygons]}, open(os.path.join(root, outf), 'w'))
print('THIN', len(me.vertices), len(me.polygons))
