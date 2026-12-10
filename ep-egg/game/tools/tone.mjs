// mean HSV (S=(max-min)/max, V=max, 0..1) of a PNG, the way research/TONE_REF.json was measured. usage: node tools/tone.mjs a.png b.png ...
import os from 'node:os';
import { createRequire } from 'node:module'; const req = createRequire((process.env.PROVEN_STACK || (os.homedir() + '/Documents/proven-stack')) + '/package.json'); const sharp = req('sharp');
export async function tone(file) { const { data, info } = await sharp(file).resize(96, null, { fit: 'inside' }).removeAlpha().raw().toBuffer({ resolveWithObject: true }); let s = 0, v = 0, n = 0;
  for (let i = 0; i < data.length; i += 3) { const r = data[i], g = data[i + 1], b = data[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b); s += mx ? (mx - mn) / mx : 0; v += mx / 255; n++; } return { sat: +(s / n).toFixed(3), val: +(v / n).toFixed(3) }; }
if (process.argv[1].endsWith('tone.mjs')) for (const f of process.argv.slice(2)) console.log(f.split('/').pop(), JSON.stringify(await tone(f)));
