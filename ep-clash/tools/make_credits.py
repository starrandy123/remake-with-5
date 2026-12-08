#!/usr/bin/env python3
# (re)writes the "Models (ours, written in Forma 0.4.5)" section of CREDITS.md between markers; leaves the rest of the file alone.
import json, os, re
EP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
piv = json.load(open(f'{EP}/forma/out/pivots.json'))['models']
rows = []
for n in sorted(piv):
    f = json.load(open(f'{EP}/forma/out/{n}.facts.json'))
    rows.append(f"| forma/out/{n}.glb | forma/src/{n}.forma (+ forma/src/_header.forma -> forma/assets/{n}.forma) | {f['tris']} | {f['parts']} | {'watertight (--strict)' if f['watertight'] else 'NOT WATERTIGHT'} |")
sec = f"""<!-- models:begin -->
## Models (ours, written in Forma 0.4.5)
Every mesh below is ours: written as code in the Forma language (one `.forma` file per model, palette header shared), evaluated with
`forma eval --strict --critique --scene` (every statement watertight, or rolled back and reported). No textures, no images, no downloaded or
AI-generated models; the only colours are the 19 palette entries of DESIGN.md section 4 (forma/palette.json, one `mat()` per key).
- **Forma** (github.com/wrong-nebula/forma, npm `forma-3d@0.4.5`, pinned), licence **GPL-3.0-or-later**. Used as a BUILD-TIME tool only: it is run on this
  laptop to turn our `.forma` source into `.glb` meshes. Its code is not vendored, linked or shipped; the game ships only the exported geometry.
  The GNU GPL FAQ entry on program output (https://www.gnu.org/licenses/gpl-faq.html#GPLOutput) says the output of a GPL program is not covered by the GPL
  unless the program copies its own code into the output; Forma writes only the geometry our source describes, no Forma code;
  the meshes are our own geometry from our own source. (Not legal advice; recorded as our reading.)
- Previews and screenshots: three.js 0.187.0 (MIT) + vite 6.4.6 (MIT) + Playwright (Apache-2.0), screenshots only.

| GLB | source | tris | parts | check |
|---|---|---|---|---|
""" + "\n".join(rows) + """
Looks: forma/LINEUP.png (buildings, walls, rubble), forma/LINEUP_troops.png, forma/SILHOUETTES_64.png, forma/shots/. Pivots and build order: forma/out/pivots.json.
Round parts (helmet, keg, mallet head, heads, bell, chimneys, cistern, floats) are `revolve`d profiles with 10-20 segments or 12-sided cylinders: Forma handled them,
so no other tool (a three.js lathe) was needed.
<!-- models:end -->
"""
p = f'{EP}/CREDITS.md'
cur = open(p).read() if os.path.exists(p) else '# Credits (the raid episode, STILTWATER RAID)\n\n'
if '<!-- models:begin -->' in cur:
    cur = re.sub(r'<!-- models:begin -->.*?<!-- models:end -->\n?', lambda m: sec, cur, flags=re.S)
else:
    cur = cur.rstrip('\n') + '\n\n' + sec
open(p, 'w').write(cur)
print('CREDITS.md models section:', len(rows), 'GLBs')
