// node tools/run_replay.mjs sim/replays/demo_raid.json [seed]  -> one summary object (headless)
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import { runReplay } from '../sim/replay.js';
const here = dirname(fileURLToPath(import.meta.url));
const base = JSON.parse(readFileSync(join(here, '..', 'sim', 'base.json'), 'utf8'));
const rp = JSON.parse(readFileSync(resolve(process.argv[2]), 'utf8'));
const seed = process.argv[3] != null ? Number(process.argv[3]) : rp.seed;
const r = runReplay({ base, seed, deploys: rp.deploys });
const ev = r.events, n = (t) => ev.filter((e) => e.type === t).length;
const falls = ev.filter((e) => e.type === 'building_down').map((e) => `${e.id}@${(e.tick / 20).toFixed(0)}s`);
console.log(JSON.stringify({ name: rp.name, seed, ...r.end, taps: rp.deploys.length, refused: r.refused.length, raidersLost: n('troop_down'), wallsDown: n('wall_down'),
  blasts: ev.filter((e) => e.type === 'blast').map((e) => `${(e.tick / 20).toFixed(0)}s@${e.x.toFixed(0)},${e.z.toFixed(0)}`), starsAt: ev.filter((e) => e.type === 'star').map((e) => `${e.kind}@${(e.tick / 20).toFixed(0)}s`), falls }));
