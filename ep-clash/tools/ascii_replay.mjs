// Prints the grid at chosen ticks (troops, walls, rubble) from a replay file, for debugging.
// node tools/ascii_replay.mjs sim/replays/demo_raid.json 100 400 900   (ticks; default: every 300)
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import { createSim } from '../sim/sim.js';
const here = dirname(fileURLToPath(import.meta.url));
const base = JSON.parse(readFileSync(join(here, '..', 'sim', 'base.json'), 'utf8'));
const [file, ...ticks] = process.argv.slice(2);
if (!file) { console.error('usage: ascii_replay.mjs <replay.json> [tick ...]'); process.exit(2); }
const rp = JSON.parse(readFileSync(resolve(file), 'utf8'));
const want = new Set(ticks.length ? ticks.map(Number) : []);
const sim = createSim({ base, seed: rp.seed ?? 1 });
const L = { hearth: 'H', bolt_post: 'B', watch_spire: 'S', lobber: 'L', smokehouse: 'K', cottage: 'C', net_loft: 'N', boat_shed: 'T', cistern: 'W', salt_pan: 'P' };
const T = { brute: 'b', slinger: 's', bulwark: 'U', breacher: 'x' };
const dl = rp.deploys.slice().sort((a, b) => a.t - b.t);
let k = 0;
function draw() {
  const g = base.terrain.map((r) => r.split(''));
  const s = sim.snapshot();
  for (const b of s.buildings) for (let z = b.z; z < b.z + b.h; z++) for (let x = b.x; x < b.x + b.w; x++) g[z][x] = b.alive ? L[b.model] : '%';
  for (const w of s.walls) if (w.alive) for (let z = w.z; z < w.z + w.h; z++) for (let x = w.x; x < w.x + w.w; x++) g[z][x] = '#';
  for (const t of s.troops) if (t.state !== 'dead') g[Math.floor(t.z)][Math.floor(t.x)] = T[t.type];
  console.log(`--- tick ${s.clock.tick} ${s.clock.phase} ${s.clock.remaining.toFixed(1)}s razed ${s.pct}% stars ${s.stars.map((v) => (v ? '*' : '.')).join('')} troops ${s.troops.filter((t) => t.state !== 'dead').length} army ${s.armyLeft}`);
  console.log(g.map((r) => r.join('')).join('\n'));
}
const stride = want.size ? 0 : 300;
while (sim.phase !== 'over' && sim.tick < 20000) {
  while (k < dl.length && dl[k].t <= sim.tick) { const d = dl[k++]; const r = sim.deploy(d.type, d.x, d.z, d.count == null ? {} : { count: d.count }); if (!r.ok) console.log('refused', d, r.reason); }
  sim.step();
  if (want.has(sim.tick) || (stride && sim.tick % stride === 0)) draw();
}
draw();
console.log('END', JSON.stringify(sim.snapshot().end));
