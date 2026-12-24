# Thins the sculpted horse, the same on both sides. Blender, headless:
#   node tools/blender.js tools/horse-thin.py -- 3600 760        work/horse/fine.json -> work/horse/thin.json { near, far }
# The numbers are how many triangles are left, near and far. Virgil, AD, 2026-12-24.
import bpy, bmesh, json, sys, os
args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
want = {'near': int(args[0]) if args else 3600, 'far': int(args[1]) if len(args) > 1 else 760}
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
d = json.load(open(os.path.join(root, 'work', 'horse', 'fine.json')))
P = d['pos']; verts = [tuple(P[i:i + 3]) for i in range(0, len(P), 3)]
out = {}
for name, n in want.items():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    me = bpy.data.meshes.new('horse'); me.from_pydata(verts, [], d['tri']); me.update()
    bm = bmesh.new(); bm.from_mesh(me)  # one half is thinned and then mirrored: both sides the same to the point
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 0), plane_no=(1, 0, 0), clear_inner=True)
    bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new('horse', me); bpy.context.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob; ob.select_set(True)
    for step in (0.5, 1.0):  # in two goes, so the middle line stays even
        m = ob.modifiers.new('thin', 'DECIMATE'); have = len(ob.data.polygons); goal = n / 2 if step == 1.0 else max(n * 1.6, 2000)
        m.ratio = min(1.0, goal / have); m.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier='thin')
    me = ob.data
    for v in me.vertices:
        if v.co.x < 0.004: v.co.x = 0.0
    m = ob.modifiers.new('other', 'MIRROR'); m.use_axis = (True, False, False); m.use_mirror_merge = True; m.merge_threshold = 0.0005; bpy.ops.object.modifier_apply(modifier='other')
    m = ob.modifiers.new('tri', 'TRIANGULATE'); bpy.ops.object.modifier_apply(modifier='tri'); me = ob.data
    out[name] = {'pos': [round(c, 5) for v in me.vertices for c in v.co], 'tri': [list(p.vertices) for p in me.polygons]}
    print('THIN', name, len(me.vertices), 'points', len(me.polygons), 'triangles')
json.dump(out, open(os.path.join(root, 'work', 'horse', 'thin.json'), 'w'))
