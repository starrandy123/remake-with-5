// node tools/find_stretch.mjs [--write]   Finds an 8 s (160 tick) window of a stored raid holding all four beats inside one ~14-tile box:
// a LANDING, a DEFENSE FIRING AT THOSE RAIDERS, a WALL segment destroyed, a BUILDING down. Searches demo_raid first; if no window holds all four it
// builds sim/replays/stretch.json (demo_raid's deploys up to tick T + one fresh landing) by searching T and the spot. Prints the winner as JSON.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { runReplay } = await import(path.join(EP, 'sim/replay.js'));
const base = JSON.parse(fs.readFileSync(path.join(EP, 'sim/base.json'), 'utf8')); const demo = JSON.parse(fs.readFileSync(path.join(EP, 'sim/replays/demo_raid.json'), 'utf8'));
const WIN = 160, BOX = 14;
const bc = new Map(base.buildings.map((b) => [b.id, [b.x + b.w / 2, b.z + b.h / 2]]));
export function bestWindow(events, from = 0, to = 1e9, step = 5) {
  const by = (t) => events.filter((e) => e.type === t); const dep = by('deploy'), shots = events.filter((e) => e.type === 'shot' && e.src && e.src.kind === 'defense'), walls = by('wall_down'), bd = by('building_down');
  let best = null;
  for (let s = from; s + WIN <= to && s < 2700; s += step) {
    const e = s + WIN, inW = (a) => a.filter((x) => x.tick >= s + 8 && x.tick <= e - 8);
    const D = inW(dep), W = inW(walls), B = inW(bd); if (!D.length || !W.length || !B.length) continue;
    const ids = new Set(D.map((d) => d.id)); const S = inW(shots).filter((x) => ids.has(x.target)); if (!S.length) continue;
    for (const w of W) { const c = [w.x + 0.5, w.z + 0.5]; const near = (list, pos) => list.map((x) => [x, pos(x)]).sort((a, b) => Math.hypot(a[1][0] - c[0], a[1][1] - c[1]) - Math.hypot(b[1][0] - c[0], b[1][1] - c[1]))[0];
      const d = near(D, (x) => [x.x, x.z]), sh = near(S, (x) => [x.to.x, x.to.z]), b = near(B, (x) => [x.x + x.w / 2, x.z + x.h / 2]);
      const pts = [d[1], sh[1], c, b[1]]; const xs = pts.map((p) => p[0]), zs = pts.map((p) => p[1]); const bw = Math.max(...xs) - Math.min(...xs), bh = Math.max(...zs) - Math.min(...zs);
      if (Math.max(bw, bh) > BOX) continue; const ticks = [d[0].tick, sh[0].tick, w.tick, b[0].tick]; if (!(ticks[0] <= ticks[1] && ticks[0] + 20 <= ticks[2] && ticks[0] + 40 <= ticks[3])) continue;   // the landing opens the story: the shot, the wall and the building come after it
       const span = Math.max(...ticks) - Math.min(...ticks);
      const score = 4 - Math.max(bw, bh) / BOX * 0.5 - span / WIN * 0.5 + (span >= 40 ? 0.2 : 0);   // all four first, then close in space and time (a little spread so it is not one instant)
      if (!best || score > best.score) best = { score, start: s, end: e, box: [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)], centre: [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...zs) + Math.max(...zs)) / 2], beats: { landing: { tick: d[0].tick, x: d[0].x, z: d[0].z, kind: d[0].kind }, defense_fire: { tick: sh[0].tick, src: sh[0].src.id, kind: sh[0].kind, to: [sh[0].to.x, sh[0].to.z] }, wall_down: { tick: w.tick, id: w.id, cause: w.cause }, building_down: { tick: b[0].tick, id: b[0].id } } }; }
  }
  return best;
}
const run = (deploys, max) => runReplay({ base, seed: 1, deploys, maxTicks: max }).events;
let res = bestWindow(run(demo.deploys, 4000)); let source = 'demo_raid';
if (res) console.log('demo_raid holds all four beats'); else console.log('demo_raid has no window with all four beats: searching a fresh landing');
if (!res) {
  const spots = []; for (let z = 3; z < 38; z += 1.5) for (const x of [2.5, 3.5, 36.5, 37.5]) spots.push([x, z]); for (let x = 5; x < 36; x += 1.5) for (const z of [2.5, 3.5, 36.5]) spots.push([x, z]);
  let tried = 0, found = 0; const t0 = Date.now();
  for (let T = 300; T <= 2000; T += 40) { const pre = demo.deploys.filter((d) => d.t <= T); const hist = run(pre, T);
    for (const [x, z] of spots) { const add = [{ t: T, type: 'brute', x, z }, { t: T + 3, type: 'brute', x, z }, { t: T + 6, type: 'brute', x, z }, { t: T + 9, type: 'breacher', x, z }, { t: T + 12, type: 'breacher', x, z }, { t: T + 15, type: 'slinger', x, z }, { t: T + 18, type: 'slinger', x, z }]; tried++;
      const deploys = [...pre, ...add]; const ev = run(deploys, T + WIN + 20); const w = bestWindow(ev, T - 5, T + WIN + 20, 5); if (!w) continue; found++; if (!res || w.score > res.score) { res = { ...w, T, spot: [x, z], deploys }; source = 'stretch'; } } }
  console.log(`searched ${tried} candidate raids (${found} with all four beats) in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  if (res && process.argv.includes('--write')) fs.writeFileSync(path.join(EP, 'sim/replays/stretch.json'), JSON.stringify({ name: 'stretch', note: `demo_raid's deploys up to tick ${res.T} plus one fresh landing at ${res.spot} (2 Brutes, 2 Breachers, 1 Slinger): the 8 s window ${res.start}-${res.end} holds a landing, a defense firing at those raiders, a wall destroyed and a building down inside one ${BOX}-tile box.`, seed: 1, deploys: res.deploys }, null, 1));
}
if (res) { const { deploys, ...out } = res; console.log(JSON.stringify({ source, ...out }, null, 1)); } else console.log('no window found');
