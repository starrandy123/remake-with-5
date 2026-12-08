#!/usr/bin/env python3
# usage (from EP): python3 tools/build_forma.py name [name...]  (no args = every forma/src/*.forma except _header)
# forma/src/<name>.forma = the body; forma/assets/<name>.forma = _header.forma + body (the file Forma evaluates);
# runs forma eval --strict --critique --scene -> forma/out/<name>.glb + <name>.facts.json
import subprocess, json, struct, re, sys, time, os, glob
EP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FORMA = os.path.join(EP, '../ep2_snipe/forma/forma.sh')
def glb_info(p):
    d = open(p, 'rb').read(); l = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20+l])
    tris = 0; per = {}
    for n in j['nodes']:
        if 'mesh' in n:
            t = 0
            for pr in j['meshes'][n['mesh']]['primitives']:
                t += j['accessors'][pr['indices']]['count'] // 3
            per[n.get('name')] = t; tris += t
    return list(per.keys()), tris, per
names = sys.argv[1:] or sorted(os.path.basename(f)[:-6] for f in glob.glob(os.path.join(EP, 'forma/src/*.forma')) if not os.path.basename(f).startswith('_'))
hdr = open(os.path.join(EP, 'forma/src/_header.forma')).read()
for name in names:
    body = open(os.path.join(EP, f'forma/src/{name}.forma')).read()
    open(os.path.join(EP, f'forma/assets/{name}.forma'), 'w').write(hdr + body)
    t = time.time()
    r = subprocess.run([FORMA, 'eval', '--strict', '--critique', '--scene', '--out', f'forma/out/{name}.glb', f'forma/assets/{name}.forma'], capture_output=True, text=True, cwd=EP)
    out = r.stdout + r.stderr
    first = out.splitlines()[0] if out else ''
    m = re.match(r'OK \[([\d.]+)ms\] parts=(\d+)', first)
    wt = re.findall(r'WT=(\w+) NM=(\d+)', out)
    bad = [l for l in out.splitlines() if l.startswith('ERR') or 'WARN' in l or l.startswith('lint')]
    watertight = bool(m) and all(w == 'ok' and nm == '0' for w, nm in wt) and not any(l.startswith('ERR') for l in bad)
    nodes, tris, per = glb_info(os.path.join(EP, f'forma/out/{name}.glb')) if m else ([], 0, {})
    facts = {'name': name, 'ok': bool(m), 'parts': int(m.group(2)) if m else 0, 'tris': tris, 'tris_by_part': per, 'watertight': watertight, 'ms': float(m.group(1)) if m else None, 'nodes': nodes, 'warnings': bad, 'strict': True, 'critique': True, 'cmd': f'forma eval --strict --critique --scene --out forma/out/{name}.glb forma/assets/{name}.forma', 'forma_output': out}
    json.dump(facts, open(os.path.join(EP, f'forma/out/{name}.facts.json'), 'w'), indent=1)
    print(f"{name:16s} ok={facts['ok']} parts={facts['parts']:2d} tris={tris:5d} wt={watertight} ms={facts['ms']} {bad if bad else ''}")
    if not m: print(out[:1500])
