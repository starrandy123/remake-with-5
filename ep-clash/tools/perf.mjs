// Step timing in Node with the full army (52 raiders) on the real base. node tools/perf.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createSim } from '../sim/sim.js';
const here = dirname(fileURLToPath(import.meta.url));
const base = JSON.parse(readFileSync(join(here, '..', 'sim', 'base.json'), 'utf8'));
const rp = JSON.parse(readFileSync(join(here, '..', 'sim', 'replays', 'naive_spread.json'), 'utf8'));   // 52 raiders, spread: the worst case for pathing
// raiders made 100x tougher so all 52 stay alive and busy (walking, hacking walls, retargeting) for the whole run
import { RULES } from '../sim/rules.js';
const rules = structuredClone(RULES);
for (const k of Object.keys(rules.troops)) rules.troops[k].hp *= 100;
const rounds = 4, all = [];
for (let r = 0; r < rounds; r++) {
  const sim = createSim({ base, rules, seed: r + 1 });
  const dl = rp.deploys.slice(); let k = 0, aliveMin = 99;
  while (sim.phase !== 'over') {
    while (k < dl.length && dl[k].t <= sim.tick) { const d = dl[k++]; sim.deploy(d.type, d.x, d.z); }
    const t0 = performance.now(); sim.step(); const dt = performance.now() - t0;
    if (k >= dl.length) { const alive = sim.snapshot().troops.filter((t) => t.state !== 'dead').length; aliveMin = Math.min(aliveMin, alive); all.push(dt); }
  }
  if (aliveMin < 40) console.error('warning: only', aliveMin, 'raiders alive in round', r);
}
all.sort((a, b) => a - b);
const mean = all.reduce((a, b) => a + b, 0) / all.length;
console.log(JSON.stringify({ steps: all.length, meanMs: +mean.toFixed(4), p99Ms: +all[Math.floor(all.length * 0.99)].toFixed(4), worstMs: +all[all.length - 1].toFixed(4), raiders: 52, node: process.version }));
