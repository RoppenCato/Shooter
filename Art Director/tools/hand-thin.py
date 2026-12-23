# Thins the sculpted hand and lays it out flat for its paint. Blender, headless:
#   node tools/blender.js tools/hand-thin.py -- 2900        work/hand/fine.json -> work/hand/thin.json
# The number is how many triangles are left. Virgil, AD, 2026-12-23.
import bpy, json, sys, os, math
args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
want = int(args[0]) if args else 2900
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
d = json.load(open(os.path.join(root, 'work', 'hand', 'fine.json')))
P = d['pos']
verts = [tuple(P[i:i + 3]) for i in range(0, len(P), 3)]
bpy.ops.wm.read_factory_settings(use_empty=True)
me = bpy.data.meshes.new('hand')
tris = [t for t in d['tri'] if not all(verts[i][2] < -58.5 for i in t)]  # the flat end inside the cuff is never seen
me.from_pydata(verts, [], tris); me.update()
ob = bpy.data.objects.new('hand', me); bpy.context.collection.objects.link(ob)
bpy.context.view_layer.objects.active = ob; ob.select_set(True)
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.mesh.delete_loose(); bpy.ops.object.mode_set(mode='OBJECT')
m = ob.modifiers.new('thin', 'DECIMATE'); m.ratio = want / len(me.polygons); m.use_collapse_triangulate = True
bpy.ops.object.modifier_apply(modifier='thin')
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(72), island_margin=0.006, area_weight=0.6)
bpy.ops.object.mode_set(mode='OBJECT')
me = ob.data; uv = me.uv_layers.active.data
out = {'pos': [round(c, 4) for v in me.vertices for c in v.co], 'tri': [list(p.vertices) for p in me.polygons], 'uv': [[round(c, 5) for li in p.loop_indices for c in uv[li].uv] for p in me.polygons]}
json.dump(out, open(os.path.join(root, 'work', 'hand', 'thin.json'), 'w'))
print('THIN', len(me.vertices), 'points', len(me.polygons), 'triangles')
