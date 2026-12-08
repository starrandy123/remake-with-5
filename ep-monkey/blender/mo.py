# MO v2, the ape of HAND OVER FIST, built headless in Blender from this script (no AI models, no downloads).
# Method (game-framework skill): a stick skeleton of vertices and edges with per-vertex skin radii -> Skin modifier -> Subsurf 1 -> Decimate (collapse 0.5)
# -> flat shaded -> separate named parts -> .glb. Run:  Blender -b --python blender/mo.py -- OUT.glb [STAGE]   STAGE = skeleton | skin | final (default final)
# Blender is Z-up and Mo faces -Y, which the glTF exporter turns into Y-up facing +z (the game's forward). B = 1.1 m.
# Arm parts are modelled straight up (bind pose); tools/glbfix.mjs moves each part's origin to its joint marker (pv_*) and adds shoulderL/R, neck.
import bpy, sys, math, json
SK = []   # the skeleton of every skinned part (verts with radii, edges) for the build film
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = argv[0] if argv else '/tmp/mo.glb'; STAGE = argv[1] if len(argv) > 1 else 'final'
bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(name, rgb):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    lin = [c ** 2.2 for c in rgb]; b.inputs['Base Color'].default_value = (*lin, 1); b.inputs['Roughness'].default_value = 0.9; return m
FUR, FURD, SKIN, INK, WHITE = mat('fur', (0.54, 0.32, 0.196)), mat('furDark', (0.42, 0.243, 0.149)), mat('skin', (0.91, 0.71, 0.54)), mat('ink', (0.08, 0.05, 0.04)), mat('white', (1, 1, 1))
def finish(ob, m):
    ob.data.materials.clear(); ob.data.materials.append(m)
    for p in ob.data.polygons: p.use_smooth = False
def skin(name, verts, edges, m, decimate=0.5):
    SK.append({'name': name, 'verts': [list(v) for v in verts], 'edges': [list(e) for e in edges]})
    me = bpy.data.meshes.new(name); me.from_pydata([v[:3] for v in verts], edges, []); ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob)
    bpy.context.view_layer.objects.active = ob; ob.select_set(True)
    sk = ob.modifiers.new('skin', 'SKIN'); sk.use_smooth_shade = False; me.skin_vertices.new() if False else None
    bpy.ops.object.modifier_add(type='SKIN') if False else None
    layer = me.skin_vertices[0] if len(me.skin_vertices) else me.skin_vertices.new()
    for i, v in enumerate(verts):
        layer.data[i].radius = (v[3], v[4] if len(v) > 4 else v[3])
    layer.data[0].use_root = True
    if STAGE == 'skeleton':
        ob.modifiers.clear(); ob.display_type = 'WIRE'; return ob
    ss = ob.modifiers.new('sub', 'SUBSURF'); ss.levels = 1; ss.render_levels = 1
    if STAGE == 'final':
        dm = ob.modifiers.new('dec', 'DECIMATE'); dm.decimate_type = 'COLLAPSE'; dm.ratio = decimate
    for md in list(ob.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)
    finish(ob, m); ob.select_set(False); return ob
def blob(name, c, r, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1, location=c, rotation=[math.radians(a) for a in rot]); ob = bpy.context.active_object; ob.name = name
    ob.scale = r; bpy.ops.object.transform_apply(location=False, rotation=True, scale=True); finish(ob, m); return ob
def chain(pts): return [(i, i + 1) for i in range(len(pts) - 1)]
S = 0.50   # shoulder half-width: the deltoid balls make the shoulders 1.34 m wide against B = 1.1 m
# --- torso: a pitched pear. Rump small and low, chest wide, the HUMP of the upper back the highest, roundest mass.
T = [(0, 0.12, 0.17, 0.17, 0.17), (0, 0.06, 0.34, 0.27, 0.25), (0, -0.05, 0.54, 0.36, 0.30), (0, -0.14, 0.76, 0.34, 0.30)]
skin('torso', T, chain(T), FUR)
# round deltoid mass at each shoulder joint, joined INTO the torso so no pose shows a gap at the shoulder
bpy.ops.object.select_all(action='DESELECT')
for sd in (1, -1): blob('_d%d' % sd, (S * sd, -0.14, 0.70), (0.21, 0.19, 0.20), FUR)
for o in bpy.data.objects:
    if o.name.startswith('_d'): o.select_set(True)
bpy.data.objects['torso'].select_set(True); bpy.context.view_layer.objects.active = bpy.data.objects['torso']; bpy.ops.object.join(); bpy.context.active_object.name = 'torso'; bpy.ops.object.select_all(action='DESELECT')
# --- head: FORWARD and LOW on the front of the hump, with a protruding muzzle
H = [(0, -0.40, 0.88, 0.25, 0.24), (0, -0.60, 0.84, 0.13, 0.12)]   # raised 0.08 m and tipped up: the muzzle rises a further 0.03
skin('head', H, chain(H), FUR)
blob('faceMask', (0, -0.60, 0.89), (0.17, 0.10, 0.15), SKIN)            # heart: two upper lobes + a lower point over the muzzle
bpy.context.view_layer.objects.active = None
lobes = [blob('_l1', (0.075, -0.625, 0.92), (0.095, 0.06, 0.095), SKIN), blob('_l2', (-0.075, -0.625, 0.92), (0.095, 0.06, 0.095), SKIN), blob('_l3', (0, -0.655, 0.82), (0.085, 0.06, 0.10), SKIN)]
for ob in [bpy.data.objects['faceMask']] + lobes: ob.select_set(True)
bpy.context.view_layer.objects.active = bpy.data.objects['faceMask']; bpy.ops.object.join(); bpy.context.active_object.name = 'faceMask'; bpy.ops.object.select_all(action='DESELECT')
blob('brow', (0, -0.665, 0.995), (0.19, 0.055, 0.04), FURD, rot=(-8, 0, 0))
blob('eyeL', (0.075, -0.70, 0.945), (0.03, 0.03, 0.03), INK); blob('eyeR', (-0.075, -0.70, 0.945), (0.03, 0.03, 0.03), INK)
blob('glintL', (0.083, -0.728, 0.957), (0.011, 0.011, 0.011), WHITE); blob('glintR', (-0.067, -0.728, 0.957), (0.011, 0.011, 0.011), WHITE)
blob('earL', (0.26, -0.38, 0.95), (0.052, 0.091, 0.098), SKIN); blob('earR', (-0.26, -0.38, 0.95), (0.052, 0.091, 0.098), SKIN)
blob('chestPatch', (0, -0.345, 0.54), (0.21, 0.03, 0.17), SKIN, rot=(-12, 0, 0))   # flattened into the torso surface
# --- arms (s = +1 left, -1 right), straight up. Upper arm thick at the shoulder tapering to the elbow, FOREARM FATTER, big knuckle fist.
def arm(s, side):
    x = S * s; sh = 0.70
    U = [(x, -0.14, sh, 0.17, 0.17), (x, -0.14, sh + 0.22, 0.14, 0.14), (x, -0.14, sh + 0.45, 0.115, 0.115), (x, -0.14, sh + 0.62, 0.095, 0.095)]
    F = [(x, -0.14, sh + 0.62, 0.095, 0.095), (x, -0.14, sh + 0.78, 0.14, 0.14), (x, -0.14, sh + 1.00, 0.155, 0.155), (x, -0.14, sh + 1.20, 0.085, 0.085)]
    skin('upperArm' + side, U, chain(U), FUR); skin('foreArm' + side, F, chain(F), FUR)
    w = sh + 1.20; Hd = [(x, -0.14, w, 0.085, 0.07), (x, -0.14, w + 0.09, 0.145, 0.105), (x, -0.14, w + 0.20, 0.15, 0.11), (x, -0.14, w + 0.27, 0.10, 0.085)]
    skin('hand' + side, Hd, chain(Hd), FUR, decimate=0.6)
    blob('hand%s_palm' % side, (x, -0.14 + 0.085, w + 0.13), (0.10, 0.04, 0.115), SKIN)
    Th = [(x - 0.12 * s, -0.14, w + 0.07, 0.05), (x - 0.19 * s, -0.14 + 0.02, w + 0.17, 0.04)]
    skin('hand%s_thumb' % side, Th, chain(Th), FUR, decimate=0.7)
    for n, p in (('shoulder', (x, -0.14, sh)), ('elbow', (x, -0.14, sh + 0.62)), ('wrist', (x, -0.14, w))): blob('pv_%s%s' % (n, side), p, (0.004,) * 3, FUR)
arm(1, 'L'); arm(-1, 'R')
blob('pv_neck', (0, -0.30, 0.74), (0.004,) * 3, FUR)
if STAGE == 'final' or STAGE == 'skin':
    pass
tris = sum(len(o.data.polygons) for o in bpy.data.objects if o.type == 'MESH' and not o.name.startswith('pv_'))
print('MO_POLYS', tris)
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=True, export_materials='EXPORT')
if STAGE == 'skeleton': json.dump(SK, open(OUT.replace('.glb', '.json'), 'w'))
print('MO_OK', OUT, STAGE)
