// The WORLD wall's one ruler: the same detectors read their frame (a still of the original, kept outside game/) and ours, so "within 25% of theirs" is measured, never judged by eye.
// Every box is a fraction of the GAME PICTURE (the letterbox is cut by crop()). usage: node tools/world_measure.mjs <png> <kind: ground|release|flight|zone> [cropName]
import { createRequire } from 'node:module';
const req = createRequire((process.env.PROVEN_STACK || process.cwd()) + '/package.json'); const sharp = req('sharp');
export const hsv = (r, g, b) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0; if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [((h * 60) + 360) % 360, mx ? d / mx : 0, mx]; };
// the crop of their 1920x1080 still that is the game picture: on-ground frames are letterboxed (y 0.111-0.889), flight frames fill the video (0.055-0.955); ours needs none
export const CROPS = { ground: [0, 0.111, 1, 0.889], flight: [0, 0.055, 1, 0.955], none: [0, 0, 1, 1] };
export async function load(file, crop = 'none', W = 192) {
  const m = await sharp(file).metadata(); const [x0, y0, x1, y1] = CROPS[crop];
  const { data, info } = await sharp(file).extract({ left: Math.round(x0 * m.width), top: Math.round(y0 * m.height), width: Math.round((x1 - x0) * m.width), height: Math.round((y1 - y0) * m.height) }).resize(W, null, { fit: 'inside', kernel: 'lanczos3' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height };
}
const px = (im, x, y) => { const i = (y * im.w + x) * 3; return [im.data[i], im.data[i + 1], im.data[i + 2]]; };
const lum = (im, x, y) => { const [r, g, b] = px(im, x, y); return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; };
// ground: the skyline band = from the top to the horizon row (the first row from the top where 25% of the row is turf green); and the edge density inside it (towers are lattices and window grids: busy)
export function skyline(im) {
  let hor = im.h;
  for (let y = 0; y < im.h; y++) { let n = 0; for (let x = 0; x < im.w; x++) { const [r, g, b] = px(im, x, y), [H, S, V] = hsv(r / 255, g / 255, b / 255); if (H > 70 && H < 150 && S > 0.55 && V > 0.55) n++; } if (n / im.w >= 0.25) { hor = y; break; } }
  let e = 0, c = 0; for (let y = 1; y < hor; y++) for (let x = 1; x < im.w; x++) { e += Math.abs(lum(im, x, y) - lum(im, x - 1, y)) > 0.08 ? 1 : 0; e += Math.abs(lum(im, x, y) - lum(im, x, y - 1)) > 0.08 ? 1 : 0; c += 2; }
  return { top: 0, bottom: +(hor / im.h).toFixed(3), edgeDensity: +(c ? e / c : 0).toFixed(4) };
}
// release: the arcs are THIN BRIGHT lines (a pixel brighter than its 13 px neighbourhood by > 0.10 and bright itself): their bounding box (2% trimmed), and the widest single row span
export function arcs(im) {
  const R = 6, pts = []; const rowSpan = new Array(im.h).fill(0), rowMin = new Array(im.h).fill(1e9), rowMax = new Array(im.h).fill(-1);
  for (let y = R; y < im.h - R; y += 1) for (let x = R; x < im.w - R; x += 1) { const l = lum(im, x, y); if (l < 0.78) continue; let s = 0; for (const [dx, dy] of [[-R, 0], [R, 0], [0, -R], [0, R], [-R, -R], [R, R], [-R, R], [R, -R]]) s += lum(im, x + dx, y + dy); if (l - s / 8 > 0.10) { pts.push([x, y]); rowMin[y] = Math.min(rowMin[y], x); rowMax[y] = Math.max(rowMax[y], x); } }
  if (pts.length < 20) return { n: pts.length, box: null };
  const xs = pts.map((p) => p[0]).sort((a, b) => a - b), ys = pts.map((p) => p[1]).sort((a, b) => a - b), q = (a, f) => a[Math.min(a.length - 1, Math.max(0, Math.floor(f * a.length)))];
  const box = { x0: q(xs, 0.02) / im.w, x1: q(xs, 0.98) / im.w, y0: q(ys, 0.02) / im.h, y1: q(ys, 0.98) / im.h };
  return { n: pts.length, density: +(pts.length / (im.w * im.h)).toFixed(4), box: Object.fromEntries(Object.entries(box).map(([k, v]) => [k, +v.toFixed(3)])), widthFrac: +(box.x1 - box.x0).toFixed(3) };
}
// the arcs ALONE: the thin-bright mask of the release frame minus the thin-bright mask of the frame just before it (same camera), so towers, trusses and Bo cancel; what is left is what the burst drew as thin bright lines
function thinMask(im) { const R = 6, m = new Uint8Array(im.w * im.h); for (let y = R; y < im.h - R; y++) for (let x = R; x < im.w - R; x++) { const l = lum(im, x, y); if (l < 0.78) continue; let s = 0; for (const [dx, dy] of [[-R, 0], [R, 0], [0, -R], [0, R], [-R, -R], [R, R], [-R, R], [R, -R]]) s += lum(im, x + dx, y + dy); if (l - s / 8 > 0.10) m[y * im.w + x] = 1; } return m; }
export function arcsDiff(pre, now) {
  const A = thinMask(pre), B = thinMask(now), pts = []; for (let y = 0; y < now.h; y++) for (let x = 0; x < now.w; x++) { if (!B[y * now.w + x]) continue; let near = false; for (let dy = -2; dy <= 2 && !near; dy++) for (let dx = -2; dx <= 2; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < now.w && yy < now.h && A[yy * now.w + xx]) { near = true; break; } } if (!near) pts.push([x, y]); }
  if (pts.length < 20) return { n: pts.length, widthFrac: 0, box: null };
  const xs = pts.map((p) => p[0]).sort((a, b) => a - b), ys = pts.map((p) => p[1]).sort((a, b) => a - b), q = (a, f) => a[Math.min(a.length - 1, Math.floor(f * a.length))];
  const x0 = q(xs, 0.02) / now.w, x1 = q(xs, 0.98) / now.w, y0 = q(ys, 0.02) / now.h, y1 = q(ys, 0.98) / now.h; return { n: pts.length, widthFrac: +(x1 - x0).toFixed(3), box: { x0: +x0.toFixed(3), x1: +x1.toFixed(3), y0: +y0.toFixed(3), y1: +y1.toFixed(3) } };
}
// flight: the trail column, read as the hot magenta/pink strands (hue 285-350, S > 0.45, V > 0.55) within +-0.07 W of the egg's x, from the egg's y to the bottom: per row the centre; reaches the bottom when the last 10% of the rows still carry it
export function trailColumn(im, eggX, eggY, minS = 0.3, minV = 0.7) {
  const rows = []; for (let y = Math.max(0, Math.round(eggY * im.h)); y < im.h; y++) { let n = 0, sx = 0, lo = 1e9, hi = -1; for (let x = Math.round((eggX - 0.07) * im.w); x < Math.round((eggX + 0.07) * im.w); x++) { if (x < 0 || x >= im.w) continue; const [r, g, b] = px(im, x, y), [H, S, V] = hsv(r / 255, g / 255, b / 255); if (((H >= 285 && H <= 350) && S > minS && V > minV) || ((H >= 165 && H <= 205) && S > 0.7 && V > 0.8)) { n++; sx += x; lo = Math.min(lo, x); hi = Math.max(hi, x); } } if (n) rows.push({ y, cx: sx / n / im.w, w: (hi - lo + 1) / im.w }); }
  if (!rows.length) return { rows: 0, top: null, bottom: null, reachesBottom: false, maxOffset: null, meanOffset: null, meanWidth: null };
  const bins = []; for (let i = 0; i < rows.length; i += 6) { const b = rows.slice(i, i + 6); bins.push(b.reduce((q, r) => q + r.cx, 0) / b.length); }   // the centre line: the mean of the hot cells over 6 rows (single cells sit +-0.5 cell off the axis)
  const maxOff = Math.max(...bins.map((c) => Math.abs(c - eggX))), tail = rows.filter((r) => r.y >= im.h * 0.9).length;
  return { rows: rows.length, top: +(rows[0].y / im.h).toFixed(3), bottom: +(rows[rows.length - 1].y / im.h).toFixed(3), reachesBottom: tail >= 2, maxOffset: +maxOff.toFixed(3), meanOffset: +(bins.reduce((a, c) => a + Math.abs(c - eggX), 0) / bins.length).toFixed(3), meanWidth: +(rows.reduce((a, r) => a + r.w, 0) / rows.length).toFixed(3) };
}
// a zone's colour signature: mean S and V, and the share of pixels per hue family among saturated (S > 0.5, V > 0.35) pixels
export function signature(im) {
  let s = 0, v = 0, n = 0, sat = 0; const fam = { red: 0, yellow: 0, green: 0, cyan: 0, blue: 0, violet: 0, magenta: 0, dark: 0, white: 0 }; const bins = new Array(12).fill(0);
  for (let i = 0; i < im.data.length; i += 3) { const [H, S, V] = hsv(im.data[i] / 255, im.data[i + 1] / 255, im.data[i + 2] / 255); s += S; v += V; n++; if (V < 0.2) fam.dark++; else if (S < 0.2 && V > 0.8) fam.white++; else if (S > 0.5 && V > 0.35) { sat++; bins[Math.floor(H / 30) % 12]++; fam[H < 20 || H >= 345 ? 'red' : H < 70 ? 'yellow' : H < 160 ? 'green' : H < 200 ? 'cyan' : H < 255 ? 'blue' : H < 285 ? 'violet' : 'magenta']++; } }
  const o = {}; for (const k of Object.keys(fam)) o[k] = +(fam[k] / n).toFixed(3);
  return { sat: +(s / n).toFixed(3), val: +(v / n).toFixed(3), saturatedShare: +(sat / n).toFixed(3), hues: bins.filter((b) => b / n >= 0.02).length, fam: o };
}
// the sphere's disc: the bounding box of the many-hue saturated pixels (S > 0.6, V > 0.5, hue not within the dominant dark-green/white of the surround), 2% trimmed
export function disc(im, reg = [0.22, 0.12, 0.74, 0.92]) {   // reg: the central region (clear of the HUD cards and icons), as fractions
  const pts = []; for (let y = Math.round(reg[1] * im.h); y < Math.round(reg[3] * im.h); y++) for (let x = Math.round(reg[0] * im.w); x < Math.round(reg[2] * im.w); x++) { const [r, g, b] = px(im, x, y), [H, S, V] = hsv(r / 255, g / 255, b / 255); if (S > 0.6 && V > 0.5 && !(H >= 285 && H <= 345 && S > 0.9)) pts.push([x, y]); }
  if (pts.length < 30) return { n: pts.length, box: null };
  const xs = pts.map((p) => p[0]).sort((a, b) => a - b), ys = pts.map((p) => p[1]).sort((a, b) => a - b), q = (a, f) => a[Math.floor(f * (a.length - 1))];
  const b = { x0: q(xs, 0.02) / im.w, x1: q(xs, 0.98) / im.w, y0: q(ys, 0.02) / im.h, y1: q(ys, 0.98) / im.h };
  return { n: pts.length, box: Object.fromEntries(Object.entries(b).map(([k, v]) => [k, +v.toFixed(3)])), w: +(b.x1 - b.x0).toFixed(3), h: +(b.y1 - b.y0).toFixed(3) };
}
if (process.argv[1] && process.argv[1].endsWith('world_measure.mjs')) {
  const [file, kind, crop = 'none', ex, ey] = process.argv.slice(2); const im = await load(file, crop);
  console.log(JSON.stringify(kind === 'ground' ? skyline(im) : kind === 'release' ? arcs(im) : kind === 'flight' ? trailColumn(im, +ex || 0.5, +ey || 0.5) : kind === 'disc' ? disc(im) : signature(im)));
}
