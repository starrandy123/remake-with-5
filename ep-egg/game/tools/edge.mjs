// the burst wall's measuring tool: how much of the picture is pale (value > 0.85, saturation < 0.35) and how much of that pale area is EDGES (streaks) rather than a flat sheet.
// edge = luminance gradient magnitude (central differences, 0..1) above 0.04; density = edge pixels / pale pixels. Works on any PNG buffer or path; `quad` = the upper-left quarter's edge density over all its pixels.
import { createRequire } from 'node:module';
const sharp = createRequire((process.env.PROVEN_STACK || process.cwd()) + '/package.json')('sharp');
export const THR = 0.04;
export async function edgeStats(input, { crop = null, height = 390 } = {}) {
  let s = sharp(input); if (crop) s = s.extract(crop); const { data, info } = await s.resize({ height }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, L = new Float32Array(W * H), pale = new Uint8Array(W * H); let np = 0;
  for (let i = 0; i < W * H; i++) { const r = data[i * 3] / 255, g = data[i * 3 + 1] / 255, b = data[i * 3 + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b); L[i] = 0.2126 * r + 0.7152 * g + 0.0722 * b; if (mx > 0.85 && (mx - mn) / mx < 0.35) { pale[i] = 1; np++; } }
  let ep = 0, eq = 0, nq = 0;
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x, gx = (L[i + 1] - L[i - 1]) / 2, gy = (L[i + W] - L[i - W]) / 2, e = Math.hypot(gx, gy) > THR ? 1 : 0; if (pale[i]) ep += e; if (x < W / 2 && y < H / 2) { eq += e; nq++; } }
  return { paleShare: np / (W * H), edgeDensityInPale: np ? ep / np : 0, quadEdge: eq / Math.max(1, nq), w: W, h: H };
}
