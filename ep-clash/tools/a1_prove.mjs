// Proves wall A1 (tools/a1_census.mjs) RED with plants, then GREEN on the real tree; appends one JSON line to reel/capture/C6_prove.jsonl ({wall, words, plant, red, green, extra_plants, all_plants_red, ts}).
// Plants are made in a temp copy of forma/out (the real files are never touched): (1) an off-palette colour in a copied GLB, (2) a GLB that CREDITS.md does not list.
import { mkdtempSync, cpSync, readdirSync, readFileSync, writeFileSync, appendFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const run = (dir) => { const r = spawnSync('node', [path.join(EP, 'tools/a1_census.mjs'), '--glb-dir', dir], { encoding: 'utf8' }); return { pass: r.status === 0, msg: (r.stdout + r.stderr).trim().split('\n').slice(0, 3).join(' | ').slice(0, 300) }; };
const fresh = () => { const d = mkdtempSync(path.join(tmpdir(), 'a1plant-')); for (const f of readdirSync(path.join(EP, 'forma/out'))) cpSync(path.join(EP, 'forma/out', f), path.join(d, f)); return d; };
function rewriteGlbJson(file, fn) { const d = readFileSync(file); const len = d.readUInt32LE(12); const j = JSON.parse(d.slice(20, 20 + len).toString('utf8')); fn(j); let s = JSON.stringify(j); while (Buffer.byteLength(s) % 4) s += ' '; const jb = Buffer.from(s); const rest = d.slice(20 + len); const head = Buffer.alloc(20); d.copy(head, 0, 0, 20); head.writeUInt32LE(jb.length, 12); const out = Buffer.concat([head, jb, rest]); out.writeUInt32LE(out.length, 8); writeFileSync(file, out); }
const plants = [];
{ const d = fresh(); rewriteGlbJson(path.join(d, 'hearth.glb'), (j) => { j.materials.find((m) => m.name === 'sailcloth').pbrMetallicRoughness.baseColorFactor = [0.35, 0.02, 0.6, 1]; }); plants.push({ plant: 'an off-palette purple colour put in a copied hearth.glb (sailcloth material)', want: /off palette/, r: run(d) }); }
{ const d = fresh(); cpSync(path.join(d, 'dart.glb'), path.join(d, 'plant_stray_model.glb')); plants.push({ plant: 'a GLB (plant_stray_model.glb) in forma/out that CREDITS.md does not list', want: /not listed in CREDITS/, r: run(d) }); }
const green = run(path.join(EP, 'forma/out'));
const nGlb = readdirSync(path.join(EP, 'forma/out')).filter((f) => f.endsWith('.glb')).length;
for (const p of plants) console.log(`plant: ${p.plant}\n  -> ${p.r.pass ? 'GREEN (bad: the plant was not caught)' : 'RED'}: ${p.r.msg}`);
console.log(`real tree -> ${green.pass ? 'GREEN' : 'RED'}: ${green.msg}`);
const ok = green.pass && plants.every((p) => !p.r.pass);
if (!ok) { console.error('A1 PROOF FAILED'); process.exit(1); }
const line = { wall: 'A1', words: 'Every model is ours, in the palette, and in the credits.', plant: plants[0].plant, red: { pass: false, msg: plants[0].r.msg }, green: { pass: true, tests: nGlb }, extra_plants: plants.slice(1).map((p) => ({ plant: p.plant, red: { pass: false, msg: p.r.msg }, wentRed: !p.r.pass })), all_plants_red: plants.every((p) => !p.r.pass), ts: new Date().toISOString() };
appendFileSync(path.join(EP, 'reel/capture/C6_prove.jsonl'), JSON.stringify(line) + '\n');
console.log('appended A1 to reel/capture/C6_prove.jsonl');
