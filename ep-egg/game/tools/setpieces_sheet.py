#!/usr/bin/env python3
"""research/setpieces_ours.png: THEIRS (left, ffmpeg stills of reel/source_original/yt1_351-366.mp4, an untrusted local file, read only, never copied into game/ or the public repo) beside OURS (right, frames of tools/film_throw.mjs --landscape),
one row per set piece, each at the counter value where theirs shows it.
usage: python3 tools/setpieces_sheet.py <frames dir with frames.json> <out.png> [source mp4]"""
import json, subprocess, sys, os, tempfile, math
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]
src = sys.argv[3] if len(sys.argv) > 3 else os.path.join(os.path.dirname(__file__), '../../reel/source_original/yt1_351-366.mp4')
fj = json.load(open(os.path.join(d, 'frames.json'))); rows = fj['rows']; LY = 9.4607e15
# (title, their file time in s, our state, our counter as log10 of metres)
LOG = lambda ly: math.log10(ly * LY)
PIECES = [
  ('B5 black hole  (theirs 11.1K ly, ours 11K ly, up)', 2.75, 'up', LOG(11.0e3)),
  ('B7 plasma sphere  (theirs 1.44M ly, ours 1.4M ly, up)', 3.75, 'up', LOG(1.4e6)),
  ('B7 on the way down, the ring portal  (theirs 1.06M ly, ours 1.06M ly, down)', 12.75, 'down', LOG(1.06e6)),
  ('B8 orb field  (theirs 17.2M ly, ours 15M ly, up)', 4.5, 'up', LOG(15e6)),
  ('B9 the Kaleido grows toward the camera  (theirs 87.8M ly, ours 43M ly, up)', 5.25, 'up', LOG(43e6)),
  ('B9 the egg flies through it  (ours 134M ly, up)', 5.5, 'up', LOG(134e6)),
  ('B9 it recedes  (theirs 530M ly, ours 945M ly, up)', 6.25, 'up', LOG(945e6)),
  ('B10 checker sphere  (theirs 1.99B ly at its entry, ours 11B ly at the entry of Dead Pixel, up)', 6.75, 'up', LOG(11e9)),
  ('B4 block sun and moon  (theirs 2.09M km, ours 3.3M km, down)', 13.75, 'down', math.log10(3.3e9)),
]
W, H = 640, 360; sheet = Image.new('RGB', (2 * W, len(PIECES) * (H + 18)), (20, 20, 20)); dr = ImageDraw.Draw(sheet); tmp = tempfile.mkdtemp()
for k, (title, tt, st, want) in enumerate(PIECES):
    th = os.path.join(tmp, f't{k}.png'); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', str(tt), '-i', src, '-frames:v', '1', '-vf', f'scale={W}:{H}', th], check=True)
    cand = [r for r in rows if r['state'] == st and r.get('distM')]; best = min(cand, key=lambda r: abs(math.log10(max(1, r['distM'])) - want)); f = os.path.join(d, '%05d.jpg' % best['i'])
    y = k * (H + 18); sheet.paste(Image.open(th).convert('RGB'), (0, y + 18)); sheet.paste(Image.open(f).convert('RGB').resize((W, H)), (W, y + 18))
    dr.text((6, y + 3), 'THEIRS ' + title, fill=(255, 255, 255)); dr.text((W + 6, y + 3), f'OURS  frame {best["i"]}  relT {best["relT"]:.2f} s', fill=(255, 255, 255))
sheet.save(out); print('wrote', out, sheet.size)
