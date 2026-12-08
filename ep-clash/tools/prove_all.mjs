// ONE ORDER for the wall record: prove.mjs rewrites reel/capture/C6_prove.jsonl from scratch, so it goes first; the others append/merge their lines.
//   node tools/prove_all.mjs   -> prove.mjs --prove, a1_prove.mjs, game_walls.mjs --prove, stretch_walls.mjs --prove, pulse_wall.mjs --prove, then counts the record (every line red-then-green).
import { spawnSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const steps = [['prove.mjs', '--prove'], ['a1_prove.mjs'], ['game_walls.mjs', '--prove'], ['f1_feel.mjs', '--prove'], ['stretch_walls.mjs', '--prove'], ['pulse_wall.mjs', '--prove']];
let bad = 0;
for (const [f, ...a] of steps) { console.log(`\n=== node tools/${f} ${a.join(' ')}`); const r = spawnSync('node', [path.join(EP, 'tools', f), ...a], { cwd: EP, stdio: 'inherit' }); if (r.status !== 0) { bad++; console.error(`!!! ${f} exited ${r.status}`); } }
const lines = fs.readFileSync(path.join(EP, 'reel/capture/C6_prove.jsonl'), 'utf8').split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l));
const notRG = lines.filter((l) => !(l.red && l.red.pass === false && l.green && l.green.pass === true));
console.log(`\nC6_prove.jsonl: ${lines.length} walls: ${lines.map((l) => l.wall).join(' ')}`);
console.log(notRG.length ? `NOT red-then-green: ${notRG.map((l) => l.wall).join(' ')}` : 'every line is red then green');
process.exit(bad || notRG.length ? 1 : 0);
