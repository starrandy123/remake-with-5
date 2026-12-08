// Shared helpers for the walls. Relative imports only: tools/prove.mjs copies sim/ vendor/ tests/ to a temp dir and plants a defect there.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createSim } from '../sim/sim.js';
import { RULES } from '../sim/rules.js';

const here = dirname(fileURLToPath(import.meta.url));
export const simDir = join(here, '..', 'sim');
export const BASE = JSON.parse(readFileSync(join(simDir, 'base.json'), 'utf8'));
export { RULES, createSim };

export function rulesWith(fn) { const r = structuredClone(RULES); fn(r); return r; }

// stationary stand-ins for a raider: they never move or hit, so a defense's behaviour can be read alone
const dummy = { hp: 1e6, dmg: 0, every: 1, range: 0.1, speed: 0, perTap: 1, army: 9, prefers: 'nearest', air: false };
export function dummyRules(fn = () => {}) {
  return rulesWith((r) => { r.troops.dummy = { ...dummy }; r.troops.gull = { ...dummy, air: true }; fn(r); });
}

// a small all-sand test base: {size, buildings:[{id,model,x,z}], walls:[{id,x,z,len,dir}]}
export function mini({ size = 30, buildings = [], walls = [] }) {
  return {
    name: 'mini', size,
    terrain: Array.from({ length: size }, () => '.'.repeat(size)),
    buildings: buildings.map((b) => ({ w: RULES.buildings[b.model].w, h: RULES.buildings[b.model].h, ...b })),
    walls: walls.map((w) => ({ len: 2, dir: 'h', ...w })),
  };
}

// a ring of palisade segments (two tiles long) around tiles x0..x1, z0..z1; skip = ids to leave out (the gap)
export function ringWalls(name, x0, z0, x1, z1, skip = []) {
  const out = [];
  for (let x = x0; x <= x1; x += 2) for (const z of [z0, z1]) out.push({ id: `${name}_${z === z0 ? 'n' : 's'}${x}`, x, z, len: 2, dir: 'h' });
  for (let z = z0 + 1; z <= z1 - 1; z += 2) for (const x of [x0, x1]) out.push({ id: `${name}_${x === x0 ? 'w' : 'e'}${z}`, x, z, len: 2, dir: 'v' });
  return out.filter((w) => !skip.includes(w.id));
}

export function makeSim(base, { rules = RULES, seed = 1, debug = false } = {}) {
  const sim = createSim({ base, rules, seed, debug });
  const events = [];
  const api = {
    sim, events,
    step(n = 1) { for (let i = 0; i < n; i++) for (const e of sim.step()) events.push(e); },
    until(pred, max = 4000) { let i = 0; while (!pred() && i++ < max && sim.phase !== 'over') api.step(1); return i; },
    flush() { for (const e of sim.step()) events.push(e); },
    of(type) { return events.filter((e) => e.type === type); },
  };
  return api;
}

export function stripComments(src) { return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1'); }
