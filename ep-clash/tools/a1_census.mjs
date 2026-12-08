// WALL A1: the model census. Every GLB in forma/out is listed in CREDITS.md (models section); every material colour is within a small Delta-E of a palette
// entry and is named by that entry's key; the palette list in DESIGN.md section 4 equals forma/palette.json (19); the silhouette sheet exists.
// usage: node tools/a1_census.mjs [--glb-dir DIR] [--credits FILE] [--quiet]   -> exit 0 green, exit 1 red (prints every finding)
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const GLB_DIR = path.resolve(arg('--glb-dir', path.join(EP, 'forma/out')));
const CREDITS = path.resolve(arg('--credits', path.join(EP, 'CREDITS.md')));
const DE_MAX = 2.5; // CIE76 units; the palette is exact, so real GLBs sit at ~0.0-0.5 (float rounding), a planted off-palette colour is far above
const errs = [];
const palette = JSON.parse(readFileSync(path.join(EP, 'forma/palette.json'), 'utf8'));
const hex = (h) => [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const srgb = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
function lab([r, g, b]) { const R = lin(r), G = lin(g), B = lin(b); const X = (0.4124564 * R + 0.3575761 * G + 0.1804375 * B) / 0.95047, Y = 0.2126729 * R + 0.7151522 * G + 0.072175 * B, Z = (0.0193339 * R + 0.119192 * G + 0.9503041 * B) / 1.08883; const f = (t) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116); const fx = f(X), fy = f(Y), fz = f(Z); return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)]; }
const dE = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const PAL = Object.entries(palette).map(([k, h]) => [k, lab(hex(h)), h]);
// 1. DESIGN.md palette list == palette.json (the palette count equals the list)
const design = readFileSync(path.join(EP, 'DESIGN.md'), 'utf8');
const block = design.slice(design.indexOf('**Palette'), design.indexOf('**Surfaces'));
const listed = [...block.matchAll(/#([0-9A-Fa-f]{6})/g)].map((m) => m[1].toUpperCase());
const have = Object.values(palette).map((h) => h.toUpperCase());
if (listed.length !== have.length) errs.push(`palette count: DESIGN.md lists ${listed.length}, forma/palette.json has ${have.length}`);
for (const h of listed) if (!have.includes(h)) errs.push(`palette: #${h} is in DESIGN.md but not in forma/palette.json`);
for (const h of have) if (!listed.includes(h)) errs.push(`palette: #${h} is in forma/palette.json but not in DESIGN.md`);
// 2. every GLB listed in CREDITS.md (inside the models section) and every material close to the palette
const credits = existsSync(CREDITS) ? readFileSync(CREDITS, 'utf8') : '';
const sec = credits.slice(credits.indexOf('<!-- models:begin -->'), credits.indexOf('<!-- models:end -->'));
if (!sec) errs.push(`CREDITS.md has no models section (<!-- models:begin -->) at ${CREDITS}`);
const glbs = readdirSync(GLB_DIR).filter((f) => f.endsWith('.glb')).sort();
if (!glbs.length) errs.push(`no GLB in ${GLB_DIR}`);
const usedKeys = new Set(); let nMat = 0;
function readGlb(file) { const d = readFileSync(file); if (d.readUInt32LE(0) !== 0x46546c67) throw new Error('not a GLB'); const len = d.readUInt32LE(12); return JSON.parse(d.slice(20, 20 + len).toString('utf8')); }
for (const f of glbs) {
  if (!sec.includes(`${f}`)) errs.push(`${f}: not listed in CREDITS.md (models section)`);
  let j; try { j = readGlb(path.join(GLB_DIR, f)); } catch (e) { errs.push(`${f}: unreadable (${e.message})`); continue; }
  if ((j.images || []).length || (j.textures || []).length) errs.push(`${f}: has textures/images (none allowed)`);
  for (const m of j.materials || []) {
    nMat++;
    const c = m.pbrMetallicRoughness?.baseColorFactor; if (!c) { errs.push(`${f}: material ${m.name} has no baseColorFactor`); continue; }
    const col = lab([srgb(c[0]), srgb(c[1]), srgb(c[2])]);
    let best = null; for (const [k, L, h] of PAL) { const d = dE(col, L); if (!best || d < best.d) best = { k, d, h }; }
    if (best.d > DE_MAX) errs.push(`${f}: material "${m.name}" colour is dE ${best.d.toFixed(1)} from the nearest palette entry (${best.k} #${best.h}) - off palette`);
    else usedKeys.add(best.k);
    if (m.name !== best.k) errs.push(`${f}: material is named "${m.name}", its colour is palette key "${best.k}" (name materials by the palette key)`);
  }
}
// 3. the silhouette sheet exists and is a 64 px tall PNG
const sil = path.join(EP, 'forma/SILHOUETTES_64.png');
if (!existsSync(sil)) errs.push('forma/SILHOUETTES_64.png is missing');
else { const b = readFileSync(sil); if (b.readUInt32BE(0) !== 0x89504e47 || b.readUInt32BE(20) !== 64) errs.push(`forma/SILHOUETTES_64.png is not a PNG 64 px tall (height ${b.readUInt32BE(20)})`); }
// 4. pivots.json lists every GLB model
const pv = path.join(EP, 'forma/out/pivots.json');
if (!existsSync(pv)) errs.push('forma/out/pivots.json is missing'); else { const M = JSON.parse(readFileSync(pv, 'utf8')).models; for (const f of glbs) { const n = f.replace(/\.glb$/, ''); if (!(n in M)) errs.push(`pivots.json has no entry for ${n}`); } }
const nPal = Object.keys(palette).length;
if (!arg('--quiet', null) && !errs.length) console.log(`A1 census green: ${glbs.length} GLBs all listed in CREDITS.md, ${nMat} materials within dE ${DE_MAX} of the ${nPal}-entry palette (${usedKeys.size} keys used), palette list = DESIGN.md (${listed.length}), silhouette sheet and pivots present`);
if (errs.length) { console.error(`A1 census RED (${errs.length}):\n - ` + errs.join('\n - ')); process.exit(1); }
