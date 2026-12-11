#!/usr/bin/env python3
"""A still sheet: THEIRS (left, ffmpeg stills of reel/source_original/yt1_351-366.mp4, an untrusted local file, read only, kept out of game/ and out of the public repo) beside OURS (right, the frames of
tools/film_throw.mjs --landscape), aligned on the release frame, at release +0.05, +0.15, +0.35, +2, +5, +7, +8.3 s.
usage: python3 tools/world_sheet.py <frames dir with frames.json> <out.png> [source mp4]"""
import json, subprocess, sys, os, tempfile
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]
src = sys.argv[3] if len(sys.argv) > 3 else os.path.join(os.path.dirname(__file__), '../../reel/source_original/yt1_351-366.mp4')
fj = json.load(open(os.path.join(d, 'frames.json'))); rel = fj['releaseFrame']; fps = fj['fps']
TIMES = [0.05, 0.15, 0.35, 2, 5, 7, 8.3]; REL_THEIRS = 1.5667; W, H = 640, 360
sheet = Image.new('RGB', (2 * W, len(TIMES) * (H + 18)), (20, 20, 20)); dr = ImageDraw.Draw(sheet)
tmp = tempfile.mkdtemp()
for k, t in enumerate(TIMES):
    th = os.path.join(tmp, f't{k}.png'); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', str(REL_THEIRS + t), '-i', src, '-frames:v', '1', '-vf', f'scale={W}:{H}', th], check=True)
    n = rel + round(t * fps); f = os.path.join(d, '%05d.jpg' % n)
    ours = Image.open(f).convert('RGB').resize((W, H)); y = k * (H + 18)
    sheet.paste(Image.open(th).convert('RGB'), (0, y + 18)); sheet.paste(ours, (W, y + 18))
    dr.text((6, y + 3), f'THEIRS  release +{t} s (file {REL_THEIRS + t:.2f} s)', fill=(255, 255, 255)); dr.text((W + 6, y + 3), f'OURS  release +{t} s (frame {n})', fill=(255, 255, 255))
sheet.save(out); print('wrote', out, sheet.size)
