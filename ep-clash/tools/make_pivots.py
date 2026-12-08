#!/usr/bin/env python3
# writes forma/out/pivots.json: per model the pivots the game needs, the parts in BUILD ORDER (a GLB's nodes come out alphabetical, so the order lives here), bbox and tris read from the GLBs.
# Coordinates below are FORMA coordinates (Z up, +x = facing, left = +y, 1 unit = 1 tile). A GLB node is glTF Y-up: (x, y, z)forma -> (x, z, -y)gltf. Vertices are baked in world space: re-pivot at load (Group at the pivot, mesh offset by -pivot).
import json, struct, os, re
EP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def glb(name):
    d = open(f'{EP}/forma/out/{name}.glb', 'rb').read(); l = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20+l]); res = {}; tris = 0
    for n in j['nodes']:
        a = j['meshes'][n['mesh']]['primitives'][0]; ac = j['accessors'][a['attributes']['POSITION']]
        mn, mx = ac['min'], ac['max']  # gltf coords
        res[n['name']] = ([mn[0], -mx[2], mn[1]], [mx[0], -mn[2], mx[1]]); tris += j['accessors'][a['indices']]['count'] // 3
    return res, tris
M = {
 'hearth': dict(tiles=[4,4], order=['stilts','deck','walls','walls_trim','walls_glow','roof','roof_cloth','chimney','chimney_glow','cupola','cupola_roof','cupola_bell','pennant_mast','pennant'],
   pivots=dict(smoke_emitter=[-1.15,0.45,5.0], pennant_mount=[0.9,0,6.15], door=[0,-1.3,1.14], bell=[0.9,0,4.6], chimney_glow_center=[-1.15,0.45,4.95]), fx=dict(crumble_camera_shake=True)),
 'bolt_post': dict(tiles=[3,3], order=['stilts','deck','turntable','bow','bow_string','harpoon','harpoon_head'],
   turret=dict(parts=['turntable','bow','bow_string','harpoon','harpoon_head'], pivot=[0,0,2.06], axis='z', recoil_parts=['bow','bow_string','harpoon','harpoon_head'], recoil_dir=[-1,0,0], recoil=0.08), pivots=dict(muzzle=[2.7,0,3.0])),
 'watch_spire': dict(tiles=[3,3], order=['legs','braces','nest','thrower','dart','lamp','lamp_glow','lamp_cap'],
   turret=dict(parts=['nest','thrower','dart'], pivot=[0,0,5.0], axis='z', recoil_parts=['thrower','dart'], recoil_dir=[-1,0,0], recoil=0.06), pivots=dict(muzzle=[1.3,0,5.93], lamp=[0,0,6.26], pennant_mount=[0,0,7.4])),
 'lobber': dict(tiles=[3,3], order=['base','turntable','turntable_bands','frame','arm','weight','bucket','bucket_stone'],
   turret=dict(parts=['turntable','turntable_bands','frame','arm','weight','bucket','bucket_stone'], pivot=[0,0,1.16], axis='z'),
   arm=dict(parts=['arm','weight','bucket','bucket_stone'], pivot=[0,0,3.03], axis='y', rest_angle_deg=0, note='rest = bucket low (+x), weight high; to fire rotate about +y so the bucket end swings up and over (negative x-forward direction of the glTF z axis: sign to be checked in game)'), pivots=dict(stone_launch=[1.78,0,1.6])),
 'smokehouse': dict(tiles=[3,3], order=['deck','walls','walls_trim','roof','chimney','racks','racks_fish'], pivots=dict(smoke_emitter=[0.65,0.25,3.3])),
 'stilt_cottage': dict(tiles=[3,3], order=['stilts','deck','walls','walls_shutters','roof','roof_ridge','ladder','line','line_cloth'], pivots=dict(door=[0,-1.0,0.72])),
 'net_loft': dict(tiles=[3,3], order=['posts','roof','nets','floats'], pivots={}),
 'boat_shed': dict(tiles=[3,3], order=['slip','posts','roof','boat','boat_oars'], pivots=dict(boat_bow=[1.3,0,0.5])),
 'cistern': dict(tiles=[2,2], order=['legs','tank','bands','lid','lid_knob'], pivots=dict(spigot=[0.9,0,1.2])),
 'salt_pan': dict(tiles=[3,3], order=['rims','pans','heaps','rake'], pivots={}),
 'wall_segment': dict(tiles=[1,1], order=['stakes','stakes_b','rope'], pivots=dict(end_a=[-0.5,0,0], end_b=[0.5,0,0])),
 'wall_post': dict(tiles=[1,1], order=['post','post_rope','post_cap'], pivots=dict(base=[0,0,0])),
 'wall_broken': dict(tiles=[1,1], order=['stumps','splinters'], pivots=dict(end_a=[-0.5,0,0], end_b=[0.5,0,0])),
 'rubble_2': dict(tiles=[2,2], order=['mound','planks','stone','slab'], pivots={}),
 'rubble_3': dict(tiles=[3,3], order=['mound','planks','stone','slab'], pivots={}),
 'rubble_4': dict(tiles=[4,4], order=['mound','planks','stone','slab'], pivots={}),
 'brute': dict(kind='raider', height=0.8, order=['leg_l','leg_r','body','sash','sash_tail','head','head_eyes','arm_l','arm_r','prop','prop_band'],
   rigid=dict(body=['body','sash','sash_tail'], head=['head','head_eyes'], arm_l=['arm_l'], arm_r=['arm_r'], leg_l=['leg_l'], leg_r=['leg_r'], prop=['prop','prop_band']),
   pivots=dict(hip_l=[0,0.1,0.3], hip_r=[0,-0.1,0.3], shoulder_l=[0,0.23,0.55], shoulder_r=[0,-0.23,0.55], neck=[0.01,0,0.65], prop_grip=[0.2,-0.16,0.5], hit_center=[0,0,0.45])),
 'slinger': dict(kind='raider', height=0.75, order=['leg_l','leg_r','body','sash','sash_tail','head','head_eyes','head_scarf','arm_l','arm_r','prop','prop_stone'],
   rigid=dict(body=['body','sash','sash_tail'], head=['head','head_eyes','head_scarf'], arm_l=['arm_l'], arm_r=['arm_r'], leg_l=['leg_l'], leg_r=['leg_r'], prop=['prop','prop_stone']),
   pivots=dict(hip_l=[0,0.07,0.31], hip_r=[0,-0.07,0.31], shoulder_l=[0,0.13,0.57], shoulder_r=[0,-0.13,0.57], neck=[0,0,0.65], prop_spin_center=[0,0,0.98], prop_spin_axis='z', release_point=[0.24,0,0.98], hit_center=[0,0,0.42])),
 'bulwark': dict(kind='raider', height=1.3, order=['leg_l','leg_r','body','sash','sash_tail','head','head_glass','head_rivets','arm_l','arm_r','prop','shield','shield_bands','shield_nails'],
   rigid=dict(body=['body','sash','sash_tail'], head=['head','head_glass','head_rivets'], arm_l=['arm_l'], arm_r=['arm_r'], leg_l=['leg_l'], leg_r=['leg_r'], prop=['prop'], shield=['shield','shield_bands','shield_nails']),
   pivots=dict(hip_l=[0,0.14,0.52], hip_r=[0,-0.14,0.52], shoulder_l=[0,0.3,0.9], shoulder_r=[0,-0.3,0.9], neck=[0,0,0.97], shield=[0.37,0,0.5], hit_center=[0,0,0.7])),
 'breacher': dict(kind='raider', height=0.6, order=['leg_l','leg_r','body','sash','sash_tail','head','head_wrap','arm_l','arm_r','prop','keg','keg_bands','keg_fuse','keg_spark'],
   rigid=dict(body=['body','sash','sash_tail'], head=['head','head_wrap'], arm_l=['arm_l'], arm_r=['arm_r'], leg_l=['leg_l'], leg_r=['leg_r'], prop=['prop'], keg=['keg','keg_bands','keg_fuse','keg_spark']),
   pivots=dict(hip_l=[0,0.06,0.2], hip_r=[0,-0.06,0.2], shoulder_l=[0,0.12,0.38], shoulder_r=[0,-0.12,0.38], neck=[0,0,0.44], keg_center=[0.4,0,0.25], keg_roll_axis='y', fuse_tip=[0.35,0,0.63], hit_center=[0,0,0.3])),
 'harpoon': dict(kind='projectile', order=['shaft','head','fletch'], pivots=dict(tip=[0.57,0,0], tail=[-0.45,0,0])),
 'dart': dict(kind='projectile', order=['shaft','tip','glow'], pivots=dict(tip=[0.32,0,0], tail=[-0.32,0,0])),
 'stone_pot': dict(kind='projectile', order=['pot','band'], pivots=dict(center=[0,0,0])),
 'sling_stone': dict(kind='projectile', order=['stone'], pivots=dict(center=[0,0,0])),
 'rowboat': dict(kind='prop', order=['hull','thwarts','oars'], pivots=dict(bow=[1.0,0,0.3])),
 'crate': dict(kind='prop', order=['crate','crate_bands'], pivots={}),
 'lantern': dict(kind='prop', order=['frame','glass','cap'], pivots=dict(light=[0,0,0.2])),
}
out = dict(_doc='Forma coordinates (Z up, +x forward, left +y, 1 unit = 1 tile, footprint centred on the origin, base z=0). glTF Y-up equals (x, z, -y) of these. GLB nodes are alphabetical: use `order` (build order) for assembly and the crumble throw. Vertices are baked in world space: re-pivot each part at load.', models={})
for n, m in M.items():
    parts, tris = glb(n)
    names = set(parts)
    assert set(m['order']) == names, (n, sorted(names ^ set(m['order'])))
    mn = [min(p[0][i] for p in parts.values()) for i in range(3)]; mx = [max(p[1][i] for p in parts.values()) for i in range(3)]
    m = dict(m); m['file'] = f'{n}.glb'; m['tris'] = tris; m['bbox_min'] = [round(v, 3) for v in mn]; m['bbox_max'] = [round(v, 3) for v in mx]; m['height_measured'] = round(mx[2], 3)
    m['part_tris'] = {k: None for k in m['order']}
    f = json.load(open(f'{EP}/forma/out/{n}.facts.json')); m['part_tris'] = {k: f['tris_by_part'][k] for k in m['order']}
    out['models'][n] = m
json.dump(out, open(f'{EP}/forma/out/pivots.json', 'w'), indent=1)
print('pivots.json:', len(out['models']), 'models')
for n, m in out['models'].items(): print(f"{n:14s} tris={m['tris']:5d} h={m['height_measured']}")
