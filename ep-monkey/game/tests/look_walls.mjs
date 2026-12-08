// WALL: what you see is what you grab. For every collider box in src/layout.js (and the column), the visible skin parts (named <id> or <id>_*)
// in assets/ruin_*.glb must have bounds within 3 cm of the box on all six faces. One JSON line per box; exit 1 on any red.
//   node tests/look_walls.mjs                       green
//   LOOK_WALLS_PLANT=terrace:0.10 node tests/look_walls.mjs   plants a 10 cm offset of the collider table's z-min (the defect), must be RED
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { LAYOUT } from '../src/layout.js';
const here = path.dirname(fileURLToPath(import.meta.url)); const TOL = 0.03;
const boundsOf = (file) => { const d = fs.readFileSync(file); const J = JSON.parse(d.slice(20, 20 + d.readUInt32LE(12))); const out = {};
  for (const n of J.nodes) { if (n.mesh === undefined) continue; const a = J.accessors[J.meshes[n.mesh].primitives[0].attributes.POSITION]; let lo = a.min.slice(), hi = a.max.slice(); const t = n.translation || [0, 0, 0]; lo = lo.map((v, i) => v + t[i]); hi = hi.map((v, i) => v + t[i]); out[n.name] = { lo, hi }; } return out; };
const parts = {}; for (const f of fs.readdirSync(path.join(here, '../assets')).filter((f) => /^ruin_.*\.glb$/.test(f))) Object.assign(parts, boundsOf(path.join(here, '../assets', f)));
const boxes = LAYOUT.boxes.map((b) => ({ id: b.id, min: b.min.slice(), max: b.max.slice() }));
const c = LAYOUT.column; boxes.push({ id: 'column', min: [c.centre[0] - c.r, c.y0, c.centre[2] - c.r], max: [c.centre[0] + c.r, c.y1, c.centre[2] + c.r] });
boxes.push({ id: 'shrine', min: LAYOUT.shrine.min, max: LAYOUT.shrine.max });
if (process.env.LOOK_WALLS_PLANT) { const [id, off] = process.env.LOOK_WALLS_PLANT.split(':'); const b = boxes.find((x) => x.id === id); b.min[2] += +off; }
let red = 0;
for (const b of boxes) { const names = Object.keys(parts).filter((n) => n === b.id || n.startsWith(b.id + '_')); let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const n of names) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], parts[n].lo[i]); hi[i] = Math.max(hi[i], parts[n].hi[i]); }
  const dev = names.length ? Math.max(...lo.map((v, i) => Math.abs(v - b.min[i])), ...hi.map((v, i) => Math.abs(v - b.max[i]))) : Infinity; const ok = dev <= TOL; if (!ok) red++;
  console.log(JSON.stringify({ box: b.id, parts: names.length, dev_cm: names.length ? +(dev * 100).toFixed(2) : null, tol_cm: TOL * 100, ok })); }
console.log(JSON.stringify({ summary: true, boxes: boxes.length, red, ok: red === 0 })); process.exit(red ? 1 : 0);
