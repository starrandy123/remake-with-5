// measure the trail's width in a PNG: columns of trail-coloured pixels (hue magenta/violet 255-345 or cyan 165-195, sat>0.4, val>0.35) on the row `dy` H below the egg's bottom
import os from 'node:os';
import { pw, serve } from './_env.mjs'; import { createRequire } from 'node:module';
const sharp = createRequire((process.env.PROVEN_STACK || (os.homedir() + '/Documents/proven-stack')) + '/package.json')('sharp');
export async function trailWidth(png, eggBottomY, W, H, dys = [0.05, 0.35]) {
  const { data, info } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true }); const out = {};
  for (const dy of dys) { const y = Math.round(eggBottomY + dy * H); if (y < 0 || y >= info.height) { out[dy] = 0; continue; } let n = 0;
    for (let x = Math.round(info.width * 0.25); x < info.width * 0.75; x++) { const i = (y * info.width + x) * 3, r = data[i] / 255, g = data[i + 1] / 255, b = data[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (!mx || d / mx < 0.4 || mx < 0.35) continue;
      let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = ((h * 60) + 360) % 360; if ((h >= 255 && h <= 345) || (h >= 165 && h <= 195)) n++; }
    out[dy] = n / info.width; }
  return out;
}
