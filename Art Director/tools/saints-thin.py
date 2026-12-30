# Thins the carved figures of the crooked church (tools/saints.mjs calls this). Virgil, AD, 2026-12-30.
import bpy, json, os
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
d = json.load(open(os.path.join(root, 'work', 'saints', 'fine.json'))); out = {}
bpy.ops.wm.read_factory_settings(use_empty=True)
for name, parts in d.items():
    out[name] = []
    for part in parts:
        P = part['pos']; me = bpy.data.meshes.new(name); me.from_pydata([tuple(P[i:i + 3]) for i in range(0, len(P), 3)], [], part['tri']); me.update()
        ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob; ob.select_set(True)
        m = ob.modifiers.new('thin', 'DECIMATE'); m.ratio = min(1, part['want'] / max(1, len(me.polygons))); m.use_collapse_triangulate = True
        bpy.ops.object.modifier_apply(modifier='thin'); me = ob.data
        out[name].append({'pos': [[round(c, 5) for c in v.co] for v in me.vertices], 'tri': [list(p.vertices) for p in me.polygons]})
        bpy.data.objects.remove(ob)
json.dump(out, open(os.path.join(root, 'work', 'saints', 'thin.json'), 'w')); print('THIN', len(out))
