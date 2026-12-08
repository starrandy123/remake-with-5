// Authors sim/replays/demo_raid.json (a deliberate, good raid) and naive_spread.json (taps spread around).
// t is in sim ticks (20 per second). Positions are tile coordinates (x east, z south). Run: node tools/make_replays.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'sim', 'replays');
mkdirSync(dir, { recursive: true });
const T = (t, type, x, z) => ({ t, type, x, z });

// THE PLAN: everything from the west flats. Four Bulwarks first, they walk straight at the Bolt Post and the Spires and take
// the fire; brutes split north and south of the landing (5 taps), slingers behind them; a second wave at 15 s;
// the six Breachers last, at 35 s, when the outer buildings are rubble so their nearest building is inside the palisade.
const demo = [];
for (let i = 0; i < 4; i++) demo.push(T(i * 10, 'bulwark', 3.5, 19.5));
for (let i = 0; i < 5; i++) demo.push(T(60 + i * 8, 'brute', 3.5, i % 2 ? 22.5 : 16.5));
for (let i = 0; i < 4; i++) demo.push(T(100 + i * 8, 'slinger', 3.5, 19.5));
for (let i = 0; i < 2; i++) demo.push(T(300 + i * 8, 'brute', 3.5, i % 2 ? 22.5 : 16.5));
for (let i = 0; i < 3; i++) demo.push(T(330 + i * 8, 'slinger', 3.5, i % 2 ? 21.5 : 17.5));
for (let i = 0; i < 6; i++) demo.push(T(700 + i * 10, 'breacher', 3.5, 19.5));

// THE NAIVE RAID: a squad of each kind on every side, one tap at a time, no order and no plan.
const spots = [[3.5, 19.5], [19.5, 3.5], [36.5, 19.5], [19.5, 36.5], [3.5, 10.5], [36.5, 28.5], [10.5, 36.5], [30.5, 3.5]];
// the whole army (7 brute taps, 7 slinger taps, 4 bulwarks, 6 breachers) dealt out in a fixed jumble, side after side
const pool = { brute: 7, slinger: 7, bulwark: 4, breacher: 6 };
const jumble = ['brute', 'slinger', 'breacher', 'brute', 'bulwark', 'slinger', 'breacher', 'brute', 'slinger', 'bulwark', 'brute', 'breacher',
  'slinger', 'brute', 'breacher', 'bulwark', 'slinger', 'brute', 'breacher', 'slinger', 'bulwark', 'brute', 'slinger', 'breacher'];
const naive = [];
jumble.forEach((type, i) => { pool[type]--; const s = spots[i % 8]; naive.push(T(i * 12, type, s[0], s[1])); });
if (Object.values(pool).some((n) => n !== 0)) throw new Error('naive army not fully dealt: ' + JSON.stringify(pool));

const out = (name, o) => writeFileSync(join(dir, name), JSON.stringify(o) .replace(/\{"t"/g, '\n {"t"').replace(/\]\}$/, ']\n}') + '\n');
out('demo_raid.json', { name: 'demo_raid', note: 'A deliberate raid from the west flats: bulwarks draw the guns, brutes and slingers clear, breachers blow the rings.', seed: 1, deploys: demo });
out('naive_spread.json', { name: 'naive_spread', note: 'Taps spread around the whole island, no order.', seed: 1, deploys: naive });
console.log('demo', demo.length, 'taps; naive', naive.length, 'taps');
