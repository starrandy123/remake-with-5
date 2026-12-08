// Replay = {base, seed, deploys:[{t, type, x, z, count?}]} with t in sim ticks (20 per second). The same replay always
// gives the same end hash. Pure: runs in Node and the browser.
import { createSim } from './sim.js';
import { RULES } from './rules.js';

export function runReplay({ base, seed = 1, deploys = [], rules = RULES, debug = false, retreatAt = null, maxTicks = null }) {
  const sim = createSim({ base, rules, seed, debug });
  const list = deploys.map((d, i) => ({ ...d, i })).sort((a, b) => a.t - b.t || a.i - b.i);
  const events = [];
  const refused = [];
  let k = 0;
  const cap = maxTicks == null ? rules.maxReplayTicks : maxTicks;
  while (sim.phase !== 'over' && sim.tick < cap) {
    while (k < list.length && list[k].t <= sim.tick) {
      const d = list[k++];
      const r = sim.deploy(d.type, d.x, d.z, d.count == null ? {} : { count: d.count });
      if (!r.ok) refused.push({ t: d.t, type: d.type, x: d.x, z: d.z, reason: r.reason });
    }
    if (retreatAt != null && sim.tick >= retreatAt) sim.retreat();
    for (const e of sim.step()) events.push(e);
  }
  for (const e of sim.step()) events.push(e);
  const snap = sim.snapshot();
  const endEv = events.find((e) => e.type === 'end');
  return {
    events, refused, sim,
    end: { stars: snap.stars.filter(Boolean).length, pct: snap.pct, ticks: sim.tick, battleTicks: endEv ? endEv.battleTicks : null,
      reason: endEv ? endEv.reason : 'cap', hash: sim.hash() },
  };
}
